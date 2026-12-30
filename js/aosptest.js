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
 for(const m of Object.values(c.m)){if(!(m.acc&0x100)){m.hk=DEX_HOOKS.get(cn+'->'+m.name+m.sig)||DEX_HOOKS.get(cn+'->'+m.name)||null;continue}n++;const key=cn.slice(1,-1).replace(/\//g,'.')+'.'+m.name,r=m.ret;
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
   const res=RESOURCES;return A.ST('Landroid/graphics/drawable/Drawable;','createFromXml(Landroid/content/res/Resources;Lorg/xmlpull/v1/XmlPullParser;Landroid/content/res/Resources$Theme;)Landroid/graphics/drawable/Drawable;',[res,p,null])}
  // תמונה רגילה (png / webp / jpg): מפוענחת דרך ImageDecoder המקורי
  if(x.t==3&&/\.(png|webp|jpe?g|gif)$/i.test(x.s)){try{const ID='Landroid/graphics/ImageDecoder;',SR='Landroid/graphics/ImageDecoder$Source;',res=RESOURCES;
   const q=(x.s.match(/-(l|m|h|xh|xxh|xxxh|tv)dpi/)||[])[1],den={l:120,m:160,h:240,xh:320,xxh:480,xxxh:640,tv:213}[q]||160;
   const by=vm.P.bytes(x.s);if(!by)return null;const is=new InS();is.$init({$bytes:by});const src=A.ST(ID,'createSource(Landroid/content/res/Resources;Ljava/io/InputStream;I)'+SR,[res,is,den]);
   return A.ST(ID,'decodeDrawable('+SR+')Landroid/graphics/drawable/Drawable;',[src])}catch(e){A.err=e}}
  A.missDrawable=(A.missDrawable||[]).concat(x.s||x.t);return null};
 // תמונות המערכת נכללו רק ברזולוציה אחת (xhdpi); בקשה לרזולוציה אחרת מקבלת אותה
 if(!vm.P.bytes.$aosp){const ob=vm.P.bytes;vm.P.bytes=n=>ob(n)||(/^res\/drawable-[a-z]*dpi-v4\//.test(n)?ob(n.replace(/^res\/drawable-[a-z]*dpi-v4\//,'res/drawable-xhdpi-v4/')):null);vm.P.bytes.$aosp=1}
 // רשימות צבעים לפי מצב (ColorStateList): נבנות על ידי הקוד המקורי
 A.csl=x=>{x=RS.val(x);if(!x)return null;const CSL='Landroid/content/res/ColorStateList;';
  if(x.t>=0x1c&&x.t<=0x1f||x.t==0x10||x.t==0x11)return A.ST(CSL,'valueOf(I)'+CSL,[x.d|0]);
  if(x.t==3&&/\.xml$/.test(x.s)){const root=vm.P.xml(x.s);if(!root)return null;const res=RESOURCES;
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
 // חלונות קופצים נפתחים בלי אפקט מעבר (האפקט דורש חלון אמיתי)
 {const m=vm.cls('Landroid/widget/PopupWindow;').m['getTransition(I)Landroid/transition/Transition;'];if(m)m.hk=()=>null}
 // המסך של האפליקציה מוצג תמיד (אין כאן חלון של אנדרואיד שיכול לענות על השאלה)
 {const m=vm.cls('Landroid/view/View;').m['getWindowVisibility()I'];if(m)m.hk=()=>0}
 // הרכיבים מחוברים למסך: בלי זה רשימות מתעלמות מלחיצות
 {const m=vm.cls('Landroid/view/View;').m['isAttachedToWindow()Z'];if(m)m.hk=a=>{let v=a[0];if(v.f.mAttachInfo)return 1;for(let i=0;v&&v.f&&i<200;i++){for(const h of A.hosts)if(h.root===v)return h.noWin===v?1:0;v=v.f.mParent}return 0}}
 AOSP.winHooks();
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
// auto: אפליקציה מכווצת, שיכולה לרוץ רק על רכיבי אנדרואיד המקוריים
A.ON=()=>!A.web&&(!!A.auto||localStorage.getItem('apx:aosp')=='1');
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
// אפליקציה בלי ערכת נושא מקבלת את ברירת המחדל של המכשיר
A.sysTheme=()=>{for(const n of['Theme.DeviceDefault.Light.DarkActionBar','Theme.Material.Light.DarkActionBar','Theme.Material.Light']){const id=RS.id('style',n);if(id)return id}return 0};
// רכיב מארח: רכיב רגיל של המריץ שמכיל משטח ציור, ובתוכו עץ הרכיבים המקורי
A.hosts=new Set();
A.hostMode=()=>{if(A.hostReady)return;A.hostReady=1;const V=LIB['Landroid/view/View;'];
 class AospHost extends V{
  constructor(){super();this.el.style.cssText+=';position:relative;width:100%;height:100%;overflow:hidden;flex:1';const cv=this.cv=document.createElement('canvas');
   cv.style.cssText='position:absolute;left:0;top:0;touch-action:none';this.el.append(cv);this.lastSteps=-1;this.w=0;this.h=0;this.fit=null;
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
  fullH(){const f=this.el.closest('.dlg.fullh');return f?Math.round(f.clientHeight):0}
  kick(force){if(force)this.force=true;if(this.raf)return;this.raf=requestAnimationFrame(()=>{this.raf=0;this.frame()})}
  frame(){if(!this.root||!this.el.isConnected)return;let w,h;if(this.fit){w=this.fit.w>0?this.fit.w:this.fit.w==-2?Math.round(host.W()*.92):Math.round(this.el.clientWidth);h=this.fullH()||(this.fit.h>0?this.fit.h:Math.round(host.H()*(this.fit.h==-1?1:.82)));if(!w)return}else{w=Math.round(this.el.clientWidth);h=Math.round(this.el.clientHeight);if(!w||!h)return}
   const dpr=window.devicePixelRatio||1,cv=this.cv;cv.$dpr=dpr;let again=false;
   vm.safe(()=>{AOSP.attachWin(A,this);A.flush(this.root);
    const sized=w!=this.w||h!=this.h;if(sized||A.CM(this.root,'isLayoutRequested()Z')){this.w=w;this.h=h;const M=(1<<30),AM_=(2<<30);A.CM(this.root,'measure(II)V',[(this.fit&&this.fit.w==-2?AM_:M)|w,(this.fit&&!this.fullH()&&!(this.fit.h>0||this.fit.h==-1)?AM_:M)|h]);
     this.mw=A.CM(this.root,'getMeasuredWidth()I');this.mh=A.CM(this.root,'getMeasuredHeight()I');A.CM(this.root,'layout(IIII)V',[0,0,this.mw,this.mh]);
     // הודעה לרכיבים שהם מוצגים על המסך; בלעדיה הם מדלגים על אנימציות
     A.CM(this.root,'dispatchVisibilityAggregated(Z)Z',[1]);const to=AOSP.treeObs(this);if(to)A.CM(to,'dispatchOnGlobalLayout()V')}
    if(this.fit){const s=this.el.style;s.flex='none';s.height=this.mh+'px';if(this.fit.w!=-1)s.width=this.mw+'px';w=this.mw;h=this.mh;if(!w||!h)return}
    A.moving=false;{const to=AOSP.treeObs(this);if(to)A.CM(to,'dispatchOnPreDraw()Z')}A.preDraw(this.root);if(A.moving)this.force=again=true;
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
 // רכיב מקורי שמוצג מחוץ למסך הראשי (דיאלוג, חלון צף, הודעה): נעטף במארח שגודלו לפי התוכן
 const isA=v=>!!(v&&v.$c&&!v.el&&!(v.$b&&v.$b.el));
 A.box=(v,ctx,w=-1,lp)=>{ctx=ctx&&(ctx.$J||ctx)||A.ctx;let fr=frame(ctx);if(typeof v=='number'){const x=RS.val({t:1,d:v});if(!x||x.t!=3)return v;
   A.CM(A.inflater(ctx),'inflate(Lorg/xmlpull/v1/XmlPullParser;Landroid/view/ViewGroup;Z)Landroid/view/View;',[new XmlParserL(vm.P.xml(x.s)),fr,true])}
  else{if(!isA(v))return v;const old=v.$abox;if(old&&v.f.mParent===old.root)A.CM(old.root,'removeView(Landroid/view/View;)V',[v]);const l=lp&&lp.$c?lp:v.f.mLayoutParams;
   A.CM(fr,'addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V',[v,l||A.NW('Landroid/widget/FrameLayout$LayoutParams;','(II)',[w,-2])])}
  const h=new AospHost();h.$init(ctx.$b||ctx);h.fit={w};h.el.style.height='auto';h.attach(fr);if(typeof v!='number')v.$abox=h;return h};
 const wrapArg=(P,name,w)=>{const o=P[name];P[name]=function(v,...r){return o.call(this,A.ON()&&(isA(v)||typeof v=='number'&&name!='$init')?A.box(v,this.ctx,w,r[0]):v,...r)}};
 const DP=DialogL.prototype,dsc=DP.setContentView,dfv=DP.findViewById,dbg=DP.setWinBg;
 DP.setContentView=function(v,lp){if(!A.ON())return dsc.call(this,v,lp);const b=A.box(v,this.ctx,-1,lp);dsc.call(this,b,lp);if(b instanceof AospHost){this.$aospHost=b;if(this.$adraw)A.CM(b.root,'setBackground(Landroid/graphics/drawable/Drawable;)V',[this.$adraw])}};
 DP.findViewById=function(id){const r=dfv.call(this,id);if(r)return r;const h=this.$aospHost;return h?h.findViewById(id):null};
 // רקע של חלון: צבע אחיד הופך לרקע החלון, וכל צורה אחרת מצוירת על ידי הקוד המקורי מאחורי התוכן
 DP.setWinBg=function(d){if(!d||typeof d.css=='function'||!d.$c)return dbg.call(this,d);const css=c=>'rgba('+[c>>>16&255,c>>>8&255,c&255,(c>>>24)/255].join(',')+')';let c=0,rad=null;const n=typeof d.$c=='string'?d.$c:d.$c.name;
  if(/ColorDrawable;$/.test(n))c=A.CM(d,'getColor()I');else if(this instanceof AlertL){const g=d.f.mGradientState;if(g){const s=g.f.mSolidColors;c=s?A.CM(s,'getDefaultColor()I'):0;rad=g.f.mRadius}}
  else{this.$adraw=d;if(this.$aospHost)A.CM(this.$aospHost.root,'setBackground(Landroid/graphics/drawable/Drawable;)V',[d])}
  return dbg.call(this,{css:()=>c>>>24?{background:css(c),...(rad!=null?{borderRadius:rad+'px'}:{})}:{background:'transparent'}})};
 wrapArg(AlertL.prototype,'setView',-1);wrapArg(AlertL.prototype,'setCustomTitle',-1);
 {const o=AlertL.prototype.findViewById;AlertL.prototype.findViewById=function(id){return o.call(this,id)||(this.view instanceof AospHost?this.view.findViewById(id):null)}}
 wrapArg(ToastL.prototype,'setView',-2);wrapArg(PopupWinL.prototype,'setContentView',-2);
 {const o=PopupWinL.prototype.$init;PopupWinL.prototype.$init=function(a,b,c,d){if(!A.ON())return o.call(this,a,b,c,d);const w=isA(a)&&typeof b=='number'?b:-2;const x=v=>isA(v)?A.box(v,null,w):v;return o.call(this,x(a),x(b),c,d)};
  // רכיב עוגן: המיקום שלו על המסך מחושב מתוך העץ המקורי
  A.anchor=v=>{let x=0,y=0,p=v;for(let i=0;p&&p.f&&i<200;i++){for(const h of A.hosts)if(h.root===p&&h.el.isConnected){const r=h.cv.getBoundingClientRect(),W=v.f.mRight-v.f.mLeft,H=v.f.mBottom-v.f.mTop;return{getBoundingClientRect:()=>({left:r.left+x,top:r.top+y,right:r.left+x+W,bottom:r.top+y+H,width:W,height:H})}}
    const q=p.f.mParent;x+=p.f.mLeft-(q&&q.f?q.f.mScrollX|0:0);y+=p.f.mTop-(q&&q.f?q.f.mScrollY|0:0);p=q}return null};
  const sd=PopupWinL.prototype.showAsDropDown;PopupWinL.prototype.showAsDropDown=function(a,...r){return sd.call(this,isA(a)?{el:A.anchor(a)}:a,...r)};
  const PM=PopupMenuL.prototype,pi=PM.$init;PM.$init=function(c,a,...r){return pi.call(this,c,isA(a)?{el:A.anchor(a)}:a,...r)}}
 // חלונות צפים (גם תפריטים ורשימות נפתחות של הקוד המקורי): מיקום וגודל לפי הפרמטרים של החלון
 for(const k of['addView','removeView','removeViewImmediate','updateViewLayout']){const o=WM[k];WM[k]=function(v,lp){if(!A.ON()||!isA(v))return o.call(this,v,lp);
  const f=lp&&lp.f,L=f?{width:f.width,height:f.height,x:f.x|0,y:f.y|0,gravity:f.gravity|0,flags:f.flags|0}:lp&&(lp.$b||lp);
  if(k=='addView'){const w=L&&L.width?L.width:-2,H=L&&L.height?L.height:-2,b=new AospHost();b.$init(A.ctx.$b||A.ctx);b.fit={w,h:H};b.el.style.height='auto';
   // כמו באנדרואיד: הרכיב הוא שורש החלון, הפרמטרים שלו הם של החלון, וההורה שלו הוא החלון עצמו
   if(f)v.f.mLayoutParams=lp;v.f.mParent=frame(A.ctx);b.attach(v);v.$abox=b;b.$panel=!!f&&/PopupDecorView;$/.test(v.$c.name);
   o.call(this,b,L);const e=host.overlays.get(b);
   // לחיצה מחוץ לחלון סוגרת אותו, כמו באנדרואיד
   if(b.$panel&&e&&!(L.flags&16)&&(!(L.flags&8)||L.flags&0x40000)){const g=document.createElement('div');g.style.cssText='position:absolute;inset:0;pointer-events:auto';g.onpointerdown=q=>{q.preventDefault();vm.safe(()=>{const ME='Landroid/view/MotionEvent;',t=BigInt(Date.now()),m=A.ST(ME,'obtain(JJIFFI)'+ME,[t,t,4,-9,-9,0]);A.CM(v,'onTouchEvent('+ME+')Z',[m])})};e.before(g);b.$bg=g}
   if(b.$panel&&e){e.classList.add('apop');b.kick(true)}return}
  const b=v.$abox;if(!b)return;
  if(k=='updateViewLayout'){if(L){const w=L.width||b.fit.w,H=L.height||b.fit.h;if(w!=b.fit.w||H!=b.fit.h){b.fit={w,h:H};b.w=-1}}o.call(this,b,L);b.kick(true);return}
  if(k=='updateViewLayout')return;b.$bg&&b.$bg.remove();AOSP.detachWin(A,b);A.hosts.delete(b);const r=o.call(this,b);v.f.mParent=null;v.$abox=null;return r}}
 // מיקום רכיב על המסך ותחומי החלון: בלי חלון אמיתי מחשבים אותם מהדף
 {const VM_=vm.cls('Landroid/view/View;').m,where=(v,out)=>{const g=A.anchor(v),r=$('#ovl').getBoundingClientRect();if(g){const q=g.getBoundingClientRect();out[0]=Math.round(q.left-r.left);out[1]=Math.round(q.top-r.top)}else out[0]=out[1]=0};
  for(const n of['getLocationOnScreen','getLocationInWindow','getLocationInSurface']){const m=VM_[n+'([I)V'];if(m)m.hk=a=>where(a[0],a[1])}
  for(const n of['getWindowVisibleDisplayFrame','getWindowDisplayFrame']){const m=VM_[n+'(Landroid/graphics/Rect;)V'];if(m)m.hk=a=>{const r=$('#ovl').getBoundingClientRect(),f=a[1].f;f.left=f.top=0;f.right=Math.round(r.width);f.bottom=Math.round(r.height)}}}
 {const G=ViewGroup.prototype,o=G.addView;G.addView=function(v,a,b){return o.call(this,A.ON()&&isA(v)?A.box(v,this.ctx,-1):v,a,b)}}
 // החלון כמו באנדרואיד: שורש (decor), בתוכו אזור התוכן (android.R.id.content), ובתוכו המסך של האפליקציה
 A.decor=a=>{if(!a.$dec){a.$dec=frame(a.$J);a.$cont=frame(a.$J);A.CM(a.$cont,'setId(I)V',[0x01020002]);A.CM(a.$dec,'addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V',[a.$cont,A.NW('Landroid/widget/FrameLayout$LayoutParams;','(II)',[-1,-1])])}return a.$dec};
 {const WP=LIB['Landroid/view/Window;'].prototype,gdv=WP.getDecorView;WP.getDecorView=function(){return A.ON()&&this.owner instanceof AL?A.decor(this.owner):gdv.call(this)}}
 AP.setContentView=function(v,lp){if(!A.ON())return setCV.call(this,v,lp);A.ctx=this.$J;let fr=null;const clear=()=>{A.decor(this);A.CM(this.$cont,'removeAllViews()V');return this.$cont};
  if(typeof v=='number'){const x=RS.val({t:1,d:v});if(!x||x.t!=3)return setCV.call(this,v,lp);fr=clear();
   A.CM(A.inflater(this.$J),'inflate(Lorg/xmlpull/v1/XmlPullParser;Landroid/view/ViewGroup;Z)Landroid/view/View;',[new XmlParserL(vm.P.xml(x.s)),fr,true])}
  else if(v&&v.$c&&!v.el){fr=clear();A.CM(fr,'addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V',[v,lp&&lp.$c?lp:A.NW('Landroid/widget/FrameLayout$LayoutParams;','(II)',[-1,-1])])}
  else return setCV.call(this,v,lp);
  let h=this.$aospHost;if(!h){h=new AospHost();h.$init(this);h.attach(this.$dec);this.$aospHost=h}const r=setCV.call(this,h);h.kick(true);return r};
 AP.findViewById=function(id){if(A.ON()&&this.$dec){const q=A.CM(this.$dec,'findViewById(I)Landroid/view/View;',[id]);if(q)return q}const r=findV.call(this,id);if(r)return r;const h=this.$aospHost;return h?h.findViewById(id):null};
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
