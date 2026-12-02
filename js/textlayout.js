// פריסת טקסט של אנדרואיד (Layout, StaticLayout, BoringLayout) על מדידת הטקסט של הדפדפן.
// קומפוז ורכיבים מצויירים בונים טקסט דרך המחלקות האלה: שבירת שורות, כיוון (עברית/אנגלית), יישור, מיקום תווים וציור.
// בנוסף: טעינת גופנים מתוך ה-APK (res/font) כגופנים אמיתיים של הדפדפן.
{
 const RTLRE=/[֐-ࣿיִ-﷿ﹰ-﻿]/,STRONG=/[A-Za-zÀ-ɏͰ-ϿЀ-ӿ֐-ࣿיִ-﷿ﹰ-﻿]/;
 const firstStrongRtl=(s,def)=>{for(const ch of s){if(STRONG.test(ch))return RTLRE.test(ch)}return def};
 // כיווני טקסט
 const mkDir=(n,f)=>({$cn:'Landroid/text/TextDirectionHeuristic;',$ifs:['Landroid/text/TextDirectionHeuristic;'],n,isRtl(cs,a,b){let s=Array.isArray(cs)?String.fromCharCode(...cs):txt(cs);if(typeof a=='number')s=s.substr(a,b??s.length);return f(s)},toString:()=>n});
 const TDH={LTR:mkDir('LTR',()=>false),RTL:mkDir('RTL',()=>true),FIRSTSTRONG_LTR:mkDir('FIRSTSTRONG_LTR',s=>firstStrongRtl(s,false)),FIRSTSTRONG_RTL:mkDir('FIRSTSTRONG_RTL',s=>firstStrongRtl(s,true)),ANYRTL_LTR:mkDir('ANYRTL_LTR',s=>RTLRE.test(s)),LOCALE:mkDir('LOCALE',s=>firstStrongRtl(s,!!(host&&host.rtl)))};
 def(['android.text.TextDirectionHeuristics','androidx.core.text.TextDirectionHeuristicsCompat'],Object.assign(class extends JObject{},TDH));
 def('android.text.TextDirectionHeuristic',class extends JObject{});
 // יישור: NORMAL, OPPOSITE, CENTER ועוד שניים מוסתרים (LEFT, RIGHT) שקומפוז מבקש
 const AL=enumSet('Landroid/text/Layout$Alignment;',['ALIGN_NORMAL','ALIGN_OPPOSITE','ALIGN_CENTER','ALIGN_LEFT','ALIGN_RIGHT']);
 def('android.text.Layout$Alignment',AL);
 // מדדי גופן אמיתיים מהדפדפן
 const metricsOf=p=>{const x=measCtx();x.font=p.font();const k=x.font;const C=metricsOf.c||(metricsOf.c=new Map());let m=C.get(k);if(!m){const t=x.measureText('Hgיק');const a=t.fontBoundingBoxAscent??p.ts*.93,d=t.fontBoundingBoxDescent??p.ts*.24;m={asc:-a,desc:d};C.set(k,m)}return m};
 const W=(p,s)=>{if(!s)return 0;const x=measCtx();x.font=p.font();let w=x.measureText(s).width;const ls=p.ls||0;if(ls)w+=ls*p.ts*s.length;return w};
 // משטח הציור האמיתי: קומפוז עוטף את ה-Canvas במחלקה משלו (TextAndroidCanvas) ששומרת את המקורי בשדה
const realCanvas=c=>{if(!c)return null;const b=c.$b||c;if(b.ctx)return b;const o=c.$app||c;for(const v of Object.values(o.f||{})){if(v&&typeof v=='object'){const vb=v.$b||v;if(vb.ctx)return vb}}return null};
class TLayout extends JObject{
  init(text,paint,width,align,mult,add,pad,dir,maxLines,ell,ellW,boring){this.text=text;this.s=text==null?'':txt(text);this.paint=paint&&(paint.$b||paint)||new PaintL();if(!this.paint.ts)this.paint.$init();this.w=Math.max(0,width|0);this.al=align&&align.o!=null?align.o:0;this.mult=mult??1;this.add=add??0;this.pad=!!pad;this.dir=dir||TDH.FIRSTSTRONG_LTR;this.maxLines=maxLines>0?maxLines:1e9;this.ell=ell||null;this.ellW=ellW??this.w;this.boring=!!boring;this.compute()}
  // ---- קטעים (spans): כל קטע נמדד ומצויר עם עותק של ה-Paint אחרי שה-spans שלו עדכנו אותו ----
  spansOf(){const t=this.text;if(!t||!t.$spanned||!t.spans||!t.spans.length)return[];return t.spans.filter(x=>x&&x[0]!=null&&x[2]>x[1])}
  isRepl(sp){const o=sp&&(sp.$app||sp);return!!(o&&o.$c&&vm.isa(o.$c.name,'Landroid/text/style/ReplacementSpan;'))}
  callSpan(sp,n,args){try{const o=sp.$app||sp;if(o.$c){if(vm.findByName(o.$c,n,args.length)||(o.$b&&typeof o.$b[n]=='function'))return vm.call(o,n,args)}else if(typeof o[n]=='function')return o[n](...args)}catch(e){if(e instanceof JT)throw e}}
  clone(p){const q=new PaintL();q.$init();Object.assign(q,p);return q}
  buildRuns(){const s=this.s,p=this.paint,sp=this.spansOf();this.runs=[{a:0,b:s.length,p,dp:null,repl:null}];if(!sp.length)return;
   const pts=new Set([0,s.length]);for(const[,a,b]of sp){pts.add(Math.max(0,Math.min(s.length,a)));pts.add(Math.max(0,Math.min(s.length,b)))}const P=[...pts].sort((x,y)=>x-y);const runs=[];
   for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1];if(a>=b)continue;const cover=sp.filter(([,x,y])=>x<=a&&y>=b);const rep=cover.find(([o])=>this.isRepl(o));
    if(rep){const[o,x,y]=rep;if(runs.length&&runs[runs.length-1].repl===o)continue;const q=this.clone(p);for(const[c]of cover)if(c!==o)this.callSpan(c,'updateMeasureState',[q]);
     const fm=new FontMetrics();const m=metricsOf(q);fm.ascent=Math.round(m.asc);fm.descent=Math.round(m.desc);fm.top=fm.ascent;fm.bottom=fm.descent;fm.leading=0;
     const w=+this.callSpan(o,'getSize',[q,this.text,x,y,fm])||0;runs.push({a:x,b:y,p:q,repl:o,rw:w,asc:fm.ascent,desc:fm.descent});continue}
    const q=this.clone(p);for(const[c]of cover)this.callSpan(c,'updateMeasureState',[q]);runs.push({a,b,p:q,cover,repl:null})}
   this.runs=runs}
  // רוחב של טווח (מיקומים מוחלטים בטקסט)
  mw(a,b){if(b<=a)return 0;let w=0;for(const r of this.runs){if(r.b<=a||r.a>=b)continue;if(r.repl){if(r.a>=a&&r.b<=b)w+=r.rw;continue}w+=W(r.p,this.s.slice(Math.max(a,r.a),Math.min(b,r.b)))}return w}
  lineMetrics(a,b){let asc=0,desc=0,any=false;for(const r of this.runs){if(r.b<=a||r.a>=Math.max(b,a+1))continue;any=true;if(r.repl){asc=Math.min(asc,r.asc);desc=Math.max(desc,r.desc)}else{const m=metricsOf(r.p);asc=Math.min(asc,m.asc);desc=Math.max(desc,m.desc)}}
   if(!any){const m=metricsOf(this.paint);asc=m.asc;desc=m.desc}return{asc,desc}}
  compute(){const s=this.s,p=this.paint;this.buildRuns();const L=[];const W0=this.w||1e9;let start=0;const paras=s.split('\n');
   const trim=(a,b)=>{while(b>a&&/[ \t]/.test(s[b-1]))b--;return b};
   const unitEnd=k=>{for(const r of this.runs)if(r.repl&&r.a<=k&&r.b>k)return r.b;return k+1};
   for(let pi=0;pi<paras.length;pi++){const pStart=start,pEnd=start+paras[pi].length,rtl=this.dir.isRtl(paras[pi],0,paras[pi].length);
    const push=(a,b,last)=>{const vis=trim(a,b);L.push({start:a,end:b+(last&&pi<paras.length-1?1:0),vis,w:this.mw(a,vis),rtl})};
    if(pEnd==pStart||this.boring)push(pStart,pEnd,true);
    else{let i=pStart;while(i<pEnd){let j=i,last=-1;
      while(j<pEnd){let k=j;while(k<pEnd&&s[k]!==' ')k=unitEnd(k);while(k<pEnd&&s[k]===' ')k++;if(this.mw(i,trim(i,k))<=W0+0.5){last=k;j=k}else break}
      if(last<0){let k=unitEnd(i);while(k<pEnd&&this.mw(i,unitEnd(k))<=W0)k=unitEnd(k);last=k}
      push(i,last,last>=pEnd);i=last}}
    start=pEnd+1}
   if(L.length>this.maxLines){L.length=this.maxLines;const l=L[L.length-1];if(this.ell){const full=s.slice(l.start).replace(/\n/g,' ');let k=full.length;while(k>0&&W(p,full.slice(0,k).replace(/\s+$/,'')+'…')>W0)k--;l.ellText=full.slice(0,k).replace(/\s+$/,'')+'…';l.ellStart=k;l.ellCount=full.length-k;l.w=W(p,l.ellText)}}
   else if(this.ell&&L.length==1&&L[0].w>this.ellW&&this.ellW>0){const l=L[0],full=s.slice(l.start,l.vis);let k=full.length;while(k>0&&W(p,full.slice(0,k)+'…')>this.ellW)k--;l.ellText=full.slice(0,k)+'…';l.ellStart=k;l.ellCount=full.length-k;l.w=W(p,l.ellText)}
   let top=0;for(const l of L){const m=this.lineMetrics(l.start,l.vis);const lh=(m.desc-m.asc)*this.mult+this.add;l.top=Math.round(top);l.asc=Math.round(m.asc);l.desc=Math.round(m.desc);l.base=Math.round(top-m.asc);top+=lh;l.bottom=Math.round(top)}
   if(!L.length){const m=metricsOf(p);L.push({start:0,end:0,vis:0,w:0,rtl:false,top:0,asc:Math.round(m.asc),desc:Math.round(m.desc),base:Math.round(-m.asc),bottom:Math.round(m.desc-m.asc)})}
   this.L=L;this.maxW=Math.max(0,...L.map(l=>l.w))}
  ln(i){return this.L[Math.max(0,Math.min(this.L.length-1,i|0))]}
  getText(){return this.text}getPaint(){return this.paint}getWidth(){return this.w}getEllipsizedWidth(){return this.ellW}getAlignment(){return AL.values()[this.al]}getParagraphAlignment(){return this.getAlignment()}
  getSpacingMultiplier(){return this.mult}getSpacingAdd(){return this.add}getLineSpacingMultiplier(){return this.mult}getLineSpacingAmount(){return this.add}getIncludePad(){return this.pad}
  getHeight(){return this.L[this.L.length-1].bottom}getLineCount(){return this.L.length}
  getLineTop(i){return i>=this.L.length?this.getHeight():this.ln(i).top}getLineBottom(i){return this.ln(i).bottom}getLineBaseline(i){return this.ln(i).base}getLineAscent(i){return this.ln(i).asc}getLineDescent(i){return this.ln(i).desc}
  getLineStart(i){return i>=this.L.length?this.s.length:this.ln(i).start}getLineEnd(i){return this.ln(i).end}getLineVisibleEnd(i){return this.ln(i).vis}
  getLineWidth(i){return this.ln(i).w}getLineMax(i){return this.ln(i).w}getParagraphDirection(i){return this.ln(i).rtl?-1:1}isRtlCharAt(o){return RTLRE.test(this.s[o]||'')}
  getTopPadding(){return 0}getBottomPadding(){return 0}getEllipsisCount(i){return this.ln(i).ellCount||0}getEllipsisStart(i){return this.ln(i).ellStart||0}getLineContainsTab(){return false}getLineStartHyphenEdit(){return 0}getLineEndHyphenEdit(){return 0}getLineHyphenEdit(){return 0}isFallbackLineSpacingEnabled(){return false}getLineJustify(){return false}
  left(i){const l=this.ln(i),Wd=this.w||this.maxW,rest=Wd-l.w;switch(this.al){case 2:return rest/2;case 1:return l.rtl?0:rest;case 3:return 0;case 4:return rest;default:return l.rtl?rest:0}}
  getLineLeft(i){return this.left(i)}getLineRight(i){return this.left(i)+this.ln(i).w}getParagraphLeft(){return 0}getParagraphRight(){return this.w}
  getLineForOffset(o){for(let i=0;i<this.L.length;i++)if(o<this.L[i].end||i==this.L.length-1)return i;return 0}
  getLineForVertical(y){for(let i=0;i<this.L.length;i++)if(y<this.L[i].bottom)return i;return this.L.length-1}
  getSecondaryHorizontal(o){return this.getPrimaryHorizontal(o)}
  getOffsetForHorizontal(i,x){const l=this.ln(i);let best=l.start,bd=1e9;for(let o=l.start;o<=l.vis;o++){const d=Math.abs(this.getPrimaryHorizontal(o)-x);if(d<bd){bd=d;best=o}}return best}
  getOffsetToLeftOf(o){return Math.max(0,o-1)}getOffsetToRightOf(o){return Math.min(this.s.length,o+1)}
  getLineBounds(i,r){const l=this.ln(i);if(r)r.$init(0,l.top,this.w,l.bottom);return l.base}
  getCursorPath(o,path){}getSelectionPath(a,b,path){if(!path)return;for(let i=0;i<this.L.length;i++){const l=this.L[i];const s=Math.max(a,l.start),e=Math.min(b,l.vis);if(s>=e)continue;const x1=this.getPrimaryHorizontal(s),x2=this.getPrimaryHorizontal(e);vm.call(path,'addRect',[Math.min(x1,x2),l.top,Math.max(x1,x2),l.bottom,{$n:0}])}}
  fillCharacterBounds(start,end,arr,off){for(let o=start;o<end;o++){const i=this.getLineForOffset(o),l=this.ln(i),a=this.getPrimaryHorizontal(o),b=this.getPrimaryHorizontal(o+1);const k=off+4*(o-start);arr[k]=Math.min(a,b);arr[k+1]=l.top;arr[k+2]=Math.max(a,b);arr[k+3]=l.bottom}}
  getPrimaryHorizontal(o){const i=this.getLineForOffset(o),l=this.ln(i),w=this.mw(l.start,Math.min(o,l.vis));return l.rtl?this.left(i)+l.w-w:this.left(i)+w}
  draw(c){const cv=realCanvas(c);if(!cv||!cv.ctx)return;const x=cv.ctx;
   for(let i=0;i<this.L.length;i++){const l=this.L[i];if(l.ellText){x.save();PP(this.paint).apply(x);x.font=this.paint.font();x.direction=l.rtl?'rtl':'ltr';x.textAlign=l.rtl?'right':'left';x.fillText(l.ellText,l.rtl?this.left(i)+l.w:this.left(i),l.base);x.restore();continue}
    // הקטעים של השורה, משמאל לימין בשורת LTR ומימין לשמאל בשורת RTL
    let pos=0;const L0=this.left(i);
    for(const r of this.runs){const a=Math.max(r.a,l.start),b=Math.min(r.b,l.vis);if(b<=a||(r.repl&&(r.a<l.start||r.b>l.vis)))continue;
     const w=r.repl?r.rw:W(r.p,this.s.slice(a,b));const xl=l.rtl?L0+l.w-pos-w:L0+pos;pos+=w;
     if(r.repl){this.callSpan(r.repl,'draw',[cv.$J||cv,this.text,r.a,r.b,xl,l.top,l.base,l.bottom,r.p]);continue}
     const q=this.clone(r.p);for(const[sp]of r.cover||[])this.callSpan(sp,'updateDrawState',[q]);
     if(q.bgc){x.save();x.fillStyle=colorCss(q.bgc);x.fillRect(xl,l.top,w,l.bottom-l.top);x.restore()}
     x.save();PP(q).apply(x);x.font=q.font();x.textBaseline='alphabetic';x.direction=l.rtl?'rtl':'ltr';x.textAlign='left';if(q.ls)x.letterSpacing=(q.ls*q.ts)+'px';
     const str=this.s.slice(a,b);if(q.style==1)x.strokeText(str,xl,l.base+(q.baselineShift||0));else x.fillText(str,xl,l.base+(q.baselineShift||0));
     if(q.underline)x.fillRect(xl,l.base+2,w,Math.max(1,q.ts/14));if(q.strike)x.fillRect(xl,l.base-q.ts*0.3,w,Math.max(1,q.ts/14));x.restore()}}}
 }
 Object.assign(TLayout,{getDesiredWidth:(t,a,b,p)=>{if(b===undefined){p=a;a=0;b=txt(t).length}return Math.max(0,...txt(t).slice(a,b).split('\n').map(s=>W(p.$b||p,s)))},DIR_LEFT_TO_RIGHT:1,DIR_RIGHT_TO_LEFT:-1,BREAK_STRATEGY_SIMPLE:0,BREAK_STRATEGY_HIGH_QUALITY:1,BREAK_STRATEGY_BALANCED:2,HYPHENATION_FREQUENCY_NONE:0,HYPHENATION_FREQUENCY_NORMAL:1,HYPHENATION_FREQUENCY_FULL:2,JUSTIFICATION_MODE_NONE:0,JUSTIFICATION_MODE_INTER_WORD:1});
 def('android.text.Layout',TLayout);TLayout.ABSTRACT=true;
 // StaticLayout: כל הבנאים הישנים + Builder
 const slice=(t,a,b)=>{const s=txt(t);return a||b!=null&&b!=s.length?s.slice(a,b):t};
 class StaticL extends TLayout{
  $init(...a){if(a.length==7)this.init(a[0],a[1],a[2],a[3],a[4],a[5],a[6]);
   else if(a.length==9)this.init(slice(a[0],a[1],a[2]),a[3],a[4],a[5],a[6],a[7],a[8]);
   else if(a.length==11)this.init(slice(a[0],a[1],a[2]),a[3],a[4],a[5],a[6],a[7],a[8],null,1e9,a[9],a[10]);
   else if(a.length==13)this.init(slice(a[0],a[1],a[2]),a[3],a[4],a[5],a[7],a[8],a[9],a[6],a[12],a[10],a[11]);
   else this.init(a[0],a[1],a[2],a[3],1,0,true)}
 }
 class SBuilder extends JObject{
  static obtain(t,a,b,p,w){const o=new SBuilder();Object.assign(o,{t:slice(t,a,b),p,w,al:AL.ALIGN_NORMAL,mult:1,add:0,pad:true,dir:TDH.FIRSTSTRONG_LTR,max:1e9,ell:null,ellW:w});return o}
  setAlignment(a){this.al=a;return this}setTextDirection(d){this.dir=d;return this}setLineSpacing(add,mult){this.add=add;this.mult=mult;return this}setIncludePad(b){this.pad=b;return this}setEllipsize(e){this.ell=e;return this}setEllipsizedWidth(w){this.ellW=w;return this}setMaxLines(n){this.max=n;return this}setWidth(w){this.w=w;return this}setText(t){this.t=t;return this}
  setBreakStrategy(){return this}setHyphenationFrequency(){return this}setIndents(){return this}setJustificationMode(){return this}setUseLineSpacingFromFallbacks(){return this}setLineBreakConfig(){return this}setMinimumFontMetrics(){return this}setShiftDrawingOffsetForStartOverhang(){return this}setUseBoundsForWidth(){return this}setTextPaint(p){this.p=p;return this}
  build(){const l=new StaticL();l.init(this.t,this.p,this.w,this.al,this.mult,this.add,this.pad,this.dir,this.max,this.ell,this.ellW);return l}
 }
 def('android.text.StaticLayout',StaticL);def('android.text.StaticLayout$Builder',SBuilder);StaticL.Builder=SBuilder;
 // BoringLayout: שורה אחת
 class BMetrics extends JObject{$init(){this.width=0;this.ascent=0;this.descent=0;this.top=0;this.bottom=0;this.leading=0}toString(){return'BoringLayout.Metrics(width='+this.width+')'}}
 def(['android.text.BoringLayout$Metrics'],BMetrics);
 class BoringL extends TLayout{
  $init(t,p,w,al,mult,add,met,pad,ell,ellW){this.init(t,p,w,al,mult,add,pad,null,1,ell,ellW,true)}
  static isBoring(t,p,a,b,c){const s=txt(t);if(s.includes('\n'))return null;p=p.$b||p;const m=metricsOf(p);let met=[a,b,c].find(x=>x instanceof BMetrics);if(!met){met=new BMetrics();met.$init()}
   met.width=Math.ceil(W(p,s));met.ascent=Math.round(m.asc);met.descent=Math.round(m.desc);met.top=met.ascent;met.bottom=met.descent;met.leading=0;return met}
  static make(...a){const l=new BoringL();l.$init(...a);return l}
  replaceOrMake(...a){this.$init(...a);return this}
 }
 def('android.text.BoringLayout',BoringL);
 // Paint: ריווח אותיות ומשקל גופן (100–900)
 const PP_=PaintL.prototype;
 PP_.setLetterSpacing=function(v){this.ls=+v||0};PP_.getLetterSpacing=function(){return this.ls||0};
 PP_.setTextLocale=function(){};PP_.setTextLocales=function(){};PP_.getTextLocale=function(){return LIB['Ljava/util/Locale;']&&LIB['Ljava/util/Locale;'].getDefault?LIB['Ljava/util/Locale;'].getDefault():null};
 PP_.setFontFeatureSettings=function(){};PP_.getFontFeatureSettings=function(){return null};PP_.setFontVariationSettings=function(){return true};PP_.setWordSpacing=function(){};PP_.setStartHyphenEdit=function(){};PP_.setEndHyphenEdit=function(){};
 PP_.getTextSkewX=function(){return 0};PP_.setTextSkewX=function(){};PP_.getTextScaleX=function(){return 1};PP_.isElegantTextHeight=function(){return false};PP_.getRunAdvance=function(t,s,e,cs,ce,rtl,o){return W(this,txt(t).slice(s,o))};
 PP_.font=function(){const t=this.tf||{};const w=t.w||(t.style&1||this.bold?700:400);return(t.style&2?'italic ':'')+w+' '+px(this.ts)+' '+(t.fam?(/,|^(serif|sans-serif|monospace|cursive)$/.test(t.fam)?t.fam:'"'+t.fam+'", Rubik, Heebo, sans-serif'):'Rubik, Heebo, sans-serif')};
 // TextPaint: שדות נוספים
 for(const[k,v]of Object.entries({baselineShift:0,bgColor:0,density:1,linkColor:0xff1a73e8|0,underlineColor:0,underlineThickness:0}))if(!(k in PP_))Object.defineProperty(PP_,k,{configurable:true,get(){return this['_'+k]??v},set(x){this['_'+k]=x}});
 // גופנים מתוך ה-APK
 let FN=0;const fontFace=(bytes,weight,italic)=>{const fam='apxf'+(++FN);try{const ff=new FontFace(fam,bytes,{weight:String(weight||400),style:italic?'italic':'normal'});document.fonts.add(ff);ff.load().then(()=>{metricsOf.c&&metricsOf.c.clear();if(window.host&&host.invalidateAll)host.invalidateAll();for(const v of document.querySelectorAll('.compose'))0}).catch(()=>{})}catch(e){}return fam};
 class FontStyleL extends JObject{$init(w,s){this.w=w??400;this.s=s|0}getWeight(){return this.w}getSlant(){return this.s}}
 Object.assign(FontStyleL,{FONT_WEIGHT_NORMAL:400,FONT_WEIGHT_BOLD:700,FONT_SLANT_UPRIGHT:0,FONT_SLANT_ITALIC:1,FONT_WEIGHT_MIN:1,FONT_WEIGHT_MAX:1000});
 def('android.graphics.fonts.FontStyle',FontStyleL);
 class FontL extends JObject{getStyle(){const s=new FontStyleL();s.$init(this.w,this.it?1:0);return s}getTtcIndex(){return 0}getAxes(){return null}getFile(){return null}getBuffer(){return null}getLocaleList(){return null}}
 class FontB extends JObject{
  $init(a,b){let bytes=null;if(a&&a.$cn=='Landroid/content/res/Resources;'||a instanceof ResourcesL||typeof b=='number'&&b>0x7f000000){const v=RS.val({t:1,d:b});if(v&&v.t==3)bytes=host.P.bytes(v.s)}
   else if(typeof b=='string'||b&&typeof b=='object'&&!Array.isArray(b)&&b.$cn=='Ljava/lang/String;'){bytes=host.P.bytes('assets/'+txt(b))}
   else if(a&&a.a&&Array.isArray(a.a))bytes=Uint8Array.from(a.a,x=>x&255);
   
   this.bytes=bytes;this.w=400;this.it=false}
  setWeight(w){this.w=w;return this}setSlant(s){this.it=s==1;return this}setTtcIndex(){return this}setFontVariationSettings(){return this}
  build(){const f=new FontL();f.w=this.w;f.it=this.it;f.fam=this.bytes?fontFace(this.bytes,this.w,this.it):'';return f}
 }
 def('android.graphics.fonts.Font',FontL);def('android.graphics.fonts.Font$Builder',FontB);
 class FamB extends JObject{$init(f){this.fonts=f?[f]:[]}addFont(f){this.fonts.push(f);return this}build(){const o={$cn:'Landroid/graphics/fonts/FontFamily;',fonts:this.fonts,getSize:()=>this.fonts.length,getFont:i=>this.fonts[i]};return o}}
 def('android.graphics.fonts.FontFamily$Builder',FamB);
 class TfB extends JObject{$init(fam){this.fam=fam;this.st=null;this.fb=[]}setStyle(s){this.st=s;return this}setSystemFallback(){return this}addCustomFallback(f){this.fb.push(f);return this}
  build(){const fs=(this.fam&&this.fam.fonts)||[];const want=this.st?this.st.w:400,it=this.st?this.st.s==1:false;let best=fs[0];for(const f of fs)if(Math.abs(f.w-want)+(f.it!=it?500:0)<Math.abs(best.w-want)+(best.it!=it?500:0))best=f;
   const t=TypefaceL.create(null,0);t.fam=best&&best.fam||'';t.w=want;t.style=(want>=600?1:0)|(it?2:0);return t}}
 def('android.graphics.Typeface$CustomFallbackBuilder',TfB);
 // גופן מתוך res/font דרך ResourcesCompat / Resources.getFont
 const fontRes=id=>{const v=RS.val({t:1,d:id});if(!v||v.t!=3)return TYPEFACE.DEFAULT;if(/\.xml$/.test(v.s)){const x=host.P.xml(v.s);const k=x&&x.kids&&x.kids[0];const r=k&&(k.attrs.font||k.attrs['android:font']);if(r&&r.t==1)return fontRes(r.d);return TYPEFACE.DEFAULT}const b=host.P.bytes(v.s);if(!b)return TYPEFACE.DEFAULT;const t=TypefaceL.create(null,0);t.fam=fontFace(b,400,false);return t};
 ResourcesL.prototype.getFont=function(id){return fontRes(id)};
 Object.assign(TypefaceL,{createFromAsset:(am,path)=>{const b=host.P.bytes('assets/'+txt(path));if(!b)return TYPEFACE.DEFAULT;const t=TypefaceL.create(null,0);t.fam=fontFace(b,400,false);return t}});
}
// Float/Double.compare בדיוק כמו ב-Java: NaN גדול מכל מספר ושווה לעצמו, ו-0.0- קטן מ-0.0
{const cmp=(a,b)=>{a=Number(a);b=Number(b);if(a<b)return-1;if(a>b)return 1;const na=a!==a,nb=b!==b;if(na||nb)return na&&nb?0:na?1:-1;if(a===0&&b===0){const za=Object.is(a,-0),zb=Object.is(b,-0);return za===zb?0:za?-1:1}return 0};
 for(const n of['Ljava/lang/Float;','Ljava/lang/Double;']){const C=LIB[n];if(C)C.compare=cmp}}
