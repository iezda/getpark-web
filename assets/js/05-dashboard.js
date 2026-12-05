/* GetPark · Dashboard: KPI, grafik, log, gerbang */
/* ---------- dashboard ---------- */
const kv={};
function setK(id,val,fmt){const el=document.getElementById(id);if(!el)return;const from=kv[id]??val;kv[id]=val;
  if(G&&from!==val){const o={v:from};G.to(o,{v:val,duration:.8,ease:'power2.out',onUpdate:()=>el.textContent=fmt(o.v)})}else el.textContent=fmt(val)}
function renderKPI(){
  const N=nowMin(),todayIn=S.ins.reduce((a,b)=>a+b,0),todayOut=S.outs.reduce((a,b)=>a+b,0);
  const ex=S.veh.filter(v=>v.out!=null&&v.out>=0),avg=ex.length?ex.reduce((s,v)=>s+v.stay,0)/ex.length:0;
  const rev=S.rev.reduce((a,b)=>a+b,0),lastH=S.ins[Math.floor(N/60)];
  if(!$('#kIn'))$('#kp').innerHTML=[['kIn','k_in','var(--blue)'],['kOut','k_out','#f59e0b'],['kInside','k_inside','#12b76a'],['kDur','k_dur','#8b5cf6'],['kRev','k_rev','#06b6d4']].map(k=>`<div class="k" style="--c:${k[2]}"><small><i style="background:${k[2]}"></i><span data-i="${k[1]}">${esc(t(k[1]))}</span></small><b id="${k[0]}">0</b><span class="d" id="${k[0]}d"></span><svg class="spk" id="${k[0]}s" preserveAspectRatio="none" viewBox="0 0 100 34"></svg></div>`).join('');
  setK('kIn',todayIn,v=>Math.round(v).toLocaleString('id-ID'));setK('kOut',todayOut,v=>Math.round(v).toLocaleString('id-ID'));
  setK('kInside',inside().length,v=>Math.round(v).toLocaleString('id-ID'));setK('kDur',avg,dur);setK('kRev',rev,rp);
  $('#kInd').textContent='+'+lastH+' / '+hhmm(Math.floor(N/60)*60);
  const H=Math.floor(N/60);let run=S.veh.filter(v=>v.in<0&&(v.out==null||v.out>=0)).length;const occ=S.ins.map((v,i)=>run+=v-S.outs[i]);
  const ser={kIn:S.ins,kOut:S.outs,kInside:occ,kDur:S.outs.map((_,i)=>{const e=S.veh.filter(v=>v.out!=null&&v.out>=i*60&&v.out<i*60+60);return e.length?e.reduce((s,v)=>s+v.stay,0)/e.length:0}),kRev:S.revH.map(r=>r.reduce((a,b)=>a+b,0))};
  const colr={kIn:'#1450ff',kOut:'#ffc21a',kInside:'#12b76a',kDur:'#8b5cf6',kRev:'#06b6d4'};
  for(const id in ser){const a=ser[id].slice(0,H+1),mx=Math.max(...a,1),pts=a.map((v,i)=>[(i/23*100).toFixed(2),(30-v/mx*26).toFixed(2)]);const d='M'+pts.map(p=>p.join(' ')).join('L');
    const el=document.getElementById(id+'s');if(el)el.innerHTML=`<defs><linearGradient id="sg${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs><path d="${d}L${pts[pts.length-1][0]} 34L0 34Z" fill="url(#sg${id})"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`}
  const tc=Object.values(CAP).reduce((a,b)=>a+b,0);$('#kInsided').textContent=Math.round(inside().length/tc*100)+'% '+t('cap');
}
function renderTypes(){const ins=inside(),c=TY.map(ty=>ins.filter(v=>v.ty===ty).length),tot=c.reduce((a,b)=>a+b,0)||1;let off=25;
  $('#donut').innerHTML='<circle cx="21" cy="21" r="15.9" fill="none" stroke="var(--bg2)" stroke-width="6"/>'+c.map((n,i)=>{const p=n/tot*100,s=`<circle cx="21" cy="21" r="15.9" fill="none" stroke="${TC[TY[i]]}" stroke-width="6" stroke-dasharray="${Math.max(p-.8,0)} ${100-Math.max(p-.8,0)}" stroke-dashoffset="${off}"/>`;off-=p;return s}).join('')+`<text x="21" y="22" text-anchor="middle" font-size="8" font-weight="800" fill="currentColor">${tot}</text><text x="21" y="28" text-anchor="middle" font-size="3.2" fill="var(--mute)">${esc(t('k_inside'))}</text>`;
  $('#tl').innerHTML=c.map((n,i)=>`<div class="tr"><i style="background:${TC[TY[i]]}"></i><span>${esc(t('types')[TY[i]])}</span><b>${n} · ${Math.round(n/tot*100)}%</b></div>`).join('');
  $('#zones').innerHTML=TY.map((ty,i)=>{const p=Math.min(100,c[i]/CAP[ty]*100);const col=p>85?'var(--bad)':p>65?'var(--yel)':TC[ty];return `<div class="bar"><div class="t"><span>${esc(t('types')[ty])}</span><b>${c[i]} / ${CAP[ty]} ${esc(t('cap'))}</b></div><div class="tk"><i style="width:${p}%;background:${col}"></i></div></div>`}).join('');
}
function renderRev(){const tot=S.rev.reduce((a,b)=>a+b,0)||1,mx=Math.max(...S.rev)||1;
  $('#revTot').innerHTML=`<small>${esc(t('k_rev'))}</small>${rp(tot)}`;
  $('#revBars').innerHTML=CH.map((c,i)=>`<div class="bar"><div class="t"><span>${esc(c)}</span><b>${rp(S.rev[i])} · ${Math.round(S.rev[i]/tot*100)}%</b></div><div class="tk"><i style="width:${S.rev[i]/mx*100}%;background:${CC[i]}"></i></div></div>`).join('');
  const sm=Math.max(...S.shift)||1;$('#shifts').innerHTML=t('sh').map((s,i)=>`<div class="bar"><div class="t"><span>${esc(s)}</span><b>${rp(S.shift[i])}</b></div><div class="tk"><i style="width:${S.shift[i]/sm*100}%;background:var(--blue)"></i></div></div>`).join('');
}
let heatV=null;
function renderHeat(){if(!heatV){const r0=seed;heatV=Array.from({length:7},(_,d)=>PROF.map(v=>v*(d>4?.45:1)*(.75+rnd()*.5)));seed=r0}
  const mx=Math.max(...heatV.flat());
  $('#heat').innerHTML=heatV.map((row,d)=>`<span>${esc(t('dn')[d])}</span>`+row.map(v=>`<i title="${Math.round(v*6)}" style="background:color-mix(in srgb,var(--blue) ${Math.round(8+v/mx*92)}%,var(--bg2))"></i>`).join('')).join('')+'<span></span>'+Array.from({length:24},(_,h)=>`<span style="font-size:9px;text-align:center">${h%6?'':h}</span>`).join('');
}
const smooth=pts=>{if(pts.length<2)return pts.length?`M${pts[0][0]} ${pts[0][1]}`:'';let d=`M${pts[0][0]} ${pts[0][1]}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;d+=`C${(p1[0]+(p2[0]-p0[0])/6).toFixed(1)} ${(p1[1]+(p2[1]-p0[1])/6).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])/6).toFixed(1)} ${(p2[1]-(p3[1]-p1[1])/6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}return d};
function tipEl(fig){let el=fig.querySelector('.tip');if(!el){el=document.createElement('div');el.className='tip';fig.appendChild(el)}return el}
function showTip(fig,px,title,rows,sum){const el=tipEl(fig);el.innerHTML=`<div class="tt">${esc(title)}</div>`+rows.map(r=>`<div class="rw"><i style="background:${r[2]}"></i><span>${esc(r[0])}</span><b>${esc(r[1])}</b></div>`).join('')+(sum?`<div class="rw sum"><i></i><span>${esc(sum[0])}</span><b>${esc(sum[1])}</b></div>`:'');
  const W=fig.clientWidth,w=el.offsetWidth;el.style.left=Math.min(W-w-4,Math.max(4,px+14))+'px';el.style.top='8px';el.classList.add('on')}
