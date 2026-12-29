// פונקציות נוספות של אנדרואיד ו-Java שעלו ביומנים של אפליקציות גדולות (וויז, מפות, עלי אקספרס, סיטי קאר ועוד)
(()=>{
const L=n=>LIB[desc(n)];
const add=(n,o)=>{const c=L(n);if(c)Object.assign(c,o);return c};
const addP=(n,o)=>{const c=L(n);if(c&&c.prototype)Object.assign(c.prototype,o);return c};
const has=n=>!!L(n);
const J=s=>s==null?null:String(s);

// ---------- תהליך ומערכת ----------
add('android.os.Process',{isIsolated:()=>false,is64Bit:()=>true,myProcessName:()=>host.P?host.P.pkgName:'app',
 getStartElapsedRealtime:()=>Math.round(performance.timeOrigin?performance.now():0),getStartUptimeMillis:()=>0,getElapsedCpuTime:()=>Math.round(performance.now()),
 isApplicationUid:()=>true,getUidForName:()=>-1,getGidForName:()=>-1,myUserHandle:()=>({hashCode:()=>0,getIdentifier:()=>0,toString:()=>'UserHandle{0}'}),SYSTEM_UID:1000,FIRST_APPLICATION_UID:10000,LAST_APPLICATION_UID:19999});
if(!has('android.system.Os')){const ENV={ANDROID_DATA:'/data',ANDROID_ROOT:'/system',EXTERNAL_STORAGE:'/sdcard',TMPDIR:'/data/local/tmp'};
 def(['android.system.Os','libcore.io.Os'],{getenv:n=>ENV[txt(n)]??null,setenv:(n,v)=>{ENV[txt(n)]=txt(v)},unsetenv:n=>{delete ENV[txt(n)]},getpid:()=>4242,getuid:()=>10123,gettid:()=>4242,getppid:()=>1,
  sysconf:n=>n==0x27||n==39?4096:n==0x61||n==97?8:4,uname:()=>({sysname:'Linux',release:'5.10.0',machine:'aarch64',nodename:'localhost',version:'#1'}),
  stat:()=>vm.thr('Landroid/system/ErrnoException;','stat'),lstat:()=>vm.thr('Landroid/system/ErrnoException;','lstat'),access:()=>false,chmod:()=>{},close:()=>{}});
 def('android.system.OsConstants',{_SC_PAGESIZE:39,_SC_PAGE_SIZE:39,_SC_NPROCESSORS_CONF:96,_SC_NPROCESSORS_ONLN:97,_SC_CLK_TCK:6,O_RDONLY:0,O_WRONLY:1,O_RDWR:2,O_CREAT:64,F_OK:0,R_OK:4,W_OK:2,X_OK:1,S_IFMT:61440,S_IFDIR:16384,S_IFREG:32768,EINTR:4,ENOENT:2,EACCES:13,EAGAIN:11});
 def('android.system.ErrnoException',class extends (LIB['Ljava/lang/Exception;']||JObject){});}
if(!has('android.os.ext.SdkExtensions'))def('android.os.ext.SdkExtensions',{getExtensionVersion:()=>0,getAllExtensionVersions:()=>LIB['Ljava/util/Collections;']&&LIB['Ljava/util/Collections;'].emptyMap?LIB['Ljava/util/Collections;'].emptyMap():null});
if(!has('android.net.TrafficStats'))def('android.net.TrafficStats',{setThreadStatsTag:()=>{},clearThreadStatsTag:()=>{},getThreadStatsTag:()=>0,incrementOperationCount:()=>{},tagSocket:()=>{},untagSocket:()=>{},setThreadStatsUid:()=>{},clearThreadStatsUid:()=>{},
 getUidRxBytes:()=>0,getUidTxBytes:()=>0,getTotalRxBytes:()=>0,getTotalTxBytes:()=>0,getMobileRxBytes:()=>0,getMobileTxBytes:()=>0,UNSUPPORTED:-1});
add('java.lang.System',{mapLibraryName:n=>'lib'+txt(n)+'.so',lineSeparator:()=>'\n',identityHashCode:o=>o==null?0:(o.$id||(o.$id=(Math.random()*2147483647)|0))});
if(!has('java.security.AccessController'))def('java.security.AccessController',{doPrivileged:(a)=>{const r=vm.call(a,'run',[]);return r===undefined?null:r},getContext:()=>null,checkPermission:()=>{}});
if(!has('java.security.PrivilegedAction'))def(['java.security.PrivilegedAction','java.security.PrivilegedExceptionAction'],class extends JObject{});

// ---------- ActivityManager ----------
for(const n of['android.app.ActivityManager$RunningAppProcessInfo','android.app.ActivityManager$MemoryInfo','android.app.ActivityManager$RunningServiceInfo','android.app.ActivityManager$TaskDescription'])
 if(!has(n))def(n,class extends JObject{$init(){this.importance=100;this.pid=4242;this.uid=10123;this.processName=host.P?host.P.pkgName:'app';this.availMem=2e9;this.totalMem=4e9;this.threshold=1e8;this.lowMemory=false;this.lastTrimLevel=0;this.importanceReasonCode=0}});
{const R=L('android.app.ActivityManager$RunningAppProcessInfo');if(R)Object.assign(R,{IMPORTANCE_FOREGROUND:100,IMPORTANCE_FOREGROUND_SERVICE:125,IMPORTANCE_VISIBLE:200,IMPORTANCE_SERVICE:300,IMPORTANCE_CACHED:400,IMPORTANCE_GONE:1000,IMPORTANCE_BACKGROUND:400,IMPORTANCE_PERCEPTIBLE:230});}
if(!has('android.app.ActivityManager'))def('android.app.ActivityManager',Object.assign(class extends JObject{},{getMyMemoryState:o=>{if(o){o.importance=100;o.lastTrimLevel=0}},isRunningInTestHarness:()=>false,isUserAMonkey:()=>false,isLowRamDeviceStatic:()=>false,isRunningInUserTestHarness:()=>false,getMaxNumPictureInPictureActions:()=>3}));
else add('android.app.ActivityManager',{getMyMemoryState:o=>{if(o){o.importance=100;o.lastTrimLevel=0}},isRunningInTestHarness:()=>false,isUserAMonkey:()=>false,isLowRamDeviceStatic:()=>false});

// ---------- NotificationManager ----------
addP('android.app.NotificationManager',{setNotificationDelegate(){},getNotificationDelegate(){return null},canNotifyAsPackage(){return false},areBubblesAllowed(){return false},getBubblePreference(){return 0}});

// ---------- Bundle ----------
addP('android.os.Bundle',{clone(){const b=new this.constructor();b.$init&&b.$init(this);return b},deepCopy(){return this.clone()}});

// ---------- Messenger / Binder / Parcel ----------
if(!has('android.os.Messenger'))def('android.os.Messenger',class extends JObject{$init(t){this.t=t}send(m){const h=this.t&&(this.t.$b||this.t);if(h&&h.sendMessage)h.sendMessage(m);else if(this.t)vm.call(this.t,'sendMessage',[m])}getBinder(){return this}});
addP('android.os.Binder',{attachInterface(o,d){this.$owner=o;this.$descr=txt(d)},queryLocalInterface(d){return this.$descr==txt(d)?this.$owner??null:null},getInterfaceDescriptor(){return this.$descr||null},
 transact(code,data,reply,flags){const r=vm.call(this.$J||this,'onTransact',[code,data,reply,flags]);return r===undefined?false:r},pingBinder(){return true},isBinderAlive(){return true},linkToDeath(){},unlinkToDeath(){return true}});
{// Parcel שמחזיק את הערכים ברשימה, כדי ש-transact בתוך האפליקציה עצמה יעבוד
 const P=L('android.os.Parcel');if(P&&P.prototype){const q=function(){return this.$q||(this.$q=[])};
  const w=v=>function(x){q.call(this).push(x===undefined?null:x)},r=dv=>function(){const a=q.call(this);this.$r=this.$r||0;return this.$r<a.length?a[this.$r++]:dv};
  Object.assign(P.prototype,{writeString:w(),writeInt:w(),writeLong:w(),writeFloat:w(),writeDouble:w(),writeByte:w(),writeStrongBinder:w(),writeBundle:w(),writeParcelable:function(x){q.call(this).push(x)},writeTypedObject:function(x){q.call(this).push(x)},
   writeInterfaceToken:w(),writeNoException:w(),writeByteArray:w(),writeStringList:w(),writeList:w(),writeMap:w(),writeSerializable:w(),writeValue:w(),writeBoolean:w(),writeStrongInterface:w(),
   readString:r(null),readInt:r(0),readLong:r(0n),readFloat:r(0),readDouble:r(0),readByte:r(0),readStrongBinder:r(null),readBundle:r(null),readParcelable:r(null),readTypedObject:r(null),readByteArray:r(null),createByteArray:r(null),readBoolean:r(false),readValue:r(null),readSerializable:r(null),readStringList:function(){},
   readException(){},enforceInterface(){},dataPosition(){return this.$r||0},setDataPosition(p){this.$r=p},dataSize(){return q.call(this).length},dataAvail(){return q.call(this).length-(this.$r||0)},recycle(){},marshall(){return new Int8Array(0)},unmarshall(){},appendFrom(){}});}}

// ---------- StrictMode ----------
addP('android.os.StrictMode$ThreadPolicy$Builder',{detectResourceMismatches(){return this},detectUnbufferedIo(){return this},detectExplicitGc(){return this},penaltyListener(){return this},detectCustomSlowCalls(){return this},penaltyFlashScreen(){return this},penaltyDialog(){return this},penaltyDropBox(){return this},penaltyDeathOnNetwork(){return this},
 detectContentUriWithoutPermission(){return this},detectCredentialProtectedWhileLocked(){return this},detectImplicitDirectBoot(){return this},detectIncorrectContextUse(){return this},detectNonSdkApiUsage(){return this},detectUnsafeIntentLaunch(){return this},permitNonSdkApiUsage(){return this},permitUnsafeIntentLaunch(){return this},detectCleartextNetwork(){return this},detectFileUriExposure(){return this},detectActivityLeaks(){return this},detectLeakedClosableObjects(){return this},detectLeakedRegistrationObjects(){return this},detectLeakedSqlLiteObjects(){return this},setClassInstanceLimit(){return this},detectBlockedBackgroundActivityLaunch(){return this}});

// ---------- Executors ----------
add('java.util.concurrent.Executors',{
 defaultThreadFactory:()=>({$cn:'Ljava/util/concurrent/ThreadFactory;',newThread(r){const T=L('java.lang.Thread');const t=new T();t.$init&&t.$init(r);return t}}),
 privilegedThreadFactory(){return this.defaultThreadFactory()},
 unconfigurableExecutorService:e=>e,unconfigurableScheduledExecutorService:e=>e,callable:(r,v)=>({call(){vm.call(r,'run',[]);return v??null}})});
addP('java.util.concurrent.ExecutorService',{purge(){},allowCoreThreadTimeOut(){},setKeepAliveTime(){},prestartAllCoreThreads(){return 0},setCorePoolSize(){},setMaximumPoolSize(){},getActiveCount(){return 0},getQueue(){const Q=L('java.util.concurrent.LinkedBlockingQueue');if(Q){const q=new Q();q.$init&&q.$init();return q}return null},setRejectedExecutionHandler(){},setRemoveOnCancelPolicy(){},setExecuteExistingDelayedTasksAfterShutdownPolicy(){},setContinueExistingPeriodicTasksAfterShutdownPolicy(){}});

// ---------- מונים אטומיים ----------
if(!has('java.util.concurrent.atomic.LongAdder')){
 class Adder extends JObject{$init(f,id){this.v=0n;this.f=null;if(f&&id!==undefined){this.fn=f;this.v=BigInt(id)}}add(x){this.v=BigInt.asIntN(64,this.v+BigInt(x))}increment(){this.add(1)}decrement(){this.add(-1)}sum(){return this.v}sumThenReset(){const v=this.v;this.v=0n;return v}reset(){this.v=0n}intValue(){return Number(BigInt.asIntN(32,this.v))}longValue(){return this.v}floatValue(){return Number(this.v)}doubleValue(){return Number(this.v)}get(){return this.v}getThenReset(){return this.sumThenReset()}toString(){return String(this.v)}
  accumulate(x){this.v=BigInt(vm.call(this.fn,'applyAsLong',[this.v,BigInt(x)]))}}
 def(['java.util.concurrent.atomic.LongAdder','java.util.concurrent.atomic.LongAccumulator','j$.util.concurrent.atomic.LongAdder'],Adder);
 class DAdder extends JObject{$init(){this.v=0}add(x){this.v+=x}sum(){return this.v}reset(){this.v=0}sumThenReset(){const v=this.v;this.v=0;return v}doubleValue(){return this.v}floatValue(){return this.v}longValue(){return BigInt(Math.trunc(this.v))}intValue(){return this.v|0}toString(){return String(this.v)}}
 def(['java.util.concurrent.atomic.DoubleAdder','java.util.concurrent.atomic.DoubleAccumulator'],DAdder);}

// ---------- אוספים ----------
{const C=L('java.util.Collections');if(C){const mk=n=>{const k=L(n);if(!k)return null;const o=new k();o.$init&&o.$init();return o};
 if(!('EMPTY_SET'in C))C.EMPTY_SET=C.emptySet?C.emptySet():mk('java.util.HashSet');if(!('EMPTY_LIST'in C))C.EMPTY_LIST=C.emptyList?C.emptyList():mk('java.util.ArrayList');if(!('EMPTY_MAP'in C))C.EMPTY_MAP=C.emptyMap?C.emptyMap():mk('java.util.HashMap')}}
addP('java.util.ArrayList',{ensureCapacity(){},trimToSize(){}});
if(!has('java.util.concurrent.ConcurrentSkipListSet')&&has('java.util.TreeSet'))LIB[desc('java.util.concurrent.ConcurrentSkipListSet')]=L('java.util.TreeSet');
if(!has('java.util.concurrent.CopyOnWriteArraySet')&&has('java.util.LinkedHashSet'))LIB[desc('java.util.concurrent.CopyOnWriteArraySet')]=L('java.util.LinkedHashSet');

// ---------- UUID ----------
{const U=L('java.util.UUID');if(U){const hex=u=>String(u.s).replace(/-/g,'').padStart(32,'0');const S=x=>BigInt.asIntN(64,BigInt('0x'+x));
 Object.assign(U.prototype,{getMostSignificantBits(){return S(hex(this).slice(0,16))},getLeastSignificantBits(){return S(hex(this).slice(16))},version(){return parseInt(hex(this)[12],16)},variant(){return 2},compareTo(o){return this.s<o.s?-1:this.s>o.s?1:0}});
 const o$init=U.prototype.$init;U.prototype.$init=function(m,l){if(m!==undefined&&l!==undefined){const h=x=>BigInt.asUintN(64,BigInt(x)).toString(16).padStart(16,'0');const s=h(m)+h(l);this.s=s.slice(0,8)+'-'+s.slice(8,12)+'-'+s.slice(12,16)+'-'+s.slice(16,20)+'-'+s.slice(20);return}if(o$init)return o$init.apply(this,arguments)}}}

// ---------- Class ----------
if(typeof JClass!='undefined')Object.assign(JClass.prototype,{getEnclosingMethod(){return null},getEnclosingConstructor(){return null},getPackage(){const n=this.getName();const i=n.lastIndexOf('.');const p=i>0?n.slice(0,i):'';return{getName:()=>p,toString:()=>'package '+p,$cn:'Ljava/lang/Package;'}},getSigners(){return null},getProtectionDomain(){return null},desiredAssertionStatus(){return false},getCanonicalName(){return this.getName().replace(/\$/g,'.')},getModifiers(){const c=vm.cls(this.d);return c?c.acc&0xffff:1}});

// ---------- FileLock ----------
for(const n of['java.nio.channels.FileLock'])if(!has(n))def(n,class extends JObject{release(){}close(){}isValid(){return true}isShared(){return false}});

// ---------- ObjectStreamField (Serializable) ----------
if(!has('java.io.ObjectStreamField'))def('java.io.ObjectStreamField',class extends JObject{$init(n,t){this.n=txt(n);this.t=t}getName(){return this.n}getType(){return this.t}});

// ---------- JsonReader / JsonWriter של אנדרואיד ----------
if(!has('android.util.JsonReader')){
 const JT2=n=>{const E=L('android.util.JsonToken');return E?E[n]:n};
 class JR extends JObject{
  $init(r){let s='';try{const R=r&&(r.$b||r);if(R&&typeof R.text=='function'){s=R.text().slice(R.ti||0);R.ti=R.text().length}else if(R&&typeof R.readAll=='function')s=R.readAll();else{const buf=[];let c;while((c=vm.call(r,'read',[]))>=0)buf.push(String.fromCharCode(c));s=buf.join('')}}catch(e){}this.tok=[];this.p=0;this.lenient=false;this.toks(s)}
  toks(src){let v;try{v=JSON.parse(src)}catch(e){v=null}const T=this.tok;const go=x=>{if(Array.isArray(x)){T.push(['BEGIN_ARRAY']);x.forEach(go);T.push(['END_ARRAY'])}else if(x&&typeof x=='object'){T.push(['BEGIN_OBJECT']);for(const k in x){T.push(['NAME',k]);go(x[k])}T.push(['END_OBJECT'])}else if(typeof x=='string')T.push(['STRING',x]);else if(typeof x=='number')T.push(['NUMBER',x]);else if(typeof x=='boolean')T.push(['BOOLEAN',x]);else T.push(['NULL'])};if(v!==undefined)go(v);T.push(['END_DOCUMENT'])}
  cur(){return this.tok[this.p]||['END_DOCUMENT']}
  exp(t){const c=this.cur();if(c[0]!=t&&!(t=='STRING'&&(c[0]=='NUMBER'||c[0]=='BOOLEAN'))&&!(t=='NUMBER'&&c[0]=='STRING'))vm.thr('Ljava/lang/IllegalStateException;','Expected '+t+' but was '+c[0]);this.p++;return c[1]}
  beginObject(){this.exp('BEGIN_OBJECT')}endObject(){this.exp('END_OBJECT')}beginArray(){this.exp('BEGIN_ARRAY')}endArray(){this.exp('END_ARRAY')}
  hasNext(){const t=this.cur()[0];return t!='END_OBJECT'&&t!='END_ARRAY'&&t!='END_DOCUMENT'}
  peek(){return JT2(this.cur()[0])}nextName(){return this.exp('NAME')}nextString(){return String(this.exp('STRING'))}nextBoolean(){return!!this.exp('BOOLEAN')}nextNull(){this.exp('NULL')}
  nextInt(){return Number(this.exp('NUMBER'))|0}nextLong(){return BigInt(Math.trunc(Number(this.exp('NUMBER'))))}nextDouble(){return Number(this.exp('NUMBER'))}
  skipValue(){let d=0;do{const t=this.cur()[0];this.p++;if(t=='BEGIN_OBJECT'||t=='BEGIN_ARRAY')d++;else if(t=='END_OBJECT'||t=='END_ARRAY')d--;if(t=='NAME')continue}while(d>0&&this.p<this.tok.length)}
  setLenient(b){this.lenient=b}isLenient(){return this.lenient}close(){}toString(){return'JsonReader'}}
 def('android.util.JsonReader',JR);
 const toks=['BEGIN_ARRAY','END_ARRAY','BEGIN_OBJECT','END_OBJECT','NAME','STRING','NUMBER','BOOLEAN','NULL','END_DOCUMENT'];
 if(!has('android.util.JsonToken')){const E={};toks.forEach((n,i)=>{E[n]={$cn:'Landroid/util/JsonToken;',name:()=>n,ordinal:()=>i,toString:()=>n,hashCode:()=>i,equals(o){return o===this}}});E.values=()=>toks.map(n=>E[n]);E.valueOf=n=>E[txt(n)];def('android.util.JsonToken',E)}
 class JW extends JObject{$init(w){this.w=w;this.st=[];this.first=[true];this.ind=''}
  out(s){vm.call(this.w,'write',[String(s)])}sep(){const top=this.st[this.st.length-1];if(top=='o'&&this.afterName){this.afterName=false;return}if(!this.first[this.first.length-1])this.out(',');this.first[this.first.length-1]=false}
  beginObject(){this.sep();this.out('{');this.st.push('o');this.first.push(true);return this}endObject(){this.st.pop();this.first.pop();this.out('}');return this}
  beginArray(){this.sep();this.out('[');this.st.push('a');this.first.push(true);return this}endArray(){this.st.pop();this.first.pop();this.out(']');return this}
  name(n){this.sep();this.out(JSON.stringify(txt(n))+':');this.afterName=true;return this}
  value(v){this.sep();this.out(v==null?'null':typeof v=='object'&&v.$s!=null||typeof v=='string'?JSON.stringify(txt(v)):typeof v=='bigint'?String(v):String(v));return this}
  nullValue(){this.sep();this.out('null');return this}setIndent(){}setLenient(){}isLenient(){return false}setSerializeNulls(){}flush(){try{vm.call(this.w,'flush',[])}catch(e){}}close(){this.flush()}}
 def('android.util.JsonWriter',JW);}

// ---------- java.time (בסיסי) ----------
if(!has('java.time.LocalDateTime')){
 const p2=n=>String(n).padStart(2,'0');
 class DT extends JObject{
  static ofMs(ms,off){const o=new this();o.ms=Number(ms);o.off=off||0;return o}
  static now(){return this.ofMs(Date.now(),-new Date().getTimezoneOffset()*60)}
  static ofEpochMilli(ms){return Instant.ofMs(Number(ms),0)}
  d(){return new Date(this.ms+this.off*1000)}
  getYear(){return this.d().getUTCFullYear()}getMonthValue(){return this.d().getUTCMonth()+1}getDayOfMonth(){return this.d().getUTCDate()}getHour(){return this.d().getUTCHours()}getMinute(){return this.d().getUTCMinutes()}getSecond(){return this.d().getUTCSeconds()}getNano(){return(this.ms%1000)*1e6}getDayOfYear(){const d=this.d();return Math.floor((d-Date.UTC(d.getUTCFullYear(),0,1))/864e5)+1}
  toEpochMilli(){return BigInt(Math.round(this.ms))}getEpochSecond(){return BigInt(Math.floor(this.ms/1000))}toEpochSecond(){return this.getEpochSecond()}
  toLocalDateTime(){return LDT.ofMs(this.ms,this.off)}toLocalDate(){return LD.ofMs(this.ms,this.off)}toLocalTime(){return LT.ofMs(this.ms,this.off)}toInstant(){return Instant.ofMs(this.ms,0)}
  atOffset(z){return ODT.ofMs(this.ms,z&&z.sec||0)}atZone(z){return ODT.ofMs(this.ms,z&&z.sec!=null?z.sec:-new Date().getTimezoneOffset()*60)}
  plusDays(n){return this.constructor.ofMs(this.ms+Number(n)*864e5,this.off)}minusDays(n){return this.plusDays(-Number(n))}plusHours(n){return this.constructor.ofMs(this.ms+Number(n)*36e5,this.off)}plusMinutes(n){return this.constructor.ofMs(this.ms+Number(n)*6e4,this.off)}plusSeconds(n){return this.constructor.ofMs(this.ms+Number(n)*1e3,this.off)}plusMillis(n){return this.constructor.ofMs(this.ms+Number(n),this.off)}
  isBefore(o){return this.ms<o.ms}isAfter(o){return this.ms>o.ms}isEqual(o){return this.ms==o.ms}equals(o){return o&&o.ms===this.ms&&o.constructor===this.constructor}compareTo(o){return this.ms<o.ms?-1:this.ms>o.ms?1:0}hashCode(){return this.ms|0}
  iso(){const d=this.d();return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())+'T'+p2(d.getUTCHours())+':'+p2(d.getUTCMinutes())+':'+p2(d.getUTCSeconds())+(d.getUTCMilliseconds()?'.'+String(d.getUTCMilliseconds()).padStart(3,'0'):'')}
  offStr(){if(!this.off)return'Z';const s=this.off<0?'-':'+',a=Math.abs(this.off);return s+p2(Math.floor(a/3600))+':'+p2(Math.floor(a%3600/60))}
  format(f){return f&&f.fmt?f.fmt(this):this.toString()}
  toString(){return this.iso()}}
 class Instant extends DT{toString(){return new Date(this.ms).toISOString()}}
 class LDT extends DT{static of(y,mo,d,h,mi,s){return this.ofMs(Date.UTC(y,(mo&&mo.v?mo.v:mo)-1,d,h||0,mi||0,s||0),0)}}
 class LD extends DT{static of(y,mo,d){return this.ofMs(Date.UTC(y,(mo&&mo.v?mo.v:mo)-1,d),0)}toString(){return this.iso().slice(0,10)}atStartOfDay(){return LDT.ofMs(this.ms-this.ms%864e5,this.off)}getDayOfWeek(){return DOW[(this.d().getUTCDay()+6)%7]}}
 class LT extends DT{toString(){return this.iso().slice(11)}}
 class ODT extends DT{toString(){return this.iso()+this.offStr()}getOffset(){return ZO.ofTotalSeconds(this.off)}}
 class ZO extends JObject{static ofTotalSeconds(s){const z=new ZO();z.sec=s;return z}static of(id){return ZO.ofTotalSeconds(0)}getTotalSeconds(){return this.sec}getId(){return this.sec?'+'+p2(this.sec/3600):'Z'}toString(){return this.getId()}normalized(){return this}}
 ZO.UTC=ZO.ofTotalSeconds(0);ZO.MIN=ZO.ofTotalSeconds(-18*3600);ZO.MAX=ZO.ofTotalSeconds(18*3600);
 class ZI extends JObject{static systemDefault(){const z=new ZI();z.id=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';z.sec=-new Date().getTimezoneOffset()*60;return z}static of(id){const z=new ZI();z.id=txt(id);z.sec=0;return z}getId(){return this.id}toString(){return this.id}normalized(){return this}getRules(){return{getOffset:()=>ZO.ofTotalSeconds(this.sec)}}}
 const DOW=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'].map((n,i)=>({$cn:'Ljava/time/DayOfWeek;',name:()=>n,ordinal:()=>i,getValue:()=>i+1,toString:()=>n}));
 class DTF extends JObject{static ofPattern(p){const f=new DTF();f.p=txt(p);return f}withZone(){return this}withLocale(){return this}
  fmt(t){if(this.iso)return this.iso(t);const d=t.d();const m={yyyy:d.getUTCFullYear(),yy:String(d.getUTCFullYear()).slice(2),MM:p2(d.getUTCMonth()+1),dd:p2(d.getUTCDate()),HH:p2(d.getUTCHours()),mm:p2(d.getUTCMinutes()),ss:p2(d.getUTCSeconds()),SSS:String(d.getUTCMilliseconds()).padStart(3,'0'),M:d.getUTCMonth()+1,d:d.getUTCDate(),H:d.getUTCHours()};
   return this.p.replace(/'([^']*)'|yyyy|yy|MM|dd|HH|mm|ss|SSS|M|d|H/g,(x,q)=>q!==undefined?q:m[x])}
  format(t){return this.fmt(t)}}
 const mkF=fn=>{const f=new DTF();f.iso=fn;return f};
 Object.assign(DTF,{ISO_LOCAL_DATE:mkF(t=>t.iso().slice(0,10)),ISO_LOCAL_TIME:mkF(t=>t.iso().slice(11)),ISO_LOCAL_DATE_TIME:mkF(t=>t.iso()),ISO_DATE_TIME:mkF(t=>t.toString()),ISO_OFFSET_DATE_TIME:mkF(t=>t.iso()+t.offStr()),ISO_INSTANT:mkF(t=>new Date(t.ms).toISOString()),ISO_DATE:mkF(t=>t.iso().slice(0,10)),BASIC_ISO_DATE:mkF(t=>t.iso().slice(0,10).replace(/-/g,''))});
 Object.assign(Instant,{now:()=>Instant.ofMs(Date.now(),0),ofEpochMilli:ms=>Instant.ofMs(Number(ms),0),ofEpochSecond:(s,n)=>Instant.ofMs(Number(s)*1000+Number(n||0)/1e6,0),parse:s=>Instant.ofMs(Date.parse(txt(s)),0),EPOCH:null});Instant.EPOCH=Instant.ofMs(0,0);
 Object.assign(LDT,{now:()=>LDT.ofMs(Date.now(),-new Date().getTimezoneOffset()*60),ofInstant:(i,z)=>LDT.ofMs(i.ms,z&&z.sec||0),parse:s=>LDT.ofMs(Date.parse(txt(s)+'Z'),0)});
 Object.assign(LD,{now:()=>LD.ofMs(Date.now(),-new Date().getTimezoneOffset()*60),parse:s=>LD.ofMs(Date.parse(txt(s)+'T00:00:00Z'),0),ofEpochDay:n=>LD.ofMs(Number(n)*864e5,0)});
 Object.assign(ODT,{now:()=>ODT.ofMs(Date.now(),-new Date().getTimezoneOffset()*60),ofInstant:(i,z)=>ODT.ofMs(i.ms,z&&z.sec||0),parse:s=>{s=txt(s);return ODT.ofMs(Date.parse(s),0)}});
 Object.assign(LT,{now:()=>LT.ofMs(Date.now(),-new Date().getTimezoneOffset()*60)});
 def(['java.time.Instant','j$.time.Instant'],Instant);def(['java.time.LocalDateTime','j$.time.LocalDateTime'],LDT);def(['java.time.LocalDate','j$.time.LocalDate'],LD);def(['java.time.LocalTime','j$.time.LocalTime'],LT);
 def(['java.time.OffsetDateTime','java.time.ZonedDateTime','j$.time.OffsetDateTime','j$.time.ZonedDateTime'],ODT);def(['java.time.ZoneOffset','j$.time.ZoneOffset'],ZO);def(['java.time.ZoneId','j$.time.ZoneId'],ZI);
 def(['java.time.format.DateTimeFormatter','j$.time.format.DateTimeFormatter'],DTF);
 const D=Object.assign(class extends JObject{static ofMillis(n){const d=new D();d.ms=Number(n);return d}toMillis(){return BigInt(Math.round(this.ms))}getSeconds(){return BigInt(Math.floor(this.ms/1000))}toNanos(){return BigInt(Math.round(this.ms*1e6))}toMinutes(){return BigInt(Math.floor(this.ms/6e4))}toHours(){return BigInt(Math.floor(this.ms/36e5))}toDays(){return BigInt(Math.floor(this.ms/864e5))}getNano(){return(this.ms%1000)*1e6}isNegative(){return this.ms<0}isZero(){return this.ms==0}plus(o){return D.ofMillis(this.ms+o.ms)}minus(o){return D.ofMillis(this.ms-o.ms)}compareTo(o){return this.ms<o.ms?-1:this.ms>o.ms?1:0}equals(o){return o&&o.ms===this.ms}toString(){return'PT'+this.ms/1000+'S'}},
  {ofSeconds:(s,n)=>D.ofMillis(Number(s)*1000+Number(n||0)/1e6),ofMinutes:n=>D.ofMillis(Number(n)*6e4),ofHours:n=>D.ofMillis(Number(n)*36e5),ofDays:n=>D.ofMillis(Number(n)*864e5),ofNanos:n=>D.ofMillis(Number(n)/1e6),between:(a,b)=>D.ofMillis(b.ms-a.ms)});
 D.ZERO=D.ofMillis(0);def(['java.time.Duration','j$.time.Duration'],D);
 // java.util.Date.toInstant
 addP('java.util.Date',{toInstant(){const t=this.getTime?Number(this.getTime()):Date.now();return Instant.ofMs(t,0)}});
 const Dt=L('java.util.Date');if(Dt)Dt.from=i=>{const d=new Dt();d.$init&&d.$init(i.toEpochMilli());return d};
}

// ---------- Application ----------
addP('android.app.Application',{getAttributionSource(){return{$cn:'Landroid/content/AttributionSource;',getPackageName:()=>host.P.pkgName,getUid:()=>10123,getAttributionTag:()=>null}},getAttributionTag(){return null},getOpPackageName(){return host.P.pkgName},getProcessName(){return host.P.pkgName}});
const Appl=L('android.app.Application');if(Appl&&!Appl.getProcessName)Appl.getProcessName=()=>host.P?host.P.pkgName:'app';
})();

// ---------- ניהול מכשיר: קבועים ----------
(()=>{const has=n=>!!LIB[desc(n)];
if(!has('android.app.admin.DevicePolicyManager'))def('android.app.admin.DevicePolicyManager',{ACTION_ADD_DEVICE_ADMIN:'android.app.action.ADD_DEVICE_ADMIN',EXTRA_DEVICE_ADMIN:'android.app.extra.DEVICE_ADMIN',EXTRA_ADD_EXPLANATION:'android.app.extra.ADD_EXPLANATION',
 ACTION_PROVISION_MANAGED_PROFILE:'android.app.action.PROVISION_MANAGED_PROFILE',ACTION_SET_NEW_PASSWORD:'android.app.action.SET_NEW_PASSWORD',ACTION_DEVICE_OWNER_CHANGED:'android.app.action.DEVICE_OWNER_CHANGED',
 LOCK_TASK_FEATURE_NONE:0,LOCK_TASK_FEATURE_SYSTEM_INFO:1,LOCK_TASK_FEATURE_NOTIFICATIONS:2,LOCK_TASK_FEATURE_HOME:4,LOCK_TASK_FEATURE_OVERVIEW:8,LOCK_TASK_FEATURE_GLOBAL_ACTIONS:16,LOCK_TASK_FEATURE_KEYGUARD:32,
 PERMISSION_GRANT_STATE_DEFAULT:0,PERMISSION_GRANT_STATE_GRANTED:1,PERMISSION_GRANT_STATE_DENIED:2,PERMISSION_POLICY_PROMPT:0,PERMISSION_POLICY_AUTO_GRANT:1,PERMISSION_POLICY_AUTO_DENY:2,PASSWORD_QUALITY_UNSPECIFIED:0,ENCRYPTION_STATUS_UNSUPPORTED:0,ENCRYPTION_STATUS_ACTIVE:3,WIPE_EXTERNAL_STORAGE:1});
const U=LIB[desc('android.os.UserManager')]||{};
const K=['DISALLOW_INSTALL_APPS','DISALLOW_UNINSTALL_APPS','DISALLOW_FACTORY_RESET','DISALLOW_SAFE_BOOT','DISALLOW_ADD_USER','DISALLOW_REMOVE_USER','DISALLOW_INSTALL_UNKNOWN_SOURCES','DISALLOW_INSTALL_UNKNOWN_SOURCES_GLOBALLY','DISALLOW_DEBUGGING_FEATURES','DISALLOW_CONFIG_WIFI','DISALLOW_CONFIG_MOBILE_NETWORKS','DISALLOW_CONFIG_VPN','DISALLOW_CONFIG_DATE_TIME','DISALLOW_CONFIG_PRIVATE_DNS','DISALLOW_MODIFY_ACCOUNTS','DISALLOW_APPS_CONTROL','DISALLOW_USB_FILE_TRANSFER','DISALLOW_MOUNT_PHYSICAL_MEDIA','DISALLOW_SHARE_LOCATION','DISALLOW_CONFIG_TETHERING','DISALLOW_SYSTEM_ERROR_DIALOGS','DISALLOW_CREATE_WINDOWS','DISALLOW_OUTGOING_BEAM','DISALLOW_ADD_MANAGED_PROFILE','DISALLOW_CONFIG_BLUETOOTH','DISALLOW_BLUETOOTH','DISALLOW_CAMERA','DISALLOW_SMS','DISALLOW_OUTGOING_CALLS','DISALLOW_NETWORK_RESET','DISALLOW_CONFIG_CREDENTIALS','DISALLOW_CONFIG_LOCATION','DISALLOW_PRINTING','DISALLOW_AUTOFILL','DISALLOW_CONTENT_CAPTURE','DISALLOW_CONTENT_SUGGESTIONS'];
const tgt=LIB[desc('android.os.UserManager')];const add={};for(const k of K)add[k]=k.replace('DISALLOW_','no_').toLowerCase();
if(tgt)Object.assign(tgt,add);else def('android.os.UserManager',add);
if(!has('android.app.admin.SystemUpdatePolicy'))def('android.app.admin.SystemUpdatePolicy',{createAutomaticInstallPolicy:()=>({}),createPostponeInstallPolicy:()=>({}),createWindowedInstallPolicy:()=>({})});
})();
