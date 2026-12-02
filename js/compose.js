// תמיכה ב-Jetpack Compose: הממשקים של "בעלי המסך" (Lifecycle, ViewModel, SavedState) על Activity/Fragment/Dialog,
// כדי ש-ComposeView ימצא אותם דרך התגיות של עץ התצוגה.
{const A='Landroidx/',OWN=[A+'lifecycle/LifecycleOwner;',A+'lifecycle/ViewModelStoreOwner;',A+'lifecycle/HasDefaultViewModelProviderFactory;',A+'savedstate/SavedStateRegistryOwner;'];
 const add=(C,l)=>{C.IFS=[...new Set([...(C.IFS||[]),...l])]};
 add(ActivityL,[...OWN,A+'activity/OnBackPressedDispatcherOwner;',A+'activity/result/ActivityResultRegistryOwner;',A+'activity/result/ActivityResultCaller;',A+'core/view/MenuHost;',A+'activity/FullyDrawnReporterOwner;',A+'activity/contextaware/ContextAware;',A+'core/content/OnConfigurationChangedProvider;',A+'core/content/OnTrimMemoryProvider;',A+'core/app/OnNewIntentProvider;',A+'core/app/OnMultiWindowModeChangedProvider;',A+'core/app/OnPictureInPictureModeChangedProvider;',A+'core/view/KeyEventDispatcher$Component;','Landroid/view/LayoutInflater$Factory2;','Landroid/view/LayoutInflater$Factory;','Landroid/view/Window$Callback;','Landroid/view/KeyEvent$Callback;','Landroid/view/View$OnCreateContextMenuListener;','Landroid/content/ComponentCallbacks;','Landroid/content/ComponentCallbacks2;']);
 add(FragmentL,[...OWN,A+'activity/result/ActivityResultCaller;','Landroid/content/ComponentCallbacks;','Landroid/view/View$OnCreateContextMenuListener;']);
 add(DialogL,[A+'lifecycle/LifecycleOwner;',A+'activity/OnBackPressedDispatcherOwner;',A+'savedstate/SavedStateRegistryOwner;','Landroid/content/DialogInterface;','Landroid/view/Window$Callback;','Landroid/view/KeyEvent$Callback;']);
 // תגית שמחזיקה אובייקט בסיס של האפליקציה: שומרים את האובייקט של האפליקציה עצמו (כמו ב-Java)
 const st=View.prototype.setTag;View.prototype.setTag=function(a,b){if(b!==undefined&&b&&b.$app&&!b.$c)b=b.$app;else if(b===undefined&&a&&a.$app&&!a.$c)a=a.$app;return st.call(this,a,b)};
}
// ProcessLifecycleOwner: קוד מכווץ (R8) ניגש ישירות לשדות registry ו-handler
PROC_OWNER_I.registry=PROC_LIFE;PROC_OWNER_I.handler=null;
// AccessibilityManager (קומפוז שואל אותו בכל מסך)
{const A11Y={$cn:'Landroid/view/accessibility/AccessibilityManager;',isEnabled:()=>false,isTouchExplorationEnabled:()=>false,isAudioDescriptionRequested:()=>false,
  addAccessibilityStateChangeListener:()=>true,removeAccessibilityStateChangeListener:()=>true,addTouchExplorationStateChangeListener:()=>true,removeTouchExplorationStateChangeListener:()=>true,
  addAccessibilityServicesStateChangeListener(){},removeAccessibilityServicesStateChangeListener:()=>true,addAudioDescriptionRequestedChangeListener(){},removeAudioDescriptionRequestedChangeListener:()=>true,
  getEnabledAccessibilityServiceList:()=>listOf([]),getInstalledAccessibilityServiceList:()=>listOf([]),getAccessibilityServiceList:()=>listOf([]),interrupt(){},sendAccessibilityEvent(){},
  getRecommendedTimeoutMillis:(t)=>t};
 const o=window.SVC;window.SVC=function(n){if(n=='accessibility')return A11Y;return o(n)};
 SVC_BY_CLASS['Landroid/view/accessibility/AccessibilityManager;']='accessibility';
 def('android.view.accessibility.AccessibilityManager',Object.assign(class extends JObject{},{getInstance:()=>A11Y}));}