const hideTip=fig=>{const el=fig.querySelector('.tip');el&&el.classList.remove('on')};
let trHover=null;
function drawTraffic(){const s=$('#traffic svg');if(!s||!s.clientWidth)return;const W=s.clientWidth,H=s.clientHeight,pl=34,pr=10,pt=12,pb=26;
  const N=Math.floor(nowMin()/60),mx=Math.max(4,...S.ins,...S.outs)*1.15,x=h=>pl+h/23*(W-pl-pr),y=v=>pt+(1-v/mx)*(H-pt-pb);
  const pts=a=>a.slice(0,N+1).map((v,h)=>[x(h),y(v)]);
  const narrow=W<520,ticks=[0,.25,.5,.75,1].map(f=>Math.round(mx*f/1.15));
  let g=ticks.map(v=>`<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${pl-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mute)">${v}</text>`).join('');
  g+=Array.from({length:24},(_,h)=>h%(narrow?6:3)?'':`<text x="${x(h)}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mute)">${String(h).padStart(2,'0')}:00</text>`).join('');
  g+=`<defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stop-color="#1450ff" stop-opacity=".35"/><stop offset="95%" stop-color="#1450ff" stop-opacity="0"/></linearGradient><linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stop-color="#ffc21a" stop-opacity=".28"/><stop offset="95%" stop-color="#ffc21a" stop-opacity="0"/></linearGradient></defs>`;
  const ia=smooth(pts(S.ins)),oa=smooth(pts(S.outs));
  g+=`<path d="${oa}L${x(N)} ${y(0)}L${x(0)} ${y(0)}Z" fill="url(#gb)"/><path d="${ia}L${x(N)} ${y(0)}L${x(0)} ${y(0)}Z" fill="url(#ga)"/><path d="${oa}" fill="none" stroke="#ffc21a" stroke-width="2.5"/><path d="${ia}" fill="none" stroke="#1450ff" stroke-width="2.5"/>`;
  if(trHover!=null&&trHover<=N)g+=`<line x1="${x(trHover)}" x2="${x(trHover)}" y1="${pt}" y2="${H-pb}" stroke="var(--mute)" stroke-opacity=".5"/><circle cx="${x(trHover)}" cy="${y(S.ins[trHover])}" r="5" fill="#1450ff" stroke="var(--card)" stroke-width="2"/><circle cx="${x(trHover)}" cy="${y(S.outs[trHover])}" r="5" fill="#ffc21a" stroke="var(--card)" stroke-width="2"/>`;
  else g+=`<circle cx="${x(N)}" cy="${y(S.ins[N])}" r="5" fill="#1450ff" stroke="var(--card)" stroke-width="2"/>`;
  s.innerHTML=g;s._x=h=>x(h);s._inv=px=>Math.round((px-pl)/(W-pl-pr)*23)}
{const f=$('#traffic');f.addEventListener('pointermove',e=>{const s=f.querySelector('svg');if(!s._inv)return;const r=s.getBoundingClientRect(),N=Math.floor(nowMin()/60);const hh=Math.max(0,Math.min(N,s._inv(e.clientX-r.left)));trHover=hh;drawTraffic();
  showTip(f,s._x(hh),String(hh).padStart(2,'0')+':00 – '+String(hh).padStart(2,'0')+':59',[[t('ev_in'),String(S.ins[hh]),'#1450ff'],[t('ev_out'),String(S.outs[hh]),'#ffc21a']])});
  f.addEventListener('pointerleave',()=>{trHover=null;drawTraffic();hideTip(f)})}
