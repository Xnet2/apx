// תאימות לאפליקציות "אמיתיות": meta-data מהמניפסט, ActivityThread, Lifecycle אמיתי, Choreographer ועוד
// ---------- meta-data מהמניפסט ----------
function metaBundle(el){
 const b=new BundleL();b.$init();if(!el)return null;
 for(const k of el.kids){if(k.tag!='meta-data')continue;const a=k.attrs,n=host.P.attr(k,'name');if(!n)continue;
  const tv=a.value||a.resource;let v=null;
  if(a.resource&&a.resource.t==1)v=a.resource.d;
  else if(tv){const x=RS.val(tv)||tv;v=x.t==3?x.s:x.t==0x12?!!x.d:x.t==4?i2f(x.d):x.t>=0x10&&x.t<=0x1f?x.d|0:RS.str(tv)}
  b.m.set(n,v)}
 return b.m.size?b:null;
}
const compInfo=(tag,cn)=>{const name=cn&&cn.cls?cn.cls:txt(cn);const el=host.P.component(tag,name);if(!el&&tag!='activity')vm.thr('Landroid/content/pm/PackageManager$NameNotFoundException;',name);
 return{$cn:'Landroid/content/pm/'+(tag=='provider'?'ProviderInfo':tag=='service'?'ServiceInfo':'ActivityInfo')+';',name,packageName:host.P.pkgName,metaData:metaBundle(el),applicationInfo:APPINFO(),authority:el?host.P.attr(el,'authorities'):null,exported:true,enabled:true,theme:0,flags:0,processName:host.P.pkgName,loadLabel:()=>host.P.label,loadIcon:()=>host.appIcon(),getThemeResource:()=>0,launchMode:0,screenOrientation:-1}};
