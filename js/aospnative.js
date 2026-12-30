// ניסוי: מימוש בדפדפן של הפונקציות שבאנדרואיד כתובות בקוד מכונה (צבע, מדידת טקסט, ציור).
// נרשם לתוך AOSP.NIMPL; המחלקות עצמן (Paint, Canvas, TextView...) הן הקוד המקורי של אנדרואיד.
(()=>{
const N=AOSP.NIMPL,G='android.graphics.';
const mc=document.createElement('canvas').getContext('2d');
// ---- Paint ----
const P=new Map();let ph=5000n;
const newP=src=>{const h=(ph+=8n);P.set(h,Object.assign({TextSize:12,TextScaleX:1,TextSkewX:0,Flags:0,Color:0xff000000|0,Alpha:255,Style:0,StrokeWidth:0,StrokeMiter:4,StrokeCap:0,StrokeJoin:0,TextAlign:0,LetterSpacing:0,WordSpacing:0,Hinting:1,StartHyphenEdit:0,EndHyphenEdit:0,Typeface:0n,bold:false},src||{}));return h};
const st=h=>P.get(h)||P.get(BigInt(h))||{TextSize:12,TextScaleX:1};
AOSP.paint=st;
N[G+'Paint.nInit']=()=>newP();
N[G+'Paint.nInitWithPaint']=a=>newP(st(a[0]));
N[G+'Paint.nSet']=a=>{const d=st(a[0]);Object.assign(d,st(a[1]))};
N[G+'Paint.nReset']=a=>{const h=a[0];P.delete(h);const n=newP();P.set(h,P.get(n));P.delete(n)};
N[G+'Paint.nGetNativeFinalizer']=()=>1n;
for(const k of['TextSize','TextScaleX','TextSkewX','Flags','Alpha','Style','StrokeWidth','StrokeMiter','StrokeCap','StrokeJoin','TextAlign','LetterSpacing','WordSpacing','Hinting','StartHyphenEdit','EndHyphenEdit']){
 N[G+'Paint.nGet'+k]=a=>st(a[0])[k];N[G+'Paint.nSet'+k]=a=>{st(a[0])[k]=a[1]}}
N[G+'Paint.nSetColor(JI)V']=a=>{const s=st(a[0]);s.Color=a[1]|0;s.Alpha=(a[1]>>>24)&255};
// צבע ארוך (Color.pack): ב-sRGB הצבע הרגיל נמצא ב-32 הסיביות העליונות
N[G+'Paint.nSetColor(JJJ)V']=a=>{const s=st(a[0]);const c=BigInt(a[2]);s.Color=Number(BigInt.asIntN(32,c>>32n));s.Alpha=(s.Color>>>24)&255};
N[G+'Paint.nSetAlpha']=a=>{const s=st(a[0]);s.Alpha=a[1]&255;s.Color=(s.Color&0xffffff)|(s.Alpha<<24)};
N[G+'Paint.nSetFakeBoldText']=a=>{st(a[0]).bold=!!a[1]};
N[G+'Paint.nSetTypeface']=a=>{st(a[0]).Typeface=a[1]};
const font=s=>(s.italic?'italic ':'')+(s.bold?'bold ':'')+s.TextSize+'px Rubik, Heebo, sans-serif';
AOSP.font=font;
const S=x=>typeof x=='string'?x:x&&x.$s!=null?txt(x):Array.isArray(x)?String.fromCharCode(...x):String(x);
const sub=(x,i,n)=>Array.isArray(x)?String.fromCharCode(...x.slice(i,i+n)):S(x).substr(i,n);
const W=(s,t)=>{if(!t)return 0;mc.font=font(s);return mc.measureText(t).width*(s.TextScaleX||1)};
const FM=s=>{mc.font=font(s);const m=mc.measureText('Hgאק');const a=m.fontBoundingBoxAscent||s.TextSize*.93,d=m.fontBoundingBoxDescent||s.TextSize*.24;return{a,d}};
const fmSet=(o,s,int)=>{const{a,d}=FM(s);if(o&&o.f){const r=int?Math.round:x=>x;o.f.top=r(-a*1.05);o.f.ascent=r(-a);o.f.descent=r(d);o.f.bottom=r(d*1.05);o.f.leading=0}return int?Math.round(d)+Math.round(a):a+d};
N[G+'Paint.nGetFontMetricsInt']=a=>fmSet(a[1],st(a[0]),true);
N[G+'Paint.nGetFontMetrics']=a=>fmSet(a[1],st(a[0]),false);
N[G+'Paint.nGetFontMetricsIntForText']=a=>{fmSet(a[a.length-1],st(a[0]),true)};
N[G+'Paint.nAscent']=a=>-FM(st(a[0])).a;N[G+'Paint.nDescent']=a=>FM(st(a[0])).d;
N[G+'Paint.nGetUnderlinePosition']=a=>st(a[0]).TextSize*.1;N[G+'Paint.nGetUnderlineThickness']=a=>Math.max(1,st(a[0]).TextSize/14);
N[G+'Paint.nGetStrikeThruPosition']=a=>-st(a[0]).TextSize*.3;N[G+'Paint.nGetStrikeThruThickness']=a=>Math.max(1,st(a[0]).TextSize/14);
// (paint, text, index, count, ctxIndex, ctxCount, bidiFlags, advances[], advIndex)
N[G+'Paint.nGetTextAdvances']=a=>{const s=st(a[0]),isStr=!Array.isArray(a[1]);const i=a[2],n=isStr?a[3]-a[2]:a[3];const t=sub(a[1],i,n),adv=a[7],ai=a[8];let tot=0;
 if(adv)for(let k=0;k<n;k++){const w=W(s,t.slice(0,k+1))-W(s,t.slice(0,k));adv[ai+k]=w}return W(s,t)};
// (paint, char[], start, end, ctxStart, ctxEnd, isRtl, offset)
N[G+'Paint.nGetRunAdvance']=a=>W(st(a[0]),sub(a[1],a[2],a[7]-a[2]));
N[G+'Paint.nGetRunCharacterAdvance']=a=>{const s=st(a[0]),t=sub(a[1],a[2],a[3]-a[2]),adv=a[8],ai=a[9];if(adv)for(let k=0;k<t.length;k++)adv[ai+k]=W(s,t.slice(0,k+1))-W(s,t.slice(0,k));return W(s,sub(a[1],a[2],a[7]-a[2]))};
N[G+'Paint.nGetOffsetForAdvance']=a=>{const s=st(a[0]);for(let o=a[2];o<a[3];o++)if(W(s,sub(a[1],a[2],o+1-a[2]))>a[7])return o;return a[3]};
N[G+'Paint.nGetTextRunCursor']=a=>{const off=a[5],mode=a[6];return mode==0||mode==1?off+1:mode==2||mode==3?off-1:off};
N[G+'Paint.nBreakText']=a=>{const s=st(a[0]);let t,max,mw;if(Array.isArray(a[1])){t=sub(a[1],a[2],Math.abs(a[3]));max=a[4];mw=a[6]}else{t=S(a[1]);max=a[3];mw=a[5]}let k=0;while(k<t.length&&W(s,t.slice(0,k+1))<=max)k++;if(mw)mw[0]=W(s,t.slice(0,k));return k};
const bounds=(s,t,r)=>{if(r&&r.f){const{a,d}=FM(s);r.f.left=0;r.f.top=Math.round(-a);r.f.right=Math.ceil(W(s,t));r.f.bottom=Math.round(d)}};
N[G+'Paint.nGetStringBounds']=a=>bounds(st(a[0]),S(a[1]).slice(a[2],a[3]),a[5]);
N[G+'Paint.nGetCharArrayBounds']=a=>bounds(st(a[0]),sub(a[1],a[2],a[3]),a[5]);
N[G+'Paint.nHasGlyph']=()=>true;
N[G+'Paint.nEqualsForTextMeasurement']=a=>{const x=st(a[0]),y=st(a[1]);return x.TextSize==y.TextSize&&x.bold==y.bold&&x.TextScaleX==y.TextScaleX};
// ---- מדידת פסקה ושבירת שורות (במקום ספריית minikin) ----
const T=G+'text.',MB=new Map(),MT=new Map(),LR=new Map();let th=20000n;
N[T+'MeasuredText$Builder.nInitBuilder']=()=>{const h=(th+=8n);MB.set(h,[]);return h};
N[T+'MeasuredText$Builder.nAddStyleRun']=a=>{MB.get(a[0]).push({s:Object.assign({},st(a[1])),a:a[4],b:a[5]})};
N[T+'MeasuredText$Builder.nAddReplacementRun']=a=>{MB.get(a[0]).push({s:Object.assign({},st(a[1])),a:a[2],b:a[3],w:a[4]})};
N[T+'MeasuredText$Builder.nBuildMeasuredText']=a=>{const runs=MB.get(a[0]),t=a[2],w=new Array(t.length).fill(0);
 for(const r of runs){if(r.w!=null){w[r.a]=r.w;continue}const str=sub(t,r.a,r.b-r.a);let prev=0;for(let k=0;k<str.length;k++){const cur=W(r.s,str.slice(0,k+1));w[r.a+k]=cur-prev;prev=cur}}
 const h=(th+=8n);MT.set(h,{w,s:runs[0]?runs[0].s:{TextSize:12,TextScaleX:1}});return h};
N[T+'MeasuredText$Builder.nFreeBuilder']=a=>{MB.delete(a[0])};
const sum=(m,a,b)=>{let x=0;for(let i=a;i<b;i++)x+=m.w[i]||0;return x};
N[T+'MeasuredText.nGetWidth']=a=>sum(MT.get(a[0]),a[1],a[2]);
N[T+'MeasuredText.nGetCharWidthAt']=a=>MT.get(a[0]).w[a[1]]||0;
N[T+'MeasuredText.nGetMemoryUsage']=()=>0;N[T+'MeasuredText.nGetReleaseFunc']=()=>1n;
N[T+'MeasuredText.nGetBounds']=a=>{const m=MT.get(a[0]),r=a[4],{a:as,d}=FM(m.s);if(r&&r.f){r.f.left=0;r.f.top=Math.round(-as);r.f.right=Math.ceil(sum(m,a[2],a[3]));r.f.bottom=Math.round(d)}};
const f2i=f=>{const b=new DataView(new ArrayBuffer(4));b.setFloat32(0,f);return BigInt(b.getUint32(0))};
N[T+'MeasuredText.nGetExtent']=a=>{const{a:as,d}=FM(MT.get(a[0]).s);return BigInt.asIntN(64,(f2i(-as)<<32n)|f2i(d))};
N[T+'LineBreaker.nInit']=()=>(th+=8n);N[T+'LineBreaker.nGetReleaseFunc']=()=>1n;N[T+'LineBreaker.nGetReleaseResultFunc']=()=>1n;
// (ptr, char[] text, measuredPtr, length, firstWidth, firstWidthLineCount, restWidth, tabStops, defaultTab, indentsOffset)
N[T+'LineBreaker.nComputeLineBreaks']=a=>{const t=a[1],m=MT.get(a[2]),len=a[3],{a:as,d}=FM(m.s),lines=[];let start=0,lastSp=-1,w=0,wAtSp=0;
 const max=()=>lines.length<a[5]?a[4]:a[6];
 const push=(end,width)=>lines.push({end,width,as:-as,d,flag:0});
 for(let i=0;i<len;i++){const c=t[i];if(c==10){push(i+1,w);start=i+1;w=0;lastSp=-1;continue}
  const cw=m.w[i]||0;if(w+cw>max()&&i>start&&c!=32){if(lastSp>=start){push(lastSp+1,wAtSp);w=w-wAtSp-(m.w[lastSp]||0);start=lastSp+1;lastSp=-1}else{push(i,w);start=i;w=0}}
  if(c==32){lastSp=i;wAtSp=w}w+=cw}
 if(start<len||!lines.length)push(len,w);const h=(th+=8n);LR.set(h,lines);return h};
N[T+'LineBreaker.nGetLineCount']=a=>LR.get(a[0]).length;
N[T+'LineBreaker.nGetLineBreakOffset']=a=>LR.get(a[0])[a[1]].end;N[T+'LineBreaker.nGetLineWidth']=a=>LR.get(a[0])[a[1]].width;
N[T+'LineBreaker.nGetLineAscent']=a=>LR.get(a[0])[a[1]].as;N[T+'LineBreaker.nGetLineDescent']=a=>LR.get(a[0])[a[1]].d;N[T+'LineBreaker.nGetLineFlag']=a=>LR.get(a[0])[a[1]].flag;
// ---- תמונות (Bitmap / ImageDecoder / NinePatch): הפענוח בדפדפן הוא אסינכרוני, ולכן מציירים מחדש כשהתמונה מוכנה ----
const BM=new Map();let bh=40000n;AOSP.pending=[];AOSP.BM=BM;
const pngInfo=b=>{const v=new DataView(b.buffer,b.byteOffset,b.byteLength);if(v.getUint32(0)!=0x89504e47)return{w:1,h:1};let p=8,np=null;const w=v.getUint32(16),h=v.getUint32(20);
 while(p+8<=b.length){const len=v.getUint32(p),t=String.fromCharCode(b[p+4],b[p+5],b[p+6],b[p+7]);if(t=='npTc')np=b.slice(p+8,p+8+len);if(t=='IEND')break;p+=12+len}return{w,h,np}};
// npTc: מבנה Res_png_9patch בסדר בתים גדול
const npParse=c=>{if(!c)return null;const u=Uint8Array.from(c,x=>x&255),v=new DataView(u.buffer);const nx=u[1],ny=u[2];const i=k=>v.getInt32(k);
 const pad=[i(12),i(16),i(20),i(24)];const xs=[],ys=[];let o=32;for(let k=0;k<nx;k++,o+=4)xs.push(i(o));for(let k=0;k<ny;k++,o+=4)ys.push(i(o));return{xs,ys,pad}};
const toJBytes=u=>{const a=Array.from(u,x=>x<<24>>24);a.$t='B';return a};
const decodeImg=(info,bytes)=>{info.p=createImageBitmap(new Blob([bytes],{type:'image/png'})).then(im=>{info.img=im;AOSP.onImage&&AOSP.onImage()}).catch(()=>{});AOSP.pending.push(info.p)};
N[G+'ImageDecoder.nCreate(Ljava/io/InputStream;[BZLandroid/graphics/ImageDecoder$Source;)Landroid/graphics/ImageDecoder;']=a=>{
 const bytes=a[0].data?a[0].data():new Uint8Array(a[0].readAllBytes());const inf=pngInfo(bytes);const h=(bh+=8n);
 const info={w:inf.w,h:inf.h,np:inf.np,chunk:npParse(inf.np)};decodeImg(info,bytes);BM.set(h,info);
 return AOSP.NW('Landroid/graphics/ImageDecoder;','(JIIZZ)',[h,inf.w,inf.h,false,!!inf.np])};
N[G+'ImageDecoder.nGetPadding']=a=>{const i=BM.get(a[0]),r=a[1];if(i&&i.chunk&&r&&r.f){const[l,R,t,b]=i.chunk.pad;r.f.left=l;r.f.right=R;r.f.top=t;r.f.bottom=b}else if(r&&r.f){r.f.left=r.f.top=r.f.right=r.f.bottom=-1}};
N[G+'ImageDecoder.nGetMimeType']=()=>'image/png';N[G+'ImageDecoder.nClose']=()=>{};
N[G+'ImageDecoder.nGetSampledSize']=a=>{const i=BM.get(a[0]);return AOSP.NW('Landroid/util/Size;','(II)',[Math.ceil(i.w/a[1]),Math.ceil(i.h/a[1])])};
// (ptr, decoder, doPostProcess, width, height, cropRect, mutable, allocator, unpremul, conserveMemory, asAlphaMask, colorSpace, extended)
N[G+'ImageDecoder.nDecodeBitmap']=a=>{const src=BM.get(a[0]);const h=(bh+=8n);const w=a[3]||src.w,ht=a[4]||src.h;
 const info={w,h:ht,sx:w/src.w,sy:ht/src.h,src,np:src.np,chunk:src.chunk};Object.defineProperty(info,'img',{get:()=>src.img});BM.set(h,info); // התמונה עצמה אולי עוד נטענת
 return AOSP.NW('Landroid/graphics/Bitmap;','(JIIIZ[BLandroid/graphics/NinePatch$InsetStruct;)',[h,w,ht,160,true,src.np?toJBytes(src.np):null,null])};
const B2=G+'Bitmap.';N[B2+'nativeGetNativeFinalizer']=()=>1n;N[B2+'nativeConfig']=()=>5;N[B2+'nativeHasAlpha']=()=>true;N[B2+'nativeIsPremultiplied']=()=>true;
N[B2+'nativeRowBytes']=a=>{const i=BM.get(a[0]);return i?i.w*4:0};N[B2+'nativeGenerationId']=()=>1;N[B2+'nativeIsImmutable']=()=>true;N[B2+'nativeIsSRGB']=()=>true;
N[G+'NinePatch.validateNinePatchChunk']=a=>{const h=(bh+=8n);BM.set(h,{chunk:npParse(a[0])});return h};
N[G+'NinePatch.nativeGetTransparentRegion']=()=>0n;N[G+'NinePatch.isNinePatchChunk']=a=>!!a[0];
// מסנני צבע (גוון לרכיבים): נשמרים כצבע + מצב מיזוג
const CF=new Map();let cfh=50000n;AOSP.CF=CF;
AOSP.blendFilter=a=>{const h=(cfh+=8n);CF.set(h,{color:a[0]|0,mode:a[1]});return h};
N[G+'Paint.nSetColorFilter']=a=>{st(a[0]).filter=a[1];return a[1]};
// ציור תמונה עם גוון: מציירים למשטח עזר ומשתמשים בצבע במקום התמונה (SRC_IN)
const tinted=(img,s,w,h)=>{const f=s&&CF.get(s.filter);if(!f)return img;const c=new OffscreenCanvas(Math.max(1,Math.round(w)),Math.max(1,Math.round(h)));const x=c.getContext('2d');x.drawImage(img,0,0,c.width,c.height);x.globalCompositeOperation='source-in';x.fillStyle=rgba(f.color);x.fillRect(0,0,c.width,c.height);return c};
N[G+'BlendModeColorFilter.native_CreateBlendModeFilter']=N[G+'PorterDuffColorFilter.native_CreateBlendModeFilter']=AOSP.blendFilter;
N[G+'ColorFilter.nativeGetFinalizer']=N[G+'Shader.nativeGetFinalizer']=()=>1n;
// ---- Path: רשימת פקודות שמתורגמת ל-Path2D של הדפדפן ----
const PT=new Map();let pth=60000n;const pt=h=>{let p=PT.get(h);if(!p)PT.set(h,p={c:[],fill:0});return p};
N[G+'Path.nInit()J']=()=>{const h=(pth+=8n);pt(h);return h};N[G+'Path.nInit(J)J']=a=>{const h=(pth+=8n);PT.set(h,{c:pt(a[0]).c.slice(),fill:pt(a[0]).fill});return h};
N[G+'Path.nGetFinalizer']=()=>1n;N[G+'Path.nReset']=N[G+'Path.nRewind']=a=>{pt(a[0]).c=[]};N[G+'Path.nSet']=a=>{pt(a[0]).c=pt(a[1]).c.slice()};
N[G+'Path.nIsEmpty']=a=>!pt(a[0]).c.length;N[G+'Path.nSetFillType']=a=>{pt(a[0]).fill=a[1]};N[G+'Path.nGetFillType']=a=>pt(a[0]).fill;
for(const k of['MoveTo','LineTo','QuadTo','CubicTo','Close','AddRect','AddOval','AddCircle','AddRoundRect(JFFFFFFI)V','AddRoundRect(JFFFF[FI)V','AddArc','ArcTo','AddPath(JJ)V','Offset']){const nm=k.replace(/\(.*/,'');N[G+'Path.n'+k]=a=>{pt(a[0]).c.push([nm,a.slice(1)])}}
const path2d=h=>{let p=new Path2D();for(const[k,a]of pt(h).c){switch(k){case'MoveTo':p.moveTo(a[0],a[1]);break;case'Transform':{const q=new Path2D();q.addPath(p,a[0]);p=q;break}case'LineTo':p.lineTo(a[0],a[1]);break;case'QuadTo':p.quadraticCurveTo(...a.slice(0,4));break;case'CubicTo':p.bezierCurveTo(...a.slice(0,6));break;case'Close':p.closePath();break;
 case'AddRect':p.rect(a[0],a[1],a[2]-a[0],a[3]-a[1]);break;case'AddOval':p.ellipse((a[0]+a[2])/2,(a[1]+a[3])/2,(a[2]-a[0])/2,(a[3]-a[1])/2,0,0,7);break;case'AddCircle':p.moveTo(a[0]+a[2],a[1]);p.arc(a[0],a[1],a[2],0,7);break;
 case'AddRoundRect':{const r=Array.isArray(a[4])?[a[4][0]]:[a[4]];p.roundRect(a[0],a[1],a[2]-a[0],a[3]-a[1],r);break}case'AddPath':p.addPath(path2d(a[0]));break;case'Svg':p.addPath(new Path2D(a[0]));break}}return p};
AOSP.path2d=path2d;AOSP.pathCmds=h=>pt(h).c;
// ---- VectorDrawable: עץ של קבוצות ומסלולים; נתוני המסלול הם מחרוזת SVG שהדפדפן מבין ישירות ----
const VD=new Map();let vdh=70000n;AOSP.VD=VD;const D='android.graphics.drawable.VectorDrawable.';
const vnew=o=>{const h=(vdh+=8n);VD.set(h,o);return h};const vd=h=>VD.get(h);
const GDEF=()=>({kind:'g',kids:[],p:[0,0,0,1,1,0,0]});
const PDEF=()=>({kind:'p',d:'',p:{sw:0,sc:0,sa:1,fc:0,fa:1,ts:0,te:1,to:0,cap:0,join:0,miter:4,ft:0}});
N[D+'nCreateGroup()J']=()=>vnew(GDEF());N[D+'nCreateGroup(J)J']=a=>vnew(Object.assign(GDEF(),{p:vd(a[0]).p.slice()}));
N[D+'nCreateFullPath()J']=()=>vnew(PDEF());N[D+'nCreateFullPath(J)J']=a=>{const s=vd(a[0]);return vnew({kind:'p',d:s.d,p:Object.assign({},s.p)})};
N[D+'nCreateClipPath()J']=()=>vnew({kind:'c',d:''});N[D+'nCreateClipPath(J)J']=a=>vnew({kind:'c',d:vd(a[0]).d});
N[D+'nCreateTree']=a=>vnew({kind:'t',root:a[0],vw:24,vh:24,alpha:1});N[D+'nCreateTreeFromCopy']=a=>vnew(Object.assign({},vd(a[0]),{root:a[1]}));
N[D+'nAddChild']=a=>{vd(a[0]).kids.push(a[1])};N[D+'nSetName']=()=>{};N[D+'nSetAllowCaching']=N[D+'nSetAntiAlias']=()=>{};
N[D+'nSetRendererViewportSize']=a=>{const t=vd(a[0]);t.vw=a[1];t.vh=a[2]};
N[D+'nSetRootAlpha']=a=>{vd(a[0]).alpha=a[1];return true};N[D+'nGetRootAlpha']=a=>vd(a[0]).alpha;
N[D+'nGetGroupProperties']=a=>{const g=vd(a[0]);for(let i=0;i<a[2];i++)a[1][i]=g.p[i];return true};
N[D+'nUpdateGroupProperties']=a=>{vd(a[0]).p=a.slice(1,8)};
const GK=['Rotation','PivotX','PivotY','ScaleX','ScaleY','TranslateX','TranslateY'];GK.forEach((k,i)=>{N[D+'nGet'+k]=a=>vd(a[0]).p[i];N[D+'nSet'+k]=a=>{vd(a[0]).p[i]=a[1]}});
const PK=['sw','sc','sa','fc','fa','ts','te','to','cap','join','miter','ft'],PI={sc:1,fc:1,cap:1,join:1,ft:1};
N[D+'nGetFullPathProperties']=a=>{const p=vd(a[0]).p,dv=new DataView(new ArrayBuffer(48));PK.forEach((k,i)=>PI[k]?dv.setInt32(i*4,p[k]|0,true):dv.setFloat32(i*4,p[k],true));for(let i=0;i<Math.min(48,a[2]);i++)a[1][i]=dv.getInt8(i);return true};
// (ptr, strokeWidth, strokeColor, strokeAlpha, fillColor, fillAlpha, trimStart, trimEnd, trimOffset, miter, cap, join, fillType)
N[D+'nUpdateFullPathProperties']=a=>{const p=vd(a[0]).p;Object.assign(p,{sw:a[1],sc:a[2],sa:a[3],fc:a[4],fa:a[5],ts:a[6],te:a[7],to:a[8],miter:a[9],cap:a[10],join:a[11],ft:a[12]})};
for(const[k,f]of[['StrokeWidth','sw'],['StrokeColor','sc'],['StrokeAlpha','sa'],['FillColor','fc'],['FillAlpha','fa'],['TrimPathStart','ts'],['TrimPathEnd','te'],['TrimPathOffset','to']]){N[D+'nGet'+k]=a=>vd(a[0]).p[f];N[D+'nSet'+k]=a=>{vd(a[0]).p[f]=a[1]}}
N[D+'nUpdateFullPathFillGradient']=N[D+'nUpdateFullPathStrokeGradient']=()=>{};
const PP='android.util.PathParser.';
N[PP+'nCreatePathDataFromString']=a=>vnew({kind:'d',d:S(a[0])});N[PP+'nCreateEmptyPathData']=()=>vnew({kind:'d',d:''});N[PP+'nCreatePathData']=a=>vnew({kind:'d',d:vd(a[0]).d});
N[PP+'nSetPathData']=a=>{vd(a[0]).d=vd(a[1]).d};N[PP+'nParseStringForPath']=a=>{pt(a[0]).c.push(['Svg',[S(a[1])]])};N[PP+'nCreatePathFromPathData']=a=>{pt(a[0]).c.push(['Svg',[vd(a[1]).d]])};
N[PP+'nCanMorph']=()=>true;// צורת ביניים בין שתי צורות עם אותו מבנה: ממוצע משוקלל של כל המספרים
N[PP+'nInterpolatePathData']=a=>{const A=vd(a[1]).d,B=vd(a[2]).d,t=a[3],re=/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g,x=A.match(re)||[],y=B.match(re)||[];
 vd(a[0]).d=t<=0?A:t>=1?B:x.length!=y.length?(t<.5?A:B):x.map((p,i)=>/^[a-zA-Z]$/.test(p)?p:String(+p+(+y[i]-+p)*t)).join(' ');return true};N[PP+'nFinalize']=()=>{};
N[D+'nSetPathData']=a=>{vd(a[0]).d=vd(a[1]).d};N[D+'nSetPathString']=a=>{vd(a[0]).d=S(a[1])};
let plE=null;const plC=new Map();const plen=d=>{let l=plC.get(d);if(l==null){plE=plE||document.createElementNS('http://www.w3.org/2000/svg','path');plE.setAttribute('d',d);l=plE.getTotalLength();if(plC.size>200)plC.clear();plC.set(d,l)}return l};
const argbA=(c,al)=>{const a=((c>>>24)&255)/255*al;return'rgba('+((c>>16)&255)+','+((c>>8)&255)+','+(c&255)+','+a+')'};
// (tree, canvas, colorFilter, bounds, needsMirroring, canReuseCache)
N[D+'nDraw']=a=>{const t=vd(a[0]),x=cv(a[1]).ctx,b=a[3].f,f=CF.get(a[2]);const w=b.right-b.left,h=b.bottom-b.top;if(w<=0||h<=0)return 0;
 x.save();x.translate(b.left,b.top);if(a[4]){x.translate(w,0);x.scale(-1,1)}x.scale(w/t.vw,h/t.vh);x.globalAlpha*=t.alpha;
 const col=(c,al)=>f?argbA((f.color&0xffffff)|((((c>>>24)&255)*((f.color>>>24)&255)/255)<<24),al):argbA(c,al);
 const draw=g=>{x.save();const[r,px,py,sx,sy,tx,ty]=g.p;x.translate(tx+px,ty+py);x.rotate(r*Math.PI/180);x.scale(sx,sy);x.translate(-px,-py);
  for(const kh of g.kids){const k=vd(kh);if(!k)continue;if(k.kind=='g')draw(k);else if(k.kind=='c'){if(k.d)x.clip(new Path2D(k.d))}
   else if(k.d){const p=new Path2D(k.d),q=k.p;if(q.fc&&(q.fc>>>24)){x.fillStyle=col(q.fc,q.fa);x.fill(p,q.ft==1?'evenodd':'nonzero')}
    if(q.sc&&q.sw>0&&(q.sc>>>24)){x.strokeStyle=col(q.sc,q.sa);x.lineWidth=q.sw;x.lineCap=['butt','round','square'][q.cap]||'butt';x.lineJoin=['miter','round','bevel'][q.join]||'miter';x.miterLimit=q.miter;
     // חיתוך הקו (למשל עיגול טעינה שמסתובב, או סימון שמצטייר): מציירים רק את הקטע המבוקש
     if(q.ts!=0||q.te!=1){const L=plen(k.d),mod=v=>v-Math.floor(v),f0=mod(q.ts+q.to),sp=Math.min(1,Math.abs(q.te-q.ts))*L;if(sp>0){x.setLineDash([sp,Math.max(L-sp,1e-3)]);x.lineDashOffset=-f0*L;x.stroke(p);x.setLineDash([])}}else x.stroke(p)}}}
  x.restore()};
 const root=vd(t.root);if(root)draw(root);x.restore();return w*h};
N['com.android.internal.util.VirtualRefBasePtr.nIncStrong']=N['com.android.internal.util.VirtualRefBasePtr.nDecStrong']=()=>{};
// ---- RenderNode: רק שומר מאפיינים; הציור עצמו נעשה בדרך התוכנה (בלי האצת חומרה) ----
const RN=new Map();let rh=30000n;const rn=h=>{let r=RN.get(h);if(!r)RN.set(h,r={l:0,t:0,r:0,b:0,alpha:1,elev:0,tz:0});return r};
N[G+'RenderNode.nCreate']=()=>{const h=(rh+=8n);rn(h);return h};N[G+'RenderNode.nGetNativeFinalizer']=()=>1n;
N[G+'RenderNode.nSetLeftTopRightBottom']=a=>{Object.assign(rn(a[0]),{l:a[1],t:a[2],r:a[3],b:a[4]});return true};
for(const k of['Left','Top','Right','Bottom'])N[G+'RenderNode.nGet'+k]=a=>rn(a[0])[k[0].toLowerCase()];
N[G+'RenderNode.nGetWidth']=a=>{const r=rn(a[0]);return r.r-r.l};N[G+'RenderNode.nGetHeight']=a=>{const r=rn(a[0]);return r.b-r.t};
N[G+'RenderNode.nGetAlpha']=a=>rn(a[0]).alpha;N[G+'RenderNode.nSetAlpha']=a=>{rn(a[0]).alpha=a[1];return true};
// ---- Canvas: כל ידית מצביעה על משטח ציור של הדפדפן ----
const CV=new Map();let ch=9000n;
N[G+'Canvas.nInitRaster']=a=>{const h=(ch+=8n);const el=a[0]&&AOSP.bmpCanvas(a[0]);CV.set(h,{ctx:el?el.getContext('2d'):null,el,n:1});return h};
N[G+'Canvas.nSetBitmap']=a=>{const s=CV.get(a[0]),el=a[1]&&AOSP.bmpCanvas(a[1]);if(s){s.el=el;s.ctx=el?el.getContext('2d'):null}};
N[G+'Canvas.nGetNativeFinalizer']=()=>1n;
const cv=h=>CV.get(h)||{ctx:mc,n:1};
// קנבס אמיתי של אנדרואיד שמצייר לתוך אלמנט canvas של הדפדפן
AOSP.canvasOn=el=>{const c=AOSP.NW('Landroid/graphics/Canvas;','()',[]);const s=CV.get(c.f.mNativeCanvasWrapper);s.ctx=el.getContext('2d');s.el=el;return c};
const rgba=c=>'rgba('+((c>>16)&255)+','+((c>>8)&255)+','+(c&255)+','+(((c>>>24)&255)/255)+')';
const CAPS=['butt','round','square'],JOINS=['miter','round','bevel'];
// עובי 0 = קו דק של פיקסל אחד, בלי קשר להגדלה
const hair=x=>{const t=x.getTransform();return 1/(Math.hypot(t.a,t.b)||1)*(devicePixelRatio||1)};
// ---- Shader: צבעים מדורגים ודוגמת תמונה ----
const SH=new Map();let shh=130000n;
{const add=make=>{const h=(shh+=8n);SH.set(h,{make});return h};
 // צבעים מגיעים כ-long: 32 הסיביות העליונות הן ARGB רגיל (במרחב הצבעים הרגיל)
 const lc=v=>{const b=BigInt.asUintN(64,BigInt(v));if((b&63n)==0n)return rgba(Number(b>>32n)|0);const hf=q=>{q=Number(q&0xffffn);const e=(q>>10)&31,m=q&1023,s=q>>15?-1:1;return s*(e?2**(e-15)*(1+m/1024):m*2**-24)};const c=k=>Math.round(Math.max(0,Math.min(1,hf(b>>k)))*255);return'rgba('+c(48n)+','+c(32n)+','+c(16n)+','+Number((b>>6n)&1023n)/1023+')'};
 AOSP.longColor=lc;const stops=(g,cs,ps)=>{const n=cs.length;for(let i=0;i<n;i++)g.addColorStop(Math.max(0,Math.min(1,ps?ps[i]:n>1?i/(n-1):0)),lc(cs[i]));return g};
 // מטריצה מקומית של הצבע: מוחלת על הנקודות עצמן
 const at=(m,x,y)=>m&&MX.has(m)?mp(mx(m),x,y):[x,y],sc=m=>{if(!m||!MX.has(m))return 1;const q=mx(m);return Math.sqrt(Math.abs(q[0]*q[4]-q[1]*q[3]))||1};
 N[G+'LinearGradient.nativeCreate']=a=>{const q=a.length>9?a.slice(1):a;return add(x=>{const[p,r]=at(q[0],q[1],q[2]),[s,t]=at(q[0],q[3],q[4]);return stops(x.createLinearGradient(p,r,s,t),q[5],q[6])})};
 N[G+'RadialGradient.nativeCreate']=q=>add(x=>{const[p,r]=at(q[0],q[1],q[2]),[s,t]=at(q[0],q[4],q[5]),k=sc(q[0]);return stops(x.createRadialGradient(p,r,q[3]*k,s,t,q[6]*k),q[7],q[8])});
 N[G+'SweepGradient.nativeCreate']=q=>add(x=>{const[p,r]=at(q[0],q[1],q[2]),m=q[0]&&MX.has(q[0])?mx(q[0]):null;return stops(x.createConicGradient(m?Math.atan2(m[3],m[0]):0,p,r),q[3],q[4])});
 N[G+'BitmapShader.nativeCreate']=N[G+'BitmapShader.nativeCreateWithMaxAniso']=q=>add(x=>{const i=BM.get(q[1]);if(!i||!i.img)return null;const p=x.createPattern(i.img,q[2]==1&&q[3]==1?'repeat':q[2]==1?'repeat-x':q[3]==1?'repeat-y':'no-repeat');const d=q[0]&&MX.has(q[0])?dom(mx(q[0])):new DOMMatrix();p.setTransform(d.scale(i.sx||1,i.sy||1));return p});
 N[G+'ComposeShader.nativeCreate']=q=>add(x=>{const g=SH.get(q[2])||SH.get(q[1]);return g?g.make(x):null});
 N[G+'Paint.nSetShader']=a=>{st(a[0]).shader=a[1];return a[1]}}
// מסנן צבע (גוון) מחליף את הצבע ושומר על השקיפות
const use=(x,ph)=>{const s=st(ph);const f=s.filter&&CF.get(s.filter);const c=f?((f.color&0xffffff)|((((f.color>>>24)&255)*((s.Color>>>24)&255)/255)<<24)):s.Color;x.fillStyle=x.strokeStyle=rgba(c);x.lineWidth=s.StrokeWidth||hair(x);x.lineCap=CAPS[s.StrokeCap]||'butt';x.lineJoin=JOINS[s.StrokeJoin]||'miter';x.miterLimit=s.StrokeMiter||4;
 const g=s.shader&&SH.get(s.shader);if(g){const v=g.make(x);if(v){x.fillStyle=x.strokeStyle=v}}AOSP.fx(x,s);return s};
const paintIt=(x,s)=>{if(s.Style==1)x.stroke();else{x.fill();if(s.Style==2)x.stroke()}};
N[G+'Canvas.nGetWidth']=a=>{const s=cv(a[0]);return s.el?s.el.width:0};N[G+'Canvas.nGetHeight']=a=>{const s=cv(a[0]);return s.el?s.el.height:0};
N[G+'Canvas.nSave']=a=>{const s=cv(a[0]);s.ctx.save();return s.n++};
N[G+'Canvas.nSaveLayer']=N[G+'Canvas.nSaveLayerAlpha']=N[G+'Canvas.nSaveUnclippedLayer']=a=>{const s=cv(a[0]);s.ctx.save();return s.n++};
N[G+'Canvas.nRestore']=a=>{const s=cv(a[0]);if(s.n>1){s.ctx.restore();s.n--}return true};
N[G+'Canvas.nRestoreToCount']=a=>{const s=cv(a[0]);while(s.n>Math.max(1,a[1])){s.ctx.restore();s.n--}};
N[G+'Canvas.nGetSaveCount']=a=>cv(a[0]).n;
N[G+'Canvas.nTranslate']=a=>cv(a[0]).ctx.translate(a[1],a[2]);N[G+'Canvas.nScale']=a=>cv(a[0]).ctx.scale(a[1],a[2]);
N[G+'Canvas.nRotate']=a=>cv(a[0]).ctx.rotate(a[1]*Math.PI/180);N[G+'Canvas.nSkew']=a=>cv(a[0]).ctx.transform(1,a[2],a[1],1,0,0);
// op: 0 = DIFFERENCE (הכול חוץ מהמלבן), 1 = INTERSECT
N[G+'Canvas.nClipRect']=a=>{const x=cv(a[0]).ctx;const p=new Path2D();if(a[5]==0){p.rect(-1e5,-1e5,2e5,2e5)}p.rect(a[1],a[2],a[3]-a[1],a[4]-a[2]);x.clip(p,'evenodd');return true};
N[G+'Canvas.nQuickReject']=()=>false;N[G+'Canvas.nIsOpaque']=()=>false;
// ---- Matrix: תשעה מספרים בסדר של אנדרואיד (הגדלה, הטיה, הזזה) ----
const MX=new Map();let mxh=120000n;AOSP.MX=MX;const I9=()=>[1,0,0,0,1,0,0,0,1],mx=h=>MX.get(h)||I9();
const mul=(A,B)=>{const r=new Array(9);for(let i=0;i<3;i++)for(let j=0;j<3;j++)r[i*3+j]=A[i*3]*B[j]+A[i*3+1]*B[3+j]+A[i*3+2]*B[6+j];return r};
const mT=(x,y)=>[1,0,x,0,1,y,0,0,1],around=(m,x,y)=>x||y?mul(mul(mT(x,y),m),mT(-x,-y)):m;
const mS=(x,y,p=0,q=0)=>around([x,0,0,0,y,0,0,0,1],p,q),mSC=(s,c,p=0,q=0)=>around([c,-s,0,s,c,0,0,0,1],p,q),mR=(d,p,q)=>{const t=d*Math.PI/180;return mSC(Math.sin(t),Math.cos(t),p,q)},mK=(x,y,p=0,q=0)=>around([1,x,0,y,1,0,0,0,1],p,q);
const inv=m=>{const[a,b,c,d,e,f,g,h,i]=m,D=a*(e*i-f*h)-b*(d*i-f*g)+c*(d*h-e*g);if(!D||!isFinite(D))return null;return[e*i-f*h,c*h-b*i,b*f-c*e,f*g-d*i,a*i-c*g,c*d-a*f,d*h-e*g,b*g-a*h,a*e-b*d].map(v=>v/D)};
const mp=(m,x,y)=>{const w=m[6]*x+m[7]*y+m[8]||1;return[(m[0]*x+m[1]*y+m[2])/w,(m[3]*x+m[4]*y+m[5])/w]};
const dom=m=>new DOMMatrix([m[0],m[3],m[1],m[4],m[2],m[5]]),undom=d=>[d.a,d.c,d.e,d.b,d.d,d.f,0,0,1];
const MN=G+'Matrix.';
N[MN+'nCreate']=a=>{const h=(mxh+=8n);MX.set(h,a[0]?mx(a[0]).slice():I9());return h};N[MN+'nGetNativeFinalizer']=()=>1n;
N[MN+'nReset']=a=>{MX.set(a[0],I9())};N[MN+'nSet']=a=>{MX.set(a[0],mx(a[1]).slice())};
N[MN+'nIsIdentity']=a=>mx(a[0]).every((v,i)=>v==(i%4?0:1));N[MN+'nIsAffine']=a=>{const m=mx(a[0]);return!m[6]&&!m[7]&&m[8]==1};N[MN+'nRectStaysRect']=a=>{const m=mx(a[0]);return!m[1]&&!m[3]||!m[0]&&!m[4]};
N[MN+'nEquals']=a=>mx(a[0]).every((v,i)=>v==mx(a[1])[i]);
N[MN+'nGetValues']=a=>{const m=mx(a[0]);for(let i=0;i<9;i++)a[1][i]=m[i]};N[MN+'nSetValues']=a=>{MX.set(a[0],Array.from(a[1]).slice(0,9))};
for(const[k,f]of[['Translate',mT],['Scale',mS],['Rotate',mR],['Skew',mK],['SinCos',mSC]]){N[MN+'nSet'+k]=a=>{MX.set(a[0],f(...a.slice(1)))};N[MN+'nPre'+k]=a=>{MX.set(a[0],mul(mx(a[0]),f(...a.slice(1))))};N[MN+'nPost'+k]=a=>{MX.set(a[0],mul(f(...a.slice(1)),mx(a[0])))}}
N[MN+'nSetConcat']=a=>{MX.set(a[0],mul(mx(a[1]),mx(a[2])))};N[MN+'nPreConcat']=a=>{MX.set(a[0],mul(mx(a[0]),mx(a[1])))};N[MN+'nPostConcat']=a=>{MX.set(a[0],mul(mx(a[1]),mx(a[0])))};
N[MN+'nInvert']=a=>{const r=inv(mx(a[0]));if(!r)return false;if(a[1])MX.set(a[1],r);return true};
// (matrix, dst, dstIndex, src, srcIndex, count, isPoints)
N[MN+'nMapPoints']=a=>{const m=mx(a[0]),out=[];for(let i=0;i<a[5];i++){const x=a[3][a[4]+i*2],y=a[3][a[4]+i*2+1];out.push(...(a[6]?mp(m,x,y):[m[0]*x+m[1]*y,m[3]*x+m[4]*y]))}out.forEach((v,i)=>a[1][a[2]+i]=v)};
const mapR=(m,r)=>{const q=[mp(m,r.left,r.top),mp(m,r.right,r.top),mp(m,r.left,r.bottom),mp(m,r.right,r.bottom)],X=q.map(p=>p[0]),Y=q.map(p=>p[1]);return{left:Math.min(...X),top:Math.min(...Y),right:Math.max(...X),bottom:Math.max(...Y)}};
N[MN+'nMapRect']=a=>{Object.assign(a[1].f,mapR(mx(a[0]),a[2].f));return N[MN+'nRectStaysRect'](a)};N[MN+'nMapRadius']=a=>{const m=mx(a[0]);return a[1]*Math.sqrt(Math.hypot(m[0],m[3])*Math.hypot(m[1],m[4]))};
// (matrix, src, dst, ScaleToFit: 0=FILL 1=START 2=CENTER 3=END)
N[MN+'nSetRectToRect']=a=>{const s=a[1].f,d=a[2].f,w=s.right-s.left,h=s.bottom-s.top;if(!(w>0&&h>0)){MX.set(a[0],I9());return false}let x=(d.right-d.left)/w,y=(d.bottom-d.top)/h,tx=d.left,ty=d.top;
 if(a[3]){const k=Math.min(x,y),fx=(d.right-d.left)-w*k,fy=(d.bottom-d.top)-h*k,p=a[3]==2?.5:a[3]==3?1:0;x=y=k;tx+=fx*p;ty+=fy*p}MX.set(a[0],[x,0,tx-s.left*x,0,y,ty-s.top*y,0,0,1]);return true};
N[G+'Canvas.nConcat']=a=>{const m=mx(a[1]);cv(a[0]).ctx.transform(m[0],m[3],m[1],m[4],m[2],m[5])};
const baseM=s=>{const d=s.el&&s.el.$dpr||1;return new DOMMatrix([d,0,0,d,0,0])};
N[G+'Canvas.nSetMatrix']=a=>{const s=cv(a[0]);s.ctx.setTransform(baseM(s).multiply(dom(mx(a[1]))))};N[G+'Canvas.nGetMatrix']=a=>{const s=cv(a[0]);MX.set(a[1],undom(baseM(s).inverse().multiply(s.ctx.getTransform())))};
N[G+'Path.nTransform(JJ)V']=a=>{pt(a[0]).c.push(['Transform',[dom(mx(a[1]))]])};N[G+'Path.nTransform(JJJ)V']=a=>{pt(a[2]).c=[...pt(a[0]).c,['Transform',[dom(mx(a[1]))]]]};
// ---- RenderNode: הזזה, סיבוב והגדלה של רכיב (setTranslationX, animate() וכד') ----
const RD=G+'RenderNode.',RP={TranslationX:0,TranslationY:0,TranslationZ:0,Rotation:0,RotationX:0,RotationY:0,ScaleX:1,ScaleY:1,Elevation:0,CameraDistance:0};
for(const k in RP){N[RD+'nGet'+k]=a=>rn(a[0])[k]??RP[k];N[RD+'nSet'+k]=a=>{const r=rn(a[0]),c=(r[k]??RP[k])!=a[1];r[k]=a[1];return c}}
N[RD+'nSetPivotX']=a=>{const r=rn(a[0]);r.pe=true;r.pvx=a[1];r.pvy=r.pvy??(r.b-r.t)/2;return true};N[RD+'nSetPivotY']=a=>{const r=rn(a[0]);r.pe=true;r.pvy=a[1];r.pvx=r.pvx??(r.r-r.l)/2;return true};
N[RD+'nResetPivot']=a=>{const r=rn(a[0]);r.pe=false;r.pvx=r.pvy=undefined;return true};N[RD+'nIsPivotExplicitlySet']=a=>!!rn(a[0]).pe;
const pvt=r=>r.pe?[r.pvx,r.pvy]:[(r.r-r.l)/2,(r.b-r.t)/2];N[RD+'nGetPivotX']=a=>pvt(rn(a[0]))[0];N[RD+'nGetPivotY']=a=>pvt(rn(a[0]))[1];
const v0=(r,k)=>r[k]??RP[k],rmx=r=>{const[px,py]=pvt(r),c=d=>Math.cos(d*Math.PI/180);
 // סיבוב בתלת-ממד מוצג בקירוב, ככיווץ לרוחב או לגובה
 let m=mul(mR(v0(r,'Rotation'),px,py),mS(v0(r,'ScaleX')*c(v0(r,'RotationY')),v0(r,'ScaleY')*c(v0(r,'RotationX')),px,py));return mul(mT(v0(r,'TranslationX'),v0(r,'TranslationY')),m)};
N[RD+'nHasIdentityMatrix']=a=>{const r=rn(a[0]);return['TranslationX','TranslationY','Rotation','RotationX','RotationY','ScaleX','ScaleY'].every(k=>v0(r,k)==RP[k])};
N[RD+'nGetTransformMatrix']=a=>{MX.set(a[1],rmx(rn(a[0])))};N[RD+'nGetInverseTransformMatrix']=a=>{MX.set(a[1],inv(rmx(rn(a[0])))||I9())};
N[RD+'nOffsetLeftAndRight']=a=>{const r=rn(a[0]);r.l+=a[1];r.r+=a[1];return true};N[RD+'nOffsetTopAndBottom']=a=>{const r=rn(a[0]);r.t+=a[1];r.b+=a[1];return true};
for(const[k,f]of[['Left','l'],['Top','t'],['Right','r'],['Bottom','b']])N[RD+'nSet'+k]=a=>{rn(a[0])[f]=a[1];return true};
// שכבה שקופה למחצה (הופעה והיעלמות הדרגתית)
N[G+'Canvas.nSaveLayerAlpha']=a=>{const s=cv(a[0]);s.ctx.save();s.ctx.globalAlpha*=a[5]/255;return s.n++};N[G+'Canvas.nSaveLayer']=a=>{const s=cv(a[0]);s.ctx.save();s.ctx.globalAlpha*=alphaOf(a[5]);return s.n++};
N[G+'Canvas.nGetClipBounds']=a=>{const s=cv(a[0]),r=a[1];if(r&&r.f){const q=s.el&&inv(undom(s.ctx.getTransform()));const b=q?mapR(q,{left:0,top:0,right:s.el.width,bottom:s.el.height}):{left:0,top:0,right:0,bottom:0};r.f.left=Math.floor(b.left);r.f.top=Math.floor(b.top);r.f.right=Math.ceil(b.right);r.f.bottom=Math.ceil(b.bottom)}return true};
const B=G+'BaseCanvas.';
N[B+'nDrawColor(JII)V']=a=>{const s=cv(a[0]),x=s.ctx;x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle=rgba(a[1]);x.fillRect(0,0,s.el.width,s.el.height);x.restore()};
N[B+'nDrawRect']=a=>{const x=cv(a[0]).ctx,s=use(x,a[5]);x.beginPath();x.rect(a[1],a[2],a[3]-a[1],a[4]-a[2]);paintIt(x,s)};
N[B+'nDrawRoundRect']=a=>{const x=cv(a[0]).ctx,s=use(x,a[7]);x.beginPath();x.roundRect(a[1],a[2],a[3]-a[1],a[4]-a[2],[a[5]]);paintIt(x,s)};
N[B+'nDrawCircle']=a=>{const x=cv(a[0]).ctx,s=use(x,a[4]);x.beginPath();x.arc(a[1],a[2],a[3],0,7);paintIt(x,s)};
N[B+'nDrawOval']=a=>{const x=cv(a[0]).ctx,s=use(x,a[5]);x.beginPath();x.ellipse((a[1]+a[3])/2,(a[2]+a[4])/2,(a[3]-a[1])/2,(a[4]-a[2])/2,0,0,7);paintIt(x,s)};
N[B+'nDrawLine']=a=>{const x=cv(a[0]).ctx;use(x,a[5]);x.beginPath();x.moveTo(a[1],a[2]);x.lineTo(a[3],a[4]);x.stroke()};
N[B+'nDrawPath']=a=>{const x=cv(a[0]).ctx,s=use(x,a[2]),p=AOSP.path2d(a[1]);const ev=pt(a[1]).fill&1?'evenodd':'nonzero';if(s.Style==1)x.stroke(p);else{x.fill(p,ev);if(s.Style==2)x.stroke(p)}};
N[G+'Canvas.nClipPath']=a=>{cv(a[0]).ctx.clip(AOSP.path2d(a[1]),pt(a[1]).fill&1?'evenodd':'nonzero');return true};
const alphaOf=ph=>{const s=ph?st(ph):null;return s?((s.Color>>>24)&255)/255:1};
// (canvas, bitmap, left, top, paint, canvasDensity, screenDensity, bitmapDensity)
N[B+'nDrawBitmap(JJFFJIII)V']=a=>{const i=BM.get(a[1]);if(!i||!i.img)return;const x=cv(a[0]).ctx;x.save();if(a[4])AOSP.fx(x,st(a[4]));x.globalAlpha*=alphaOf(a[4]);x.drawImage(tinted(i.img,a[4]&&st(a[4]),i.w,i.h),a[2],a[3],i.w,i.h);x.restore()};
// (canvas, bitmap, srcL,srcT,srcR,srcB, dstL,dstT,dstR,dstB, paint, screenDensity, bitmapDensity)
N[B+'nDrawBitmap(JJFFFFFFFFJII)V']=a=>{const i=BM.get(a[1]);if(!i||!i.img)return;const x=cv(a[0]).ctx,sx=(i.sx||1),sy=(i.sy||1);x.save();if(a[10])AOSP.fx(x,st(a[10]));x.globalAlpha*=alphaOf(a[10]);
 x.drawImage(tinted(i.img,a[10]&&st(a[10]),i.img.width,i.img.height),a[2]/sx,a[3]/sy,(a[4]-a[2])/sx,(a[5]-a[3])/sy,a[6],a[7],a[8]-a[6],a[9]-a[7]);x.restore()};
// תשעה חלקים: הקצוות נשארים בגודלם, האמצע נמתח (canvas, bitmap, chunk, l,t,r,b, paint, dstDensity, srcDensity)
N[B+'nDrawNinePatch']=a=>{const i=BM.get(a[1]),ck=BM.get(a[2]);if(!i||!i.img)return;const c=ck&&ck.chunk||i.chunk;const x=cv(a[0]).ctx;
 const s=a[7]&&st(a[7]);const im=tinted(i.img,s,i.img.width,i.img.height);const W0=i.img.width,H0=i.img.height,k=(i.sx||1);
 const dl=a[3],dt=a[4],dw=a[5]-a[3],dh=a[6]-a[4];x.save();x.globalAlpha*=alphaOf(a[7]);
 if(!c){x.drawImage(im,dl,dt,dw,dh);x.restore();return}
 // מחלקים לפי הנקודות: כל זוג [a,b] בתוך xs הוא אזור נמתח
 const seg=(divs,total,dst)=>{const st=[];let p=0;for(let j=0;j<divs.length;j+=2){if(divs[j]>p)st.push([p,divs[j],0]);st.push([divs[j],divs[j+1],1]);p=divs[j+1]}if(p<total)st.push([p,total,0]);
  const fixed=st.filter(q=>!q[2]).reduce((n,q)=>n+(q[1]-q[0])*k,0),str=st.filter(q=>q[2]).reduce((n,q)=>n+(q[1]-q[0]),0);const f=Math.max(0,dst-fixed)/(str||1);
  let o=0;return st.map(q=>{const len=q[2]?(q[1]-q[0])*f:(q[1]-q[0])*k;const r=[q[0],q[1]-q[0],o,len];o+=len;return r})};
 for(const[sy0,shh,dy,dhh]of seg(c.ys,H0,dh))for(const[sx0,sww,dx,dww]of seg(c.xs,W0,dw))if(sww>0&&shh>0&&dww>0&&dhh>0)x.drawImage(im,sx0,sy0,sww,shh,dl+dx,dt+dy,dww,dhh);
 x.restore()};
const text=(h,t,px,py,rtl,ph)=>{const x=cv(h).ctx,s=use(x,ph);x.font=font(s);x.textBaseline='alphabetic';x.direction=rtl?'rtl':'ltr';x.textAlign='left';
 const w=W(s,t);if(s.TextAlign==1)px-=w/2;else if(s.TextAlign==2)px-=w;AOSP.drawn=(AOSP.drawn||0)+1;x.fillText(t,px,py)};
// (canvas, char[], index, count, x, y, flags, paint) / (canvas, String, start, end, x, y, flags, paint)
N[B+'nDrawText']=a=>text(a[0],Array.isArray(a[1])?sub(a[1],a[2],a[3]):S(a[1]).slice(a[2],a[3]),a[4],a[5],false,a[7]);
// (canvas, String, start, end, ctxStart, ctxEnd, x, y, isRtl, paint) / (canvas, char[], index, count, ctxIndex, ctxCount, x, y, isRtl, paint, measured)
N[B+'nDrawTextRun']=a=>text(a[0],Array.isArray(a[1])?sub(a[1],a[2],a[3]):S(a[1]).slice(a[2],a[3]),a[6],a[7],!!a[8],a[9]);
// ---- פעולות משלימות: כל מסלול מתורגם לקווים ועקומות עם מיקום מוחלט, ואז אפשר למדוד, לחתוך ולהזיז אותו ----
const mapC=(c,f)=>[c[0],c[1].reduce((r,_,i,v)=>(i%2||r.push(...f(v[i],v[i+1])),r),[])];
const rrect=(l,tp,r,b,R)=>{const w=r-l,h=b-tp,k=Math.min(1,...[[R[0]+R[2],w],[R[4]+R[6],w],[R[1]+R[7],h],[R[3]+R[5],h]].map(([s,m])=>s>m&&s>0?Math.max(0,m)/s:1)),q=R.map(v=>v*k),H=Math.PI/2,o=[['MoveTo',[l,tp+q[1]]]];
 const c=(x,y,rx,ry,a)=>{if(rx>0&&ry>0)o.push(...AOSP.arcCurves(x,y,rx,ry,a,H))};c(l+q[0],tp+q[1],q[0],q[1],Math.PI);o.push(['LineTo',[r-q[2],tp]]);c(r-q[2],tp+q[3],q[2],q[3],-H);o.push(['LineTo',[r,b-q[5]]]);c(r-q[4],b-q[5],q[4],q[5],0);o.push(['LineTo',[l+q[6],b]]);c(l+q[6],b-q[7],q[6],q[7],H);o.push(['Close',[]]);return o};
const norm=h=>{let o=[],x=0,y=0,sx=0,sy=0;const add=c=>{o.push(c);const v=c[1],n=v.length;if(c[0]=='Close'){x=sx;y=sy}else{x=v[n-2];y=v[n-1];if(c[0]=='MoveTo'){sx=x;sy=y}}},open=()=>{if(!o.length)add(['MoveTo',[0,0]])};
 const oval=(cx,cy,rx,ry)=>{add(['MoveTo',[cx+rx,cy]]);AOSP.arcCurves(cx,cy,rx,ry,0,2*Math.PI).forEach(add);add(['Close',[]])};
 const arc=(a,force)=>{const cx=(a[0]+a[2])/2,cy=(a[1]+a[3])/2,rx=(a[2]-a[0])/2,ry=(a[3]-a[1])/2,s=a[4]*Math.PI/180,d=Math.max(-360,Math.min(360,a[5]))*Math.PI/180;const p=[cx+rx*Math.cos(s),cy+ry*Math.sin(s)];add([force||!o.length?'MoveTo':'LineTo',p]);if(d)AOSP.arcCurves(cx,cy,rx,ry,s,d).forEach(add)};
 for(const[k,a]of pt(h).c)switch(k){case'MoveTo':case'LineTo':add([k,a.slice(0,2)]);break;case'QuadTo':open();add([k,a.slice(0,4)]);break;case'CubicTo':open();add([k,a.slice(0,6)]);break;case'Close':add([k,[]]);break;
  case'RMoveTo':add(['MoveTo',[x+a[0],y+a[1]]]);break;case'RLineTo':open();add(['LineTo',[x+a[0],y+a[1]]]);break;case'RQuadTo':open();add(['QuadTo',a.slice(0,4).map((v,i)=>v+(i%2?y:x))]);break;case'RCubicTo':open();add(['CubicTo',a.slice(0,6).map((v,i)=>v+(i%2?y:x))]);break;
  case'AddRect':add(['MoveTo',[a[0],a[1]]]);add(['LineTo',[a[2],a[1]]]);add(['LineTo',[a[2],a[3]]]);add(['LineTo',[a[0],a[3]]]);add(['Close',[]]);break;
  case'AddOval':oval((a[0]+a[2])/2,(a[1]+a[3])/2,(a[2]-a[0])/2,(a[3]-a[1])/2);break;case'AddCircle':oval(a[0],a[1],a[2],a[2]);break;
  case'AddRoundRect':rrect(a[0],a[1],a[2],a[3],Array.isArray(a[4])?Array.from(a[4]):[a[4],a[5],a[4],a[5],a[4],a[5],a[4],a[5]]).forEach(add);break;
  case'AddArc':arc(a,true);break;case'ArcTo':arc(a,!!a[6]);break;case'AddPath':norm(a[0]).forEach(add);break;case'AddPathXY':norm(a[0]).forEach(c=>add(mapC(c,(p,q)=>[p+a[1],q+a[2]])));break;case'AddPathM':norm(a[0]).forEach(c=>add(mapC(c,(p,q)=>mp(mx(a[1]),p,q))));break;
  case'Offset':o=o.map(c=>mapC(c,(p,q)=>[p+a[0],q+a[1]]));x+=a[0];y+=a[1];sx+=a[0];sy+=a[1];break;case'Transform':{const d=a[0],f=(p,q)=>[d.a*p+d.c*q+d.e,d.b*p+d.d*q+d.f];o=o.map(c=>mapC(c,f));[x,y]=f(x,y);[sx,sy]=f(sx,sy);break}
  case'SetLast':if(o.length){const v=o[o.length-1][1];if(v.length){v[v.length-2]=a[0];v[v.length-1]=a[1];x=a[0];y=a[1]}}break;case'Svg':AOSP.svgCmds(a[0]).forEach(add);break}
 return o};AOSP.norm=norm;
const LET={MoveTo:'M',LineTo:'L',QuadTo:'Q',CubicTo:'C',Close:'Z'},svg=o=>o.map(c=>LET[c[0]]+c[1].map(v=>isFinite(v)?+v.toFixed(4):0).join(' ')).join('');
// מסלול עם פקודות מורכבות נבנה דרך התרגום; מסלול פשוט הולך ישר לדפדפן
const HARD=new Set(['RMoveTo','RLineTo','RQuadTo','RCubicTo','AddArc','ArcTo','AddPathXY','AddPathM','Offset','SetLast','AddRoundRect']);
const path2=h=>pt(h).c.some(c=>HARD.has(c[0]))?new Path2D(svg(norm(h))):path2d(h);AOSP.path2d=path2;
for(const[k,s]of[['RMoveTo',''],['RLineTo',''],['RQuadTo',''],['RCubicTo','']])N[G+'Path.n'+k+s]=a=>{pt(a[0]).c.push([k,a.slice(1)])};
N[G+'Path.nConicTo']=a=>{pt(a[0]).c.push(['QuadTo',a.slice(1,5)])};N[G+'Path.nRConicTo']=a=>{pt(a[0]).c.push(['RQuadTo',a.slice(1,5)])};
N[G+'Path.nAddPath(JJFF)V']=a=>{pt(a[0]).c.push(...norm(a[1]).map(c=>mapC(c,(p,q)=>[p+a[2],q+a[3]])))};N[G+'Path.nAddPath(JJJ)V']=a=>{pt(a[0]).c.push(...norm(a[1]).map(c=>mapC(c,(p,q)=>mp(mx(a[2]),p,q))))};N[G+'Path.nAddPath(JJ)V']=a=>{pt(a[0]).c.push(...norm(a[1]))};
N[G+'Path.nSetLastPoint']=a=>{pt(a[0]).c.push(['SetLast',[a[1],a[2]]])};N[G+'Path.nIncReserve']=()=>{};N[G+'Path.nIsConvex']=()=>true;let gen=1;N[G+'Path.nGetGenerationID']=()=>++gen;
const oset=N[G+'Path.nSet'];N[G+'Path.nSet']=a=>{oset(a);pt(a[0]).fill=pt(a[1]).fill};
// נקודות לאורך המסלול, קטע אחר קטע (לכל קטע: רשימת נקודות, מרחק מצטבר, סגור או לא)
const flat=o=>{const cs=[];let c=null,x=0,y=0;const P=(a,b)=>{if(!c){c={p:[[x,y]],d:[0],closed:false};cs.push(c)}const l=c.p[c.p.length-1];c.d.push(c.d[c.d.length-1]+Math.hypot(a-l[0],b-l[1]));c.p.push([a,b]);x=a;y=b};
 for(const[k,v]of o){if(k=='MoveTo'){[x,y]=v;c={p:[[x,y]],d:[0],closed:false};cs.push(c)}else if(k=='LineTo')P(v[0],v[1]);else if(k=='Close'){if(c){const s=c.p[0];P(s[0],s[1]);c.closed=true;c=null}}
  else{const x0=x,y0=y,q=k=='QuadTo';for(let i=1;i<=24;i++){const t=i/24,u=1-t;q?P(u*u*x0+2*u*t*v[0]+t*t*v[2],u*u*y0+2*u*t*v[1]+t*t*v[3]):P(u*u*u*x0+3*u*u*t*v[0]+3*u*t*t*v[2]+t*t*t*v[4],u*u*u*y0+3*u*u*t*v[1]+3*u*t*t*v[3]+t*t*t*v[5])}}}return cs};
const bnd=h=>{let l=1/0,t=1/0,r=-1/0,b=-1/0;for(const c of flat(norm(h)))for(const[x,y]of c.p){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}return l>r?[0,0,0,0]:[l,t,r,b]};
const setR=(f,v)=>{if(f&&f.f){[f.f.left,f.f.top,f.f.right,f.f.bottom]=v}else if(f)Object.assign(f,{left:v[0],top:v[1],right:v[2],bottom:v[3]})};
N[G+'Path.nComputeBounds']=a=>setR(a[1],bnd(a[0]));
N[G+'Path.nIsRect']=a=>{const o=norm(a[0]).filter(c=>c[0]!='Close');if(o.length<4||o.length>5||o.some(c=>c[0]!='LineTo'&&c[0]!='MoveTo'))return false;const b=bnd(a[0]);if(o.some(c=>c[1][0]!=b[0]&&c[1][0]!=b[2]||c[1][1]!=b[1]&&c[1][1]!=b[3]))return false;setR(a[1],b);return true};
// איחוד/חיסור/חיתוך של צורות: איחוד והפרש סימטרי מדויקים, חיסור מדויק כשהצורה השנייה בתוך הראשונה, וחיתוך מדויק במלבנים
N[G+'Path.nOp']=a=>{const[x,y]=a[2]==4?[a[1],a[0]]:[a[0],a[1]],p=norm(x),q=norm(y),d=pt(a[3]);if(a[2]==2){d.c=[...p,...q];d.fill=0}else if(a[2]==1){const r=bnd(x),s=bnd(y),i=[Math.max(r[0],s[0]),Math.max(r[1],s[1]),Math.min(r[2],s[2]),Math.min(r[3],s[3])];const inA=s[0]>=r[0]&&s[1]>=r[1]&&s[2]<=r[2]&&s[3]<=r[3];d.c=inA?q:r[0]>=s[0]&&r[1]>=s[1]&&r[2]<=s[2]&&r[3]<=s[3]?p:i[0]<i[2]&&i[1]<i[3]?[['AddRect',i]]:[];d.fill=0}else{d.c=[...p,...q];d.fill=1}return true};
N[G+'Path.nIsInterpolatable']=a=>{const p=norm(a[0]),q=norm(a[1]);return p.length==q.length&&p.every((c,i)=>c[0]==q[i][0])};N[G+'Path.nInterpolate']=a=>{const p=norm(a[0]),q=norm(a[1]);if(p.length!=q.length)return false;pt(a[3]).c=p.map((c,i)=>[c[0],c[1].map((v,j)=>v*a[2]+q[i][1][j]*(1-a[2]))]);return true};
// ---- PathMeasure ----
const PMs=new Map();let pmh=140000n;const M_=G+'PathMeasure.native_',cur=h=>{const m=PMs.get(h);return m&&m.cs[m.i]||{p:[[0,0]],d:[0]}},pmSet=(h,p,cl)=>{const cs=p?flat(norm(p)).filter(c=>c.d[c.d.length-1]>0):[];if(cl)for(const c of cs)if(!c.closed){const s=c.p[0],l=c.p[c.p.length-1];c.d.push(c.d[c.d.length-1]+Math.hypot(s[0]-l[0],s[1]-l[1]));c.p.push(s);c.closed=true}PMs.set(h,{cs,i:0})};
const total=c=>c.d[c.d.length-1],posAt=(c,s)=>{s=Math.max(0,Math.min(total(c),s));let i=1;while(i<c.d.length-1&&c.d[i]<s)i++;if(c.p.length<2)return[c.p[0][0],c.p[0][1],1,0,1];const p=c.p[i-1],q=c.p[i],L=c.d[i]-c.d[i-1]||1,t=(s-c.d[i-1])/L;return[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,(q[0]-p[0])/L,(q[1]-p[1])/L,i]};
N[M_+'create']=a=>{const h=(pmh+=8n);pmSet(h,a[0],a[1]);return h};N[M_+'setPath']=a=>pmSet(a[0],a[1],a[2]);N[M_+'getLength']=a=>total(cur(a[0]));N[M_+'isClosed']=a=>!!cur(a[0]).closed;N[M_+'nextContour']=a=>{const m=PMs.get(a[0]);if(!m||m.i+1>=m.cs.length)return false;m.i++;return true};N[M_+'destroy']=a=>{PMs.delete(a[0])};
N[M_+'getPosTan']=a=>{const c=cur(a[0]);if(!total(c))return false;const q=posAt(c,a[1]);if(a[2]){a[2][0]=q[0];a[2][1]=q[1]}if(a[3]){a[3][0]=q[2];a[3][1]=q[3]}return true};
N[M_+'getMatrix']=a=>{const c=cur(a[0]);if(!total(c))return false;const q=posAt(c,a[1]),r=a[3]&2,p=a[3]&1;MX.set(a[2],r?[q[2],-q[3],p?q[0]:0,q[3],q[2],p?q[1]:0,0,0,1]:[1,0,p?q[0]:0,0,1,p?q[1]:0,0,0,1]);return true};
N[M_+'getSegment']=a=>{const c=cur(a[0]),s=Math.max(0,a[1]),e=Math.min(total(c),a[2]);if(!(s<e))return false;const A=posAt(c,s),Z=posAt(c,e),o=pt(a[3]).c;o.push([a[4]||!o.length?'MoveTo':'LineTo',[A[0],A[1]]]);for(let i=A[4];i<Z[4];i++)o.push(['LineTo',c.p[i].slice()]);o.push(['LineTo',[Z[0],Z[1]]]);return true};
// ---- אפקטים של המכחול: קו מקווקו, צל, טשטוש ומצבי מיזוג ----
const FX=new Map();let fxh=150000n;const fx=o=>{const h=(fxh+=8n);FX.set(h,o);return h};
N[G+'DashPathEffect.nativeCreate']=a=>fx({dash:Array.from(a[0]),ph:a[1]});N[G+'CornerPathEffect.nativeCreate']=()=>fx({round:1});N[G+'ComposePathEffect.nativeCreate']=N[G+'SumPathEffect.nativeCreate']=a=>fx({...FX.get(a[1]),...FX.get(a[0])});N[G+'DiscretePathEffect.nativeCreate']=()=>fx({});N[G+'PathDashPathEffect.nativeCreate']=a=>fx({dash:[a[1]/2,a[1]/2],ph:a[2]});
N[G+'BlurMaskFilter.nativeConstructor']=a=>fx({blur:a[0]});N[G+'Paint.nSetPathEffect']=a=>{st(a[0]).pe=a[1];return a[1]};N[G+'Paint.nSetMaskFilter']=a=>{st(a[0]).mf=a[1];return a[1]};N[G+'Paint.nSetXfermode']=a=>{st(a[0]).xf=a[1]};
N[G+'Paint.nSetShadowLayer']=a=>{const s=st(a[0]);s.sh=a[1]>0?{r:a[1],x:a[2],y:a[3],c:AOSP.longColor(a[5])}:null};N[G+'Paint.nHasShadowLayer']=a=>!!st(a[0]).sh;
const OPS={2:'none',4:'destination-over',5:'source-in',6:'destination-in',7:'source-out',8:'destination-out',9:'source-atop',10:'destination-atop',11:'xor',12:'lighter',13:'multiply',14:'screen',15:'overlay',16:'darken',17:'lighten',18:'color-dodge',19:'color-burn',20:'hard-light',21:'soft-light',22:'difference',23:'exclusion',24:'multiply',25:'hue',26:'saturation',27:'color',28:'luminosity'};
AOSP.fx=(x,s)=>{const pe=s.pe&&FX.get(s.pe),mf=s.mf&&FX.get(s.mf),o=s.xf==null||s.xf==3?null:s.xf;x.setLineDash(pe&&pe.dash?pe.dash:[]);x.lineDashOffset=pe&&pe.ph||0;if(pe&&pe.round)x.lineJoin='round';
 x.globalCompositeOperation=o==null?'source-over':o==0?'destination-out':OPS[o]&&OPS[o]!='none'?OPS[o]:'source-over';
 if(s.sh){const t=x.getTransform(),k=Math.hypot(t.a,t.b);x.shadowColor=s.sh.c;x.shadowBlur=s.sh.r*k*1.2;x.shadowOffsetX=s.sh.x*k;x.shadowOffsetY=s.sh.y*k}else if(x.shadowBlur||x.shadowOffsetX||x.shadowOffsetY||x.shadowColor!='rgba(0, 0, 0, 0)'){x.shadowColor='rgba(0,0,0,0)';x.shadowBlur=x.shadowOffsetX=x.shadowOffsetY=0}
 const f=mf&&mf.blur?'blur('+mf.blur/2*Math.hypot(x.getTransform().a,x.getTransform().b)+'px)':'none';if(x.filter!==f)x.filter=f};
// ---- ציורים שהיו חסרים ----
N[B+'nDrawArc']=a=>{const x=cv(a[0]).ctx,s=use(x,a[8]),cx=(a[1]+a[3])/2,cy=(a[2]+a[4])/2,b=a[5]*Math.PI/180,d=Math.max(-360,Math.min(360,a[6]))*Math.PI/180;if(!d||a[3]<=a[1]||a[4]<=a[2])return;x.beginPath();if(a[7])x.moveTo(cx,cy);x.ellipse(cx,cy,(a[3]-a[1])/2,(a[4]-a[2])/2,0,b,b+d,d<0);if(a[7])x.closePath();paintIt(x,s)};
N[B+'nDrawLines']=a=>{const x=cv(a[0]).ctx;use(x,a[4]);x.beginPath();for(let i=a[2];i+3<a[2]+a[3];i+=4){x.moveTo(a[1][i],a[1][i+1]);x.lineTo(a[1][i+2],a[1][i+3])}x.stroke()};
const dot=(x,s,p,q)=>{const w=s.StrokeWidth||hair(x);x.beginPath();if(s.StrokeCap==1)x.arc(p,q,w/2,0,7);else x.rect(p-w/2,q-w/2,w,w);x.fill()};
N[B+'nDrawPoint']=a=>{const x=cv(a[0]).ctx;dot(x,use(x,a[3]),a[1],a[2])};N[B+'nDrawPoints']=a=>{const x=cv(a[0]).ctx,s=use(x,a[4]);for(let i=a[2];i+1<a[2]+a[3];i+=2)dot(x,s,a[1][i],a[1][i+1])};
N[B+'nDrawPaint']=a=>{const s=cv(a[0]),x=s.ctx;x.save();use(x,a[1]);const q=inv(undom(x.getTransform()));if(s.el&&q){const r=mapR(q,{left:0,top:0,right:s.el.width,bottom:s.el.height});x.fillRect(r.left-1,r.top-1,r.right-r.left+2,r.bottom-r.top+2)}x.restore()};
N[B+'nDrawDoubleRoundRect']=a=>{const x=cv(a[0]).ctx,arr=Array.isArray(a[5]),g=v=>Array.from(v),e=(p,q)=>[p,q,p,q,p,q,p,q];const s=use(x,a[a.length-1]);const o=arr?rrect(a[1],a[2],a[3],a[4],g(a[5])):rrect(a[1],a[2],a[3],a[4],e(a[5],a[6])),i=arr?rrect(a[6],a[7],a[8],a[9],g(a[10])):rrect(a[7],a[8],a[9],a[10],e(a[11],a[12]));const p=new Path2D(svg([...o,...i]));if(s.Style==1)x.stroke(p);else x.fill(p,'evenodd')};
N[B+'nDrawBitmapMatrix']=a=>{const i=BM.get(a[1]);if(!i||!i.img)return;const x=cv(a[0]).ctx,m=dom(mx(a[2]));x.save();if(a[3])AOSP.fx(x,st(a[3]));x.globalAlpha*=alphaOf(a[3]);x.transform(m.a,m.b,m.c,m.d,m.e,m.f);x.drawImage(tinted(i.img,a[3]&&st(a[3]),i.w,i.h),0,0,i.w,i.h);x.restore()};
// טקסט לאורך מסלול: כל אות ממוקמת ומסובבת לפי הקו
N[B+'nDrawTextOnPath']=a=>{const ar=Array.isArray(a[1]),T=ar?sub(a[1],a[2],a[3]):S(a[1]),k=ar?4:2,x=cv(a[0]).ctx,s=use(x,a[k+4]);const c=flat(norm(a[k]))[0];if(!c)return;x.font=font(s);x.textAlign='center';x.textBaseline='alphabetic';let d=a[k+1];const w=W(s,T);if(s.TextAlign==1)d+=(total(c)-w)/2;else if(s.TextAlign==2)d+=total(c)-w;const G_=[...T];if(/[\u0590-\u08ff]/.test(T))G_.reverse();
 for(const g of G_){const gw=W(s,g),q=posAt(c,d+gw/2);if(d+gw/2<=total(c)){x.save();x.translate(q[0],q[1]);x.rotate(Math.atan2(q[3],q[2]));x.fillText(g,0,a[k+2]);x.restore()}d+=gw}x.textAlign='left'};
// ---- שכבות: כל שכבה מצוירת על משטח נפרד ומוחזרת עם השקיפות והמיזוג שלה ----
const layer=(h,al,ph)=>{const s=cv(h);const p=ph?st(ph):null;if(!s.el||!s.ctx||(al==1&&!(p&&(p.xf!=null&&p.xf!=3||p.filter)))&&!s.needL){s.ctx.save();return s.n++}
 const c=new OffscreenCanvas(s.el.width,s.el.height),x=c.getContext('2d');x.setTransform(s.ctx.getTransform());s.ctx.save();(s.lay=s.lay||[]).push({n:s.n,ctx:s.ctx,c,al,p:p&&Object.assign({},p)});s.ctx=x;x.save();return s.n++};
// תמיד שכבה אמיתית כשמבקשים saveLayer (כי מצבי מיזוג כמו מחיקה פועלים רק בתוכה)
N[G+'Canvas.nSaveLayer']=a=>{const s=cv(a[0]);s.needL=true;const r=layer(a[0],alphaOf(a[5]),a[5]);s.needL=false;return r};N[G+'Canvas.nSaveLayerAlpha']=a=>{const s=cv(a[0]);s.needL=true;const r=layer(a[0],a[5]/255,0n);s.needL=false;return r};
const pop=s=>{if(s.n<=1)return;s.n--;const L=s.lay&&s.lay[s.lay.length-1];if(L&&L.n==s.n){s.lay.pop();s.ctx=L.ctx;const x=s.ctx;x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha*=L.al;if(L.p)AOSP.fx(x,L.p);x.drawImage(L.p?tinted(L.c,L.p,L.c.width,L.c.height):L.c,0,0);x.restore();x.restore()}else s.ctx.restore()};
N[G+'Canvas.nRestore']=a=>{pop(cv(a[0]));return true};N[G+'Canvas.nRestoreToCount']=a=>{const s=cv(a[0]);while(s.n>Math.max(1,a[1]))pop(s)};
})();
// ---- MotionEvent: אירוע מגע נשמר כאן; הקוד המקורי (dispatchTouchEvent / onTouchEvent) קורא ממנו ----
(()=>{const N=AOSP.NIMPL,M='android.view.MotionEvent.';const EV=new Map();let eh=80000n;AOSP.EV=EV;
const ev=h=>EV.get(h)||{action:0,coords:[{x:0,y:0,p:1,s:1}],ids:[0],xo:0,yo:0};
const nw=o=>{const h=(eh+=8n);EV.set(h,o);return h};
// (ptr, deviceId, source, displayId, action, flags, edgeFlags, metaState, buttonState, classification, xOffset, yOffset, xPrecision, yPrecision, downTime, eventTime, pointerCount, props[], coords[])
N[M+'nativeInitialize']=a=>{const o={dev:a[1],src:a[2],disp:a[3],action:a[4],flags:a[5],edge:a[6],meta:a[7],btn:a[8],xo:a[10],yo:a[11],down:a[14],time:a[15],
 ids:[],coords:[]};for(let i=0;i<a[16];i++){const p=a[17][i],c=a[18][i];o.ids.push(p?p.f.id:i);o.coords.push({x:c.f.x,y:c.f.y,p:c.f.pressure||1,s:c.f.size||1})}
 if(a[0]&&EV.has(a[0])){EV.set(a[0],o);return a[0]}return nw(o)};
N[M+'nativeCopy']=a=>{const s=ev(a[1]);const o=JSON.parse(JSON.stringify(s,(k,v)=>typeof v=='bigint'?{$b:String(v)}:v),(k,v)=>v&&v.$b!=null?BigInt(v.$b):v);if(a[0]&&EV.has(a[0])){EV.set(a[0],o);return a[0]}return nw(o)};
N[M+'nativeDispose']=a=>{EV.delete(a[0])};
const g=(k,d)=>a=>{const v=ev(a[0])[k];return v??d};
N[M+'nativeGetAction']=g('action',0);N[M+'nativeSetAction']=a=>{ev(a[0]).action=a[1]};
N[M+'nativeGetFlags']=g('flags',0);N[M+'nativeSetFlags']=a=>{ev(a[0]).flags=a[1]};
N[M+'nativeGetMetaState']=g('meta',0);N[M+'nativeGetButtonState']=g('btn',0);N[M+'nativeSetButtonState']=a=>{ev(a[0]).btn=a[1]};
N[M+'nativeGetEdgeFlags']=g('edge',0);N[M+'nativeSetEdgeFlags']=a=>{ev(a[0]).edge=a[1]};
N[M+'nativeGetSource']=g('src',0x1002);N[M+'nativeSetSource']=a=>{ev(a[0]).src=a[1]};N[M+'nativeGetDeviceId']=g('dev',0);
N[M+'nativeGetDisplayId']=g('disp',0);N[M+'nativeSetDisplayId']=a=>{ev(a[0]).disp=a[1]};
N[M+'nativeGetDownTimeNanos']=g('down',0n);N[M+'nativeSetDownTimeNanos']=a=>{ev(a[0]).down=a[1]};
N[M+'nativeGetEventTimeNanos']=g('time',0n);
N[M+'nativeGetPointerCount']=a=>ev(a[0]).coords.length;N[M+'nativeGetPointerId']=a=>ev(a[0]).ids[a[1]]|0;
N[M+'nativeFindPointerIndex']=a=>ev(a[0]).ids.indexOf(a[1]);N[M+'nativeGetToolType']=()=>1;N[M+'nativeGetHistorySize']=()=>0;
N[M+'nativeGetId']=a=>Number(a[0]&0xffffn);N[M+'nativeIsTouchEvent']=()=>true;N[M+'nativeGetClassification']=()=>0;N[M+'nativeGetActionButton']=()=>0;
N[M+'nativeGetXOffset']=g('xo',0);N[M+'nativeGetYOffset']=g('yo',0);N[M+'nativeGetXPrecision']=N[M+'nativeGetYPrecision']=()=>1;
N[M+'nativeOffsetLocation']=a=>{const o=ev(a[0]);o.xo+=a[1];o.yo+=a[2]};
N[M+'nativeTransform']=N[M+'nativeApplyTransform']=a=>{const o=ev(a[0]),m=a[1]&&AOSP.MX.get(a[1].f.native_instance);if(!m)return;for(const c of o.coords){const x=c.x+o.xo,y=c.y+o.yo;c.x=m[0]*x+m[1]*y+m[2]-o.xo;c.y=m[3]*x+m[4]*y+m[5]-o.yo}};
N[M+'nativeScale']=a=>{const o=ev(a[0]);o.xo*=a[1];o.yo*=a[1];for(const c of o.coords){c.x*=a[1];c.y*=a[1]}};
const axis=(o,ax,i,raw)=>{const c=o.coords[i]||o.coords[0];return ax==0?c.x+(raw?0:o.xo):ax==1?c.y+(raw?0:o.yo):ax==2?c.p:ax==3?c.s:ax==9?c.vs||0:ax==10?c.hs||0:0};
N[M+'nativeGetAxisValue']=a=>axis(ev(a[0]),a[1],a[2],false);N[M+'nativeGetRawAxisValue']=a=>axis(ev(a[0]),a[1],a[2],true);
N[M+'nativeGetPointerCoords']=a=>{const o=ev(a[0]),c=o.coords[a[1]]||o.coords[0],f=a[3].f;f.x=c.x+o.xo;f.y=c.y+o.yo;f.pressure=c.p;f.size=c.s};
N[M+'nativeGetPointerProperties']=a=>{const f=a[2].f;f.id=ev(a[0]).ids[a[1]]|0;f.toolType=1};
N[M+'nativeGetSurfaceRotation']=()=>0;// מיקום הסמן של העכבר: אותו מיקום של נקודת המגע
N[M+'nativeGetXCursorPosition']=a=>axis(ev(a[0]),0,0,false);N[M+'nativeGetYCursorPosition']=a=>axis(ev(a[0]),1,0,false);
})();
// Path.approximate: נקודות לאורך המסלול (חלק יחסי מהאורך, x, y), לצורך עקומות האנימציה
// פענוח מחרוזת צורה (כמו ב-SVG) לפקודות פשוטות עם קואורדינטות מוחלטות
// קשת של אליפסה (מרכז, רדיוסים, זווית התחלה ואורך ברדיאנים, סיבוב) -> עקומות
AOSP.arcCurves=(cx,cy,rx,ry,a0,da,rot=0)=>{const out=[],k=Math.max(1,Math.ceil(Math.abs(da)/(Math.PI/2)-1e-6)),d=da/k,t=4/3*Math.tan(d/4),C=Math.cos(rot),Z=Math.sin(rot),P=(x,y)=>[cx+x*rx*C-y*ry*Z,cy+x*rx*Z+y*ry*C];
 for(let i=0;i<k;i++){const a=a0+i*d,b=a+d,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);out.push(['CubicTo',[...P(ca-t*sa,sa+t*ca),...P(cb+t*sb,sb-t*cb),...P(cb,sb)]])}return out};
