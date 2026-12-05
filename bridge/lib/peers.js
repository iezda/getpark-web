// Peer sync between gate bridges on the same site (e.g. one Raspberry Pi per gate).
// The entry Pi tells the exit Pi "G 1234 AB came in at 08:12", the exit Pi tells the others "it left",
// and member balance changes are shared. Works over the local network only — no internet needed.
// Each peer has its own persistent queue, so a cable cut only delays the update.
//
// config: "peerToken": "<shared secret>", "peers": [ { "name": "OUT-1", "url": "http://192.168.10.12:8080" } ]
'use strict';
const fs = require('fs');
const path = require('path');

class Peers {
  constructor(cfg, store, dir, log) {
    this.list = (cfg.peers || []).filter(p => p && p.url).map(p => ({ name: p.name || p.url, url: p.url.replace(/\/$/, ''), online: null, file: path.join(dir, 'peer-' + String(p.name || p.url).replace(/[^\w.-]/g, '_') + '.jsonl') }));
    this.token = cfg.peerToken || ''; this.self = cfg.siteNode || (cfg.gates || []).map(g => g.id).join('+'); this.store = store; this.log = log;
    this.seen = new Set();
    for (const p of this.list) { try { p.q = fs.readFileSync(p.file, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)); } catch (_) { p.q = []; } }
    if (this.list.length) { this._t = setInterval(() => this.flush(), 3000); this._t.unref(); setTimeout(() => this.pull(), 1500).unref(); }
  }
  get enabled() { return this.list.length > 0; }
  hdr() { return { 'content-type': 'application/json', authorization: 'Bearer ' + this.token }; }

  push(type, data) {
    if (!this.list.length) return;
    const ev = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), from: this.self, type, at: new Date().toISOString(), data };
    this.seen.add(ev.id);
    for (const p of this.list) { p.q.push(ev); fs.appendFileSync(p.file, JSON.stringify(ev) + '\n'); }
    this.flush();
  }
  async flush() {
    for (const p of this.list) {
      if (p.busy || !p.q.length) continue;
      p.busy = true;
      const batch = p.q.slice(0, 100);
      try {
        const r = await fetch(p.url + '/api/peer', { method: 'POST', headers: this.hdr(), body: JSON.stringify({ from: this.self, events: batch }), signal: AbortSignal.timeout(4000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const done = new Set(batch.map(e => e.id)); p.q = p.q.filter(e => !done.has(e.id));
        fs.writeFileSync(p.file, p.q.map(e => JSON.stringify(e)).join('\n') + (p.q.length ? '\n' : ''));
        this._state(p, true);
      } catch (e) { this._state(p, false, e.message); }
      p.busy = false;
    }
  }
  _state(p, on, why) { if (p.online !== on) { this.log('peer', p.name, on ? 'connected' : 'unreachable' + (why ? ' (' + why + ')' : '') + (p.q.length ? `, ${p.q.length} queued` : '')); p.online = on; } }

  // Apply events received from another gate.
  apply(events) {
    let n = 0;
    for (const ev of Array.isArray(events) ? events : []) {
      if (!ev || !ev.id || this.seen.has(ev.id)) continue;
      this.seen.add(ev.id); if (this.seen.size > 20000) this.seen = new Set([...this.seen].slice(-10000));
      const d = ev.data || {};
      if (ev.type === 'entry' && d.plate) n += this.store.mergeSession(d) ? 1 : 0;
      else if (ev.type === 'exit' && d.plate) { this.store.closeSession(d.plate, d.out || ev.at, d.in); n++; }
      else if (ev.type === 'member' && d.id) { const m = this.store.member(d.id); if (m && (!m._at || m._at < ev.at)) { m.saldo = d.saldo; m._at = ev.at; this.store.save(); n++; } }
    }
    return n;
  }
  // At start-up, fetch open sessions the other gates know about (covers a Pi that was off for a while).
  async pull() {
    for (const p of this.list) {
      try {
        const r = await fetch(p.url + '/api/peer/sessions', { headers: this.hdr(), signal: AbortSignal.timeout(5000) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const j = await r.json(); let n = 0;
        for (const s of j.sessions || []) n += this.store.mergeSession(s) ? 1 : 0;
        for (const [plate, at] of Object.entries(j.closed || {})) this.store.closeSession(plate, at);
        if (n) this.log('peer', p.name, 'sync:', n, 'open sessions received');
        this._state(p, true);
      } catch (e) { this._state(p, false, e.message); }
    }
  }
  status() { return this.list.map(p => ({ name: p.name, url: p.url, online: p.online, queued: p.q.length })); }
}
module.exports = { Peers };