// AutofillManager: בדפדפן אין מילוי אוטומטי של אנדרואיד
{const AF={$cn:'Landroid/view/autofill/AutofillManager;',isEnabled:()=>false,isAutofillSupported:()=>false,hasEnabledAutofillServices:()=>false,isFieldClassificationEnabled:()=>false,
  registerCallback(){},unregisterCallback(){},notifyViewEntered(){},notifyViewExited(){},notifyValueChanged(){},notifyViewVisibilityChanged(){},notifyViewClicked(){},commit(){},cancel(){},requestAutofill(){},disableAutofillServices(){},getAutofillServiceComponentName:()=>null,getUserData:()=>null,setUserData(){}};
 const o=window.SVC;window.SVC=function(n){if(n=='autofill')return AF;return o(n)};
 SVC_BY_CLASS['Landroid/view/autofill/AutofillManager;']='autofill';def('android.view.autofill.AutofillManager',class extends JObject{});}
// מחלקות בסיס שקומפוז וספריות יורשות מהן
def('android.view.View$AccessibilityDelegate',class extends JObject{$init(){}sendAccessibilityEvent(){}performAccessibilityAction(){return false}onInitializeAccessibilityNodeInfo(){}onInitializeAccessibilityEvent(){}onPopulateAccessibilityEvent(){}dispatchPopulateAccessibilityEvent(){return false}onRequestSendAccessibilityEvent(){return true}getAccessibilityNodeProvider(){return null}sendAccessibilityEventUnchecked(){}addExtraDataToAccessibilityNodeInfo(){}});
def('android.view.accessibility.AccessibilityNodeProvider',class extends JObject{$init(){}createAccessibilityNodeInfo(){return null}performAction(){return false}findFocus(){return null}findAccessibilityNodeInfosByText(){return listOf([])}addExtraDataToAccessibilityNodeInfo(){}});
if(!LIB['Landroid/database/ContentObserver;']||!(LIB['Landroid/database/ContentObserver;'].prototype instanceof JObject))def('android.database.ContentObserver',class extends JObject{$init(h){this.h=h}onChange(){}deliverSelfNotifications(){return false}dispatchChange(){}});
// WindowInsetsAnimation (מקלדת מונפשת): מחלקת בסיס בלבד, בדפדפן אין אנימציה כזו
def('android.view.WindowInsetsAnimation$Callback',Object.assign(class extends JObject{$init(m){this.dm=m|0}getDispatchMode(){return this.dm}onPrepare(){}onStart(a,b){return b}onEnd(){}},{DISPATCH_MODE_STOP:0,DISPATCH_MODE_CONTINUE_ON_SUBTREE:1}));
def('android.view.WindowInsetsAnimation',class extends JObject{$init(t,i,d){this.t=t;this.d=d;this.f=0}getTypeMask(){return this.t}getDurationMillis(){return this.d}getFraction(){return this.f}getInterpolatedFraction(){return this.f}getAlpha(){return 1}setFraction(f){this.f=f}setAlpha(){}});
class AutofillIdL extends JObject{constructor(n){super();this.n=n}equals(o){return o instanceof AutofillIdL&&o.n==this.n}hashCode(){return this.n}toString(){return'AutofillId:'+this.n}}
def('android.view.autofill.AutofillId',AutofillIdL);
// פונקציות View שקומפוז קורא להן (רק אם עוד לא קיימות)
{const P=View.prototype,add=(n,f)=>{if(typeof P[n]!='function')P[n]=f};
 add('setWindowInsetsAnimationCallback',function(){});P.getAutofillId=function(){return this.afid||(this.afid=new AutofillIdL(this.id||(this.id=++vm.ids)))};add('isInTouchMode',function(){return true});add('setDefaultFocusHighlightEnabled',function(){});
 add('getImportantForAccessibility',function(){return this.ifa??0});add('setImportantForAccessibility',function(v){this.ifa=v});add('isLayoutRequested',function(){return false});add('setForceDarkAllowed',function(){});add('isForceDarkAllowed',function(){return false});
 add('hasWindowFocus',function(){return document.hasFocus()});add('getRootWindowInsets',function(){return null});add('setAccessibilityDelegate',function(d){this.a11yDel=d});add('getAccessibilityDelegate',function(){return this.a11yDel??null});
 add('setAutofillHints',function(){});add('setImportantForAutofill',function(){});add('getImportantForAutofill',function(){return 0});add('setAccessibilityPaneTitle',function(){});add('setScreenReaderFocusable',function(){});
 add('setAccessibilityHeading',function(){});add('setStateDescription',function(){});add('setContentCaptureSession',function(){});add('getContentCaptureSession',function(){return null});add('setImportantForContentCapture',function(){});add('getImportantForContentCapture',function(){return 0});
 add('setRevealOnFocusHint',function(){});add('setFocusedByDefault',function(){});add('setKeyboardNavigationCluster',function(){});add('requestUnbufferedDispatch',function(){});add('setPointerIcon',function(){});add('getUniqueDrawingId',function(){return this.id||(this.id=++vm.ids)});
 add('setTooltipText',function(t){if(this.el)this.el.title=t==null?'':txt(t)});add('setTransitionAlpha',function(){});add('getTransitionAlpha',function(){return 1});add('invalidateOutline',function(){});add('isAttachedToWindow',function(){return!!(this.el&&this.el.isConnected)});
 add('dispatchProvideStructure',function(){});add('onProvideAutofillVirtualStructure',function(){});add('isShowingLayoutBounds',function(){return false});add('getOutlineProvider',function(){return this.outl??null});add('setOutlineProvider',function(o){this.outl=o});
}
def('android.os.StrictMode$VmPolicy',{LAX:{$cn:'Landroid/os/StrictMode$VmPolicy;'}});
Object.assign(LIB['Landroid/os/StrictMode;'],{getVmPolicy:()=>LIB['Landroid/os/StrictMode$VmPolicy;'].LAX,allowThreadViolations:()=>null,noteSlowCall(){},enableDefaults(){},allowThreadDiskReadsMask:()=>0});
// AtomicFile: כתיבה בטוחה לקובץ (על מערכת הקבצים המדומה)
def('android.util.AtomicFile',class extends JObject{$init(f){this.f=f}getBaseFile(){return this.f}
 startWrite(){const o=new(LIB['Ljava/io/FileOutputStream;'])();o.$init(this.f);return o}finishWrite(o){if(o)vm.call(o,'close',[])}failWrite(o){if(o)vm.call(o,'close',[])}
 openRead(){const i=new(LIB['Ljava/io/FileInputStream;'])();i.$init(this.f);return i}readFully(){const i=this.openRead();const a=vm.call(i,'readAllBytes',[]);vm.call(i,'close',[]);return a}
 delete(){vm.call(this.f,'delete',[])}exists(){return!!vm.call(this.f,'exists',[])}getLastModifiedTime(){return 0}});
