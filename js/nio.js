// java.nio: ByteBuffer ו-ByteOrder (מערך byte של ה-VM: מערך JS עם ‎$t='B'‎ וערכים חתומים)
const NIO_TMP=new DataView(new ArrayBuffer(8));
const BO={BIG:{$cn:'Ljava/nio/ByteOrder;',big:true,toString:()=>'BIG_ENDIAN'},LITTLE:{$cn:'Ljava/nio/ByteOrder;',big:false,toString:()=>'LITTLE_ENDIAN'}};
def('java.nio.ByteOrder',Object.assign(class extends JObject{},{BIG_ENDIAN:BO.BIG,LITTLE_ENDIAN:BO.LITTLE,nativeOrder:()=>BO.LITTLE}));
const nioArr=n=>{const a=new Array(n).fill(0);a.$t='B';return a};
class ByteBufL extends JObject{
 static wrap(a,off,len){const b=new ByteBufL();b.a=a;b.off=0;b.cap=a.length;b.pos=off||0;b.lim=len!=null?(off||0)+len:a.length;b.mk=-1;b.big=true;return b}
 static allocate(n){return ByteBufL.wrap(nioArr(n|0))}
 static allocateDirect(n){return ByteBufL.allocate(n)}
 chk(i,n){if(i<0||i+n>this.lim)vm.thr(i+n>this.lim?'Ljava/nio/BufferUnderflowException;':'Ljava/lang/IndexOutOfBoundsException;','')}
 nx(n){const p=this.pos;if(p+n>this.lim)vm.thr('Ljava/nio/BufferOverflowException;','');this.pos+=n;return p}
 rd(i,n){this.chk(i,n);for(let k=0;k<n;k++)NIO_TMP.setInt8(k,this.a[this.off+i+k]|0)}
 wr(i,n){if(i<0||i+n>this.lim)vm.thr('Ljava/lang/IndexOutOfBoundsException;','');for(let k=0;k<n;k++)this.a[this.off+i+k]=NIO_TMP.getInt8(k)}
 // מיקום וגבולות
 position(p){if(p===undefined)return this.pos;this.pos=p|0;if(this.mk>this.pos)this.mk=-1;return this.$J||this}
 limit(l){if(l===undefined)return this.lim;this.lim=l|0;if(this.pos>this.lim)this.pos=this.lim;return this.$J||this}
 capacity(){return this.cap}remaining(){return Math.max(0,this.lim-this.pos)}hasRemaining(){return this.pos<this.lim}
 flip(){this.lim=this.pos;this.pos=0;this.mk=-1;return this}clear(){this.pos=0;this.lim=this.cap;this.mk=-1;return this}rewind(){this.pos=0;this.mk=-1;return this}
 mark(){this.mk=this.pos;return this}reset(){if(this.mk<0)vm.thr('Ljava/nio/InvalidMarkException;','');this.pos=this.mk;return this}
 compact(){const n=this.remaining();for(let i=0;i<n;i++)this.a[this.off+i]=this.a[this.off+this.pos+i];this.pos=n;this.lim=this.cap;this.mk=-1;return this}
 hasArray(){return true}array(){return this.a}arrayOffset(){return this.off}isDirect(){return false}isReadOnly(){return false}
 order(o){if(o===undefined)return this.big?BO.BIG:BO.LITTLE;this.big=!!(o&&(o.big??/BIG/.test(String(o))));return this}
 slice(){const b=ByteBufL.wrap(this.a);b.off=this.off+this.pos;b.cap=this.remaining();b.pos=0;b.lim=b.cap;b.big=this.big;return b}
 duplicate(){const b=ByteBufL.wrap(this.a);Object.assign(b,{off:this.off,cap:this.cap,pos:this.pos,lim:this.lim,mk:this.mk,big:this.big});return b}
 asReadOnlyBuffer(){return this.duplicate()}
 // byte
 get(a,b,c){if(Array.isArray(a)){const off=b||0,len=c??a.length;if(len>this.remaining())vm.thr('Ljava/nio/BufferUnderflowException;','');for(let i=0;i<len;i++)a[off+i]=this.a[this.off+this.pos++];return this}
  if(a===undefined){if(this.pos>=this.lim)vm.thr('Ljava/nio/BufferUnderflowException;','');return this.a[this.off+this.pos++]}this.chk(a,1);return this.a[this.off+a]}
 put(a,b,c){if(a instanceof ByteBufL){const n=a.remaining();for(let i=0;i<n;i++)this.a[this.off+this.nx(1)]=a.a[a.off+a.pos++];return this}
  if(Array.isArray(a)){const off=b||0,len=c??a.length;if(len>this.remaining())vm.thr('Ljava/nio/BufferOverflowException;','');for(let i=0;i<len;i++)this.a[this.off+this.pos++]=a[off+i]<<24>>24;return this}
  if(b===undefined){this.a[this.off+this.nx(1)]=a<<24>>24;return this}if(a<0||a>=this.lim)vm.thr('Ljava/lang/IndexOutOfBoundsException;','');this.a[this.off+a]=b<<24>>24;return this}
 // טיפוסים מרובי בתים
 gN(i,n,f){if(i===undefined)i=this.nx(n);this.rd(i,n);return f()}
 pN(i,v,n,f){if(v===undefined){v=i;i=this.nx(n)}f(v);this.wr(i,n);return this}
 getShort(i){return this.gN(i,2,()=>NIO_TMP.getInt16(0,!this.big))}putShort(i,v){return this.pN(i,v,2,x=>NIO_TMP.setInt16(0,x,!this.big))}
 getChar(i){return String.fromCharCode(this.gN(i,2,()=>NIO_TMP.getUint16(0,!this.big)))}putChar(i,v){return this.pN(i,v,2,x=>NIO_TMP.setUint16(0,typeof x=='string'?x.charCodeAt(0):x,!this.big))}
 getInt(i){return this.gN(i,4,()=>NIO_TMP.getInt32(0,!this.big))}putInt(i,v){return this.pN(i,v,4,x=>NIO_TMP.setInt32(0,x|0,!this.big))}
 getFloat(i){return this.gN(i,4,()=>NIO_TMP.getFloat32(0,!this.big))}putFloat(i,v){return this.pN(i,v,4,x=>NIO_TMP.setFloat32(0,+x,!this.big))}
 getDouble(i){return this.gN(i,8,()=>NIO_TMP.getFloat64(0,!this.big))}putDouble(i,v){return this.pN(i,v,8,x=>NIO_TMP.setFloat64(0,+x,!this.big))}
 getLong(i){return this.gN(i,8,()=>LN(NIO_TMP.getBigInt64(0,!this.big)))}putLong(i,v){return this.pN(i,v,8,x=>NIO_TMP.setBigInt64(0,BigInt.asIntN(64,typeof x=='bigint'?x:BigInt(Math.trunc(Number(x)||0))),!this.big))}
 equals(o){if(!(o instanceof ByteBufL))return false;const n=this.remaining();if(n!=o.remaining())return false;for(let i=0;i<n;i++)if(this.a[this.off+this.pos+i]!=o.a[o.off+o.pos+i])return false;return true}
 hashCode(){let h=1;for(let i=this.lim-1;i>=this.pos;i--)h=Math.imul(31,h)+(this.a[this.off+i]|0)|0;return h}
 compareTo(o){const n=Math.min(this.remaining(),o.remaining());for(let i=0;i<n;i++){const d=(this.a[this.off+this.pos+i]|0)-(o.a[o.off+o.pos+i]|0);if(d)return d}return this.remaining()-o.remaining()}
 toString(){return'java.nio.HeapByteBuffer[pos='+this.pos+' lim='+this.lim+' cap='+this.cap+']'}
}
def(['java.nio.ByteBuffer','java.nio.HeapByteBuffer','java.nio.MappedByteBuffer','java.nio.Buffer'],ByteBufL);
for(const n of['BufferOverflowException','BufferUnderflowException','InvalidMarkException','ReadOnlyBufferException'])def('java.nio.'+n,class extends LIB['Ljava/lang/RuntimeException;']{});