AOSP.arcEnd=(x1,y1,rx,ry,deg,la,sw,x2,y2)=>{rx=Math.abs(rx);ry=Math.abs(ry);if(!rx||!ry||x1==x2&&y1==y2)return[['LineTo',[x2,y2]]];const f=deg*Math.PI/180,c=Math.cos(f),s=Math.sin(f),dx=(x1-x2)/2,dy=(y1-y2)/2,u=c*dx+s*dy,v=c*dy-s*dx;const L=u*u/rx/rx+v*v/ry/ry;if(L>1){rx*=Math.sqrt(L);ry*=Math.sqrt(L)}
 const q=Math.sqrt(Math.max(0,(rx*rx*ry*ry-rx*rx*v*v-ry*ry*u*u)/(rx*rx*v*v+ry*ry*u*u)))*(la==sw?-1:1),a=q*rx*v/ry,b=-q*ry*u/rx,cx=c*a-s*b+(x1+x2)/2,cy=s*a+c*b+(y1+y2)/2,t1=Math.atan2((v-b)/ry,(u-a)/rx),t2=Math.atan2((-v-b)/ry,(-u-a)/rx);let d=t2-t1;if(sw&&d<0)d+=2*Math.PI;if(!sw&&d>0)d-=2*Math.PI;return AOSP.arcCurves(cx,cy,rx,ry,t1,d,f)};
