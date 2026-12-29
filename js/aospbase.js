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
 const at=(s,i)=>{const t=S(s);if(t!=null)return t.codePointAt(i);if(Array.isArray(s)){const a=s[i],b=s[i+1];return a>=0xD800&&a<0xDC00&&b>=0xDC00&&b<0xE000?((a-0xD800)<<10)+(b-0xDC00)+0x10000:a}const r=vm.call(s,'charAt',[i]);return typeof r=='string'?r.charCodeAt(0)||0:r};
 for(const[k,f]of Object.entries({codePointAt:at,codePointBefore:(s,i)=>at(s,i-1),isHighSurrogate:c=>c>=0xD800&&c<0xDC00,isLowSurrogate:c=>c>=0xDC00&&c<0xE000,isSurrogate:c=>c>=0xD800&&c<0xE000,isSurrogatePair:(a,b)=>a>=0xD800&&a<0xDC00&&b>=0xDC00&&b<0xE000,toCodePoint:(a,b)=>((a-0xD800)<<10)+(b-0xDC00)+0x10000,isSupplementaryCodePoint:c=>c>=0x10000,isValidCodePoint:c=>c>=0&&c<=0x10FFFF,isBmpCodePoint:c=>c>>>16==0,
  toChars:c=>{const t=String.fromCodePoint(c);const a=Array.from(t,(_,i)=>t.charCodeAt(i));a.$t='C';return a}}))if(!(k in Ch))Ch[k]=f}
