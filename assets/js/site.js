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
  const hero=document.querySelector('.hero');
  if(hero&&!RM){hero.classList.add('fx-hero');requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.add('is-in')));}

  /* 3. Automatiska reveals på rubriker, steg och kort */
  if(!RM){
    const sel='main h2, .step, .steps > li, .svc-list li, .split__media, .faq__row, .proj-card, .card';
    const els=[...document.querySelectorAll(sel)].filter(el=>!el.closest('.hero,.reveal,dialog')&&el.getBoundingClientRect().top>innerHeight*.9);
    els.forEach(el=>{el.classList.add('fx-up');const p=el.parentElement;const i=[...p.children].filter(c=>c.classList.contains('fx-up')).indexOf(el);el.style.setProperty('--d',Math.min(i,5)*80+'ms');});
    io(els,el=>el.classList.add('is-in'),{rootMargin:'0px 0px -10% 0px'});
  }

  /* 4. "Så går det till": linjen ritas med scroll */
  document.querySelectorAll('.steps').forEach(s=>{
    s.classList.add('fx-line');if(RM){s.style.setProperty('--p',1);return;}
    const upd=()=>{const r=s.getBoundingClientRect();const p=Math.min(1,Math.max(0,(innerHeight*.85-r.top)/(r.height+innerHeight*.35)));s.style.setProperty('--p',p.toFixed(3));};
    addEventListener('scroll',upd,{passive:true});upd();
  });

  /* 5. Footer: verktygen faller in med inspelad fysik (matter.js) */
  const art=document.querySelector('.footer-art');
  const setBar=()=>{const bar=document.querySelector('.site-footer__bottom');if(bar)root.style.setProperty('--bar-h',bar.offsetHeight+'px');};
  setBar();addEventListener('resize',setBar);
  if(art&&!RM&&matchMedia('(min-width:768px)').matches&&'IntersectionObserver' in window){
    const tools=[...art.querySelectorAll('.ft')];
    const byName=Object.fromEntries(tools.map(t=>[(t.className.match(/ft--([a-z]+)/)||[])[1],t]));
    let data=null, played=false;
    const base=(document.querySelector('script[src*="site.js"]')||{}).src||'/assets/js/site.js';
    fetch(new URL('footer-fall.json',base)).then(r=>r.json()).then(d=>{data=d;Object.keys(d.tracks).forEach(k=>byName[k]&&(byName[k].style.visibility='hidden'));}).catch(()=>{});
    const play=()=>{
      if(played||!data)return;played=true;
      const T=data.tracks, t0=performance.now();
      const step=now=>{
        const fr=(now-t0)/1000*data.fps; let live=false;
        for(const k in T){const el=byName[k];if(!el)continue;const tr=T[k], i=fr-tr.start;
          if(i<0){live=true;continue;}
          if(i>=tr.f.length-1){if(el.style.left){el.style.left=el.style.bottom=el.style.transform='';el.style.visibility='';}continue;}
          live=true;const a=tr.f[Math.floor(i)], c=tr.f[Math.floor(i)+1], u=i%1;
          el.style.visibility='';el.style.left=(a[0]+(c[0]-a[0])*u)+'%';el.style.bottom=(a[1]+(c[1]-a[1])*u)+'vw';
          el.style.transform=`translate(-50%,50%) rotate(${a[2]+(c[2]-a[2])*u}deg)`;}
        if(live)requestAnimationFrame(step);
      };requestAnimationFrame(step);
    };
    const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){const go=()=>data?play():setTimeout(go,100);go();o.disconnect();}},{threshold:.15});
    o.observe(art);
  }

  /* 6. Mobil bottenrad: Ring + Få offert */
  if(!/\/admin\//.test(location.pathname)){
    const bar=document.createElement('nav');bar.className='mbar';bar.setAttribute('aria-label','Snabbkontakt');
    /* TODO: byt href till tel:-nummer när kunden bekräftat telefonnumret */
    bar.innerHTML=`<a class="mbar__call" href="${window.MJC_ROOT||"/"}kontakt.html" data-todo="telefon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.6a1 1 0 0 1-.25 1z" fill="currentColor"/></svg>Ring</a><a class="mbar__quote" href="${window.MJC_ROOT||"/"}kontakt.html#offert">Få offert<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></a>`;
    document.body.appendChild(bar);b.classList.add('has-mbar');
    const upd=()=>bar.classList.toggle('is-shown',scrollY>innerHeight*.5);addEventListener('scroll',upd,{passive:true});upd();
  }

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
    if(f.dataset.steps)return;f.dataset.steps='1';
    const q=s=>f.querySelector(s), id=(f.querySelector('input[id]')||{id:'x'}).id.split('-')[0];
    q('textarea').closest('.field').insertAdjacentHTML('afterend',fileField(id+'-filer'));
    const groups=[
      ['Vad gäller det?',[q('.qpills'),q('textarea').closest('.field'),q('.qfiles')]],
      ['Var och hur?',[q('[name=ort]').closest('.field'),q('[name=rot]').closest('label')]],
      ['Hur når vi er?',[q('[name=namn]').closest('.field'),q('[name=telefon]').closest('.field'),q('[name=epost]').closest('.field'),q('[name=samtycke]').closest('label')]]
    ];
    const prog=document.createElement('ol');prog.className='qsteps qform__full';prog.innerHTML=groups.map((g,i)=>`<li${i?'':' class="is-cur"'}><span>${i+1}</span>${g[0]}</li>`).join('');
    f.prepend(prog);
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
      prog.querySelectorAll('li').forEach((li,i)=>{li.classList.toggle('is-cur',i===cur);li.classList.toggle('is-done',i<cur);});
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
  /* kontaktsidans formulär: bara filfältet */
  const kf=document.querySelector('form[data-source="kontakt"]');
  if(kf&&!kf.querySelector('.qfiles')){kf.querySelector('textarea').closest('.field').insertAdjacentHTML('afterend',fileField('f-filer'));kf.querySelector('.qfiles').classList.add('field--full');enhanceFiles(kf);}

  /* 8. ROT-räknare */
  document.querySelectorAll('[data-rot]').forEach(w=>{
    const inp=w.querySelector('input'), n=w.querySelector('[name=pers]'), out=w.querySelector('[data-rot-out]'), net=w.querySelector('[data-rot-net]');
    const fmt=x=>Math.round(x).toLocaleString('sv-SE')+' kr';
    const upd=()=>{const v=Math.max(0,parseFloat((inp.value||'').replace(/\s/g,'').replace(',','.'))||0), p=+(n&&n.value||1);
      const r=Math.min(v*.3,50000*p);out.textContent=fmt(r);net.textContent=fmt(v-r);};
    w.addEventListener('input',upd);upd();
  });
})();
