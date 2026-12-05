/* GetPark · Navigasi halaman & panel samping */
/* ----- pages + sidebar ----- */
let curPg='ov';
const PG={ov:'pg_ov',ana:'pg_ana',pay:'pg_pay',cam:'pg_cam',log:'pg_log',help:'pg_help',gate:'pg_gate',set:'pg_set'};
const DP={dashboard:'ov','dash-ana':'ana','dash-pay':'pay','dash-cam':'cam','dash-log':'log','dash-help':'help','dash-gate':'gate','dash-set':'set'};
function setPage(pg){curPg=pg;$$('.dm>[data-pg]').forEach(el=>{if(el.id==='d-det'){el.hidden=!(pg==='log'&&detP);return}if(el.id==='d-log'){el.hidden=!(pg==='log'&&!detP);return}el.hidden=el.dataset.pg!==pg});
  $$('#sb a.it').forEach(a=>a.classList.toggle('act',a.dataset.pg===pg));$('#pgT').textContent=t(PG[pg]);$('.db').classList.remove('mopen');{const PCC={ov:'#4f7bff',ana:'#8b5cf6',pay:'#12b76a',cam:'#06b6d4',log:'#f5a300',help:'#f04438',gate:'#eab308',set:'#ec4899'};$('.db').style.setProperty('--pc',PCC[pg]);const si=$(`#sb a.it[data-pg=${pg}] svg`);$('#pgI').innerHTML=si?si.outerHTML:''}
  if(lenis)lenis.scrollTo(0,{immediate:true});else window.scrollTo(0,0);
  requestAnimationFrame(()=>{drawTraffic();drawRevH();renderAna();renderPayA();if(pg==='cam')renderCamUI();if(pg==='log'&&detP)showDet();if(pg==='set')renderSet();if(pg==='gate')renderQM()});
  safe(camCheck);
  safe(()=>{if(M&&!(pg==='log'&&detP))M.animate('.dm>[data-pg]:not([hidden])',{opacity:[0,1],y:[16,0]},{delay:M.stagger(.05),duration:.45})})}
$('#sb').addEventListener('click',e=>{const a=e.target.closest('a.it');if(a&&a.dataset.pg==='log'&&detP&&curPg==='log'){e.preventDefault();closeDet()}});
try{if(store.get('gp_sb')==='col')$('.db').classList.add('col')}catch(e){}
$('#sbT').addEventListener('click',()=>{const db=$('.db');if(innerWidth<=900)db.classList.toggle('mopen');else{db.classList.toggle('col');store.set('gp_sb',db.classList.contains('col')?'col':'open');setTimeout(()=>{drawTraffic();drawRevH();renderAna();renderPayA()},380)}});
$('#sbb').addEventListener('click',()=>$('.db').classList.remove('mopen'));
