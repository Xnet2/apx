// פענוח XML בינארי של אנדרואיד (AndroidManifest, layouts) וטבלת המשאבים resources.arsc
function strPool(v,u,o){
 const n=v.getUint32(o+8,true),fl=v.getUint32(o+16,true),ss=v.getUint32(o+20,true),utf8=fl&0x100,out=new Array(n),td8=new TextDecoder('utf-8'),td16=new TextDecoder('utf-16le');
 for(let i=0;i<n;i++){
  let p=o+ss+v.getUint32(o+(v.getUint16(o+2,true))+i*4,true);
  if(utf8){let l=u[p++];if(l&128)p++;l=u[p++];if(l&128)l=((l&127)<<8)|u[p++];out[i]=td8.decode(u.subarray(p,p+l))}
  else{let l=v.getUint16(p,true);p+=2;if(l&0x8000){l=((l&0x7fff)<<16)|v.getUint16(p,true);p+=2}out[i]=td16.decode(u.subarray(p,p+l*2))}
 }
 return out;
}
// מזהי מאפיינים נפוצים של אנדרואיד (לקבצים מוסתרים שבהם שם המאפיין נמחק)
const ANDROID_ATTR={0x01010000:'theme',0x01010001:'label',0x01010002:'icon',0x01010003:'name',0x0101000f:'versionCode',0x0101021b:'versionCode',0x0101021c:'versionName',0x010100d0:'id',0x010100d4:'background',0x010100f4:'layout_width',0x010100f5:'layout_height',0x0101014f:'text',0x01010095:'textSize',0x01010098:'textColor',0x010100af:'gravity',0x010100b3:'layout_gravity',0x010100c4:'orientation',0x01010119:'src',0x0101020c:'minSdkVersion',0x01010270:'targetSdkVersion',0x010100d5:'padding',0x010100f6:'layout_margin',0x01010181:'layout_weight',0x01010150:'hint',0x0101026f:'onClick'};
function parseAXML(buf){
 const v=new DataView(buf),u=new Uint8Array(buf);let pool=[],ids=[],root=null;const st=[];
 let p=v.getUint16(2,true);
 while(p+8<=u.length){
  const t=v.getUint16(p,true),hs=v.getUint16(p+2,true),sz=v.getUint32(p+4,true);if(sz<8)break;
  if(t==0x0001)pool=strPool(v,u,p);
  else if(t==0x0180){for(let i=hs;i<sz;i+=4)ids.push(v.getUint32(p+i,true))}
  else if(t==0x0102){
   const ni=v.getUint32(p+20,true),as=v.getUint16(p+24,true),az=v.getUint16(p+26,true),ac=v.getUint16(p+28,true),attrs={};
   for(let i=0;i<ac;i++){
    const a=p+16+as+i*az,nsI=v.getInt32(a,true),nmI=v.getUint32(a+4,true),raw=v.getInt32(a+8,true),dt=u[a+15],d=v.getUint32(a+16,true);
    let nm=pool[nmI]||'';const rid=ids[nmI];if(!nm&&rid)nm=ANDROID_ATTR[rid]||('0x'+rid.toString(16));
    const tv=dt==3?{t:3,s:pool[d]??(raw>=0?pool[raw]:'')}:{t:dt,d,s:raw>=0?pool[raw]:undefined};tv.rid=rid;
    attrs[nm]=tv;
   }
   const el={tag:pool[ni],attrs,kids:[],text:''};
   if(st.length)st[st.length-1].kids.push(el);else root=el;st.push(el);
  }
  else if(t==0x0103)st.pop();
  else if(t==0x0104&&st.length)st[st.length-1].text+=pool[v.getUint32(p+16,true)]||'';
  p+=sz;
 }
 return root;
}
const DIMU=['px','dp','sp','pt','in','mm'],RADIX=[1/256,1/32768,1/8388608,1/2147483648];
const cplx=d=>(d&0xffffff00)*RADIX[(d>>4)&3];
const f32=d=>{const b=new DataView(new ArrayBuffer(4));b.setUint32(0,d);return b.getFloat32(0)};
// צבעים ומחרוזות נפוצים של המערכת (android:color/..., android:string/...)
const SYS={0x0106000b:{t:0x1c,d:0xffffffff},0x0106000c:{t:0x1c,d:0xff000000},0x0106000d:{t:0x1c,d:0},0x01060000:{t:0x1c,d:0xff4c4c4c},
 0x0104000a:{t:3,s:'אישור'},0x01040000:{t:3,s:'ביטול'},0x01040013:{t:3,s:'כן'},0x01040009:{t:3,s:'לא'}};
