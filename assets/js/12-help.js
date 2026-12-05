/* GetPark · Bantuan & insiden */
/* ----- help / incidents ----- */
const INC=[['inc_help','!'],['inc_card','▭'],['inc_bal','Rp'],['inc_arm','⊥'],['inc_cam','◉'],['inc_plate','?'],['inc_illegal','P'],['inc_qr','QR']];
const S_inc=[];let incId=1;
function newInc(tm,st,live){const k=Math.floor(rnd()*INC.length),kk=live&&rnd()<.5?0:k;const g=gates[Math.floor(rnd()*gates.length)].id;const it={id:incId++,t:tm,g,k:kk,st,by:st!=='new'?'operator':null,ch:'#'};S_inc.unshift(it);if(live){showToast(it);bellUpd(true)}return it}
newInc(nowMin()-95,'done');newInc(nowMin()-34,'ack');const i0=newInc(nowMin()-3,'new');i0.k=0;i0.g='OUT-1';
let hF='all';
function incRow(it,compact){const ago=Math.max(0,Math.round(nowMin()-it.t));const stc={new:'bad',ack:'man',done:'out'}[it.st];
  return `<div class="hi ${it.st}"><div class="ico">${esc(INC[it.k][1])}</div><div><b>${esc(t(INC[it.k][0]))}</b><small>${esc(it.g)} · ${hhmm(it.t)} · ${ago} ${esc(t('min_ago'))}${it.by?' · '+esc(t('by'))+' '+esc(it.by):''}</small></div>
  <div class="hact"><span class="ev ${stc}">${esc(t('st_'+it.st))}</span>${it.st==='new'?`<button class="btn b-blue" data-act="ack" data-id="${it.id}">${esc(t('act_ack'))}</button>`:''}${!compact&&it.st!=='done'&&[0,3].includes(it.k)?`<button class="btn b-line" data-act="open" data-id="${it.id}">${esc(t('gate_open'))}</button>`:''}${!compact?`<button class="btn b-line" data-act="cam" data-id="${it.id}">${esc(t('act_cam'))}</button>`:''}${it.st==='ack'?`<button class="btn b-line" data-act="done" data-id="${it.id}">${esc(t('act_done'))}</button>`:''}</div></div>`}
function renderHelp(){if(!$('#hl'))return;const c={all:S_inc.length,new:0,ack:0,done:0};S_inc.forEach(i=>c[i.st]++);
  $('#htab').innerHTML=['all','new','ack','done'].map(k=>`<button data-h="${k}" class="${hF===k?'on':''}">${esc(t(k==='all'?'all_inc':'st_'+k))} <span>${c[k]}</span></button>`).join('');
  const L=S_inc.filter(i=>hF==='all'||i.st===hF).slice(0,12);$('#hl').innerHTML=L.length?L.map(i=>incRow(i)).join(''):`<p class="note" style="padding:14px">${esc(t('no_inc'))}</p>`;
  $('#npL').innerHTML=S_inc.slice(0,6).map(i=>incRow(i,true)).join('')||`<p class="note">${esc(t('no_inc'))}</p>`;bellUpd()}
function bellUpd(shake){const n=S_inc.filter(i=>i.st==='new').length,b=$('#bdg');b.textContent=n;b.style.display=n?'grid':'none';const sh=$('#sbHelp');if(sh){sh.textContent=n;sh.hidden=!n}
  if(shake)safe(()=>{if(M)M.animate('#bellB',{rotate:[0,18,-16,12,-8,0]},{duration:.7});else{$('#bellB').classList.remove('shk');void $('#bellB').offsetWidth;$('#bellB').classList.add('shk')}})}
function showToast(it){if(!CFG.pers.toast)return;const el=document.createElement('div');el.className='toast';el.innerHTML=`<div class="ico">!</div><div><b>${esc(t(INC[it.k][0]))}</b><small>${esc(it.g)} · ${hhmm(it.t)}</small><div class="tact"><button class="btn b-blue" data-act="ack" data-id="${it.id}">${esc(t('act_ack'))}</button><button class="btn b-line" data-act="cam" data-id="${it.id}">${esc(t('act_cam'))}</button></div></div><button class="tx" aria-label="close">×</button>`;
  $('#toasts').prepend(el);safe(()=>{if(M)M.animate(el,{x:[60,0],opacity:[0,1]},{type:'spring',bounce:.35,duration:.7})});
  const kill=()=>{el.style.transition='opacity .3s,transform .3s';el.style.opacity=0;el.style.transform='translateX(40px)';setTimeout(()=>el.remove(),320)};el.querySelector('.tx').onclick=kill;setTimeout(kill,10000);el.addEventListener('click',e=>{if(e.target.closest('[data-act]'))setTimeout(kill,200)})}
