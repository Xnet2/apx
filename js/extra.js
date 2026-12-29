// תוספות: אנימציות, מחוות, ושירותים נוספים של אנדרואיד
// ---------- ValueAnimator / ObjectAnimator ----------
class ValueAnimL extends JObject{
 $init(){this.vals=[0,1];this.d=300;this.dl=0;this.rep=0;this.mode=1;this.ul=[];this.ls=[];this.v=0;this.running=false;this.frac=0}
 static mk(vals,t){const a=new this();a.$init();a.vals=Array.from(vals);a.type=t;return a}
 static ofFloat(...a){if(a.length>=3&&(typeof a[1]=='string'||a[1]&&a[1].n)){const o=ObjAnimL.mk(a.slice(2).flat(),'f');o.target=a[0];o.prop=typeof a[1]=='string'?a[1]:a[1].n;return o}return ValueAnimL.mk(a.flat(),'f')}
 static ofInt(...a){if(a.length>=3&&typeof a[1]=='string'){const o=ObjAnimL.mk(a.slice(2).flat(),'i');o.target=a[0];o.prop=a[1];return o}return ValueAnimL.mk(a.flat(),'i')}
 static ofArgb(...a){if(typeof a[1]=='string'){const o=ObjAnimL.mk(a.slice(2).flat(),'c');o.target=a[0];o.prop=a[1];return o}return ValueAnimL.mk(a.flat(),'c')}
 static ofObject(ev,...v){return ValueAnimL.mk(v.flat(),'c')}
 static ofPropertyValuesHolder(t,...h){const o=ObjAnimL.mk([0,1],'f');o.target=t;o.holders=h.flat();return o}
 setDuration(d){this.d=d;return this}getDuration(){return this.d}setStartDelay(d){this.dl=d}getStartDelay(){return this.dl}setRepeatCount(n){this.rep=n}getRepeatCount(){return this.rep}setRepeatMode(m){this.mode=m}setInterpolator(i){this.interp=i}setFloatValues(...v){this.vals=v.flat()}setIntValues(...v){this.vals=v.flat();this.type='i'}setObjectValues(...v){this.vals=v.flat()}setEvaluator(){}setTarget(t){this.target=t}setCurrentPlayTime(){}setCurrentFraction(f){this.frac=f}setAutoCancel(){}setPropertyName(n){this.prop=n}
 addUpdateListener(l){this.ul.push(l)}removeUpdateListener(l){this.ul=this.ul.filter(x=>x!==l)}removeAllUpdateListeners(){this.ul=[]}addListener(l){this.ls.push(l)}removeListener(l){this.ls=this.ls.filter(x=>x!==l)}removeAllListeners(){this.ls=[]}addPauseListener(){}
 getAnimatedValue(n){if(n&&this.hv)return this.hv[n];return this.type=='i'?Math.round(this.v):this.v}getAnimatedFraction(){return this.frac}isRunning(){return this.running}isStarted(){return this.running}isPaused(){return false}getValues(){return null}getCurrentPlayTime(){return 0}getTotalDuration(){return this.d}
 val(f){const v=this.vals;if(v.length<2)return v[0]??0;const seg=Math.min(v.length-2,Math.floor(f*(v.length-1))),lf=f*(v.length-1)-seg;const a=v[seg],b=v[seg+1];
  if(this.type=='c'&&typeof a=='number'){let r=0;for(const s of[24,16,8,0]){const x=(a>>>s)&255,y=(b>>>s)&255;r|=Math.round(x+(y-x)*lf)<<s}return r|0}return typeof a=='number'?a+(b-a)*lf:lf<.5?a:b}
 fire(n,args){for(const l of this.ls.slice())vm.safe(()=>vm.call(l,n,args))}
 start(){this.cancel(true);this.running=true;const self=this.$app||this;this.fire('onAnimationStart',[self]);let t0=null,cyc=0;const ip=this.interp&&(this.interp.$app||this.interp);const ease=f=>ip&&ip.$c?Number(vm.call(ip,'getInterpolation',[f])):this.interp&&this.interp.lin?f:(1-Math.cos(f*Math.PI))/2;
  const step=ts=>{if(!this.running)return;if(t0==null)t0=ts+this.dl;if(ts<t0){this.raf=requestAnimationFrame(step);return}let f=this.d>0?(ts-t0)/this.d:1,done=false;
   if(f>=1){if(this.rep==-1||cyc<this.rep){cyc++;t0=ts;f=1;this.fire('onAnimationRepeat',[self])}else{f=1;done=true}}
   let e=ease(Math.min(1,f));if(this.mode==2&&cyc%2==1)e=1-e;this.frac=e;this.v=this.val(e);
   if(this.holders){this.hv={};for(const h of this.holders){const vv=h.vals;this.hv[h.n]=vv[0]+(vv[vv.length-1]-vv[0])*e}}
   this.apply&&this.apply();for(const l of this.ul.slice())vm.safe(()=>vm.call(l,'onAnimationUpdate',[self]));host.relayoutSoon();
   if(done){this.running=false;this.fire('onAnimationEnd',[self]);return}this.raf=requestAnimationFrame(step)};
  this.raf=requestAnimationFrame(step)}
 cancel(q){if(this.running){this.running=false;cancelAnimationFrame(this.raf);if(q!==true)this.fire('onAnimationCancel',[this.$app||this])}}
 end(){if(this.running){this.running=false;cancelAnimationFrame(this.raf);this.v=this.val(1);this.apply&&this.apply();this.fire('onAnimationEnd',[this.$app||this])}}
 pause(){}resume(){}reverse(){this.vals.reverse();this.start()}clone(){return Object.assign(Object.create(Object.getPrototypeOf(this)),this,{ul:this.ul.slice(),ls:this.ls.slice(),running:false})}
}
Object.assign(ValueAnimL,{INFINITE:-1,RESTART:1,REVERSE:2,areAnimatorsEnabled:()=>true,setDurationScale:()=>{},getFrameDelay:()=>16});
class ObjAnimL extends ValueAnimL{
 apply(){const t=this.target&&(this.target.$b||this.target);if(!t)return;const set=(p,v)=>{const n='set'+p[0].toUpperCase()+p.slice(1);if(this.target.$c&&vm.hasOwn(this.target,n))vm.call(this.target,n,[v]);else if(typeof t[n]=='function')t[n](v);else if(p in t)t[p]=v};
  if(this.holders){for(const k in this.hv)set(k,this.hv[k]);return}if(this.prop)set(this.prop,this.type=='i'?Math.round(this.v):this.v)}
}
def(['android.animation.ValueAnimator','android.animation.Animator','android.animation.TimeAnimator'],ValueAnimL);def(['android.animation.ObjectAnimator'],ObjAnimL);
def('android.animation.PropertyValuesHolder',{ofFloat:(n,...v)=>({n:n&&n.n?n.n:n,vals:v.flat()}),ofInt:(n,...v)=>({n:n&&n.n?n.n:n,vals:v.flat()})});
class AnimSetL extends JObject{
 $init(){this.list=[];this.ls=[];this.dl=0}
 playTogether(...a){this.list=a.flat().map(x=>x.$b||x);this.seq=false}playSequentially(...a){this.list=a.flat().map(x=>x.$b||x);this.seq=true}
 play(a){this.list.push(a.$b||a);const self=this,b={with:x=>{self.list.push(x.$b||x);return b},before:x=>{self.list.push(x.$b||x);return b},after:x=>{self.list.unshift(x.$b||x);return b}};return b}
 setDuration(d){for(const a of this.list)a.d=d;return this}setInterpolator(i){for(const a of this.list)a.interp=i}setStartDelay(d){this.dl=d}addListener(l){this.ls.push(l)}removeAllListeners(){this.ls=[]}isRunning(){return this.list.some(a=>a.running)}isStarted(){return this.isRunning()}cancel(){this.list.forEach(a=>a.cancel())}end(){this.list.forEach(a=>a.end())}setTarget(t){this.list.forEach(a=>a.target=t)}getChildAnimations(){return listOf(this.list)}
 start(){const self=this.$app||this;for(const l of this.ls)vm.safe(()=>vm.call(l,'onAnimationStart',[self]));const fin=()=>{for(const l of this.ls)vm.safe(()=>vm.call(l,'onAnimationEnd',[self]))};
  const hook=(a,f)=>a.ls.push({onAnimationEnd:f,onAnimationStart(){},onAnimationCancel(){},onAnimationRepeat(){}});
  if(!this.list.length){fin();return}
  if(this.seq){let i=0;const nx=()=>{if(i>=this.list.length){fin();return}const a=this.list[i++];hook(a,nx);a.start()};setTimeout(nx,this.dl)}
  else{let n=this.list.length;for(const a of this.list){hook(a,()=>{if(--n==0)fin()});setTimeout(()=>a.start(),this.dl)}}}
}
def(['android.animation.AnimatorSet'],AnimSetL);
def(['android.animation.AnimatorListenerAdapter','android.animation.Animator$AnimatorListener','android.animation.ArgbEvaluator','android.animation.FloatEvaluator','android.animation.IntEvaluator','android.animation.LayoutTransition','android.animation.StateListAnimator','android.animation.Keyframe','android.animation.AnimatorInflater'],class extends JObject{onAnimationStart(){}onAnimationEnd(){}onAnimationCancel(){}onAnimationRepeat(){}evaluate(f,a,b){return typeof a=='number'?a+(b-a)*f:b}enableTransitionType(){}setDuration(){}static ofFloat(){return{}}static getInstance(){return new this()}static loadAnimator(){const a=new ValueAnimL();a.$init();return a}static loadStateListAnimator(){return null}});
// עקומת תנועה של האפליקציה, מתורגמת לדפדפן לפי דגימות
const easeCss=i=>{const x=i&&(i.$app||i);if(x&&x.$c)try{const p=[];for(let k=0;k<=24;k++)p.push(Math.round(Number(vm.call(x,'getInterpolation',[k/24]))*1e4)/1e4);return'linear('+p.join(',')+')'}catch(e){}return i&&i.lin?'linear':'ease-in-out'};
class InterpL extends JObject{$init(){}getInterpolation(f){return f}}
def(['android.view.animation.LinearInterpolator'],class extends InterpL{get lin(){return true}});
def(['android.view.animation.AccelerateDecelerateInterpolator','android.view.animation.AccelerateInterpolator','android.view.animation.DecelerateInterpolator','android.view.animation.OvershootInterpolator','android.view.animation.BounceInterpolator','android.view.animation.AnticipateInterpolator','android.view.animation.AnticipateOvershootInterpolator','android.view.animation.CycleInterpolator','android.view.animation.PathInterpolator','androidx.interpolator.view.animation.FastOutSlowInInterpolator','androidx.interpolator.view.animation.FastOutLinearInInterpolator','androidx.interpolator.view.animation.LinearOutSlowInInterpolator','android.view.animation.Interpolator','android.animation.TimeInterpolator','android.view.animation.BaseInterpolator'],InterpL);
def('androidx.core.view.animation.PathInterpolatorCompat',{create:()=>new InterpL()});
// android.view.animation.Animation (האנימציות הישנות) – מבוצעות עם Web Animations
class AnimL extends JObject{
 $init(...a){this.a=a;this.d=300;this.fill=false;this.rep=0;this.off=0;this.mode=1}
 setDuration(d){this.d=d}getDuration(){return this.d}setFillAfter(b){this.fill=b}setFillBefore(){}setFillEnabled(){}setInterpolator(i){this.interp=i}setRepeatCount(n){this.rep=n}setRepeatMode(m){this.mode=m}setStartOffset(o){this.off=o}setAnimationListener(l){this.l=l}cancel(){this.an&&this.an.cancel()}reset(){}hasStarted(){return!!this.an}hasEnded(){return!this.an||this.an.playState=='finished'}setStartTime(){}start(){}startNow(){}initialize(){}scaleCurrentDuration(){}getRepeatCount(){return this.rep}
 kf(){return[{},{}]}
 apply(v){const[a,b]=this.kf(v);const self=this.$app||this;if(this.l)vm.safe(()=>vm.call(this.l,'onAnimationStart',[self]));this.an=v.el.animate([a,b],{duration:Math.max(1,this.d),delay:this.off,iterations:this.rep<0?Infinity:this.rep+1,direction:this.mode==2?'alternate':'normal',fill:this.fill?'forwards':'none',easing:easeCss(this.interp)});this.an.onfinish=()=>{if(this.l)vm.safe(()=>vm.call(this.l,'onAnimationEnd',[self]))}}
}
Object.assign(AnimL,{INFINITE:-1,RESTART:1,REVERSE:2,RELATIVE_TO_SELF:1,RELATIVE_TO_PARENT:2,ABSOLUTE:0});
def('android.view.animation.Animation',AnimL);
def('android.view.animation.AlphaAnimation',class extends AnimL{kf(){return[{opacity:this.a[0]},{opacity:this.a[1]}]}});
def('android.view.animation.TranslateAnimation',class extends AnimL{kf(){const a=this.a,n=a.length>=8;const v=n?[a[1],a[3],a[5],a[7]]:a,u=n?[a[0],a[2],a[4],a[6]]:[0,0,0,0];const c=(x,t)=>t==1?x*100+'%':px(x);return[{transform:'translate('+c(v[0],u[0])+','+c(v[2],u[2])+')'},{transform:'translate('+c(v[1],u[1])+','+c(v[3],u[3])+')'}]}});
def('android.view.animation.ScaleAnimation',class extends AnimL{kf(){const a=this.a;return[{transform:'scale('+a[0]+','+a[2]+')'},{transform:'scale('+a[1]+','+a[3]+')'}]}});
def('android.view.animation.RotateAnimation',class extends AnimL{kf(){const a=this.a;return[{transform:'rotate('+a[0]+'deg)'},{transform:'rotate('+a[1]+'deg)'}]}});
def('android.view.animation.AnimationSet',class extends AnimL{$init(){super.$init();this.list=[]}addAnimation(a){this.list.push(a.$b||a)}apply(v){for(const a of this.list){if(this.d!==300)a.d=this.d;a.apply(v)}}});
def('android.view.animation.AnimationUtils',{
 loadAnimation:(c,id)=>{const a=new AnimL();a.$init();const v=RS.val({t:1,d:id});const x=v&&v.t==3?host.P.xml(v.s):null;
  if(x){const node=x.tag=='set'?x.kids[0]:x,A=node&&node.attrs||{};a.d=RS.int(x.attrs.duration||A.duration,300);const n=node&&node.tag;
   if(n=='alpha')a.kf=()=>[{opacity:RS.int(A.fromAlpha,1)},{opacity:RS.int(A.toAlpha,1)}];
   if(n=='rotate')a.kf=()=>[{transform:'rotate('+RS.int(A.fromDegrees,0)+'deg)'},{transform:'rotate('+RS.int(A.toDegrees,0)+'deg)'}];
   if(n=='scale')a.kf=()=>[{transform:'scale('+RS.int(A.fromXScale,1)+','+RS.int(A.fromYScale,1)+')'},{transform:'scale('+RS.int(A.toXScale,1)+','+RS.int(A.toYScale,1)+')'}];
   if(A.repeatCount)a.rep=RS.int(A.repeatCount,0);if(x.attrs.fillAfter||A.fillAfter)a.fill=true}
  return a},
 currentAnimationTimeMillis:()=>Math.round(performance.now()),loadInterpolator:()=>new InterpL(),makeInAnimation:()=>new AnimL(),makeOutAnimation:()=>new AnimL()});
