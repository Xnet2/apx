// מתווך קבצים לאפליקציות שבנויות כדף אינטרנט (קפסיטור וכדומה): כל בקשה של הדף לקובץ מקומי
// נשלחת למריץ, והוא מחזיר את הקובץ מתוך האפליקציה. בקשות לאתרים אחרים עוברות כרגיל.
const SCOPE=new URL(self.registration.scope).pathname;let last='';
const LOCAL=/^(localhost|127\.0\.0\.1|appassets\.androidplatform\.net|.*\.local)$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const tokOf=p=>p.startsWith(SCOPE)?p.slice(SCOPE.length).split('/')[0]:'';
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),same=u.origin===self.location.origin;if(!same&&!LOCAL.test(u.hostname))return;if(u.protocol=='blob:')return;e.respondWith(answer(e,u,same))});
async function answer(e,u,same){
 const q=e.request;let tok=same?tokOf(u.pathname):'';
 if(!tok&&e.clientId){const c=await self.clients.get(e.clientId);if(c&&c.url)try{tok=tokOf(new URL(c.url).pathname)}catch(x){}}
 if(tok)last=tok;else tok=last;
 const path=same&&u.pathname.startsWith(SCOPE)?u.pathname.slice(SCOPE.length+tokOf(u.pathname).length)||'/':u.pathname;
 const headers={};q.headers.forEach((v,k)=>headers[k]=v);
 const pages=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>!new URL(c.url).pathname.startsWith(SCOPE));
 const r=await new Promise(ok=>{let n=pages.length;if(!n)ok(null);const t=setTimeout(()=>ok(null),60000);for(const p of pages){const ch=new MessageChannel();ch.port1.onmessage=m=>{if(m.data&&!m.data.none){clearTimeout(t);ok(m.data)}else if(!--n){clearTimeout(t);ok(null)}};
  p.postMessage({apxwv:1,tok,origin:same?'':u.origin,path:path+u.search,method:q.method,headers,main:q.mode=='navigate'},[ch.port2])}});
 if(!r)return new Response('לא נמצא',{status:404,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 const none=[101,204,205,304].includes(r.status);return new Response(none?null:r.body,{status:r.status,headers:r.headers})}
