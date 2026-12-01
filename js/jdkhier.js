// היררכיית מחלקות JDK (כמו ב-Java, כולל גנריות): Gson ודומיו הולכים במעלה ההיררכיה
const OBJ_D='Ljava/lang/Object;';
const HIER={
 'Ljava/lang/Iterable;':'<T:Ljava/lang/Object;>Ljava/lang/Object;',
 'Ljava/util/Collection;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/lang/Iterable<TE;>;',
 'Ljava/util/List;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Collection<TE;>;',
 'Ljava/util/Set;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Collection<TE;>;',
 'Ljava/util/SortedSet;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Set<TE;>;',
 'Ljava/util/NavigableSet;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/SortedSet<TE;>;',
 'Ljava/util/Queue;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Collection<TE;>;',
 'Ljava/util/Deque;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Queue<TE;>;',
 'Ljava/util/AbstractCollection;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Collection<TE;>;',
 'Ljava/util/AbstractList;':'<E:Ljava/lang/Object;>Ljava/util/AbstractCollection<TE;>;Ljava/util/List<TE;>;',
 'Ljava/util/AbstractSequentialList;':'<E:Ljava/lang/Object;>Ljava/util/AbstractList<TE;>;',
 'Ljava/util/AbstractSet;':'<E:Ljava/lang/Object;>Ljava/util/AbstractCollection<TE;>;Ljava/util/Set<TE;>;',
 'Ljava/util/ArrayList;':'<E:Ljava/lang/Object;>Ljava/util/AbstractList<TE;>;Ljava/util/List<TE;>;Ljava/util/RandomAccess;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/LinkedList;':'<E:Ljava/lang/Object;>Ljava/util/AbstractSequentialList<TE;>;Ljava/util/List<TE;>;Ljava/util/Deque<TE;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/ArrayDeque;':'<E:Ljava/lang/Object;>Ljava/util/AbstractCollection<TE;>;Ljava/util/Deque<TE;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/Vector;':'<E:Ljava/lang/Object;>Ljava/util/AbstractList<TE;>;Ljava/util/List<TE;>;Ljava/util/RandomAccess;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/Stack;':'<E:Ljava/lang/Object;>Ljava/util/Vector<TE;>;',
 'Ljava/util/concurrent/CopyOnWriteArrayList;':'<E:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/List<TE;>;Ljava/util/RandomAccess;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/HashSet;':'<E:Ljava/lang/Object;>Ljava/util/AbstractSet<TE;>;Ljava/util/Set<TE;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/LinkedHashSet;':'<E:Ljava/lang/Object;>Ljava/util/HashSet<TE;>;Ljava/util/Set<TE;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/TreeSet;':'<E:Ljava/lang/Object;>Ljava/util/AbstractSet<TE;>;Ljava/util/NavigableSet<TE;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/Map;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/lang/Object;',
 'Ljava/util/SortedMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Map<TK;TV;>;',
 'Ljava/util/NavigableMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/SortedMap<TK;TV;>;',
 'Ljava/util/concurrent/ConcurrentMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Map<TK;TV;>;',
 'Ljava/util/AbstractMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Map<TK;TV;>;',
 'Ljava/util/HashMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/util/AbstractMap<TK;TV;>;Ljava/util/Map<TK;TV;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/LinkedHashMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/util/HashMap<TK;TV;>;Ljava/util/Map<TK;TV;>;',
 'Ljava/util/TreeMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/util/AbstractMap<TK;TV;>;Ljava/util/NavigableMap<TK;TV;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/Hashtable;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/lang/Object;Ljava/util/Map<TK;TV;>;Ljava/lang/Cloneable;Ljava/io/Serializable;',
 'Ljava/util/concurrent/ConcurrentHashMap;':'<K:Ljava/lang/Object;V:Ljava/lang/Object;>Ljava/util/AbstractMap<TK;TV;>;Ljava/util/concurrent/ConcurrentMap<TK;TV;>;Ljava/io/Serializable;',
 'Ljava/lang/Number;':'Ljava/lang/Object;Ljava/io/Serializable;',
 'Ljava/lang/Integer;':'Ljava/lang/Number;Ljava/lang/Comparable<Ljava/lang/Integer;>;','Ljava/lang/Long;':'Ljava/lang/Number;Ljava/lang/Comparable<Ljava/lang/Long;>;',
 'Ljava/lang/Double;':'Ljava/lang/Number;Ljava/lang/Comparable<Ljava/lang/Double;>;','Ljava/lang/Float;':'Ljava/lang/Number;Ljava/lang/Comparable<Ljava/lang/Float;>;',
 'Ljava/lang/Short;':'Ljava/lang/Number;Ljava/lang/Comparable<Ljava/lang/Short;>;','Ljava/lang/Byte;':'Ljava/lang/Number;Ljava/lang/Comparable<Ljava/lang/Byte;>;',
 'Ljava/lang/Boolean;':'Ljava/lang/Object;Ljava/io/Serializable;Ljava/lang/Comparable<Ljava/lang/Boolean;>;','Ljava/lang/Character;':'Ljava/lang/Object;Ljava/io/Serializable;Ljava/lang/Comparable<Ljava/lang/Character;>;',
 'Ljava/lang/String;':'Ljava/lang/Object;Ljava/io/Serializable;Ljava/lang/Comparable<Ljava/lang/String;>;Ljava/lang/CharSequence;',
 'Ljava/lang/Enum;':'<E:Ljava/lang/Enum<TE;>;>Ljava/lang/Object;Ljava/lang/Comparable<TE;>;Ljava/io/Serializable;',
 'Ljava/lang/Comparable;':'<T:Ljava/lang/Object;>Ljava/lang/Object;',
 'Ljava/lang/Throwable;':'Ljava/lang/Object;Ljava/io/Serializable;','Ljava/lang/Exception;':'Ljava/lang/Throwable;','Ljava/lang/RuntimeException;':'Ljava/lang/Exception;','Ljava/lang/Error;':'Ljava/lang/Throwable;',
};
const IFACES=new Set(['Ljava/lang/Iterable;','Ljava/util/Collection;','Ljava/util/List;','Ljava/util/Set;','Ljava/util/SortedSet;','Ljava/util/NavigableSet;','Ljava/util/Queue;','Ljava/util/Deque;','Ljava/util/Map;','Ljava/util/SortedMap;','Ljava/util/NavigableMap;','Ljava/util/concurrent/ConcurrentMap;','Ljava/lang/Comparable;','Ljava/lang/CharSequence;','Ljava/io/Serializable;','Ljava/lang/Cloneable;','Ljava/util/RandomAccess;','Ljava/lang/Runnable;','Ljava/util/Iterator;','Ljava/lang/reflect/Type;','Ljava/lang/reflect/ParameterizedType;','Ljava/lang/annotation/Annotation;','Ljava/util/Map$Entry;']);
{const base=JClass.prototype.genInfo;
 JClass.prototype.genInfo=function(){
  if(this._gi)return this._gi;if(vm.cls(this.d))return base.call(this);const sig=HIER[this.d];
  if(!sig)return this._gi={tp:[],sup:this.d==OBJ_D||IFACES.has(this.d)||this.d.length==1||this.d[0]=='['?null:JClass.of(OBJ_D),ifs:[]};
  const p=new SigP(sig,this);const tp=p.typeParams();let sup=p.field();const ifs=[];while(p.i<sig.length)ifs.push(p.field());if(IFACES.has(this.d))sup=null;
  return this._gi={tp,sup,ifs,tv:p.tv}};}
