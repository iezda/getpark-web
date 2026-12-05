// Minimal WebSocket server (RFC 6455), no dependencies.
// Enough for the gate display: JSON text frames, ping/pong, close.
// attach(server, '/ws', (client, url) => { client.send(obj); client.on('message', s => ...); client.on('close', ...) })
'use strict';
const crypto = require('crypto');
const { EventEmitter } = require('events');

const GUID = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
const MAX = 1 << 20;

class Client extends EventEmitter {
  constructor(socket) {
    super();
    this.socket = socket; this.open = true; this.alive = true; this.buf = Buffer.alloc(0); this.frag = [];
    socket.setNoDelay(true);
    socket.on('data', d => this._data(d));
    socket.on('close', () => this._gone());
    socket.on('end', () => this._gone());
    socket.on('error', () => { this._gone(); try { socket.destroy(); } catch (_) {} });
  }
  _gone() { if (!this.open) return; this.open = false; this.emit('close'); }
  _data(d) {
    this.buf = this.buf.length ? Buffer.concat([this.buf, d]) : d;
    while (this.buf.length >= 2) {
      const b0 = this.buf[0], b1 = this.buf[1], fin = (b0 & 0x80) !== 0, op = b0 & 0x0f, masked = (b1 & 0x80) !== 0;
      let len = b1 & 0x7f, off = 2;
      if (len === 126) { if (this.buf.length < 4) return; len = this.buf.readUInt16BE(2); off = 4; }
      else if (len === 127) { if (this.buf.length < 10) return; const big = this.buf.readBigUInt64BE(2); if (big > BigInt(MAX)) return this.close(1009); len = Number(big); off = 10; }
      if (len > MAX) return this.close(1009);
      const need = off + (masked ? 4 : 0) + len;
      if (this.buf.length < need) return;
      let pl = Buffer.from(this.buf.subarray(off + (masked ? 4 : 0), need));
      if (masked) { const m = this.buf.subarray(off, off + 4); for (let i = 0; i < pl.length; i++) pl[i] ^= m[i & 3]; }
      this.buf = this.buf.subarray(need);
      this.alive = true;
      if (op === 0x8) return this.close();
      if (op === 0x9) { this._send(0xA, pl); continue; }
      if (op === 0xA) continue;
      if (op <= 0x2) {
        this.frag.push(pl);
        if (this.frag.reduce((n, b) => n + b.length, 0) > MAX) return this.close(1009);
        if (fin) { const s = Buffer.concat(this.frag).toString('utf8'); this.frag = []; this.emit('message', s); }
      }
    }
  }
  _send(op, pl) {
    if (!this.open || this.socket.destroyed) return false;
    const n = pl.length; let h;
    if (n < 126) h = Buffer.from([0x80 | op, n]);
    else if (n < 65536) { h = Buffer.alloc(4); h[0] = 0x80 | op; h[1] = 126; h.writeUInt16BE(n, 2); }
    else { h = Buffer.alloc(10); h[0] = 0x80 | op; h[1] = 127; h.writeBigUInt64BE(BigInt(n), 2); }
    try { this.socket.write(Buffer.concat([h, pl])); return true; } catch (_) { return false; }
  }
  send(obj) { return this._send(0x1, Buffer.from(typeof obj === 'string' ? obj : JSON.stringify(obj), 'utf8')); }
  ping() { this._send(0x9, Buffer.alloc(0)); }
  close(code = 1000) {
    const b = Buffer.alloc(2); b.writeUInt16BE(code, 0); this._send(0x8, b);
    try { this.socket.end(); } catch (_) {}
    setTimeout(() => { try { this.socket.destroy(); } catch (_) {} }, 1000).unref();
    this._gone();
  }
}

function attach(server, path, onConnect) {
  const clients = new Set();
  server.on('upgrade', (req, socket) => {
    let url; try { url = new URL(req.url, 'http://local'); } catch (_) { return socket.destroy(); }
    const key = req.headers['sec-websocket-key'];
    if (url.pathname !== path || !key || String(req.headers.upgrade).toLowerCase() !== 'websocket') {
      socket.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n'); return;
    }
    const accept = crypto.createHash('sha1').update(key + GUID).digest('base64');
    socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
    const c = new Client(socket); clients.add(c); c.on('close', () => clients.delete(c));
    try { onConnect(c, url, req); } catch (e) { console.error('ws handler error', e); c.close(1011); }
  });
  // heartbeat: drop screens that stopped answering (cable pulled, tablet asleep)
  const hb = setInterval(() => { for (const c of clients) { if (!c.alive) { c.close(1001); continue; } c.alive = false; c.ping(); } }, 20000);
  hb.unref();
  return clients;
}

module.exports = { attach };
