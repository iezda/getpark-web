/* GetPark · Helper umum, deteksi library animasi, Lenis */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=window.gsap&&!RM?window.gsap:null;
if(G&&window.ScrollTrigger){G.registerPlugin(ScrollTrigger);document.documentElement.classList.add('anim')}
const M=window.Motion&&!RM?window.Motion:null, A=window.anime&&!RM?window.anime:null;
const safe=f=>{try{f()}catch(e){console.warn(e)}};
let lenis=null;
safe(()=>{if(window.Lenis&&!RM){lenis=new Lenis({lerp:.09,smoothWheel:true});
  if(G&&window.ScrollTrigger){lenis.on('scroll',ScrollTrigger.update);G.ticker.add(t=>lenis.raf(t*1000));G.ticker.lagSmoothing(0)}
  else{const raf=t=>{lenis.raf(t);requestAnimationFrame(raf)};requestAnimationFrame(raf)}}});
const goTo=(el,off=-76)=>{if(lenis)lenis.scrollTo(el,{offset:off,duration:1.2});else el.scrollIntoView({behavior:RM?'auto':'smooth'})};
const store={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
