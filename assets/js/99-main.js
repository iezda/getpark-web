/* GetPark · Efek Motion/anime.js tambahan dan inisialisasi aplikasi */
safe(()=>{if(!M)return;
  M.scroll(M.animate('#prog',{scaleX:[0,1]},{ease:'linear'}));
  $$('#v-home .btn, #v-login .btn').forEach(b=>{b.classList.add('mg');
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();M.animate(b,{x:(e.clientX-r.left-r.width/2)*.22,y:(e.clientY-r.top-r.height/2)*.3},{type:'spring',stiffness:320,damping:18})});
    b.addEventListener('pointerleave',()=>M.animate(b,{x:0,y:0},{type:'spring',stiffness:260,damping:14}));
    b.addEventListener('pointerdown',()=>M.animate(b,{scale:[1,.94,1]},{duration:.35}))});
  document.addEventListener('pointerover',e=>{const c=e.target.closest&&e.target.closest('.fc');if(!c||c.contains(e.relatedTarget))return;const i=c.querySelector('.fi');i&&M.animate(i,{rotate:[0,-10,8,0],scale:[1,1.12,1]},{duration:.6})});
});
safe(()=>{if(!A||!window.ScrollTrigger)return;ScrollTrigger.create({trigger:'#steps',start:'top 80%',once:true,onEnter:()=>A({targets:'.step .n svg *',strokeDashoffset:[A.setDashoffset,0],easing:'easeInOutSine',duration:1100,delay:A.stagger(70)})})});
paintTheme();applyLang();heroLoop();route();
