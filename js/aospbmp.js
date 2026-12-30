// ניסוי: תמונות שהאפליקציה יוצרת או מפענחת בעצמה, מתחת ל-Bitmap ו-BitmapFactory המקוריים של אנדרואיד. כל תמונה היא <canvas>.
{const N=AOSP.NIMPL,BM=AOSP.BM,B='android.graphics.Bitmap.',F='android.graphics.BitmapFactory.';let h=9000000n;
const mkC=(w,ht)=>{const c=document.createElement('canvas');c.width=Math.max(1,w);c.height=Math.max(1,ht);return c};
const own=i=>{if(!i)return null;if(!i.cv){const c=mkC(i.w,i.h),x=c.getContext('2d',{willReadFrequently:true});const s=i.img;if(s)x.drawImage(s,0,0,i.w,i.h);else i.late=1;i.cv=c}return i.cv};
AOSP.bmpCanvas=p=>own(BM.get(p));
const X=p=>own(BM.get(p)).getContext('2d');
const info=(w,ht,mut)=>{let raw=null;const i={w,h:ht,get sx(){return i.cv||!raw?1:i.w/raw.width},get sy(){return i.cv||!raw?1:i.h/raw.height},mut,alpha:true,gen:1};Object.defineProperty(i,'img',{get:()=>i.cv||raw,set:v=>{if(i.cv&&i.late){i.cv.getContext('2d').drawImage(v,0,0,i.w,i.h);i.late=0}raw=v},configurable:true});return i};
const jb=(i,mut)=>{const k=(h+=8n);BM.set(k,i);return AOSP.NW('Landroid/graphics/Bitmap;','(JIIIZ[BLandroid/graphics/NinePatch$InsetStruct;)',[k,i.w,i.h,i.den||160,true,null,null])};
const css=c=>'rgba('+((c>>16)&255)+','+((c>>8)&255)+','+(c&255)+','+((c>>>24)&255)/255+')';
const put=(x,a,o,st,l,t,w,ht)=>{const im=x.createImageData(w,ht),d=im.data;for(let j=0;j<ht;j++)for(let i=0;i<w;i++){const c=a[o+j*st+i],k=(j*w+i)*4;d[k]=(c>>16)&255;d[k+1]=(c>>8)&255;d[k+2]=c&255;d[k+3]=c>>>24}x.putImageData(im,l,t)};
const touch=p=>{const i=BM.get(p);if(i){i.gen=(i.gen||1)+1;AOSP.onImage&&AOSP.onImage()}};
N[B+'nativeCreate']=a=>{const i=info(a[3],a[4],a[6]);own(i);i.late=0;if(a[0])put(i.cv.getContext('2d'),a[0],a[1],a[2],0,0,a[3],a[4]);return jb(i,a[6])};
const copy=p=>{const s=BM.get(p),i=info(s.w,s.h,true);own(i);i.late=0;const d=()=>i.cv.getContext('2d').drawImage(s.img,0,0,i.w,i.h);if(s.img)d();else if(s.p)s.p.then(()=>{s.img&&d();AOSP.onImage&&AOSP.onImage()});return i};
for(const n of['nativeCopy','nativeCopyAshmem','nativeCopyAshmemConfig','nativeCopyPreserveInternalConfig'])N[B+n]=a=>jb(copy(a[0]));
N[B+'nativeExtractAlpha']=a=>{const i=copy(a[0]);if(a[2]){a[2][0]=0;a[2][1]=0}return jb(i)};
N[B+'nativeRecycle']=a=>{BM.delete(a[0])};N[B+'nativeReconfigure']=a=>{const i=BM.get(a[0]);if(i){i.w=a[1];i.h=a[2];i.cv=mkC(a[1],a[2])}};
N[B+'nativeErase']=a=>{const i=BM.get(a[0]),x=X(a[0]);let c=a[a.length-1];if(typeof c=='bigint')c=Number((c>>32n)&0xffffffffn);x.save();x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,i.w,i.h);x.fillStyle=css(c|0);x.fillRect(0,0,i.w,i.h);x.restore();touch(a[0])};
const gp=(p,x,y)=>{const d=X(p).getImageData(x,y,1,1).data;return(d[3]<<24|d[0]<<16|d[1]<<8|d[2])|0};
N[B+'nativeGetPixel']=a=>gp(a[0],a[1],a[2]);N[B+'nativeGetColor']=a=>BigInt.asIntN(64,BigInt(gp(a[0],a[1],a[2])>>>0)<<32n);
// (ptr, pixels, offset, stride, x, y, width, height)
N[B+'nativeGetPixels']=a=>{const d=X(a[0]).getImageData(a[4],a[5],a[6],a[7]).data,p=a[1];for(let j=0;j<a[7];j++)for(let i=0;i<a[6];i++){const k=(j*a[6]+i)*4;p[a[2]+j*a[3]+i]=(d[k+3]<<24|d[k]<<16|d[k+1]<<8|d[k+2])|0}};
N[B+'nativeSetPixel']=a=>{put(X(a[0]),[a[3]],0,1,a[1],a[2],1,1);touch(a[0])};N[B+'nativeSetPixels']=a=>{put(X(a[0]),a[1],a[2],a[3],a[4],a[5],a[6],a[7]);touch(a[0])};
const buf=b=>b.$b||b;
N[B+'nativeCopyPixelsToBuffer']=a=>{const i=BM.get(a[0]),d=X(a[0]).getImageData(0,0,i.w,i.h).data,b=buf(a[1]);if(b.asIntBuffer&&!b.putInt&&0)return;const j=Array.from(d,x=>x<<24>>24);j.$t='B';const pos=b.position();if(/IntBuffer/.test(vm.typeOf(b))){const v=[];for(let k=0;k<d.length;k+=4)v.push(d[k]|d[k+1]<<8|d[k+2]<<16|d[k+3]<<24);v.$t='I';b.put(v)}else b.put(j);b.position(pos)};
N[B+'nativeCopyPixelsFromBuffer']=a=>{const i=BM.get(a[0]),b=buf(a[1]),x=X(a[0]),im=x.createImageData(i.w,i.h),pos=b.position();const n=i.w*i.h;if(/IntBuffer/.test(vm.typeOf(b)))for(let k=0;k<n;k++){const v=b.get(pos+k);im.data.set([v&255,v>>8&255,v>>16&255,v>>>24],k*4)}else for(let k=0;k<n*4;k++)im.data[k]=b.get(pos+k)&255;x.putImageData(im,0,0);touch(a[0])};
N[B+'nativeCompress']=a=>{const mime=['image/jpeg','image/png','image/webp','image/webp','image/webp'][a[1]]||'image/png';const u=own(BM.get(a[0])).toDataURL(mime,a[2]/100),b=atob(u.split(',')[1]),j=Array.from(b,c=>c.charCodeAt(0)<<24>>24);j.$t='B';vm.call(a[3],'write',[j,0,j.length]);return true};
const g=(k,d)=>a=>{const i=BM.get(a[0]);return i&&i[k]!==undefined?i[k]:d};
N[B+'nativeHasAlpha']=g('alpha',true);N[B+'nativeSetHasAlpha']=a=>{const i=BM.get(a[0]);if(i)i.alpha=!!a[1]};N[B+'nativeSetPremultiplied']=()=>{};N[B+'nativeGenerationId']=g('gen',1);
N[B+'nativeIsImmutable']=a=>{const i=BM.get(a[0]);return!(i&&i.mut)};N[B+'nativeSetImmutable']=a=>{const i=BM.get(a[0]);if(i)i.mut=false};
N[B+'nativeGetAllocationByteCount']=a=>{const i=BM.get(a[0]);return i?i.w*i.h*4:0};N[B+'nativePrepareToDraw']=()=>{};N[B+'nativeHasMipMap']=()=>false;N[B+'nativeSetHasMipMap']=()=>{};N[B+'nativeIsSRGBLinear']=()=>false;N[B+'nativeSetColorSpace']=()=>{};N[B+'nativeHasGainmap']=()=>false;N[B+'nativeIsBackedByAshmem']=()=>false;N[B+'nativeSameAs']=a=>a[0]==a[1];
// גודל וסוג של תמונה מתוך הכותרת שלה (אנדרואיד צריך אותם מיד, לפני שהדפדפן סיים לפענח)
const dim=b=>{const u16=(o,l)=>l?b[o]|b[o+1]<<8:b[o]<<8|b[o+1];if(b[0]==0x89&&b[1]==0x50)return[u16(18),u16(22),'image/png'];if(b[0]==0x47&&b[1]==0x49)return[u16(6,1),u16(8,1),'image/gif'];if(b[0]==0x42&&b[1]==0x4d)return[u16(18,1),Math.abs(u16(22,1)<<16>>16),'image/bmp'];
 if(b[0]==0xff&&b[1]==0xd8){let o=2;while(o<b.length-9){if(b[o]!=0xff){o++;continue}const m=b[o+1];if(m>=0xc0&&m<=0xcf&&m!=0xc4&&m!=0xc8&&m!=0xcc)return[u16(o+7),u16(o+5),'image/jpeg'];if(m==0xff||m>=0xd0&&m<=0xd8){o+=m==0xff?1:2;continue}o+=2+u16(o+2)}return null}
 if(b[0]==0x52&&b[8]==0x57&&b[9]==0x45){const t=String.fromCharCode(b[12],b[13],b[14],b[15]);if(t=='VP8 ')return[u16(26,1)&0x3fff,u16(28,1)&0x3fff,'image/webp'];if(t=='VP8L'){const v=(b[21]|b[22]<<8|b[23]<<16|b[24]<<24)>>>0;return[(v&0x3fff)+1,(v>>>14&0x3fff)+1,'image/webp']}if(t=='VP8X')return[(b[24]|b[25]<<8|b[26]<<16)+1,(b[27]|b[28]<<8|b[29]<<16)+1,'image/webp']}return null};
