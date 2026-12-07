// Projektfilter: visar kort efter data-cat. Utan JS visas alla projekt och filterraden är dold.
(()=>{
  const bar=document.querySelector('[data-pj-filter]');
  const gallery=document.querySelector('[data-pj-gallery]');
  if(!bar||!gallery)return;
  const btns=[...bar.querySelectorAll('[data-filter]')];
  const cards=[...gallery.querySelectorAll('[data-cat]')];
  const status=document.querySelector('[data-pj-status]');
  const names={bygg:'bygg',fog:'fog',entreprenad:'entreprenad'};
  const apply=f=>{
    let n=0;
    cards.forEach(c=>{const show=f==='alla'||c.dataset.cat===f;c.hidden=!show;if(show)n++;});
    btns.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===f)));
    gallery.classList.toggle('is-filtered',f!=='alla');
    if(status)status.textContent=f==='alla'?`Visar ${n} projekt`:`Visar ${n} projekt inom ${names[f]}`;
  };
  btns.forEach(b=>b.addEventListener('click',()=>apply(b.dataset.filter)));
  bar.hidden=false;
  apply('alla');
})();
