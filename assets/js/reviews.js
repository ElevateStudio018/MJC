/* Rullande omdömen. Exempeltexter tills riktiga omdömen finns (data-todo="omdomen"). */
const REV=[["Miguel fogade om hela duschen och bytte silikonfogarna runt badkaret. Tog bort allt gammalt först och visade hur det såg ut bakom.", "Anna L.", "Alingsås", "Badrum", "Fog"], ["Spruckna fogar runt fönstren på tegelfasaden. Tydlig offert och jobbet gjordes på dagarna som var bestämda.", "Johan E.", "Lerum", "Fasadfog", "Fog"], ["Byggde ut köket med tolv kvadrat. Skönt att ha en person att ringa för allt, från grund till lister.", "Maria & Per S.", "Alingsås", "Tillbyggnad", "Bygg"], ["Kakel och fogar bakom spis och bänk. Raka linjer och han skyddade golv och luckor ordentligt.", "Karin H.", "Vårgårda", "Kök", "Fog"], ["Renoverade hallen och ett sovrum. Bra koll på ROT-avdraget och allt stod tydligt i offerten.", "Erik N.", "Sollebrunn", "Renovering", "Bygg"], ["Smyckesfogar runt alla fönster och dörrar inne. Ser ut som nytt och det drar inte längre.", "Lena B.", "Floda", "Smyckesfog", "Fog"], ["Ny altan på baksidan. Han kom med förslag på hur vi kunde få plats med en trappa ner mot gräset.", "Tobias K.", "Gräfsnäs", "Altan", "Bygg"], ["Höll i hela badrumsrenoveringen med rörmokare och el. Vi behövde bara prata med en person.", "Sara & Ali M.", "Alingsås", "Badrum", "Entreprenad"], ["Bytte fönster i hela huset. Snabbt, rent och han tog med sig allt gammalt material.", "Göran P.", "Herrljunga", "Fönster", "Bygg"], ["Fogade om plattorna på uteplatsen och lade nya kantstenar. Blev riktigt snyggt.", "Helena W.", "Lerum", "Uteplats", "Fog"], ["Samordnade ett större jobb i vår lokal med flera hantverkare. Allt klart till vecka 34 som utlovat.", "Fredrik A.", "Alingsås", "Lokal", "Entreprenad"], ["Gipsade och spacklade två rum inför målning. Väggarna blev helt släta.", "Emma J.", "Ödsmål", "Väggar", "Bygg"]];
(()=>{
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const G=document.querySelector('.dlg .g').outerHTML, STARS=document.querySelector('.dlg .st').outerHTML;
const cardHTML=(i,cls)=>{const r=REV[i];return `<li><button type="button" class="${cls}" data-i="${i}" data-cat="${r[4]}"><span class="card__top"><span class="av">${r[1][0]}</span><span class="card__who"><b>${r[1]}</b><small>${r[2]} · ${r[3]}</small></span>${G}</span>${STARS}<span class="card__q">${r[0]}</span><span class="card__tag">${r[4]}</span></button></li>`};
const rows=[];
function build(m,ids){
  const t=m.querySelector('.mq__track');
  if(ids){t.innerHTML=ids.map(i=>cardHTML(i,m.dataset.cls)).join('')}
  const orig=[...t.children].filter(li=>!li.hasAttribute('data-clone'));
  t.innerHTML='';orig.forEach(li=>t.appendChild(li));
  const v=m.classList.contains('mq--v'),size=()=>v?t.scrollHeight:t.scrollWidth,box=v?m.clientHeight:m.clientWidth;
  let guard=0;while(size()<box&&guard++<10)orig.forEach(li=>{const c=li.cloneNode(true);c.setAttribute('data-clone','');c.setAttribute('aria-hidden','true');c.querySelector('button').tabIndex=-1;t.appendChild(c)});
  const set=[...t.children];const gap=parseFloat(getComputedStyle(t)[v?'rowGap':'columnGap'])||0;
  m._W=size()+gap;
  set.forEach(li=>{const c=li.cloneNode(true);c.setAttribute('data-clone','');c.setAttribute('aria-hidden','true');c.querySelector('button').tabIndex=-1;t.appendChild(c)});
}
document.querySelectorAll('.mq').forEach(m=>{
  m.dataset.cls=m.querySelector('.mq__track button').className;
  m._orig=[...m.querySelectorAll('.mq__track button')].map(b=>+b.dataset.i);
  const s={m,t:m.querySelector('.mq__track'),v:m.classList.contains('mq--v'),x:0,f:1,target:1,vel:0,drag:false,visible:true,
    sign:(m.dataset.dir==='right'||m.dataset.dir==='down')?1:-1,speed:+m.dataset.speed,group:m.closest('[data-mq-group]')};
  build(m);rows.push(s);m._s=s;
  if(s.sign>0)s.x=-m._W;
  m.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')s.hover=true});
  m.addEventListener('pointerleave',()=>{s.hover=false});
  m.addEventListener('focusin',e=>{s.focus=true;const b=e.target.closest('li');if(!b)return;const off=s.v?b.offsetTop:b.offsetLeft;s.x=-(off-(s.v?40:60));});
  m.addEventListener('focusout',()=>{s.focus=false});
  let sx,sy,lx,lt,moved=0,downBtn=null,pid=null;
  m.addEventListener('pointerdown',e=>{if(e.button!==0)return;s.drag=true;moved=0;sx=lx=s.v?e.clientY:e.clientX;lt=performance.now();s.vel=0;pid=e.pointerId;downBtn=e.target.closest('button[data-i]')});
  m.addEventListener('pointermove',e=>{if(!s.drag)return;const p=s.v?e.clientY:e.clientX,n=performance.now();s.x+=p-lx;s.vel=(p-lx)/Math.max(n-lt,1)*1000;lx=p;lt=n;moved=Math.max(moved,Math.abs(p-sx));if(moved>6&&!m.classList.contains('is-drag')){m.classList.add('is-drag');try{m.setPointerCapture(pid)}catch(_){}}});
  const up=()=>{if(!s.drag)return;s.drag=false;m.classList.remove('is-drag')};
  m.addEventListener('pointerup',up);m.addEventListener('pointercancel',up);
  m.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation();moved=0;return}const b=e.target.closest('button[data-i]')||downBtn;downBtn=null;if(b)openDlg(+b.dataset.i,b)},true);
});
const io=new IntersectionObserver(es=>es.forEach(e=>e.target._s.visible=e.isIntersecting),{rootMargin:'100px'});
rows.forEach(s=>io.observe(s.m));
let last=performance.now();
function tick(n){const dt=Math.min((n-last)/1000,.05);last=n;
  for(const s of rows){if(!s.visible)continue;const paused=s.group&&s.group.classList.contains('is-paused');
    s.target=(paused||s.hover||s.focus)?0:1;s.f+=(s.target-s.f)*Math.min(dt*4,1);
    if(!s.drag){if(Math.abs(s.vel)>5){s.x+=s.vel*dt;s.vel*=Math.pow(.04,dt)}else s.vel=0;s.x+=s.sign*s.speed*s.f*dt}
    const W=s.m._W;if(W){while(s.x<=-W)s.x+=W;while(s.x>0)s.x-=W}
    s.t.style.transform=s.v?`translate3d(0,${s.x}px,0)`:`translate3d(${s.x}px,0,0)`}
  requestAnimationFrame(tick)}