const decode=(bytes,o)=>{bytes=Uint8Array.from(bytes,x=>x&255);const d=dim(bytes),f=o&&o.f;if(!d){if(f){f.outWidth=-1;f.outHeight=-1}return null}let[w,ht,mime]=d;const s=Math.max(1,f&&f.inSampleSize|0);w=Math.max(1,Math.floor(w/s));ht=Math.max(1,Math.floor(ht/s));
 if(f&&!f.inJustDecodeBounds&&f.inScaled!==false&&f.inScaled!==0&&f.inDensity&&f.inTargetDensity&&f.inDensity!=f.inTargetDensity){const k=f.inTargetDensity/f.inDensity;w=Math.max(1,Math.round(w*k));ht=Math.max(1,Math.round(ht*k))}
 if(f){f.outWidth=w;f.outHeight=ht;f.outMimeType=mime;if(f.inJustDecodeBounds)return null}
 const i=info(w,ht,!!(f&&f.inMutable));i.alpha=mime!='image/jpeg';i.p=createImageBitmap(new Blob([bytes],{type:mime})).then(im=>{i.img=im;AOSP.onImage&&AOSP.onImage()}).catch(()=>{});AOSP.pending.push(i.p);return jb(i)};
const all=s=>{const q=s.$b||s;if(q.data)return q.data().slice(q.i||0);const out=[],b=Object.assign(new Array(8192).fill(0),{$t:'B'});let n;while((n=vm.call(s,'read',[b,0,8192]))>0)for(let i=0;i<n;i++)out.push(b[i]);return out};
N[F+'nativeDecodeStream']=a=>a[0]?decode(all(a[0]),a[3]):null;N[F+'nativeDecodeByteArray']=a=>decode(a[0].slice(a[1],a[1]+a[2]),a[3]);N[F+'nativeIsSeekable']=()=>false;
}
