// פענוח קובצי classes.dex (הקוד של האפליקציה)
class Dex{
 constructor(b){
  this.v=new DataView(b);this.u=new Uint8Array(b);this.sc={};this.mc={};this.tc={};
  const g=this.g=o=>this.v.getUint32(o,true);
  // מחרוזות, טיפוסים, פרוטו, שדות, מתודות, מחלקות (מספר ומיקום)
  this.n=[0x38,0x40,0x48,0x50,0x58,0x60].map(g);this.h=[0x3c,0x44,0x4c,0x54,0x5c,0x64].map(g);
 }
 u16(o){return this.v.getUint16(o,true)}
 str(i){return this.sc[i]??(this.sc[i]=this.mutf8(this.g(this.h[0]+i*4)))}
 mutf8(p){
  const u=this.u;while(u[p++]&128);let s='';
  for(;;){const a=u[p++];if(!a)break;
   if(a<128)s+=String.fromCharCode(a);
   else if((a&0xe0)==0xc0){s+=String.fromCharCode(((a&31)<<6)|(u[p++]&63))}
   else{const b=u[p++],c=u[p++];s+=String.fromCharCode(((a&15)<<12)|((b&63)<<6)|(c&63))}}
  return s;
 }
 type(i){return this.tc[i]??(this.tc[i]=this.str(this.g(this.h[1]+i*4)))}
 tl(o){if(!o)return[];const n=this.g(o),a=[];for(let i=0;i<n;i++)a.push(this.type(this.u16(o+4+i*2)));return a}
 proto(i){const o=this.h[2]+i*12,params=this.tl(this.g(o+8)),ret=this.type(this.g(o+4));return{params,ret,sig:'('+params.join('')+')'+ret}}
 field(i){const o=this.h[3]+i*8;return{cls:this.type(this.u16(o)),type:this.type(this.u16(o+2)),name:this.str(this.g(o+4))}}
 method(i){return this.mc[i]||(this.mc[i]=(o=>({cls:this.type(this.u16(o)),proto:this.proto(this.u16(o+2)),name:this.str(this.g(o+4))}))(this.h[4]+i*8))}
 uleb(p){let r=0,s=0,b;do{b=this.u[p.i++];r|=(b&127)<<s;s+=7}while(b&128);return r>>>0}
 sleb(p){let r=0,s=0,b;do{b=this.u[p.i++];r|=(b&127)<<s;s+=7}while(b&128);if(s<32&&(b&64))r|=-1<<s;return r}
 ev(p){
  const h=this.u[p.i++],t=h&31,n=(h>>5)+1;
  if(t==0x1e)return null;if(t==0x1f)return h>>5;
  if(t==0x1c){const k=this.uleb(p),a=[];for(let i=0;i<k;i++)a.push(this.ev(p));return a}
  if(t==0x1d)return this.encAnn(p);
  let X=0n;for(let i=0;i<n;i++)X|=BigInt(this.u[p.i++])<<BigInt(8*i);let x=Number(X);
  if(t==0x17)return this.str(x);if(t==0x18)return{$type:this.type(x)};
  if(t==0x10){const b=new DataView(new ArrayBuffer(4));b.setUint32(0,x*2**(8*(4-n)));return b.getFloat32(0)}
  if(t==0x11){const b=new DataView(new ArrayBuffer(8));b.setBigUint64(0,X<<BigInt(8*(8-n)));return b.getFloat64(0)}
  if(t==0x1b)return{$enum:this.field(x)};
  if(t==0||t==2||t==4||t==6)x=Number(BigInt.asIntN(8*n,X));
  return x;
 }
 code(o){
  const g=this.g,regs=this.u16(o),ins=this.u16(o+2),nt=this.u16(o+6),sz=g(o+12),insns=new Uint16Array(this.u.slice(o+16,o+16+sz*2).buffer),tr=[];
  if(nt){const tb=o+16+sz*2+(sz&1)*2,hb=tb+nt*8;
   for(let i=0;i<nt;i++){const t=tb+i*8,p={i:hb+this.u16(t+6)},z=this.sleb(p),h=[];
    for(let k=0;k<Math.abs(z);k++){const ty=this.uleb(p);h.push([this.type(ty),this.uleb(p)])}
    if(z<=0)h.push([null,this.uleb(p)]);tr.push({s:g(t),n:this.u16(t+4),h})}}
  return{regs,ins,insns,tr};
 }
 // annotations: של המחלקה, השדות, המתודות והפרמטרים
 encAnn(p){const type=this.type(this.uleb(p)),n=this.uleb(p),el={};for(let i=0;i<n;i++){const nm=this.str(this.uleb(p));el[nm]=this.ev(p)}return{$ann:true,type,el}}
 annSet(off){const out=[];if(!off)return out;const n=this.g(off);for(let i=0;i<n;i++){const ai=this.g(off+4+4*i),p={i:ai+1};const a=this.encAnn(p);a.vis=this.u[ai];out.push(a)}return out}
 annDir(off){const r={cls:[],f:{},m:{},p:{}};if(!off)return r;const g=this.g;r.cls=this.annSet(g(off));const fs=g(off+4),ms=g(off+8),ps=g(off+12);let p=off+16;
  for(let i=0;i<fs;i++){const fd=this.field(g(p));r.f[fd.name]=this.annSet(g(p+4));p+=8}
  for(let i=0;i<ms;i++){const mr=this.method(g(p));r.m[mr.name+mr.proto.sig]=this.annSet(g(p+4));p+=8}
  for(let i=0;i<ps;i++){const mr=this.method(g(p)),lo=g(p+4),n=g(lo),list=[];for(let k=0;k<n;k++)list.push(this.annSet(g(lo+4+4*k)));r.p[mr.name+mr.proto.sig]=list;p+=8}
  return r}
 classNames(){const out=[];for(let i=0;i<this.n[5];i++)out.push(this.type(this.g(this.h[5]+i*32)));return out}
 classes(){
  const cn=this.n[5],co=this.h[5],g=this.g,out=[];
  for(let i=0;i<cn;i++){
   const o=co+i*32,sup=g(o+8),c={name:this.type(g(o)),acc:g(o+4),sup:sup==0xFFFFFFFF?null:this.type(sup),ifs:this.tl(g(o+12)),m:{},sf:[],sv:[],ifl:[]},cd=g(o+24),ad=g(o+20);
   c.anns=()=>c._an||(c._an=this.annDir(ad));
   c.lazy=()=>{
    if(!cd)return;const p={i:cd},U=()=>this.uleb(p),ns=U(),ni=U(),nd=U(),nv=U();let x=0;
    for(let k=0;k<ns;k++){x+=U();const fa=U();const f=this.field(x);f.acc=fa;c.sf.push(f)}
    x=0;for(let k=0;k<ni;k++){x+=U();const fa=U();const f=this.field(x);f.acc=fa;c.ifl.push(f)}
    for(const n of[nd,nv]){x=0;for(let k=0;k<n;k++){x+=U();const acc=U(),cf=U(),mr=this.method(x);
     const key=mr.name+mr.proto.sig;if(!c.m[key])c.m[key]={name:mr.name,params:mr.proto.params,ret:mr.proto.ret,sig:mr.proto.sig,acc,static:!!(acc&8),abs:!!(acc&0x400),cls:c,d:this,cf}}}
    const sv=g(o+28);if(sv){const q={i:sv},n=this.uleb(q);for(let k=0;k<n;k++)c.sv.push(this.ev(q))}
   };
   out.push(c);
  }
  return out;
 }
}
if(typeof module!='undefined')module.exports={Dex};
