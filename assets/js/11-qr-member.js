/* GetPark · Pembayaran QR member */
/* ----- QR member ----- */
const QMT={id:{qm_t:"QR Member",qm_s:"Member cukup menunjukkan QR dari aplikasi GetPark ke mesin pemindai di gerbang. QR berganti otomatis supaya screenshot tidak bisa dipakai ulang.",qm_pick:"Pilih member",qm_gate:"Gerbang",qm_scan:"Scan QR di mesin",qm_old:"Coba QR lama (screenshot)",qm_refresh:"QR berganti dalam",qm_sec:"dtk",qm_valid:"Berlaku s.d.",qm_saldo:"Saldo member",qm_tier:"Paket",qm_app:"Aplikasi GetPark",qm_show:"Tunjukkan QR ini ke pemindai",qm_scanner:"Pemindai QR",qm_ready:"Siap memindai",qm_rate:"Tarif member (% dari tarif umum)",qm_ttl:"Masa berlaku QR (dtk)",qm_dyn:"QR dinamis anti-screenshot",qm_today:"Transaksi QR member hari ini",
 v1:"QR terbaca · tanda tangan valid",v2:"QR masih berlaku",v3:"Plat cocok dengan kamera ANPR",v4:"Status member aktif",v5:"Saldo member dipotong",v5in:"Sesi parkir dibuka",ok_open:"Palang terbuka",rej:"Ditolak",r_exp:"Masa member sudah habis",r_old:"QR sudah kedaluwarsa (kemungkinan screenshot)",r_saldo:"Saldo member tidak cukup",d_scanner:"Pemindai QR",f_mode:"Mode baca",inc_qr:"QR member ditolak",corp:"Korporat",mon:"Bulanan"},
en:{qm_t:"Member QR",qm_s:"Members simply show the QR in the GetPark app to the scanner at the gate. The QR rotates automatically so screenshots can't be reused.",qm_pick:"Choose member",qm_gate:"Gate",qm_scan:"Scan QR at the machine",qm_old:"Try an old QR (screenshot)",qm_refresh:"QR refreshes in",qm_sec:"s",qm_valid:"Valid until",qm_saldo:"Member balance",qm_tier:"Plan",qm_app:"GetPark app",qm_show:"Show this QR to the scanner",qm_scanner:"QR scanner",qm_ready:"Ready to scan",qm_rate:"Member rate (% of public tariff)",qm_ttl:"QR validity (s)",qm_dyn:"Dynamic anti-screenshot QR",qm_today:"Member QR transactions today",
 v1:"QR read · signature valid",v2:"QR still valid",v3:"Plate matches ANPR camera",v4:"Membership active",v5:"Member balance debited",v5in:"Parking session opened",ok_open:"Barrier open",rej:"Rejected",r_exp:"Membership has expired",r_old:"QR expired (likely a screenshot)",r_saldo:"Insufficient member balance",d_scanner:"QR scanners",f_mode:"Read mode",inc_qr:"Member QR rejected",corp:"Corporate",mon:"Monthly"},
zh:{qm_t:"会员二维码",qm_s:"会员只需在 GetPark 应用中出示二维码给道闸扫描器。二维码会自动更新，截图无法重复使用。",qm_pick:"选择会员",qm_gate:"道闸",qm_scan:"在机器上扫码",qm_old:"尝试旧二维码（截图）",qm_refresh:"二维码刷新倒计时",qm_sec:"秒",qm_valid:"有效期至",qm_saldo:"会员余额",qm_tier:"套餐",qm_app:"GetPark 应用",qm_show:"向扫描器出示此二维码",qm_scanner:"二维码扫描器",qm_ready:"等待扫码",qm_rate:"会员费率（占普通费率 %）",qm_ttl:"二维码有效期（秒）",qm_dyn:"动态防截图二维码",qm_today:"今日会员二维码交易",
 v1:"已读取二维码 · 签名有效",v2:"二维码仍在有效期内",v3:"车牌与 ANPR 摄像头一致",v4:"会员状态有效",v5:"已扣除会员余额",v5in:"已开启停车会话",ok_open:"道闸已抬起",rej:"已拒绝",r_exp:"会员已过期",r_old:"二维码已过期（可能是截图）",r_saldo:"会员余额不足",d_scanner:"二维码扫描器",f_mode:"读取模式",inc_qr:"会员二维码被拒",corp:"企业",mon:"月卡"}};