def(['android.view.animation.LayoutAnimationController','android.transition.TransitionManager','android.transition.AutoTransition','android.transition.Fade','android.transition.Slide','android.transition.ChangeBounds','androidx.transition.TransitionManager','androidx.transition.AutoTransition','androidx.transition.Fade','androidx.transition.ChangeBounds','android.transition.TransitionSet','androidx.transition.TransitionSet','androidx.transition.Slide'],class extends JObject{static beginDelayedTransition(){}static go(){}setDuration(){return this}addTransition(){return this}addTarget(){return this}setInterpolator(){return this}setOrdering(){return this}excludeTarget(){return this}addListener(){return this}});
// ---------- מחוות ----------
def(['android.view.GestureDetector','androidx.core.view.GestureDetectorCompat','android.view.ScaleGestureDetector'],class extends JObject{
 $init(a,b){this.l=[a,b].find(x=>x&&typeof x=='object'&&!(x instanceof ContextL)&&!(x.$b instanceof ContextL))||null}
 onTouchEvent(e){const l=this.l;if(!l)return false;
  if(e.a==0){this.sx=this.lx=e.x;this.sy=this.ly=e.y;this.t=Date.now();vm.call(l,'onDown',[e])}
  else if(e.a==2&&this.sx!=null){vm.call(l,'onScroll',[e,e,this.lx-e.x,this.ly-e.y]);this.lx=e.x;this.ly=e.y}
  else if(e.a==1&&this.sx!=null){const dx=e.x-this.sx,dy=e.y-this.sy,dt=Math.max(1,Date.now()-this.t);
   if(Math.hypot(dx,dy)<10){if(this.lastTap&&Date.now()-this.lastTap<300){this.lastTap=0;vm.call(this.dl||l,'onDoubleTap',[e])}else{this.lastTap=Date.now();vm.call(l,'onSingleTapUp',[e]);vm.call(l,'onSingleTapConfirmed',[e])}}
   else vm.call(l,'onFling',[e,e,dx/dt*1000,dy/dt*1000]);this.sx=null}
  return true}
 setOnDoubleTapListener(l){this.dl=l}setIsLongpressEnabled(){}isInProgress(){return false}getScaleFactor(){return 1}getFocusX(){return 0}getFocusY(){return 0}});
