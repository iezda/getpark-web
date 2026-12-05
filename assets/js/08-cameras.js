/* GetPark · Kamera langsung (simulasi CCTV) */
/* ----- cameras ----- */
const CAMS=[{id:'CAM-01',k:'cam_in',n:'1',g:'IN-1',ty:'gate'},{id:'CAM-02',k:'cam_in',n:'2',g:'IN-2',ty:'gate'},{id:'CAM-03',k:'cam_out',n:'1',g:'OUT-1',ty:'gate'},{id:'CAM-04',k:'cam_out',n:'2',g:'OUT-2',ty:'gate',off:true},{id:'CAM-05',k:'cam_area',n:'A',g:'ZONA A',ty:'area',a:0},{id:'CAM-06',k:'cam_ill',n:'',g:'LORONG',ty:'ill'}];
const camName=c=>t(c.k)+' '+c.n;
let camSel=0,camExp=false,camRun=false,camVis=false;
const OCC=[0,1].map(()=>{const o=Array.from({length:10},(_,i)=>i<7);return{o,a:o.map(z=>z?1:0),t:0}});
const occLog=[[],[]];
function camTile(c,i){return `<div class="cv" data-c="${i}" role="button" tabindex="0" aria-label="${esc(c.id)}"><canvas></canvas><div class="osd"></div>${c.off?`<div class="rec off">OFFLINE</div>`:`<div class="rec"><i></i>LIVE</div>`}<div class="cvn">${c.id} · <span></span></div><div class="cvi"></div>${c.ty==='area'?'<div class="slotp"></div>':''}${c.ty==='ill'?`<div class="ilb"><i></i>${esc(t('ill_found'))}</div>`:''}<button class="fsb" aria-label="Fullscreen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>`}
function renderCamUI(){if(!$('#cams'))return;if(!$('#cams .cv'))$('#cams').innerHTML=CAMS.map(camTile).join('');
  $$('#cams .cv').forEach((v,i)=>{v.classList.toggle('sel',camExp&&i===camSel);v.querySelector('.cvn span').textContent=camName(CAMS[i])});
  $('#cams').classList.toggle('grid',!camExp);$('#cams').classList.toggle('exp',camExp);$('#camw').classList.toggle('exp',camExp);
  $('#cev').hidden=!camExp;$('#camBack').hidden=!camExp;$('#camHint').hidden=camExp;
  const on=CAMS.filter(c=>!c.off).length;$('#camOn').innerHTML=`<i></i>${on}/${CAMS.length} ${esc(t('cam_onl'))}`;
  $('#camTitle').textContent=camExp?CAMS[camSel].id+' · '+camName(CAMS[camSel]):t('d_cam');renderCev();updCamInfo()}
function updCamInfo(){$$('#cams .cv').forEach((v,i)=>{const c=CAMS[i],el=v.querySelector('.cvi');if(c.off){el.textContent=t('cam_nosig');return}
  if(c.ty==='area'){const o=OCC[c.a].o.filter(Boolean).length;el.textContent=(10-o)+' '+t('cam_free')+' · '+o+'/10';return}if(c.ty==='ill'){el.textContent=ILL.log.length+' '+t('ill_lbl').toLowerCase()+' · '+t('d_today').toLowerCase();return}const r=[...S.log].reverse().find(r=>r.g===c.g&&r.p!=='—');el.textContent=r?r.p+' · '+hhmm(r.t):'—'})}
