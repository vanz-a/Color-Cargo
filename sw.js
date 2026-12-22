// Keep the legacy prefix so upgrades retire this game's old caches only.
const CACHE='color-cargo-1.2.2';
const ASSETS=[
  './',
  './index.html',
  './style.css?v=1.2.2',
  './terminal.css?v=1.2.2',
  './src/terminal.js?v=1.2.0',
  './src/app.js?v=1.2.2',
  './src/engine.js?v=1.2.0',
  './src/levels.js?v=1.2.0',
  './src/appearance.js?v=1.2.0',
  './src/vehicle-art.js?v=1.2.0',
  './src/dispatch-animation.js?v=1.2.0',
  './src/monetization.js',
  './src/progression.js?v=1.2.0',
  './src/save-protection.js?v=1.2.0',
  './manifest.webmanifest?v=1.2.2',
  './icons/chroma-depot-64.png?v=1.2.2',
  './icons/chroma-depot-180.png?v=1.2.2',
  './icons/chroma-depot-192.png?v=1.2.2',
  './icons/chroma-depot-512.png?v=1.2.2',
  './icons/chroma-depot-maskable-512.png?v=1.2.2'
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 // Avoid installing a previously cached HTML shell alongside the new icons.
 await cache.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('color-cargo-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 event.respondWith((async()=>{
  const page=req.mode==='navigate';
  const storage=caches.open(CACHE).catch(()=>null);
  try{
   const res=await fetch(req,page?{cache:'no-cache'}:{});
   if(res.ok){
    const copy=res.clone();
    event.waitUntil(storage.then(cache=>cache?.put(req,copy)).catch(()=>{}));
   }
   return res;
  }catch{
   const cache=await storage;
   if(!cache)return Response.error();
   return await cache.match(req)||(page&&await cache.match('./'))||Response.error();
  }
 })());
});
