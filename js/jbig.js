// BigInteger ו-BigDecimal מדויקים (על גבי BigInt), עם כללי העיגול והסקאלה של ג'אווה
(()=>{
const AE='Ljava/lang/ArithmeticException;',NF='Ljava/lang/NumberFormatException;',T=(c,m)=>vm.thr(c,m);
const abs=x=>x<0n?-x:x,p10=n=>10n**BigInt(n),B=x=>typeof x=='bigint'?x:BigInt(Math.trunc(Number(x))),len=x=>x==0n?1:abs(x).toString().length;
const num=x=>typeof x=='object'&&x?(x.$b||x):x,ld=x=>typeof x=='bigint'?x:B(x);
// ---- עיגול: UP0 DOWN1 CEILING2 FLOOR3 HALF_UP4 HALF_DOWN5 HALF_EVEN6 UNNECESSARY7 ----
const RN=['UP','DOWN','CEILING','FLOOR','HALF_UP','HALF_DOWN','HALF_EVEN','UNNECESSARY'];
const rm=m=>{if(m==null)return 7;if(typeof m=='number')return m;const q=num(m);if(typeof q.o=='number'&&RN[q.o])return q.o;const i=RN.indexOf(txt(q.n&&typeof q.n=='string'?q.n:vm.call(m,'name',[])));return i<0?4:i};
const divR=(a,b,m)=>{let q=a/b,r=a%b;if(r==0n)return q;const s=(a<0n)!=(b<0n)?-1n:1n;let up;const t=abs(r)*2n,d=abs(b);switch(m){case 0:up=true;break;case 1:up=false;break;case 2:up=s>0n;break;case 3:up=s<0n;break;case 4:up=t>=d;break;case 5:up=t>d;break;case 6:up=t>d||t==d&&(q&1n)==1n;break;default:T(AE,'Rounding necessary')}return up?q+s:q};
class BI extends JObject{
 $init(x,y,z){if(typeof x=='string'||x&&x.$jstr){const r=y||10,s=txt(x);let v=0n;const m=s.match(/^([+-]?)([0-9a-z]+)$/i);if(!m)T(NF,'For input string: "'+s+'"');if(r==10){if(!/^\d+$/.test(m[2]))T(NF,'For input string: "'+s+'"');v=BigInt(m[2])}else for(const c of m[2]){const d=parseInt(c,36);if(!(d<r))T(NF,'For input string: "'+s+'"');v=v*BigInt(r)+BigInt(d)}this.b=m[1]=='-'?-v:v}
  else if(typeof x=='number'&&Array.isArray(y)){let v=0n;for(const c of y)v=v<<8n|BigInt(c&255);this.b=x<0?-v:v}
  else if(typeof x=='number'&&y){let v=0n;for(let i=0;i<x;i+=32)v=v<<32n|BigInt(vm.call(y,'nextInt',[])>>>0);this.b=BigInt.asUintN(x,v)}
  else if(typeof x=='number'&&z){do{let v=0n;for(let i=0;i<x;i+=32)v=v<<32n|BigInt(vm.call(z,'nextInt',[])>>>0);this.b=BigInt.asUintN(x,v)|1n|1n<<BigInt(x-1)}while(!this.isProbablePrime(20))}
  else{let v=0n;for(const c of x)v=v<<8n|BigInt(c&255);this.b=x.length?BigInt.asIntN(x.length*8,v):0n}}
 static of(b){const r=new BI();r.b=b;return r}static valueOf(x){return BI.of(ld(x))}
 static probablePrime(n,r){const x=new BI();x.$init(n,0,r);return x}
 add(o){return BI.of(this.b+num(o).b)}subtract(o){return BI.of(this.b-num(o).b)}multiply(o){return BI.of(this.b*num(o).b)}
 $d(o){const d=num(o).b;if(d==0n)T(AE,'BigInteger divide by zero');return d}
 divide(o){return BI.of(this.b/this.$d(o))}remainder(o){return BI.of(this.b%this.$d(o))}divideAndRemainder(o){const d=this.$d(o);return Object.assign([BI.of(this.b/d),BI.of(this.b%d)],{$t:'Ljava/math/BigInteger;'})}
 mod(o){const m=num(o).b;if(m<=0n)T(AE,'BigInteger: modulus not positive');const r=this.b%m;return BI.of(r<0n?r+m:r)}
 modPow(e,m){m=num(m).b;e=num(e).b;if(m<=0n)T(AE,'BigInteger: modulus not positive');let x=this.b%m;if(x<0n)x+=m;if(e<0n){x=BI.of(x).modInverse(BI.of(m)).b;e=-e}let r=1n%m;while(e){if(e&1n)r=r*x%m;x=x*x%m;e>>=1n}return BI.of(r)}
 modInverse(o){const m=num(o).b;if(m<=0n)T(AE,'BigInteger: modulus not positive');let a=((this.b%m)+m)%m,b=m,x=1n,y=0n;while(a>1n&&b){const q=a/b;[a,b]=[b,a%b];[x,y]=[y,x-q*y]}if(a!=1n&&m!=1n)T(AE,'BigInteger not invertible.');return BI.of(((x%m)+m)%m)}
 gcd(o){let a=abs(this.b),b=abs(num(o).b);while(b)[a,b]=[b,a%b];return BI.of(a)}pow(e){if(e<0)T(AE,'Negative exponent');return BI.of(this.b**BigInt(e))}
 sqrt(){const n=this.b;if(n<0n)T(AE,'Negative BigInteger');if(n<2n)return BI.of(n);let x=1n<<BigInt((n.toString(2).length+1)>>1);for(;;){const y=(x+n/x)>>1n;if(y>=x)return BI.of(x);x=y}}
 negate(){return BI.of(-this.b)}abs(){return BI.of(abs(this.b))}signum(){return this.b>0n?1:this.b<0n?-1:0}compareTo(o){const c=num(o).b;return this.b<c?-1:this.b>c?1:0}equals(o){o=num(o);return o instanceof BI&&o.b==this.b}
 min(o){return this.compareTo(o)<=0?this:o}max(o){return this.compareTo(o)>=0?this:o}
 shiftLeft(n){return BI.of(n<0?this.b>>BigInt(-n):this.b<<BigInt(n))}shiftRight(n){return this.shiftLeft(-n)}and(o){return BI.of(this.b&num(o).b)}or(o){return BI.of(this.b|num(o).b)}xor(o){return BI.of(this.b^num(o).b)}not(){return BI.of(~this.b)}andNot(o){return BI.of(this.b&~num(o).b)}
 testBit(n){return(this.b>>BigInt(n)&1n)==1n}setBit(n){return BI.of(this.b|1n<<BigInt(n))}clearBit(n){return BI.of(this.b&~(1n<<BigInt(n)))}flipBit(n){return BI.of(this.b^1n<<BigInt(n))}
 bitLength(){const v=this.b<0n?~this.b:this.b;return v==0n?0:v.toString(2).length}bitCount(){return((this.b<0n?~this.b:this.b).toString(2).match(/1/g)||[]).length}getLowestSetBit(){if(!this.b)return-1;let i=0,v=this.b;while(!(v&1n)){v>>=1n;i++}return i}
 isProbablePrime(){const n=abs(this.b);if(n<2n)return false;for(const p of[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]){if(n==p)return true;if(n%p==0n)return false}let d=n-1n,s=0;while(!(d&1n)){d>>=1n;s++}const N=BI.of(n);out:for(const a of[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n]){let x=BI.of(a).modPow(BI.of(d),N).b;if(x==1n||x==n-1n)continue;for(let i=1;i<s;i++){x=x*x%n;if(x==n-1n)continue out}return false}return true}
 nextProbablePrime(){let v=this.b+1n;while(!BI.of(v).isProbablePrime())v++;return BI.of(v)}
 toByteArray(){return bigBytes(this.b)}toString(r){return this.b.toString(r||10)}
 hashCode(){let m=abs(this.b),w=[],h=0;while(m){w.unshift(Number(m&0xffffffffn)|0);m>>=32n}for(const x of w)h=Math.imul(31,h)+x|0;return Math.imul(h,this.signum())}
 intValue(){return Number(BigInt.asIntN(32,this.b))}longValue(){return BigInt.asIntN(64,this.b)}shortValue(){return Number(BigInt.asIntN(16,this.b))}byteValue(){return Number(BigInt.asIntN(8,this.b))}doubleValue(){return Number(this.b)}floatValue(){return Math.fround(Number(this.b))}
 $ex(n,t){if(this.bitLength()>n-1)T(AE,'BigInteger out of '+t+' range');return BigInt.asIntN(n,this.b)}intValueExact(){return Number(this.$ex(32,'int'))}longValueExact(){return this.$ex(64,'long')}
}
const NUM=['Ljava/lang/Number;','Ljava/lang/Comparable;','Ljava/io/Serializable;'];BI.IFS=NUM;Object.assign(BI,{ZERO:BI.of(0n),ONE:BI.of(1n),TWO:BI.of(2n),TEN:BI.of(10n)});def('java.math.BigInteger',BI);
const mcOf=c=>{c=c&&num(c);return c?{p:c.p|0,m:c.m}:null};
const parse=s=>{const m=s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);if(!m||!(m[2]||m[3]))T(NF,'Character array is missing "exponent" mark \'e\' or \'E\'.');const f=m[3]||'';return[BigInt((m[1]=='-'?'-':'')+(m[2]+f||'0')),f.length-(+m[4]||0)]};
// double מדויק: מנטיסה * 2^e
const dbl=d=>{if(!isFinite(d))T(NF,'Infinite or NaN');if(d==0)return[0n,0];const v=new DataView(new ArrayBuffer(8));v.setFloat64(0,d);const b=v.getBigUint64(0);let e=Number(b>>52n&2047n),m=b&(1n<<52n)-1n;if(e)m|=1n<<52n;else e=1;e-=1075;while(!(m&1n)){m>>=1n;e++}if(d<0)m=-m;return e>=0?[m<<BigInt(e),0]:[m*5n**BigInt(-e),-e]};
class BD extends JObject{
 $init(x,y,z,w){let mc=null;if(typeof x=='string'||x&&x.$jstr)[this.u,this.s]=parse(txt(x)),mc=y;else if(Array.isArray(x)){const c=typeof y=='number'?x.slice(y,y+z):x;mc=typeof y=='number'?w:y;[this.u,this.s]=parse(c.map(q=>typeof q=='number'?String.fromCharCode(q):q).join(''))}
  else if(typeof x=='bigint'){this.u=x;this.s=0;mc=y}else if(typeof x=='number'){[this.u,this.s]=dbl(x);mc=y}else{this.u=num(x).b;this.s=typeof y=='number'?y:0;mc=typeof y=='number'?z:y}
  if(mc){const r=this.round(mc);this.u=r.u;this.s=r.s}}
 static of(u,s){const r=new BD();r.u=u;r.s=s;return r}
 static valueOf(x,s){if(typeof x=='bigint')return BD.of(x,s||0);if(s!==undefined)return BD.of(B(x),s);return BD.of(...parse(BD.$dstr(x)))}
 static $dstr(x){const a=Math.abs(x);if(a>=1e7||a&&a<1e-3)return x.toExponential().replace(/^(-?\d)e/,'$1.0e');return Number.isInteger(x)?x+'.0':String(x)}
 $r(c){c=mcOf(c);return c&&c.p?this.$p(c.p,rm(c.m)):this}$p(p,m){let r=this;for(let i=0;i<2;i++){const d=len(r.u)-p;if(d<=0)break;r=BD.of(divR(r.u,p10(d),m),r.s-d)}return r}round(c){return this.$r(c)}
 $al(o){o=num(o);const s=Math.max(this.s,o.s);return[this.u*p10(s-this.s),o.u*p10(s-o.s),s]}
 add(o,c){const[a,b,s]=this.$al(o);return BD.of(a+b,s).$r(c)}subtract(o,c){const[a,b,s]=this.$al(o);return BD.of(a-b,s).$r(c)}multiply(o,c){o=num(o);return BD.of(this.u*o.u,this.s+o.s).$r(c)}
 divide(o,a,b){o=num(o);if(o.u==0n)T(AE,this.u==0n?'Division undefined':'Division by zero');const at=(s,m)=>{const k=s-(this.s-o.s);return BD.of(k>=0?divR(this.u*p10(k),o.u,m):divR(this.u,o.u*p10(-k),m),s)};
  if(typeof a=='number'&&b!==undefined)return at(a,rm(b));if(a!==undefined&&a!==null){const c=mcOf(a);if(num(a).p===undefined)return at(this.s,rm(a));if(c.p)return this.$dm(o,c.p,rm(c.m))}
  const pf=this.s-o.s;if(this.u==0n)return BD.of(0n,Math.max(-2147483648,pf));let g=abs(this.u),h=abs(o.u);while(h)[g,h]=[h,g%h];let d=abs(o.u)/g,k2=0,k5=0;while(d%2n==0n){d/=2n;k2++}while(d%5n==0n){d/=5n;k5++}if(d!=1n)T(AE,'Non-terminating decimal expansion; no exact representable decimal result.');const k=Math.max(k2,k5);return BD.of(this.u*p10(k)/o.u,pf+k).$st(pf)}
 $dm(o,p,m){const pf=this.s-o.s;if(this.u==0n)return BD.of(0n,pf);const k=Math.max(0,p+3+len(o.u)-len(this.u));const a=this.u*p10(k);let q=a/o.u;const r=a%o.u,ex=r==0n;if(!ex)q=q*10n+((a<0n)!=(o.u<0n)?-1n:1n);const x=BD.of(q,pf+k+(ex?0:1)).$p(p,m);return ex?x.$st(pf):x}
 $st(min){let{u,s}=this;while(s>min&&u%10n==0n&&u!=0n){u/=10n;s--}return BD.of(u,s)}
 divideToIntegralValue(o){o=num(o);if(o.u==0n)T(AE,'Division by zero');const[a,b]=this.$al(o),pf=this.s-o.s,q=a/b;if(q==0n)return BD.of(0n,pf);if(pf<=0){return BD.of(q,0).$st(pf)}return BD.of(q*p10(pf),pf)}
 remainder(o,c){o=num(o);if(o.u==0n)T(AE,'Division by zero');const q=this.divideToIntegralValue(o);return this.subtract(q.multiply(o))}divideAndRemainder(o){return Object.assign([this.divideToIntegralValue(o),this.remainder(o)],{$t:'Ljava/math/BigDecimal;'})}
 negate(c){return BD.of(-this.u,this.s).$r(c)}abs(c){return BD.of(abs(this.u),this.s).$r(c)}plus(c){return this.$r(c)}pow(e,c){if(e<0&&!c)T(AE,'Invalid operation');let r=e>=0?BD.of(this.u**BigInt(e),this.s*e):BD.of(1n,0).divide(BD.of(this.u**BigInt(-e),-this.s*e),c);return r.$r(c)}
 sqrt(c){const p=mcOf(c).p||34,k=2*(p+2);let s=this.s+k,u=this.u*p10(k);if(s&1){u*=10n;s++}return BD.of(BI.of(u).sqrt().b,s/2).$r(c).$st(Math.ceil(this.s/2))}
 signum(){return this.u>0n?1:this.u<0n?-1:0}compareTo(o){const[a,b]=this.$al(o);return a<b?-1:a>b?1:0}equals(o){o=num(o);return o instanceof BD&&o.u==this.u&&o.s==this.s}hashCode(){return Math.imul(31,BI.of(this.u).hashCode())+this.s|0}min(o){return this.compareTo(o)<=0?this:o}max(o){return this.compareTo(o)>=0?this:o}
 setScale(n,m){if(n==this.s)return this;return n>this.s?BD.of(this.u*p10(n-this.s),n):BD.of(divR(this.u,p10(this.s-n),m===undefined?7:rm(m)),n)}scale(){return this.s}precision(){return len(this.u)}unscaledValue(){return BI.of(this.u)}ulp(){return BD.of(1n,this.s)}
 movePointLeft(n){if(n==0)return this;const r=BD.of(this.u,this.s+n);return r.s<0?r.setScale(0):r}movePointRight(n){return this.movePointLeft(-n)}scaleByPowerOfTen(n){return BD.of(this.u,this.s-n)}stripTrailingZeros(){return this.u==0n?BD.of(0n,0):this.$st(-1e9)}
 toPlainString(){const g=this.u<0n?'-':'',d=abs(this.u).toString();if(this.s<=0)return this.u==0n?'0':g+d+'0'.repeat(-this.s);const p=d.padStart(this.s+1,'0');return g+p.slice(0,-this.s)+'.'+p.slice(-this.s)}
 $e(){return-this.s+len(this.u)-1}toString(){const e=this.$e();if(this.s>=0&&e>=-6)return this.toPlainString();const d=abs(this.u).toString();return(this.u<0n?'-':'')+d[0]+(d.length>1?'.'+d.slice(1):'')+(e?'E'+(e>0?'+':'')+e:'')}
 toEngineeringString(){const e=this.$e();if(this.s>=0&&e>=-6)return this.toPlainString();const d=abs(this.u).toString(),k=((e%3)+3)%3,q=d.padEnd(k+1,'0'),E=e-k;if(this.u==0n&&k){const z=E+3;return(k==1?'0.00':'0.0')+(z?'E'+(z>0?'+':'')+z:'')}return(this.u<0n?'-':'')+q.slice(0,k+1)+(q.length>k+1?'.'+q.slice(k+1):'')+(E?'E'+(E>0?'+':'')+E:'')}
 toBigInteger(){return BI.of(this.setScale(0,1).u)}toBigIntegerExact(){return BI.of(this.setScale(0,7).u)}intValue(){return this.toBigInteger().intValue()}longValue(){return this.toBigInteger().longValue()}intValueExact(){return this.toBigIntegerExact().intValueExact()}longValueExact(){return this.toBigIntegerExact().longValueExact()}shortValue(){return this.toBigInteger().shortValue()}byteValue(){return this.toBigInteger().byteValue()}doubleValue(){return Number(this.u+'e'+-this.s)}floatValue(){return Math.fround(this.doubleValue())}
}
BD.IFS=NUM;Object.assign(BD,{ZERO:BD.of(0n,0),ONE:BD.of(1n,0),TWO:BD.of(2n,0),TEN:BD.of(10n,0)});RN.forEach((n,i)=>BD['ROUND_'+n]=i);def('java.math.BigDecimal',BD);
// ---- RoundingMode ו-MathContext ----
let RM=LIB['Ljava/math/RoundingMode;'];if(!RM||!RM.HALF_UP){RM={};RN.forEach((n,o)=>RM[n]={$cn:'Ljava/math/RoundingMode;',n,o,name:()=>n,ordinal:()=>o,toString:()=>n,hashCode:()=>o+1,compareTo:x=>o-x.o});RM.values=()=>Object.assign(RN.map(n=>RM[n]),{$t:'Ljava/math/RoundingMode;'});RM.valueOf=x=>typeof x=='number'?RM[RN[x]]:RM[txt(x)];def('java.math.RoundingMode',RM)}
class MC extends JObject{$init(p,m){if(typeof p=='string'){const q=p.match(/precision=(\d+) roundingMode=(\w+)/);p=+q[1];m=RM[q[2]]}this.p=p;this.m=m||RM.HALF_UP}static of(p,m){const c=new MC();c.$init(p,m);return c}getPrecision(){return this.p}getRoundingMode(){return this.m}toString(){return'precision='+this.p+' roundingMode='+RN[rm(this.m)]}equals(o){o=num(o);return o instanceof MC&&o.p==this.p&&rm(o.m)==rm(this.m)}hashCode(){return this.p+rm(this.m)*59}}
Object.assign(MC,{UNLIMITED:MC.of(0,RM.HALF_UP),DECIMAL32:MC.of(7,RM.HALF_EVEN),DECIMAL64:MC.of(16,RM.HALF_EVEN),DECIMAL128:MC.of(34,RM.HALF_EVEN)});def('java.math.MathContext',MC);
})();
