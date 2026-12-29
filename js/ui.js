// מערכת התצוגה: רכיבי אנדרואיד (View/TextView/LinearLayout...) שמצוירים כ-HTML/CSS אמיתי
const MATCH=-1,WRAP=-2;
const G={LEFT:3,RIGHT:5,TOP:48,BOTTOM:80,CENTER:17,CENTER_VERTICAL:16,CENTER_HORIZONTAL:1,START:0x800003,END:0x800005,FILL:0x77,FILL_HORIZONTAL:7,FILL_VERTICAL:0x70,NO_GRAVITY:0,AXIS_PULL_BEFORE:2,RELATIVE_LAYOUT_DIRECTION:0x800000,DISPLAY_CLIP_VERTICAL:0x10000000};
const isRtl=()=>!!(host&&host.rtl);
// כוח משיכה אופקי → start/center/end לוגי (ב-CSS עם direction)
function hg(g){if(!g)return null;const h=g&7,rel=g&0x800000;if(h==1)return'center';if(h==7)return'stretch';if(h==3)return rel||!isRtl()?'flex-start':'flex-end';if(h==5)return rel||!isRtl()?'flex-end':'flex-start';return null}
function vg(g){if(!g)return null;const v=g&0x70;if(v==0x10)return'center';if(v==0x70)return'stretch';if(v==0x30)return'flex-start';if(v==0x50)return'flex-end';return null}
const px=n=>n==null?'':(Math.round(n*100)/100)+'px';
let RS=null; // Res של האפליקציה
// ---------- מאפייני XML ----------
const ATTR_ID={0x01010095:'textSize',0x01010096:'typeface',0x01010097:'textStyle',0x01010098:'textColor',0x0101009a:'textColorHint',0x010100af:'gravity',0x010100d0:'id',0x010100d4:'background',0x010100d5:'padding',0x010100d6:'paddingLeft',0x010100d7:'paddingTop',0x010100d8:'paddingRight',0x010100d9:'paddingBottom',0x010100dc:'visibility',
 0x010100f4:'layout_width',0x010100f5:'layout_height',0x010100f6:'layout_margin',0x010100f7:'layout_marginLeft',0x010100f8:'layout_marginTop',0x010100f9:'layout_marginRight',0x010100fa:'layout_marginBottom',0x0101013f:'minWidth',0x01010140:'minHeight',0x0101014f:'text',0x01010150:'hint',0x0101015d:'singleLine',0x010100b3:'layout_gravity',0x010100c4:'orientation',
 0x01010181:'layout_weight',0x01010119:'src',0x0101011d:'scaleType',0x0101038c:'textAllCaps',0x010103ac:'fontFamily',0x01010440:'elevation',0x010103b3:'paddingStart',0x010103b4:'paddingEnd',0x010103b5:'layout_marginStart',0x010103b6:'layout_marginEnd',0x01010217:'lineSpacingExtra',0x01010153:'maxLines',0x01010154:'lines',0x010100ab:'ellipsize',0x01010220:'inputType',
 0x01010034:'textAppearance',0x01010121:'tint',0x0101031f:'alpha',0x010100e5:'clickable',0x0101026f:'onClick',0x01010109:'foreground',0x01010155:'height',0x01010159:'width',0x0101016e:'drawableTop',0x0101016f:'drawableBottom',0x01010170:'drawableLeft',0x01010171:'drawableRight',0x01010392:'drawableStart',0x01010393:'drawableEnd',0x01010171:'drawableRight',0x0101016d:'drawablePadding',
 0x01010036:'textColorPrimary',0x0101003f:'textColorPrimaryInverse',0x01010433:'colorPrimary',0x01010435:'colorAccent',0x01010434:'colorPrimaryDark',0x01010054:'windowBackground',0x010101e5:'textAlignment',0x010103b2:'layoutDirection',0x01010001:'label',0x01010002:'icon',0x01010003:'name',0x010101a5:'backgroundTint',0x01010218:'lineSpacingMultiplier',0x01010424:'letterSpacing',
 0x010100ac:'checked',0x0101021f:'button',0x01010136:'max',0x01010137:'progress',0x0101007f:'divider',0x01010129:'dividerHeight',0x01010224:'numColumns',0x0101011f:'adjustViewBounds',0x010100da:'focusable',0x010100e4:'longClickable',0x01010273:'contentDescription',0x010100eb:'fadeScrollbars',0x010100ee:'scrollbars',0x0101000e:'enabled',0x01010014:'textColorSecondary'};