const rawOf=t=>t instanceof PType?t.raw:t;
Object.assign(JClass.prototype,{
 getSuperclass(){const c=vm.cls(this.d);if(c)return c.sup?JClass.of(c.sup):null;if(this.d==OBJ_D||this.d.length==1||IFACES.has(this.d))return null;if(this.d[0]=='[')return JClass.of(OBJ_D);const g=this.genInfo();return g.sup?rawOf(g.sup):null},
 getInterfaces(){const c=vm.cls(this.d);const r=c?c.ifs.map(i=>JClass.of(i)):(this.genInfo().ifs||[]).map(rawOf);r.$t='Ljava/lang/Class;';return r},
 isInterface(){const c=vm.cls(this.d);return c?!!(c.acc&512):IFACES.has(this.d)},
});
// isa עבור מחלקות JDK לפי ההיררכיה (למשל HashSet הוא Collection)
{const base=VM.prototype.isa;
 VM.prototype.isa=function(d,t){if(base.call(this,d,t))return true;if(this.C[d]||d[0]=='['||!HIER[d])return false;
  const seen=new Set();const walk=x=>{if(x==t)return true;if(seen.has(x))return false;seen.add(x);const g=JClass.of(x).genInfo();
   return[g.sup,...(g.ifs||[])].filter(Boolean).map(s=>rawOf(s).d).some(s=>s==t||(this.C[s]?base.call(this,s,t):walk(s)))};
  return walk(d)}}
