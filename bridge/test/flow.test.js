// End-to-end test of the bridge with simulated devices. Run: node test/flow.test.js
'use strict';
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gpb-'));
const PORT = 18000 + Math.floor(Math.random() * 1000), TOK = 'test-token';
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config.example.json'), 'utf8'));
Object.assign(cfg, { http: { host: '127.0.0.1', port: PORT }, adminToken: TOK, dataDir: path.join(dir, 'data'), membersFile: path.join(dir, 'members.json'), duplicateSeconds: 1 });
cfg.member.secret = 'test-secret-0123456789-abcdefghijklmnop';
fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(cfg));
fs.copyFileSync(path.join(__dirname, '..', 'members.example.json'), path.join(dir, 'members.json'));

const proc = spawn(process.execPath, [path.join(__dirname, '..', 'getpark-bridge.js'), path.join(dir, 'config.json')], { stdio: ['ignore', 'pipe', 'inherit'] });
let out = ''; proc.stdout.on('data', d => { out += d; if (process.env.V) process.stdout.write(d); });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const B = `http://127.0.0.1:${PORT}`;
const api = async (p, b, tok = TOK) => { const r = await fetch(B + p, { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + tok }, body: JSON.stringify(b) }); return { status: r.status, j: await r.json() }; };
const sim = (gate, action, x = {}) => api('/api/sim', { gate, action, ...x });

function screen(gate) {
  const seen = []; const ws = new WebSocket(`ws://127.0.0.1:${PORT}/ws?gate=${gate}`);
  ws.onmessage = m => seen.push(JSON.parse(m.data));
  return { ws, seen, states: () => seen.filter(x => x.state).map(x => x.state), last: () => [...seen].reverse().find(x => x.state),
    until: async (st, ms = 6000) => { const t = Date.now(); while (Date.now() - t < ms) { const l = [...seen].reverse().find(x => x.state); if (l && l.state === st) return l; await sleep(50); } throw new Error(`${gate}: waited for ${st}, last=${JSON.stringify([...seen].reverse().find(x => x.state))}`); } };
}

