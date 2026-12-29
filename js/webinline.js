// דרך שנייה לדפדפן הפנימי, כשהדפדפן לא מאפשר מתווך קבצים (Service Worker):
// הדף נבנה ישירות מהקבצים שבזיכרון, וכל הפניה לקובץ מקומי מוחלפת בכתובת זמנית (blob).
{const W=WebViewL.prototype,dec=b=>new TextDecoder().decode(b);
 const LOCAL=/^(localhost|127\.0\.0\.1|appassets\.androidplatform\.net|.*\.local)$/;
 const isLocal=(w,u)=>/^https?:$/.test(u.protocol)&&(u.origin==w.vorigin||u.origin==location.origin||LOCAL.test(u.hostname));
 const abs=(w,s,base)=>{try{const u=new URL(s,base);if(!isLocal(w,u))return null;return(u.origin==location.origin?w.vorigin:u.origin)+u.pathname+u.search}catch(e){return null}};
 W.localFile=function(url,q){try{return this.intercept(url,q||{method:'GET',headers:{}})}catch(x){host.log('E','WebView',url+': '+(x.message||x));return null}};
 // כתובת זמנית לקובץ; בקובצי עיצוב מחליפים גם את ההפניות שבתוכם
 W.blobFor=function(url){const m=this.blobs||(this.blobs=new Map());if(m.has(url))return m.get(url);m.set(url,null);const r=this.localFile(url);if(!r||r.status>=400)return null;let body=r.body;const t=r.headers['Content-Type']||'';
  if(/text\/css/.test(t))body=this.css(dec(body),url);const b=URL.createObjectURL(new Blob([body],{type:t}));m.set(url,b);return b};
 W.css=function(s,base){const f=x=>{const a=abs(this,x,base);return a&&this.blobFor(a)||x};return s.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g,(m,q,x)=>/^(data|blob):|^#/.test(x)?m:'url("'+f(x.trim())+'")').replace(/(@import\s+)(['"])([^'"]+)\2/g,(m,a,q,x)=>a+'"'+f(x)+'"')};
 // מודולים: הפניות יחסיות הופכות לכתובות מלאות, ומפת ייבוא מפנה כל כתובת לקובץ שלה
 W.modules=function(start,map,src){const go=(code,base)=>{const need=[],full=x=>{const a=/^(\.{0,2}\/|https?:)/.test(x)?abs(this,x,base):null;if(a)need.push(a);return a||x};
   code=code.replace(/(\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(["'])([^"'\n]+)\2/g,(m,a,q,x)=>a+q+full(x)+q).replace(/\bimport\.meta\.url\b/g,JSON.stringify(base));need.forEach(load);return code};
  const load=u=>{if(u in map)return;map[u]='';const r=this.localFile(u);if(!r||r.status>=400){delete map[u];return}const c=go(dec(r.body),u);map[u]=URL.createObjectURL(new Blob([c],{type:'text/javascript'}))};
  if(src!=null)return go(src,start);load(start);return map[start]};
 // הקוד שרץ בתוך הדף לפני הכול: מפנה בקשות של הדף לקבצים שבזיכרון
 const PAGE=function(id){var A=parent.__apxInline,w=window,m=function(u){return A.url(id,String(u),location.href)};
  var F=w.fetch;w.fetch=function(i,o){var u=i&&i.url||String(i),h={};if(!A.local(id,u,location.href))return F.apply(w,arguments);try{new Headers(o&&o.headers||i&&i.headers||{}).forEach(function(v,k){h[k]=v})}catch(e){}
   var r=A.get(id,u,location.href,(o&&o.method||i&&i.method||'GET').toUpperCase(),h);return Promise.resolve(r?new Response([204,304].indexOf(r.status)<0?r.body:null,{status:r.status,headers:r.headers}):new Response('',{status:404}))};
  var X=XMLHttpRequest.prototype,xo=X.open;X.open=function(me,u){var a=[].slice.call(arguments),b=m(u);if(b){a[0]='GET';a[1]=b}return xo.apply(this,a)};
  var fix=function(C,p){var P=C&&C.prototype,d=P&&Object.getOwnPropertyDescriptor(P,p);if(d&&d.set)Object.defineProperty(P,p,{configurable:true,enumerable:true,get:d.get,set:function(v){d.set.call(this,m(v)||v)}})};
  [[w.HTMLImageElement,'src'],[w.HTMLScriptElement,'src'],[w.HTMLMediaElement,'src'],[w.HTMLSourceElement,'src'],[w.HTMLIFrameElement,'src'],[w.HTMLLinkElement,'href']].forEach(function(x){fix(x[0],x[1])});
  var sa=Element.prototype.setAttribute,at=function(e,n){return n=='src'||n=='href'&&(e.tagName=='LINK'||e.tagName=='image')};Element.prototype.setAttribute=function(n,v){return sa.call(this,n,at(this,n)&&m(v)||v)};
  var one=function(e){['src','href'].forEach(function(n){var v=e.getAttribute&&e.getAttribute(n);if(v&&at(e,n)&&!/^(blob|data):/.test(v)){var b=m(v);if(b)sa.call(e,n,b)}})};
  new MutationObserver(function(l){l.forEach(function(r){r.addedNodes.forEach(function(n){if(n.nodeType==1){one(n);n.querySelectorAll('[src],link[href]').forEach(one)}})})}).observe(document,{childList:true,subtree:true});
  if(w.Worker){var O=w.Worker;w.Worker=function(u,o){return new O(m(u)||u,o)};w.Worker.prototype=O.prototype}}.toString();
 const wv=id=>window.__apxWV&&window.__apxWV[id];
 window.__apxInline={local:(id,u,b)=>!!abs(wv(id),u,b),url:(id,u,b)=>{if(/^(blob|data|javascript):/i.test(u)||!u)return null;const w=wv(id),a=abs(w,u,b);return a?w.blobFor(a):null},get:(id,u,b,method,headers)=>{const w=wv(id);return w.localFile(abs(w,u,b),{method,headers})}};
 W.inline=function(U){let r=null;vm.safe(()=>{r=this.intercept(U.href,{main:true,method:'GET',headers:{accept:'text/html'}})});if(!r)return false;const base=U.href;if(this.blobs)for(const b of this.blobs.values())b&&URL.revokeObjectURL(b);this.blobs=new Map();
  const d=new DOMParser().parseFromString(dec(r.body),'text/html');d.querySelectorAll('meta[http-equiv]').forEach(m=>{if(/content-security-policy/i.test(m.httpEquiv))m.remove()});
  const map={},rep=(e,n)=>{const a=abs(this,e.getAttribute(n),base),b=a&&this.blobFor(a);if(b)e.setAttribute(n,b);e.removeAttribute('integrity')};
  d.querySelectorAll('[src]').forEach(e=>{if(e.tagName=='SCRIPT'&&e.type=='module'){const a=abs(this,e.getAttribute('src'),base),b=a&&this.modules(a,map);if(b){e.setAttribute('src',b);e.removeAttribute('integrity')}}else rep(e,'src')});
  d.querySelectorAll('script[type=module]:not([src])').forEach(e=>{e.textContent=this.modules(base,map,e.textContent)});
  d.querySelectorAll('link[href]').forEach(e=>{/modulepreload|preload|prefetch/.test(e.rel)?e.remove():rep(e,'href')});d.querySelectorAll('style').forEach(e=>{e.textContent=this.css(e.textContent,base)});
  const boot='<script>history.replaceState(null,"",'+JSON.stringify(U.pathname+U.search+U.hash).replace(/</g,'\\u003c')+');('+PAGE+')('+this.bid+');document.currentScript.remove()</'+'script>'+(Object.keys(map).length?'<script type="importmap">'+JSON.stringify({imports:map})+'</'+'script>':'');
  const h=d.head.innerHTML;d.head.innerHTML='';const all='<!DOCTYPE html>'+d.documentElement.outerHTML.replace(/<head([^>]*)>/i,(m,a)=>'<head'+a+'>'+boot+h);
  const fr=this.fr,doc=fr.contentDocument;doc.open();doc.write(all);doc.close();return true};
}