const LHM=LIB['Ljava/util/LinkedHashMap;'];if(LHM&&LHM.prototype&&!LHM.prototype.eldest)LHM.prototype.eldest=function(){const it=this.entrySet().iterator();return it.hasNext()?it.next():null};
})();
// android.icu.text.Bidi: כיוון טקסט מעורב (עברית ואנגלית). לפי התקן (UAX #9): סימוני כיוון ובידוד, מספרים, סוגריים וסימנים
(()=>{
const RTLc=c=>c>=0x0590&&c<=0x08FF||c>=0xFB1D&&c<=0xFDFF||c>=0xFE70&&c<=0xFEFE||c==0x200F||c==0x2067||c==0x202B||c==0x202E;
const FMT={0x202A:'LRE',0x202B:'RLE',0x202D:'LRO',0x202E:'RLO',0x202C:'PDF',0x2066:'LRI',0x2067:'RLI',0x2068:'FSI',0x2069:'PDI',0x200E:'L',0x200F:'R'};
const MN=/[\p{Mn}\p{Me}]/u,LT=/[\p{L}\p{Mc}\p{Nl}]/u;
const cls=c=>{if(FMT[c])return FMT[c];if(c>=0x30&&c<=0x39||c==0xB2||c==0xB3||c==0xB9||c>=0x2070&&c<=0x2089)return'EN';if(c>=0x41&&c<=0x5A||c>=0x61&&c<=0x7A)return'L';
 if(c==0x2B||c==0x2D||c==0x2212||c==0x207A||c==0x207B)return'ES';if(c==0x2C||c==0x2E||c==0x2F||c==0x3A||c==0xA0||c==0x202F||c==0x2044||c==0x60C)return'CS';
 if(c>=0x23&&c<=0x25||c>=0xA2&&c<=0xA5||c==0xB0||c==0xB1||c>=0x2030&&c<=0x2034||c>=0x20A0&&c<=0x20CF||c==0x66A)return'ET';
 if(c==10||c==13||c==0x2029||c>=0x1C&&c<=0x1E||c==0x85)return'B';if(c==9||c==11||c==0x1F)return'S';if(c==32||c==12||c==0x1680||c>=0x2000&&c<=0x200A||c==0x2028||c==0x205F||c==0x3000)return'WS';
 if(c<32||c>=0x7F&&c<0xA0||c==0xAD||c>=0x200B&&c<=0x200D||c>=0x2060&&c<=0x2064||c==0xFEFF)return'BN';
 if(c>=0x660&&c<=0x669||c==0x66B||c==0x66C)return'AN';const s=String.fromCharCode(c);if(c>=0x300&&MN.test(s))return'NSM';
 if(c>=0x600&&c<=0x7BF||c>=0x8A0&&c<=0x8FF||c>=0xFB50&&c<=0xFDFF||c>=0xFE70&&c<=0xFEFE)return'AL';if(c>=0x590&&c<=0x5FF||c>=0x7C0&&c<=0x89F||c>=0xFB1D&&c<=0xFB4F)return'R';
 return c>=0xD800&&c<=0xDFFF?'ON':LT.test(s)?'L':'ON'};
const isISO=x=>x=='LRI'||x=='RLI'||x=='FSI';
// זוגות סוגריים בלבד (לא גרשיים כפולים או חצים)
const PO='([{⁅⟦⟨⟪「『【〈《',PC=')]}⁆⟧⟩⟫」』】〉》';
class Bidi extends JObject{
 $init(){this.lv=[];this.pl=0}
 setPara(t,para,emb){const s=typeof t=='string'?t:t&&t.$s!=null?txt(t):Array.isArray(t)?t.map(x=>typeof x=='number'?String.fromCharCode(x):x).join(''):String(t);const n=s.length;
  const o=Array.from({length:n},(_,i)=>cls(s.charCodeAt(i)));let pl=para&0xff;
  // הסימן החזק הראשון, בדילוג על קטעים מבודדים
  const first=(i,stop)=>{let d=0;for(;i<n;i++){const x=o[i];if(isISO(x))d++;else if(x=='PDI'){if(d)d--;else if(stop)return-1}else if(!d){if(x=='L')return 0;if(x=='R'||x=='AL')return 1}}return-1};
  if(pl>=0x7e){const f=first(0,false);pl=f<0?pl&1:f}
  const lv=new Array(n).fill(pl),ty=o.slice();
  // מבנה: שילובים ובידודים (X1-X8)
  const st=[{l:pl,o:null,i:false}];let oi=0,oe=0,vi=0;const match=new Map(),is=[];
  for(let i=0;i<n;i++){const x=o[i],p=st[st.length-1];
   if(x=='LRE'||x=='RLE'||x=='LRO'||x=='RLO'){lv[i]=p.l;ty[i]='BN';const r=x[0]=='R',l=r?(p.l+1)|1:(p.l+2)&~1;if(l<=125&&!oi&&!oe)st.push({l,o:x[2]=='O'?(r?'R':'L'):null,i:false});else if(!oi)oe++}
   else if(isISO(x)){lv[i]=p.l;if(p.o)ty[i]=p.o;const r=x=='RLI'||x=='FSI'&&first(i+1,true)==1,l=r?(p.l+1)|1:(p.l+2)&~1;if(l<=125&&!oi&&!oe){vi++;st.push({l,o:null,i:true});is.push(i)}else{oi++;is.push(-1)}}
   else if(x=='PDI'){if(oi){oi--;is.pop()}else if(vi){oe=0;while(!st[st.length-1].i)st.pop();st.pop();vi--;const k=is.pop();match.set(k,i)}const q=st[st.length-1];lv[i]=q.l;if(q.o)ty[i]=q.o}
   else if(x=='PDF'){lv[i]=p.l;ty[i]='BN';if(!oi){if(oe)oe--;else if(!p.i&&st.length>1)st.pop()}}
   else if(x=='B')lv[i]=pl;else{lv[i]=p.l;if(p.o&&x!='BN')ty[i]=p.o}}
  // רצפים: קטעים באותה רמה, מחוברים דרך בידודים
  const idx=[];for(let i=0;i<n;i++)if(ty[i]!='BN')idx.push(i);const runs=[];for(let k=0;k<idx.length;k++){const i=idx[k];if(k&&lv[idx[k-1]]==lv[i])runs[runs.length-1].push(i);else runs.push([i])}
  const ixOf=new Map(idx.map((x,k)=>[x,k])),byStart=new Map(runs.map(r=>[r[0],r])),mEnd=new Set(match.values()),lvO=lv.slice();
  for(const r0 of runs){if(o[r0[0]]=='PDI'&&mEnd.has(r0[0]))continue;const q=r0.slice();for(;;){const e=q[q.length-1];if(isISO(o[e])&&match.has(e)){const nx=byStart.get(match.get(e));if(nx&&nx!==r0){q.push(...nx);continue}}break}
   const L=lvO[q[0]],m=q.length,at=k=>ixOf.get(k);const p0=at(q[0]),e=q[m-1],p1=at(e);
   const lb=p0>0?lvO[idx[p0-1]]:pl,la=isISO(o[e])&&!match.has(e)?pl:p1+1<idx.length?lvO[idx[p1+1]]:pl;
   const sos=Math.max(L,lb)&1?'R':'L',eos=Math.max(L,la)&1?'R':'L',w=q.map(i=>ty[i]);
   for(let k=0;k<m;k++)if(w[k]=='NSM')w[k]=k==0?sos:isISO(w[k-1])||w[k-1]=='PDI'?'ON':w[k-1];
   for(let k=0,sg=sos;k<m;k++){const x=w[k];if(x=='R'||x=='L'||x=='AL')sg=x;else if(x=='EN'&&sg=='AL')w[k]='AN'}
   for(let k=0;k<m;k++)if(w[k]=='AL')w[k]='R';
   for(let k=1;k<m-1;k++){if(w[k]=='ES'&&w[k-1]=='EN'&&w[k+1]=='EN')w[k]='EN';else if(w[k]=='CS'&&w[k-1]==w[k+1]&&(w[k-1]=='EN'||w[k-1]=='AN'))w[k]=w[k-1]}
   for(let k=0;k<m;)if(w[k]=='ET'){let j=k;while(j<m&&w[j]=='ET')j++;if(k&&w[k-1]=='EN'||j<m&&w[j]=='EN')w.fill('EN',k,j);k=j}else k++;
   for(let k=0;k<m;k++)if(w[k]=='ES'||w[k]=='ET'||w[k]=='CS')w[k]='ON';
   for(let k=0,sg=sos;k<m;k++){if(w[k]=='R'||w[k]=='L')sg=w[k];else if(w[k]=='EN'&&sg=='L')w[k]='L'}
   const E=L&1?'R':'L',str=x=>x=='EN'||x=='AN'?'R':x=='L'||x=='R'?x:null;
   {const pr=[],sk=[];for(let k=0;k<m;k++){if(w[k]!='ON')continue;const ch=s[q[k]],a=PO.indexOf(ch),b=PC.indexOf(ch);if(a>=0){if(sk.length>=63)break;sk.push([a,k])}else if(b>=0)for(let z=sk.length-1;z>=0;z--)if(sk[z][0]==b){pr.push([sk[z][1],k]);sk.length=z;break}}
    pr.sort((x,y)=>x[0]-y[0]);for(const[x,y]of pr){let inE=false,inO=false;for(let k=x+1;k<y;k++){const d=str(w[k]);if(d==E)inE=true;else if(d)inO=true}let d=null;if(inE)d=E;else if(inO){let c=sos;for(let k=x-1;k>=0;k--){const v=str(w[k]);if(v){c=v;break}}d=c!=E?c:E}if(d)w[x]=w[y]=d}}
   for(let k=0;k<m;)if(str(w[k])==null){let j=k;while(j<m&&str(w[j])==null)j++;const x=k?str(w[k-1]):sos,y=j<m?str(w[j]):eos;w.fill(x==y?x:E,k,j);k=j}else k++;
   for(let k=0;k<m;k++){const x=w[k];lv[q[k]]=L&1?(x=='R'?L:L+1):x=='R'?L+1:x=='L'?L:L+2}}
  // סימנים בלתי נראים מקבלים את הרמה של מה שלפניהם; רווחים בסוף השורה חוזרים לכיוון הפסקה
  for(let i=0;i<n;i++)if(ty[i]=='BN')lv[i]=i?lv[i-1]:pl;
  for(let i=n-1,z=true;i>=0;i--){const x=o[i];if(x=='B'||x=='S'){lv[i]=pl;z=true}else if(z&&(x=='WS'||x=='BN'||x=='PDF'||x.length==3&&(isISO(x)||x=='PDI'||/^[LR][RL][EO]$/.test(x))))lv[i]=pl;else z=false}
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
