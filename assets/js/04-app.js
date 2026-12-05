/* GetPark · Routing, landing page, animasi gerbang, login */
/* ---------- routing ---------- */
const views={home:'v-home',login:'v-login',dashboard:'v-dash'};
let timer=null,paused=false;
function route(){let h=location.hash.slice(1);const pg=DP[h];if(pg)h='dashboard';else if(!views[h])h='home';
  if(h==='dashboard'&&!store.get('gp_user')&&!sessionUser){h='login';history.replaceState(null,'','#login')}
  for(const k in views)$('#'+views[k]).classList.toggle('on',k===h);
  if(lenis)lenis.scrollTo(0,{immediate:true});else window.scrollTo(0,0);
  view=h;safe(camCheck);if(h==='dashboard'){renderDash();startSim();setPage(pg||'ov')}else if(h==='home'){renderOps();startSim()}else stopSim();
  if(h==='home'&&G&&window.ScrollTrigger)requestAnimationFrame(()=>ScrollTrigger.refresh());
  if(h==='login'&&G)G.from('.lgbox>*',{y:24,opacity:0,stagger:.07,duration:.6,ease:'power3.out'});
}
let sessionUser=null;
addEventListener('hashchange',route);

/* ---------- landing render ---------- */
const MV=[
 ()=>`<div class="mv"><b class="mvn" data-live="in">0</b><span>${esc(t('mv_in'))}</span><span class="up" style="margin-left:auto">▲ ${esc(t('d_live'))}</span></div>`,
 ()=>`<div class="mv mvb">${CC.map((c,i)=>`<i style="background:${c};animation-delay:${(i*-.37).toFixed(2)}s"></i>`).join('')}</div>`,
 ()=>`<div class="mv mvl" data-live="log"></div>`,
 ()=>`<div class="mv"><span class="pl2">G 1784 KT</span><span class="up" style="margin-left:auto">✓ 98.6%</span></div>`,
 ()=>`<div class="mv"><span>${esc(t('types').car)}</span><div class="mvo"><i></i></div></div>`,
 ()=>`<div class="mv"><div class="av">${['#1450ff','#12b76a','#f5a300','#8b5cf6'].map((c,i)=>`<span style="background:${c}">${'ADRS'[i]}</span>`).join('')}</div><span class="up" style="margin-left:auto">✓ ${esc(t('mv_mem'))}</span></div>`,
 ()=>`<div class="mv"><span class="ping"></span><b class="pn" style="font-size:11px">G 666 XX</b><span>${esc(t('mv_bl'))}</span><span class="bell" style="margin-left:auto;display:flex;color:var(--bad)">${IC.bell}</span></div>`,
 ()=>`<div class="mv mvg"><svg viewBox="0 0 70 36"><rect x="52" y="14" width="12" height="20" rx="2" fill="#ffc21a"/><g class="ar"><rect x="4" y="19" width="58" height="6" rx="3" fill="url(#hz)" stroke="#1b1b1b"/></g><circle cx="58" cy="22" r="2.4" fill="#1b1b1b"/></svg><span>OUT-1</span><span class="up" style="margin-left:auto">${esc(t('gate_open'))}</span></div>`,
 ()=>`<div class="mv"><div class="hm">${Array.from({length:42},(_,i)=>`<i style="animation-delay:${((i*37)%23/10).toFixed(1)}s"></i>`).join('')}</div></div>`,
 ()=>`<div class="mv"><span class="wf">${IC.wifi}</span><span class="spin"></span><span><b data-live="q">12</b> ${esc(t('mv_sync'))}</span></div>`];