function renderCev(){if(!camExp)return;const c=CAMS[camSel];$('#cevN').textContent=c.id;
  if(c.ty==='area'){$('#cevL').innerHTML=`<div class="ceh"><span></span><span>${esc(t('col_time'))}</span><span>${esc(t('occ_l'))}</span><span>${esc(t('av_l'))}</span><span>${esc(t('cap_l'))}</span></div>`+occLog[c.a].slice(0,12).map(o=>`<div class="ce ce4">${o.img?`<img src="${o.img}" alt="">`:'<i></i>'}<span>${hhmm(o.t)}</span><b>${o.o}</b><b class="${o.f?'okc':'bad'}">${o.f}</b><b>10</b></div>`).join('');return}
  if(c.ty==='ill'){$('#cevL').innerHTML=ILL.log.length?ILL.log.slice(0,12).map(o=>`<div class="ce ce5">${o.img?`<img src="${o.img}" alt="">`:'<i></i>'}<div><b>${esc(t('ill_found'))}</b><small>${hhmm(o.t)} · ${o.pct}% ${esc(t('in_zone'))}</small></div><span class="ev bad">!</span></div>`).join(''):`<p class="note" style="padding:10px">—</p>`;return}
  const rows=S.log.filter(r=>r.t>=0&&r.p!=='—'&&r.g===c.g).slice(-14).reverse();
  $('#cevL').innerHTML=rows.length?rows.map(r=>`<div class="ce clk" data-plate="${esc(r.p)}"><div class="th" style="--cc:${TC[r.ty]||'#888'}"><i></i><b>${esc(r.p.split(' ')[0])}</b></div><div><b class="pn" style="font-size:12px">${esc(r.p)}</b><small>${hhmm(r.t)} · ${esc(r.ty?t('types')[r.ty]:'')}</small></div><span class="ev ${r.e==='bad'?'bad':r.e==='out'?'out':'in'}">${esc(t(r.e==='bad'?'op_bl':r.e==='out'?'op_paid':'op_rec'))}</span></div>`).join(''):`<p class="note" style="padding:10px">—</p>`}
function camOpen(i){camSel=i;camExp=true;renderCamUI();safe(()=>{if(M)M.animate('#cams .cv.sel',{opacity:[.4,1],scale:[.96,1]},{type:'spring',bounce:.25,duration:.6})})}
function camGridView(){camExp=false;renderCamUI();safe(()=>{if(M)M.animate('#cams .cv',{opacity:[0,1],y:[14,0]},{delay:M.stagger(.05),duration:.45})})}
$('#camBack').addEventListener('click',camGridView);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&camExp&&curPg==='cam')camGridView()});
$('#cams').addEventListener('click',e=>{const fs=e.target.closest('.fsb');const v=e.target.closest('.cv');if(!v)return;
  if(fs){e.stopPropagation();try{document.fullscreenElement?document.exitFullscreen():v.requestFullscreen().catch(()=>{})}catch(_){}return}
  const i=+v.dataset.c;if(!camExp||i!==camSel)camOpen(i)});
