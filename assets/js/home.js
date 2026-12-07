(()=>{
  const rows=document.querySelectorAll('.svc-row'), imgs=document.querySelectorAll('.svc-media__img');
  const show=k=>imgs.forEach(i=>i.classList.toggle('is-active',i.dataset.key===k));
  rows.forEach(r=>{['mouseenter','focus'].forEach(ev=>r.addEventListener(ev,()=>show(r.dataset.img)));});
})();

