/* GetPark · Analisa kendaraan & pembayaran */
/* ===== analytics, cameras, help ===== */
const kf=v=>v>=1e6?(v/1e6).toFixed(1).replace('.',',')+'jt':v>=1e3?Math.round(v/1e3)+'rb':String(Math.round(v));
const sum=a=>a.reduce((x,y)=>x+y,0);
const cumFrac=()=>{const N=nowMin(),H=Math.floor(N/60);let s=0;for(let i=0;i<H;i++)s+=PROF[i];s+=PROF[H]*(N%60)/60;return s/sum(PROF)};
const HD=60,hT=[],hC=[],hN=[];
(function seedHist(){for(let d=0;d<HD;d++){const dt=new Date();dt.setDate(dt.getDate()-(HD-1-d));const wk=[0,6].includes(dt.getDay())?.55:1;
  const tot=Math.round(560*wk*(.85+rnd()*.3));const sh=TW.map(w=>w*(.8+rnd()*.4)),ss=sum(sh);hT.push(sh.map(s=>Math.round(tot*s/ss)));
  const tx=Math.round(tot*.9),cw=CW.map(w=>w*(.8+rnd()*.4)),cs=sum(cw);const n=cw.map(w=>Math.round(tx*w/cs));hN.push(n);hC.push(n.map(x=>Math.round(x*(6200+rnd()*2600)/500)*500))}})();
const dLab=(i,n,wk)=>{const d=new Date();d.setDate(d.getDate()-(n-1-i));return (wk?t('dn')[(d.getDay()+6)%7]+' ':'')+d.getDate()+'/'+(d.getMonth()+1)};
function vehRows(p){if(p==='d')return{lab:Array.from({length:24},(_,h)=>String(h).padStart(2,'0')+':00'),rows:S.insT,prev:hT[HD-2].map(x=>x*cumFrac())};
  const n=p==='w'?7:30,today=TY.map((_,k)=>sum(S.insT.map(r=>r[k])));const rows=[...hT.slice(HD-n,HD-1),today];
  const prev=TY.map((_,k)=>sum(hT.slice(HD-2*n,HD-n).map(r=>r[k])));
  return{lab:rows.map((_,i)=>dLab(i,n,p==='w')),rows,prev}}
function payRows(p){if(p==='d')return{lab:Array.from({length:24},(_,h)=>String(h).padStart(2,'0')+':00'),rows:S.revH,tx:S.txC,prev:hC[HD-2].map(x=>x*cumFrac()),prevN:sum(hN[HD-2])*cumFrac()};
  const n=p==='w'?7:30;const rows=[...hC.slice(HD-n,HD-1),S.rev.slice()];const txr=[...hN.slice(HD-n,HD-1),S.txC.slice()];
  const tx=CH.map((_,k)=>sum(txr.map(r=>r[k])));const pr=hC.slice(HD-2*n,HD-n),prN=hN.slice(HD-2*n,HD-n);const sc=1;
  return{lab:rows.map((_,i)=>dLab(i,n,p==='w')),rows,tx,prev:CH.map((_,k)=>sum(pr.map(r=>r[k]))*sc),prevN:sum(prN.map(sum))*sc}}
const delta=(a,b)=>{if(!b)return'';const d=(a-b)/b*100;return `<div class="dlw"><span class="dl ${d>=0?'u':'d'}">${d>=0?'▲':'▼'} ${Math.abs(d).toFixed(1).replace('.',',')}%</span> <span>${esc(t('vs_'+anaP2))}</span></div>`};
let anaP='d',payP='d',anaP2='d';
function drawStack(fig,lab,rows,cols,names,fmt){const s=fig.querySelector('svg');if(!s||!s.clientWidth)return;fig._st={lab,rows,cols,names,fmt};
  const W=s.clientWidth,H=s.clientHeight,pl=48,pr=8,pt=10,pb=28,n=lab.length,tots=rows.map(sum),mx=Math.max(1,...tots)*1.12,bw=(W-pl-pr)/n,y=v=>pt+(1-v/mx)*(H-pt-pb),narrow=W<560;
  const every=n===24?(narrow?6:3):n===30?(narrow?10:5):1;
  let g=[0,.25,.5,.75,1].map(f=>{const v=mx/1.12*f;return `<line x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-dasharray="3 3"/><text x="${pl-8}" y="${y(v)+4}" text-anchor="end" font-size="11" fill="var(--mute)">${kf(v)}</text>`}).join('');
  for(let i=0;i<n;i++){let acc=0;const bx=pl+i*bw+bw*.16,w=Math.max(2,bw*.68);if(fig._hv===i)g+=`<rect x="${pl+i*bw}" y="${pt}" width="${bw}" height="${H-pt-pb}" fill="var(--bg2)"/>`;
    rows[i].forEach((v,k)=>{if(!v)return;const y0=y(acc),y1=y(acc+v);acc+=v;g+=`<rect class="rb2" style="animation-delay:${(i*.012).toFixed(3)}s" x="${bx.toFixed(1)}" y="${y1.toFixed(1)}" width="${w.toFixed(1)}" height="${Math.max(0,y0-y1).toFixed(1)}" fill="${cols[k]}" ${acc>=tots[i]?'rx="3"':''}/>`});
    if(!(i%every)){const l=lab[i];g+=`<text x="${(pl+i*bw+bw/2).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="11" fill="var(--mute)">${esc(n===24?l.slice(0,2):l)}</text>`}}
  s.innerHTML=g;s._inv=px=>Math.floor((px-pl)/bw);s._x=i=>pl+i*bw+bw/2;
  if(!fig._hk){fig._hk=1;fig.addEventListener('pointermove',e=>{const st=fig._st,sv=fig.querySelector('svg');if(!st||!sv._inv)return;const r=sv.getBoundingClientRect(),i=Math.max(0,Math.min(st.lab.length-1,sv._inv(e.clientX-r.left)));
      if(fig._hv!==i){fig._hv=i;drawStack(fig,st.lab,st.rows,st.cols,st.names,st.fmt)}const row=st.rows[i];
      showTip(fig,sv._x(i),st.lab[i],st.names.map((nm,k)=>[nm,st.fmt(row[k]),st.cols[k]]).filter((_,k)=>row[k]),[t('total'),st.fmt(sum(row))])});
    fig.addEventListener('pointerleave',()=>{fig._hv=null;const st=fig._st;drawStack(fig,st.lab,st.rows,st.cols,st.names,st.fmt);hideTip(fig)})}}
