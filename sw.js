const CACHE="bank-v3";
const CORE=["./index.html","./manifest.json","./icon-192.png","./icon-512.png","./badge-96.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("bank-")&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// network first, cache only when offline
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("./index.html"):Response.error()))));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const go=e.notification.data&&e.notification.data.go;
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{
    if(l.length){if(go)l[0].postMessage({go});return l[0].focus()}
    return self.clients.openWindow("./index.html");
  }));
});
