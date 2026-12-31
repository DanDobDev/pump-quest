/* getHero(z,style,gear,look,coarseness) -> {meta,buf}: from this phone's own store if he was built before, otherwise built in the background and then stored.
   VERSION must change whenever the sculpting changes, or old bodies come back. */
const Load=(()=>{
const VERSION='1',KEEP=6;let db,worker,n=0;const wait=new Map();
const open=()=>db||(db=new Promise((ok,no)=>{const r=indexedDB.open('hero-meshes',1);r.onupgradeneeded=()=>r.result.createObjectStore('m');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const ask=(mode,f)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction('m',mode),r=f(t.objectStore('m'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)}));
const build=args=>new Promise((ok,no)=>{
  if(!worker){worker=new Worker('worker.js');worker.onmessage=e=>{const w=wait.get(e.data.id);wait.delete(e.data.id);e.data.error?w[1](Error(e.data.error)):w[0](e.data)};worker.onerror=e=>{for(const w of wait.values())w[1](Error(e.message));wait.clear();worker=null}}
  wait.set(++n,[ok,no]);worker.postMessage({id:n,args})});
async function getHero(...args){
  const key=VERSION+JSON.stringify(args);
  try{const h=await ask('readonly',s=>s.get(key));if(h)return{...h,stored:true}}catch{} /* no storage, e.g. private browsing: just build */
  const{meta,buf,ms}=await build(args),h={meta,buf,at:Date.now()};
  ask('readwrite',s=>s.put(h,key)).then(tidy).catch(()=>{});
  return{...h,ms}}
/* keep only the newest few */
const tidy=async()=>{const k=await ask('readonly',s=>s.getAllKeys()),v=await ask('readonly',s=>s.getAll());const old=k.map((q,i)=>[v[i].at,q]).sort((a,b)=>b[0]-a[0]).slice(KEEP);if(old.length)await ask('readwrite',s=>{let r;for(const[,q]of old)r=s.delete(q);return r})};
return{getHero}})();