let rhHover=null;
function drawRevH(){const s=$('#revh svg');if(!s||!s.clientWidth)return;const W=s.clientWidth,H=s.clientHeight,pl=52,pr=8,pt=10,pb=26;
  const N=Math.floor(nowMin()/60),tots=S.revH.map(r=>r.reduce((a,b)=>a+b,0)),mx=Math.max(10000,...tots)*1.1;
  const bw=(W-pl-pr)/24,y=v=>pt+(1-v/mx)*(H-pt-pb),narrow=W<520;
  const kfmt=v=>v>=1e6?(v/1e6).toFixed(1).replace('.',',')+'jt':v>=1e3?Math.round(v/1e3)+'rb':String(v);
  let g=[0,.25,.5,.75,1].map(f=>{const v=Math.round(mx/1.1*f);return `<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${pl-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mute)">${kfmt(v)}</text>`}).join('');
  for(let hh=0;hh<24;hh++){let acc=0;const bx=pl+hh*bw+bw*.18,w=bw*.64;
    if(rhHover===hh)g+=`<rect x="${pl+hh*bw}" y="${pt}" width="${bw}" height="${H-pt-pb}" fill="var(--bg2)"/>`;
    S.revH[hh].forEach((v,ci)=>{if(!v)return;const y0=y(acc),y1=y(acc+v);acc+=v;g+=`<rect class="rb" x="${bx.toFixed(1)}" y="${y1.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0,y0-y1).toFixed(1)}" fill="${CC[ci]}" ${acc===tots[hh]?'rx="3"':''}/>`});
    if(hh>N)g+=`<rect x="${bx.toFixed(1)}" y="${y(0)-2}" width="${w.toFixed(1)}" height="2" fill="var(--line)"/>`;
    if(!(hh%(narrow?6:3)))g+=`<text x="${(pl+hh*bw+bw/2).toFixed(1)}" y="${H-6}" text-anchor="middle" font-size="11" fill="var(--mute)">${String(hh).padStart(2,'0')}</text>`}
  s.innerHTML=g;s._inv=px=>Math.floor((px-pl)/bw);s._x=hh=>pl+hh*bw+bw/2;
  $('#rhLeg').innerHTML=CH.map((c,i)=>`<span><i style="background:${CC[i]}"></i>${esc(c.split(' ')[0])}</span>`).join('')}
{const f=$('#revh');f.addEventListener('pointermove',e=>{const s=f.querySelector('svg');if(!s._inv)return;const r=s.getBoundingClientRect();const hh=Math.max(0,Math.min(23,s._inv(e.clientX-r.left)));if(hh!==rhHover){rhHover=hh;drawRevH()}
  const row=S.revH[hh];showTip(f,s._x(hh),String(hh).padStart(2,'0')+':00',CH.map((c,i)=>[c,rp(row[i]),CC[i]]).filter((_,i)=>row[i]),[t('total'),rp(row.reduce((a,b)=>a+b,0))])});
  f.addEventListener('pointerleave',()=>{rhHover=null;drawRevH();hideTip(f)})}