document.addEventListener('click',e=>{const tb=e.target.closest('#htab button');if(tb){hF=tb.dataset.h;renderHelp();return}
  const b=e.target.closest('[data-act][data-id]');if(!b)return;const it=S_inc.find(i=>i.id===+b.dataset.id);if(!it)return;const u=(sessionUser||store.get('gp_user')||'operator').split('@')[0];
  if(b.dataset.act==='ack'){it.st='ack';it.by=u}
  else if(b.dataset.act==='done'){it.st='done';it.by=it.by||u}
  else if(b.dataset.act==='open'){S.log.push({t:nowMin(),p:'—',ty:null,g:it.g,e:'man',d:null,ch:u,f:null,live:true});renderLog(true);const gi=gates.findIndex(g=>g.id===it.g);const row=$('#gt'+gi);if(row){row.classList.add('open');setTimeout(()=>row.classList.remove('open'),3500)}if(it.st==='new'){it.st='ack';it.by=u}}
  else if(b.dataset.act==='cam'){const ci=CAMS.findIndex(c=>c.g===it.g);$('#np').classList.remove('on');camSel=Math.max(0,ci);camExp=true;if(location.hash!=='#dash-cam')location.hash='dash-cam';else renderCamUI()}
  renderHelp()});
$('#bellB').addEventListener('click',e=>{e.stopPropagation();$('#np').classList.toggle('on')});
document.addEventListener('click',e=>{if(!e.target.closest('#np')&&!e.target.closest('#bellB'))$('#np').classList.remove('on')});

function tick(){const r=simStep();if(rnd()<.02){newInc(nowMin(),'new',true)}queueMicrotask(()=>safe(()=>{const tr=$('#logb tr.flash');if(M&&tr)M.animate(tr,{opacity:[0,1],x:[-24,0]},{type:'spring',bounce:.35,duration:.7})}));
  renderKPI();renderTypes();renderRev();renderLog(true);drawTraffic();drawRevH();renderAlerts();renderAna();renderPayA();renderHelp();if(camExp&&CAMS[camSel].ty==='gate')renderCev();
  if(r.e==='out'||r.e==='in'||r.e==='bad')renderLPR(r);}
function renderOps(newRow){if(!$('#oGates'))return;const N=nowMin();
  $('#oGates').innerHTML=gates.map(g=>{const last=[...S.log].reverse().find(r=>r.g===g.id&&r.p!=='—');return `<div class="ogr"><span class="dot${g.on?'':' x'}"></span><div><div class="nm">${esc(t(g.k==='g_in'?'op_ent':'op_ext'))} ${g.id.slice(-1).padStart(2,'0')}</div><div class="lp">${esc(t('op_last'))}: ${esc(last?last.p+' · '+hhmm(last.t):'—')}</div></div><span class="bd ${g.on?'a':'x'}">${esc(t(g.on?'op_act':'op_off'))}</span></div>`}).join('');
  const tin=S.ins.reduce((a,b)=>a+b,0),act=inside().length,tc=Object.values(CAP).reduce((a,b)=>a+b,0);
  setK('oIn',tin,v=>Math.round(v).toLocaleString('id-ID'));setK('oAct',act,v=>Math.round(v).toLocaleString('id-ID'));
  const H=Math.floor(N/60),mx=Math.max(...S.ins,1);$('#oSpark').innerHTML=S.ins.map((v,i)=>`<i style="height:${i<=H?Math.max(4,v/mx*100):4}%;opacity:${i<=H?.9:.2}"></i>`).join('');
  $('#oSub').innerHTML=`<b>${Math.round(act/tc*100)}%</b> ${esc(t('op_occ'))} · ${tc} ${esc(t('cap'))}`;
  const rows=S.log.filter(r=>r.t>=0&&r.e!=='man').slice(-5).reverse();
  $('#oFeed').innerHTML=rows.map((r,i)=>{const bd=r.e==='bad'?['x','op_bl']:r.e==='out'?['b','op_paid']:['r','op_rec'];const meta=r.e==='out'?(r.f?rp(r.f):t('free'))+' · '+r.ch+' · '+dur(r.d):r.e==='bad'?r.g:t('types')[r.ty]+' · '+r.g;
    return `<div class="ofr${newRow&&i===0?' new':''}"><span class="pn">${esc(r.p)}</span><span class="mt">${hhmm(r.t)} · ${esc(meta)}</span><span class="bd ${bd[0]}">${esc(t(bd[1]))}</span></div>`}).join('');
  $('#oClock').textContent=$('#clock').textContent}
let view='home';
function simStep(){const N=nowMin();
  if(rnd()<.56){enterV(N,true,rnd()<.03?BL[1]:null)}
  else{const c=inside().filter(v=>N-v.in>8);if(c.length){exitV(c[Math.floor(rnd()*c.length)],N,true)}else enterV(N,true)}
  return S.log[S.log.length-1]}
function startSim(){stopSim();if(paused&&view==='dashboard')return;timer=setInterval(()=>{if(view==='dashboard')tick();else if(view==='home'){simStep();renderOps(true);renderMV(true);safe(()=>{const f=$('#oFeed .ofr');if(M&&f)M.animate(f,{opacity:[0,1],y:[-14,0],scale:[.97,1]},{type:'spring',bounce:.4,duration:.7})})}},3200)}
function stopSim(){clearInterval(timer);timer=null}
function paintPause(){$('#pause').innerHTML=paused?IC.play:IC.pause;$('#live').classList.toggle('paused',paused);$('#live span').textContent=t(paused?'d_paused':'d_live')}
$('#pause').addEventListener('click',()=>{paused=!paused;paintPause();paused?stopSim():startSim()});
setInterval(()=>{$('#clock').textContent=new Date().toLocaleTimeString(L==='zh'?'zh-CN':L==='en'?'en-GB':'id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'})},1000);