AOSP.svgCmds=d=>{const out=[];let x=0,y=0,sx=0,sy=0,px=0,py=0,last='';const T=d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g)||[];let i=0,c='';
 const isN=()=>i<T.length&&!/^[a-zA-Z]$/.test(T[i]),n=()=>+T[i++]||0;
 while(i<T.length){if(!isN())c=T[i++];else if(!c){i++;continue}const u=c.toUpperCase(),r=c!=u,ox=r?x:0,oy=r?y:0;
  if(u=='Z'){out.push(['LineTo',[sx,sy]]);x=sx;y=sy;last=u;if(isN())c='';continue}
  if(!isN())continue;
  if(u=='M'){x=ox+n();y=oy+n();sx=x;sy=y;out.push(['MoveTo',[x,y]]);c=r?'l':'L'}
  else if(u=='L'){x=ox+n();y=oy+n();out.push(['LineTo',[x,y]])}else if(u=='H'){x=ox+n();out.push(['LineTo',[x,y]])}else if(u=='V'){y=oy+n();out.push(['LineTo',[x,y]])}
  else if(u=='C'||u=='S'){let a,b;if(u=='C'){a=ox+n();b=oy+n()}else{const k=last=='C'||last=='S';a=k?2*x-px:x;b=k?2*y-py:y}px=ox+n();py=oy+n();x=ox+n();y=oy+n();out.push(['CubicTo',[a,b,px,py,x,y]])}
  else if(u=='Q'||u=='T'){if(u=='Q'){px=ox+n();py=oy+n()}else{const k=last=='Q'||last=='T';px=k?2*x-px:x;py=k?2*y-py:y}x=ox+n();y=oy+n();out.push(['QuadTo',[px,py,x,y]])}
  else if(u=='A'){const rx=n(),ry=n(),rot=n();let f=[];while(f.length<2){const q=T[i++]||'0';if(/^[01]./.test(q)){f.push(+q[0]);T[--i]=q.slice(1)}else f.push(+q)}const x0=x,y0=y;x=ox+n();y=oy+n();for(const q of AOSP.arcEnd(x0,y0,rx,ry,rot,f[0],f[1],x,y))out.push(q)}else i++;
  last=u}return out};
