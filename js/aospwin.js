// חיבור אמיתי של עץ הרכיבים לחלון (מנוע התצוגה המקורי): כל רכיב מקבל onAttachedToWindow, מטפל הודעות וצופה-עץ משותף.
// ViewRootImpl עצמו שייך לשרת החלונות של אנדרואיד; כאן הוא אובייקט ריק מהסוג הנכון, וכל שיטה שלו מחזירה ערך ניטרלי.
(()=>{
const V='Landroid/view/View;',AI='Landroid/view/View$AttachInfo;',VRI='Landroid/view/ViewRootImpl;',WI='Landroid/view/WindowInsets;';
const zero=t=>t=='V'?undefined:t=='J'?0n:t=='Z'||'IBSCFD'.includes(t)?0:null;
const hostOf=r=>r&&r.$host;
function prep(){if(vm.$winReady)return;vm.$winReady=1;const c=vm.cls(VRI);c.inited=1;
 for(const k in c.m){const m=c.m[k];if(m.static||m.name[0]=='<')continue;const z=zero(k.slice(k.lastIndexOf(')')+1));m.hk=/^(dispatchInvalidate|invalidate|requestLayout|scheduleTraversals|onDescendantInvalidated)/.test(m.name)?a=>{const h=hostOf(a[0]);h&&h.kick(true);return z}:()=>z}
 const set=(n,f)=>{for(const k in c.m)if(c.m[k].name==n)c.m[k].hk=f};
 set('getView',a=>hostOf(a[0])?.root||null);set('getWindowInsets',()=>insets());set('isLayoutRequested',a=>{const r=hostOf(a[0])?.root;return r?AOSPT().CM(r,'isLayoutRequested()Z'):0});
 set('canResolveLayoutDirection',()=>1);set('isLayoutDirectionResolved',()=>1);set('getLayoutDirection',()=>host.rtl?1:0);set('canResolveTextDirection',()=>1);set('isTextDirectionResolved',()=>1);set('getTextDirection',()=>1);set('canResolveTextAlignment',()=>1);set('isTextAlignmentResolved',()=>1);set('getTextAlignment',()=>1)}
const AOSPT=()=>AOSP.T;
const insets=()=>{vm.clinit(WI);return(vm.S[WI]||{}).CONSUMED||null};
AOSP.attachWin=(A,h)=>{AOSP.T=A;const root=h.root;if(!root||root.f.mAttachInfo||h.noWin===root)return;
 try{prep();const vr=vm.mk(VRI);vr.$host=h;vr.f.mContext=root.f.mContext;vr.f.mView=root;vr.f.mLeashedParentToken=null;
  try{vr.f.mChoreographer=A.ST('Landroid/view/Choreographer;','getInstance()Landroid/view/Choreographer;',[])}catch(e){}
  const tok=new(LIB['Landroid/os/Binder;'])();tok.$init&&tok.$init();const hd=new(LIB['Landroid/os/Handler;'])();hd.$init(LIB['Landroid/os/Looper;'].getMainLooper());
  const k=Object.keys(vm.cls(AI).m).find(x=>x.startsWith('<init>'));const i=vm.mk(AI);
  vm.callM(vm.cls(AI).m[k],[i,null,{$cn:'Landroid/view/IWindow;',asBinder:()=>tok},null,vr,hd,null,root.f.mContext]);
  Object.assign(i.f,{mRootView:root,mHasWindowFocus:1,mInTouchMode:1,mWindowVisibility:0,mApplicationScale:1});
  vr.f.mAttachInfo=i;A.CM(root,'dispatchAttachedToWindow(Landroid/view/View$AttachInfo;I)V',[i,0]);
  A.CM(i.f.mTreeObserver,'dispatchOnWindowAttachedChange(Z)V',[1]);const w=insets();if(w)A.CM(root,'dispatchApplyWindowInsets('+WI+')'+WI,[w])}
 catch(e){h.noWin=root;if(e instanceof JT)throw e;host.log('W','apx','חיבור לחלון: '+(e&&e.message||e))}};
AOSP.detachWin=(A,h)=>{const r=h.root;if(r&&r.f.mAttachInfo)vm.safe(()=>A.CM(r,'dispatchDetachedFromWindow()V'))};
AOSP.treeObs=h=>{const i=h.root&&h.root.f.mAttachInfo;return i&&i.f.mTreeObserver||null};
AOSP.winHooks=()=>{const m=vm.cls(V).m,set=(k,f)=>{for(const x in m)if(m[x].name==k)m[x].hk=f};set('getRootWindowInsets',()=>insets());set('getWindowInsetsController',()=>null)};
})();
