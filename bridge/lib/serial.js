// Line-based serial port without native modules (Linux / Raspberry Pi).
// Uses `stty` to set the baud rate, then reads/writes the device file.
// If the optional npm package "serialport" is installed it is used instead (works on Windows too).
'use strict';
const fs = require('fs');
const tty = require('tty');
const { execFileSync } = require('child_process');
const { EventEmitter } = require('events');

class LinePort extends EventEmitter {
  constructor(path, baud = 115200, name = path) {
    super(); this.path = path; this.baud = baud; this.name = name; this.ok = false; this._buf = ''; this._open();
  }
  _open() {
    let SP = null; try { SP = require('serialport').SerialPort; } catch (_) {}
    try {
      if (SP) {
        this.sp = new SP({ path: this.path, baudRate: this.baud });
        this.sp.on('data', d => this._chunk(d.toString()));
        this.sp.on('error', e => this._fail(e)); this.sp.on('close', () => this._fail(new Error('closed')));
        this.sp.on('open', () => this._up());
        return;
      }
      if (process.platform !== 'win32') execFileSync('stty', ['-F', this.path, String(this.baud), 'raw', '-echo', '-hupcl', 'cs8', '-cstopb', '-parenb']);
      this.fd = fs.openSync(this.path, fs.constants.O_RDWR | fs.constants.O_NOCTTY | (fs.constants.O_NONBLOCK || 0));
      // tty devices (USB serial, Arduino, scanner in COM mode) are read through a libuv tty handle: non-blocking,
      // so the process can always exit/restart. Plain files/fifos fall back to a normal read stream.
      this.rs = tty.isatty(this.fd) ? new tty.ReadStream(this.fd) : fs.createReadStream(null, { fd: this.fd, autoClose: false, highWaterMark: 256 });
      this.rs.on('data', d => this._chunk(d.toString())); this.rs.on('error', e => this._fail(e)); this.rs.on('end', () => this._fail(new Error('eof')));
      this._up();
    } catch (e) { this._fail(e); }
  }
  _up() { this.ok = true; this.emit('open'); }
  _fail(e) {
    if (this._retry) return;
    if (this.ok || !this._warned) this.emit('error', e);
    this._warned = true; this.ok = false;
    try { this.rs && this.rs.destroy(); } catch (_) {} try { this.fd != null && fs.closeSync(this.fd); } catch (_) {} this.fd = null;
    try { this.sp && this.sp.isOpen && this.sp.close(); } catch (_) {}
    this._retry = setTimeout(() => { this._retry = null; this._open(); }, 3000);
  }
  _chunk(s) {
    this._buf += s; let i;
    while ((i = this._buf.search(/\r?\n|\r/)) >= 0) { const line = this._buf.slice(0, i).trim(); this._buf = this._buf.slice(i + 1); if (line) this.emit('line', line); }
    if (this._buf.length > 4096) this._buf = '';
  }
  write(line) {
    if (!this.ok) return false;
    try { if (this.sp) this.sp.write(line + '\n'); else fs.writeSync(this.fd, line + '\n'); return true; } catch (e) { if (e.code !== 'EAGAIN') this._fail(e); return false; }
  }
}
module.exports = { LinePort };
