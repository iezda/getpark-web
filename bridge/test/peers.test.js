// Two bridges (one Raspberry Pi per gate) sharing sessions over the LAN. Run: node test/peers.test.js
'use strict';
const { spawn } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), assert = require('assert');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const root = fs.mkdtempSync(path.join(os.tmpdir(), 'gpp-'));
const base = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config.example.json'), 'utf8'));
const PA = 19000 + Math.floor(Math.random() * 400), PB = PA + 500, TOK = 'adm', PEER = 'peer-secret-123';

function mk(name, port, gate, peerPort) {
  const dir = path.join(root, name); fs.mkdirSync(dir);
  const cfg = { ...base, http: { host: '127.0.0.1', port }, adminToken: TOK, dataDir: path.join(dir, 'data'), membersFile: path.join(dir, 'members.json'), duplicateSeconds: 1,
    gates: base.gates.filter(g => g.id === gate), peerToken: PEER, peers: [{ name: peerPort === PA ? 'IN' : 'OUT', url: `http://127.0.0.1:${peerPort}` }],
    member: { ...base.member, secret: 'test-secret-0123456789-abcdefghijklmnop' } };
  fs.writeFileSync(path.join(dir, 'config.json'), JSON.stringify(cfg));
  fs.copyFileSync(path.join(__dirname, '..', 'members.example.json'), path.join(dir, 'members.json'));
  return path.join(dir, 'config.json');
}
const cfgA = mk('pi-in', PA, 'IN-1', PB), cfgB = mk('pi-out', PB, 'OUT-1', PA);
const procs = [];
function start(cfg, tag) {
  const p = spawn(process.execPath, [path.join(__dirname, '..', 'getpark-bridge.js'), cfg], { stdio: ['ignore', 'pipe', 'pipe'] });
  p.out = ''; p.stdout.on('data', d => { p.out += d; if (process.env.V) process.stdout.write(tag + ' ' + d); }); p.stderr.on('data', d => { p.out += d; });
  procs.push(p); return p;
}
const api = (port, p, b) => fetch(`http://127.0.0.1:${port}${p}`, { method: b ? 'POST' : 'GET', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + TOK }, body: b && JSON.stringify(b) }).then(r => r.json());
const state = port => api(port, '/api/state');
const waitFor = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { const v = await f().catch(() => null); if (v) return v; await sleep(150); } throw new Error('timeout'); };
const up = port => waitFor(() => fetch(`http://127.0.0.1:${port}/health`).then(r => r.ok));