Object.assign(PM,{getProviderInfo:(cn)=>compInfo('provider',cn),getServiceInfo:(cn)=>compInfo('service',cn),getReceiverInfo:(cn)=>compInfo('receiver',cn),getActivityInfo:(cn)=>compInfo('activity',cn),
 resolveContentProvider:(auth)=>{const p=host.P.providers.find(x=>x.auth&&x.auth.split(';').includes(txt(auth)));return p?compInfo('provider',p.name):null}});
{const base=APPINFO;let cached=null;const withMeta=()=>{const a=base();a.metaData=cached??(cached=metaBundle(host.P.app));return a};PM.getApplicationInfo=withMeta;ContextL.prototype.getApplicationInfo=withMeta}
// ---------- ActivityThread (ספריות כמו utilcode מוצאות כך את ה-Application) ----------
class ActivityThreadL extends JObject{
 static currentActivityThread(){return ActivityThreadL.I||(ActivityThreadL.I=new ActivityThreadL())}
 static currentApplication(){return APP()}static currentPackageName(){return host.P.pkgName}static currentProcessName(){return host.P.pkgName}static isSystem(){return false}
 getApplication(){return APP()}get mInitialApplication(){return APP()}get mBoundApplication(){return null}getProcessName(){return host.P.pkgName}getSystemContext(){return APP()}
}
def('android.app.ActivityThread',ActivityThreadL);
def('android.app.AppGlobals',{getInitialApplication:()=>APP(),getInitialPackage:()=>host.P.pkgName,getIntCoreSetting:(k,d)=>d,getFloatCoreSetting:(k,d)=>d});
// ---------- Lifecycle אמיתי (מצבים, אירועים ומשקיפים) ----------
const enumSet=(cls,names,extra)=>{const o={};names.forEach((n,i)=>{const e=Object.assign(new JEnumV(),{n,o:i,$cn:cls},extra&&extra(n,i));o[n]=e});o.values=()=>{const a=names.map(n=>o[n]);a.$t=cls;return a};o.valueOf=n=>o[n];return o};
class JEnumV extends JObject{name(){return this.n}ordinal(){return this.o}toString(){return this.n}compareTo(x){return this.o-x.o}hashCode(){return Str.hashCode(this.n)}}
const LState=enumSet('Landroidx/lifecycle/Lifecycle$State;',['DESTROYED','INITIALIZED','CREATED','STARTED','RESUMED'],()=>({isAtLeast(s){return this.o>=s.o}}));
const LEvent=enumSet('Landroidx/lifecycle/Lifecycle$Event;',['ON_CREATE','ON_START','ON_RESUME','ON_PAUSE','ON_STOP','ON_DESTROY','ON_ANY'],(n)=>({getTargetState(){return{ON_CREATE:LState.CREATED,ON_STOP:LState.CREATED,ON_START:LState.STARTED,ON_PAUSE:LState.STARTED,ON_RESUME:LState.RESUMED,ON_DESTROY:LState.DESTROYED}[this.n]||LState.RESUMED}}));
Object.assign(LEvent,{upTo:s=>({2:LEvent.ON_CREATE,3:LEvent.ON_START,4:LEvent.ON_RESUME})[s.o]||null,downFrom:s=>({2:LEvent.ON_DESTROY,3:LEvent.ON_STOP,4:LEvent.ON_PAUSE})[s.o]||null,upFrom:s=>({1:LEvent.ON_CREATE,2:LEvent.ON_START,3:LEvent.ON_RESUME})[s.o]||null,downTo:s=>({1:LEvent.ON_DESTROY,2:LEvent.ON_STOP,3:LEvent.ON_PAUSE})[s.o]||null});
def('androidx.lifecycle.Lifecycle$State',LState);def('androidx.lifecycle.Lifecycle$Event',LEvent);
const UP=['ON_CREATE','ON_START','ON_RESUME'],DOWN=['ON_PAUSE','ON_STOP','ON_DESTROY'];
class LifeReg extends JObject{
 constructor(owner){super();this.owner=owner;this.st=LState.INITIALIZED;this.obs=[];this.internalScopeRef=new(LIB['Ljava/util/concurrent/atomic/AtomicReference;'])();this.internalScopeRef.$init(null)}
 $init(owner){this.owner=owner;this.st=LState.INITIALIZED;this.obs=[]}
 static create(o){return new LifeReg(o)}static createUnsafe(o){return new LifeReg(o)}
 getCurrentState(){return this.st}getCurrentStateFlow(){return null}get(){return null}
 send(o,ev){const own=this.owner&&(this.owner.$J||this.owner);if(vm.has(o,'onStateChanged')||typeof(o.$b||o).onStateChanged=='function')vm.call(o,'onStateChanged',[own,ev]);else{const m={ON_CREATE:'onCreate',ON_START:'onStart',ON_RESUME:'onResume',ON_PAUSE:'onPause',ON_STOP:'onStop',ON_DESTROY:'onDestroy'}[ev.n];if(m&&vm.has(o,m))vm.call(o,m,[own])}}
 addObserver(o){if(!o||this.obs.includes(o))return;this.obs.push(o);if(this.st.o>=LState.CREATED.o)for(const n of UP){if(LEvent[n].getTargetState().o>this.st.o)break;vm.safe(()=>this.send(o,LEvent[n]))}}
 removeObserver(o){this.obs=this.obs.filter(x=>x!==o)}getObserverCount(){return this.obs.length}
 handleLifecycleEvent(ev){this.moveTo(ev.getTargetState())}markState(s){this.moveTo(s)}setCurrentState(s){this.moveTo(s)}
 moveTo(t){if(!t)return;while(this.st.o<t.o&&this.st.o>=1){const ev=LEvent[UP[this.st.o-1]];if(!ev)break;this.st=ev.getTargetState();for(const o of this.obs.slice())vm.safe(()=>this.send(o,ev))}
  while(this.st.o>t.o){const ev=LEvent[DOWN[4-this.st.o]];if(!ev)break;this.st=ev.getTargetState();for(const o of this.obs.slice())vm.safe(()=>this.send(o,ev))}}
}
def(['androidx.lifecycle.Lifecycle','androidx.lifecycle.LifecycleRegistry'],LifeReg);LifeReg.ABSTRACT=true;
const PROC_LIFE=new LifeReg(null);setTimeout(()=>{},0);
const PROC_OWNER={$cn:'Landroidx/lifecycle/LifecycleOwner;',getLifecycle:()=>PROC_LIFE};PROC_LIFE.owner=PROC_OWNER;
def('androidx.lifecycle.ProcessLifecycleOwner',{get:()=>PROC_OWNER});
LIB['Landroidx/lifecycle/LifecycleOwner;']={DEFAULT:()=>PROC_OWNER};
LifeReg.DEFAULT=()=>PROC_LIFE;
// כל Activity ו-Fragment מקבלים Lifecycle משלהם שמתקדם יחד עם מחזור החיים
ActivityL.prototype.getLifecycle=function(){return this.lc||(this.lc=new LifeReg(this))};
FragmentL.prototype.getLifecycle=function(){return this.lc||(this.lc=new LifeReg(this))};
FragmentL.prototype.getViewLifecycleOwner=function(){return this};
ServiceL.prototype.getLifecycle=function(){return this.lc||(this.lc=new LifeReg(this))};
{const life=(cls,map)=>{for(const[m,st]of Object.entries(map)){const orig=cls.prototype[m];cls.prototype[m]=function(...a){const r=orig&&orig.apply(this,a);try{this.getLifecycle().moveTo(LState[st]);if(cls===ActivityL&&AM.stack.length&&AM.top()===this)PROC_LIFE.moveTo(LState[st=='DESTROYED'?'CREATED':st])}catch(e){}return r}}};
 life(ActivityL,{onCreate:'CREATED',onStart:'STARTED',onResume:'RESUMED',onPause:'STARTED',onStop:'CREATED',onDestroy:'DESTROYED'});
 life(FragmentL,{onCreate:'CREATED',onStart:'STARTED',onResume:'RESUMED',onPause:'STARTED',onStop:'CREATED',onDestroy:'DESTROYED'});
 life(ServiceL,{onCreate:'STARTED',onDestroy:'DESTROYED'})}
