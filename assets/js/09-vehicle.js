/* GetPark · Detail & riwayat kendaraan */
/* ----- vehicle detail (log + plate recognition) ----- */
const hashS=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
const mkR=sd=>()=>{sd|=0;sd=sd+0x6D2B79F5|0;let x=Math.imul(sd^sd>>>15,1|sd);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const CARC=['#e8edf6','#1f2937','#b91c1c','#1d4ed8','#9ca3af','#f5f5f4','#065f46','#f5a300'];
function lprSVG(pt,col,conf,stamp,gate){const fs=pt.length>9?17:20;return `<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cg${hashS(pt+stamp)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2236"/><stop offset="1" stop-color="#05070c"/></linearGradient></defs><rect width="320" height="200" fill="url(#cg${hashS(pt+stamp)})"/>
  <path d="M0 170L320 150L320 200L0 200Z" fill="#11151f"/><g transform="translate(0 4)"><path d="M70 150Q70 104 92 96L118 64Q124 56 136 56L184 56Q196 56 202 64L228 96Q250 104 250 150L250 168Q250 176 242 176L78 176Q70 176 70 168Z" fill="${col}"/>
  <path d="M104 96L124 66Q128 62 136 62L184 62Q192 62 196 66L216 96Z" fill="#0b1220" opacity=".85"/><rect x="78" y="108" width="34" height="14" rx="4" fill="#ef4444"/><rect x="208" y="108" width="34" height="14" rx="4" fill="#ef4444"/>
  <rect x="64" y="160" width="192" height="12" rx="4" fill="#111827" opacity=".8"/><rect x="118" y="128" width="84" height="26" rx="3" fill="#fafafa" stroke="#111" stroke-width="2"/>
  <text x="160" y="${146-(20-fs)/3}" text-anchor="middle" font-family="ui-monospace,Consolas,monospace" font-weight="800" font-size="${fs*.62}" fill="#111" letter-spacing="1">${esc(pt)}</text></g>
  <g stroke="#ffc21a" stroke-width="2.5" fill="none"><path d="M110 128v-6h10M200 122h10v6M210 162v6h-10M120 168h-10v-6"/></g>
  <rect x="150" y="104" width="62" height="16" rx="4" fill="#ffc21a"/><text x="181" y="115.5" text-anchor="middle" font-size="9" font-weight="800" fill="#1a1400" font-family="ui-monospace,monospace">${conf}%</text>
  <text x="10" y="18" font-size="10" font-weight="700" fill="#cfe0ff" font-family="ui-monospace,monospace">${esc(stamp)}</text><text x="310" y="18" text-anchor="end" font-size="10" font-weight="700" fill="#cfe0ff" font-family="ui-monospace,monospace">${esc(gate)}</text>
  <circle cx="12" cy="188" r="4" fill="#f04438"/><text x="22" y="191" font-size="9" font-weight="800" fill="#fff" font-family="ui-monospace,monospace">ANPR</text></svg>`}
function vehHist(p){const R=mkR(hashS(p)),v=[...S.veh].reverse().find(x=>x.p===p);const ty=v?v.ty:(R()<.55?'car':R()<.8?'moto':'truck'),mem=v?v.mem:R()<.1;const col=CARC[hashS(p)%CARC.length];
  const freq=R();const n=freq<.35?2+Math.floor(R()*3):freq<.75?5+Math.floor(R()*6):12+Math.floor(R()*10);const days=new Set();while(days.size<Math.min(n,29))days.add(1+Math.floor(R()*29));
  const visits=[...days].sort((a,b)=>a-b).map(d=>{const inM=6*60+Math.floor(R()*13*60),st=Math.round(ty==='moto'?120+R()*420:20+R()*300);const ch=mem?'QR Member':CH[Math.floor(R()*6)];
    return{d,in:inM,out:inM+st,stay:st,gi:R()<.55?'IN-1':'IN-2',go:R()<.6?'OUT-1':'OUT-2',ch,fee:mem?Math.max(500,Math.round(fee(ty,st)*.5/500)*500):fee(ty,st),conf:(93+R()*6.8).toFixed(1)}});
  S.veh.filter(x=>x.p===p&&x.in>=0).forEach(x=>{const li=S.log.find(r=>r.p===p&&r.e==='in'&&Math.abs(r.t-x.in)<.01),lo=x.out!=null?S.log.find(r=>r.p===p&&r.e==='out'&&Math.abs(r.t-x.out)<.01):null;
    visits.unshift({d:0,in:x.in,out:x.out,stay:x.out!=null?x.stay:nowMin()-x.in,gi:li?li.g:'IN-1',go:lo?lo.g:null,ch:x.out!=null?x.ch:'—',fee:x.out!=null?x.fee:null,live:x.out==null,conf:(93+R()*6.8).toFixed(1)})});
  visits.sort((a,b)=>a.d-b.d||b.in-a.in);
  return{p,ty,mem,col,visits,bl:BL.includes(p)}}
const dStr=d=>{const x=new Date();x.setDate(x.getDate()-d);return t('dn')[(x.getDay()+6)%7]+', '+x.getDate()+'/'+(x.getMonth()+1)+'/'+x.getFullYear()};
let detP=null,detCap=0,clipRun=false;
function openDet(p){detP=p;detCap=0;clipRun=false;if(curPg!=='log'){location.hash='dash-log'}showDet()}
function closeDet(){detP=null;clipRun=false;$('#d-det').hidden=true;$('#d-log').hidden=false;window.scrollTo(0,0)}
function showDet(){if(!detP)return;const H=vehHist(detP);$('#d-log').hidden=true;const el=$('#d-det');el.hidden=false;
  const vs=H.visits,done=vs.filter(v=>!v.live),tot=sum(done.map(v=>v.stay)),paid=sum(done.map(v=>v.fee||0));
  const chc={};done.forEach(v=>chc[v.ch]=(chc[v.ch]||0)+1);const fav=Object.keys(chc).sort((a,b)=>chc[b]-chc[a])[0]||'—';
  const avgIn=vs.length?sum(vs.map(v=>v.in))/vs.length:0;const last=vs[0],first=vs[vs.length-1];
  const caps=[];vs.slice(0,4).forEach(v=>{caps.push({st:dStr(v.d).split(', ')[1]+' '+hhmm(v.in),g:v.gi,conf:v.conf,lab:t('det_in'),v});if(v.out!=null&&v.go)caps.push({st:dStr(v.d).split(', ')[1]+' '+hhmm(v.out),g:v.go,conf:(Math.min(99.8,+v.conf+.4)).toFixed(1),lab:t('det_out'),v})});
  el._caps=caps;el._H=H;
  const per=Array.from({length:30},(_,i)=>{const d=29-i;const dv=vs.filter(v=>v.d===d);return{d,m:sum(dv.map(v=>v.stay)),n:dv.length}});const mx=Math.max(60,...per.map(x=>x.m));
  const badge=H.bl?`<span class="ev bad">${esc(t('det_bl'))}</span>`:H.mem?`<span class="ev in">${esc(t('det_mem'))}</span>`:`<span class="ev man">${esc(t('det_reg'))}</span>`;
  el.innerHTML=`<div class="cd dhead"><button class="btn b-line" id="detBack">← ${esc(t('det_back'))}</button>
    <div class="dplate"><span class="big">${esc(H.p)}</span><div><div class="dchips">${badge}<span class="ev out">${esc(t('types')[H.ty])}</span>${vs.some(v=>v.live)?`<span class="ev in live2"><i></i>${esc(t('det_now'))}</span>`:''}</div><small class="note">${esc(t('det_first'))}: ${esc(dStr(first.d))} · ${esc(t('det_last'))}: ${esc(dStr(last.d))} ${hhmm(last.in)}</small></div></div></div>
  <div class="dk">${[['det_visits',vs.length],['det_total',dur(tot)],['det_avg',dur(done.length?tot/done.length:0)],['det_paid',rp(paid)],['det_arr',hhmm(avgIn)],['det_fav',fav]].map(k=>`<div class="ak"><small>${esc(t(k[0]))}</small><b>${esc(String(k[1]))}</b></div>`).join('')}</div>
  <div class="g2"><div class="cd"><div class="ch"><h3 data-i="det_caps">${esc(t('det_caps'))}</h3><button class="btn b-blue" id="clipBtn" style="min-height:40px">▶ ${esc(t('det_play'))}</button></div>
      <div class="viewer" id="viewer"></div><div class="vmeta" id="vmeta"></div><div class="caps2" id="caps2">${caps.map((c,i)=>`<button class="cap${i===detCap?' on':''}" data-i2="${i}">${lprSVG(H.p,H.col,c.conf,'','')}<span>${esc(c.lab)} · ${esc(c.st)}</span></button>`).join('')}</div></div>
    <div class="cd"><div class="ch"><h3>${esc(t('det_days'))}</h3><span class="note">${vs.length} ${esc(t('det_visits').toLowerCase())}</span></div>
      <div class="dbars">${per.map(x=>`<div title="${esc(dStr(x.d))}${x.n?' · '+dur(x.m):''}" class="${x.n?'has':''}${x.d===0?' td':''}"><i style="height:${x.n?Math.max(8,x.m/mx*100):3}%"></i></div>`).join('')}</div>
      <div class="dbl"><span>${esc(dStr(29).split(', ')[1])}</span><span>${esc(t('d_today'))}</span></div>
      <p class="note" style="margin-top:14px">${esc(t('det_sim'))}</p></div></div>
    <div class="cd"><div class="ch"><h3>${esc(t('det_hist'))}</h3><span class="note">${vs.length}</span></div>
      <div class="scroll"><table class="stack"><thead><tr><th>${esc(t('det_date'))}</th><th>${esc(t('det_in'))}</th><th>${esc(t('det_out'))}</th><th class="n">${esc(t('col_dur'))}</th><th>${esc(t('col_ch'))}</th><th class="n">${esc(t('col_fee'))}</th></tr></thead><tbody>${vs.slice(0,30).map(v=>`<tr><td>${esc(v.d===0?t('d_today'):dStr(v.d))}</td><td>${hhmm(v.in)} · ${esc(v.gi)}</td><td>${v.out!=null?hhmm(v.out)+' · '+esc(v.go||''):`<span class="ev in">${esc(t('det_now'))}</span>`}</td><td class="n">${dur(v.stay)}</td><td>${esc(v.ch)}</td><td class="n">${v.fee==null?'—':v.fee?rp(v.fee):esc(t('free'))}</td></tr>`).join('')}</tbody></table></div></div>`;
  showCap(detCap);
  safe(()=>{if(M)M.animate('#d-det > *',{opacity:[0,1],y:[18,0]},{delay:M.stagger(.06),type:'spring',bounce:.25,duration:.6})})}
function showCap(i){const el=$('#d-det'),c=el._caps[i],H=el._H;if(!c)return;detCap=i;clipRun=false;$('#viewer').innerHTML=lprSVG(H.p,H.col,c.conf,c.st,c.g);
  $('#vmeta').innerHTML=`<span><b>${esc(c.lab)}</b> · ${esc(c.g)}</span><span>${esc(c.st)}</span><span>${esc(t('lpr_conf'))} <b>${c.conf}%</b></span>`;$$('#caps2 .cap').forEach((b,j)=>b.classList.toggle('on',j===i))}
function playClip(){const el=$('#d-det'),c=el._caps[detCap],H=el._H;if(!c)return;const vw=$('#viewer');vw.innerHTML='<canvas></canvas><div class="osd"></div><div class="rec"><i></i>REC</div>';clipRun=true;const cv=vw.querySelector('canvas');let t0=null;const ci=Math.max(0,CAMS.findIndex(k=>k.g===c.g));
  const fr=ts=>{if(!clipRun||!document.body.contains(cv))return;if(t0==null)t0=ts;const s=(ts-t0)/1000;const f=fitCanvas(cv,vw);if(f){const[x,W,Hh]=f;drawGate(x,W,Hh,Math.min(s,6.95),ci,H.p,H.ty,H.col);noise(x,W,Hh,s);vw.querySelector('.osd').textContent=c.st+' · '+c.g}
    if(s<7)requestAnimationFrame(fr);else showCap(detCap)};requestAnimationFrame(fr)}
document.addEventListener('click',e=>{if(e.target.closest('#detBack')){closeDet();return}if(e.target.closest('#clipBtn')){playClip();return}
  const cp=e.target.closest('#caps2 .cap');if(cp){showCap(+cp.dataset.i2);return}
  const pr=e.target.closest('[data-plate]');if(pr&&pr.dataset.plate&&pr.dataset.plate!=='—'){openDet(pr.dataset.plate)}});
