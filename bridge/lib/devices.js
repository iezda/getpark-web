// Device adapters. Each adapter is an EventEmitter. Types:
//   controller: "serial" (Arduino/ESP32 gate controller, see firmware/) | "sim"
//   emoney:     "serial" (reader bridge that speaks the line protocol below) | "sim"
//   scanner:    "serial" (2D scanner in USB-COM mode) | "sim"
//   qris:       "backend" (your server creates the dynamic QRIS with Xendit/Midtrans/bank) | "sim"
// Camera/LPR plates arrive over HTTP (POST /api/lpr) — see getpark-bridge.js.
'use strict';
const { EventEmitter } = require('events');
const { LinePort } = require('./serial');

/* ---------- gate controller ----------
   controller → bridge : READY | LOOP1 1 | LOOP1 0 | LOOP2 1 | LOOP2 0 | HELP | BARRIER OPEN | BARRIER CLOSED | PONG
   bridge → controller : OPEN | CLOSE | PING | LED G | LED R | LED Y | LED OFF                                   */
class Controller extends EventEmitter {
  constructor(cfg, log) {
    super(); this.cfg = cfg || { type: 'sim' }; this.log = log; this.online = this.cfg.type === 'sim'; this.lastPong = Date.now();
    if (this.cfg.type === 'serial') {
      this.port = new LinePort(this.cfg.port, this.cfg.baud || 115200, 'controller');
      this.port.on('open', () => { this.log('controller open', this.cfg.port); this.send('PING'); });
      this.port.on('error', e => this.log('controller', this.cfg.port, e.message));
      this.port.on('line', l => this._line(l));
      this._hb = setInterval(() => { this.send('PING'); const on = this.port.ok && Date.now() - this.lastPong < 12000; if (on !== this.online) { this.online = on; this.emit('online', on); } }, 4000);
    }
  }
  _line(l) {
    const [k, v] = l.trim().toUpperCase().split(/\s+/);
    this.lastPong = Date.now();
    if (k === 'LOOP1' || k === 'LOOP2') this.emit(k.toLowerCase(), v === '1' || v === 'ON');
    else if (k === 'HELP') this.emit('help');
    else if (k === 'BARRIER') this.emit('barrier', v === 'OPEN' ? 'open' : 'closed');
    else if (k === 'READY') this.emit('ready');
  }
  send(cmd) { if (this.cfg.type === 'sim') { this.emit('sent', cmd); if (cmd === 'OPEN' || cmd === 'CLOSE') setTimeout(() => this.emit('barrier', cmd === 'OPEN' ? 'open' : 'closed'), 300); return true; } return this.port ? this.port.write(cmd) : false; }
  open() { return this.send('OPEN'); }
  close() { return this.send('CLOSE'); }
  led(c) { return this.send('LED ' + c); }
  sim(line) { this._line(line); }
}

/* ---------- e-money reader ----------
   Bank readers (Mandiri, BCA Flazz, BRI Brizzi, BNI TapCash, JakCard) need a certified reader + SAM and the bank SDK.
   Run the vendor SDK in a small helper that speaks this line protocol on a serial/USB port:
   reader → bridge : CARD <bank> <cardNo> <balance>      (card placed)
                     OK <cardNo> <amount> <newBalance> <ref>
                     ERR <code> [message]                 codes: BAL READ NET
   bridge → reader : ARM <amount> <ref>  |  DISARM                                                               */
class EMoney extends EventEmitter {
  constructor(cfg, log) {
    super(); this.cfg = cfg || { type: 'sim' }; this.log = log; this.armed = null;
    if (this.cfg.type === 'serial') {
      this.port = new LinePort(this.cfg.port, this.cfg.baud || 115200, 'emoney');
      this.port.on('error', e => this.log('emoney', this.cfg.port, e.message));
      this.port.on('line', l => this._line(l));
    }
  }
  _line(l) {
    const p = l.trim().split(/\s+/), k = p[0].toUpperCase();
    if (k === 'CARD') this.emit('card', { bank: p[1], card: p[2], balance: +p[3] });
    else if (k === 'OK') this.emit('debited', { card: p[1], amount: +p[2], balance: +p[3], ref: p[4] });
    else if (k === 'ERR') this.emit('fail', { code: (p[1] || 'READ').toLowerCase(), msg: p.slice(2).join(' ') });
  }
  arm(amount, ref) { this.armed = { amount, ref }; if (this.port) this.port.write(`ARM ${amount} ${ref}`); }
  disarm() { this.armed = null; if (this.port) this.port.write('DISARM'); }
  // simulator: tap a card with a balance
  sim(bank = 'MANDIRI', balance = 250000, card = '6032' + String(Math.random()).slice(2, 14)) {
    this.emit('card', { bank, card, balance });
    setTimeout(() => {
      if (!this.armed) return;
      if (balance < this.armed.amount) this.emit('fail', { code: 'bal' });
      else this.emit('debited', { card, amount: this.armed.amount, balance: balance - this.armed.amount, ref: this.armed.ref });
    }, 900);
  }
}

/* ---------- QR scanner (member QR) ----------  one line per scan, scanner set to "USB-COM / virtual serial" mode */
class Scanner extends EventEmitter {
  constructor(cfg, log) {
    super(); this.cfg = cfg || { type: 'sim' }; this.log = log;
    if (this.cfg.type === 'serial') {
      this.port = new LinePort(this.cfg.port, this.cfg.baud || 9600, 'scanner');
      this.port.on('error', e => this.log('scanner', this.cfg.port, e.message));
      this.port.on('line', l => this.emit('scan', l));
    }
  }
  sim(text) { this.emit('scan', text); }
}

/* ---------- QRIS ----------
   "backend": POST {backend.url}/qris  {gate, ref, amount}  →  {qr_string, id}
              your server talks to Xendit/Midtrans/bank (secret keys stay on the server, not at the gate)
              and when paid calls the bridge:  POST /api/qris/paid {ref, amount, issuer}
   "sim":     builds a static demo string; pay it with POST /api/sim {gate,"action":"qris"}                     */
class Qris extends EventEmitter {
  constructor(cfg, backend, log) { super(); this.cfg = cfg || { type: 'sim' }; this.backend = backend || {}; this.log = log; this.pending = new Map(); }
  async create(gate, ref, amount) {
    if (this.cfg.type === 'backend' && this.backend.url) {
      try {
        const r = await fetch(this.backend.url.replace(/\/$/, '') + '/qris', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + (this.backend.apiKey || '') }, body: JSON.stringify({ gate, ref, amount }), signal: AbortSignal.timeout(6000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json(); this.pending.set(ref, { gate, amount, id: j.id });
        return j.qr_string;
      } catch (e) { this.log('qris create failed', e.message); return null; }
    }
    if (this.cfg.type === 'backend') { if (!this._warned) { this.log('QRIS: backend.url kosong, QRIS disembunyikan dari layar'); this._warned = true; } return null; }
    this.pending.set(ref, { gate, amount });
    return `00020101021226610016ID.GETPARK.DEMO0118${gate}${ref}5204751153033605405${String(amount).padStart(5, '0')}5802ID5907GETPARK6006BATANG6304DEMO`;
  }
  paid(ref, info = {}) { const p = this.pending.get(ref); if (!p) return false; this.pending.delete(ref); this.emit('paid', { ref, ...p, ...info }); return true; }
  cancel(ref) { this.pending.delete(ref); }
}

module.exports = { Controller, EMoney, Scanner, Qris };