class Res{
 constructor(buf){
  this.e={};this.names={};this.byName={};this.pkg='';this.themeMap={};this.rtl=false;
  if(buf)this.add(buf);
 }
 add(buf){
  const v=new DataView(buf),u=new Uint8Array(buf);let p=v.getUint16(2,true),gp=[];
  while(p+8<=u.length){
   const t=v.getUint16(p,true),sz=v.getUint32(p+4,true);if(sz<8)break;
   if(t==1)gp=strPool(v,u,p);else if(t==0x200)this.pkgChunk(v,u,p,gp);
   p+=sz;
  }
 }
 pkgChunk(v,u,o,gp){
  const id=v.getUint32(o+8,true),hs=v.getUint16(o+2,true),end=o+v.getUint32(o+4,true);
  let nm='';for(let i=0;i<128;i++){const c=v.getUint16(o+12+i*2,true);if(!c)break;nm+=String.fromCharCode(c)}
  if(id==0x7f)this.pkg=nm;
  const ts=strPool(v,u,o+v.getUint32(o+268,true)),ks=strPool(v,u,o+v.getUint32(o+276,true)),tio=hs>=288?v.getUint32(o+284,true):0;
  const tvOf=(a)=>{const dt=u[a+3],d=v.getUint32(a+4,true);return dt==3?{t:3,s:gp[d]}:{t:dt,d}};
  for(let p=o+hs;p+8<=end;){
   const t=v.getUint16(p,true),chs=v.getUint16(p+2,true),sz=v.getUint32(p+4,true);if(sz<8)break;
   if(t==0x201){
    const tid=u[p+8],fl=u[p+9],n=v.getUint32(p+12,true),es=v.getUint32(p+16,true),cfg=this.cfg(v,p+20),tname=ts[tid-1-tio];
    const ent=(idx,off)=>{
     const a=p+es+off,ef=v.getUint16(a+2,true),rid=(id<<24)|(tid<<16)|idx;let key,val;
     if(ef&8){key=ks[v.getUint16(a,true)];val={t:ef>>8,d:v.getUint32(a+4,true)};if(val.t==3)val={t:3,s:gp[val.d]}}
     else{key=ks[v.getUint32(a+4,true)];
      if(ef&1){const par=v.getUint32(a+8,true),cnt=v.getUint32(a+12,true),bag={};let q=a+16;for(let i=0;i<cnt;i++){bag[v.getUint32(q,true)]=tvOf(q+4);q+=12}val={t:'bag',parent:par,bag}}
      else val=tvOf(a+8)}
     const r=rid>>>0;(this.e[r]||(this.e[r]=[])).push({cfg,val});
     if(!this.names[r]){this.names[r]=tname+'/'+key;this.byName[tname+'/'+key]=r}
    };
    if(fl&1){for(let i=0;i<n;i++)ent(v.getUint16(p+chs+i*4,true),v.getUint16(p+chs+i*4+2,true)*4)}
    else for(let i=0;i<n;i++){
     const off=fl&2?v.getUint16(p+chs+i*2,true):v.getUint32(p+chs+i*4,true);
     if(fl&2?off!=0xffff:off!=0xffffffff)ent(i,fl&2?off*4:off)}
   }
   p+=sz;
  }
 }
 cfg(v,o){
  const n=v.getUint32(o,true),g16=k=>k+2<=n?v.getUint16(o+k,true):0,g8=k=>k<n?v.getUint8(o+k):0;
  const lang=g8(8)?String.fromCharCode(g8(8),g8(9)):'';
  return{mcc:g16(4),lang,orient:g8(12),dens:g16(14),sdk:g16(24),layout:g8(28),ui:g8(29),sw:g16(30),w:g16(32),h:g16(34),kb:g8(16),nav:g8(17),touch:g8(13)};
 }
 score(c){
  if(c.lang&&c.lang!='iw'&&c.lang!='he')return-1;
  if((c.ui&0x30)==0x20||(c.ui&15)>1)return-1;
  if(c.orient==2||c.sw>400||c.w>420||c.h>900||c.sdk>34||(c.layout&15)>2||c.mcc||c.kb||c.nav||c.touch)return-1;
  if((c.layout&0xc0)==0x80&&!this.rtl)return-1;
  let s=c.lang?1000:0;s+=c.sdk;if(c.sw||c.w||c.h)s+=5;if((c.layout&0xc0)==0x80)s+=10;
  if(c.dens&&c.dens<0xfffe)s+=60-Math.abs(c.dens-480)/16;
  return s;
 }
 entry(id){
  const l=this.e[id>>>0];if(!l)return null;let b=null,bs=-2;
  for(const x of l){const s=this.score(x.cfg);if(s>bs){bs=s;b=x}}
  return b&&b.val;
 }
 id(type,name){return this.byName[type+'/'+name]||0}
 name(id){return this.names[id>>>0]||null}
 // פתרון ערך: הפניות (@) ומאפייני ערכת נושא (?) עד לערך הסופי
 val(tv,depth=0){
  if(!tv||depth>12)return null;
  if(tv.t==1||tv.t==7){if(!tv.d)return null;if(SYS[tv.d])return SYS[tv.d];const e=this.entry(tv.d);if(!e)return null;if(e.t=='bag')return{t:'bag',id:tv.d,v:e};return this.val(e,depth+1)}
  if(tv.t==2){const x=this.themeMap[tv.d];return x?this.val(x,depth+1):null}
  return tv;
 }
 str(tv){
  const x=this.val(tv);if(!x)return tv&&tv.s!==undefined&&tv.t!=1&&tv.t!=2?tv.s:null;
  switch(x.t){case 3:return x.s;case 0x10:return String(x.d|0);case 0x11:return'0x'+x.d.toString(16);case 0x12:return x.d?'true':'false';
   case 4:return String(f32(x.d));case 5:return cplx(x.d)+DIMU[x.d&15];case 'bag':return this.plural(x);
   default:if(x.t>=0x1c&&x.t<=0x1f)return this.color(x);return x.s??null}
 }
 plural(x){const b=x.v.bag;for(const k of[0x01000005,0x01000004,0x01000006])if(b[k])return this.str(b[k]);const f=Object.values(b)[0];return f?this.str(f):''}
 strId(id){return this.str({t:1,d:id})}
 int(tv,def=0){const x=this.val(tv);if(!x)return def;if(x.t==3)return parseInt(x.s)||def;if(x.t==4)return f32(x.d);if(x.t==5)return cplx(x.d);return x.d|0}
 bool(tv,def=false){const x=this.val(tv);if(!x)return def;if(x.t==3)return x.s=='true';return!!x.d}
 // מידה בפיקסלים של CSS (dp = px בטלפון הווירטואלי)
 dim(tv){
  const x=this.val(tv);if(!x)return null;
  if(x.t==5){const n=cplx(x.d),un=x.d&15;return un==0?n/2.5:un==3?n*1.33:un==4?n*160:un==5?n*6.3:n}
  if(x.t==0x10)return x.d|0;
  if(x.t==3){const m=/^(-?[\d.]+)(dp|dip|sp|px|pt)?$/.exec(x.s);return m?+m[1]:null}
  return null;
 }
 argb(d){d>>>=0;return'rgba('+((d>>16)&255)+','+((d>>8)&255)+','+(d&255)+','+(((d>>>24)&255)/255).toFixed(3)+')'}
 color(tv){
  const x=this.val(tv);if(!x)return null;
  if(x.t>=0x1c&&x.t<=0x1f)return this.argb(x.d);
  if(x.t==0x10||x.t==0x11)return this.argb(x.d);
  if(x.t==3){if(x.s[0]=='#')return x.s;if(/\.xml$/.test(x.s)&&this.xml){const r=this.xml(x.s);if(r&&r.tag=='selector'){const it=r.kids.find(k=>!Object.keys(k.attrs).some(a=>a.startsWith('state_')))||r.kids[0];
   if(it){let c=this.color(it.attrs.color);const al=it.attrs.alpha||it.attrs.lStar;if(c&&it.attrs.alpha){const a=this.int(it.attrs.alpha,1);c=c.replace(/[\d.]+\)$/,m=>(parseFloat(m)*a).toFixed(3)+')')}return c}}}}
  return null;
 }
 colorInt(tv){const c=this.color(tv);if(!c)return 0;const m=/rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(c);if(m)return((Math.round(m[4]*255)<<24)|(m[1]<<16)|(m[2]<<8)|+m[3])|0;return parseColor(c)}
 // ערכת נושא: איסוף כל הערכים של סגנון כולל ההורים שלו
 bagAll(id,out={},d=0){
  if(!id||d>20)return out;const e=this.entry(id);if(!e||e.t!='bag')return out;
  let par=e.parent;
  if(!par){const n=this.name(id);if(n){const i=n.lastIndexOf('.');if(i>0)par=this.id('style',n.slice(n.indexOf('/')+1,i))}}
  this.bagAll(par,out,d+1);Object.assign(out,e.bag);return out;
 }
 setTheme(id){this.themeMap=this.bagAll(id);this.themeId=id}
 themeAttr(name){
  for(const k in this.themeMap){const n=this.name(+k);if(n=='attr/'+name)return this.themeMap[k]}
  const sys={colorPrimary:0x01010433,colorAccent:0x01010435,colorPrimaryDark:0x01010434,windowBackground:0x01010054,textColorPrimary:0x01010036,statusBarColor:0x01010451,windowNoTitle:0x01010056,windowActionBar:0x010102cd}[name];
  return sys?this.themeMap[sys]:null;
 }
}
function parseColor(s){
 if(typeof s!='string')return 0;
 if(s[0]=='#'){let h=s.slice(1);if(h.length==3)h='f'+h;if(h.length==4)h=h.split('').map(c=>c+c).join('');if(h.length==6)h='ff'+h;return parseInt(h,16)|0}
 const named={red:0xffff0000,blue:0xff0000ff,green:0xff00ff00,black:0xff000000,white:0xffffffff,gray:0xff888888,grey:0xff888888,yellow:0xffffff00,cyan:0xff00ffff,magenta:0xffff00ff,transparent:0};
 return(named[s.toLowerCase()]??0)|0;
}
const colorCss=c=>{c>>>=0;return'rgba('+((c>>16)&255)+','+((c>>8)&255)+','+(c&255)+','+(((c>>>24)&255)/255).toFixed(3)+')'};
if(typeof module!='undefined')module.exports={parseAXML,Res,parseColor,colorCss,strPool};