PROC_LIFE.st=LState.INITIALIZED;
def(['androidx.lifecycle.DefaultLifecycleObserver','androidx.lifecycle.LifecycleEventObserver','androidx.lifecycle.LifecycleObserver'],class extends JObject{onCreate(){}onStart(){}onResume(){}onPause(){}onStop(){}onDestroy(){}});
def('androidx.lifecycle.LifecycleKt',{getCoroutineScope:()=>null});
// ---------- Choreographer: קריאה בכל פריים ----------
const CHOREO={$cn:'Landroid/view/Choreographer;',cbs:new Map(),
 postFrameCallback(cb){this.postFrameCallbackDelayed(cb,0)},
 postFrameCallbackDelayed(cb,d){const run=()=>{const id=requestAnimationFrame(t=>{this.cbs.delete(cb);vm.safe(()=>vm.call(cb,'doFrame',[Math.round(t*1e6)]))});this.cbs.set(cb,id)};if(d>0)setTimeout(run,d);else run()},
 removeFrameCallback(cb){const id=this.cbs.get(cb);if(id)cancelAnimationFrame(id);this.cbs.delete(cb)},
 postCallback(t,r){requestAnimationFrame(()=>vm.safe(()=>vm.call(r,'run')))},postCallbackDelayed(t,r,tok,d){setTimeout(()=>vm.safe(()=>vm.call(r,'run')),d||0)},removeCallbacks(){},getFrameTime(){return Math.round(performance.now())},getFrameTimeNanos(){return Math.round(performance.now()*1e6)}};
