// דפדפן פנימי לאפליקציות שמגישות לעצמן את הקבצים (קפסיטור, WebViewAssetLoader וכדומה):
// הדף נטען בכתובת פנימית, וכל בקשה שלו עוברת דרך shouldInterceptRequest של האפליקציה, כמו באנדרואיד.
{const W=WebViewL.prototype,HOST=/^(localhost|127\.0\.0\.1|appassets\.androidplatform\.net|.*\.local)$/;const toks=new Map();let cur=null,seq=0;
 const scope=()=>new URL('_wv/',document.baseURI).href;
 let rdy=null;const ready=()=>rdy||(rdy=(async()=>{if(!navigator.serviceWorker||window.__apxNoSW)throw new Error('אין תמיכה');const g=await navigator.serviceWorker.register('wvsw.js',{scope:'_wv/',updateViaCache:'none'});
  for(const s of[g.installing,g.waiting])if(s&&s.state!='activated')await new Promise(ok=>{const f=()=>{if(s.state=='activated'||s.state=='redundant')ok()};s.addEventListener('statechange',f);f()});return g})());
 // בקשה מהדף: קוראים לאפליקציה וממירים את התשובה שלה
 const headerMap=h=>{const m=new(LIB['Ljava/util/HashMap;'])();m.$init();for(const k in h||{})m.put(k,h[k]);return m};
 const MIME={html:'text/html',htm:'text/html',css:'text/css',js:'text/javascript',mjs:'text/javascript',json:'application/json',map:'application/json',webmanifest:'application/manifest+json',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',gif:'image/gif',webp:'image/webp',avif:'image/avif',svg:'image/svg+xml',ico:'image/x-icon',bmp:'image/bmp',woff:'font/woff',woff2:'font/woff2',ttf:'font/ttf',otf:'font/otf',mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',mp4:'video/mp4',webm:'video/webm',wasm:'application/wasm',txt:'text/plain',xml:'text/xml',pdf:'application/pdf',zip:'application/zip'};
 const guess=n=>MIME[(/\.(\w+)(?:[?#].*)?$/.exec(txt(n))||[])[1]?.toLowerCase()]||null;
 const UC=LIB['Ljava/net/URLConnection;'];if(UC)Object.assign(UC,{guessContentTypeFromName:guess,guessContentTypeFromStream:()=>null,getFileNameMap:()=>({getContentTypeFor:guess})});
 const request=(url,q)=>({$cn:'Landroid/webkit/WebResourceRequest;',getUrl:()=>UriL.parse(url),isForMainFrame:()=>!!q.main,isRedirect:()=>false,hasGesture:()=>false,getMethod:()=>q.method||'GET',getRequestHeaders:()=>headerMap(q.headers)});
 const arr=(t,n)=>{const a=new Array(n).fill(0);a.$t=t;return a};
 const readAll=s=>{if(s instanceof InS&&!s.$app)return Uint8Array.from(s.readAll());const parts=[];let n=0;for(;;){const b=arr('B',65536);const k=vm.call(s,'read',[b,0,65536]);if(k<0||k===0&&!b.length)break;if(k>0){parts.push(Uint8Array.from(k==b.length?b:b.slice(0,k)));n+=k}else break}try{vm.call(s,'close')}catch(e){}const o=new Uint8Array(n);let p=0;for(const x of parts){o.set(x,p);p+=x.length}return o};
 W.intercept=function(url,q){if(!this.client)return null;let r=vm.call(this.client,'shouldInterceptRequest',[this.$J,request(url,q)]);if(!r)return null;r=r.$b||r;
  const mime=(r.mime&&r.mime!='application/octet-stream'?r.mime:guess(new URL(url).pathname))||r.mime||'application/octet-stream',headers={};if(r.headers){const it=vm.call(vm.call(r.headers,'entrySet'),'iterator');while(vm.call(it,'hasNext')){const e=vm.call(it,'next'),k=txt(vm.call(e,'getKey')),v=vm.call(e,'getValue');if(v!=null&&!/^content-(length|encoding|type)$/i.test(k))headers[k]=txt(v)}}
  headers['Content-Type']=mime+(r.enc&&!/charset/.test(mime)&&/^text|javascript|json|xml/.test(mime)?'; charset='+r.enc:'');
  let body=r.data?readAll(r.data):new Uint8Array(0);
  if(q.main&&/html/.test(mime)){const t=new TextDecoder().decode(body),i=/<head[^>]*>/i.exec(t),s=this.bridgeScript();body=new TextEncoder().encode(i?t.slice(0,i.index+i[0].length)+s+t.slice(i.index+i[0].length):s+t)}
  return{status:r.status||200,headers,body:body.buffer}};
 W.bridgeScript=function(){const id=this.bid;return'<script>window.__apxTok='+JSON.stringify(this.tok||'')+';'+Object.keys(this.js).map(n=>'window['+JSON.stringify(n)+']=parent.__apxBridge('+JSON.stringify(n)+','+id+');').join('')+
  'addEventListener("error",function(e){if(e.message)parent.__apxWVlog(e.message+" ("+(e.filename||"").split("/").pop()+":"+e.lineno+")")});addEventListener("unhandledrejection",function(e){parent.__apxWVlog(String(e.reason&&(e.reason.stack||e.reason.message)||e.reason))});'+
  // אחסון נפרד לכל אפליקציה, כדי שאפליקציה לא תדרוס את מה ששמרה אחרת
  (this.tok?'('+STORE+')('+JSON.stringify('wv:'+host.P.pkgName+':')+');':'')+
  // הנתיב שהדף רואה הוא הנתיב שלו באפליקציה, בלי התחילית הפנימית
  (this.tok?'(function(){var p=location.pathname,i=p.indexOf('+JSON.stringify('/'+this.tok)+');if(i>=0)history.replaceState(history.state,"",(p.slice(i+'+(this.tok.length+1)+')||"/")+location.search+location.hash)})();':'')+'document.currentScript.remove()</script><style>::-webkit-scrollbar{display:none}</style>'};
 const STORE=function(pre){['localStorage','sessionStorage'].forEach(function(nm){var L;try{L=window[nm]}catch(e){return}
  var ks=function(){return Object.keys(L).filter(function(k){return k.indexOf(pre)===0}).map(function(k){return k.slice(pre.length)})};
  var api={getItem:function(k){return L.getItem(pre+k)},setItem:function(k,v){L.setItem(pre+k,v)},removeItem:function(k){L.removeItem(pre+k)},clear:function(){ks().forEach(function(k){L.removeItem(pre+k)})},key:function(i){var a=ks();return i<a.length?a[i]:null}};
  var P=new Proxy({},{get:function(t,k){if(k==='length')return ks().length;if(typeof k!=='string')return t[k];if(api[k])return api[k];var v=L.getItem(pre+k);return v===null?undefined:v},set:function(t,k,v){L.setItem(pre+k,v);return true},has:function(t,k){return k in api||L.getItem(pre+String(k))!==null},deleteProperty:function(t,k){L.removeItem(pre+k);return true},ownKeys:ks,getOwnPropertyDescriptor:function(t,k){var v=L.getItem(pre+String(k));return v===null?undefined:{value:v,writable:true,enumerable:true,configurable:true}}});
  Object.defineProperty(window,nm,{configurable:true,get:function(){return P}})})}.toString();
 window.__apxWVlog=m=>host.log('W','WebView',m);
 navigator.serviceWorker&&navigator.serviceWorker.addEventListener('message',e=>{const q=e.data;if(!q||!q.apxwv)return;const port=e.ports[0],w=q.tok?toks.get(q.tok):cur;if(!w){port.postMessage({none:1});return}
  let r=null;const go=()=>{r=w.intercept((q.origin||w.vorigin)+q.path,q)};if(q.main)vm.safe(go);else try{go()}catch(x){host.log('E','WebView',q.path+': '+(x.message||host.errText&&host.errText(x)||x))}if(r)port.postMessage(r,[r.body]);else port.postMessage({status:404,headers:{'Content-Type':'text/plain'},body:new ArrayBuffer(0)})});
 const olu=W.loadUrl;
 W.loadUrl=function(u,h){const s=txt(u);let U=null;if(/^https?:/i.test(s))try{U=new URL(s)}catch(e){}
  if(!U||!this.client||!vm.hasOwn(this.client,'shouldInterceptRequest'))return olu.call(this,u);
  if(!HOST.test(U.hostname)){let r=null;try{r=vm.call(this.client,'shouldInterceptRequest',[this.$J,request(s,{main:true})])}catch(e){}if(!r)return olu.call(this,u)}
  this.url_=s;this.hist.push(s);this.vorigin=U.origin;this.virt(U)};
 W.virt=function(U){this.bid=this.bid||++vm.ids;window.__apxWV=window.__apxWV||{};window.__apxWV[this.bid]=this;if(this.tok)toks.delete(this.tok);this.tries=(this.tries||0)+1;const tok=this.tok='w'+Date.now().toString(36)+(++seq);toks.set(tok,this);cur=this;const v=vm;
  ready().then(()=>true,()=>false).then(sw=>{if(vm!==v||this.tok!==tok)return;this.cb('onPageStarted',[this.$J,this.url_,null]);this.fr.removeAttribute('srcdoc');
   if(sw)this.fr.src=scope()+tok+U.pathname+U.search+U.hash;else{this.fr.onload=null;this.fr.src='about:blank';const go=n=>{if(vm!==v||this.tok!==tok)return;if(!this.fr.contentDocument){if(n)setTimeout(()=>go(n-1),50);return}on();this.inline(U)};setTimeout(()=>go(100),30)}
   const on=()=>{
   this.fr.onload=()=>{let ok=false;try{ok=!!this.fr.contentWindow.__apxTok}catch(e){ok=true}if(ok)this.tries=0;
    // רענון שהדף עשה לעצמו יוצא מהכתובת הפנימית: טוענים אותו שוב דרך המתווך
    if(!ok&&this.tries<3){this.virt(new URL(this.url_));return}
    this.cb('onPageFinished',[this.$J,this.url_]);if(this.chrome){vm.safe(()=>vm.call(this.chrome,'onProgressChanged',[this.$J,100]))}}};if(sw)on()}).catch(e=>host.log('E','WebView','הדף לא נטען: '+e.message))};
 // הרשאות של הדף: מיקום, מצלמה, מיקרופון ומסך מלא (הדפדפן עצמו שואל את המשתמש)
 const oset=W.getSettings;W.getSettings=function(){if(!this.permsSet){this.permsSet=true;this.fr.allow='geolocation; autoplay; fullscreen; clipboard-read; clipboard-write; microphone; camera; accelerometer; gyroscope; screen-wake-lock; encrypted-media';this.fr.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-downloads')}return oset.call(this)};
 def('android.webkit.WebResourceResponse',class extends JObject{$init(m,e,a,b,h,d){this.mime=m==null?null:txt(m);this.enc=e==null?null:txt(e);if(typeof a=='number'){this.status=a;this.reason=b;this.headers=h;this.data=d}else this.data=a}
  getMimeType(){return this.mime}getEncoding(){return this.enc}getData(){return this.data||null}getStatusCode(){return this.status||200}getReasonPhrase(){return this.reason||'OK'}getResponseHeaders(){return this.headers||null}setData(d){this.data=d}setMimeType(m){this.mime=txt(m)}setEncoding(e){this.enc=txt(e)}setResponseHeaders(h){this.headers=h}setStatusCodeAndReasonPhrase(s,r){this.status=s;this.reason=r}});
 LIB['Landroid/webkit/WebView;'].getCurrentWebViewPackage=()=>{const v=(/Chrom\w*\/([\d.]+)/.exec(navigator.userAgent)||[0,'120.0.0.0'])[1];return{$cn:'Landroid/content/pm/PackageInfo;',packageName:'com.google.android.webview',versionName:v,versionCode:parseInt(v)*1e5,getLongVersionCode:()=>parseInt(v)*1e5}};
 const SWC={$cn:'Landroid/webkit/ServiceWorkerController;',setServiceWorkerClient(){},getServiceWorkerWebSettings:()=>({setAllowContentAccess(){},setAllowFileAccess(){},setBlockNetworkLoads(){},setCacheMode(){},getAllowContentAccess:()=>true,getAllowFileAccess:()=>true,getBlockNetworkLoads:()=>false,getCacheMode:()=>-1})};
 def('android.webkit.ServiceWorkerController',{getInstance:()=>SWC});def('android.webkit.ServiceWorkerClient',class extends JObject{shouldInterceptRequest(){return null}});
 const b0=LIB['Landroid/webkit/WebViewClient;'].prototype;Object.assign(b0,{shouldInterceptRequest(){return null},onLoadResource(){},onPageCommitVisible(){},onReceivedHttpError(){},onReceivedSslError(){},onRenderProcessGone(){return false},doUpdateVisitedHistory(){},onShowFileChooser(){return false},onPermissionRequest(){},onGeolocationPermissionsShowPrompt(){},onConsoleMessage(){return false},onJsAlert(){return false},onJsConfirm(){return false},onJsPrompt(){return false},onShowCustomView(){},onHideCustomView(){},getDefaultVideoPoster(){return null}});

 // עוגיות ברמת ג'אווה, וכלים שאפליקציות כאלה מגדירות בעלייה
 class JCookies extends JObject{$init(st,p){this.st=st;this.p=p;this.c=[]}getCookieStore(){const s=this;return{add(u,c){s.c.push(c)},get:()=>listOf(s.c.slice()),getCookies:()=>listOf(s.c.slice()),getURIs:()=>listOf([]),remove:()=>false,removeAll(){const n=s.c.length;s.c=[];return n>0}}}setCookiePolicy(p){this.p=p}get(){const m=new(LIB['Ljava/util/HashMap;'])();m.$init();return m}put(){}
  static getDefault(){return JCookies.d||null}static setDefault(d){JCookies.d=d}}
 def(['java.net.CookieManager','java.net.CookieHandler'],JCookies);def('java.net.CookiePolicy',{ACCEPT_ALL:{shouldAccept:()=>true},ACCEPT_NONE:{shouldAccept:()=>false},ACCEPT_ORIGINAL_SERVER:{shouldAccept:()=>true}});
 const CM=LIB['Landroid/webkit/CookieManager;'],cm=CM.getInstance(),jar=new Map(),okey=u=>{try{return new URL(txt(u)).hostname}catch(e){return txt(u)}},yes=c=>c&&setTimeout(()=>vm.safe(()=>vm.call(c,'onReceiveValue',[true])));
 Object.assign(cm,{$cn:'Landroid/webkit/CookieManager;',getCookie:u=>{const m=jar.get(okey(u));return m&&m.size?[...m].map(([k,v])=>k+'='+v).join('; '):null},setCookie(u,v,cb){const h=okey(u),m=jar.get(h)||new Map(),x=txt(v).split(';')[0],i=x.indexOf('=');if(i>0)m.set(x.slice(0,i).trim(),x.slice(i+1).trim());jar.set(h,m);yes(cb)},hasCookies:()=>jar.size>0,removeAllCookies(c){jar.clear();yes(c)},removeAllCookie(){jar.clear()},removeSessionCookies(c){yes(c)},removeSessionCookie(){},removeExpiredCookie(){},acceptCookie:()=>true,acceptThirdPartyCookies:()=>true,flush(){}});CM.getInstance=()=>cm;
 WebViewL.prototype.getWebViewClassLoader=function(){return null};
}
