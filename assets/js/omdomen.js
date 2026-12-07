/* Omdömessidan: filter per typ av jobb. */
document.addEventListener('DOMContentLoaded',()=>{
  const chips=document.querySelectorAll('.ov-chip'),cards=document.querySelectorAll('.ov-card'),out=document.querySelector('.ov-count');
  chips.forEach(c=>c.addEventListener('click',()=>{const f=c.dataset.f;let n=0;
    chips.forEach(x=>{x.classList.toggle('is-on',x===c);x.setAttribute('aria-pressed',x===c)});
    cards.forEach(k=>{const on=f==='all'||k.dataset.cat===f;k.hidden=!on;if(on)n++});
    out.textContent='Visar '+n+' omdömen'}));
});
