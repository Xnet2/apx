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
// android.icu.text.Bidi: כיוון טקסט מעורב (עברית ואנגלית). גרסה מפושטת של האלגוריתם:
// אותיות עבריות/ערביות ברמה אי-זוגית, לטיניות ומספרים ברמה זוגית, וסימנים לפי השכנים
(()=>{
const RTLc=c=>c>=0x0590&&c<=0x08FF||c>=0xFB1D&&c<=0xFDFF||c>=0xFE70&&c<=0xFEFF;
const Lc=c=>c>=0x41&&c<=0x5A||c>=0x61&&c<=0x7A||c>=0xC0&&c<=0x24F||c>=0x370&&c<=0x58F||c>=0x900&&c<0xFB1D&&!(c>=0x2000&&c<=0x2BFF)&&!(c>=0x3000&&c<=0x303F);
const Nc=c=>c>=0x30&&c<=0x39;
class Bidi extends JObject{
 $init(){this.lv=[];this.pl=0}
 setPara(t,para,emb){const s=typeof t=='string'?t:t&&t.$s!=null?txt(t):Array.isArray(t)?String.fromCharCode(...t):String(t);const n=s.length;
  const cs=Array.from({length:n},(_,i)=>s.charCodeAt(i));let pl=para&0xff;
  if(pl>=0x7e){const f=cs.find(c=>RTLc(c)||Lc(c));pl=f==null?(pl&1):RTLc(f)?1:0}
  // סוג חזק לכל תו: 1 = ימין לשמאל, 0 = שמאל לימין, 2 = מספר, null = ניטרלי
  const ty=cs.map(c=>RTLc(c)?1:Lc(c)?0:Nc(c)?2:null);const lv=new Array(n);
  for(let i=0;i<n;i++){const t=ty[i];if(t==1)lv[i]=pl|1;else if(t==0)lv[i]=pl&1?pl+1:pl;else if(t==2)lv[i]=pl&1?pl+1:pl}
  for(let i=0;i<n;){if(ty[i]!=null){i++;continue}let j=i;while(j<n&&ty[j]==null)j++;
   const dir=k=>k<0||k>=n?pl&1:ty[k]==2?(pl&1?1:0):ty[k];const a=dir(i-1),b=dir(j);
   const L=a==b?(a==1?(pl|1):(pl&1?pl+1:pl)):pl;for(let k=i;k<j;k++)lv[k]=L;i=j}
  this.lv=lv;this.pl=pl;this.n=n}
 getParaLevel(){return this.pl}getLevelAt(i){return this.lv[i]??this.pl}getLength(){return this.n||0}getProcessedLength(){return this.n||0}
 getLevels(){const a=this.lv.slice();a.$t='B';return a}getDirection(){const s=new Set(this.lv.map(x=>x&1));return s.size>1?2:s.has(1)?1:0}
 isLeftToRight(){return this.getDirection()==0}isRightToLeft(){return this.getDirection()==1}isMixed(){return this.getDirection()==2}
 baseIsLeftToRight(){return!(this.pl&1)}getBaseLevel(){return this.pl}
 countRuns(){let r=0;for(let i=0;i<this.n;i++)if(i==0||this.lv[i]!=this.lv[i-1])r++;return r}
 runs(){const r=[];for(let i=0;i<this.n;i++)if(i==0||this.lv[i]!=this.lv[i-1])r.push([i,this.lv[i]]);return r}
 getRunStart(k){return this.runs()[k][0]}getRunLimit(k){const r=this.runs();return k+1<r.length?r[k+1][0]:this.n}getRunLevel(k){return this.runs()[k][1]}
 static requiresBidi(t,s,l){for(let i=s;i<l;i++){const c=typeof t=='string'?t.charCodeAt(i):t[i];if(RTLc(c))return true}return false}
}
Object.assign(Bidi,{LEVEL_DEFAULT_LTR:0x7e,LEVEL_DEFAULT_RTL:0x7f,LTR:0,RTL:1,MIXED:2,DIRECTION_LEFT_TO_RIGHT:0,DIRECTION_RIGHT_TO_LEFT:1,DIRECTION_DEFAULT_LEFT_TO_RIGHT:0x7e,DIRECTION_DEFAULT_RIGHT_TO_LEFT:0x7f});
def(['android.icu.text.Bidi'],Bidi);
})();
// Character.getDirectionality: כיוון של תו לפי טבלת יוניקוד (בקירוב)
(()=>{const Ch=LIB['Ljava/lang/Character;'];if(!Ch||Ch.getDirectionality)return;
 Ch.getDirectionality=c=>{c=typeof c=='string'?c.charCodeAt(0):c|0;
  if(c>=0x0590&&c<=0x05FF||c>=0xFB1D&&c<=0xFB4F)return 1;if(c>=0x0600&&c<=0x08FF||c>=0xFB50&&c<=0xFDFF||c>=0xFE70&&c<=0xFEFF)return 2;
  if(c>=0x30&&c<=0x39)return 3;if(c==0x20||c==0x09)return 12;if(c==0x0A||c==0x0D||c==0x2029)return 10;
  if(c>=0x41&&c<=0x5A||c>=0x61&&c<=0x7A||c>=0xC0&&c<=0x24F||c>=0x370&&c<=0x58F)return 0;if(c==0x200F)return 1;if(c==0x200E)return 0;return 13};
 Object.assign(Ch,{DIRECTIONALITY_LEFT_TO_RIGHT:0,DIRECTIONALITY_RIGHT_TO_LEFT:1,DIRECTIONALITY_RIGHT_TO_LEFT_ARABIC:2,DIRECTIONALITY_EUROPEAN_NUMBER:3,DIRECTIONALITY_WHITESPACE:12,DIRECTIONALITY_OTHER_NEUTRALS:13,DIRECTIONALITY_UNDEFINED:-1})})();