def('android.view.Choreographer',{getInstance:()=>CHOREO,getMainThreadInstance:()=>CHOREO,CALLBACK_ANIMATION:1,CALLBACK_INPUT:0,CALLBACK_TRAVERSAL:3});
def('android.view.Choreographer$FrameCallback',JObject);
// ---------- שונות שהתבקשו ----------
def('java.net.IDN',{toASCII:s=>{try{return new URL('http://'+txt(s)).hostname}catch(e){return txt(s)}},toUnicode:s=>txt(s),ALLOW_UNASSIGNED:1,USE_STD3_ASCII_RULES:2});
Object.assign(LIB['Landroidx/activity/EdgeToEdge;'],{DefaultLightScrim:0xe6ffffff|0,DefaultDarkScrim:0x801b1b1b|0,enable:()=>{}});
const DEF_UEH={$cn:'Ljava/lang/Thread$UncaughtExceptionHandler;',uncaughtException:(t,e)=>{throw new JT(e)}};
Object.assign(JThreadL.prototype,{getUncaughtExceptionHandler(){return this.ueh||JThreadL.dueh||DEF_UEH}});
def('java.lang.Thread$UncaughtExceptionHandler',{DEFAULT:()=>DEF_UEH});
def('java.lang.ThreadGroup',class extends JObject{$init(n){this.n=n}getName(){return this.n||'main'}getParent(){return null}activeCount(){return 1}});
Object.assign(LIB['Ljava/lang/System;'],{getSecurityManager:()=>null,setSecurityManager:()=>{}});
def('java.lang.SecurityManager',class extends JObject{getThreadGroup(){return null}checkPermission(){}});
const LOCALES={$cn:'Landroid/os/LocaleList;',get:i=>i==0?LOC_HE:null,size:()=>1,isEmpty:()=>false,toLanguageTags:()=>'he-IL',indexOf:()=>0,getFirstMatch:()=>LOC_HE,toString:()=>'[he_IL]'};
def(['android.os.LocaleList'],{getDefault:()=>LOCALES,getAdjustedDefault:()=>LOCALES,getEmptyLocaleList:()=>({...LOCALES,size:()=>0,isEmpty:()=>true,get:()=>null}),forLanguageTags:()=>LOCALES,setDefault:()=>{},DEFAULT:()=>LOCALES});
CONFIG.getLocales=()=>LOCALES;
def(['java.util.concurrent.ArrayBlockingQueue','java.util.AbstractQueue','java.util.concurrent.SynchronousQueue','java.util.concurrent.DelayQueue','java.util.concurrent.LinkedTransferQueue','java.util.concurrent.ConcurrentLinkedDeque'],LIB['Ljava/util/ArrayList;']);
def(['java.util.concurrent.ThreadPoolExecutor$DiscardPolicy','java.util.concurrent.ThreadPoolExecutor$AbortPolicy','java.util.concurrent.ThreadPoolExecutor$CallerRunsPolicy','java.util.concurrent.ThreadPoolExecutor$DiscardOldestPolicy','java.util.concurrent.RejectedExecutionHandler','java.util.concurrent.ThreadFactory'],class extends JObject{rejectedExecution(){}});
def(['android.os.Trace','androidx.tracing.Trace','androidx.core.os.TraceCompat'],{beginSection:()=>{},endSection:()=>{},isEnabled:()=>false,beginAsyncSection:()=>{},endAsyncSection:()=>{},setCounter:()=>{},forceEnableAppTracing:()=>{},isTagEnabled:()=>false,traceBegin:()=>{},traceEnd:()=>{}});
LIB['Landroid/webkit/WebView;'].setDataDirectorySuffix=()=>{};LIB['Landroid/webkit/WebView;'].getCurrentWebViewPackage=()=>null;LIB['Landroid/webkit/WebView;'].disableWebView=()=>{};
// ContentProvider: נוצר לפני Application.onCreate, כמו באנדרואיד
Object.assign(LIB['Landroid/content/ContentProvider;'].prototype,{attachInfo(c,info){this.info=info;vm.call(this.$J,'onCreate',[])},getContext(){return APP()},requireContext(){return APP()},getCallingPackage(){return host.P.pkgName},query(){return null},insert(){return null},update(){return 0},delete(){return 0},getType(){return null},shutdown(){},onLowMemory(){},onTrimMemory(){},onConfigurationChanged(){},getReadPermission(){return null},getWritePermission(){return null}});
// ---------- תיקונים מהדיווחים ----------
Object.assign(sysProps,{'java.version':'0','java.vendor':'The Android Project','java.vm.vendor':'The Android Project','java.specification.vendor':'The Android Project','java.home':'/system','java.class.path':'.','java.vm.specification.version':'0.9','java.runtime.name':'Android Runtime','java.runtime.version':'0.9','os.version':'5.15'});
{const init=VFS.init.bind(VFS);VFS.init=function(pkg){init(pkg);for(const d of['/proc','/proc/self','/proc/4242'])this.dirs.add(d);const b=new TextEncoder().encode(pkg+'\0');this.files.set('/proc/4242/cmdline',b);this.files.set('/proc/self/cmdline',b)}}
class FileProvL extends LIB['Landroid/content/ContentProvider;']{static getUriForFile(c,a,f){return UriL.parse('file://'+f.p)}}
def(['androidx.core.content.FileProvider'],FileProvL);
Object.assign(View.prototype,{requestApplyInsets(){},dispatchApplyWindowInsets(i){return i},onApplyWindowInsets(i){return i},getRootWindowInsets(){return null},setWindowInsetsAnimationCallback(){},computeSystemWindowInsets(i){return i}});
LIB['Ljava/util/Collections;'].newSetFromMap=()=>{const s=new(LIB['Ljava/util/HashSet;'])();s.$init();return s};
Object.assign(LIB['Landroidx/tracing/Trace;'],{truncatedTraceSectionLabel:s=>s});
LifeReg.prototype.getInternalScopeRef=function(){return this.internalScopeRef};
ContextL.prototype.registerActivityLifecycleCallbacks=AppL.prototype.registerActivityLifecycleCallbacks;ContextL.prototype.unregisterActivityLifecycleCallbacks=AppL.prototype.unregisterActivityLifecycleCallbacks;
ActivityL.prototype.registerActivityLifecycleCallbacks=function(c){(this.$lcb||(this.$lcb=[])).push(c)};ActivityL.prototype.unregisterActivityLifecycleCallbacks=function(c){if(this.$lcb)this.$lcb=this.$lcb.filter(x=>x!==c)};
Object.assign(LIB['Ljava/lang/Byte;'],{TYPE:JClass.of('B')});Object.assign(LIB['Ljava/lang/Short;'],{TYPE:JClass.of('S')});Object.assign(LIB['Ljava/lang/Character;'],{TYPE:JClass.of('C')});
LIB['Ljava/lang/Void;'].TYPE=JClass.of('V');
// אוספים שנוצרו דרך מחלקת-בת של האפליקציה לפני שהבנאי רץ
{const AL=LIB['Ljava/util/ArrayList;'],HM=LIB['Ljava/util/HashMap;'],HS=LIB['Ljava/util/HashSet;'];
 Object.defineProperty(AL.prototype,'a',{get(){return this._a||(this._a=[])},set(v){this._a=v},configurable:true});
 Object.defineProperty(HM.prototype,'m',{get(){return this._m||(this._m=new Map())},set(v){this._m=v},configurable:true});
 Object.defineProperty(HS.prototype,'h',{get(){if(!this._h){this._h=new HM();this._h.$init()}return this._h},set(v){this._h=v},configurable:true});
 const TM=LIB['Ljava/util/TreeMap;'],E=LIB['Ljava/util/Map$Entry;'];const ent=(m,k)=>k==null?null:new E(k,m.get(k),m);
 Object.assign(TM.prototype,{ceilingEntry(k){return ent(this,this.ceilingKey(k))},floorEntry(k){return ent(this,this.floorKey(k))},higherEntry(k){return ent(this,this.higherKey(k))},lowerEntry(k){return ent(this,this.lowerKey(k))},pollLastEntry(){const e=this.lastEntry();if(e)this.remove(e.k);return e},subMap(a,b){const t=new TM();t.$init(this.c);for(const[x,v]of this.$entries())if(cmpFn(this.c)(x,a)>=0&&cmpFn(this.c)(x,b)<0)t.put(x,v);return t},navigableKeySet(){return this.keySet()},comparator(){return this.c||null}});}
