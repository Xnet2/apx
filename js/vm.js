// מפרש Dalvik: מריץ את הקוד של האפליקציה (classes.dex) פקודה אחר פקודה, בתוך הדפדפן.
// אוגרים לא-טיפוסיים; int/float/double כ-Number, long כ-Number (דיוק עד 2^53), אובייקטים של האפליקציה כ-{$c,f,$b}.
const LIB={};               // מחלקות מערכת ממומשות ב-JS, לפי מתאר: 'Landroid/widget/TextView;'
const desc=n=>'L'+n.replace(/\./g,'/')+';';
const jname=d=>d&&d[0]=='L'?d.slice(1,-1).replace(/\//g,'.'):d;
function def(names,c){for(const n of[].concat(names))LIB[desc(n)]=c;if(typeof c=='function'&&!Object.prototype.hasOwnProperty.call(c,'$jn'))c.$jn=desc([].concat(names)[0]);return c}
const DEF=t=>t=='V'?undefined:'ZBSCIJFD'.includes(t[0])?0:null;
const S16=x=>x<<16>>16;
const toInt=x=>x!=x?0:x>=2147483647?2147483647:x<=-2147483648?-2147483648:Math.trunc(x);
// long: מספר רגיל כשהוא קטן מ-2^53, ו-BigInt כשהוא גדול (כדי לשמור על דיוק מלא של 64 ביט)
const LB=x=>typeof x=="bigint"?x:BigInt(Math.trunc(Number(x)||0));
const LN=x=>{x=BigInt.asIntN(64,x);return x>=-9007199254740991n&&x<=9007199254740991n?Number(x):x};
// מחלקות שמקבלות long מדויק (BigInt); לכל השאר מועבר מספר רגיל
const LONG_OK=/Long;|AtomicLong|FieldUpdater|Ljava\/util\/Arrays;|Ljava\/lang\/(String|StringBuilder|StringBuffer);|PrintStream|Writer/;
const LONGM={longValue:x=>x,intValue:x=>Number(BigInt.asIntN(32,x)),shortValue:x=>Number(BigInt.asIntN(16,x)),byteValue:x=>Number(BigInt.asIntN(8,x)),doubleValue:x=>Number(x),floatValue:x=>Math.fround(Number(x)),toString:x=>x.toString(),equals:(x,o)=>typeof o=='bigint'&&o==x,hashCode:x=>Number(BigInt.asIntN(32,x^(x>>32n))),compareTo:(a,b)=>a>b?1:a<b?-1:0,getClass:()=>JClass.of('Ljava/lang/Long;')};
const toLong=x=>x!=x?0:x>=9223372036854775807?9223372036854775807n:x<=-9223372036854775808?-9223372036854775808n:LN(BigInt(Math.trunc(x)));
const _cv=new DataView(new ArrayBuffer(8));
const i2f=x=>{_cv.setInt32(0,x);return _cv.getFloat32(0)};
const f2i=x=>{_cv.setFloat32(0,x);return _cv.getInt32(0)};
const l2d=x=>{_cv.setBigInt64(0,BigInt(Math.trunc(x)));return _cv.getFloat64(0)};
const d2l=x=>{_cv.setFloat64(0,x);return Number(_cv.getBigInt64(0))};
const U1=[x=>-x|0,x=>~x,x=>typeof x=="bigint"?LN(-x):-x,x=>LN(~LB(x)),x=>-x,x=>-x,x=>x,x=>Math.fround(x),x=>x,x=>Number(BigInt.asIntN(32,LB(x))),x=>Math.fround(Number(x)),x=>Number(x),toInt,toLong,x=>x,toInt,toLong,x=>Math.fround(x),x=>x<<24>>24,x=>x&65535,x=>x<<16>>16];
class JT{constructor(o){this.o=o}}           // חריגת Java שנזרקת
const PUSH={},YIELD={};
// עזרי androidx דקים: אם ה-APK כולל אותם, הגרסה שלו רצה (R8 מכניס לתוכם גם קוד אחר של האפליקציה)
// החלפת מתודה של ה-APK במימוש JS (למשל רשת של OkHttp דרך הדפדפן). מפתח: מחלקה->שם+חתימה
const DEX_HOOKS=new Map();const hookOf=m=>{if(m.hk===undefined){const cn=(m.cls&&m.cls.name||m.cls)+'->'+m.name;m.hk=DEX_HOOKS.get(cn+m.sig)||DEX_HOOKS.get(cn)||(m.cls&&m.cls.$fill?FILL.hook(m):null)}return m.hk};
// מחלקה ששמה נשמר אבל הפונקציות שלה קיבלו שמות מקוצרים (R8): רק הקוד של האפליקציה מכיר את השמות האלה
const renamed=c=>{if(c.name!='Landroidx/lifecycle/ProcessLifecycleOwner;')return false;c.lazy();return!Object.keys(c.m).some(k=>/^(get|getLifecycle|access\$getNewInstance\$cp)\(/.test(k))};
const DEX_WINS=/^androidx\.(tracing\.|collection\.|lifecycle\.(ViewModel|ViewModelStore|ViewModelProvider|AndroidViewModel|ViewModelLazy|ViewModelKt|ViewModelProviders)($|\$)|core\.os\.(TraceCompat|HandlerCompat|LocaleListCompat)|core\.app\.(NotificationManagerCompat|NotificationCompat|ActivityCompat|NotificationChannelCompat)|core\.content\.(ContextCompat|res\.ResourcesCompat|pm\.PackageInfoCompat)|core\.view\.(ViewCompat|WindowCompat)|core\.graphics\.(ColorUtils|drawable\.DrawableCompat)|core\.text\.HtmlCompat)/;
const TOSTR=new Set(['append','valueOf','print','println','insert','toString']);
// גודל כל פקודה (ביחידות של 16 ביט)
const ISZ=new Uint8Array(256).fill(1);
(()=>{const s=(a,b,n)=>{for(let i=a;i<=b;i++)ISZ[i]=n};
 s(0x02,0x02,2);s(0x03,0x03,3);s(0x05,0x05,2);s(0x06,0x06,3);s(0x08,0x08,2);s(0x09,0x09,3);s(0x13,0x13,2);s(0x14,0x14,3);s(0x15,0x16,2);s(0x17,0x17,3);s(0x18,0x18,5);s(0x19,0x1a,2);s(0x1b,0x1b,3);
 s(0x1c,0x1c,2);s(0x1f,0x20,2);s(0x22,0x23,2);s(0x24,0x26,3);s(0x29,0x29,2);s(0x2a,0x2c,3);s(0x2d,0x3d,2);s(0x44,0x6d,2);s(0x6e,0x72,3);s(0x74,0x78,3);s(0x90,0xaf,2);s(0xd0,0xe2,2);s(0xfa,0xfb,4);s(0xfc,0xfd,3);s(0xfe,0xff,2)})();
function isz(I,pc){const w=I[pc];if((w&255)==0&&w){const k=w>>8;if(k==1)return 4+I[pc+1]*2;if(k==2)return 2+I[pc+1]*4;if(k==3)return 4+((I[pc+1]*(I[pc+2]|(I[pc+3]<<16))+1)>>1)}return ISZ[w&255]}
// האוגר שפקודה כותבת אליו (או -1)
function destReg(I,pc){const w=I[pc],op=w&255,A=(w>>8)&15,AA=w>>8;
 if(op==0x01||op==0x04||op==0x07)return A;if(op==0x02||op==0x05||op==0x08)return AA;if(op==0x03||op==0x06||op==0x09)return I[pc+1];
 if(op>=0x0a&&op<=0x0d)return AA;if(op==0x12)return A;if(op>=0x13&&op<=0x1c)return AA;if(op==0x1f||op==0x22)return AA;if(op==0x20||op==0x21||op==0x23)return A;
 if(op>=0x2d&&op<=0x31)return AA;if(op>=0x44&&op<=0x4a)return AA;if(op>=0x52&&op<=0x58)return A;if(op>=0x60&&op<=0x66)return AA;
 if(op>=0x7b&&op<=0x8f)return A;if(op>=0x90&&op<=0xaf)return AA;if(op>=0xb0&&op<=0xcf)return A;if(op>=0xd0&&op<=0xd7)return A;if(op>=0xd8&&op<=0xe2)return AA;return-1}
// זיהוי קבועים שהם בעצם float/double (ב-Dalvik קבוע הוא רק ביטים)
// פקודות שכותבות מספר כפול (תופס שני אוגרים, ולכן דורס גם את האוגר הבא)
const WIDE=o=>o>=4&&o<=6||o==0x0b||o>=0x16&&o<=0x19||o==0x45||o==0x53||o==0x61||[0x7d,0x7e,0x80,0x81,0x83,0x86,0x88,0x89,0x8b].includes(o)||o>=0x9b&&o<=0xa5||o>=0xab&&o<=0xaf||o>=0xbb&&o<=0xc5||o>=0xcb&&o<=0xcf;
function floatConsts(m){
 const I=m.code.insns,n=I.length,out=new Uint8Array(n),d=m.d;let any=0;
 // תשובה: 1=float 2=double 3=אובייקט 0=מספר שלם, -1=אין מידע במסלול הזה (ואז בודקים גם את ההסתעפויות)
 const L=o=>I[o]|(I[o+1]<<16);let seen=null,left=0;
 const br=(to,reg,dp)=>{if(left<=0||to<0||to>=n||seen.has(to*65536+reg))return-1;const r=use(to,reg,dp);return r==3?-1:r};
 const use=(pc,reg,dp=0)=>{const alt=[];const r=use1(pc,reg,dp,alt);if(r!=-1)return r;for(const to of alt){const q=br(to,reg,dp);if(q!=-1)return q}return-1};
 const use1=(pc,reg,dp,alt)=>{
  while(pc>=0&&pc<n&&left-->0){const sk=pc*65536+reg;if(seen.has(sk))return-1;seen.add(sk);
   const w=I[pc],op=w&255,A=(w>>8)&15,B=w>>12,AA=w>>8;
   // העתקה לאוגר אחר (move): בודקים גם איך העותק משמש
   if(dp<3&&op>=0x01&&op<=0x06){const src=op==1||op==4?B:op==2||op==5?I[pc+1]:I[pc+2],dst=op==1||op==4?A:op==2||op==5?AA:I[pc+1];if(src==reg&&dst!=reg){const r=use(pc+isz(I,pc),dst,dp+1);if(r>0)return r}}
   // שימוש כמספר: גודל מערך, אינדקס, או ערך במערך שאינו אובייקט
   if(op==0x23&&B==reg)return 0;if(op==0x21&&B==reg)return 3;
   if(op>=0x44&&op<=0x51){if((I[pc+1]>>8)==reg)return 0;if((I[pc+1]&255)==reg)return 3;if(AA==reg)return op==0x4d?3:0}
   if(op>=0x2b&&op<=0x2c&&AA==reg)return 0;if(op>=0x34&&op<=0x37&&(A==reg||B==reg))return 0;if(op>=0x3a&&op<=0x3d&&AA==reg)return 0;
   if(op>=0x52&&op<=0x5f&&B==reg)return 3;
   // האוגר נדרס בלי שנקרא: אין מידע
   if(op>=0xa6&&op<=0xaf){const b=I[pc+1]&255,c=I[pc+1]>>8;if(b==reg||c==reg||(op>=0xab&&(b+1==reg||c+1==reg)))return op<=0xaa?1:2}
   else if(op>=0xc6&&op<=0xcf){if(A==reg||B==reg)return op<=0xca?1:2}
   else if(op>=0x2d&&op<=0x30){const b=I[pc+1]&255,c=I[pc+1]>>8;if(b==reg||c==reg)return op<=0x2e?1:2}
   else if(op>=0x7b&&op<=0x8f){if(B==reg)return op==0x7f||op==0x87||op==0x88||op==0x89?1:op==0x80||op==0x8a||op==0x8b||op==0x8c?2:0}
   else if(op>=0x6e&&op<=0x78&&op!=0x73){
    const rg=op>=0x74,mr=d.method(I[pc+1]),cr=I[pc+2],cnt=rg?AA:B;
    const rs=rg?Array.from({length:cnt},(_,i)=>cr+i):[cr&15,(cr>>4)&15,(cr>>8)&15,cr>>12,A].slice(0,cnt);
    const ts=[];if(op!=0x71&&op!=0x77)ts.push('L');for(const p of mr.proto.params){ts.push(p);if(p=='J'||p=='D')ts.push('-')}
    const i=rs.indexOf(reg);if(i>=0&&ts[i]=='-')return-1;if(i>=0)return ts[i]=='F'?1:ts[i]=='D'?2:i==0&&op!=0x71&&op!=0x77?0:ts[i][0]=='L'||ts[i][0]=='['?3:0;
   }
   else if(op==0x59||op==0x5a||op==0x5b){if(A==reg){const t=d.field(I[pc+1]).type;return t=='F'?1:t=='D'?2:t[0]=='L'||t[0]=='['?3:0}}
   else if(op==0x67||op==0x68||op==0x69){if(AA==reg){const t=d.field(I[pc+1]).type;return t=='F'?1:t=='D'?2:t[0]=='L'||t[0]=='['?3:0}}
   else if(op==0x0f||op==0x10){if(AA==reg)return m.ret=='F'?1:m.ret=='D'?2:0}
   else if(op==0x11){if(AA==reg)return 3}
   else if(op==0x4d){if(AA==reg)return 3}
   else if(op==0x1f){if(AA==reg)return 3}
   else if(op==0x07){if(B==reg)return 3}else if(op==0x08){if(I[pc+1]==reg)return 3}
   if(op>=0x12&&op<=0x19&&(op==0x12?A:AA)==reg)return-1;
   if((op>=0x0e&&op<=0x11)||op==0x27)return-1;
   if(op>=0x32&&op<=0x3d)alt.push(pc+S16(I[pc+1]));
   if(op==0x2b||op==0x2c){const q=pc+L(pc+1),z=I[q+1],o=op==0x2b?q+4:q+2+z*2;for(let i=0;i<z;i++)alt.push(pc+L(o+i*2))}
   if(op==0x28){pc+=(w>>8)<<24>>24;continue}if(op==0x29){pc+=S16(I[pc+1]);continue}if(op==0x2a){pc+=I[pc+1]|(I[pc+2]<<16);continue}
   if(op>=0x0a&&op<=0x0d&&AA==reg)return-1;
   {const dd=destReg(I,pc);if(dd==reg||dd>=0&&dd+1==reg&&WIDE(op))return-1}
   pc+=isz(I,pc);
  }
  return-1;
 };
 for(let pc=0;pc<n;){const w=I[pc],op=w&255;if(op>=0x12&&op<=0x19){seen=new Set();left=20000;const t=use(pc+isz(I,pc),op==0x12?(w>>8)&15:w>>8);if(t>0){out[pc]=t;any=1}}pc+=isz(I,pc)}
 return any?out:null;
}
// לכל בדיקת if-eqz/if-nez: מה יכול להגיע לאוגר? באנדרואיד null ו-0 נבדקים באותה פקודה, ואצלנו Integer מקופסה
// עם הערך 0 הוא המספר 0. ניתוח זרימה קדימה על גרף הבקרה (כמו המאמת של אנדרואיד) עם הסוגים:
// Z=קבוע 0/null, I=מספר, R=אובייקט. אם רק אובייקטים מגיעים, הבדיקה היא null בלבד (k=1)
// איזה קבועי 0 הם בעצם null? עוקבים (בזרימה על גרף הבקרה) אחרי כל const 0 עד המקומות שבהם הוא משמש.
// אם אחד מהם הוא שימוש כאובייקט (פרמטר מסוג אובייקט, שדה, מערך, return-object...), הקבוע הוא null.
function nullConsts(m){
 const I=m.code.insns,n=I.length,regs=m.code.regs,tr=m.code.tr;if(n*regs>3e6)return;
 const L32=o=>I[o]|(I[o+1]<<16),st=new Map(),work=[],marked=new Set();
 const cp=s=>s.map(x=>x?new Set(x):null);
 const merge=(pc,s)=>{const o=st.get(pc);if(!o){st.set(pc,cp(s));work.push(pc);return}let ch=false;for(let i=0;i<regs;i++){const a=s[i];if(!a)continue;const b=o[i];if(!b){o[i]=new Set(a);ch=true;continue}for(const x of a)if(!b.has(x)){b.add(x);ch=true}}if(ch)work.push(pc)};
 merge(0,new Array(regs).fill(null));
 let guard=0;
 while(work.length&&guard++<200000){
  const pc=work.pop(),s=cp(st.get(pc)),w=I[pc],op=w&255,A=(w>>8)&15,B=w>>12,AA=w>>8;
  for(const t of tr)if(pc>=t.s&&pc<t.s+t.n)for(const[,ad]of t.h)merge(ad,s);
  const use=r=>{const x=s[r];if(x)for(const p of x)marked.add(p)};
  if(op>=0x6e&&op<=0x78&&op!=0x73){const rg=op>=0x74,mr=m.d.method(I[pc+1]),cnt=rg?AA:B,cr=I[pc+2];
   const rs=rg?Array.from({length:cnt},(_,i)=>cr+i):[cr&15,(cr>>4)&15,(cr>>8)&15,cr>>12,A].slice(0,cnt);let j=0;
   if(op!=0x71&&op!=0x77)use(rs[j++]);for(const p of mr.proto.params){if(p[0]=='L'||p[0]=='[')use(rs[j]);j++;if(p=='J'||p=='D')j++}}
  else if(op>=0x52&&op<=0x5f){use(B);if(op==0x5b)use(A)}
  else if(op==0x69)use(AA);
  else if(op>=0x44&&op<=0x51){use(I[pc+1]&255);if(op==0x4d)use(AA)}
  else if(op==0x11||op==0x27||op==0x1d||op==0x1e||op==0x1f)use(AA);
  else if(op==0x20||op==0x21)use(B);
  const d=destReg(I,pc);
  if(op>=0x01&&op<=0x09){const src=op==1||op==4||op==7?B:op==2||op==5||op==8?I[pc+1]:I[pc+2];s[d]=s[src]?new Set(s[src]):null}
  else if((op==0x12&&(B<<28>>28)==0)||(op==0x13&&S16(I[pc+1])==0)||(op==0x14&&L32(pc+1)==0)||(op==0x15&&I[pc+1]==0))s[d]=new Set([pc]);
  else if(d>=0){s[d]=null;if(d+1<regs&&(op==0x0b||(op>=0x16&&op<=0x19)||op==0x45||op==0x53||op==0x61))s[d+1]=null}
  if((op>=0x0e&&op<=0x11)||op==0x27)continue;
  if(op==0x28){merge(pc+((w>>8)<<24>>24),s);continue}if(op==0x29){merge(pc+S16(I[pc+1]),s);continue}if(op==0x2a){merge(pc+L32(pc+1),s);continue}
  if(op>=0x32&&op<=0x3d)merge(pc+S16(I[pc+1]),s);
  if(op==0x2b||op==0x2c){const q=pc+L32(pc+1),k=I[q+1];for(let i=0;i<k;i++)merge(pc+(op==0x2b?L32(q+4+2*i):L32(q+2+2*k+2*i)),s)}
  const nx=pc+isz(I,pc);if(nx<n)merge(nx,s);
 }
 if(!marked.size)return;
 const fc=m.code.fc||(m.code.fc=new Uint8Array(n));
 for(const p of marked)if(!fc[p])fc[p]=3;
}
function zeroKinds(m){
 const I=m.code.insns,n=I.length,regs=m.code.regs,ins=m.code.ins,tr=m.code.tr;
 if(n*regs>3e6)return null;
 const FC=m.code.fc,Z=1,IN=2,R=4,L32=o=>I[o]|(I[o+1]<<16),st=new Map(),work=[];
 const init=new Uint8Array(regs);{let k=regs-ins;if(!m.static)init[k++]=R;for(const p of m.params){init[k++]=p[0]=='L'||p[0]=='['?R:IN;if(p=='J'||p=='D')init[k++]=IN}}
 const merge=(pc,s)=>{let o=st.get(pc);if(!o){st.set(pc,s.slice());work.push(pc);return}let ch=false;for(let i=0;i<regs;i++){const v=o[i]|s[i];if(v!=o[i]){o[i]=v;ch=true}}if(ch)work.push(pc)};
 merge(0,init);
 let guard=0;
 while(work.length&&guard++<200000){
  const pc=work.pop(),s=st.get(pc).slice(),w=I[pc],op=w&255,A=(w>>8)&15,B=w>>12,AA=w>>8;
  // אם יש try סביב הפקודה, גם המטפל בחריגה מקבל את המצב
  for(const t of tr)if(pc>=t.s&&pc<t.s+t.n)for(const[,ad]of t.h)merge(ad,s);
  const set=(r,v)=>{if(r<regs)s[r]=v};
  if(op==0x01||op==0x04||op==0x07)set(A,s[B]);else if(op==0x02||op==0x05||op==0x08)set(AA,s[I[pc+1]]);else if(op==0x03||op==0x06||op==0x09)set(I[pc+1],s[I[pc+2]]);
  else if(op==0x0a||op==0x0b)set(AA,IN);else if(op==0x0c||op==0x0d)set(AA,R);
  else if(op>=0x12&&op<=0x15&&FC&&FC[pc]==3)set(op==0x12?A:AA,R);
  else if(op==0x12)set(A,(B<<28>>28)==0?Z:IN);else if(op==0x13)set(AA,S16(I[pc+1])==0?Z:IN);else if(op==0x14)set(AA,L32(pc+1)==0?Z:IN);else if(op==0x15)set(AA,I[pc+1]==0?Z:IN);
  else if(op>=0x16&&op<=0x19){set(AA,IN);set(AA+1,IN)}
  else if(op==0x1a||op==0x1b||op==0x1c||op==0x22)set(AA,R);else if(op==0x1f)set(AA,R);else if(op==0x20||op==0x21)set(A,IN);else if(op==0x23)set(A,R);
  else if(op>=0x2d&&op<=0x31)set(AA,IN);else if(op>=0x44&&op<=0x4a)set(AA,op==0x46?R:IN);
  else if(op>=0x52&&op<=0x58)set(A,op==0x54?R:IN);else if(op>=0x60&&op<=0x66)set(AA,op==0x62?R:IN);
  else if(op>=0x7b&&op<=0x8f)set(A,IN);else if(op>=0x90&&op<=0xaf)set(AA,IN);else if(op>=0xb0&&op<=0xcf)set(A,IN);else if(op>=0xd0&&op<=0xd7)set(A,IN);else if(op>=0xd8&&op<=0xe2)set(AA,IN);
  // ממשיכים לפקודות הבאות
  if((op>=0x0e&&op<=0x11)||op==0x27)continue;
  if(op==0x28){merge(pc+((w>>8)<<24>>24),s);continue}if(op==0x29){merge(pc+S16(I[pc+1]),s);continue}if(op==0x2a){merge(pc+L32(pc+1),s);continue}
  if(op>=0x32&&op<=0x3d)merge(pc+S16(I[pc+1]),s);
  if(op==0x2b||op==0x2c){const q=pc+L32(pc+1),k=I[q+1];for(let i=0;i<k;i++)merge(pc+(op==0x2b?L32(q+4+2*i):L32(q+2+2*k+2*i)),s)}
  const nx=pc+isz(I,pc);if(nx<n)merge(nx,s);
 }
 const out=new Uint8Array(n);let any=0;
 const zn=new Map();
 for(const[pc,s]of st){const op=I[pc]&255;
  if((op>=0x6e&&op<=0x78&&op!=0x73)||op==0x5b||op==0x69||op==0x4d||op==0x11||op==0x27){const zs=[];for(let r=0;r<regs;r++)if(s[r]&Z)zs.push(r);if(zs.length)zn.set(pc,new Set(zs))}
  if(op!=0x38&&op!=0x39)continue;const v=s[I[pc]>>8];const k=v&Z?3:v&R?1:v&IN?2:0;if(k){out[pc]=k;any=1}}
 m.code.zn=zn.size?zn:null;
 return any?out:null;
}
class JThread{constructor(name){this.frames=[];this.name=name||'main';this.base=0;this.sleep=0;this.dead=false}}
const ARITH='Ljava/lang/ArithmeticException;',NPE='Ljava/lang/NullPointerException;',AIOOBE='Ljava/lang/ArrayIndexOutOfBoundsException;';
const VALUE_CTOR=new Set(['Ljava/lang/String;','Ljava/lang/Integer;','Ljava/lang/Long;','Ljava/lang/Double;','Ljava/lang/Float;','Ljava/lang/Short;','Ljava/lang/Byte;','Ljava/lang/Character;','Ljava/lang/Boolean;']);
const ownUiOf=P=>{if(P.$ownUi===undefined){P.$ownUi=false;for(const dx of P.dex)for(const c of dx.classes())if(c.name=='Landroidx/activity/ComponentActivity;')P.$ownUi=c.sup!='Landroidx/core/app/ComponentActivity;'&&c.sup!='Landroid/app/Activity;'}return P.$ownUi};
class VM{
 constructor(P,host){
  this.P=P;this.host=host;this.C={};this.S={};this.ids=0;this.miss=new Map();this.steps=0;this.cur=null;this.threads=new Set();
  this.SH={};
  // אפליקציה שכיווצה את ספריות העיצוב (R8): השמות הפנימיים שלהן שונו, ולכן רק העותק שבתוך האפליקציה מתאים לה
  this.ownUi=ownUiOf(P);
  const UI=/^L(androidx|com\/google\/android\/material)\//;
  for(const dx of P.dex)for(const c of dx.classes()){if(this.C[c.name]||this.SH[c.name])continue;if(LIB[c.name]&&!DEX_WINS.test(jname(c.name))&&!renamed(c)&&!(this.ownUi&&UI.test(c.name)))this.SH[c.name]=c;else this.C[c.name]=c}
  this.boundary=new Set();
 }
 // מפתח האחסון של שדה באובייקט. כשמחלקה ומחלקת אב שלה מגדירות שדה באותו שם אלה שני שדות נפרדים, ולכן השני מקבל מפתח משלו
 fkey(cls,n,t){let c=this.cls(cls);while(c){const l=c.ifl;let f=null;for(const x of l)if(x.name==n&&(!f||x.type==t))f=x;if(f){if(f.k)return f.k;let i=0;for(const x of l){if(x===f)break;if(x.name==n)i++}let up=false;for(let p=this.cls(c.sup);p&&!up;p=this.cls(p.sup))up=p.ifl.some(x=>x.name==n);return f.k=up||i?n+'@'+c.name+(i||''):n}c=this.cls(c.sup)}return n}
 fref(d,i){const m=d.$fr||(d.$fr=[]);let f=m[i];if(!f||!f.dx&&this.C[f.cls]){f=d.field(i);f.dx=!!this.C[f.cls];f.k=f.dx?this.fkey(f.cls,f.name,f.type):f.name;m[i]=f}return f}
 cls(n){const c=this.C[n];if(c&&!c.ready){c.ready=1;c.lazy()}return c}
 clinit(n){
  const c=this.cls(n);if(!c||c.inited)return;c.inited=1;if(c.sup)this.clinit(c.sup);
  const s=this.S[n]={};c.sf.forEach((f,i)=>{let v=c.sv[i];if(v===undefined)v=DEF(f.type);else if(v&&v.$enum)v=null;else if(v&&v.$type)v=JClass.of(v.$type);s[f.name]=v});
  const m=c.m['<clinit>()V'];if(m)this.callM(m,[]);
 }
 // מחלקה מה-APK שמוסתרת על ידי מימוש שלנו: השדות והמתודות הסטטיות שחסרים במימוש נלקחים ממנה
 shInit(n){const c=this.SH[n];if(!c||c.shDone)return;c.shDone=1;if(!c.ready){c.ready=1;c.lazy()}const s=this.S['SH:'+n]={};c.sf.forEach((f,i)=>{let v=c.sv[i];if(v===undefined)v=DEF(f.type);else if(v&&v.$enum)v=null;else if(v&&v.$type)v=JClass.of(v.$type);s[f.name]=v});const m=c.m['<clinit>()V'];if(m){const L=LIB[n],keep=[];if(L)for(const f of c.sf)if(f.name in L)keep.push([f.name,L[f.name]]);try{this.callM(m,[])}catch(e){}if(L)for(const[k,v]of keep){if(L[k]!==v)s[k]=L[k];L[k]=v}}}
 report(k){this.miss.set(k,(this.miss.get(k)||0)+1);if(this.miss.get(k)==1&&this.host.onMissing)this.host.onMissing(k)}
 thr(d,m){const L=LIB[d]||LIB['Ljava/lang/RuntimeException;'];const e=new L();e.$cn=e.$cn||d;e.$init(m);throw new JT(e)}
 // יצירת אובייקט של האפליקציה. אם הוא יורש ממחלקת מערכת – נוצר גם "בסיס" ממומש ($b)
 mk(n){
  this.clinit(n);const o={$c:this.cls(n),f:{},id:++this.ids};
  let d=n;while(this.C[d]&&!this.boundary.has(d)){this.cls(d);d=this.C[d].sup}
  if(d&&d!='Ljava/lang/Object;'){const L=LIB[d];if(typeof L=='function'){o.$b=new L();o.$b.$app=o}else{o.$b=new Stub(d);o.$b.$app=o;this.report(jname(d)+' (מחלקת בסיס)')}}
  return o;
 }
 mk2(n){
  if(this.C[n])return this.mk(n);
  if(VALUE_CTOR.has(n))return{$val:n};
  const L=LIB[n];if(typeof L=='function')return new L();
  if(n[0]=='['){return[]}
  this.report(jname(n));return new Stub(n);
 }
 // חיפוש מתודה בשרשרת הירושה של האפליקציה (כולל מתודות ברירת מחדל בממשקים)
 findM(c,k){
  for(let x=c;x;x=this.cls(x.sup)){if(this.boundary.has(x.name))break;const m=x.m[k];if(m&&!m.abs)return m}
  for(let x=c;x;x=this.cls(x.sup)){const m=this.findI(x.ifs,k,0);if(m)return m}
 }
 findI(ifs,k,d){if(d>6)return;for(const i of ifs){const c=this.cls(i);if(!c)continue;const m=c.m[k];if(m&&!m.abs&&!m.static&&m.cf)return m;const r=this.findI(c.ifs,k,d+1);if(r)return r}}
 findByName(c,name,n){
  for(let x=c;x;x=this.cls(x.sup)){if(this.boundary.has(x.name))break;for(const k in x.m){const m=x.m[k];if(m.name==name&&!m.static&&!m.abs&&(n<0||m.params.length==n))return m}}
  for(let x=c;x;x=this.cls(x.sup)){const r=this.findIN(x.ifs,name,n,0);if(r)return r}
 }
 findIN(ifs,name,n,d){if(d>6)return;for(const i of ifs){const c=this.cls(i);if(!c)continue;for(const k in c.m){const m=c.m[k];if(m.name==name&&!m.abs&&!m.static&&m.cf&&(n<0||m.params.length==n))return m}const r=this.findIN(c.ifs,name,n,d+1);if(r)return r}}
 // מחלקה→שמות כל העל-מחלקות והממשקים
 isa(d,t){
  if(d==t||t=='Ljava/lang/Object;')return true;
  // מערכים: מערך של int או byte הוא רק מעצמו; מערך של אובייקטים הוא גם מערך של כל סוג-אב שלהם
  if(d[0]=='['){if(t[0]!='[')return t=='Ljava/lang/Cloneable;'||t=='Ljava/io/Serializable;';const a=d.slice(1),b=t.slice(1);return a.length>1&&b.length>1&&this.isa(a,b)}if(t[0]=='[')return false;
  const c=this.cls(d);
  if(c){if(c.sup&&this.isa(c.sup,t))return true;for(const i of c.ifs)if(this.isa(i,t))return true;return false}
  const L=LIB[d],T=LIB[t];
  if(typeof L=='function'&&typeof T=='function')return L===T||L.prototype instanceof T||(L.IFS||[]).includes(t);
  if(typeof L=='function')return(L.IFS||[]).includes(t)||!!(L.prototype.$ifs&&L.prototype.$ifs.includes(t));
  return false;
 }
 typeOf(o){
  if(o==null)return null;if(o.$c)return o.$c.name;if(typeof o=='string')return'Ljava/lang/String;';
  if(typeof o=='number')return'Ljava/lang/Integer;';if(typeof o=='bigint')return'Ljava/lang/Long;';if(typeof o=='boolean')return'Ljava/lang/Boolean;';
  if(Array.isArray(o)||ArrayBuffer.isView(o))return'['+(o.$t||'Ljava/lang/Object;');
  if(o.$stub)return o.$stub;return o.$cn||(o.constructor&&o.constructor.$jn)||'Ljava/lang/Object;';
 }
 inst(o,t){
  if(o==null)return false;if(t=='Ljava/lang/Object;')return true;
  if(typeof o=='bigint')return['Ljava/lang/Long;','Ljava/lang/Number;','Ljava/lang/Comparable;','Ljava/io/Serializable;'].includes(t);
  if(typeof o=='boolean')return['Ljava/lang/Boolean;','Ljava/io/Serializable;','Ljava/lang/Comparable;'].includes(t);
  if(typeof o=='number')return['Ljava/lang/Integer;','Ljava/io/Serializable;','Ljava/lang/Number;','Ljava/lang/Long;','Ljava/lang/Double;','Ljava/lang/Float;','Ljava/lang/Comparable;','Ljava/lang/Short;','Ljava/lang/Byte;','Ljava/lang/Character;','Ljava/lang/Boolean;'].includes(t)&&(t!='Ljava/lang/Integer;'||Number.isInteger(o)||true);
  if(typeof o=='string')return['Ljava/lang/String;','Ljava/lang/CharSequence;','Ljava/lang/Comparable;','Ljava/io/Serializable;'].includes(t);
  if(o.$c)return this.isa(o.$c.name,t);
  if(o.$stub)return o.$stub==t||!LIB[t];
  const T=LIB[t];if(typeof T=='function'&&o instanceof T)return true;
  if(o.$ifs&&o.$ifs.includes(t))return true;
  const ty=this.typeOf(o);return this.isa(ty,t);
 }
 // ---------- קריאות ----------
 // קריאה סינכרונית למתודה (מהממשק / ממחלקות המערכת אל קוד האפליקציה)
 callM(m,args){
  {const hk=hookOf(m);if(hk)return hk(args,null)}
  const th=new JThread(this.cur?this.cur.name:'main');th.sync=true;th.root=this.cur?this.cur.sync?this.cur.root:this.cur:null;
  this.pushFrame(th,m,args);
  const prev=this.cur;this.cur=th;
  try{const st=this.exec(th,4e7);if(st!=='done'){try{window.APX_LOOP=th.frames.slice(-10).map(f=>jname((f.m||f.method||{}).cls?.name||'')+'.'+((f.m||f.method||{}).name)+'@'+f.pc);console.warn('APX לולאה:',window.APX_LOOP.join(' <- '))}catch(e){}throw new Error('האפליקציה לא מגיבה (כנראה לולאה אינסופית ב-'+jname(m.cls.name)+'.'+m.name+')')}return th.result}
  finally{this.cur=prev}
 }
 // קריאה לפי שם על אובייקט (למשל listener.onClick(view)). מחזיר undefined אם אין מתודה כזו
 call(o,name,args=[]){
  if(o==null)return;o=o.$app||o;
  if(o.$c){const m=this.findByName(o.$c,name,args.length);if(m){for(let i=0;i<args.length;i++){const x=args[i];if(x&&x.$app&&x.$app!==x){if(!Object.isFrozen(args))args=args.slice();args[i]=x.$app}}return this.fromJava(m.ret,this.callM(m,[o,...args]))}
   if(o.$b&&typeof o.$b[name]=='function')return o.$b[name](...args);return}
  if(typeof o[name]=='function')return o[name](...args);
 }
 has(o,name){o=o&&(o.$app||o);return!!(o&&o.$c&&this.findByName(o.$c,name,-1))}
 hasOwn(o,name){o=o&&(o.$app||o);if(!o||!o.$c)return false;const m=this.findByName(o.$c,name,-1);return!!m}
 fromJava(t,v){return t=='Z'?!!v:v}
 // הפעלה בטוחה מתוך אירוע של הממשק: חריגות מוצגות כקריסה
 safe(f){try{return f()}catch(e){this.host.crash(e)}finally{this.host.afterEvent&&this.host.afterEvent()}}
 pushFrame(th,m,args){
  if(!m.cf&&!m.code){const nm=String(m.cls&&m.cls.name||m.cls||'').replace(/^L|;$/g,'').split('/').join('.')+'.'+m.name;this.report('native: '+nm);if(this.nativeLibs&&this.nativeLibs.length)host.log('W','apx','פונקציית native '+nm+' (מתוך '+this.nativeLibs.join(', ')+') לא זמינה בדפדפן');this.thr('Ljava/lang/UnsatisfiedLinkError;','No implementation found for '+nm+' (native code)')}
  if(!m.code)m.code=m.d.code(m.cf);
  const c=m.code;if(c.fc===undefined){c.fc=floatConsts(m);nullConsts(m)}if(c.zk===undefined)c.zk=zeroKinds(m);
  const r=new Array(c.regs).fill(0);let k=c.regs-c.ins,ai=0;
  if(!m.static)r[k++]=args[ai++];for(const p of m.params){r[k++]=args[ai++];if(p=='J'||p=='D')k++}
  if(th.frames.length>2500)this.thr('Ljava/lang/StackOverflowError;','stack');
  th.frames.push({m,c,r,pc:0,exc:null});
 }
 // הפעלת חוט רקע (Thread.start, Executor וכו')
 spawn(fn,name){
  const th=new JThread(name||'Thread-'+(++this.ids));th.fn=fn;this.threads.add(th);
  const step=()=>{
   if(th.dead||this.stopped||th.running)return;th.running=true;try{step1()}finally{th.running=false}};th.step=step;
  const step1=()=>{
   if(!th.frames.length&&th.fn){const f=th.fn;th.fn=null;const prev=this.cur;this.cur=th;try{const r=f(th);if(r===false){this.cur=prev;th.dead=true;this.threads.delete(th);return}}catch(e){this.cur=prev;th.dead=true;this.threads.delete(th);if(th.onErr&&th.onErr(e))return;this.host.crash(e,th);return}this.cur=prev}
   if(!th.frames.length){th.dead=true;this.threads.delete(th);return}
   const prev=this.cur;this.cur=th;let st;
   try{st=this.exec(th,3e5)}catch(e){th.dead=true;this.threads.delete(th);this.cur=prev;if(th.onErr&&th.onErr(e))return;this.host.crash(e,th);return}
   this.cur=prev;this.host.afterEvent&&this.host.afterEvent();
   if(st==='done'){th.dead=true;this.threads.delete(th);th.onDone&&th.onDone(th.result);return}
   const ms=th.sleep;th.sleep=0;th.wakeAt=ms?performance.now()+ms:0;th.timer=setTimeout(step,ms||0);
  };
  th.timer=setTimeout(step,0);return th;
 }
 // הכנת חוט שיריץ מתודה מסוימת (ללא הרצה סינכרונית)
 threadCall(th,o,name){o=o.$app||o;if(!o.$c)return false;const m=this.findByName(o.$c,name,0);if(!m)return false;this.pushFrame(th,m,[o]);return true}
 sleep(ms){const th=this.cur;if(th&&!th.sync){th.sleep=Math.max(0,ms|0);th.yieldReq=true}}
 // המתנה עד שתנאי מתקיים (תור ריק וכד'): הפקודה עצמה מורצת שוב אחרי הפסקה קצרה. מחזיר false אם אי אפשר לחכות או שהזמן עבר
 block(ms){const th=this.cur;if(!th||th.sync)return false;const now=performance.now();if(th.until==null)th.until=now+ms;const l=th.until-now;if(l<=0){th.until=null;return false}th.sleep=Math.max(1,Math.min(l,40));th.yieldReq=true;th.again=true;return true}
 unblock(){if(this.cur)this.cur.until=null}
 stop(){this.stopped=true;for(const t of this.threads){t.dead=true;clearTimeout(t.timer)}this.threads.clear()}
 // ---------- קריאה ממקום כלשהו בקוד ----------
 invoke(kind,mr,a,th){
  const key=mr.name+mr.proto.sig;let m;
  if(kind==4){ // static
   if(this.C[mr.cls]){this.clinit(mr.cls);m=this.findM(this.cls(mr.cls),key);if(!m){const c=this.cls(mr.cls);for(let x=c;x&&!m;x=this.cls(x.sup))m=x.m[key]&&x.m[key].cf?x.m[key]:null}if(m){const hk=hookOf(m);if(hk)return hk(a,th);this.pushFrame(th,m,a);return PUSH}}
   {const L=LIB[mr.cls];if(!(L&&typeof L[mr.name]=="function")){const sc=this.SH[mr.cls];if(sc){if(!sc.ready){sc.ready=1;sc.lazy()}const sm=sc.m[key];if(sm&&(sm.cf||sc.$fill)){this.shInit(mr.cls);const hk=hookOf(sm);if(hk)return hk(a,th);this.pushFrame(th,sm,a);return PUSH}}}}
   return this.libStatic(mr,a);
  }
  const o=a[0];
  if(o==null)this.thr(NPE,'Attempt to invoke method \''+jname(mr.cls)+'.'+mr.name+'()\' on a null object reference');
  if(o.$c){
   m=kind==2||kind==3?this.findM(this.cls(mr.cls),key):this.findM(o.$c,key);
   if(!m&&(kind==2||kind==3)&&this.C[mr.cls]&&!this.boundary.has(mr.cls)){/* מתודה בסיסית במחלקה של המערכת */}
   if(m){const hk=hookOf(m);if(hk)return hk(a,th);this.pushFrame(th,m,a);return PUSH}
   if(o.$b)return this.libCall(mr,o.$b,a);
   return this.objM(o,mr,a.slice(1));
  }
  return this.libCall(mr,o,a);
 }
 marshal(mr,a,skip){
  const ps=mr.proto.params;
  for(let i=0;i<ps.length;i++){const j=i+skip,p=ps[i],x=a[j];
   if(p=='Z')a[j]=!!x;else if(p=='C')a[j]=String.fromCharCode(x);
   else if((p=='F'||p=='D')&&TOSTR.has(mr.name)&&typeof x=='number'&&(mr.name=='toString'||/String|Print|Writer|Editable/.test(mr.cls))){a[j]=p=='F'?fltStr(x):dblStr(x)}
   else if(p=='F'&&Number.isInteger(x)&&Math.abs(x)>=0x800000){const f=i2f(x);if(isFinite(f)&&Math.abs(f)>1e-6&&Math.abs(f)<1e7)a[j]=f}
   else if(typeof x=='bigint'&&!LONG_OK.test(mr.cls))a[j]=Number(x);
   else if(p=='D'&&Number.isInteger(x)&&Math.abs(x)>=2**52){const f=l2d(x);if(isFinite(f)&&Math.abs(f)>1e-9&&Math.abs(f)<1e12)a[j]=f}
   else if(x&&x.$b&&p[0]=='L')a[j]=x.$b;}
  return a;
 }
 ret(mr,v){
  const t=mr.proto.ret;
  if(t=='V')return undefined;
  if(t=='Z')return v?1:0;
  if(t=='C')return typeof v=='string'?v.charCodeAt(0)||0:v|0;
  if('BSIJFD'.includes(t))return typeof v=='number'?v:typeof v=='bigint'?(t=='J'?LN(v):Number(BigInt.asIntN(32,v))):typeof v=='boolean'?+v:v==null?0:+v||0;
  if(v===undefined)return null;
  if(v&&v.$app)return v.$app;
  return v;
 }
 libStatic(mr,a){
  const L=LIB[mr.cls],n=mr.name;
  this.marshal(mr,a,0);
  if(L&&typeof L[n]=='function')return this.ret(mr,L[n](...a));
  // מחלקה של האפליקציה שיורשת מתודה סטטית ממחלקת מערכת
  let c=this.cls(mr.cls);while(c){const B=LIB[c.sup];if(B&&typeof B[n]=='function')return this.ret(mr,B[n](...a));c=this.cls(c.sup)}
  this.report(jname(mr.cls)+'.'+n+'()');
  return this.ret(mr,this.dflt(mr.proto.ret));
 }
 dflt(t){
  if(t=='V')return;if('ZBSCIJFD'.includes(t))return 0;
  if(t=='Ljava/lang/String;'||t=='Ljava/lang/CharSequence;')return null;
  if(t=='Ljava/util/List;'||t=='Ljava/util/Collection;'||t=='Ljava/util/ArrayList;')return new(LIB['Ljava/util/ArrayList;'])();
  if(t=='Ljava/util/Map;')return new(LIB['Ljava/util/HashMap;'])();
  if(t=='Ljava/util/Set;')return new(LIB['Ljava/util/HashSet;'])();
  if(t[0]=='[')return[];
  const L=LIB[t];if(L&&L.DEFAULT)return L.DEFAULT();if(typeof L=='function'&&!L.ABSTRACT){try{const x=new L();x.$init&&x.$init();return x}catch(e){}}
  return new Stub(t);
 }
 libCall(mr,o,a){
  const n=mr.name,self=a[0];
  this.marshal(mr,a,1);a=a.slice(1);
  if(typeof o=='string'){const f=Str[n];if(!f){this.report('String.'+n+'()');return this.ret(mr,this.dflt(mr.proto.ret))}return this.ret(mr,f(o,...a))}
  if(typeof o=='bigint'){const f=LONGM[n];if(!f){this.report('Long.'+n+'()');return this.ret(mr,this.dflt(mr.proto.ret))}return this.ret(mr,f(o,...a))}
  if(typeof o=='number'||typeof o=='boolean'){const f=Num[n];if(!f){this.report('Number.'+n+'()');return this.ret(mr,0)}return this.ret(mr,f(+o,...a))}
  if(Array.isArray(o)||ArrayBuffer.isView(o)){if(n=='clone'){const c=o.slice();c.$t=o.$t;return c}return this.objM(o,mr,a)}
  if(o.$val){ // new String(...) / new Integer(...) – הערך נקבע בבנאי
   if(n=='<init>'){o.$v=valueCtor(o.$val,mr,a);return}
  }
  if(o.$stub){if(n!='<init>'&&this.$fill){const r=FILL.virtual(mr,o,a);if(r!==FILL.NO)return r}if(n!='<init>')this.report(jname(o.$stub)+'.'+n+'()');return this.ret(mr,n=='<init>'?undefined:o[n]&&typeof o[n]=='function'?o[n](...a):this.dflt(mr.proto.ret))}
  const fn=n=='<init>'?o.$init:o[n];
  if(typeof fn=='function'&&(n!='toString'||fn!==Object.prototype.toString)){return this.ret(mr,fn.apply(o,a))}
  if(n=='<init>')return;
  const r=this.objM(o,mr,a,true);if(r!==NOPE)return r;
  if(this.$fill){const r=FILL.virtual(mr,o,a);if(r!==FILL.NO)return r}
  this.report(jname(this.typeOf(o)||mr.cls)+'.'+n+'()');
  return this.ret(mr,this.dflt(mr.proto.ret));
 }
 objM(o,mr,a,soft){
  const n=mr.name;
  if(n=='equals')return+(o===a[0]||(o!=null&&a[0]!=null&&o.$b!=null&&o.$b===a[0]));
  if(n=='hashCode')return o.id||(o.id=++this.ids);
  if(n=='toString')return o.$c?jname(o.$c.name)+'@'+(o.id||0).toString(16):Array.isArray(o)?'['+(o.$t||'')+'@'+(o.id||(o.id=++this.ids)).toString(16):String(o);
  if(n=='getClass')return JClass.of(this.typeOf(o));
  if(n=='<init>')return;
  if(n=='wait'){const n=a&&a.length?Number(a[0]):0;if(this.cur&&!this.cur.sync)this.sleep(n>0?Math.min(n,30):30);else{const g=this.sig||0;this.pump(()=>(this.sig||0)!=g,n>0?Math.min(n,3000):3000)}return}
  if(n=='notify'||n=='notifyAll'){this.sig=(this.sig||0)+1;return}
  if(n=='finalize')return;
  if(n=='clone'){
   // עותק של אובייקט מערכת (ArrayList, HashMap...): גם האוסף הפנימי מועתק, כדי ששינוי באחד לא ישפיע על השני
   const lib=b=>{const c=Object.assign(Object.create(Object.getPrototypeOf(b)),b);delete c.id;for(const k of Object.keys(c)){const v=c[k];if(k[0]=='$')continue;
    if(Array.isArray(v)){c[k]=v.slice();if(v.$t)c[k].$t=v.$t}else if(v instanceof Map)c[k]=new Map([...v].map(([x,y])=>[x,Array.isArray(y)?y.slice():y]));else if(v instanceof Set)c[k]=new Set(v);else if((k=='_h'||k=='h')&&v)c[k]=lib(v)}return c};
   const ap=o.$c?o:o.$app;if(ap&&ap.$c){const c={$c:ap.$c,f:{...ap.f},id:++this.ids};if(ap.$b){c.$b=lib(ap.$b);c.$b.$app=c}return c}
   if(o&&typeof o=='object'&&typeof o.$init=='function')return lib(o)}
  if(n=='ordinal'&&o.f&&'$ordinal'in o.f)return o.f.$ordinal;
  if(soft)return NOPE;
  this.report(jname(this.typeOf(o)||mr.cls)+'.'+n+'()');
  return this.ret(mr,this.dflt(mr.proto.ret));
 }
 bin(i,a,b){
  if(i<11)switch(i){case 0:return a+b|0;case 1:return a-b|0;case 2:return Math.imul(a,b);case 3:if(!b)this.thr(ARITH,'divide by zero');return a/b|0;case 4:if(!b)this.thr(ARITH,'divide by zero');return a%b|0;case 5:return a&b;case 6:return a|b;case 7:return a^b;case 8:return a<<b;case 9:return a>>b;default:return a>>>b|0}
  if(i<22){i-=11;const num=typeof a=='number'&&typeof b=='number';
   switch(i){
    case 0:if(num){const r=a+b;if(Number.isSafeInteger(r))return r}return LN(LB(a)+LB(b));
    case 1:if(num){const r=a-b;if(Number.isSafeInteger(r))return r}return LN(LB(a)-LB(b));
    case 2:if(num){const r=a*b;if(Number.isSafeInteger(r))return r}return LN(LB(a)*LB(b));
    case 3:if(b==0)this.thr(ARITH,'divide by zero');return num?Math.trunc(a/b):LN(LB(a)/LB(b));
    case 4:if(b==0)this.thr(ARITH,'divide by zero');return num?a%b:LN(LB(a)%LB(b));
    case 5:return LN(LB(a)&LB(b));case 6:return LN(LB(a)|LB(b));case 7:return LN(LB(a)^LB(b));
    case 8:return LN(LB(a)<<BigInt(Number(b)&63));case 9:return LN(LB(a)>>BigInt(Number(b)&63));default:return LN(BigInt.asUintN(64,LB(a))>>BigInt(Number(b)&63))}}
  const f=i<27?Math.fround:x=>x;i=(i-22)%5;return f([a+b,a-b,a*b,a/b,a%b][i]);
 }
 catchAt(c,pc,e){for(const t of c.tr)if(pc>=t.s&&pc<t.s+t.n)for(const[ty,ad]of t.h)if(ty==null||this.inst(e,ty))return ad;return-1}
 sref(cls,name){
  for(let n=cls;n;){const c=this.cls(n);if(!c)break;this.clinit(n);if(this.S[n]&&name in this.S[n])return this.S[n];
   for(const i of c.ifs){this.clinit(i);if(this.S[i]&&name in this.S[i])return this.S[i]}n=c.sup;
   if(n&&!this.C[n]){cls=n;break}}
  const L=LIB[cls];if(L&&name in L)return L;
  const sc=this.SH[cls];if(sc){if(!sc.ready){sc.ready=1;sc.lazy()}if(sc.sf.some(f=>f.name==name)){this.shInit(cls);return this.S["SH:"+cls]}}
  return null;
 }
 // ---------- לולאת ההרצה ----------
 exec(th,budget){
  let f=th.frames[th.frames.length-1],r=f.r,I=f.c.insns,pc=f.pc,d=f.m.d,fc=f.c.fc;
  const L32=o=>I[o]|(I[o+1]<<16);
  for(;;){
   try{
    while(--budget>0){
     const w=I[pc],op=w&255,A=(w>>8)&15,B=w>>12,AA=w>>8;
     switch(op){
      case 0:pc+=isz(I,pc);break;
      case 1:case 4:case 7:r[A]=r[B];pc++;break;
      case 2:case 5:case 8:r[AA]=r[I[pc+1]];pc+=2;break;
      case 3:case 6:case 9:r[I[pc+1]]=r[I[pc+2]];pc+=3;break;
      case 10:case 11:case 12:r[AA]=th.ret;pc++;break;
      case 13:r[AA]=f.exc;pc++;break;
      case 14:case 15:case 16:case 17:{
       let v=op==14?undefined:r[AA];if(op==17&&v===0&&f.c.zn&&f.c.zn.get(pc)&&f.c.zn.get(pc).has(AA))v=null;th.frames.pop();
       if(th.frames.length<=th.base){th.result=v;return'done'}
       f=th.frames[th.frames.length-1];r=f.r;I=f.c.insns;pc=f.pc+3;d=f.m.d;fc=f.c.fc;th.ret=v;break}
      case 0x12:{let v=B<<28>>28;if(fc&&fc[pc]){if(fc[pc]==1)v=i2f(v);else if(fc[pc]==3&&v===0)v=null}r[A]=v;pc++;break}
      case 0x13:{let v=S16(I[pc+1]);if(fc&&fc[pc]){if(fc[pc]==1)v=i2f(v);else if(fc[pc]==3&&v===0)v=null}r[AA]=v;pc+=2;break}
      case 0x14:{let v=L32(pc+1);if(fc&&fc[pc]==1)v=i2f(v);else if(fc&&fc[pc]==3&&v===0)v=null;r[AA]=v;pc+=3;break}
      case 0x15:{let v=I[pc+1]<<16;if(fc&&fc[pc]==1)v=i2f(v);else if(fc&&fc[pc]==3&&v===0)v=null;r[AA]=v;pc+=2;break}
      case 0x16:{let v=S16(I[pc+1]);if(fc&&fc[pc]==2)v=l2d(v);r[AA]=v;pc+=2;break}
      case 0x17:{let v=L32(pc+1);if(fc&&fc[pc]==2)v=l2d(v);r[AA]=v;pc+=3;break}
      case 0x18:{const big=BigInt.asIntN(64,BigInt(L32(pc+1)>>>0)|(BigInt(L32(pc+3))<<32n));let v;if(fc&&fc[pc]==2){_cv.setBigInt64(0,big);v=_cv.getFloat64(0)}else v=LN(big);r[AA]=v;pc+=5;break}
      case 0x19:{let v;if(fc&&fc[pc]==2){_cv.setBigInt64(0,BigInt(S16(I[pc+1]))<<48n);v=_cv.getFloat64(0)}else v=LN(BigInt(S16(I[pc+1]))<<48n);r[AA]=v;pc+=2;break}
      case 0x1a:r[AA]=d.str(I[pc+1]);pc+=2;break;
      case 0x1b:r[AA]=d.str(L32(pc+1)>>>0);pc+=3;break;
      case 0x1c:r[AA]=JClass.of(d.type(I[pc+1]));pc+=2;break;
      case 0x1d:case 0x1e:pc++;break;
      case 0x1f:pc+=2;break;
      case 0x20:r[A]=this.inst(r[B],d.type(I[pc+1]))?1:0;pc+=2;break;
      case 0x21:if(r[B]==null)this.thr(NPE,'Attempt to get length of null array');r[A]=r[B].length;pc++;break;
      case 0x22:{const t=d.type(I[pc+1]);r[AA]=this.mk2(t);pc+=2;break}
      case 0x23:{const t=d.type(I[pc+1]),n=Number(r[B]??0)|0;if(n<0)this.thr('Ljava/lang/NegativeArraySizeException;',''+n);const a=new Array(n).fill(DEF(t.slice(1)));a.$t=t.slice(1);r[A]=a;pc+=2;break}
      case 0x24:case 0x25:{const rg=op==0x25,n=rg?AA:B,cr=I[pc+2];const a=Array.from({length:n},(_,i)=>r[rg?cr+i:[cr&15,(cr>>4)&15,(cr>>8)&15,cr>>12,A][i]]);a.$t=d.type(I[pc+1]).slice(1);th.ret=a;pc+=3;break}
      case 0x26:{const q=pc+L32(pc+1),ww=I[q+1],n=L32(q+2),dv=new DataView(I.buffer),a=r[AA],t=a.$t;
       for(let i=0;i<n;i++){const o=(q+4)*2+i*ww;a[i]=ww==1?dv.getInt8(o):ww==2?(t=='C'?dv.getUint16(o,true):dv.getInt16(o,true)):ww==4?(t=='F'?dv.getFloat32(o,true):dv.getInt32(o,true)):(t=='D'?dv.getFloat64(o,true):Number(dv.getBigInt64(o,true)))}
       pc+=3;break}
      case 0x27:{const x=r[AA];if(x==null||x===0)this.thr(NPE,'throw null');throw new JT(x)}
      case 0x28:pc+=(w>>8)<<24>>24;break;
      case 0x29:pc+=S16(I[pc+1]);break;
      case 0x2a:pc+=L32(pc+1);break;
      case 0x2b:case 0x2c:{const q=pc+L32(pc+1),n=I[q+1],v=r[AA];let t=3;
       if(op==0x2b){const i=v-L32(q+2);if(i>=0&&i<n)t=L32(q+4+2*i)}else for(let i=0;i<n;i++)if(L32(q+2+2*i)==v){t=L32(q+2+2*n+2*i);break}
       pc+=t;break}
      case 0x2d:case 0x2e:case 0x2f:case 0x30:case 0x31:{const a=r[I[pc+1]&255],b=r[I[pc+1]>>8];r[AA]=a>b?1:a<b?-1:a==b?0:(op&1?-1:1);pc+=2;break}
      case 0x32:{const a=r[A],b=r[B];pc+=(a===b||(a==null&&(b==null||b===0))||(a===0&&b==null))?S16(I[pc+1]):2;break}
      case 0x33:{const a=r[A],b=r[B];pc+=(a===b||(a==null&&(b==null||b===0))||(a===0&&b==null))?2:S16(I[pc+1]);break}
      case 0x34:pc+=r[A]<r[B]?S16(I[pc+1]):2;break;
      case 0x35:pc+=r[A]>=r[B]?S16(I[pc+1]):2;break;
      case 0x36:pc+=r[A]>r[B]?S16(I[pc+1]):2;break;
      case 0x37:pc+=r[A]<=r[B]?S16(I[pc+1]):2;break;
      case 0x38:{const x=r[AA],k=f.c.zk&&f.c.zk[pc];pc+=(k==1?x==null:(x===0||x==null||x===false))?S16(I[pc+1]):2;break}
      case 0x39:{const x=r[AA],k=f.c.zk&&f.c.zk[pc];pc+=(k==1?x==null:(x===0||x==null||x===false))?2:S16(I[pc+1]);break}
      case 0x3a:pc+=r[AA]<0?S16(I[pc+1]):2;break;
      case 0x3b:pc+=r[AA]>=0?S16(I[pc+1]):2;break;
      case 0x3c:pc+=r[AA]>0?S16(I[pc+1]):2;break;
      case 0x3d:pc+=r[AA]<=0?S16(I[pc+1]):2;break;
      default:
       if(op>=0x44&&op<=0x51){const a=r[I[pc+1]&255],i=r[I[pc+1]>>8]??0;if(a==null)this.thr(NPE,'Attempt to read from null array');if(i<0||i>=a.length)this.thr(AIOOBE,'length='+a.length+'; index='+i);
        if(op<0x4b){const v=a[i];r[AA]=v===undefined?(op==0x46?null:0):v}else a[i]=op==0x4d&&r[AA]===0&&f.c.zn&&f.c.zn.get(pc)&&f.c.zn.get(pc).has(AA)?null:r[AA];pc+=2;break}
       if(op>=0x52&&op<=0x5f){const fd=this.fref(d,I[pc+1]),o=r[B];if(o==null)this.thr(NPE,'Attempt to read from field \''+fd.name+'\' on a null object reference');
        if(op<0x59){let v;if(o.$c){v=o.f[fd.k];if(v===undefined&&o.$b&&!this.C[fd.cls])v=o.$b[fd.name]}else v=o[fd.name];
         if(v===undefined)v=DEF(fd.type);else if(typeof v=='boolean')v=+v;else if(v&&v.$app)v=v.$app;r[A]=v}
        else{let v=r[A];if(op==0x5b&&v===0&&f.c.zn&&f.c.zn.get(pc)&&f.c.zn.get(pc).has(A))v=null;if(o.$c){if(this.C[fd.cls]||!o.$b||!(fd.name in o.$b))o.f[fd.k]=v;else o.$b[fd.name]=fd.type=='Z'?!!v:v}else o[fd.name]=fd.type=='Z'?!!v:(v&&v.$b?v.$b:v);if(!o.$c&&o.$changed)o.$changed(fd.name)}
        pc+=2;break}
       if(op>=0x60&&op<=0x6d){const fd=d.field(I[pc+1]),s=this.sref(fd.cls,fd.name);
        if(op<0x67){let v;if(s){v=s[fd.name];if(v&&v.$app)v=v.$app;if(typeof v=='boolean')v=+v}else{this.report(jname(fd.cls)+'.'+fd.name);v=DEF(fd.type)}r[AA]=v===undefined?DEF(fd.type):v}
        else{if(op==0x69&&r[AA]===0&&f.c.zn&&f.c.zn.get(pc)&&f.c.zn.get(pc).has(AA))r[AA]=null;if(s)s[fd.name]=r[AA];else{const c=this.cls(fd.cls);if(c){this.clinit(fd.cls);(this.S[fd.cls]||(this.S[fd.cls]={}))[fd.name]=r[AA]}}}
        pc+=2;break}
       if(op>=0x6e&&op<=0x78&&op!=0x73){
        const rg=op>=0x74,kind=op-(rg?0x74:0x6e),mr=d.method(I[pc+1]),cr=I[pc+2];
        const cnt=rg?AA:B,a=[];
        // קבוע null שמגיע לפרמטר מסוג אובייקט: מעבירים null אמיתי ולא 0
        const zs=f.c.zn&&f.c.zn.get(pc),rv=(rr,p)=>{const v=r[rr];return v===0&&zs&&(p[0]=='L'||p[0]=='[')&&zs.has(rr)?null:v};
        if(rg){let j=cr;if(kind!=3)a.push(r[j++]);for(const p of mr.proto.params){a.push(rv(j,p));j++;if(p=='J'||p=='D')j++}}
        else{const rs=[cr&15,(cr>>4)&15,(cr>>8)&15,cr>>12,A];let j=0;if(kind!=3)a.push(r[rs[j++]]);for(const p of mr.proto.params){a.push(rv(rs[j],p));j++;if(p=='J'||p=='D')j++}}
        f.pc=pc;
        const res=this.invoke(kind+1,mr,a,th);
        if(res===PUSH){f=th.frames[th.frames.length-1];r=f.r;I=f.c.insns;pc=0;d=f.m.d;fc=f.c.fc;break}
        // new String(...)/new Integer(...): להחליף את ה"מציין מקום" בערך האמיתי
        if(mr.name=='<init>'&&a[0]&&a[0].$val){const ph=a[0],v=ph.$v;for(let i=0;i<r.length;i++)if(r[i]===ph)r[i]=v}
        th.ret=res;pc+=3;
        if(th.yieldReq){th.yieldReq=false;if(th.again){th.again=false;pc-=3}f.pc=pc;return'yield'}
        break}
       if(op>=0x7b&&op<=0x8f){r[A]=U1[op-0x7b](r[B]);pc++;break}
       if(op>=0x90&&op<=0xaf){r[AA]=this.bin(op-0x90,r[I[pc+1]&255],r[I[pc+1]>>8]);pc+=2;break}
       if(op>=0xb0&&op<=0xcf){r[A]=this.bin(op-0xb0,r[A],r[B]);pc++;break}
       if(op>=0xd0&&op<=0xd7){const l=S16(I[pc+1]),i=op-0xd0;r[A]=i==1?this.bin(1,l,r[B]):this.bin(i,r[B],l);pc+=2;break}
       if(op>=0xd8&&op<=0xe2){const l=I[pc+1]>>8<<24>>24,x=r[I[pc+1]&255],i=op-0xd8;r[AA]=i==1?this.bin(1,l,x):this.bin(i>8?i:i,x,l);pc+=2;break}
       if(op==0xfe||op==0xff){r[AA]=null;pc+=2;break}
       throw new Error('פקודה לא נתמכת: 0x'+op.toString(16)+' ב-'+jname(f.m.cls.name)+'.'+f.m.name);
     }
    }
    f.pc=pc;return'budget';
   }catch(e){
    let je=e;
    if(!(e instanceof JT)){
     if(e instanceof RangeError&&/call stack/i.test(e.message)){const L=LIB['Ljava/lang/StackOverflowError;'];const x=new L();x.$init('stack size');je=new JT(x)}
     else{if(e&&e.fatal)throw e;const L=LIB['Ljava/lang/RuntimeException;'],x=new L();x.$init((e&&e.message)||String(e));x.$js=e;x.$cn='Ljava/lang/RuntimeException;';je=new JT(x)}
    }
    if(!je.trace){const ob=je.o&&(je.o.$b||je.o);je.trace=ob&&ob.$tr||th.frames.slice().reverse().map(x=>jname(x.m.cls.name)+'.'+x.m.name);if(ob&&!ob.$tr)try{ob.$tr=je.trace}catch(x){}}
    for(;;){
     const h=this.catchAt(f.c,pc,je.o);
     if(h>=0){pc=h;f.exc=je.o;break}
     th.frames.pop();
     if(th.frames.length<=th.base)throw je;
     f=th.frames[th.frames.length-1];r=f.r;I=f.c.insns;pc=f.pc;d=f.m.d;fc=f.c.fc;
    }
   }
  }
 }
}
const NOPE={};
// אובייקט "ריק" למחלקת מערכת שלא מומשה: כל קריאה מחזירה ערך ברירת מחדל ומדווחת
class Stub{constructor(n){this.$stub=n;this.$cn=n}toString(){return jname(this.$stub)+'@stub'}}
class JClass{
 constructor(d){this.d=d;this.$cn='Ljava/lang/Class;'}
 static of(d){return JClass.c[d]||(JClass.c[d]=new JClass(d))}
 getName(){return jname(this.d)}
 getSimpleName(){const n=jname(this.d);return n.slice(Math.max(n.lastIndexOf('.'),n.lastIndexOf('$'))+1)}
 getCanonicalName(){return jname(this.d).replace(/\$/g,'.')}
 toString(){return'class '+jname(this.d)}
 hashCode(){let h=0;for(const c of this.d)h=Math.imul(h,31)+c.charCodeAt(0)|0;return h}
 equals(o){return this===o}
 isInstance(o){return vm.inst(o,this.d)}
 getPackage(){const n=jname(this.d);return{getName:()=>n.slice(0,n.lastIndexOf('.'))}}
 desiredAssertionStatus(){return false}
 getClassLoader(){return null}
 isAssignableFrom(c){if(c==null)vm.thr(NPE,"isAssignableFrom(null)");return vm.isa(c.d,this.d)}
 newInstance(){const o=vm.mk2(this.d);vm.callInit(o);return o}
 getEnumConstants(){const c=vm.cls(this.d);if(!c)return[];vm.clinit(this.d);const s=vm.S[this.d];return Object.values(s).filter(x=>x&&x.$c&&x.$c.name==this.d)}
 getComponentType(){return this.d[0]=='['?JClass.of(this.d.slice(1)):null}
 isArray(){return this.d[0]=='['}
 getModifiers(){const c=vm.cls(this.d);return c?c.acc:1}
}
JClass.c={};
LIB['Ljava/lang/Class;']=JClass;
VM.prototype.callInit=function(o,args=[]){const oo=o.$app||o;if(oo.$c){const m=this.findByName(oo.$c,'<init>',args.length);if(m)return this.callM(m,[oo,...args])}else if(oo.$init)oo.$init(...args)};
function valueCtor(t,mr,a){
 const s=mr.proto.sig;
 if(t=='Ljava/lang/String;'){
  if(!a.length)return'';const x=a[0];
  if(typeof x=='string')return x;
  if(Array.isArray(x)||ArrayBuffer.isView(x)){
   if(x.$t=='C'||s.startsWith('([C')){const off=a.length>=3&&typeof a[1]=='number'?a[1]:0,len=a.length>=3&&typeof a[2]=='number'?a[2]:x.length;let r='';for(let i=off;i<off+len;i++)r+=String.fromCharCode(x[i]);return r}
   if(s.startsWith('([I')){return String.fromCodePoint(...x.slice(a[1]||0,(a[1]||0)+(a[2]??x.length)))}
   const off=typeof a[1]=='number'?a[1]:0,len=typeof a[2]=='number'?a[2]:x.length;
   const cs=a.find(y=>typeof y=='string')||'utf-8';const b=Uint8Array.from(x.slice(off,off+len),v=>v&255);
   try{return new TextDecoder(/^(utf-?8|)$/i.test(cs)?'utf-8':cs).decode(b)}catch(e){return new TextDecoder().decode(b)}
  }
  if(x&&typeof x.toString=='function')return x.toString();
  return String(x);
 }
 const x=a[0];
 if(t=='Ljava/lang/Boolean;')return typeof x=='string'?+(x.toLowerCase()=='true'):+!!x;
 if(t=='Ljava/lang/Character;')return x;
 if(typeof x=='string')return t=='Ljava/lang/Integer;'||t=='Ljava/lang/Long;'||t=='Ljava/lang/Short;'||t=='Ljava/lang/Byte;'?parseInt(x,10):parseFloat(x);
 return x;
}
if(typeof module!='undefined')module.exports={VM,LIB,def,JT,Stub,JClass,jname,desc,DEF,i2f,f2i,l2d,d2l};