(async () => {
  let ok = 0; const t = async (n, f) => { await f(); ok++; console.log('  ✓', n); };
  const A = start(cfgA, '[IN ]'); await up(PA);

  await t('entry while exit Pi is off → queued', async () => {
    await api(PA, '/api/sim', { gate: 'IN-1', action: 'arrive', plate: 'G 1234 AB', type: 'car' });
    await waitFor(async () => (await state(PA)).sessions.some(s => s.plate === 'G 1234 AB'));
    await api(PA, '/api/sim', { gate: 'IN-1', action: 'pass' });
    const h = await waitFor(async () => { const j = await (await fetch(`http://127.0.0.1:${PA}/health`)).json(); return j.peers[0].queued >= 1 && j; });
    assert.strictEqual(h.peers[0].online, false);
  });

  let B;
  await t('exit Pi starts → receives the session', async () => {
    B = start(cfgB, '[OUT]'); await up(PB);
    await waitFor(async () => (await state(PB)).sessions.some(s => s.plate === 'G 1234 AB'));
    await waitFor(async () => (await (await fetch(`http://127.0.0.1:${PA}/health`)).json()).peers[0].queued === 0);
  });

  await t('exit uses the real entry time (not lost-session fee) and closes it on both Pis', async () => {
    await sleep(1500);
    await api(PB, '/api/sim', { gate: 'OUT-1', action: 'arrive', plate: 'G 1234 AB', type: 'car' });
    const g = await waitFor(async () => { const s = await state(PB); const x = s.gates[0]; return x.stage === 'paid' || x.view === 'fee' || x.view === 'paid' ? x : null; });
    assert.notStrictEqual(g.fee, 25000, 'should not charge the daily lost-session fee');
    if (g.view === 'fee' && g.fee) { await api(PB, '/api/sim', { gate: 'OUT-1', action: 'tap' }); }
    await waitFor(async () => !(await state(PB)).sessions.some(s => s.plate === 'G 1234 AB'));
    await waitFor(async () => !(await state(PA)).sessions.some(s => s.plate === 'G 1234 AB'));
    await api(PB, '/api/sim', { gate: 'OUT-1', action: 'pass' });
  });

  await t('unknown peer token rejected', async () => {
    const r = await fetch(`http://127.0.0.1:${PB}/api/peer`, { method: 'POST', headers: { authorization: 'Bearer nope' }, body: '{"events":[]}' });
    assert.strictEqual(r.status, 401);
    const r2 = await fetch(`http://127.0.0.1:${PB}/api/peer/sessions`); assert.strictEqual(r2.status, 401);
  });

  await t('re-entry after exit is kept (newer than the close)', async () => {
    await sleep(1200);
    await api(PA, '/api/sim', { gate: 'IN-1', action: 'arrive', plate: 'G 1234 AB', type: 'car' });
    await waitFor(async () => (await state(PB)).sessions.some(s => s.plate === 'G 1234 AB'));
    await api(PA, '/api/sim', { gate: 'IN-1', action: 'pass' });
  });

  await t('member saldo change is shared', async () => {
    await api(PA, '/api/sim', { gate: 'IN-1', action: 'arrive', plate: 'G 1784 KT', type: 'car' });
    await waitFor(async () => (await state(PB)).sessions.some(s => s.plate === 'G 1784 KT')); await api(PA, '/api/sim', { gate: 'IN-1', action: 'pass' });
    // make the stay longer than the grace period on the exit Pi only, so a fee is due
    await api(PB, '/api/sim', { gate: 'OUT-1', action: 'reset' });
    // backdate via peer API (as if it came from IN an hour ago)
    await fetch(`http://127.0.0.1:${PB}/api/peer`, { method: 'POST', headers: { authorization: 'Bearer ' + PEER, 'content-type': 'application/json' }, body: JSON.stringify({ events: [{ id: 'x1', type: 'exit', at: new Date().toISOString(), data: { plate: 'G 1784 KT', out: new Date().toISOString() } }, { id: 'x2', type: 'entry', at: new Date().toISOString(), data: { plate: 'G 1784 KT', vehicle: 'car', in: new Date(Date.now() + 1000 - 3 * 3600e3).toISOString(), gate: 'IN-1' } }] }) });
    await api(PB, '/api/sim', { gate: 'OUT-1', action: 'arrive', plate: 'G 1784 KT', type: 'car' });
    await waitFor(async () => (await state(PB)).gates[0].view === 'fee');
    await api(PB, '/api/sim', { gate: 'OUT-1', action: 'member', id: 'MBR-00128' });
    await waitFor(async () => (await state(PB)).gates[0].view === 'paid');
    const saldoB = (JSON.parse(fs.readFileSync(path.join(root, 'pi-out', 'data', 'members.json'), 'utf8')).find(m => m.id === 'MBR-00128').saldo);
    const saldoA = await waitFor(async () => { const m = JSON.parse(fs.readFileSync(path.join(root, 'pi-in', 'data', 'members.json'), 'utf8')).find(x => x.id === 'MBR-00128'); return m.saldo === saldoB ? m.saldo : null; });
    assert.strictEqual(saldoA, saldoB);
  });

  console.log(`\n${ok} passed`);
  procs.forEach(p => p.kill()); await sleep(600); try { fs.rmSync(root, { recursive: true, force: true }); } catch (_) {} process.exit(0);
})().catch(e => { console.error('\n✗', e.stack || e.message); for (const p of procs) console.error('--- log ---\n' + p.out); procs.forEach(p => p.kill()); process.exit(1); });
