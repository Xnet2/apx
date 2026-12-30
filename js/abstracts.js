// מחלקות JDK מופשטות (AbstractList וכו'): כמו ב-Java, כל המתודות בנויות על המתודות של מחלקת-הבת
// (get/size/iterator/entrySet). אפליקציות וספריות (למשל הרשימות של Kotlin) יורשות מהן.
const self_=o=>o.$app||o;
const callK=(o,key,args=[])=>{o=self_(o);if(o.$c){const m=vm.findM(o.$c,key);if(m){const r=vm.callM(m,[o,...args]);return r===undefined?null:r}}const n=key.slice(0,key.indexOf('('));const f=(o.$b||o)[n];if(typeof f=='function'&&!(o.$b||o).$abs?.[n])return f.apply(o.$b||o,args);vm.thr('Ljava/lang/UnsupportedOperationException;',n)};
const K={size:'size()I',get:'get(I)Ljava/lang/Object;',set:'set(ILjava/lang/Object;)Ljava/lang/Object;',addAt:'add(ILjava/lang/Object;)V',add:'add(Ljava/lang/Object;)Z',removeAt:'remove(I)Ljava/lang/Object;',iterator:'iterator()Ljava/util/Iterator;',listIterator:'listIterator(I)Ljava/util/ListIterator;',entrySet:'entrySet()Ljava/util/Set;',put:'put(Ljava/lang/Object;Ljava/lang/Object;)Ljava/lang/Object;'};
const itArr=o=>{const it=callK(o,K.iterator),a=[];let g=0;while(vm.call(it,'hasNext')&&g++<1e6)a.push(vm.call(it,'next'));return a};
class AbsColl extends JObject{
 $init(){}
 size(){let n=0;const it=callK(this,K.iterator);while(vm.call(it,'hasNext')){vm.call(it,'next');n++}return n}
 isEmpty(){return(callK(this,K.size)|0)==0}
 contains(x){return itArr(this).some(y=>jeq(y,x))}containsAll(c){return toArr(c).every(x=>vm.call(self_(this),'contains',[x]))}
 toArray(t){const a=itArr(this);if(Array.isArray(t)&&t.length>=a.length){for(let i=0;i<a.length;i++)t[i]=a[i];if(t.length>a.length)t[a.length]=null;return t}a.$t=t&&t.$t||'Ljava/lang/Object;';return a}
 add(){vm.thr('Ljava/lang/UnsupportedOperationException;','add')}
 addAll(c){let ch=false;for(const x of toArr(c))ch=!!callK(this,K.add,[x])||ch;return ch}
 remove(x){const it=callK(this,K.iterator);while(vm.call(it,'hasNext')){if(jeq(vm.call(it,'next'),x)){vm.call(it,'remove');return true}}return false}
 removeAll(c){const s=toArr(c);let ch=false;const it=callK(this,K.iterator);while(vm.call(it,'hasNext')){if(s.some(y=>jeq(y,vm.call(it,'next')))){vm.call(it,'remove');ch=true}}return ch}
 retainAll(c){const s=toArr(c);let ch=false;const it=callK(this,K.iterator);while(vm.call(it,'hasNext')){if(!s.some(y=>jeq(y,vm.call(it,'next')))){vm.call(it,'remove');ch=true}}return ch}
 removeIf(p){let ch=false;const it=callK(this,K.iterator);while(vm.call(it,'hasNext')){if(vm.call(p,'test',[vm.call(it,'next')])){vm.call(it,'remove');ch=true}}return ch}
 clear(){const it=callK(this,K.iterator);while(vm.call(it,'hasNext')){vm.call(it,'next');vm.call(it,'remove')}}
 forEach(c){for(const x of itArr(this))vm.call(c,'accept',[x])}stream(){return new JStream(itArr(this))}parallelStream(){return this.stream()}spliterator(){return null}
 toString(){return'['+itArr(this).map(x=>x===self_(this)?'(this Collection)':txt(x)).join(', ')+']'}
}
AbsColl.prototype.$abs={iterator:1};AbsColl.ABSTRACT=true;
class AbsListIt extends JObject{
 constructor(l,i){super();this.l=l;this.i=i||0;this.last=-1}
 hasNext(){return this.i<(callK(this.l,K.size)|0)}next(){if(!this.hasNext())vm.thr('Ljava/util/NoSuchElementException;','');this.last=this.i;return callK(this.l,K.get,[this.i++])}
 hasPrevious(){return this.i>0}previous(){if(this.i<=0)vm.thr('Ljava/util/NoSuchElementException;','');this.last=--this.i;return callK(this.l,K.get,[this.i])}
 nextIndex(){return this.i}previousIndex(){return this.i-1}
 remove(){if(this.last<0)vm.thr('Ljava/lang/IllegalStateException;','');callK(this.l,K.removeAt,[this.last]);if(this.last<this.i)this.i--;this.last=-1}
 set(e){callK(this.l,K.set,[this.last,e])}add(e){callK(this.l,K.addAt,[this.i++,e]);this.last=-1}
 forEachRemaining(c){while(this.hasNext())vm.call(c,'accept',[this.next()])}
}
def('java.util.AbstractList$Itr',AbsListIt);
class AbsList extends AbsColl{
 size(){vm.thr('Ljava/lang/UnsupportedOperationException;','size')}
 get(){vm.thr('Ljava/lang/UnsupportedOperationException;','get')}
 add(a,b){if(b===undefined){callK(this,K.addAt,[callK(this,K.size)|0,a]);return true}vm.thr('Ljava/lang/UnsupportedOperationException;','add')}
 set(){vm.thr('Ljava/lang/UnsupportedOperationException;','set')}
 remove(x){if(typeof x=='number'&&Number.isInteger(x)&&arguments.length==1&&this.$idx!==false)vm.thr('Ljava/lang/UnsupportedOperationException;','remove');return AbsColl.prototype.remove.call(this,x)}
 iterator(){return new AbsListIt(this,0)}listIterator(i){return new AbsListIt(this,i||0)}
 indexOf(x){const n=callK(this,K.size)|0;for(let i=0;i<n;i++)if(jeq(callK(this,K.get,[i]),x))return i;return-1}
 lastIndexOf(x){for(let i=(callK(this,K.size)|0)-1;i>=0;i--)if(jeq(callK(this,K.get,[i]),x))return i;return-1}
 contains(x){return this.indexOf(x)>=0}
 toArray(t){const n=callK(this,K.size)|0,a=[];for(let i=0;i<n;i++)a.push(callK(this,K.get,[i]));a.$t=t&&t.$t||'Ljava/lang/Object;';return a}
 clear(){for(let i=(callK(this,K.size)|0)-1;i>=0;i--)callK(this,K.removeAt,[i])}
 subList(a,b){const n=callK(this,K.size)|0;if(a<0||b>n)vm.thr('Ljava/lang/IndexOutOfBoundsException;',(a<0?'fromIndex = '+a:'toIndex = '+b));const o=this,l=new SubL({get a(){return o.toArray()},get:i=>callK(o,K.get,[i]),set:(i,x)=>callK(o,K.set,[i,x]),$splice(i,k,x){const c=Math.min(k,x.length);for(let j=0;j<c;j++)if(callK(o,K.get,[i+j])!==x[j])callK(o,K.set,[i+j,x[j]]);for(let j=k-1;j>=c;j--)callK(o,K.removeAt,[i+j]);for(let j=c;j<x.length;j++)callK(o,K.addAt,[i+j,x[j]])}},a,b-a);return l}
 equals(o){if(o===self_(this)||o===this)return true;const b=toArr(o),a=this.toArray();return o!=null&&a.length==b.length&&a.every((x,i)=>jeq(x,b[i]))}
 hashCode(){return this.toArray().reduce((h,x)=>Math.imul(h,31)+jhash(x)|0,1)}
 sort(c){const a=this.toArray().sort(cmpFn(c));a.forEach((x,i)=>callK(this,K.set,[i,x]))}
 removeRange(a,b){for(let i=b-1;i>=a;i--)callK(this,K.removeAt,[i])}
 toString(){return'['+this.toArray().map(txt).join(', ')+']'}
}
AbsList.prototype.$abs={get:1,size:1};AbsList.ABSTRACT=true;
class AbsSeqList extends AbsList{
 get(i){const it=callK(this,K.listIterator,[i]);return vm.call(it,'next')}
 iterator(){return callK(this,K.listIterator,[0])}
}
AbsSeqList.prototype.$abs={listIterator:1,size:1};
class AbsSet extends AbsColl{
 equals(o){if(o===self_(this)||o===this)return true;if(o==null)return false;const b=toArr(o),a=itArr(this);return a.length==b.length&&a.every(x=>b.some(y=>jeq(x,y)))}
 hashCode(){return itArr(this).reduce((h,x)=>h+jhash(x)|0,0)}
}
class AbsMap extends JObject{
 $init(){}
 ents(){return itArr(callK(this,K.entrySet))}
 size(){return vm.call(callK(this,K.entrySet),'size')|0}isEmpty(){return this.size()==0}
 get(k){const e=this.ents().find(e=>jeq(vm.call(e,'getKey'),k));return e?vm.call(e,'getValue'):null}
 getOrDefault(k,d){const e=this.ents().find(e=>jeq(vm.call(e,'getKey'),k));return e?vm.call(e,'getValue'):d}
 containsKey(k){return this.ents().some(e=>jeq(vm.call(e,'getKey'),k))}containsValue(v){return this.ents().some(e=>jeq(vm.call(e,'getValue'),v))}
 put(){vm.thr('Ljava/lang/UnsupportedOperationException;','put')}
 putAll(m){for(const[k,v]of(m.$entries?m.$entries():itArr(vm.call(m,'entrySet')).map(e=>[vm.call(e,'getKey'),vm.call(e,'getValue')])))callK(this,K.put,[k,v])}
 remove(k){const it=vm.call(callK(this,K.entrySet),'iterator');while(vm.call(it,'hasNext')){const e=vm.call(it,'next');if(jeq(vm.call(e,'getKey'),k)){const v=vm.call(e,'getValue');vm.call(it,'remove');return v}}return null}
 clear(){vm.call(callK(this,K.entrySet),'clear')}
 keySet(){const s=new(LIB['Ljava/util/HashSet;'])();s.$init(this.ents().map(e=>vm.call(e,'getKey')));return s}
 values(){const l=new(LIB['Ljava/util/ArrayList;'])();l.$init();l.a=this.ents().map(e=>vm.call(e,'getValue'));return l}
 forEach(c){for(const e of this.ents())vm.call(c,'accept',[vm.call(e,'getKey'),vm.call(e,'getValue')])}
 $entries(){return this.ents().map(e=>[vm.call(e,'getKey'),vm.call(e,'getValue')])}
 equals(o){return o===self_(this)||o===this}hashCode(){return this.ents().reduce((h,e)=>h+(jhash(vm.call(e,'getKey'))^jhash(vm.call(e,'getValue')))|0,0)}
 toString(){return'{'+this.ents().map(e=>txt(vm.call(e,'getKey'))+'='+txt(vm.call(e,'getValue'))).join(', ')+'}'}
}
AbsMap.prototype.$abs={entrySet:1};AbsMap.ABSTRACT=true;
def('java.util.AbstractCollection',AbsColl);def('java.util.AbstractList',AbsList);def('java.util.AbstractSequentialList',AbsSeqList);
def('java.util.AbstractSet',AbsSet);def('java.util.AbstractMap',AbsMap);def('java.util.AbstractQueue',class extends AbsColl{add(x){if(vm.call(self_(this),'offer',[x]))return true;vm.thr('Ljava/lang/IllegalStateException;','Queue full')}remove(){const x=vm.call(self_(this),'poll');if(x==null)vm.thr('Ljava/util/NoSuchElementException;','');return x}element(){const x=vm.call(self_(this),'peek');if(x==null)vm.thr('Ljava/util/NoSuchElementException;','');return x}clear(){while(vm.call(self_(this),'poll')!=null);}});
