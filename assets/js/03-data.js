/* GetPark · Data simulasi kendaraan & transaksi */
/* ---------- data (simulation) ---------- */
let seed=20261128;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let x=Math.imul(seed^seed>>>15,1|seed);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296};
const pick=(a,w)=>{let r=rnd()*w.reduce((s,x)=>s+x,0);for(let i=0;i<a.length;i++){r-=w[i];if(r<=0)return a[i]}return a[a.length-1]};
const TY=['car','moto','truck','bus'],TW=[.54,.36,.07,.03],TC={car:'#1450ff',moto:'#f5a300',truck:'#12b76a',bus:'#8b5cf6'};
const CH=['QRIS','e-Money Mandiri','Flazz BCA','Brizzi BRI','TapCash BNI','JakCard','QR Member'],CW=[.33,.2,.15,.11,.09,.03,.09],CC=['#1450ff','#f5a300','#12b76a','#f04438','#8b5cf6','#06b6d4','#ec4899'];
const TAR={car:[5000,3000,25000],moto:[2000,1000,10000],truck:[10000,5000,60000],bus:[10000,5000,60000]};
const CAP={car:180,moto:320,truck:40,bus:12};
const fee=(ty,m)=>{const[a,b,c]=TAR[ty];const h=Math.max(1,Math.ceil(m/60));return Math.min(c*Math.ceil(h/24),a+(h-1)*b)};
const LET='ABCDEFGHJKLMNPRSTUVWXYZ';
const plate=()=>pick(['G','G','G','H','B','AB','K','D'],[3,2,2,2,2,1,1,1])+' '+(1+Math.floor(rnd()*9999))+' '+Array.from({length:1+Math.floor(rnd()*3)},()=>LET[Math.floor(rnd()*LET.length)]).join('');
const PROF=[.6,.4,.3,.3,.6,2,6,11,9,5,4,4.5,5,4.5,4,6,10,9,5,3,2.4,1.8,1.2,.8];
const BL=['G 666 XX','H 13 KO'];
const S={veh:[],log:[],ins:Array(24).fill(0),outs:Array(24).fill(0),rev:CH.map(()=>0),revH:Array.from({length:24},()=>CH.map(()=>0)),insT:Array.from({length:24},()=>[0,0,0,0]),txC:CH.map(()=>0),shift:[0,0,0],caps:[],members:128};
const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()+d.getSeconds()/60};
const stayFor=ty=>{const base={car:150,moto:260,truck:90,bus:120}[ty];return rnd()<.05?600+rnd()*500:15+(-Math.log(1-rnd()))*base};
function exitV(v,tm,live){v.out=tm;v.stay=tm-v.in;const mem=v.mem;v.ch=mem?'QR Member':pick(CH.slice(0,6),CW.slice(0,6));v.fee=mem?Math.max(500,Math.round(fee(v.ty,v.stay)*.5/500)*500):fee(v.ty,v.stay);
  if(tm>=0){S.outs[Math.floor(tm/60)%24]++;{S.rev[CH.indexOf(v.ch)]+=v.fee;const h=Math.floor(tm/60);S.revH[h%24][CH.indexOf(v.ch)]+=v.fee;S.txC[CH.indexOf(v.ch)]++;S.shift[h>=6&&h<14?0:h>=14&&h<22?1:2]+=v.fee}}
  S.log.push({t:tm,p:v.p,ty:v.ty,g:rnd()<.6?'OUT-1':'OUT-2',e:'out',d:v.stay,ch:v.ch,f:v.fee,live})}
function enterV(tm,live,forcePlate){const ty=pick(TY,TW),p=forcePlate||plate();
  if(BL.includes(p)){S.log.push({t:tm,p,ty,g:'IN-1',e:'bad',d:null,ch:'—',f:null,live});return null}
  const v={p,ty,in:tm,out:null,mem:rnd()<.1};S.veh.push(v);if(tm>=0){S.ins[Math.floor(tm/60)]++;S.insT[Math.floor(tm/60)][TY.indexOf(ty)]++}
  S.log.push({t:tm,p,ty,g:rnd()<.55?'IN-1':'IN-2',e:'in',d:null,ch:v.mem?'QR Member':'—',f:null,live});return v}
(function seedDay(){const N=nowMin();
  for(let i=0;i<46;i++){const tm=-60-rnd()*900;const v=enterV(tm,false);if(v&&rnd()<.25)v.ty='car'}
  S.log=[];
  const pend=[];
  for(let m=0;m<N;m++){const lam=PROF[Math.floor(m/60)]*.1;if(rnd()<lam){const v=enterV(m,false);if(v){const s=stayFor(v.ty);pend.push([m+s,v])}}
    if(rnd()<.004)enterV(m,false,BL[0]);
    for(let i=pend.length-1;i>=0;i--)if(pend[i][0]<=m){exitV(pend[i][1],m,false);pend.splice(i,1)}}
  S.veh.filter(v=>v.in<0&&rnd()<.75).forEach(v=>{const m=rnd()*Math.min(N,600);exitV(v,m,false)});
  S.log.sort((a,b)=>a.t-b.t);
})();
const inside=()=>S.veh.filter(v=>v.out==null);
