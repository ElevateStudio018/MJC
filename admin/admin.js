/* MJC admin – prototyp utan ramverk.
   OBS: Inloggningen nedan är en DEMO. Lösenordet ligger i klartext i den här filen och skyddar ingenting.
   Ersätt med riktig autentisering (t.ex. Supabase Auth) och flytta data från localStorage till en databas före skarp drift. */
(()=>{
  'use strict';
  const DEMO_PASSWORD='mjc2026';
  const SESSION_KEY='mjc_admin_session';

  const STATUSES=[
    {key:'ny',label:'Ny'},
    {key:'kontaktad',label:'Kontaktad'},
    {key:'platsbesok',label:'Platsbesök bokat'},
    {key:'offert',label:'Offert skickad'},
    {key:'vunnen',label:'Vunnen'},
    {key:'forlorad',label:'Förlorad'}
  ];
  const SERVICES={bygg:'Bygg',fog:'Fog',entreprenad:'Entreprenad',annat:'Annat'};
  const CATEGORIES={bygg:'Bygg',fog:'Fog',entreprenad:'Entreprenad'};
  const SOURCES={popup:'Popup',startsida:'Startsidan',kontakt:'Kontaktsidan',test:'Test'};
  const statusLabel=k=>(STATUSES.find(s=>s.key===k)||{label:k||'Okänd'}).label;
  const statusKey=k=>STATUSES.some(s=>s.key===k)?k:'ny';
  const serviceLabel=k=>SERVICES[k]||(k?k:'Ej angiven');
  const sourceLabel=k=>SOURCES[k]||(k?k:'Okänd');

  const $=(s,r=document)=>r.querySelector(s);
  const $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate=iso=>{const d=new Date(iso);return isNaN(d)?'–':d.toLocaleDateString('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit'});};
  const fmtDateTime=iso=>{const d=new Date(iso);return isNaN(d)?'–':d.toLocaleString('sv-SE',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});};
  const telHref=p=>'tel:'+String(p||'').replace(/[^\d+]/g,'');

  const Leads=window.MJCLeads, Projects=window.MJCProjects;

  /* ---------- Toast ---------- */
  let toastT;
  const toast=msg=>{const t=$('#toast');t.textContent=msg;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true;},3200);};

  /* ---------- Bekräftelsedialog ---------- */
  const confirmDialog=({title='Bekräfta',text='',ok='Radera'})=>new Promise(res=>{
    const d=$('#confirm');
    $('#confirm-title').textContent=title;
    $('#confirm-text').textContent=text;
    $('#confirm-ok').textContent=ok;
    d.returnValue='';
    const done=()=>{d.removeEventListener('close',done);res(d.returnValue==='ok');};
    d.addEventListener('close',done);
    d.showModal();
    d.querySelector('button[value=cancel]').focus();
  });

  /* ---------- Inloggning (DEMO) ---------- */
  const isAuthed=()=>{const a=sessionStorage.getItem(SESSION_KEY)==='1';if(a)localStorage.setItem('mjc_edit_ok',String(Date.now()));return a;};
  const showApp=()=>{$('#login').hidden=true;$('#app').hidden=false;route();};
  const showLogin=()=>{$('#app').hidden=true;$('#login').hidden=false;$('#login-pw').focus();};
  $('#login-form').addEventListener('submit',e=>{
    e.preventDefault();
    const pw=$('#login-pw');
    if(pw.value===DEMO_PASSWORD){sessionStorage.setItem(SESSION_KEY,'1');localStorage.setItem('mjc_edit_ok',String(Date.now()));pw.value='';$('#login-error').hidden=true;showApp();$('#main').focus();}
    else{$('#login-error').hidden=false;pw.setAttribute('aria-invalid','true');pw.select();}
  });
  $('#logout').addEventListener('click',()=>{sessionStorage.removeItem(SESSION_KEY);localStorage.removeItem('mjc_edit_ok');closeDrawers();showLogin();});

  /* ---------- Routing ---------- */
  const VIEWS=['oversikt','forfragningar','projekt','redigera','installningar'];
  const TITLES={oversikt:'Översikt',forfragningar:'Förfrågningar',projekt:'Projekt',redigera:'Redigera sidan',installningar:'Inställningar'};
  let current='oversikt';
  function route(){
    const v=location.hash.slice(1);
    current=VIEWS.includes(v)?v:'oversikt';
    $$('[data-view-panel]').forEach(p=>{p.hidden=p.dataset.viewPanel!==current;});
    $$('.nav__link').forEach(a=>{if(a.dataset.view===current)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
    document.title=TITLES[current]+' | Admin MJC Bygg & Fog';
    renderAll();
  }
  window.addEventListener('hashchange',()=>{
    if(!isAuthed())return;
    closeDrawers(true);route();window.scrollTo(0,0);
    $('#main').focus({preventScroll:true});
    const a=$('.nav__link[aria-current=page]');a&&a.scrollIntoView({block:'nearest',inline:'nearest'});
  });

  /* ---------- Redigera sidan ---------- */
  const EDPAGES=[['index.html','Startsida'],['tjanster/index.html','Tjänster'],['tjanster/fog.html','Fog'],['tjanster/bygg.html','Bygg'],['tjanster/entreprenad.html','Entreprenad'],['projekt.html','Projekt'],['om-oss.html','Om oss'],['kontakt.html','Kontakt'],['integritet.html','Integritet']];
  function renderEditor(){
    const C=window.MJCContent;if(!C)return;const d=C.draft(),n=C.count(d),root=new URL(C.root,location.href);
    $('#ed-pages').innerHTML=EDPAGES.map(([p,t])=>{const k=Object.keys((d.pages||{})[p]||{}).length;
      return `<li><span>${t}${k?` <small>${k} ändring${k>1?'ar':''}</small>`:''}</span><a class="btn btn--ghost btn--sm" href="${new URL(p+'?edit=1',root).href}" target="_blank" rel="noopener">Redigera</a></li>`;}).join('');
    $('#ed-status').textContent=n?`${n} ändring${n>1?'ar':''} väntar på att publiceras.`:'Inga opublicerade ändringar.';
    const g=$('#ed-global');g.telefon.value=(d.global||{}).telefon||'';g.epost.value=(d.global||{}).epost||'';
    const c=C.gh(),f=$('#ed-gh');f.repo.value=c.repo||'ElevateStudio018/MJC';f.branch.value=c.branch||'main';f.token.value=c.token||'';
    $('#ed-gh-msg').textContent=c.token?'Token sparad i den här webbläsaren. Använd den inte på en delad dator.':'Ingen token sparad. Utan token kan du förhandsgranska ändringar här men inte publicera dem.';
  }
  if($('#ed-global')){
    $('#ed-global').addEventListener('submit',e=>{e.preventDefault();const C=window.MJCContent,d=C.draft(),f=e.target;d.global=d.global||{};
      ['telefon','epost'].forEach(k=>{const v=f[k].value.trim();if(v)d.global[k]=v;else delete d.global[k];});C.saveDraft(d);$('#ed-global-msg').hidden=false;renderEditor();});
    $('#ed-gh').addEventListener('submit',e=>{e.preventDefault();const f=e.target;window.MJCContent.saveGh({repo:f.repo.value.trim(),branch:f.branch.value.trim()||'main',token:f.token.value.trim()});renderEditor();});
    $('#ed-download').addEventListener('click',()=>window.MJCContent.download());
    $('#ed-discard').addEventListener('click',()=>{if(confirm('Släng alla opublicerade ändringar?')){window.MJCContent.clearDraft();renderEditor();}});
    $('#ed-publish').addEventListener('click',async e=>{const b=e.currentTarget,m=$('#ed-pubmsg');b.disabled=true;m.hidden=false;m.textContent='Publicerar…';
      try{await window.MJCContent.publish();m.textContent='Publicerat. Ändringarna syns på sidan inom ett par minuter.';}catch(err){m.textContent=err.message;}
      b.disabled=false;renderEditor();});
  }

  function renderAll(){
    renderNavBadge();
    if(current==='oversikt')renderOverview();
    if(current==='forfragningar')renderLeads();
    if(current==='projekt')renderProjects();
    if(current==='installningar')renderSettings();
    if(current==='redigera')renderEditor();
  }
  function renderNavBadge(){
    const n=Leads.all().filter(l=>statusKey(l.status)==='ny').length;
    const b=$('#nav-new');b.hidden=!n;b.textContent=n;b.setAttribute('aria-label',n+' nya');
  }

  /* ---------- Översikt ---------- */
  const emptyLeadsHTML=()=>`<div class="empty"><h2>Inga förfrågningar än</h2><p>När någon skickar ett formulär på hemsidan visas förfrågan här. Du kan fylla panelen med märkt exempeldata för att se hur den fungerar.</p><div class="btn-row"><button class="btn btn--dark btn--sm" type="button" data-action="fill-test">Fyll med exempeldata</button></div></div>`;
  const barsHTML=(rows,total)=>`<ul class="bars">${rows.map(r=>`<li><span>${esc(r.label)}</span><span class="bar" role="presentation"><span style="width:${total?Math.round(r.n/total*100):0}%"></span></span><span class="num">${r.n}</span></li>`).join('')}</ul>`;
  function renderOverview(){
    const el=$('#overview');
    const all=Leads.all();
    if(!all.length){el.innerHTML=emptyLeadsHTML();return;}
    const now=Date.now(), week=7*864e5;
    const nNew=all.filter(l=>statusKey(l.status)==='ny').length;
    const n7=all.filter(l=>now-new Date(l.created)<week).length;
    const won=all.filter(l=>l.status==='vunnen').length;
    const lost=all.filter(l=>l.status==='forlorad').length;
    const tests=all.filter(l=>l.source==='test').length;
    const byStatus=STATUSES.map(s=>({label:s.label,n:all.filter(l=>statusKey(l.status)===s.key).length}));
    const svcKeys=[...new Set([...Object.keys(SERVICES),...all.map(l=>l.service||'')])];
    const bySvc=svcKeys.map(k=>({k,label:serviceLabel(k),n:all.filter(l=>(l.service||'')===k).length})).filter(r=>r.n||SERVICES[r.k]);
    const srcKeys=[...new Set(all.map(l=>l.source||''))];
    const bySrc=srcKeys.map(k=>({label:sourceLabel(k),n:all.filter(l=>(l.source||'')===k).length})).sort((a,b)=>b.n-a.n);
    const latest=[...all].sort((a,b)=>new Date(b.created)-new Date(a.created)).slice(0,5);
    el.innerHTML=`
      <div class="kpis">
        <div class="kpi kpi--accent"><span class="kpi__label">Nya, ej hanterade</span><span class="kpi__value">${nNew}</span><span class="kpi__sub">Status Ny</span></div>
        <div class="kpi"><span class="kpi__label">Totalt</span><span class="kpi__value">${all.length}</span><span class="kpi__sub">${tests?`varav ${tests} test`:'alla förfrågningar'}</span></div>
        <div class="kpi"><span class="kpi__label">Senaste 7 dagarna</span><span class="kpi__value">${n7}</span><span class="kpi__sub">inkomna</span></div>
        <div class="kpi"><span class="kpi__label">Vunna</span><span class="kpi__value">${won}</span><span class="kpi__sub">${won+lost?`${Math.round(won/(won+lost)*100)} % av avgjorda`:'inga avgjorda än'}</span></div>
      </div>
      <div class="panel-grid">
        <section class="card" aria-labelledby="h-bystatus"><h2 id="h-bystatus">Per status</h2>${barsHTML(byStatus,all.length)}</section>
        <section class="card" aria-labelledby="h-bysvc"><h2 id="h-bysvc">Per tjänst</h2>${barsHTML(bySvc,all.length)}</section>
        <section class="card" aria-labelledby="h-latest"><h2 id="h-latest">Senaste förfrågningar</h2>
          <ul class="latest">${latest.map(l=>`<li><button type="button" data-open-lead="${esc(l.id)}"><span><span class="latest__name">${esc(l.name||'Utan namn')}</span><br><span class="latest__meta">${esc(fmtDate(l.created))} · ${esc(serviceLabel(l.service))}${l.city?' · '+esc(l.city):''}</span></span><span class="pill pill--${statusKey(l.status)}">${esc(statusLabel(l.status))}</span></button></li>`).join('')}</ul>
        </section>
        <section class="card" aria-labelledby="h-bysrc"><h2 id="h-bysrc">Per källa</h2>${barsHTML(bySrc,all.length)}</section>
      </div>`;
  }

  /* ---------- Förfrågningar ---------- */
  const fState={q:'',status:'',service:'',sort:'created-desc'};
  $('#f-status').innerHTML='<option value="">Alla statusar</option>'+STATUSES.map(s=>`<option value="${s.key}">${s.label}</option>`).join('');
  $('#f-service').innerHTML='<option value="">Alla tjänster</option>'+Object.entries(SERVICES).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
  $('#f-search').addEventListener('input',e=>{fState.q=e.target.value;renderLeads();});
  $('#f-status').addEventListener('change',e=>{fState.status=e.target.value;renderLeads();});
  $('#f-service').addEventListener('change',e=>{fState.service=e.target.value;renderLeads();});
  $('#f-sort').addEventListener('change',e=>{fState.sort=e.target.value;renderLeads();});

  function filteredLeads(){
    const q=fState.q.trim().toLowerCase();
    let a=Leads.all().filter(l=>{
      if(fState.status&&statusKey(l.status)!==fState.status)return false;
      if(fState.service&&l.service!==fState.service)return false;
      if(q){const hay=[l.name,l.city,l.phone,l.email,l.message,serviceLabel(l.service)].join(' ').toLowerCase();if(!hay.includes(q))return false;}
      return true;
    });
    const sIdx=k=>STATUSES.findIndex(s=>s.key===statusKey(k));
    const cmp={
      'created-desc':(x,y)=>new Date(y.created)-new Date(x.created),
      'created-asc':(x,y)=>new Date(x.created)-new Date(y.created),
      'name-asc':(x,y)=>String(x.name||'').localeCompare(String(y.name||''),'sv',{numeric:true}),
      'city-asc':(x,y)=>String(x.city||'').localeCompare(String(y.city||''),'sv'),
      'status':(x,y)=>sIdx(x.status)-sIdx(y.status)||new Date(y.created)-new Date(x.created)
    }[fState.sort]||(()=>0);
    return a.sort(cmp);
  }
  const SORT_COLS={created:['created-desc','created-asc'],name:['name-asc'],city:['city-asc'],status:['status']};
  function thSort(col,label){
    const opts=SORT_COLS[col];
    const active=opts.includes(fState.sort);
    const aria=!active?'none':(fState.sort.endsWith('asc')||fState.sort==='status'?'ascending':'descending');
    const arrow=!active?'':(aria==='ascending'?' ↑':' ↓');
    return `<th scope="col" aria-sort="${aria}"><button type="button" data-sort-col="${col}">${label}${arrow}</button></th>`;
  }
  function renderLeads(){
    const all=Leads.all();
    const list=$('#lead-list'), count=$('#lead-count');
    if(!all.length){list.innerHTML=emptyLeadsHTML();count.textContent='';return;}
    const rows=filteredLeads();
    count.textContent=rows.length===all.length?`${all.length} förfrågningar`:`Visar ${rows.length} av ${all.length} förfrågningar`;
    if(!rows.length){list.innerHTML=`<div class="empty"><h2>Inga träffar</h2><p>Ingen förfrågan matchar sökningen eller filtren.</p><div class="btn-row"><button class="btn btn--ghost btn--sm" type="button" data-action="reset-filters">Rensa filter</button></div></div>`;return;}
    const pill=l=>`<span class="pill pill--${statusKey(l.status)}">${esc(statusLabel(l.status))}</span>`;
    const testTag=l=>l.source==='test'?' <span class="tag tag--test">Test</span>':'';
    list.innerHTML=`
      <div class="table-wrap"><table class="leads">
        <caption class="sr-only">Förfrågningar. Välj ett namn för att öppna detaljer.</caption>
        <thead><tr>${thSort('created','Datum')}${thSort('name','Namn')}<th scope="col">Tjänst</th>${thSort('city','Ort')}${thSort('status','Status')}<th scope="col">Källa</th></tr></thead>
        <tbody>${rows.map(l=>`<tr data-open-lead="${esc(l.id)}">
          <td class="date">${esc(fmtDate(l.created))}</td>
          <td><button class="row-link" type="button" data-open-lead="${esc(l.id)}">${esc(l.name||'Utan namn')}</button>${testTag(l)}</td>
          <td>${esc(serviceLabel(l.service))}</td>
          <td>${esc(l.city||'–')}</td>
          <td>${pill(l)}</td>
          <td>${esc(sourceLabel(l.source))}</td></tr>`).join('')}</tbody>
      </table></div>
      <ul class="lead-cards">${rows.map(l=>`<li><button class="lead-card" type="button" data-open-lead="${esc(l.id)}">
        <span class="lead-card__top"><span class="lead-card__name">${esc(l.name||'Utan namn')}</span>${pill(l)}</span>
        <span class="lead-card__meta">${esc(fmtDate(l.created))} · ${esc(serviceLabel(l.service))}${l.city?' · '+esc(l.city):''}</span>
        <span class="lead-card__meta">Källa: ${esc(sourceLabel(l.source))}${l.source==='test'?' (testdata)':''}</span>
      </button></li>`).join('')}</ul>`;
  }

  /* ---------- Sidopaneler ---------- */
  let lastFocus=null, openLeadId=null;
  const scrim=$('#scrim');
  function openDrawer(d){
    closeDrawers(true);
    lastFocus=document.activeElement;
    scrim.hidden=false;d.hidden=false;
    document.body.style.overflow='hidden';
    const f=d.querySelector('[data-close-drawer]');f&&f.focus();
  }
  function closeDrawers(silent){
    const open=$$('.drawer').filter(d=>!d.hidden);
    open.forEach(d=>{d.hidden=true;});
    scrim.hidden=true;document.body.style.overflow='';
    openLeadId=null;
    if(!silent&&open.length&&lastFocus&&document.contains(lastFocus))lastFocus.focus();
  }
  scrim.addEventListener('click',()=>closeDrawers());
  document.addEventListener('keydown',e=>{
    if($('#confirm').open)return;
    const d=$$('.drawer').find(x=>!x.hidden);
    if(!d)return;
    if(e.key==='Escape'){e.preventDefault();closeDrawers();return;}
    if(e.key==='Tab'){ // fokusfälla
      const f=$$('a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])',d).filter(x=>x.offsetParent!==null||x.type==='file');
      if(!f.length)return;
      const first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });

  /* ---------- Detaljvy ---------- */
  function openLead(id){
    const l=Leads.all().find(x=>x.id===id);
    if(!l){toast('Förfrågan hittades inte.');return;}
    openDrawer($('#lead-drawer'));
    openLeadId=id;
    renderLeadDetail(l);
  }
  function renderLeadDetail(l){
    $('#lead-drawer-title').textContent='Förfrågan från '+(l.name||'okänd');
    const notes=Array.isArray(l.notes)?l.notes:[];
    const body=$('#lead-drawer-body');
    body.innerHTML=`
      <div class="detail-head">
        <h3>${esc(l.name||'Utan namn')}</h3>
        <div class="meta"><span class="pill pill--${statusKey(l.status)}">${esc(statusLabel(l.status))}</span><span>Inkom ${esc(fmtDateTime(l.created))}</span>${l.source==='test'?'<span class="tag tag--test">Testdata</span>':''}</div>
      </div>
      <div class="contact-links">
        ${l.phone?`<a class="btn btn--dark btn--sm" href="${esc(telHref(l.phone))}">Ring ${esc(l.phone)}</a>`:''}
        ${l.email?`<a class="btn btn--ghost btn--sm" href="mailto:${esc(l.email)}">Mejla</a>`:''}
      </div>
      <div class="field">
        <label for="d-status">Status</label>
        <select id="d-status">${STATUSES.map(s=>`<option value="${s.key}"${s.key===statusKey(l.status)?' selected':''}>${s.label}</option>`).join('')}</select>
      </div>
      <div>
        <p class="section-label">Uppgifter</p>
        <dl class="kv">
          <dt>Namn</dt><dd>${esc(l.name||'–')}</dd>
          <dt>Telefon</dt><dd>${l.phone?`<a href="${esc(telHref(l.phone))}">${esc(l.phone)}</a>`:'–'}</dd>
          <dt>E-post</dt><dd>${l.email?`<a href="mailto:${esc(l.email)}">${esc(l.email)}</a>`:'–'}</dd>
          <dt>Tjänst</dt><dd>${esc(serviceLabel(l.service))}</dd>
          <dt>Ort</dt><dd>${esc(l.city||'–')}</dd>
          <dt>ROT-avdrag</dt><dd>${l.rot?'Ja, vill använda ROT':'Nej'}</dd>
          <dt>Bilder</dt><dd>${l.files&&l.files.length?esc(l.files.join(', '))+' <small>(filnamn – själva filerna sparas först med riktig backend)</small>':'–'}</dd>
          <dt>Källa</dt><dd>${esc(sourceLabel(l.source))}</dd>
          <dt>Inkom</dt><dd>${esc(fmtDateTime(l.created))}</dd>
        </dl>
      </div>
      <div>
        <p class="section-label">Meddelande</p>
        <p class="message">${l.message?esc(l.message):'Inget meddelande.'}</p>
      </div>
      <div>
        <p class="section-label" id="notes-label">Interna anteckningar</p>
        ${notes.length?`<ul class="notes" aria-labelledby="notes-label">${[...notes].reverse().map(n=>`<li class="note"><time datetime="${esc(n.at)}">${esc(fmtDateTime(n.at))}</time><p>${esc(n.text)}</p></li>`).join('')}</ul>`:'<p class="hint" style="margin-bottom:var(--s-3)">Inga anteckningar än.</p>'}
        <form id="note-form" class="form" style="display:flex;flex-direction:column">
          <div class="field">
            <label for="d-note">Ny anteckning</label>
            <textarea id="d-note" rows="3" maxlength="2000" placeholder="T.ex. ringt, bokat platsbesök tisdag"></textarea>
          </div>
          <div class="btn-row"><button class="btn btn--dark btn--sm" type="submit">Spara anteckning</button></div>
        </form>
      </div>
      <div class="danger-zone">
        <button class="btn btn--danger-ghost btn--sm" type="button" id="d-delete">Radera förfrågan</button>
      </div>`;
    $('#d-status').addEventListener('change',e=>{
      const u=Leads.update(l.id,{status:e.target.value});
      if(u){toast('Status ändrad till '+statusLabel(u.status)+'.');renderLeadDetail(u);$('#d-status').focus();renderAll();}
    });
    $('#note-form').addEventListener('submit',e=>{
      e.preventDefault();
      const t=$('#d-note').value.trim();
      if(!t){$('#d-note').focus();return;}
      const cur=Leads.all().find(x=>x.id===l.id);if(!cur)return;
      const u=Leads.update(l.id,{notes:[...(Array.isArray(cur.notes)?cur.notes:[]),{at:new Date().toISOString(),text:t}]});
      toast('Anteckning sparad.');renderLeadDetail(u);$('#d-note').focus();
    });
    $('#d-delete').addEventListener('click',async()=>{
      const ok=await confirmDialog({title:'Radera förfrågan',text:`Förfrågan från ${l.name||'okänd'} raderas permanent, inklusive anteckningar. Det går inte att ångra.`,ok:'Radera'});
      if(!ok){$('#d-delete').focus();return;}
      Leads.remove(l.id);closeDrawers(true);toast('Förfrågan raderad.');renderAll();
      $('#main').focus();
    });
  }

  /* ---------- Projekt ---------- */
  function renderProjects(){
    const el=$('#project-list');
    const all=Projects.all();
    if(!all.length){el.innerHTML=`<div class="empty"><h2>Inga projekt än</h2><p>Lägg till genomförda jobb med bild och kort beskrivning. Publicerade projekt kan sedan visas på hemsidan.</p><div class="btn-row"><button class="btn btn--dark btn--sm" type="button" data-action="new-project">Nytt projekt</button></div></div>`;return;}
    el.innerHTML=`<div class="projects">${all.map(p=>`
      <article class="project">
        <div class="project__img">${p.imageDataUrl?`<img src="${esc(p.imageDataUrl)}" alt="${esc(p.title)}">`:'Ingen bild'}</div>
        <div class="project__body">
          <h2>${esc(p.title||'Utan rubrik')}</h2>
          <div class="project__meta"><span class="tag">${esc(CATEGORIES[p.category]||p.category)}</span>${p.city?`<span>${esc(p.city)}</span>`:''}<span class="pub ${p.published?'pub--on':'pub--off'}">${p.published?'Publicerad':'Utkast'}</span></div>
          ${p.description?`<p class="project__desc">${esc(p.description)}</p>`:''}
          <div class="btn-row">
            <button class="btn btn--ghost btn--sm" type="button" data-edit-project="${esc(p.id)}" aria-label="Redigera ${esc(p.title)}">Redigera</button>
            <button class="btn btn--danger-ghost btn--sm" type="button" data-delete-project="${esc(p.id)}" aria-label="Ta bort ${esc(p.title)}">Ta bort</button>
          </div>
        </div>
      </article>`).join('')}</div>`;
  }
  let editingId=null, pendingImage='';
  const pForm=$('#project-form');
  function setPreview(src){
    pendingImage=src||'';
    $('#p-preview').hidden=!pendingImage;
    $('#p-preview-img').src=pendingImage||'';
    if(!pendingImage)$('#p-preview-img').removeAttribute('src');
  }
  function openProject(id){
    const p=id?Projects.get(id):null;
    editingId=p?p.id:null;
    pForm.reset();$('#p-error').hidden=true;$('#p-title').removeAttribute('aria-invalid');
    $('#project-drawer-title').textContent=p?'Redigera projekt':'Nytt projekt';
    if(p){$('#p-title').value=p.title||'';$('#p-city').value=p.city||'';$('#p-category').value=p.category||'bygg';$('#p-desc').value=p.description||'';$('#p-published').checked=!!p.published;}
    setPreview(p?p.imageDataUrl:'');$('#p-file-name').textContent='Ingen ny bild vald';
    openDrawer($('#project-drawer'));
    $('#p-title').focus();
  }
  function resizeImage(file,maxW=1600,quality=.85){
    return new Promise((res,rej)=>{
      if(!file.type.startsWith('image/'))return rej(new Error('Filen är inte en bild.'));
      const url=URL.createObjectURL(file);
      const img=new Image();
      img.onload=()=>{
        const scale=Math.min(1,maxW/img.naturalWidth);
        const w=Math.round(img.naturalWidth*scale),h=Math.round(img.naturalHeight*scale);
        const c=document.createElement('canvas');c.width=w;c.height=h;
        const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);ctx.drawImage(img,0,0,w,h);
        URL.revokeObjectURL(url);
        res(c.toDataURL('image/jpeg',quality));
      };
      img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('Bilden kunde inte läsas.'));};
      img.src=url;
    });
  }
  $('#p-image').addEventListener('change',async e=>{
    const f=e.target.files[0];if(!f)return;
    $('#p-error').hidden=true;$('#p-file-name').textContent=f.name;
    try{setPreview(await resizeImage(f));}
    catch(err){$('#p-error').textContent=err.message;$('#p-error').hidden=false;e.target.value='';}
  });
  $('#p-remove-img').addEventListener('click',()=>{setPreview('');$('#p-image').value='';$('#p-file-name').textContent='Ingen ny bild vald';$('#p-image').focus();});
  pForm.addEventListener('submit',e=>{
    e.preventDefault();
    const title=$('#p-title').value.trim();
    if(!title){$('#p-error').textContent='Ange en rubrik.';$('#p-error').hidden=false;$('#p-title').setAttribute('aria-invalid','true');$('#p-title').focus();return;}
    const data={title,city:$('#p-city').value.trim(),category:$('#p-category').value,description:$('#p-desc').value.trim(),imageDataUrl:pendingImage,published:$('#p-published').checked};
    try{
      if(editingId)Projects.update(editingId,data);else Projects.save(data);
    }catch(err){
      $('#p-error').textContent='Kunde inte spara. Webbläsarens lagring är troligen full. Prova en mindre bild eller ta bort gamla projekt.';
      $('#p-error').hidden=false;return;
    }
    closeDrawers();toast(editingId?'Projektet uppdaterat.':'Projektet sparat.');renderAll();
  });

  /* ---------- Testdata ---------- */
  function fillTest(){
    const now=Date.now(), day=864e5;
    const samples=[
      {service:'fog',city:'Alingsås',status:'ny',rot:true,d:0.2,message:'Testförfrågan: omfogning av tegelfasad på villa, cirka 120 kvm.'},
      {service:'bygg',city:'Lerum',status:'ny',rot:true,d:1.5,message:'Testförfrågan: renovering av badrum, cirka 6 kvm. Vill ha platsbesök.'},
      {service:'entreprenad',city:'Vårgårda',status:'kontaktad',rot:false,d:3,message:'Testförfrågan: tillbyggnad med uterum, 15 kvm, behöver hjälp med bygglov.'},
      {service:'bygg',city:'Sollebrunn',status:'platsbesok',rot:true,d:5,message:'Testförfrågan: byta altan och trappa, trädäck cirka 25 kvm.'},
      {service:'fog',city:'Gråbo',status:'offert',rot:true,d:9,message:'Testförfrågan: fogning kring fönster och dörrar, radhus.'},
      {service:'annat',city:'Floda',status:'vunnen',rot:false,d:14,message:'Testförfrågan: mindre reparation av trappsteg i betong.'}
    ];
    const existing=Leads.all().filter(l=>l.source!=='test');
    const tests=samples.map((s,i)=>({
      id:'T'+(now+i).toString(36)+Math.random().toString(36).slice(2,6),
      created:new Date(now-s.d*day).toISOString(),
      status:s.status,
      notes:i===2?[{at:new Date(now-2*day).toISOString(),text:'Testanteckning: ringt kunden, återkommer med tid för platsbesök.'}]:[],
      name:'Testkund '+(i+1),
      phone:'070-000 00 0'+(i+1),
      email:'testkund'+(i+1)+'@example.com',
      service:s.service,city:s.city,message:s.message,rot:s.rot,
      source:'test'
    }));
    Leads.replaceAll([...tests,...existing].sort((a,b)=>new Date(b.created)-new Date(a.created)));
    toast('Sex testförfrågningar skapade.');renderAll();
  }
  async function clearTest(){
    const n=Leads.all().filter(l=>l.source==='test').length;
    if(!n){toast('Det finns ingen testdata att rensa.');return;}
    const ok=await confirmDialog({title:'Rensa testdata',text:`${n} förfrågningar märkta som test raderas. Riktiga förfrågningar påverkas inte.`,ok:'Rensa'});
    if(!ok)return;
    Leads.replaceAll(Leads.all().filter(l=>l.source!=='test'));
    toast('Testdata rensad.');renderAll();
  }

  /* ---------- Export / import ---------- */
  const stamp=()=>new Date().toISOString().slice(0,10);
  function download(name,content,type){
    const blob=new Blob([content],{type});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  }
  function exportCSV(){
    const all=Leads.all();
    if(!all.length){toast('Det finns inga förfrågningar att exportera.');return;}
    const cols=[['Datum',l=>fmtDateTime(l.created)],['Namn',l=>l.name],['Telefon',l=>l.phone],['E-post',l=>l.email],['Tjänst',l=>serviceLabel(l.service)],['Ort',l=>l.city],['ROT',l=>l.rot?'Ja':'Nej'],['Status',l=>statusLabel(l.status)],['Källa',l=>sourceLabel(l.source)],['Meddelande',l=>l.message],['Anteckningar',l=>(l.notes||[]).map(n=>fmtDateTime(n.at)+': '+n.text).join(' | ')],['ID',l=>l.id]];
    const cell=v=>{let s=String(v==null?'':v);if(/^[=+\-@]/.test(s))s="'"+s;return /[";\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;};
    const csv=[cols.map(c=>c[0]).join(';'),...all.map(l=>cols.map(c=>cell(c[1](l))).join(';'))].join('\r\n');
    download(`mjc-forfragningar-${stamp()}.csv`,'﻿'+csv,'text/csv;charset=utf-8');
    toast('CSV exporterad.');
  }
  function exportJSON(){
    const data={app:'mjc-admin',version:1,exported:new Date().toISOString(),leads:Leads.all(),projects:Projects.all()};
    download(`mjc-backup-${stamp()}.json`,JSON.stringify(data,null,2),'application/json');
    toast('Backup exporterad.');
  }
  $('#import-json').addEventListener('change',async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    let data;
    try{data=JSON.parse(await f.text());}catch(err){toast('Filen kunde inte läsas som JSON.');return;}
    const leads=Array.isArray(data)?data:data&&data.leads;
    const projects=data&&!Array.isArray(data)?data.projects:undefined;
    if(!Array.isArray(leads)||(projects!==undefined&&!Array.isArray(projects))){toast('Filen har inte rätt format.');return;}
    const ok=await confirmDialog({title:'Importera backup',text:`Nuvarande data ersätts med ${leads.length} förfrågningar${Array.isArray(projects)?` och ${projects.length} projekt`:''} från filen.`,ok:'Importera'});
    if(!ok)return;
    try{
      Leads.replaceAll(leads.filter(l=>l&&typeof l==='object'&&l.id));
      if(Array.isArray(projects))Projects.replaceAll(projects.filter(p=>p&&typeof p==='object'&&p.id));
      toast('Backup inläst.');
    }catch(err){toast('Importen misslyckades. Lagringen kan vara full.');}
    renderAll();
  });

  /* ---------- Inställningar ---------- */
  function renderSettings(){
    const size=k=>{const v=localStorage.getItem(k)||'';return (new Blob([v]).size/1024).toFixed(1)+' kB';};
    $('#storage-info').innerHTML=`
      <dt>Förfrågningar</dt><dd>${Leads.all().length} st, nyckel <code>${esc(Leads.KEY)}</code>, ${size(Leads.KEY)}</dd>
      <dt>Projekt</dt><dd>${Projects.all().length} st, nyckel <code>${esc(Projects.KEY)}</code>, ${size(Projects.KEY)}</dd>
      <dt>Inloggning</dt><dd>sessionStorage, gäller tills fliken stängs</dd>
      <dt>Gräns</dt><dd>Webbläsare tillåter oftast runt 5 MB totalt. Bilder tar mest plats.</dd>`;
  }

  /* ---------- Delegerade klick ---------- */
  document.addEventListener('click',async e=>{
    const t=e.target.closest('[data-action],[data-open-lead],[data-sort-col],[data-edit-project],[data-delete-project],[data-close-drawer]');
    if(!t)return;
    if(t.matches('[data-close-drawer]')){closeDrawers();return;}
    if(t.dataset.openLead){openLead(t.dataset.openLead);return;}
    if(t.dataset.sortCol){
      const opts=SORT_COLS[t.dataset.sortCol];
      const i=opts.indexOf(fState.sort);
      fState.sort=opts[(i+1)%opts.length];
      $('#f-sort').value=fState.sort;renderLeads();
      const b=$(`[data-sort-col="${t.dataset.sortCol}"]`);b&&b.focus();return;
    }
    if(t.dataset.editProject){openProject(t.dataset.editProject);return;}
    if(t.dataset.deleteProject){
      const p=Projects.get(t.dataset.deleteProject);if(!p)return;
      const ok=await confirmDialog({title:'Ta bort projekt',text:`Projektet "${p.title}" tas bort permanent.`,ok:'Ta bort'});
      if(ok){Projects.remove(p.id);toast('Projektet borttaget.');renderAll();}
      return;
    }
    switch(t.dataset.action){
      case 'fill-test':fillTest();break;
      case 'clear-test':clearTest();break;
      case 'export-csv':exportCSV();break;
      case 'export-json':exportJSON();break;
      case 'new-project':openProject(null);break;
      case 'reset-filters':
        Object.assign(fState,{q:'',status:'',service:''});
        $('#f-search').value='';$('#f-status').value='';$('#f-service').value='';renderLeads();break;
    }
  });

  /* Uppdatera om ett formulär på hemsidan sparar i en annan flik */
  window.addEventListener('storage',e=>{
    if(!isAuthed())return;
    if(e.key===Leads.KEY||e.key===Projects.KEY){
      renderAll();
      if(openLeadId){const l=Leads.all().find(x=>x.id===openLeadId);if(l)renderLeadDetail(l);else closeDrawers();}
    }
  });

  /* Start */
  if(isAuthed())showApp();else showLogin();
})();