requestAnimationFrame(tick);
addEventListener('resize',()=>rows.forEach(s=>build(s.m)));
// paus
document.querySelectorAll('[data-mq-group]').forEach(g=>{const b=g.querySelector('.pp');if(!b)return;
  const set=p=>{g.classList.toggle('is-paused',p);b.setAttribute('aria-pressed',p);b.setAttribute('aria-label',p?'Starta rullningen':'Pausa rullningen');b.querySelector('span').textContent=p?'Spela':'Pausa'};
  set(RM);b.addEventListener('click',()=>set(!g.classList.contains('is-paused')))});
// filter
document.querySelectorAll('.chips').forEach(c=>c.addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;
  c.querySelectorAll('.chip').forEach(x=>{x.classList.toggle('is-on',x===b);x.setAttribute('aria-pressed',x===b)});
  const f=b.dataset.f,g=c.closest('[data-mq-group]');
  g.querySelectorAll('.mq').forEach((m,ri)=>{let ids=f==='all'?m._orig:REV.map((r,i)=>i).filter(i=>REV[i][4]===f);
    if(f!=='all'){const k=ri%ids.length;ids=ids.slice(k).concat(ids.slice(0,k))}
    m.classList.add('is-swap');setTimeout(()=>{build(m,ids);m._s.x=m._s.sign>0?-m._W:0;m.classList.remove('is-swap')},220)})}));
// räkna upp
const cio=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;cio.unobserve(e.target);const el=e.target,to=+el.dataset.count;if(RM){el.textContent=to;return}
  const t0=performance.now(),d=1400;const st=n=>{const p=Math.min((n-t0)/d,1),q=1-Math.pow(1-p,3);el.textContent=Math.round(to*q);if(p<1)requestAnimationFrame(st)};el.textContent='0';requestAnimationFrame(st)}),{threshold:.6});
document.querySelectorAll('[data-count]').forEach(el=>cio.observe(el));
// dialog
const dlg=document.querySelector('.dlg');let cur=0,opener=null;
function fill(i){cur=(i+REV.length)%REV.length;const r=REV[cur];dlg.querySelector('.av').textContent=r[1][0];dlg.querySelector('#dlg-n').textContent=r[1];dlg.querySelector('.card__who small').textContent=r[2]+' · '+r[3];dlg.querySelector('.dlg__q').textContent='”'+r[0]+'”'}
function openDlg(i,b){opener=b;fill(i);dlg.showModal()}
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.dlg__x'))dlg.close();const s=e.target.closest('[data-step]');if(s)fill(cur+ +s.dataset.step)});
dlg.addEventListener('keydown',e=>{if(e.key==='ArrowRight')fill(cur+1);if(e.key==='ArrowLeft')fill(cur-1)});
dlg.addEventListener('close',()=>{if(opener&&!opener.closest('[data-clone]'))opener.focus()});
})();
