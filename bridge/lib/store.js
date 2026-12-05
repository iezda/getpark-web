// Local storage: open parking sessions, transactions, members and an outbox for the backend.
// Plain JSON files so the gate keeps working without network or database.
'use strict';
const fs = require('fs');
const path = require('path');

const norm = p => String(p || '').toUpperCase().replace(/[^A-Z0-9]/g, '');

class Store {
  constructor(dir, log) {
    this.dir = dir; this.log = log; fs.mkdirSync(dir, { recursive: true });
    this.f = n => path.join(dir, n);
    this.sessions = this._read('sessions.json', {});
    this.closed = this._read('closed.json', {});            // plate → time the last session was closed (for peer sync)
    this.members = this._read('members.json', null);
    this.outbox = this._readLines('outbox.jsonl');
    this._saveT = null;
  }
  _read(n, def) { try { return JSON.parse(fs.readFileSync(this.f(n), 'utf8')); } catch (_) { return def; } }
  _readLines(n) { try { return fs.readFileSync(this.f(n), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)); } catch (_) { return []; } }
  _write(n, obj) { const tmp = this.f(n + '.tmp'); fs.writeFileSync(tmp, JSON.stringify(obj, null, 1)); fs.renameSync(tmp, this.f(n)); }
  _all() { this._write('sessions.json', this.sessions); this._write('closed.json', this.closed); if (this.members) this._write('members.json', this.members); }
  save() { clearTimeout(this._saveT); this._saveT = setTimeout(() => this._all(), 200); }
  flush() { clearTimeout(this._saveT); this._all(); }

  loadMembers(file) {
    if (this.members) return;
    try { this.members = JSON.parse(fs.readFileSync(file, 'utf8')); this.save(); } catch (_) { this.members = []; }
  }
  member(id) { return (this.members || []).find(m => m.id === id); }
  memberByPlate(p) { const n = norm(p); return (this.members || []).find(m => norm(m.plate) === n); }

  openSession(s) { this.sessions[norm(s.plate)] = s; this.save(); }
  findSession(p) { return this.sessions[norm(p)] || null; }
  // at = when it was closed; only an open session that started before `at` is closed (a newer entry survives)
  closeSession(p, at, inAt) {
    const n = norm(p), s = this.sessions[n], t = at || new Date().toISOString();
    if (s && at && s.in > t) return null;
    if (s && inAt && s.in !== inAt && s.in > inAt) return null;
    delete this.sessions[n];
    if (!this.closed[n] || this.closed[n] < t) this.closed[n] = t;
    const keys = Object.keys(this.closed); if (keys.length > 5000) for (const k of keys.sort((a, b) => this.closed[a] < this.closed[b] ? -1 : 1).slice(0, keys.length - 4000)) delete this.closed[k];
    this.save(); return s || null;
  }
  // session from another gate: keep it unless we already have a newer one or it was closed afterwards
  mergeSession(s) {
    const n = norm(s.plate), cur = this.sessions[n];
    if ((cur && cur.in >= s.in) || (this.closed[n] && this.closed[n] >= s.in)) return false;
    this.sessions[n] = s; this.save(); return true;
  }

  record(type, data) {
    const ev = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), type, at: new Date().toISOString(), ...data };
    fs.appendFileSync(this.f('events-' + ev.at.slice(0, 10) + '.jsonl'), JSON.stringify(ev) + '\n');
    this.outbox.push(ev); fs.appendFileSync(this.f('outbox.jsonl'), JSON.stringify(ev) + '\n');
    return ev;
  }
  ack(ids) { const s = new Set(ids); this.outbox = this.outbox.filter(e => !s.has(e.id)); fs.writeFileSync(this.f('outbox.jsonl'), this.outbox.map(x => JSON.stringify(x)).join('\n') + (this.outbox.length ? '\n' : '')); }
}
module.exports = { Store, norm };
