const C='polski-v7',A=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
// Сначала сеть, но если она не ответила за 3 секунды, а копия в кеше есть, показываем копию.
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
const net=fetch(q).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(q,c))}return r});
const cached=caches.match(q,{ignoreSearch:true}).then(r=>r||(q.mode==='navigate'?caches.match('index.html'):undefined));
e.respondWith(new Promise(res=>{let done=false;const go=r=>{if(!done&&r){done=true;res(r)}};
net.then(go,()=>cached.then(r=>{if(r)go(r);else if(!done){done=true;res(Response.error())}}));
setTimeout(()=>cached.then(go),3000)}))});