function growOnce(sel){const s=$(sel+' svg');if(!s||RM)return;s.classList.add('grow');setTimeout(()=>s.classList.remove('grow'),1200)}
function renderAna(){if(!$('#anaK'))return;anaP2=anaP;const d=vehRows(anaP),tot=TY.map((_,k)=>sum(d.rows.map(r=>r[k]))),all=sum(tot);
  $('#anaK').innerHTML=`<div class="ak tot"><small>${esc(t('total'))}</small><b>${all.toLocaleString('id-ID')}</b>${delta(all,sum(d.prev))}</div>`+TY.map((ty,k)=>`<div class="ak"><small><i style="background:${TC[ty]}"></i>${esc(t('types')[ty])}</small><b>${tot[k].toLocaleString('id-ID')} <em>${all?Math.round(tot[k]/all*100):0}%</em></b>${delta(tot[k],d.prev[k])}</div>`).join('');
  drawStack($('#anaC'),d.lab,d.rows,TY.map(x=>TC[x]),TY.map(x=>t('types')[x]),v=>Math.round(v).toLocaleString('id-ID'))}
function renderPayA(){if(!$('#payK'))return;anaP2=payP;const d=payRows(payP),rev=CH.map((_,k)=>sum(d.rows.map(r=>r[k]))),all=sum(rev),txs=sum(d.tx),top=rev.indexOf(Math.max(...rev));
  $('#payK').innerHTML=`<div class="ak tot"><small>${esc(t('rev_g'))}</small><b>${rp(all)}</b>${delta(all,sum(d.prev))}</div><div class="ak"><small>${esc(t('k_tx'))}</small><b>${txs.toLocaleString('id-ID')}</b>${delta(txs,d.prevN)}</div><div class="ak"><small>${esc(t('k_avg'))}</small><b>${rp(txs?all/txs:0)}</b></div><div class="ak"><small>${esc(t('k_top'))}</small><b style="font-size:18px">${esc(CH[top])}</b><span class="note">${all?Math.round(rev[top]/all*100):0}% ${esc(t('share'))}</span></div>`;
  drawStack($('#payC'),d.lab,d.rows,CC,CH,rp);
  $('#payT').innerHTML=`<div class="pr ph"><span></span><span>${esc(t('col_ch'))}</span><span>${esc(t('k_tx'))}</span><span>${esc(t('rev_g'))}</span></div>`+CH.map((c,k)=>({c,k,r:rev[k]})).sort((a,b)=>b.r-a.r).map(o=>`<div class="pr"><i style="background:${CC[o.k]}"></i><span><b>${esc(o.c)}</b><span class="tk"><i style="width:${all?o.r/all*100:0}%;background:${CC[o.k]}"></i></span><small>${all?(o.r/all*100).toFixed(1).replace('.',','):0}% · ${esc(t('k_avg'))} ${rp(d.tx[o.k]?o.r/d.tx[o.k]:0)}</small></span><span class="n">${d.tx[o.k].toLocaleString('id-ID')}</span><span class="n">${rp(o.r)}</span></div>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('.seg[data-for] button');if(!b)return;const sg=b.parentElement;sg.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));
  if(sg.dataset.for==='ana'){anaP=b.dataset.p;renderAna();growOnce('#anaC')}else{payP=b.dataset.p;renderPayA();growOnce('#payC')}});
{const ro3=new ResizeObserver(()=>{renderAna();renderPayA()});ro3.observe($('#anaC'));ro3.observe($('#payC'))}