def('android.view.autofill.AutofillManager$AutofillCallback',Object.assign(class extends JObject{$init(){}onAutofillEvent(){}},{EVENT_INPUT_SHOWN:1,EVENT_INPUT_HIDDEN:2,EVENT_INPUT_UNAVAILABLE:3}));
def('android.view.autofill.AutofillValue',Object.assign(class extends JObject{},{forText:t=>({$cn:'Landroid/view/autofill/AutofillValue;',isText:()=>true,getTextValue:()=>t,isToggle:()=>false,isList:()=>false,isDate:()=>false}),forToggle:b=>({$cn:'Landroid/view/autofill/AutofillValue;',isToggle:()=>true,getToggleValue:()=>b,isText:()=>false}),forList:i=>({$cn:'Landroid/view/autofill/AutofillValue;',isList:()=>true,getListValue:()=>i,isText:()=>false}),forDate:d=>({$cn:'Landroid/view/autofill/AutofillValue;',isDate:()=>true,getDateValue:()=>d,isText:()=>false})}));
// פונקציות ביטים חסרות ב-Integer/Long
{const I=LIB['Ljava/lang/Integer;'],L=LIB['Ljava/lang/Long;'];const U=x=>BigInt.asUintN(64,LB(x));
 Object.assign(I,{lowestOneBit:x=>x&-x,rotateRight:(x,n)=>(x>>>n)|(x<<(32-n)),reverse:x=>{let r=0;for(let i=0;i<32;i++){r=(r<<1)|(x&1);x>>>=1}return r|0},signum:x=>Math.sign(x),compareUnsigned:(a,b)=>Math.sign((a>>>0)-(b>>>0)),divideUnsigned:(a,b)=>((a>>>0)/(b>>>0))|0,remainderUnsigned:(a,b)=>((a>>>0)%(b>>>0))|0});
 if(!I.rotateLeft)I.rotateLeft=(x,n)=>(x<<n)|(x>>>(32-n));
 Object.assign(L,{rotateLeft:(x,n)=>{n=BigInt(Number(n)&63);const u=U(x);return LN((u<<n)|(u>>((64n-n)&63n)))},rotateRight:(x,n)=>{n=BigInt(Number(n)&63);const u=U(x);return LN((u>>n)|(u<<((64n-n)&63n)))},
  lowestOneBit:x=>{const b=LB(x);return LN(b&-b)},highestOneBit:x=>{const u=U(x);if(!u)return 0;return LN(1n<<BigInt(u.toString(2).length-1))},
  numberOfLeadingZeros:x=>{const u=U(x);return u?64-u.toString(2).length:64},signum:x=>{const b=LB(x);return b>0n?1:b<0n?-1:0},reverse:x=>{let u=U(x),r=0n;for(let i=0;i<64;i++){r=(r<<1n)|(u&1n);u>>=1n}return LN(r)},
  compareUnsigned:(a,b)=>{const x=U(a),y=U(b);return x<y?-1:x>y?1:0},divideUnsigned:(a,b)=>LN(U(a)/U(b)),remainderUnsigned:(a,b)=>LN(U(a)%U(b))});}
