(()=>{
  const b=document.body, btn=document.querySelector('.menu-btn'), panel=document.getElementById('menu');
  const set=open=>{b.classList.toggle('menu-open',open);btn.setAttribute('aria-expanded',open);btn.querySelector('.menu-btn__label').textContent=open?'Stäng':'Meny';panel.inert=!open;};
  if(btn&&panel){panel.inert=true;btn.addEventListener('click',()=>set(!b.classList.contains('menu-open')));
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&b.classList.contains('menu-open')){set(false);btn.focus();}});}
  const h=document.querySelector('.site-header');
  const onS=()=>h&&h.classList.toggle('is-scrolled',scrollY>8);addEventListener('scroll',onS,{passive:true});onS();
  // markera aktuell sida
  const path=location.pathname.replace(/index\.html$/,'');
  document.querySelectorAll('.menu-panel a').forEach(a=>{const p=new URL(a.href).pathname.replace(/index\.html$/,'');if(p===path)a.setAttribute('aria-current','page');});
  // inträde
  const els=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target);}}),{rootMargin:'0px 0px -8% 0px'});
    els.forEach(el=>io.observe(el));
  } else els.forEach(el=>el.classList.add('is-in'));
  // Offertpopup – öppnas av alla länkar till #offert (utom på kontaktsidan där formuläret är sidan)
  const isContact=/kontakt\.html$/.test(location.pathname);
  if(!isContact){
    const dlg=document.createElement('dialog');
    dlg.className='qmodal';dlg.setAttribute('aria-labelledby','qmodal-title');
    dlg.innerHTML=`<div class="qmodal__inner">
      <div class="qmodal__head">
        <div><span class="eyebrow">Offertförfrågan</span><h2 class="h-2" id="qmodal-title">Få en kostnadsfri offert</h2></div>
        <button class="qmodal__close" type="button" aria-label="Stäng"><span aria-hidden="true"></span></button>
      </div>
      FORM
    </div>`.replace('FORM',`<form class="qform" data-demo data-source="popup" action="#" method="post">
            <fieldset class="qform__full qpills"><legend>Vad gäller det?</legend><label class="qpill"><input type="radio" name="typ" value="Bygg" required><span>Bygg</span></label><label class="qpill"><input type="radio" name="typ" value="Fog" required><span>Fog</span></label><label class="qpill"><input type="radio" name="typ" value="Entreprenad" required><span>Entreprenad</span></label><label class="qpill"><input type="radio" name="typ" value="Annat" required><span>Annat</span></label></fieldset>
            <div class="field"><label for="m-namn">Namn</label><input id="m-namn" name="namn" type="text" autocomplete="name" required></div>
            <div class="field"><label for="m-tel">Telefon</label><input id="m-tel" name="telefon" type="tel" autocomplete="tel" inputmode="tel" required></div>
            <div class="field"><label for="m-epost">E-post</label><input id="m-epost" name="epost" type="email" autocomplete="email" required></div>
            <div class="field"><label for="m-ort">Ort <small>(valfritt)</small></label><input id="m-ort" name="ort" type="text" autocomplete="address-level2"></div>
            <div class="field qform__full"><label for="m-besk">Beskriv jobbet</label><textarea id="m-besk" name="beskrivning" rows="4" required placeholder="Vad ska göras, ungefär hur stort och när?"></textarea></div>
            <div class="qform__full qform__checks">
              <label class="consent"><input type="checkbox" name="rot" value="ja"> <span>Jag är privatperson och vill nyttja ROT-avdrag</span></label>
              <label class="consent"><input type="checkbox" name="samtycke" value="ja" required> <span>Jag godkänner att MJC Bygg &amp; Fog behandlar mina uppgifter enligt <a href="../../integritet.html">integritetspolicyn</a></span></label>
            </div>
            <div class="qform__full qform__submit"><button class="btn btn--mint" type="submit">Skicka förfrågan <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button></div>
            <p class="qform__full qform__msg" data-msg hidden tabindex="-1" role="status">Tack, vi har tagit emot er förfrågan och återkommer så snart vi kan.</p>
          </form>`);
    document.body.appendChild(dlg);
    let last=null;
    const open=e=>{e.preventDefault();last=document.activeElement;if(b.classList.contains('menu-open'))btn&&btn.click();dlg.showModal();b.classList.add('modal-open');setTimeout(()=>{const f=dlg.querySelector('input[type=radio]');f&&f.focus()},50);};
    const close=()=>dlg.close();
    dlg.addEventListener('close',()=>{b.classList.remove('modal-open');last&&last.focus();});
    dlg.querySelector('.qmodal__close').addEventListener('click',close);
    dlg.addEventListener('click',e=>{if(e.target===dlg)close();});
    document.addEventListener('click',e=>{const a=e.target.closest('a[href$="#offert"]');if(a)open(e);});
  }
  // formulär: spara förfrågan (prototyp: MJCLeads/localStorage) och visa kvitto
  document.addEventListener('submit',e=>{
    const f=e.target;if(!f.matches('form[data-demo]'))return;
    e.preventDefault();if(!f.reportValidity())return;
    const d=new FormData(f);
    const svc=(d.get('typ')||'annat').toString().toLowerCase();
    if(window.MJCLeads)MJCLeads.save({name:d.get('namn')||'',phone:d.get('telefon')||'',email:d.get('epost')||'',service:['bygg','fog','entreprenad'].includes(svc)?svc:'annat',city:d.get('ort')||'',message:d.get('beskrivning')||'',rot:d.get('rot')==='ja',source:f.dataset.source||'kontakt'});
    f.querySelectorAll('input,textarea,select,button').forEach(x=>x.disabled=true);
    f.classList.add('is-sent');const m=f.querySelector('[data-msg]');if(m){m.hidden=false;m.focus();}
  });
})();
