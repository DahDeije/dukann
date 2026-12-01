// يحفظ التطبيق في الهاتف ليعمل بدون إنترنت، ويجلب التحديثات عند توفر الاتصال
const C='dukkan-v3';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const net=fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}return r;});
  // إذا كان الإنترنت ضعيفاً: افتح النسخة المحفوظة بعد 3 ثوانٍ بدل الانتظار
  const cached=new Promise(res=>setTimeout(()=>caches.match(e.request).then(res),3000));
  e.respondWith(Promise.race([net.catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))),
    cached.then(r=>r||net)]).then(r=>r||caches.match('index.html')));
});
