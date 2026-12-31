const C='aleppo-nav-v3',T='aleppo-tiles-v2',MAX=300;
async function trim(c){const k=await c.keys();for(let i=0;i<k.length-MAX;i++)await c.delete(k[i])}
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png','https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==T).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 const isTile=/tile\.openstreetmap\.org|arcgisonline\.com|opentopomap\.org/.test(u.host);
 const isShell=u.origin===location.origin||/unpkg\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host);
 if(!isTile&&!isShell)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const copy=res.clone();caches.open(C).then(c=>c.put(r,copy))}return res}).catch(async()=>(await caches.match(r,{ignoreSearch:true}))||caches.match('./index.html')));return}
 e.respondWith(caches.open(isTile?T:C).then(async c=>{
  const hit=await c.match(r);
  const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone()).then(()=>isTile&&trim(c)).catch(()=>{});return res}).catch(()=>hit);
  return hit||net;
 }));
});