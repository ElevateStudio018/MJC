/* Gemensamt datalager för projekt (referensjobb).
   Prototyp: sparar i localStorage i den aktuella webbläsaren, så det som läggs till i admin
   syns bara i samma webbläsare. Före lansering byts read()/write() mot ett riktigt API
   (t.ex. Supabase-tabell + Storage för bilder) – samma format.
   Projekt: {id, created, updated, title, city, category:'bygg'|'fog'|'entreprenad',
             description, imageDataUrl, published:boolean} */
window.MJCProjects=(()=>{
  const KEY='mjc_projects_v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return []}};
  const write=a=>{localStorage.setItem(KEY,JSON.stringify(a));};
  const uid=()=>'P'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  return {
    KEY,
    all:read,
    published(){return read().filter(p=>p.published);},
    get(id){return read().find(p=>p.id===id);},
    save(p){const a=read();const now=new Date().toISOString();const x={id:uid(),created:now,updated:now,title:'',city:'',category:'bygg',description:'',imageDataUrl:'',published:false,...p};a.unshift(x);write(a);return x;},
    update(id,patch){const a=read();const i=a.findIndex(x=>x.id===id);if(i>-1){a[i]={...a[i],...patch,updated:new Date().toISOString()};write(a);return a[i];}},
    remove(id){write(read().filter(x=>x.id!==id));},
    replaceAll:write
  };
})();
