const C='sofa-so-good-v4';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>{if(r.ok)return c.put(f,r)})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
function refresh(){return fetch('./index.html',{cache:'no-store'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>{c.put('./index.html',cp.clone());c.put('./',cp)})}return r})}
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET')return;
  const isPage=req.mode==='navigate'||/\/(index\.html)?$/.test(new URL(req.url).pathname);
  if(isPage){
    // Always open the saved copy instantly (works offline); grab any newer version in the background for next launch.
    e.respondWith(caches.match('./index.html').then(hit=>hit||caches.match('./')).then(hit=>{
      const net=refresh().catch(()=>null);
      if(hit){e.waitUntil(net);return hit}
      return net.then(r=>r||new Response('<h1 style="font-family:sans-serif">Open once while online to install.</h1>',{headers:{'Content-Type':'text/html'}}));
    }));
    return;
  }
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(r=>r||fetch(req).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res})));
});