(()=>{const N=AOSP.NIMPL;N['android.graphics.Path.nApproximate']=a=>{const P=AOSP.pathCmds(a[0]).flatMap(c=>c[0]=='Svg'?AOSP.svgCmds(c[1][0]):[c]);const pts=[];let cx=0,cy=0;if(P.length&&P[0][0]!='MoveTo')pts.push([0,0]);
 for(const[k,v]of P){if(k=='MoveTo'){cx=v[0];cy=v[1];pts.push([cx,cy])}else if(k=='LineTo'){cx=v[0];cy=v[1];pts.push([cx,cy])}
  else if(k=='CubicTo'||k=='QuadTo'){const q=k=='QuadTo';const x0=cx,y0=cy;for(let i=1;i<=64;i++){const t=i/64,u=1-t;let x,y;
   if(q){x=u*u*x0+2*u*t*v[0]+t*t*v[2];y=u*u*y0+2*u*t*v[1]+t*t*v[3]}else{x=u*u*u*x0+3*u*u*t*v[0]+3*u*t*t*v[2]+t*t*t*v[4];y=u*u*u*y0+3*u*u*t*v[1]+3*u*t*t*v[3]+t*t*t*v[5]}pts.push([x,y])}cx=q?v[2]:v[4];cy=q?v[3]:v[5]}}
 if(!pts.length)pts.push([0,0]);let len=0;const d=[0];for(let i=1;i<pts.length;i++){len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);d.push(len)}
 const r=[];r.$t='F';pts.forEach((p,i)=>r.push(len?d[i]/len:0,p[0],p[1]));return r}})();