$('#cams').addEventListener('keydown',e=>{const v=e.target.closest('.cv');if(v&&(e.key==='Enter'||e.key===' ')){e.preventDefault();camOpen(+v.dataset.c)}});
function osdTime(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+' '+t('dn')[(d.getDay()+6)%7]+' '+d.toTimeString().slice(0,8)}
function rr(x,a,b,w,h,r){x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)}
function drawGate(x,W,H,tm,ci,fp,fty,fcol){const P=7,cyc=Math.floor(tm/P),u=(tm%P)/P;const c=CAMS[ci]||CAMS[2];
  const sky=x.createLinearGradient(0,0,0,H*.34);sky.addColorStop(0,'#8fb3d9');sky.addColorStop(1,'#dbe7f2');x.fillStyle=sky;x.fillRect(0,0,W,H*.34);
  x.fillStyle='#6f8f5a';x.fillRect(0,H*.3,W,H*.7);
  x.fillStyle='#9aa8b8';[[.05,.18,.12,.14],[.2,.22,.1,.1],[.7,.16,.16,.16],[.88,.2,.1,.12]].forEach(b=>x.fillRect(b[0]*W,b[1]*H,b[2]*W,b[3]*H));
  x.fillStyle='#3a3f47';x.beginPath();x.moveTo(.4*W,.3*H);x.lineTo(.6*W,.3*H);x.lineTo(1.02*W,H);x.lineTo(-.02*W,H);x.fill();
  x.strokeStyle='rgba(255,255,255,.7)';x.lineWidth=Math.max(1,W*.004);x.setLineDash([W*.03,W*.03]);x.beginPath();x.moveTo(.5*W,.3*H);x.lineTo(.5*W,H);x.stroke();x.setLineDash([]);
  const bY=.66*H;x.fillStyle='#ffc21a';x.fillRect(.84*W,bY-.08*H,.035*W,.16*H);
  const open=u<.6?0:u<.68?(u-.6)/.08:u<.92?1:Math.max(0,1-(u-.92)/.06);const ang=-open*1.35;
  x.save();x.translate(.855*W,bY-.05*H);x.rotate(ang);const L=.62*W,th=Math.max(4,H*.018);for(let i=0;i<12;i++){x.fillStyle=i%2?'#1b1b1b':'#ffc21a';x.fillRect(-L+i*L/12,-th/2,L/12,th)}x.restore();
  let z=u<.45?u/.45*.6:u<.68?.6:.6+(u-.68)/.32*.8;
  let rec,ty;if(fp){rec={p:fp};ty=fty||'car'}else{const rows=S.log.filter(r=>r.t>=0&&r.p!=='—'&&r.e!=='man'&&r.g===c.g);rec=rows[rows.length-1-(cyc%Math.max(1,Math.min(6,rows.length)))]||{p:'G 1784 KT',ty:'car'};ty=rec.ty||'car'}
  const sc={car:1,moto:.42,truck:1.25,bus:1.3}[ty],w=(.1+z*.46)*W*sc,h=w*({car:.62,moto:1.3,truck:.95,bus:1.05}[ty]),cx=.5*W,by=(.33+z*.62)*H;
  const col=fcol||['#e8edf6','#1d4ed8','#b91c1c','#9ca3af','#f5f5f4','#065f46','#1f2937'][cyc%7];
  x.fillStyle='rgba(0,0,0,.25)';x.beginPath();x.ellipse(cx,by,w*.55,h*.08,0,0,7);x.fill();
  x.fillStyle=col;rr(x,cx-w/2,by-h,w,h,w*.12);x.fill();
  x.fillStyle='rgba(20,30,50,.85)';rr(x,cx-w*.38,by-h*.92,w*.76,h*.36,w*.06);x.fill();
  x.fillStyle='#fff6c2';x.fillRect(cx-w*.45,by-h*.42,w*.14,h*.08);x.fillRect(cx+w*.31,by-h*.42,w*.14,h*.08);
  if(z>.25){const pw=w*.36,ph=pw*.28;x.fillStyle='#fff';x.fillRect(cx-pw/2,by-h*.26,pw,ph);x.strokeStyle='#111';x.lineWidth=Math.max(1,pw*.03);x.strokeRect(cx-pw/2,by-h*.26,pw,ph);
    if(pw>40){x.fillStyle='#111';x.font=`800 ${Math.round(ph*.7)}px ui-monospace,monospace`;x.textAlign='center';x.textBaseline='middle';x.fillText(rec.p,cx,by-h*.26+ph/2)}}
  if(z>.12&&z<1.25){const okd=u>.5,fs=Math.max(10,Math.round(W*.024)),bh=fs*1.7;x.strokeStyle=okd?'#3ddc97':'#ffc21a';x.lineWidth=Math.max(2,W*.004);x.strokeRect(cx-w/2-6,by-h-6,w+12,h+12);
    const lbl=okd?rec.p+' ✓':t('types')[ty]+' '+(0.9+((cyc*7)%9)/100).toFixed(2);x.font=`700 ${fs}px Plus Jakarta Sans,sans-serif`;const tw=x.measureText(lbl).width+12;
    x.fillStyle=okd?'#12b76a':'#ffc21a';x.fillRect(cx-w/2-6,by-h-6-bh,tw,bh);x.fillStyle=okd?'#fff':'#1a1400';x.textAlign='left';x.textBaseline='middle';x.fillText(lbl,cx-w/2,by-h-6-bh/2)}
  if(u>.48&&u<.66){x.strokeStyle='rgba(255,194,26,.9)';x.lineWidth=2;const sy=bY-.2*H+((tm*2)%1)*.4*H;x.beginPath();x.moveTo(.3*W,sy);x.lineTo(.7*W,sy);x.stroke()}}