LIB['Ljava/lang/reflect/Constructor;'].prototype.isAccessible=function(){return true};
class ProcOwnerL extends JObject{static get(){return PROC_OWNER_I}getLifecycle(){return PROC_LIFE}attach(){}['attach$lifecycle_process_release'](){}activityStarted(){}activityResumed(){}activityPaused(){}activityStopped(){}}
const PROC_OWNER_I=new ProcOwnerL();PROC_LIFE.owner=PROC_OWNER_I;
def('androidx.lifecycle.ProcessLifecycleOwner',ProcOwnerL);ProcOwnerL.newInstance=PROC_OWNER_I;ProcOwnerL.Companion={get:()=>PROC_OWNER_I,'init$lifecycle_process_release'(){},$cn:'Landroidx/lifecycle/ProcessLifecycleOwner$Companion;'};
// ServiceLoader: קורא את META-INF/services מתוך ה-APK (Kotlin coroutines, Room ועוד מוצאים כך רכיבים)
class SvcLoader extends JObject{
 static load(c){const l=new SvcLoader();l.c=c;return l}static loadInstalled(c){return SvcLoader.load(c)}
 names(){const b=host.P.bytes('META-INF/services/'+this.c.getName());if(!b)return[];return new TextDecoder().decode(b).split(/\r?\n/).map(s=>s.replace(/#.*/,'').trim()).filter(Boolean)}
 items(){if(this._it)return this._it;const out=[];for(const n of this.names()){const d=desc(n);if(!vm.C[d])continue;try{const o=vm.mk(d);vm.callInit(o);out.push(o)}catch(e){host.log('W','ServiceLoader',n+': '+(e instanceof JT?txt(e.o):e.message))}}return this._it=out}
 iterator(){return new(LIB['Ljava/util/Iterator;'])(this.items().slice())}findFirst(){return LIB['Ljava/util/Optional;'].of(this.items()[0]??null)}reload(){this._it=null}stream(){return new JStream(this.items())}forEach(c){for(const x of this.items())vm.call(c,'accept',[x])}
}
def('java.util.ServiceLoader',SvcLoader);
Object.assign(LIB['Ljava/lang/Long;'],{getLong:(k,d)=>{const v=sysProps[k];return v!=null&&/^-?\d+$/.test(v)?+v:d===undefined?null:d}});
Object.assign(LIB['Ljava/lang/Integer;'],{getInteger:(k,d)=>{const v=sysProps[k];return v!=null&&/^-?\d+$/.test(v)?+v:d===undefined?null:d}});
LIB['Ljava/lang/Boolean;'].getBoolean=k=>sysProps[k]=='true';
// AtomicReferenceArray מתחיל עם null (ולא 0), אחרת compareAndSet(i,null,x) לעולם לא מצליח
{const A=LIB['Ljava/util/concurrent/atomic/AtomicIntegerArray;'];
 class ARA extends A{$init(n){this.a=typeof n=='number'?new Array(n).fill(null):Array.from(n)}compareAndSet(i,e,v){const x=this.a[i];if(x===e||(x==null&&e==null)){this.a[i]=v;return true}return false}weakCompareAndSet(i,e,v){return this.compareAndSet(i,e,v)}weakCompareAndSetVolatile(i,e,v){return this.compareAndSet(i,e,v)}lazySet(i,v){this.a[i]=v}getAndUpdate(i,f){const o=this.a[i];this.a[i]=vm.call(f,'apply',[o]);return o}toString(){return'['+this.a.map(txt).join(', ')+']'}}
 def('java.util.concurrent.atomic.AtomicReferenceArray',ARA);
 Object.assign(A.prototype,{lazySet(i,v){this.a[i]=v},getAndAdd(i,d){const o=this.a[i];this.a[i]=ADD(o,d);return o},addAndGet(i,d){return this.a[i]=ADD(this.a[i],d)},decrementAndGet(i){return this.a[i]=ADD(this.a[i],-1)},getAndDecrement(i){const o=this.a[i];this.a[i]=ADD(o,-1);return o},incrementAndGet(i){return this.a[i]=ADD(this.a[i],1)},getAndIncrement(i){const o=this.a[i];this.a[i]=ADD(o,1);return o}});}
// AppCompatActivity(R.layout.x) / Fragment(R.layout.x): הלייאאוט מוצג אוטומטית
{const A=ActivityL.prototype,oi=A.$init,oc=A.onCreate;A.$init=function(id){oi.call(this);if(typeof id=='number'&&id)this.contentLayoutId=id};
 A.onCreate=function(...a){const r=oc&&oc.apply(this,a);if(this.contentLayoutId&&!this.content?.kids.length)this.setContentView(this.contentLayoutId);return r};
 const F=FragmentL.prototype,fi=F.$init,fv=F.onCreateView;F.$init=function(id){fi.call(this);if(typeof id=='number'&&id)this.contentLayoutId=id};
 F.onCreateView=function(inf,parent,b){if(this.contentLayoutId)return inflate(this.contentLayoutId,parent,false,this.act);return fv?fv.call(this,inf,parent,b):null};}
def(['java.util.concurrent.locks.LockSupport'],{parkNanos:(a,b)=>{const ns=typeof b=='number'?b:Number(a);vm.sleep(Math.max(1,Math.min(1000,Number(ns)/1e6)))},park:()=>vm.sleep(10),parkUntil:()=>vm.sleep(10),unpark:()=>{}});
def('android.net.NetworkInfo$State',{CONNECTED:{name:()=>'CONNECTED'},CONNECTING:{name:()=>'CONNECTING'},DISCONNECTED:{name:()=>'DISCONNECTED'},DISCONNECTING:{name:()=>'DISCONNECTING'},SUSPENDED:{name:()=>'SUSPENDED'},UNKNOWN:{name:()=>'UNKNOWN'}});
