#!/usr/bin/env node
// GetPark Gate Bridge — runs on the mini PC / Raspberry Pi at the gate.
// Connects: LPR camera (HTTP push) · gate controller (loop detectors, barrier relay, help button)
//           e-money reader · QR scanner · QRIS (via your backend) · the /display screen (WebSocket)
// Works offline: sessions and transactions are kept in ./data and synced to the backend later.
// Usage: node getpark-bridge.js [config.json]
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { attach } = require('./lib/ws');
const { Store, norm } = require('./lib/store');
const { Peers } = require('./lib/peers');
const { Controller, EMoney, Scanner, Qris } = require('./lib/devices');
const rules = require('./lib/rules');
const QRCode = require('./vendor/qrcode');

const CFG_FILE = path.resolve(process.argv[2] || path.join(__dirname, 'config.json'));
if (!fs.existsSync(CFG_FILE)) { console.error('Config not found: ' + CFG_FILE + '\nCopy config.example.json to config.json first.'); process.exit(1); }
const CFG = JSON.parse(fs.readFileSync(CFG_FILE, 'utf8'));
const ROOT = path.resolve(__dirname, '..');            // repo root: display.html + assets/
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const store = new Store(path.resolve(path.dirname(CFG_FILE), CFG.dataDir || 'data'), log);
store.loadMembers(path.resolve(path.dirname(CFG_FILE), CFG.membersFile || 'members.json'));
const peers = new Peers(CFG, store, store.dir, log);

const TARIFF = CFG.tariff || { car: [5000, 3000, 25000], moto: [2000, 1000, 10000], truck: [10000, 5000, 60000], bus: [10000, 5000, 60000] };
const MEMBER = { ttl: 30, discount: 0.5, acceptDemo: false, ...(CFG.member || {}) };
const BACKEND = CFG.backend || {};
let backendOnline = !BACKEND.url;                       // no backend configured = standalone, counts as online
const TYPES = ['car', 'moto', 'truck', 'bus'];
const BANK = { MANDIRI: 'e-Money Mandiri', BCA: 'Flazz BCA', FLAZZ: 'Flazz BCA', BRI: 'Brizzi BRI', BRIZZI: 'Brizzi BRI', BNI: 'TapCash BNI', TAPCASH: 'TapCash BNI', DKI: 'JakCard', JAKCARD: 'JakCard' };

function qrSvg(text) {
  const q = new QRCode(-1, 0); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}
const ref = gate => gate.replace(/[^A-Z0-9]/gi, '') + Date.now().toString(36).toUpperCase() + crypto.randomBytes(2).toString('hex').toUpperCase();
const memberActive = m => m && m.active !== false && (!m.validUntil || new Date(m.validUntil + 'T23:59:59') >= new Date());