function drawYard(x,W,H,tm,a){const O=OCC[a],N=O.o.length;
  const sky=x.createLinearGradient(0,0,0,H*.34);sky.addColorStop(0,'#7fb2e5');sky.addColorStop(1,'#d9e8f3');x.fillStyle=sky;x.fillRect(0,0,W,H*.34);
  x.fillStyle='#6d8a5c';x.beginPath();x.moveTo(0,H*.3);x.quadraticCurveTo(W*.2,H*.2,W*.45,H*.27);x.quadraticCurveTo(W*.7,H*.31,W,H*.26);x.lineTo(W,H*.36);x.lineTo(0,H*.36);x.fill();
  [[.04,.24,.06,.07,'#c9d1da'],[.12,.25,.05,.05,'#e3c9a8'],[.22,.26,.07,.05,'#b9c4cf'],[.58,.25,.05,.06,'#d6dce2'],[.66,.27,.08,.04,'#a9b6c3'],[.8,.25,.06,.06,'#cfd6dd']].forEach(b=>{x.fillStyle=b[4];x.fillRect(b[0]*W,b[1]*H,b[2]*W,b[3]*H)});
  const g=x.createLinearGradient(0,H*.34,0,H);g.addColorStop(0,'#a9a59c');g.addColorStop(1,'#8d8a83');x.fillStyle=g;x.fillRect(0,H*.34,W,H*.66);
  x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1;const vp=[W*.12,H*.3];for(let k=-6;k<16;k++){x.beginPath();x.moveTo(vp[0],vp[1]);x.lineTo(W*.12+k*W*.12,H);x.stroke()}
  for(let k=1;k<12;k++){const yy=H*.34+Math.pow(k/12,1.7)*H*.66;x.beginPath();x.moveTo(0,yy);x.lineTo(W,yy);x.stroke()}
  x.fillStyle='#c7c9c6';x.beginPath();x.moveTo(W*.36,H*.33);x.lineTo(W*.68,H*.36);x.lineTo(W*.68,H*.43);x.lineTo(W*.36,H*.37);x.fill();
  x.strokeStyle='rgba(0,0,0,.12)';for(let k=0;k<9;k++){const xx=W*(.36+k*.04);x.beginPath();x.moveTo(xx,H*(.33+k*.0037));x.lineTo(xx,H*(.37+k*.0075));x.stroke()}
  const near=[W*-.02,H*.8],far=[W*.54,H*.37];const P=s=>[near[0]+(far[0]-near[0])*s,near[1]+(far[1]-near[1])*s],SC=s=>1-.68*s;
  const zone=[P(-.03),P(1.03)];const zh=s=>H*.2*SC(s);x.strokeStyle='#2f8cff';x.lineWidth=Math.max(2,W*.004);x.beginPath();
  x.moveTo(zone[0][0],zone[0][1]+zh(0)*.25);x.lineTo(zone[1][0],zone[1][1]+zh(1)*.25);x.lineTo(zone[1][0]+W*.12*SC(1),zone[1][1]+zh(1)*.35);x.lineTo(zone[0][0]+W*.36,zone[0][1]+zh(0)*.55);x.closePath();x.fillStyle='rgba(47,140,255,.07)';x.fill();x.stroke();
  const pal=a?['#e8edf6','#f5a300','#1d4ed8','#9ca3af','#b91c1c']:['#e86a2c','#6aa84f','#3b6fd6','#e9e4d8','#f2c230','#b9c7d4','#c0392b'];
  for(let i=N-1;i>=0;i--){const s=i/(N-1),[px,py]=P(s),sc=SC(s),w=W*.1*sc,h=H*.27*sc,al=O.a[i];
    if(al>.03){x.globalAlpha=al;const cab=pal[i%pal.length];
      x.fillStyle='rgba(0,0,0,.22)';x.fillRect(px-w*.05,py+h*.02,w*1.25,h*.06);
      x.fillStyle=a?cab:'#7b6a55';x.fillRect(px,py-h*.62,w,h*.62);
      x.fillStyle=cab;x.fillRect(px+w*.62,py-h*.95,w*.42,h*.95);x.fillStyle='rgba(20,30,50,.7)';x.fillRect(px+w*.66,py-h*.88,w*.32,h*.25);
      if(!a){x.fillStyle=['#2f6f9e','#c9b38a','#4d7c3a','#8a8a8a'][i%4];x.fillRect(px+w*.02,py-h*.78,w*.58,h*.2)}
      x.fillStyle='#1b1b1b';x.beginPath();x.arc(px+w*.2,py,h*.08,0,7);x.arc(px+w*.82,py,h*.08,0,7);x.fill();
      x.strokeStyle='#58d14a';x.lineWidth=Math.max(1.5,W*.0032);x.strokeRect(px-w*.06,py-h*1.02,w*1.18,h*1.1);x.globalAlpha=1}
    else{x.setLineDash([5,4]);x.strokeStyle='rgba(255,194,26,.85)';x.lineWidth=1.5;x.strokeRect(px-w*.06,py-h*1.02,w*1.18,h*1.1);x.setLineDash([])}}
  const ft=(tm%22)/22;if(ft<.55){const fx=W*(1.15-ft*2.6),fw=W*.5,fh=H*.5;x.fillStyle='#5a7f3c';x.fillRect(fx+fw*.7,H-fh,fw*.3,fh);x.fillStyle='#8b4a2b';x.fillRect(fx,H-fh*.8,fw*.72,fh*.8);
    x.fillStyle='#2c3e50';for(let k=0;k<6;k++)x.fillRect(fx+fw*(.05+k*.11),H-fh*.75,fw*.08,fh*.25);x.fillStyle='rgba(20,30,50,.7)';x.fillRect(fx+fw*.74,H-fh*.92,fw*.22,fh*.2)}}