// ---- Typeface: ארבעה סגנונות בסיסיים (רגיל, מודגש, נטוי, מודגש-נטוי) בגופן של הדף ----
(()=>{const N=AOSP.NIMPL,T='android.graphics.Typeface.';const TF=new Map();let tfh=90000n;AOSP.TF=TF;
const mk=(style,weight)=>{const h=(tfh+=8n);TF.set(h,{style,weight:weight||(style&1?700:400)});return h};
N[T+'nativeGetStyle']=a=>(TF.get(a[0])||{style:0}).style;N[T+'nativeGetWeight']=a=>(TF.get(a[0])||{weight:400}).weight;
N[T+'nativeCreateFromTypeface']=a=>mk(a[1]);N[T+'nativeCreateFromTypefaceWithExactStyle']=a=>mk(a[2]?2:0|(a[1]>=600?1:0),a[1]);
N[T+'nativeCreateWeightAlias']=a=>mk(a[1]>=600?1:0,a[1]);N[T+'nativeGetReleaseFunc']=()=>1n;N[T+'nativeSetDefault']=()=>{};
// בעת העלייה: יוצרים את גופני ברירת המחדל שבאנדרואיד נטענים מקובצי המערכת
AOSP.initTypeface=()=>{const cn='Landroid/graphics/Typeface;';vm.clinit(cn);const S=vm.S[cn];if(S.sDefaults&&S.sDefaults[0])return;
 const t=[0,1,2,3].map(s=>AOSP.NW(cn,'(J)',[mk(s)]));const arr=t.slice();arr.$t=cn;S.sDefaults=arr;
 S.DEFAULT=S.SANS_SERIF=S.sDefaultTypeface=t[0];S.DEFAULT_BOLD=t[1];S.SERIF=AOSP.NW(cn,'(J)',[mk(0)]);S.MONOSPACE=AOSP.NW(cn,'(J)',[mk(0)])};
// הדגשה לפי הגופן שנבחר לצבע
const P='android.graphics.Paint.';const prev=N[P+'nSetTypeface'];N[P+'nSetTypeface']=a=>{prev(a);const f=TF.get(a[1]);AOSP.paint(a[0]).bold=!!(f&&(f.style&1||f.weight>=600));AOSP.paint(a[0]).italic=!!(f&&f.style&2)};
// ---- שעון הפריימים: Choreographer המקורי מבקש "פריים הבא", והדפדפן עונה בקצב הציור שלו ----
const DR='android.view.DisplayEventReceiver.',RX=new Map();let rxh=110000n,frameNo=0;
N[DR+'nativeInit']=a=>{const h=(rxh+=8n);RX.set(h,{ref:a[0],on:false});return h};N[DR+'nativeGetDisplayEventReceiverFinalizer']=()=>1n;
N[DR+'nativeScheduleVsync']=a=>{const o=RX.get(a[0]);if(!o||o.on)return;o.on=true;const m=vm;requestAnimationFrame(()=>{o.on=false;if(vm!==m)return;const r=o.ref.get();if(!r)return;
 vm.safe(()=>{const ms=LIB['Landroid/os/SystemClock;'].uptimeMillis(),ns=BigInt(ms)*1000000n,id=BigInt(++frameNo),e=r.f.mVsyncEventData;
  if(e){e.f.frameInterval=16666667n;e.f.frameTimelinesLength=1;e.f.preferredFrameTimelineIndex=0;const t=e.f.frameTimelines[0].f;t.vsyncId=id;t.expectedPresentationTime=ns+33000000n;t.deadline=ns+16000000n}
  if(!('mTimestampNanos'in r.f)&&!('this$0'in r.f))return AOSP.CM(r,'dispatchVsync(JJI)V',[ns,0n,frameNo]);
  // הדרך הקצרה: אותו קוד שהודעת הפריים מריצה באנדרואיד, בלי המתנה נוספת בתור ההודעות
  const c=r.f.this$0;if(c.f.mFrameIntervalNanos>1000000000n)c.f.mFrameIntervalNanos=16666667n;if(c.f.mLastFrameTimeNanos>ns)c.f.mLastFrameTimeNanos=ns-1n;
  r.f.mHavePendingVsync=false;r.f.mTimestampNanos=ns;r.f.mFrame=frameNo;if(e)r.f.mLastVsyncEventData=e;AOSP.CM(r,'run()V')});
 for(const h of AOSP.hosts||[])h.kick(true)})};
})();