/* ======================= Gate ======================= */
class Gate {
  constructor(gc) {
    this.id = gc.id.toUpperCase(); this.cfg = gc; this.mode = gc.mode || (this.id.startsWith('IN') ? 'entry' : 'exit');
    this.displays = new Set(); this.view = { state: 'idle' }; this.cur = null; this.lastPlate = { p: '', t: 0 };
    this.ctl = new Controller(gc.controller, log);
    this.emoney = this.mode === 'exit' ? new EMoney(gc.emoney, log) : null;
    this.scanner = new Scanner(gc.scanner, log);
    this.qris = this.mode === 'exit' ? new Qris(gc.qris, BACKEND, log) : null;
    this._wire();
  }
  log(...a) { log(`[${this.id}]`, ...a); }
  show(v) { this.view = v; const msg = JSON.stringify(v); for (const d of this.displays) d.send(msg); }
  status() { const on = backendOnline && this.ctl.online; const m = { type: 'status', online: on }; for (const d of this.displays) d.send(m); return on; }
  addDisplay(c) {
    this.displays.add(c); c.on('close', () => this.displays.delete(c));
    c.send({ type: 'config', gate: this.id, site: CFG.site, lang: this.cfg.lang || CFG.lang || 'id' });
    c.send({ type: 'status', online: backendOnline && this.ctl.online }); c.send(this.view);
  }
  _wire() {
    const c = this.ctl;
    c.on('online', () => this.status());
    c.on('loop1', on => { if (on && !this.cur && this.view.state === 'idle') this.show({ state: 'detect' }); if (!on && this.cur && this.cur.stage === 'detect') this.reset(); });
    c.on('loop2', on => { if (this.cur && this.cur.stage === 'open') { if (on) this.cur.passing = true; else if (this.cur.passing) this.passed(); } });
    c.on('help', () => this.help('button'));
    if (this.emoney) {
      this.emoney.on('card', k => { if (this.cur && this.cur.stage === 'fee') { this.cur.method = BANK[String(k.bank).toUpperCase()] || k.bank; this.show({ state: 'processing', method: this.cur.method }); } });
      this.emoney.on('debited', r => { if (this.cur && this.cur.stage === 'fee') this.paid({ method: this.cur.method || 'e-Money', fee: r.amount, balance: r.balance, card: mask(r.card), payRef: r.ref }); });
      this.emoney.on('fail', e => { if (this.cur && this.cur.stage === 'fee') this.payFail(e.code); });
    }
    if (this.qris) this.qris.on('paid', p => { if (this.cur && this.cur.ref === p.ref) { this.show({ state: 'processing', method: 'QRIS' }); setTimeout(() => this.paid({ method: 'QRIS', fee: p.amount || this.cur.fee, issuer: p.issuer, payRef: p.ref }), 600); } });
    this.scanner.on('scan', t => this.scan(t));
  }
  reset() {
    if (this.cur) { clearTimeout(this.cur.timer); if (this.emoney) this.emoney.disarm(); if (this.qris && this.cur.ref) this.qris.cancel(this.cur.ref); }
    this.cur = null; this.show({ state: 'idle' });
  }

  /* ---- plate from camera ---- */
  plate(ev) {
    const plate = String(ev.plate || '').toUpperCase().replace(/\s+/g, ' ').trim();
    if (!plate || norm(plate).length < 3) return { ok: false, reason: 'no plate' };
    const now = Date.now();
    if (norm(plate) === norm(this.lastPlate.p) && now - this.lastPlate.t < (CFG.duplicateSeconds || 20) * 1000) return { ok: true, ignored: 'duplicate' };
    if (this.cur && ['fee', 'open'].includes(this.cur.stage)) return { ok: true, ignored: 'busy' };
    this.lastPlate = { p: plate, t: now };
    const vehicle = TYPES.includes(ev.type) ? ev.type : (this.cfg.defaultType || 'car');
    const m = store.memberByPlate(plate), member = memberActive(m) ? m : null;
    this.show({ state: 'plate', plate, vehicle, confidence: ev.confidence, member: member ? member.name : undefined });
    this.cur = { stage: 'plate', plate, vehicle, member, conf: ev.confidence, image: ev.image };
    setTimeout(() => this.mode === 'entry' ? this.entry() : this.exitFee(), 1600);
    return { ok: true };
  }

  /* ---- entry gate ---- */
  entry() {
    const c = this.cur; if (!c || c.stage !== 'plate') return;
    const old = store.findSession(c.plate);
    if (old) this.log('re-entry, replacing open session', c.plate, old.in);
    const s = { plate: c.plate, vehicle: c.vehicle, in: new Date().toISOString(), gate: this.id, member: c.member ? c.member.id : null, conf: c.conf };
    store.openSession(s); store.record('entry', s); peers.push('entry', s);
    this.open('entry', { state: 'entry_ok', plate: c.plate, entryTime: s.in, holdSeconds: 6 });
  }

