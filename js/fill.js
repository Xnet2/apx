// השלמה מהקוד המקורי של אנדרואיד (AOSP), לכל אפליקציה ובכל מצב:
// 1. מחלקה של אנדרואיד שאין לנו מימוש שלה: נטענת המחלקה המקורית.
// 2. פונקציה שחסרה במחלקה שמימשנו: רץ הקוד המקורי שלה, אם הוא לא נוגע בשדות הפנימיים של המחלקה.
// 3. שירות מערכת שאין לנו: נבנה על ידי הרישום המקורי, מול "שירות" עם ברירות מחדל (BIND הוא שכבת החיבור לדפדפן).
window.FILL=(()=>{
const F={url:'aosp/base.zip?v=4',buf:null,used:new Set(),err:new Map(),NAT:{},BIND:{},REPLACE:new Set()};
const REG='Landroid/app/SystemServiceRegistry;',CI='Landroid/app/ContextImpl;',AT='Landroid/app/ActivityThread;';
const own=/^Landroid\/(?!support\/)/;
// הדפדפן הפנימי מחובר ישירות לדפדפן שלנו, ולכן לא מערבבים בו קוד מקורי שמחפש מנוע נפרד
const SKIP=/^Landroid\/webkit\/(WebView|CookieManager|WebStorage|WebSettings)/;
// האם האפליקציה מבקשת משהו מאנדרואיד שאין במריץ
F.needs=P=>{const mine=new Set();for(const d of P.dex)for(const n of d.classNames())mine.add(n);
 for(const d of P.dex){for(let i=0;i<d.n[1];i++){const t=d.type(i);if(own.test(t)&&!mine.has(t)&&LIB[t]===undefined&&!/^Landroid\/(R[$;]|annotation\/)/.test(t))return true}
  for(let i=0;i<d.n[4];i++){const m=d.method(i),L=LIB[m.cls];if(!L||!own.test(m.cls)||mine.has(m.cls)||m.name[0]=='<')continue;if(!(m.name in L)&&!(typeof L=='function'&&m.name in L.prototype))return true}}
 return false};
F.load=async onStep=>{if(F.buf)return;onStep&&onStep('מוריד רכיבים מקוריים של אנדרואיד (פעם אחת)…');
 const z=new Zip(await fetch(F.url).then(r=>{if(!r.ok)throw new Error('רכיבי אנדרואיד לא ירדו');return r.arrayBuffer()}));
 const b=[];for(const n of z.names().filter(n=>/^classes\d*\.dex$/.test(n)))b.push(await z.buf(n));F.buf=b};
F.on=()=>!!(F.buf&&vm&&vm.$fill);
F.install=()=>{F.used.clear();F.err.clear();F.ctx=null;F.svc=new Map();vm.$fill=1;
 for(const b of F.buf)for(const c of new Dex(b).classes()){const n=c.name;if(vm.C[n]||SKIP.test(n))continue;c.$fill=1;if(LIB[n]!==undefined&&!F.REPLACE.has(n)){if(!vm.SH[n])vm.SH[n]=c}else vm.C[n]=c}
 F.parcelables()};
// פונקציות שבאנדרואיד כתובות בקוד מכונה
F.native=m=>{const cn=m.cls.name.slice(1,-1).replace(/\//g,'.'),k=cn+'.'+m.name,r=m.ret;return a=>{const f=F.NAT[k]||window.AOSP&&AOSP.NIMPL[k];if(f)return f(a);vm.report('native '+k);
 return r=='V'?undefined:r=='Z'?0:'IFDBSCJ'.includes(r)?0:null}};
// שירות: אובייקט ברירת המחדל שאנדרואיד מייצר לכל ממשק שירות. רשימות ומערכים חוזרים ריקים ולא null
const empty=t=>t=='Ljava/util/List;'?listOf([]):t=='Ljava/util/Map;'?new(LIB['Ljava/util/HashMap;'])():t[0]=='['?Object.assign([],{$t:t.slice(1)}):
 t=='Landroid/content/pm/ParceledListSlice;'&&vm.C[t]?vm.callM(vm.cls(t).m['emptyList()Landroid/content/pm/ParceledListSlice;'],[]):null;
F.hook=m=>{if(m.acc&0x100)return F.native(m);const c=m.cls.name;
 if(c==CI&&!m.static&&m.name[0]!='<'&&m.name!='getOuterContext'){const x=APP();if(typeof x[m.name]=='function')return a=>{const v=APP()[m.name](...a.slice(1).map((v,i)=>m.params[i]=='Z'?!!v:v&&v.$b||v));return m.ret=='Z'?+!!v:v===undefined?null:v&&v.$app||v}}
 if(/\$Default;$/.test(c)&&m.name!='asBinder'&&m.name[0]!='<'){const k=c.slice(1,-9).replace(/\//g,'.')+'.'+m.name;return a=>{const f=F.BIND[k];if(f)return f(...a.slice(1));vm.miss.set('שירות '+k,(vm.miss.get('שירות '+k)||0)+1);const r=m.ret;return r=='V'?undefined:'ZIFDBSCJ'.includes(r)?0:empty(r)}}
 return null};
const mkInit=(cn)=>{const o=vm.mk(cn);const m=vm.cls(cn).m['<init>()V'];if(m)vm.callM(m,[o]);return o};
F.make=mkInit;
F.iface=d=>{d=txt(d);if(F.svc.has(d))return F.svc.get(d);const k=desc(d+'$Default');let o;if(vm.C[k])o=mkInit(k);else{const I=desc(d);o={$cn:I,$ifs:[I,'Landroid/os/IInterface;']}}F.svc.set(d,o);return o};
F.binder=n=>({$cn:'Landroid/os/IBinder;',$ifs:['Landroid/os/IBinder;'],queryLocalInterface:d=>F.iface(d),getInterfaceDescriptor:()=>'',isBinderAlive:()=>true,pingBinder:()=>true,linkToDeath(){},unlinkToDeath:()=>true,transact:()=>false});
const SM='Landroid/os/ServiceManager;->';
for(const n of['getService','getServiceOrThrow','checkService','waitForService','waitForDeclaredService'])DEX_HOOKS.set(SM+n,a=>F.binder(txt(a[0])));
DEX_HOOKS.set(SM+'isDeclared',()=>1);

F.context=()=>{if(F.ctx)return F.ctx;const o=vm.mk(CI);const c=APP();o.f.mOuterContext=c.$app||c;{const t=LIB[AT].currentActivityThread();if(!t.getHandler)t.getHandler=()=>MAIN_HANDLER();o.f.mMainThread=t}return F.ctx=o};
F.service=n=>{if(!F.on()||!vm.C[REG])return null;const key='svc:'+n;if(F.svc.has(key))return F.svc.get(key);F.svc.set(key,null);
 try{vm.clinit(REG);const S=vm.S[REG];let nm=n;if(n.includes('.')){nm=vm.call(S.SYSTEM_SERVICE_NAMES,'get',[JClass.of(desc(n))]);if(!nm)return null}
  const f=vm.call(S.SYSTEM_SERVICE_FETCHERS,'get',[txt(nm)]);if(!f)return null;const m=vm.findByName(f.$c,'createService',-1);const r=vm.callM(m,m.params.length?[f,m.params[0]==CI?F.context():APP()]:[f]);F.svc.set(key,r||null);return r||null}
 catch(e){F.fail('שירות '+n,e);return null}};
F.fail=(k,e)=>{if(F.err.has(k))return;let t='';try{t=e instanceof JT?txt(vm.call(e.o,'toString',[])||e.o.$cn||jname(vm.typeOf(e.o))):String(e.message||e)}catch(x){t='?'}F.err.set(k,t+(e&&e.trace?' | '+[].concat(e.trace).slice(0,5).join(' < '):''))};
// האם אפשר להריץ את הפונקציה המקורית על אובייקט שלנו: רק אם היא לא קוראת שדות של מחלקות שמימשנו בעצמנו
F.pure=m=>{if(m.pure!==undefined)return m.pure;if(!m.cf||m.acc&0x100)return m.pure=false;const c=m.code||(m.code=m.d.code(m.cf)),I=c.insns;let ok=true;const kin=new Set();for(let n=m.cls.name;n;){kin.add(n);const c=vm.C[n]||vm.SH[n];n=c&&c.sup}
 for(let p=0;p<I.length;){const w=I[p],op=w&255;if(op==0&&w!=0)break;if(op>=0x52&&op<=0x5f){const f=m.d.field(I[p+1]);if(LIB[f.cls]!==undefined&&!vm.C[f.cls]||kin.has(f.cls)){ok=false;break}}p+=isz(I,p)||1}
 return m.pure=ok};
F.NO=Symbol();
F.find=(d,key,cur)=>{let g=0;for(let n=d;n&&g++<20;){let c=vm.C[n];if(c)c=vm.cls(n);else{c=vm.SH[n];if(c&&!c.ready){c.ready=1;c.lazy()}}if(!c)return null;const m=c.m[key];if(m&&m!==cur&&!m.static&&m.cf)return m;
  for(const i of c.ifs){const x=vm.C[i]?vm.cls(i):vm.SH[i];if(x){if(!x.ready){x.ready=1;x.lazy()}const q=x.m[key];if(q&&q.cf&&q!==cur&&!q.static)return q}}n=c.sup}return null};
F.virtual=(mr,o,a)=>{if(!own.test(mr.cls))return F.NO;const key=mr.name+mr.proto.sig,th=vm.cur,cur=th&&th.frames.length?th.frames[th.frames.length-1].m:null;
 const m=F.find(vm.typeOf(o),key,cur)||F.find(mr.cls,key,cur);if(!m||!F.pure(m))return F.NO;const ps=mr.proto.params;
 const args=ps.map((p,i)=>{const x=a[i];return p=='Z'?+!!x:p=='C'?(typeof x=='string'?x.charCodeAt(0)||0:x|0):x&&x.$app||x});
 if((F.deep||0)>40)return F.NO;F.deep=(F.deep||0)+1;try{F.used.add(jname(mr.cls)+'.'+mr.name);const r=vm.callM(m,[o.$app||o,...args]);return r===undefined&&mr.proto.ret!='V'?null:r}finally{F.deep--}};
// שירותים שאין להם מימוש שלנו
F.wrap=()=>{const o=window.SVC;window.SVC=function(n){const r=o(n);return r!=null?r:F.service(String(n))}};
// ---- שכבת החיבור: תשובות אמיתיות לשירותים (הרשאות פתוחות, המשתמש היחיד במכשיר) ----
const B=(i,o)=>{for(const k in o)F.BIND[i+'.'+k]=o[k]};
B('com.android.internal.app.IAppOpsService',{checkOperation:()=>0,checkOperationRaw:()=>0,checkPackage:()=>0,checkAudioOperation:()=>0});
setTimeout(F.wrap,0);
return F})();