for(const k in QMT)Object.assign(T[k],QMT[k]);
const MBR=[{id:'MBR-00128',name:'PT Sinar Logistik',plate:'G 1784 KT',tier:'corp',d:120,saldo:1250000,ty:'truck'},{id:'MBR-00131',name:'Andi Pratama',plate:'H 2390 AB',tier:'mon',d:5,saldo:85000,ty:'car'},
 {id:'MBR-00139',name:'CV Maju Jaya',plate:'B 7712 GTK',tier:'corp',d:40,saldo:4000,ty:'car'},{id:'MBR-00102',name:'Rina Susanti',plate:'G 5021 PQ',tier:'mon',d:-2,saldo:60000,ty:'moto'}];
let qmSel=0,qmGate='OUT-1',qmBusy=false,qmOldSlot=null;
const qTTL=()=>Math.max(10,+((CFG.pay.qrm||{}).ttl)||30);
const qSlot=()=>Math.floor(Date.now()/1000/qTTL());
const qPayload=(m,slot)=>`GPM1|${m.id}|${m.plate.replace(/\s/g,'')}|${slot}|${hashS(m.id+slot+'gp').toString(36).slice(0,6)}`;
function qrSVG(txt){try{if(window.qrcode){const q=qrcode(0,'M');q.addData(txt);q.make();return q.createSvgTag(4,0)}}catch(e){}
  const n=25,R=mkR(hashS(txt));let s=`<svg viewBox="0 0 ${n} ${n}" xmlns="http://www.w3.org/2000/svg" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/>`;
  const fin=(x,y)=>`<rect x="${x}" y="${y}" width="7" height="7" fill="#000"/><rect x="${x+1}" y="${y+1}" width="5" height="5" fill="#fff"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#000"/>`;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){if((x<8&&y<8)||(x>n-9&&y<8)||(x<8&&y>n-9))continue;if(R()<.5)s+=`<rect x="${x}" y="${y}" width="1" height="1" fill="#000"/>`}
  return s+fin(0,0)+fin(n-7,0)+fin(0,n-7)+'</svg>'}
const expStr=d=>{const x=new Date();x.setDate(x.getDate()+d);return x.getDate()+'/'+(x.getMonth()+1)+'/'+x.getFullYear()};
function renderQM(){if(!$('#qmB'))return;const m=MBR[qmSel];
  $('#qmB').innerHTML=`<div class="qmw">
   <div class="qml"><div class="seg qms">${MBR.map((x,i)=>`<button data-qm="${i}" class="${i===qmSel?'on':''}">${esc(x.plate)}</button>`).join('')}</div>
    <div class="phone" id="qmPhone"><div class="pnotch"></div><div class="pscr">
      <div class="pap"><span class="logo on-dark"><svg class="gpm" aria-hidden="true"><use href="#gp-mark"/></svg><span class="gpw">Get<b>Park</b></span></span><small>${esc(t('qm_app'))}</small></div>
      <div class="pmem"><b>${esc(m.name)}</b><span>${esc(m.id)} · ${esc(t(m.tier))}</span></div>
      <div class="pqr" id="qmQR"></div><div class="pplate">${esc(m.plate)}</div>
      <div class="pcd"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" class="bg"/><circle cx="18" cy="18" r="15.5" class="fg" id="qmRing"/></svg><span><small>${esc(t('qm_refresh'))}</small><b id="qmCd"></b></span></div>
      <div class="pinfo"><span>${esc(t('qm_valid'))}<b class="${m.d<0?'bad':''}">${expStr(m.d)}</b></span><span>${esc(t('qm_saldo'))}<b id="qmSaldo">${rp(m.saldo)}</b></span></div>
      <small class="phint">${esc(t('qm_show'))}</small></div></div></div>
   <div class="qmr"><div class="scanner" id="qmScan"><div class="sch"><span>${esc(t('qm_scanner'))} · QRS-${qmGate.replace('-','')}</span><span class="scst" id="qmSt"><i></i>${esc(t('qm_ready'))}</span></div><div class="scwin"><div class="laser"></div><div class="scq" id="qmSq"></div></div></div>
    <div class="flt qmc"><label class="sf"><span>${esc(t('qm_gate'))}</span><select id="qmG">${['IN-1','IN-2','OUT-1','OUT-2'].map(g=>`<option${g===qmGate?' selected':''}>${g}</option>`).join('')}</select></label>
     <button class="btn b-blue" id="qmGo">${esc(t('qm_scan'))}</button><button class="btn b-line" id="qmOld">${esc(t('qm_old'))}</button></div>
    <div class="vsteps" id="qmV"></div><div class="vres" id="qmRes"></div></div></div>`;
  drawQR(true)}