  /* ---- exit gate ---- */
  async exitFee() {
    const c = this.cur; if (!c || c.stage !== 'plate') return;
    const s = store.findSession(c.plate);
    c.session = s;
    const inT = s ? new Date(s.in) : null;
    const mins = inT ? Math.max(0, (Date.now() - inT) / 60000) : null;
    const vehicle = (s && s.vehicle) || c.vehicle;
    let full;
    if (mins == null) full = (CFG.lostSessionFee || {})[vehicle] ?? TARIFF[vehicle][2];        // no entry record: daily rate
    else if (mins <= (CFG.graceMinutes ?? 10)) full = 0;
    else full = rules.fee(TARIFF, vehicle, mins);
    c.full = full; c.fee = full; c.mins = mins ?? 0; c.vehicle = vehicle;
    if (full === 0) return this.paid({ method: 'Gratis (grace)', fee: 0 });
    c.ref = ref(this.id); c.stage = 'fee';
    const timeout = this.cfg.payTimeout || 90;
    this.emoney && this.emoney.arm(full, c.ref);
    const q = this.qris ? await this.qris.create(this.id, c.ref, full) : null;
    if (this.cur !== c) return;
    c.qris = q;
    this.showFee();
    c.timer = setTimeout(() => { if (this.cur === c && c.stage === 'fee') { this.log('payment timeout', c.plate); store.record('timeout', { gate: this.id, plate: c.plate, fee: c.fee }); this.reset(); } }, timeout * 1000);
  }
  showFee() {
    const c = this.cur;
    this.show({ state: 'fee', plate: c.plate, vehicle: c.vehicle, duration: c.session ? Math.round(c.mins) : null, fee: c.fee, qris: c.qris || undefined, qrSvg: c.qris ? qrSvg(c.qris) : undefined,
      timeout: this.cfg.payTimeout || 90, tariffNote: c.session ? undefined : (this.cfg.lostNote || 'tanpa data masuk') });
  }
  payFail(reason) {
    const c = this.cur; store.record('pay_fail', { gate: this.id, plate: c.plate, fee: c.fee, reason });
    this.show({ state: 'fail', reason, holdSeconds: 10 });
    setTimeout(() => { if (this.cur === c && c.stage === 'fee') { this.emoney && this.emoney.arm(c.fee, c.ref); this.showFee(); } }, 3500);
  }
  scan(text) {
    const c = this.cur;
    const r = rules.parseMemberQR(text, MEMBER);
    if (!r.ok) { this.log('QR rejected', r.reason); if (c && c.stage === 'fee') this.payFail(r.reason === 'exp' ? 'exp' : 'sig'); return; }
    const m = store.member(r.id);
    if (!memberActive(m)) { if (c && c.stage === 'fee') this.payFail('inactive'); return; }
    if (this.mode === 'entry') {                      // member QR at entry: use when the camera missed the plate
      if (!c) this.plate({ plate: m.plate, type: m.type, confidence: 100 });
      return;
    }
    if (!c || c.stage !== 'fee') return;
    if (norm(m.plate) !== norm(c.plate) && !MEMBER.anyPlate) return this.payFail('plate');
    const fee = c.full === 0 ? 0 : rules.memberFee(c.full, MEMBER.discount);
    if ((m.saldo || 0) < fee) return this.payFail('bal');
    clearTimeout(c.timer); c.stage = 'processing'; this.emoney && this.emoney.disarm();
    this.show({ state: 'processing', method: 'QR Member' });
    m.saldo -= fee; store.save(); peers.push('member', { id: m.id, saldo: m.saldo });
    setTimeout(() => { c.stage = 'fee'; this.paid({ method: 'QR Member', fee, balance: m.saldo, member: m.id }); }, 700);
  }
  paid(p) {
    const c = this.cur; if (!c) return;
    clearTimeout(c.timer); this.emoney && this.emoney.disarm();
    const out = new Date().toISOString(), s = store.closeSession(c.plate, out) || c.session;
    peers.push('exit', { plate: c.plate, in: s ? s.in : null, out });
    store.record('exit', { gate: this.id, plate: c.plate, vehicle: c.vehicle, in: s ? s.in : null, out, minutes: Math.round(c.mins), fee: p.fee, full: c.full,
      method: p.method, balance: p.balance, card: p.card, payRef: p.payRef || c.ref, member: p.member || (c.member && c.member.id) || null });
    this.open('exit', { state: 'paid', fee: p.fee, method: p.method, balance: p.balance, holdSeconds: 6 });
  }

