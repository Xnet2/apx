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
 for(const m of Object.values(c.m)){if(!(m.acc&0x100))continue;n++;const key=cn.slice(1,-1).replace(/\//g,'.')+'.'+m.name,r=m.ret;
  m.hk=(a,th)=>{const f=A.NIMPL[key+m.sig]||A.NIMPL[key];if(f)return f(a,th);A.NH[key]=(A.NH[key]||0)+1;return r=='J'?(H+=8n):r=='V'?undefined:r=='Z'?false:'IFDBSC'.includes(r)?0:null}}}return n};
A.boot=async(dexUrl,arscUrl)=>{const t0=performance.now();const buf=await fetch(dexUrl).then(r=>r.arrayBuffer());
 for(const c of new Dex(buf).classes()){vm.C[c.name]=c;delete vm.SH[c.name];A.names.push(c.name)}
 if(arscUrl)vm.P.res.add(await fetch(arscUrl).then(r=>r.arrayBuffer()));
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
 A.drawn=0;A.CM(v,'draw(Landroid/graphics/Canvas;)V',[A.canvasOn(el)]);
 let d=document.getElementById('aospout');if(!d){d=document.createElement('div');d.id='aospout';d.style.cssText='position:fixed;left:10px;top:10px;z-index:99999;background:#eef;padding:10px;border:2px solid #447;direction:rtl;font-family:Rubik';d.innerHTML='<b>רכיבים מהקוד המקורי של אנדרואיד</b>';document.body.appendChild(d)}
 d.appendChild(el);return w+'x'+h+' ציורי טקסט: '+A.drawn};
A.run=f=>{try{return f()}catch(e){A.err=e;return A.ERR(e)}};
return A})();