// חריגות: suppressed
{const T=LIB['Ljava/lang/Throwable;'].prototype;if(!T.getSuppressed){T.getSuppressed=function(){const a=(this.supp||[]).slice();a.$t='Ljava/lang/Throwable;';return a};T.addSuppressed=function(e){(this.supp||(this.supp=[])).push(e)}}}
{const P=View.prototype,add=(n,f)=>{if(typeof P[n]!='function')P[n]=f};
 add('transformMatrixToGlobal',function(m){if(!m)return;const r=this.el.getBoundingClientRect(),s=document.querySelector('#appArea').getBoundingClientRect();vm.call(m,'reset',[]);vm.call(m,'setTranslate',[r.left-s.left,r.top-s.top])});
 add('transformMatrixToLocal',function(m){if(!m)return;const r=this.el.getBoundingClientRect(),s=document.querySelector('#appArea').getBoundingClientRect();vm.call(m,'reset',[]);vm.call(m,'setTranslate',[s.left-r.left,s.top-r.top])});
 add('setViewTranslationCallback',function(){});add('clearViewTranslationCallback',function(){});}
// ClassLoader: כל המחלקות נטענות מאותו מקום. באנדרואיד getClassLoader() אף פעם לא מחזיר null.
class ClassLoaderL extends JObject{
 loadClass(n){return JClass.forName(n)}findClass(n){return JClass.forName(n)}findLoadedClass(n){try{return JClass.forName(n)}catch(e){return null}}getParent(){return null}
 getResource(){return null}getResources(){return LIB['Ljava/util/Collections;'].emptyEnumeration?LIB['Ljava/util/Collections;'].emptyEnumeration():null}
 getResourceAsStream(n){const b=host.P.bytes(txt(n).replace(/^\//,''));if(!b)return null;const s=new(LIB['Ljava/io/ByteArrayInputStream;'])();s.$init(Array.from(b,x=>x<<24>>24));return s}
 toString(){return'dalvik.system.PathClassLoader[apx]'}
}
const APP_LOADER=new ClassLoaderL();
def(['java.lang.ClassLoader','dalvik.system.PathClassLoader','dalvik.system.BaseDexClassLoader','dalvik.system.DexClassLoader'],Object.assign(ClassLoaderL,{getSystemClassLoader:()=>APP_LOADER,getSystemResource:()=>null,getSystemResourceAsStream:n=>APP_LOADER.getResourceAsStream(n)}));
JClass.prototype.getClassLoader=function(){return APP_LOADER};
LIB['Ljava/lang/Thread;'].prototype.getContextClassLoader=function(){return APP_LOADER};LIB['Ljava/lang/Thread;'].prototype.setContextClassLoader=function(){};
for(const C of[ContextL,ActivityL])C.prototype.getClassLoader=function(){return APP_LOADER};
// שדות פנימיים של ComponentActivity/Fragment שקוד מכווץ (R8) קורא ישירות במקום לקרוא לפונקציה
{const lazy=f=>{let v,done=false;return{$cn:'Lkotlin/SynchronizedLazyImpl;',getValue(){if(!done){v=f();done=true}return v},isInitialized:()=>done,toString:()=>'Lazy'}};
 const COW=()=>{const l=new(LIB['Ljava/util/concurrent/CopyOnWriteArrayList;']||LIB['Ljava/util/ArrayList;'])();l.$init();return l};
 const field=(P,n,mk)=>{if(Object.getOwnPropertyDescriptor(P,n))return;const k='$f_'+n;Object.defineProperty(P,n,{configurable:true,get(){return k in this?this[k]:(this[k]=mk(this))},set(v){this[k]=v}})};
 const A=ActivityL.prototype;
 field(A,'_viewModelStore',a=>a.getViewModelStore());field(A,'activityResultRegistry',a=>a.getActivityResultRegistry());
 field(A,'defaultViewModelProviderFactory$delegate',a=>lazy(()=>a.getDefaultViewModelProviderFactory()));
 field(A,'onBackPressedDispatcher$delegate',a=>lazy(()=>a.getOnBackPressedDispatcher()));
 field(A,'fullyDrawnReporter$delegate',a=>lazy(()=>({$cn:'Landroidx/activity/FullyDrawnReporter;',isFullyDrawnReported:()=>true,addReporter(){},removeReporter(){},addOnReportDrawnListener(l){vm.safe(()=>vm.call(l,'invoke',[]))},removeOnReportDrawnListener(){},fullyDrawnReported(){}})));
 field(A,'lifecycleRegistry',a=>a.getLifecycle());
 field(A,'contextAwareHelper',a=>({$cn:'Landroidx/activity/contextaware/ContextAwareHelper;',addOnContextAvailableListener(l){vm.safe(()=>vm.call(l,'onContextAvailable',[a.$J||a]))},removeOnContextAvailableListener(){},peekAvailableContext:()=>a.$J||a,dispatchOnContextAvailable(){},clearAvailableContext(){}}));
 field(A,'menuHostHelper',a=>({$cn:'Landroidx/core/view/MenuHostHelper;',addMenuProvider(p){a.addMenuProvider&&a.addMenuProvider(p)},removeMenuProvider(){},onCreateMenu(){},onPrepareMenu(){},onMenuItemSelected:()=>false,onMenuClosed(){}}));
 for(const n of['onConfigurationChangedListeners','onMultiWindowModeChangedListeners','onNewIntentListeners','onPictureInPictureModeChangedListeners','onTrimMemoryListeners','onUserLeaveHintListeners'])field(A,n,()=>COW());
 const F=FragmentL.prototype;
 field(F,'mLifecycleRegistry',f=>f.getLifecycle());field(F,'mDefaultFactory',f=>f.getDefaultViewModelProviderFactory());field(F,'mArguments',f=>f.args??null);
}
// ViewModelStore עם שדה map אמיתי (LinkedHashMap), כי קוד מכווץ ניגש אליו ישירות
{const HMc=LIB['Ljava/util/LinkedHashMap;']||LIB['Ljava/util/HashMap;'];
 class VMStore2 extends JObject{
  constructor(){super();this.map=new HMc();this.map.$init()}$init(){}
  get m(){const mp=this.map;return{has:k=>!!vm.call(mp,'containsKey',[k]),get:k=>vm.call(mp,'get',[k]),set:(k,v)=>{vm.call(mp,'put',[k,v])},clear:()=>this.clear(),delete:k=>vm.call(mp,'remove',[k]),get size(){return vm.call(mp,'size',[])|0}}}
  put(k,v){const o=vm.call(this.map,'put',[k,v]);if(o&&o!==v)vm.safe(()=>vm.call(o,'clear$lifecycle_viewmodel_release',[])??vm.call(o,'onCleared',[]))}
  get(k){return vm.call(this.map,'get',[k])}keys(){const s=new(LIB['Ljava/util/HashSet;'])();s.$init(toArr(vm.call(this.map,'keySet',[])));return s}
  clear(){for(const v of toArr(vm.call(this.map,'values',[])))vm.safe(()=>{if(vm.has&&vm.has(v,'clear$lifecycle_viewmodel_release'))vm.call(v,'clear$lifecycle_viewmodel_release',[]);else vm.call(v,'onCleared',[])});vm.call(this.map,'clear',[])}
 }
 def("androidx.lifecycle.ViewModelStore",VMStore2);VMStore=VMStore2;}
// כשספריית ה-ViewModel נמצאת בתוך ה-APK היא רצה כמו שהיא. אנחנו נותנים רק מחסן (ViewModelStore) ומפעל ברירת מחדל.
{const VS='Landroidx/lifecycle/ViewModelStore;',FAC='Landroidx/lifecycle/ViewModelProvider$Factory;';
 const dexStore=()=>{const o=vm.mk2(VS);vm.callInit(o);return o.$app||o};
 const toJ=c=>{if(c instanceof JClass)return c;try{const j=vm.call(c,'getJClass',[]);if(j instanceof JClass)return j}catch(e){}return c};
 // יצירת ViewModel: בונה לפי הבנאי שקיים (בלי פרמטרים / Application / SavedStateHandle)
 const makeVM=(cls,extras)=>{cls=toJ(cls);const c=vm.cls(cls.d);if(!c)vm.thr('Ljava/lang/RuntimeException;','Cannot create an instance of '+jname(cls.d));
  const ctors=Object.values(c.m).filter(m=>m.name=='<init>');const o=vm.mk2(cls.d);const oo=o.$app||o;
  const pick=ps=>ctors.find(m=>m.params.length==ps.length&&m.params.every((p,i)=>p==ps[i]));
  let m=pick([]);if(m){vm.callM(m,[oo]);return oo}
  m=pick(['Landroid/app/Application;']);if(m){vm.callM(m,[oo,APP()]);return oo}
  const SSH='Landroidx/lifecycle/SavedStateHandle;';const mkSSH=()=>{const h=vm.mk2(SSH);vm.callInit(h);return h.$app||h};
  m=pick([SSH]);if(m){vm.callM(m,[oo,mkSSH()]);return oo}
  m=pick(['Landroid/app/Application;',SSH]);if(m){vm.callM(m,[oo,APP(),mkSSH()]);return oo}
  vm.thr('Ljava/lang/RuntimeException;','Cannot create an instance of '+jname(cls.d))};
 const FACTORY={$cn:'Landroidx/lifecycle/ViewModelProvider$NewInstanceFactory;',$ifs:[FAC],create:(c,e)=>makeVM(c,e),toString:()=>'DefaultFactory'};
 window.APX_VM_FACTORY=FACTORY;
 for(const P of[ActivityL.prototype,FragmentL.prototype]){
  const gs=P.getViewModelStore,gf=P.getDefaultViewModelProviderFactory;
  P.getViewModelStore=function(){if(vm.C[VS]){return this.dvms||(this.dvms=dexStore())}return gs.call(this)};
  P.getDefaultViewModelProviderFactory=function(){if(vm.C[FAC])return FACTORY;return gf?gf.call(this):FACTORY};
 }
}
// אבטחת חיבורים (TLS) לספריות רשת כמו OkHttp: הדפדפן עושה את ההצפנה בעצמו, כאן רק אובייקטים שאפשר לבנות
{const X509='Ljavax/net/ssl/X509TrustManager;',TM='Ljavax/net/ssl/TrustManager;';
 const TRUST={$cn:'Lcom/android/org/conscrypt/TrustManagerImpl;',$ifs:[X509,TM,'Ljavax/net/ssl/X509ExtendedTrustManager;'],getAcceptedIssuers(){const a=[];a.$t='Ljava/security/cert/X509Certificate;';return a},checkClientTrusted(){},checkServerTrusted(){return listOf([])},toString:()=>'TrustManagerImpl'};
 const SOCKF={$cn:'Ljavax/net/ssl/SSLSocketFactory;',$ifs:[],createSocket(){vm.thr('Ljava/net/SocketException;','חיבורי Socket לא זמינים בדפדפן')},getDefaultCipherSuites:()=>{const a=[];a.$t='Ljava/lang/String;';return a},getSupportedCipherSuites:()=>{const a=[];a.$t='Ljava/lang/String;';return a}};
 const PLAIN={$cn:'Ljavax/net/SocketFactory;',createSocket(){vm.thr('Ljava/net/SocketException;','חיבורי Socket לא זמינים בדפדפן')}};
 const strs=a=>{a.$t='Ljava/lang/String;';return a};
 const PARAMS=()=>({$cn:'Ljavax/net/ssl/SSLParameters;',getProtocols:()=>strs(['TLSv1.3','TLSv1.2']),getCipherSuites:()=>strs([]),setProtocols(){},setCipherSuites(){},setApplicationProtocols(){},setServerNames(){},getApplicationProtocols:()=>strs([])});
 const CTX={$cn:'Ljavax/net/ssl/SSLContext;',init(){},getSocketFactory:()=>SOCKF,getServerSocketFactory:()=>null,getDefaultSSLParameters:PARAMS,getSupportedSSLParameters:PARAMS,getProtocol:()=>'TLS',createSSLEngine:()=>null,getProvider:()=>null};
 def('javax.net.ssl.TrustManagerFactory',Object.assign(class extends JObject{},{getDefaultAlgorithm:()=>'PKIX',getInstance:()=>({$cn:'Ljavax/net/ssl/TrustManagerFactory;',init(){},getTrustManagers(){const a=[TRUST];a.$t=TM;return a},getAlgorithm:()=>'PKIX'})}));
 def('javax.net.ssl.KeyManagerFactory',Object.assign(class extends JObject{},{getDefaultAlgorithm:()=>'PKIX',getInstance:()=>({init(){},getKeyManagers(){const a=[];a.$t='Ljavax/net/ssl/KeyManager;';return a}})}));
 def('javax.net.ssl.SSLContext',Object.assign(class extends JObject{},{getInstance:()=>CTX,getDefault:()=>CTX,setDefault(){}}));
 def('javax.net.ssl.SSLSocketFactory',Object.assign(class extends JObject{},{getDefault:()=>SOCKF}));
 def('javax.net.SocketFactory',Object.assign(class extends JObject{},{getDefault:()=>PLAIN}));
 def('javax.net.ssl.HttpsURLConnection',Object.assign(LIB['Ljavax/net/ssl/HttpsURLConnection;'],{getDefaultSSLSocketFactory:()=>SOCKF,getDefaultHostnameVerifier:()=>({verify:()=>true}),setDefaultSSLSocketFactory(){},setDefaultHostnameVerifier(){}}));
 def('java.net.ProxySelector',Object.assign(class extends JObject{},{getDefault:()=>({$cn:'Ljava/net/ProxySelector;',select:()=>listOf([LIB['Ljava/net/Proxy;']&&LIB['Ljava/net/Proxy;'].NO_PROXY||null].filter(Boolean)),connectFailed(){}}),setDefault(){}}));
 if(!LIB['Ljava/net/Proxy;'])def('java.net.Proxy',Object.assign(class extends JObject{type(){return'DIRECT'}address(){return null}},{NO_PROXY:{$cn:'Ljava/net/Proxy;',type:()=>({name:()=>'DIRECT',toString:()=>'DIRECT'}),address:()=>null,toString:()=>'DIRECT'}}));
 def(['javax.net.ssl.X509TrustManager','javax.net.ssl.TrustManager','javax.net.ssl.X509ExtendedTrustManager'],class extends JObject{});
}
// SQLite ברמה של Room: rawQueryWithFactory ו-SQLiteQuery (קשירת ערכים) ו-SQLiteCursor שמריץ את השאילתה
{class SQLiteQueryL extends JObject{constructor(db,sql){super();this.db=db;this.sql=sql;this.args=[]}
  bindNull(i){this.args[i-1]=null}bindLong(i,v){this.args[i-1]=typeof v=='bigint'?Number(v):v}bindDouble(i,v){this.args[i-1]=v}bindString(i,v){this.args[i-1]=txt(v)}bindBlob(i,v){this.args[i-1]=v}
  bindAllArgsAsStrings(a){(toArr(a)||[]).forEach((x,i)=>this.args[i]=x==null?null:txt(x))}clearBindings(){this.args=[]}close(){}getDatabase(){return this.db}toString(){return'SQLiteQuery: '+this.sql}}
 def(['android.database.sqlite.SQLiteQuery','android.database.sqlite.SQLiteProgram'],SQLiteQueryL);
 const runQ=(db,sql,args)=>db.rawQuery(sql,args);
 class SQLiteCursorL extends CursorL{$init(a,b,c){if(c instanceof SQLiteQueryL){const r=runQ(c.db,c.sql,c.args);this.cols=r.cols;this.rows=r.rows;this.p=-1;this.q=c}else super.$init(a)}getDatabase(){return this.q?this.q.db:null}setSelectionArguments(){}requery(){return true}}
 def('android.database.sqlite.SQLiteCursor',SQLiteCursorL);
 const D=SQLiteDB.prototype,add=(n,f)=>{if(typeof D[n]!='function')D[n]=f};
 add('rawQueryWithFactory',function(fac,sql,args,edit,cancel){sql=txt(sql);const q=new SQLiteQueryL(this,sql);if(args)q.bindAllArgsAsStrings(args);
  if(fac){const c=vm.call(fac,'newCursor',[this,null,edit??null,q]);if(c)return c}const r=runQ(this,sql,q.args);return r});
 add('isWriteAheadLoggingEnabled',function(){return false});add('enableWriteAheadLogging',function(){return false});add('disableWriteAheadLogging',function(){});
 add('beginTransactionNonExclusive',function(){this.beginTransaction()});add('beginTransactionWithListener',function(){this.beginTransaction()});add('beginTransactionWithListenerNonExclusive',function(){this.beginTransaction()});
 add('isDbLockedByCurrentThread',function(){return true});add('yieldIfContendedSafely',function(){return false});add('setForeignKeyConstraintsEnabled',function(b){try{this.db.run('PRAGMA foreign_keys='+(b?'ON':'OFF'))}catch(e){}});
 add('compileStatement',function(sql){const db=this;const st=new SQLiteQueryL(db,txt(sql));return Object.assign(st,{$cn:'Landroid/database/sqlite/SQLiteStatement;',execute(){db.execSQL(st.sql,st.args)},executeInsert(){db.execSQL(st.sql,st.args);const c=db.rawQuery('SELECT last_insert_rowid()',null);c.moveToFirst();return c.getLong(0)},executeUpdateDelete(){db.execSQL(st.sql,st.args);const c=db.rawQuery('SELECT changes()',null);c.moveToFirst();return c.getInt(0)},simpleQueryForLong(){const c=db.rawQuery(st.sql,st.args);return c.moveToFirst()?c.getLong(0):0},simpleQueryForString(){const c=db.rawQuery(st.sql,st.args);return c.moveToFirst()?c.getString(0):null}})});
}