// Spanned: getSpans לפי טווח וסוג (כמו באנדרואיד), ועוד פונקציות של ממשק Spanned
{const S=SpannedL.prototype;
 S.getSpans=function(a,b,c){const t=c&&c.d;const r=this.spans.filter(([sp,x,y])=>sp!=null&&(x<b&&y>a||x==y&&x>=a&&x<=b||(a==b&&x<=a&&y>=a))&&(!t||t=='Ljava/lang/Object;'||vm.inst(sp,t))).map(x=>x[0]);r.$t=t||'Ljava/lang/Object;';return r};
 S.setSpan=function(sp,a,b,f){this.spans=this.spans.filter(x=>x[0]!==sp);this.spans.push([sp,a,b,f|0])};S.getSpanFlags=function(sp){const x=this.spans.find(y=>y[0]===sp);return x?x[3]|0:0};
 S.nextSpanTransition=function(a,lim,c){const t=c&&c.d;let n=lim;for(const[sp,x,y]of this.spans){if(t&&t!='Ljava/lang/Object;'&&!vm.inst(sp,t))continue;if(x>a&&x<n)n=x;if(y>a&&y<n)n=y}return n};
 S.subSequence=function(a,b){const o=new SpannedL();o.$init(this.s.substring(a,b));for(const[sp,x,y,f]of this.spans){const s2=Math.max(x,a),e2=Math.min(y,b);if(s2<e2||(x==y&&x>=a&&x<=b))o.spans.push([sp,s2-a,e2-a,f])}return o};
 // ה-spans הבסיסיים: מה כל אחד משנה ב-Paint
 const up=(n,f)=>{const C=LIB['Landroid/text/style/'+n+';'];if(C){C.prototype.updateDrawState=function(tp){f.call(this,tp.$b||tp)};C.prototype.updateMeasureState=function(tp){f.call(this,tp.$b||tp)}}};
 up('ForegroundColorSpan',function(p){p.setColor(this.a[0])});up('BackgroundColorSpan',function(p){p.bgc=this.a[0]});
 up('AbsoluteSizeSpan',function(p){p.ts=this.a[1]?this.a[0]*(DISPLAY&&DISPLAY.density||1):this.a[0]});up('RelativeSizeSpan',function(p){p.ts*=this.a[0]});
 up('StyleSpan',function(p){const s=this.a[0]|0;const t=TypefaceL.create(p.tf||null,0);t.fam=p.tf&&p.tf.fam||'';t.style=((p.tf&&p.tf.style)|0)|s;t.w=s&1?700:(p.tf&&p.tf.w)||400;p.tf=t});
 up('UnderlineSpan',function(p){p.underline=true});up('StrikethroughSpan',function(p){p.strike=true});
 // ReplacementSpan: מחלקת בסיס למקום שמור בטקסט (קומפוז מצייר בו בעצמו)
 def('android.text.style.ReplacementSpan',class extends LIB['Landroid/text/style/MetricAffectingSpan;']{getSize(){return 0}draw(){}updateDrawState(){}updateMeasureState(){}});
}
// Pattern שנוצר בלי compile: מקמפלים לפי הצורך
{const P=LIB['Ljava/util/regex/Pattern;'].prototype,om=P.matcher;if(!P.$init||P.$init===JObject.prototype.$init)P.$init=function(p,f){this.p=p==null?null:txt(p);this.f=f|0};P.matcher=function(s){if(!this.re){const c=LIB['Ljava/util/regex/Pattern;'].compile(this.p==null?'':txt(this.p),this.f|0);this.re=c.re;this.p=c.p}return om.call(this,s)}}
// BreakIterator (java.text ו-android.icu.text): נקודות שבירה לשורות, מילים ותווים
{class BreakIt extends JObject{
  constructor(kind){super();this.kind=kind;this.s='';this.b=[0];this.i=0}
  setText(t){let s;if(t==null)s='';else if(typeof t=='string'||t.$spanned||t.$cn=='Ljava/lang/String;')s=txt(t);else{const o=t.$app||t;try{const a=vm.call(o,'getBeginIndex',[])|0,e=vm.call(o,'getEndIndex',[])|0;let r='';for(let k=a;k<e;k++){const c=vm.call(o,'setIndex',[k]);r+=typeof c=='string'?c:String.fromCharCode(c)}s=r;this.base=a}catch(e){s=txt(t)}}
   this.s=s;this.calc();this.i=0}
  calc(){const s=this.s,n=s.length,b=new Set([0,n]);
   if(this.kind=='line'){for(let k=1;k<n;k++){if(/\s/.test(s[k-1])&&!/\s/.test(s[k]))b.add(k);if(s[k-1]=='-'&&!/\s/.test(s[k]))b.add(k)}}
   else{const g=this.kind=='word'?'word':this.kind=='sentence'?'sentence':'grapheme';try{const seg=new Intl.Segmenter(undefined,{granularity:g});for(const x of seg.segment(s))b.add(x.index)}catch(e){for(let k=1;k<n;k++)b.add(k)}}
   this.b=[...b].sort((x,y)=>x-y)}
  off(k){return k+(this.base||0)}
  first(){this.i=0;return this.off(this.b[0])}last(){this.i=this.b.length-1;return this.off(this.b[this.i])}current(){return this.off(this.b[this.i])}
  next(n){if(n!=null&&n!==undefined&&typeof n=='number'){let r=this.current();for(let k=0;k<Math.abs(n);k++)r=n>0?this.next():this.previous();return r}if(this.i>=this.b.length-1)return-1;this.i++;return this.off(this.b[this.i])}
  previous(){if(this.i<=0)return-1;this.i--;return this.off(this.b[this.i])}
  following(o){o-=this.base||0;for(let k=0;k<this.b.length;k++)if(this.b[k]>o){this.i=k;return this.off(this.b[k])}this.i=this.b.length-1;return-1}
  preceding(o){o-=this.base||0;for(let k=this.b.length-1;k>=0;k--)if(this.b[k]<o){this.i=k;return this.off(this.b[k])}this.i=0;return-1}
  isBoundary(o){o-=this.base||0;const k=this.b.indexOf(o);if(k>=0){this.i=k;return true}this.following(o+(this.base||0));return false}
  getText(){return null}clone(){const c=new BreakIt(this.kind);Object.assign(c,this,{b:this.b.slice()});return c}getRuleStatus(){return 0}
 }
 const mk=k=>()=>new BreakIt(k);
 const S={getLineInstance:mk('line'),getWordInstance:mk('word'),getCharacterInstance:mk('char'),getSentenceInstance:mk('sentence'),DONE:-1,getAvailableLocales:()=>[]};
 def(['java.text.BreakIterator','android.icu.text.BreakIterator'],Object.assign(BreakIt,S));}
