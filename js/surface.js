// SurfaceView עם SurfaceHolder אמיתי: lockCanvas מצייר על <canvas> של הדפדפן (משחקים, תצוגות מצויירות)
class SurfaceL extends JObject{constructor(sv){super();this.sv=sv}isValid(){return!!this.sv&&this.sv.el.isConnected}release(){}lockCanvas(r){return this.sv.holder.lockCanvas(r)}unlockCanvasAndPost(){}lockHardwareCanvas(){return this.lockCanvas()}}
def('android.view.Surface',SurfaceL);
class HolderL extends JObject{
 constructor(sv){super();this.sv=sv;this.cbs=[];this.created=false;this.w=0;this.h=0;this.surf=new SurfaceL(sv)}
 addCallback(cb){if(!this.cbs.includes(cb))this.cbs.push(cb);if(this.created)setTimeout(()=>vm.safe(()=>{vm.call(cb,'surfaceCreated',[this.$J||this]);vm.call(cb,'surfaceChanged',[this,1,this.w,this.h])}),0)}
 removeCallback(cb){this.cbs=this.cbs.filter(x=>x!==cb)}
 getSurface(){return this.surf}getSurfaceFrame(){const r=new RectL();r.$init(0,0,this.w,this.h);return r}isCreating(){return false}
 setFormat(){}setFixedSize(){}setSizeFromLayout(){}setKeepScreenOn(){}setType(){}
 lockCanvas(r){const sv=this.sv,w=sv.el.clientWidth,h=sv.el.clientHeight,dpr=window.devicePixelRatio||1,cv=sv.cv;
  if(cv.width!=Math.round(w*dpr)||cv.height!=Math.round(h*dpr)){cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr)}
  const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);const c=new CanvasL();c.attach(ctx,w,h);return c}
 lockHardwareCanvas(){return this.lockCanvas()}unlockCanvasAndPost(){}
 tick(){const sv=this.sv;if(!sv.el.isConnected)return;const w=sv.el.clientWidth,h=sv.el.clientHeight;if(!w||!h)return;
  if(!this.created){this.created=true;this.w=w;this.h=h;for(const cb of this.cbs.slice())vm.safe(()=>{vm.call(cb,'surfaceCreated',[this]);vm.call(cb,'surfaceChanged',[this,1,w,h])});return}
  if(w!=this.w||h!=this.h){this.w=w;this.h=h;for(const cb of this.cbs.slice())vm.safe(()=>vm.call(cb,'surfaceChanged',[this,1,w,h]))}}
}
def(['android.view.SurfaceHolder'],HolderL);
class SurfaceViewL extends View{
 constructor(){super();this.cv=document.createElement('canvas');this.cv.className='vc';this.cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';this.el.append(this.cv);this.el.classList.add('hascv');this.holder=new HolderL(this)}
 getHolder(){return this.holder}setZOrderOnTop(){}setZOrderMediaOverlay(){}setSecure(){}setRenderMode(){}setEGLContextClientVersion(){}setRenderer(){vm.report('OpenGL (GLSurfaceView)')}requestRender(){}onPause(){}onResume(){}setPreserveEGLContextOnPause(){}setEGLConfigChooser(){}
 tick(){super.tick();this.holder.tick()}
 onDetach(){if(this.holder.created){this.holder.created=false;for(const cb of this.holder.cbs)vm.safe(()=>vm.call(cb,'surfaceDestroyed',[this.holder]))}}
}
def(['android.view.SurfaceView','android.opengl.GLSurfaceView','android.widget.VideoView'],SurfaceViewL);
// TextureView: מספק SurfaceTexture מדומה
class TexViewL extends SurfaceViewL{setSurfaceTextureListener(l){this.stl=l;setTimeout(()=>vm.safe(()=>{if(this.el.isConnected)vm.call(l,'onSurfaceTextureAvailable',[{$cn:'Landroid/graphics/SurfaceTexture;',release(){},setDefaultBufferSize(){}},this.el.clientWidth,this.el.clientHeight])}),50)}getSurfaceTexture(){return null}isAvailable(){return this.el.isConnected}lockCanvas(){return this.holder.lockCanvas()}unlockCanvasAndPost(){}getBitmap(){return null}setOpaque(){}}
def('android.view.TextureView',TexViewL);
// java.lang.ref
def(['java.lang.ref.ReferenceQueue'],class extends JObject{$init(){}poll(){return null}remove(){return null}});
Object.assign(LIB['Ljava/lang/ref/WeakReference;'].prototype,{enqueue(){return false},isEnqueued(){return false},refersTo(o){return this.o===o},unregister(){}});
def(['java.lang.ref.PhantomReference','java.lang.ref.Reference'],LIB['Ljava/lang/ref/WeakReference;']);
// SavedStateRegistry: מתודות פנימיות שספריות קוראות
for(const P of[ActivityL.prototype,FragmentL.prototype]){const g=P.getSavedStateRegistry;P.getSavedStateRegistry=function(){const r=g.call(this);if(!r.performAttach)Object.assign(r,{performAttach(){},performRestore(){},performSave(){},'performAttach$savedstate_release'(){},'performRestore$savedstate_release'(){},'performSave$savedstate_release'(){},getRestoredState:()=>null});return r}}
Object.assign(LIB['Landroidx/savedstate/SavedStateRegistry;'].prototype,{performAttach(){},performRestore(){},performSave(){},'performAttach$savedstate_release'(){},'performRestore$savedstate_release'(){},'performSave$savedstate_release'(){},getRestoredState(){return null}});
