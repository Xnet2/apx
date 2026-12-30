// XmlResourceParser (XmlPullParser) על ה-XML המקומפל של ה-APK, FragmentFactory ו-SavedStateRegistry.
// נדרש ל-Jetpack Navigation (קריאת navGraph), להעדפות (Preferences) ולספריות שקוראות XML בעצמן.
const XP={START_DOCUMENT:0,END_DOCUMENT:1,START_TAG:2,END_TAG:3,TEXT:4,FEATURE_PROCESS_NAMESPACES:'http://xmlpull.org/v1/doc/features.html#process-namespaces',NO_NAMESPACE:''};
class XmlParserL extends JObject{
 constructor(root){super();this.ev=[];this.i=-1;this.$ifs=['Lorg/xmlpull/v1/XmlPullParser;','Landroid/content/res/XmlResourceParser;','Landroid/util/AttributeSet;'];
  if(root){const walk=(e,d)=>{this.ev.push({t:2,e,d});if(e.text&&e.text.trim())this.ev.push({t:4,e,d,text:e.text});for(const k of e.kids)walk(k,d+1);this.ev.push({t:3,e,d})};walk(root,1)}
  this.ev.unshift({t:0,d:0});this.ev.push({t:1,d:0});this.i=0}
 cur(){return this.ev[this.i]}el(){const c=this.cur();return c&&c.e}
 get $xml(){const e=this.el();if(!e)return null;if(!e.$xa)e.$xa=new XAttrs(e);return e.$xa}
 next(){if(this.i<this.ev.length-1)this.i++;return this.cur().t}nextToken(){return this.next()}
 nextTag(){let t=this.next();while(t==4)t=this.next();return t}nextText(){const c=this.cur();let s='';if(this.ev[this.i+1]&&this.ev[this.i+1].t==4){this.i++;s=this.cur().text}if(this.ev[this.i+1]&&this.ev[this.i+1].t==3)this.i++;return s}
 getEventType(){return this.cur().t}getName(){const e=this.el();return e&&this.cur().t!=4?e.tag:null}getDepth(){const c=this.cur();return c.t==3?c.d:c.d}getText(){const c=this.cur();return c.t==4?c.text:null}isWhitespace(){return false}isEmptyElementTag(){const e=this.el();return!!e&&!e.kids.length}
 keys(){const e=this.el();return e?Object.keys(e.attrs):[]}
 getAttributeCount(){return this.cur().t==2?this.keys().length:-1}getAttributeName(i){return this.keys()[i]??null}getAttributeNamespace(i){return''}getAttributePrefix(){return null}getAttributeType(){return'CDATA'}isAttributeDefault(){return false}
 tv(k){const e=this.el();return e?e.attrs[k]:null}
 getAttributeValue(a,b){const k=typeof a=='number'?this.keys()[a]:b;const t=this.tv(k);if(!t)return null;if(t.t==1)return'@'+(t.d>>>0);return RS.str(t)}
 getAttributeNameResource(i){const t=this.tv(this.keys()[i]);return t&&t.rid||0}
 getAttributeResourceValue(a,b,c){const k=typeof a=='number'?this.keys()[a]:b,d=typeof a=='number'?b:c;const t=this.tv(k);return t&&t.t==1?t.d:d}
 getAttributeIntValue(a,b,c){const k=typeof a=='number'?this.keys()[a]:b,d=typeof a=='number'?b:c;const t=this.tv(k);return t?RS.int(t,d):d}
 getAttributeUnsignedIntValue(a,b,c){return this.getAttributeIntValue(a,b,c)}
 getAttributeBooleanValue(a,b,c){const k=typeof a=='number'?this.keys()[a]:b,d=typeof a=='number'?b:c;const t=this.tv(k);return t?RS.bool(t,d):d}
 getAttributeFloatValue(a,b,c){const k=typeof a=='number'?this.keys()[a]:b,d=typeof a=='number'?b:c;const t=this.tv(k);return t?+RS.int(t,d):d}
 getAttributeListValue(){return 0}getIdAttribute(){return this.getAttributeValue(null,'id')}getClassAttribute(){return this.getAttributeValue(null,'class')}getIdAttributeResourceValue(d){return this.getAttributeResourceValue(null,'id',d)}getStyleAttribute(){const t=this.tv('style');return t&&t.t==1?t.d:0}
 getPositionDescription(){const e=this.el();return'Binary XML '+(e?'<'+e.tag+'>':'')}getLineNumber(){return this.i}getColumnNumber(){return 0}getNamespace(){return''}getPrefix(){return null}getNamespaceCount(){return 0}
 require(t,ns,n){if(t!=this.getEventType()||(n!=null&&n!=this.getName()))vm.thr('Lorg/xmlpull/v1/XmlPullParserException;','expected '+t+' '+n)}
 setInput(){}setFeature(){}getFeature(){return false}close(){}defineEntityReplacementText(){}getInputEncoding(){return'utf-8'}
}
Object.assign(XmlParserL,XP);
def(['org.xmlpull.v1.XmlPullParser','android.content.res.XmlResourceParser'],XmlParserL);
def('org.xmlpull.v1.XmlPullParserException',class extends LIB['Ljava/lang/Exception;']{});
// Resources.getXml / getLayout מחזירים פרסר אמיתי
ResourcesL.prototype.getXml=function(id){const v=RS.val({t:1,d:id});const x=v&&v.t==3?host.P.xml(v.s):null;if(!x)resNF(id);const p=new XmlParserL(x);p.$xmlRoot=x;return p};
ResourcesL.prototype.getLayout=ResourcesL.prototype.getXml;ResourcesL.prototype.getAnimation=ResourcesL.prototype.getXml;
LIB['Landroid/util/Xml;'].asAttributeSet=p=>p;
LIB['Landroid/util/Xml;'].newPullParser=()=>new XmlParserL(null);
// inflate() מקבל גם פרסר (LayoutInflater.inflate(XmlPullParser, ...))
{const oi=InflaterL.prototype.inflate;InflaterL.prototype.inflate=function(id,root,attach){if(id&&id.$xmlRoot)return inflate(id.$xmlRoot,root,attach===undefined?!!root:attach,this.c);return oi.call(this,id,root,attach)}}
// FragmentFactory
const FRAG_FACTORY={$cn:'Landroidx/fragment/app/FragmentFactory;',instantiate:(cl,name)=>{const o=vm.mk2(desc(txt(name)));vm.callInit(o);return o.$app||o}};
def('androidx.fragment.app.FragmentFactory',Object.assign(class extends JObject{instantiate(cl,n){return FRAG_FACTORY.instantiate(cl,n)}},{loadFragmentClass:(cl,n)=>JClass.of(desc(txt(n))),isFragmentClass:()=>true}));
FragMgr.prototype.getFragmentFactory=function(){return this.ff||FRAG_FACTORY};FragMgr.prototype.setFragmentFactory=function(f){this.ff=f};
FragMgr.prototype.getPrimaryNavigationFragment=function(){const f=this.primary||this.frags[0];return f?f.$J:null};
FragTx.prototype.setPrimaryNavigationFragment=function(f){this.fm.primary=f&&(f.$b||f);return this};
// SavedStateRegistry (Activity ו-Fragment)
const mkSSR=()=>{const prov=new Map();return{$cn:'Landroidx/savedstate/SavedStateRegistry;',registerSavedStateProvider(k,p){prov.set(k,p)},unregisterSavedStateProvider(k){prov.delete(k)},consumeRestoredStateForKey(){return null},isRestored(){return true},getSavedStateProvider(k){return prov.get(k)||null},runOnNextRecreation(){}}};
ActivityL.prototype.getSavedStateRegistry=function(){return this.ssr||(this.ssr=mkSSR())};
FragmentL.prototype.getSavedStateRegistry=function(){return this.ssr||(this.ssr=mkSSR())};
def('androidx.savedstate.SavedStateRegistry',{DEFAULT:mkSSR});
FragmentL.prototype.getDefaultViewModelProviderFactory=function(){return{$builtin:true}};
// CreationExtras אמיתי (MutableCreationExtras מתוך ה-APK) עם המפתחות ש-SavedStateHandle ו-AndroidViewModel צריכים
function mkExtras(owner){const ME='Landroidx/lifecycle/viewmodel/MutableCreationExtras;';if(!vm.cls(ME))return{$cn:'Landroidx/lifecycle/viewmodel/CreationExtras;',get:()=>null};const ex=vm.mk(ME);vm.callInit(ex);
 const put=(cn,fld,v)=>{try{const c=vm.cls(cn);if(!c||v==null)return;vm.clinit(cn);const k=vm.S[cn]&&vm.S[cn][fld];if(k!=null)vm.call(ex,'set',[k,v])}catch(e){}};
 const J=owner&&(owner.$J||owner);put('Landroidx/lifecycle/SavedStateHandleSupport;','SAVED_STATE_REGISTRY_OWNER_KEY',J);put('Landroidx/lifecycle/SavedStateHandleSupport;','VIEW_MODEL_STORE_OWNER_KEY',J);
 if(owner&&owner.args)put('Landroidx/lifecycle/SavedStateHandleSupport;','DEFAULT_ARGS_KEY',owner.args);return ex}
