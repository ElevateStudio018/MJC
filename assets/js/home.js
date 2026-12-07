(()=>{
  const rows=document.querySelectorAll('.svc-row'), imgs=document.querySelectorAll('.svc-media__img');
  const show=k=>imgs.forEach(i=>i.classList.toggle('is-active',i.dataset.key===k));
  rows.forEach(r=>{['mouseenter','focus'].forEach(ev=>r.addEventListener(ev,()=>show(r.dataset.img)));});
})();

/* Hero: växlar ord och bild. Pausar vid hover, fokus, dold flik och reducerad rörelse. */
(()=>{const h=document.querySelector('.hero1');if(!h||!h.querySelector('.hero1__rot'))return;
  const words=[...h.querySelectorAll('.hero1__rot span')],imgs=[...h.querySelectorAll('.hero1__media img')],dots=[...h.querySelectorAll('.hero1__dots button')],rot=h.querySelector('.hero1__rot');
  const T=3600,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0,timer=null,paused=false;h.style.setProperty('--hero-t',T+'ms');
  const fit=()=>{rot.style.width=words[i].getBoundingClientRect().width+'px'};
  const show=n=>{const prev=i;i=(n+words.length)%words.length;if(prev===i)return;
    words[prev].classList.remove('is-on');words[prev].classList.add('is-out');setTimeout(()=>words[prev].classList.remove('is-out'),750);
    words[i].classList.add('is-on');imgs.forEach((im,k)=>{if(k===i&&im.loading==='lazy')im.loading='eager';im.classList.toggle('is-on',k===i)});
    dots.forEach((d,k)=>{d.classList.toggle('is-on',k===i);k===i?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current')});
    const d=dots[i]&&dots[i].querySelector('i');if(d){d.style.animation='none';void d.offsetWidth;d.style.animation=''}
    requestAnimationFrame(fit)};
  const start=()=>{clearInterval(timer);if(RM||paused)return;timer=setInterval(()=>show(i+1),T)};
  const pause=p=>{paused=p;h.classList.toggle('is-paused',p);p?clearInterval(timer):start()};
  dots.forEach((d,k)=>d.addEventListener('click',()=>{show(k);start()}));
  h.addEventListener('mouseenter',()=>pause(true));h.addEventListener('mouseleave',()=>pause(false));
  h.addEventListener('focusin',()=>pause(true));h.addEventListener('focusout',()=>pause(false));
  document.addEventListener('visibilitychange',()=>pause(document.hidden));
  imgs.slice(1).forEach(im=>setTimeout(()=>{im.loading='eager'},1500));
  (document.fonts?document.fonts.ready:Promise.resolve()).then(fit);addEventListener('resize',fit);fit();start();
})();
