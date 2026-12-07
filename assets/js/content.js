/* MJC innehåll – gör texter och bilder redigerbara från admin.
   Publicerat innehåll ligger i /content.json (i repot). Utkast ligger i localStorage tills det publiceras.
   Texterna i HTML-filerna är standardvärden; content.json skriver över dem. */
window.MJCContent=(()=>{
  const DKEY='mjc_content_draft_v1', GKEY='mjc_github_v1';
  const ROOT=window.MJC_ROOT||(document.currentScript&&document.currentScript.src?new URL('../../',document.currentScript.src).pathname:'/');
  const TXT='main :is(h1,h2,h3,h4,p,li,dt,dd,span,a,figcaption,strong,small,b,blockquote), .site-footer__brand p';
  const page=()=>{let p=new URL(location.href).pathname, r=new URL(ROOT,location.href).pathname;p=p.startsWith(r)?p.slice(r.length):p.replace(/^\//,'');return p===''||p.endsWith('/')?p+'index.html':p;};
  const okText=el=>{if(el.closest('form,dialog,[aria-hidden="true"],.tstep,.thermo'))return false;
    if(el.hasAttribute('data-words'))return true;if(el.closest('[data-words]'))return false;
    if(el.children.length)return false;return el.textContent.trim().length>0;};
  let nodes=null, imgs=null;
  const index=()=>{if(nodes)return;nodes=[...document.querySelectorAll(TXT)].filter(okText);imgs=[...document.querySelectorAll('main img')].filter(i=>!i.closest('[aria-hidden="true"]'));};
  const setText=(el,t)=>{if(el.hasAttribute('data-words')){el.innerHTML='';t.split(/\s+/).filter(Boolean).forEach((w,i)=>{if(i)el.append(' ');const s=document.createElement('span');s.className='w';s.textContent=w;el.append(s);});}else el.textContent=t;};
  const syncDupes=()=>document.querySelectorAll('.reviews__track').forEach(t=>{t.querySelectorAll('li[aria-hidden="true"]').forEach(x=>x.remove());[...t.children].forEach(li=>{const c=li.cloneNode(true);c.setAttribute('aria-hidden','true');t.append(c);});});
  const apply=data=>{if(!data)return;index();const pg=(data.pages||{})[page()]||{};
    Object.entries(pg).forEach(([k,v])=>{if(k.startsWith('img:')){const im=imgs[+k.slice(4)];if(im&&v){im.src=v;im.removeAttribute('srcset');}}else{const el=nodes[+k];if(el&&typeof v==='string')setText(el,v);}});
    const g=data.global||{};
    if(g.telefon){const tel='tel:+46'+g.telefon.replace(/\D/g,'').replace(/^0/,'');document.querySelectorAll('a[href^="tel:"]').forEach(a=>{a.href=tel;if(/\d/.test(a.textContent))a.textContent=g.telefon;});}
    if(g.epost){document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{a.href='mailto:'+g.epost;if(a.textContent.includes('@'))a.textContent=g.epost;});}
    syncDupes();};
  const draft=()=>{try{return JSON.parse(localStorage.getItem(DKEY))||{pages:{},global:{}}}catch(e){return {pages:{},global:{}}}};
  const saveDraft=d=>localStorage.setItem(DKEY,JSON.stringify(d));
  const clearDraft=()=>localStorage.removeItem(DKEY);
  const count=d=>Object.values(d.pages||{}).reduce((n,p)=>n+Object.keys(p).length,0)+Object.keys(d.global||{}).length;
  const loadPublished=()=>fetch(new URL('content.json',new URL(ROOT,location.href)).href+'?t='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():{pages:{},global:{}}).catch(()=>({pages:{},global:{}}));
  const merge=(a,b)=>{const o={pages:{...(a.pages||{})},global:{...(a.global||{}),...(b.global||{})}};Object.entries(b.pages||{}).forEach(([p,v])=>o.pages[p]={...(o.pages[p]||{}),...v});return o;};
  const gh=()=>{try{return JSON.parse(localStorage.getItem(GKEY))||{}}catch(e){return {}}};
  const saveGh=c=>localStorage.setItem(GKEY,JSON.stringify(c));
  const b64=s=>btoa(unescape(encodeURIComponent(s)));
  async function publish(){
    const c=gh(), d=draft();
    if(!c.repo||!c.token)throw new Error('Fyll i GitHub-repo och token under Redigera sidan i admin först.');
    const api=`https://api.github.com/repos/${c.repo}/contents/content.json`, H={Authorization:'Bearer '+c.token,Accept:'application/vnd.github+json'};
    let sha, cur={pages:{},global:{}};
    const r=await fetch(api+'?ref='+(c.branch||'main'),{headers:H,cache:'no-store'});
    if(r.ok){const j=await r.json();sha=j.sha;try{cur=JSON.parse(decodeURIComponent(escape(atob(j.content.replace(/\n/g,'')))));}catch(e){}}
    else if(r.status!==404)throw new Error('GitHub svarade '+r.status+'. Kontrollera repo och token.');
    const next=merge(cur,d);next.updated=new Date().toISOString();
    const w=await fetch(api,{method:'PUT',headers:{...H,'Content-Type':'application/json'},body:JSON.stringify({message:'Uppdatera innehåll från admin',content:b64(JSON.stringify(next,null,2)),sha,branch:c.branch||'main'})});
    if(!w.ok){const t=await w.text();throw new Error('Kunde inte publicera ('+w.status+'). '+t.slice(0,140));}
    clearDraft();return next;
  }
  const download=()=>loadPublished().then(p=>{const blob=new Blob([JSON.stringify(merge(p,draft()),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='content.json';a.click();});
  return {root:ROOT,page,index,get nodes(){index();return nodes},get imgs(){index();return imgs},apply,draft,saveDraft,clearDraft,count,loadPublished,merge,gh,saveGh,publish,download,setText,syncDupes};
})();
(()=>{if(/\/admin\//.test(location.pathname))return;const C=window.MJCContent;C.index();
  const edit=new URLSearchParams(location.search).has('edit');
  C.loadPublished().then(pub=>{C.apply(pub);if(edit){C.apply(C.draft());
    const s=document.createElement('script');s.src=new URL('assets/js/editor.js',new URL(C.root,location.href)).href;document.body.appendChild(s);}});
})();