function drawIll(x,W,H,tm){const P=16,u=(tm%P)/P,cyc=Math.floor(tm/P);
  const sky=x.createLinearGradient(0,0,0,H*.32);sky.addColorStop(0,'#8ebce6');sky.addColorStop(1,'#e1edf5');x.fillStyle=sky;x.fillRect(0,0,W,H*.32);
  x.fillStyle='#8fa86a';x.fillRect(W*.5,H*.28,W*.5,H*.16);x.fillStyle='#b6c2cc';[[.25,.24,.08,.06],[.4,.22,.06,.08],[.72,.25,.1,.04]].forEach(b=>x.fillRect(b[0]*W,b[1]*H,b[2]*W,b[3]*H));
  x.strokeStyle='#9aa3ab';x.lineWidth=2;[[.33,.12],[.47,.1],[.6,.14]].forEach(c=>{x.beginPath();x.moveTo(c[0]*W,H*.3);x.lineTo(c[0]*W,c[1]*H);x.lineTo(c[0]*W+W*.05,c[1]*H);x.stroke()});
  const vp=[W*.46,H*.31];const g=x.createLinearGradient(0,H*.31,0,H);g.addColorStop(0,'#b3aea4');g.addColorStop(1,'#a07d6c');x.fillStyle=g;x.beginPath();x.moveTo(vp[0]-W*.08,vp[1]);x.lineTo(vp[0]+W*.1,vp[1]);x.lineTo(W*1.05,H);x.lineTo(-W*.05,H);x.fill();
  x.strokeStyle='rgba(255,255,255,.08)';for(let k=-8;k<9;k++){x.beginPath();x.moveTo(vp[0],vp[1]);x.lineTo(vp[0]+k*W*.13,H);x.stroke()}
  x.fillStyle='#cfd3d6';x.beginPath();x.moveTo(W*.6,H*.32);x.lineTo(W*1.02,H*.46);x.lineTo(W*1.02,H*.86);x.lineTo(W*.6,H*.37);x.fill();x.strokeStyle='rgba(0,0,0,.1)';for(let k=1;k<8;k++){const xx=W*(.6+k*.055);x.beginPath();x.moveTo(xx,H*(.32+k*.019));x.lineTo(xx,H*(.37+k*.07));x.stroke()}
  for(let i=4;i>=0;i--){const s=i/4,px=W*(.02+.3*s),py=H*(.78-.42*s),sc=1-.72*s,w=W*.2*sc,h=H*.22*sc;x.fillStyle=['#f2c230','#e8edf6','#2f6f9e','#e86a2c','#6aa84f'][i];x.fillRect(px+w*.62,py-h*.9,w*.36,h*.9);x.fillStyle=['#2f6f9e','#7a8794','#3a5f7d','#c9b38a','#4d7c3a'][i];x.fillRect(px,py-h*.7,w*.62,h*.7);x.fillStyle='#1b1b1b';x.beginPath();x.arc(px+w*.2,py,h*.07,0,7);x.arc(px+w*.8,py,h*.07,0,7);x.fill()}
  const zq=[[W*.44,H*.52],[W*.6,H*.52],[W*.8,H*.99],[W*.34,H*.99]];x.fillStyle='rgba(240,68,56,.12)';x.strokeStyle='#f04438';x.lineWidth=Math.max(2,W*.0045);x.beginPath();zq.forEach((p,i)=>i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]));x.closePath();x.fill();x.stroke();
  const fz=Math.max(9,W*.018);x.font=`700 ${fz}px Plus Jakarta Sans,sans-serif`;const zt=t('ill_zone'),ztw=x.measureText(zt).width+12;x.fillStyle='rgba(160,20,20,.85)';x.fillRect(W*.57-ztw/2,H*.94-fz,ztw,fz*1.5);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';x.fillText(zt,W*.57,H*.94-fz*.25);
  const z=u<.28?u/.28*.72:u<.8?.72:.72+(u-.8)/.2*.9,cx=W*(.47+.08*z),by=H*(.33+z*.6),w=W*(.035+z*.28),h=w*1.05;
  x.fillStyle='rgba(0,0,0,.25)';x.fillRect(cx-w*.55,by-h*.04,w*1.1,h*.08);x.fillStyle='#b4432f';x.fillRect(cx-w/2,by-h*.3,w,h*.3);
  x.fillStyle='#5f7f96';rr(x,cx-w*.52,by-h,w*1.04,h*.74,w*.1);x.fill();x.strokeStyle='rgba(0,0,0,.18)';x.lineWidth=1;for(let k=1;k<4;k++){x.beginPath();x.moveTo(cx-w*.5,by-h+h*.74*k/4);x.lineTo(cx+w*.5,by-h+h*.74*k/4);x.stroke()}
  x.fillStyle='#1b1b1b';x.fillRect(cx-w*.48,by-h*.06,w*.22,h*.08);x.fillRect(cx+w*.26,by-h*.06,w*.22,h*.08);
  const det=u>.4&&u<.8;if(z>.08&&z<1.4){const col=det?'#f04438':'#58d14a',fs=Math.max(9,Math.round(W*.02)),bh=fs*1.6;x.strokeStyle=col;x.lineWidth=Math.max(2,W*.004);x.strokeRect(cx-w*.58,by-h*1.06,w*1.16,h*1.12);
    if(det){const lb=t('ill_lbl')+' · '+(70+(cyc*13)%28)+'% '+t('in_zone');x.font=`700 ${fs}px Plus Jakarta Sans,sans-serif`;const tw=x.measureText(lb).width+10;x.fillStyle=col;x.fillRect(cx-w*.58,by-h*1.06-bh,tw,bh);x.fillStyle='#fff';x.textAlign='left';x.textBaseline='middle';x.fillText(lb,cx-w*.58+5,by-h*1.06-bh/2)}}
  return det}
