// Lagrer appen og sette videoer på telefonen, så alt virker raskt og uten nett.
// Øk nummeret i APP når du endrer en av filene i FILER (plan.json, bilder og videoer trenger ikke det).
const APP='app-v7', VID='video-v1', FILER=['./','index.html','admin.html','felles.js','stil.css','plan.json','manifest.webmanifest','ikon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(APP).then(c=>c.addAll(FILER.map(f=>new Request(f,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==APP&&x!==VID).map(x=>caches.delete(x)))).then(()=>clients.claim())));
async function video(req){
  const c=await caches.open(VID);let r=await c.match(req.url);
  if(!r){r=await fetch(req.url);if(r.status!==200)return r;try{await c.put(req.url,r.clone())}catch(e){}}
  const m=/bytes=(\d*)-(\d*)/.exec(req.headers.get('range')||'');if(!m)return r;
  // iPhone krever delvise svar (206) for video
  const b=await r.blob(),fra=m[1]?+m[1]:b.size-+m[2],til=m[1]&&m[2]?Math.min(+m[2],b.size-1):b.size-1;
  return new Response(b.slice(fra,til+1),{status:206,headers:{'Content-Type':r.headers.get('Content-Type')||'video/mp4','Content-Range':`bytes ${fra}-${til}/${b.size}`,'Content-Length':String(til-fra+1),'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/videos/')||u.pathname.includes('/bilder/'))return e.respondWith(video(e.request));
  if(u.pathname.endsWith('plan.json'))return e.respondWith(fetch(e.request).then(async r=>{if(r.ok){const k=r.clone();await(await caches.open(APP)).put('plan.json',k)}return r}).catch(()=>caches.match('plan.json')));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
});