let qLast=null;
function drawQR(force){const el=$('#qmQR');if(!el)return;const s=qSlot(),m=MBR[qmSel];if(force||qLast!==s){qLast=s;el.innerHTML=qrSVG(qPayload(m,s));if(!force)safe(()=>{if(M)M.animate(el,{opacity:[.2,1],scale:[.94,1]},{duration:.4})})}
  const ttl=qTTL(),left=ttl-Math.floor(Date.now()/1000)%ttl;$('#qmCd').textContent=left+' '+t('qm_sec');const r=$('#qmRing');if(r)r.style.strokeDashoffset=(97.4*(1-left/ttl)).toFixed(1)}
setInterval(()=>{if(view==='dashboard'&&curPg==='gate')drawQR(false)},1000);
async function qmScan(old){if(qmBusy)return;qmBusy=true;const m=MBR[qmSel],g=qmGate,exit=g.startsWith('OUT'),slot=old?qSlot()-3:qSlot();
  const ph=$('#qmPhone'),sq=$('#qmSq'),V=$('#qmV'),Res=$('#qmRes');Res.innerHTML='';Res.className='vres';
  sq.innerHTML=qrSVG(qPayload(m,slot));$('#qmScan').classList.add('scanning');$('#qmSt').innerHTML=`<i></i>${esc(t('d_pinging'))}`;
  safe(()=>{if(M)M.animate(ph,{x:[0,26,0],rotate:[0,-6,0]},{duration:1.1})});
  const st=qmLastVisit(m),fee0=Math.max(500,Math.round(fee(m.ty,st)*((CFG.pay.qrm||{}).rate??50)/100/500)*500);
  const steps=[['v1',true],['v2',!old,'r_old'],['v3',true],['v4',m.d>=0,'r_exp']];if(exit)steps.push(['v5',m.saldo>=fee0,'r_saldo',rp(fee0)]);else steps.push(['v5in',true]);
  V.innerHTML=steps.map(s=>`<div class="ts"><i></i><span>${esc(t(s[0]))}</span><b></b></div>`).join('');const rows=$$('#qmV .ts');let ok=true,why='';
  await new Promise(r=>setTimeout(r,900));
  for(let i=0;i<steps.length;i++){rows[i].classList.add('run');await new Promise(r=>setTimeout(r,420));rows[i].classList.remove('run');rows[i].classList.add(steps[i][1]?'ok':'fail');rows[i].querySelector('b').textContent=steps[i][1]?(steps[i][3]?'− '+steps[i][3]:'✓'):'✕';if(!steps[i][1]){ok=false;why=t(steps[i][2]);break}}
  $('#qmScan').classList.remove('scanning');$('#qmScan').classList.add(ok?'good':'badd');setTimeout(()=>$('#qmScan')&&$('#qmScan').classList.remove('good','badd'),2500);
  $('#qmSt').innerHTML=`<i></i>${esc(ok?t('ok_open'):t('rej'))}`;
  Res.className='vres '+(ok?'good':'badd');Res.innerHTML=ok?`<b>✓ ${esc(t('ok_open'))} · ${esc(g)}</b><span>${esc(m.plate)} · ${exit?esc(t('qm_saldo'))+' '+rp(m.saldo-fee0):esc(t('v5in'))}</span>`:`<b>✕ ${esc(t('rej'))}</b><span>${esc(why)}</span>`;
  safe(()=>{if(M)M.animate(Res,{opacity:[0,1],y:[10,0]},{type:'spring',bounce:.4,duration:.6})});
  if(ok){const N=nowMin();if(exit){m.saldo-=fee0;S.log.push({t:N,p:m.plate,ty:m.ty,g,e:'out',d:st,ch:'QR Member',f:fee0,live:true});const ci=CH.indexOf('QR Member');S.rev[ci]+=fee0;S.revH[Math.floor(N/60)][ci]+=fee0;S.txC[ci]++}
    else S.log.push({t:N,p:m.plate,ty:m.ty,g,e:'in',d:null,ch:'QR Member',f:null,live:true});
    const gi=gates.findIndex(x=>x.id===g),row=$('#gt'+gi);if(row){row.classList.add('open');setTimeout(()=>row.classList.remove('open'),3500)}
    setTimeout(()=>{const pi=$('#qmSaldo');if(pi)pi.textContent=rp(m.saldo)},300)}
  else{const it=newInc(nowMin(),'new',false);it.k=7;it.g=g;bellUpd(true);renderHelp()}
  qmBusy=false}
function qmLastVisit(m){return 60+(hashS(m.id)%240)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-qm]');if(b){qmSel=+b.dataset.qm;renderQM();return}
  if(e.target.closest('#qmGo')){qmScan(false);return}if(e.target.closest('#qmOld')){qmScan(true);return}});
document.addEventListener('change',e=>{if(e.target.id==='qmG'){qmGate=e.target.value;const h=$('#qmScan .sch span');if(h)h.textContent=t('qm_scanner')+' · QRS-'+qmGate.replace('-','')}});
