// מימוש של ספריית Java הבסיסית (java.lang / java.util / org.json / java.io) מעל JavaScript
const Str={},Num={};
const txt=x=>x==null?'null':typeof x=='string'?x:typeof x=='number'?jnum(x):typeof x=='boolean'||typeof x=='bigint'?String(x):x.$app?jstr(x.$app):jstr(x);
// הצגת מספר כמו ב-Java (שלם בלי נקודה, double עם ‎.0)
function jnum(x){return String(x)}
function jstr(o){
 if(o==null)return'null';if(typeof o!='object')return txt(o);
 if(o.$c)return vm.call(o,'toString')??(jname(o.$c.name)+'@'+(o.id||0).toString(16));
 if(Array.isArray(o))return'['+(o.$t||'L')+'@'+(o.id||(o.id=++vm.ids)).toString(16);
 if(typeof o.toString=='function'&&o.toString!==Object.prototype.toString)return o.toString();
 return(jname(vm.typeOf(o))||'Object')+'@'+(o.id||(o.id=++vm.ids)).toString(16);
}
const jeq=(a,b)=>{if(a===b)return true;if(a==null||b==null)return false;if(typeof a=='object'){if(a.$c)return!!vm.call(a,'equals',[b]);if(typeof a.equals=='function')return!!a.equals(b);return false}return a==b};
const jhash=a=>{if(a==null)return 0;if(typeof a=='bigint')return Number(BigInt.asIntN(32,a^(a>>32n)));if(typeof a=='string')return Str.hashCode(a);if(typeof a=='number')return Number.isInteger(a)?a|0:Math.trunc(a*1000)|0;if(typeof a=='boolean')return a?1231:1237;if(a.$c){const h=vm.call(a,'hashCode');return h??(a.id||(a.id=++vm.ids))}if(typeof a.hashCode=='function')return a.hashCode();return a.id||(a.id=++vm.ids)};
const jcmp=(a,b)=>{if(typeof a=='string')return a<b?-1:a>b?1:0;if(typeof a=='number')return a<b?-1:a>b?1:0;if(a&&a.$c)return vm.call(a,'compareTo',[b])|0;if(a&&a.compareTo)return a.compareTo(b);return 0};
const cmpFn=c=>c?(a,b)=>vm.call(c,'compare',[a,b])|0:jcmp;
class JObject{$init(){}equals(o){return this===o}hashCode(){return this.id||(this.id=++vm.ids)}toString(){if(this.$app&&this.$app.$c&&!this.$cn)return jname(this.$app.$c.name)+"@"+this.hashCode().toString(16);return jname(this.$cn||this.constructor.$jn||'Ljava/lang/Object;')+'@'+this.hashCode().toString(16)}getClass(){if(this.$app&&this.$app.$c)return JClass.of(this.$app.$c.name);return JClass.of(this.$cn||this.constructor.$jn||'Ljava/lang/Object;')}}
def('java.lang.Object',JObject);
// ---------- חריגות ----------
class JThrowable extends JObject{
 $init(a,b){if(typeof a=='string'||a===null)this.m=a,this.cause=b||null;else if(a&&typeof a=='object')this.cause=a,this.m=a.toString?jstr(a):null}
 getMessage(){return this.m??null}getLocalizedMessage(){return this.m??null}getCause(){return this.cause||null}initCause(c){this.cause=c;return this}
 toString(){const n=jname(this.$app?this.$app.$c.name:this.$cn||this.constructor.$jn);const m=this.$app?vm.call(this.$app,'getMessage'):this.m;return n+(m!=null?': '+m:'')}
 printStackTrace(){log('W','System.err',this.toString())}getStackTrace(){return[]}setStackTrace(){}addSuppressed(){}fillInStackTrace(){return this}
}
def('java.lang.Throwable',JThrowable);
for(const[n,p]of[['java.lang.Exception','java.lang.Throwable'],['java.lang.Error','java.lang.Throwable'],['java.lang.RuntimeException','java.lang.Exception'],
 ['java.lang.IllegalArgumentException','java.lang.RuntimeException'],['java.lang.IllegalStateException','java.lang.RuntimeException'],['java.lang.NullPointerException','java.lang.RuntimeException'],
 ['java.lang.ArithmeticException','java.lang.RuntimeException'],['java.lang.NumberFormatException','java.lang.IllegalArgumentException'],['java.lang.IndexOutOfBoundsException','java.lang.RuntimeException'],
 ['java.lang.ArrayIndexOutOfBoundsException','java.lang.IndexOutOfBoundsException'],['java.lang.StringIndexOutOfBoundsException','java.lang.IndexOutOfBoundsException'],
 ['java.lang.UnsupportedOperationException','java.lang.RuntimeException'],['java.lang.ClassCastException','java.lang.RuntimeException'],['java.lang.NegativeArraySizeException','java.lang.RuntimeException'],
 ['java.lang.SecurityException','java.lang.RuntimeException'],['java.lang.InterruptedException','java.lang.Exception'],['java.lang.CloneNotSupportedException','java.lang.Exception'],
 ['java.lang.ClassNotFoundException','java.lang.Exception'],['java.lang.ReflectiveOperationException','java.lang.Exception'],['java.lang.NoSuchMethodException','java.lang.ReflectiveOperationException'],['java.lang.NoSuchFieldException','java.lang.ReflectiveOperationException'],
 ['java.lang.StackOverflowError','java.lang.Error'],['java.lang.OutOfMemoryError','java.lang.Error'],['java.lang.AssertionError','java.lang.Error'],['java.lang.LinkageError','java.lang.Error'],['java.lang.NoClassDefFoundError','java.lang.LinkageError'],['java.lang.UnsatisfiedLinkError','java.lang.LinkageError'],['java.lang.ExceptionInInitializerError','java.lang.LinkageError'],
 ['java.io.IOException','java.lang.Exception'],['java.io.FileNotFoundException','java.io.IOException'],['java.io.UnsupportedEncodingException','java.io.IOException'],['java.io.EOFException','java.io.IOException'],
 ['java.net.MalformedURLException','java.io.IOException'],['java.net.UnknownHostException','java.io.IOException'],['java.net.SocketTimeoutException','java.io.IOException'],
 ['java.util.NoSuchElementException','java.lang.RuntimeException'],['java.util.ConcurrentModificationException','java.lang.RuntimeException'],['java.util.concurrent.ExecutionException','java.lang.Exception'],['java.util.concurrent.TimeoutException','java.lang.Exception'],
 ['org.json.JSONException','java.lang.Exception'],['java.text.ParseException','java.lang.Exception'],['java.security.NoSuchAlgorithmException','java.lang.Exception'],['java.security.GeneralSecurityException','java.lang.Exception'],
 ['android.content.ActivityNotFoundException','java.lang.RuntimeException'],['android.os.RemoteException','java.lang.Exception'],['android.content.res.Resources$NotFoundException','java.lang.RuntimeException'],
 ['android.view.WindowManager$BadTokenException','java.lang.RuntimeException'],['kotlin.KotlinNullPointerException','java.lang.NullPointerException'],['kotlin.UninitializedPropertyAccessException','java.lang.RuntimeException'],['kotlin.NotImplementedError','java.lang.Error']]){
 const P=LIB[desc(p)];const C=class extends P{};C.$jn=desc(n);def(n,C);
}
// ---------- String ----------
const chr=x=>typeof x=='number'?String.fromCharCode(x):x;
const JPCLS={Alpha:'A-Za-z',Alnum:'A-Za-z0-9',Digit:'0-9',Upper:'A-Z',Lower:'a-z',XDigit:'0-9a-fA-F',Space:' \\t\\n\\x0B\\f\\r',Punct:'!-\\/:-@\\[-`{-~',Graph:'!-~',Print:' -~',Blank:' \\t',Cntrl:'\\x00-\\x1F\\x7F',ASCII:'\\x00-\\x7F',javaLowerCase:'\\p{Ll}',javaUpperCase:'\\p{Lu}',javaLetter:'\\p{L}',javaDigit:'\\p{Nd}',javaLetterOrDigit:'\\p{L}\\p{N}',javaWhitespace:'\\s',IsAlphabetic:'\\p{Alphabetic}',IsLetter:'\\p{L}',IsDigit:'\\p{Nd}',L:'\\p{L}',N:'\\p{N}',Lu:'\\p{Lu}',Ll:'\\p{Ll}',InGreek:'\\u0370-\\u03FF',IsLatin:'\\p{Script=Latin}'};
const jreSrc=s=>{s=String(s).replace(/\\Q(.*?)(?:\\E|$)/gs,(m,x)=>x.replace(/[.*+?^${}()|[\]\\\/-]/g,'\\$&'));let o='',cls=0;for(let i=0;i<s.length;i++){const c=s[i];if(c=='\\'){const n=s[i+1];if((n=='p'||n=='P')&&s[i+2]=='{'){const j=s.indexOf('}',i);const nm=s.slice(i+3,j).replace(/^Is(?=[A-Z][a-z]+$)/,'');const v=JPCLS[nm]||JPCLS['Is'+nm];i=j;if(!v){o+='\\'+n+'{'+nm+'}';continue}if(n=='P')o+=cls?'':'[^'+v+']';else o+=cls?v:'['+v+']';continue}if(!cls&&n=='A'){o+='^';i++;continue}if(!cls&&(n=='z'||n=='Z')){o+='$';i++;continue}if(n=='h'){o+=cls?' \\t\\xA0':'[ \\t\\xA0]';i++;continue}o+=c+(n??'');i++;continue}if(c=='['){if(cls&&s[i+1]!==':'){cls++;continue}cls++;o+=c;if(s[i+1]=='^'){o+='^';i++}if(s[i+1]==']'){o+='\\]';i++}continue}if(c==']'&&cls){cls--;if(!cls)o+=c;continue}if(c=='&'&&cls&&s[i+1]=='&'){i++;continue}o+=c}return o.replace(/\(\?<([a-zA-Z])/g,'(?<$1').replace(/\(\?>/g,'(?:').replace(/(?<!\\)([*+?}])\+/g,'$1')};
// בקוד שלנו (במצב יוניקוד) אסור לסמן \ לפני תו רגיל, וב-Java מותר
const jesc=s=>s.replace(/\\([\s\S])/g,(m,c)=>/[A-Za-z0-9^$\\.*+?()[\]{}|\/]/.test(c)?m:c=='-'?'\\x2d':c);
const jre=s=>{const src=jesc(jreSrc(s));try{return new RegExp(src,'gu')}catch(e){}try{return new RegExp(src,'g')}catch(e){}return new RegExp(String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g')};
const sioobe=(s,i)=>vm.thr('Ljava/lang/StringIndexOutOfBoundsException;','length='+s.length+'; index='+i);
Object.assign(Str,{
 length:s=>s.length,charAt:(s,i)=>{if(i<0||i>=s.length)sioobe(s,i);return s.charCodeAt(i)},codePointAt:(s,i)=>s.codePointAt(i),equals:(s,o)=>s===o,isEmpty:s=>s.length==0,isBlank:s=>s.trim().length==0,toString:s=>s,
 substring:(s,a,b)=>{if(b===undefined)b=s.length;if(a<0||b>s.length||a>b)sioobe(s,a<0?a:b);return s.substring(a,b)},subSequence:(s,a,b)=>s.substring(a,b),
 indexOf:(s,x,f)=>s.indexOf(chr(x),f),lastIndexOf:(s,x,f)=>f===undefined?s.lastIndexOf(chr(x)):s.lastIndexOf(chr(x),f),contains:(s,x)=>s.includes(txt(x)),
 toUpperCase:s=>s.toUpperCase(),toLowerCase:s=>s.toLowerCase(),trim:s=>s.replace(/^[\x00-\x20]+|[\x00-\x20]+$/g,''),strip:s=>s.trim(),stripLeading:s=>s.trimStart(),stripTrailing:s=>s.trimEnd(),
 concat:(s,x)=>s+x,equalsIgnoreCase:(s,o)=>o!=null&&s.toLowerCase()==String(o).toLowerCase(),startsWith:(s,x,o)=>s.startsWith(x,o||0),endsWith:(s,x)=>s.endsWith(x),
 replace:(s,a,b)=>s.split(chr(typeof a=='object'?txt(a):a)).join(chr(typeof b=='object'?txt(b):b)),replaceAll:(s,a,b)=>s.replace(jre(a),String(b).replace(/\$(\d)/g,'$$$1')),replaceFirst:(s,a,b)=>s.replace(new RegExp(jre(a).source,'u'),b),
 matches:(s,r)=>new RegExp('^(?:'+jre(r).source+')$','u').test(s),
 split:(s,x,lim)=>{let a=s.split(jre(x));if(lim>0){const p=s.split(jre(x));a=p.slice(0,lim-1);if(p.length>=lim){let i=0,pos=0;const re=jre(x);let m;let cnt=0;while(cnt<lim-1&&(m=re.exec(s))){pos=m.index+m[0].length;cnt++;if(!m[0].length)re.lastIndex++}a.push(s.slice(pos))}}else if(!lim){while(a.length&&a[a.length-1]==='')a.pop();if(s==='')a=['']}if(a.length>1&&a[0]===''&&s.length&&new RegExp('^(?:'+jre(x).source+')','u').exec(s)?.[0]==='')a.shift();a.$t='Ljava/lang/String;';return a},
 compareTo:(s,o)=>{const n=Math.min(s.length,o.length);for(let i=0;i<n;i++){const d=s.charCodeAt(i)-o.charCodeAt(i);if(d)return d}return s.length-o.length},
 compareToIgnoreCase:(s,o)=>Str.compareTo(s.toLowerCase(),o.toLowerCase()),
 hashCode:s=>{let h=0;for(let i=0;i<s.length;i++)h=Math.imul(h,31)+s.charCodeAt(i)|0;return h},
 toCharArray:s=>{const a=Array.from({length:s.length},(_,i)=>s.charCodeAt(i));a.$t='C';return a},getChars:(s,a,b,dst,o)=>{for(let i=a;i<b;i++)dst[o+i-a]=s.charCodeAt(i)},
 getBytes:(s,cs)=>{let b;if(cs&&/^(iso-8859-1|us-ascii|ascii|latin1)$/i.test(String(cs.$name||cs)))b=Array.from(s,c=>c.charCodeAt(0)<<24>>24);else b=Array.from(new TextEncoder().encode(s),x=>x<<24>>24);b.$t='B';return b},
 intern:s=>s,repeat:(s,n)=>s.repeat(n),chars:s=>{const a=[...s].map(c=>c.charCodeAt(0));return new JStream(a)},lines:s=>new JStream(s.split(/\r?\n/)),
 format:(...a)=>jformat(...a),regionMatches:(s,...a)=>{let ic=false;if(typeof a[0]=='boolean')ic=a.shift();const[o,t,oo,l]=a;let x=s.substr(o,l),y=String(t).substr(oo,l);if(ic){x=x.toLowerCase();y=y.toLowerCase()}return x.length==l&&x===y},
 contentEquals:(s,o)=>s===txt(o),codePointCount:(s,a,b)=>[...s.slice(a,b)].length,offsetByCodePoints:(s,i,o)=>i+o,getClass:s=>JClass.of('Ljava/lang/String;'),
});
Object.assign(Num,{intValue:x=>x|0,longValue:x=>Math.trunc(x),doubleValue:x=>x,floatValue:x=>x,shortValue:x=>x<<16>>16,byteValue:x=>x<<24>>24,booleanValue:x=>!!x,charValue:x=>x,
 toString:x=>txt(x),equals:(x,o)=>typeof o=='number'&&x===o,hashCode:x=>x|0,compareTo:(a,b)=>a<b?-1:a>b?1:0,isNaN:x=>x!=x,isInfinite:x=>!isFinite(x)&&x==x,getClass:x=>JClass.of('Ljava/lang/Integer;')});
// String.format של Java
function jformat(...a){
 if(typeof a[0]!='string')a.shift();let[f,v]=a;if(!Array.isArray(v))v=a.slice(1);let i=0;
 return f.replace(/%(\d+\$)?([-#+ 0,(]*)(\d+)?(\.\d+)?([a-zA-Z%])/g,(m,ix,fl,w,p,t)=>{
  if(t=='%')return'%';if(t=='n')return'\n';
  let x=ix?v[parseInt(ix)-1]:v[i++];let s;
  switch(t.toLowerCase()){
   case'd':{x=typeof x=='number'?Math.trunc(x):+x;s=String(Math.abs(x));if(fl.includes(','))s=s.replace(/\B(?=(\d{3})+(?!\d))/g,',');if(x<0)s='-'+s;else if(fl.includes('+'))s='+'+s;break}
   case'f':{x=+x;s=Math.abs(x).toFixed(p?+p.slice(1):6);if(fl.includes(',')){const[a,b]=s.split('.');s=a.replace(/\B(?=(\d{3})+(?!\d))/g,',')+(b?'.'+b:'')}if(x<0||Object.is(x,-0)&&0)s='-'+s;else if(fl.includes('+'))s='+'+s;break}
   case'e':s=(+x).toExponential(p?+p.slice(1):6).replace(/e([+-])(\d)$/,'e$10$2');break;
   case'x':s=(x<0?(x>>>0):x).toString(16);break;case'o':s=(x>>>0).toString(8);break;
   case'c':s=typeof x=='number'?String.fromCharCode(x):String(x);break;
   case'b':s=String(x!=null&&x!==false&&x!==0);break;
   case'g':s=String(+(+x).toPrecision(p?+p.slice(1):6));break;
   default:s=txt(x);if(p)s=s.slice(0,+p.slice(1));
  }
  if(t==t.toUpperCase())s=s.toUpperCase();
  if(w&&s.length<+w)s=fl.includes('-')?s.padEnd(+w):fl.includes('0')&&t!='s'?(s[0]=='-'?'-'+s.slice(1).padStart(+w-1,'0'):s.padStart(+w,'0')):s.padStart(+w);
  return s;
 });
}
const nfe=s=>vm.thr('Ljava/lang/NumberFormatException;','For input string: "'+s+'"');
const pInt=(s,r=10)=>{if(s==null)nfe(s);s=String(s);const re=r==10?/^[+-]?\d+$/:r==16?/^[+-]?[0-9a-f]+$/i:/^[+-]?[0-9a-z]+$/i;if(!re.test(s))nfe(s);const v=parseInt(s,r);if(v>2147483647||v<-2147483648)nfe(s);return v};
const pLong=(s,r=10)=>{if(s==null||!/^[+-]?[0-9a-z]+$/i.test(s))nfe(s);const v=LN(BigInt.asIntN(64,r==10?BigInt(s):BigInt.asIntN(64,[...String(s).toLowerCase()].reduce((a,c)=>a*BigInt(r)+BigInt(parseInt(c,r)),0n))));return v};
const pDbl=s=>{s=String(s).trim();if(!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?[fFdD]?$|^[+-]?(NaN|Infinity)$/.test(s))nfe(s);return parseFloat(s)};
const box={valueOf:x=>typeof x=='string'?pInt(x):x,hashCode:x=>x|0,compare:(a,b)=>a<b?-1:a>b?1:0,signum:x=>Math.sign(x),abs:Math.abs,max:Math.max,min:Math.min,sum:(a,b)=>a+b};
def('java.lang.Number',class extends JObject{$init(){}byteValue(){return(vm.call(this.$app||this,'intValue',[])|0)<<24>>24}shortValue(){return(vm.call(this.$app||this,'intValue',[])|0)<<16>>16}});
def('java.lang.Integer',{...box,parseInt:pInt,valueOf:(x,r)=>typeof x=='string'?pInt(x,r):x,toString:(x,r)=>x==null?'null':(x|0).toString(r||10),toHexString:x=>(x>>>0).toString(16),toBinaryString:x=>(x>>>0).toString(2),toOctalString:x=>(x>>>0).toString(8),
 MAX_VALUE:2147483647,MIN_VALUE:-2147483648,SIZE:32,BYTES:4,bitCount:x=>{x>>>=0;let c=0;while(x){c+=x&1;x>>>=1}return c},reverse:x=>{let r=0;for(let i=0;i<32;i++){r=(r<<1)|(x&1);x>>>=1}return r|0},highestOneBit:x=>x?1<<(31-Math.clz32(x)):0,numberOfLeadingZeros:Math.clz32,numberOfTrailingZeros:x=>x?31-Math.clz32(x&-x):32,decode:s=>/^[+-]?0x/i.test(s)?parseInt(s,16):pInt(s),parseUnsignedInt:s=>pInt(s)|0,rotateLeft:(x,n)=>(x<<n)|(x>>>(32-n)),toUnsignedLong:x=>x>>>0,TYPE:JClass.of('I')});
def('java.lang.Long',{...box,parseLong:pLong,valueOf:x=>typeof x=='string'?pLong(x):x,toString:(x,r)=>LB(x).toString(r||10),toHexString:x=>BigInt.asUintN(64,LB(x)).toString(16),toBinaryString:x=>BigInt.asUintN(64,LB(x)).toString(2),MAX_VALUE:9223372036854775807n,MIN_VALUE:-9223372036854775808n,hashCode:x=>Number(BigInt.asIntN(32,LB(x)^(LB(x)>>32n))),numberOfTrailingZeros:x=>{if(!x)return 64;let b=BigInt(x),n=0;while(!(b&1n)){b>>=1n;n++}return n},bitCount:x=>[...BigInt.asUintN(64,BigInt(x)).toString(2)].filter(c=>c=='1').length,signum:x=>Math.sign(x),TYPE:JClass.of('J')});
const dblStr=x=>{if(x!=x)return'NaN';if(!isFinite(x))return x>0?'Infinity':'-Infinity';if(Number.isInteger(x)&&Math.abs(x)<1e7)return x.toFixed(1);const a=Math.abs(x);if(a>=1e-3&&a<1e7)return String(x);return x.toExponential().replace('e+','E').replace('e','E').replace(/^(-?\d)E/,'$1.0E')};
const fltStr=x=>{if(x!=x||!isFinite(x)||Number.isInteger(x))return dblStr(x);let p=1;while(p<9&&Math.fround(+x.toPrecision(p))!==x)p++;return dblStr(+x.toPrecision(p))};
def('java.lang.Double',{...box,parseDouble:pDbl,valueOf:x=>typeof x=='string'?pDbl(x):x,toString:x=>dblStr(x),isNaN:x=>x!=x,isInfinite:x=>!isFinite(x)&&x==x,isFinite:x=>isFinite(x),MAX_VALUE:Number.MAX_VALUE,MIN_VALUE:Number.MIN_VALUE,POSITIVE_INFINITY:Infinity,NEGATIVE_INFINITY:-Infinity,NaN:NaN,doubleToLongBits:x=>d2l(x),doubleToRawLongBits:x=>d2l(x),longBitsToDouble:x=>l2d(x),hashCode:x=>{const b=BigInt(d2l(x));return Number(BigInt.asIntN(32,b^(b>>32n)))},TYPE:JClass.of('D')});
def('java.lang.Float',{...box,parseFloat:s=>Math.fround(pDbl(s)),valueOf:x=>typeof x=='string'?Math.fround(pDbl(x)):x,toString:x=>fltStr(x),isNaN:x=>x!=x,isInfinite:x=>!isFinite(x)&&x==x,isFinite:x=>isFinite(x),MAX_VALUE:3.4028234663852886e38,MIN_VALUE:1.401298464324817e-45,POSITIVE_INFINITY:Infinity,NEGATIVE_INFINITY:-Infinity,NaN:NaN,floatToIntBits:f2i,floatToRawIntBits:f2i,intBitsToFloat:i2f,TYPE:JClass.of('F')});
def('java.lang.Short',{...box,parseShort:s=>pInt(s)<<16>>16,valueOf:x=>typeof x=='string'?pInt(x)<<16>>16:x,toString:x=>String(x),MAX_VALUE:32767,MIN_VALUE:-32768});
def('java.lang.Byte',{...box,parseByte:s=>pInt(s)<<24>>24,valueOf:x=>typeof x=='string'?pInt(x)<<24>>24:x,toString:x=>String(x),MAX_VALUE:127,MIN_VALUE:-128});
def('java.lang.Boolean',{valueOf:x=>typeof x=='string'?x.toLowerCase()=='true':!!x,parseBoolean:x=>x!=null&&String(x).toLowerCase()=='true',toString:x=>String(!!x),TRUE:1,FALSE:0,compare:(a,b)=>(+a)-(+b),hashCode:x=>x?1231:1237,logicalAnd:(a,b)=>a&&b,logicalOr:(a,b)=>a||b,logicalXor:(a,b)=>a!=b,TYPE:JClass.of('Z')});
const cc=c=>typeof c=='string'?c:String.fromCharCode(c);
def('java.lang.Character',{valueOf:x=>typeof x=='string'?x.charCodeAt(0):x,isDigit:c=>/\p{Nd}/u.test(cc(c)),isLetter:c=>/\p{L}/u.test(cc(c)),isLetterOrDigit:c=>/[\p{L}\p{Nd}]/u.test(cc(c)),isWhitespace:c=>/\s/.test(cc(c)),isSpaceChar:c=>/\s/.test(cc(c)),
 isUpperCase:c=>{const s=cc(c);return s!=s.toLowerCase()},isLowerCase:c=>{const s=cc(c);return s!=s.toUpperCase()},toUpperCase:c=>typeof c=='number'&&c>65535?c:cc(c).toUpperCase().charCodeAt(0),toLowerCase:c=>cc(c).toLowerCase().charCodeAt(0),
 toString:c=>cc(c),getNumericValue:c=>{const v=parseInt(cc(c),36);return isNaN(v)?-1:v},digit:(c,r)=>{const v=parseInt(cc(c),r);return isNaN(v)?-1:v},forDigit:(d,r)=>d.toString(r).charCodeAt(0),isAlphabetic:c=>/\p{L}/u.test(cc(c)),
 compare:(a,b)=>cc(a).charCodeAt(0)-cc(b).charCodeAt(0),hashCode:c=>cc(c).charCodeAt(0),toChars:c=>{const a=[...String.fromCodePoint(c)].map(x=>x.charCodeAt(0));a.$t='C';return a},charCount:c=>c>65535?2:1,isSurrogate:c=>{c=cc(c).charCodeAt(0);return c>=0xd800&&c<=0xdfff},isHighSurrogate:c=>{c=cc(c).charCodeAt(0);return c>=0xd800&&c<=0xdbff},isLowSurrogate:c=>{c=cc(c).charCodeAt(0);return c>=0xdc00&&c<=0xdfff},toCodePoint:(h,l)=>String(cc(h)+cc(l)).codePointAt(0),getType:c=>0,isISOControl:c=>cc(c).charCodeAt(0)<32,MIN_VALUE:0,MAX_VALUE:65535});
def('java.lang.Math',{...Object.fromEntries(['abs','max','min','pow','sqrt','cbrt','floor','ceil','sin','cos','tan','asin','acos','atan','atan2','exp','log','log10','log1p','expm1','sinh','cosh','tanh','hypot','random','sign'].map(k=>[k,Math[k]])),
 round:x=>Math.floor(x+.5),rint:x=>{const r=Math.round(x);return Math.abs(x%1)==.5&&r%2?r-1:r},signum:Math.sign,toRadians:x=>x*Math.PI/180,toDegrees:x=>x*180/Math.PI,PI:Math.PI,E:Math.E,
 floorDiv:(a,b)=>Math.floor(a/b),floorMod:(a,b)=>((a%b)+b)%b,addExact:(a,b)=>a+b,multiplyExact:(a,b)=>a*b,subtractExact:(a,b)=>a-b,toIntExact:x=>x|0,ulp:x=>Number.EPSILON*Math.abs(x),clamp:(v,a,b)=>Math.min(Math.max(v,a),b),negateExact:x=>-x,absExact:Math.abs,fma:(a,b,c)=>a*b+c,copySign:(m,s)=>Math.abs(m)*(Math.sign(s)||1)});
LIB['Ljava/lang/StrictMath;']=LIB['Ljava/lang/Math;'];
// ---------- StringBuilder ----------
class SB extends JObject{
 $init(x){this.s=typeof x=='string'?x:x&&typeof x=='object'?txt(x):''}
 append(x,a,b){if(Array.isArray(x)&&x.$t=='C'){const o=a??0,l=b??x.length;for(let i=o;i<o+l;i++)this.s+=String.fromCharCode(x[i]);return this}if(typeof a=='number'&&typeof x=='string')x=x.substring(a,b);this.s+=txt(x);return this}
 toString(){return this.s}length(){return this.s.length}charAt(i){if(i<0||i>=this.s.length)sioobe(this.s,i);return this.s.charCodeAt(i)}
 reverse(){this.s=[...this.s].reverse().join('');return this}insert(i,x){this.s=this.s.slice(0,i)+txt(x)+this.s.slice(i);return this}
 deleteCharAt(i){if(i<0||i>=this.s.length)sioobe(this.s,i);this.s=this.s.slice(0,i)+this.s.slice(i+1);return this}delete(a,b){this.s=this.s.slice(0,a)+this.s.slice(Math.min(b,this.s.length));return this}
 setLength(n){this.s=n<this.s.length?this.s.slice(0,n):this.s.padEnd(n,'\0')}setCharAt(i,c){this.s=this.s.slice(0,i)+chr(c)+this.s.slice(i+1)}
 replace(a,b,x){this.s=this.s.slice(0,a)+x+this.s.slice(Math.min(b,this.s.length));return this}indexOf(x,f){return this.s.indexOf(x,f)}lastIndexOf(x){return this.s.lastIndexOf(x)}
 substring(a,b){return this.s.substring(a,b)}subSequence(a,b){return this.s.substring(a,b)}isEmpty(){return!this.s.length}capacity(){return this.s.length+16}ensureCapacity(){}trimToSize(){}
 appendCodePoint(c){this.s+=String.fromCodePoint(c);return this}equals(o){return this===o}chars(){return Str.chars(this.s)}compareTo(o){return Str.compareTo(this.s,o.s)}
}
def(['java.lang.StringBuilder','java.lang.StringBuffer','java.lang.AbstractStringBuilder'],SB);
def('java.lang.String',{valueOf:(x,a,b)=>Array.isArray(x)&&x.$t=='C'?valueCtor('Ljava/lang/String;',{proto:{sig:'([C'}},[x,a,b].filter(v=>v!==undefined)):txt(x),format:jformat,join:(sep,list)=>{const a=Array.isArray(list)?list:list.toArray?list.toArray():[];return a.map(txt).join(sep)},copyValueOf:x=>valueCtor('Ljava/lang/String;',{proto:{sig:'([C'}},[x]),CASE_INSENSITIVE_ORDER:{compare:(a,b)=>Str.compareToIgnoreCase(a,b)}});
// ---------- System / Runtime / Thread ----------
class PS extends JObject{constructor(t){super();this.t=t}println(x){log(this.t,'System.'+(this.t=='W'?'err':'out'),x===undefined?'':txt(x))}print(x){log(this.t,'System.out',txt(x))}printf(f,...a){log(this.t,'System.out',jformat(f,...a));return this}format(f,...a){return this.printf(f,...a)}flush(){}close(){}write(){}}
def('java.io.PrintStream',PS);
const sysProps={'line.separator':'\n','file.separator':'/','path.separator':':','java.vm.name':'Dalvik','java.vm.version':'2.1.0','os.name':'Linux','os.arch':'aarch64','user.home':'','java.io.tmpdir':'/data/local/tmp','http.agent':'Dalvik/2.1.0 (Linux; U; Android 14)','java.specification.version':'0.9','user.language':'iw','user.region':'IL'};
def('java.lang.System',{out:new PS('I'),err:new PS('W'),currentTimeMillis:()=>Date.now(),nanoTime:()=>Math.round(performance.now()*1e6),
 arraycopy:(s,sp,d,dp,n)=>{if(s==null||d==null)vm.thr(NPE,'arraycopy');if(sp<0||dp<0||n<0||sp+n>s.length||dp+n>d.length)vm.thr(AIOOBE,'arraycopy');if(s===d&&sp<dp)for(let i=n-1;i>=0;i--)d[dp+i]=s[sp+i];else for(let i=0;i<n;i++)d[dp+i]=s[sp+i]},
 getProperty:(k,d)=>sysProps[k]??d??null,setProperty:(k,v)=>{const o=sysProps[k];sysProps[k]=v;return o??null},lineSeparator:()=>'\n',identityHashCode:o=>o==null?0:(o.id||(o.id=++vm.ids)),gc:()=>{},exit:()=>{host.exitApp()},getenv:()=>null,loadLibrary:n=>{vm.report('ספרייה native: lib'+n+'.so');(vm.nativeLibs||(vm.nativeLibs=[])).push('lib'+n+'.so')},load:n=>{vm.report('native: '+n)},runFinalization:()=>{},setOut:()=>{},setErr:()=>{}});
def('java.lang.Runtime',{getRuntime:()=>({availableProcessors:()=>4,maxMemory:()=>512*1048576,totalMemory:()=>256*1048576,freeMemory:()=>128*1048576,gc:()=>{},exec:()=>vm.thr('Ljava/io/IOException;','exec not supported'),addShutdownHook:()=>{}})});
class JThreadL extends JObject{
 $init(a,b){this.target=a&&typeof a=='object'?a:null;this.name=typeof a=='string'?a:typeof b=='string'?b:'Thread-'+(++vm.ids);this.alive=false;this.daemon=false}
 start(){
  if(this.started)vm.thr('Ljava/lang/IllegalThreadStateException;','already started');this.started=this.alive=true;const self=this;
  this.th=vm.spawn(th=>{const o=self.$app;if(o&&vm.threadCall(th,o,'run'))return true;if(self.target){const t=self.target.$app||self.target;if(t.$c)return vm.threadCall(th,t,'run');vm.call(t,'run');return false}return false},this.name);
  const chk=setInterval(()=>{if(this.th.dead){this.alive=false;clearInterval(chk)}},50);
 }
 run(){if(this.target)vm.call(this.target,'run')}
 isAlive(){return this.alive}interrupt(){this.interrupted=true}isInterrupted(){return!!this.interrupted}join(){}setDaemon(b){this.daemon=b}isDaemon(){return this.daemon}setPriority(){}getPriority(){return 5}
 getName(){return this.name}setName(n){this.name=n}getId(){return this.id||(this.id=++vm.ids)}setUncaughtExceptionHandler(h){this.ueh=h}getStackTrace(){return[]}getThreadGroup(){return null}getContextClassLoader(){return null}getState(){return null}
 static currentThread(){const t=vm.cur;if(!t||t.name=='main'){return MAIN_THREAD}return t.jt||(t.jt=Object.assign(new JThreadL(),{name:t.name}))}
 static sleep(ms){vm.sleep(ms)}static interrupted(){return false}static yield(){}static setDefaultUncaughtExceptionHandler(h){JThreadL.dueh=h}static getDefaultUncaughtExceptionHandler(){return JThreadL.dueh||null}static onSpinWait(){}
}
def('java.lang.Thread',JThreadL);
const MAIN_THREAD=Object.assign(new JThreadL(),{name:'main'});
def('java.lang.Runnable',{});
def('java.lang.ThreadLocal',class extends JObject{$init(){this.v=undefined}get(){if(this.v===undefined)this.v=this.$app?vm.call(this.$app,'initialValue')??null:null;return this.v}set(v){this.v=v}remove(){this.v=undefined}static withInitial(s){const t=new(LIB['Ljava/lang/ThreadLocal;'])();t.v=vm.call(s,'get');return t}});
class JEnum extends JObject{
 $init(n,o){this.n=n;this.o=o;if(this.$app){this.$app.f.$ordinal=o}}name(){return this.n}ordinal(){return this.o}toString(){return this.n}compareTo(o){return this.o-((o.$b||o).o)}equals(o){return this===o||this.$app===o}hashCode(){return Str.hashCode(this.n)}getDeclaringClass(){return JClass.of(this.$app.$c.name)}
 static valueOf(c,n){const all=c.getEnumConstants();const r=all.find(x=>(x.$b||x).n==n);if(!r)vm.thr('Ljava/lang/IllegalArgumentException;','No enum constant '+c.getName()+'.'+n);return r}
}
def('java.lang.Enum',JEnum);
def('java.lang.Iterable',{});
// ---------- אוספים ----------
class Iter extends JObject{constructor(a,owner){super();this.a=a;this.i=0;this.owner=owner}hasNext(){return this.i<this.a.length}next(){if(this.i>=this.a.length)vm.thr('Ljava/util/NoSuchElementException;','');this.l=this.i;return this.a[this.i++]}remove(){const k=this.l;if(!(k>=0))vm.thr('Ljava/lang/IllegalStateException;','');const x=this.a[k];this.a.splice(k,1);if(k<this.i)this.i--;this.l=-1;if(this.owner)this.owner.$rm(x,k);if(this.w)this.w.a=this.a}
 hasPrevious(){return this.i>0}previous(){if(this.i<=0)vm.thr('Ljava/util/NoSuchElementException;','');return this.a[this.l=--this.i]}nextIndex(){return this.i}previousIndex(){return this.i-1}set(x){this.a[this.l>=0?this.l:this.i-1]=x;if(this.w)this.w.a=this.a}add(x){this.a.splice(this.i++,0,x);this.l=-1;if(this.w)this.w.a=this.a}forEachRemaining(c){while(this.hasNext())vm.call(c,'accept',[this.next()])}}
def(['java.util.Iterator','java.util.ListIterator'],Iter);
class Coll extends JObject{
 iterator(){return new Iter(this.toArray(),this)}size(){return this.toArray().length}isEmpty(){return this.size()==0}
 contains(x){return this.toArray().some(y=>jeq(y,x))}containsAll(c){return toArr(c).every(x=>this.contains(x))}
 addAll(i,c){if(c===undefined){c=i;let ch=false;for(const x of toArr(c))ch=this.add(x)||ch;return ch}for(const x of toArr(c).reverse())this.add(i,x);return true}
 removeAll(c){const s=toArr(c);let ch=false;for(const x of this.toArray())if(s.some(y=>jeq(x,y))){this.remove(x);ch=true}return ch}
 retainAll(c){const s=toArr(c);let ch=false;for(const x of this.toArray())if(!s.some(y=>jeq(x,y))){this.remove(x);ch=true}return ch}
 forEach(c){for(const x of this.toArray())vm.call(c,'accept',[x])}
 stream(){return new JStream(this.toArray())}parallelStream(){return this.stream()}
 removeIf(p){let ch=false;for(const x of this.toArray())if(vm.call(p,'test',[x])){this.remove(x);ch=true}return ch}
 toString(){return'['+this.toArray().map(x=>x===this?'(this Collection)':txt(x)).join(', ')+']'}
 hashCode(){return this.toArray().reduce((h,x)=>Math.imul(h,31)+jhash(x)|0,1)}
 $rm(x){this.remove(x)}spliterator(){return null}
}
const toArr=c=>c==null?[]:Array.isArray(c)?c:c.toArray?c.toArray():c.$c?(()=>{const it=vm.call(c,'iterator');const a=[];while(vm.call(it,'hasNext'))a.push(vm.call(it,'next'));return a})():[];
class AL extends Coll{
 $init(x){this.a=typeof x=='object'&&x?toArr(x).slice():[]}
 static of(...a){const l=new AL();l.a=a.length==1&&Array.isArray(a[0])?a[0].slice():a;return l}
 chk(i,n){if(i<0||i>=n)vm.thr('Ljava/lang/IndexOutOfBoundsException;','Index: '+i+', Size: '+this.a.length)}
 add(x,y){if(y===undefined){this.a.push(x);this.mod=(this.mod||0)+1;return true}this.chk(x,this.a.length+1);this.a.splice(x,0,y);return true}
 get(i){this.chk(i,this.a.length);return this.a[i]}set(i,x){this.chk(i,this.a.length);const o=this.a[i];this.a[i]=x;return o}
 size(){return this.a.length}isEmpty(){return!this.a.length}clear(){this.a.length=0}toArray(t){if(Array.isArray(t)&&t.length>=this.a.length){for(let i=0;i<this.a.length;i++)t[i]=this.a[i];if(t.length>this.a.length)t[this.a.length]=null;return t}const r=this.a.slice();r.$t=t&&t.$t||'Ljava/lang/Object;';return r}
 contains(x){return this.indexOf(x)>=0}indexOf(x){return this.a.findIndex(y=>jeq(y,x))}lastIndexOf(x){for(let i=this.a.length-1;i>=0;i--)if(jeq(this.a[i],x))return i;return-1}
 remove(x){if(typeof x=='number'&&this.$idx!==false){this.chk(x,this.a.length);return this.a.splice(x,1)[0]}const i=this.indexOf(x);if(i>=0)this.a.splice(i,1);return i>=0}
 $rm(x,i){}
 iterator(){return new Iter(this.a,null)}listIterator(i){const it=new Iter(this.a,null);it.i=i||0;return it}
 subList(a,b){const n=this.size();if(a<0||b>n)vm.thr('Ljava/lang/IndexOutOfBoundsException;',(a<0?'fromIndex = '+a:'toIndex = '+b));if(a>b)vm.thr('Ljava/lang/IllegalArgumentException;','fromIndex('+a+') > toIndex('+b+')');return new SubL(this,a,b-a)}$splice(i,n,x){this.a.splice(i,n,...x);this.mod=(this.mod||0)+1}
 $keep(f){const n=this.a.length,k=this.a.filter(f);if(k.length==n)return false;this.a.length=0;for(const x of k)this.a.push(x);return true}removeAll(c){const s=toArr(c);return this.$keep(x=>!s.some(y=>jeq(x,y)))}retainAll(c){const s=toArr(c);return this.$keep(x=>s.some(y=>jeq(x,y)))}removeIf(p){return this.$keep(x=>!vm.call(p,'test',[x]))}removeRange(a,b){this.$splice(a,b-a,[])}
 sort(c){this.a.sort(cmpFn(c))}
 equals(o){const b=toArr(o);return o!=null&&b.length==this.a.length&&this.a.every((x,i)=>jeq(x,b[i]))}
 ensureCapacity(){}trimToSize(){}replaceAll(f){this.a=this.a.map(x=>vm.call(f,'apply',[x]))}
 addFirst(x){this.a.unshift(x)}addLast(x){this.a.push(x)}getFirst(){if(!this.a.length)vm.thr('Ljava/util/NoSuchElementException;','');return this.a[0]}getLast(){if(!this.a.length)vm.thr('Ljava/util/NoSuchElementException;','');return this.a[this.a.length-1]}
 removeFirst(){if(!this.a.length)vm.thr('Ljava/util/NoSuchElementException;','');return this.a.shift()}removeLast(){return this.a.pop()}
 peek(){return this.a[0]??null}peekFirst(){return this.a[0]??null}peekLast(){return this.a[this.a.length-1]??null}poll(ms,u){return this.$timed(ms,u,()=>this.a.shift())}pollFirst(ms,u){return this.poll(ms,u)}pollLast(ms,u){return this.$timed(ms,u,()=>this.a.pop())}
 // תור חוסם: poll עם זמן ו-take מחכים באמת בחוט רקע
 $timed(ms,u,f){if(this.a.length){if(ms!==undefined)vm.unblock();return f()}if(ms===undefined)return null;const b=u&&(u.$b||u),n=Number(ms);vm.block(b&&b.toMillis?Number(b.toMillis(n)):n);return null}
 take(){return this.$timed(1e12,null,()=>this.a.shift())}takeFirst(){return this.take()}takeLast(){return this.$timed(1e12,null,()=>this.a.pop())}put(x){this.offer(x)}putFirst(x){this.offerFirst(x)}putLast(x){this.offer(x)}remainingCapacity(){return 2147483647}drainTo(c,n){const l=this.a.splice(0,n===undefined?this.a.length:n);for(const x of l)vm.call(c,'add',[x]);return l.length}
 offer(x){this.a.push(x);return true}offerFirst(x){this.a.unshift(x);return true}offerLast(x){this.a.push(x);return true}push(x){this.a.unshift(x)}pop(){if(!this.a.length)vm.thr('Ljava/util/NoSuchElementException;','');return this.a.shift()}element(){return this.getFirst()}
 descendingIterator(){return new Iter(this.a.slice().reverse(),null)}
 // Stack
 empty(){return!this.a.length}search(x){const i=this.a.lastIndexOf(x);return i<0?-1:this.a.length-i}firstElement(){return this.a[0]}lastElement(){return this.a[this.a.length-1]}
 addElement(x){this.a.push(x)}elementAt(i){return this.a[i]}removeAllElements(){this.a.length=0}
}
// תת-רשימה: חלון חי אל הרשימה המקורית, כמו בג'אווה (subList(a,b).clear() מוחק מהרשימה עצמה)
class SubL extends AL{
 constructor(p,o,n){super();this.p=p;this.o=o;this.n=n}
 get a(){return this.p?this.p.a.slice(this.o,this.o+this.n):[]}set a(v){if(this.p){this.p.$splice(this.o,this.n,v);this.n=v.length}}
 $splice(i,n,x){this.p.$splice(this.o+i,n,x);this.n+=x.length-n}
 size(){return this.n}isEmpty(){return!this.n}get(i){this.$ck(i);return this.p.get(this.o+i)}set(i,x){this.$ck(i);return this.p.set(this.o+i,x)}$ck(i){if(i<0||i>=this.n)vm.thr('Ljava/lang/IndexOutOfBoundsException;','Index: '+i+', Size: '+this.n)}
 listIterator(i){const it=new Iter(this.a,null);it.w=this;it.i=i||0;return it}iterator(){return this.listIterator(0)}
}
for(const m of['add','remove','clear','removeAll','retainAll','removeIf','addAll','sort','replaceAll','addFirst','addLast','removeFirst','removeLast'])SubL.prototype[m]=function(...x){const t=new AL();t.a=this.a;if(this.$idx!==undefined)t.$idx=this.$idx;const r=t[m](...x);this.a=t.a;return r};
def(['java.util.ArrayList','java.util.List','java.util.Collection','java.util.AbstractList','java.util.LinkedList','java.util.Vector','java.util.concurrent.CopyOnWriteArrayList','java.util.ArrayDeque','java.util.Deque','java.util.Queue','java.util.AbstractCollection','java.util.concurrent.ConcurrentLinkedQueue','java.util.concurrent.LinkedBlockingQueue','java.util.concurrent.BlockingQueue','java.util.AbstractSequentialList','java.util.concurrent.LinkedBlockingDeque'],AL);
class JStack extends AL{push(x){this.a.push(x);return x}pop(){if(!this.a.length)vm.thr('Ljava/util/EmptyStackException;','');return this.a.pop()}peek(){if(!this.a.length)vm.thr('Ljava/util/EmptyStackException;','');return this.a[this.a.length-1]}}
def('java.util.Stack',JStack);def('java.util.EmptyStackException',class extends LIB['Ljava/lang/RuntimeException;']{});
class PQ extends AL{$init(a,b){super.$init();this.c=a&&typeof a=='object'&&!a.toArray?a:b&&typeof b=='object'?b:null}add(x){this.a.push(x);this.a.sort(cmpFn(this.c));return true}offer(x){return this.add(x)}}
def(['java.util.PriorityQueue','java.util.concurrent.PriorityBlockingQueue'],PQ);
// מפתחות: מחרוזות ומספרים לפי ערך, אובייקטים לפי equals/hashCode
const mkey=k=>k==null?'\0null':typeof k=='string'?'s'+k:typeof k=='number'||typeof k=='bigint'?'n'+k:typeof k=='boolean'?'n'+(+k):(k.$c&&vm.has(k,'hashCode')&&vm.has(k,'equals'))?k:(k instanceof JClass)?k:k;
class HM extends JObject{
 $init(x){this.m=new Map();if(x&&typeof x=='object'&&x.entrySet)for(const[k,v]of x.m||[])this.m.set(k,v)}
 K(k){const mk=mkey(k);if(typeof mk=='object'&&mk&&mk.$c){for(const kk of this.m.keys())if(typeof kk=='object'&&kk&&jeq(kk,mk))return kk}return mk}
 put(k,v){const kk=this.K(k),o=this.m.get(kk);this.m.set(kk,[k,v]);return o?o[1]:null}
 get(k){const e=this.m.get(this.K(k));return e?e[1]:null}getOrDefault(k,d){const e=this.m.get(this.K(k));return e?e[1]:d}
 containsKey(k){return this.m.has(this.K(k))}containsValue(v){for(const[,x]of this.m.values())if(jeq(x,v))return true;return false}
 remove(k){const kk=this.K(k),e=this.m.get(kk);this.m.delete(kk);return e?e[1]:null}size(){return this.m.size}isEmpty(){return!this.m.size}clear(){this.m.clear()}
 putAll(o){for(const[k,v]of(o.$entries?o.$entries():[]))this.put(k,v)}putIfAbsent(k,v){const e=this.get(k);if(e==null)this.put(k,v);return e}
 $entries(){return[...this.m.values()]}
 keySet(){return new KeyView(this,0)}values(){const l=new AL();l.a=this.$entries().map(e=>e[1]);return l}entrySet(){return new KeyView(this,1)}
 forEach(c){for(const[k,v]of this.$entries())vm.call(c,'accept',[k,v])}
 computeIfAbsent(k,f){let v=this.get(k);if(v==null){v=vm.call(f,'apply',[k]);if(v!=null)this.put(k,v)}return v}
 computeIfPresent(k,f){let v=this.get(k);if(v!=null){v=vm.call(f,'apply',[k,v]);if(v==null)this.remove(k);else this.put(k,v)}return v}
 compute(k,f){const v=vm.call(f,'apply',[k,this.get(k)]);if(v==null)this.remove(k);else this.put(k,v);return v}
 merge(k,v,f){const o=this.get(k);const n=o==null?v:vm.call(f,'apply',[o,v]);if(n==null)this.remove(k);else this.put(k,n);return n}
 replace(k,v){if(this.containsKey(k))return this.put(k,v);return null}
 toString(){return'{'+this.$entries().map(([k,v])=>txt(k)+'='+txt(v)).join(', ')+'}'}
 equals(o){return o===this||(o&&o.$entries&&o.size()==this.size()&&this.$entries().every(([k,v])=>jeq(o.get(k),v)))}
 hashCode(){let h=0;for(const[k,v]of this.$entries())h=h+(jhash(k)^jhash(v))|0;return h}
 // TreeMap
 firstKey(){return this.$entries()[0]?.[0]??null}lastKey(){const e=this.$entries();return e.length?e[e.length-1][0]:null}
}
class KeyView extends Coll{
 constructor(m,e){super();this.mp=m;this.e=e}
 toArray(){const r=this.mp.$entries().map(([k,v])=>this.e?new Entry(k,v,this.mp):k);r.$t='Ljava/lang/Object;';return r}
 size(){return this.mp.size()}contains(x){return this.e?false:this.mp.containsKey(x)}remove(x){return this.mp.remove(this.e?x.getKey():x)!=null}add(){vm.thr('Ljava/lang/UnsupportedOperationException;','')}
 $rm(x){this.mp.remove(this.e?x.k:x)}equals(o){return o===this}
}
class Entry extends JObject{constructor(k,v,m){super();this.k=k;this.v=v;this.mp=m}getKey(){return this.k}getValue(){return this.v}setValue(v){const o=this.v;this.v=v;this.mp&&this.mp.put(this.k,v);return o}toString(){return txt(this.k)+'='+txt(this.v)}hashCode(){return jhash(this.k)^jhash(this.v)}equals(o){return o&&jeq(this.k,o.getKey())&&jeq(this.v,o.getValue())}
 static comparingByKey(c){return{compare:(a,b)=>cmpFn(c)(a.k,b.k)}}static comparingByValue(c){return{compare:(a,b)=>cmpFn(c)(a.v,b.v)}}}
def(['java.util.Map$Entry','java.util.AbstractMap$SimpleEntry','java.util.AbstractMap$SimpleImmutableEntry'],Entry);
Entry.prototype.$init=function(k,v){this.k=k;this.v=v};
def(['java.util.HashMap','java.util.Map','java.util.LinkedHashMap','java.util.Hashtable','java.util.concurrent.ConcurrentHashMap','java.util.AbstractMap','java.util.WeakHashMap','java.util.IdentityHashMap','java.util.concurrent.ConcurrentMap','java.util.Properties','android.util.ArrayMap','androidx.collection.ArrayMap','java.util.EnumMap'],HM);
class TM extends HM{$init(c){super.$init(c&&c.entrySet?c:null);this.c=c&&!c.entrySet?c:null}$entries(){return[...this.m.values()].sort((a,b)=>cmpFn(this.c)(a[0],b[0]))}
 firstEntry(){const e=this.$entries()[0];return e?new Entry(e[0],e[1],this):null}lastEntry(){const e=this.$entries().pop();return e?new Entry(e[0],e[1],this):null}
 floorKey(k){let r=null;for(const[x]of this.$entries())if(cmpFn(this.c)(x,k)<=0)r=x;return r}ceilingKey(k){for(const[x]of this.$entries())if(cmpFn(this.c)(x,k)>=0)return x;return null}
 headMap(k){const t=new TM();t.$init(this.c);for(const[x,v]of this.$entries())if(cmpFn(this.c)(x,k)<0)t.put(x,v);return t}tailMap(k){const t=new TM();t.$init(this.c);for(const[x,v]of this.$entries())if(cmpFn(this.c)(x,k)>=0)t.put(x,v);return t}
 descendingMap(){const t=new HM();t.$init();for(const[x,v]of this.$entries().reverse())t.put(x,v);return t}navigableKeySet(){return this.keySet()}descendingKeySet(){const l=new AL();l.a=this.$entries().map(e=>e[0]).reverse();return l}
 pollFirstEntry(){const e=this.firstEntry();if(e)this.remove(e.k);return e}higherKey(k){for(const[x]of this.$entries())if(cmpFn(this.c)(x,k)>0)return x;return null}lowerKey(k){let r=null;for(const[x]of this.$entries())if(cmpFn(this.c)(x,k)<0)r=x;return r}}
def(['java.util.TreeMap','java.util.SortedMap','java.util.NavigableMap','java.util.concurrent.ConcurrentSkipListMap'],TM);
class HS extends Coll{
 $init(x){this.h=new HM();this.h.$init();if(x&&typeof x=='object')for(const y of toArr(x))this.add(y)}
 add(x){if(this.h.containsKey(x))return false;this.h.put(x,1);return true}remove(x){return this.h.remove(x)!=null}contains(x){return this.h.containsKey(x)}
 size(){return this.h.size()}clear(){this.h.clear()}toArray(){const r=this.h.$entries().map(e=>e[0]);if(this.c!==undefined)r.sort(cmpFn(this.c));r.$t='Ljava/lang/Object;';return r}
 equals(o){return o===this||(o&&o.size&&o.size()==this.size()&&this.toArray().every(x=>o.contains(x)))}
 first(){return this.toArray()[0]??null}last(){const a=this.toArray();return a[a.length-1]??null}pollFirst(){const x=this.first();if(x!=null)this.remove(x);return x}
}
def(['java.util.HashSet','java.util.Set','java.util.LinkedHashSet','java.util.AbstractSet','java.util.concurrent.CopyOnWriteArraySet','android.util.ArraySet','androidx.collection.ArraySet','java.util.EnumSet'],HS);
class TS extends HS{$init(c){super.$init(c&&c.toArray?c:null);this.c=c&&!c.toArray?c:null}}
def(['java.util.TreeSet','java.util.SortedSet','java.util.NavigableSet'],TS);
LIB['Ljava/util/EnumSet;'].noneOf=()=>{const s=new HS();s.$init();return s};LIB['Ljava/util/EnumSet;'].of=(...a)=>{const s=new HS();s.$init(a.flat());return s};LIB['Ljava/util/EnumSet;'].allOf=c=>{const s=new HS();s.$init(c.getEnumConstants());return s};
const listOf=a=>{const l=new AL();l.a=a;return l};
def('java.util.Arrays',{asList:(...a)=>listOf(a.length==1&&Array.isArray(a[0])?a[0]:a),toString:a=>a==null?'null':'['+a.map(x=>a.$t=='C'?String.fromCharCode(x):a.$t=='Z'?String(!!x):txt(x)).join(', ')+']',
 sort:(a,x,y,c)=>{if(typeof x=='object'&&x){c=x;x=undefined}const f=c?cmpFn(c):(a.$t&&'BSIJFDC'.includes(a.$t))?((p,q)=>p<q?-1:p>q?1:0):jcmp;if(x!==undefined){const s=a.slice(x,y).sort(f);for(let i=0;i<s.length;i++)a[x+i]=s[i]}else{const s=a.slice().sort(f);for(let i=0;i<s.length;i++)a[i]=s[i]}},
 fill:(a,x,y,v)=>{if(y===undefined){a.fill(x)}else a.fill(v,x,y)},copyOf:(a,n)=>{const r=a.slice(0,n);while(r.length<n)r.push(DEF(a.$t||'L'));r.$t=a.$t;return r},copyOfRange:(a,x,y)=>{const r=a.slice(x,y);while(r.length<y-x)r.push(DEF(a.$t||'L'));r.$t=a.$t;return r},
 equals:(a,b)=>a===b||(a!=null&&b!=null&&a.length==b.length&&a.every((x,i)=>jeq(x,b[i]))),hashCode:a=>a==null?0:a.reduce((h,x)=>Math.imul(h,31)+jhash(x)|0,1),deepToString:a=>'['+a.map(x=>Array.isArray(x)?LIB['Ljava/util/Arrays;'].deepToString(x):txt(x)).join(', ')+']',
 binarySearch:(a,k)=>{let l=0,h=a.length-1;while(l<=h){const m=(l+h)>>1;const c=jcmp(a[m],k);if(c<0)l=m+1;else if(c>0)h=m-1;else return m}return-(l+1)},stream:a=>new JStream(Array.from(a)),deepEquals:(a,b)=>JSON.stringify(a)==JSON.stringify(b)});
const emptyList=()=>listOf([]);
def('java.util.Collections',{sort:(l,c)=>l.a.sort(cmpFn(c)),reverse:l=>l.a.reverse(),shuffle:(l,r)=>{const a=l.a;for(let i=a.length-1;i>0;i--){const j=r&&r.nextInt?r.nextInt(i+1):Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}},
 emptyList,emptyMap:()=>{const m=new HM();m.$init();return m},emptySet:()=>{const s=new HS();s.$init();return s},singletonList:x=>listOf([x]),singleton:x=>{const s=new HS();s.$init();s.add(x);return s},singletonMap:(k,v)=>{const m=new HM();m.$init();m.put(k,v);return m},
 unmodifiableList:x=>x,unmodifiableMap:x=>x,unmodifiableSet:x=>x,unmodifiableCollection:x=>x,synchronizedList:x=>x,synchronizedMap:x=>x,synchronizedSet:x=>x,
 max:(c,f)=>toArr(c).reduce((a,b)=>cmpFn(f)(a,b)>=0?a:b),min:(c,f)=>toArr(c).reduce((a,b)=>cmpFn(f)(a,b)<=0?a:b),swap:(l,i,j)=>{const a=l.a;[a[i],a[j]]=[a[j],a[i]]},addAll:(c,...a)=>{for(const x of a.flat())c.add(x);return true},
 reverseOrder:c=>({compare:(a,b)=>-cmpFn(c)(a,b)}),frequency:(c,x)=>toArr(c).filter(y=>jeq(x,y)).length,nCopies:(n,x)=>listOf(Array(n).fill(x)),EMPTY_LIST:listOf([]),rotate:(l,d)=>{const a=l.a,n=a.length;if(!n)return;d=((d%n)+n)%n;l.a=a.slice(n-d).concat(a.slice(0,n-d))},fill:(l,x)=>l.a.fill(x),indexOfSubList:()=>-1,list:e=>listOf(toArr(e))});
def(['java.util.List'],AL);Object.assign(AL,{of:(...a)=>listOf(a.length==1&&Array.isArray(a[0])?a[0].slice():a),copyOf:c=>listOf(toArr(c).slice())});
HS.of=(...a)=>{const s=new HS();s.$init(a.length==1&&Array.isArray(a[0])?a[0]:a);return s};HS.copyOf=c=>{const s=new HS();s.$init(c);return s};
HM.of=(...a)=>{const m=new HM();m.$init();for(let i=0;i<a.length;i+=2)m.put(a[i],a[i+1]);return m};HM.copyOf=c=>{const m=new HM();m.$init(c);return m};HM.entry=(k,v)=>new Entry(k,v);
def('java.util.Objects',{equals:jeq,hash:(...a)=>(a.length==1&&Array.isArray(a[0])?a[0]:a).reduce((h,x)=>Math.imul(h,31)+jhash(x)|0,1),hashCode:jhash,toString:(o,d)=>o==null&&d!==undefined?d:txt(o),isNull:o=>o==null,nonNull:o=>o!=null,
 requireNonNull:(o,m)=>{if(o==null)vm.thr(NPE,typeof m=='string'?m:'');return o},requireNonNullElse:(o,d)=>o??d,compare:(a,b,c)=>a===b?0:cmpFn(c)(a,b),checkIndex:(i,n)=>i});
// ---------- Comparator / functional ----------
const fnObj=(name,f)=>({[name]:f,$fn:true});
def('java.util.Comparator',{comparing:(k,c)=>fnObj('compare',(a,b)=>cmpFn(c)(vm.call(k,'apply',[a]),vm.call(k,'apply',[b]))),comparingInt:k=>fnObj('compare',(a,b)=>vm.call(k,'applyAsInt',[a])-vm.call(k,'applyAsInt',[b])),
 comparingLong:k=>fnObj('compare',(a,b)=>Math.sign(vm.call(k,'applyAsLong',[a])-vm.call(k,'applyAsLong',[b]))),comparingDouble:k=>fnObj('compare',(a,b)=>Math.sign(vm.call(k,'applyAsDouble',[a])-vm.call(k,'applyAsDouble',[b]))),naturalOrder:()=>fnObj('compare',jcmp),reverseOrder:()=>fnObj('compare',(a,b)=>-jcmp(a,b))});
// ---------- Stream (בסיסי) ----------
class JStream extends JObject{
 constructor(a){super();this.a=a}
 filter(p){return new JStream(this.a.filter(x=>vm.call(p,'test',[x])))}map(f){return new JStream(this.a.map(x=>vm.call(f,'apply',[x])))}mapToInt(f){return new JStream(this.a.map(x=>vm.call(f,'applyAsInt',[x])))}mapToObj(f){return this.map(f)}mapToLong(f){return new JStream(this.a.map(x=>vm.call(f,'applyAsLong',[x])))}mapToDouble(f){return new JStream(this.a.map(x=>vm.call(f,'applyAsDouble',[x])))}
 forEach(c){this.a.forEach(x=>vm.call(c,'accept',[x]))}collect(c){return c.f(this.a)}toList(){return listOf(this.a)}toArray(){const r=this.a.slice();r.$t='Ljava/lang/Object;';return r}
 count(){return this.a.length}sum(){return this.a.reduce((s,x)=>s+x,0)}sorted(c){return new JStream(this.a.slice().sort(cmpFn(c)))}distinct(){const s=[];for(const x of this.a)if(!s.some(y=>jeq(x,y)))s.push(x);return new JStream(s)}
 limit(n){return new JStream(this.a.slice(0,n))}skip(n){return new JStream(this.a.slice(n))}anyMatch(p){return this.a.some(x=>vm.call(p,'test',[x]))}allMatch(p){return this.a.every(x=>vm.call(p,'test',[x]))}noneMatch(p){return!this.anyMatch(p)}
 findFirst(){return Opt.of(this.a[0]??null)}findAny(){return this.findFirst()}max(c){return Opt.of(this.a.length?this.a.reduce((a,b)=>cmpFn(c)(a,b)>=0?a:b):null)}min(c){return Opt.of(this.a.length?this.a.reduce((a,b)=>cmpFn(c)(a,b)<=0?a:b):null)}
 reduce(i,f){if(f===undefined)return Opt.of(this.a.length?this.a.reduce((a,b)=>vm.call(i,'apply',[a,b])):null);return this.a.reduce((a,b)=>vm.call(f,'apply',[a,b]),i)}boxed(){return this}average(){return Opt.of(this.a.length?this.a.reduce((s,x)=>s+x,0)/this.a.length:null)}
 iterator(){return new Iter(this.a)}flatMap(f){return new JStream(this.a.flatMap(x=>vm.call(f,'apply',[x]).a))}peek(c){this.forEach(c);return this}
 static of(...a){return new JStream(a.length==1&&Array.isArray(a[0])?a[0]:a)}static range(a,b){return new JStream(Array.from({length:Math.max(0,b-a)},(_,i)=>a+i))}static rangeClosed(a,b){return JStream.range(a,b+1)}static empty(){return new JStream([])}
}
def(['java.util.stream.Stream','java.util.stream.IntStream','java.util.stream.LongStream','java.util.stream.DoubleStream'],JStream);
def('java.util.stream.Collectors',{toList:()=>({f:a=>listOf(a.slice())}),toSet:()=>({f:a=>{const s=new HS();s.$init(a);return s}}),joining:(s='',p='',x='')=>({f:a=>p+a.map(txt).join(s)+x}),
 toMap:(k,v)=>({f:a=>{const m=new HM();m.$init();for(const e of a)m.put(vm.call(k,'apply',[e]),vm.call(v,'apply',[e]));return m}}),groupingBy:k=>({f:a=>{const m=new HM();m.$init();for(const e of a){const kk=vm.call(k,'apply',[e]);let l=m.get(kk);if(!l){l=listOf([]);m.put(kk,l)}l.add(e)}return m}}),counting:()=>({f:a=>a.length})});
class Opt extends JObject{static of(v){const o=new Opt();o.v=v;return o}static ofNullable(v){return Opt.of(v)}static empty(){return Opt.of(null)}isPresent(){return this.v!=null}isEmpty(){return this.v==null}get(){if(this.v==null)vm.thr('Ljava/util/NoSuchElementException;','No value present');return this.v}getAsInt(){return this.get()}getAsDouble(){return this.get()}getAsLong(){return this.get()}
 orElse(d){return this.v??d}orElseGet(s){return this.v??vm.call(s,'get')}ifPresent(c){if(this.v!=null)vm.call(c,'accept',[this.v])}map(f){return this.v==null?this:Opt.of(vm.call(f,'apply',[this.v]))}orElseThrow(){return this.get()}filter(p){return this.v!=null&&vm.call(p,'test',[this.v])?this:Opt.empty()}}
def(['java.util.Optional','java.util.OptionalInt','java.util.OptionalDouble','java.util.OptionalLong'],Opt);
// ---------- Random / UUID / atomic ----------
class Rnd extends JObject{
 $init(s){this.seed=s===undefined?null:BigInt.asUintN(48,BigInt(Math.trunc(s))^0x5DEECE66Dn)}
 setSeed(s){this.seed=BigInt.asUintN(48,BigInt(Math.trunc(s))^0x5DEECE66Dn)}
 nb(b){if(this.seed==null)return Math.floor(Math.random()*2**b)|0;this.seed=BigInt.asUintN(48,this.seed*0x5DEECE66Dn+0xBn);return Number(BigInt.asIntN(32,this.seed>>BigInt(48-b)))}
 nextInt(a,b){if(b!==undefined)return a+this.nextInt(b-a);if(a===undefined)return this.nb(32);if(a<=0)vm.thr('Ljava/lang/IllegalArgumentException;','bound must be positive');if((a&-a)==a)return Number((BigInt(a)*BigInt(this.nb(31)))>>31n);let bits,val;do{bits=this.nb(31);val=bits%a}while(bits-val+(a-1)<0);return val}
 nextDouble(){return(this.nb(26)*134217728+this.nb(27))/9007199254740992}nextFloat(){return this.nb(24)/16777216}nextBoolean(){return this.nb(1)!=0}nextLong(){return this.nb(32)*4294967296+this.nb(32)}nextGaussian(){let u=0,v=0;while(!u)u=this.nextDouble();while(!v)v=this.nextDouble();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)}
 nextBytes(a){for(let i=0;i<a.length;i++)a[i]=this.nb(8)<<24>>24}ints(){return JStream.empty()}
 static current(){return RND}
}
def(['java.util.Random','java.security.SecureRandom','java.util.concurrent.ThreadLocalRandom','kotlin.random.Random'],Rnd);const RND=new Rnd();RND.$init();
def('java.util.UUID',class extends JObject{static randomUUID(){const u=new(LIB['Ljava/util/UUID;'])();u.s=crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>(c=='x'?Math.random()*16|0:(Math.random()*4|8)).toString(16));return u}static fromString(s){const u=new(LIB['Ljava/util/UUID;'])();u.s=s;return u}static nameUUIDFromBytes(b){return this.randomUUID()}toString(){return this.s}equals(o){return o&&o.s==this.s}hashCode(){return Str.hashCode(this.s)}});
const ADD=(a,b)=>typeof a=='bigint'||typeof b=='bigint'?LN(LB(a)+LB(b)):a+b;
class Atom extends JObject{$init(v){this.v=v===undefined?0:v}get(){return this.v}set(v){this.v=v}lazySet(v){this.v=v}getAndSet(v){const o=this.v;this.v=v;return o}compareAndSet(e,v){if(this.v===e||jeq(this.v,e)){this.v=v;return true}return false}weakCompareAndSet(e,v){return this.compareAndSet(e,v)}
 incrementAndGet(){return++this.v}decrementAndGet(){return--this.v}getAndIncrement(){return this.v++}getAndDecrement(){return this.v--}addAndGet(d){return this.v=ADD(this.v,d)}getAndAdd(d){const o=this.v;this.v=ADD(o,d);return o}intValue(){return this.v|0}longValue(){return this.v}toString(){return txt(this.v)}
 updateAndGet(f){this.v=vm.call(f,'apply',[this.v])??vm.call(f,'applyAsInt',[this.v]);return this.v}getAndUpdate(f){const o=this.v;this.updateAndGet(f);return o}getPlain(){return this.v}}
def(['java.util.concurrent.atomic.AtomicInteger','java.util.concurrent.atomic.AtomicLong','java.util.concurrent.atomic.AtomicReference','java.util.concurrent.atomic.AtomicBoolean'],Atom);
LIB['Ljava/util/concurrent/atomic/AtomicBoolean;']=class extends Atom{$init(v){this.v=!!v}get(){return!!this.v}};
LIB['Ljava/util/concurrent/atomic/AtomicReference;']=class extends Atom{$init(v){this.v=v===undefined?null:v}};
// ---------- Executors / Timer ----------
class Exec extends JObject{
 $init(){this.shut=false}
 execute(r){this.submit(r)}
 submit(r,fut0){const fut=fut0||new Fut();if(this.shut)return fut;vm.spawn(th=>{const t=r.$app||r;if(t.$c&&vm.findByName(t.$c,'run',0)){fut.done=true;return vm.threadCall(th,t,'run')}fut.v=vm.call(t,'call')??vm.call(t,'run');fut.done=true;return false},'pool-thread');return fut}
 schedule(r,d,u){const fut=new Fut();fut.t=setTimeout(()=>{if(!fut.cc)this.submit(r,fut)},unitMs(d,u));return fut}
 scheduleAtFixedRate(r,d,p,u){const fut=new Fut();const ms=unitMs(p,u);fut.t=setTimeout(()=>{if(fut.cc)return;this.submit(r);fut.i=setInterval(()=>{if(!this.shut)this.submit(r)},Math.max(10,ms))},unitMs(d,u));fut.cancel=()=>{clearTimeout(fut.t);clearInterval(fut.i);return true};return fut}
 scheduleWithFixedDelay(r,d,p,u){return this.scheduleAtFixedRate(r,d,p,u)}
 shutdown(){this.shut=true}shutdownNow(){this.shut=true;return listOf([])}isShutdown(){return this.shut}isTerminated(){return this.shut}awaitTermination(){return true}invokeAll(l){return listOf(toArr(l).map(c=>this.submit(c)))}
 static newSingleThreadExecutor(){const e=new Exec();e.$init();return e}static newFixedThreadPool(){return Exec.newSingleThreadExecutor()}static newCachedThreadPool(){return Exec.newSingleThreadExecutor()}static newScheduledThreadPool(){return Exec.newSingleThreadExecutor()}static newSingleThreadScheduledExecutor(){return Exec.newSingleThreadExecutor()}static newWorkStealingPool(){return Exec.newSingleThreadExecutor()}
}
const unitMs=(d,u)=>u?Math.max(0,u.toMillis(d)):d;
class Fut extends JObject{get(){return this.v??null}isDone(){return!!this.done}cancel(){this.cc=true;clearTimeout(this.t);clearInterval(this.i);return true}isCancelled(){return!!this.cc}getDelay(){return 0}}
def(['java.util.concurrent.Executors'],Exec);def(['java.util.concurrent.ExecutorService','java.util.concurrent.Executor','java.util.concurrent.ScheduledExecutorService','java.util.concurrent.ThreadPoolExecutor','java.util.concurrent.ScheduledThreadPoolExecutor'],Exec);
def(['java.util.concurrent.Future','java.util.concurrent.ScheduledFuture','java.util.concurrent.FutureTask','java.util.concurrent.CompletableFuture'],Fut);
const TU={};for(const[n,ms]of[['NANOSECONDS',1e-6],['MICROSECONDS',1e-3],['MILLISECONDS',1],['SECONDS',1e3],['MINUTES',6e4],['HOURS',36e5],['DAYS',864e5]])TU[n]={ms,toMillis:x=>Math.trunc(x*ms),toSeconds:x=>Math.trunc(x*ms/1e3),toMinutes:x=>Math.trunc(x*ms/6e4),toHours:x=>Math.trunc(x*ms/36e5),toDays:x=>Math.trunc(x*ms/864e5),toNanos:x=>x*ms*1e6,toMicros:x=>x*ms*1e3,sleep:x=>vm.sleep(x*ms),name:()=>n,toString:()=>n};
def('java.util.concurrent.TimeUnit',TU);
class CDL extends JObject{$init(n){this.n=n}countDown(){this.n--}getCount(){return this.n}await(){return true}}
def('java.util.concurrent.CountDownLatch',CDL);
def(['java.util.concurrent.locks.ReentrantLock','java.util.concurrent.locks.Lock','java.util.concurrent.Semaphore','java.util.concurrent.locks.ReentrantReadWriteLock'],class extends JObject{lock(){}unlock(){}tryLock(){return true}acquire(){}release(){}tryAcquire(){return true}readLock(){return this}writeLock(){return this}newCondition(){return{await:()=>{},signal:()=>{},signalAll:()=>{}}}isLocked(){return false}});
class JTimer extends JObject{
 $init(){this.ts=[]}
 schedule(t,d,p){const tt=t.$b||t;const run=()=>vm.safe(()=>vm.call(t,'run'));if(d instanceof Date||(d&&d.$date))d=Math.max(0,(d.t||d.getTime())-Date.now());tt.$t=setTimeout(()=>{if(tt.$cancel)return;run();if(p)tt.$i=setInterval(()=>{if(!tt.$cancel)run()},Math.max(10,p))},d);this.ts.push(tt)}
 scheduleAtFixedRate(t,d,p){this.schedule(t,d,p)}cancel(){for(const t of this.ts){clearTimeout(t.$t);clearInterval(t.$i);t.$cancel=true}this.ts=[]}purge(){return 0}
}
def('java.util.Timer',JTimer);
def('java.util.TimerTask',class extends JObject{cancel(){clearTimeout(this.$t);clearInterval(this.$i);this.$cancel=true;return true}run(){}scheduledExecutionTime(){return Date.now()}});
// ---------- תאריכים ----------
const CAL={ERA:0,YEAR:1,MONTH:2,WEEK_OF_YEAR:3,WEEK_OF_MONTH:4,DATE:5,DAY_OF_MONTH:5,DAY_OF_YEAR:6,DAY_OF_WEEK:7,DAY_OF_WEEK_IN_MONTH:8,AM_PM:9,HOUR:10,HOUR_OF_DAY:11,MINUTE:12,SECOND:13,MILLISECOND:14,ZONE_OFFSET:15,DST_OFFSET:16,
 SUNDAY:1,MONDAY:2,TUESDAY:3,WEDNESDAY:4,THURSDAY:5,FRIDAY:6,SATURDAY:7,JANUARY:0,FEBRUARY:1,MARCH:2,APRIL:3,MAY:4,JUNE:5,JULY:6,AUGUST:7,SEPTEMBER:8,OCTOBER:9,NOVEMBER:10,DECEMBER:11,AM:0,PM:1,SHORT:1,LONG:2};
class Cal extends JObject{
 $init(){this.d=new Date();this.lenient=true}
 static getInstance(){const c=new Cal();c.$init();return c}
 get(f){const d=this.d;switch(f){case 0:return 1;case 1:return d.getFullYear();case 2:return d.getMonth();case 5:return d.getDate();case 7:return d.getDay()+1;case 11:return d.getHours();case 10:return d.getHours()%12;case 9:return d.getHours()>=12?1:0;case 12:return d.getMinutes();case 13:return d.getSeconds();case 14:return d.getMilliseconds();
  case 6:return Math.floor((d-new Date(d.getFullYear(),0,1))/864e5)+1;case 3:{const t=new Date(d.getFullYear(),0,1);return Math.ceil(((d-t)/864e5+t.getDay()+1)/7)}case 4:return Math.ceil((d.getDate()+new Date(d.getFullYear(),d.getMonth(),1).getDay())/7);case 8:return Math.ceil(d.getDate()/7);case 15:return-d.getTimezoneOffset()*6e4;case 16:return 0}return 0}
 set(f,v,...r){if(r.length){const[y,m,dd,h,mi,s]=[f,v,...r];this.d=new Date(y,m,dd,h??this.d.getHours(),mi??this.d.getMinutes(),s??(h!==undefined?0:this.d.getSeconds()));if(r.length>=3)this.d.setMilliseconds(this.d.getMilliseconds());return}
  const d=this.d;switch(f){case 1:d.setFullYear(v);break;case 2:d.setMonth(v);break;case 5:d.setDate(v);break;case 11:d.setHours(v);break;case 10:d.setHours((d.getHours()>=12?12:0)+v);break;case 9:d.setHours(d.getHours()%12+(v?12:0));break;case 12:d.setMinutes(v);break;case 13:d.setSeconds(v);break;case 14:d.setMilliseconds(v);break;case 7:d.setDate(d.getDate()+(v-1-d.getDay()));break;case 6:d.setMonth(0);d.setDate(v);break}}
 add(f,v){const d=this.d;switch(f){case 1:d.setFullYear(d.getFullYear()+v);break;case 2:d.setMonth(d.getMonth()+v);break;case 5:case 6:case 7:d.setDate(d.getDate()+v);break;case 3:case 4:d.setDate(d.getDate()+7*v);break;case 11:case 10:d.setHours(d.getHours()+v);break;case 12:d.setMinutes(d.getMinutes()+v);break;case 13:d.setSeconds(d.getSeconds()+v);break;case 14:d.setMilliseconds(d.getMilliseconds()+v);break}}
 roll(f,v){this.add(f,typeof v=='number'?v:v?1:-1)}
 getTimeInMillis(){return this.d.getTime()}setTimeInMillis(t){this.d=new Date(t)}getTime(){return mkDate(this.d.getTime())}setTime(d){this.d=new Date(d.t)}
 getActualMaximum(f){const d=this.d;if(f==5)return new Date(d.getFullYear(),d.getMonth()+1,0).getDate();if(f==6)return new Date(d.getFullYear(),1,29).getDate()==29?366:365;if(f==2)return 11;if(f==11)return 23;if(f==12||f==13)return 59;return 0}
 getActualMinimum(f){return f==5?1:0}getMaximum(f){return this.getActualMaximum(f)}getMinimum(f){return this.getActualMinimum(f)}
 clear(){this.d=new Date(1970,0,1,0,0,0,0)}before(o){return this.d<o.d}after(o){return this.d>o.d}compareTo(o){return Math.sign(this.d-o.d)}equals(o){return o&&o.d&&+o.d==+this.d}clone(){const c=new Cal();c.d=new Date(this.d);return c}
 setLenient(b){this.lenient=b}getTimeZone(){return TZ.getDefault()}setTimeZone(){}getFirstDayOfWeek(){return 1}setFirstDayOfWeek(){}isSet(){return true}getDisplayName(f,s){const o=f==2?{month:s==1?'short':'long'}:f==7?{weekday:s==1?'short':'long'}:null;return o?this.d.toLocaleDateString('he-IL',o):null}
 toString(){return this.d.toString()}
}
Object.assign(Cal,CAL);def(['java.util.Calendar','java.util.GregorianCalendar'],Cal);
// לוח עברי (android.icu.util.HebrewCalendar) בעזרת Intl של הדפדפן
const HMONTHS={Tishri:0,Heshvan:1,Kislev:2,Tevet:3,Shevat:4,'Adar I':5,Adar:6,'Adar II':6,Nisan:7,Iyar:8,Sivan:9,Tamuz:10,Av:11,Elul:12};
const hebParts=dt=>{const p={};for(const x of new Intl.DateTimeFormat('en-u-ca-hebrew',{year:'numeric',month:'long',day:'numeric'}).formatToParts(dt))p[x.type]=x.value;return{y:+p.year,m:HMONTHS[p.month]??0,d:+p.day,leapAdar:p.month=='Adar II'}};
class HebCal extends Cal{
 get(f){const h=hebParts(this.d);if(f==1)return h.y;if(f==2)return h.m;if(f==5)return h.d;if(f==0)return 0;return super.get(f)}
 set(f,v,...r){if(r.length){this.setHeb(f,v,r[0]);return}const h=hebParts(this.d);if(f==1)this.setHeb(v,h.m,h.d);else if(f==2)this.setHeb(h.y,v,h.d);else if(f==5)this.setHeb(h.y,h.m,v);else super.set(f,v)}
 setHeb(y,m,d){let g=new Date(this.d);const cur=hebParts(g);let est=(y-cur.y)*365.25+(m-cur.m)*29.5+(d-cur.d);g.setDate(g.getDate()+Math.round(est));for(let i=0;i<80;i++){const h=hebParts(g);const diff=(y-h.y)*400+(m-h.m)*30+(d-h.d);if(!diff)break;g.setDate(g.getDate()+Math.sign(diff)*Math.max(1,Math.min(Math.abs(diff),20)))}this.d=g}
 add(f,v){if(f==1){const h=hebParts(this.d);this.setHeb(h.y+v,h.m,h.d)}else if(f==2){const h=hebParts(this.d);let m=h.m+v,y=h.y;while(m>12){m-=13;y++}while(m<0){m+=13;y--}this.setHeb(y,m,Math.min(h.d,29))}else super.add(f,v)}
 getActualMaximum(f){if(f==5){const h=hebParts(this.d);const n=new Date(this.d);n.setDate(n.getDate()+(30-h.d)+1);return hebParts(n).m==h.m?30:(()=>{const x=new Date(this.d);x.setDate(x.getDate()+(30-h.d));return hebParts(x).m==h.m?30:29})()}if(f==2)return 12;return super.getActualMaximum(f)}
}
Object.assign(HebCal,CAL,{TISHRI:0,HESHVAN:1,KISLEV:2,TEVET:3,SHEVAT:4,ADAR_1:5,ADAR:6,NISAN:7,IYAR:8,SIVAN:9,TAMUZ:10,AV:11,ELUL:12});
def(['android.icu.util.HebrewCalendar'],HebCal);
def(['android.icu.util.Calendar'],Cal);
const mkDate=t=>{const d=new JDate();d.t=t;return d};
class JDate extends JObject{$init(t){this.t=typeof t=='number'?t:Date.now();if(arguments.length>=3)this.t=new Date(t+1900,arguments[1],arguments[2]).getTime()}getTime(){return this.t}setTime(t){this.t=t}before(o){return this.t<o.t}after(o){return this.t>o.t}compareTo(o){return Math.sign(this.t-o.t)}equals(o){return o&&o.t===this.t}hashCode(){return this.t|0}
 toString(){return new Date(this.t).toString()}getYear(){return new Date(this.t).getFullYear()-1900}getMonth(){return new Date(this.t).getMonth()}getDate(){return new Date(this.t).getDate()}getDay(){return new Date(this.t).getDay()}getHours(){return new Date(this.t).getHours()}getMinutes(){return new Date(this.t).getMinutes()}getSeconds(){return new Date(this.t).getSeconds()}toInstant(){return this}toEpochMilli(){return this.t}}
def(['java.util.Date','java.sql.Date','java.sql.Timestamp'],JDate);JDate.prototype.$date=true;
const TZ={getDefault:()=>({getID:()=>Intl.DateTimeFormat().resolvedOptions().timeZone,getRawOffset:()=>-new Date().getTimezoneOffset()*6e4,getOffset:()=>-new Date().getTimezoneOffset()*6e4,getDisplayName:()=>Intl.DateTimeFormat().resolvedOptions().timeZone,inDaylightTime:()=>false,useDaylightTime:()=>true}),getTimeZone:()=>TZ.getDefault(),setDefault:()=>{}};
def('java.util.TimeZone',TZ);
// SimpleDateFormat
const MONTHS_HE=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'],DAYS_HE=['יום ראשון','יום שני','יום שלישי','יום רביעי','יום חמישי','יום שישי','שבת'];
const MONTHS_EN=['January','February','March','April','May','June','July','August','September','October','November','December'],DAYS_EN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
class SDF extends JObject{
 $init(p,l){this.p=p||'dd/MM/yyyy HH:mm';this.he=!l||!l.lang||/^(iw|he)/.test(l.lang)}
 format(x){const d=new Date(typeof x=='number'?x:x&&x.t!==undefined?x.t:x&&x.d?+x.d:Date.now()),M=this.he?MONTHS_HE:MONTHS_EN,D=this.he?DAYS_HE:DAYS_EN,P=(n,l)=>String(n).padStart(l,'0');
  return this.p.replace(/'([^']*)'|y+|M+|d+|H+|h+|m+|s+|S+|E+|a|k+|K+|Z+|z+|X+|u|L+|D+|w+/g,(t,q)=>{if(q!==undefined)return q||"'";const c=t[0],l=t.length;
   switch(c){case'y':return l==2?P(d.getFullYear()%100,2):P(d.getFullYear(),l);case'M':case'L':return l>=4?M[d.getMonth()]:l==3?M[d.getMonth()].slice(0,3):P(d.getMonth()+1,l);case'd':return P(d.getDate(),l);case'H':return P(d.getHours(),l);case'k':return P(d.getHours()||24,l);
    case'h':return P(d.getHours()%12||12,l);case'K':return P(d.getHours()%12,l);case'm':return P(d.getMinutes(),l);case's':return P(d.getSeconds(),l);case'S':return P(d.getMilliseconds(),3).slice(0,l);case'E':return l>=4?D[d.getDay()]:D[d.getDay()].replace('יום ','').slice(0,this.he?10:3);case'a':return d.getHours()<12?'AM':'PM';
    case'u':return String(d.getDay()||7);case'D':return P(Math.floor((d-new Date(d.getFullYear(),0,1))/864e5)+1,l);case'w':return String(Math.ceil(((d-new Date(d.getFullYear(),0,1))/864e5+1)/7));case'Z':case'X':{const o=-d.getTimezoneOffset();return(o>=0?'+':'-')+P(Math.abs(o)/60|0,2)+(l>=3||c=='X'&&l>1?':':'')+P(Math.abs(o)%60,2)}case'z':return'IST'}return t})}
 parse(s){const tok=[];const re=this.p.replace(/'([^']*)'|y+|M+|d+|H+|h+|m+|s+|S+|a|E+|[.*+?^${}()|[\]\\]/g,(t,q)=>{if(q!==undefined)return q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');if(/^[yMdHhmsS]/.test(t)){tok.push(t[0]);return t[0]=='M'&&t.length>=3?'(\\S+)':'(\\d+)'}if(t=='a'){tok.push('a');return'(AM|PM|am|pm)'}if(t[0]=='E'){tok.push('E');return'(\\S+)'}return'\\'+t});
  const m=new RegExp('^\\s*'+re).exec(String(s));if(!m)vm.thr('Ljava/text/ParseException;','Unparseable date: "'+s+'"');
  let y=1970,M=0,d=1,H=0,mi=0,se=0,ms=0,pm=null;tok.forEach((t,i)=>{const v=m[i+1];const n=parseInt(v);switch(t){case'y':y=v.length==2?2000+n:n;break;case'M':M=isNaN(n)?Math.max(0,MONTHS_EN.findIndex(x=>x.toLowerCase().startsWith(v.toLowerCase().slice(0,3))),MONTHS_HE.indexOf(v)):n-1;break;case'd':d=n;break;case'H':H=n;break;case'h':H=n%12;break;case'm':mi=n;break;case's':se=n;break;case'S':ms=n;break;case'a':pm=/pm/i.test(v)}});
  if(pm)H+=12;return mkDate(new Date(y,M,d,H,mi,se,ms).getTime())}
 toPattern(){return this.p}applyPattern(p){this.p=p}setTimeZone(){}setLenient(){}getCalendar(){return Cal.getInstance()}
}
def(['java.text.SimpleDateFormat','java.text.DateFormat'],SDF);
Object.assign(SDF,{getDateInstance:()=>{const f=new SDF();f.$init('dd/MM/yyyy');return f},getTimeInstance:()=>{const f=new SDF();f.$init('HH:mm');return f},getDateTimeInstance:()=>{const f=new SDF();f.$init('dd/MM/yyyy HH:mm');return f},getInstance:()=>{const f=new SDF();f.$init();return f},SHORT:3,MEDIUM:2,LONG:1,FULL:0});
class DF extends JObject{
 $init(p){this.p=p||'#,##0.###'}
 format(x){x=+x;const p=this.p.split(';')[0],[ip,fp='']=p.replace(/[^#0,.%]/g,'').split('.'),minF=(fp.match(/0/g)||[]).length,maxF=fp.length,grp=ip.includes(','),minI=(ip.match(/0/g)||[]).length;
  if(p.includes('%'))x*=100;let s=Math.abs(x).toFixed(maxF);if(maxF>minF)s=s.replace(new RegExp('0{1,'+(maxF-minF)+'}$'),'').replace(/\.$/,'');let[a,b]=s.split('.');a=a.padStart(minI,'0');if(minI==0&&a=='0'&&b)a='';if(grp)a=a.replace(/\B(?=(\d{3})+(?!\d))/g,',');
  const pre=this.p.match(/^[^#0,.]*/)[0].replace(/'/g,''),suf=this.p.split(';')[0].match(/[^#0,.]*$/)[0].replace(/'/g,'');return(x<0&&+s?'-':'')+pre+a+(b?'.'+b:'')+suf}
 setMaximumFractionDigits(n){this.p=this.p.split('.')[0]+(n?'.'+'#'.repeat(n):'')}setMinimumFractionDigits(n){const ip=this.p.split('.')[0];this.p=ip+'.'+'0'.repeat(n)}setGroupingUsed(b){if(!b)this.p=this.p.replace(/,/g,'')}setRoundingMode(){}setMinimumIntegerDigits(n){}setMaximumIntegerDigits(){}setDecimalFormatSymbols(){}setParseBigDecimal(){}
 parse(s){return parseFloat(String(s).replace(/,/g,''))}applyPattern(p){this.p=p}
 static getInstance(){const f=new DF();f.$init('#,##0.###');return f}static getNumberInstance(){return DF.getInstance()}static getIntegerInstance(){const f=new DF();f.$init('#,##0');return f}static getPercentInstance(){const f=new DF();f.$init('#,##0%');return f}static getCurrencyInstance(){const f=new DF();f.$init('₪#,##0.00');return f}
}
def(['java.text.DecimalFormat','java.text.NumberFormat'],DF);
def('java.text.DecimalFormatSymbols',class extends JObject{static getInstance(){return new(LIB['Ljava/text/DecimalFormatSymbols;'])()}getDecimalSeparator(){return 46}getGroupingSeparator(){return 44}setDecimalSeparator(){}setGroupingSeparator(){}});
class Loc extends JObject{$init(l,c){this.lang=l||'iw';this.country=c||''}getLanguage(){return this.lang}getCountry(){return this.country}toString(){return this.lang+(this.country?'_'+this.country:'')}getDisplayLanguage(){return this.lang=='iw'||this.lang=='he'?'עברית':this.lang}getDisplayName(){return this.getDisplayLanguage()}toLanguageTag(){return(this.lang=='iw'?'he':this.lang)+(this.country?'-'+this.country:'')}equals(o){return o&&o.lang==this.lang&&o.country==this.country}hashCode(){return Str.hashCode(this.toString())}
 static getDefault(){return LOC_HE}static forLanguageTag(t){const l=new Loc();l.$init(...t.split('-'));return l}static setDefault(){}static getAvailableLocales(){return[LOC_HE,LOC_US]}}
def('java.util.Locale',Loc);const LOC_HE=new Loc();LOC_HE.$init('iw','IL');const LOC_US=new Loc();LOC_US.$init('en','US');
Object.assign(Loc,{US:LOC_US,ENGLISH:LOC_US,UK:LOC_US,ROOT:LOC_US,GERMANY:LOC_US,FRANCE:LOC_US,getDefault:()=>LOC_HE});
// ---------- regex ----------
class Pat extends JObject{
 static compile(p,f){const x=new Pat();x.p=p;x.f=f||0;const j=jre(p),fl=(f&2?'i':'')+(f&8?'m':'')+(f&32?'s':'');x.re=new RegExp(j.source,j.flags.replace(/[ims]/g,'')+fl);return x}
 static matches(p,s){return Str.matches(String(s),p)}static quote(s){return'\\Q'+s+'\\E'}
 matcher(s){const m=new Mat();m.p=this;m.s=txt(s);m.re=new RegExp(this.re.source,this.re.flags);return m}pattern(){return this.p}split(s){return Str.split(txt(s),this.p)}toString(){return this.p}flags(){return this.f}
}
class Mat extends JObject{
 find(st){if(st!==undefined)this.re.lastIndex=st;this.m=this.re.exec(this.s);if(this.m&&!this.m[0].length)this.re.lastIndex++;return!!this.m}
 matches(){const r=new RegExp('^(?:'+this.p.re.source+')$',this.p.re.flags.replace('g',''));this.m=r.exec(this.s);return!!this.m}lookingAt(){const r=new RegExp('^(?:'+this.p.re.source+')',this.p.re.flags.replace('g',''));this.m=r.exec(this.s);return!!this.m}
 group(i){if(!this.m)vm.thr('Ljava/lang/IllegalStateException;','No match found');if(typeof i=='string')return this.m.groups?.[i]??null;return this.m[i||0]??null}groupCount(){return this.m?this.m.length-1:0}
 start(i){return this.m?this.m.index+(i?this.m[0].indexOf(this.m[i]):0):-1}end(i){return this.m?(i?this.start(i)+(this.m[i]||'').length:this.m.index+this.m[0].length):-1}
 replaceAll(r){return this.s.replace(this.re,String(r).replace(/\$(\d)/g,'$$$1'))}replaceFirst(r){return this.s.replace(new RegExp(this.re.source,this.re.flags.replace('g','')),r)}reset(s){if(s!==undefined)this.s=txt(s);this.re.lastIndex=0;return this}hitEnd(){return false}
}
def('java.util.regex.Pattern',Pat);def('java.util.regex.Matcher',Mat);
// ---------- JSON (org.json) ----------
const JNULL={toString:()=>'null',equals:o=>o==null||o===JNULL,$cn:'Lorg/json/JSONObject$Null;'};
const jsonVal=v=>v===JNULL?null:v&&v.$jo?v.toJS():v&&v.$ja?v.toJS():v&&v.$c?txt(v):v&&v.a&&v instanceof AL?v.a.map(jsonVal):v&&v instanceof HM?Object.fromEntries(v.$entries().map(([k,x])=>[k,jsonVal(x)])):v;
const fromJS=v=>{if(v===null)return JNULL;if(Array.isArray(v)){const a=new JA();a.a=v.map(fromJS);return a}if(typeof v=='object'){const o=new JO();o.m=new Map(Object.entries(v).map(([k,x])=>[k,fromJS(x)]));return o}if(typeof v=='boolean')return v;return v};
const jerr=m=>vm.thr('Lorg/json/JSONException;',m);
const jnumOut=v=>typeof v=='number'&&!Number.isInteger(v)?v:v;
class JO extends JObject{
 $init(x){this.m=new Map();if(typeof x=='string'){let j;try{j=JSON.parse(x)}catch(e){jerr('Value '+x.slice(0,40)+' of type java.lang.String cannot be converted to JSONObject')}if(!j||typeof j!='object'||Array.isArray(j))jerr('Value is not a JSONObject');this.m=fromJS(j).m}else if(x&&x.$entries)for(const[k,v]of x.$entries())this.m.set(k,v);else if(x&&x.m instanceof Map&&x.$jo)this.m=new Map(x.m)}
 get $jo(){return true}
 put(k,v){if(k==null)jerr('Names must be non-null');if(v==null)this.m.delete(k);else this.m.set(k,typeof v=='boolean'?v:v);return this}
 putOpt(k,v){if(k!=null&&v!=null)this.put(k,v);return this}accumulate(k,v){return this.put(k,v)}
 has(k){return this.m.has(k)}isNull(k){return!this.m.has(k)||this.m.get(k)===JNULL}length(){return this.m.size}remove(k){const v=this.m.get(k);this.m.delete(k);return v??null}
 g(k){if(!this.m.has(k))jerr('No value for '+k);return this.m.get(k)}
 get(k){return this.g(k)}opt(k){return this.m.get(k)??null}
 getString(k){const v=this.g(k);return v===JNULL?'null':txt(v)}optString(k,d=''){const v=this.m.get(k);return v==null||v===JNULL?d:txt(v)}
 getInt(k){const v=this.g(k);const n=typeof v=='string'?+v:v;if(typeof n!='number'||isNaN(n))jerr('Value '+txt(v)+' at '+k+' of type '+typeof v+' cannot be converted to int');return Math.trunc(n)|0}optInt(k,d=0){const v=this.m.get(k);const n=typeof v=='string'?+v:v;return typeof n=='number'&&!isNaN(n)?Math.trunc(n)|0:d}
 getLong(k){const v=this.g(k);const n=typeof v=='string'?+v:v;if(typeof n!='number'||isNaN(n))jerr('not a long');return Math.trunc(n)}optLong(k,d=0){const v=this.m.get(k);const n=typeof v=='string'?+v:v;return typeof n=='number'&&!isNaN(n)?Math.trunc(n):d}
 getDouble(k){const v=this.g(k);const n=typeof v=='string'?+v:v;if(typeof n!='number')jerr('not a double');return n}optDouble(k,d=NaN){const v=this.m.get(k);const n=typeof v=='string'?+v:v;return typeof n=='number'&&!isNaN(n)?n:d}
 getBoolean(k){const v=this.g(k);if(v===true||v==='true')return true;if(v===false||v==='false')return false;jerr('not a boolean')}optBoolean(k,d=false){const v=this.m.get(k);return v===true||v==='true'?true:v===false||v==='false'?false:d}
 getJSONObject(k){const v=this.g(k);if(!(v instanceof JO))jerr('Value at '+k+' is not a JSONObject');return v}optJSONObject(k){const v=this.m.get(k);return v instanceof JO?v:null}
 getJSONArray(k){const v=this.g(k);if(!(v instanceof JA))jerr('Value at '+k+' is not a JSONArray');return v}optJSONArray(k){const v=this.m.get(k);return v instanceof JA?v:null}
 keys(){return new Iter([...this.m.keys()])}names(){const a=new JA();a.a=[...this.m.keys()];return this.m.size?a:null}keySet(){const s=new HS();s.$init([...this.m.keys()]);return s}
 toJS(){const o={};for(const[k,v]of this.m)o[k]=jsonVal(v);return o}
 toString(ind){return ind?JSON.stringify(this.toJS(),null,ind).replace(/\//g,'\\/'):JSON.stringify(this.toJS()).replace(/\//g,'\\/')}
 static quote(s){return JSON.stringify(s==null?'':s)}static wrap(o){return o}
}
JO.NULL=JNULL;def('org.json.JSONObject',JO);
class JA extends JObject{
 $init(x){this.a=[];if(typeof x=='string'){let j;try{j=JSON.parse(x)}catch(e){jerr('Value '+x.slice(0,40)+' cannot be converted to JSONArray')}if(!Array.isArray(j))jerr('Value is not a JSONArray');this.a=j.map(fromJS)}else if(x&&typeof x=='object'){this.a=toArr(x).slice()}}
 get $ja(){return true}
 put(i,v){if(v===undefined){this.a.push(i);return this}while(this.a.length<i)this.a.push(JNULL);this.a[i]=v;return this}
 length(){return this.a.length}get(i){if(i<0||i>=this.a.length)jerr('Index '+i+' out of range');return this.a[i]}opt(i){return this.a[i]??null}remove(i){return this.a.splice(i,1)[0]??null}isNull(i){return this.a[i]==null||this.a[i]===JNULL}
 getString(i){return txt(this.get(i))}optString(i,d=''){const v=this.a[i];return v==null||v===JNULL?d:txt(v)}
 getInt(i){return Math.trunc(+this.get(i))|0}optInt(i,d=0){const v=+this.a[i];return isNaN(v)?d:v|0}getLong(i){return Math.trunc(+this.get(i))}optLong(i,d=0){const v=+this.a[i];return isNaN(v)?d:Math.trunc(v)}getDouble(i){return+this.get(i)}optDouble(i,d=NaN){const v=+this.a[i];return isNaN(v)?d:v}
 getBoolean(i){const v=this.get(i);return v===true||v==='true'}optBoolean(i,d=false){const v=this.a[i];return v==null?d:v===true||v==='true'}
 getJSONObject(i){const v=this.get(i);if(!(v instanceof JO))jerr('Value at '+i+' is not a JSONObject');return v}optJSONObject(i){const v=this.a[i];return v instanceof JO?v:null}getJSONArray(i){const v=this.get(i);if(!(v instanceof JA))jerr('not a JSONArray');return v}optJSONArray(i){const v=this.a[i];return v instanceof JA?v:null}
 toJS(){return this.a.map(jsonVal)}toString(ind){return ind?JSON.stringify(this.toJS(),null,ind).replace(/\//g,'\\/'):JSON.stringify(this.toJS()).replace(/\//g,'\\/')}join(s){return this.a.map(v=>JSON.stringify(jsonVal(v))).join(s)}
}
def('org.json.JSONArray',JA);
def('org.json.JSONTokener',class extends JObject{$init(s){this.s=s}nextValue(){try{return fromJS(JSON.parse(this.s))}catch(e){jerr('bad json')}}});
// ---------- הצפנה / קידוד ----------
function sha(alg,bytes){
 const b=Uint8Array.from(bytes,x=>x&255);
 if(alg=='MD5')return md5(b);
 const sha1=alg=='SHA-1'||alg=='SHA1'||alg=='SHA';
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(b);m[l]=0x80;const dv=new DataView(m.buffer);dv.setUint32(n-4,l*8>>>0);dv.setUint32(n-8,Math.floor(l*8/2**32));
 const R=(x,c)=>(x>>>c)|(x<<(32-c)),w=new Int32Array(80);
 let H=sha1?[0x67452301,0xefcdab89,0x98badcfe,0x10325476,0xc3d2e1f0]:[0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
 for(let o=0;o<n;o+=64){
  for(let i=0;i<16;i++)w[i]=dv.getInt32(o+i*4);
  if(sha1){for(let i=16;i<80;i++){const x=w[i-3]^w[i-8]^w[i-14]^w[i-16];w[i]=(x<<1)|(x>>>31)}let[a,bb,c,d,e]=H;
   for(let i=0;i<80;i++){const f=i<20?(bb&c)|(~bb&d):i<40?bb^c^d:i<60?(bb&c)|(bb&d)|(c&d):bb^c^d,k=i<20?0x5a827999:i<40?0x6ed9eba1:i<60?0x8f1bbcdc:0xca62c1d6;const t=(((a<<5)|(a>>>27))+f+e+k+w[i])|0;e=d;d=c;c=(bb<<30)|(bb>>>2);bb=a;a=t}
   H=[H[0]+a|0,H[1]+bb|0,H[2]+c|0,H[3]+d|0,H[4]+e|0]}
  else{for(let i=16;i<64;i++){const s0=R(w[i-15],7)^R(w[i-15],18)^(w[i-15]>>>3),s1=R(w[i-2],17)^R(w[i-2],19)^(w[i-2]>>>10);w[i]=w[i-16]+s0+w[i-7]+s1|0}let[a,bb,c,d,e,f,g,h]=H;
   for(let i=0;i<64;i++){const S1=R(e,6)^R(e,11)^R(e,25),ch=(e&f)^(~e&g),t1=h+S1+ch+K[i]+w[i]|0,S0=R(a,2)^R(a,13)^R(a,22),mj=(a&bb)^(a&c)^(bb&c),t2=S0+mj|0;h=g;g=f;f=e;e=d+t1|0;d=c;c=bb;bb=a;a=t1+t2|0}
   H=H.map((x,i)=>x+[a,bb,c,d,e,f,g,h][i]|0)}
 }
 const out=[];for(const x of H)out.push(x>>24,(x<<8)>>24,(x<<16)>>24,(x<<24)>>24);out.$t='B';return out;
}
function md5(b){
 const K=[],S=[7,12,17,22,7,12,17,22,7,12,17,22,7,12,17,22,5,9,14,20,5,9,14,20,5,9,14,20,5,9,14,20,4,11,16,23,4,11,16,23,4,11,16,23,4,11,16,23,6,10,15,21,6,10,15,21,6,10,15,21,6,10,15,21];
 for(let i=0;i<64;i++)K[i]=Math.floor(Math.abs(Math.sin(i+1))*2**32)|0;
 const l=b.length,n=((l+9+63)>>6)<<6,m=new Uint8Array(n);m.set(b);m[l]=0x80;const dv=new DataView(m.buffer);dv.setUint32(n-8,l*8>>>0,true);dv.setUint32(n-4,Math.floor(l*8/2**32),true);
 let a0=0x67452301,b0=0xefcdab89|0,c0=0x98badcfe|0,d0=0x10325476;
 for(let o=0;o<n;o+=64){let A=a0,B=b0,C=c0,D=d0;for(let i=0;i<64;i++){let F,g;if(i<16){F=(B&C)|(~B&D);g=i}else if(i<32){F=(D&B)|(~D&C);g=(5*i+1)%16}else if(i<48){F=B^C^D;g=(3*i+5)%16}else{F=C^(B|~D);g=7*i%16}
  F=F+A+K[i]+dv.getInt32(o+g*4,true)|0;A=D;D=C;C=B;B=B+((F<<S[i])|(F>>>(32-S[i])))|0}a0=a0+A|0;b0=b0+B|0;c0=c0+C|0;d0=d0+D|0}
 const out=[];for(const x of[a0,b0,c0,d0])out.push(x<<24>>24,(x<<16)>>24,(x<<8)>>24,x>>24);out.$t='B';return out;
}
class MD extends JObject{static getInstance(a){const m=new MD();m.alg=String(a).toUpperCase().replace('SHA256','SHA-256');m.buf=[];return m}update(b,o,l){if(typeof b=='number')this.buf.push(b);else this.buf.push(...b.slice(o||0,(o||0)+(l??b.length)))}digest(b){if(b)this.update(b);const r=sha(this.alg,this.buf);this.buf=[];return r}reset(){this.buf=[]}getAlgorithm(){return this.alg}}
def('java.security.MessageDigest',MD);
const b64e=(a,o,l,fl=0)=>{const b=Uint8Array.from(a.slice(o||0,(o||0)+(l??a.length)),x=>x&255);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));let r=btoa(s);if(fl&8)r=r.replace(/\+/g,'-').replace(/\//g,'_');if(fl&1)r=r.replace(/=+$/,'');if(!(fl&2)&&r.length>76&&!(fl&16))r=r.replace(/(.{76})/g,'$1\n');if(!(fl&2)&&!(fl&16))r+='\n';return r};
const b64d=(s,fl)=>{s=txt(Array.isArray(s)?String.fromCharCode(...s):s).replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';let bin;try{bin=atob(s)}catch(e){vm.thr('Ljava/lang/IllegalArgumentException;','bad base-64')}const r=Array.from(bin,c=>c.charCodeAt(0)<<24>>24);r.$t='B';return r};
def('android.util.Base64',{encodeToString:(a,o,l,f)=>arguments.length<=2||l===undefined?b64e(a,0,a.length,o):b64e(a,o,l,f),encode:(a,f)=>{const s=b64e(a,0,a.length,f);const r=Array.from(s,c=>c.charCodeAt(0));r.$t='B';return r},decode:(s,f)=>b64d(s,f),DEFAULT:0,NO_PADDING:1,NO_WRAP:2,CRLF:4,URL_SAFE:8});
LIB['Landroid/util/Base64;'].encodeToString=function(a,b,c,d){return c===undefined?b64e(a,0,a.length,b):b64e(a,b,c,d)};
def('java.util.Base64',{getEncoder:()=>({encodeToString:a=>b64e(a,0,a.length,2),encode:a=>Array.from(b64e(a,0,a.length,2),c=>c.charCodeAt(0))}),getDecoder:()=>({decode:s=>b64d(s)}),getUrlEncoder:()=>({encodeToString:a=>b64e(a,0,a.length,10),withoutPadding(){return{encodeToString:a=>b64e(a,0,a.length,11)}}}),getUrlDecoder:()=>({decode:s=>b64d(s)}),getMimeEncoder:()=>({encodeToString:a=>b64e(a)})});
def('java.nio.charset.Charset',{forName:n=>({$name:n,name:()=>n,toString:()=>n,displayName:()=>n}),defaultCharset:()=>({$name:'UTF-8',name:()=>'UTF-8',toString:()=>'UTF-8'})});
def('java.nio.charset.StandardCharsets',{UTF_8:{$name:'UTF-8',name:()=>'UTF-8',toString:()=>'UTF-8'},US_ASCII:{$name:'US-ASCII',name:()=>'US-ASCII'},ISO_8859_1:{$name:'ISO-8859-1',name:()=>'ISO-8859-1'},UTF_16:{$name:'UTF-16',name:()=>'UTF-16'}});
def('java.net.URLEncoder',{encode:s=>encodeURIComponent(s).replace(/%20/g,'+').replace(/[!'()~]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase())});
def('java.net.URLDecoder',{decode:s=>{try{return decodeURIComponent(String(s).replace(/\+/g,' '))}catch(e){return s}}});
class BigNum extends JObject{
 $init(x){this.v=typeof x=='string'?x.trim():txt(x)}
 static valueOf(x){const b=new this();b.$init(String(x));return b}
 n(){return+this.v}mk(x){const b=new this.constructor();b.v=String(x);return b}
 add(o){return this.mk(this.n()+o.n())}subtract(o){return this.mk(this.n()-o.n())}multiply(o){return this.mk(this.n()*o.n())}divide(o,a,b){let r=this.n()/o.n();if(typeof a=='number')r=+r.toFixed(a);return this.mk(r)}remainder(o){return this.mk(this.n()%o.n())}
 negate(){return this.mk(-this.n())}abs(){return this.mk(Math.abs(this.n()))}pow(e){return this.mk(this.n()**e)}compareTo(o){return Math.sign(this.n()-o.n())}equals(o){return o&&o.v==this.v}signum(){return Math.sign(this.n())}
 setScale(s){return this.mk(this.n().toFixed(s))}intValue(){return this.n()|0}longValue(){return Math.trunc(this.n())}doubleValue(){return this.n()}floatValue(){return this.n()}toString(){return this.v}toPlainString(){return this.v}stripTrailingZeros(){return this.mk(String(this.n()))}scale(){return(this.v.split('.')[1]||'').length}max(o){return this.n()>=o.n()?this:o}min(o){return this.n()<=o.n()?this:o}
}
def(['java.math.BigDecimal','java.math.BigInteger'],BigNum);Object.assign(BigNum,{ZERO:BigNum.valueOf(0),ONE:BigNum.valueOf(1),TEN:BigNum.valueOf(10)});

def('java.lang.ref.WeakReference',class extends JObject{$init(o){this.o=o}get(){return this.o??null}clear(){this.o=null}});
LIB['Ljava/lang/ref/SoftReference;']=LIB['Ljava/lang/ref/WeakReference;'];
def(['java.util.StringTokenizer'],class extends JObject{$init(s,d=' \t\n\r\f'){this.t=String(s).split(new RegExp('['+d.replace(/[\]\\^-]/g,'\\$&')+']+')).filter(x=>x)}hasMoreTokens(){return this.t.length>0}nextToken(){return this.t.shift()}countTokens(){return this.t.length}hasMoreElements(){return this.t.length>0}nextElement(){return this.t.shift()}});
def('java.util.StringJoiner',class extends JObject{$init(s,p='',x=''){this.s=s;this.p=p;this.x=x;this.a=[]}add(v){this.a.push(txt(v));return this}toString(){return this.p+this.a.join(this.s)+this.x}length(){return this.toString().length}setEmptyValue(){return this}});
def('java.util.Scanner',class extends JObject{$init(s){this.t=typeof s=='string'?s:''}hasNext(){return this.t.trim().length>0}hasNextLine(){return this.t.length>0}nextLine(){const i=this.t.indexOf('\n');const r=i<0?this.t:this.t.slice(0,i);this.t=i<0?'':this.t.slice(i+1);return r}next(){const m=/^\s*(\S+)/.exec(this.t);if(!m)vm.thr('Ljava/util/NoSuchElementException;','');this.t=this.t.slice(m[0].length);return m[1]}nextInt(){return pInt(this.next())}useDelimiter(){return this}close(){}});
def('java.lang.Void',{});def('java.lang.CharSequence',{});def('java.lang.Comparable',{});def('java.io.Serializable',{});def('java.lang.Cloneable',{});def('java.lang.AutoCloseable',{});def('java.io.Closeable',{});
def('java.lang.Iterable',{});def('java.util.EventListener',{});def('java.util.function.Function',{identity:()=>fnObj('apply',x=>x)});def('java.util.function.Consumer',{});def('java.util.function.Supplier',{});def('java.util.function.Predicate',{});def('java.util.function.BiFunction',{});
def('java.util.Observable',class extends JObject{$init(){this.o=[];this.ch=false}addObserver(o){this.o.push(o)}deleteObserver(o){this.o=this.o.filter(x=>x!==o)}setChanged(){this.ch=true}clearChanged(){this.ch=false}hasChanged(){return this.ch}notifyObservers(a){if(!this.ch)return;this.ch=false;for(const o of this.o)vm.call(o,'update',[this.$app||this,a??null])}countObservers(){return this.o.length}});
if(typeof module!='undefined')module.exports={Str,Num,txt,jformat};