class BitSetL extends JObject{$init(){this.s=new Set()}set(i,j,v){if(typeof j=='number'){for(let k=i;k<j;k++)v===false?this.s.delete(k):this.s.add(k)}else j===false?this.s.delete(i):this.s.add(i)}get(i){return this.s.has(i)}clear(i){if(i===undefined)this.s.clear();else this.s.delete(i)}flip(i){this.s.has(i)?this.s.delete(i):this.s.add(i)}cardinality(){return this.s.size}isEmpty(){return!this.s.size}length(){return this.s.size?Math.max(...this.s)+1:0}size(){return 64}
 nextSetBit(f){let r=-1;for(const k of this.s)if(k>=f&&(r<0||k<r))r=k;return r}nextClearBit(f){let k=f;while(this.s.has(k))k++;return k}or(b){for(const k of b.s)this.s.add(k)}and(b){for(const k of[...this.s])if(!b.s.has(k))this.s.delete(k)}andNot(b){for(const k of b.s)this.s.delete(k)}xor(b){for(const k of b.s)this.flip(k)}intersects(b){for(const k of b.s)if(this.s.has(k))return true;return false}clone(){const b=new BitSetL();b.s=new Set(this.s);return b}equals(o){return o&&o.s&&o.s.size==this.s.size&&[...this.s].every(k=>o.s.has(k))}hashCode(){return this.s.size}toString(){return'{'+[...this.s].sort((a,b)=>a-b).join(', ')+'}'}stream(){return new JStream([...this.s].sort((a,b)=>a-b))}}
def('java.util.BitSet',BitSetL);
{const orig=SVC;window.SVC=function(n){const s=orig(n);if(n=="jobscheduler"&&s&&!s.forNamespace)Object.assign(s,{forNamespace(){return s},getPendingJobsInAllNamespaces(){return HashMapEmpty()},getNamespace(){return null}});return s}}
function HashMapEmpty(){const m=new(LIB['Ljava/util/HashMap;'])();m.$init();return m}