// קריאת מאפיין: קודם מהאלמנט, אחר כך מה-style ומ-textAppearance
class XAttrs{
 constructor(el){
  this.el=el;this.a={};
  const merge=(bag)=>{for(const k in bag){const n=ATTR_ID[k]||((RS.name(+k)||'').replace(/^attr\//,''));if(n&&!(n in this.a))this.a[n]=bag[k]}};
  for(const k in el.attrs)this.a[k]=el.attrs[k];
  const st=el.attrs.style;if(st){const v=RS.val(st);if(v&&v.t=='bag')merge(RS.bagAll(v.id))}
  const ta=this.a.textAppearance;if(ta){const v=RS.val(ta);if(v&&v.t=='bag')merge(RS.bagAll(v.id))}
 }
 has(n){return n in this.a}
 raw(n){return this.a[n]}
 str(n){return this.a[n]?RS.str(this.a[n]):null}
 dim(n){return this.a[n]?RS.dim(this.a[n]):null}
 color(n){return this.a[n]?RS.color(this.a[n]):null}
 int(n,d=0){return this.a[n]?RS.int(this.a[n],d):d}
 bool(n,d=false){return this.a[n]?RS.bool(this.a[n],d):d}
 ref(n){const t=this.a[n];if(!t)return 0;if(t.t==1)return t.d;if(t.t==2){const x=RS.themeMap[t.d];return x&&x.t==1?x.d:0}return 0}
 size(n){const t=this.a[n];if(!t)return null;const x=RS.val(t);if(!x)return null;if(x.t==0x10||x.t==0x11){const v=x.d|0;return v<0?v:v}if(x.t==3){if(x.s=='match_parent'||x.s=='fill_parent')return MATCH;if(x.s=='wrap_content')return WRAP}return RS.dim(t)}
}
// ---------- Drawable ----------
const imgUrl={};
function resUrl(path){
 if(imgUrl[path])return imgUrl[path];const b=host.P.bytes(path);if(!b)return null;
 const t=/\.png$/i.test(path)?'image/png':/\.jpe?g$/i.test(path)?'image/jpeg':/\.webp$/i.test(path)?'image/webp':/\.gif$/i.test(path)?'image/gif':/\.svg$/i.test(path)?'image/svg+xml':'application/octet-stream';
 return imgUrl[path]=URL.createObjectURL(new Blob([b],{type:t}));
}
const DENS={ldpi:.75,mdpi:1,hdpi:1.5,xhdpi:2,xxhdpi:3,xxxhdpi:4,tvdpi:1.33};
const pathDens=p=>{const m=/-(l|m|h|xh|xxh|xxxh|tv)dpi/.exec(p);return m?DENS[m[1]+'dpi']:1};
// מידות של תמונה מתוך הכותרת שלה (בלי לפענח)
function imgSize(b){
 if(!b)return[0,0];const v=new DataView(b.buffer,b.byteOffset,b.byteLength);
 if(b[0]==0x89&&b[1]==0x50)return[v.getUint32(16),v.getUint32(20)];
 if(b[0]==0xff&&b[1]==0xd8){let p=2;while(p<b.length){if(b[p]!=0xff)break;const m=b[p+1],l=v.getUint16(p+2);if(m>=0xc0&&m<=0xcf&&m!=0xc4&&m!=0xc8&&m!=0xcc)return[v.getUint16(p+7),v.getUint16(p+5)];p+=2+l}}
 if(b[0]==0x52&&b[8]==0x57){const t=String.fromCharCode(b[12],b[13],b[14],b[15]);if(t=='VP8 ')return[v.getUint16(26,true)&0x3fff,v.getUint16(28,true)&0x3fff];if(t=='VP8L'){const x=v.getUint32(21,true);return[(x&0x3fff)+1,((x>>14)&0x3fff)+1]}if(t=='VP8X')return[1+(b[24]|(b[25]<<8)|(b[26]<<16)),1+(b[27]|(b[28]<<8)|(b[29]<<16))]}
 if(b[0]==0x47&&b[1]==0x49)return[v.getUint16(6,true),v.getUint16(8,true)];
 return[0,0];
}
class Drawable extends JObject{
 $init(){this.alpha=255;this.bounds=[0,0,0,0];this.tint=null}
 css(){return{}}            // סגנון CSS לרקע
 url(){return null}         // כתובת תמונה (ל-ImageView)
 w(){return-1}h(){return-1}
 getIntrinsicWidth(){return Math.round(this.w())}getIntrinsicHeight(){return Math.round(this.h())}getMinimumWidth(){return Math.max(0,this.w())}getMinimumHeight(){return Math.max(0,this.h())}
 setBounds(a,b,c,d){this.bounds=a&&a.left!==undefined?[a.left,a.top,a.right,a.bottom]:[a,b,c,d]}getBounds(){const r=new(LIB['Landroid/graphics/Rect;'])();r.$init(...this.bounds);return r}copyBounds(){return this.getBounds()}
 setAlpha(a){this.alpha=a;this.changed()}getAlpha(){return this.alpha}setColorFilter(c,m){if(typeof c=='number')this.tint=c;else if(c&&c.color!=null)this.tint=c.color;this.changed()}clearColorFilter(){this.tint=null;this.changed()}
 setTint(c){this.tint=c;this.changed()}setTintList(l){this.tint=l?l.getDefaultColor():null;this.changed()}setTintMode(){}mutate(){return this}invalidateSelf(){this.changed()}setCallback(){}getCurrent(){return this}setState(){return false}getState(){return[]}isStateful(){return false}setVisible(){return true}isVisible(){return true}
 getConstantState(){const s=this;return{newDrawable:()=>s.copy(),getChangingConfigurations:()=>0}}
 // עותק עצמאי: שינוי צבע בעותק לא משנה את המקור
 copy(){if(this.$app)return this;const n=new this.constructor(),h=n.id;Object.assign(n,this);n.id=h;n.owners=null;n.bounds=this.bounds.slice();if(Array.isArray(this.l))n.l=this.l.map(d=>d&&d.copy?d.copy():d);return n}setDither(){}setFilterBitmap(){}getOpacity(){return-3}jumpToCurrentState(){}setAutoMirrored(){}setLevel(){return true}getLevel(){return 0}
 changed(){if(this.owners)for(const v of this.owners)v.drawableChanged&&v.drawableChanged(this)}
 draw(c){const u=this.url();const[l,t,r,b]=this.bounds;if(u&&c&&c.drawUrl)c.drawUrl(u,l,t,r-l,b-t);else if(c&&c.drawCss)c.drawCss(this,l,t,r-l,b-t)}
 toBitmap(){return null}
}
def(['android.graphics.drawable.Drawable'],Drawable);Drawable.ABSTRACT=true;
const tintFilter=c=>{if(c==null)return'';return''};
class ColorDrawable extends Drawable{$init(c){super.$init();this.c=c|0}css(){return{background:colorCss(this.tint??this.c)}}getColor(){return this.c}setColor(c){this.c=c;this.changed()}draw(cv){if(cv&&cv.ctx){const[l,t,r,b]=this.bounds;cv.ctx.fillStyle=colorCss(this.c);cv.ctx.fillRect(l,t,r-l,b-t)}}}
def('android.graphics.drawable.ColorDrawable',ColorDrawable);
class GradDrawable extends Drawable{
 $init(o,cols){super.$init();this.shape=0;this.r=0;this.radii=null;this.fill=null;this.stroke=null;this.sw=0;this.cols=Array.isArray(cols)?cols:null;this.orient=o&&o.$or||'TOP_BOTTOM';this.gtype=0;this.sz=[-1,-1];this.dash=0}
 setColor(c){if(c&&c.getDefaultColor)c=c.getDefaultColor();this.fill=c;this.cols=null;this.changed()}setColors(a){this.cols=a;this.changed()}setCornerRadius(r){this.r=r;this.radii=null;this.changed()}setCornerRadii(a){this.radii=a;this.changed()}setShape(s){this.shape=s;this.changed()}
 setStroke(w,c,dw){if(c&&c.getDefaultColor)c=c.getDefaultColor();this.sw=w;this.stroke=c;this.dash=dw||0;this.changed()}setSize(w,h){this.sz=[w,h]}setGradientType(t){this.gtype=t}setOrientation(o){this.orient=o.$or||o}setGradientRadius(){}setGradientCenter(){}setUseLevel(){}getColor(){return this.fill!=null?ColorStateListL.valueOf(this.fill):null}
 w(){return this.sz[0]}h(){return this.sz[1]}
 css(){const s={};
  if(this.cols&&this.cols.length){const dir={TOP_BOTTOM:'180deg',BOTTOM_TOP:'0deg',LEFT_RIGHT:'90deg',RIGHT_LEFT:'270deg',TL_BR:'135deg',BR_TL:'315deg',TR_BL:'225deg',BL_TR:'45deg'}[this.orient]||'180deg';
   s.background=this.gtype==1?'radial-gradient(circle,'+this.cols.map(colorCss).join(',')+')':'linear-gradient('+dir+','+this.cols.map(colorCss).join(',')+')'}
  else if(this.fill!=null)s.background=colorCss(this.tint??this.fill);else s.background='transparent';
  if(this.shape==1)s.borderRadius='50%';else if(this.radii)s.borderRadius=[0,2,4,6].map(i=>px(this.radii[i])).join(' ');else if(this.r)s.borderRadius=px(this.r);
  if(this.stroke!=null&&this.sw>0)s.boxShadow='inset 0 0 0 '+px(this.sw)+' '+colorCss(this.stroke);
  if(this.dash&&this.stroke!=null){s.boxShadow='';s.outline=px(this.sw)+' dashed '+colorCss(this.stroke);s.outlineOffset=px(-this.sw)}
  if(this.alpha<255)s.opacity=this.alpha/255;
  return s}
 draw(cv){if(!cv||!cv.ctx)return;const[l,t,r,b]=this.bounds,x=cv.ctx;x.save();x.beginPath();const rr=this.shape==1?Math.min(r-l,b-t)/2:this.r||0;if(this.shape==1)x.ellipse((l+r)/2,(t+b)/2,(r-l)/2,(b-t)/2,0,0,7);else if(x.roundRect)x.roundRect(l,t,r-l,b-t,rr);else x.rect(l,t,r-l,b-t);
  if(this.cols){const g=x.createLinearGradient(l,t,l,b);this.cols.forEach((c,i)=>g.addColorStop(i/(this.cols.length-1||1),colorCss(c)));x.fillStyle=g;x.fill()}else if(this.fill!=null){x.fillStyle=colorCss(this.fill);x.fill()}
  if(this.stroke!=null&&this.sw){x.strokeStyle=colorCss(this.stroke);x.lineWidth=this.sw;x.stroke()}x.restore()}
}
const GO={};for(const k of['TOP_BOTTOM','BOTTOM_TOP','LEFT_RIGHT','RIGHT_LEFT','TL_BR','BR_TL','TR_BL','BL_TR'])GO[k]={$or:k,name:()=>k};
Object.assign(GradDrawable,{RECTANGLE:0,OVAL:1,LINE:2,RING:3,LINEAR_GRADIENT:0,RADIAL_GRADIENT:1,SWEEP_GRADIENT:2});
def('android.graphics.drawable.GradientDrawable',GradDrawable);def('android.graphics.drawable.GradientDrawable$Orientation',GO);
def('android.graphics.drawable.ShapeDrawable',class extends GradDrawable{$init(s){super.$init();if(s&&s.$oval)this.shape=1;this.paint=new PaintL();this.paint.$init()}getPaint(){return this.paint}css(){this.fill=this.paint.c;return super.css()}});
def('android.graphics.drawable.shapes.OvalShape',class extends JObject{get $oval(){return true}});def('android.graphics.drawable.shapes.RectShape',JObject);def('android.graphics.drawable.shapes.RoundRectShape',class extends JObject{$init(r){this.r=r}});
class BmpDrawable extends Drawable{
 $init(a,b){super.$init();const bm=b&&b.$bmp?b:a&&a.$bmp?a:null;this.bmp=bm;this.path=typeof a=='string'?a:null}
 url(){return this.path?resUrl(this.path):this.bmp?this.bmp.url():null}
 dims(){if(this.bmp)return[this.bmp.w,this.bmp.h];if(!this._d){const s=imgSize(host.P.bytes(this.path)),d=pathDens(this.path);this._d=[s[0]/d,s[1]/d]}return this._d}
 w(){return this.dims()[0]}h(){return this.dims()[1]}getBitmap(){if(!this.bmp&&this.path)this.bmp=Bitmap.fromUrl(this.url(),...this.dims());return this.bmp}
 css(){const u=this.url();return u?{backgroundImage:'url("'+u+'")',backgroundSize:'100% 100%',backgroundRepeat:'no-repeat'}:{}}
 draw(cv){const[l,t,r,b]=this.bounds;if(cv&&cv.ctx)this.getBitmap()&&cv.drawBitmapRect(this.getBitmap(),l,t,r-l,b-t)}
 setGravity(){}setTileModeXY(){}setAntiAlias(){}
}
def('android.graphics.drawable.BitmapDrawable',BmpDrawable);
class UrlDrawable extends Drawable{$init(u,w,h,col){super.$init();this.u=u;this.iw=w;this.ih=h;this.svgCol=col}url(){return this.u}w(){return this.iw}h(){return this.ih}css(){return{backgroundImage:'url("'+this.u+'")',backgroundSize:'100% 100%',backgroundRepeat:'no-repeat'}}
 getBitmap(){return this.bmp||(this.bmp=Bitmap.fromUrl(this.u,this.iw,this.ih))}draw(cv){const[l,t,r,b]=this.bounds;if(cv&&cv.ctx)cv.drawBitmapRect(this.getBitmap(),l,t,r-l,b-t)}}
def('android.graphics.drawable.VectorDrawable',UrlDrawable);
class CssDrawable extends Drawable{$init(s,w,h,u){super.$init();this.s=s;this.iw=w??-1;this.ih=h??-1;this.u=u||null}css(){return this.s}w(){return this.iw}h(){return this.ih}url(){return this.u}}
class LayerDrawableL extends Drawable{$init(a){super.$init();this.l=a?toArr(a).filter(Boolean):[]}css(){const bg=[];let base={};for(const d of this.l.slice().reverse()){const c=d.css();if(c.backgroundImage)bg.push(c.backgroundImage);else if(c.background&&c.background!='transparent')bg.push(/gradient/.test(c.background)?c.background:'linear-gradient('+c.background+','+c.background+')');if(c.borderRadius)base.borderRadius=c.borderRadius;if(c.boxShadow)base.boxShadow=c.boxShadow}if(bg.length){base.backgroundImage=bg.join(',');base.backgroundSize='100% 100%';base.backgroundRepeat='no-repeat'}return base}
 url(){for(const d of this.l.slice().reverse()){const u=d.url();if(u)return u}return null}w(){return Math.max(-1,...this.l.map(d=>d.w()))}h(){return Math.max(-1,...this.l.map(d=>d.h()))}getNumberOfLayers(){return this.l.length}getDrawable(i){return this.l[i]}findDrawableByLayerId(){return this.l[0]||null}setLayerInset(){}setDrawableByLayerId(){return false}}
def(['android.graphics.drawable.LayerDrawable','android.graphics.drawable.TransitionDrawable'],LayerDrawableL);
def('android.graphics.drawable.RippleDrawable',class extends LayerDrawableL{$init(c,content,mask){super.$init(content?[content]:[])}});
def('android.graphics.drawable.InsetDrawable',class extends LayerDrawableL{$init(d){super.$init(d?[d]:[])}});
def('android.graphics.drawable.StateListDrawable',class extends LayerDrawableL{$init(){super.$init();this.st=[]}addState(s,d){this.st.push([s,d]);const def=this.st.find(x=>!x[0]||!x[0].length);this.l=[(def||this.st[0])[1]]}});
def('android.graphics.drawable.AnimationDrawable',class extends LayerDrawableL{addFrame(d){this.l=[d]}start(){}stop(){}isRunning(){return false}setOneShot(){}});
const WV_ASSET_OBS='(function(){var R=function(e){if(!e||!e.getAttribute)return;var s=e.getAttribute("src");if(s&&!/^(https?:|data:|blob:|#|javascript:|about:)/.test(s)){var u=parent.__apxAsset(BID,s);if(u)e.setAttribute("src",u)}};new MutationObserver(function(ms){ms.forEach(function(m){if(m.type=="attributes")R(m.target);else m.addedNodes.forEach(function(n){if(n.nodeType==1){R(n);if(n.querySelectorAll)n.querySelectorAll("[src]").forEach(R)}})})}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:["src"]})})();';
window.__apxAsset=(bid,s)=>{const w=window.__apxWV&&window.__apxWV[bid];return w&&w.res?w.res(s):null};
// המרת VectorDrawable ל-SVG
let VCLIP=0;
function vectorSvg(x,tint){
 const A=x.attrs,W=RS.dim(A.width)||24,H=RS.dim(A.height)||24,vw=RS.int(A.viewportWidth,W)||W,vh=RS.int(A.viewportHeight,H)||H;
 const tc=A.tint?RS.color(A.tint):null;
 const col=t=>{if(!t)return null;const c=RS.color(t);return c};
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const walk=e=>{
  if(e.tag=='path'){const a=e.attrs,d=RS.str(a.pathData);if(!d)return'';const fc=col(a.fillColor),sc=col(a.strokeColor);
   const fa=a.fillAlpha?RS.int(a.fillAlpha,1):1,sa=a.strokeAlpha?RS.int(a.strokeAlpha,1):1;
   return'<path d="'+esc(d)+'" fill="'+(fc||'none')+'"'+(fa<1?' fill-opacity="'+fa+'"':'')+(a.fillType&&RS.int(a.fillType)==1||RS.str(a.fillType)=='evenOdd'?' fill-rule="evenodd"':'')+(sc?' stroke="'+sc+'" stroke-width="'+(RS.int(a.strokeWidth,1)||1)+'"'+(sa<1?' stroke-opacity="'+sa+'"':'')+(a.strokeLineCap?' stroke-linecap="'+(['butt','round','square'][RS.int(a.strokeLineCap)]||'butt')+'"':'')+(a.strokeLineJoin?' stroke-linejoin="'+(['miter','round','bevel'][RS.int(a.strokeLineJoin)]||'miter')+'"':''):'')+'/>'}
  if(e.tag=='group'){const a=e.attrs,px_=RS.int(a.pivotX,0),py=RS.int(a.pivotY,0),tr=[];
   if(a.translateX||a.translateY)tr.push('translate('+RS.int(a.translateX,0)+' '+RS.int(a.translateY,0)+')');
   if(a.rotation)tr.push('rotate('+RS.int(a.rotation,0)+' '+px_+' '+py+')');
   if(a.scaleX||a.scaleY)tr.push('translate('+px_+' '+py+') scale('+RS.int(a.scaleX,1)+' '+RS.int(a.scaleY,1)+') translate('+(-px_)+' '+(-py)+')');
   const cps=e.kids.filter(k=>k.tag=='clip-path'&&RS.str(k.attrs.pathData));let inner=e.kids.map(walk).join('');if(cps.length){const id='vc'+(++VCLIP);inner='<clipPath id="'+id+'">'+cps.map(k=>'<path d="'+esc(RS.str(k.attrs.pathData))+'"'+(k.attrs.fillType&&RS.int(k.attrs.fillType)==1||RS.str(k.attrs.fillType)=='evenOdd'?' clip-rule="evenodd"':'')+'/>').join('')+'</clipPath><g clip-path="url(#'+id+')">'+inner+'</g>'}return'<g'+(tr.length?' transform="'+tr.join(' ')+'"':'')+'>'+inner+'</g>'}
  if(e.tag=='clip-path'){return''}
  return e.kids.map(walk).join('');
 };
 let body=x.kids.map(walk).join('');
 const t=tint!=null?colorCss(tint):tc;
 let svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+W+'" height="'+H+'" viewBox="0 0 '+vw+' '+vh+'">'+(t?'<defs><filter id="t"><feFlood flood-color="'+t+'"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs><g filter="url(#t)">'+body+'</g>':body)+'</svg>';
 return['data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),W,H];
}
// טעינת Drawable לפי מזהה משאב
const drawCache={};
function loadDrawable(id,tv){
 if(!id&&!tv)return null;
 if(id&&drawCache[id])return drawCache[id];
 const x=tv?RS.val(tv):RS.val({t:1,d:id});if(!x)return null;
 let d=null;
 if(x.t>=0x1c&&x.t<=0x1f){d=new ColorDrawable();d.$init(x.d|0)}
 else if(x.t==3){d=drawableFromPath(x.s)}
 if(d&&id)drawCache[id]=d;
 return d;
}
function drawableFromPath(p){
 if(/\.(png|jpe?g|webp|gif)$/i.test(p)){const d=new BmpDrawable();d.$init(p);return d}
 if(/\.xml$/i.test(p)){const x=host.P.xml(p);return x?drawableFromXml(x):null}
 return null;
}
function drawableFromXml(x){
 const A=x.attrs;let d;
 const sub=(e)=>{const r=e.attrs.drawable;if(r){const v=RS.val(r);if(v&&v.t==3)return drawableFromPath(v.s);if(v&&v.t>=0x1c){const c=new ColorDrawable();c.$init(v.d|0);return c}}return e.kids[0]?drawableFromXml(e.kids[0]):null};
 switch(x.tag){
  case'shape':{d=new GradDrawable();d.$init();d.shape=RS.int(A.shape,0);if(A.shape&&RS.str(A.shape)=='oval')d.shape=1;
   for(const k of x.kids){const a=k.attrs;
    if(k.tag=='solid'){d.fill=RS.colorInt(a.color)}
    else if(k.tag=='corners'){d.r=RS.dim(a.radius)||0;if(a.topLeftRadius||a.topRightRadius||a.bottomLeftRadius||a.bottomRightRadius){const tl=RS.dim(a.topLeftRadius)??d.r,tr=RS.dim(a.topRightRadius)??d.r,br=RS.dim(a.bottomRightRadius)??d.r,bl=RS.dim(a.bottomLeftRadius)??d.r;d.radii=[tl,tl,tr,tr,br,br,bl,bl]}}
    else if(k.tag=='stroke'){d.sw=RS.dim(a.width)||1;d.stroke=RS.colorInt(a.color);d.dash=RS.dim(a.dashWidth)||0}
    else if(k.tag=='gradient'){const cs=[a.startColor,a.centerColor,a.endColor].filter(Boolean).map(t=>RS.colorInt(t));d.cols=cs;const ang=RS.int(a.angle,0);d.orient={0:'LEFT_RIGHT',90:'BOTTOM_TOP',180:'RIGHT_LEFT',270:'TOP_BOTTOM',45:'BL_TR',135:'BR_TL',225:'TR_BL',315:'TL_BR'}[((ang%360)+360)%360]||'TOP_BOTTOM';d.gtype=RS.int(a.type,0)}
    else if(k.tag=='size'){d.sz=[RS.dim(a.width)??-1,RS.dim(a.height)??-1]}}
   break}
  case'selector':{const it=x.kids.find(k=>!Object.keys(k.attrs).some(n=>/^state_/.test(n)&&RS.bool(k.attrs[n])))||x.kids[x.kids.length-1];if(it){d=sub(it);if(!d&&it.attrs.color){d=new ColorDrawable();d.$init(RS.colorInt(it.attrs.color))}}break}
  case'layer-list':{const ls=x.kids.filter(k=>k.tag=='item').map(sub).filter(Boolean);d=new LayerDrawableL();d.$init(ls);break}
  case'ripple':{const it=x.kids.filter(k=>k.tag=='item'&&!(k.attrs.id&&RS.name(k.attrs.id.d)=='id/mask'));const ls=it.map(sub).filter(Boolean);d=new LayerDrawableL();d.$init(ls);break}
  case'inset':case'scale':case'clip':case'rotate':case'animated-rotate':{d=sub(x);break}
  case'bitmap':case'nine-patch':{const v=RS.val(A.src);if(v&&v.t==3)d=drawableFromPath(v.s);break}
  case'vector':{const[u,w,h]=vectorSvg(x);d=new UrlDrawable();d.$init(u,w,h);d.xml=x;break}
  case'animated-vector':{const v=RS.val(A.drawable);if(v&&v.t==3)d=drawableFromPath(v.s);break}
  case'adaptive-icon':{const ls=x.kids.map(sub).filter(Boolean);d=new LayerDrawableL();d.$init(ls);break}
  case'animation-list':{const it=x.kids[0];if(it)d=sub(it);break}
  case'color':{d=new ColorDrawable();d.$init(RS.colorInt(A.color));break}
  case'transition':case'level-list':case'animated-selector':{const it=x.kids.find(k=>k.tag=='item');if(it)d=sub(it);break}
  case'inset-drawable':default:d=null;
 }
 return d;
}
// גוון (tint) לתמונה: SVG נצבע מחדש; תמונה רגילה – CSS mask
function tintedUrl(d,tint){if(tint==null||!d)return d&&d.url();if(d.xml)return vectorSvg(d.xml,tint)[0];return d.url()}
// ---------- LayoutParams ----------
class LP extends JObject{
 $init(a,b,c){
  this.width=WRAP;this.height=WRAP;this.leftMargin=this.topMargin=this.rightMargin=this.bottomMargin=0;this.startMargin=this.endMargin=null;this.gravity=-1;this.weight=0;this.rules={};
  if(a&&typeof a=='object'){if(a.$xml){this.fromXml(a.$xml)}else Object.assign(this,{width:a.width,height:a.height,leftMargin:a.leftMargin||0,topMargin:a.topMargin||0,rightMargin:a.rightMargin||0,bottomMargin:a.bottomMargin||0,startMargin:a.startMargin??null,endMargin:a.endMargin??null,gravity:a.gravity??-1,weight:a.weight||0,rules:{...(a.rules||{})}})}
  else if(typeof a=='number'){this.width=a;this.height=b;if(typeof c=='number'){if(Number.isInteger(c)&&c>1&&this.$frame)this.gravity=c;else this.weight=c}}
 }
 fromXml(x){
  this.width=x.size('layout_width')??WRAP;this.height=x.size('layout_height')??WRAP;
  const m=x.dim('layout_margin');if(m!=null)this.leftMargin=this.topMargin=this.rightMargin=this.bottomMargin=m;
  const mh=x.dim('layout_marginHorizontal'),mv=x.dim('layout_marginVertical');if(mh!=null)this.leftMargin=this.rightMargin=mh;if(mv!=null)this.topMargin=this.bottomMargin=mv;
  for(const[k,f]of[['Left','leftMargin'],['Top','topMargin'],['Right','rightMargin'],['Bottom','bottomMargin']]){const v=x.dim('layout_margin'+k);if(v!=null)this[f]=v}
  const s=x.dim('layout_marginStart'),e=x.dim('layout_marginEnd');if(s!=null)this.startMargin=s;if(e!=null)this.endMargin=e;
  this.weight=+x.int('layout_weight',0)||0;if(x.has('layout_gravity'))this.gravity=x.int('layout_gravity',-1);
  // RelativeLayout + ConstraintLayout
  for(const k in x.a){if(/^layout_(constraint|align|to|below|above|center|alignParent|alignWith)/.test(k)){const t=x.a[k];this.rules[k.slice(7)]=t.t==1?t.d:t.t==0x12?!!t.d:t.t==3?t.s:RS.int(t,0)}}
  if(x.has('layout_constraintHorizontal_bias'))this.rules.hbias=RS.int(x.a.layout_constraintHorizontal_bias,.5);
  if(x.has('layout_constraintVertical_bias'))this.rules.vbias=RS.int(x.a.layout_constraintVertical_bias,.5);
  if(x.has('layout_constraintDimensionRatio'))this.rules.ratio=x.str('layout_constraintDimensionRatio');
  if(x.has('layout_columnWeight'))this.colWeight=+x.int('layout_columnWeight',0);if(x.has('layout_columnSpan'))this.colSpan=x.int('layout_columnSpan',1);if(x.has('layout_rowSpan'))this.rowSpan=x.int('layout_rowSpan',1);
  if(x.has('layout_column'))this.col=x.int('layout_column',-1);if(x.has('layout_span'))this.colSpan=x.int('layout_span',1);
  if(x.has('layout_behavior'))this.behavior=x.str('layout_behavior');if(x.has('layout_scrollFlags'))this.scrollFlags=x.int('layout_scrollFlags',0);
 }
 setMargins(l,t,r,b){this.leftMargin=l;this.topMargin=t;this.rightMargin=r;this.bottomMargin=b;this.startMargin=this.endMargin=null;this.$touch()}
 setMarginStart(s){this.startMargin=s;this.$touch()}setMarginEnd(e){this.endMargin=e;this.$touch()}getMarginStart(){return this.startMargin??(isRtl()?this.rightMargin:this.leftMargin)}getMarginEnd(){return this.endMargin??(isRtl()?this.leftMargin:this.rightMargin)}
 addRule(v,a){const n=REL_RULES[v];if(n)this.rules[n]=a===undefined?true:a;this.$touch()}removeRule(v){delete this.rules[REL_RULES[v]];this.$touch()}getRules(){return[]}
 setMarginsRelative(s,t,e,b){this.startMargin=s;this.topMargin=t;this.endMargin=e;this.bottomMargin=b;this.$touch()}isMarginRelative(){return this.startMargin!=null}resolveLayoutDirection(){}setLayoutDirection(){}
 $touch(){if(this.$owner)host.relayoutSoon()}
 $changed(){this.$touch()}
}
const REL_RULES={0:'toLeftOf',1:'toRightOf',2:'above',3:'below',4:'alignBaseline',5:'alignLeft',6:'alignTop',7:'alignRight',8:'alignBottom',9:'alignParentLeft',10:'alignParentTop',11:'alignParentRight',12:'alignParentBottom',13:'centerInParent',14:'centerHorizontal',15:'centerVertical',16:'toStartOf',17:'toEndOf',18:'alignStart',19:'alignEnd',20:'alignParentStart',21:'alignParentEnd'};
Object.assign(LP,{MATCH_PARENT:-1,FILL_PARENT:-1,WRAP_CONTENT:-2,MATCH_CONSTRAINT:0,PARENT_ID:0,UNSET:-1},Object.fromEntries(Object.entries(REL_RULES).map(([k,v])=>[v.replace(/[A-Z]/g,c=>'_'+c).toUpperCase(),+k])),{TRUE:-1,LEFT_OF:0,RIGHT_OF:1,ABOVE:2,BELOW:3,ALIGN_PARENT_LEFT:9,ALIGN_PARENT_TOP:10,ALIGN_PARENT_RIGHT:11,ALIGN_PARENT_BOTTOM:12,CENTER_IN_PARENT:13,CENTER_HORIZONTAL:14,CENTER_VERTICAL:15,START_OF:16,END_OF:17,ALIGN_PARENT_START:20,ALIGN_PARENT_END:21});
def(['android.view.ViewGroup$LayoutParams','android.view.ViewGroup$MarginLayoutParams','android.widget.LinearLayout$LayoutParams','android.widget.RelativeLayout$LayoutParams','android.widget.TableLayout$LayoutParams','android.widget.TableRow$LayoutParams',
 'androidx.constraintlayout.widget.ConstraintLayout$LayoutParams','androidx.recyclerview.widget.RecyclerView$LayoutParams','androidx.coordinatorlayout.widget.CoordinatorLayout$LayoutParams','android.widget.AbsListView$LayoutParams','androidx.appcompat.widget.LinearLayoutCompat$LayoutParams','android.widget.Toolbar$LayoutParams','androidx.appcompat.widget.Toolbar$LayoutParams','androidx.appcompat.app.ActionBar$LayoutParams','android.app.ActionBar$LayoutParams','android.widget.AbsoluteLayout$LayoutParams'],LP);
const FLP=class extends LP{get $frame(){return true}};def(['android.widget.FrameLayout$LayoutParams','androidx.drawerlayout.widget.DrawerLayout$LayoutParams'],FLP);Object.assign(FLP,LP);
const GLP=class extends LP{$init(r,c){if(r&&r.$spec){super.$init(WRAP,WRAP);this.rowSpec=r;this.colSpec=c;if(c&&c.weight)this.colWeight=c.weight;if(c&&c.span)this.colSpan=c.span}else super.$init(r,c)}};def('android.widget.GridLayout$LayoutParams',GLP);Object.assign(GLP,LP);
// ---------- View ----------
let VIEW_IDS=0x00ff0000;
class View extends JObject{
 constructor(){super();const el=this.el=document.createElement(this.constructor.TAG||'div');el.$v=this;el.className='v '+(this.constructor.CLS||'');this.lp=null;this.parent=null;this.vid=-1;this.tags=null;this.vis=0;this.pad=[0,0,0,0];this.padRel=null;this.bg=null;this.alpha=1;this.enabled=true;this.tf={tx:0,ty:0,sx:1,sy:1,rot:0}}
 $init(ctx,attrs,defStyle){this.ctx=ctx&&(ctx.$b||ctx);if(attrs&&attrs.$xml)this.applyXml(attrs.$xml);this.afterInit&&this.afterInit();if(this.$app)this.ownDraw()}
 // רכיב שהאפליקציה מציירת או מטפלת במגע שלו בעצמה, גם כשנוצר בקוד ולא מקובץ עיצוב
 ownDraw(){if(vm.hasOwn(this.$J,'onDraw'))this.setupCanvas();if(vm.hasOwn(this.$J,'onTouchEvent'))this.bindTouch()}
 get $J(){return this.$app||this}
 // ---- XML ----
 applyXml(x){
  const id=x.raw('id');if(id&&id.t==1)this.setId(id.d);
  const p=x.dim('padding');if(p!=null)this.pad=[p,p,p,p];
  const ph=x.dim('paddingHorizontal'),pv=x.dim('paddingVertical');if(ph!=null){this.pad[0]=this.pad[2]=ph}if(pv!=null){this.pad[1]=this.pad[3]=pv}
  ['paddingLeft','paddingTop','paddingRight','paddingBottom'].forEach((k,i)=>{const v=x.dim(k);if(v!=null)this.pad[i]=v});
  const ps=x.dim('paddingStart'),pe=x.dim('paddingEnd');if(ps!=null||pe!=null)this.padRel=[ps,pe];
  this.applyPad();
  if(x.has('background'))this.setBgFromAttr(x.raw('background'));
  if(x.has('backgroundTint')&&this.bg){this.bgTint=RS.colorInt(x.raw('backgroundTint'));this.applyBg()}
  const vis=x.raw('visibility');if(vis){const v=RS.val(vis);this.setVisibility(v&&v.t==3?{visible:0,invisible:4,gone:8}[v.s]??0:[0,4,8][RS.int(vis,0)]??0)}
  if(x.has('alpha'))this.setAlpha(+x.int('alpha',1));
  if(x.has('elevation')){const e=x.dim('elevation');if(e>0)this.el.style.boxShadow='0 '+px(e/2)+' '+px(e*1.5)+' rgba(0,0,0,.25)'}
  const mw=x.dim('minWidth'),mh=x.dim('minHeight');if(mw)this.el.style.minWidth=px(mw);if(mh)this.el.style.minHeight=px(mh);
  const oc=x.str('onClick');if(oc){this.xmlOnClick=oc;this.el.style.cursor='pointer';this.el.addEventListener('click',e=>{e.stopPropagation();if(!this.enabled)return;vm.safe(()=>{const t=this.ctx&&this.ctx.$app?this.ctx.$app:this.ctx;vm.call(t,oc,[this.$J])})})}
  if(x.has('enabled')&&!x.bool('enabled',true))this.setEnabled(false);
  if(x.has('rotation'))this.setRotation(+x.int('rotation',0));
  if(x.has('translationX'))this.setTranslationX(x.dim('translationX'));if(x.has('translationY'))this.setTranslationY(x.dim('translationY'));
  if(x.has('scaleX'))this.setScaleX(+x.int('scaleX',1));if(x.has('scaleY'))this.setScaleY(+x.int('scaleY',1));
  if(x.has('tag'))this.tag=x.str('tag');
  if(x.has('contentDescription'))this.el.title=x.str('contentDescription')||'';
  if(x.has('layoutDirection')){const d=x.int('layoutDirection',2);if(d==0)this.el.dir='ltr';else if(d==1)this.el.dir='rtl'}
  if(x.has('foreground')){}
  if(x.has('clipToOutline')||x.has('cardCornerRadius')){}
 }
 setBgFromAttr(t){const v=RS.val(t);if(!v){return}if(v.t>=0x1c&&v.t<=0x1f){const d=new ColorDrawable();d.$init(v.d|0);this.setBackground(d)}else if(v.t==3){if(v.s[0]=='#'){const d=new ColorDrawable();d.$init(parseColor(v.s));this.setBackground(d)}else{const c=/\.xml$/.test(v.s)&&host.P.xml(v.s);if(c&&c.tag=='selector'&&c.kids.every(k=>k.attrs.color&&!k.attrs.drawable)){const d=new ColorDrawable();d.$init(RS.colorInt(v));this.setBackground(d)}else this.setBackground(drawableFromPath(v.s))}}}
 // ---- מזהים ----
 setId(i){this.vid=i;this.el.dataset.id=i}getId(){return this.vid}
 findViewById(id){if(this.vid==id)return this.$J;const e=this.el.querySelector('[data-id="'+id+'"]');return e&&e.$v?e.$v.$J:null}
 requireViewById(id){const v=this.findViewById(id);if(!v)vm.thr('Ljava/lang/IllegalArgumentException;','ID does not reference a View inside this View');return v}
 findViewWithTag(t){if(jeq(this.tag,t))return this.$J;for(const e of this.el.querySelectorAll('.v')){if(e.$v&&jeq(e.$v.tag,t))return e.$v.$J}return null}
 setTag(a,b){if(b===undefined)this.tag=a;else(this.tags||(this.tags={}))[a]=b}getTag(a){return a===undefined?this.tag??null:(this.tags&&this.tags[a])??null}
 // ---- מראה ----
 applyPad(){const s=this.el.style,[l,t,r,b]=this.pad;s.paddingTop=px(t);s.paddingBottom=px(b);
  if(this.padRel){const[ps,pe]=this.padRel;s.paddingInlineStart=px(ps??(isRtl()?r:l));s.paddingInlineEnd=px(pe??(isRtl()?l:r));s.paddingLeft=s.paddingRight=''}else{s.paddingLeft=px(l);s.paddingRight=px(r)}}
 setPadding(l,t,r,b){this.pad=[l,t,r,b];this.padRel=null;this.applyPad()}setPaddingRelative(s,t,e,b){this.pad=[s,t,e,b];this.padRel=[s,e];this.applyPad()}
 getPaddingLeft(){return this.pad[0]}getPaddingTop(){return this.pad[1]}getPaddingRight(){return this.pad[2]}getPaddingBottom(){return this.pad[3]}getPaddingStart(){return this.padRel?this.padRel[0]??0:this.pad[0]}getPaddingEnd(){return this.padRel?this.padRel[1]??0:this.pad[2]}
 setBackgroundColor(c){const d=new ColorDrawable();d.$init(c);this.setBackground(d)}
 setBackgroundResource(id){this.setBackground(id?loadDrawable(id):null)}
 setBackgroundDrawable(d){this.setBackground(d)}
 setBackground(d){if(this.bg&&this.bg.owners)this.bg.owners.delete(this);this.bg=d||null;if(d){(d.owners||(d.owners=new Set())).add(this)}this.applyBg()}
 drawableChanged(d){if(d===this.bg)this.applyBg();this.onDrawableChanged&&this.onDrawableChanged(d)}
 getBackground(){return this.bg}
 setBackgroundTintList(l){this.bgTint=l?l.getDefaultColor():null;this.applyBg()}setBackgroundTintMode(){}getBackgroundTintList(){return this.bgTint!=null?ColorStateListL.valueOf(this.bgTint):null}
 applyBg(){const s=this.el.style;for(const k of['background','backgroundImage','backgroundSize','backgroundRepeat','borderRadius','outline','outlineOffset'])s[k]='';if(!this.keepShadow)s.boxShadow='';
  if(this.bg){const c=this.bg.css();Object.assign(s,c);if(this.bgTint!=null&&(c.background||c.backgroundImage)){if(c.backgroundImage&&!this.bg.xml)s.backgroundColor='';else s.background=colorCss(this.bgTint)}}
  this.bgChanged&&this.bgChanged()}
 setAlpha(a){this.alpha=a;this.el.style.opacity=a<1?a:''}getAlpha(){return this.alpha}
 setElevation(e){this.elev=e;this.el.style.boxShadow=e>0?'0 '+px(e/2)+' '+px(e*1.5)+' rgba(0,0,0,.25)':'';this.keepShadow=e>0}getElevation(){return this.elev||0}setTranslationZ(){}setZ(){}
 setOutlineProvider(){}setClipToOutline(b){this.el.style.overflow=b?'hidden':''}setClipChildren(b){}setClipToPadding(){}setForeground(){}setStateListAnimator(){}setOutlineSpotShadowColor(){}setOutlineAmbientShadowColor(){}
 tfApply(){const t=this.tf,s=[];if(t.tx||t.ty)s.push('translate('+px(t.tx)+','+px(t.ty)+')');if(t.rot)s.push('rotate('+t.rot+'deg)');if(t.sx!=1||t.sy!=1)s.push('scale('+t.sx+','+t.sy+')');this.el.style.transform=s.join(' ')}
 setTranslationX(x){this.tf.tx=x;this.tfApply()}setTranslationY(y){this.tf.ty=y;this.tfApply()}getTranslationX(){return this.tf.tx}getTranslationY(){return this.tf.ty}
 setRotation(r){this.tf.rot=r;this.tfApply()}getRotation(){return this.tf.rot}setScaleX(x){this.tf.sx=x;this.tfApply()}setScaleY(y){this.tf.sy=y;this.tfApply()}getScaleX(){return this.tf.sx}getScaleY(){return this.tf.sy}setPivotX(){}setPivotY(){}setRotationX(){}setRotationY(){}setCameraDistance(){}
 setX(x){this.tf.tx=x-this.getLeft();this.tfApply()}setY(y){this.tf.ty=y-this.getTop();this.tfApply()}getX(){return this.getLeft()+this.tf.tx}getY(){return this.getTop()+this.tf.ty}
 setVisibility(v){this.vis=v;const s=this.el.style;s.display=v==8?'none':(this.dispMode||'');s.visibility=v==4?'hidden':'';if(v!=8&&this.onShown)this.onShown()}
 getVisibility(){return this.vis}isShown(){return this.vis==0&&this.el.isConnected}
 setEnabled(b){this.enabled=!!b;this.el.classList.toggle('dis',!b);this.onEnabled&&this.onEnabled(b)}isEnabled(){return this.enabled}
 setClickable(b){this.clickable=b;if(b)this.el.style.cursor='pointer'}isClickable(){return!!this.clickable}setLongClickable(){}setFocusable(){}setFocusableInTouchMode(){}isFocusable(){return true}setSoundEffectsEnabled(){}setHapticFeedbackEnabled(){}performHapticFeedback(){navigator.vibrate&&navigator.vibrate(10);return true}
 setSelected(b){this.selected=b;this.el.classList.toggle('sel',!!b)}isSelected(){return!!this.selected}setActivated(b){this.activated=b}isActivated(){return!!this.activated}setPressed(){}isPressed(){return false}refreshDrawableState(){}drawableStateChanged(){}getDrawableState(){return[]}
 requestFocus(){const i=this.el.querySelector('input,textarea')||this.el;try{i.focus({preventScroll:true})}catch(e){}return true}clearFocus(){this.el.querySelector('input,textarea')?.blur()}hasFocus(){return this.el.contains(document.activeElement)}isFocused(){return this.hasFocus()}requestFocusFromTouch(){return this.requestFocus()}
 setMinimumHeight(h){this.el.style.minHeight=px(h)}setMinimumWidth(w){this.el.style.minWidth=px(w)}getMinimumHeight(){return parseFloat(this.el.style.minHeight)||0}getMinimumWidth(){return parseFloat(this.el.style.minWidth)||0}
 setContentDescription(d){this.el.title=d?txt(d):''}getContentDescription(){return this.el.title||null}setTooltipText(){}
 // כמו באנדרואיד: אפליקציה שלא מצהירה על תמיכה בימין לשמאל נשארת בפריסה משמאל לימין
 setLayoutDirection(d){if(!isRtl())return;this.el.dir=d==1?'rtl':d==0?'ltr':''}getLayoutDirection(){return getComputedStyle(this.el).direction=='rtl'?1:0}setTextDirection(){}setTextAlignment(a){}
 setSystemUiVisibility(){}getSystemUiVisibility(){return 0}setOnSystemUiVisibilityChangeListener(){}setFitsSystemWindows(){}setKeepScreenOn(){}setImportantForAccessibility(){}setAccessibilityDelegate(){}setDrawingCacheEnabled(){}setLayerType(){}setWillNotDraw(){}setScrollContainer(){}setVerticalScrollBarEnabled(){}setHorizontalScrollBarEnabled(){}setOverScrollMode(){}setNestedScrollingEnabled(){}setScrollBarStyle(){}setSaveEnabled(){}setDuplicateParentStateEnabled(){}setLabelFor(){}setNextFocusDownId(){}setOnApplyWindowInsetsListener(){}setAutofillHints(){}setImportantForAutofill(){}setTransitionName(){}setHorizontalFadingEdgeEnabled(){}setVerticalFadingEdgeEnabled(){}setFadingEdgeLength(){}
 // ---- מידות ----
 getWidth(){return Math.round(this.el.offsetWidth)}getHeight(){return Math.round(this.el.offsetHeight)}getMeasuredWidth(){return this.mw??this.getWidth()}getMeasuredHeight(){return this.mh??this.getHeight()}getMeasuredState(){return 0}
 getLeft(){return this.el.offsetLeft}getTop(){return this.el.offsetTop}getRight(){return this.el.offsetLeft+this.el.offsetWidth}getBottom(){return this.el.offsetTop+this.el.offsetHeight}
 getLocationOnScreen(a){const r=this.el.getBoundingClientRect(),p=host.screenRect();a[0]=Math.round(r.left-p.left);a[1]=Math.round(r.top-p.top)}getLocationInWindow(a){this.getLocationOnScreen(a)}
 getGlobalVisibleRect(r){const b=this.el.getBoundingClientRect(),p=host.screenRect();if(r)r.$init(b.left-p.left,b.top-p.top,b.right-p.left,b.bottom-p.top);return true}getHitRect(r){r.$init(this.getLeft(),this.getTop(),this.getRight(),this.getBottom())}getDrawingRect(r){r.$init(0,0,this.getWidth(),this.getHeight())}getLocalVisibleRect(r){return this.getGlobalVisibleRect(r)}
 measure(ws,hs){const W=MS.getSize(ws),H=MS.getSize(hs),wm=MS.getMode(ws),hm=MS.getMode(hs);if(vm.hasOwn(this.$J,'onMeasure')&&!this.inMeasure){this.inMeasure=true;try{vm.call(this.$J,'onMeasure',[ws,hs])}finally{this.inMeasure=false}if(this.mw!=null)return}
  const c=this.el.cloneNode(true);// מודדים ליד הרכיב עצמו, כדי שהגופן והכיוון יהיו אותם אלה
  const host_=this.el.isConnected&&this.el.parentElement||document.getElementById('measure');Object.assign(c.style,{position:'absolute',left:'0',top:'0',right:'auto',bottom:'auto',margin:'0',visibility:'hidden'});c.style.width=wm==MS.EXACTLY?px(W):'max-content';c.style.height=hm==MS.EXACTLY?px(H):'auto';if(wm==MS.AT_MOST)c.style.maxWidth=px(W);host_.append(c);{const q=getComputedStyle(c),up=(v,o)=>{v=parseFloat(v);return v>0?Math.ceil(v-.01):Math.round(o)};this.mw=up(q.width,c.offsetWidth);this.mh=up(q.height,c.offsetHeight)}c.remove()}
 onMeasure(ws,hs){this.setMeasuredDimension(MS.getSize(ws)||this.getWidth(),MS.getSize(hs)||this.getHeight())}
 setMeasuredDimension(w,h){this.mw=w;this.mh=h}
 layout(l,t,r,b){if(this.parent&&(this.parent.kind=='abs'||this.parent.ownLay)){const s=this.el.style;s.left=px(l);s.top=px(t);s.width=px(r-l);s.height=px(b-t)}}
 requestLayout(){host.relayoutSoon()}forceLayout(){}isLaidOut(){return this.el.isConnected}isAttachedToWindow(){return this.el.isConnected}isInLayout(){return false}
 invalidate(){if(this.canvasView)this.scheduleDraw()}postInvalidate(){this.invalidate()}postInvalidateOnAnimation(){this.invalidate()}invalidateOutline(){}
 post(r){setTimeout(()=>vm.safe(()=>vm.call(r,'run')),0);return true}postDelayed(r,ms){const t=setTimeout(()=>vm.safe(()=>vm.call(r,'run')),ms);(this.posted||(this.posted=new Map())).set(r,t);return true}postOnAnimation(r){requestAnimationFrame(()=>vm.safe(()=>vm.call(r,'run')))}
 removeCallbacks(r){if(this.posted&&this.posted.has(r)){clearTimeout(this.posted.get(r));this.posted.delete(r)}return true}
 getViewTreeObserver(){return this.vto||(this.vto=new VTO(this))}
 getParent(){return this.parent?this.parent.$J:null}getRootView(){let v=this;while(v.parent)v=v.parent;return v.$J}
 getContext(){return this.ctx?(this.ctx.$app||this.ctx):host.curCtx()}getResources(){return RESOURCES}getHandler(){return MAIN_HANDLER()}getDisplay(){return DISPLAY}getWindowToken(){return{}}getApplicationWindowToken(){return{}}getWindowVisibility(){return 0}getWindowId(){return null}
 getLayoutParams(){return this.lp}
 setLayoutParams(lp){this.lp=lp;if(lp)lp.$owner=this;if(this.parent)this.parent.applyChild(this);else this.applyOwnSize()}
 applyOwnSize(){}
 // ---- אירועים ----
 setOnClickListener(l){this.onClickL=l;this.clickable=!!l;this.el.style.cursor=l?'pointer':'';if(!this.clickBound){this.clickBound=true;this.el.addEventListener('click',e=>{if(!this.onClickL||!this.enabled)return;e.stopPropagation();if(this.suppressClick){this.suppressClick=false;return}vm.safe(()=>this.performClick())})}}
 performClick(){if(this.onClickL){vm.call(this.onClickL,'onClick',[this.$J]);return true}if(this.xmlOnClick){vm.call(this.ctx&&this.ctx.$app||this.ctx,this.xmlOnClick,[this.$J]);return true}return false}callOnClick(){return this.performClick()}hasOnClickListeners(){return!!this.onClickL}
 setOnLongClickListener(l){this.onLongL=l;if(!this.longBound){this.longBound=true;let t=null;this.el.addEventListener('pointerdown',e=>{if(!this.onLongL)return;t=setTimeout(()=>{t=null;this.suppressClick=true;vm.safe(()=>vm.call(this.onLongL,'onLongClick',[this.$J]))},550)});const cl=()=>{if(t){clearTimeout(t);t=null}};this.el.addEventListener('pointerup',cl);this.el.addEventListener('pointerleave',cl);this.el.addEventListener('contextmenu',e=>{if(this.onLongL)e.preventDefault()})}}
 performLongClick(){return this.onLongL?!!vm.call(this.onLongL,'onLongClick',[this.$J]):false}
 setOnTouchListener(l){this.onTouchL=l;this.bindTouch()}
 bindTouch(){if(this.touchBound)return;this.touchBound=true;let down=false;const ev=(e,a)=>{const r=this.el.getBoundingClientRect();const m=new MotionEvent();m.set(a,e.clientX-r.left,e.clientY-r.top,e.clientX-host.screenRect().left,e.clientY-host.screenRect().top);let h=false;
   vm.safe(()=>{if(this.onTouchL)h=!!vm.call(this.onTouchL,'onTouch',[this.$J,m]);if(!h&&vm.hasOwn(this.$J,'onTouchEvent'))h=!!vm.call(this.$J,'onTouchEvent',[m])});return h};
  this.el.addEventListener('pointerdown',e=>{down=true;if(ev(e,0)){e.stopPropagation();try{this.el.setPointerCapture(e.pointerId)}catch(_){}}});
  this.el.addEventListener('pointermove',e=>{if(down&&ev(e,2))e.preventDefault()});
  this.el.addEventListener('pointerup',e=>{if(down){down=false;ev(e,1)}});this.el.addEventListener('pointercancel',e=>{if(down){down=false;ev(e,3)}});
  this.el.style.touchAction='none'}
 setOnFocusChangeListener(l){this.focusL=l;if(!this.focusBound){this.focusBound=true;this.el.addEventListener('focusin',()=>this.focusL&&vm.safe(()=>vm.call(this.focusL,'onFocusChange',[this.$J,true])));this.el.addEventListener('focusout',()=>this.focusL&&vm.safe(()=>vm.call(this.focusL,'onFocusChange',[this.$J,false])))}}
 getOnFocusChangeListener(){return this.focusL||null}
 setOnKeyListener(l){this.keyL=l}setOnDragListener(){}setOnHoverListener(){}setOnGenericMotionListener(){}setOnCreateContextMenuListener(){}setOnScrollChangeListener(l){this.scrollL=l;this.el.addEventListener('scroll',()=>vm.safe(()=>vm.call(this.scrollL,'onScrollChange',[this.$J,this.el.scrollLeft,this.el.scrollTop,0,0])))}
 addOnLayoutChangeListener(l){(this.layoutLs||(this.layoutLs=[])).push(l)}removeOnLayoutChangeListener(l){if(this.layoutLs)this.layoutLs=this.layoutLs.filter(x=>x!==l)}
 addOnAttachStateChangeListener(l){(this.attachLs||(this.attachLs=[])).push(l);if(this.el.isConnected)setTimeout(()=>vm.safe(()=>vm.call(l,'onViewAttachedToWindow',[this.$J])))}removeOnAttachStateChangeListener(){}
 onTouchEvent(){return false}dispatchTouchEvent(e){return this.onTouchEvent(e)}onInterceptTouchEvent(){return false}
 onDraw(){}draw(){}onSizeChanged(){}onLayout(){}onAttachedToWindow(){}onDetachedFromWindow(){}onFinishInflate(){}onVisibilityChanged(){}onWindowFocusChanged(){}dispatchDraw(){}onKeyDown(){return false}onKeyUp(){return false}
 // ---- גלילה ----
 scrollTo(x,y){this.el.scrollTo(x,y)}scrollBy(x,y){this.el.scrollBy(x,y)}getScrollX(){return Math.round(this.el.scrollLeft)}getScrollY(){return Math.round(this.el.scrollTop)}setScrollX(x){this.el.scrollLeft=x}setScrollY(y){this.el.scrollTop=y}canScrollVertically(d){return d<0?this.el.scrollTop>0:this.el.scrollTop+this.el.clientHeight<this.el.scrollHeight}canScrollHorizontally(){return false}
 // ---- אנימציה ----
 animate(){return this.va||(this.va=new ViewAnim(this))}clearAnimation(){}startAnimation(a){if(a&&a.apply)a.apply(this)}setAnimation(){}getAnimation(){return null}
 // ---- ציור מותאם (View שהאפליקציה מציירת בעצמה ב-onDraw) ----
 setupCanvas(){if(this.canvasView)return;this.canvasView=document.createElement('canvas');this.canvasView.className='vc';this.el.prepend(this.canvasView);this.el.classList.add('hascv');if(!this.lp||this.lp.width==WRAP)this.el.style.minWidth=this.el.style.minWidth||'';}
 scheduleDraw(){if(this.drawPending)return;this.drawPending=true;requestAnimationFrame(()=>{this.drawPending=false;this.drawNow()})}
 drawNow(){
  if(!this.canvasView||!this.el.isConnected)return;const w=this.el.clientWidth,h=this.el.clientHeight,dpr=window.devicePixelRatio||1,cv=this.canvasView;
  if(cv.width!=Math.round(w*dpr)||cv.height!=Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=px(w);cv.style.height=px(h)}
  if(this.lastW!==w||this.lastH!==h){const ow=this.lastW||0,oh=this.lastH||0;this.lastW=w;this.lastH=h;vm.safe(()=>vm.call(this.$J,'onSizeChanged',[w,h,ow,oh]))}
  const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);const c=new CanvasL();c.attach(ctx,w,h);
  vm.safe(()=>{vm.call(this.$J,'onDraw',[c]);if(vm.hasOwn(this.$J,'dispatchDraw'))vm.call(this.$J,'dispatchDraw',[c])});
 }
 // מתבצע אחרי כל אירוע: עדכון ציור וגודל
 tick(){
  if(this.canvasView)this.drawNow();
  if(this.layoutLs&&this.el.isConnected){const r=[this.getLeft(),this.getTop(),this.getRight(),this.getBottom()];if(!this.lastL||r.some((x,i)=>x!=this.lastL[i])){const o=this.lastL||[0,0,0,0];this.lastL=r;for(const l of this.layoutLs)vm.safe(()=>vm.call(l,'onLayoutChange',[this.$J,...r,...o]))}}
  if(this.vto&&this.vto.gl.length&&this.el.isConnected&&!this.vto.fired){const w=this.el.offsetWidth;if(w!==this.vto.lw){this.vto.lw=w;for(const l of this.vto.gl.slice())vm.safe(()=>vm.call(l,'onGlobalLayout',[]))}}
  if(this.vto&&this.vto.pd.length&&this.el.isConnected){for(const l of this.vto.pd.slice())vm.safe(()=>vm.call(l,'onPreDraw',[]))}
 }
 onAttach(){if(this.attachLs)for(const l of this.attachLs)vm.safe(()=>vm.call(l,'onViewAttachedToWindow',[this.$J]));if(vm.hasOwn(this.$J,'onAttachedToWindow'))vm.safe(()=>vm.call(this.$J,'onAttachedToWindow',[]))}
 toString(){return jname(this.$app?this.$app.$c.name:this.constructor.$jn)+'{'+(this.vid>0?RS.name(this.vid)||this.vid:'')+'}'}
 getDrawingCache(){return null}buildDrawingCache(){}destroyDrawingCache(){}
 startDrag(){return false}startDragAndDrop(){return false}getWindowVisibleDisplayFrame(r){r.$init(0,0,host.W(),host.H())}dispatchKeyEvent(){return false}
 getId_(){return this.vid}
}
View.CLS='';Object.assign(View,{VISIBLE:0,INVISIBLE:4,GONE:8,NO_ID:-1,LAYOUT_DIRECTION_LTR:0,LAYOUT_DIRECTION_RTL:1,LAYOUT_DIRECTION_INHERIT:2,LAYOUT_DIRECTION_LOCALE:3,TEXT_ALIGNMENT_CENTER:4,TEXT_ALIGNMENT_VIEW_START:5,TEXT_ALIGNMENT_VIEW_END:6,TEXT_ALIGNMENT_TEXT_START:2,TEXT_ALIGNMENT_TEXT_END:3,TEXT_DIRECTION_RTL:4,TEXT_DIRECTION_LTR:3,FOCUS_DOWN:130,FOCUS_UP:33,SYSTEM_UI_FLAG_FULLSCREEN:4,SYSTEM_UI_FLAG_HIDE_NAVIGATION:2,SYSTEM_UI_FLAG_IMMERSIVE_STICKY:4096,SYSTEM_UI_FLAG_LAYOUT_STABLE:256,SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN:1024,SYSTEM_UI_FLAG_LIGHT_STATUS_BAR:8192,LAYER_TYPE_SOFTWARE:1,LAYER_TYPE_HARDWARE:2,LAYER_TYPE_NONE:0,OVER_SCROLL_NEVER:2,SCROLLBARS_OUTSIDE_OVERLAY:0x3000000,IMPORTANT_FOR_ACCESSIBILITY_NO:2,
 EMPTY_STATE_SET:[],ENABLED_STATE_SET:[],PRESSED_ENABLED_STATE_SET:[],SELECTED_STATE_SET:[],generateViewId:()=>++VIEW_IDS,ALPHA:{n:'alpha'},TRANSLATION_X:{n:'translationX'},TRANSLATION_Y:{n:'translationY'},SCALE_X:{n:'scaleX'},SCALE_Y:{n:'scaleY'},ROTATION:{n:'rotation'},X:{n:'x'},Y:{n:'y'},
 resolveSize:(s,ms)=>MS.getMode(ms)==MS.EXACTLY?MS.getSize(ms):MS.getMode(ms)==MS.AT_MOST?Math.min(s,MS.getSize(ms)):s,getDefaultSize:(s,ms)=>MS.getMode(ms)==0?s:MS.getSize(ms),combineMeasuredStates:(a,b)=>a|b,resolveSizeAndState:(s,ms)=>View.resolveSize(s,ms),inflate:(c,id,root)=>inflate(id,root,!!root,c)});
def(['android.view.View','androidx.appcompat.widget.AppCompatImageHelper'],View);
const MS={UNSPECIFIED:0,EXACTLY:0x40000000,AT_MOST:-2147483648,makeMeasureSpec:(s,m)=>(s&0x3fffffff)|m,getSize:s=>s&0x3fffffff,getMode:s=>s&0xc0000000|0,toString:s=>String(s)};
def('android.view.View$MeasureSpec',MS);
class VTO extends JObject{constructor(v){super();this.v=v;this.gl=[];this.pd=[]}addOnGlobalLayoutListener(l){this.gl.push(l);this.lw=undefined;host.relayoutSoon()}removeOnGlobalLayoutListener(l){this.gl=this.gl.filter(x=>x!==l)}removeGlobalOnLayoutListener(l){this.removeOnGlobalLayoutListener(l)}
 addOnPreDrawListener(l){this.pd.push(l);host.relayoutSoon()}removeOnPreDrawListener(l){this.pd=this.pd.filter(x=>x!==l)}isAlive(){return true}addOnScrollChangedListener(){}removeOnScrollChangedListener(){}addOnGlobalFocusChangeListener(){}addOnWindowFocusChangeListener(){}addOnDrawListener(){}removeOnDrawListener(){}addOnTouchModeChangeListener(){}}
def('android.view.ViewTreeObserver',VTO);
class ViewAnim extends JObject{
 constructor(v){super();this.v=v;this.p={};this.d=300;this.dl=0;this.endA=null;this.startA=null;this.lst=null}
 alpha(a){this.p.alpha=a;return this}alphaBy(a){this.p.alpha=this.v.alpha+a;return this}translationX(x){this.p.tx=x;return this}translationY(y){this.p.ty=y;return this}translationXBy(x){this.p.tx=this.v.tf.tx+x;return this}translationYBy(y){this.p.ty=this.v.tf.ty+y;return this}
 x(x){this.p.tx=x-this.v.getLeft();return this}y(y){this.p.ty=y-this.v.getTop();return this}scaleX(s){this.p.sx=s;return this}scaleY(s){this.p.sy=s;return this}rotation(r){this.p.rot=r;return this}rotationBy(r){this.p.rot=this.v.tf.rot+r;return this}scaleXBy(s){this.p.sx=this.v.tf.sx+s;return this}scaleYBy(s){this.p.sy=this.v.tf.sy+s;return this}translationZ(){return this}z(){return this}rotationX(){return this}rotationY(){return this}
 setDuration(d){this.d=d;return this}setStartDelay(d){this.dl=d;return this}setInterpolator(){return this}withEndAction(r){this.endA=r;return this}withStartAction(r){this.startA=r;return this}setListener(l){this.lst=l;return this}setUpdateListener(){return this}withLayer(){return this}getDuration(){return this.d}
 start(){const v=this.v,p=this.p;this.p={};const end=this.endA,st=this.startA,l=this.lst;this.endA=this.startA=null;
  setTimeout(()=>{if(st)vm.safe(()=>vm.call(st,'run'));if(l)vm.safe(()=>vm.call(l,'onAnimationStart',[null]));v.el.style.transition='opacity '+this.d+'ms, transform '+this.d+'ms';if(p.alpha!=null)v.setAlpha(p.alpha);for(const k of['tx','ty','sx','sy','rot'])if(p[k]!=null)v.tf[k]=p[k];v.tfApply();
   setTimeout(()=>{v.el.style.transition='';if(end)vm.safe(()=>vm.call(end,'run'));if(l)vm.safe(()=>vm.call(l,'onAnimationEnd',[null]))},this.d+10)},this.dl)}
 cancel(){}
}
def('android.view.ViewPropertyAnimator',ViewAnim);
class MotionEvent extends JObject{set(a,x,y,rx,ry){this.a=a;this.x=x;this.y=y;this.rx=rx;this.ry=ry;this.t=Date.now()}getAction(){return this.a}getActionMasked(){return this.a}getX(){return this.x}getY(){return this.y}getRawX(){return this.rx}getRawY(){return this.ry}getPointerCount(){return 1}getPointerId(){return 0}getActionIndex(){return 0}getEventTime(){return this.t}getDownTime(){return this.t}getPressure(){return 1}getSize(){return 1}getToolType(){return 1}getHistorySize(){return 0}
 setAction(a){this.a=a}setLocation(x,y){this.x=x;this.y=y}offsetLocation(dx,dy){this.x+=dx;this.y+=dy}recycle(){}getSource(){return 4098}getEdgeFlags(){return 0}getButtonState(){return 0}getMetaState(){return 0}findPointerIndex(){return 0}
 static obtain(t,t2,a,x,y){const m=new MotionEvent();m.set(a,x,y,x,y);return m}}
Object.assign(MotionEvent,{ACTION_DOWN:0,ACTION_UP:1,ACTION_MOVE:2,ACTION_CANCEL:3,ACTION_OUTSIDE:4,ACTION_POINTER_DOWN:5,ACTION_POINTER_UP:6,ACTION_MASK:255,ACTION_HOVER_MOVE:7,ACTION_SCROLL:8});
def('android.view.MotionEvent',MotionEvent);
// ---------- ViewGroup ----------
// המחלקה של האפליקציה יורשת ישירות מ-ViewGroup (ולא מפריסה מוכנה)
const plainGroup=c=>{while(c&&c.sup&&vm.cls(c.sup))c=vm.cls(c.sup);return!!c&&c.sup=='Landroid/view/ViewGroup;'};
class ViewGroup extends View{
 constructor(){super();this.kids=[];this.kind=this.constructor.KIND||'frame';this.el.classList.add('k-'+this.kind)}
 addView(v,a,b){
  if(v==null)vm.thr(NPE,'Cannot add a null child view to a ViewGroup');v=v.$b||v;
  if(v.parent)vm.thr('Ljava/lang/IllegalStateException;','The specified child already has a parent. You must call removeView() on the child\'s parent first.');
  let idx=-1,lp=null;
  if(typeof a=='number'&&typeof b=='number'){lp=this.genLp(a,b)}else if(typeof a=='number'){idx=a;if(b&&typeof b=='object')lp=b}else if(a&&typeof a=='object')lp=a;
  if(lp)lp=lp.$b||lp;
  if(!lp)lp=v.lp||this.genLp(this.defW(),WRAP);
  v.lp=lp;lp.$owner=v;v.parent=this;
  if(idx<0||idx>=this.kids.length){this.kids.push(v);this.inner().append(v.el)}else{this.inner().insertBefore(v.el,this.kids[idx].el);this.kids.splice(idx,0,v)}
  this.applyChild(v);this.onChildAdded&&this.onChildAdded(v);
  if(this.el.isConnected)attachTree(v);
  if(this.hierL)vm.safe(()=>vm.call(this.hierL,'onChildViewAdded',[this.$J,v.$J]));
  host.relayoutSoon();
 }
 // פריסה שהאפליקציה כתבה בעצמה (ViewGroup עם onMeasure ו-onLayout): מריצים אותה וממקמים את הילדים לפיה
 tickOwn(){if(this.ownLay===undefined)this.ownLay=!!this.$app&&!this.composeHost&&!(this.kids[0]&&this.kids[0].composeHost)&&plainGroup(this.$app.$c)&&vm.hasOwn(this.$J,'onLayout');if(this.ownLay&&!this.composeHost&&!(this.kids[0]&&this.kids[0].composeHost))this.layoutOwn()}
 layoutOwn(){const e=this.el,pe=e.parentElement;if(!e.isConnected||!pe||!pe.clientWidth)return;const lp=this.lp||{width:MATCH,height:WRAP},pc=getComputedStyle(pe),AW=pe.clientWidth-parseFloat(pc.paddingLeft)-parseFloat(pc.paddingRight);
  const wrapW=lp.width==WRAP,W=wrapW?Math.floor(AW):e.clientWidth,H=lp.height>0?lp.height:lp.height==MATCH?e.clientHeight:0;
  const key=[W,H,...this.kids.map(k=>[k.vis,k.lp&&k.lp.width,k.lp&&k.lp.height,k.pad,k.el.innerHTML].join())].join('|');if(key===this.ownKey||!W)return;this.ownKey=key;
  for(const k of this.kids){k.el.style.position='absolute';k.el.style.margin='0'}
  vm.safe(()=>{this.mw=this.mh=null;if(vm.hasOwn(this.$J,'onMeasure'))vm.call(this.$J,'measure',[MS.makeMeasureSpec(W,wrapW?MS.AT_MOST:MS.EXACTLY),MS.makeMeasureSpec(H,H?MS.EXACTLY:0)]);
   const w=Math.round(this.mw??W),h=Math.round(this.mh??(H||e.clientHeight));if(wrapW)e.style.width=px(w);if(!H)e.style.height=px(h);vm.call(this.$J,'onLayout',[true,0,0,w,h])})}
 addViewInLayout(v,i,lp){this.addView(v,i,lp);return true}attachViewToParent(v,i,lp){this.addView(v,i,lp)}
 inner(){return this.el}
 defW(){return this.kind=='linear'&&this.orient==0?WRAP:MATCH}
 genLp(w,h){const L=this.constructor.LP||LP;const l=new L();l.$init(w,h);return l}
 generateDefaultLayoutParams(){return this.genLp(this.defW(),WRAP)}generateLayoutParams(a){if(a&&a.$xml){const l=new(this.constructor.LP||LP)();l.$init(a);return l}const l=new(this.constructor.LP||LP)();l.$init(a);return l}checkLayoutParams(){return true}
 removeView(v){v=v&&(v.$b||v);const i=this.kids.indexOf(v);if(i>=0)this.removeViewAt(i)}
 removeViewInLayout(v){this.removeView(v)}removeViewImmediate(v){this.removeView(v)}detachViewFromParent(v){this.removeView(typeof v=='number'?this.kids[v]:v)}
 removeViewAt(i){const v=this.kids[i];if(!v)return;this.kids.splice(i,1);v.el.remove();v.parent=null;detachTree(v);if(this.hierL)vm.safe(()=>vm.call(this.hierL,'onChildViewRemoved',[this.$J,v.$J]));host.relayoutSoon()}
 removeViews(s,n){for(let i=0;i<n;i++)this.removeViewAt(s)}removeViewsInLayout(s,n){this.removeViews(s,n)}
 removeAllViews(){while(this.kids.length)this.removeViewAt(this.kids.length-1)}removeAllViewsInLayout(){this.removeAllViews()}
 getChildCount(){return this.kids.length}getChildAt(i){const v=this.kids[i];return v?v.$J:null}indexOfChild(v){return this.kids.indexOf(v&&(v.$b||v))}
 bringChildToFront(v){v=v.$b||v;const i=this.kids.indexOf(v);if(i>=0){this.kids.splice(i,1);this.kids.push(v);this.inner().append(v.el)}}
 setOnHierarchyChangeListener(l){this.hierL=l}setLayoutTransition(){}getLayoutTransition(){return null}setDescendantFocusability(){}setMotionEventSplittingEnabled(){}setAddStatesFromChildren(){}setChildrenDrawingOrderEnabled(){}setTouchscreenBlocksFocus(){}requestDisallowInterceptTouchEvent(){}setLayoutAnimation(){}startLayoutAnimation(){}scheduleLayoutAnimation(){}setPersistentDrawingCache(){}setAlwaysDrawnWithCacheEnabled(){}setTransitionGroup(){}
 getFocusedChild(){return null}focusableViewAvailable(){}measureChild(c,w,h){(c.$b||c).measure(w,h)}measureChildren(w,h){for(const c of this.kids)c.measure(w,h)}measureChildWithMargins(c,w,a,h,b){(c.$b||c).measure(w,h)}
 // מיקום ילד לפי LayoutParams וסוג ההורה
 applyChild(v){
  const s=v.el.style,lp=v.lp||this.genLp(WRAP,WRAP),k=this.kind;
  for(const p of['flex','alignSelf','justifySelf','width','height','gridArea','margin','marginLeft','marginRight','marginTop','marginBottom','marginInlineStart','marginInlineEnd','maxWidth','flexShrink','position','left','top','gridColumn','gridRow'])s[p]='';
  // שוליים
  s.marginTop=px(lp.topMargin);s.marginBottom=px(lp.bottomMargin);
  if(lp.startMargin!=null||lp.endMargin!=null){s.marginInlineStart=px(lp.startMargin??(isRtl()?lp.rightMargin:lp.leftMargin));s.marginInlineEnd=px(lp.endMargin??(isRtl()?lp.leftMargin:lp.rightMargin))}else{s.marginLeft=px(lp.leftMargin);s.marginRight=px(lp.rightMargin)}
  const W=lp.width,H=lp.height;
  if(k=='linear'){
   const vert=this.orient==1,main=vert?H:W,cross=vert?W:H,ms=vert?'height':'width',cs=vert?'width':'height';
   if(lp.weight>0){s.flex=lp.weight+' 1 0px';s[vert?'minHeight':'minWidth']='0'}
   else if(main==MATCH){s.flex='1 1 auto';s[vert?'minHeight':'minWidth']='0'}
   else if(main>=0){s[ms]=px(main);s.flexShrink='0'}
   else{s.flexShrink=vert?'0':'1'}
   if(cross==MATCH){s.alignSelf='stretch'}else{if(cross>=0)s[cs]=px(cross);const g=lp.gravity>=0?(vert?hg(lp.gravity):vg(lp.gravity)):null;if(g)s.alignSelf=g}
   if(!vert&&main==WRAP)s.maxWidth='100%';
  }else if(k=='frame'||k=='abs'&&false){
   s.gridArea='1/1';
   if(W==MATCH)s.justifySelf='stretch';else{if(W>=0)s.width=px(W);s.justifySelf=hg(lp.gravity>0?lp.gravity:0)||'start';if(s.justifySelf=='flex-start')s.justifySelf='start';if(s.justifySelf=='flex-end')s.justifySelf='end';if(W==WRAP)s.maxWidth='100%'}
   if(H==MATCH)s.alignSelf='stretch';else{if(H>=0)s.height=px(H);s.alignSelf=vg(lp.gravity>0?lp.gravity:0)||'start';if(s.alignSelf=='flex-start')s.alignSelf='start';if(s.alignSelf=='flex-end')s.alignSelf='end'}
  }else if(k=='scroll'){if(W>=0)s.width=px(W);if(H>=0)s.height=px(H);if(this.fillVp)s.minHeight='100%'}
  else if(k=='hscroll'){s.flexShrink='0';if(W>=0)s.width=px(W);if(H==MATCH)s.alignSelf='stretch';else if(H>=0)s.height=px(H)}
  else if(k=='grid'){if(W>=0&&lp.colWeight==null)s.width=px(W);if(H>=0)s.height=px(H);if(lp.colSpan>1)s.gridColumn='span '+lp.colSpan;if(lp.rowSpan>1)s.gridRow='span '+lp.rowSpan;if(lp.col>=0&&lp.col!=null)s.gridColumn=(lp.col+1)+(lp.colSpan>1?' / span '+lp.colSpan:'');if(lp.colWeight>0||W==MATCH||W==0)s.justifySelf='stretch';else s.justifySelf=hg(lp.gravity>0?lp.gravity:0)?.replace('flex-','')||'start';if(H==MATCH)s.alignSelf='stretch';this.gridCols&&this.gridCols()}
  else if(k=='rel'||k=='cons'||k=='abs'){s.position='absolute';if(W>=0)s.width=px(W);if(H>=0)s.height=px(H);if(W==WRAP)s.maxWidth='100%';host.relayoutSoon()}
  else if(k=='list'){s.flexShrink='0';if(H>=0)s.height=px(H)}
  v.applyOwnSize&&v.applyOwnSize();
 }
 // סידור עבור RelativeLayout / ConstraintLayout (לאחר שהדפדפן חישב גדלים)
 solve(){
  const k=this.kind;if(k!='rel'&&k!='cons')return;
  const el=this.el,cs=getComputedStyle(el),pl=parseFloat(cs.paddingLeft),pt=parseFloat(cs.paddingTop),pr=parseFloat(cs.paddingRight),pb=parseFloat(cs.paddingBottom);
  const W=el.clientWidth-pl-pr,rtl=cs.direction=='rtl';
  const kids=this.kids.filter(v=>v.vis!=8),pos=new Map(),byId=new Map();for(const v of this.kids)if(v.vid>0)byId.set(v.vid,v);
  const lpOf=v=>v.lp||{rules:{},width:WRAP,height:WRAP,leftMargin:0,rightMargin:0,topMargin:0,bottomMargin:0};
  const mL=lp=>lp.startMargin!=null||lp.endMargin!=null?(rtl?lp.endMargin??lp.rightMargin:lp.startMargin??lp.leftMargin):lp.leftMargin,mR=lp=>lp.startMargin!=null||lp.endMargin!=null?(rtl?lp.startMargin??lp.leftMargin:lp.endMargin??lp.rightMargin):lp.rightMargin;
  // גובה כולל ידוע? (MATCH_PARENT או קבוע)
  let Hc=el.clientHeight-pt-pb;
  // MATCH_PARENT בתוך הורה בלי גובה (למשל חלון דיאלוג) מתנהג כמו WRAP_CONTENT
  if(this.lp&&this.lp.height==MATCH&&Hc<=0.5&&el.parentElement&&el.parentElement.classList.contains('dlgbox'))this.matchAsWrap=true;
  const fixedH=(this.lp&&this.lp.height!=WRAP||!this.parent)&&!this.matchAsWrap;
  // מידות ילדים
  for(const v of kids){const lp=lpOf(v),s=v.el.style;s.position='absolute';s.margin='0';if(lp.width==MATCH)s.width=px(W-mL(lp)-mR(lp));else if(lp.width>0)s.width=px(lp.width);else if(lp.width==WRAP||lp.width==0)s.width='';if(lp.height>0)s.height=px(lp.height);else if(lp.height==0||(lp.height==WRAP&&v.kind!='cons'&&v.kind!='rel'))s.height=''}
  const R=(v)=>pos.get(v);
  const anchor=(ref,side,axis,me)=>{ // מחזיר קואורדינטה
   if(ref===0||ref===true||ref=='parent')return side=='a'?0:(axis=='x'?W:Hc);
   const t=byId.get(ref);if(!t||t===me)return null;if(t.vis==8){return null}const p=R(t);if(!p)return undefined;
   return axis=='x'?(side=='a'?p.x:p.x+p.w):(side=='a'?p.y:p.y+p.h)};
  let mn=0;for(let pass=0;pass<Math.min(12,Math.max(4,kids.length+1));pass++){
   for(const v of kids){
    const lp=lpOf(v),r=lp.rules,el2=v.el;let w=el2.offsetWidth,h=el2.offsetHeight;
    // ---- אופקי ----
    let a=null,b=null,bias=r.hbias??.5,stretchX=false;
    const S=rtl?'b':'a',E=rtl?'a':'b';
    if(k=='cons'){
     const pick=(n,side)=>{if(r[n]===undefined)return undefined;return anchor(r[n],side,'x',v)};
     const l1=pick('constraintLeft_toLeftOf','a')??pick('constraintLeft_toRightOf','b')??pick('constraintStart_toStartOf',S)??pick('constraintStart_toEndOf',E);
     const r1=pick('constraintRight_toRightOf','b')??pick('constraintRight_toLeftOf','a')??pick('constraintEnd_toEndOf',E)??pick('constraintEnd_toStartOf',S);
     // Start/End ב-RTL: start=ימין
     let st=pick('constraintStart_toStartOf',S)??pick('constraintStart_toEndOf',E),en=pick('constraintEnd_toEndOf',E)??pick('constraintEnd_toStartOf',S);
     let L=pick('constraintLeft_toLeftOf','a')??pick('constraintLeft_toRightOf','b'),Rr=pick('constraintRight_toRightOf','b')??pick('constraintRight_toLeftOf','a');
     if(rtl){a=L??en;b=Rr??st;bias=1-bias}else{a=L??st;b=Rr??en}
     if(lp.width==0){stretchX=true}
    }else{
     const tl=r.toLeftOf??(rtl?r.toEndOf:r.toStartOf),trr=r.toRightOf??(rtl?r.toStartOf:r.toEndOf);
     if(r.alignParentLeft||(rtl?r.alignParentEnd:r.alignParentStart))a=0;if(r.alignParentRight||(rtl?r.alignParentStart:r.alignParentEnd))b=W;
     if(trr!=null){const x=anchor(trr,'b','x',v);if(x!=null)a=x}if(tl!=null){const x=anchor(tl,'a','x',v);if(x!=null)b=x}
     const al=r.alignLeft??(rtl?r.alignEnd:r.alignStart),ar=r.alignRight??(rtl?r.alignStart:r.alignEnd);
     if(al!=null){const x=anchor(al,'a','x',v);if(x!=null)a=x}if(ar!=null){const x=anchor(ar,'b','x',v);if(x!=null)b=x}
     if(r.centerInParent||r.centerHorizontal){a=0;b=W}
     if(a==null&&b==null){if(rtl)b=W;else a=0}
     if(lp.width==MATCH){stretchX=true;if(a==null)a=0;if(b==null)b=W}
     if(a!=null&&b!=null&&!(r.centerInParent||r.centerHorizontal)&&lp.width!=MATCH)stretchX=true;
    }
    let x;const ml=mL(lp),mr=mR(lp);
    if(a!=null&&b!=null){if(stretchX){w=Math.max(0,b-a-ml-mr);el2.style.width=px(w);x=a+ml}else x=a+ml+(b-a-ml-mr-w)*bias}
    else if(a!=null)x=a+ml;else if(b!=null)x=b-mr-w;else x=ml;
    // ---- אנכי ----
    let c=null,d=null,vb=r.vbias??.5,stretchY=false;
    if(k=='cons'){
     const pick=(n,side)=>r[n]===undefined?undefined:anchor(r[n],side,'y',v);
     c=pick('constraintTop_toTopOf','a')??pick('constraintTop_toBottomOf','b');d=pick('constraintBottom_toBottomOf','b')??pick('constraintBottom_toTopOf','a');
     if(r.constraintBaseline_toBaselineOf!==undefined){const t=byId.get(r.constraintBaseline_toBaselineOf);if(t&&R(t)){c=R(t).y;d=R(t).y+R(t).h}}
     if(lp.height==0)stretchY=true;
     if(!fixedH&&d!=null&&c==null&&r.constraintBottom_toBottomOf!==undefined&&(r.constraintBottom_toBottomOf===0))d=null;
    }else{
     if(r.alignParentTop)c=0;if(r.alignParentBottom)d=Hc;
     if(r.below!=null){const y=anchor(r.below,'b','y',v);if(y!=null)c=y}if(r.above!=null){const y=anchor(r.above,'a','y',v);if(y!=null)d=y}
     if(r.alignTop!=null){const y=anchor(r.alignTop,'a','y',v);if(y!=null)c=y}if(r.alignBottom!=null){const y=anchor(r.alignBottom,'b','y',v);if(y!=null)d=y}
     if(r.alignBaseline!=null){const y=anchor(r.alignBaseline,'a','y',v);if(y!=null)c=y}
     if(r.centerInParent||r.centerVertical){c=0;d=Hc}
     if(c==null&&d==null)c=0;
     if(lp.height==MATCH){stretchY=true;if(c==null)c=0;if(d==null)d=Hc}
     if(c!=null&&d!=null&&!(r.centerInParent||r.centerVertical)&&lp.height!=MATCH&&r.alignParentBottom&&(r.below!=null||r.alignParentTop))stretchY=true;
    }
    if(r.ratio&&lp.height==0&&lp.width!=0){const m=/(\d+(?:\.\d+)?)(?::(\d+(?:\.\d+)?))?$/.exec(r.ratio);if(m){h=w*(+(m[2]||1))/(+m[1]);el2.style.height=px(h);stretchY=false}}
    let y;
    if(c!=null&&d!=null){if(stretchY){h=Math.max(0,d-c-lp.topMargin-lp.bottomMargin);el2.style.height=px(h);y=c+lp.topMargin}else y=c+lp.topMargin+(d-c-lp.topMargin-lp.bottomMargin-h)*vb}
    else if(c!=null)y=c+lp.topMargin;else if(d!=null)y=d-lp.bottomMargin-h;else y=lp.topMargin;
    pos.set(v,{x,y,w,h});
   }
   if(!fixedH){let mb=0;mn=0;for(const v of kids){const p=R(v);if(p)mn=Math.min(mn,p.y-lpOf(v).topMargin)}for(const v of kids){const p=R(v);if(p)mb=Math.max(mb,p.y+p.h+lpOf(v).bottomMargin-mn)}if(Math.abs(mb-Hc)>0.5){Hc=mb;el.style.height=px(Hc+pt+pb)}}
  }
  for(const v of kids){const p=R(v);if(!p)continue;v.el.style.left=px(pl+p.x);v.el.style.top=px(pt+p.y-mn)}
 }
 tick(){super.tick();this.solve&&this.solve();this.tickOwn()}
 dispatchSetPressed(){}childDrawableStateChanged(){}
}
ViewGroup.KIND='frame';ViewGroup.LP=LP;Object.assign(ViewGroup,{FOCUS_BLOCK_DESCENDANTS:0x60000,FOCUS_AFTER_DESCENDANTS:0x40000,FOCUS_BEFORE_DESCENDANTS:0x20000,getChildMeasureSpec:(s,p,d)=>d>=0?MS.makeMeasureSpec(d,MS.EXACTLY):s});
def(['android.view.ViewGroup'],ViewGroup);
function attachTree(v){v.onAttach&&v.onAttach();if(v.kids)for(const k of v.kids)attachTree(k)}
function detachTree(v){if(vm.hasOwn(v.$J,'onDetachedFromWindow'))vm.safe(()=>vm.call(v.$J,'onDetachedFromWindow',[]));if(v.kids)for(const k of v.kids)detachTree(k)}
class FrameLayoutL extends ViewGroup{applyXml(x){super.applyXml(x);if(x.bool('measureAllChildren')){}}setForegroundGravity(){}setMeasureAllChildren(){}}
FrameLayoutL.KIND='frame';FrameLayoutL.LP=FLP;
def(['android.widget.FrameLayout','androidx.coordinatorlayout.widget.CoordinatorLayout','androidx.drawerlayout.widget.DrawerLayout','androidx.fragment.app.FragmentContainerView','android.widget.ViewAnimator','android.widget.ViewFlipper','android.widget.ViewSwitcher','androidx.swiperefreshlayout.widget.SwipeRefreshLayout','android.widget.TabHost','android.appwidget.AppWidgetHostView','android.widget.MediaController'],FrameLayoutL);
class LinearLayoutL extends ViewGroup{
 constructor(){super();this.orient=0;this.grav=0;this.el.style.flexDirection='row'}
 applyXml(x){super.applyXml(x);const o=x.raw('orientation');if(o){const v=RS.val(o);this.setOrientation(v&&v.t==3?(v.s=='vertical'?1:0):RS.int(o,0))}if(x.has('gravity'))this.setGravity(x.int('gravity',0));if(x.has('weightSum'))this.wsum=+x.int('weightSum',0);if(x.has('divider')){}}
 setOrientation(o){this.orient=o;this.el.style.flexDirection=o==1?'column':'row';for(const k of this.kids)this.applyChild(k);this.setGravity(this.grav)}getOrientation(){return this.orient}
 setGravity(g){this.grav=g;const s=this.el.style,h=hg(g),v=vg(g);if(this.orient==1){s.justifyContent=v=='stretch'?'':v||'';s.alignItems=h&&h!='stretch'?h:''}else{s.justifyContent=h=='stretch'?'':h||'';s.alignItems=v&&v!='stretch'?v:''}}getGravity(){return this.grav}
 setHorizontalGravity(g){this.setGravity((this.grav&0x70)|g)}setVerticalGravity(g){this.setGravity((this.grav&7)|g)}setWeightSum(w){this.wsum=w}getWeightSum(){return this.wsum||-1}setBaselineAligned(){}setShowDividers(){}setDividerDrawable(){}setDividerPadding(){}setMeasureWithLargestChild(){}
}
LinearLayoutL.KIND='linear';LinearLayoutL.LP=LP;Object.assign(LinearLayoutL,{HORIZONTAL:0,VERTICAL:1,SHOW_DIVIDER_MIDDLE:2,SHOW_DIVIDER_NONE:0});
def(['android.widget.LinearLayout','androidx.appcompat.widget.LinearLayoutCompat','android.widget.RadioGroup','android.widget.TableRow','com.google.android.material.textfield.TextInputLayout','android.widget.NumberPicker','android.widget.ZoomControls','androidx.appcompat.widget.ButtonBarLayout','com.google.android.material.button.MaterialButtonToggleGroup','com.google.android.material.chip.ChipGroup'],LinearLayoutL);
class TableLayoutL extends LinearLayoutL{constructor(){super();this.setOrientation(1)}setStretchAllColumns(){}setShrinkAllColumns(){}setColumnStretchable(){}setColumnShrinkable(){}}
def('android.widget.TableLayout',TableLayoutL);
class RadioGroupL extends LinearLayoutL{
 constructor(){super();this.setOrientation(1);this.checkedId=-1}
 onChildAdded(v){if(v.isRadio){v.group=this;if(v.checked)this.check(v.vid)}}
 check(id){this.checkedId=id;const walk=g=>{for(const k of g.kids){if(k.isRadio)k.setCheckedSilently(k.vid==id);else if(k.kids)walk(k)}};walk(this);if(this.chL)vm.call(this.chL,'onCheckedChanged',[this.$J,id])}
 clearCheck(){this.check(-1)}getCheckedRadioButtonId(){return this.checkedId}setOnCheckedChangeListener(l){this.chL=l}
}
RadioGroupL.KIND='linear';def('android.widget.RadioGroup',RadioGroupL);
class RelativeLayoutL extends ViewGroup{applyXml(x){super.applyXml(x);if(x.has('gravity'))this.grav=x.int('gravity',0)}setGravity(g){this.grav=g}setHorizontalGravity(){}setVerticalGravity(){}setIgnoreGravity(){}}
RelativeLayoutL.KIND='rel';
def(['android.widget.RelativeLayout','androidx.percentlayout.widget.PercentRelativeLayout'],RelativeLayoutL);
class ConstraintLayoutL extends ViewGroup{setConstraintSet(){}setOptimizationLevel(){}}
ConstraintLayoutL.KIND='cons';
def(['androidx.constraintlayout.widget.ConstraintLayout','androidx.constraintlayout.motion.widget.MotionLayout','android.support.constraint.ConstraintLayout'],ConstraintLayoutL);
def(['androidx.constraintlayout.widget.Guideline','androidx.constraintlayout.widget.Barrier','androidx.constraintlayout.widget.Group','androidx.constraintlayout.helper.widget.Flow'],class extends View{constructor(){super();this.el.style.display='none'}});
class AbsoluteLayoutL extends ViewGroup{}AbsoluteLayoutL.KIND='abs';def('android.widget.AbsoluteLayout',AbsoluteLayoutL);
class ScrollViewL extends FrameLayoutL{
 constructor(){super();this.kind='scroll';this.el.classList.remove('k-frame');this.el.classList.add('k-scroll')}
 applyXml(x){super.applyXml(x);if(x.bool('fillViewport'))this.setFillViewport(true)}
 setFillViewport(b){this.fillVp=b;for(const k of this.kids)this.applyChild(k)}isFillViewport(){return!!this.fillVp}
 fullScroll(d){this.el.scrollTop=d==130?this.el.scrollHeight:0;return true}smoothScrollTo(x,y){this.el.scrollTo({left:x,top:y,behavior:'smooth'})}smoothScrollBy(x,y){this.el.scrollBy({left:x,top:y,behavior:'smooth'})}pageScroll(d){this.el.scrollBy(0,d==130?this.el.clientHeight:-this.el.clientHeight);return true}arrowScroll(){return true}
 setSmoothScrollingEnabled(){}getMaxScrollAmount(){return this.el.scrollHeight}setOnScrollChangeListener(l){super.setOnScrollChangeListener(l)}
}
ScrollViewL.KIND='scroll';
def(['android.widget.ScrollView','androidx.core.widget.NestedScrollView'],ScrollViewL);
class HScrollViewL extends FrameLayoutL{constructor(){super();this.kind='hscroll';this.el.classList.remove('k-frame');this.el.classList.add('k-hscroll')}fullScroll(d){this.el.scrollLeft=d==66?this.el.scrollWidth:0;return true}smoothScrollTo(x,y){this.el.scrollTo({left:x,top:y,behavior:'smooth'})}setFillViewport(){}}
HScrollViewL.KIND='hscroll';def('android.widget.HorizontalScrollView',HScrollViewL);
class GridLayoutL extends ViewGroup{
 constructor(){super();this.cols=2;this.el.style.gridTemplateColumns='repeat(2,auto)';this.colOrder=0}
 applyXml(x){super.applyXml(x);if(x.has('columnCount'))this.setColumnCount(x.int('columnCount',2));if(x.has('numColumns'))this.setColumnCount(x.int('numColumns',2))}
 setColumnCount(n){this.cols=Math.max(1,n);this.gridCols()}getColumnCount(){return this.cols}setRowCount(n){this.rows=n}getRowCount(){return this.rows||0}setUseDefaultMargins(){}setAlignmentMode(){}setOrientation(){}setRowOrderPreserved(){}setColumnOrderPreserved(){}
 gridCols(){const w=this.kids.some(k=>k.lp&&(k.lp.colWeight>0||k.lp.width==0));this.el.style.gridTemplateColumns='repeat('+this.cols+','+(w?'minmax(0,1fr)':'auto')+')'}
 static spec(a,b,c,d){const s={$spec:true,start:a,span:typeof b=='number'?b:1,weight:typeof c=='number'?c:typeof b=='number'&&c===undefined&&b%1?b:0};if(typeof b=='object'&&typeof c=='number')s.weight=c;if(typeof d=='number')s.weight=d;return s}
}
GridLayoutL.KIND='grid';GridLayoutL.LP=GLP;Object.assign(GridLayoutL,{UNDEFINED:-2147483648,FILL:{},CENTER:{},START:{},END:{},LEFT:{},RIGHT:{},TOP:{},BOTTOM:{},BASELINE:{},HORIZONTAL:0,VERTICAL:1,ALIGN_BOUNDS:0,ALIGN_MARGINS:1});
def(['android.widget.GridLayout','androidx.gridlayout.widget.GridLayout'],GridLayoutL);
def('android.widget.GridLayout$Spec',JObject);
// ---------- TextView ----------
class TextViewL extends View{
 constructor(){super();this.t=document.createElement('span');this.t.className='t';this.el.append(this.t);this.text='';this.size=14;this.grav=0x800033;this.color=null;this.watchers=[];this.el.classList.add('tv');this.cds=[null,null,null,null]}
 applyXml(x){
  super.applyXml(x);
  const fs=x.dim('textSize');if(fs)this.setTextSize(0,fs);
  const c=x.raw('textColor');if(c){const col=RS.color(c);if(col)this.t.style.color=col,this.color=RS.colorInt(c)}
  const hc=x.color('textColorHint');if(hc)this.hintColor=hc;
  const st=x.raw('textStyle');if(st){const v=RS.val(st);const n=v&&v.t==3?(/bold/.test(v.s)?1:0)|(/italic/.test(v.s)?2:0):RS.int(st,0);this.t.style.fontWeight=n&1?'bold':'';this.t.style.fontStyle=n&2?'italic':''}
  const ff=x.str('fontFamily');if(ff&&/mono/.test(ff))this.t.style.fontFamily='monospace';if(ff&&/medium/.test(ff))this.t.style.fontWeight='500';if(ff&&/serif/.test(ff)&&!/sans/.test(ff))this.t.style.fontFamily='serif';
  if(x.has('gravity'))this.setGravity(x.int('gravity',0));
  if(x.bool('textAllCaps'))this.t.style.textTransform='uppercase';
  if(x.has('singleLine')&&x.bool('singleLine'))this.setSingleLine(true);
  if(x.has('maxLines'))this.setMaxLines(x.int('maxLines',0));if(x.has('lines'))this.setLines(x.int('lines',0));
  const ls=x.dim('lineSpacingExtra');if(ls)this.t.style.lineHeight='calc(1.2em + '+px(ls)+')';
  const lm=x.has('lineSpacingMultiplier')?+x.int('lineSpacingMultiplier',1):0;if(lm)this.t.style.lineHeight=(1.2*lm).toFixed(2);
  if(x.has('letterSpacing'))this.t.style.letterSpacing=(+x.int('letterSpacing',0))+'em';
  if(x.has('ellipsize'))this.t.classList.add('ell');
  const h=x.str('hint');if(h!=null)this.setHint(h);
  const txt0=x.str('text');if(txt0!=null)this.setText(txt0);
  const dp=x.dim('drawablePadding');if(dp)this.cdPad=dp;
  for(const[k,i]of[['drawableLeft',0],['drawableStart',isRtl()?2:0],['drawableTop',1],['drawableRight',2],['drawableEnd',isRtl()?0:2],['drawableBottom',3]]){const r=x.ref(k);if(r)this.cds[i]=loadDrawable(r)}
  if(this.cds.some(Boolean))this.applyCds();
  if(x.has('textAlignment')){const a=x.int('textAlignment',0);if(a==4)this.t.style.textAlign='center'}
  if(x.has('textIsSelectable')&&x.bool('textIsSelectable'))this.el.style.userSelect='text';
  if(x.has('maxWidth'))this.el.style.maxWidth=px(x.dim('maxWidth'));if(x.has('minEms')){}if(x.has('ems')){this.el.style.width=(x.int('ems',0)*0.6)+'em'}
  if(x.has('includeFontPadding')){}
  if(x.has('height')){const h=x.dim('height');if(h>0)this.setHeight(h)}if(x.has('width')){const w=x.dim('width');if(w>0)this.el.style.minWidth=px(w)}
 }
 setText(t,a){if(typeof t=='number'&&!(t instanceof Object))t=RS.strId(t)??'';if(t!=null&&typeof t=='object'){if(Array.isArray(t)&&t.$t=='C')t=valueCtor('Ljava/lang/String;',{proto:{sig:'([C'}},[t,a,arguments[2]]);else if(t.$spanned)return this.setSpanned(t);else t=txt(t)}const old=this.text;this.text=t==null?'':String(t);this.render();if(old!==this.text)this.fireWatch(old)}
 setSpanned(sp){this.text=sp.toString();this.t.innerHTML='';this.t.append(sp.toDom());this.bidi();this.el.classList.toggle('empty',!this.text)}
 // טקסט בלי אף אות (מספרים, סימנים) מקבל את כיוון הפריסה ולא את כיוון הטקסט
 bidi(){this.t.style.unicodeBidi=/\p{L}/u.test(this.t.textContent)?'':'normal'}
 render(){if(this.htmlNode){this.htmlNode=null}const s=this.hint&&!this.text;this.t.textContent=s?this.hint:this.text;this.bidi();this.t.classList.toggle('hint',!!s);this.el.classList.toggle('empty',!this.text&&!this.hint)}
 fireWatch(old){if(!this.watchers.length||this.inWatch)return;this.inWatch=true;try{for(const w of this.watchers){vm.call(w,'beforeTextChanged',[old,0,old.length,this.text.length])}for(const w of this.watchers)vm.call(w,'onTextChanged',[this.text,0,old.length,this.text.length]);for(const w of this.watchers)vm.call(w,'afterTextChanged',[editable(this)])}finally{this.inWatch=false}}
 getText(){return this.text}length(){return this.text.length}append(t){this.setText(this.text+txt(t))}
 setHint(h){this.hint=typeof h=='number'?RS.strId(h):h==null?null:txt(h);this.render()}getHint(){return this.hint??null}setHintTextColor(c){this.hintColor=typeof c=='number'?colorCss(c):c&&c.getDefaultColor?colorCss(c.getDefaultColor()):null;this.el.style.setProperty('--hint',this.hintColor)}
 setTextColor(c){if(c&&typeof c=='object')c=c.getDefaultColor();this.color=c;this.t.style.color=colorCss(c)}getCurrentTextColor(){return this.color??0xff212121|0}getTextColors(){return ColorStateListL.valueOf(this.getCurrentTextColor())}
 setTextSize(u,s){if(s===undefined){s=u;u=2}this.size=u==0?s:u==1?s:u==2?s:u==3?s*1.33:s;this.t.style.fontSize=px(this.size)}getTextSize(){return this.size}
 setTypeface(tf,st){const t=tf||{};const sty=st??t.style??0;this.t.style.fontWeight=sty&1||t.bold?'bold':t.w?t.w:'';this.t.style.fontStyle=sty&2?'italic':'';this.t.style.fontFamily=t.fam||'';this.tf_=tf}getTypeface(){return this.tf_||TYPEFACE.DEFAULT}
 setGravity(g){this.grav=g;const h=hg(g),v=vg(g),s=this.el.style;s.justifyContent=v&&v!='stretch'?v:'';// התחלה וסוף נקבעים לפי כיוון הטקסט עצמו; שמאל וימין הם מוחלטים
  const r=g&0x800000,k=g&7;this.t.style.textAlign=h=='center'?'center':k==3?(r?'start':'left'):k==5?(r?'end':'right'):'';s.alignItems=h=='center'?h:''}getGravity(){return this.grav}
 setSingleLine(b=true){this.t.classList.toggle('one',!!b)}setMaxLines(n){this.t.style.webkitLineClamp=n>0&&n<1000?n:'';this.t.classList.toggle('clamp',n>0&&n<1000);if(n==1)this.t.classList.add('one')}setLines(n){this.setMaxLines(n);this.el.style.minHeight=n>0?(n*1.25)+'em':''}setMinLines(n){this.el.style.minHeight=(n*1.25)+'em'}getLineCount(){return Math.max(1,Math.round(this.t.offsetHeight/(this.size*1.25)))}getMaxLines(){return parseInt(this.t.style.webkitLineClamp)||-1}
 setEllipsize(e){this.t.classList.toggle('ell',!!e)}setAllCaps(b){this.t.style.textTransform=b?'uppercase':''}setLineSpacing(a,m){this.t.style.lineHeight=a?'calc('+(1.2*(m||1)).toFixed(2)+'em + '+px(a)+')':(1.2*(m||1)).toFixed(2)}setLetterSpacing(s){this.t.style.letterSpacing=s+'em'}setIncludeFontPadding(){}setShadowLayer(r,dx,dy,c){this.t.style.textShadow=px(dx)+' '+px(dy)+' '+px(r)+' '+colorCss(c)}setPaintFlags(f){this.t.style.textDecoration=f&8?'underline':f&16?'line-through':''}getPaintFlags(){return 0}setTextIsSelectable(b){this.el.style.userSelect=b?'text':''}setHorizontallyScrolling(){}setMarqueeRepeatLimit(){}setMaxEms(){}setMinEms(){}setEms(){}setMaxWidth(w){this.el.style.maxWidth=px(w)}setMinWidth(w){this.el.style.minWidth=px(w)}setMaxHeight(h){this.el.style.maxHeight=px(h)}setMinHeight(h){this.el.style.minHeight=px(h)}setWidth(w){this.el.style.width=px(w)}setHeight(h){this.el.style.minHeight=this.el.style.maxHeight=px(h)}setAutoSizeTextTypeWithDefaults(){}setAutoSizeTextTypeUniformWithConfiguration(){}setBreakStrategy(){}setHyphenationFrequency(){}setJustificationMode(){}setFallbackLineSpacing(){}setLineHeight(h){this.t.style.lineHeight=px(h)}setElegantTextHeight(){}setFontFeatureSettings(){}setTextLocale(){}setTextScaleX(){}setCursorVisible(){}setLinksClickable(){}setMovementMethod(){}setHighlightColor(){}setLinkTextColor(){}setAutoLinkMask(){}setTransformationMethod(t){if(t&&t.$pw)this.setInputType&&this.setInputType(129)}setRawInputType(){}setImeOptions(){}setImeActionLabel(){}setPrivateImeOptions(){}setSelectAllOnFocus(){}setShowSoftInputOnFocus(){}setKeyListener(){}setFilters(f){this.filters=f}getFilters(){return this.filters||[]}setSpannableFactory(){}setEditableFactory(){}setTextAppearance(a,b){const id=b??a;const v=RS.val({t:1,d:id});if(v&&v.t=='bag'){const bag=RS.bagAll(id);for(const k in bag){const n=ATTR_ID[k];if(n=='textSize')this.setTextSize(0,RS.dim(bag[k]));if(n=='textColor'){const c=RS.colorInt(bag[k]);this.setTextColor(c)}if(n=='textStyle'){const s=RS.int(bag[k],0);this.t.style.fontWeight=s&1?'bold':''}}}}
 addTextChangedListener(w){this.watchers.push(w)}removeTextChangedListener(w){this.watchers=this.watchers.filter(x=>x!==w)}
 setOnEditorActionListener(l){this.editL=l}
 setCompoundDrawablesWithIntrinsicBounds(l,t,r,b){const g=x=>typeof x=='number'?(x?loadDrawable(x):null):x;this.cds=[g(l),g(t),g(r),g(b)];this.applyCds()}
 setCompoundDrawablesRelativeWithIntrinsicBounds(s,t,e,b){const g=x=>typeof x=='number'?(x?loadDrawable(x):null):x;this.cds=isRtl()?[g(e),g(t),g(s),g(b)]:[g(s),g(t),g(e),g(b)];this.applyCds()}
 setCompoundDrawables(l,t,r,b){this.cds=[l,t,r,b];this.applyCds()}setCompoundDrawablesRelative(s,t,e,b){this.setCompoundDrawablesRelativeWithIntrinsicBounds(s,t,e,b)}getCompoundDrawables(){return this.cds.slice()}getCompoundDrawablesRelative(){return this.cds.slice()}setCompoundDrawablePadding(p){this.cdPad=p;this.applyCds()}setCompoundDrawableTintList(l){this.cdTint=l?l.getDefaultColor():null;this.applyCds()}
 applyCds(){this.el.querySelectorAll(':scope>.cd').forEach(e=>e.remove());const mk=(d,where)=>{if(!d)return;const i=document.createElement('img');i.className='cd cd'+where;const u=this.cdTint!=null&&d.xml?vectorSvg(d.xml,this.cdTint)[0]:d.url();if(u)i.src=u;else{Object.assign(i.style,d.css());i.src='data:image/gif;base64,R0lGODlhAQABAAAAACw='}const[bw,bh]=[d.bounds[2]-d.bounds[0],d.bounds[3]-d.bounds[1]];const w=bw>0?bw:d.w()>0?d.w():24,h=bh>0?bh:d.h()>0?d.h():24;i.style.width=px(w);i.style.height=px(h);i.style.margin=px(this.cdPad||4);return i};
  const[l,t,r,b]=this.cds;const has=l||r;this.el.classList.toggle('cdrow',!!has);if(has){const L=mk(l,'l'),R=mk(r,'r');if(L)this.el.prepend(L);if(R)this.el.append(R)}if(t){const T=mk(t,'t');this.el.prepend(T)}if(b){this.el.append(mk(b,'b'))}}
 getEditableText(){return editable(this)}getLayout(){const self=this;return{getLineCount:()=>self.getLineCount(),getLineTop:()=>0,getLineBottom:()=>self.getHeight(),getLineForOffset:()=>0,getLineStart:()=>0,getLineEnd:()=>self.text.length,getEllipsisCount:()=>0,getWidth:()=>self.getWidth(),getHeight:()=>self.getHeight(),getLineWidth:()=>self.t.offsetWidth,getPrimaryHorizontal:()=>0,getLineForVertical:()=>0,getOffsetForHorizontal:()=>0}}
 getPaint(){const p=new PaintL();p.$init();p.ts=this.size;return p}getLineHeight(){return Math.round(this.size*1.25)}getBaseline(){return Math.round(this.size)}getSelectionStart(){return-1}getSelectionEnd(){return-1}hasSelection(){return false}
 onEditorAction(){}setError(e){if(e)host.toast(txt(e))}getError(){return null}setAutofillHints(){}setTextKeepState(t){this.setText(t)}isTextSelectable(){return false}setCustomSelectionActionModeCallback(){}setCustomInsertionActionModeCallback(){}setOnContextClickListener(){}beginBatchEdit(){}endBatchEdit(){}
 setTextAlignment(a){if(a==4)this.t.style.textAlign='center';else if(a==5||a==2)this.t.style.textAlign='start';else if(a==6||a==3)this.t.style.textAlign='end'}
}
const editable=tv=>{const e=Object.create(EditableP);e.tv=tv;return e};
const EditableP={toString(){return this.tv.text},length(){return this.tv.text.length},clear(){this.tv.setText('')},append(t){this.tv.setText(this.tv.text+txt(t));return this},charAt(i){return this.tv.text.charCodeAt(i)},subSequence(a,b){return this.tv.text.substring(a,b)},
 replace(a,b,t){const s=this.tv.text;this.tv.setText(s.slice(0,a)+txt(t)+s.slice(b));return this},delete(a,b){const s=this.tv.text;this.tv.setText(s.slice(0,a)+s.slice(b));return this},insert(i,t){const s=this.tv.text;this.tv.setText(s.slice(0,i)+txt(t)+s.slice(i));return this},
 getSpans(){return[]},setSpan(){},removeSpan(){},getFilters(){return[]},setFilters(){},equals(o){return this===o},hashCode(){return Str.hashCode(this.tv.text)},$cn:'Landroid/text/Editable;',chars(){return Str.chars(this.tv.text)},isEmpty(){return!this.tv.text.length}};
Str.$editable=true;
def(['android.widget.TextView','androidx.appcompat.widget.AppCompatTextView','com.google.android.material.textview.MaterialTextView','android.widget.TextClock','android.widget.Chronometer','android.widget.CheckedTextView'],TextViewL);
TextViewL.BufferType={NORMAL:{},SPANNABLE:{},EDITABLE:{}};def('android.widget.TextView$BufferType',TextViewL.BufferType);
class TextClockL extends TextViewL{afterInit(){this.f24='HH:mm';this.f12='h:mm a';this.upd();this.iv=setInterval(()=>this.upd(),1000)}setFormat24Hour(f){this.f24=f;this.upd()}setFormat12Hour(f){this.f12=f;this.upd()}upd(){const f=new SDF();f.$init(String(this.f24||'HH:mm'));this.setText(f.format(Date.now()))}is24HourModeEnabled(){return true}setTimeZone(){}}
def('android.widget.TextClock',TextClockL);
class ChronoL extends TextViewL{afterInit(){this.base=performance.now();this.setText('00:00')}setBase(b){this.base=b}getBase(){return this.base}start(){clearInterval(this.iv);this.iv=setInterval(()=>{const s=Math.max(0,Math.floor((SystemClock.elapsedRealtime()-this.base)/1000));this.setText(String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'));if(this.tickL)vm.safe(()=>vm.call(this.tickL,'onChronometerTick',[this.$J]))},1000)}stop(){clearInterval(this.iv)}setOnChronometerTickListener(l){this.tickL=l}setFormat(){}setCountDown(){}}
def('android.widget.Chronometer',ChronoL);
class ButtonL extends TextViewL{
 constructor(){super();this.el.classList.add('btn');this.setGravity(17);this.clickable=true}
 applyXml(x){super.applyXml(x);if(!x.has('textAllCaps')&&!/Material/.test(x.el.tag))this.t.style.textTransform='';const ic=x.ref('icon');if(ic){this.cds[0]=loadDrawable(ic);this.applyCds()}if(x.has('cornerRadius'))this.el.style.borderRadius=px(x.dim('cornerRadius'));if(x.has('iconTint')){this.cdTint=RS.colorInt(x.raw('iconTint'));this.applyCds()}}
 bgChanged(){this.el.classList.toggle('custombg',!!this.bg)}
 setIcon(d){this.cds[0]=d;this.applyCds()}setIconResource(id){this.setIcon(loadDrawable(id))}setIconTint(l){this.cdTint=l?l.getDefaultColor():null;this.applyCds()}setIconSize(){}setIconGravity(){}setCornerRadius(r){this.el.style.borderRadius=px(r)}setStrokeColor(){}setStrokeWidth(){}setRippleColor(){}setIconPadding(){}
}
def(['android.widget.Button','androidx.appcompat.widget.AppCompatButton','com.google.android.material.button.MaterialButton'],ButtonL);
// ---------- EditText ----------
class EditTextL extends TextViewL{
 constructor(){super();this.t.remove();this.el.classList.add('et');this.mkInput(false,'text');this.grav=0x800013}
 mkInput(multi,type){const old=this.inp;const i=document.createElement(multi?'textarea':'input');if(!multi)i.type=type||'text';i.className='inp';if(old){i.value=old.value;i.placeholder=old.placeholder;i.style.cssText=old.style.cssText;old.replaceWith(i)}else this.el.append(i);this.inp=i;this.t=i;
  i.addEventListener('input',()=>{let v=i.value;if(this.maxLen>0&&v.length>this.maxLen){v=v.slice(0,this.maxLen);i.value=v}const old=this.text;this.text=v;vm.safe(()=>this.fireWatch(old))});
  i.addEventListener('keydown',e=>{if(e.key=='Enter'&&!(i.tagName=='TEXTAREA')){if(this.editL){e.preventDefault();vm.safe(()=>vm.call(this.editL,'onEditorAction',[this.$J,this.imeAction||6,null]))}}if(this.keyL){const ke=new KeyEventL();ke.$init(0,e.key=='Enter'?66:e.key=='Backspace'?67:0);vm.safe(()=>vm.call(this.keyL,'onKey',[this.$J,ke.kc,ke]))}});
  i.addEventListener('click',e=>e.stopPropagation())}
 applyXml(x){super.applyXml(x);const it=x.has('inputType')?x.int('inputType',1):null;if(it!=null)this.setInputType(it);const ml=x.int('maxLength',0);if(ml>0)this.maxLen=ml;if(x.has('lines')&&x.int('lines',1)>1||x.has('minLines')&&x.int('minLines',1)>1)this.toMulti();if(x.has('imeOptions'))this.imeAction=x.int('imeOptions',6)&255;if(x.has('enabled')&&!x.bool('enabled',true))this.inp.disabled=true;if(x.has('focusable')&&!x.bool('focusable',true))this.inp.readOnly=true}
 toMulti(){if(this.inp.tagName!='TEXTAREA'){this.mkInput(true);this.inp.rows=3}}
 render(){if(!this.inp)return;if(this.inp.value!==this.text)this.inp.value=this.text;this.inp.placeholder=this.hint||''}
 setSingleLine(b=true){if(!b)this.toMulti()}setMaxLines(n){if(n>1)this.toMulti()}setLines(n){if(n>1){this.toMulti();this.inp.rows=n}}setMinLines(n){if(n>1){this.toMulti();this.inp.rows=n}}
 setInputType(t){this.itype=t;const cls=t&15,vari=t&0xff0;let type='text',mode='text';if(cls==2){mode=(t&0x2000)?'decimal':'numeric';if(vari==0x10)type='password'}else if(cls==3){mode='tel';type='tel'}else if(cls==4){type=vari==0x10?'date':vari==0x20?'time':'text'}else if(cls==1){if(vari==0x80||vari==0x90||vari==0xe0)type=vari==0x90?'text':'password';else if(vari==0x20||vari==0xd0)type='email',mode='email';else if(vari==0x10)type='url',mode='url'}
  if(t&0x20000)this.toMulti();else if(this.inp.tagName!='TEXTAREA')this.inp.type=type;this.inp.inputMode=mode}
 getInputType(){return this.itype??1}
 setTextColor(c){super.setTextColor(c);this.inp.style.color=colorCss(this.color)}
 setTextSize(u,s){super.setTextSize(u,s);this.inp.style.fontSize=px(this.size)}
 setGravity(g){this.grav=g;const h=hg(g);this.inp.style.textAlign=h=='center'?'center':h=='flex-end'?'end':'';const v=vg(g);this.el.style.alignItems=v&&v!='stretch'?v:''}
 setSelection(a,b){try{this.inp.setSelectionRange(a,b??a)}catch(e){}}selectAll(){this.inp.select()}extendSelection(){}getSelectionStart(){return this.inp.selectionStart??0}getSelectionEnd(){return this.inp.selectionEnd??0}
 setEnabled(b){super.setEnabled(b);this.inp.disabled=!b}setFocusable(b){this.inp.readOnly=!b}setFocusableInTouchMode(b){if(b===false)this.inp.readOnly=true}setKeyListener(k){if(k==null)this.inp.readOnly=true}setCursorVisible(){}setTypeface(t,s){super.setTypeface(t,s);this.inp.style.fontWeight=this.t.style.fontWeight}
 setFilters(f){this.filters=f;for(const x of f||[])if(x&&x.$max)this.maxLen=x.$max}setError(e){this.el.classList.toggle('err',!!e);if(e)this.inp.title=txt(e)}getError(){return null}
 requestFocus(){try{this.inp.focus({preventScroll:true})}catch(e){}return true}setShowSoftInputOnFocus(){}setTransformationMethod(t){if(t&&t.$pw)this.inp.type='password';else if(this.inp.type=='password')this.inp.type='text'}
}
def(['android.widget.EditText','androidx.appcompat.widget.AppCompatEditText','com.google.android.material.textfield.TextInputEditText','android.widget.AutoCompleteTextView','androidx.appcompat.widget.AppCompatAutoCompleteTextView','android.widget.MultiAutoCompleteTextView','com.google.android.material.textfield.MaterialAutoCompleteTextView','android.inputmethodservice.ExtractEditText','android.widget.SearchView$SearchAutoComplete'],EditTextL);
EditTextL.prototype.setAdapter=function(a){this.adapter=a;const id='dl'+(++vm.ids);const dl=document.createElement('datalist');dl.id=id;this.el.append(dl);this.inp.setAttribute('list',id);const fill=()=>{dl.innerHTML='';const n=Math.min(500,vm.call(a,'getCount')|0);for(let i=0;i<n;i++){const o=document.createElement('option');o.value=txt(vm.call(a,'getItem',[i]));dl.append(o)}};fill();a.$obs=(a.$obs||[]);(a.$b||a).$obs=[...((a.$b||a).$obs||[]),fill]};
EditTextL.prototype.setThreshold=function(){};EditTextL.prototype.setOnItemClickListener=function(l){this.itemL=l;this.inp.addEventListener('change',()=>{const a=this.adapter;if(!a)return;const n=vm.call(a,'getCount')|0;for(let i=0;i<n;i++)if(txt(vm.call(a,'getItem',[i]))==this.inp.value){vm.safe(()=>vm.call(l,'onItemClick',[null,this.$J,i,i]));break}})};
EditTextL.prototype.showDropDown=function(){};EditTextL.prototype.dismissDropDown=function(){};EditTextL.prototype.setDropDownBackgroundDrawable=function(){};EditTextL.prototype.setDropDownHeight=function(){};EditTextL.prototype.getAdapter=function(){return this.adapter||null};EditTextL.prototype.setOnDismissListener=function(){};EditTextL.prototype.setDropDownWidth=function(){};EditTextL.prototype.setDropDownVerticalOffset=function(){};EditTextL.prototype.isPopupShowing=function(){return false};
EditTextL.prototype.setTokenizer=function(){};
// ---------- CheckBox / Switch / Radio ----------
class CompoundL extends ButtonL{
 constructor(){super();this.el.classList.remove('btn');this.el.classList.add('cb');this.box=document.createElement('i');this.box.className='box';this.el.prepend(this.box);this.checked=false;this.setGravity(0x800013);this.el.addEventListener('click',e=>{if(!this.enabled)return;e.stopPropagation();vm.safe(()=>{this.toggle();if(this.onClickL)vm.call(this.onClickL,'onClick',[this.$J])})})}
 applyXml(x){super.applyXml(x);this.t.style.textTransform='';if(x.has('checked'))this.setCheckedSilently(x.bool('checked'));const on=x.str('textOn');if(on!=null)this.textOn=on}
 setOnClickListener(l){this.onClickL=l}
 toggle(){this.setChecked(this.isRadio?true:!this.checked)}
 setCheckedSilently(b){this.checked=!!b;this.el.classList.toggle('on',this.checked)}
 setChecked(b){b=!!b;if(b===this.checked)return;this.setCheckedSilently(b);if(this.isRadio&&b&&this.group)this.group.check(this.vid);if(this.chL)vm.call(this.chL,'onCheckedChanged',[this.$J,b])}
 isChecked(){return this.checked}setOnCheckedChangeListener(l){this.chL=l}
 setButtonDrawable(){}setButtonTintList(){}setThumbTintList(){}setTrackTintList(){}setThumbResource(){}setTrackResource(){}setThumbDrawable(){}setTrackDrawable(){}setTextOn(){}setTextOff(){}setShowText(){}setSwitchMinWidth(){}setSwitchPadding(){}setUseMaterialThemeColors(){}setThumbIconDrawable(){}
}
def(['android.widget.CheckBox','androidx.appcompat.widget.AppCompatCheckBox','com.google.android.material.checkbox.MaterialCheckBox','android.widget.CompoundButton'],CompoundL);
class SwitchL extends CompoundL{constructor(){super();this.el.classList.add('sw');this.el.append(this.box)}}
def(['android.widget.Switch','androidx.appcompat.widget.SwitchCompat','com.google.android.material.switchmaterial.SwitchMaterial','com.google.android.material.materialswitch.MaterialSwitch','android.widget.ToggleButton'],SwitchL);
class RadioL extends CompoundL{constructor(){super();this.isRadio=true;this.el.classList.add('rb')}}
def(['android.widget.RadioButton','androidx.appcompat.widget.AppCompatRadioButton','com.google.android.material.radiobutton.MaterialRadioButton'],RadioL);
class ChipL extends CompoundL{constructor(){super();this.el.classList.add('chip');this.box.style.display='none'}setCheckable(b){this.checkable=b}toggle(){if(this.checkable)super.toggle()}setChipBackgroundColor(){}setChipStrokeColor(){}setChipIcon(){}setCloseIconVisible(){}setOnCloseIconClickListener(){}setChipStrokeWidth(){}setChipCornerRadius(){}setCheckedIconVisible(){}}
def(['com.google.android.material.chip.Chip'],ChipL);
// ---------- ImageView ----------
class ImageViewL extends View{
 constructor(){super();this.img=document.createElement('img');this.img.className='iv';this.img.draggable=false;this.el.append(this.img);this.el.classList.add('ivw');this.scale='contain';this.img.onload=()=>{this.natural();host.relayoutSoon()};this.img.style.visibility='hidden'}
 applyXml(x){super.applyXml(x);const r=x.ref('src')||x.ref('srcCompat');if(r)this.setImageResource(r);else if(x.has('src')){const v=RS.val(x.raw('src'));if(v&&v.t>=0x1c){this.setImageDrawable(Object.assign(new ColorDrawable(),{c:v.d|0}))}}
  const st=x.raw('scaleType');if(st){const v=RS.val(st);this.setScaleTypeN(v&&v.t==3?v.s:RS.int(st,3))}if(x.has('tint')){this.tint=RS.colorInt(x.raw('tint'));this.refresh()}if(x.bool('adjustViewBounds'))this.adjust=true}
 setImageResource(id){this.setImageDrawable(id?loadDrawable(id):null)}
 setImageDrawable(d){if(this.dr&&this.dr.owners)this.dr.owners.delete(this);this.dr=d||null;if(d)(d.owners||(d.owners=new Set())).add(this);this.refresh()}
 drawableChanged(d){if(d===this.dr)this.refresh();else super.drawableChanged(d)}
 refresh(){const d=this.dr,i=this.img;i.style.background='';i.style.borderRadius='';
  if(!d){i.removeAttribute('src');i.style.visibility='hidden';return}
  const u=this.tint!=null?tintedUrl(d,this.tint):d.url();
  if(u){if(i.src!==u)i.src=u;i.style.visibility='';if(this.tint!=null&&!d.xml){i.style.filter=''}}
  else{const c=d.css();i.removeAttribute('src');i.style.visibility='';Object.assign(i.style,{background:c.background||'',borderRadius:c.borderRadius||'',boxShadow:c.boxShadow||''});i.src='data:image/gif;base64,R0lGODlhAQABAAAAACw='}
  this.natural()}
 natural(){const d=this.dr;if(!d)return;let w=d.w(),h=d.h();if((w<=0||h<=0)&&this.img.naturalWidth&&d.bmp){w=this.img.naturalWidth;h=this.img.naturalHeight}this.nat=[w,h];this.applyOwnSize()}
 applyOwnSize(){const lp=this.lp,[w,h]=this.nat||[0,0],s=this.img.style;s.width=s.height='';if(!lp)return;
  if(lp.width==WRAP&&w>0)s.width=px(lp.height>=0&&h>0&&this.adjust?lp.height*w/h:w);if(lp.height==WRAP&&h>0)s.height=px(lp.width>=0&&w>0&&this.adjust?lp.width*h/w:h);
  if(lp.width==WRAP&&w<=0)s.width='';if(lp.height==WRAP&&h<=0)s.height=''}
 setImageBitmap(b){if(!b){this.setImageDrawable(null);return}const d=new BmpDrawable();d.$init(b);this.setImageDrawable(d);b.onChange=()=>this.refresh()}
 setImageURI(u){const s=u?u.toString():'';const f=VFS.uriBlob&&VFS.uriBlob(s);if(f){const d=new UrlDrawable();d.$init(f,-1,-1);this.setImageDrawable(d)}else if(/^https?:/.test(s)){const d=new UrlDrawable();d.$init(s,-1,-1);this.setImageDrawable(d)}}
 setImageIcon(ic){if(ic&&ic.d)this.setImageDrawable(ic.d)}
 getDrawable(){return this.dr}
 setScaleTypeN(n){const m={0:'matrix',1:'fill',2:'contain',3:'contain',4:'contain',5:'none',6:'cover',7:'scale-down',matrix:'none',fitXY:'fill',fitStart:'contain',fitCenter:'contain',fitEnd:'contain',center:'none',centerCrop:'cover',centerInside:'scale-down'}[n]||'contain';this.img.style.objectFit=m=='matrix'?'none':m;this.img.style.objectPosition=n==2||n=='fitStart'?'top left':n==4||n=='fitEnd'?'bottom right':''}
 setScaleType(t){this.setScaleTypeN(t&&t.$n!=null?t.$n:3)}getScaleType(){return SCALE.FIT_CENTER}
 setColorFilter(c){this.tint=typeof c=='number'?c:c&&c.color!=null?c.color:null;this.refresh()}clearColorFilter(){this.tint=null;this.refresh()}setImageTintList(l){this.tint=l?l.getDefaultColor():null;this.refresh()}setImageTintMode(){}getImageTintList(){return null}
 setAdjustViewBounds(b){this.adjust=b;this.applyOwnSize()}setImageAlpha(a){this.img.style.opacity=a/255}setAlpha(a){if(a>1)this.setImageAlpha(a);else super.setAlpha(a)}setMaxHeight(h){this.img.style.maxHeight=px(h)}setMaxWidth(w){this.img.style.maxWidth=px(w)}setImageLevel(){}setImageMatrix(){}setCropToPadding(){}setBaselineAlignBottom(){}setImageState(){}
}
const SCALE={};['MATRIX','FIT_XY','FIT_START','FIT_CENTER','FIT_END','CENTER','CENTER_CROP','CENTER_INSIDE'].forEach((k,i)=>SCALE[k]={$n:i,name:()=>k,ordinal:()=>i});
def(['android.widget.ImageView','androidx.appcompat.widget.AppCompatImageView','com.google.android.material.imageview.ShapeableImageView','de.hdodenhof.circleimageview.CircleImageView'],ImageViewL);def('android.widget.ImageView$ScaleType',SCALE);
class ImageButtonL extends ImageViewL{constructor(){super();this.el.classList.add('ibtn');this.clickable=true}}
def(['android.widget.ImageButton','androidx.appcompat.widget.AppCompatImageButton'],ImageButtonL);
class FabL extends ImageButtonL{constructor(){super();this.el.classList.add('fab')}show(){this.setVisibility(0)}hide(){this.setVisibility(8)}setSize(){}setCustomSize(){}setSupportImageTintList(l){this.setImageTintList(l)}setRippleColor(){}setCompatElevation(){}setUseCompatPadding(){}setExpanded(){}extend(){}shrink(){}setText(t){this.el.title=txt(t)}setIcon(d){this.setImageDrawable(d)}setIconResource(id){this.setImageResource(id)}isOrWillBeShown(){return this.vis==0}}
def(['com.google.android.material.floatingactionbutton.FloatingActionButton','com.google.android.material.floatingactionbutton.ExtendedFloatingActionButton'],FabL);
// ---------- ProgressBar / SeekBar ----------
class ProgressL extends View{
 constructor(){super();this.el.classList.add('pb');this.max=100;this.p=0;this.min=0;this.ind=true;this.bar=document.createElement('i');this.el.append(this.bar)}
 applyXml(x){super.applyXml(x);const st=x.raw('style');const horiz=st&&/Horizontal/i.test(RS.name(st.d)||'')||/Linear|Horizontal/.test(x.el.tag)||x.has('progress')||x.has('max');this.setIndeterminate(x.has('indeterminate')?x.bool('indeterminate'):!horiz);if(x.has('max'))this.max=x.int('max',100);if(x.has('progress'))this.setProgress(x.int('progress',0))}
 setIndeterminate(b){this.ind=b;this.el.classList.toggle('ind',!!b);this.upd()}isIndeterminate(){return this.ind}
 setMax(m){this.max=m;this.upd()}getMax(){return this.max}setMin(m){this.min=m;this.upd()}getMin(){return this.min}setProgress(p,a){this.p=Math.max(this.min,Math.min(this.max,p));this.upd()}getProgress(){return this.p}incrementProgressBy(d){this.setProgress(this.p+d)}setSecondaryProgress(){}setProgressCompat(p){this.setProgress(p)}
 upd(){this.bar.style.width=this.ind?'':((this.p-this.min)/Math.max(1,this.max-this.min)*100)+'%'}setProgressTintList(l){this.bar.style.background=l?colorCss(l.getDefaultColor()):''}setProgressDrawable(){}setIndeterminateTintList(l){this.el.style.color=l?colorCss(l.getDefaultColor()):''}setIndeterminateDrawable(){}setProgressBackgroundTintList(){}setIndicatorColor(...c){if(c[0]!=null)this.bar.style.background=colorCss(c[0])}setTrackColor(){}setTrackCornerRadius(){}setTrackThickness(){}setIndicatorSize(){}setShowAnimationBehavior(){}
}
def(['android.widget.ProgressBar','androidx.core.widget.ContentLoadingProgressBar','com.google.android.material.progressindicator.LinearProgressIndicator','com.google.android.material.progressindicator.CircularProgressIndicator'],ProgressL);
class SeekL extends View{
 constructor(){super();this.el.classList.add('sk');const r=this.r=document.createElement('input');r.type='range';r.min=0;r.max=100;r.value=0;this.el.append(r);
  r.addEventListener('pointerdown',e=>{e.stopPropagation();if(this.skL)vm.safe(()=>vm.call(this.skL,'onStartTrackingTouch',[this.$J]))});
  r.addEventListener('input',()=>{if(this.skL)vm.safe(()=>vm.call(this.skL,'onProgressChanged',[this.$J,+r.value,true]))});
  r.addEventListener('change',()=>{if(this.skL)vm.safe(()=>vm.call(this.skL,'onStopTrackingTouch',[this.$J]))});r.addEventListener('click',e=>e.stopPropagation())}
 applyXml(x){super.applyXml(x);if(x.has('max'))this.setMax(x.int('max',100));if(x.has('progress'))this.setProgress(x.int('progress',0));if(x.has('valueTo'))this.setMax(+x.int('valueTo',100))}
 setMax(m){this.r.max=m}getMax(){return+this.r.max}setMin(m){this.r.min=m}getMin(){return+this.r.min}setProgress(p){const o=+this.r.value;this.r.value=p;if(o!=+this.r.value&&this.skL)vm.call(this.skL,'onProgressChanged',[this.$J,+this.r.value,false])}getProgress(){return+this.r.value}setOnSeekBarChangeListener(l){this.skL=l}incrementProgressBy(d){this.setProgress(this.getProgress()+d)}
 setRating(v){this.r.value=v}getRating(){return+this.r.value}setNumStars(n){this.r.max=n}setStepSize(){}setOnRatingBarChangeListener(l){this.r.addEventListener('input',()=>vm.safe(()=>vm.call(l,'onRatingChanged',[this.$J,+this.r.value,true])))}setIsIndicator(){}
 setThumb(){}setProgressDrawable(){}setThumbTintList(){}setProgressTintList(){}setKeyProgressIncrement(){}setSecondaryProgress(){}setSplitTrack(){}setThumbOffset(){}setProgressBackgroundTintList(){}
 // Material Slider
 setValue(v){this.r.value=v}getValue(){return+this.r.value}setValueFrom(v){this.r.min=v}setValueTo(v){this.r.max=v}addOnChangeListener(l){this.r.addEventListener('input',()=>vm.safe(()=>vm.call(l,'onValueChange',[this.$J,+this.r.value,true])))}
}
def(['android.widget.SeekBar','androidx.appcompat.widget.AppCompatSeekBar','android.widget.RatingBar','com.google.android.material.slider.Slider','android.widget.AbsSeekBar'],SeekL);
// ---------- Space / View כללי ----------
def(['android.widget.Space','android.view.SurfaceView','android.view.TextureView','android.opengl.GLSurfaceView','android.widget.VideoView','android.widget.CalendarView','android.widget.DatePicker','android.widget.TimePicker','com.google.android.material.divider.MaterialDivider'],class extends View{});
// ---------- Toolbar ----------
class ToolbarL extends ViewGroup{
 constructor(){super();this.kind='linear';this.orient=0;this.el.classList.remove('k-frame');this.el.classList.add('k-linear','tb');this.nav=document.createElement('i');this.nav.className='tbnav';this.tt=document.createElement('div');this.tt.className='tbtitle';this.cust=document.createElement('div');this.cust.className='tbcust';this.mn=document.createElement('div');this.mn.className='tbmenu';this.el.append(this.nav,this.tt,this.cust,this.mn);this.menu=null;this.nav.style.display='none'}
 inner(){return this.cust}
 applyXml(x){super.applyXml(x);const t=x.str('title');if(t)this.setTitle(t);const st=x.str('subtitle');if(st)this.setSubtitle(st);const tc=x.raw('titleTextColor');if(tc)this.tt.style.color=RS.color(tc);const n=x.ref('navigationIcon');if(n)this.setNavigationIcon(n);const m=x.ref('menu');if(m)this.inflateMenu(m)}
 setTitle(t){this.title=typeof t=='number'?RS.strId(t):t==null?'':txt(t);this.tt.firstChild?this.tt.firstChild.textContent=this.title:this.tt.append(document.createTextNode(this.title))}getTitle(){return this.title||''}
 setSubtitle(t){this.sub=t==null?'':txt(typeof t=='number'?RS.strId(t):t);let s=this.tt.querySelector('small');if(!s){s=document.createElement('small');this.tt.append(s)}s.textContent=this.sub}getSubtitle(){return this.sub||null}
 setTitleTextColor(c){this.tt.style.color=colorCss(c&&c.getDefaultColor?c.getDefaultColor():c)}setSubtitleTextColor(){}setTitleTextAppearance(){}setTitleCentered(b){this.tt.style.textAlign=b?'center':''}
 setNavigationIcon(d){if(typeof d=='number')d=d?loadDrawable(d):null;this.nav.style.display=d?'':'none';this.nav.innerHTML='';if(d){const u=d.xml?vectorSvg(d.xml,this.navTint??null)[0]:d.url();if(u){const i=new Image();i.src=u;this.nav.append(i)}else this.nav.textContent='←'}}
 setNavigationOnClickListener(l){this.nav.onclick=e=>{e.stopPropagation();vm.safe(()=>vm.call(l,'onClick',[this.$J]))}}setNavigationContentDescription(){}setNavigationIconTint(c){this.navTint=c}
 getMenu(){if(!this.menu){this.menu=new MenuL();this.menu.onChange=()=>this.drawMenu()}return this.menu}
 inflateMenu(id){inflateMenu(id,this.getMenu());this.drawMenu()}
 setOnMenuItemClickListener(l){this.menuL=l}
 drawMenu(){renderMenuBar(this.mn,this.menu,it=>{if(this.menuL)vm.call(this.menuL,'onMenuItemClick',[it]);else{const a=host.topActivity();if(a)host.menuSelect(a,it)}})}
 setLogo(){}setContentInsetsAbsolute(){}setContentInsetStartWithNavigation(){}setPopupTheme(){}setOverflowIcon(){}setTitleMargin(){}setTitleMarginStart(){}setCollapseIcon(){}setNavigationIconTint(){}dismissPopupMenus(){}hideOverflowMenu(){return false}showOverflowMenu(){return false}
}
def(['android.widget.Toolbar','androidx.appcompat.widget.Toolbar','com.google.android.material.appbar.MaterialToolbar'],ToolbarL);
class AppBarL extends LinearLayoutL{constructor(){super();this.setOrientation(1);this.el.classList.add('appbar')}setExpanded(){}addOnOffsetChangedListener(){}setLiftOnScroll(){}setStatusBarForeground(){}}
def(['com.google.android.material.appbar.AppBarLayout','com.google.android.material.appbar.CollapsingToolbarLayout'],AppBarL);
class CardL extends FrameLayoutL{constructor(){super();this.el.classList.add('cardv')}applyXml(x){super.applyXml(x);const r=x.dim('cardCornerRadius');if(r!=null)this.el.style.borderRadius=px(r);const c=x.raw('cardBackgroundColor');if(c)this.el.style.background=RS.color(c);const e=x.dim('cardElevation');if(e!=null)this.setCardElevation(e);const cp=x.dim('contentPadding');if(cp!=null)this.setPadding(cp,cp,cp,cp);const sw=x.dim('strokeWidth'),sc=x.raw('strokeColor');if(sw&&sc)this.el.style.border=px(sw)+' solid '+RS.color(sc)}
 setRadius(r){this.el.style.borderRadius=px(r)}getRadius(){return parseFloat(this.el.style.borderRadius)||8}setCardBackgroundColor(c){this.el.style.background=colorCss(c&&c.getDefaultColor?c.getDefaultColor():c)}setCardElevation(e){this.el.style.boxShadow=e>0?'0 '+px(e/2)+' '+px(e*1.5)+' rgba(0,0,0,.2)':'none'}setUseCompatPadding(){}setPreventCornerOverlap(){}setContentPadding(l,t,r,b){this.setPadding(l,t,r,b)}setStrokeColor(c){this.el.style.borderColor=colorCss(c)}setStrokeWidth(w){this.el.style.border=px(w)+' solid'}setMaxCardElevation(){}setCheckable(){}setChecked(){}setRippleColor(){}}
def(['androidx.cardview.widget.CardView','com.google.android.material.card.MaterialCardView','android.widget.CardView'],CardL);
// ---------- WebView ----------
class WebViewL extends View{
 constructor(){super();this.el.classList.add('wv');this.fr=document.createElement('iframe');this.fr.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups');this.el.append(this.fr);this.js={};this.settings=new WebSettingsL();this.url_=null;this.hist=[]}
 getSettings(){return this.settings}
 loadUrl(u){u=txt(u);if(/^javascript:/i.test(u)){this.evaluateJavascript(u.slice(11),null);return}this.url_=u;this.hist.push(u);
  if(/^file:\/\/\/android_asset\//.test(u))return this.loadAsset(u.replace('file:///android_asset/',''));
  if(/^file:/.test(u)){const p=u.replace(/^file:\/\//,'');const b=VFS.read(p);if(b)return this.loadDataWithBaseURL(u,new TextDecoder().decode(Uint8Array.from(b,x=>x&255)),'text/html','utf-8',null)}
  this.fr.removeAttribute('srcdoc');this.fr.src=u;this.cb('onPageStarted',[this.$J,u,null]);this.fr.onload=()=>this.cb('onPageFinished',[this.$J,u])}
 loadAsset(p){const html=host.P.bytes('assets/'+p);if(!html){this.loadDataWithBaseURL(null,'<p style="font-family:sans-serif">לא נמצא: '+p+'</p>','text/html');return}
  const doc=new DOMParser().parseFromString(new TextDecoder().decode(html),'text/html');const dir=p.includes('/')?p.slice(0,p.lastIndexOf('/')+1):'';
  const res=s=>{if(!s||/^(https?:|data:|blob:|#|javascript:|mailto:)/.test(s))return null;let path=s.startsWith('file:///android_asset/')?s.slice(22):dir+s;path=path.split('?')[0].split('#')[0];const parts=[];for(const x of path.split('/')){if(x=='..')parts.pop();else if(x&&x!='.')parts.push(x)}path=parts.join('/');const b=host.P.bytes('assets/'+path);if(!b)return null;const t=/\.css$/.test(path)?'text/css':/\.js$/.test(path)?'text/javascript':/\.svg$/.test(path)?'image/svg+xml':/\.png$/.test(path)?'image/png':/\.jpe?g$/.test(path)?'image/jpeg':/\.html?$/.test(path)?'text/html':/\.woff2?$/.test(path)?'font/woff2':/\.json$/.test(path)?'application/json':'';return URL.createObjectURL(new Blob([b],{type:t}))};
  this.res=res;
  for(const e of doc.querySelectorAll('[src],[href]')){for(const a of['src','href']){const v=e.getAttribute(a);if(v==null)continue;if(a=='href'&&e.tagName=='A'){continue}const u=res(v);if(u)e.setAttribute(a,u)}}
  this.loadDataWithBaseURL('file:///android_asset/'+p,'<!doctype html>'+doc.documentElement.outerHTML,'text/html','utf-8',null)}
 loadData(d,m,e){this.loadDataWithBaseURL(null,d,m,e,null)}
 loadDataWithBaseURL(b,d,m,e,h){d=txt(d);if(!b||!/^file:\/\/\/android_asset\//.test(b))this.res=null;if(m&&!/html/.test(m)&&!/^\s*</.test(d))d='<pre>'+d.replace(/</g,'&lt;')+'</pre>';this.url_=b||'about:blank';const bid=this.bid||(this.bid=++vm.ids);const bridge='<script>'+Object.keys(this.js).map(n=>'window['+JSON.stringify(n)+']=parent.__apxBridge('+JSON.stringify(n)+','+bid+');').join('')+(this.res&&/^file:\/\/\/android_asset\//.test(this.url_)?WV_ASSET_OBS.replace('BID',bid):'')+'</script>';
  window.__apxWV=window.__apxWV||{};window.__apxWV[this.bid||(this.bid=++vm.ids)]=this;
  this.fr.removeAttribute('src');this.fr.srcdoc=(d.includes('<head>')?d.replace('<head>','<head>'+bridge):bridge+d);this.cb('onPageStarted',[this.$J,this.url_,null]);this.fr.onload=()=>this.cb('onPageFinished',[this.$J,this.url_])}
 cb(n,a){if(this.client)vm.safe(()=>vm.call(this.client,n,a))}
 addJavascriptInterface(o,n){this.js[n]=o}removeJavascriptInterface(n){delete this.js[n]}
 evaluateJavascript(s,cb){let r=null;try{r=this.fr.contentWindow&&this.fr.contentWindow.eval(txt(s))}catch(e){}if(cb)vm.safe(()=>vm.call(cb,'onReceiveValue',[r===undefined?'null':JSON.stringify(r)]))}
 setWebViewClient(c){this.client=c}setWebChromeClient(c){this.chrome=c}getUrl(){return this.url_}getTitle(){try{return this.fr.contentDocument.title}catch(e){return''}}getOriginalUrl(){return this.url_}
 canGoBack(){return this.hist.length>1}goBack(){this.hist.pop();const u=this.hist.pop();if(u)this.loadUrl(u)}canGoForward(){return false}goForward(){}reload(){if(this.url_)this.loadUrl(this.url_)}stopLoading(){}clearCache(){}clearHistory(){this.hist=this.hist.slice(-1)}clearFormData(){}destroy(){}onPause(){}onResume(){}pauseTimers(){}resumeTimers(){}setDownloadListener(){}setInitialScale(){}getProgress(){return 100}requestFocusNodeHref(){}setFindListener(){}findAllAsync(){}clearMatches(){}setNetworkAvailable(){}getContentHeight(){return 0}zoomIn(){return false}zoomOut(){return false}setScrollBarStyle(){}setWebContentsDebuggingEnabled(){}postUrl(u){this.loadUrl(u)}flingScroll(){}
 static setWebContentsDebuggingEnabled(){}
}
window.__apxBridge=(n,id)=>new Proxy({},{get:(_,m)=>(...a)=>{const w=window.__apxWV[id];const o=w&&w.js[n];if(!o)return;let r;vm.safe(()=>{r=vm.call(o,m,a.map(x=>typeof x=='boolean'?x:x))});return r}});
class WebSettingsL extends JObject{}
for(const k of['setJavaScriptEnabled','setDomStorageEnabled','setAllowFileAccess','setBuiltInZoomControls','setDisplayZoomControls','setLoadWithOverviewMode','setUseWideViewPort','setSupportZoom','setCacheMode','setMediaPlaybackRequiresUserGesture','setUserAgentString','setDatabaseEnabled','setAllowContentAccess','setJavaScriptCanOpenWindowsAutomatically','setSupportMultipleWindows','setMixedContentMode','setTextZoom','setDefaultTextEncodingName','setAllowUniversalAccessFromFileURLs','setAllowFileAccessFromFileURLs','setGeolocationEnabled','setLoadsImagesAutomatically','setBlockNetworkImage','setAppCacheEnabled','setSaveFormData','setSavePassword','setRenderPriority','setLayoutAlgorithm','setDefaultFontSize','setMinimumFontSize','setOffscreenPreRaster','setSafeBrowsingEnabled','setForceDark','setAlgorithmicDarkeningAllowed','setNeedInitialFocus','setLightTouchEnabled','setStandardFontFamily','setPluginState','setEnableSmoothTransition','setDatabasePath','setAppCachePath','setGeolocationDatabasePath','setBlockNetworkLoads','setDisabledActionModeMenuItems'])WebSettingsL.prototype[k]=function(){};
WebSettingsL.prototype.getUserAgentString=()=>navigator.userAgent;WebSettingsL.prototype.getJavaScriptEnabled=()=>true;WebSettingsL.prototype.getTextZoom=()=>100;
def(['android.webkit.WebSettings'],WebSettingsL);Object.assign(WebSettingsL,{LOAD_DEFAULT:-1,LOAD_NO_CACHE:2,LOAD_CACHE_ELSE_NETWORK:1,MIXED_CONTENT_ALWAYS_ALLOW:0,getDefaultUserAgent:()=>navigator.userAgent,LayoutAlgorithm:{NORMAL:{},SINGLE_COLUMN:{},NARROW_COLUMNS:{},TEXT_AUTOSIZING:{}}});
def(['android.webkit.WebView'],WebViewL);
def(['android.webkit.WebViewClient','android.webkit.WebChromeClient'],class extends JObject{shouldOverrideUrlLoading(){return false}onPageFinished(){}onPageStarted(){}onReceivedError(){}onProgressChanged(){}onReceivedTitle(){}});
def('android.webkit.CookieManager',{getInstance:()=>({setAcceptCookie(){},setAcceptThirdPartyCookies(){},getCookie:()=>null,setCookie(){},removeAllCookies(){},flush(){},removeAllCookie(){},acceptCookie:()=>true})});
def('android.webkit.WebStorage',{getInstance:()=>({deleteAllData(){}})});
def('android.webkit.URLUtil',{isValidUrl:u=>/^\w+:/.test(u),isNetworkUrl:u=>/^https?:/.test(u),isHttpsUrl:u=>/^https:/.test(u),isHttpUrl:u=>/^http:/.test(u),guessFileName:(u)=>String(u).split('/').pop().split('?')[0]||'download',guessUrl:u=>u});
def('android.webkit.MimeTypeMap',{getSingleton:()=>({getMimeTypeFromExtension:e=>({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',mp3:'audio/mpeg',mp4:'video/mp4',pdf:'application/pdf',txt:'text/plain',html:'text/html',apk:'application/vnd.android.package-archive',json:'application/json',zip:'application/zip'})[String(e).toLowerCase()]||null,getExtensionFromMimeType:m=>({'image/png':'png','image/jpeg':'jpg','audio/mpeg':'mp3','video/mp4':'mp4','application/pdf':'pdf','text/plain':'txt'})[m]||null,hasExtension:()=>true}),getFileExtensionFromUrl:u=>{const m=/\.(\w+)(?:\?|#|$)/.exec(String(u));return m?m[1]:''}});
// ---------- רשימות: ListView / GridView / Spinner / RecyclerView ----------
class AdapterViewL extends ViewGroup{
 constructor(){super();this.kind='list';this.el.classList.remove('k-frame');this.el.classList.add('k-list');this.adapter=null;this.cells=[];this.choice=0;this.checked=new Set()}
 setAdapter(a){if(this.adapter&&(this.adapter.$b||this.adapter).$obs)(this.adapter.$b||this.adapter).$obs=(this.adapter.$b||this.adapter).$obs.filter(f=>f!==this.obs);this.adapter=a;if(a){const b=a.$b||a;this.obs=()=>this.redraw();(b.$obs||(b.$obs=[])).push(this.obs)}this.redraw()}
 getAdapter(){return this.adapter}
 redraw(){
  if(this.drawing)return;this.drawing=true;
  try{
   for(const c of this.cells){c.parent=null;c.el.remove()}this.cells=[];
   if(this.headers)for(const h of this.headers){h.el.remove()}
   const a=this.adapter;if(this.headers)for(const h of this.headers){this.el.append(h.el);h.parent=this}
   if(!a){this.drawEmpty(true);return}
   const n=Math.min(this.limit||600,vm.call(a,'getCount')|0);
   for(let i=0;i<n;i++){
    let v=vm.call(a,'getView',[i,null,this.$J]);if(!v)continue;v=v.$b||v;if(v.parent&&v.parent!==this)v.parent.removeView(v);
    v.parent=this;v.lp=v.lp||this.genLp(MATCH,WRAP);this.el.append(v.el);this.applyChild(v);this.cells.push(v);
    const pos=i;v.el.onclick=e=>{if(v.onClickL)return;e.stopPropagation();vm.safe(()=>{if(this.choice){if(this.choice==1)this.checked=new Set([pos]);else this.checked.has(pos)?this.checked.delete(pos):this.checked.add(pos);this.markChecked()}if(this.itemL)vm.call(this.itemL,'onItemClick',[this.$J,v.$J,pos,vm.call(a,'getItemId',[pos])??pos])})};
    if(this.longL)v.setOnLongClickListener({onLongClick:()=>!!vm.call(this.longL,'onItemLongClick',[this.$J,v.$J,pos,pos])});
   }
   if(this.footers)for(const f of this.footers){this.el.append(f.el);f.parent=this}
   this.drawEmpty(n==0);this.markChecked();attachTree(this);
  }finally{this.drawing=false}
  host.relayoutSoon();
 }
 drawEmpty(e){if(this.emptyV){this.emptyV.setVisibility(e?0:8);this.setVisibility(e?8:0)}}
 markChecked(){this.cells.forEach((c,i)=>{c.el.classList.toggle('sel',this.checked.has(i));if(c.setChecked&&this.choice)c.setCheckedSilently(this.checked.has(i))})}
 attach(){this.redraw()}
 setOnItemClickListener(l){this.itemL=l}setOnItemLongClickListener(l){this.longL=l;this.redraw()}getOnItemClickListener(){return this.itemL||null}performItemClick(v,p,id){if(this.itemL){vm.call(this.itemL,'onItemClick',[this.$J,v,p,id]);return true}return false}
 setEmptyView(v){this.emptyV=v&&(v.$b||v);this.drawEmpty(!this.adapter||(vm.call(this.adapter,'getCount')|0)==0)}getEmptyView(){return this.emptyV?this.emptyV.$J:null}
 addHeaderView(v){(this.headers||(this.headers=[])).push(v.$b||v);this.redraw()}addFooterView(v){(this.footers||(this.footers=[])).push(v.$b||v);this.redraw()}removeHeaderView(v){this.headers=(this.headers||[]).filter(x=>x!==(v.$b||v));(v.$b||v).el.remove();return true}removeFooterView(v){this.footers=(this.footers||[]).filter(x=>x!==(v.$b||v));(v.$b||v).el.remove();return true}getHeaderViewsCount(){return(this.headers||[]).length}getFooterViewsCount(){return(this.footers||[]).length}
 getCount(){return this.adapter?vm.call(this.adapter,'getCount')|0:0}getItemAtPosition(i){return this.adapter?vm.call(this.adapter,'getItem',[i]):null}getFirstVisiblePosition(){return 0}getLastVisiblePosition(){return this.cells.length-1}
 setSelection(i){const c=this.cells[i];if(c)c.el.scrollIntoView({block:'nearest'});this.sel=i}smoothScrollToPosition(i){this.setSelection(i)}setSelectionFromTop(i){this.setSelection(i)}getSelectedItemPosition(){return this.sel??-1}getSelectedItem(){return this.getItemAtPosition(this.sel??0)}
 setChoiceMode(m){this.choice=m}getChoiceMode(){return this.choice}setItemChecked(i,b){if(b){if(this.choice==1)this.checked.clear();this.checked.add(i)}else this.checked.delete(i);this.markChecked()}isItemChecked(i){return this.checked.has(i)}getCheckedItemPosition(){return this.checked.size?[...this.checked][0]:-1}getCheckedItemPositions(){const s=new SparseL();s.$init();for(const i of this.checked)s.put(i,true);return s}getCheckedItemCount(){return this.checked.size}clearChoices(){this.checked.clear();this.markChecked()}
 setDivider(){}setDividerHeight(){}setSelector(){}setDrawSelectorOnTop(){}setCacheColorHint(){}setFastScrollEnabled(){}setScrollingCacheEnabled(){}setTextFilterEnabled(){}setStackFromBottom(){}setTranscriptMode(){}setSmoothScrollbarEnabled(){}setOnScrollListener(l){this.scrollLst=l}setItemsCanFocus(){}setFooterDividersEnabled(){}setHeaderDividersEnabled(){}setRecyclerListener(){}setMultiChoiceModeListener(){}invalidateViews(){this.redraw()}deferNotifyDataSetChanged(){this.redraw()}
 setNumColumns(n){this.cols=n;this.el.style.gridTemplateColumns='repeat('+(n>0?n:2)+',minmax(0,1fr))';this.el.classList.add('k-gridlist')}getNumColumns(){return this.cols||1}setColumnWidth(){}setHorizontalSpacing(s){this.el.style.columnGap=px(s)}setVerticalSpacing(s){this.el.style.rowGap=px(s)}setStretchMode(){}setGravity(){}
}
Object.assign(AdapterViewL,{CHOICE_MODE_NONE:0,CHOICE_MODE_SINGLE:1,CHOICE_MODE_MULTIPLE:2,INVALID_POSITION:-1});
def(['android.widget.ListView','android.widget.AdapterView','android.widget.AbsListView','android.widget.ExpandableListView'],AdapterViewL);
class GridViewL extends AdapterViewL{constructor(){super();this.setNumColumns(2)}applyXml(x){super.applyXml(x);if(x.has('numColumns'))this.setNumColumns(x.int('numColumns',2));const hs=x.dim('horizontalSpacing'),vs=x.dim('verticalSpacing');if(hs)this.setHorizontalSpacing(hs);if(vs)this.setVerticalSpacing(vs)}}
def('android.widget.GridView',GridViewL);
class SpinnerL extends View{
 constructor(){super();this.el.classList.add('spin');this.s=document.createElement('select');this.el.append(this.s);this.s.addEventListener('change',()=>{this.sel=+this.s.value;if(this.selL)vm.safe(()=>vm.call(this.selL,'onItemSelected',[this.$J,this.$J,this.sel,this.sel]))});this.s.addEventListener('click',e=>e.stopPropagation());this.sel=0}
 applyXml(x){super.applyXml(x);const e=x.ref('entries');if(e){const v=RS.entry(e);if(v&&v.t=='bag'){this.items=Object.values(v.bag).map(t=>RS.str(t));this.fill()}}}
 setAdapter(a){this.adapter=a;const b=a&&(a.$b||a);if(b)(b.$obs||(b.$obs=[])).push(()=>this.fill());this.fill()}getAdapter(){return this.adapter}
 fill(){this.s.innerHTML='';let items=this.items||[];if(this.adapter){const n=Math.min(1000,vm.call(this.adapter,'getCount')|0);items=[];for(let i=0;i<n;i++){const v=vm.call(this.adapter,'getItem',[i]);items.push(txt(v))}}items.forEach((t,i)=>{const o=document.createElement('option');o.value=i;o.textContent=t;this.s.append(o)});if(this.sel<items.length)this.s.value=this.sel;
  if(this.selL&&items.length&&!this.fired){this.fired=true;setTimeout(()=>vm.safe(()=>vm.call(this.selL,'onItemSelected',[this.$J,this.$J,this.sel,this.sel])))}}
 setOnItemSelectedListener(l){this.selL=l;this.fired=false;if(this.s.options.length){this.fired=true;setTimeout(()=>vm.safe(()=>vm.call(l,'onItemSelected',[this.$J,this.$J,this.sel,this.sel])))}}
 setSelection(i){this.sel=i;this.s.value=i;if(this.selL)vm.call(this.selL,'onItemSelected',[this.$J,this.$J,i,i])}getSelectedItemPosition(){return this.sel}getSelectedItem(){return this.adapter?vm.call(this.adapter,'getItem',[this.sel]):this.items?this.items[this.sel]:null}getSelectedItemId(){return this.sel}getCount(){return this.s.options.length}getItemAtPosition(i){return this.adapter?vm.call(this.adapter,'getItem',[i]):this.items?.[i]??null}
 setPrompt(){}setDropDownWidth(){}setPopupBackgroundDrawable(){}setDropDownVerticalOffset(){}setOnItemClickListener(){}performClick(){this.s.focus();return true}setGravity(){}
}
def(['android.widget.Spinner','androidx.appcompat.widget.AppCompatSpinner'],SpinnerL);
// RecyclerView (מימוש ישיר ולא מתוך הספרייה)
class RecyclerL extends ViewGroup{
 constructor(){super();this.kind='list';this.el.classList.remove('k-frame');this.el.classList.add('k-list');this.adapter=null;this.holders=[];this.lm=null}
 setAdapter(a){this.adapter=a;if(a){const b=a.$b||a;b.$rv=this}this.redraw()}getAdapter(){return this.adapter}swapAdapter(a){this.setAdapter(a)}
 setLayoutManager(m){this.lm=m&&(m.$b||m);if(this.lm){this.lm.rv=this;const s=this.el.style;if(this.lm.span>1){this.el.classList.add('k-gridlist');s.gridTemplateColumns='repeat('+this.lm.span+',minmax(0,1fr))'}else{this.el.classList.remove('k-gridlist');s.gridTemplateColumns=''}this.el.classList.toggle('k-hlist',this.lm.orient==0&&!(this.lm.span>1))}this.redraw()}getLayoutManager(){return this.lm?this.lm.$J||this.lm:null}
 redraw(){
  if(this.drawing||!this.adapter)return;this.drawing=true;
  try{
   for(const h of this.holders){const v=h.itemView;v.parent=null;v.el.remove()}this.holders=[];
   const a=this.adapter,n=Math.min(800,vm.call(a,'getItemCount')|0);
   for(let i=0;i<n;i++){
    const type=vm.call(a,'getItemViewType',[i])|0;
    let h=vm.call(a,'onCreateViewHolder',[this.$J,type]);if(!h)continue;const hb=h.$b||h;
    hb.pos=i;hb.type=type;hb.$rv=this;
    if(vm.has(a,'onBindViewHolder'))vm.call(a,'onBindViewHolder',[h,i]);
    const v=hb.itemView&&(hb.itemView.$b||hb.itemView);if(!v)continue;
    if(v.parent&&v.parent!==this)v.parent.removeView(v);v.parent=this;v.lp=v.lp||this.genLp(MATCH,WRAP);this.el.append(v.el);this.applyChild(v);this.holders.push(hb);
   }
   attachTree(this);
  }finally{this.drawing=false}
  host.relayoutSoon();
 }
 applyChild(v){super.applyChild(v);if(this.lm&&this.lm.orient==0&&!(this.lm.span>1)){v.el.style.flexShrink='0';if(v.lp&&v.lp.width==MATCH)v.el.style.width='100%'}}
 addItemDecoration(){}removeItemDecoration(){}getItemDecorationCount(){return 0}setHasFixedSize(){}setItemAnimator(){}setNestedScrollingEnabled(){}addOnScrollListener(l){(this.scLs||(this.scLs=[])).push(l);this.el.addEventListener('scroll',()=>vm.safe(()=>vm.call(l,'onScrolled',[this.$J,0,1])))}removeOnScrollListener(){}clearOnScrollListeners(){}setItemViewCacheSize(){}setRecycledViewPool(){}getRecycledViewPool(){return new Stub('Landroidx/recyclerview/widget/RecyclerView$RecycledViewPool;')}addOnItemTouchListener(){}setOnFlingListener(){}setOverScrollMode(){}setClipToPadding(){}setScrollingTouchSlop(){}setPreserveFocusAfterLayout(){}setDrawingCacheEnabled(){}
 scrollToPosition(i){const h=this.holders[i];if(h)h.itemView.$b?h.itemView.$b.el.scrollIntoView({block:'nearest'}):(h.itemView.el||h.itemView).scrollIntoView?.({block:'nearest'})}smoothScrollToPosition(i){this.scrollToPosition(i)}
 findViewHolderForAdapterPosition(i){const h=this.holders[i];return h?h.$app||h:null}findViewHolderForLayoutPosition(i){return this.findViewHolderForAdapterPosition(i)}getChildAdapterPosition(v){v=v&&(v.$b||v);const i=this.holders.findIndex(h=>(h.itemView.$b||h.itemView)===v);return i}getChildLayoutPosition(v){return this.getChildAdapterPosition(v)}getChildViewHolder(v){v=v&&(v.$b||v);const h=this.holders.find(h=>(h.itemView.$b||h.itemView)===v);return h?h.$app||h:null}findContainingViewHolder(v){return this.getChildViewHolder(v)}
 getChildCount(){return this.holders.length}getChildAt(i){const h=this.holders[i];return h?h.itemView:null}isComputingLayout(){return false}hasPendingAdapterUpdates(){return false}isAnimating(){return false}getScrollState(){return 0}stopScroll(){}computeVerticalScrollOffset(){return this.el.scrollTop}
}
def(['androidx.recyclerview.widget.RecyclerView','android.support.v7.widget.RecyclerView'],RecyclerL);
class RvAdapter extends JObject{
 $init(){}notifyDataSetChanged(){this.$rv&&this.$rv.redraw();if(this.$obs)this.$obs.forEach(f=>f())}
 notifyItemChanged(){this.notifyDataSetChanged()}notifyItemInserted(){this.notifyDataSetChanged()}notifyItemRemoved(){this.notifyDataSetChanged()}notifyItemRangeChanged(){this.notifyDataSetChanged()}notifyItemRangeInserted(){this.notifyDataSetChanged()}notifyItemRangeRemoved(){this.notifyDataSetChanged()}notifyItemMoved(){this.notifyDataSetChanged()}
 getItemViewType(){return 0}getItemId(i){return-1}setHasStableIds(){}hasStableIds(){return false}registerAdapterDataObserver(o){}unregisterAdapterDataObserver(){}onAttachedToRecyclerView(){}onDetachedFromRecyclerView(){}onViewRecycled(){}onViewAttachedToWindow(){}onViewDetachedFromWindow(){}setStateRestorationPolicy(){}
 onBindViewHolder(h,p){}
 // ListAdapter (androidx) – submitList
 submitList(l,cb){this.list=l;this.notifyDataSetChanged();if(cb)vm.call(cb,'run')}getCurrentList(){return this.list||listOf([])}getItem(i){return this.list?this.list.get(i):null}getItemCount(){return this.list?this.list.size():0}
}
def(['androidx.recyclerview.widget.RecyclerView$Adapter','androidx.recyclerview.widget.ListAdapter','android.support.v7.widget.RecyclerView$Adapter','androidx.viewpager2.adapter.FragmentStateAdapter','androidx.paging.PagingDataAdapter'],RvAdapter);
class RvHolder extends JObject{$init(v){this.itemView=v&&(v.$app||v);this.pos=-1}getAdapterPosition(){return this.pos}getBindingAdapterPosition(){return this.pos}getAbsoluteAdapterPosition(){return this.pos}getLayoutPosition(){return this.pos}getPosition(){return this.pos}getItemViewType(){return this.type||0}getItemId(){return this.pos}setIsRecyclable(){}isRecyclable(){return true}getOldPosition(){return this.pos}}
def(['androidx.recyclerview.widget.RecyclerView$ViewHolder','android.support.v7.widget.RecyclerView$ViewHolder'],RvHolder);
class LinLM extends JObject{$init(c,o,r){this.orient=typeof o=='number'?o:1;this.span=1;if(c&&c.$xml)this.orient=1}setOrientation(o){this.orient=o;this.rv&&this.rv.setLayoutManager(this)}getOrientation(){return this.orient}setReverseLayout(){}setStackFromEnd(){}scrollToPositionWithOffset(i){this.rv&&this.rv.scrollToPosition(i)}scrollToPosition(i){this.rv&&this.rv.scrollToPosition(i)}findFirstVisibleItemPosition(){return 0}findLastVisibleItemPosition(){return this.rv?this.rv.holders.length-1:0}findFirstCompletelyVisibleItemPosition(){return 0}findLastCompletelyVisibleItemPosition(){return this.findLastVisibleItemPosition()}getItemCount(){return this.rv?this.rv.holders.length:0}getChildCount(){return this.getItemCount()}setSmoothScrollbarEnabled(){}setItemPrefetchEnabled(){}setInitialPrefetchItemCount(){}canScrollVertically(){return this.orient==1}canScrollHorizontally(){return this.orient==0}setAutoMeasureEnabled(){}findViewByPosition(i){const h=this.rv&&this.rv.holders[i];return h?h.itemView:null}}
Object.assign(LinLM,{VERTICAL:1,HORIZONTAL:0});
def(['androidx.recyclerview.widget.LinearLayoutManager','androidx.recyclerview.widget.RecyclerView$LayoutManager','android.support.v7.widget.LinearLayoutManager'],LinLM);
class GridLM extends LinLM{$init(c,s,o){super.$init(c,typeof o=='number'?o:1);this.span=typeof s=='number'?s:2}setSpanCount(n){this.span=n;this.rv&&this.rv.setLayoutManager(this)}getSpanCount(){return this.span}setSpanSizeLookup(){}}
Object.assign(GridLM,LinLM);def(['androidx.recyclerview.widget.GridLayoutManager','androidx.recyclerview.widget.StaggeredGridLayoutManager','android.support.v7.widget.GridLayoutManager'],GridLM);
def(['androidx.recyclerview.widget.GridLayoutManager$SpanSizeLookup'],JObject);
def(['androidx.recyclerview.widget.DividerItemDecoration','androidx.recyclerview.widget.RecyclerView$ItemDecoration','androidx.recyclerview.widget.ItemTouchHelper','androidx.recyclerview.widget.PagerSnapHelper','androidx.recyclerview.widget.LinearSnapHelper','androidx.recyclerview.widget.DefaultItemAnimator','androidx.recyclerview.widget.RecyclerView$OnScrollListener','androidx.recyclerview.widget.ItemTouchHelper$SimpleCallback','androidx.recyclerview.widget.ItemTouchHelper$Callback'],class extends JObject{attachToRecyclerView(){}setDrawable(){}getItemOffsets(){}onScrolled(){}onScrollStateChanged(){}setSupportsChangeAnimations(){}static makeMovementFlags(){return 0}});
def(['androidx.recyclerview.widget.DiffUtil$ItemCallback','androidx.recyclerview.widget.DiffUtil$Callback'],JObject);
def('androidx.recyclerview.widget.DiffUtil',{calculateDiff:()=>({dispatchUpdatesTo:a=>{(a.$b||a).notifyDataSetChanged&&(a.$b||a).notifyDataSetChanged()}})});
// ViewPager / ViewPager2 – מציג עמוד אחד בכל פעם
class PagerL extends FrameLayoutL{
 constructor(){super();this.el.classList.add('pager');this.cur=0;this.cbs=[]}
 setAdapter(a){this.adapter=a;const b=a&&(a.$b||a);if(b){b.$rv=this;(b.$obs||(b.$obs=[])).push(()=>this.redraw())}this.redraw()}getAdapter(){return this.adapter}
 count(){const a=this.adapter;if(!a)return 0;return(vm.has(a,'getItemCount')||a.getItemCount?vm.call(a,'getItemCount'):vm.call(a,'getCount'))|0}
 redraw(){if(this.drawing)return;this.drawing=true;try{this.removeAllViews();const a=this.adapter;if(!a)return;const n=this.count();if(!n)return;this.cur=Math.min(this.cur,n-1);
  if(vm.has(a,'createFragment')){const f=vm.call(a,'createFragment',[this.cur]);if(f)host.showFragment(f,this)}
  else if(vm.has(a,'onCreateViewHolder')||(a.$b||a) instanceof RvAdapter){const h=vm.call(a,'onCreateViewHolder',[this.$J,vm.call(a,'getItemViewType',[this.cur])|0]);if(h){const hb=h.$b||h;hb.pos=this.cur;vm.call(a,'onBindViewHolder',[h,this.cur]);const v=hb.itemView;if(v){const vv=v.$b||v;vv.lp=this.genLp(MATCH,MATCH);this.addView(vv)}}}
  else if(vm.has(a,'getItem')&&(a.$b||a).fm){const f=vm.call(a,'getItem',[this.cur]);if(f)host.showFragment(f,this)}
  else if(vm.has(a,'instantiateItem')){vm.call(a,'instantiateItem',[this.$J,this.cur])}
  this.drawDots()}finally{this.drawing=false}}
 drawDots(){let d=this.el.querySelector(':scope>.dots');const n=this.count();if(n<2){d&&d.remove();return}if(!d){d=document.createElement('div');d.className='dots';this.el.append(d)}d.innerHTML='';for(let i=0;i<n;i++){const b=document.createElement('b');if(i==this.cur)b.className='on';b.onclick=e=>{e.stopPropagation();vm.safe(()=>this.setCurrentItem(i))};d.append(b)}}
 setCurrentItem(i){const n=this.count();if(i<0||i>=n||i==this.cur&&this.kids.length)return;this.cur=i;this.redraw();for(const c of this.cbs)vm.call(c,'onPageSelected',[i]);if(this.tabs)this.tabs.selectQuiet(i)}getCurrentItem(){return this.cur}
 registerOnPageChangeCallback(c){this.cbs.push(c)}unregisterOnPageChangeCallback(c){this.cbs=this.cbs.filter(x=>x!==c)}addOnPageChangeListener(l){this.cbs.push(l)}setOnPageChangeListener(l){this.cbs=[l]}removeOnPageChangeListener(){}clearOnPageChangeListeners(){this.cbs=[]}
 setOffscreenPageLimit(){}setPageTransformer(){}setUserInputEnabled(){}setOrientation(){}setPageMargin(){}getChildCount(){return this.kids.length}
}
def(['androidx.viewpager.widget.ViewPager','androidx.viewpager2.widget.ViewPager2','android.support.v4.view.ViewPager'],PagerL);
def(['androidx.viewpager.widget.PagerAdapter','androidx.fragment.app.FragmentPagerAdapter','androidx.fragment.app.FragmentStatePagerAdapter'],class extends JObject{$init(fm){this.fm=fm||true}notifyDataSetChanged(){if(this.$obs)this.$obs.forEach(f=>f())}getPageTitle(){return null}getItemPosition(){return-1}getCount(){return 0}registerDataSetObserver(){}unregisterDataSetObserver(){}isViewFromObject(){return true}destroyItem(){}finishUpdate(){}startUpdate(){}});
// TabLayout / BottomNavigationView
class TabsL extends LinearLayoutL{
 constructor(){super();this.el.classList.add('tabs');this.tabs=[];this.sel=-1;this.ls=[]}
 newTab(){const t=new TabL();t.$init();t.parent_=this;return t}
 addTab(t,i,s){t=t.$b||t;t.parent_=this;this.tabs.push(t);t.pos=this.tabs.length-1;const b=t.btn();this.el.append(b);if(this.sel<0||s===true)this.selectTab(t,true)}
 removeAllTabs(){this.tabs=[];this.el.innerHTML='';this.sel=-1}removeTabAt(i){const t=this.tabs.splice(i,1)[0];t&&t.b&&t.b.remove()}getTabCount(){return this.tabs.length}getTabAt(i){return this.tabs[i]||null}getSelectedTabPosition(){return this.sel}
 selectTab(t,quiet){t=t&&(t.$b||t);const i=this.tabs.indexOf(t);if(i<0)return;const prev=this.sel;this.sel=i;this.tabs.forEach((x,j)=>x.b&&x.b.classList.toggle('on',j==i));if(quiet===true&&prev<0)return;for(const l of this.ls){if(prev==i)vm.call(l,'onTabReselected',[t]);else{if(prev>=0)vm.call(l,'onTabUnselected',[this.tabs[prev]]);vm.call(l,'onTabSelected',[t])}}if(this.pager&&this.pager.cur!=i)this.pager.setCurrentItem(i)}
 selectQuiet(i){this.sel=i;this.tabs.forEach((x,j)=>x.b&&x.b.classList.toggle('on',j==i))}
 addOnTabSelectedListener(l){this.ls.push(l)}setOnTabSelectedListener(l){this.ls=[l]}removeOnTabSelectedListener(l){this.ls=this.ls.filter(x=>x!==l)}clearOnTabSelectedListeners(){this.ls=[]}
 setupWithViewPager(p){p=p.$b||p;this.pager=p;p.tabs=this;this.removeAllTabs();const a=p.adapter,n=p.count();for(let i=0;i<n;i++){const t=this.newTab();t.setText(a?vm.call(a,'getPageTitle',[i]):'');this.addTab(t)}}
 setTabMode(){}setTabGravity(){}setSelectedTabIndicatorColor(){}setTabTextColors(){}setTabIndicatorFullWidth(){}setSelectedTabIndicatorHeight(){}setTabRippleColor(){}setTabIconTint(){}setInlineLabel(){}setScrollPosition(){}
}
class TabL extends JObject{$init(){this.text='';this.icon=null}get view(){if(!this._v){const v=new View();if(this.b){v.el=this.b}v.$tab=this;this._v=v}return this._v}set view(x){}setText(t){this.text=typeof t=='number'?RS.strId(t):t==null?'':txt(t);if(this.b)this.b.querySelector('span').textContent=this.text;return this.$app||this}getText(){return this.text}setIcon(d){this.icon=typeof d=='number'?loadDrawable(d):d;if(this.b)this.drawIcon();return this}getIcon(){return this.icon}setTag(t){this.tag=t;return this}getTag(){return this.tag??null}setCustomView(v){this.cv=v&&(v.$b||v);if(this.b&&this.cv){this.b.innerHTML='';this.b.append(this.cv.el)}return this}getCustomView(){return this.cv?this.cv.$J:null}getPosition(){return this.pos}select(){this.parent_&&this.parent_.selectTab(this)}isSelected(){return this.parent_&&this.parent_.sel==this.pos}setContentDescription(){return this}getOrCreateBadge(){return new Stub('Lcom/google/android/material/badge/BadgeDrawable;')}removeBadge(){}setId(i){this.id=i;return this}getId(){return this.id||-1}
 btn(){const b=this.b=this._v?this._v.el:document.createElement('div');b.innerHTML='';b.className='tab';const s=document.createElement('span');s.textContent=this.text;b.append(s);if(this.cv)b.append(this.cv.el);this.drawIcon();b.onclick=e=>{e.stopPropagation();vm.safe(()=>this.parent_.selectTab(this))};return b}
 drawIcon(){if(!this.icon||!this.b)return;let i=this.b.querySelector('img');if(!i){i=document.createElement('img');this.b.prepend(i)}const u=this.icon.url();if(u)i.src=u}}
def(['com.google.android.material.tabs.TabLayout'],TabsL);def('com.google.android.material.tabs.TabLayout$Tab',TabL);def('com.google.android.material.tabs.TabLayout$TabView',View);Object.assign(TabsL,{MODE_FIXED:1,MODE_SCROLLABLE:0,GRAVITY_FILL:0,GRAVITY_CENTER:1});
def('com.google.android.material.tabs.TabLayoutMediator',class extends JObject{$init(t,p,cb){this.t=t.$b||t;this.p=p.$b||p;this.cb=cb}attach(){const t=this.t,p=this.p;p.tabs=t;t.pager=p;t.removeAllTabs();const n=p.count();for(let i=0;i<n;i++){const tab=t.newTab();vm.call(this.cb,'onConfigureTab',[tab,i]);t.addTab(tab)}}detach(){}});
class BottomNavL extends LinearLayoutL{
 constructor(){super();this.el.classList.add('bnav');this.menu=new MenuL();this.menu.onChange=()=>this.draw();this.selId=0}
 applyXml(x){super.applyXml(x);const m=x.ref('menu');if(m){inflateMenu(m,this.menu);this.draw()}}
 getMenu(){return this.menu}inflateMenu(id){inflateMenu(id,this.menu);this.draw()}
 draw(){this.el.querySelectorAll(':scope>.bitem').forEach(e=>e.remove());const items=this.menu.items.filter(i=>i.visible);if(!this.selId&&items[0])this.selId=items[0].id;
  for(const it of items){const b=document.createElement('div');b.className='bitem'+(it.id==this.selId?' on':'');if(it.icon){const u=it.icon.url();if(u){const i=new Image();i.src=u;b.append(i)}}const s=document.createElement('span');s.textContent=it.title||'';b.append(s);b.onclick=e=>{e.stopPropagation();vm.safe(()=>this.pick(it))};this.el.append(b)}}
 pick(it){if(it.id==this.selId&&this.reL){vm.call(this.reL,'onNavigationItemReselected',[it]);return}let ok=true;if(this.selL)ok=!!(vm.call(this.selL,'onNavigationItemSelected',[it])??vm.call(this.selL,'onItemSelected',[it])??true);if(ok){this.selId=it.id;this.draw()}if(this.navCtl)this.navCtl.navigate(it.id)}
 setOnNavigationItemSelectedListener(l){this.selL=l}setOnItemSelectedListener(l){this.selL=l}setOnNavigationItemReselectedListener(l){this.reL=l}setOnItemReselectedListener(l){this.reL=l}
 setSelectedItemId(id){const it=this.menu.items.find(i=>i.id==id);if(it)this.pick(it)}getSelectedItemId(){return this.selId}setItemIconTintList(){}setItemTextColor(){}setLabelVisibilityMode(){}setItemBackgroundResource(){}setItemHorizontalTranslationEnabled(){}getOrCreateBadge(){return new Stub('Lcom/google/android/material/badge/BadgeDrawable;')}removeBadge(){}setItemIconSize(){}setItemActiveIndicatorColor(){}
}
def(['com.google.android.material.bottomnavigation.BottomNavigationView','com.google.android.material.navigation.NavigationBarView','com.google.android.material.navigationrail.NavigationRailView','com.google.android.material.navigation.NavigationView'],BottomNavL);
// SearchView
class SearchL extends EditTextL{constructor(){super();this.el.classList.add('search');this.inp.type='search'}setOnQueryTextListener(l){this.qL=l;this.addTextChangedListener({afterTextChanged:()=>{},onTextChanged:(s)=>vm.call(l,'onQueryTextChange',[txt(s)]),beforeTextChanged:()=>{}});this.setOnEditorActionListener({onEditorAction:()=>{vm.call(l,'onQueryTextSubmit',[this.text]);return true}})}getQuery(){return this.text}setQuery(q,s){this.setText(q);if(s&&this.qL)vm.call(this.qL,'onQueryTextSubmit',[this.text])}setIconified(){}setIconifiedByDefault(){}setQueryHint(h){this.setHint(h)}setOnCloseListener(){}setSubmitButtonEnabled(){}setMaxWidth(){}isIconified(){return false}setOnSearchClickListener(){}setOnQueryTextFocusChangeListener(){}setSearchableInfo(){}onActionViewExpanded(){}onActionViewCollapsed(){}}
def(['android.widget.SearchView','androidx.appcompat.widget.SearchView'],SearchL);
// ---------- תפריטים ----------
class MenuItemL extends JObject{
 $init(g,id,o,t){this.gid=g||0;this.id=id||0;this.order=o||0;this.title=t==null?'':txt(t);this.visible=true;this.enabled=true;this.checkable=false;this.checked=false;this.icon=null;this.show=0;this.sub=null}
 getItemId(){return this.id}getGroupId(){return this.gid}getOrder(){return this.order}getTitle(){return this.title}setTitle(t){this.title=typeof t=='number'?RS.strId(t):txt(t);this.ch();return this}getTitleCondensed(){return this.title}
 setIcon(d){this.icon=typeof d=='number'?(d?loadDrawable(d):null):d;this.ch();return this}getIcon(){return this.icon}setVisible(b){this.visible=!!b;this.ch();return this}isVisible(){return this.visible}setEnabled(b){this.enabled=!!b;this.ch();return this}isEnabled(){return this.enabled}
 setCheckable(b){this.checkable=!!b;return this}isCheckable(){return this.checkable}setChecked(b){this.checked=!!b;this.ch();return this}isChecked(){return this.checked}
 setShowAsAction(s){this.show=s;this.ch()}setShowAsActionFlags(s){this.show=s;this.ch();return this}setOnMenuItemClickListener(l){this.cl=l;return this}setActionView(v){this.av=typeof v=='object'?v:null;return this}getActionView(){return this.av||null}setIntent(i){this.intent=i;return this}getIntent(){return this.intent||null}
 hasSubMenu(){return!!this.sub}getSubMenu(){return this.sub}setIconTintList(){return this}setContentDescription(){return this}setTooltipText(){return this}setAlphabeticShortcut(){return this}setNumericShortcut(){return this}expandActionView(){return false}collapseActionView(){return false}isActionViewExpanded(){return false}setOnActionExpandListener(){return this}getMenuInfo(){return null}
 ch(){if(this.menu&&this.menu.onChange)this.menu.onChange()}
}
def(['android.view.MenuItem','androidx.appcompat.view.menu.MenuItemImpl'],MenuItemL);
class MenuL extends JObject{
 constructor(){super();this.items=[]}
 add(a,b,c,d){let it=new MenuItemL();if(d===undefined&&b===undefined)it.$init(0,0,0,typeof a=='number'?RS.strId(a):a);else it.$init(a,b,c,typeof d=='number'?RS.strId(d):d);it.menu=this;this.items.push(it);this.items.sort((x,y)=>x.order-y.order);this.onChange&&this.onChange();return it}
 addSubMenu(a,b,c,d){const it=this.add(a,b,c,d);const s=new MenuL();s.item=it;it.sub=s;s.getItem=()=>it;s.setHeaderTitle=()=>s;s.setIcon=()=>s;s.setHeaderIcon=()=>s;return s}
 findItem(id){for(const i of this.items){if(i.id==id)return i;if(i.sub){const r=i.sub.findItem(id);if(r)return r}}return null}getItem(i){return this.items[i]}size(){return this.items.length}clear(){this.items=[];this.onChange&&this.onChange()}hasVisibleItems(){return this.items.some(i=>i.visible)}
 removeItem(id){this.items=this.items.filter(i=>i.id!=id);this.onChange&&this.onChange()}removeGroup(g){this.items=this.items.filter(i=>i.gid!=g);this.onChange&&this.onChange()}setGroupVisible(g,b){this.items.forEach(i=>{if(i.gid==g)i.visible=b});this.onChange&&this.onChange()}setGroupCheckable(){}setGroupEnabled(){}setQwertyMode(){}close(){}performIdentifierAction(){return false}setGroupDividerEnabled(){}
}
def(['android.view.Menu','android.view.SubMenu','android.view.ContextMenu','androidx.appcompat.view.menu.MenuBuilder'],MenuL);Object.assign(MenuL,{NONE:0,FIRST:1,CATEGORY_CONTAINER:0x10000,CATEGORY_SYSTEM:0x20000,CATEGORY_SECONDARY:0x30000});
Object.assign(MenuItemL,{SHOW_AS_ACTION_NEVER:0,SHOW_AS_ACTION_IF_ROOM:1,SHOW_AS_ACTION_ALWAYS:2,SHOW_AS_ACTION_WITH_TEXT:4,SHOW_AS_ACTION_COLLAPSE_ACTION_VIEW:8});
function inflateMenu(id,menu){
 const v=RS.val({t:1,d:id});if(!v||v.t!=3)return;const x=host.P.xml(v.s);if(!x)return;
 const walk=(e,m,gid)=>{for(const k of e.kids){const a=k.attrs;
  if(k.tag=='group'){walk(k,m,a.id?a.id.d:0);continue}
  if(k.tag=='item'){const it=m.add(gid||0,a.id?a.id.d:0,RS.int(a.orderInCategory,0),RS.str(a.title)||'');const ic=a.icon;if(ic&&ic.t==1)it.icon=loadDrawable(ic.d);
   const sa=a.showAsAction;if(sa){const vv=RS.val(sa);it.show=vv&&vv.t==3?(/always/.test(vv.s)?2:/ifRoom/.test(vv.s)?1:0):RS.int(sa,0)}
   if(a.visible)it.visible=RS.bool(a.visible,true);if(a.checkable)it.checkable=RS.bool(a.checkable);if(a.checked)it.checked=RS.bool(a.checked);if(a.enabled)it.enabled=RS.bool(a.enabled,true);
   const sub=k.kids.find(c=>c.tag=='menu');if(sub){const s=new MenuL();it.sub=s;s.getItem=()=>it;walk(sub,s,0)}}}};
 walk(x,menu,0);
}
// ציור פס תפריט: פריטים "always/ifRoom" עם סמל, השאר תחת ⋮
function renderMenuBar(box,menu,onPick){
 box.innerHTML='';if(!menu)return;const vis=menu.items.filter(i=>i.visible);const shown=vis.filter(i=>i.show&3&&(i.icon||i.show&4)).slice(0,3),over=vis.filter(i=>!shown.includes(i));
 for(const it of shown){const b=document.createElement('button');b.className='mbtn';b.title=it.title;if(it.icon){const u=it.icon.url();if(u){const i=new Image();i.src=u;b.append(i)}else b.textContent=it.title}else b.textContent=it.title;b.onclick=e=>{e.stopPropagation();vm.safe(()=>onPick(it))};box.append(b)}
 if(over.length){const b=document.createElement('button');b.className='mbtn more';b.textContent='⋮';b.title='עוד';b.onclick=e=>{e.stopPropagation();host.popupList(over.map(i=>i.title+(i.checkable?(i.checked?'  ✓':''):'')),k=>vm.safe(()=>{const it=over[k];if(it.sub){host.popupList(it.sub.items.map(x=>x.title),j=>vm.safe(()=>onPick(it.sub.items[j])),b)}else onPick(it)}),b)};box.append(b)}
}
// ---------- Inflater ----------
const LIBPKG=/^(androidx\.|android\.support\.|com\.google\.android\.material\.|com\.google\.android\.gms\.|android\.)/;
function viewClassFor(tag,el){
 if(tag=='view'){const c=el.attrs.class;if(c)tag=RS.str(c)}
 let d=tag.includes('.')?desc(tag):null;
 if(!d){for(const p of['android.widget.','android.view.','android.webkit.']){if(LIB[desc(p+tag)]){d=desc(p+tag);break}}if(!d)d=desc('android.widget.'+tag)}
 if(vm.C[d]&&!LIBPKG.test(jname(d)))return{app:d};
 if(typeof LIB[d]=='function'&&LIB[d].prototype instanceof View||LIB[d]===View)return{lib:LIB[d]};
 // מחלקה לא מוכרת: ניחוש לפי השם
 const n=tag.split('.').pop();
 const guess=/RecyclerView/.test(n)?RecyclerL:/ImageButton/.test(n)?ImageButtonL:/(Image|Avatar|Icon)View|Image$/.test(n)?ImageViewL:/EditText|TextField|Input/.test(n)?EditTextL:/Switch|Toggle/.test(n)?SwitchL:/CheckBox/.test(n)?CompoundL:/Radio/.test(n)?RadioL:/Button|Fab$/.test(n)?ButtonL:/TextView|Label|Text$/.test(n)?TextViewL:/ScrollView/.test(n)?ScrollViewL:/Linear|Toolbar|Bar$/.test(n)?LinearLayoutL:/Constraint/.test(n)?ConstraintLayoutL:/Relative/.test(n)?RelativeLayoutL:/Pager/.test(n)?PagerL:/Card/.test(n)?CardL:/Progress/.test(n)?ProgressL:/Seek|Slider/.test(n)?SeekL:/Layout$|Group$|Container|Frame/.test(n)?FrameLayoutL:el.kids.length?FrameLayoutL:View;
 if(!/^(androidx|com\.google\.android\.material)\./.test(tag))vm.report('רכיב תצוגה: '+tag);
 return{lib:guess,guess:true};
}
// יצירת עץ תצוגה מקובץ layout
function inflate(id,root,attach,ctx){
 ctx=ctx||host.curCtx();
 let x=null,path=null;
 if(typeof id=='number'){
  if((id>>>24)==1)return inflateSys(id,root,attach,ctx);
  const v=RS.val({t:1,d:id});if(!v||v.t!=3)vm.thr('Landroid/content/res/Resources$NotFoundException;','Resource ID #0x'+(id>>>0).toString(16));path=v.s;x=host.P.xml(path);
 }else x=id;
 if(!x)vm.thr('Landroid/content/res/Resources$NotFoundException;','layout');
 root=root&&(root.$b||root);
 if(x.tag=='merge'){if(!root)vm.thr('Landroid/view/InflateException;','<merge /> can be used only with a valid ViewGroup root');for(const k of x.kids){const c=build(k,root,ctx);if(c)root.addView(c)}return root.$J}
 const v=build(x,root,ctx);
 if(root&&attach){root.addView(v);return root.$J}
 return v.$J;
}
// AttributeSet מתוך מאפייני XML של אלמנט
function mkAttrSet(xa,tag){return{$xml:xa,$cn:'Landroid/util/AttributeSet;',$ifs:['Landroid/util/AttributeSet;'],getAttributeValue:(ns,n)=>typeof ns=='number'?xa.str(Object.keys(xa.a)[ns]):xa.str(n),getAttributeIntValue:(ns,n,d)=>xa.int(n,d),getAttributeBooleanValue:(ns,n,d)=>xa.bool(n,d),getAttributeResourceValue:(ns,n,d)=>typeof ns=='number'?xa.ref(Object.keys(xa.a)[ns])||n:xa.ref(n)||d,getAttributeCount:()=>Object.keys(xa.a).length,getAttributeName:i=>Object.keys(xa.a)[i],getAttributeFloatValue:(ns,n,d)=>+xa.int(n,d),getAttributeUnsignedIntValue:(ns,n,d)=>xa.int(n,d),getAttributeListValue:()=>0,getAttributeNameResource:i=>{const t=xa.a[Object.keys(xa.a)[i]];return t&&t.rid||0},getAttributeNamespace:()=>'http://schemas.android.com/apk/res-auto',getIdAttributeResourceValue:d=>xa.ref('id')||d,getIdAttribute:()=>xa.str('id'),getClassAttribute:()=>xa.str('class'),getStyleAttribute:()=>0,getPositionDescription:()=>tag}}
function build(x,parent,ctx){
 const tag=x.tag;
 if(tag=='include'){const lid=x.attrs.layout;if(!lid)return null;const v=RS.val(lid);const inc=v&&v.t==3?host.P.xml(v.s):null;if(!inc)return null;
  if(inc.tag=='merge'){for(const k of inc.kids){const c=build(k,parent,ctx);if(c)parent.addView(c)}return null}
  const c=build(inc,parent,ctx);const xa=new XAttrs(x);if(x.attrs.id)c.setId(x.attrs.id.d);if(x.attrs.layout_width||x.attrs.layout_height){const l=c.lp||new LP();if(!c.lp)l.$init(MATCH,WRAP);if(x.attrs.layout_width)l.width=xa.size('layout_width');if(x.attrs.layout_height)l.height=xa.size('layout_height');c.lp=l}if(x.attrs.visibility){c.setVisibility([0,4,8][RS.int(x.attrs.visibility,0)]??0)}return c}
 if(tag=='requestFocus'||tag=='tag')return null;
 if(tag=='fragment'||tag=='androidx.fragment.app.FragmentContainerView'&&x.attrs.name){const fv=new FrameLayoutL();fv.$init(ctx,{$xml:new XAttrs(x)});fv.lp=new LP();fv.lp.$init({$xml:new XAttrs(x)});const cn=RS.str(x.attrs.name||x.attrs.class);if(cn){const fx=new XAttrs(x);setTimeout(()=>vm.safe(()=>host.addFragmentByName(cn,fv,ctx,mkAttrSet(fx,tag))),0)}return fv}
 const xa=new XAttrs(x),info=viewClassFor(tag,x);
 let v;
 if(info.app){const o=vm.mk(info.app);v=o.$b;if(!v){vm.report('רכיב תצוגה של האפליקציה ללא בסיס: '+tag);v=new View()}
  const attrs=mkAttrSet(xa,tag);
  try{const m=vm.findByName(o.$c,'<init>',2)||vm.findByName(o.$c,'<init>',3)||vm.findByName(o.$c,'<init>',1);if(m){const args=m.params.length==1?[ctx]:m.params.length==2?[ctx,attrs]:[ctx,attrs,0];vm.callM(m,[o,...args.map(a=>a&&a.$app?a.$app:a)])}else v.$init(ctx,attrs)}
  catch(e){if(e instanceof JT)throw e;throw e}
  if(!v.ctx)v.$init(ctx,attrs);
  if(vm.hasOwn(o,'onDraw'))v.setupCanvas();
  if(vm.hasOwn(o,'onTouchEvent'))v.bindTouch();
 }else{v=new info.lib();v.$init(ctx,{$xml:xa});if(info.guess)v.el.dataset.cls=tag}
 if(parent&&parent.generateLayoutParams){const L=parent.constructor.LP||LP;const l=new L();l.$init({$xml:xa});v.lp=l;l.$owner=v}else{const l=new LP();l.$init({$xml:xa});v.lp=l;l.$owner=v}
 if(v instanceof ViewGroup&&!(v instanceof AdapterViewL)&&!(v instanceof RecyclerL)){for(const k of x.kids){const c=build(k,v,ctx);if(c)v.addView(c,c.lp)}}
 if(v.$app&&vm.hasOwn(v.$app,'onFinishInflate'))vm.call(v.$app,'onFinishInflate',[]);
 return v;
}
// פריסות מובנות של המערכת (android.R.layout.*)
function inflateSys(id,root,attach,ctx){
 const mk=(C,tid)=>{const v=new C();v.$init(ctx);if(tid)v.setId(tid);v.lp=new LP();v.lp.$init(MATCH,WRAP);v.setPadding(16,12,16,12);v.setTextSize&&v.setTextSize(16);return v};
 let v;
 switch(id){
  case 0x01090004:{const l=new LinearLayoutL();l.$init(ctx);l.setOrientation(1);l.setPadding(16,10,16,10);l.lp=new LP();l.lp.$init(MATCH,WRAP);const a=mk(TextViewL,0x01020014),b=mk(TextViewL,0x01020015);a.setPadding(0,0,0,0);b.setPadding(0,0,0,0);b.setTextSize(13);b.t.style.opacity='.7';l.addView(a);l.addView(b);v=l;break}
  case 0x01090010:case 0x01090011:case 0x0109000f:{v=mk(id==0x01090010?CompoundL:id==0x0109000f?RadioL:CompoundL,0x01020014);break}
  case 0x01090008:case 0x01090009:v=mk(TextViewL,0x01020014);v.setPadding(8,6,8,6);break;
  default:v=mk(TextViewL,0x01020014);
 }
 if(root&&attach){(root.$b||root).addView(v);return root.$app||root}
 return v.$J;
}
class InflaterL extends JObject{
 constructor(c){super();this.c=c}
 static from(c){const i=new InflaterL(c&&(c.$b||c));return i}
 inflate(id,root,attach){if(attach===undefined)attach=!!root;return inflate(typeof id=='number'?id:id&&id.$xmlRoot?id.$xmlRoot:id,root,attach,this.c)}
 cloneInContext(c){return InflaterL.from(c)}getContext(){return this.c?this.c.$J||this.c:null}setFactory(){}setFactory2(){}getFactory(){return null}
}
def(['android.view.LayoutInflater'],InflaterL);
// ---------- גרפיקה: Canvas / Paint / Path / Bitmap ----------
class PaintL extends JObject{
 $init(f){this.c=0xff000000|0;this.style=0;this.sw=0;this.ts=12;this.align=0;this.aa=false;this.tf=null;this.shader=null;this.cap=0;this.join=0;this.dash=null;this.shadow=null;this.alpha_=255;this.xfer=null;this.underline=false;if(f&&typeof f=='object'&&f.c!==undefined)Object.assign(this,f,{})}
 set(p){Object.assign(this,p)}reset(){this.$init()}
 setColor(c){this.c=c|0;this.alpha_=(c>>>24)&255}getColor(){return this.c}setARGB(a,r,g,b){this.c=((a<<24)|(r<<16)|(g<<8)|b)|0}setAlpha(a){this.c=((a&255)<<24|(this.c&0xffffff))|0}getAlpha(){return(this.c>>>24)&255}
 setStyle(s){this.style=s&&s.$n!=null?s.$n:s|0}getStyle(){return PSTYLE[['FILL','STROKE','FILL_AND_STROKE'][this.style]]}setStrokeWidth(w){this.sw=w}getStrokeWidth(){return this.sw}setTextSize(s){this.ts=s}getTextSize(){return this.ts}
 setTextAlign(a){this.align=a&&a.$n!=null?a.$n:0}getTextAlign(){return PALIGN[['LEFT','CENTER','RIGHT'][this.align]]}setAntiAlias(b){this.aa=b}isAntiAlias(){return this.aa}setTypeface(t){this.tf=t;return t}getTypeface(){return this.tf}setFakeBoldText(b){this.bold=b}
 setShader(s){this.shader=s;return s}getShader(){return this.shader}setStrokeCap(c){this.cap=c&&c.$n!=null?c.$n:0}setStrokeJoin(j){this.join=j&&j.$n!=null?j.$n:0}setPathEffect(p){this.dash=p&&p.iv?p:null;return p}setShadowLayer(r,dx,dy,c){this.shadow=[r,dx,dy,c]}clearShadowLayer(){this.shadow=null}
 setXfermode(x){this.xfer=x;return x}setColorFilter(f){this.cf=f;return f}setMaskFilter(m){return m}setFilterBitmap(){}setDither(){}setFlags(f){this.aa=!!(f&1)}getFlags(){return this.aa?1:0}setLetterSpacing(){}setUnderlineText(b){this.underline=b}setStrikeThruText(){}setLinearText(){}setSubpixelText(){}setStrokeMiter(){}setHinting(){}setElegantTextHeight(){}setBlendMode(){}setTextScaleX(){}setTextSkewX(){}setStrokeMiter(){}
 font(){const t=this.tf||{};return(t.style&2?'italic ':'')+(t.style&1||t.bold||this.bold?'bold ':'')+px(this.ts)+' '+(t.fam||'Rubik, Heebo, sans-serif')}
 measureText(s,a,b){const x=measCtx();x.font=this.font();let t=Array.isArray(s)?String.fromCharCode(...s.slice(a,a+b)):txt(s);if(typeof a=='number'&&!Array.isArray(s))t=t.substring(a,b);return x.measureText(t).width}
 getTextBounds(s,a,b,r){const x=measCtx();x.font=this.font();let t=Array.isArray(s)?String.fromCharCode(...s.slice(a,a+b)):txt(s).substring(a,b);const m=x.measureText(t);r.$init(0,Math.round(-m.actualBoundingBoxAscent),Math.round(m.width),Math.round(m.actualBoundingBoxDescent))}
 getFontMetrics(fm){const o=fm||new FontMetrics();o.ascent=-this.ts*.93;o.descent=this.ts*.24;o.top=-this.ts*1.06;o.bottom=this.ts*.27;o.leading=0;return fm?this.ts*1.17:o}getFontMetricsInt(fm){const o=fm||new FontMetrics();o.ascent=Math.round(-this.ts*.93);o.descent=Math.round(this.ts*.24);o.top=Math.round(-this.ts*1.06);o.bottom=Math.round(this.ts*.27);return fm?Math.round(this.ts*1.17):o}getFontSpacing(){return this.ts*1.17}ascent(){return-this.ts*.93}descent(){return this.ts*.24}
 breakText(s,f,mw,arr){const x=measCtx();x.font=this.font();const t=txt(s);let n=0;while(n<t.length&&x.measureText(t.slice(0,n+1)).width<=mw)n++;if(arr)arr[0]=x.measureText(t.slice(0,n)).width;return n}
 getTextWidths(s,w){const x=measCtx();x.font=this.font();const t=txt(s);for(let i=0;i<t.length;i++)w[i]=x.measureText(t[i]).width;return t.length}
 getTextPath(){}
 apply(ctx){const c=colorCss(this.c);ctx.fillStyle=this.shader?this.shader.mk(ctx):c;ctx.strokeStyle=this.shader?this.shader.mk(ctx):c;ctx.lineWidth=this.sw||1;ctx.lineCap=['butt','round','square'][this.cap];ctx.lineJoin=['miter','round','bevel'][this.join];ctx.setLineDash(this.dash?this.dash.iv:[]);if(this.shadow){ctx.shadowBlur=this.shadow[0];ctx.shadowOffsetX=this.shadow[1];ctx.shadowOffsetY=this.shadow[2];ctx.shadowColor=colorCss(this.shadow[3])}else{ctx.shadowBlur=0;ctx.shadowColor='transparent'}
  ctx.globalCompositeOperation=this.xfer&&this.xfer.op||'source-over';ctx.font=this.font();ctx.textAlign=['left','center','right'][this.align];ctx.textBaseline='alphabetic'}
}
let _mc=null;const measCtx=()=>_mc||(_mc=document.createElement('canvas').getContext('2d'));
class FontMetrics extends JObject{}def(['android.graphics.Paint$FontMetrics','android.graphics.Paint$FontMetricsInt'],FontMetrics);
const PSTYLE={},PALIGN={},PCAP={},PJOIN={};['FILL','STROKE','FILL_AND_STROKE'].forEach((k,i)=>PSTYLE[k]={$n:i,name:()=>k,ordinal:()=>i});['LEFT','CENTER','RIGHT'].forEach((k,i)=>PALIGN[k]={$n:i,name:()=>k,ordinal:()=>i});['BUTT','ROUND','SQUARE'].forEach((k,i)=>PCAP[k]={$n:i,name:()=>k});['MITER','ROUND','BEVEL'].forEach((k,i)=>PJOIN[k]={$n:i,name:()=>k});
Object.assign(PaintL,{ANTI_ALIAS_FLAG:1,FILTER_BITMAP_FLAG:2,DITHER_FLAG:4,UNDERLINE_TEXT_FLAG:8,STRIKE_THRU_TEXT_FLAG:16,FAKE_BOLD_TEXT_FLAG:32,LINEAR_TEXT_FLAG:64,SUBPIXEL_TEXT_FLAG:128});
def(['android.graphics.Paint','android.text.TextPaint'],PaintL);def('android.graphics.Paint$Style',PSTYLE);def('android.graphics.Paint$Align',PALIGN);def('android.graphics.Paint$Cap',PCAP);def('android.graphics.Paint$Join',PJOIN);
def(['android.graphics.DashPathEffect'],class extends JObject{$init(iv){this.iv=Array.from(iv)}});def(['android.graphics.CornerPathEffect','android.graphics.PathEffect'],JObject);
def(['android.graphics.PorterDuffXfermode'],class extends JObject{$init(m){this.op=m&&m.$op||'source-over'}});
const PDM={};for(const[k,op]of[['CLEAR','destination-out'],['SRC','copy'],['DST','destination-over'],['SRC_OVER','source-over'],['DST_OVER','destination-over'],['SRC_IN','source-in'],['DST_IN','destination-in'],['SRC_OUT','source-out'],['DST_OUT','destination-out'],['SRC_ATOP','source-atop'],['DST_ATOP','destination-atop'],['XOR','xor'],['ADD','lighter'],['MULTIPLY','multiply'],['SCREEN','screen'],['OVERLAY','overlay'],['DARKEN','darken'],['LIGHTEN','lighten']])PDM[k]={$op:op,name:()=>k};
def('android.graphics.PorterDuff$Mode',PDM);def('android.graphics.PorterDuff',{});def('android.graphics.BlendMode',PDM);
def(['android.graphics.PorterDuffColorFilter','android.graphics.LightingColorFilter','android.graphics.BlendModeColorFilter'],class extends JObject{$init(c){this.color=c}});
def(['android.graphics.ColorMatrixColorFilter','android.graphics.ColorMatrix','android.graphics.ColorFilter'],class extends JObject{setSaturation(){}set(){}});
class ShaderL extends JObject{mk(ctx){return'#000'}setLocalMatrix(){}}
def(['android.graphics.Shader'],ShaderL);
def('android.graphics.LinearGradient',class extends ShaderL{$init(x0,y0,x1,y1,a,b,t){this.p=[x0,y0,x1,y1];this.cols=Array.isArray(a)?a:[a,b];this.pos=Array.isArray(b)?b:null}mk(ctx){const g=ctx.createLinearGradient(...this.p);this.cols.forEach((c,i)=>g.addColorStop(this.pos?this.pos[i]:i/(this.cols.length-1||1),colorCss(c)));return g}});
def('android.graphics.RadialGradient',class extends ShaderL{$init(x,y,r,a,b){this.p=[x,y,r];this.cols=Array.isArray(a)?a:[a,b];this.pos=Array.isArray(b)?b:null}mk(ctx){const[x,y,r]=this.p;const g=ctx.createRadialGradient(x,y,0,x,y,Math.max(r,.01));this.cols.forEach((c,i)=>g.addColorStop(this.pos?this.pos[i]:i/(this.cols.length-1||1),colorCss(c)));return g}});
def('android.graphics.SweepGradient',class extends ShaderL{$init(x,y,a,b){this.p=[x,y];this.cols=Array.isArray(a)?a:[a,b]}mk(ctx){if(!ctx.createConicGradient)return colorCss(this.cols[0]);const g=ctx.createConicGradient(0,...this.p);this.cols.forEach((c,i)=>g.addColorStop(i/(this.cols.length-1||1),colorCss(c)));return g}});
def('android.graphics.BitmapShader',class extends ShaderL{$init(b){this.b=b}mk(ctx){return this.b&&this.b.ready()?ctx.createPattern(this.b.src(),'repeat'):'#0000'}});
def('android.graphics.Shader$TileMode',{CLAMP:{},REPEAT:{},MIRROR:{},DECAL:{}});
class RectL extends JObject{$init(a,b,c,d){if(a&&typeof a=='object'){[a,b,c,d]=[a.left,a.top,a.right,a.bottom]}this.left=a||0;this.top=b||0;this.right=c||0;this.bottom=d||0}set(a,b,c,d){this.$init(a,b,c,d)}width(){return this.right-this.left}height(){return this.bottom-this.top}centerX(){return(this.left+this.right)/2}centerY(){return(this.top+this.bottom)/2}exactCenterX(){return this.centerX()}exactCenterY(){return this.centerY()}
 contains(x,y){if(typeof x=='object')return x.left>=this.left&&x.right<=this.right&&x.top>=this.top&&x.bottom<=this.bottom;return x>=this.left&&x<this.right&&y>=this.top&&y<this.bottom}offset(dx,dy){this.left+=dx;this.right+=dx;this.top+=dy;this.bottom+=dy}offsetTo(x,y){this.offset(x-this.left,y-this.top)}inset(dx,dy){this.left+=dx;this.right-=dx;this.top+=dy;this.bottom-=dy}isEmpty(){return this.left>=this.right||this.top>=this.bottom}setEmpty(){this.$init(0,0,0,0)}
 intersect(a,b,c,d){if(typeof a=='object')[a,b,c,d]=[a.left,a.top,a.right,a.bottom];if(this.left<c&&a<this.right&&this.top<d&&b<this.bottom){this.left=Math.max(this.left,a);this.top=Math.max(this.top,b);this.right=Math.min(this.right,c);this.bottom=Math.min(this.bottom,d);return true}return false}
 intersects(a,b,c,d){if(typeof a=='object'&&b===undefined)[a,b,c,d]=[a.left,a.top,a.right,a.bottom];else if(typeof a=='object'){const o=b;[a,b,c,d]=[o.left,o.top,o.right,o.bottom]}return this.left<c&&a<this.right&&this.top<d&&b<this.bottom}union(a,b,c,d){if(typeof a=='object')[a,b,c,d]=[a.left,a.top,a.right,a.bottom];this.left=Math.min(this.left,a);this.top=Math.min(this.top,b);this.right=Math.max(this.right,c);this.bottom=Math.max(this.bottom,d)}
 sort(){if(this.left>this.right)[this.left,this.right]=[this.right,this.left];if(this.top>this.bottom)[this.top,this.bottom]=[this.bottom,this.top]}round(r){r.$init(Math.round(this.left),Math.round(this.top),Math.round(this.right),Math.round(this.bottom))}roundOut(r){this.round(r)}toString(){return'Rect('+this.left+', '+this.top+' - '+this.right+', '+this.bottom+')'}equals(o){return o&&o.left==this.left&&o.top==this.top&&o.right==this.right&&o.bottom==this.bottom}hashCode(){return(this.left*31+this.top)*31+this.right|0}flattenToString(){return this.left+' '+this.top+' '+this.right+' '+this.bottom}}
def(['android.graphics.Rect','android.graphics.RectF'],RectL);
class PointL extends JObject{$init(x,y){if(x&&typeof x=='object'){y=x.y;x=x.x}this.x=x||0;this.y=y||0}set(x,y){this.x=x;this.y=y}offset(dx,dy){this.x+=dx;this.y+=dy}equals(a,b){return typeof a=='object'?a&&a.x==this.x&&a.y==this.y:a==this.x&&b==this.y}length(){return Math.hypot(this.x,this.y)}toString(){return'Point('+this.x+', '+this.y+')'}negate(){this.x=-this.x;this.y=-this.y}hashCode(){return this.x*31+this.y|0}static length(x,y){return Math.hypot(x,y)}}
def(['android.graphics.Point','android.graphics.PointF'],PointL);
class PathL extends JObject{
 $init(p){this.ops=p&&p.ops?p.ops.slice():[];this.fill=0}
 moveTo(x,y){this.ops.push(['moveTo',x,y]);this.last=[x,y]}lineTo(x,y){this.ops.push(['lineTo',x,y]);this.last=[x,y]}quadTo(a,b,c,d){this.ops.push(['quadraticCurveTo',a,b,c,d]);this.last=[c,d]}cubicTo(a,b,c,d,e,f){this.ops.push(['bezierCurveTo',a,b,c,d,e,f]);this.last=[e,f]}
 rMoveTo(dx,dy){const[x,y]=this.last||[0,0];this.moveTo(x+dx,y+dy)}rLineTo(dx,dy){const[x,y]=this.last||[0,0];this.lineTo(x+dx,y+dy)}rQuadTo(a,b,c,d){const[x,y]=this.last||[0,0];this.quadTo(x+a,y+b,x+c,y+d)}rCubicTo(a,b,c,d,e,f){const[x,y]=this.last||[0,0];this.cubicTo(x+a,y+b,x+c,y+d,x+e,y+f)}
 close(){this.ops.push(['closePath'])}reset(){this.ops=[];this.last=null}rewind(){this.reset()}isEmpty(){return!this.ops.length}
 addRect(a,b,c,d){if(typeof a=='object')[a,b,c,d]=[a.left,a.top,a.right,a.bottom];this.ops.push(['rect',a,b,c-a,d-b])}
 addCircle(x,y,r){this.ops.push(['moveTo',x+r,y],['arc',x,y,r,0,Math.PI*2])}
 addOval(a,b,c,d){if(typeof a=='object')[a,b,c,d]=[a.left,a.top,a.right,a.bottom];this.ops.push(['moveTo',c,(b+d)/2],['ellipse',(a+c)/2,(b+d)/2,(c-a)/2,(d-b)/2,0,0,Math.PI*2])}
 addRoundRect(a,b,c,d,rx,ry){let r=rx;if(typeof a=='object'){r=b;[a,b,c,d]=[a.left,a.top,a.right,a.bottom]}if(Array.isArray(r))r=[r[0],r[2],r[4],r[6]];this.ops.push(['roundRect',a,b,c-a,d-b,r??0])}
 addArc(a,b,c,d,s,sw){if(typeof a=='object'){sw=c;s=b;[a,b,c,d]=[a.left,a.top,a.right,a.bottom]}const R=Math.PI/180;this.ops.push(['moveTo',(a+c)/2+(c-a)/2*Math.cos(s*R),(b+d)/2+(d-b)/2*Math.sin(s*R)],['ellipse',(a+c)/2,(b+d)/2,(c-a)/2,(d-b)/2,0,s*R,(s+sw)*R,sw<0])}
 arcTo(a,b,c,d,s,sw,force){if(typeof a=='object'){force=d;sw=c;s=b;[a,b,c,d]=[a.left,a.top,a.right,a.bottom]}const R=Math.PI/180;this.ops.push(['ellipse',(a+c)/2,(b+d)/2,Math.abs(c-a)/2,Math.abs(d-b)/2,0,s*R,(s+sw)*R,sw<0])}
 addPath(p,dx,dy){if(dx==null)this.ops.push(...p.ops);else this.ops.push(['save'],['translate',dx,dy],...p.ops,['restore'])}
 setFillType(t){this.fill=t&&t.$n!=null?t.$n:0}getFillType(){return null}offset(dx,dy){this.ops=this.ops.map(o=>{const[n,...a]=o;if(['moveTo','lineTo'].includes(n))return[n,a[0]+dx,a[1]+dy];if(n=='quadraticCurveTo'||n=='bezierCurveTo')return[n,...a.map((v,i)=>v+(i%2?dy:dx))];if(n=='arc'||n=='ellipse')return[n,a[0]+dx,a[1]+dy,...a.slice(2)];if(n=='rect'||n=='roundRect')return[n,a[0]+dx,a[1]+dy,...a.slice(2)];return o})}
 transform(){}computeBounds(r){let xs=[],ys=[];for(const[n,...a]of this.ops){if(n=='arc'||n=='ellipse'){const rx=a[2],ry=n=='arc'?a[2]:a[3];xs.push(a[0]-rx,a[0]+rx);ys.push(a[1]-ry,a[1]+ry)}else if(n=='rect'||n=='roundRect'){xs.push(a[0],a[0]+a[2]);ys.push(a[1],a[1]+a[3])}else for(let i=0;i+1<a.length;i+=2){xs.push(a[i]);ys.push(a[i+1])}}if(xs.length)r.$init(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys));else r.$init(0,0,0,0)}
 incReserve(){}setLastPoint(x,y){this.last=[x,y]}contains(){return false}op(){return true}toggleInverseFillType(){}isConvex(){return true}
 trace(ctx){ctx.beginPath();for(const[n,...a]of this.ops){if(n=='roundRect'&&!ctx.roundRect){ctx.rect(a[0],a[1],a[2],a[3]);continue}if(n=='save'||n=='restore'||n=='translate'){ctx[n](...a);continue}ctx[n](...a)}}
}
def(['android.graphics.Path'],PathL);const PFT={};['WINDING','EVEN_ODD','INVERSE_WINDING','INVERSE_EVEN_ODD'].forEach((k,i)=>PFT[k]={$n:i,name:()=>k});def('android.graphics.Path$FillType',PFT);def('android.graphics.Path$Direction',{CW:{},CCW:{}});def('android.graphics.Path$Op',{DIFFERENCE:{},INTERSECT:{},UNION:{},XOR:{},REVERSE_DIFFERENCE:{}});
// מסלול כרצף נקודות: רשימה לכל קו רציף. משמש למדידה ולעקומות תנועה
PathL.prototype.flat=function(){const out=[];let c=null,x=0,y=0,ox=0,oy=0;const st=[];const mv=(a,b)=>{c=[[a+ox,b+oy]];out.push(c);x=a;y=b},ln=(a,b)=>{if(!c)mv(x,y);c.push([a+ox,b+oy]);x=a;y=b},N=48;
 for(const[n,...a]of this.ops){if(n=='save')st.push([ox,oy]);else if(n=='restore')[ox,oy]=st.pop()||[0,0];else if(n=='translate'){ox+=a[0];oy+=a[1]}else if(n=='moveTo')mv(a[0],a[1]);else if(n=='lineTo')ln(a[0],a[1]);
  else if(n=='closePath'){if(c){const p=c[0];c.push([p[0],p[1]]);x=p[0]-ox;y=p[1]-oy;c.closed=1;c=null}}
  else if(n=='quadraticCurveTo'){const X=x,Y=y;for(let i=1;i<=N;i++){const t=i/N,u=1-t;ln(u*u*X+2*u*t*a[0]+t*t*a[2],u*u*Y+2*u*t*a[1]+t*t*a[3])}}
  else if(n=='bezierCurveTo'){const X=x,Y=y;for(let i=1;i<=N;i++){const t=i/N,u=1-t;ln(u*u*u*X+3*u*u*t*a[0]+3*u*t*t*a[2]+t*t*t*a[4],u*u*u*Y+3*u*u*t*a[1]+3*u*t*t*a[3]+t*t*t*a[5])}}
  else if(n=='arc'||n=='ellipse'){const[cx,cy,rx]=a,ry=n=='arc'?rx:a[3],s=n=='arc'?a[3]:a[5],e=n=='arc'?a[4]:a[6];for(let i=0;i<=N;i++){const t=s+(e-s)*i/N,p=[cx+rx*Math.cos(t),cy+ry*Math.sin(t)];i||c?ln(...p):mv(...p)}}
  else if(n=='rect'||n=='roundRect'){const[X,Y,w,h]=a;mv(X,Y);ln(X+w,Y);ln(X+w,Y+h);ln(X,Y+h);ln(X,Y);c.closed=1;c=null}}return out.filter(p=>p.length>1)};
const pLen=p=>{let l=0;const d=[0];for(let i=1;i<p.length;i++)d.push(l+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));return d};
PathL.prototype.approximate=function(){const all=this.flat(),pts=all.flat();let l=0;const d=[];for(const p of all)for(const v of pLen(p))d.push(l+v),v;l=d[d.length-1]||0;const o=[];pts.forEach((p,i)=>o.push(l?d[i]/l:0,p[0],p[1]));o.$t='F';return o};
def('android.graphics.PathMeasure',class extends JObject{$init(p,c){this.setPath(p,c)}setPath(p){this.c=p?p.flat():[];this.i=0;this.d=this.c[0]?pLen(this.c[0]):[0]}getLength(){return this.d[this.d.length-1]||0}isClosed(){return!!(this.c[this.i]&&this.c[this.i].closed)}nextContour(){if(this.i+1>=this.c.length)return false;this.d=pLen(this.c[++this.i]);return true}
 at(s){const p=this.c[this.i],d=this.d;s=Math.max(0,Math.min(s,this.getLength()));let k=1;while(k<d.length-1&&d[k]<s)k++;const g=d[k]-d[k-1]||1,t=(s-d[k-1])/g,a=p[k-1],b=p[k];return{k,x:a[0]+(b[0]-a[0])*t,y:a[1]+(b[1]-a[1])*t,tx:(b[0]-a[0])/g,ty:(b[1]-a[1])/g}}
 getPosTan(s,pos,tan){if(!this.c[this.i])return false;const q=this.at(s);if(pos){pos[0]=q.x;pos[1]=q.y}if(tan){tan[0]=q.tx;tan[1]=q.ty}return true}getMatrix(s,m,f){if(!this.c[this.i])return false;const q=this.at(s);m.m=[q.tx,q.ty,-q.ty,q.tx,q.x,q.y];return true}
 getSegment(a,b,dst,mv){if(!this.c[this.i])return false;a=Math.max(0,a);b=Math.min(b,this.getLength());if(a>=b)return false;const p=this.c[this.i],A=this.at(a),B=this.at(b);mv?dst.moveTo(A.x,A.y):dst.lineTo(A.x,A.y);for(let k=A.k;k<B.k;k++)dst.lineTo(p[k][0],p[k][1]);dst.lineTo(B.x,B.y);return true}});
class MatrixL extends JObject{$init(m){this.m=m&&m.m?m.m.slice():[1,0,0,1,0,0]}reset(){this.m=[1,0,0,1,0,0]}setTranslate(x,y){this.m=[1,0,0,1,x,y]}setScale(x,y,px_=0,py=0){this.m=[x,0,0,y,px_-px_*x,py-py*y]}setRotate(d,px_=0,py=0){const r=d*Math.PI/180,c=Math.cos(r),s=Math.sin(r);this.m=[c,s,-s,c,px_-c*px_+s*py,py-s*px_-c*py]}
 mul(n){const[a,b,c,d,e,f]=this.m,[A,B,C,D,E,F]=n;return[a*A+c*B,b*A+d*B,a*C+c*D,b*C+d*D,a*E+c*F+e,b*E+d*F+f]}pre(n){this.m=this.mul(n);return true}post(n){const t=new MatrixL();t.m=n;this.m=t.mul(this.m);return true}
 postTranslate(x,y){return this.post([1,0,0,1,x,y])}preTranslate(x,y){return this.pre([1,0,0,1,x,y])}postScale(x,y,a=0,b=0){return this.post([x,0,0,y,a-a*x,b-b*y])}preScale(x,y,a=0,b=0){return this.pre([x,0,0,y,a-a*x,b-b*y])}postRotate(d,a=0,b=0){const t=new MatrixL();t.$init();t.setRotate(d,a,b);return this.post(t.m)}preRotate(d,a=0,b=0){const t=new MatrixL();t.$init();t.setRotate(d,a,b);return this.pre(t.m)}
 set(o){this.m=o.m.slice()}isIdentity(){return this.m.join()=='1,0,0,1,0,0'}mapPoints(d,s){s=s||d;const[a,b,c,dd,e,f]=this.m;for(let i=0;i+1<s.length;i+=2){const x=s[i],y=s[i+1];d[i]=a*x+c*y+e;d[i+1]=b*x+dd*y+f}}mapRect(r){const p=[r.left,r.top,r.right,r.bottom];this.mapPoints(p);r.$init(Math.min(p[0],p[2]),Math.min(p[1],p[3]),Math.max(p[0],p[2]),Math.max(p[1],p[3]));return true}
 invert(o){const[a,b,c,d,e,f]=this.m,det=a*d-b*c;if(!det)return false;o.m=[d/det,-b/det,-c/det,a/det,(c*f-d*e)/det,(b*e-a*f)/det];return true}getValues(v){const[a,b,c,d,e,f]=this.m;[v[0],v[1],v[2],v[3],v[4],v[5],v[6],v[7],v[8]]=[a,c,e,b,d,f,0,0,1]}setValues(v){this.m=[v[0],v[3],v[1],v[4],v[2],v[5]]}postConcat(o){return this.post(o.m)}preConcat(o){return this.pre(o.m)}setRectToRect(s,d,f){const sw=s.right-s.left,sh=s.bottom-s.top,dw=d.right-d.left,dh=d.bottom-d.top;if(!(sw>0&&sh>0)){this.reset();return false}let x=dw/sw,y=dh/sh;const M=LIB['Landroid/graphics/Matrix$ScaleToFit;'],fill=!f||f===M.FILL;if(!fill)x=y=Math.min(x,y);const k=f===M.END?1:f===M.CENTER?.5:0;this.m=[x,0,0,y,d.left-s.left*x+(fill?0:(dw-sw*x)*k),d.top-s.top*y+(fill?0:(dh-sh*y)*k)];return true}setPolyToPoly(){return true}setSkew(x,y,a=0,b=0){this.m=[1,y,x,1,-x*b,-y*a]}postSkew(x,y,a=0,b=0){return this.post([1,y,x,1,-x*b,-y*a])}preSkew(x,y,a=0,b=0){return this.pre([1,y,x,1,-x*b,-y*a])}}
def('android.graphics.Matrix',MatrixL);Object.assign(MatrixL,{MSCALE_X:0,MSKEW_X:1,MTRANS_X:2,MSKEW_Y:3,MSCALE_Y:4,MTRANS_Y:5});def('android.graphics.Matrix$ScaleToFit',{FILL:{},START:{},CENTER:{},END:{}});
const PP=p=>p&&p.ts!==undefined&&typeof p.apply=="function"?p:(PP.d||(PP.d=(()=>{const q=new PaintL();q.$init();return q})()));
class CanvasL extends JObject{
 $init(b){if(b&&b.$bmp){this.bmp=b;const c=b.canvas();this.attach(c.getContext('2d'),b.w,b.h)}}
 attach(ctx,w,h){this.ctx=ctx;this.w=w;this.h=h;this.depth=0}
 getWidth(){return Math.round(this.w)}getHeight(){return Math.round(this.h)}isHardwareAccelerated(){return false}getDensity(){return 160}setBitmap(b){this.$init(b)}
 save(){this.ctx.save();return++this.depth}saveLayer(){return this.save()}saveLayerAlpha(a,b,c,d,al){const n=this.save();if(typeof al=='number')this.ctx.globalAlpha=al/255;else if(typeof b=='number')this.ctx.globalAlpha=b/255;return n}restore(){if(this.depth>0){this.ctx.restore();this.depth--}}restoreToCount(n){while(this.depth>=n&&this.depth>0)this.restore()}getSaveCount(){return this.depth+1}
 translate(x,y){this.ctx.translate(x,y)}scale(x,y,a,b){if(a!=null){this.ctx.translate(a,b);this.ctx.scale(x,y);this.ctx.translate(-a,-b)}else this.ctx.scale(x,y)}rotate(d,a,b){if(a!=null){this.ctx.translate(a,b);this.ctx.rotate(d*Math.PI/180);this.ctx.translate(-a,-b)}else this.ctx.rotate(d*Math.PI/180)}skew(){}concat(m){if(m)this.ctx.transform(...m.m)}setMatrix(m){const d=window.devicePixelRatio||1;this.ctx.setTransform(d,0,0,d,0,0);if(m)this.ctx.transform(...m.m)}getMatrix(){const m=new MatrixL();m.$init();return m}
 clipRect(a,b,c,d){if(typeof a=='object')[a,b,c,d]=[a.left,a.top,a.right,a.bottom];this.ctx.beginPath();this.ctx.rect(a,b,c-a,d-b);this.ctx.clip();return true}clipPath(p){p.trace(this.ctx);this.ctx.clip();return true}clipOutRect(){return true}clipOutPath(){return true}getClipBounds(r){if(r){r.$init(0,0,this.w,this.h);return true}const x=new RectL();x.$init(0,0,this.w,this.h);return x}quickReject(){return false}
 P(p,fill){const x=this.ctx;PP(p).apply(x);return p?p.style:0}
 fs(p,fn){const x=this.ctx,s=p?p.style:0;PP(p).apply(x);if(s==0||s==2)fn('fill');if(s==1||s==2)fn('stroke')}
 drawColor(c,m){const x=this.ctx;x.save();x.setTransform(1,0,0,1,0,0);if(m&&m.$op=='destination-out'||((c>>>24)==0&&m)){x.clearRect(0,0,x.canvas.width,x.canvas.height)}else{x.fillStyle=colorCss(c);x.fillRect(0,0,x.canvas.width,x.canvas.height)}x.restore()}
 drawRGB(r,g,b){this.drawColor((0xff<<24|r<<16|g<<8|b)|0)}drawARGB(a,r,g,b){this.drawColor((a<<24|r<<16|g<<8|b)|0)}
 drawPaint(p){PP(p).apply(this.ctx);this.ctx.save();this.ctx.setTransform(1,0,0,1,0,0);this.ctx.fillRect(0,0,this.ctx.canvas.width,this.ctx.canvas.height);this.ctx.restore()}
 drawRect(a,b,c,d,p){if(typeof a=='object'){p=b;[a,b,c,d]=[a.left,a.top,a.right,a.bottom]}this.fs(p,m=>m=='fill'?this.ctx.fillRect(a,b,c-a,d-b):this.ctx.strokeRect(a,b,c-a,d-b))}
 drawRoundRect(a,b,c,d,rx,ry,p){if(typeof a=='object'){p=d;rx=b;[a,b,c,d]=[a.left,a.top,a.right,a.bottom]}const x=this.ctx;x.beginPath();if(x.roundRect)x.roundRect(a,b,c-a,d-b,Math.max(0,Math.min(rx,(c-a)/2,(d-b)/2)));else x.rect(a,b,c-a,d-b);this.fs(p,m=>x[m]())}
 drawCircle(cx,cy,r,p){const x=this.ctx;x.beginPath();x.arc(cx,cy,Math.max(0,r),0,Math.PI*2);this.fs(p,m=>x[m]())}
 drawOval(a,b,c,d,p){if(typeof a=='object'){p=b;[a,b,c,d]=[a.left,a.top,a.right,a.bottom]}const x=this.ctx;x.beginPath();x.ellipse((a+c)/2,(b+d)/2,Math.abs(c-a)/2,Math.abs(d-b)/2,0,0,Math.PI*2);this.fs(p,m=>x[m]())}
 drawArc(a,b,c,d,s,sw,useC,p){if(typeof a=='object'){p=d;useC=c;sw=b;s=a.$s;const r=a;[a,b,c,d]=[r.left,r.top,r.right,r.bottom];s=arguments[1];sw=arguments[2];useC=arguments[3];p=arguments[4]}const x=this.ctx,R=Math.PI/180;x.beginPath();if(useC)x.moveTo((a+c)/2,(b+d)/2);x.ellipse((a+c)/2,(b+d)/2,Math.abs(c-a)/2,Math.abs(d-b)/2,0,s*R,(s+sw)*R,sw<0);if(useC)x.closePath();this.fs(p,m=>x[m]())}
 drawLine(a,b,c,d,p){const x=this.ctx;PP(p).apply(x);x.beginPath();x.moveTo(a,b);x.lineTo(c,d);x.stroke()}
 drawLines(pts,o,n,p){if(p===undefined&&typeof o=='object'){p=o;o=0;n=pts.length}const x=this.ctx;PP(p).apply(x);x.beginPath();for(let i=o;i+3<o+n;i+=4){x.moveTo(pts[i],pts[i+1]);x.lineTo(pts[i+2],pts[i+3])}x.stroke()}
 drawPoint(a,b,p){const x=this.ctx;PP(p).apply(x);const w=p.sw||1;x.fillRect(a-w/2,b-w/2,w,w)}drawPoints(pts,o,n,p){if(p===undefined){p=o;o=0;n=pts.length}for(let i=o;i+1<o+n;i+=2)this.drawPoint(pts[i],pts[i+1],p)}
 drawPath(path,p){const x=this.ctx;path.trace(x);this.fs(p,m=>m=='fill'?x.fill(path.fill%2?'evenodd':'nonzero'):x.stroke())}
 drawText(t,a,b,c,d,p){let s,x0,y0;if(Array.isArray(t)){s=String.fromCharCode(...t.slice(a,a+b));x0=c;y0=d}else if(p!==undefined){s=txt(t).substring(a,b);x0=c;y0=d}else{s=txt(t);x0=a;y0=b;p=c}
  const x=this.ctx;PP(p).apply(x);x.direction='ltr';if(/[֐-׿؀-ۿ]/.test(s)){x.direction='rtl';x.textAlign=['right','center','left'][p.align]}
  if(p.style==1)x.strokeText(s,x0,y0);else{x.fillText(s,x0,y0);if(p.style==2)x.strokeText(s,x0,y0)}if(p.underline){const w=x.measureText(s).width;x.fillRect(p.align==1?x0-w/2:p.align==2?x0-w:x0,y0+2,w,1)}}
 drawTextOnPath(t,path,h,v,p){this.drawText(t,0,0,p)}drawTextRun(t,s,e,cs,ce,x,y,r,p){this.drawText(t,s,e,x,y,p)}
 drawBitmap(b,a,c,d,e){if(!b)return;const x=this.ctx;
  if(a&&typeof a=='object'&&a.m){x.save();x.transform(...a.m.map((v,i)=>v));this.drawImg(b,0,0,b.w,b.h,c);x.restore();return}
  if(typeof a=='number'){this.drawImg(b,a,c,b.w,b.h,d);return}
  const src=a,dst=c;const dx=dst.left,dy=dst.top,dw=dst.right-dst.left,dh=dst.bottom-dst.top;
  if(src){this.drawImg(b,dx,dy,dw,dh,d,[src.left,src.top,src.right-src.left,src.bottom-src.top])}else this.drawImg(b,dx,dy,dw,dh,d)}
 drawImg(b,x0,y0,w,h,p,src){const x=this.ctx;if(!b.ready()){b.whenReady(()=>host.invalidateAll());return}x.save();if(p&&p.cf&&p.cf.color!=null){}x.globalAlpha=p?((p.c>>>24)&255)/255:1;const s=b.src();if(src)x.drawImage(s,...src.map((v,i)=>v*(i%2?b.sy:b.sx)),x0,y0,w,h);else x.drawImage(s,x0,y0,w,h);x.restore()}
 drawBitmapRect(b,l,t,w,h){this.drawImg(b,l,t,w,h,null)}
 drawUrl(u,l,t,w,h){const b=Bitmap.fromUrl(u,w,h);this.drawImg(b,l,t,w,h,null)}
 drawCss(d,l,t,w,h){const c=d.css();if(c.background&&!/gradient/.test(c.background)){const x=this.ctx;x.save();x.fillStyle=c.background;x.beginPath();const r=parseFloat(c.borderRadius)||0;if(x.roundRect)x.roundRect(l,t,w,h,c.borderRadius=='50%'?Math.min(w,h)/2:r);else x.rect(l,t,w,h);x.fill();x.restore()}}
 drawPicture(){}drawVertices(){}drawBitmapMesh(){}drawDoubleRoundRect(){}drawRenderNode(){}enableZ(){}disableZ(){}
}
Object.assign(CanvasL,{ALL_SAVE_FLAG:31});
def('android.graphics.Canvas',CanvasL);
// Bitmap: מבוסס על <canvas> או <img>
class Bitmap extends JObject{
 constructor(){super();this.$bmp=true;this.w=0;this.h=0;this.sx=1;this.sy=1}
 static create(w,h){const b=new Bitmap();b.w=Math.max(1,Math.round(w));b.h=Math.max(1,Math.round(h));b.cv=document.createElement('canvas');b.cv.width=b.w;b.cv.height=b.h;return b}
 static fromUrl(u,w,h){if(Bitmap.cache[u])return Bitmap.cache[u];const b=new Bitmap();b.img=new Image();b.img.src=u;b.w=w>0?w:0;b.h=h>0?h:0;b.waiters=[];b.img.onload=()=>{if(!b.w){b.w=b.img.naturalWidth;b.h=b.img.naturalHeight}b.sx=b.img.naturalWidth/b.w;b.sy=b.img.naturalHeight/b.h;b.waiters.forEach(f=>f());b.waiters=[]};return Bitmap.cache[u]=b}
 ready(){return!!this.cv||(this.img&&this.img.complete&&this.img.naturalWidth>0)}whenReady(f){if(this.ready())f();else if(this.waiters&&!this.waiters.includes(f))this.waiters.push(f)}
 src(){return this.cv||this.img}
 canvas(){if(!this.cv){const c=document.createElement('canvas');c.width=this.w||1;c.height=this.h||1;if(this.ready())c.getContext('2d').drawImage(this.img,0,0,c.width,c.height);this.cv=c;this.img=null;this.sx=this.sy=1}return this.cv}
 url(){if(this.img&&!this.cv)return this.img.src;if(!this.cv)return null;try{return this.cv.toDataURL()}catch(e){return null}}
 getWidth(){return this.w}getHeight(){return this.h}getScaledWidth(){return this.w}getScaledHeight(){return this.h}isRecycled(){return false}recycle(){}isMutable(){return!!this.cv}hasAlpha(){return true}getConfig(){return BCONF.ARGB_8888}getByteCount(){return this.w*this.h*4}getAllocationByteCount(){return this.getByteCount()}getRowBytes(){return this.w*4}setDensity(){}getDensity(){return 160}setHasAlpha(){}prepareToDraw(){}getGenerationId(){return 1}sameAs(o){return o===this}
 getPixel(x,y){const d=this.canvas().getContext('2d').getImageData(x,y,1,1).data;return((d[3]<<24)|(d[0]<<16)|(d[1]<<8)|d[2])|0}
 setPixel(x,y,c){const ctx=this.canvas().getContext('2d');ctx.fillStyle=colorCss(c);ctx.clearRect(x,y,1,1);ctx.fillRect(x,y,1,1);this.onChange&&this.onChange()}
 getPixels(a,o,st,x,y,w,h){const d=this.canvas().getContext('2d').getImageData(x,y,w,h).data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;a[o+j*st+i]=((d[k+3]<<24)|(d[k]<<16)|(d[k+1]<<8)|d[k+2])|0}}
 setPixels(a,o,st,x,y,w,h){const ctx=this.canvas().getContext('2d'),im=ctx.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const c=a[o+j*st+i],k=(j*w+i)*4;im.data[k]=(c>>16)&255;im.data[k+1]=(c>>8)&255;im.data[k+2]=c&255;im.data[k+3]=(c>>>24)&255}ctx.putImageData(im,x,y);this.onChange&&this.onChange()}
 eraseColor(c){const ctx=this.canvas().getContext('2d');ctx.clearRect(0,0,this.w,this.h);if(c){ctx.fillStyle=colorCss(c);ctx.fillRect(0,0,this.w,this.h)}this.onChange&&this.onChange()}
 copy(){const b=Bitmap.create(this.w,this.h);if(this.ready())b.cv.getContext('2d').drawImage(this.src(),0,0,this.w,this.h);return b}
 compress(f,q,os){const mime=f&&f.$mime||'image/png';const u=this.canvas().toDataURL(mime,q/100);const bin=atob(u.split(',')[1]);const arr=Array.from(bin,c=>c.charCodeAt(0)<<24>>24);os.write(arr,0,arr.length);return true}
 extractAlpha(){return this.copy()}
 static createBitmap(a,b,c,d,e,f,g){
  if(a&&a.$bmp){const src=a;if(typeof b!='number')return src.copy();const w=d,h=e,out=Bitmap.create(w,h);const ctx=out.cv.getContext('2d');if(f&&f.m){ctx.save();ctx.translate(w/2,h/2);ctx.transform(...f.m.slice(0,4),0,0);ctx.translate(-w/2,-h/2)}const draw=()=>{ctx.drawImage(src.src(),b*src.sx,c*src.sy,w*src.sx,h*src.sy,0,0,w,h);out.onChange&&out.onChange()};if(src.ready())draw();else src.whenReady(draw);if(f&&f.m)ctx.restore();return out}
  if(Array.isArray(a)){const w=typeof b=='number'&&typeof c=='number'&&typeof d!='number'?b:d,h=typeof b=='number'&&typeof c=='number'&&typeof d!='number'?c:e;const out=Bitmap.create(w,h);out.setPixels(a,0,w,0,0,w,h);return out}
  if(typeof a=='number')return Bitmap.create(a,b);
  if((a==null||a.getDisplayMetrics||a.$cn=='Landroid/util/DisplayMetrics;')&&typeof b=='number')return Bitmap.create(b,c);
  return Bitmap.create(1,1)}
 static createScaledBitmap(s,w,h){const o=Bitmap.create(w,h);const draw=()=>{o.cv.getContext('2d').drawImage(s.src(),0,0,w,h);o.onChange&&o.onChange()};if(s.ready())draw();else s.whenReady(draw);return o}
}
Bitmap.cache={};
const BCONF={ARGB_8888:{name:()=>'ARGB_8888'},RGB_565:{name:()=>'RGB_565'},ALPHA_8:{name:()=>'ALPHA_8'},ARGB_4444:{name:()=>'ARGB_4444'},HARDWARE:{name:()=>'HARDWARE'},RGBA_F16:{name:()=>'RGBA_F16'}};
def('android.graphics.Bitmap',Bitmap);def('android.graphics.Bitmap$Config',BCONF);def('android.graphics.Bitmap$CompressFormat',{PNG:{$mime:'image/png'},JPEG:{$mime:'image/jpeg'},WEBP:{$mime:'image/webp'},WEBP_LOSSY:{$mime:'image/webp'},WEBP_LOSSLESS:{$mime:'image/webp'}});
const bmpFromBytes=(b)=>{const u8=Uint8Array.from(b,x=>x&255);const[w,h]=imgSize(u8);const u=URL.createObjectURL(new Blob([u8]));return Bitmap.fromUrl(u,w,h)};
def('android.graphics.BitmapFactory',{decodeResource:(r,id,o)=>{const d=loadDrawable(id);if(!d)return null;if(d.getBitmap)return d.getBitmap();if(d.url&&d.url())return Bitmap.fromUrl(d.url(),d.w(),d.h());return null},
 decodeByteArray:(b,o,l)=>{const s=b.slice(o||0,(o||0)+(l??b.length));return bmpFromBytes(s)},decodeFile:p=>{const b=VFS.read(p);return b?bmpFromBytes(b):null},decodeStream:s=>{const b=s&&s.readAll?s.readAll():null;return b?bmpFromBytes(b):null},decodeFileDescriptor:()=>null});
def('android.graphics.BitmapFactory$Options',class extends JObject{$init(){this.inJustDecodeBounds=false;this.inSampleSize=1;this.outWidth=0;this.outHeight=0}});
class TypefaceL extends JObject{static create(f,s){const t=new TypefaceL();t.fam=f&&f.fam?f.fam:typeof f=='string'?(/mono/.test(f)?'monospace':/serif/.test(f)&&!/sans/.test(f)?'serif':''):'';t.style=typeof s=='number'?s:typeof f=='number'?f:0;if(f&&f.w&&typeof s!='number')t.w=f.w;if(typeof s=='number'&&arguments.length==3){t.w=s;t.style=arguments[2]?2:0}return t}static defaultFromStyle(s){return TypefaceL.create(null,s)}static createFromAsset(){return TYPEFACE.DEFAULT}static createFromFile(){return TYPEFACE.DEFAULT}getStyle(){return this.style||0}isBold(){return!!(this.style&1)}isItalic(){return!!(this.style&2)}getWeight(){return this.w||400}}
const TYPEFACE={DEFAULT:TypefaceL.create(null,0),DEFAULT_BOLD:TypefaceL.create(null,1),SANS_SERIF:TypefaceL.create('sans-serif',0),SERIF:TypefaceL.create('serif',0),MONOSPACE:TypefaceL.create('monospace',0)};
Object.assign(TypefaceL,TYPEFACE,{NORMAL:0,BOLD:1,ITALIC:2,BOLD_ITALIC:3});def('android.graphics.Typeface',TypefaceL);
def('android.graphics.Typeface$Builder',class extends JObject{$init(){}setWeight(w){this.w=w;return this}setItalic(){return this}build(){const t=TypefaceL.create(null,0);t.w=this.w;return t}});
def('androidx.core.content.res.ResourcesCompat',{getFont:()=>TYPEFACE.DEFAULT,getDrawable:(r,id)=>loadDrawable(id),getColor:(r,id)=>RS.colorInt({t:1,d:id}),getColorStateList:(r,id)=>ColorStateListL.valueOf(RS.colorInt({t:1,d:id})),getDimension:(r,id)=>RS.dim({t:1,d:id})||0,getFloat:(r,id)=>RS.int({t:1,d:id},0)});
class ColorStateListL extends JObject{$init(st,c){this.c=c&&c.length?c[c.length-1]:0;if(st&&c){const i=st.findIndex(s=>!s||!s.length||s.every(x=>x<0));if(i>=0)this.c=c[i]}}static valueOf(c){const l=new ColorStateListL();l.c=c|0;return l}getDefaultColor(){return this.c}getColorForState(s,d){return this.c??d}isStateful(){return false}withAlpha(a){return ColorStateListL.valueOf(((a&255)<<24)|(this.c&0xffffff))}isOpaque(){return(this.c>>>24)==255}}
def('android.content.res.ColorStateList',ColorStateListL);
const colorL={};
def('android.graphics.Color',{parseColor:s=>{const v=parseColor(String(s).trim());if(!/^#|^[a-z]+$/i.test(String(s).trim()))vm.thr('Ljava/lang/IllegalArgumentException;','Unknown color');return v},rgb:(r,g,b)=>typeof r=='number'&&g===undefined?r:((0xff<<24)|((r&255)<<16)|((g&255)<<8)|(b&255))|0,argb:(a,r,g,b)=>(((a&255)<<24)|((r&255)<<16)|((g&255)<<8)|(b&255))|0,
 alpha:c=>(c>>>24)&255,red:c=>(c>>16)&255,green:c=>(c>>8)&255,blue:c=>c&255,BLACK:0xff000000|0,WHITE:-1,RED:0xffff0000|0,GREEN:0xff00ff00|0,BLUE:0xff0000ff|0,YELLOW:0xffffff00|0,CYAN:0xff00ffff|0,MAGENTA:0xffff00ff|0,GRAY:0xff888888|0,DKGRAY:0xff444444|0,LTGRAY:0xffcccccc|0,TRANSPARENT:0,
 HSVToColor:(a,h)=>{if(h===undefined){h=a;a=255}const[H,S,V]=h,c=V*S,x=c*(1-Math.abs((H/60)%2-1)),m=V-c;let[r,g,b]=H<60?[c,x,0]:H<120?[x,c,0]:H<180?[0,c,x]:H<240?[0,x,c]:H<300?[x,0,c]:[c,0,x];return(((a&255)<<24)|(Math.round((r+m)*255)<<16)|(Math.round((g+m)*255)<<8)|Math.round((b+m)*255))|0},
 colorToHSV:(c,o)=>{const r=((c>>16)&255)/255,g=((c>>8)&255)/255,b=(c&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;if(d){if(mx==r)h=60*(((g-b)/d)%6);else if(mx==g)h=60*((b-r)/d+2);else h=60*((r-g)/d+4)}if(h<0)h+=360;o[0]=h;o[1]=mx?d/mx:0;o[2]=mx},RGBToHSV:(r,g,b,o)=>LIB['Landroid/graphics/Color;'].colorToHSV((r<<16)|(g<<8)|b,o),valueOf:c=>c,toArgb:c=>c,luminance:c=>(0.2126*((c>>16)&255)+0.7152*((c>>8)&255)+0.0722*(c&255))/255,isSrgb:()=>true});
def('androidx.core.graphics.ColorUtils',{setAlphaComponent:(c,a)=>(((a&255)<<24)|(c&0xffffff))|0,blendARGB:(a,b,r)=>{const m=(x,y)=>Math.round(x+(y-x)*r);return((m((a>>>24)&255,(b>>>24)&255)<<24)|(m((a>>16)&255,(b>>16)&255)<<16)|(m((a>>8)&255,(b>>8)&255)<<8)|m(a&255,b&255))|0},calculateLuminance:c=>(0.2126*((c>>16)&255)+0.7152*((c>>8)&255)+0.0722*(c&255))/255,compositeColors:(a,b)=>a});
def(['androidx.core.graphics.drawable.DrawableCompat'],{wrap:d=>d,setTint:(d,c)=>d&&d.setTint(c),setTintList:(d,l)=>d&&d.setTintList(l),unwrap:d=>d,setTintMode:()=>{},setLayoutDirection:()=>true});
class IconL extends JObject{getType(){return this.ty}getResId(){return this.id|0}getResPackage(){return host.P.pkgName}getUri(){return this.u||null}loadDrawable(){return this.d}setTint(c){return this}setTintList(){return this}setTintMode(){return this}setTintBlendMode(){return this}static mk(o){return Object.assign(new IconL(),o)}
 static createWithResource(c,id){return IconL.mk({ty:2,id,d:loadDrawable(id)})}static createWithBitmap(b){const d=new BmpDrawable();d.$init(b);return IconL.mk({ty:1,d})}static createWithAdaptiveBitmap(b){return Object.assign(IconL.createWithBitmap(b),{ty:5})}
 static createWithData(a,o,n){return Object.assign(IconL.createWithBitmap(LIB['Landroid/graphics/BitmapFactory;'].decodeByteArray(a,o,n)),{ty:3})}static createWithContentUri(u){return IconL.mk({ty:4,u:typeof u=='string'?LIB['Landroid/net/Uri;'].parse(u):u,d:null})}static createWithFilePath(p){return IconL.mk({ty:4,u:LIB['Landroid/net/Uri;'].parse(txt(p)),d:null})}}
Object.assign(IconL,{TYPE_BITMAP:1,TYPE_RESOURCE:2,TYPE_DATA:3,TYPE_URI:4,TYPE_ADAPTIVE_BITMAP:5});def('android.graphics.drawable.Icon',IconL);
if(typeof module!='undefined')module.exports={};
