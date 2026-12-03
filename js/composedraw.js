// ציור של Jetpack Compose: התצוגה הראשית של קומפוז (AndroidComposeView) מקבלת משטח ציור (canvas),
// ולפני כל ציור נמדדת ונפרסת לפי הגודל של המיכל שלה, כמו שאנדרואיד עושה בכל פריים.
{const ACV='Landroidx/compose/ui/platform/AndroidComposeView;';
 // גם כשהשמות מקוצרים (R8): המחלקה שבה מופיעים getAndroidViewsHandler$ui_release ו-dispatchDraw היא AndroidComposeView
 const acvCache=new Map();const looksACV=n=>{if(acvCache.has(n))return acvCache.get(n);let r=false,c=vm.cls(n);while(c&&!r){const ks=Object.keys(c.m);r=ks.some(k=>k.startsWith('getAndroidViewsHandler$ui_release('))&&ks.some(k=>k.startsWith('dispatchDraw('));c=vm.cls(c.sup)}acvCache.set(n,r);return r};
 const isACV=v=>{const o=v&&v.$app;return!!(o&&o.$c&&(vm.isa(o.$c.name,ACV)||looksACV(o.$c.name)))};
 const oadd=ViewGroup.prototype.addView;
 ViewGroup.prototype.addView=function(c,...r){const res=oadd.call(this,c,...r);const v=c&&(c.$b||c);
  if(v&&!v.composeHost&&isACV(v)){v.composeHost=true;v.el.classList.add('compose');Object.assign(v.el.style,{position:'absolute',inset:'0',width:'100%',height:'100%'});v.setupCanvas();v.needLayout=true;v.scheduleDraw()}
  return res};
 const odraw=View.prototype.drawNow;
 View.prototype.drawNow=function(){
  if(this.composeHost&&this.el.isConnected){
   // המקום הפנוי: הגודל של ההורה של ComposeView
   const cv=this.parent,box=cv&&cv.parent?cv.parent.el:this.el.parentElement;const AW=box.clientWidth,AH=box.clientHeight;
   if(AW&&AH&&(AW!==this.aw||AH!==this.ah||this.needLayout)){this.aw=AW;this.ah=AH;this.needLayout=false;
    const lp=cv&&cv.lp,spec=(d,av)=>d>0?MS.makeMeasureSpec(d,MS.EXACTLY):d==MATCH?MS.makeMeasureSpec(av,MS.EXACTLY):MS.makeMeasureSpec(av,MS.AT_MOST);
    vm.safe(()=>{this.mw=null;vm.call(this.$J,'measure',[spec(lp?lp.width:MATCH,AW),spec(lp?lp.height:MATCH,AH)]);const w=Math.round(this.mw??AW),h=Math.round(this.mh??AH);
     if(cv){cv.el.style.width=px(w);cv.el.style.height=px(h)}this.el.style.width=px(w);this.el.style.height=px(h);
     vm.call(this.$J,'onLayout',[true,0,0,w,h])})}}
  return odraw.call(this)};
 const orl=View.prototype.requestLayout;
 View.prototype.requestLayout=function(){if(this.composeHost){this.needLayout=true;this.scheduleDraw();return}return orl.call(this)};
 // קומפוז בודק אם הציור "מואץ בחומרה" כדי להשתמש בשכבות (RenderNode)
 if(typeof View.prototype.isHardwareAccelerated!='function')View.prototype.isHardwareAccelerated=function(){return true};
}
// מגע: אירועי העכבר/האצבע של הדפדפן נשלחים לקומפוז כ-MotionEvent (קומפוז מזהה בעצמו לחיצה, גרירה וגלילה)
{const M=MotionEvent.prototype;
 Object.assign(M,{getRawX(){return this.rx},getRawY(){return this.ry},getAxisValue(){return 0},getClassification(){return 0},isFromSource(s){return((this.src??4098)&s)==s},getFlags(){return 0},getDeviceId(){return 0},getXPrecision(){return 1},getYPrecision(){return 1},getOrientation(){return 0},getTouchMajor(){return 1},getTouchMinor(){return 1},
  getHistoricalX(){return this.x},getHistoricalY(){return this.y},getHistoricalEventTime(){return this.t},getDisplayId(){return 0},setSource(s){this.src=s},getSource(){return this.src??4098},
  getPointerCoords(i,c){if(c){c.x=this.x;c.y=this.y;c.pressure=1;c.size=1}},getPointerProperties(i,p){if(p){p.id=0;p.toolType=this.tool??1}},getToolType(){return this.tool??1},
  transform(m){if(m&&m.m){const[a,b,c,d,e,f]=m.m;const x=this.x,y=this.y;this.x=a*x+c*y+e;this.y=b*x+d*y+f}},
  setDownTime(t){this.dt=t},getDownTime(){return this.dt??this.t}});
 const oo=MotionEvent.obtain;MotionEvent.obtain=function(...a){if(a.length==1&&a[0] instanceof MotionEvent){const s=a[0],m=new MotionEvent();Object.assign(m,s);return m}const m=oo.apply(this,a);if(typeof a[0]=='number'){m.dt=a[0];m.t=a[1]}return m};
 MotionEvent.obtainNoHistory=MotionEvent.obtain;Object.assign(MotionEvent,{TOOL_TYPE_FINGER:1,TOOL_TYPE_MOUSE:3,BUTTON_PRIMARY:1,AXIS_VSCROLL:9,AXIS_HSCROLL:10,CLASSIFICATION_NONE:0});
 const now=()=>Math.round(performance.now());
 const bind=v=>{if(v.cTouch)return;v.cTouch=true;const el=v.el;el.style.touchAction='none';let down=false,dt=0;
  const send=(e,a)=>{const r=el.getBoundingClientRect(),sr=host.screenRect();const m=new MotionEvent();m.set(a,e.clientX-r.left,e.clientY-r.top,e.clientX-sr.left,e.clientY-sr.top);m.t=now();if(a==0)dt=m.t;m.dt=dt;m.tool=1;m.src=4098;
   vm.safe(()=>vm.call(v.$J,'dispatchTouchEvent',[m]));v.scheduleDraw()};
  el.addEventListener('mousedown',e=>e.preventDefault());
  el.addEventListener('pointerdown',e=>{down=true;try{el.setPointerCapture(e.pointerId)}catch(_){}send(e,0);e.preventDefault()});
  el.addEventListener('pointermove',e=>{if(down)send(e,2)});
  el.addEventListener('pointerup',e=>{if(down){down=false;send(e,1)}});
  el.addEventListener('pointercancel',e=>{if(down){down=false;send(e,3)}});
  // גלילה בעכבר: הופכת לגרירה קצרה (קומפוז מגלגל רשימות לפי גרירה)
  el.addEventListener('wheel',e=>{e.preventDefault();const r=el.getBoundingClientRect(),x=e.clientX,y=e.clientY,steps=4,dy=-e.deltaY/steps;const mk=(a,yy)=>({clientX:x,clientY:yy,pointerType:'touch'});let yy=y;send(mk(0,yy),0);for(let i=0;i<steps;i++){yy+=dy;send(mk(2,yy),2)}send(mk(1,yy),1)},{passive:false})};
 const oadd2=ViewGroup.prototype.addView;
 ViewGroup.prototype.addView=function(c,...r){const res=oadd2.call(this,c,...r);const v=c&&(c.$b||c);if(v&&v.composeHost)bind(v);return res};
}
// הקלדה בשדות טקסט של קומפוז: תיבת קלט נסתרת של הדפדפן מעבירה טקסט דרך InputConnection של האפליקציה (גם עברית)
{class EditorInfoL extends JObject{$init(){Object.assign(this,{inputType:0,imeOptions:0,privateImeOptions:null,actionLabel:null,actionId:0,initialSelStart:-1,initialSelEnd:-1,initialCapsMode:0,hintText:null,label:null,packageName:host.P&&host.P.pkgName,fieldId:0,fieldName:null,extras:null,contentMimeTypes:null,hintLocales:null,internalImeOptions:0})}
  setInitialSurroundingText(){}setInitialSurroundingSubText(){}setStylusHandwritingEnabled(){}setSupportedHandwritingGestures(){}setSupportedHandwritingGesturePreviews(){}makeCompatible(){}}
 const old=LIB['Landroid/view/inputmethod/EditorInfo;']||{};Object.assign(EditorInfoL,old);def('android.view.inputmethod.EditorInfo',EditorInfoL);
 let active=null;
 const ta=document.createElement('textarea');ta.setAttribute('aria-hidden','true');ta.dir='auto';Object.assign(ta.style,{position:'fixed',left:'-1000px',top:'0',width:'10px',height:'10px',opacity:'0'});document.body.append(ta);
 const ic=v=>{if(!v.ic){const ei=new EditorInfoL();ei.$init();v.ei=ei;v.ic=vm.call(v.$J,'onCreateInputConnection',[ei])}return v.ic};
 const run=f=>{const v=active;if(!v)return;vm.safe(()=>{const c=ic(v);if(c)f(c,v)});v.scheduleDraw()};
 ta.addEventListener('beforeinput',e=>{const t=e.inputType;if(t=='insertCompositionText')return;e.preventDefault();
  if(t=='insertText'||t=='insertReplacementText'||t=='insertFromPaste')run(c=>vm.call(c,'commitText',[e.data??(e.dataTransfer&&e.dataTransfer.getData('text'))??'',1]));
  else if(t=='deleteContentBackward')run(c=>vm.call(c,'deleteSurroundingText',[1,0]));
  else if(t=='deleteContentForward')run(c=>vm.call(c,'deleteSurroundingText',[0,1]));
  else if(t=='insertLineBreak'||t=='insertParagraph')run((c,v)=>{const a=(v.ei&&v.ei.imeOptions&255)||0;if(a>1)vm.call(c,'performEditorAction',[a]);else vm.call(c,'commitText',['\n',1])})});
 ta.addEventListener('compositionend',e=>{if(e.data)run(c=>vm.call(c,'commitText',[e.data,1]));ta.value=''});
 ta.addEventListener('input',()=>{if(!ta.matches(':focus'))return;if(ta.value.length>200)ta.value=''});
 const focusFor=v=>{active=v;v.ic=null;try{ta.focus({preventScroll:true})}catch(e){}};
 const imm=SVC('input_method');const keep={show:imm.showSoftInput,restart:imm.restartInput,hide:imm.hideSoftInputFromWindow};
 const hostOf=v=>{let b=v&&(v.$b||v);while(b&&!b.composeHost)b=b.parent;return b};
 Object.assign(imm,{showSoftInput(v){const h=hostOf(v);if(h){focusFor(h);return true}return keep.show.call(imm,v)},
  restartInput(v){const h=hostOf(v);if(h){focusFor(h);return}keep.restart&&keep.restart.call(imm,v)},
  hideSoftInputFromWindow(t){if(active){ta.blur();active=null}return keep.hide.call(imm,t)},
  updateSelection(){},updateCursorAnchorInfo(){},updateExtractedText(){},isActive:v=>true,isAcceptingText:()=>!!active,invalidateInput(v){const h=hostOf(v);if(h)h.ic=null},startStylusHandwriting(){},isFullscreenMode:()=>false,displayCompletions(){},viewClicked(){},sendAppPrivateCommand(){}});
 // דרך חדשה להראות מקלדת: WindowInsetsController.show(ime)
 const IME=8;View.prototype.getWindowInsetsController=function(){const v=this;return this.wic||(this.wic={$cn:'Landroid/view/WindowInsetsController;',show(t){if(t&IME){const h=hostOf(v);if(h)focusFor(h)}},hide(t){if(t&IME&&active){ta.blur();active=null}},getSystemBarsBehavior:()=>0,setSystemBarsBehavior(){},getSystemBarsAppearance:()=>0,setSystemBarsAppearance(){},addOnControllableInsetsChangedListener(){},removeOnControllableInsetsChangedListener(){},controlWindowInsetsAnimation(){}})};
 View.prototype.findFocus=function(){return this.$J||this};View.prototype.onCheckIsTextEditor=function(){return!!this.composeHost};
 def('android.view.inputmethod.CursorAnchorInfo$Builder',class extends JObject{$init(){}setSelectionRange(){return this}setComposingText(){return this}setInsertionMarkerLocation(){return this}setMatrix(){return this}addCharacterBounds(){return this}setEditorBoundsInfo(){return this}addVisibleLineBounds(){return this}clearVisibleLineBounds(){return this}setTextAppearanceInfo(){return this}reset(){}build(){return{$cn:'Landroid/view/inputmethod/CursorAnchorInfo;'}}});
}
