// Tariff and member QR rules — same formulas as the dashboard (assets/js/03-data.js, 11-qr-member.js).
'use strict';
const crypto = require('crypto');

// tariff[type] = [first hour, each next hour, daily cap]
function fee(tariff, type, minutes) {
  const [a, b, c] = tariff[type] || tariff.car;
  const h = Math.max(1, Math.ceil(minutes / 60));
  const days = Math.ceil(h / 24);
  return Math.min(c * days, a + (h - 1) * b);
}
function memberFee(full, discount) { return Math.max(500, Math.round(full * (1 - discount) / 500) * 500); }

// Member QR: GPM1|<memberId>|<plate no spaces>|<time slot>|<signature>
// Production signature: first 10 hex chars of HMAC-SHA256(secret, "id|plate|slot").
// Demo signature (dashboard demo app): FNV-1a of id+slot+"gp" in base 36, 6 chars — only when acceptDemo=true.
const fnv = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const sign = (secret, id, plate, slot) => crypto.createHmac('sha256', secret).update(`${id}|${plate}|${slot}`).digest('hex').slice(0, 10);

function parseMemberQR(text, cfg, now = Date.now()) {
  const p = String(text || '').trim().split('|');
  if (p.length !== 5 || p[0] !== 'GPM1') return { ok: false, reason: 'format' };
  const [, id, plate, slotS, sig] = p, slot = +slotS, ttl = cfg.ttl || 30;
  const cur = Math.floor(now / 1000 / ttl);
  if (!Number.isFinite(slot) || slot < cur - 1 || slot > cur + 1) return { ok: false, reason: 'exp', id };
  const good = (cfg.secret && safeEq(sig, sign(cfg.secret, id, plate, slot))) || (cfg.acceptDemo && sig === fnv(id + slot + 'gp').toString(36).slice(0, 6));
  if (!good) return { ok: false, reason: 'sig', id };
  return { ok: true, id, plate, slot };
}
function safeEq(a, b) { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); }
function makeMemberQR(cfg, id, plate, now = Date.now()) {
  const slot = Math.floor(now / 1000 / (cfg.ttl || 30)), pl = String(plate).replace(/\s/g, '');
  return `GPM1|${id}|${pl}|${slot}|${sign(cfg.secret, id, pl, slot)}`;
}
module.exports = { fee, memberFee, parseMemberQR, makeMemberQR };
