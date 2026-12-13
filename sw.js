const V='adhkari-v1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)).catch(()=>{}));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(
    ks.filter(k=>k.indexOf('adhkari-')===0&&k!==V).map(k=>caches.delete(k))
  )).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  const u=new URL(req.url);
  if(u.origin!==location.origin)return;
  e.respondWith(
    caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{
      const cp=res.clone();
      caches.open(V).then(c=>c.put(req,cp)).catch(()=>{});
      return res;
    }).catch(()=>caches.match('./index.html')))
  );
});