def(['android.view.GestureDetector$SimpleOnGestureListener','android.view.ScaleGestureDetector$SimpleOnScaleGestureListener'],class extends JObject{onDown(){return false}onSingleTapUp(){return false}onSingleTapConfirmed(){return false}onScroll(){return false}onFling(){return false}onLongPress(){}onShowPress(){}onDoubleTap(){return false}onDoubleTapEvent(){return false}onScale(){return false}onScaleBegin(){return true}onScaleEnd(){}});
def('android.view.HapticFeedbackConstants',{LONG_PRESS:0,VIRTUAL_KEY:1,KEYBOARD_TAP:3,CLOCK_TICK:4,CONTEXT_CLICK:6,CONFIRM:16,REJECT:17});
def('android.view.SoundEffectConstants',{CLICK:0});
def(['android.view.VelocityTracker'],class extends JObject{static obtain(){return new this()}addMovement(){}computeCurrentVelocity(){}getXVelocity(){return 0}getYVelocity(){return 0}recycle(){}clear(){}});
def(['android.widget.Scroller','android.widget.OverScroller'],class extends JObject{$init(){}startScroll(){}fling(){}computeScrollOffset(){return false}isFinished(){return true}forceFinished(){}getCurrX(){return 0}getCurrY(){return 0}abortAnimation(){}getFinalX(){return 0}getFinalY(){return 0}springBack(){return false}});
// ---------- שונות ----------
def('android.view.ViewConfiguration',{get:()=>({getScaledTouchSlop:()=>8,getScaledMinimumFlingVelocity:()=>50,getScaledMaximumFlingVelocity:()=>8000,getScaledPagingTouchSlop:()=>16,getScaledDoubleTapSlop:()=>100,hasPermanentMenuKey:()=>false,getScaledWindowTouchSlop:()=>16,getScaledOverscrollDistance:()=>0,getScaledEdgeSlop:()=>12,getScaledScrollBarSize:()=>4}),getLongPressTimeout:()=>500,getTapTimeout:()=>100,getDoubleTapTimeout:()=>300,getPressedStateDuration:()=>64,getScrollFriction:()=>.015,getKeyRepeatTimeout:()=>500,getKeyRepeatDelay:()=>50,getMaximumFlingVelocity:()=>8000,getTouchSlop:()=>8});
def(['android.view.ViewOutlineProvider'],Object.assign(class extends JObject{getOutline(){}},{BACKGROUND:{},BOUNDS:{},PADDED_BOUNDS:{}}));
def(['android.graphics.Outline'],class extends JObject{setRoundRect(){}setOval(){}setRect(){}setAlpha(){}setEmpty(){}setPath(){}setConvexPath(){}});
const WALL={getDrawable(){const g=new GradDrawable();g.$init();g.cols=[0xff3a4f8c|0,0xff151d36|0];g.sz=[360,760];return g},peekDrawable(){return this.getDrawable()},getFastDrawable(){return this.getDrawable()},getBuiltInDrawable(){return this.getDrawable()},peekFastDrawable(){return this.getDrawable()},getWallpaperId:()=>1,
 getWallpaperColors:()=>({getPrimaryColor:()=>({toArgb:()=>0xff3a4f8c|0}),getSecondaryColor:()=>null,getTertiaryColor:()=>null}),setBitmap(){host.toast('שינוי רקע לא זמין בדפדפן');return 0},setResource(){return 0},setStream(){return 0},getDesiredMinimumWidth:()=>360,getDesiredMinimumHeight:()=>760,isWallpaperSupported:()=>true,isSetWallpaperAllowed:()=>true,getWallpaperInfo:()=>null,clear(){},addOnColorsChangedListener(){},removeOnColorsChangedListener(){}};
