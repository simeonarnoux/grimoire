const CACHE='grimoire-v3-r1';
const assets=['./','./style.css','./icons.js','./rules.js','./app.js','./group.js','./group-ui.js','./app.webmanifest','./sahelseyin.webp','./arcanes.webp','./equipement.webp','./icon-180.png','./icon-192.png','./icon-512.png','./DMSans_400Regular.woff','./DMSans_700Bold.woff','./CormorantGaramond_700Bold.woff'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(CACHE);
 await Promise.all(assets.map(async path=>{
  const res=await fetch(path,{cache:'reload',credentials:'same-origin'});
  if(!res.ok||res.type==='opaque') throw Error(path);
  if((path.endsWith('.html')||path==='./')&&!(await res.clone().text()).includes('Grimoire · Groupe')) throw Error('Accueil indisponible');
  await store.put(path,res)
 }));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('grimoire-v')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 let req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin)return;
 let path=u.pathname===new URL('./index.html',self.registration.scope).pathname?'./':assets.find(a=>new URL(a,self.registration.scope).pathname===u.pathname);
 if(!path)return;
 event.respondWith((async()=>{let cache=await caches.open(CACHE);return (await cache.match(path))||fetch(req)})())
})
