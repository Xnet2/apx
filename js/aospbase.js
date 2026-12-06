// ניסוי: השכבה התחתונה שמעליה רץ הקוד המקורי של אנדרואיד (AOSP).
// כאן רק מה שבאנדרואיד עצמו כתוב בקוד מכונה או שייך לליבת Java (libcore), ולא מחלקות של אנדרואיד עצמן.
(()=>{
const arr=(t,n)=>{const a=new Array(n).fill(DEF(t));a.$t=t;return a};
// dalvik.system.VMRuntime: הקצאת מערכים
const RT={$cn:'Ldalvik/system/VMRuntime;',newUnpaddedArray:(c,n)=>arr(c&&c.d||'Ljava/lang/Object;',n),newNonMovableArray:(c,n)=>arr(c&&c.d||'Ljava/lang/Object;',n),addressOf:()=>0n,
 is64Bit:()=>true,vmLibrary:()=>'libart.so',vmInstructionSet:()=>'arm64',targetSdkVersion:34,getTargetSdkVersion:()=>34,setTargetSdkVersion(){},isJavaDebuggable:()=>false,isNativeDebuggable:()=>false,
 registerNativeAllocation(){},registerNativeFree(){},requestConcurrentGC(){},clearGrowthLimit(){},getTargetHeapUtilization:()=>0.75,setTargetHeapUtilization:()=>0.75,updateProcessState(){},notifyStartupCompleted(){},
 setHiddenApiExemptions(){},setProcessPackageName(){},setProcessDataDirectory(){},registerAppInfo(){},isBootClassPathOnDisk:()=>true,bootClassPath:()=>'',classPath:()=>''};
def('dalvik.system.VMRuntime',{getRuntime:()=>RT,getCurrentInstructionSet:()=>'arm64',getInstructionSet:()=>'arm64',is64BitInstructionSet:()=>true,is64BitAbi:()=>true,isBootClassPathOnDisk:()=>true,SDK_VERSION_CUR_DEVELOPMENT:10000});
// libcore.util.EmptyArray
const E={BOOLEAN:'Z',BYTE:'B',CHAR:'C',DOUBLE:'D',FLOAT:'F',INT:'I',LONG:'J',SHORT:'S',OBJECT:'Ljava/lang/Object;',STRING:'Ljava/lang/String;',THROWABLE:'Ljava/lang/Throwable;',STACK_TRACE_ELEMENT:'Ljava/lang/StackTraceElement;',CLASS:'Ljava/lang/Class;',TYPE:'Ljava/lang/reflect/Type;',TYPE_VARIABLE:'Ljava/lang/reflect/TypeVariable;'};
const EA={};for(const k in E)EA[k]=arr(E[k],0);def('libcore.util.EmptyArray',EA);
// dalvik.annotation.optimization ו-android.compat: סימונים בלבד
def(['android.compat.Compatibility','android.app.compat.CompatChanges'],{isChangeEnabled:()=>true,reportUnconditionalChange(){},setBehaviorChangeDelegate(){}});
// ליבת Java: פונקציות שהקוד של אנדרואיד משתמש בהן ושהיו חסרות
const Ch=LIB['Ljava/lang/Character;'];if(Ch){const S=x=>typeof x=='string'?x:x&&x.$s!=null?txt(x):null;
 const at=(s,i)=>{const t=S(s);if(t!=null)return t.codePointAt(i);if(Array.isArray(s)){const a=s[i],b=s[i+1];return a>=0xD800&&a<0xDC00&&b>=0xDC00&&b<0xE000?((a-0xD800)<<10)+(b-0xDC00)+0x10000:a}return vm.call(s,'charAt',[i])};
 for(const[k,f]of Object.entries({codePointAt:at,codePointBefore:(s,i)=>at(s,i-1),isHighSurrogate:c=>c>=0xD800&&c<0xDC00,isLowSurrogate:c=>c>=0xDC00&&c<0xE000,isSurrogate:c=>c>=0xD800&&c<0xE000,isSurrogatePair:(a,b)=>a>=0xD800&&a<0xDC00&&b>=0xDC00&&b<0xE000,toCodePoint:(a,b)=>((a-0xD800)<<10)+(b-0xDC00)+0x10000,isSupplementaryCodePoint:c=>c>=0x10000,isValidCodePoint:c=>c>=0&&c<=0x10FFFF,isBmpCodePoint:c=>c>>>16==0,
  toChars:c=>{const t=String.fromCodePoint(c);const a=Array.from(t,(_,i)=>t.charCodeAt(i));a.$t='C';return a}}))if(!(k in Ch))Ch[k]=f}
const LHM=LIB['Ljava/util/LinkedHashMap;'];if(LHM&&LHM.prototype&&!LHM.prototype.eldest)LHM.prototype.eldest=function(){const it=this.entrySet().iterator();return it.hasNext()?it.next():null};
})();
