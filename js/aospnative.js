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
N[G+'Paint.nSetAlpha']=a=>{const s=st(a[0]);s.Alpha=a[1]&255;s.Color=(s.Color&0xffffff)|(s.Alpha<<24)};
N[G+'Paint.nSetFakeBoldText']=a=>{st(a[0]).bold=!!a[1]};
N[G+'Paint.nSetTypeface']=a=>{st(a[0]).Typeface=a[1]};
const font=s=>(s.bold?'bold ':'')+s.TextSize+'px Rubik, Heebo, sans-serif';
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
// ---- Canvas: כל ידית מצביעה על משטח ציור של הדפדפן ----
const CV=new Map();let ch=9000n;
N[G+'Canvas.nInitRaster']=()=>{const h=(ch+=8n);CV.set(h,{ctx:null,n:1});return h};
N[G+'Canvas.nGetNativeFinalizer']=()=>1n;
const cv=h=>CV.get(h)||{ctx:mc,n:1};
// קנבס אמיתי של אנדרואיד שמצייר לתוך אלמנט canvas של הדפדפן
AOSP.canvasOn=el=>{const c=AOSP.NW('Landroid/graphics/Canvas;','()',[]);const s=CV.get(c.f.mNativeCanvasWrapper);s.ctx=el.getContext('2d');s.el=el;return c};
const rgba=c=>'rgba('+((c>>16)&255)+','+((c>>8)&255)+','+(c&255)+','+(((c>>>24)&255)/255)+')';
const use=(x,ph)=>{const s=st(ph);x.fillStyle=x.strokeStyle=rgba(s.Color);x.lineWidth=Math.max(1,s.StrokeWidth||0);return s};
const paintIt=(x,s)=>{if(s.Style==1)x.stroke();else{x.fill();if(s.Style==2)x.stroke()}};
N[G+'Canvas.nGetWidth']=a=>{const s=cv(a[0]);return s.el?s.el.width:0};N[G+'Canvas.nGetHeight']=a=>{const s=cv(a[0]);return s.el?s.el.height:0};
N[G+'Canvas.nSave']=a=>{const s=cv(a[0]);s.ctx.save();return s.n++};
N[G+'Canvas.nSaveLayer']=N[G+'Canvas.nSaveLayerAlpha']=N[G+'Canvas.nSaveUnclippedLayer']=a=>{const s=cv(a[0]);s.ctx.save();return s.n++};
N[G+'Canvas.nRestore']=a=>{const s=cv(a[0]);if(s.n>1){s.ctx.restore();s.n--}return true};
N[G+'Canvas.nRestoreToCount']=a=>{const s=cv(a[0]);while(s.n>Math.max(1,a[1])){s.ctx.restore();s.n--}};
N[G+'Canvas.nGetSaveCount']=a=>cv(a[0]).n;
N[G+'Canvas.nTranslate']=a=>cv(a[0]).ctx.translate(a[1],a[2]);N[G+'Canvas.nScale']=a=>cv(a[0]).ctx.scale(a[1],a[2]);
N[G+'Canvas.nRotate']=a=>cv(a[0]).ctx.rotate(a[1]*Math.PI/180);N[G+'Canvas.nSkew']=a=>cv(a[0]).ctx.transform(1,a[2],a[1],1,0,0);
N[G+'Canvas.nClipRect']=a=>{const x=cv(a[0]).ctx;x.beginPath();x.rect(a[1],a[2],a[3]-a[1],a[4]-a[2]);x.clip();return true};
N[G+'Canvas.nQuickReject']=()=>false;N[G+'Canvas.nIsOpaque']=()=>false;
N[G+'Canvas.nGetClipBounds']=a=>{const s=cv(a[0]),r=a[1];if(r&&r.f){r.f.left=0;r.f.top=0;r.f.right=s.el?s.el.width:0;r.f.bottom=s.el?s.el.height:0}return true};
const B=G+'BaseCanvas.';
N[B+'nDrawColor(JII)V']=a=>{const s=cv(a[0]),x=s.ctx;x.save();x.setTransform(1,0,0,1,0,0);x.fillStyle=rgba(a[1]);x.fillRect(0,0,s.el.width,s.el.height);x.restore()};
N[B+'nDrawRect']=a=>{const x=cv(a[0]).ctx,s=use(x,a[5]);x.beginPath();x.rect(a[1],a[2],a[3]-a[1],a[4]-a[2]);paintIt(x,s)};
N[B+'nDrawRoundRect']=a=>{const x=cv(a[0]).ctx,s=use(x,a[7]);x.beginPath();x.roundRect(a[1],a[2],a[3]-a[1],a[4]-a[2],[a[5]]);paintIt(x,s)};
N[B+'nDrawCircle']=a=>{const x=cv(a[0]).ctx,s=use(x,a[4]);x.beginPath();x.arc(a[1],a[2],a[3],0,7);paintIt(x,s)};
N[B+'nDrawOval']=a=>{const x=cv(a[0]).ctx,s=use(x,a[5]);x.beginPath();x.ellipse((a[1]+a[3])/2,(a[2]+a[4])/2,(a[3]-a[1])/2,(a[4]-a[2])/2,0,0,7);paintIt(x,s)};
N[B+'nDrawLine']=a=>{const x=cv(a[0]).ctx;use(x,a[5]);x.beginPath();x.moveTo(a[1],a[2]);x.lineTo(a[3],a[4]);x.stroke()};
const text=(h,t,px,py,rtl,ph)=>{const x=cv(h).ctx,s=use(x,ph);x.font=font(s);x.textBaseline='alphabetic';x.direction=rtl?'rtl':'ltr';x.textAlign='left';
 const w=W(s,t);if(s.TextAlign==1)px-=w/2;else if(s.TextAlign==2)px-=w;AOSP.drawn=(AOSP.drawn||0)+1;x.fillText(t,px,py)};
// (canvas, char[], index, count, x, y, flags, paint) / (canvas, String, start, end, x, y, flags, paint)
N[B+'nDrawText']=a=>text(a[0],Array.isArray(a[1])?sub(a[1],a[2],a[3]):S(a[1]).slice(a[2],a[3]),a[4],a[5],false,a[7]);
// (canvas, String, start, end, ctxStart, ctxEnd, x, y, isRtl, paint) / (canvas, char[], index, count, ctxIndex, ctxCount, x, y, isRtl, paint, measured)
N[B+'nDrawTextRun']=a=>text(a[0],Array.isArray(a[1])?sub(a[1],a[2],a[3]):S(a[1]).slice(a[2],a[3]),a[6],a[7],!!a[8],a[9]);
})();
