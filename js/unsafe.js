// sun.misc.Unsafe ו-jdk.internal.misc.Unsafe: ספריות רבות (desugar של R8, Guava, Kotlin coroutines, protobuf, gson)
// ניגשות דרכו לשדות ולמערכים. כאן "כתובת" של שדה היא מספר שמייצג את שמו, וכתובת במערך היא בסיס + אינדקס * גודל.
(()=>{
const NAMES=[],TYPES=[],IDX=new Map();
const FBASE=1<<20; // כתובות של שדות מתחילות כאן, כדי שלא יתבלבלו עם כתובות במערכים
// אותו שם שדה יכול להיות בשתי מחלקות מסוגים שונים, לכן הסוג הוא חלק מהמפתח
const offOf=(n,t)=>{t=t?String(t):'';const k=n+':'+t;let i=IDX.get(k);if(i==null){i=NAMES.length;NAMES.push(n);TYPES.push(t);IDX.set(k,i)}return FBASE+i*8};
const dflt=off=>{const t=TYPES[(off-FBASE)/8]||"";return t=="J"?0n:t=="Z"?false:"IBSCFD".includes(t)&&t?0:null};
const num=x=>typeof x=='bigint'?Number(x):+x;
const ABASE=16;
const scaleOf=t=>{t=String(t||'');const c=t.startsWith('[')?t[1]:t[0];return c=='J'||c=='D'?8:c=='B'||c=='Z'?1:c=='C'||c=='S'?2:4};
class StaticBase{constructor(c){this.c=c}}
const tgt=o=>o&&(o.$app||o);
function rd(o,off){off=num(off);
 if(o instanceof StaticBase){vm.clinit(o.c);return(vm.S[o.c]||{})[NAMES[(off-FBASE)/8]]??dflt(off)}
 o=tgt(o);if(o==null)vm.thr(NPE,'Unsafe');
 if(Array.isArray(o)||ArrayBuffer.isView(o)){const i=(off-ABASE)/scaleOf(o.$t);return o[i]}
 const n=NAMES[(off-FBASE)/8];if(o.f&&n in o.f)return o.f[n]??dflt(off);const b=o.$b||o;return b[n]??dflt(off)}
function wr(o,off,v){off=num(off);
 if(o instanceof StaticBase){vm.clinit(o.c);(vm.S[o.c]||(vm.S[o.c]={}))[NAMES[(off-FBASE)/8]]=v;return}
 o=tgt(o);if(o==null)vm.thr(NPE,'Unsafe');
 if(Array.isArray(o)||ArrayBuffer.isView(o)){o[(off-ABASE)/scaleOf(o.$t)]=v;return}
 const n=NAMES[(off-FBASE)/8];if(o.f)o.f[n]=v;else(o.$b||o)[n]=v}
const same=(a,b)=>{a=tgt(a);b=tgt(b);if(a===b)return true;if(a==null||b==null)return a==b;if(typeof a=='bigint'||typeof b=='bigint')return BigInt(a)===BigInt(b);if(typeof a=='boolean'||typeof b=='boolean')return !!a===!!b;return typeof a=='number'&&typeof b=='number'&&a==b};
const cas=(o,off,e,v)=>{if(same(rd(o,off),e)){wr(o,off,tgt(v));return true}return false};
const isL=x=>typeof x=='bigint';
const add=(x,d)=>isL(x)||isL(d)?BigInt.asIntN(64,BigInt(x||0)+BigInt(d||0)):((x||0)+(d||0))|0;
class Unsafe extends JObject{
 static getUnsafe(){return THE}
 objectFieldOffset(f,n){if(typeof n=='string'||n&&n.$s!=null)return offOf(vm.fkey(f.d,txt(n)));return offOf(f.st||!f.cls?f.n||f.getName():vm.fkey(f.cls,f.n,f.t),f.t)}
 staticFieldOffset(f){return offOf(f.n,f.t)}staticFieldBase(f){return new StaticBase(f.cls)}
 arrayBaseOffset(){return ABASE}arrayIndexScale(c){return scaleOf(c&&c.d)}
 addressSize(){return 8}pageSize(){return 4096}
 allocateInstance(c){return vm.mk2(c.d)}
 shouldBeInitialized(c){return false}ensureClassInitialized(c){if(c&&c.d)vm.clinit(c.d)}
 storeFence(){}loadFence(){}fullFence(){}
 park(){}unpark(){}
 throwException(e){throw new JT(e)}
 compareAndSwapObject(o,off,e,v){return cas(o,off,e,v)}compareAndSwapInt(o,off,e,v){return cas(o,off,e,v)}compareAndSwapLong(o,off,e,v){return cas(o,off,e,v)}
 compareAndSetObject(o,off,e,v){return cas(o,off,e,v)}compareAndSetInt(o,off,e,v){return cas(o,off,e,v)}compareAndSetLong(o,off,e,v){return cas(o,off,e,v)}compareAndSetReference(o,off,e,v){return cas(o,off,e,v)}
 weakCompareAndSetInt(o,off,e,v){return cas(o,off,e,v)}weakCompareAndSetLong(o,off,e,v){return cas(o,off,e,v)}weakCompareAndSetReference(o,off,e,v){return cas(o,off,e,v)}
 getAndAddInt(o,off,d){const x=rd(o,off)||0;wr(o,off,add(x,d));return x}getAndAddLong(o,off,d){const x=rd(o,off)??0n;wr(o,off,add(x,d));return x}
 getAndSetObject(o,off,v){const x=rd(o,off);wr(o,off,v);return x}getAndSetInt(o,off,v){const x=rd(o,off);wr(o,off,v);return x}getAndSetLong(o,off,v){const x=rd(o,off);wr(o,off,v);return x}getAndSetReference(o,off,v){const x=rd(o,off);wr(o,off,v);return x}
 copyMemory(){vm.thr('Ljava/lang/UnsupportedOperationException;','Unsafe.copyMemory')}
 allocateMemory(){vm.thr('Ljava/lang/UnsupportedOperationException;','Unsafe.allocateMemory')}
 freeMemory(){}
}
// get/put לכל סוג, גם בגרסאות volatile / ordered / acquire / release / opaque
for(const t of['Object','Reference','Int','Long','Boolean','Byte','Short','Char','Float','Double'])
 for(const sfx of['','Volatile','Acquire','Opaque']){
  Unsafe.prototype['get'+t+sfx]=function(o,off){if(off===undefined)vm.thr('Ljava/lang/UnsupportedOperationException;','Unsafe: גישה לזיכרון ישיר');const v=rd(o,off);return v??(t=='Object'||t=='Reference'?null:t=='Long'?0n:t=='Boolean'?false:0)};
  for(const p of['put'+t+sfx,'put'+t+(sfx=='Acquire'?'Release':sfx),'putOrdered'+t])Unsafe.prototype[p]=function(o,off,v){wr(o,off,v)}}
const THE=new Unsafe();
Unsafe.theUnsafe=THE;Unsafe.THE_ONE=THE;
// שדות סטטיים שאפשר למצוא בהשתקפות (getDeclaredField / getDeclaredFields)
Unsafe.$fields=[['theUnsafe','Lsun/misc/Unsafe;',true],['THE_ONE','Lsun/misc/Unsafe;',true]];
def(['sun.misc.Unsafe','jdk.internal.misc.Unsafe'],Unsafe);
window.UNSAFE=THE;
})();