const ro2=new ResizeObserver(drawRevH);ro2.observe($('#revh'));
const ro=new ResizeObserver(drawTraffic);ro.observe($('#traffic'));

function fillFilters(){const ft=$('#fType'),fc=$('#fCh'),vt=ft.value,vc=fc.value;
  ft.innerHTML=`<option value="">${esc(t('all_t'))}</option>`+TY.map(ty=>`<option value="${ty}">${esc(t('types')[ty])}</option>`).join('');
  fc.innerHTML=`<option value="">${esc(t('all_c'))}</option>`+CH.map(c=>`<option>${esc(c)}</option>`).join('');ft.value=vt;fc.value=vc;$('#q').placeholder=t('search')}
let filtered=[];
function renderLog(flashFirst){const q=$('#q').value.trim().toUpperCase().replace(/\s+/g,''),ty=$('#fType').value,ch=$('#fCh').value;
  filtered=[];for(let i=S.log.length-1;i>=0&&filtered.length<80;i--){const r=S.log[i];if(r.t<0)continue;
    if(q&&!r.p.replace(/\s/g,'').includes(q))continue;if(ty&&r.ty!==ty)continue;if(ch&&r.ch!==ch)continue;filtered.push(r)}
  const evl={in:['in','ev_in'],out:['out','ev_out'],bad:['bad','ev_bad'],man:['man','ev_man']};
  $('#logb').innerHTML=filtered.map((r,i)=>`<tr data-plate="${esc(r.p)}" class="clk${flashFirst&&i===0&&r.live?' flash':''}"><td>${hhmm(r.t)}</td><td><span class="pn">${esc(r.p)}</span></td><td>${esc(r.ty?t('types')[r.ty]:'—')}</td><td>${esc(r.g)}</td><td><span class="ev ${evl[r.e][0]}">${esc(t(evl[r.e][1]))}</span></td><td class="n">${r.d!=null?esc(dur(r.d)):'—'}</td><td>${esc(r.ch)}</td><td class="n">${r.f!=null?(r.f?rp(r.f):esc(t('free'))):'—'}</td></tr>`).join('');
  $('#logc').textContent=filtered.length+' '+t('rows')}