(async () => {
  for (let i = 0; i < 50 && !out.includes('GetPark bridge'); i++) await sleep(100);
  let ok = 0; const t = (name, f) => f().then(() => { ok++; console.log('  ✓', name); });
  const IN = screen('IN-1'), OUT = screen('OUT-1'); await sleep(300);

  await t('display gets config + idle on connect', async () => { assert.strictEqual(IN.seen[0].type, 'config'); assert.strictEqual(IN.seen[0].gate, 'IN-1'); await IN.until('idle'); });
  await t('auth required for sim/open', async () => { assert.strictEqual((await api('/api/open', { gate: 'OUT-1' }, 'wrong')).status, 401); });

  await t('entry: plate → entry_ok → barrier → pass → idle', async () => {
    await sim('IN-1', 'arrive', { plate: 'G 1234 AB', type: 'car' });
    await IN.until('detect'); const p = await IN.until('plate'); assert.strictEqual(p.plate, 'G 1234 AB');
    const e = await IN.until('entry_ok'); assert.strictEqual(e.plate, 'G 1234 AB');
    await sim('IN-1', 'pass'); await IN.until('idle', 5000);
    const st = await (await fetch(B + '/api/state', { headers: { authorization: 'Bearer ' + TOK } })).json();
    assert(st.sessions.some(s => s.plate === 'G 1234 AB'));
  });

  await t('exit: fee (grace → free)', async () => {
    await sim('OUT-1', 'arrive', { plate: 'G 1234 AB' });
    const v = await OUT.until('paid'); assert.strictEqual(v.fee, 0);
    await sim('OUT-1', 'pass'); await OUT.until('idle', 5000);
  });

  await t('exit: unknown plate uses lost-session fee, QRIS shown as server SVG', async () => {
    await sim('OUT-1', 'arrive', { plate: 'K 9 ZZ', type: 'car' });
    const f = await OUT.until('fee'); assert.strictEqual(f.fee, 25000); assert(/^<svg/.test(f.qrSvg)); assert(f.qris.includes('ID.GETPARK'));
    await sim('OUT-1', 'tap', { bank: 'BRI', balance: 3000 });
    await OUT.until('processing'); const fl = await OUT.until('fail'); assert.strictEqual(fl.reason, 'bal');
    await OUT.until('fee', 6000);
    await sim('OUT-1', 'tap', { bank: 'MANDIRI', balance: 100000 });
    const p = await OUT.until('paid'); assert.strictEqual(p.method, 'e-Money Mandiri'); assert.strictEqual(p.balance, 75000);
    await sim('OUT-1', 'pass'); await OUT.until('idle', 5000);
  });

  await t('exit: QRIS paid callback', async () => {
    await sim('OUT-1', 'arrive', { plate: 'AB 1 CD', type: 'moto' });
    const f = await OUT.until('fee'); assert.strictEqual(f.fee, 10000);
    await sim('OUT-1', 'qris'); const p = await OUT.until('paid'); assert.strictEqual(p.method, 'QRIS');
    await sim('OUT-1', 'pass'); await OUT.until('idle', 5000);
  });

  await t('exit: member QR (50%, saldo deducted) and wrong-vehicle QR rejected', async () => {
    await sim('OUT-1', 'arrive', { plate: 'G 1784 KT', type: 'truck' });      // member MBR-00128, no entry record
    const f = await OUT.until('fee'); assert.strictEqual(f.fee, 60000);
    await sim('OUT-1', 'member', { id: 'MBR-00131' });                       // QR of another member
    assert.strictEqual((await OUT.until('fail')).reason, 'plate'); await OUT.until('fee', 6000);
    await sim('OUT-1', 'member', { id: 'MBR-00128' });
    const p = await OUT.until('paid'); assert.strictEqual(p.method, 'QR Member'); assert.strictEqual(p.fee, 30000); assert.strictEqual(p.balance, 1220000);
    await sim('OUT-1', 'pass'); await OUT.until('idle', 5000);
  });

  await t('forged / garbage QR rejected', async () => {
    await sim('OUT-1', 'arrive', { plate: 'B 2 QQ' }); await OUT.until('fee');
    await sim('OUT-1', 'scan', { text: 'GPM1|MBR-00128|G1784KT|' + Math.floor(Date.now() / 30000) + '|deadbeef00' });
    assert.strictEqual((await OUT.until('fail')).reason, 'sig');
    await sim('OUT-1', 'reset'); await OUT.until('idle');
  });

  await t('help button + manual open + offline banner', async () => {
    await sim('OUT-1', 'help'); await OUT.until('help');
    await api('/api/open', { gate: 'OUT-1', by: 'test' }); const p = await OUT.until('paid'); assert.strictEqual(p.method, 'Dibuka petugas');
    await sim('OUT-1', 'offline', { online: false }); await sleep(200);
    assert(OUT.seen.some(x => x.type === 'status' && x.online === false));
    await sim('OUT-1', 'offline', { online: true });
  });

  await t('LPR webhook: JSON and Hikvision-style XML', async () => {
    await sim('OUT-1', 'reset'); await sleep(1700);
    let r = await fetch(B + '/api/lpr?gate=IN-1', { method: 'POST', headers: { 'content-type': 'application/xml' }, body: '<EventNotificationAlert><ANPR><licensePlate>B 4321 TES</licensePlate><confidenceLevel>97</confidenceLevel><vehicleType>vehicle</vehicleType></ANPR></EventNotificationAlert>' });
    assert.strictEqual(r.status, 200); const p = await IN.until('plate'); assert.strictEqual(p.plate, 'B 4321 TES'); assert.strictEqual(p.confidence, 97);
    await IN.until('entry_ok'); await sim('IN-1', 'pass'); await IN.until('idle', 5000);
    const push = () => fetch(B + '/api/lpr', { method: 'POST', body: JSON.stringify({ gate: 'IN-1', plate: 'B 8888 DUP' }) }).then(x => x.json());
    const [a1, a2] = [await push(), await push()];
    assert.strictEqual(a1.ignored, undefined); assert.strictEqual(a2.ignored, 'duplicate');
    await IN.until('entry_ok'); await sim('IN-1', 'pass'); await IN.until('idle', 5000);
  });

  await t('events recorded to outbox', async () => {
    const h = await (await fetch(B + '/health')).json(); assert(h.outbox >= 6, 'outbox ' + h.outbox);
    const ev = fs.readdirSync(path.join(dir, 'data')).find(f => f.startsWith('events-')); const lines = fs.readFileSync(path.join(dir, 'data', ev), 'utf8').trim().split('\n').map(JSON.parse);
    const types = new Set(lines.map(l => l.type)); for (const k of ['entry', 'exit', 'pay_fail', 'help', 'manual_open']) assert(types.has(k), 'missing ' + k);
  });

  await t('display + assets served locally', async () => {
    const r = await fetch(B + '/display?gate=OUT-1', { redirect: 'manual' }); assert.strictEqual(r.status, 302); assert(r.headers.get('location').includes('ws=auto'));
    assert.strictEqual((await fetch(B + '/display.html')).status, 200); assert.strictEqual((await fetch(B + '/assets/js/display.js')).status, 200);
    assert.strictEqual((await fetch(B + '/assets/../bridge/config.json')).status, 404);
    assert.strictEqual((await fetch(B + '/%2e%2e/bridge/getpark-bridge.js')).status, 404);
  });

  console.log(`\n${ok} passed`);
  IN.ws.close(); OUT.ws.close(); proc.kill(); fs.rmSync(dir, { recursive: true, force: true }); process.exit(0);
})().catch(e => { console.error('\n✗', e.message, '\n--- bridge log ---\n' + out); proc.kill(); process.exit(1); });