FragmentL.prototype.getDefaultViewModelCreationExtras=function(){return mkExtras(this)};
ActivityL.prototype.getDefaultViewModelCreationExtras=function(){return mkExtras(this)};
ResourcesL.prototype.obtainAttributes=function(set,attrs){return THEME.obtainStyledAttributes(set,attrs)};ResourcesL.prototype.obtainTypedArray=ResourcesL.prototype.obtainTypedArray;
TypedArr.prototype.getValue=function(i,tv){if(tv&&tv.f)tv=tv.f;const t=this.v[i];if(!t)return false;const r=RS.val(t)||t;tv.type=r.t=='bag'?1:r.t;tv.data=r.d|0;tv.resourceId=t.t==1?t.d:0;tv.string=r.t==3?r.s:null;return true};
TypedArr.prototype.peekValue=function(i){const tv=new(LIB['Landroid/util/TypedValue;'])();tv.$init();return this.getValue(i,tv)?tv:null};
FragMgr.prototype.addFragmentOnAttachListener=function(l){(this.attachLs||(this.attachLs=[])).push(l)};FragMgr.prototype.removeFragmentOnAttachListener=function(){};
FragMgr.prototype.setFragmentResultListener=function(k,o,l){(this.rl||(this.rl={}))[k]=l};FragMgr.prototype.registerFragmentLifecycleCallbacks=function(){};FragMgr.prototype.getBackStackEntryAt=function(i){const b=this.back[i];return{getName:()=>b&&b.name,getId:()=>i}};
class SSRL extends JObject{constructor(){super();Object.assign(this,mkSSR())}}
def('androidx.savedstate.SavedStateRegistry',SSRL);
