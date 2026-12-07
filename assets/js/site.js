window.MJC_ROOT=window.MJC_ROOT||(document.currentScript?new URL('../../',document.currentScript.src).href:'/');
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
              <label class="consent"><input type="checkbox" name="samtycke" value="ja" required> <span>Jag godkänner att MJC Bygg &amp; Fog behandlar mina uppgifter enligt <a href="${window.MJC_ROOT||"/"}integritet.html">integritetspolicyn</a></span></label>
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
    if(window.MJCLeads)MJCLeads.save({name:d.get('namn')||'',phone:d.get('telefon')||'',email:d.get('epost')||'',service:['bygg','fog','entreprenad'].includes(svc)?svc:'annat',city:d.get('ort')||'',message:d.get('beskrivning')||'',rot:d.get('rot')==='ja',files:d.getAll('bilder').filter(x=>x&&x.name).map(x=>x.name),source:f.dataset.source||'kontakt'});
    f.querySelectorAll('input,textarea,select,button').forEach(x=>x.disabled=true);
    f.classList.add('is-sent');const m=f.querySelector('[data-msg]');if(m){m.hidden=false;m.focus();}
  });
})();

/* ===== Animationer & UX (v2) ===== */
(()=>{
  const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const b=document.body, root=document.documentElement;
  const io=(els,fn,opt)=>{if(!('IntersectionObserver' in window)){els.forEach(fn);return;}
    const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){fn(e.target);o.unobserve(e.target);}}),opt||{threshold:.2});els.forEach(el=>o.observe(el));};

  /* 1. Loggan ritar sig själv en gång per besök */
  if(!RM&&!sessionStorage.getItem('mjc_logo')){
    const m=document.querySelector('.site-header .logo__mark');
    if(m){m.classList.add('is-drawing');sessionStorage.setItem('mjc_logo','1');setTimeout(()=>m.classList.remove('is-drawing'),2200);}
  }

  /* 2. Hero: långsam zoom + platta som glider upp */
  const hero=document.querySelector('.hero1');
  if(hero&&!RM){hero.classList.add('fx-hero1');requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.add('is-in')));}

  /* 3. Automatiska reveals på rubriker, steg och kort */
  if(!RM){
    const sel='main h2, .step, .steps > li, .svc-list li, .split__media, .faq__row, .proj-card, .card';
    const els=[...document.querySelectorAll(sel)].filter(el=>!el.closest('.hero,.reveal,dialog')&&el.getBoundingClientRect().top>innerHeight*.9);
    els.forEach(el=>{el.classList.add('fx-up');const p=el.parentElement;const i=[...p.children].filter(c=>c.classList.contains('fx-up')).indexOf(el);el.style.setProperty('--d',Math.min(i,5)*80+'ms');});
    io(els,el=>el.classList.add('is-in'),{rootMargin:'0px 0px -10% 0px'});
  }

  /* 4. "Så går det till": termometern fylls med scroll, symboler poppar upp */
  document.querySelectorAll('.chat').forEach(ch=>{
    const steps=[...ch.querySelectorAll('.cstep')];
    if(RM){ch.style.setProperty('--p',1);steps.forEach(s=>{s.style.setProperty('--np',1);s.classList.add('is-on')});return;}
    let tick=false;
    const upd=()=>{tick=false;const r=ch.getBoundingClientRect(), line=innerHeight*.6, R=200;
      ch.style.setProperty('--p',Math.min(1,Math.max(0,(line-r.top)/r.height)).toFixed(4));
      steps.forEach(s=>{const n=s.querySelector('.cstep__node').getBoundingClientRect(), c=n.top+n.height/2;
        const np=Math.min(1,Math.max(0,(line-(c-R))/R));s.style.setProperty('--np',np.toFixed(3));if(np>=.98)s.classList.add('is-on');});};
    const req=()=>{if(!tick){tick=true;requestAnimationFrame(upd);}};
    addEventListener('scroll',req,{passive:true});addEventListener('resize',req);upd();
  });
  /* Fokus: byt sticky bild efter vilket stycke som är i mitten */
  document.querySelectorAll('.focus').forEach(f=>{
    const imgs=[...f.querySelectorAll('.focus__img')];
    const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)imgs.forEach(i=>i.classList.toggle('is-active',i.dataset.key===e.target.dataset.key));}),{rootMargin:'-45% 0px -45% 0px'});
    f.querySelectorAll('.focus__item').forEach(i=>o.observe(i));
  });
  document.querySelectorAll('.steps').forEach(s=>{s.classList.add('fx-line');if(RM){s.style.setProperty('--p',1);return;}
    const upd=()=>{const r=s.getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));s.style.setProperty('--p',p.toFixed(3));};
    addEventListener('scroll',upd,{passive:true});upd();});

  /* 5. Footer: verktygen anpassas till bottenradens höjd */
  const setBar=()=>{const bar=document.querySelector('.site-footer__bottom');if(bar)root.style.setProperty('--bar-h',bar.offsetHeight+'px');};
  setBar();addEventListener('resize',setBar);
  /* 7. Stegformulär (startsida + popup) med bilduppladdning */
  const fileField=id=>`<div class="field qform__full qfiles"><label for="${id}">Bilder eller ritningar <small>(valfritt)</small></label>
    <label class="qfiles__drop" for="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4M7 9l5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Välj filer eller dra hit</span></label>
    <input id="${id}" name="bilder" type="file" accept="image/*,.pdf" multiple class="qfiles__input"><ul class="qfiles__list"></ul></div>`;
  const enhanceFiles=f=>{const inp=f.querySelector('.qfiles__input');if(!inp)return;const list=f.querySelector('.qfiles__list'),drop=f.querySelector('.qfiles__drop');
    const show=()=>{list.innerHTML=[...inp.files].map(x=>`<li>${x.name.replace(/[<>&"]/g,'')} <small>${Math.max(1,Math.round(x.size/1024))} kB</small></li>`).join('');};
    inp.addEventListener('change',show);
    ['dragenter','dragover'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add('is-over');}));
    ['dragleave','drop'].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove('is-over');}));
    drop.addEventListener('drop',e=>{if(e.dataTransfer.files.length){inp.files=e.dataTransfer.files;show();}});};
  const stepify=f=>{
    if(f.dataset.steps||f.hasAttribute('data-nosteps'))return;f.dataset.steps='1';
    const q=s=>f.querySelector(s), id=(f.querySelector('input[id]')||{id:'x'}).id.split('-')[0];
    const groups=[
      ['Vad gäller det?',[q('.qpills'),q('textarea').closest('.field')]],
      ['Var och hur?',[q('[name=ort]').closest('.field'),q('[name=rot]').closest('label')]],
      ['Hur når vi er?',[q('[name=namn]').closest('.field'),q('[name=telefon]').closest('.field'),q('[name=epost]').closest('.field'),q('[name=samtycke]').closest('label')]]
    ];
    const prog=document.createElement('ol');prog.className='qsteps qform__full';prog.innerHTML=groups.map((g,i)=>`<li${i?'':' class="is-cur"'}></li>`).join('');prog.setAttribute('aria-hidden','true');
    const lab=document.createElement('p');lab.className='qsteps__label qform__full';lab.setAttribute('aria-live','polite');lab.textContent='Steg 1 av 3';
    f.prepend(prog);prog.after(lab);
    const panes=groups.map((g,i)=>{const p=document.createElement('div');p.className='qpane qform__full';p.hidden=i>0;p.innerHTML='<div class="qpane__grid"></div>';
      g[1].forEach(n=>n&&p.firstChild.appendChild(n));return p;});
    const checks=q('.qform__checks');panes.forEach(p=>checks?checks.before(p):prog.after(p));
    if(checks&&!checks.children.length)checks.remove();
    const sub=q('.qform__submit'), sendBtn=sub.querySelector('button');
    const nav=document.createElement('div');nav.className='qnav';
    nav.innerHTML='<button type="button" class="btn btn--ghost qnav__back" hidden>Tillbaka</button><button type="button" class="btn btn--mint qnav__next">Nästa <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>';
    sub.prepend(nav);sendBtn.hidden=true;
    let cur=0;
    const go=n=>{panes[cur].hidden=true;cur=n;panes[cur].hidden=false;
      lab.textContent=`Steg ${cur+1} av 3`;prog.querySelectorAll('li').forEach((li,i)=>{li.classList.toggle('is-cur',i===cur);li.classList.toggle('is-done',i<cur);});
      nav.querySelector('.qnav__back').hidden=cur===0;nav.querySelector('.qnav__next').hidden=cur===panes.length-1;sendBtn.hidden=cur!==panes.length-1;
      panes[cur].classList.remove('is-anim');void panes[cur].offsetWidth;panes[cur].classList.add('is-anim');
      const first=panes[cur].querySelector('input:not([type=hidden]),textarea');first&&first.focus({preventScroll:true});};
    const valid=()=>[...panes[cur].querySelectorAll('input,textarea,select')].every(x=>x.checkValidity()||(x.reportValidity(),false));
    nav.querySelector('.qnav__next').addEventListener('click',()=>{if(valid())go(cur+1);});
    nav.querySelector('.qnav__back').addEventListener('click',()=>go(cur-1));
    f.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&cur<panes.length-1){e.preventDefault();if(valid())go(cur+1);}});
    f.addEventListener('mjc:reset',()=>go(0));
    enhanceFiles(f);
  };
  document.querySelectorAll('form.qform').forEach(stepify);
  /* 8. ROT-räknare */
  document.querySelectorAll('[data-rot]').forEach(w=>{
    const inp=w.querySelector('input'), n=w.querySelector('[name=pers]'), out=w.querySelector('[data-rot-out]'), net=w.querySelector('[data-rot-net]');
    const fmt=x=>Math.round(x).toLocaleString('sv-SE')+' kr';
    const upd=()=>{const v=Math.max(0,parseFloat((inp.value||'').replace(/\s/g,'').replace(',','.'))||0), p=+(n&&n.value||1);
      const r=Math.min(v*.3,50000*p);out.textContent=fmt(r);net.textContent=fmt(v-r);};
    w.addEventListener('input',upd);upd();
  });
})();
/* Omdömen: pilknappar */
document.querySelectorAll('.reviews').forEach(r=>{const t=r.querySelector('.reviews__track');r.querySelectorAll('.reviews__btn').forEach(b=>b.addEventListener('click',()=>{const c=t.querySelector('.review');t.scrollBy({left:(+b.dataset.dir)*(c.offsetWidth+16),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}));});

/* Intro: orden fylls i vid scroll */
(()=>{const t=document.querySelector('[data-words]');if(!t||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  t.classList.add('is-js');let tk=false;
  const upd=()=>{tk=false;const ws=[...t.querySelectorAll('.w')];const r=t.getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));const n=Math.round(p*ws.length*1.1);ws.forEach((w,i)=>w.classList.toggle('is-lit',i<n));};
  addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(upd);}},{passive:true});upd();})();
