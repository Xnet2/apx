// Reflection מלא יותר: טיפוסים גנריים (Signature) ו-annotations – נדרש ל-Gson, Retrofit, Moshi, Room ועוד
const TYPE_IFS=['Ljava/lang/reflect/Type;'];
JClass.prototype.$ifs=['Ljava/lang/reflect/Type;','Ljava/lang/reflect/GenericDeclaration;','Ljava/lang/reflect/AnnotatedElement;','Ljava/io/Serializable;'];
const tname=t=>t instanceof JClass?t.getName():t&&t.getTypeName?t.getTypeName():txt(t);
class PType extends JObject{
 constructor(raw,args,owner){super();this.raw=raw;this.args=args;this.owner=owner||null;this.$ifs=['Ljava/lang/reflect/ParameterizedType;',...TYPE_IFS]}
 getRawType(){return this.raw}getActualTypeArguments(){const a=this.args.slice();a.$t='Ljava/lang/reflect/Type;';return a}getOwnerType(){return this.owner}
 getTypeName(){return this.toString()}toString(){return this.raw.getName()+'<'+this.args.map(tname).join(', ')+'>'}
 equals(o){return o instanceof PType&&o.raw===this.raw&&o.args.length==this.args.length&&o.args.every((x,i)=>jeq(x,this.args[i]))}hashCode(){return this.raw.hashCode()^this.args.reduce((h,x)=>h*31+jhash(x)|0,0)}
}
def('java.lang.reflect.ParameterizedType',PType);
class TVar extends JObject{constructor(n,b,decl){super();this.n=n;this.b=b||[JClass.of('Ljava/lang/Object;')];this.decl=decl||null;this.$ifs=['Ljava/lang/reflect/TypeVariable;',...TYPE_IFS]}
 getName(){return this.n}getBounds(){const a=this.b.slice();a.$t='Ljava/lang/reflect/Type;';return a}getGenericDeclaration(){return this.decl}getTypeName(){return this.n}toString(){return this.n}equals(o){return o instanceof TVar&&o.n==this.n&&o.decl===this.decl}hashCode(){return Str.hashCode(this.n)}}
def('java.lang.reflect.TypeVariable',TVar);
class Wild extends JObject{constructor(u,l){super();this.u=u;this.l=l;this.$ifs=['Ljava/lang/reflect/WildcardType;',...TYPE_IFS]}
 getUpperBounds(){const a=this.u.slice();a.$t='Ljava/lang/reflect/Type;';return a}getLowerBounds(){const a=this.l.slice();a.$t='Ljava/lang/reflect/Type;';return a}
 toString(){return this.l.length?'? super '+tname(this.l[0]):this.u.length&&this.u[0].d!='Ljava/lang/Object;'?'? extends '+tname(this.u[0]):'?'}getTypeName(){return this.toString()}equals(o){return o instanceof Wild&&String(o)==String(this)}hashCode(){return Str.hashCode(String(this))}}
