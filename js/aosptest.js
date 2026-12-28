// ניסוי: טעינת המחלקות המקוריות של אנדרואיד (AOSP) לתוך המריץ. לא נטען באתר עצמו.
// שימוש (אחרי שאפליקציה כלשהי פתוחה): await AOSP.boot('/test-apk/aosp2.dex','/test-apk/fw.arsc')
window.AOSP=(()=>{
const A={NH:{},NIMPL:{},names:[]};let H=1000n;
A.ST=(cn,key,args)=>{const c=vm.cls(cn);vm.clinit(cn);return vm.callM(c.m[key],args)};
A.NW=(cn,sig,args)=>{const o=vm.mk(cn);vm.clinit(cn);vm.callM(vm.cls(cn).m['<init>'+sig+'V'],[o,...args]);return o};
A.ERR=e=>{try{if(e instanceof Error)return e.stack.slice(0,500);const x=e.o;let s='';try{s=txt(vm.call(x,'toString',[]))}catch(q){s='?'+q}
 return s+' | '+String(Array.isArray(e.trace)?e.trace.slice(0,10).join(' < '):e.trace).slice(0,800)}catch(x){return'ERR:'+x}};
// כל פונקציה שבאנדרואיד כתובה בקוד מכונה מקבלת ברירת מחדל, אלא אם יש לה מימוש ב-NIMPL
A.hook=names=>{let n=0;for(const cn of names){let c;try{c=vm.cls(cn)}catch(e){continue}if(!c||!c.m)continue;
 for(const m of Object.values(c.m)){if(!(m.acc&0x100)){m.hk=null;continue}n++;const key=cn.slice(1,-1).replace(/\//g,'.')+'.'+m.name,r=m.ret;
  m.hk=(a,th)=>{const f=A.NIMPL[key+m.sig]||A.NIMPL[key];if(f)return f(a,th);A.NH[key]=(A.NH[key]||0)+1;return r=='J'?(H+=8n):r=='V'?undefined:r=='Z'?false:'IFDBSC'.includes(r)?0:null}}}return n};
A.boot=async(dexUrl,arscUrl)=>{const t0=performance.now();const buf=await fetch(dexUrl).then(r=>r.arrayBuffer());
 for(const c of new Dex(buf).classes()){vm.C[c.name]=c;delete vm.SH[c.name];A.names.push(c.name)}
 if(arscUrl)vm.P.res.add(await fetch(arscUrl).then(r=>r.arrayBuffer()));
 // קובצי המשאבים של המערכת (רקעים, צבעים, פריסות); קובץ של האפליקציה גובר על קובץ באותו שם
 if(A.resZip){const z=new Zip(await fetch(A.resZip).then(r=>r.arrayBuffer()));for(const n of z.names())if(!(n in vm.P.owner)){await z.bytes(n);vm.P.owner[n]=z}}
 const n=A.hook(A.names);A.base();return{classes:A.names.length,natives:n,ms:Math.round(performance.now()-t0)}};
A.rect=(l,t,r,b)=>A.NW('Landroid/graphics/Rect;','(IIII)',[l,t,r,b]);
A.base=()=>{const full=()=>A.rect(0,0,host.W||360,host.H||740);
 CONFIG.windowConfiguration={$cn:'Landroid/app/WindowConfiguration;',getMaxBounds:full,getBounds:full,getAppBounds:full,getWindowingMode:()=>1,getActivityType:()=>1,getRotation:()=>0,getDisplayRotation:()=>0};
 // גבול בין מערך המאפיינים הכתוב ביד לבין TypedValue המקורי
 const TA=LIB['Landroid/content/res/TypedArray;'].prototype;
 const fill=(tv,x)=>{const f=tv.f;f.type=x.t|0;f.data=x.d|0;f.resourceId=x.t==1?x.d|0:0;f.string=x.s!=null?x.s:(x.t==3?RS.str(x):null);f.density=0;f.assetCookie=0;return tv};
 TA.peekValue=function(i){const x=this.v[i];if(!x)return null;const tv=vm.mk('Landroid/util/TypedValue;');vm.callM(vm.cls('Landroid/util/TypedValue;').m['<init>()V'],[tv]);return fill(tv,x)};
 const set=t=>t.$set||(t.$set=t.v.map((x,i)=>x?i:-1).filter(i=>i>=0));
 TA.getIndexCount=function(){return set(this).length};TA.getIndex=function(k){return set(this)[k]};TA.hasValue=function(i){return!!this.v[i]};TA.hasValueOrEmpty=function(i){return!!this.v[i]};TA.getType=function(i){return this.v[i]?this.v[i].t|0:0};
 TA.getValue=function(i,tv){const x=this.v[i];if(!x)return false;if(tv.f)fill(tv,x);return true};
 // סגנונות כמו באנדרואיד: XML, אחר כך style=, אחר כך סגנון ברירת המחדל מערכת הנושא, ובסוף ערכת הנושא עצמה
 const deref=(x,d=0)=>{if(!x||d>10)return x;if(x.t==2){const y=RS.themeMap[x.d];return y?deref(y,d+1):null}return x};
 const bagOf=x=>{x=deref(x);if(!x)return null;if(x.t==1&&x.d){const e=RS.entry(x.d);if(e&&e.t=='bag')return RS.bagAll(x.d)}return null};
 const old=A.oldStyled||(A.oldStyled=THEME.obtainStyledAttributes);
 THEME.obtainStyledAttributes=function(a,b,c,d){const attrs=Array.isArray(a)?a:Array.isArray(b)?b:[];const set=a&&a.$xml?a.$xml:null;
  if(Array.isArray(a)){d=c;c=b}c=c|0;d=d|0;
  const xs=set&&set.a||null;
  const styleBag=null; // style= כבר ממוזג ב-XAttrs
  const defBag=(c&&bagOf(RS.themeMap[c]))||(d&&RS.bagAll(d))||null;
  const v=attrs.map(id=>{let x=null;
   if(xs){for(const k in xs){const t=xs[k];if(t&&t.rid===id){x=t;break}}if(!x){const n=(RS.name(id)||'').replace(/^attr\//,'');if(n&&xs[n])x=xs[n]}}
   if(!x&&styleBag)x=styleBag[id];if(!x&&defBag)x=defBag[id];if(!x)x=RS.themeMap[id];
   return deref(x)||null});
  return new (LIB['Landroid/content/res/TypedArray;'])(v)};
 // רקעים: נבנים על ידי קוד הציור המקורי של אנדרואיד (Drawable.createFromXml) ולא בקוד הכתוב ביד
 TA.getDrawable=function(i){const x=RS.val(this.v[i]);if(!x)return null;return A.drawable(x)};
 A.drawable=x=>{if(x.t>=0x1c&&x.t<=0x1f)return A.NW('Landroid/graphics/drawable/ColorDrawable;','(I)',[x.d|0]);
  if(x.t==3&&/\.xml$/.test(x.s)){const root=vm.P.xml(x.s);if(!root)return null;const p=new XmlParserL(root);
   const res=vm.call(A.ctx,'getResources',[]);return A.ST('Landroid/graphics/drawable/Drawable;','createFromXml(Landroid/content/res/Resources;Lorg/xmlpull/v1/XmlPullParser;Landroid/content/res/Resources$Theme;)Landroid/graphics/drawable/Drawable;',[res,p,null])}
  // תמונה רגילה (png / webp / jpg): מפוענחת דרך ImageDecoder המקורי
  if(x.t==3&&/\.(png|webp|jpe?g|gif)$/i.test(x.s)){try{const ID='Landroid/graphics/ImageDecoder;',SR='Landroid/graphics/ImageDecoder$Source;',res=vm.call(A.ctx,'getResources',[]);
   const q=(x.s.match(/-(l|m|h|xh|xxh|xxxh|tv)dpi/)||[])[1],den={l:120,m:160,h:240,xh:320,xxh:480,xxxh:640,tv:213}[q]||160;
   const by=vm.P.bytes(x.s);if(!by)return null;const is=new InS();is.$init({$bytes:by});const src=A.ST(ID,'createSource(Landroid/content/res/Resources;Ljava/io/InputStream;I)'+SR,[res,is,den]);
   return A.ST(ID,'decodeDrawable('+SR+')Landroid/graphics/drawable/Drawable;',[src])}catch(e){A.err=e}}
  A.missDrawable=(A.missDrawable||[]).concat(x.s||x.t);return null};
 // תמונות המערכת נכללו רק ברזולוציה אחת (xhdpi); בקשה לרזולוציה אחרת מקבלת אותה
 if(!vm.P.bytes.$aosp){const ob=vm.P.bytes;vm.P.bytes=n=>ob(n)||(/^res\/drawable-[a-z]*dpi-v4\//.test(n)?ob(n.replace(/^res\/drawable-[a-z]*dpi-v4\//,'res/drawable-xhdpi-v4/')):null);vm.P.bytes.$aosp=1}
 // רשימות צבעים לפי מצב (ColorStateList): נבנות על ידי הקוד המקורי
 A.csl=x=>{x=RS.val(x);if(!x)return null;const CSL='Landroid/content/res/ColorStateList;';
  if(x.t>=0x1c&&x.t<=0x1f||x.t==0x10||x.t==0x11)return A.ST(CSL,'valueOf(I)'+CSL,[x.d|0]);
  if(x.t==3&&/\.xml$/.test(x.s)){const root=vm.P.xml(x.s);if(!root)return null;const res=vm.call(A.ctx,'getResources',[]);
   return A.ST(CSL,'createFromXml(Landroid/content/res/Resources;Lorg/xmlpull/v1/XmlPullParser;Landroid/content/res/Resources$Theme;)'+CSL,[res,new XmlParserL(root),null])}
  return null};
 TA.getColorStateList=function(i){return this.v[i]?A.csl(this.v[i]):null};TA.getComplexColor=TA.getColorStateList;
 TA.getColor=function(i,d){const x=RS.val(this.v[i]);if(!x)return d;if(x.t==3){const c=A.csl(x);return c?A.CM(c,'getDefaultColor()I'):d}return x.d|0};
 const RC=LIB['Landroid/content/res/Resources;'];
 RC.obtainAttributes=(r,theme,set,attrs)=>THEME.obtainStyledAttributes(set,attrs);
 TA.extractThemeAttrs=function(){return null};TA.getChangingConfigurations=function(){return 0};
 // אפקט הגל בלחיצה: הגרסה המעוצבת דורשת תוכנית ציור של כרטיס המסך (RuntimeShader), ולכן משתמשים בגרסה הפשוטה (עיגול מתרחב)
 {const rc=vm.cls('Landroid/graphics/drawable/RippleDrawable;'),k=Object.keys(rc.m).find(x=>x.startsWith('drawPatterned(')),ks=Object.keys(rc.m).find(x=>x.startsWith('drawSolid('));if(k&&ks)rc.m[k].hk=a=>{vm.callM(rc.m[ks],a)}}
 // מהירות האנימציות: באנדרואיד מגיעה משירות החלונות, שלא קיים כאן (בלי זה היא 0 וכל האנימציות נדלגות)
 {const VA='Landroid/animation/ValueAnimator;',m=vm.cls(VA).m['setDurationScale(F)V'];if(m)m.hk=()=>{};vm.clinit(VA);vm.S[VA].sDurationScale=1}
 // פעולות שנדחו (post / postDelayed): מיידיות רצות בפריים הבא, והשאר אחרי הזמן שביקשו; אפשר לבטל אותן
 {const Q=vm.cls('Landroid/view/HandlerActionQueue;').m,kick=()=>{for(const h of A.hosts)h.kick(true)};
  const add=(q,r,d)=>{d=Number(d||0);if(d<=0){(q.$now=q.$now||[]).push(r);kick();return}const m=vm,e={r};(q.$later=q.$later||new Set()).add(e);e.id=setTimeout(()=>{q.$later.delete(e);if(vm!==m)return;vm.safe(()=>vm.call(r,'run',[]));kick()},d)};
  Q['post(Ljava/lang/Runnable;)V'].hk=a=>add(a[0],a[1],0);Q['postDelayed(Ljava/lang/Runnable;J)V'].hk=a=>add(a[0],a[1],a[2]);
  Q['removeCallbacks(Ljava/lang/Runnable;)V'].hk=a=>{const q=a[0];if(q.$now)q.$now=q.$now.filter(r=>r!==a[1]);for(const e of q.$later||[])if(e.r===a[1]){clearTimeout(e.id);q.$later.delete(e)}}}
 // שעת הציור: אנימציות מהסוג הישן (startAnimation) מחשבות לפיה את ההתקדמות
 {const m=vm.cls('Landroid/view/View;').m['getDrawingTime()J'];if(m)m.hk=()=>BigInt(LIB['Landroid/os/SystemClock;'].uptimeMillis())}
 // המסך של האפליקציה מוצג תמיד (אין כאן חלון של אנדרואיד שיכול לענות על השאלה)
 {const m=vm.cls('Landroid/view/View;').m['getWindowVisibility()I'];if(m)m.hk=()=>0}
 // הרכיבים מחוברים למסך: בלי זה רשימות מתעלמות מלחיצות
 {const m=vm.cls('Landroid/view/View;').m['isAttachedToWindow()Z'];if(m)m.hk=a=>{let v=a[0];for(let i=0;v&&v.f&&i<200;i++){for(const h of A.hosts)if(h.root===v)return 1;v=v.f.mParent}return 0}}
 AOSP.initTypeface&&A.run(()=>AOSP.initTypeface());
 const RP=LIB['Landroid/content/res/Resources;'].prototype;
 RP.getDrawableInflater=function(){return this.$infl||(this.$infl=A.NW('Landroid/graphics/drawable/DrawableInflater;','(Landroid/content/res/Resources;Ljava/lang/ClassLoader;)',[this,vm.call(A.ctx,'getClassLoader',[])]))};
 A.ctx=typeof host.topActivity=='function'?host.topActivity():host.topActivity||host.curCtx};
A.tryNew=(cn,...more)=>{try{A.last=A.NW(cn,'(Landroid/content/Context;)',[A.ctx,...more]);return'נוצר'}catch(e){A.err=e;return A.ERR(e)}};
// קריאה לשיטה לפי חתימה מלאה, עם חיפוש במעלה ההורשה
A.CM=(o,key,a=[])=>{let c=typeof o.$c=='string'?vm.cls(o.$c):o.$c;for(;c;c=c.sup?vm.cls(c.sup):null)if(c.m&&c.m[key])return vm.callM(c.m[key],[o,...a]);throw new Error('אין '+key)};
// יצירת רכיב טקסט מקורי (TextView / Button / EditText) עם טקסט
A.widget=(cls,text,size)=>{const r=A.tryNew(cls||'Landroid/widget/TextView;');if(r!='נוצר')throw new Error(r);const v=A.last;
 A.CM(v,'setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V',[A.NW('Landroid/view/ViewGroup$LayoutParams;','(II)',[-1,-2])]);
 if(size)A.CM(v,'setTextSize(F)V',[size]);A.CM(v,'setText(Ljava/lang/CharSequence;)V',[text]);return v};
// מדידה, מיקום וציור של הרכיב על משטח ציור חדש בדף
A.show=(v,w)=>{A.CM(v,'measure(II)V',[(1<<30)|w,0]);const h=A.CM(v,'getMeasuredHeight()I');A.CM(v,'layout(IIII)V',[0,0,w,h]);
 const el=document.createElement('canvas');el.width=w;el.height=Math.max(h,1);el.style.cssText='display:block;margin:8px auto;background:#fff;border:1px dashed #999';
 A.shown=(A.shown||[]).concat([[v,el]]);A.paint1(v,el);A.clickable(v,el);
 let d=document.getElementById('aospout');if(!d){d=document.createElement('div');d.id='aospout';d.style.cssText='position:fixed;left:10px;top:10px;z-index:99999;background:#eef;padding:10px;border:2px solid #447;direction:rtl;font-family:Rubik';d.innerHTML='<b>רכיבים מהקוד המקורי של אנדרואיד</b>';document.body.appendChild(d)}
 d.appendChild(el);return w+'x'+h+' ציורי טקסט: '+A.drawn};
// ציור מחדש (למשל כשתמונה סיימה להיטען)
A.paint1=(v,el)=>{el.getContext('2d').clearRect(0,0,el.width,el.height);A.drawn=0;A.CM(v,'draw(Landroid/graphics/Canvas;)V',[A.canvasOn(el)])};
A.onImage=()=>{clearTimeout(A.rt);A.rt=setTimeout(()=>{for(const[v,el]of A.shown||[])A.run(()=>A.paint1(v,el))},30)};
A.run=f=>{try{return f()}catch(e){A.err=e;return A.ERR(e)}};
// הדגמה: מסגרת אנכית עם רכיבים מקוריים
A.items=[[null,'כותרת מהקוד המקורי'],['Landroid/widget/Button;','כפתור ראשון'],['Landroid/widget/EditText;','תיבת עריכה'],['Landroid/widget/CheckBox;','תיבת סימון'],['Landroid/widget/Button;','כפתור שני']];
A.demo=async(items=A.items,w=320)=>{document.getElementById('aospout')?.remove();A.shown=[];A.NH={};const t0=performance.now();
 const r=A.run(()=>{const ll=A.NW('Landroid/widget/LinearLayout;','(Landroid/content/Context;)',[A.ctx]);A.CM(ll,'setOrientation(I)V',[1]);A.CM(ll,'setPadding(IIII)V',[16,16,16,16]);A.root=ll;
  for(const[c,t]of items)A.CM(ll,'addView(Landroid/view/View;)V',[A.widget(c,t,18)]);return A.show(ll,w)});
 const ms=Math.round(performance.now()-t0);await Promise.all(A.pending);await new Promise(r=>setTimeout(r,200));return[r,ms+' אלפיות']};
// טעינה מלאה לבדיקה
A.setup=async(dex='/test-apk/aosp4.dex')=>{A.resZip='/test-apk/fwres.zip';const b=await A.boot(dex,'/test-apk/fw.arsc');RS.setTheme(RS.themeId);A.base();return b};
// מגע: אירועי לחיצה ושחרור עוברים דרך dispatchTouchEvent המקורי
// הרכיבים לא מחוברים לחלון אמיתי, ולכן פעולות שנדחו (post) נשמרות בתור של כל רכיב; מריצים אותן מכאן
A.flush=v=>{let n=0;const rq=v.f&&v.f.mRunQueue;if(rq&&rq.$now&&rq.$now.length){const l=rq.$now;rq.$now=[];for(const r of l){vm.safe(()=>vm.call(r,'run',[]));n++}}if(rq&&rq.f.mCount>0){const acts=rq.f.mActions,c=rq.f.mCount;rq.f.mCount=0;
  for(let i=0;i<c;i++){const ha=acts[i];acts[i]=null;if(ha){vm.call(ha.f.action,'run',[]);n++}}}
 let k=0;try{k=A.CM(v,'getChildCount()I')}catch(e){}for(let i=0;i<k;i++)n+=A.flush(A.CM(v,'getChildAt(I)Landroid/view/View;',[i]));return n};
A.touch=(v,action,x,y,down)=>{const ME='Landroid/view/MotionEvent;';const e=A.ST(ME,'obtain(JJIFFI)'+ME,[down,BigInt(Date.now()),action,x,y,0]);
 const r=A.CM(v,'dispatchTouchEvent('+ME+')Z',[e]);A.CM(e,'recycle()V');return r};
A.tap=(v,x,y)=>{const t=BigInt(Date.now());const a=A.touch(v,0,x,y,t),b=A.touch(v,1,x,y,t);const n=A.flush(v);return{down:a,up:b,queued:n}};
// לחיצה על משטח הציור עוברת לרכיב, ואחריה ציור מחדש
A.clickable=(v,el)=>{el.style.cursor='pointer';el.onclick=ev=>{const r=el.getBoundingClientRect();const x=(ev.clientX-r.left)*el.width/r.width,y=(ev.clientY-r.top)*el.height/r.height;
 A.lastTap=A.run(()=>JSON.stringify(A.tap(v,x,y)));A.run(()=>A.paint1(v,el))}};
// מסך של האפליקציה עצמה: קובץ הפריסה שלה נבנה על ידי LayoutInflater המקורי
A.inflate=name=>{const inf=A.infl||(A.infl=A.NW('Lcom/android/internal/policy/PhoneLayoutInflater;','(Landroid/content/Context;)',[A.ctx]));
 const p=new XmlParserL(vm.P.xml('res/layout/'+name+'.xml'));return A.CM(inf,'inflate(Lorg/xmlpull/v1/XmlPullParser;Landroid/view/ViewGroup;Z)Landroid/view/View;',[p,null,false])};
A.screen=async(name,w=360)=>{document.getElementById('aospout')?.remove();A.shown=[];A.NH={};const t0=performance.now();
 const r=A.run(()=>{A.root=A.inflate(name);return A.show(A.root,w)});const ms=Math.round(performance.now()-t0);await Promise.all(A.pending);await new Promise(r=>setTimeout(r,200));return[r,ms+' אלפיות']};
// סיבת השגיאה העמוקה ביותר, כולל שגיאת הדפדפן המקורית
A.cause=()=>{let o=A.err&&A.err.o;for(let i=0;i<8&&o;i++){if(o.$js)break;const c=vm.call(o,'getCause',[]);if(!c||c===o)break;o=c}return o?txt(vm.call(o,'toString',[]))+(o.$js?' '+String(o.$js.stack).slice(0,400):''):''};

// ======== מצב ניסיוני במריץ עצמו: מסכי האפליקציה נבנים ומצוירים בקוד המקורי של אנדרואיד ========
A.ON=()=>localStorage.getItem('apx:aosp')=='1';
// הורדה חד-פעמית של חבילת המערכת (קוד, טבלת משאבים, קובצי עיצוב), לפני שהאפליקציה מתחילה
A.fetchFramework=async(url,onStep)=>{if(A.fz)return A.fz;onStep&&onStep('מוריד את רכיבי אנדרואיד המקוריים (פעם אחת, כ-12 מגה)…');
 const z=new Zip(await fetch(url).then(r=>{if(!r.ok)throw new Error('לא הצלחתי להוריד את רכיבי אנדרואיד');return r.arrayBuffer()}));
 onStep&&onStep('פותח את רכיבי אנדרואיד…');await Promise.all(z.names().map(n=>z.bytes(n)));
 // קבצים גדולים לא נשמרים במטמון של הקורא, ולכן שומרים אותם כאן
 A.dexBuf=await z.buf('classes.dex');A.arscBuf=await z.buf('resources.arsc');A.fz=z;return z};
// שלב 'לפני ציור' של אנדרואיד: בלי חלון אמיתי כל רכיב שומר את המאזינים אצלו, ולכן מפעילים אותם כאן
// (למשל תיבת טקסט שמיישרת את הרמז לימין בעברית)
A.preDraw=v=>{const o=v.f&&v.f.mFloatingTreeObserver;if(o)A.CM(o,'dispatchOnPreDraw()Z');if(v.f&&v.f.mCurrentAnimation)A.moving=true;const ch=v.f&&v.f.mChildren;if(ch)for(let i=0;i<v.f.mChildrenCount;i++)if(ch[i])A.preDraw(ch[i])};
// מחלקות שנשארות בגרסה של המריץ, כי הן מחוברות לדף עצמו (הודעה קופצת מוצגת מעל הטלפון)
A.KEEP=new RegExp('^Landroid/widget/Toast[;$]');
// התקנה בתוך מכונה חדשה (סינכרוני); נקרא מיד אחרי יצירת המכונה ולפני שקוד האפליקציה רץ
A.install=()=>{const z=A.fz;const t0=performance.now();A.names=[];
 for(const c of new Dex(A.dexBuf).classes()){if(A.KEEP.test(c.name))continue;vm.C[c.name]=c;delete vm.SH[c.name];A.names.push(c.name)}
 const P=vm.P;if(!P.$aosp){P.res.add(A.arscBuf.slice(0));
  for(const n of z.names())if(n.startsWith('res/')&&!(n in P.owner))P.owner[n]=z;P.$aosp=1}
 A.hook(A.names);A.base();A.hostMode();A.installMs=Math.round(performance.now()-t0)};
// רכיב מארח: רכיב רגיל של המריץ שמכיל משטח ציור, ובתוכו עץ הרכיבים המקורי
A.hosts=new Set();
A.hostMode=()=>{if(A.hostReady)return;A.hostReady=1;const V=LIB['Landroid/view/View;'];
 class AospHost extends V{
  constructor(){super();this.el.style.cssText+=';position:relative;width:100%;height:100%;overflow:hidden;flex:1';const cv=this.cv=document.createElement('canvas');
   cv.style.cssText='position:absolute;left:0;top:0;touch-action:none';this.el.append(cv);this.lastSteps=-1;this.w=0;this.h=0;
   const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};let down=0n,isDown=false;
   // שדה טקסט נסתר שקולט הקלדה מכל סוג מקלדת (גם מקלדת של טלפון), ומעביר אותה לתיבה שבמיקוד
   const ta=this.ta=document.createElement('textarea');ta.setAttribute('aria-label','הקלדה לאפליקציה');ta.style.cssText='position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;border:0;padding:0;resize:none';this.el.append(ta);
   ta.addEventListener('beforeinput',e=>{const t=e.inputType;let ok=false;if(t=='insertText'||t=='insertReplacementText'||t=='insertFromPaste')ok=this.edit('text',e.data||(e.dataTransfer&&e.dataTransfer.getData('text'))||'');
    else if(t=='deleteContentBackward')ok=this.edit('back');else if(t=='deleteContentForward')ok=this.edit('del');else if(t=='insertLineBreak'||t=='insertParagraph')ok=this.edit('enter');e.preventDefault()});
   ta.addEventListener('keydown',e=>{if(e.key=='Enter'||e.key=='Backspace'||e.key=='Delete'){this.key(e)}});
   cv.onmousedown=e=>e.preventDefault();cv.onclick=()=>ta.focus({preventScroll:true});
   cv.onpointerdown=e=>{ta.focus({preventScroll:true});cv.setPointerCapture(e.pointerId);isDown=true;down=BigInt(Date.now());this.ev(0,...pos(e),down)};
   cv.onpointermove=e=>{if(isDown)this.ev(2,...pos(e),down)};
   cv.onpointerup=e=>{if(!isDown)return;isDown=false;this.ev(1,...pos(e),down)};
   cv.onpointercancel=e=>{if(!isDown)return;isDown=false;this.ev(3,...pos(e),down)};
   // גלגלת העכבר: אירוע גלילה כמו של עכבר באנדרואיד (ACTION_SCROLL עם ציר אנכי)
   cv.onwheel=e=>{e.preventDefault();const[x,y]=pos(e);vm.safe(()=>{const ME='Landroid/view/MotionEvent;';const t=BigInt(Date.now());const m=A.ST(ME,'obtain(JJIFFI)'+ME,[t,t,8,x,y,0]);
    const o=AOSP.EV.get(m.f.mNativePtr);if(o){o.src=0x2002;o.coords[0].vs=-e.deltaY/64;o.coords[0].hs=e.deltaX/64}A.CM(this.root,'dispatchGenericMotionEvent('+ME+')Z',[m]);A.CM(m,'recycle()V')});this.kick(true)};
   new ResizeObserver(()=>this.kick()).observe(this.el)}
  attach(root){this.root=root;A.hosts.add(this);
   // כיוון ימין לשמאל לאפליקציה בעברית, כמו שהחלון באנדרואיד מקבל אותו מהגדרות המכשיר
   if(host.rtl)vm.safe(()=>A.CM(root,'setLayoutDirection(I)V',[1]));this.kick()}
  // הקלדה לתיבת הטקסט שבמיקוד: עריכה ישירה של הטקסט, כך שמאזיני השינוי של האפליקציה מופעלים
  key(e){const k=e.key;const kind=k=='Backspace'?'back':k=='Delete'?'del':k=='Enter'?'enter':(k.length==1&&!e.ctrlKey&&!e.metaKey)?'text':null;if(!kind)return;if(this.edit(kind,k)){e.preventDefault();e.stopPropagation()}}
  edit(kind,data){const e={key:kind=='back'?'Backspace':kind=='del'?'Delete':kind=='enter'?'Enter':data,ctrlKey:false,metaKey:false,preventDefault(){},stopPropagation(){}};return this.key0(e)}
  key0(e){const f=vm.safe(()=>A.CM(this.root,'findFocus()Landroid/view/View;'));if(!f)return;let ok=false;
   vm.safe(()=>{if(!A.CM(f,'onCheckIsTextEditor()Z'))return;const ed=A.CM(f,'getEditableText()Landroid/text/Editable;');if(!ed)return;
    const S='Landroid/text/Selection;';let a=A.ST(S,'getSelectionStart(Ljava/lang/CharSequence;)I',[ed]),b=A.ST(S,'getSelectionEnd(Ljava/lang/CharSequence;)I',[ed]);if(a<0)a=b=vm.call(ed,'length',[]);if(a>b)[a,b]=[b,a];
    const rep=(x,y,s)=>{vm.call(ed,'replace',[x,y,s]);A.ST(S,'setSelection(Landroid/text/Spannable;I)V',[ed,x+s.length]);ok=true};
    if(e.key=='Backspace'){if(a!=b)rep(a,b,'');else if(a>0)rep(a-1,a,'')}else if(e.key=='Delete'){if(a!=b)rep(a,b,'');else if(b<vm.call(ed,'length',[]))rep(a,b+1,'')}
    else if(e.key=='Enter'){const multi=(A.CM(f,'getInputType()I')&0x20000)!=0;if(multi)rep(a,b,String.fromCharCode(10));else{A.CM(f,'onEditorAction(I)V',[A.CM(f,'getImeOptions()I')&255||6]);ok=true}}
    else if(e.key&&!e.ctrlKey&&!e.metaKey)rep(a,b,e.key)});
   if(ok){e.preventDefault();e.stopPropagation();this.kick(true)}return ok}
  ev(action,x,y,down){vm.safe(()=>{A.touch(this.root,action,x,y,down);A.flush(this.root)});this.kick(true)}
  findViewById(id){if(!this.root)return null;try{return A.CM(this.root,'findViewById(I)Landroid/view/View;',[id])}catch(e){return null}}
  kick(force){if(force)this.force=true;if(this.raf)return;this.raf=requestAnimationFrame(()=>{this.raf=0;this.frame()})}
  frame(){if(!this.root||!this.el.isConnected)return;const w=Math.round(this.el.clientWidth),h=Math.round(this.el.clientHeight);if(!w||!h)return;
   const dpr=window.devicePixelRatio||1,cv=this.cv;cv.$dpr=dpr;let again=false;
   vm.safe(()=>{A.flush(this.root);
    const sized=w!=this.w||h!=this.h;if(sized||A.CM(this.root,'isLayoutRequested()Z')){this.w=w;this.h=h;A.CM(this.root,'measure(II)V',[(1<<30)|w,(1<<30)|h]);A.CM(this.root,'layout(IIII)V',[0,0,w,h]);
     // הודעה לרכיבים שהם מוצגים על המסך; בלעדיה הם מדלגים על אנימציות
     A.CM(this.root,'dispatchVisibilityAggregated(Z)Z',[1])}
    A.moving=false;A.preDraw(this.root);if(A.moving)this.force=again=true;
    if(sized||this.force||vm.steps!==this.lastSteps){this.force=false;
     if(cv.width!=Math.round(w*dpr)||cv.height!=Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.width=w+'px';cv.style.height=h+'px'}
     const x=cv.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);const c=A.canvasOn(cv);x.setTransform(dpr,0,0,dpr,0,0);
     A.CM(this.root,'draw(Landroid/graphics/Canvas;)V',[c]);this.lastSteps=vm.steps}});if(again)this.kick(true);
   // קוד האפליקציה ממשיך לרוץ (טיימרים, אנימציות): בודקים שוב בעוד רגע
   clearTimeout(this.tm);this.tm=setTimeout(()=>{if(vm.steps!==this.lastSteps)this.kick()},120)}
 }
 A.Host=AospHost;A.onImage=()=>{for(const h of A.hosts)h.kick(true)};
 const AL=LIB['Landroid/app/Activity;'],AP=AL.prototype,CP=Object.getPrototypeOf(AP);
 const setCV=AP.setContentView,findV=AP.findViewById,gss=CP.getSystemService;
 // FrameLayout מקורי כשורש, כמו התוכן של חלון באנדרואיד
 const frame=ctx=>A.NW('Landroid/widget/FrameLayout;','(Landroid/content/Context;)',[ctx]);
 AP.setContentView=function(v,lp){if(!A.ON())return setCV.call(this,v,lp);A.ctx=this.$J;let fr=null;
  if(typeof v=='number'){const x=RS.val({t:1,d:v});if(!x||x.t!=3)return setCV.call(this,v,lp);fr=frame(this.$J);
   A.CM(A.inflater(this.$J),'inflate(Lorg/xmlpull/v1/XmlPullParser;Landroid/view/ViewGroup;Z)Landroid/view/View;',[new XmlParserL(vm.P.xml(x.s)),fr,true])}
  else if(v&&v.$c&&!v.el){fr=frame(this.$J);A.CM(fr,'addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V',[v,lp&&lp.$c?lp:A.NW('Landroid/widget/FrameLayout$LayoutParams;','(II)',[-1,-1])])}
  else return setCV.call(this,v,lp);
  const h=new AospHost();h.$init(this);h.attach(fr);this.$aospHost=h;return setCV.call(this,h)};
 AP.findViewById=function(id){const r=findV.call(this,id);if(r)return r;const h=this.$aospHost;return h?h.findViewById(id):null};
 // LayoutInflater של האפליקציה: גם הוא המקורי, כדי שרכיבים שהיא בונה בעצמה יתאימו לעץ
 CP.getSystemService=function(n){const k=n&&n.d?n.d:txt(n);if(A.ON()&&(k=='layout_inflater'||k=='Landroid/view/LayoutInflater;'))return A.inflater(this.$J||this);return gss.call(this,n)};
 AP.getLayoutInflater=function(){return A.inflater(this.$J)};
 const RP=LIB['Landroid/content/res/Resources;'].prototype,gl=RP.getLayout,gd=RP.getDrawable;
 // קובצי אנימציה: נקראים על ידי AnimatorInflater / AnimationUtils המקוריים
 {const noc={getInstance(){return null},put(){},getGeneration(){return 0}},gx=RP.getXml;
  RP.getAnimatorCache=RP.getStateListAnimatorCache=()=>noc;const xp=(o,id,f)=>{const x=A.ON()&&RS.val({t:1,d:id|0});return x&&x.t==3&&/\.xml$/.test(x.s)?new XmlParserL(vm.P.xml(x.s)):f?f.call(o,id):null};
  RP.getAnimation=function(id){return xp(this,id,null)};RP.getXml=function(id){return xp(this,id,gx)}}
 // תמונות שנטענות לפי מזהה (גם מתוך קוד המערכת, למשל תמונת הריבוע של תיבת סימון) הן אובייקטים מקוריים
 RP.getDrawable=function(id){if(A.ON()){const x=RS.val({t:1,d:id|0}),d=x&&A.drawable(x);if(d)return d}return gd.call(this,id)};
 RP.getLayout=function(id){if(!A.ON())return gl.call(this,id);const x=RS.val({t:1,d:id});if(!x||x.t!=3)return gl.call(this,id);return new XmlParserL(vm.P.xml(x.s))};
};
A.inflater=ctx=>{A.infls=A.infls||new Map();let i=A.infls.get(ctx);if(!i){i=A.NW('Lcom/android/internal/policy/PhoneLayoutInflater;','(Landroid/content/Context;)',[ctx]);A.infls.set(ctx,i)}return i};
return A})();