const snap=(fn,w=192,h=108)=>{try{const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);return c.toDataURL('image/jpeg',.72)}catch(e){return''}};
const ILL={log:[],last:-1};

function drawOff(x,W,H,tm){x.fillStyle='#0b0e14';x.fillRect(0,0,W,H);for(let i=0;i<900;i++){const g=Math.random()*90|0;x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(Math.random()*W,Math.random()*H,3,2)}
  x.fillStyle='rgba(240,68,56,.92)';const fs=Math.max(12,W*.035);x.font=`800 ${fs}px Plus Jakarta Sans,sans-serif`;x.textAlign='center';x.textBaseline='middle';const tx=t('cam_nosig'),tw=x.measureText(tx).width+28;
  x.fillRect(W/2-tw/2,H/2-fs,tw,fs*2);x.fillStyle='#fff';x.fillText(tx,W/2,H/2)}
function noise(x,W,H,tm){x.fillStyle='rgba(255,255,255,.035)';for(let i=0;i<60;i++)x.fillRect(Math.random()*W,Math.random()*H,2,2);
  const g=x.createRadialGradient(W/2,H/2,H*.3,W/2,H/2,W*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(255,255,255,.04)';x.fillRect(0,((tm*60)%H),W,3)}
function fitCanvas(cv,el){const r=el.getBoundingClientRect();if(!r.width)return null;const dpr=Math.min(2,devicePixelRatio||1),W=Math.round(r.width*dpr),H=Math.round(r.height*dpr);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}return[cv.getContext('2d'),W,H]}
let infoT=0;
function camFrame(ts){if(!camRun)return;const tm=ts/1000;
  OCC.forEach((O,a)=>{if(tm-O.t>6+a){O.t=tm;const i=Math.floor(Math.random()*O.o.length);O.o[i]=!O.o[i]}O.a.forEach((v,i)=>O.a[i]+=((O.o[i]?1:0)-v)*.06)});
  $$('#cams .cv').forEach((v,i)=>{const c=CAMS[i],f=fitCanvas(v.querySelector('canvas'),v);if(!f)return;const[x,W,H]=f;
    let det=false;if(c.off)drawOff(x,W,H,tm);else if(c.ty==='area')drawYard(x,W,H,tm,c.a);else if(c.ty==='ill'){det=drawIll(x,W,H,tm);v.classList.toggle('ill',det);const cy=Math.floor(tm/16);if(det&&ILL.last!==cy){ILL.last=cy;illEvent(tm)}}else drawGate(x,W,H,tm+i*1.7,i);if(!c.off)noise(x,W,H,tm);v.querySelector('.osd').textContent=osdTime();
    const sp=v.querySelector('.slotp');if(sp){const o=OCC[c.a].o;const n=o.filter(Boolean).length;sp.innerHTML=`<small>${esc(t('cam_slot'))}</small><div><b>${10-n}</b> ${esc(t('cam_free'))} · ${n}/10 ${esc(t('cam_occ'))}</div><div class="sq">${o.map(z=>`<i class="${z?'o':''}"></i>`).join('')}</div>`}});
  if(tm-infoT>1){infoT=tm;updCamInfo()}
  requestAnimationFrame(camFrame)}
function camCheck(){const want=camVis&&view==='dashboard'&&curPg==='cam'&&!document.hidden;if(want&&!camRun){camRun=true;requestAnimationFrame(camFrame)}else if(!want)camRun=false}
new IntersectionObserver(es=>{camVis=es[0].isIntersecting;camCheck()}).observe($('#d-cam'));
document.addEventListener('visibilitychange',camCheck);
const logOcc=()=>OCC.forEach((O,a)=>{const o=O.o.filter(Boolean).length;occLog[a].unshift({t:nowMin(),o,f:10-o,img:a?'':snap((x,w,hh)=>drawYard(x,w,hh,performance.now()/1000,a))});occLog[a].length=Math.min(occLog[a].length,30)});
setInterval(()=>{logOcc();if(view==='dashboard'&&camExp&&CAMS[camSel].ty==='area')renderCev()},60000);
{const sv=OCC[0].o.slice();for(let i=0;i<8;i++){const o=6+Math.floor(rnd()*4);OCC[0].o.forEach((_,k)=>{OCC[0].o[k]=k<o;OCC[0].a[k]=k<o?1:0});occLog[0].push({t:nowMin()-i-1,o,f:10-o,img:snap((x,w,hh)=>drawYard(x,w,hh,i*3+5,0))})}OCC[0].o.forEach((_,k)=>{OCC[0].o[k]=sv[k];OCC[0].a[k]=sv[k]?1:0})}
for(let i=0;i<3;i++){const tm2=16*(i*3+1)+9;ILL.log.push({t:nowMin()-17-i*41,pct:70+(i*13)%28,img:snap((x,w,hh)=>drawIll(x,w,hh,tm2))})}
function illEvent(tm){ILL.log.unshift({t:nowMin(),pct:70+(Math.floor(tm/16)*13)%28,img:snap((x,w,hh)=>drawIll(x,w,hh,tm))});ILL.log.length=Math.min(ILL.log.length,30);if(camExp&&CAMS[camSel].ty==='ill')renderCev();
  if(Math.random()<.2){const it=newInc(nowMin(),'new',false);it.k=6;it.g='LORONG';showToast(it);bellUpd(true);renderHelp()}}
