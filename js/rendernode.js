// שכבות ציור של אנדרואיד (RenderNode) כרשימת פקודות מוקלטת.
// קומפוז מקליט את הציור של כל שכבה פעם אחת, ובכל פריים מצייר את השכבה במקום שלה עם הזזה, שקיפות, הגדלה, סיבוב וחיתוך.
{
 // הקלטה של פקודות canvas של הדפדפן (כולל מאפיינים כמו fillStyle) והשמעה שלהן אחר כך
 const MCTX=()=>measCtx();
 const recorder=(ops,w,h)=>{const fake={width:w,height:h};const state={};
  return new Proxy({},{get(t,k){if(k==='canvas')return fake;if(k==='$ops')return ops;
    if(k==='measureText')return s=>{const x=MCTX();x.font=state.font||'10px sans-serif';return x.measureText(s)};
    if(k==='createLinearGradient'||k==='createRadialGradient'||k==='createPattern'||k==='createConicGradient')return(...a)=>MCTX()[k](...a);
    if(k==='getTransform')return()=>new DOMMatrix();if(k==='isPointInPath'||k==='isPointInStroke')return()=>false;
    if(k==='getLineDash')return()=>state.dash||[];
    if(k in state)return state[k];
    if(typeof CanvasRenderingContext2D.prototype[k]==='function')return(...a)=>{if(k==='setLineDash')state.dash=a[0];ops.push([0,k,a])};
    return undefined},
   set(t,k,v){state[k]=v;ops.push([1,k,v]);return true}})};
 // השמעה: setTransform מוקלט יחסית למטריצה של נקודת ההתחלה
 const play=(ctx,ops)=>{const base=ctx.getTransform();for(const o of ops){if(o[0]===1){try{ctx[o[1]]=o[2]}catch(e){}continue}
   if(o[0]===2){o[1](ctx);continue}
   if(o[1]==='setTransform'){const a=o[2];const m=a.length==1?new DOMMatrix([a[0].a,a[0].b,a[0].c,a[0].d,a[0].e,a[0].f]):new DOMMatrix(a);const dpr=window.devicePixelRatio||1;
    // CanvasL.setMatrix מוסיף dpr בעצמו; כאן מבטלים אותו ומחברים לבסיס
    const r=base.multiply(new DOMMatrix([1/dpr,0,0,1/dpr,0,0]).multiply(m));ctx.setTransform(r);continue}
   if(o[1]==='resetTransform'){ctx.setTransform(base);continue}
   try{ctx[o[1]](...o[2])}catch(e){}}};
 class RecCanvas extends CanvasL{}
 RecCanvas.prototype.isHardwareAccelerated=function(){return true};
 // Outline אמיתי (צורה לחיתוך ולצל)
 class OutlineL extends JObject{$init(o){this.k=0;this.r=0;this.a=1;this.rect=null;this.path=null;if(o&&o.k!=null)Object.assign(this,o)}
  setRect(l,t,r,b){if(typeof l=='object')[l,t,r,b]=[l.left,l.top,l.right,l.bottom];this.k=1;this.rect=[l,t,r,b];this.r=0}
  setRoundRect(l,t,r,b,rad){if(typeof l=='object'){rad=t;[l,t,r,b]=[l.left,l.top,l.right,l.bottom]}this.k=1;this.rect=[l,t,r,b];this.r=rad}
  setOval(l,t,r,b){if(typeof l=='object')[l,t,r,b]=[l.left,l.top,l.right,l.bottom];this.k=2;this.rect=[l,t,r,b]}
  setPath(p){this.k=3;this.path=p}setConvexPath(p){this.setPath(p)}setEmpty(){this.k=0}isEmpty(){return this.k==0}setAlpha(a){this.a=a}getAlpha(){return this.a}getRadius(){return this.r}canClip(){return this.k!=0}
  getRect(r){if(this.k!=1||!r)return false;r.$init(...this.rect.map(Math.round));return true}set(o){Object.assign(this,o)}offset(dx,dy){if(this.rect)this.rect=[this.rect[0]+dx,this.rect[1]+dy,this.rect[2]+dx,this.rect[3]+dy]}
  clip(ctx){if(this.k==0)return;ctx.beginPath();const[l,t,r,b]=this.rect||[0,0,0,0];if(this.k==1){if(this.r>0&&ctx.roundRect)ctx.roundRect(l,t,r-l,b-t,this.r);else ctx.rect(l,t,r-l,b-t)}else if(this.k==2)ctx.ellipse((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,0,0,Math.PI*2);else if(this.path&&this.path.trace)this.path.trace(ctx);ctx.clip()}}
 def('android.graphics.Outline',OutlineL);
 let RNID=0;
 class RenderNodeL extends JObject{
  $init(name){this.id=++RNID;this.l=this.t=this.r=this.b=0;this.tx=this.ty=this.tz=0;this.sx=this.sy=1;this.rot=this.rx=this.ry=0;this.px=this.py=null;this.al=1;this.clipB=true;this.clipO=false;this.outline=null;this.ops=null;this.rec=null;this.el=0;this.clipRect=null}
  beginRecording(w,h){if(w==null){w=this.r-this.l;h=this.b-this.t}const ops=[];this.rec=ops;const c=new RecCanvas();c.attach(recorder(ops,w,h),w,h);c.$node=this;return c}
  endRecording(){this.ops=this.rec||[];this.rec=null}hasDisplayList(){return!!this.ops}discardDisplayList(){this.ops=null}
  setPosition(l,t,r,b){if(typeof l=='object')[l,t,r,b]=[l.left,l.top,l.right,l.bottom];const ch=l!=this.l||t!=this.t||r!=this.r||b!=this.b;this.l=l;this.t=t;this.r=r;this.b=b;return ch}
  offsetLeftAndRight(d){this.l+=d;this.r+=d;return true}offsetTopAndBottom(d){this.t+=d;this.b+=d;return true}
  getLeft(){return this.l}getTop(){return this.t}getRight(){return this.r}getBottom(){return this.b}getWidth(){return this.r-this.l}getHeight(){return this.b-this.t}
  setTranslationX(v){this.tx=v;return true}setTranslationY(v){this.ty=v;return true}setTranslationZ(v){this.tz=v;return true}getTranslationX(){return this.tx}getTranslationY(){return this.ty}getTranslationZ(){return this.tz}
  setScaleX(v){this.sx=v;return true}setScaleY(v){this.sy=v;return true}getScaleX(){return this.sx}getScaleY(){return this.sy}
  setRotationZ(v){this.rot=v;return true}setRotationX(v){this.rx=v;return true}setRotationY(v){this.ry=v;return true}getRotationZ(){return this.rot}getRotationX(){return this.rx}getRotationY(){return this.ry}
  setPivotX(v){this.px=v;return true}setPivotY(v){this.py=v;return true}resetPivot(){this.px=this.py=null;return true}getPivotX(){return this.px??(this.r-this.l)/2}getPivotY(){return this.py??(this.b-this.t)/2}isPivotExplicitlySet(){return this.px!=null}
  setAlpha(a){this.al=a;return true}getAlpha(){return this.al}setElevation(e){this.el=e;return true}getElevation(){return this.el}
  setClipToBounds(b){this.clipB=!!b;return true}getClipToBounds(){return this.clipB}setClipToOutline(b){this.clipO=!!b;return true}getClipToOutline(){return this.clipO}
  setOutline(o){this.outline=o?new OutlineL():null;if(o&&this.outline)this.outline.$init(o.$b||o);return true}hasShadow(){return false}
  setClipRect(r){this.clipRect=r?[r.left,r.top,r.right,r.bottom]:null;return true}
  setHasOverlappingRendering(){return true}hasOverlappingRendering(){return true}setUseCompositingLayer(){return true}getUseCompositingLayer(){return false}setRenderEffect(){return true}setCameraDistance(){return true}getCameraDistance(){return 0}
  setAmbientShadowColor(){return true}setSpotShadowColor(){return true}getAmbientShadowColor(){return 0xff000000|0}getSpotShadowColor(){return 0xff000000|0}setForceDarkAllowed(){return true}setProjectBackwards(){return true}setProjectionReceiver(){return true}
  getUniqueId(){return this.id}computeApproximateMemoryUsage(){return 0}hasIdentityMatrix(){return!this.tx&&!this.ty&&this.sx==1&&this.sy==1&&!this.rot}
  matrix(){const px=this.getPivotX(),py=this.getPivotY();let m=new DOMMatrix().translate(this.tx,this.ty);if(this.rot||this.sx!=1||this.sy!=1)m=m.translate(px,py).rotate(this.rot).scale(this.sx,this.sy).translate(-px,-py);return m}
  getMatrix(mm){if(mm&&mm.m){const m=this.matrix();mm.m=[m.a,m.b,m.c,m.d,m.e,m.f]}}getInverseMatrix(mm){if(mm&&mm.m){const m=this.matrix().inverse();mm.m=[m.a,m.b,m.c,m.d,m.e,m.f]}}
  // ציור השכבה על canvas אמיתי
  drawOn(ctx){if(!this.ops||this.al<=0)return;ctx.save();ctx.translate(this.l,this.t);const m=this.matrix();ctx.transform(m.a,m.b,m.c,m.d,m.e,m.f);if(this.al<1)ctx.globalAlpha*=this.al;
   if(this.clipB){ctx.beginPath();ctx.rect(0,0,this.r-this.l,this.b-this.t);ctx.clip()}if(this.clipRect){const[l,t,r,b]=this.clipRect;ctx.beginPath();ctx.rect(l,t,r-l,b-t);ctx.clip()}
   if(this.clipO&&this.outline)this.outline.clip(ctx);play(ctx,this.ops);ctx.restore()}
 }
 def('android.graphics.RenderNode',RenderNodeL);def('android.graphics.RecordingCanvas',RecCanvas);
 // ציור שכבה: על canvas אמיתי מציירים מיד; בתוך הקלטה שומרים פקודה שתצייר את השכבה בזמן ההשמעה (כך עדכונים בשכבה מתעדכנים)
 CanvasL.prototype.drawRenderNode=function(n){n=n&&(n.$b||n);if(!n||!n.drawOn)return;const ops=this.ctx&&this.ctx.$ops;if(ops)ops.push([2,c=>n.drawOn(c)]);else n.drawOn(this.ctx)};
 CanvasL.prototype.isHardwareAccelerated=function(){return true};
 CanvasL.prototype.enableZ=function(){};CanvasL.prototype.disableZ=function(){};CanvasL.prototype.insertReorderBarrier=function(){};CanvasL.prototype.insertInorderBarrier=function(){};
 // Picture: הקלטה זהה, לציור חוזר
 class PictureL extends JObject{$init(){this.ops=null;this.w=0;this.h=0}beginRecording(w,h){this.w=w;this.h=h;const ops=[];this.ops=ops;const c=new RecCanvas();c.attach(recorder(ops,w,h),w,h);return c}endRecording(){}getWidth(){return this.w}getHeight(){return this.h}requiresHardwareAcceleration(){return false}draw(c){const cv=c.$b||c;const ops=cv.ctx&&cv.ctx.$ops;if(ops)ops.push([2,x=>play(x,this.ops||[])]);else play(cv.ctx,this.ops||[])}}
 def('android.graphics.Picture',PictureL);
 CanvasL.prototype.drawPicture=function(p,r){p=p&&(p.$b||p);if(p&&p.draw)p.draw(this)};
}
// ה-enums של Paint כ-enums אמיתיים: values(), ordinal(), name() (קומפוז ממיר ביניהם דרך טבלאות)
{const fix=(E,cls,names)=>{names.forEach((k,i)=>{const e=E[k];Object.assign(e,{$cn:cls,o:i,n:k,ordinal:()=>i,name:()=>k,toString:()=>k,hashCode:()=>i+1,compareTo:x=>i-(x.o??x.$n),equals:x=>x===e})});
  E.values=()=>{const a=names.map(k=>E[k]);a.$t=cls;return a};E.valueOf=n=>E[txt(n)]};
 fix(PSTYLE,'Landroid/graphics/Paint$Style;',['FILL','STROKE','FILL_AND_STROKE']);fix(PALIGN,'Landroid/graphics/Paint$Align;',['LEFT','CENTER','RIGHT']);
 fix(PCAP,'Landroid/graphics/Paint$Cap;',['BUTT','ROUND','SQUARE']);fix(PJOIN,'Landroid/graphics/Paint$Join;',['MITER','ROUND','BEVEL']);
 const P=PaintL.prototype;
 P.getStrokeCap=function(){return PCAP[['BUTT','ROUND','SQUARE'][this.cap|0]]};P.getStrokeJoin=function(){return PJOIN[['MITER','ROUND','BEVEL'][this.join|0]]};
 P.isFilterBitmap=function(){return true};P.isDither=function(){return false};P.getStrokeMiter=function(){return 4};P.getXfermode=function(){return this.xfer||null};P.getColorFilter=function(){return this.cf||null};P.getPathEffect=function(){return this.dash||null};P.getMaskFilter=function(){return null};P.getBlendMode=function(){return null};P.getShadowLayerRadius=function(){return this.shadow?this.shadow[0]:0};
 P.setColor=(o=>function(c){if(typeof c=='bigint'||(typeof c=='number'&&!Number.isInteger(c))){/* Color long */const v=BigInt.asUintN(64,BigInt(Math.trunc(Number(c))));c=Number(v>>32n)|0}return o.call(this,c)})(P.setColor);
 // ColorSpace: רק sRGB
 const SRGB={$cn:'Landroid/graphics/ColorSpace$Rgb;',getId:()=>0,getName:()=>'sRGB IEC61966-2.1',isSrgb:()=>true,getModel:()=>({name:()=>'RGB'}),getComponentCount:()=>3,isWideGamut:()=>false,toString:()=>'sRGB'};
 const NAMES=['SRGB','LINEAR_SRGB','EXTENDED_SRGB','LINEAR_EXTENDED_SRGB','BT709','BT2020','DCI_P3','DISPLAY_P3','NTSC_1953','SMPTE_C','ADOBE_RGB','PRO_PHOTO_RGB','ACES','ACESCG','CIE_XYZ','CIE_LAB','BT2020_HLG','BT2020_PQ','OK_LAB'];
 const NM={};NAMES.forEach((k,i)=>NM[k]={$cn:'Landroid/graphics/ColorSpace$Named;',o:i,n:k,ordinal:()=>i,name:()=>k,toString:()=>k});NM.values=()=>{const a=NAMES.map(k=>NM[k]);a.$t='Landroid/graphics/ColorSpace$Named;';return a};
 def('android.graphics.ColorSpace$Named',NM);def(['android.graphics.ColorSpace','android.graphics.ColorSpace$Rgb'],Object.assign(class extends JObject{},{get:()=>SRGB,match:()=>SRGB,connect:()=>({transform:a=>a})}));
}
// מצבי מיזוג (BlendMode / PorterDuff) ופילטר צבע לתמונות (צביעת סמלים)
{const MAP={CLEAR:'destination-out',SRC:'copy',SRC_OVER:'source-over',DST_OVER:'destination-over',SRC_IN:'source-in',DST_IN:'destination-in',SRC_OUT:'source-out',DST_OUT:'destination-out',SRC_ATOP:'source-atop',DST_ATOP:'destination-atop',XOR:'xor',PLUS:'lighter',ADD:'lighter',MODULATE:'multiply',MULTIPLY:'multiply',SCREEN:'screen',OVERLAY:'overlay',DARKEN:'darken',LIGHTEN:'lighten',COLOR_DODGE:'color-dodge',COLOR_BURN:'color-burn',HARD_LIGHT:'hard-light',SOFT_LIGHT:'soft-light',DIFFERENCE:'difference',EXCLUSION:'exclusion',HUE:'hue',SATURATION:'saturation',COLOR:'color',LUMINOSITY:'luminosity'};
 const nameOf=m=>{if(m==null)return null;if(typeof m=='string')return m;if(m.n)return m.n;if(typeof m.name=='function')try{return txt(m.name())}catch(e){}if(m.mode!=null)return nameOf(m.mode);if(m.$app)return nameOf(m.$app);if(m.$c)try{return txt(vm.call(m,'name',[]))}catch(e){}return null};
 const P=PaintL.prototype,oa=P.apply;
 P.setBlendMode=function(b){this.blend=nameOf(b)};P.getBlendMode=function(){return this.blend?(LIB['Landroid/graphics/BlendMode;']||{})[this.blend]||null:null};
 P.setXfermode=function(x){this.xfer=x;this.blend=x?nameOf(x.mode??x.a?.[0]??x):null;return x};
 P.apply=function(x){const r=oa.apply(this,arguments);x.globalCompositeOperation=(this.blend&&MAP[this.blend])||'source-over';return r};
 // PorterDuffXfermode(mode) / ColorFilter(color, mode)
 def('android.graphics.PorterDuffXfermode',class extends JObject{$init(m){this.mode=m}});
 def(['android.graphics.PorterDuffColorFilter','android.graphics.BlendModeColorFilter','android.graphics.LightingColorFilter'],class extends JObject{$init(c,m){this.color=c;this.mode=nameOf(m)||'SRC_IN'}getColor(){return this.color}getMode(){return null}});
 const PDM={};['CLEAR','SRC','DST','SRC_OVER','DST_OVER','SRC_IN','DST_IN','SRC_OUT','DST_OUT','SRC_ATOP','DST_ATOP','XOR','DARKEN','LIGHTEN','MULTIPLY','SCREEN','ADD','OVERLAY'].forEach((k,i)=>PDM[k]={$cn:'Landroid/graphics/PorterDuff$Mode;',n:k,o:i,name:()=>k,ordinal:()=>i,toString:()=>k});PDM.values=()=>{const a=Object.keys(PDM).filter(k=>PDM[k].n).map(k=>PDM[k]);a.$t='Landroid/graphics/PorterDuff$Mode;';return a};
 def('android.graphics.PorterDuff$Mode',PDM);
 const BM={};Object.keys(MAP).concat(['DST','MODULATE']).forEach((k,i)=>{if(!BM[k])BM[k]={$cn:'Landroid/graphics/BlendMode;',n:k,o:i,name:()=>k,ordinal:()=>i,toString:()=>k}});BM.values=()=>{const a=Object.values(BM).filter(v=>v&&v.n);a.$t='Landroid/graphics/BlendMode;';return a};
 def('android.graphics.BlendMode',BM);
 // ציור תמונה עם פילטר צבע: צובעים את הצורה של התמונה
 const od=CanvasL.prototype.drawImg;
 CanvasL.prototype.drawImg=function(b,x0,y0,w,h,p,src){const cf=p&&p.cf&&(p.cf.$b||p.cf);
  if(!cf||cf.color==null||!b.ready()){if(p&&p.blend&&MAP[p.blend]){const x=this.ctx;x.save();x.globalCompositeOperation=MAP[p.blend];od.call(this,b,x0,y0,w,h,p,src);x.restore();return}return od.call(this,b,x0,y0,w,h,p,src)}
  const W=Math.max(1,Math.ceil(Math.abs(w))),H=Math.max(1,Math.ceil(Math.abs(h)));const t=document.createElement('canvas');t.width=W;t.height=H;const tx=t.getContext('2d');const s=b.src();
  if(src)tx.drawImage(s,...src.map((v,i)=>v*(i%2?b.sy:b.sx)),0,0,W,H);else tx.drawImage(s,0,0,W,H);
  tx.globalCompositeOperation=MAP[cf.mode]||'source-in';tx.fillStyle=colorCss(cf.color);tx.fillRect(0,0,W,H);
  const x=this.ctx;x.save();x.globalAlpha=p?((p.c>>>24)&255)/255:1;if(p&&p.blend&&MAP[p.blend])x.globalCompositeOperation=MAP[p.blend];x.drawImage(t,x0,y0,w,h);x.restore()};
}