function renderMV(newRow){$$('[data-live=in]').forEach(e=>e.textContent=S.ins.reduce((a,b)=>a+b,0).toLocaleString('id-ID'));
  $$('[data-live=q]').forEach(e=>e.textContent=8+Math.floor(Math.random()*9));
  const rows=S.log.filter(r=>r.t>=0&&r.e!=='man').slice(-2).reverse();
  $$('[data-live=log]').forEach(e=>e.innerHTML=rows.map((r,i)=>`<div${newRow&&!i?' class="new"':''}><span class="pn">${esc(r.p)}</span><span>${hhmm(r.t)} · ${esc(t(r.e==='out'?'ev_out':r.e==='bad'?'ev_bad':'ev_in'))}</span></div>`).join(''))}
{const fs=$('#feats');let last=null;const reset=c=>{if(c){const i=c.querySelector('.fci');i.style.setProperty('--rx','0deg');i.style.setProperty('--ry','0deg')}};
 fs.addEventListener('pointermove',e=>{const c=e.target.closest('.fc');if(c!==last){reset(last);last=c}if(!c||RM)return;const i=c.querySelector('.fci'),r=c.getBoundingClientRect(),px=(e.clientX-r.left)/r.width,py=(e.clientY-r.top)/r.height;
  i.style.setProperty('--mx',(e.clientX-r.left)+'px');i.style.setProperty('--my',(e.clientY-r.top)+'px');i.style.setProperty('--ry',((px-.5)*12).toFixed(2)+'deg');i.style.setProperty('--rx',((.5-py)*10).toFixed(2)+'deg')});
 fs.addEventListener('pointerleave',()=>{reset(last);last=null})}
let cur=-1,autoT=null,pinST=null;
const stEl=()=>$('#steps');
function setStep(i,force){if(i===cur&&!force)return;cur=i;
  $$('#steps .step').forEach((s,j)=>{s.classList.toggle('act',j<=i);s.classList.toggle('cur',j===i);const pl=s.querySelector('.pill');if(pl)pl.textContent=j<i?'✓ '+t('st_done'):j===i?t('st_now'):t('st_wait')});
  $$('.scn').forEach(s=>s.classList.toggle('on',+s.dataset.s===i));
  $('#stn').textContent=(i+1)+'/5';$('#stt').textContent=t('steps')[i][0];
  const tm=hhmm(nowMin());$('#roL').innerHTML=t('sx')[i].map(l=>`<div class="rl"><small>${tm}</small><span>${esc(l[0])}</span><b>${esc(l[1])}</b></div>`).join('');
  const pb=$('#ropb');pb.classList.remove('run');void pb.offsetWidth;pb.classList.add('run');
  if(i===2){const d0=performance.now();const stp=()=>{const k=Math.min(1,(performance.now()-d0)/1400),m=Math.round(134*k*(2-k));$('#s2d').textContent=dur(m);$('#s2f').textContent=rp(m?fee('car',m):0);if(k<1&&cur===2)requestAnimationFrame(stp)};stp()}
  safe(()=>{if(M){const n=$$('#steps .step .n')[i];n&&M.animate(n,{rotate:[0,-8,6,0]},{duration:.5})}})}
function setProg(p){const s=stEl();s.style.setProperty('--p',p.toFixed(4));s.style.setProperty('--sp',(p*5%1).toFixed(3));setStep(Math.min(4,Math.floor(p*5)))}
function stopAuto(){clearInterval(autoT);autoT=null}
function autoNext(){const s=stEl(),n=(cur+1)%5;if(n===0){s.classList.remove('auto');s.style.setProperty('--p',0);void s.offsetWidth;s.classList.add('auto')}setStep(n);requestAnimationFrame(()=>s.style.setProperty('--p',(n+1)/5))}
function startAuto(from=0){stopAuto();const s=stEl();s.classList.remove('auto');s.style.setProperty('--p',from/5);void s.offsetWidth;s.classList.add('auto');setStep(from,true);
  requestAnimationFrame(()=>requestAnimationFrame(()=>s.style.setProperty('--p',(from+1)/5)));autoT=setInterval(autoNext,3600)}
