// OkHttp דרך הרשת של הדפדפן.
// OkHttp פותח חיבור Socket בעצמו, ובדפדפן אי אפשר. מחליפים רק את השלב שמתחבר ושולח (ConnectInterceptor),
// כך שכל שאר השלבים של האפליקציה (כותרות, התחברות, מטמון) רצים כרגיל.
// עובד ישירות מול שדות ובנאים, כי בגרסאות מכווצות (R8) רוב הפונקציות של OkHttp נמחקות או משנות חתימה.
{
 const J=(o,n,...a)=>vm.call(o,n,a);
 const cls=n=>{const c=vm.cls(n);if(c)vm.clinit(n);return c};
 const F=(o,n)=>{o=o&&(o.$app||o);if(!o)return null;const v=o.f?o.f[n]:o[n];return v===undefined?null:v};
 const mk=n=>{const o=vm.mk2(n);return o.$app||o};
 const ctor=(n,args)=>{const c=cls(n);if(!c)return null;const m=Object.values(c.m).find(m=>m.name=='<init>'&&m.params.length==args.length);if(!m)return null;const o=mk(n);vm.callM(m,[o,...args]);return o};
 const call=(o,n,sig,args)=>{const c=(o.$app||o).$c;for(let x=c;x;x=vm.cls(x.sup)){const m=x.m[n+sig];if(m&&m.cf)return vm.callM(m,[o.$app||o,...args])}return J(o,n,...args)};
 const jstr=a=>{a.$t='Ljava/lang/String;';return a};
 const javaBytes=u=>{const a=Array.from(u,b=>b<<24>>24);a.$t='B';return a};
 const newBuffer=()=>{const b=mk('Lokio/Buffer;');const c=vm.cls('Lokio/Buffer;');const m=Object.values(c.m).find(m=>m.name=='<init>'&&!m.params.length);if(m)vm.callM(m,[b]);return b};
 // בקשה מסונכרנת: XHR עם קריאת בייטים גולמיים
 const send=(method,url,hdrs,body)=>{const x=new XMLHttpRequest();x.open(method,url,false);x.overrideMimeType('text/plain; charset=x-user-defined');
  for(const[k,v]of hdrs){if(!/^(user-agent|host|connection|content-length|accept-encoding|cookie|cookie2|date|expect|keep-alive|te|trailer|transfer-encoding|upgrade|via|origin|referer)$/i.test(k))try{x.setRequestHeader(k,v)}catch(e){}}
  x.send(body&&body.length?body:null);const t=x.responseText||'';const b=new Uint8Array(t.length);for(let i=0;i<t.length;i++)b[i]=t.charCodeAt(i)&255;
  const rh=[];for(const line of(x.getAllResponseHeaders()||'').trim().split(/[\r\n]+/)){const i=line.indexOf(':');if(i>0)rh.push([line.slice(0,i).trim(),line.slice(i+1).trim()])}
  return{code:x.status,msg:x.statusText||'',headers:rh,body:b}};
 const intercept=(a)=>{
  const chain=a[1];const req=F(chain,'request')||J(chain,'request');
  const hu=F(req,'url');const url=txt(F(hu,'url')||J(hu,'toString'));const method=txt(F(req,'method')||'GET');
  const h=F(req,'headers'),hdrs=[];if(h){const n=J(h,'size')|0;for(let i=0;i<n;i++)hdrs.push([txt(J(h,'name',i)),txt(J(h,'value',i))])}
  let body=null;const rb=F(req,'body');
  if(rb){const buf=newBuffer();J(rb,'writeTo',buf);const sz=Number(F(buf,'size')||0);body=Uint8Array.from(call(buf,'readByteArray','(J)[B',[sz])||[],b=>b&255);
   try{const ct=J(rb,'contentType');if(ct&&!hdrs.some(([k])=>/^content-type$/i.test(k)))hdrs.push(['Content-Type',txt(J(ct,'toString'))])}catch(e){}}
  const t0=Date.now();let r;
  try{r=send(method,url,hdrs,body)}catch(e){r={code:0}}
  if(!r.code){host.netError&&host.netError(url);let hn=url;try{hn=new URL(url).hostname}catch(e){}vm.thr('Ljava/net/UnknownHostException;','Unable to resolve host "'+hn+'" (חסום או ללא הרשאת CORS)')}
  // הדפדפן כבר פתח את הדחיסה: מורידים את הכותרות כדי ש-OkHttp לא ינסה לפתוח שוב
  const nv=[];for(const[k,v]of r.headers){if(/^(content-encoding|content-length|transfer-encoding)$/i.test(k))continue;nv.push(k,v)}
  const H=ctor('Lokhttp3/Headers;',[jstr(nv)]);
  const buf=newBuffer();call(buf,'write','([B)Lokio/BufferedSink;',[javaBytes(r.body)]);
  const ctype=(r.headers.find(([k])=>/^content-type$/i.test(k))||[])[1]||null;
  let rbody=ctor('Lokhttp3/ResponseBody$Companion$asResponseBody$1;',[r.body.length,buf]);
  if(!rbody){const src=ctor('Lokio/RealBufferedSource;',[buf]);rbody=ctor('Lokhttp3/internal/http/RealResponseBody;',[ctype,r.body.length,src])}
  cls('Lokhttp3/Protocol;');const P=vm.S['Lokhttp3/Protocol;'];
  const resp=ctor('Lokhttp3/Response;',[req,P.HTTP_1_1,r.msg||String(r.code),r.code,null,H,rbody,null,null,null,t0,Date.now(),null]);
  if(resp)return resp;
  // גרסה לא מכווצת: דרך ה-Builder
  const bld=ctor('Lokhttp3/Response$Builder;',[]);const bf=(bld.$app||bld).f;Object.assign(bf,{request:req,protocol:P.HTTP_1_1,code:r.code,message:r.msg||String(r.code),body:rbody,sentRequestAtMillis:t0,receivedResponseAtMillis:Date.now(),headers:J(H,'newBuilder')});
  return J(bld,'build')};
 // לפי שם בלבד: R8 משנה לפעמים את סוג הפרמטר
 DEX_HOOKS.set('Lokhttp3/internal/connection/ConnectInterceptor;->intercept',intercept);
 DEX_HOOKS.set('Lokhttp3/internal/http/ConnectInterceptor;->intercept',intercept);
}