// java.nio.CharBuffer: עטיפה למערך תווים (משמש את הקוד המקורי לזיהוי כיוון הטקסט)
{const ch=x=>typeof x=='string'?x.charCodeAt(0):x|0;
class CharBufL extends JObject{
 static wrap(a,off,len){const b=new CharBufL();b.a=typeof a=='string'?Array.from(a,c=>c.charCodeAt(0)):Array.isArray(a)?a:Array.from(txt(a),c=>c.charCodeAt(0));b.pos=off||0;b.lim=len!=null?b.pos+len:b.a.length;b.cap=b.a.length;return b}
 static allocate(n){const a=new Array(n).fill(0);a.$t='C';return CharBufL.wrap(a)}
 length(){return this.lim-this.pos}remaining(){return this.lim-this.pos}hasRemaining(){return this.pos<this.lim}capacity(){return this.cap}
 charAt(i){if(i<0||i>=this.length())vm.thr('Ljava/lang/IndexOutOfBoundsException;','');return String.fromCharCode(ch(this.a[this.pos+i]))}
 subSequence(s,e){return CharBufL.wrap(this.a,this.pos+s,e-s)}toString(){let s='';for(let i=this.pos;i<this.lim;i++)s+=String.fromCharCode(ch(this.a[i]));return s}isEmpty(){return!this.length()}
 position(p){if(p===undefined)return this.pos;this.pos=p;return this}limit(l){if(l===undefined)return this.lim;this.lim=l;return this}
 flip(){this.lim=this.pos;this.pos=0;return this}clear(){this.pos=0;this.lim=this.cap;return this}rewind(){this.pos=0;return this}
 get(i){if(i===undefined){if(this.pos>=this.lim)vm.thr('Ljava/nio/BufferUnderflowException;','');i=this.pos++}return String.fromCharCode(ch(this.a[i]))}
 put(x){const s=typeof x=='string'?x:Array.isArray(x)?x.map(c=>String.fromCharCode(ch(c))).join(''):txt(x);if(s.length>this.remaining())vm.thr('Ljava/nio/BufferOverflowException;','');for(const c of s)this.a[this.pos++]=c.charCodeAt(0);return this}
 hasArray(){return true}array(){return this.a}arrayOffset(){return 0}
}
def(['java.nio.CharBuffer','java.nio.HeapCharBuffer'],CharBufL)}
