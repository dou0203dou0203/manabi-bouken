// まなびの ぼうけん: ネットがなくても動くための仕組み
const V='manabi-hint10';
const VC='manabi-voice-v2'; // 録音の声（アプリを更新しても消さない。v1の分もv2から使うので残す）
const VP2='manabi-p2'; // 第2部の もんだい（アプリを更新しても消さない）
const VKEEP=['manabi-voice-v1',VC,'manabi-fonts',VP2];
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&VKEEP.indexOf(k)<0).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function timeout(ms){return new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),ms))}
let vvQ=Promise.resolve();
function cacheVoice(d){if(!d||!d.base||!Array.isArray(d.p))return Promise.resolve();
 const list=['index.json'].concat(d.p).map(n=>new URL(d.base+n,self.registration.scope).href);
 vvQ=vvQ.then(()=>caches.open(VC).then(c=>list.reduce((pr,u)=>pr.then(()=>caches.match(u).then(m=>m||fetch(u).then(res=>{if(res&&res.ok)return c.put(u,res)}).catch(()=>{}))),Promise.resolve()))).catch(()=>{});return vvQ}
self.addEventListener('message',e=>{const d=e.data;if(d&&d.t==='vv'){const p=cacheVoice(d);if(e.waitUntil)e.waitUntil(p)}});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(r.mode==='navigate'){e.respondWith(Promise.race([fetch(r),timeout(4000)]).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put('index.html',cp))}return res}).catch(()=>caches.match('index.html',{ignoreSearch:true})));return}
 if(u.origin===location.origin&&u.pathname.indexOf('/voice/')>=0){e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(VC).then(c=>c.put(r,cp))}return res})));return}
 /* 第2部の もんだい（p2/）は 新しいものを 先に。ネットがないときは しまってある分 */
 if(u.origin===location.origin&&u.pathname.indexOf('/p2/')>=0){e.respondWith(Promise.race([fetch(r),timeout(5000)]).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(VP2).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r,{ignoreSearch:true})));return}
 if(u.origin===location.origin){e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})));return}
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.open('manabi-fonts').then(c=>c.match(r).then(m=>{const net=Promise.race([fetch(r),timeout(3000)]).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>m||Response.error());return m||net})))}
});