/* Fokus: flikar */
document.querySelectorAll('.focus2').forEach(sec=>{const tabs=[...sec.querySelectorAll('.ftab')];
  const sel=t=>{tabs.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));p.hidden=!on;p.classList.toggle('is-active',on);if(on){p.classList.remove('is-anim');void p.offsetWidth;p.classList.add('is-anim');}});};
  tabs.forEach((t,i)=>{t.addEventListener('click',()=>sel(t));t.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const n=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];n.focus();sel(n);}});});});
/* Omdömen: ett citat i taget, byts automatiskt */
document.querySelectorAll('.rv2').forEach(sec=>{const who=[...sec.querySelectorAll('.rv2__who')],sl=[...sec.querySelectorAll('.rv2__slide')];const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;let i=0;
  const go=n=>{i=(n+who.length)%who.length;who.forEach((w,k)=>{w.classList.toggle('is-active',k===i);});sl.forEach((s,k)=>{s.classList.toggle('is-active',k===i);s.setAttribute('aria-hidden',k!==i);});};
  who.forEach((w,k)=>w.addEventListener('click',()=>go(k)));
  if(!RM)who.forEach(w=>w.querySelector('.rv2__bar').addEventListener('animationend',()=>go(i+1)));
  else sec.querySelectorAll('.rv2__bar').forEach(b=>b.style.display='none');
  sec.addEventListener('focusin',()=>sec.classList.add('is-paused'));sec.addEventListener('focusout',()=>sec.classList.remove('is-paused'));});
/* Två saker: högra kortet glider ner lite när man scrollar */
(()=>{const g=document.querySelector('.duo__grid'),c=document.querySelector('.duo__card--entreprenad');
  if(!g||!c||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const mq=matchMedia('(min-width:1024px)');let tk=false;
  const upd=()=>{tk=false;if(!mq.matches){c.style.removeProperty('--dy');return;}
    const r=g.getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight-r.top)/(innerHeight+r.height*.5)));
    c.style.setProperty('--dy',(p*40).toFixed(1)+'px');};
  addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(upd);}},{passive:true});addEventListener('resize',upd);upd();})();
