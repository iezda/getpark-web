#!/usr/bin/env node
// Build config.json for one Raspberry Pi = one gate.
//   node make-config.js --gate OUT-1 --peer http://192.168.10.11:8080 --peer-token <shared> [--controller uart|usb|sim] [--site "KITB Batang"] [--demo] [--out config.json]
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const a = process.argv.slice(2), opt = { peer: [] };
for (let i = 0; i < a.length; i++) {
  const k = a[i].replace(/^--/, ''), flag = ['demo', 'force'].includes(k);
  if (flag) opt[k] = true; else if (k === 'peer') opt.peer.push(a[++i]); else opt[k] = a[++i];
}
const gate = String(opt.gate || '').toUpperCase();
if (!/^(IN|OUT)-?\w*$/.test(gate)) { console.error('Pakai --gate IN-1 atau --gate OUT-1 (nama gerbang diawali IN atau OUT)'); process.exit(2); }
const out = path.resolve(opt.out || path.join(__dirname, '..', 'config.json'));
if (fs.existsSync(out) && !opt.force) { console.log('config sudah ada, tidak diubah:', out); process.exit(0); }

const rnd = n => crypto.randomBytes(n).toString('base64url');
const tpl = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config.hardware.example.json'), 'utf8'));
const entry = gate.startsWith('IN');
const g = JSON.parse(JSON.stringify(tpl.gates.find(x => x.mode === (entry ? 'entry' : 'exit'))));
g.id = gate;

const ctl = opt.controller || 'uart';
g.controller = ctl === 'sim' ? { type: 'sim' }
  : ctl === 'usb' ? { type: 'serial', port: '/dev/ttyUSB0', baud: 115200 }
  : { type: 'serial', port: '/dev/serial0', baud: 115200 };
if (opt.demo) { g.scanner = { type: 'sim' }; if (!entry) { g.emoney = { type: 'sim' }; g.qris = { type: 'sim' }; } if (ctl !== 'uart' && ctl !== 'usb') g.controller = { type: 'sim' }; }
else {
  // fill these in after plugging the devices in: ls -l /dev/serial/by-id/
  g.scanner = { type: 'serial', port: '/dev/serial/by-id/GANTI-pemindai-qr', baud: 9600 };
  if (!entry) g.emoney = { type: 'serial', port: '/dev/serial/by-id/GANTI-reader-emoney', baud: 115200 };
}

const cfg = {
  site: opt.site || tpl.site,
  lang: 'id',
  http: { host: '0.0.0.0', port: 8080 },
  adminToken: rnd(18),
  lprToken: rnd(12),
  simulator: !!opt.demo,
  graceMinutes: tpl.graceMinutes ?? 10,
  duplicateSeconds: 20,
  dataDir: 'data',
  membersFile: 'members.json',
  tariff: tpl.tariff || { car: [5000, 3000, 25000], moto: [2000, 1000, 10000], truck: [10000, 5000, 60000], bus: [10000, 5000, 60000] },
  member: { ...tpl.member, secret: opt['member-secret'] || tpl.member.secret, acceptDemo: !!opt.demo },
  backend: opt.backend ? { url: opt.backend, apiKey: opt['backend-key'] || '', syncSeconds: 15 } : { url: '', apiKey: '', syncSeconds: 15 },
  peerToken: opt['peer-token'] || '',
  peers: opt.peer.filter(Boolean).map((u, i) => ({ name: 'peer' + (i + 1), url: u })),
  gates: [g],
};
if (cfg.peers.length && !cfg.peerToken) { console.error('--peer-token wajib diisi (harus sama di semua Pi) bila memakai --peer'); process.exit(2); }
if (cfg.member.secret.startsWith('GANTI')) cfg.member.secret = rnd(32);
fs.writeFileSync(out, JSON.stringify(cfg, null, 2) + '\n', { mode: 0o640 });
console.log('config dibuat:', out);
console.log('  gerbang     :', gate, entry ? '(masuk)' : '(keluar)');
console.log('  controller  :', JSON.stringify(g.controller));
console.log('  peers       :', cfg.peers.map(p => p.url).join(', ') || '(tidak ada, berdiri sendiri)');
console.log('  adminToken  :', cfg.adminToken, ' ← simpan untuk panel operator');
console.log('  lprToken    :', cfg.lprToken, ' ← isi di pengaturan kamera');
if (cfg.peers.length) console.log('  CATATAN: member.secret harus sama di semua Pi. Salin nilai "member" dari Pi pertama, atau pakai --member-secret.');
