// קורא ZIP מינימלי (APK הוא ZIP). פריסה עם DecompressionStream של הדפדפן, בלי ספריות חיצוניות.
class Zip{
 constructor(buf){
  this.u=new Uint8Array(buf);this.v=new DataView(buf);this.files={};
  const u=this.u,v=this.v;let e=u.length-22;
  while(e>=0&&v.getUint32(e,true)!=0x06054b50)e--;
  if(e<0)throw new Error('הקובץ אינו APK תקין (לא נמצא מבנה ZIP)');
  let n=v.getUint16(e+10,true),p=v.getUint32(e+16,true);
  const td=new TextDecoder();
  for(let i=0;i<n;i++){
   if(v.getUint32(p,true)!=0x02014b50)break;
   const meth=v.getUint16(p+10,true),csz=v.getUint32(p+20,true),usz=v.getUint32(p+24,true),
    fl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true),
    name=td.decode(u.subarray(p+46,p+46+fl));
   if(!name.endsWith('/'))this.files[name]={name,meth,csz,usz,off};
   p+=46+fl+xl+cl;
  }
 }
 names(){return Object.keys(this.files)}
 has(n){return!!this.files[n]}
 async bytes(n){
  const f=this.files[n];if(!f)return null;
  if(f.cache)return f.cache;
  const v=this.v,o=f.off,start=o+30+v.getUint16(o+26,true)+v.getUint16(o+28,true),raw=this.u.subarray(start,start+f.csz);
  let out;
  if(f.meth==0)out=raw.slice();
  else if(f.meth==8){
   const s=new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
   out=new Uint8Array(await new Response(s).arrayBuffer());
  }else throw new Error('שיטת דחיסה לא נתמכת: '+f.meth);
  if(f.usz<4e6)f.cache=out;
  return out;
 }
 async buf(n){const b=await this.bytes(n);return b&&b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}
 async text(n){const b=await this.bytes(n);return b&&new TextDecoder().decode(b)}
}
if(typeof module!='undefined')module.exports={Zip};
