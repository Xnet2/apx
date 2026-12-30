// השלמה מהמקור, חלק ב: מחלקות שלנו שהיו רק ממלאות מקום מוחלפות במקור, והפונקציות שבאנדרואיד כתובות בקוד מכונה
{const F=window.FILL,A=p=>desc('android.'+p);
for(const c of['util.Size','util.SizeF','util.SparseLongArray','util.LongSparseArray','animation.Keyframe','transition.AutoTransition','transition.Fade','transition.Slide','transition.ChangeBounds','transition.TransitionSet',
 'text.InputFilter$AllCaps','graphics.ColorMatrix','media.AudioAttributes','media.AudioAttributes$Builder','media.AudioFocusRequest$Builder','media.PlaybackParams','net.NetworkRequest$Builder','net.NetworkCapabilities','os.Parcel','os.UserHandle','content.IntentFilter',
 'os.LocaleList','view.animation.AccelerateDecelerateInterpolator','view.animation.AccelerateInterpolator','view.animation.DecelerateInterpolator','view.animation.OvershootInterpolator','view.animation.BounceInterpolator','view.animation.AnticipateInterpolator','view.animation.AnticipateOvershootInterpolator','view.animation.CycleInterpolator','view.animation.PathInterpolator','view.animation.BaseInterpolator','widget.OverScroller','widget.Scroller','view.ScaleGestureDetector','view.ScaleGestureDetector$SimpleOnScaleGestureListener','view.autofill.AutofillValue'])F.REPLACE.add(A(c));
// פונקציות סטטיות שלנו שהחזירו תשובה קבועה: עדיף הקוד המקורי
for(const[c,l]of[['text.TextUtils',['getCapsMode','regionMatches','commaEllipsize']],['location.Location',['convert']]]){const L=LIB[A(c)];if(L)for(const k of l)delete L[k]}
// ---- Parcel: זיכרון בינארי אמיתי, ואובייקטים לפי מספר סידורי ----
const P=new Map(),REF=[null];let ph=5000;const g=h=>P.get(Number(h)),N=F.NAT,pn='android.os.Parcel.native';
const need=(b,n)=>{if(b.p+n>b.u.length){const u=new Uint8Array(Math.max(b.u.length*2,b.p+n+64));u.set(b.u);b.u=u;b.v=new DataView(u.buffer)}},adv=(b,n)=>{b.p+=n;if(b.p>b.n)b.n=b.p},pad=n=>(n+3)&~3;
const w=(m,n,c)=>a=>{const b=g(a[0]);need(b,n);b.v[m](b.p,c?c(a[1]):Number(a[1]),true);adv(b,n);return 0},r=(m,n,c)=>a=>{const b=g(a[0]);if(b.p+n>b.n)return 0;const v=b.v[m](b.p,true);b.p+=n;return c?c(v):v};
const wi=(b,x)=>{need(b,4);b.v.setInt32(b.p,x,true);adv(b,4)},ri=b=>{if(b.p+4>b.n)return 0;const v=b.v.getInt32(b.p,true);b.p+=4;return v};
const wb=(b,u)=>{const n=pad(u.length);need(b,n);b.u.set(u,b.p);adv(b,n)},rb=(b,n)=>{const u=b.u.slice(b.p,b.p+n);b.p+=pad(n);return u};
const ws=a=>{const b=g(a[0]);if(a[1]==null){wi(b,-1);return}const u=new TextEncoder().encode(txt(a[1]));wi(b,u.length);wb(b,u)},rs=a=>{const b=g(a[0]);if(b.p>=b.n)return null;const n=ri(b);return n<0?null:new TextDecoder().decode(rb(b,n))};
const ref=x=>{if(x==null)return 0;REF.push(x);return REF.length-1},wr=a=>{wi(g(a[0]),ref(a[1]))},rr=a=>REF[ri(g(a[0]))]??null;
const sb=u=>Object.assign(Array.from(u,x=>x<<24>>24),{$t:'B'});
const PN={Create:()=>{const h=ph+=8;P.set(h,{u:new Uint8Array(64),v:null,p:0,n:0});const b=P.get(h);b.v=new DataView(b.u.buffer);return h},Destroy:a=>{P.delete(Number(a[0]))},FreeBuffer:a=>{const b=g(a[0]);if(b)b.p=b.n=0},
 DataSize:a=>g(a[0]).n,DataAvail:a=>g(a[0]).n-g(a[0]).p,DataPosition:a=>g(a[0]).p,DataCapacity:a=>g(a[0]).u.length,SetDataSize:a=>{const b=g(a[0]);b.n=a[1];if(b.p>b.n)b.p=b.n},SetDataPosition:a=>{g(a[0]).p=a[1]},SetDataCapacity(){},
 WriteInt:w('setInt32',4),WriteLong:w('setBigInt64',8,LB),WriteFloat:w('setFloat32',4),WriteDouble:w('setFloat64',8),ReadInt:r('getInt32',4),ReadLong:r('getBigInt64',8,LN),ReadFloat:r('getFloat32',4),ReadDouble:r('getFloat64',8),
 WriteString8:ws,WriteString16:ws,ReadString8:rs,ReadString16:rs,WriteStrongBinder:wr,ReadStrongBinder:rr,WriteFileDescriptor:wr,ReadFileDescriptor:rr,WriteInterfaceToken:ws,EnforceInterface:a=>{rs(a)},
 WriteByteArray:a=>{const b=g(a[0]);if(!a[1]){wi(b,-1);return}wi(b,a[3]);wb(b,Uint8Array.from(a[1].slice(a[2],a[2]+a[3])))},CreateByteArray:a=>{const b=g(a[0]),n=ri(b);return n<0?null:sb(rb(b,n))},
 ReadByteArray:a=>{const b=g(a[0]),n=ri(b);if(n!=a[2])return 0;const u=rb(b,n);for(let i=0;i<n;i++)a[1][i]=u[i]<<24>>24;return 1},
 Marshall:a=>{const b=g(a[0]);return sb(b.u.slice(0,b.n))},Unmarshall:a=>{const b=g(a[0]);b.p=0;b.n=0;const u=Uint8Array.from(a[1].slice(a[2],a[2]+a[3]));need(b,u.length);b.u.set(u);b.n=u.length;b.p=u.length},
 AppendFrom:a=>{const b=g(a[0]),o=g(a[1]);wb(b,o.u.slice(a[2],a[2]+a[3]))},CompareData:a=>{const x=g(a[0]),y=g(a[1]);return x.n==y.n&&x.u.slice(0,x.n).every((v,i)=>v==y.u[i])?0:1}};
PN.WriteBlob=PN.WriteByteArray;PN.ReadBlob=PN.CreateByteArray;for(const k in PN)N[pn+k]=PN[k];
// אובייקטים שלמים (Bundle, ערכים כלליים): נשמרים לפי הפניה, כי הכול רץ באותה אפליקציה
const pb=p=>g((p.$app||p).f.mNativePtr);F.pref=(p,o)=>wi(pb(p),ref(o));F.punref=p=>REF[ri(pb(p))]??null;
for(const k of['Bundle','PersistableBundle','Value','Parcelable','Serializable']){const PC='Landroid/os/Parcel;->';
 DEX_HOOKS.set(PC+'write'+k,a=>{F.pref(a[0],k=='Value'&&a.length>2&&typeof a[1]=='number'&&a[2]!==undefined?a[2]:a[1])});if(k!='Value'&&k!='Serializable')DEX_HOOKS.set(PC+'read'+k,a=>F.punref(a[0]))}
DEX_HOOKS.set('Landroid/os/Parcel;->readValue',a=>F.punref(a[0]));DEX_HOOKS.set('Landroid/os/Parcel;->readSerializable',a=>F.punref(a[0]));
// מחלקות שמימשנו ושבאנדרואיד ניתנות לשמירה בחבילה (Intent, Uri, Bundle...)
F.parcelables=()=>{const PA=A('os.Parcelable');for(const n in vm.SH){const c=vm.SH[n],L=LIB[n];if(!c.$fill||typeof L!='function'||L===LIB[PA]||!c.ifs.includes(PA))continue;
 if(!('writeToParcel'in L.prototype))L.prototype.writeToParcel=function(p){F.pref(p,this.$app||this)};if(!('describeContents'in L.prototype))L.prototype.describeContents=()=>0;
 if(!('CREATOR'in L))L.CREATOR={$cn:'Landroid/os/Parcelable$Creator;',$ifs:['Landroid/os/Parcelable$Creator;'],createFromParcel:p=>F.punref(p),newArray:k=>Object.assign(new Array(k).fill(null),{$t:n})}}};
// ---- Region: אוסף מלבנים ----
const RG=new Map();let rh=9000;const R=h=>RG.get(Number(h)),RN='android.graphics.Region.',nr=l=>{RG.set(rh+=8,l);return rh},inr=(l,x,y)=>l.some(q=>x>=q[0]&&x<q[2]&&y>=q[1]&&y<q[3]);
const comb=(a,b,op)=>{const all=a.concat(b),xs=[...new Set(all.flatMap(q=>[q[0],q[2]]))].sort((x,y)=>x-y),ys=[...new Set(all.flatMap(q=>[q[1],q[3]]))].sort((x,y)=>x-y),o=[];
 for(let j=0;j+1<ys.length;j++){let run=null;const row=[];for(let i=0;i+1<xs.length;i++){const p=inr(a,xs[i],ys[j]),q=inr(b,xs[i],ys[j]),k=[p&&!q,p&&q,p||q,p!=q,q&&!p,q][op];if(k){if(run)run[2]=xs[i+1];else row.push(run=[xs[i],ys[j],xs[i+1],ys[j+1]])}else run=null}
  const last=o.length&&o[o.length-1];if(last&&last.length==row.length&&last.every((z,i)=>z[0]==row[i][0]&&z[2]==row[i][2]&&z[3]==ys[j]))last.forEach(z=>z[3]=ys[j+1]);else if(row.length)o.push(row)}return o.flat()};
const bd=l=>l.length?[Math.min(...l.map(q=>q[0])),Math.min(...l.map(q=>q[1])),Math.max(...l.map(q=>q[2])),Math.max(...l.map(q=>q[3]))]:[0,0,0,0],rc=o=>{o=o.$b||o;const f=o.f||o;return[f.left??f.l,f.top??f.t,f.right??f.r,f.bottom??f.b]},ok4=q=>q[0]<q[2]&&q[1]<q[3]?[q]:[],me=a=>R(a[0].f.mNativeRegion);
Object.assign(N,{[RN+'nativeConstructor']:()=>nr([]),[RN+'nativeDestructor']:a=>{RG.delete(Number(a[0]))},[RN+'nativeSetRegion']:a=>{RG.set(Number(a[0]),R(a[1]).map(q=>q.slice()))},[RN+'nativeSetRect']:a=>{const l=ok4(a.slice(1,5));RG.set(Number(a[0]),l);return+!!l.length},
 [RN+'nativeGetBounds']:a=>{const l=R(a[0]);const o=a[1].$b||a[1];(o.set||(()=>{})).apply(o,bd(l));return+!!l.length},[RN+'nativeEquals']:a=>+(comb(R(a[0]),R(a[1]),3).length==0),
 [RN+'nativeOp']:a=>{let x,y,op;if(a.length>4){x=R(a[0]);y=ok4(a.slice(1,5));op=a[5]}else{x=typeof a[1]=='object'?ok4(rc(a[1])):R(a[1]);y=R(a[2]);op=a[3]}const l=comb(x,y,op);RG.set(Number(a[0]),l);return+!!l.length},
 [RN+'isEmpty']:a=>+!me(a).length,[RN+'isRect']:a=>+(me(a).length==1),[RN+'isComplex']:a=>+(me(a).length>1),[RN+'contains']:a=>+inr(me(a),a[1],a[2]),[RN+'quickContains']:a=>{const l=me(a);return+(l.length==1&&l[0][0]<=a[1]&&l[0][1]<=a[2]&&l[0][2]>=a[3]&&l[0][3]>=a[4])},
 [RN+'quickReject']:a=>{const b=bd(me(a)),q=a.length>2?a.slice(1,5):bd(R(a[1].f.mNativeRegion));return+(!me(a).length||q[0]>=b[2]||q[2]<=b[0]||q[1]>=b[3]||q[3]<=b[1])},
 [RN+'translate']:a=>{RG.set(Number((a[3]||a[0]).f.mNativeRegion),me(a).map(q=>[q[0]+a[1],q[1]+a[2],q[2]+a[1],q[3]+a[2]]))},[RN+'scale']:a=>{RG.set(Number((a[2]||a[0]).f.mNativeRegion),me(a).map(q=>q.map(v=>Math.round(v*a[1]))))},[RN+'nativeToString']:a=>'SkRegion('+R(a[0]).map(q=>'('+q+')').join('')+')'});
// ---- פונקציות מכונה בודדות ----
const AS='android.media.AudioSystem.native_get';Object.assign(N,{[AS+'MaxChannelCount']:()=>30,[AS+'MaxSampleRate']:()=>192000,[AS+'MinSampleRate']:()=>4000,'android.view.KeyEvent.nativeKeyCodeToString':a=>{const c=vm.SH[A('view.KeyEvent')]||vm.C[A('view.KeyEvent')];if(!c.ready){c.ready=1;c.lazy()}const i=c.sf.findIndex((f,i)=>f.name.startsWith('KEYCODE_')&&c.sv[i]===a[0]);return i<0?null:c.sf[i].name.slice(8)}});
def('libcore.util.XmlObjectFactory',{newXmlSerializer:()=>{const c='Lcom/android/internal/util/FastXmlSerializer;',o=vm.mk(c);vm.callM(vm.cls(c).m['<init>()V'],[o]);return o},newXmlPullParser:()=>LIB[A('util.Xml')].newPullParser()});
// ArraySet: גישה לפי מקום
{const S=LIB[A('util.ArraySet')].prototype,at=(s,i)=>toArr(s)[i];if(!S.valueAt)Object.assign(S,{valueAt(i){return at(this,i)??null},removeAt(i){const v=at(this,i);this.remove(v);return v??null},indexOf(x){return toArr(this).findIndex(y=>jeq(y,x))},append(x){this.add(x)}})}
// ArrayMap: גישה לפי מקום
{const M=HM.prototype,e=(s,i)=>[...s.m.values()][i];for(const[k,f]of Object.entries({keyAt(i){const x=e(this,i);return x?x[0]:null},valueAt(i){const x=e(this,i);return x?x[1]:null},setValueAt(i,v){const x=e(this,i),o=x&&x[1];if(x)x[1]=v;return o??null},removeAt(i){const x=e(this,i);if(!x)return null;this.remove(x[0]);return x[1]},indexOfKey(k){return[...this.m.values()].findIndex(x=>jeq(x[0],k))},indexOfValue(v){return[...this.m.values()].findIndex(x=>jeq(x[1],v))}}))if(!(k in M))M[k]=f}
// חצי דיוק (Half)
{const f=new Float32Array(1),u=new Uint32Array(f.buffer);def('libcore.util.FP16',{toFloat:h=>{h&=0xffff;const s=h&0x8000?-1:1,e=h>>10&31,m=h&1023;return e==0?s*m*2**-24:e==31?m?NaN:s*Infinity:s*(1+m/1024)*2**(e-15)},toHalf:x=>{f[0]=x;const b=u[0],s=b>>>16&0x8000;if(x!=x)return(0x7e00|s)<<16>>16;const a=Math.abs(x);let r;if(a>=65520)r=0x7c00;else if(a<2**-14)r=Math.round(a*2**24);else{const e=(b>>>23&255)-112,m=b&0x7fffff;r=(e<<10)+(m>>>13)+((m&0x1fff)>0x1000||(m&0x1fff)==0x1000&&(m>>>13&1)?1:0)}return(r|s)<<16>>16}})}
N['android.graphics.NinePatch.isNinePatchChunk']=a=>+!!(a[0]&&a[0].length>=32&&a[0][0]!=-1);
// חלקים שאנדרואיד מאתחל בפתיחת אפליקציה: נוצרים בפנייה הראשונה
for(const[c,m,k]of[['media.MediaFrameworkInitializer','getMediaServiceManager','media.MediaServiceManager'],['media.MediaFrameworkPlatformInitializer','getMediaServiceManager','media.MediaServiceManager'],['telephony.TelephonyFrameworkInitializer','getTelephonyServiceManager','os.TelephonyServiceManager'],['bluetooth.BluetoothFrameworkInitializer','getBluetoothServiceManager','os.BluetoothServiceManager'],['nfc.NfcFrameworkInitializer','getNfcServiceManager','nfc.NfcServiceManager']])DEX_HOOKS.set(A(c)+'->'+m,()=>{const S=F.svc,q='sm:'+k;if(!S.has(q))S.set(q,F.make(A(k)));return S.get(q)});
// ---- גשרים מהמחלקות המקוריות אל הקוד שלנו ----
const reg=AM.register;AM.register=function(r,f){const x=f&&(f.$app||f);if(x&&x.$c&&!(f.$b&&f.$b.acts)){const n=vm.call(x,'countActions',[])|0,acts=[];for(let i=0;i<n;i++)acts.push(txt(vm.call(x,'getAction',[i])));f={acts,cats:[]}}return reg.call(this,r,f)};
const MP=LIB[A('media.MediaPlayer')];if(MP){const o=MP.prototype.setPlaybackParams;MP.prototype.setPlaybackParams=function(p){const x=p&&(p.$app||p);return o.call(this,x&&x.$c?{speed:x.f.mSpeed||1}:p)}}
{const C=LIB[A('content.Context')].prototype,o=C.getSystemServiceName;C.getSystemServiceName=function(c){const n=o.call(this,c);if(n||!F.on())return n;F.service('appops');const S=vm.S['Landroid/app/SystemServiceRegistry;'];return S?vm.call(S.SYSTEM_SERVICE_NAMES,'get',[c]):null}}
{const C=LIB[A('content.ComponentName')].prototype;C.flattenToShortString=function(){return this.pkg+'/'+(this.cls.startsWith(this.pkg+'.')?this.cls.slice(this.pkg.length):this.cls)}}
// כתובת בלי סוג (יחסית): נתיב, שאילתה ועוגן לפי התחביר
{const U=LIB[A('net.Uri')].prototype,rx=/^([^?#]*)(?:\?([^#]*))?(?:#([\s\S]*))?$/,dec=s=>{try{return decodeURIComponent(s)}catch(e){return s}};for(const[k,i,d]of[['getPath',1,1],['getEncodedPath',1],['getQuery',2,1],['getEncodedQuery',2],['getFragment',3,1],['getEncodedFragment',3]]){const o=U[k];U[k]=function(){if(this.u())return o.call(this);const m=rx.exec(this.s||'');const v=m&&m[i];return v==null?null:d?dec(v):v}}}
// אותיות גדולות וקטנות ואזור זמן: בדפדפן עצמו
DEX_HOOKS.set('Landroid/text/TextUtils;->toUpperCase',a=>txt(a[1]).toUpperCase());DEX_HOOKS.set('Landroid/text/TextUtils;->toLowerCase',a=>txt(a[1]).toLowerCase());if(!LIB[A('icu.util.TimeZone')])LIB[A('icu.util.TimeZone')]=LIB['Ljava/util/TimeZone;'];
DEX_HOOKS.set('Landroid/text/format/DateFormat;->getBestDateTimePattern',a=>a[1]);
// גדלים כמו באנדרואיד: 1000 לכל דרגה
{const FM=LIB[A('text.format.Formatter')],f=(n,s)=>{n=Number(n);const g=n<0?'-':'';let v=Math.abs(n),i=0;while(v>900&&i<5){v/=1000;i++}const d=!i?0:v<1?2:v<10?(s?1:2):v<100?(s?0:2):0;return g+v.toFixed(d)+' '+['B','kB','MB','GB','TB','PB'][i]};FM.formatFileSize=(c,n)=>f(n,false);FM.formatShortFileSize=(c,n)=>f(n,true)}
}

// פרטי המסך, כמו ששירות התצוגה של אנדרואיד מחזיר אותם
FILL.BIND['android.hardware.display.IDisplayManager.getDisplayInfo']=()=>{const D='Landroid/view/DisplayInfo;';if(!vm.C[D])return null;const o=FILL.make(D),f=o.f,w=host.W||360,h=host.H||740,k=LIB['Landroid/util/DisplayMetrics;'],d=RESOURCES.getDisplayMetrics(),dpi=(d.f||d).densityDpi||160;
 const m=vm.mk('Landroid/view/Display$Mode;'),q=vm.cls('Landroid/view/Display$Mode;').m['<init>(IIIF)V'];if(q)vm.callM(q,[m,1,w,h,60]);
 Object.assign(f,{displayId:0,type:1,state:2,committedState:2,name:'Built-in Screen',uniqueId:'local:0',appWidth:w,appHeight:h,logicalWidth:w,logicalHeight:h,smallestNominalAppWidth:Math.min(w,h),smallestNominalAppHeight:Math.min(w,h),largestNominalAppWidth:Math.max(w,h),largestNominalAppHeight:Math.max(w,h),renderFrameRate:60,modeId:1,defaultModeId:1,logicalDensityDpi:dpi,physicalXDpi:dpi,physicalYDpi:dpi,presentationDeadlineNanos:16666666n});if(q)f.supportedModes=Object.assign([m],{$t:'Landroid/view/Display$Mode;'});return o};
FILL.BIND['android.hardware.display.IDisplayManager.getDisplayIds']=()=>Object.assign([0],{$t:'I'});