def('java.lang.reflect.WildcardType',Wild);
class GArr extends JObject{constructor(c){super();this.c=c;this.$ifs=['Ljava/lang/reflect/GenericArrayType;',...TYPE_IFS]}getGenericComponentType(){return this.c}toString(){return tname(this.c)+'[]'}getTypeName(){return this.toString()}equals(o){return o instanceof GArr&&jeq(o.c,this.c)}hashCode(){return jhash(this.c)}}
def('java.lang.reflect.GenericArrayType',GArr);
// מפענח את מחרוזת ה-Signature של Java
class SigP{
 constructor(s,decl){this.s=s;this.i=0;this.decl=decl;this.tv={}}
 peek(){return this.s[this.i]}
 typeParams(){const out=[];if(this.peek()!='<')return out;this.i++;while(this.peek()!='>'){const c=this.s.indexOf(':',this.i);const n=this.s.slice(this.i,c);this.i=c;const b=[];while(this.peek()==':'){this.i++;if(this.peek()!=':'&&this.peek()!='>'&&this.peek()!=undefined){b.push(this.field())}}const v=new TVar(n,b.length?b:null,this.decl);this.tv[n]=v;out.push(v)}this.i++;return out}
 field(){const c=this.s[this.i];
  if(c=='L'){this.i++;let name='',owner=null,res=null;
   for(;;){const st=this.i;while(!'<;.'.includes(this.s[this.i]))this.i++;name+=(name?'$':'')+this.s.slice(st,this.i);let args=null;
    if(this.peek()=='<'){this.i++;args=[];while(this.peek()!='>')args.push(this.arg());this.i++}
    const raw=JClass.of('L'+name+';');res=args?new PType(raw,args,owner):raw;
    if(this.peek()=='.'){this.i++;owner=res;continue}this.i++;return res}}
  if(c=='T'){const e=this.s.indexOf(';',this.i);const n=this.s.slice(this.i+1,e);this.i=e+1;return this.tv[n]||new TVar(n,null,this.decl)}
  if(c=='['){this.i++;const comp=this.field();return comp instanceof JClass?JClass.of('['+comp.d):new GArr(comp)}
  this.i++;return JClass.of(c);
 }
 arg(){const c=this.peek();if(c=='*'){this.i++;return new Wild([JClass.of('Ljava/lang/Object;')],[])}if(c=='+'){this.i++;return new Wild([this.field()],[])}if(c=='-'){this.i++;return new Wild([JClass.of('Ljava/lang/Object;')],[this.field()])}return this.field()}
}
const ANN_SIG='Ldalvik/annotation/Signature;';
const sigOf=list=>{const a=(list||[]).find(x=>x.type==ANN_SIG);return a?toArr(a.el.value).join(''):null};
const clsAnn=d=>{const c=vm.cls(d)||vm.SH&&vm.SH[d];if(!c||!c.anns)return null;return c.anns()};
// טיפוסים גנריים של מחלקה: <T> extends Super<X> implements I<Y>
JClass.prototype.genInfo=function(){
 if(this._gi)return this._gi;const an=clsAnn(this.d),sig=an&&sigOf(an.cls);
 if(!sig)return this._gi={tp:[],sup:null,ifs:null};
 const p=new SigP(sig,this);const tp=p.typeParams();const sup=p.field();const ifs=[];while(p.i<sig.length)ifs.push(p.field());
 return this._gi={tp,sup,ifs,tv:p.tv};
};
Object.assign(JClass.prototype,{
 getGenericSuperclass(){const g=this.genInfo();return g.sup||this.getSuperclass()},
 getGenericInterfaces(){const g=this.genInfo();const r=g.ifs&&g.ifs.length?g.ifs:this.getInterfaces();r.$t='Ljava/lang/reflect/Type;';return r},
 getTypeParameters(){const a=this.genInfo().tp.slice();a.$t='Ljava/lang/reflect/TypeVariable;';return a},
 getAnnotation(c){const an=clsAnn(this.d);return an?findAnn(an.cls,c):null},
 isAnnotationPresent(c){return!!this.getAnnotation(c)},
 getAnnotations(){const an=clsAnn(this.d);return annArr(an?an.cls:[])},getDeclaredAnnotations(){return this.getAnnotations()},
 isAnnotation(){const c=vm.cls(this.d);return!!(c&&c.acc&0x2000)},
 isRecord(){return false},isSealed(){return false},getRecordComponents(){return null},getNestHost(){return this},
 getSimpleName(){let n=jname(this.d);if(this.d[0]=='[')return JClass.of(this.d.slice(1)).getSimpleName()+'[]';n=n.slice(n.lastIndexOf('.')+1);const i=n.lastIndexOf('$');if(i>=0){n=n.slice(i+1);if(/^\d+$/.test(n))return''}return n},
 getName(){const d=this.d;if(!d)return"java.lang.Object";if(d[0]=='[')return d.replace(/\//g,'.');const P={Z:'boolean',B:'byte',S:'short',C:'char',I:'int',J:'long',F:'float',D:'double',V:'void'};return P[d]||jname(d)},
});
JField.prototype.getGenericType=function(){const an=clsAnn(this.cls);const sig=an&&sigOf(an.f[this.n]);if(!sig)return this.getType();const p=new SigP(sig,JClass.of(this.cls));const gi=JClass.of(this.cls).genInfo();if(gi.tv)Object.assign(p.tv,gi.tv);return p.field()};
Object.assign(JField.prototype,{
 getModifiers(){const c=vm.cls(this.cls);const f=c&&(this.st?c.sf:c.ifl).find(x=>x.name==this.n);return f&&f.acc!=null?f.acc&0xffff:this.st?8:1},
 getAnnotation(c){const an=clsAnn(this.cls);return an?findAnn(an.f[this.n],c):null},isAnnotationPresent(c){return!!this.getAnnotation(c)},getAnnotations(){const an=clsAnn(this.cls);return annArr(an?an.f[this.n]:[])},getDeclaredAnnotations(){return this.getAnnotations()},
 isSynthetic(){return!!(this.getModifiers()&0x1000)},isEnumConstant(){return!!(this.getModifiers()&0x4000)},toGenericString(){return this.n},toString(){return this.getType().getName()+' '+jname(this.cls)+'.'+this.n},
 equals(o){return o instanceof JField&&o.cls==this.cls&&o.n==this.n},hashCode(){return Str.hashCode(this.cls+this.n)},
});
const mKey=m=>m.name+m.sig;
Object.assign(JMethod.prototype,{
 msig(){if(!this.m)return null;const an=clsAnn(this.m.cls.name);return an&&sigOf(an.m[mKey(this.m)])},
 parseSig(){const s=this.msig();if(!s)return null;const p=new SigP(s,this);const gi=JClass.of(this.m.cls.name).genInfo();if(gi.tv)Object.assign(p.tv,gi.tv);p.typeParams();p.i++;const ps=[];while(p.peek()!=')')ps.push(p.field());p.i++;const ret=p.peek()=='V'?JClass.of('V'):p.field();return{ps,ret}},
 getGenericReturnType(){const g=this.parseSig();return g?g.ret:this.getReturnType()},
 getGenericParameterTypes(){const g=this.parseSig();const a=g?g.ps:this.getParameterTypes();a.$t='Ljava/lang/reflect/Type;';return a},
 getAnnotation(c){if(!this.m)return null;const an=clsAnn(this.m.cls.name);return an?findAnn(an.m[mKey(this.m)],c):null},isAnnotationPresent(c){return!!this.getAnnotation(c)},
 getAnnotations(){if(!this.m)return annArr([]);const an=clsAnn(this.m.cls.name);return annArr(an?an.m[mKey(this.m)]:[])},getDeclaredAnnotations(){return this.getAnnotations()},
 getParameterAnnotations(){const n=this.m?this.m.params.length:0;const an=this.m&&clsAnn(this.m.cls.name);const l=an&&an.p[mKey(this.m)]||[];const r=[];for(let i=0;i<n;i++)r.push(annArr(l[i]||[]));r.$t='[Ljava/lang/annotation/Annotation;';return r},
 getExceptionTypes(){return[]},getGenericExceptionTypes(){return[]},isVarArgs(){return!!(this.m&&this.m.acc&0x80)},isBridge(){return!!(this.m&&this.m.acc&0x40)},isSynthetic(){return!!(this.m&&this.m.acc&0x1000)},isDefault(){return false},
 getModifiers(){return this.m?this.m.acc&0xffff:1},getTypeParameters(){return[]},getDefaultValue(){if(!this.m)return null;const an=clsAnn(this.m.cls.name);const d=an&&an.cls.find(a=>a.type=='Ldalvik/annotation/AnnotationDefault;');const v=d&&d.el.value&&d.el.value.el[this.m.name];return v===undefined?null:annVal(v)},
 equals(o){return o instanceof JMethod&&o.m===this.m},hashCode(){return Str.hashCode(this.getName())},toString(){return this.getName()},
});
JMethod.prototype.invoke=(orig=>function(o,...a){if(this.m&&!this.m.cf&&!this.m.static&&o){const oo=o.$app||o;if(oo.$c){const m=vm.findByName(oo.$c,this.m.name,this.m.params.length);if(m){const args=a.length==1&&(Array.isArray(a[0])||a[0]==null)?(a[0]||[]):a;const r=vm.callM(m,[oo,...args]);return r===undefined?null:r}}}return orig.call(this,o,...a)})(JMethod.prototype.invoke);
// ערך של annotation → אובייקט Java
function annVal(v){
 if(v==null)return null;if(Array.isArray(v)){const a=v.map(annVal);a.$t=typeof v[0]=='string'?'Ljava/lang/String;':'Ljava/lang/Object;';return a}
 if(typeof v=='object'){if(v.$type)return JClass.of(v.$type);if(v.$enum){const f=v.$enum;vm.clinit(f.cls);const s=vm.S[f.cls];return s?s[f.name]??null:null}if(v.$ann)return mkAnn(v)}
 return v;
}
function mkAnn(a){
 const t={$cn:a.type,$ifs:[a.type,'Ljava/lang/annotation/Annotation;'],annotationType:()=>JClass.of(a.type),toString:()=>'@'+jname(a.type)+'()',hashCode:()=>Str.hashCode(a.type),equals:o=>o&&o.$cn==a.type};
 let defs=null;
 return new Proxy(t,{get(o,k){if(k in o)return o[k];if(typeof k!='string'||k[0]=='$'||k=='then'||k=='constructor')return undefined;
  if(k in a.el){const v=annVal(a.el[k]);return()=>v}
  if(!defs){const an=clsAnn(a.type);const d=an&&an.cls.find(x=>x.type=='Ldalvik/annotation/AnnotationDefault;');defs=d&&d.el.value?d.el.value.el:{}}
  if(k in defs){const v=annVal(defs[k]);return()=>v}
  return()=>null}});
}
const visible=l=>(l||[]).filter(x=>x.vis!==0&&!x.type.startsWith('Ldalvik/annotation/'));
const findAnn=(l,c)=>{if(!c)return null;const a=visible(l).find(x=>x.type==c.d);return a?mkAnn(a):null};
const annArr=l=>{const r=visible(l).map(mkAnn);r.$t='Ljava/lang/annotation/Annotation;';return r};
def('java.lang.annotation.Annotation',{});
// מחלקות קטנות שהדיווחים הראו
Object.assign(LIB['Ljava/util/concurrent/Executors;'].prototype,{allowCoreThreadTimeOut(){},setKeepAliveTime(){},setCorePoolSize(){},setMaximumPoolSize(){},getCorePoolSize(){return 1},getActiveCount(){return 0},getQueue(){const l=new(LIB['Ljava/util/ArrayList;'])();l.$init();return l},setRejectedExecutionHandler(){},prestartAllCoreThreads(){return 0},getPoolSize(){return 1}});
PM.queryIntentContentProviders=()=>listOf([]);PM.queryContentProviders=()=>listOf([]);
