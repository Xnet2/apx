// טעינת חבילה: APK רגיל, או חבילה מפוצלת (XAPK / APKS / APKM) שמכילה כמה APK
async function loadPackage(buf,onStep=()=>{}){
 let z=new Zip(buf);const zips=[];
 if(!z.has('AndroidManifest.xml')){
  const inner=z.names().filter(n=>/\.apk$/i.test(n));
  if(!inner.length)throw new Error('לא נמצא AndroidManifest.xml – זה לא קובץ APK');
  let meta=null;try{meta=JSON.parse(await z.text('manifest.json'))}catch(e){}
  const base=inner.find(n=>meta&&n==(meta.package_name+'.apk'))||inner.find(n=>/(^|\/)base\.apk$/.test(n))||
   inner.filter(n=>!/config\.|split_/.test(n)).sort((a,b)=>z.files[b].usz-z.files[a].usz)[0]||inner[0];
  onStep('פותח את החבילה המפוצלת…');
  zips.push(new Zip(await z.buf(base)));
  for(const n of inner)if(n!=base&&/config\.|split_config/.test(n))zips.push(new Zip(await z.buf(n)));
 }else zips.push(z);
 const main=zips[0],P={zips,main};
 P.manifest=parseAXML(await main.buf('AndroidManifest.xml'));
 onStep('קורא משאבים…');
 P.res=new Res();
 for(const zz of zips)if(zz.has('resources.arsc'))P.res.add(await zz.buf('resources.arsc'));
 // טעינה מוקדמת של כל קובצי המשאבים, כדי שהריצה תהיה סינכרונית
 const owner={};for(const zz of zips)for(const n of zz.names())if(!(n in owner))owner[n]=zz;
 P.owner=owner;
 const resNames=Object.keys(owner).filter(n=>/^res\//.test(n)||/^(assets|META-INF\/services)\//.test(n)&&owner[n].files[n].usz<3e6);
 let done=0;
 await Promise.all(resNames.map(async n=>{await owner[n].bytes(n);if(++done%200==0)onStep('קורא משאבים… '+done+'/'+resNames.length)}));
 P.bytes=n=>{const zz=owner[n];if(!zz)return null;const f=zz.files[n];return f.cache||null};
 const xc={};
 P.xml=n=>{if(n in xc)return xc[n];const b=P.bytes(n);let r=null;if(b&&b[0]==3&&b[1]==0){try{r=parseAXML(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))}catch(e){}}return xc[n]=r};
 P.res.xml=P.xml;
 onStep('קורא את קוד האפליקציה…');
 P.dex=[];
 for(const n of main.names().filter(n=>/^classes\d*\.dex$/.test(n)).sort((a,b)=>(parseInt(a.slice(7))||1)-(parseInt(b.slice(7))||1)))P.dex.push(new Dex(await main.buf(n)));
 const m=P.manifest,A=(e,k)=>e&&e.attrs[k]?P.res.str(e.attrs[k]):null;
 P.attr=A;
 P.pkgName=A(m,'package');
 P.app=m.kids.find(k=>k.tag=='application');
 P.label=A(P.app,'label')||P.pkgName;
 P.res.rtl=P.app&&P.app.attrs.supportsRtl?P.res.bool(P.app.attrs.supportsRtl):false;
 P.versionName=A(m,'versionName');
 const walk=(e,f)=>{f(e);e.kids.forEach(k=>walk(k,f))};
 P.activities=[];P.perms=[];P.services=[];P.receivers=[];P.providers=[];
 // רכיב במניפסט לפי סוג ושם מלא
 P.component=(tag,name)=>{let r=null;const w=e=>{if(!r&&e.tag==tag&&full(A(e,'name'))==name)r=e;e.kids.forEach(w)};w(m);return r};
 const full=n=>!n?n:n[0]=='.'?P.pkgName+n:n.includes('.')?n:P.pkgName+'.'+n;
 walk(m,e=>{
  if(e.tag=='uses-permission')P.perms.push(A(e,'name'));
  if(e.tag=='activity'||e.tag=='activity-alias'){
   let main=false,launcher=false;walk(e,x=>{if(x.tag=='action'&&A(x,'name')=='android.intent.action.MAIN')main=true;if(x.tag=='category'&&A(x,'name')=='android.intent.category.LAUNCHER')launcher=true});
   const target=e.tag=='activity-alias'?full(A(e,'targetActivity')):full(A(e,'name'));
   P.activities.push({name:target,el:e,main,launcher,label:A(e,'label'),theme:e.attrs.theme});
  }
  if(e.tag=='service')P.services.push(full(A(e,'name')));
  if(e.tag=='provider')P.providers.push({name:full(A(e,'name')),el:e,auth:A(e,'authorities')});
  if(e.tag=='receiver')P.receivers.push(full(A(e,'name')));
 });
 P.mainActivity=(P.activities.find(a=>a.main&&a.launcher)||P.activities.find(a=>a.main)||P.activities[0]||{}).name||null;
 P.full=full;
 return P;
}
if(typeof module!='undefined')module.exports={loadPackage};
