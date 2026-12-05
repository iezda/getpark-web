/* GetPark · Layar mesin gerbang
   Pakai:  /display?gate=OUT-1&site=KITB%20Batang&lang=id&ws=ws://192.168.10.2:8080/display/OUT-1
   Tanpa ?ws= halaman berjalan dalam mode demo. Event dari software mesin bisa dikirim lewat:
   - WebSocket (?ws=...)            → pesan JSON
   - window.postMessage(obj, '*')   → dari aplikasi pembungkus (WebView)
   - window.GetParkDisplay.show(obj)
   Format event lihat README (bagian "Layar mesin"). */
(() => {
const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CFG = {
  gate: (Q.get('gate') || 'OUT-1').toUpperCase(),
  site: Q.get('site') || 'KITB Batang',
  lang: ['id','en','zh'].includes(Q.get('lang')) ? Q.get('lang') : 'id',
  ws: Q.get('ws'),
  demo: Q.get('demo') === '1' || !Q.get('ws'),
  idle: +Q.get('idle') || 8,
};
if (CFG.ws === 'auto') CFG.ws = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
if (CFG.ws && !/[?&]gate=/.test(CFG.ws)) CFG.ws += (CFG.ws.includes('?') ? '&' : '?') + 'gate=' + encodeURIComponent(CFG.gate);
CFG.mode = (Q.get('mode') || (CFG.gate.startsWith('IN') ? 'entry' : 'exit'));
if (Q.get('theme') === 'light') $('#kiosk').classList.add('light');
if (Q.get('cursor') === '1') document.body.classList.add('cursor');
// Mode ringan untuk perangkat kecil (Raspberry Pi Zero 2 W, tablet murah): ?lite=1 paksa, ?lite=0 matikan.
// Otomatis aktif bila RAM perangkat <= 1 GB atau CPU <= 4 inti ARM.
CFG.lite = Q.get('lite') === '1' || (Q.get('lite') !== '0' && ((navigator.deviceMemory && navigator.deviceMemory <= 1) || (/arm|aarch64/i.test(navigator.platform || '') && (navigator.hardwareConcurrency || 8) <= 4)));
if (CFG.lite) document.documentElement.classList.add('lite');

const D = {
id:{welcome:"Selamat datang",idle_in:"Silakan maju perlahan sampai di depan palang",idle_out:"Siapkan kartu e-money, QRIS, atau QR member",noticket:"Tanpa tiket: plat nomor Anda adalah tiketnya",detect:"Membaca plat nomor…",hold:"Mohon berhenti sebentar",plate_ok:"Plat terbaca",member_hi:"Halo, {n}",entry_ok:"Silakan masuk",entry_time:"Waktu masuk",session:"Sesi parkir dibuka otomatis",duration:"Durasi parkir",to_pay:"Total bayar",tariff:"Tarif {t}",pay_with:"Pilih cara bayar",m_card:"Tap kartu e-money",m_card_s:"Mandiri · Flazz · Brizzi · TapCash · JakCard",m_qris:"Scan QRIS",m_qris_s:"Pakai aplikasi bank atau e-wallet apa pun",m_mem:"QR member",m_mem_s:"Tunjukkan QR dari aplikasi GetPark",here_reader:"Tempel di reader",here_scan:"Arahkan ke pemindai",processing:"Memproses pembayaran…",dont_move:"Jangan lepaskan kartu dulu",paid:"Lunas. Terima kasih!",balance:"Sisa saldo",open:"Palang terbuka · Hati-hati di jalan",fail:"Pembayaran gagal",retry:"Coba lagi atau pilih cara bayar lain",help_hint:"Butuh bantuan? Tekan tombol bantuan",help_t:"Petugas sedang menuju ke Anda",help_s:"Mohon tetap di dalam kendaraan",offline:"Mode lokal: transaksi tetap dicatat dan disinkronkan nanti",on:"Online",off:"Lokal",gin:"GERBANG MASUK",gout:"GERBANG KELUAR",demo:"Mode demo",h:"j",m:"m",conf:"keyakinan",
 types:{car:"Mobil",moto:"Motor",truck:"Truk",bus:"Bus"},r:{bal:"Saldo tidak cukup",read:"Kartu tidak terbaca, tempel lebih lama",exp:"QR member sudah kedaluwarsa, buka ulang di aplikasi",net:"Koneksi ke bank terputus",sig:"QR tidak dikenali",plate:"QR member bukan untuk kendaraan ini",inactive:"Keanggotaan tidak aktif"},dn:["Min","Sen","Sel","Rab","Kam","Jum","Sab"]},
en:{welcome:"Welcome",idle_in:"Please drive slowly up to the barrier",idle_out:"Have your e-money card, QRIS or member QR ready",noticket:"No ticket needed: your plate is your ticket",detect:"Reading number plate…",hold:"Please hold for a moment",plate_ok:"Plate recognised",member_hi:"Hello, {n}",entry_ok:"Please drive in",entry_time:"Entry time",session:"Parking session opened automatically",duration:"Parking time",to_pay:"Amount due",tariff:"{t} rate",pay_with:"Choose how to pay",m_card:"Tap e-money card",m_card_s:"Mandiri · Flazz · Brizzi · TapCash · JakCard",m_qris:"Scan QRIS",m_qris_s:"Use any bank or e-wallet app",m_mem:"Member QR",m_mem_s:"Show the QR in the GetPark app",here_reader:"Tap on the reader",here_scan:"Hold to the scanner",processing:"Processing payment…",dont_move:"Keep the card in place",paid:"Paid. Thank you!",balance:"Remaining balance",open:"Barrier open · Drive safely",fail:"Payment failed",retry:"Try again or choose another method",help_hint:"Need help? Press the help button",help_t:"An attendant is on the way",help_s:"Please stay in your vehicle",offline:"Local mode: transactions are stored and synced later",on:"Online",off:"Local",gin:"ENTRY GATE",gout:"EXIT GATE",demo:"Demo mode",h:"h",m:"m",conf:"confidence",
 types:{car:"Car",moto:"Motorcycle",truck:"Truck",bus:"Bus"},r:{bal:"Insufficient balance",read:"Card not read, hold it a little longer",exp:"Member QR has expired, reopen it in the app",net:"Bank connection lost",sig:"QR not recognised",plate:"This member QR is for another vehicle",inactive:"Membership is not active"},dn:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"]},
zh:{welcome:"欢迎光临",idle_in:"请缓慢驶至道闸前",idle_out:"请准备好电子卡、QRIS 或会员二维码",noticket:"无需停车票：车牌即凭证",detect:"正在识别车牌…",hold:"请稍候",plate_ok:"车牌已识别",member_hi:"您好，{n}",entry_ok:"请进入",entry_time:"入场时间",session:"停车会话已自动开启",duration:"停车时长",to_pay:"应付金额",tariff:"{t}费率",pay_with:"选择支付方式",m_card:"刷电子卡",m_card_s:"Mandiri · Flazz · Brizzi · TapCash · JakCard",m_qris:"扫描 QRIS",m_qris_s:"可使用任意银行或电子钱包应用",m_mem:"会员二维码",m_mem_s:"出示 GetPark 应用中的二维码",here_reader:"请贴近读卡器",here_scan:"请对准扫描器",processing:"正在处理付款…",dont_move:"请勿移开卡片",paid:"支付成功，谢谢！",balance:"余额",open:"道闸已抬起 · 一路平安",fail:"支付失败",retry:"请重试或选择其他方式",help_hint:"需要帮助？请按求助按钮",help_t:"工作人员正在赶来",help_s:"请留在车内",offline:"本地模式：交易已保存，稍后同步",on:"在线",off:"本地",gin:"入口",gout:"出口",demo:"演示模式",h:"小时",m:"分",conf:"置信度",
 types:{car:"轿车",moto:"摩托车",truck:"卡车",bus:"巴士"},r:{bal:"余额不足",read:"未读到卡片，请多贴一会儿",exp:"会员二维码已过期，请在应用中重新打开",net:"银行连接中断",sig:"无法识别二维码",plate:"该会员二维码不属于此车辆",inactive:"会员资格未生效"},dn:["日","一","二","三","四","五","六"]}};
let L = CFG.lang;
const t = (k, v = {}) => { let s = D[L][k] ?? D.id[k] ?? k; for (const x in v) s = s.replace('{' + x + '}', v[x]); return s; };
const rp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
const dur = m => { m = Math.max(0, Math.round(m || 0)); const h = Math.floor(m / 60); return (h ? h + t('h') + ' ' : '') + String(m % 60).padStart(h ? 2 : 1, '0') + t('m'); };
const hhmm = d => { d = d ? new Date(d) : new Date(); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
const PAYS = [['QRIS','#1450ff'],['e-Money','#f5a300'],['Flazz','#12b76a'],['Brizzi','#f04438'],['TapCash','#8b5cf6'],['JakCard','#06b6d4'],['QR Member','#ec4899']];
const ICON_OK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path class="chk" d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICON_X = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path class="chk" d="M7 7l10 10M17 7L7 17"/></svg>';
const ICON_HELP = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.6 4-5.5 7-5.5s5.8 1.9 7 5.5"/></svg>';

function qrSVG(txt) {
  try { if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(txt); q.make(); return q.createSvgTag(4, 0); } } catch (e) {}
  return '<svg viewBox="0 0 21 21" xmlns="http://www.w3.org/2000/svg"><rect width="21" height="21" fill="#fff"/><path d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0z" fill="#000"/><path d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2z" fill="#fff"/><path d="M9 2h2v2H9zM9 9h3v3H9zM14 10h2v2h-2zM10 15h2v4h-2zM16 15h3v2h-3z" fill="#000"/></svg>';
}

/* ---------- state rendering ---------- */
let cur = { state: 'idle' }, backT = null;
function chrome() {
  document.documentElement.lang = L === 'zh' ? 'zh-CN' : L;
  $('#site').textContent = CFG.site;
  $('#gate').innerHTML = esc(CFG.mode === 'entry' ? t('gin') : t('gout')) + ' · <b>' + esc(CFG.gate) + '</b>';
  $('#pays').innerHTML = PAYS.filter(p => CFG.mode === 'exit' || p[0] === 'QR Member').map(p => `<span class="kpay" style="--c:${p[1]}"><i></i>${esc(p[0])}</span>`).join('');
  $('#helpHint').innerHTML = `<i>!</i>${esc(t('help_hint'))}`;
  $('#offline').textContent = t('offline');
}
const S = {
  idle: e => `<div class="scr"><div class="cam"><svg class="gpm" aria-hidden="true"><use href="#gp-mark"/></svg></div><div class="h1">${esc(t('welcome'))}</div><div class="h2">${esc(CFG.mode === 'entry' ? t('idle_in') : t('idle_out'))}</div><div class="sub">${esc(t('noticket'))}</div><div class="arrow">▼</div></div>`,
  detect: e => `<div class="scr"><div class="kplate scan">${esc(e.plate || '· · · ·')}</div><div class="h1">${esc(t('detect'))}</div><div class="h2">${esc(t('hold'))}</div></div>`,
  plate: e => `<div class="scr"><div class="pills"><span class="pill go">✓ ${esc(t('plate_ok'))}</span>${e.confidence ? `<span class="pill">${esc(e.confidence)}% ${esc(t('conf'))}</span>` : ''}</div><div class="kplate">${esc(e.plate)}</div><div class="pills"><span class="pill">${esc(t('types')[e.vehicle] || e.vehicle || '')}</span>${e.member ? `<span class="pill yl">★ ${esc(t('m_mem'))}</span>` : ''}</div>${e.member ? `<div class="h2">${esc(t('member_hi', { n: e.member }))}</div>` : ''}</div>`,
  entry_ok: e => `<div class="scr"><div class="ring go">${ICON_OK}</div><div class="h1">${esc(t('entry_ok'))}</div><div class="kplate sm">${esc(e.plate || '')}</div><div class="h2">${esc(t('entry_time'))} <span class="yl">${esc(hhmm(e.entryTime))}</span> · ${esc(t('session'))}</div><div class="gatebar"><i></i><b></b></div></div>`,
  fee: e => { const to = Math.max(10, +e.timeout || 90); const qr = e.qrSvg && /^<svg[\s>]/.test(e.qrSvg) && !/<script|on\w+=/i.test(e.qrSvg) ? e.qrSvg : qrSVG(e.qris || ('00020101021226650016ID.CO.GETPARK.WWW0118' + CFG.gate + '5204751153033605405' + (e.fee || 0) + '5802ID5907GETPARK6006BATANG6304DEMO'));
    return `<div class="scr"><div class="fee"><div class="fl"><div class="kplate sm">${esc(e.plate || '')}</div><div class="lbl">${esc(t('duration'))}</div><div class="dur">${e.duration == null ? '—' : esc(dur(e.duration))}</div><div class="lbl">${esc(t('to_pay'))}</div><div class="amt">${esc(rp(e.fee))}</div><div class="tar">${esc(t('tariff', { t: t('types')[e.vehicle] || '' }))}${e.tariffNote ? ' · ' + esc(e.tariffNote) : ''}</div></div>
      <div><div class="h2" style="margin-bottom:2vmin">${esc(t('pay_with'))}</div><div class="meths">
        <div class="meth"><div class="mi card"><i></i></div><b>${esc(t('m_card'))}</b><small>${esc(t('m_card_s'))}</small><span class="here">${esc(t('here_reader'))} ▼</span></div>
        ${e.qrSvg || e.qris || CFG.demo ? `<div class="meth"><div class="mi qr">${qr}</div><b>${esc(t('m_qris'))}</b><small>${esc(t('m_qris_s'))}</small></div>` : ''}
        <div class="meth"><div class="mi mem"><i></i></div><b>${esc(t('m_mem'))}</b><small>${esc(t('m_mem_s'))}</small><span class="here">${esc(t('here_scan'))} ▼</span></div>
      </div></div><div class="cd"><i style="animation-duration:${to}s"></i></div></div></div>`; },
  processing: e => `<div class="scr"><div class="spin"></div><div class="h1">${esc(t('processing'))}</div><div class="h2">${esc(e.method || '')}${e.method && /money|flazz|brizzi|tapcash|jakcard/i.test(e.method) ? ' · ' + esc(t('dont_move')) : ''}</div></div>`,
  paid: e => `<div class="scr"><div class="ring go">${ICON_OK}</div><div class="h1">${esc(t('paid'))}</div><div class="h2"><span class="yl">${esc(rp(e.fee))}</span>${e.method ? ' · ' + esc(e.method) : ''}${e.balance != null ? ' · ' + esc(t('balance')) + ' ' + esc(rp(e.balance)) : ''}</div><div class="sub">${esc(t('open'))}</div><div class="gatebar"><i></i><b></b></div></div>`,
  fail: e => `<div class="scr"><div class="ring stop">${ICON_X}</div><div class="h1">${esc(t('fail'))}</div><div class="h2">${esc((t('r')[e.reason]) || e.reason || '')}</div><div class="sub">${esc(t('retry'))}</div></div>`,
  help: e => `<div class="scr"><div class="ring wait">${ICON_HELP}</div><div class="h1">${esc(t('help_t'))}</div><div class="h2">${esc(t('help_s'))}</div></div>`,
};
const AUTO_IDLE = { entry_ok: 1, paid: 1, fail: 1, help: 1 };
function show(e) {
  if (!e || typeof e !== 'object') return;
  if (e.type === 'status') { setOnline(e.online !== false); return; }
  if (e.type === 'config') { if (e.lang && D[e.lang]) L = e.lang; if (e.site) CFG.site = e.site; if (e.gate) CFG.gate = e.gate; chrome(); render(); return; }
  if (!S[e.state]) return;
  cur = e; render();
  clearTimeout(backT);
  if (AUTO_IDLE[e.state]) backT = setTimeout(() => show({ state: 'idle' }), (e.holdSeconds || CFG.idle) * 1000);
}
function render() { $('#stage').innerHTML = S[cur.state](cur); }
function setOnline(on) { $('#net').classList.toggle('off', !on); $('#net span').textContent = on ? t('on') : t('off'); $('#offline').hidden = on; }

/* ---------- clock ---------- */
function tick() { const d = new Date(); $('#clock').textContent = hhmm(d) + ':' + String(d.getSeconds()).padStart(2, '0'); }
setInterval(tick, 1000); tick();

/* ---------- inputs: WebSocket, postMessage, JS API ---------- */
window.GetParkDisplay = { show, setLang: l => show({ type: 'config', lang: l }), setOnline };
window.addEventListener('message', ev => { let d = ev.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (_) { return; } } show(d); });
function connect() {
  let ws; try { ws = wsRef = new WebSocket(CFG.ws); } catch (e) { setOnline(false); return; }
  ws.onopen = () => { setOnline(true); try { ws.send(JSON.stringify({ type: 'hello', gate: CFG.gate, mode: CFG.mode })); } catch (_) {} };
  ws.onmessage = m => { try { show(JSON.parse(m.data)); } catch (_) {} };
  ws.onclose = () => { setOnline(false); setTimeout(connect, 3000); };
  ws.onerror = () => { try { ws.close(); } catch (_) {} };
}

/* ---------- demo ---------- */
const DEMO_EXIT = [
  [{ state: 'idle' }, 5], [{ state: 'detect' }, 2.4], [{ state: 'plate', plate: 'G 1784 KT', vehicle: 'car', confidence: 98.6 }, 2.6],
  [{ state: 'fee', plate: 'G 1784 KT', vehicle: 'car', duration: 134, fee: 11000, timeout: 90 }, 7], [{ state: 'processing', method: 'e-Money Mandiri' }, 2.2],
  [{ state: 'paid', fee: 11000, method: 'e-Money Mandiri', balance: 248500, holdSeconds: 5 }, 5],
  [{ state: 'idle' }, 4], [{ state: 'detect' }, 2.2], [{ state: 'plate', plate: 'H 2390 AB', vehicle: 'truck', confidence: 97.2 }, 2.4],
  [{ state: 'fee', plate: 'H 2390 AB', vehicle: 'truck', duration: 62, fee: 10000, timeout: 90 }, 6], [{ state: 'processing', method: 'Brizzi BRI' }, 2], [{ state: 'fail', reason: 'bal', holdSeconds: 4 }, 4],
  [{ state: 'fee', plate: 'H 2390 AB', vehicle: 'truck', duration: 63, fee: 10000, timeout: 90 }, 5], [{ state: 'processing', method: 'QRIS' }, 2], [{ state: 'paid', fee: 10000, method: 'QRIS', holdSeconds: 5 }, 5],
  [{ state: 'help' }, 4]];
const DEMO_ENTRY = [
  [{ state: 'idle' }, 5], [{ state: 'detect' }, 2.4], [{ state: 'plate', plate: 'B 7712 GTK', vehicle: 'car', confidence: 99.1, member: 'CV Maju Jaya' }, 3],
  [{ state: 'entry_ok', plate: 'B 7712 GTK', holdSeconds: 5 }, 5], [{ state: 'idle' }, 4], [{ state: 'detect' }, 2], [{ state: 'plate', plate: 'G 5021 PQ', vehicle: 'moto', confidence: 96.4 }, 2.6], [{ state: 'entry_ok', plate: 'G 5021 PQ', holdSeconds: 5 }, 5]];
function demo() {
  const seq = CFG.mode === 'entry' ? DEMO_ENTRY : DEMO_EXIT; let i = 0;
  const badge = document.createElement('div'); badge.className = 'demo'; badge.textContent = t('demo') + ' · 1–9 · F · L'; document.body.appendChild(badge);
  const step = () => { const [e, s] = seq[i % seq.length]; i++; show({ ...e, entryTime: new Date() }); demoT = setTimeout(step, s * 1000); };
  let demoT; step();
  document.addEventListener('keydown', ev => {
    const keys = ['idle', 'detect', 'plate', 'entry_ok', 'fee', 'processing', 'paid', 'fail', 'help'];
    const n = +ev.key; if (n >= 1 && n <= 9) { clearTimeout(demoT); const k = keys[n - 1], ex = seq.find(x => x[0].state === k);
      show(ex ? { ...ex[0], entryTime: new Date() } : { state: k, plate: 'G 1784 KT', vehicle: 'car', fee: 11000, duration: 134, reason: 'read', method: 'QRIS' }); demoT = setTimeout(step, 15000); }
  });
}
document.addEventListener('keydown', ev => {
  if (ev.key === 'f' || ev.key === 'F') { try { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); } catch (_) {} }
  if (ev.key === 'l' || ev.key === 'L') { L = { id: 'en', en: 'zh', zh: 'id' }[L]; chrome(); render(); }
  if (ev.key === 'o' || ev.key === 'O') setOnline($('#offline').hidden ? false : true);
});

let wsRef = null, hp = null;
document.addEventListener('pointerdown', () => { hp = setTimeout(() => { if (wsRef && wsRef.readyState === 1) wsRef.send(JSON.stringify({ type: 'help' })); else show({ state: 'help' }); }, 2000); });
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => clearTimeout(hp)));
chrome(); setOnline(!CFG.ws); render();
if (CFG.ws) connect();
if (CFG.demo) demo();
})();
