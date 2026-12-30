// מקביליות של ג'אווה: משימות עם תוצאה שמחכים לה באמת, מאגרים עם תור מסודר, סמפור, שער ותנאי המתנה.
// חוט רקע ממתין דרך vm.block (הפקודה מורצת שוב). קוד שרץ ברצף אחד (החוט הראשי) מקדם בעצמו את שאר החוטים עד שהתנאי מתקיים.
(()=>{
const J=n=>'Ljava/util/concurrent/'+n+';';
const ms=(d,u)=>{u=u&&(u.$b||u);return u&&u.toMillis?Number(u.toMillis(d)):Number(d)};
const until=(cond,limit=1e12)=>{if(cond()){vm.unblock();return true}const th=vm.cur;if(th&&!th.sync){if(vm.block(limit))return null;return!!cond()}return vm.pump(cond,Math.min(limit,3000))};
const thr=(n,m)=>vm.thr(n,m||'');
VM.prototype.pump=function(cond,limit){const end=performance.now()+limit;let idle=0;
 for(;;){if(cond())return true;const now=performance.now();if(now>end||this.stopped)return false;let ran=false,wait=Infinity;
  for(const t of[...this.threads]){if(t.dead||t.running||!t.step)continue;const w=(t.wakeAt||0)-now;if(w>0){wait=Math.min(wait,w);continue}clearTimeout(t.timer);t.step();ran=true;if(cond())return true}
  if(!ran&&wait>200)return false}};
// תוצאה של משימה. 0=ממתינה 1=הסתיימה 2=נכשלה 3=בוטלה
class Fut extends JObject{
 $init(c,r){this.st=0;this.v=null;this.c=c||null;this.r=r===undefined?null:r}
 get st(){return this._st||0}set st(x){this._st=x}
 fin(st,v){if(this.st)return false;this.v=v===undefined?null:v;this.st=st;this.job=null;const a=this.$app;if(a&&vm.findByName(a.$c,'done',0))vm.safe(()=>vm.call(a,'done'));return true}
 set(v){this.fin(1,v)}setException(e){this.fin(2,e)}done(){}
 run(){if(this.st||!this.c)return;const t=this.c;try{const o=t.$app||t;const isCall=o.$c?vm.findByName(o.$c,'call',0):typeof(t.$b||t).call=='function'&&!('run'in(t.$b||t));const v=vm.call(t,isCall?'call':'run');this.set(isCall?v:this.r)}catch(e){if(!(e instanceof JT))throw e;this.setException(e.o)}}
 get(d,u){if(!this.st&&this.ex&&!(vm.cur&&!vm.cur.sync))this.ex.runNow(this);const r=until(()=>this.st,d===undefined?1e12:ms(d,u));if(r===null)return null;if(!r){if(d!==undefined)thr(J('TimeoutException'));return null}
  if(this.st==3)thr(J('CancellationException'));if(this.st==2){const E=new LIB[J('ExecutionException')]();E.$init(this.v);throw new JT(E)}return this.v}
 isDone(){return this.st>0}isCancelled(){return this.st==3}
 cancel(){clearTimeout(this.t);clearInterval(this.i);if(this.st)return false;this.ex&&this.ex.drop(this);if(this.th&&this.th!==vm.cur&&!this.th.running){this.th.dead=true;clearTimeout(this.th.timer);vm.threads.delete(this.th);this.th.onDone&&this.th.onDone()}return this.fin(3)}
 getDelay(u){const l=Math.max(0,(this.at||0)-performance.now());u=u&&(u.$b||u);return u&&u.ms?Math.trunc(l/u.ms):Math.trunc(l)}compareTo(o){o=o.$b||o;return Math.sign((this.at||0)-(o.at||0))}isPeriodic(){return!!this.i}
}
Fut.IFS=[J('RunnableFuture'),J('RunnableScheduledFuture'),J('ScheduledFuture'),J('Future'),J('Delayed'),'Ljava/lang/Runnable;','Ljava/lang/Comparable;'];
def(['java.util.concurrent.Future','java.util.concurrent.ScheduledFuture','java.util.concurrent.FutureTask','java.util.concurrent.RunnableFuture'],Fut);
if(!LIB[J('TimeoutException')])LIB[J('TimeoutException')]=class extends LIB['Ljava/lang/Exception;']{};
const P=Exec.prototype,shutC=()=>thr(J('RejectedExecutionException'),'executor shut down');
const S=e=>{if(!e.q){e.q=[];e.run=new Set();e.max=e.max||64}return e};
Object.assign(P,{
 $init(core,max,ka,u,q){this.shut=false;if(typeof core=='number'){const b=q&&(q.$b||q),n=b&&jname(vm.typeOf(b)||'');this.core=core;this.mx=max===undefined||typeof max!='number'?core:max;this.max=/SynchronousQueue/.test(n||'')?64:Math.max(1,this.core||(this.mx?1:1))}else this.max=this.max||64;S(this)},
 // הרצת עבודה בחוט משלה. onEnd מקבל (שגיאה, ערך)
 $go(job){S(this);this.run.add(job);const end=(e,v)=>{if(job.over)return;job.over=1;this.run.delete(job);job.end(e,v);this.$next()};
  const th=vm.spawn(th=>{const o=job.t.$app||job.t,name=job.name;if(o.$c&&vm.findByName(o.$c,name,0))return vm.threadCall(th,o,name);let v;try{v=vm.call(job.t,name)}catch(e){if(!(e instanceof JT))throw e;end(e);return false}end(null,v);return false},'pool-thread');
  job.f&&(job.f.th=th);th.onDone=v=>end(null,v);th.onErr=e=>{if(!(e instanceof JT)||!job.f){end(null);return false}end(e);return true}},
 $next(){S(this);while(this.q.length&&this.run.size<this.max)this.$go(this.q.shift())},
 $add(job){S(this);if(this.shut)shutC();this.q.push(job);this.$next()},
 drop(f){S(this);this.q=this.q.filter(j=>j.f!==f)},
 // החוט הראשי מחכה למשימה שעוד בתור: מריצים אותה מיד
 runNow(f){S(this);const i=this.q.findIndex(j=>j.f===f);if(i<0)return;const j=this.q.splice(i,1)[0];let v;try{v=vm.call(j.t,j.name)}catch(e){if(!(e instanceof JT))throw e;j.end(e);return}j.end(null,v)},
 execute(r){if(r==null)vm.thr('Ljava/lang/NullPointerException;','');this.$add({t:r,name:'run',end(){}})},
 $job(r,fut,res){const o=r.$app||r,b=r.$b||r,isCall=o.$c?!!vm.findByName(o.$c,'call',0)&&!vm.findByName(o.$c,'run',0):typeof b.call=='function'&&typeof b.run!='function';
  return{t:r,name:isCall?'call':'run',f:fut,end:(e,v)=>e?fut.fin(2,e.o):fut.fin(1,isCall?v:res)}},
 submit(r,res){if(r==null)vm.thr('Ljava/lang/NullPointerException;','');const f=new Fut();f.ex=this;this.$add(this.$job(r,f,res));return f},
 schedule(r,d,u){const f=new Fut(),t=Math.max(0,ms(d,u));f.at=performance.now()+t;const v=vm;f.t=setTimeout(()=>{if(vm!==v||f.st)return;f.ex=this;S(this).q.push(this.$job(r,f));this.$next()},t);return f},
 $period(r,d,p,u,fixed){const f=new Fut(),t0=Math.max(0,ms(d,u)),pp=Math.max(10,ms(p,u)),v=vm;f.i=1;const arm=t=>{f.at=performance.now()+t;f.t=setTimeout(()=>{if(vm!==v||f.st||this.shut)return;const s=performance.now();S(this).q.push({t:r,name:'run',f,end:e=>{if(e)return f.fin(2,e.o);if(!f.st&&!this.shut)arm(fixed?Math.max(0,pp-(performance.now()-s)):pp)}});this.$next()},t)};arm(t0);return f},
 scheduleAtFixedRate(r,d,p,u){return this.$period(r,d,p,u,true)},scheduleWithFixedDelay(r,d,p,u){return this.$period(r,d,p,u,false)},
 shutdown(){this.shut=true},shutdownNow(){this.shut=true;S(this);const l=this.q.map(j=>j.t);this.q=[];return listOf(l)},isTerminated(){S(this);return this.shut&&!this.q.length&&!this.run.size},isTerminating(){return this.shut&&!this.isTerminated()},close(){this.shut=true},
 awaitTermination(d,u){const r=until(()=>!S(this).q.length&&!this.run.size,ms(d,u));return!!r},
 invokeAll(l){return listOf(toArr(l).map(c=>this.submit(c)))},invokeAny(l){return this.submit(toArr(l)[0]).get()},
 getPoolSize(){return S(this).run.size},getActiveCount(){return S(this).run.size},getLargestPoolSize(){return S(this).run.size},getTaskCount(){return S(this).run.size+this.q.length},getCompletedTaskCount(){return 0},
 getCorePoolSize(){return this.core||this.max},getMaximumPoolSize(){return this.mx||this.max},setCorePoolSize(n){this.core=n;this.max=Math.max(1,n);S(this);this.$next()},setMaximumPoolSize(n){this.mx=n},getQueue(){S(this);return this.Q||(this.Q=listOf(this.q.map(j=>j.t)))},
 allowCoreThreadTimeOut(){},allowsCoreThreadTimeOut(){return false},prestartAllCoreThreads(){return 0},prestartCoreThread(){return false},setRejectedExecutionHandler(){},getThreadFactory(){return null},setThreadFactory(){},purge(){},remove(r){S(this);const n=this.q.length;this.q=this.q.filter(j=>j.t!==r);return this.q.length<n},beforeExecute(){},afterExecute(){},terminated(){},
 setContinueExistingPeriodicTasksAfterShutdownPolicy(){},setExecuteExistingDelayedTasksAfterShutdownPolicy(){}
});
const mk=n=>()=>{const e=new Exec();e.max=n;e.$init();return e};
Object.assign(Exec,{newSingleThreadExecutor:mk(1),newSingleThreadScheduledExecutor:mk(1),newCachedThreadPool:mk(64),newWorkStealingPool:mk(8),newFixedThreadPool:n=>mk(Math.max(1,n))(),newScheduledThreadPool:n=>mk(Math.max(1,n))(),
 callable:(r,v)=>({$cn:J('Callable'),$ifs:[J('Callable')],call(){vm.call(r,'run');return v===undefined?null:v}}),unconfigurableExecutorService:e=>e,unconfigurableScheduledExecutorService:e=>e});
class CDL extends JObject{$init(n){this.n=Number(n)}countDown(){if(this.n>0)this.n--}getCount(){return this.n}await(d,u){const r=until(()=>this.n<=0,d===undefined?1e12:ms(d,u));return!!r}toString(){return'CountDownLatch[Count = '+this.n+']'}}
def('java.util.concurrent.CountDownLatch',CDL);
class Sem extends JObject{$init(n){this.n=n}acquire(k=1){if(until(()=>this.n>=k))this.n-=k}acquireUninterruptibly(k){this.acquire(k)}release(k=1){this.n+=k}
 tryAcquire(a,b,c){let k=1,l=null;if(typeof c!='undefined'){k=a;l=ms(b,c)}else if(b!==undefined)l=ms(a,b);else if(a!==undefined)k=a;if(l==null){if(this.n<k)return false;this.n-=k;return true}const r=until(()=>this.n>=k,l);if(r)this.n-=k;return!!r}
 availablePermits(){return this.n}drainPermits(){const n=this.n;this.n=0;return n}hasQueuedThreads(){return false}reducePermits(k){this.n-=k}isFair(){return false}}
def('java.util.concurrent.Semaphore',Sem);
// תנאי: מותר לו להתעורר לפני הזמן, ולכן מספיקה הפסקה קצרה. מנעול: חוט מתחלף רק בין פקודות, והמצב נשמר לספירה בלבד
const cond=()=>{let sig=0;const w=l=>{const s=sig;if(vm.cur&&!vm.cur.sync)vm.sleep(Math.max(1,Math.min(15,l)));else vm.pump(()=>sig!=s,Math.min(3000,l))};
 return{$cn:'Ljava/util/concurrent/locks/Condition;',$ifs:['Ljava/util/concurrent/locks/Condition;'],await(d,u){const l=d===undefined?1e9:ms(d,u);if(l<=0)return false;w(l);if(d===undefined)return true;const t=vm.cur||{};const now=performance.now();if(!t.cw||t.cwo!==this||now-t.cwl>200){t.cw=now;t.cwo=this}t.cwl=now;if(now-t.cw>l){t.cw=0;return false}return true},
  awaitNanos(n){const l=Number(n)/1e6;if(l<=0)return typeof n=='bigint'?0n:0;w(l);const left=Math.max(0,Math.trunc((l-Math.max(1,Math.min(15,l)))*1e6));return typeof n=='bigint'?BigInt(left):left},awaitUninterruptibly(){w(1e9)},awaitUntil(){w(1e9);return true},signal(){sig++},signalAll(){sig++}}};
class Lock extends JObject{$init(){this.h=0}lock(){this.h=(this.h||0)+1}lockInterruptibly(){this.lock()}unlock(){if(this.h>0)this.h--}tryLock(){this.lock();return true}newCondition(){return cond()}isLocked(){return this.h>0}isHeldByCurrentThread(){return this.h>0}getHoldCount(){return this.h||0}hasQueuedThreads(){return false}getQueueLength(){return 0}hasWaiters(){return false}isFair(){return false}
 readLock(){return this.rl||(this.rl=new Lock())}writeLock(){return this.wl||(this.wl=new Lock())}isWriteLocked(){return!!this.wl&&this.wl.h>0}isWriteLockedByCurrentThread(){return this.isWriteLocked()}getReadHoldCount(){return this.rl&&this.rl.h||0}getReadLockCount(){return this.getReadHoldCount()}getWriteHoldCount(){return this.wl&&this.wl.h||0}}
Lock.IFS=['Ljava/util/concurrent/locks/Lock;','Ljava/util/concurrent/locks/ReadWriteLock;'];
def(['ReentrantLock','Lock','ReentrantReadWriteLock','ReadWriteLock','ReentrantReadWriteLock$ReadLock','ReentrantReadWriteLock$WriteLock'].map(n=>'java.util.concurrent.locks.'+n),Lock);
// יחידות זמן
const TU=LIB[J('TimeUnit')];const order=['NANOSECONDS','MICROSECONDS','MILLISECONDS','SECONDS','MINUTES','HOURS','DAYS'];
order.forEach((n,i)=>{const o=TU[n];if(!o)return;o.$cn=J('TimeUnit');o.ordinal=()=>i;o.compareTo=x=>i-(x.$b||x).ordinal();o.convert=(d,u)=>Math.trunc(Number(d)*((u.$b||u).ms/o.ms));o.timedWait=()=>{};o.getDeclaringClass=()=>JClass.of(J('TimeUnit'));o.hashCode=()=>i+7;o.equals=x=>x===o});
TU.values=()=>Object.assign(order.map(n=>TU[n]),{$t:J('TimeUnit')});TU.valueOf=n=>TU[txt(n)]||thr('Ljava/lang/IllegalArgumentException;','No enum constant '+txt(n));
// הפניות חלשות: בדפדפן לא מתפנה כלום בזמן ריצה, ולכן מי שמחכה לתור פשוט ממשיך לחכות
def('java.lang.ref.ReferenceQueue',class extends JObject{$init(){}poll(){return null}remove(d){if(vm.block(d?Number(d):1e12))return null;if(d)return null;thr('Ljava/lang/InterruptedException;')}});
def('java.util.concurrent.atomic.AtomicMarkableReference',class extends JObject{$init(r,m){this.r=r;this.m=!!m}getReference(){return this.r}isMarked(){return this.m}get(h){h[0]=this.m?1:0;return this.r}set(r,m){this.r=r;this.m=!!m}attemptMark(r,m){if(this.r!==r)return false;this.m=!!m;return true}compareAndSet(a,b,c,d){if(this.r!==a||this.m!=!!c)return false;this.r=b;this.m=!!d;return true}weakCompareAndSet(a,b,c,d){return this.compareAndSet(a,b,c,d)}});
def('java.util.concurrent.atomic.AtomicStampedReference',class extends JObject{$init(r,m){this.r=r;this.m=m}getReference(){return this.r}getStamp(){return this.m}get(h){h[0]=this.m;return this.r}set(r,m){this.r=r;this.m=m}attemptStamp(r,m){if(this.r!==r)return false;this.m=m;return true}compareAndSet(a,b,c,d){if(this.r!==a||this.m!=c)return false;this.r=b;this.m=d;return true}});
})();
// משתנה לכל חוט: קריאה פנימית שרצה מתוך חוט שייכת לאותו חוט
(()=>{
const MAINT={};const root=()=>{const t=vm&&vm.cur;return!t?MAINT:t.sync?t.root||MAINT:t};
class TL extends JObject{$init(){this.w=new WeakMap()}$m(){return this.w||(this.w=new WeakMap())}
 get(){const m=this.$m(),k=root();if(m.has(k))return m.get(k);const v=this.sup?vm.call(this.sup,'get'):this.$app?vm.call(this.$app,'initialValue'):null;m.set(k,v===undefined?null:v);return m.get(k)}
 set(v){this.$m().set(root(),v)}remove(){this.$m().delete(root())}initialValue(){return null}static withInitial(s){const t=new TL();t.sup=s;return t}}
def(['java.lang.ThreadLocal','java.lang.InheritableThreadLocal'],TL);
const T=LIB['Ljava/lang/Thread;'];
T.prototype.join=function(ms){const n=ms?Number(ms):0;const c=()=>!this.started||!this.th||this.th.dead;if(c()){vm.unblock();this.alive=false;return}if(vm.cur&&!vm.cur.sync){vm.block(n||1e12);return}vm.pump(c,Math.min(n||3000,3000))};
T.prototype.isAlive=function(){return!!(this.started&&this.th&&!this.th.dead)};
T.currentThread=()=>{const t=vm.cur;if(!t)return MAIN_THREAD;const r=t.sync?t.root:t;if(!r)return MAIN_THREAD;return r.jt||(r.jt=Object.assign(new T(),{name:r.name,started:true,th:r}))};
{const st=T.prototype.start;T.prototype.start=function(){const r=st.call(this);if(this.th){this.th.jt=this;this.th.name=this.name}return r}}
// ---- השלמות לאוספים, קבצים, כתובות וביטויים ----
const L=n=>LIB['Ljava/'+n+';'],nse=()=>vm.thr('Ljava/util/NoSuchElementException;','');
const TS=L('util/TreeSet').prototype,TM=L('util/TreeMap').prototype,cp=c=>c.c?c.c:null;
const cmp=o=>cmpFn(cp(o)),sub=(o,f)=>{const t=new(L('util/TreeSet'))();t.$init(cp(o));for(const x of o.toArray())if(f(x))t.add(x);return t},subM=(o,f)=>{const t=new(L('util/TreeMap'))();t.$init(cp(o));for(const[x,v]of o.$entries())if(f(x))t.put(x,v);return t};
const rev=o=>({$cn:'Ljava/util/Comparator;',$ifs:['Ljava/util/Comparator;'],compare:(a,b)=>cmp(o)(b,a)});
const near=(a,f,last)=>{const l=a.filter(f);return(last?l[l.length-1]:l[0])??null};
Object.assign(TS,{comparator(){return cp(this)},descendingSet(){const t=new(L('util/TreeSet'))();t.$init(rev(this));for(const x of this.toArray())t.add(x);return t},descendingIterator(){return this.descendingSet().iterator()},
 floor(k){return near(this.toArray(),x=>cmp(this)(x,k)<=0,1)},lower(k){return near(this.toArray(),x=>cmp(this)(x,k)<0,1)},ceiling(k){return near(this.toArray(),x=>cmp(this)(x,k)>=0)},higher(k){return near(this.toArray(),x=>cmp(this)(x,k)>0)},
 first(){return this.size()?this.toArray()[0]:nse()},last(){const a=this.toArray();return a.length?a[a.length-1]:nse()},pollFirst(){if(!this.size())return null;const x=this.toArray()[0];this.remove(x);return x},pollLast(){const a=this.toArray();if(!a.length)return null;const x=a[a.length-1];this.remove(x);return x},
 headSet(k,i){return sub(this,x=>cmp(this)(x,k)<(i?1:0))},tailSet(k,i){return sub(this,x=>cmp(this)(x,k)>(i===undefined||i?-1:0))},subSet(a,b,c,d){let hi=b,ai=true,bi=false;if(d!==undefined){ai=!!b;hi=c;bi=!!d}const f=cmp(this);return sub(this,x=>f(x,a)>=(ai?0:1)&&f(x,hi)<(bi?1:0))}});
Object.assign(TM,{comparator(){return cp(this)},descendingMap(){const t=new(L('util/TreeMap'))();t.$init(rev(this));for(const[x,v]of this.$entries())t.put(x,v);return t},pollLastEntry(){const e=this.lastEntry();if(e)this.remove(e.getKey());return e},
 $ent(k){if(k==null)return null;return[...toArr(this.entrySet())].find(e=>cmp(this)(e.getKey(),k)==0)||null},floorEntry(k){return this.$ent(this.floorKey(k))},ceilingEntry(k){return this.$ent(this.ceilingKey(k))},higherEntry(k){return this.$ent(this.higherKey(k))},lowerEntry(k){return this.$ent(this.lowerKey(k))},
 headMap(k,i){return subM(this,x=>cmp(this)(x,k)<(i?1:0))},tailMap(k,i){return subM(this,x=>cmp(this)(x,k)>(i===undefined||i?-1:0))},subMap(a,b,c,d){let hi=b,ai=true,bi=false;if(d!==undefined){ai=!!b;hi=c;bi=!!d}const f=cmp(this);return subM(this,x=>f(x,a)>=(ai?0:1)&&f(x,hi)<(bi?1:0))}});
// קובץ בגישה אקראית: גם קריאה וכתיבה של מספרים וטקסט
const eof=()=>vm.thr('Ljava/io/EOFException;',''),R=L('io/RandomAccessFile').prototype;
const by=a=>Object.assign(a,{$t:'B'});
Object.assign(R,{readFully(a,o,l){o=o||0;l=l??a.length;if(l&&this.read(a,o,l)<l)eof()},skipBytes(n){const k=Math.min(n,Number(this.length())-this.pos);this.pos+=k;return k},$n(k){const a=by(new Array(k).fill(0));this.readFully(a);return new DataView(Uint8Array.from(a,x=>x&255).buffer)},$w(k,f){const d=new DataView(new ArrayBuffer(k));f(d);this.write(by([...new Uint8Array(d.buffer)]))},
 readByte(){return this.$n(1).getInt8(0)},readUnsignedByte(){return this.$n(1).getUint8(0)},readBoolean(){return this.readByte()!=0},readShort(){return this.$n(2).getInt16(0)},readUnsignedShort(){return this.$n(2).getUint16(0)},readChar(){return this.$n(2).getUint16(0)},readInt(){return this.$n(4).getInt32(0)},readLong(){return NORML(this.$n(8).getBigInt64(0))},readFloat(){return this.$n(4).getFloat32(0)},readDouble(){return this.$n(8).getFloat64(0)},
 writeByte(v){this.write(v&255)},writeBoolean(v){this.write(v?1:0)},writeShort(v){this.$w(2,d=>d.setInt16(0,v))},writeChar(v){this.$w(2,d=>d.setUint16(0,v))},writeInt(v){this.$w(4,d=>d.setInt32(0,v))},writeLong(v){this.$w(8,d=>d.setBigInt64(0,BigInt(v)))},writeFloat(v){this.$w(4,d=>d.setFloat32(0,v))},writeDouble(v){this.$w(8,d=>d.setFloat64(0,v))},
 readUTF(){const n=this.readUnsignedShort(),a=by(new Array(n).fill(0));this.readFully(a);return new TextDecoder().decode(Uint8Array.from(a,x=>x&255))},writeUTF(s){const b=new TextEncoder().encode(txt(s));this.writeShort(b.length);this.write(by([...b]))},
 readLine(){let s='',c,any=false;while((c=this.read())!=-1){any=true;if(c==10)break;if(c!=13)s+=String.fromCharCode(c)}return any?s:null}});
const NORML=v=>v>=-9007199254740991n&&v<=9007199254740991n?Number(v):v;
// מאפיינים של קובץ, וקישורים (אין כאלה במערכת הקבצים שלנו)
const LO={$cn:'Ljava/nio/file/LinkOption;',$ifs:['Ljava/nio/file/OpenOption;','Ljava/nio/file/CopyOption;'],name:()=>'NOFOLLOW_LINKS',ordinal:()=>0,toString:()=>'NOFOLLOW_LINKS'};
def('java.nio.file.LinkOption',{NOFOLLOW_LINKS:LO,values:()=>Object.assign([LO],{$t:'Ljava/nio/file/LinkOption;'})});
class FT extends JObject{static fromMillis(m){const f=new FT();f.t=Number(m);return f}toMillis(){return this.t}to(u){return(u.$b||u).convert(this.t,LIB['Ljava/util/concurrent/TimeUnit;'].MILLISECONDS)}compareTo(o){return Math.sign(this.t-(o.$b||o).t)}toString(){return new Date(this.t).toISOString()}}
def('java.nio.file.attribute.FileTime',FT);def(['java.nio.file.attribute.BasicFileAttributes','java.nio.file.attribute.PosixFileAttributes'],{});
const Fs=L('nio/file/Files');const need=p=>{p=p.$b||p;if(!VFS.exists(p.p))vm.thr('Ljava/nio/file/NoSuchFileException;',p.p);return p};
Object.assign(Fs,{readAttributes(p){p=need(p);const t=FT.fromMillis(Number(p.lastModified?p.lastModified():0)||Date.now()),d=VFS.isDir(p.p);return{$cn:'Ljava/nio/file/attribute/BasicFileAttributes;',$ifs:['Ljava/nio/file/attribute/BasicFileAttributes;'],isSymbolicLink:()=>false,isRegularFile:()=>!d,isDirectory:()=>!!d,isOther:()=>false,size:()=>d?0:(VFS.read(p.p)||[]).length,creationTime:()=>t,lastModifiedTime:()=>t,lastAccessTime:()=>t,fileKey:()=>null}},
 isRegularFile(p){p=p.$b||p;return VFS.exists(p.p)&&!VFS.isDir(p.p)},notExists(p){return!VFS.exists((p.$b||p).p)},isSymbolicLink:()=>false,isReadable:p=>VFS.exists((p.$b||p).p),isWritable:p=>VFS.exists((p.$b||p).p),delete(p){p=need(p);VFS.del(p.p)},createDirectory(p){p=p.$b||p;VFS.mkdirs(p.p);return p},createFile(p){p=p.$b||p;VFS.write(p.p,[]);return p},move(a,b){a=need(a);b=b.$b||b;VFS.write(b.p,VFS.read(a.p)||[]);VFS.del(a.p);return b},getLastModifiedTime(p){return Fs.readAttributes(p).lastModifiedTime()}});
// כתובת: ב-java.net.URI אין פרוטוקול חובה, והחלקים נשמרים כמו שנכתבו
const dec=x=>{if(x==null)return null;try{return decodeURIComponent(x)}catch(e){return x}},enc=x=>encodeURI(txt(x)).replace(/%25([0-9a-f]{2})/gi,'%$1');
class URIJ extends JObject{
 $init(a,b,c,d,e,f,g){if(b!==undefined){let s=a!=null?txt(a)+':':'';if(g!==undefined){if(c!=null)s+='//'+(b!=null?enc(b)+'@':'')+txt(c)+(d>=0?':'+d:'');s+=e!=null?enc(e):'';if(f!=null)s+='?'+enc(f);if(g!=null)s+='#'+enc(g)}else if(e!==undefined){if(b!=null)s+='//'+txt(b);s+=c!=null?enc(c):'';if(d!=null)s+='?'+enc(d);if(e!=null)s+='#'+enc(e)}else if(d!==undefined){if(b!=null)s+='//'+txt(b);s+=c!=null?enc(c):'';if(d!=null)s+='#'+enc(d)}else{s+=enc(b);if(c!=null)s+='#'+enc(c)}a=s}
  this.s=txt(a);if(/[\s"<>\\^`{|}]/.test(this.s)){const E=new LIB['Ljava/net/URISyntaxException;']();E.$init('Illegal character in URI: '+this.s);throw new JT(E)}
  const p=/^(?:([a-z][a-z0-9+.-]*):)?(?:\/\/([^\/?#]*))?([^?#]*)(?:\?([^#]*))?(?:#(.*))?$/is.exec(this.s);this.p=p||[];const m=/^(?:(.*)@)?(\[[^\]]*\]|[^:]*)(?::(\d*))?$/.exec(this.p[2]||'');this.h=m||[]}
 getScheme(){return this.p[1]??null}getRawAuthority(){return this.p[2]||null}getAuthority(){return dec(this.p[2]||null)}getRawUserInfo(){return this.h[1]??null}getUserInfo(){return dec(this.h[1])}getHost(){return this.h[2]||null}getPort(){return this.h[3]?+this.h[3]:-1}
 isOpaque(){return!!this.p[1]&&this.p[2]==null&&this.p[3][0]!='/'}isAbsolute(){return!!this.p[1]}getRawPath(){return this.isOpaque()?null:this.p[3]||''}getPath(){return dec(this.getRawPath())}getRawQuery(){return this.p[4]??null}getQuery(){return dec(this.p[4])}getRawFragment(){return this.p[5]??null}getFragment(){return dec(this.p[5])}
 getRawSchemeSpecificPart(){return this.s.replace(/^[a-z][a-z0-9+.-]*:/i,'').replace(/#.*$/s,'')}getSchemeSpecificPart(){return dec(this.getRawSchemeSpecificPart())}toString(){return this.s}toASCIIString(){return enc(this.s)}hashCode(){return LIB['Ljava/lang/String;'].hashCode?LIB['Ljava/lang/String;'].hashCode(this.s):this.s.length}equals(o){o=o&&(o.$b||o);return o instanceof URIJ&&o.s==this.s}compareTo(o){o=(o.$b||o).s;return this.s<o?-1:this.s>o?1:0}
 toURL(){const u=new(L('net/URL'))();u.$init(this.s);return u}parseServerAuthority(){return this}
 normalize(){if(this.isOpaque())return this;const a=[];const seg=(this.p[3]||'').split('/');for(const x of seg){if(x=='.')continue;if(x=='..'&&a.length&&a[a.length-1]!=='..'&&a[a.length-1]!==''){a.pop();continue}a.push(x)}if(/(^|\/)\.\.?$/.test(this.p[3]))a.push('');const n=a.join('/');return n==this.p[3]?this:mkU((this.p[1]?this.p[1]+':':'')+(this.p[2]!=null?'//'+this.p[2]:'')+n+(this.p[4]!=null?'?'+this.p[4]:'')+(this.p[5]!=null?'#'+this.p[5]:''))}
 resolve(o){o=o&&(o.$b||o);const r=o instanceof URIJ?o:mkU(txt(o));if(r.isAbsolute()||this.isOpaque())return r;const pre=(this.p[1]?this.p[1]+':':'');if(r.p[2]!=null)return mkU(pre+r.s);const base=pre+(this.p[2]!=null?'//'+this.p[2]:'');if(!r.p[3]&&r.p[4]==null)return mkU(base+this.p[3]+(this.p[4]!=null?'?'+this.p[4]:'')+(r.p[5]!=null?'#'+r.p[5]:''));if(r.p[3][0]=='/')return mkU(base+r.s).normalize();return mkU(base+(this.p[3]||'/').replace(/[^\/]*$/,'')+r.s).normalize()}
 relativize(o){o=o.$b||o;const b=this.s.endsWith('/')?this.s:this.s+'/';return o.s.startsWith(b)?mkU(o.s.slice(b.length)):o}
 static create(s){return mkU(s)}
}
const mkU=s=>{const u=new URIJ();u.$init(s);return u};
if(!L('net/URISyntaxException'))LIB['Ljava/net/URISyntaxException;']=class extends LIB['Ljava/lang/Exception;']{};
def('java.net.URI',URIJ);const UL=L('net/URL').prototype;UL.toURI=function(){return mkU(this.s)};UL.getUserInfo=function(){return mkU(this.s).getUserInfo()};
{const g=L('io/File').prototype;g.toURI=function(){const a=this.getAbsolutePath?txt(this.getAbsolutePath()):this.p;return mkU('file:'+enc(a)+(VFS.isDir(a)&&!a.endsWith('/')?'/':''))}}
// ביטוי רגולרי על חלק מהטקסט
const M=L('util/regex/Matcher').prototype,f0=M.find,g0=M.matches,l0=M.lookingAt,r0=M.reset;const cut=(m,f)=>{if(!m.rg)return f();const s=m.s;m.s=s.slice(0,m.rg[1]);try{return f()}finally{m.s=s}};
const at=(m,full)=>{const[a,b]=m.rg,x=new RegExp('(?:'+m.p.re.source+')'+(full?'$':''),m.p.re.flags.replace(/[gy]/g,'')+'y');x.lastIndex=a;m.m=x.exec(m.s.slice(0,b));if(m.m)m.re.lastIndex=a+m.m[0].length;return!!m.m};
Object.assign(M,{region(a,b){this.rg=[a,b];this.m=null;this.re.lastIndex=a;return this},regionStart(){return this.rg?this.rg[0]:0},regionEnd(){return this.rg?this.rg[1]:this.s.length},find(n){return cut(this,()=>f0.call(this,n))},matches(){return this.rg?at(this,true):g0.call(this)},lookingAt(){return this.rg?at(this,false):l0.call(this)},reset(s){this.rg=null;return r0.call(this,s)}});
if(!M.usePattern)M.usePattern=function(p){p=p.$b||p;const i=this.re.lastIndex;this.p=p;this.re=new RegExp(p.re.source,p.re.flags.includes('g')?p.re.flags:p.re.flags+'g');this.re.lastIndex=i;return this};
for(const k of['useAnchoringBounds','useTransparentBounds'])if(!M[k])M[k]=function(){return this};
const Sy=L('lang/System');if(!Sy.getProperties)Sy.getProperties=()=>{const p=new(L('util/Properties')||L('util/HashMap'))();p.$init&&p.$init();for(const k in sysProps)(p.setProperty?p.setProperty(k,sysProps[k]):p.put(k,sysProps[k]));return p};
})();
// הבסיס שעליו ספריות בונות מנעולים משלהן, קובצי הגדרות של ג'אווה, וצופן שאין לו תשובה בדפדפן
(()=>{
const L=n=>LIB['Ljava/'+n+';'],K='util/concurrent/locks/';const T=(c,m)=>vm.thr('Ljava/'+c+';',m);
const wait=(f,l=1e12)=>{if(f()){vm.unblock();return true}const th=vm.cur;if(th&&!th.sync){if(vm.block(l))return null;return!!f()}return vm.pump(f,Math.min(l,3000))};
class AOS extends JObject{$init(){}setExclusiveOwnerThread(t){this.ow=t}getExclusiveOwnerThread(){return this.ow||null}}def('java.util.concurrent.locks.AbstractOwnableSynchronizer',AOS);
class AQS extends AOS{$init(){this.s=0}getState(){return this.s||0}setState(v){this.s=v}compareAndSetState(a,b){if((this.s||0)!=a)return false;this.s=b;return true}
 $t(n,a){return vm.call(this.$app||this,n,[a])}tryAcquire(){T('lang/UnsupportedOperationException','')}tryRelease(){T('lang/UnsupportedOperationException','')}tryAcquireShared(){T('lang/UnsupportedOperationException','')}tryReleaseShared(){T('lang/UnsupportedOperationException','')}isHeldExclusively(){return true}
 acquire(a){wait(()=>this.$t('tryAcquire',a))}acquireInterruptibly(a){this.acquire(a)}tryAcquireNanos(a,n){return!!wait(()=>this.$t('tryAcquire',a),Number(n)/1e6)}release(a){return!!this.$t('tryRelease',a)}
 acquireShared(a){wait(()=>this.$t('tryAcquireShared',a)>=0)}acquireSharedInterruptibly(a){this.acquireShared(a)}tryAcquireSharedNanos(a,n){return!!wait(()=>this.$t('tryAcquireShared',a)>=0,Number(n)/1e6)}releaseShared(a){return!!this.$t('tryReleaseShared',a)}
 hasQueuedThreads(){return false}hasContended(){return false}getQueueLength(){return 0}hasQueuedPredecessors(){return false}isQueued(){return false}getFirstQueuedThread(){return null}}
def('java.util.concurrent.locks.AbstractQueuedSynchronizer',AQS);def('java.util.concurrent.locks.AbstractQueuedLongSynchronizer',AQS);
def('java.util.concurrent.locks.AbstractQueuedSynchronizer$ConditionObject',class extends JObject{$init(){const c=new(L(K+'ReentrantLock'))().newCondition();for(const k in c)if(typeof c[k]=='function')this[k]=c[k]}});
// Properties
class Props extends L('util/Hashtable'){$init(d){super.$init();this.d=d&&typeof d=='object'?d.$b||d:null}
 getProperty(k,d){const v=this.get(k);if(v!=null)return txt(v);const u=this.d?this.d.getProperty(k):null;return u??(d===undefined?null:d)}setProperty(k,v){return this.put(k,v)??null}
 stringPropertyNames(){const s=new(L('util/HashSet'))();s.$init(this.d?this.d.stringPropertyNames():null);for(const k of toArr(this.keySet()))s.add(k);return s}propertyNames(){return this.keys()}
 load(i){i=i.$b||i;let t=i.text?i.text():null;if(t==null){const a=[];let c;while((c=vm.call(i,'read'))!=-1)a.push(c&255);t=new TextDecoder().decode(Uint8Array.from(a))}
  const un=s=>s.replace(/\\(u([0-9a-fA-F]{4})|[\s\S])/g,(m,c,h)=>h?String.fromCharCode(parseInt(h,16)):({n:'\n',t:'\t',r:'\r',f:'\f'})[c]??c);
  for(const l of t.replace(/\r\n?/g,'\n').replace(/(^|[^\\])((?:\\\\)*)\\\n[ \t\f]*/g,'$1$2').split('\n')){const s=l.replace(/^[ \t\f]+/,'');if(!s||s[0]=='#'||s[0]=='!')continue;const m=/^((?:\\[\s\S]|[^\\:= \t\f])*)[ \t\f]*[:=]?[ \t\f]*([\s\S]*)$/.exec(s);this.put(un(m[1]),un(m[2]))}}
 store(o,c){const e=s=>txt(s).replace(/[\\:=\n\r\t#!]/g,x=>({'\n':'\\n','\r':'\\r','\t':'\\t'})[x]||'\\'+x);let s=c!=null?'#'+txt(c)+'\n':'';s+='#'+new Date()+'\n';for(const k of toArr(this.keySet()))s+=e(k)+'='+e(this.get(k))+'\n';o=o.$b||o;const b=[...new TextEncoder().encode(s)].map(x=>x<<24>>24);b.$t='B';if(/Writer/.test(vm.typeOf(o)))vm.call(o,'write',[s]);else vm.call(o,'write',[b])}list(){}}
def('java.util.Properties',Props);
{const e=(n,i)=>({$cn:'Ljava/nio/file/StandardCopyOption;',$ifs:['Ljava/nio/file/CopyOption;'],name:()=>n,ordinal:()=>i,toString:()=>n}),o={};['REPLACE_EXISTING','COPY_ATTRIBUTES','ATOMIC_MOVE'].forEach((n,i)=>o[n]=e(n,i));o.values=()=>Object.assign([o.REPLACE_EXISTING,o.COPY_ATTRIBUTES,o.ATOMIC_MOVE],{$t:'Ljava/nio/file/StandardCopyOption;'});def('java.nio.file.StandardCopyOption',o)}
// כספת מפתחות של המכשיר לא קיימת בדפדפן. כמו במכשיר בלי כספת, נזרקת שגיאה שאפליקציות יודעות לטפל בה, ולא חוזר null
for(const n of['KeyStoreException','NoSuchAlgorithmException','NoSuchProviderException','GeneralSecurityException'])if(!L('security/'+n))LIB['Ljava/security/'+n+';']=class extends(n=='GeneralSecurityException'?L('lang/Exception'):L('security/GeneralSecurityException')||L('lang/Exception')){};
if(!L('security/KeyStore'))def('java.security.KeyStore',{getInstance:t=>T('security/KeyStoreException',txt(t)+' not found'),getDefaultType:()=>'BKS'});
if(!L('security/KeyPairGenerator'))def('java.security.KeyPairGenerator',{getInstance:t=>T('security/NoSuchAlgorithmException',txt(t)+' KeyPairGenerator not available')});
const RT=L('lang/Runtime');if(typeof RT=='function'&&!RT.prototype.removeShutdownHook){RT.prototype.addShutdownHook=RT.prototype.addShutdownHook||function(){};RT.prototype.removeShutdownHook=()=>true}
})();
