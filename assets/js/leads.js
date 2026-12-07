/* Gemensamt datalager för offertförfrågningar.
   Prototyp: sparar i localStorage i besökarens webbläsare.
   Före lansering byts save()/all() mot ett riktigt API (t.ex. Supabase eller Formspree) – samma format. */
window.MJCLeads=(()=>{
  const KEY='mjc_leads_v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}};
  const write=a=>{try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
  const uid=()=>'L'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  return {
    KEY,
    /* lead: {name, phone, email, service:'bygg'|'fog'|'entreprenad'|'annat', city, message, rot:boolean, source:'popup'|'startsida'|'kontakt'} */
    save(lead){const a=read();const l={id:uid(),created:new Date().toISOString(),status:'ny',notes:[],...lead};a.unshift(l);write(a);return l;},
    all:read,
    update(id,patch){const a=read();const i=a.findIndex(x=>x.id===id);if(i>-1){a[i]={...a[i],...patch};write(a);return a[i];}},
    remove(id){write(read().filter(x=>x.id!==id));},
    replaceAll:write
  };
})();