  /* ---- barrier ---- */
  open(reason, view) {
    if (!this.cur) this.cur = { stage: 'open', plate: '' };
    this.cur.stage = 'open'; this.cur.passing = false;
    this.ctl.open(); this.ctl.led('G'); this.show(view);
    this.log('barrier OPEN', reason, this.cur.plate);
    clearTimeout(this.cur.timer);
    this.cur.timer = setTimeout(() => this.passed(true), (this.cfg.openSeconds || 30) * 1000);
  }
  passed(timeout) {
    if (!this.cur || this.cur.stage !== 'open') return;
    clearTimeout(this.cur.timer);
    this.ctl.close(); this.ctl.led('OFF'); this.log('barrier CLOSE', timeout ? '(timeout)' : '(vehicle passed)');
    this.cur = null;
    setTimeout(() => { if (!this.cur) this.show({ state: 'idle' }); }, 1500);
  }
  manualOpen(by, note) { store.record('manual_open', { gate: this.id, by, note, plate: this.cur && this.cur.plate }); if (this.cur) clearTimeout(this.cur.timer); this.cur = null; this.open('manual', { state: 'paid', fee: 0, method: 'Dibuka petugas', holdSeconds: 6 }); }
  help(src) { store.record('help', { gate: this.id, src, plate: this.cur && this.cur.plate, state: this.view.state }); this.log('HELP requested'); const back = this.view; this.show({ state: 'help', holdSeconds: 15 });
    setTimeout(() => { if (this.view.state === 'help') { if (this.cur && this.cur.stage === 'fee') this.showFee(); else if (!this.cur) this.show({ state: 'idle' }); else this.show(back); } }, 15000); }
  snapshot() { return { id: this.id, mode: this.mode, view: this.view.state, plate: this.cur && this.cur.plate, stage: this.cur && this.cur.stage, fee: this.cur && this.cur.fee, displays: this.displays.size, controller: this.ctl.online }; }
}
const mask = c => c ? String(c).replace(/^(.{4}).*(.{4})$/, '$1••••$2') : undefined;

const GATES = new Map((CFG.gates || []).map(g => [g.id.toUpperCase(), new Gate(g)]));
if (!GATES.size) { console.error('No gates in config'); process.exit(1); }
const gateOf = id => GATES.get(String(id || '').toUpperCase()) || (GATES.size === 1 ? [...GATES.values()][0] : null);

/* ======================= backend sync ======================= */
async function sync() {
  if (!BACKEND.url) return;
  const base = BACKEND.url.replace(/\/$/, ''), hdr = { 'content-type': 'application/json', authorization: 'Bearer ' + (BACKEND.apiKey || '') };
  try {
    const batch = store.outbox.slice(0, 200);
    if (batch.length) {
      const r = await fetch(base + '/events', { method: 'POST', headers: hdr, body: JSON.stringify({ site: CFG.site, events: batch }), signal: AbortSignal.timeout(8000) });
      if (!r.ok) throw new Error('events HTTP ' + r.status);
      store.ack(batch.map(e => e.id)); log('synced', batch.length, 'events');
    } else {
      const r = await fetch(base + '/health', { headers: hdr, signal: AbortSignal.timeout(5000) }); if (!r.ok) throw new Error('health HTTP ' + r.status);
    }
    if (Date.now() - (sync.lastMembers || 0) > (BACKEND.membersSeconds || 300) * 1000) {
      const r = await fetch(base + '/members', { headers: hdr, signal: AbortSignal.timeout(8000) });
      if (r.ok) { const j = await r.json(); if (Array.isArray(j)) { const local = new Map((store.members || []).map(m => [m.id, m])); store.members = j.map(m => ({ ...m, saldo: m.saldo ?? (local.get(m.id) || {}).saldo })); store.save(); } sync.lastMembers = Date.now(); }
    }
    setBackend(true);
  } catch (e) { if (backendOnline) log('backend offline:', e.message); setBackend(false); }
}
function setBackend(on) { if (on === backendOnline) return; backendOnline = on; for (const g of GATES.values()) g.status(); }
setInterval(sync, (BACKEND.syncSeconds || 15) * 1000); sync();