['input','change'].forEach(ev=>{$('#q').addEventListener(ev,()=>renderLog());});$('#fType').addEventListener('change',()=>renderLog());$('#fCh').addEventListener('change',()=>renderLog());
$('#exp').addEventListener('click',async()=>{const csv=['time,plate,type,gate,event,duration_min,channel,fee_idr',...filtered.map(r=>[hhmm(r.t),r.p,r.ty,r.g,r.e,r.d!=null?Math.round(r.d):'',r.ch,r.f??''].join(','))].join('\n');
  const b=$('#exp');try{await navigator.clipboard.writeText(csv);b.textContent=t('copied');setTimeout(()=>b.textContent=t('export'),1800)}catch(e){const ta=$('#csv');ta.style.display='block';ta.value=csv;ta.select()}});

const camColors=['#e8edf6','#1f2937','#b91c1c','#1d4ed8','#9ca3af','#f5f5f4','#065f46'];
function renderLPR(r){if(!r)return;S.caps.unshift(r.p);S.caps=S.caps.slice(0,8)}
const gates=[{id:'IN-1',k:'g_in',on:true},{id:'IN-2',k:'g_in',on:true},{id:'OUT-1',k:'g_out',on:true},{id:'OUT-2',k:'g_out',on:false}];
function renderGates(){$('#gates').innerHTML=gates.map((g,i)=>`<div class="gt" id="gt${i}"><svg viewBox="0 0 56 40"><rect x="40" y="18" width="12" height="20" rx="2" fill="#ffc21a"/><g class="arm"><rect x="2" y="23" width="46" height="6" rx="3" fill="url(#hz)" stroke="#1b1b1b"/></g><circle cx="46" cy="26" r="2.5" fill="#1b1b1b"/></svg><div><b>${g.id} · ${esc(t(g.k))}</b><span class="st ${g.on?'on':'off'}">${esc(t(g.on?'on':'off'))}</span></div><button class="btn b-line" data-g="${i}">${esc(t('gate_open'))}</button></div>`).join('')}
$('#gates').addEventListener('click',e=>{const b=e.target.closest('button[data-g]');if(!b)return;const i=+b.dataset.g,row=$('#gt'+i);row.classList.add('open');b.disabled=true;
  S.log.push({t:nowMin(),p:'—',ty:null,g:gates[i].id,e:'man',d:null,ch:(sessionUser||store.get('gp_user')||'operator').split('@')[0],f:null,live:true});renderLog(true);
  setTimeout(()=>{row.classList.remove('open');b.disabled=false},3500)});
