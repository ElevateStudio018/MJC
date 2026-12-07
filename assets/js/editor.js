/* Redigeringsläge: öppnas från admin (…?edit=1). Klicka på en text och skriv. */
(()=>{
  const C=window.MJCContent, b=document.body;
  const ok=+localStorage.getItem('mjc_edit_ok')||0;
  const bar=document.createElement('div');bar.className='edbar';b.appendChild(bar);
  const adminUrl=new URL('admin/#redigera',new URL(C.root,location.href)).href;
  if(Date.now()-ok>12*3600e3){bar.innerHTML=`<span>Logga in i admin för att redigera sidan.</span><a class="edbtn edbtn--mint" href="${adminUrl}">Till admin</a>`;return;}
  b.classList.add('is-editing');
  document.querySelectorAll('.fx-up,.reveal').forEach(e=>e.classList.add('is-in'));
  document.querySelectorAll('.cstep').forEach(s=>{s.classList.add('is-on');s.style.setProperty('--np',1)});
  document.querySelectorAll('.qpane').forEach(p=>p.hidden=false);
  const pg=C.page();
  const d=C.draft();d.pages=d.pages||{};d.pages[pg]=d.pages[pg]||{};
  const upd=()=>{const n=C.count(C.draft());bar.querySelector('[data-n]').textContent=n?`${n} ändring${n>1?'ar':''} i utkastet`:'Inga ändringar ännu';};
  C.nodes.forEach((el,i)=>{
    el.setAttribute('contenteditable','plaintext-only');if(el.contentEditable!=='plaintext-only')el.setAttribute('contenteditable','true');
    el.classList.add('ed-t');el.spellcheck=true;
    if(el.hasAttribute('data-words'))el.addEventListener('focus',()=>{el.textContent=el.textContent.replace(/\s+/g,' ').trim();});
    el.addEventListener('input',()=>{const x=C.draft();x.pages=x.pages||{};(x.pages[pg]=x.pages[pg]||{})[i]=el.innerText.replace(/\s+\n/g,'\n').trim();C.saveDraft(x);upd();});
    el.addEventListener('keydown',e=>{if(e.key==='Enter'&&!/^(P|LI|DD|BLOCKQUOTE)$/.test(el.tagName)){e.preventDefault();el.blur();}});
  });
  const swap=(im,i)=>{const u=prompt('Klistra in adressen till den nya bilden (https://…):',im.currentSrc||im.src);if(!u||!/^https?:\/\//.test(u.trim()))return;
    im.src=u.trim();im.removeAttribute('srcset');const x=C.draft();x.pages=x.pages||{};(x.pages[pg]=x.pages[pg]||{})['img:'+i]=u.trim();C.saveDraft(x);upd();};
  C.imgs.forEach(im=>{im.classList.add('ed-i');im.title='Klicka för att byta bild';});
  document.addEventListener('click',e=>{if(e.target.closest('.edbar'))return;
    const a=e.target.closest('a');if(a)e.preventDefault();
    if(e.target.closest('.ed-t'))return;
    const im=document.elementsFromPoint(e.clientX,e.clientY).find(el=>el.classList&&el.classList.contains('ed-i'));
    if(im){e.preventDefault();e.stopPropagation();swap(im,C.imgs.indexOf(im));}
  },true);
  bar.innerHTML=`<strong>Redigeringsläge</strong><span data-n></span><span class="edbar__sp"></span>
    <button class="edbtn" type="button" data-a="undo">Ångra sidans ändringar</button>
    <a class="edbtn" href="${adminUrl}">Admin</a>
    <button class="edbtn" type="button" data-a="exit">Avsluta</button>
    <button class="edbtn edbtn--mint" type="button" data-a="pub">Publicera</button>`;
  upd();
  bar.addEventListener('click',async e=>{const a=e.target.closest('[data-a]');if(!a)return;const act=a.dataset.a;
    if(act==='exit'){location.href=location.pathname;}
    if(act==='undo'){if(!confirm('Ta bort alla osparade ändringar på den här sidan?'))return;const x=C.draft();if(x.pages)delete x.pages[pg];C.saveDraft(x);location.reload();}
    if(act==='pub'){a.disabled=true;a.textContent='Publicerar…';
      try{await C.publish();a.textContent='Publicerat';bar.querySelector('[data-n]').textContent='Ändringarna syns för alla inom ett par minuter.';}
      catch(err){alert(err.message);a.disabled=false;a.textContent='Publicera';}}
  });
})();
