/* Funcionamiento sin señal. Al subir una versión nueva de la app, cambiar el número V. */
const V='terr-1.6.5';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
const CDN=/^(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com)$/;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin&&!CDN.test(u.hostname))return;
  if(r.mode==='navigate'){
    /* Primero la red, sin usar la copia temporal del navegador (GitHub Pages la deja 10 min); si tarda más de 4 s o no hay señal, la copia guardada. */
    const red=fetch(u.href,{cache:'no-cache'}).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp))}return res});
    const limite=new Promise((_,no)=>setTimeout(no,4000));
    e.respondWith(Promise.race([red,limite]).catch(()=>caches.match('index.html').then(x=>x||red)));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>{
    const red=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);
    return hit||red;
  }));
});