/* ======================= HTTP + WebSocket ======================= */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json', '.woff2': 'font/woff2' };
const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'cache-control': 'no-store' }); res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body)); };
function auth(req, url, token) {
  if (!token) return true;
  const got = (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || req.headers['x-api-key'] || url.searchParams.get('token') || '';
  const a = Buffer.from(String(got)), b = Buffer.from(String(token)); return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function body(req) { return new Promise(r => { let d = ''; req.on('data', c => { d += c; if (d.length > 2e6) req.destroy(); }); req.on('end', () => r(d)); }); }
function parseLpr(raw, url) {
  let j = null; try { j = JSON.parse(raw); } catch (_) {}
  const pick = re => { const m = raw.match(re); return m ? m[1].trim() : undefined; };
  const plate = j ? (j.plate || j.plateNumber || j.license_plate || j.licensePlate || (j.Plate && j.Plate.PlateNumber)) : pick(/<(?:licensePlate|plateNumber|PlateNumber|plate)>([^<]+)</i);
  const conf = j ? (j.confidence ?? j.conf) : pick(/<(?:confidenceLevel|confidence)>([\d.]+)</i);
  const type = j ? j.type || j.vehicleType : pick(/<vehicleType>([^<]+)</i);
  const gate = url.searchParams.get('gate') || (j && j.gate);
  const T = { car: 'car', vehicle: 'car', sedan: 'car', suv: 'car', mpv: 'car', motorcycle: 'moto', moto: 'moto', motorbike: 'moto', truck: 'truck', lorry: 'truck', bus: 'bus' };
  return { gate, plate, confidence: conf != null ? +(+conf).toFixed(1) : undefined, type: T[String(type || '').toLowerCase()] };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), p = url.pathname;
  try {
    if (req.method === 'GET' && p === '/health') return send(res, 200, { ok: true, site: CFG.site, backend: backendOnline, outbox: store.outbox.length, peers: peers.status(), gates: [...GATES.values()].map(g => g.snapshot()) });
    if (req.method === 'GET' && (p === '/' || p === '/panel')) return send(res, 200, fs.readFileSync(path.join(__dirname, 'public', 'panel.html')), MIME['.html']);
    if (req.method === 'GET' && p === '/display') { const g = gateOf(url.searchParams.get('gate')); res.writeHead(302, { location: `/display.html?gate=${encodeURIComponent(g ? g.id : 'OUT-1')}&site=${encodeURIComponent(CFG.site || '')}&ws=auto${['lang','lite','theme','idle'].filter(k => url.searchParams.has(k)).map(k => '&' + k + '=' + encodeURIComponent(url.searchParams.get(k))).join('')}` }); return res.end(); }
    if (req.method === 'GET' && (p === '/display.html' || p.startsWith('/assets/'))) {
      const f = path.join(ROOT, path.normalize(p).replace(/^([/\\])+/, ''));
      if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) return send(res, 404, { error: 'not found' });
      return send(res, 200, fs.readFileSync(f), MIME[path.extname(f)] || 'application/octet-stream');
    }
    if (req.method === 'GET' && p === '/api/state') { if (!auth(req, url, CFG.adminToken)) return send(res, 401, { error: 'unauthorized' }); return send(res, 200, { gates: [...GATES.values()].map(g => g.snapshot()), sessions: Object.values(store.sessions), outbox: store.outbox.length, backend: backendOnline }); }
    if (p === '/api/peer/sessions' && req.method === 'GET') { if (!CFG.peerToken || !auth(req, url, CFG.peerToken)) return send(res, 401, { error: 'unauthorized' }); return send(res, 200, { sessions: Object.values(store.sessions), closed: store.closed }); }
    if (req.method !== 'POST') return send(res, 404, { error: 'not found' });
    const raw = await body(req); let j = {}; try { j = JSON.parse(raw || '{}'); } catch (_) {}
    if (p === '/api/peer' && req.method === 'POST') { if (!CFG.peerToken || !auth(req, url, CFG.peerToken)) return send(res, 401, { error: 'unauthorized' }); return send(res, 200, { ok: true, applied: peers.apply(j.events) }); }

    if (p === '/api/lpr') {                               // camera / ANPR push
      if (!auth(req, url, CFG.lprToken)) return send(res, 401, { error: 'unauthorized' });
      const e = parseLpr(raw, url), g = gateOf(e.gate); if (!g) return send(res, 400, { error: 'unknown gate, add ?gate=OUT-1' });
      return send(res, 200, g.plate(e));
    }
    if (p === '/api/qris/paid') {                         // called by your backend when the PSP webhook says paid
      if (!auth(req, url, BACKEND.apiKey || CFG.adminToken)) return send(res, 401, { error: 'unauthorized' });
      for (const g of GATES.values()) if (g.qris && g.qris.paid(j.ref, { amount: j.amount, issuer: j.issuer })) return send(res, 200, { ok: true, gate: g.id });
      return send(res, 404, { error: 'unknown ref' });
    }
    if (!auth(req, url, CFG.adminToken)) return send(res, 401, { error: 'unauthorized' });
    const g = gateOf(j.gate);
    if (p === '/api/open') { if (!g) return send(res, 400, { error: 'unknown gate' }); g.manualOpen(j.by || 'operator', j.note); return send(res, 200, { ok: true }); }
    if (p === '/api/help/clear') { if (g && g.view.state === 'help') g.reset(); return send(res, 200, { ok: true }); }
    if (p === '/api/members') { if (!Array.isArray(j)) return send(res, 400, { error: 'array expected' }); store.members = j; store.save(); return send(res, 200, { ok: true, count: j.length }); }
    if (p === '/api/sim') {                               // simulator (panel page / tests); disable with "simulator": false
      if (CFG.simulator === false) return send(res, 403, { error: 'simulator disabled' });
      if (!g) return send(res, 400, { error: 'unknown gate' });
      const a = j.action;
      if (a === 'arrive') { g.ctl.sim('LOOP1 1'); setTimeout(() => g.plate({ plate: j.plate || 'G 1784 KT', type: j.type || 'car', confidence: j.confidence || 98.4 }), 1200); }
      else if (a === 'plate') g.plate({ plate: j.plate, type: j.type, confidence: j.confidence });
      else if (a === 'tap') { if (!g.emoney) return send(res, 400, { error: 'no reader on entry gate' }); g.emoney.sim(j.bank || 'MANDIRI', j.balance ?? 250000); }
      else if (a === 'qris') { if (!g.cur || !g.cur.ref) return send(res, 400, { error: 'no pending payment' }); g.qris.paid(g.cur.ref, { issuer: j.issuer || 'GoPay' }); }
      else if (a === 'member') { const m = store.member(j.id) || (store.members || [])[0]; if (!m) return send(res, 400, { error: 'no members' }); g.scanner.sim(MEMBER.secret ? rules.makeMemberQR(MEMBER, m.id, m.plate) : 'invalid'); }
      else if (a === 'scan') g.scanner.sim(j.text);
      else if (a === 'pass') { g.ctl.sim('LOOP2 1'); setTimeout(() => { g.ctl.sim('LOOP2 0'); g.ctl.sim('LOOP1 0'); }, 1200); }
      else if (a === 'help') g.ctl.sim('HELP');
      else if (a === 'reset') g.reset();
      else if (a === 'offline') setBackend(!!j.online);
      else return send(res, 400, { error: 'unknown action' });
      return send(res, 200, { ok: true, gate: g.snapshot() });
    }
    return send(res, 404, { error: 'not found' });
  } catch (e) { log('http error', e.stack || e); send(res, 500, { error: 'internal' }); }
});

attach(server, '/ws', (client, url) => {
  const g = gateOf(url.searchParams.get('gate'));
  if (!g) { client.send({ type: 'error', error: 'unknown gate' }); return; }
  g.addDisplay(client);
  client.on('message', m => { let d; try { d = JSON.parse(m); } catch (_) { return; } if (d.type === 'help') g.help('screen'); });
  log(`[${g.id}] display connected (${g.displays.size})`);
});

const port = (CFG.http && CFG.http.port) || 8080, host = (CFG.http && CFG.http.host) || '0.0.0.0';
server.listen(port, host, () => log(`GetPark bridge · ${CFG.site || ''} · http://${host}:${port}  gates: ${[...GATES.keys()].join(', ')}${BACKEND.url ? '' : ' · standalone (no backend)'}`));
const bye = () => { try { store.flush(); } catch (_) {} process.exit(0); };
process.on('SIGINT', bye); process.on('SIGTERM', bye);