function renderAlerts(){const N=nowMin(),longs=inside().filter(v=>N-v.in>720),bl=S.log.filter(r=>r.e==='bad'&&r.t>=0).slice(-1)[0];
  const ins=inside(),near=TY.find(ty=>ins.filter(v=>v.ty===ty).length/CAP[ty]>.8);
  const a=[];if(bl)a.push(['r','!',t('al_black'),bl.p+' · '+hhmm(bl.t)+' · '+bl.g]);
  a.push(['y','⏱',t('al_long'),longs.length+' · '+longs.slice(0,3).map(v=>v.p).join(', ')]);
  a.push(['b','↯',t('al_gate'),'Edge · sync queue']);
  if(near)a.push(['y','P',t('al_full'),t('types')[near]]);
  $('#alerts').innerHTML=a.map(x=>`<div class="al ${x[0]}"><i>${esc(x[1])}</i><div><b>${esc(x[2])}</b><small>${esc(x[3])}</small></div></div>`).join('')}
function renderMembers(){$('#mAct').textContent=S.members;const r0=seed;seed=77;
  $('#mlist').innerHTML=Array.from({length:4},(_,i)=>`<div><span class="pn">${esc(plate())}</span><span style="color:var(--mute)">${esc(t('exp_in'))} ${i*2+1} ${esc(t('days'))}</span></div>`).join('');seed=r0}

function applyLang(){root.lang=L==='zh'?'zh-CN':L;$$('.lang').forEach(s=>s.value=L);
  $$('[data-i]').forEach(e=>{const v=t(e.dataset.i);if(typeof v==='string')e.textContent=v});
  renderLanding();renderOps();renderMV();splitHead();safe(renderContact);if(cur>=0)setStep(cur,true);setChips();$('#scr').textContent=t('scr_b');
  if($('#v-dash').classList.contains('on'))renderDash();
  animLanding();paintPause();drawRevH();}
$$('.lang').forEach(s=>s.addEventListener('change',()=>{L=s.value;store.set('gp_lang',L);applyLang()}));
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();const el=document.getElementById(a.dataset.go);el&&goTo(el)});

function renderDash(){if(curPg==='set')safe(renderSet);if(curPg==='gate')safe(renderQM);if($('#pgT'))$('#pgT').textContent=t(PG[curPg]);const u=sessionUser||store.get('gp_user')||'operator';$('#uName').textContent=u.split('@')[0];$('#uIni').textContent=u[0].toUpperCase();safe(applyPers);
  renderKPI();$$('#kp [data-i]').forEach(e=>e.textContent=t(e.dataset.i));renderTypes();renderRev();renderHeat();fillFilters();renderLog();renderGates();renderAlerts();renderMembers();drawTraffic();drawRevH();renderAna();renderPayA();renderCamUI();renderHelp();camCheck();
  if(!S.caps.length){const outs=S.log.filter(r=>r.e==='out'&&r.t>=0).slice(-6);outs.slice(0,-1).forEach(r=>S.caps.unshift(r.p));renderLPR(outs[outs.length-1])}
  if(!renderDash.did){renderDash.did=true;
    safe(()=>{if(M)M.animate('#v-dash .k, #v-dash .cd',{opacity:[0,1],y:[28,0]},{delay:M.stagger(.05),type:'spring',bounce:.3,duration:.8});else if(G)G.from('.k,.cd',{y:20,opacity:0,stagger:.05,duration:.6,clearProps:'all'})});
    safe(()=>{if(!A)return;const ls=$$('#traffic path[stroke]');A({targets:ls,strokeDashoffset:[A.setDashoffset,0],easing:'easeInOutCubic',duration:1600,delay:A.stagger(250)});
      A({targets:'#heat i',scale:[0,1],opacity:[0,1],delay:A.stagger(9,{grid:[24,7],from:'center'}),easing:'easeOutElastic(1,.6)',duration:900});
      A({targets:'#donut circle[stroke-dasharray]',strokeWidth:[0,6],delay:A.stagger(120),easing:'easeOutBack',duration:900})});}}