def('android.app.WallpaperManager',{getInstance:()=>WALL,FLAG_SYSTEM:1,FLAG_LOCK:2,ACTION_CHANGE_LIVE_WALLPAPER:'android.service.wallpaper.CHANGE_LIVE_WALLPAPER'});
LIB['Landroid/graphics/Color;'].valueOf=c=>({toArgb:()=>c,red:()=>((c>>16)&255)/255,green:()=>((c>>8)&255)/255,blue:()=>(c&255)/255,alpha:()=>((c>>>24)&255)/255,luminance:()=>LIB['Landroid/graphics/Color;'].luminance(c)});
def('android.bluetooth.BluetoothAdapter',{getDefaultAdapter:()=>null,ACTION_STATE_CHANGED:'android.bluetooth.adapter.action.STATE_CHANGED',ACTION_REQUEST_ENABLE:'android.bluetooth.adapter.action.REQUEST_ENABLE',EXTRA_STATE:'android.bluetooth.adapter.extra.STATE',STATE_ON:12,STATE_OFF:10,STATE_TURNING_ON:11,STATE_TURNING_OFF:13,ACTION_CONNECTION_STATE_CHANGED:'android.bluetooth.adapter.action.CONNECTION_STATE_CHANGED',ACTION_DISCOVERY_FINISHED:'android.bluetooth.adapter.action.DISCOVERY_FINISHED'});
def('android.bluetooth.BluetoothManager',{getAdapter:()=>null});
def('android.view.inputmethod.InputMethodManager',{SHOW_IMPLICIT:1,SHOW_FORCED:2,HIDE_NOT_ALWAYS:2,HIDE_IMPLICIT_ONLY:1,RESULT_SHOWN:2});
def(['android.view.ContextMenu$ContextMenuInfo','android.widget.AdapterView$AdapterContextMenuInfo'],JObject);
def('android.view.Gravity',{LEFT:3,RIGHT:5,TOP:48,BOTTOM:80,CENTER:17,CENTER_VERTICAL:16,CENTER_HORIZONTAL:1,START:0x800003,END:0x800005,FILL:0x77,FILL_HORIZONTAL:7,FILL_VERTICAL:0x70,NO_GRAVITY:0,CLIP_VERTICAL:128,CLIP_HORIZONTAL:8,getAbsoluteGravity:(g)=>g});