function setupFlow(){pinST=null;const sec=$('#cara');sec.classList.remove('pinm');
  if(G&&window.ScrollTrigger&&innerWidth>=900&&innerHeight>=740){stopAuto();stEl().classList.remove('auto');sec.classList.add('pinm');
    pinST=ScrollTrigger.create({trigger:'#cara',start:'top top',end:'+=2200',pin:true,scrub:true,anticipatePin:1,onUpdate:s=>setProg(Math.min(.999,s.progress))});setProg(0)}
  else if(!autoT)startAuto(Math.max(cur,0))}
$('#steps').addEventListener('click',e=>{const st=e.target.closest('.step');if(!st)return;const i=$$('#steps .step').indexOf(st);
  if(pinST){const y=pinST.start+(i+.5)/5*(pinST.end-pinST.start);lenis?lenis.scrollTo(y,{duration:1}):window.scrollTo({top:y,behavior:'smooth'})}else startAuto(i)});
function renderLanding(){
  $('#steps').innerHTML=t('steps').map((s,i)=>`<div class="step rv"><div class="sc"><div class="stop"><div class="n">${stepIc[i]}</div><span class="num">${i+1}</span></div><h3>${esc(s[0])}</h3><p>${esc(s[1])}</p><div class="sfoot"><span class="pill"></span></div><div class="spb"><i></i></div></div></div>`).join('');
  $('#feats').innerHTML=t('feats').map((f,i)=>`<div class="fc rv"><div class="fci" style="--d:${(i*-.45).toFixed(2)}s"><span class="sh"></span><div class="fi">${featIc[i]}</div><h3>${esc(f[0])}</h3><p>${esc(f[1])}</p>${MV[i]()}</div></div>`).join('');
  const chips=CH.map((c,i)=>`<div class="pay"><i style="background:${CC[i]}"></i>${esc(c)}</div>`).join('');
  $('#pays').innerHTML=chips+chips+chips+chips;
  $('#arch').innerHTML=t('arch').map(a=>`<div class="ac rv"><div class="lv">${a[0]}</div><h3 style="margin-top:6px">${esc(a[1])}</h3><p>${esc(a[2])}</p></div>`).join('');
  $('#who').innerHTML=t('who').map(w=>`<span>${esc(w)}</span>`).join('');
  $('#faqs').innerHTML=t('faq').map((f,i)=>`<details class="rv"${i?'':' open'}><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('');
}
function splitHead(){ $$('#h1 .l1,#h1 .l2').forEach(el=>{const txt=el.textContent;const parts=L==='zh'?[txt]:txt.split(' ');el.innerHTML=parts.map(w=>`<span class="w"><span>${esc(w)}</span></span>`).join(L==='zh'?'':' ')}) }

let stInit=false;
function animLanding(){ if(!G){setupFlow();return}
  G.fromTo('#h1 .w>span',{yPercent:110},{yPercent:0,duration:.9,stagger:.06,ease:'power4.out',delay:.1});
  if(!stInit){G.from('.hx',{y:24,opacity:0,duration:.8,stagger:.1,delay:.35,ease:'power3.out'});G.from('#scene',{opacity:0,duration:1.1,ease:'power2.out',delay:.2})}
  if(!window.ScrollTrigger){setupFlow();return}
  ScrollTrigger.getAll().forEach(s=>s.kill());
  ScrollTrigger.batch('.rv',{start:'top 88%',onEnter:b=>G.to(b,{opacity:1,y:0,duration:.8,stagger:.08,ease:'power3.out',overwrite:true})});
  $$('.cnt').forEach(el=>{const to=+el.dataset.to,o={v:0};ScrollTrigger.create({trigger:el,start:'top 90%',once:true,onEnter:()=>G.to(o,{v:to,duration:1.4,ease:'power2.out',onUpdate:()=>el.textContent=Math.round(o.v)})})});
  setupFlow();
  G.from('.ogr,.ofr',{x:-16,opacity:0,stagger:.06,duration:.5,ease:'power3.out',scrollTrigger:{trigger:'.ops',start:'top 80%'}});
  stInit=true;
}

/* ---------- hero gate loop ---------- */
const heroData=[['G 1784 KT','car',134,0],['H 2390 AB','car',62,3],['B 7712 GTK','car',245,1],['G 5021 PQ','car',190,2]];
let hi=0;
function setChips(){const d=heroData[hi%heroData.length];$('#cPlate').textContent=d[0];$('#cFee').textContent=dur(d[2])+' · '+rp(fee(d[1],d[2]));$('#cCh').textContent=CH[d[3]];}
function heroLoop(){ setChips();$('#scr').textContent=t('scr_b');
  if(!G){$('#beam').setAttribute('opacity','.7');return}
  const wh=$$('#car .wh'),car=$('#car');
  const pos={x:-380};const upd=()=>{car.setAttribute('transform',`translate(${pos.x} 0)`);wh.forEach(w=>G.set(w,{rotation:pos.x*1.8,transformOrigin:'50% 50%'}))};
  const chips=['.c1','.c2','.c3'];G.set(chips,{opacity:0});
  const tl=G.timeline({repeat:-1,repeatDelay:.4,onRepeat:()=>{hi++;setChips()}});
  tl.call(()=>{$('#scr').textContent=t('scr_a')})
   .set(pos,{x:-380,onUpdate:upd}).set('#arm',{rotation:0,svgOrigin:'537 275'})
   .to(pos,{x:-14,duration:2.2,ease:'power2.out',onUpdate:upd})
   .to('#beam',{opacity:.9,duration:.15,repeat:3,yoyo:true})
   .to('#beam',{opacity:.6,duration:.2})
   .to('.c1',{opacity:1,duration:.4},'-=.2')
   .call(()=>{$('#scr').textContent=t('scr_b')})
   .to('.c2',{opacity:1,duration:.4},'+=.35')
   .to('#beam',{opacity:0,duration:.3},'<')
   .fromTo('#card',{opacity:0,x:-20,y:0},{opacity:1,x:22,y:-10,duration:.7,ease:'power2.out'},'+=.4')
   .to('#reader',{fill:'#12b76a',duration:.15,repeat:1,yoyo:true})
   .to('#card',{opacity:0,duration:.3})
   .to('.c3',{opacity:1,duration:.4},'<')
   .call(()=>{$('#scr').textContent=t('scr_c')})
   .to('#arm',{rotation:84,svgOrigin:'537 275',duration:1.1,ease:'back.out(1.4)'},'+=.2')
   .to(pos,{x:760,duration:2,ease:'power2.in',onUpdate:upd},'-=.4')
   .to(chips,{opacity:0,duration:.4,stagger:.08},'-=1.4')
   .to('#arm',{rotation:0,svgOrigin:'537 275',duration:1,ease:'bounce.out'},'-=.3');
}

/* ---------- login ---------- */
$('#lgform').addEventListener('submit',e=>{e.preventDefault();const em=$('#em').value.trim(),pw=$('#pw').value;const er=$('#lgerr');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){er.textContent=t('lg_err_e');shake();return}
  if(pw.length<6){er.textContent=t('lg_err_p');shake();return}
  er.textContent='';login(em)});
$('#demoBtn').addEventListener('click',()=>login('demo@getpark.id'));
function shake(){G&&G.fromTo('.lgbox',{x:-8},{x:0,duration:.5,ease:'elastic.out(1,.3)'})}
function login(em){sessionUser=em;if($('#rem').checked)store.set('gp_user',em);const sp=(typeof CFG!=='undefined'&&CFG.pers.start)||'ov';location.hash=sp==='ov'?'dashboard':'dash-'+sp}
$('#logout').addEventListener('click',()=>{store.del('gp_user');sessionUser=null;location.hash='login'});
