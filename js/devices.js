// חומרה דרך הדפדפן: מצלמה (getUserMedia) ובלוטות' (Web Bluetooth, רק BLE)
// ---------- מצלמה ----------
const CAM={
 // פותח חלון מצלמה בתוך הטלפון. מחזיר {bytes,canvas} או null אם בוטל
 photo(){
  return new Promise(res=>{
   const bg=document.createElement('div');bg.className='dlglayer camL';
   bg.innerHTML='<div class="cam"><video playsinline autoplay muted></video><div class="camMsg">פותח את המצלמה…</div><div class="camBar"><button data-a="x">ביטול</button><button data-a="shot" class="shot" title="צילום" aria-label="צילום"></button><button data-a="flip" title="החלפת מצלמה" aria-label="החלפת מצלמה">⟲</button></div><button data-a="file" class="camFile">או בחירת תמונה מהמחשב</button></div>';
   $('#dlgs').append(bg);
   const v=bg.querySelector('video'),msg=bg.querySelector('.camMsg');let stream=null,facing='environment',done=false;
   const stop=()=>{if(stream)stream.getTracks().forEach(t=>t.stop());stream=null};
   const finish=r=>{if(done)return;done=true;stop();bg.remove();res(r)};
   const start=async()=>{stop();try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:facing,width:{ideal:1280},height:{ideal:960}},audio:false});v.srcObject=stream;msg.textContent=''}
    catch(e){msg.textContent=e.name=='NotAllowedError'?'הדפדפן לא קיבל הרשאה למצלמה. אפשר לאשר בסמל המנעול שליד הכתובת, או לבחור תמונה מהמחשב.':e.name=='NotFoundError'||e.name=='OverconstrainedError'?'לא נמצאה מצלמה במחשב. אפשר לבחור תמונה מהמחשב.':'אין גישה למצלמה: '+e.message}};
   if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)msg.textContent='הדפדפן הזה לא מאפשר גישה למצלמה. אפשר לבחור תמונה מהמחשב.';else start();
   const fromCanvas=c=>c.toBlob(b=>b.arrayBuffer().then(ab=>finish({bytes:new Uint8Array(ab),canvas:c})),'image/jpeg',.9);
   bg.onclick=e=>{const a=e.target.dataset.a;if(!a)return;e.stopPropagation();
    if(a=='x')finish(null);
    else if(a=='flip'){facing=facing=='user'?'environment':'user';start()}
    else if(a=='shot'){if(!v.videoWidth)return;const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0);fromCanvas(c)}
    else if(a=='file'){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.onchange=()=>{const f=inp.files[0];if(!f)return;const img=new Image();img.onload=()=>{const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);fromCanvas(c)};img.src=URL.createObjectURL(f)};inp.click()}};
  });
 },
 // תמונה מוקטנת כ-Bitmap (מה שאנדרואיד מחזיר ב-extra בשם "data")
 thumb(c,max=320){const k=Math.min(1,max/Math.max(c.width,c.height));const b=Bitmap.create(c.width*k,c.height*k);b.cv.getContext('2d').drawImage(c,0,0,b.w,b.h);return b},
 full(c){const b=Bitmap.create(c.width,c.height);b.cv.getContext('2d').drawImage(c,0,0);return b},
};
// כתיבת קובץ לכתובת שהאפליקציה נתנה (EXTRA_OUTPUT / TakePicture)
function writeUri(u,bytes){
 if(!u)return;const s=u.s||txt(u);
 if(/^file:|^\//.test(s)){const p=VFS.norm(s);VFS.mkdirs(p.slice(0,p.lastIndexOf('/')));VFS.write(p,bytes)}
 else{host.picked.set(s,bytes);VFS.blobs.set(s,URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'})))}
}
{const oExt=host.externalIntent.bind(host);
 host.externalIntent=function(i,rc,from,frag,cb){
  const res=(c,d)=>{if(cb)cb(c,d);else AM.externalResult(from,frag,rc,c,d)};
  const a=i.action;
  if(a=='android.media.action.IMAGE_CAPTURE'||a=='android.media.action.STILL_IMAGE_CAMERA'||a=='android.media.action.IMAGE_CAPTURE_SECURE'){
   CAM.photo().then(r=>{if(!r){res(0,null);return}const out=i.ex.get('output');const ri=new IntentL();ri.$init();
    if(out){writeUri(out,r.bytes);ri.data=out}else ri.putExtra('data',CAM.thumb(r.canvas));res(-1,ri)});return true}
  if(a=='android.bluetooth.adapter.action.REQUEST_ENABLE'||a=='android.bluetooth.adapter.action.REQUEST_DISCOVERABLE'){res(-1,null);return true}
  if(a=='android.settings.BLUETOOTH_SETTINGS'){host.toast('הגדרות הבלוטות׳ של המחשב לא נפתחות מכאן');return true}
  return oExt(i,rc,from,frag,cb)}}
{const oLC=AM.launchContract.bind(AM);
 AM.launchContract=function(l,input){
  const n=l.c&&(l.c.$b||l.c).$contract,cb=v=>setTimeout(()=>vm.safe(()=>vm.call(l.cb,'onActivityResult',[v])),0);
  if(n=='TakePicture'){CAM.photo().then(r=>{if(r)writeUri(input,r.bytes);cb(!!r)});return}
  if(n=='TakePicturePreview'){CAM.photo().then(r=>cb(r?CAM.thumb(r.canvas,640):null));return}
  return oLC(l,input)}}
// תמונה מקובץ שנשמר (file://) או מתמונה שצולמה
{const oSet=ImageViewL.prototype.setImageURI;
 ImageViewL.prototype.setImageURI=function(u){const s=u?u.toString():'';
  if(/^file:|^\//.test(s)){const b=VFS.read(s.replace(/^file:\/\//,''));if(b){const d=new UrlDrawable();d.$init(URL.createObjectURL(new Blob([b])),-1,-1);this.setImageDrawable(d);return}}
  return oSet.call(this,u)}}
// ---------- בלוטות' (BLE בלבד) ----------
const CLASSIC_MSG='בלוטות׳ קלאסי (חיבור Socket, שמע, מקלדות) לא זמין לאתרים. הדפדפן תומך רק ב-Bluetooth Low Energy.';
const uuidStr=u=>u==null?null:String(u.s||u.toString&&u.toString()||u).toLowerCase();
const uuidObj=s=>LIB['Ljava/util/UUID;'].fromString(s);
const jbytes=dv=>{const a=[];for(let i=0;i<dv.byteLength;i++)a.push(dv.getInt8(i));a.$t='B';return a};
const BT={
 devs:new Map(),extra:new Set(),
 avail(){return!!(navigator.bluetooth&&navigator.bluetooth.requestDevice)},
 // מזהי שירותים שהאפליקציה מכירה: הדפדפן מאפשר גישה רק לשירותים שהוצהרו מראש
 appUuids(){if(this.uu)return this.uu;const s=new Set(),re=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  for(const d of host.P.dex)for(let i=0;i<d.n[0];i++){const t=d.str(i);if(t.length==36&&re.test(t))s.add(t.toLowerCase())}return this.uu=[...s]},
 addr(id){let h=0x811c9dc5;for(const c of String(id)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}let h2=h^0x5bd1e995;const b=[0x02];for(let i=0;i<5;i++){b.push(((i<3?h:h2)>>>(i*8))&255)}return b.map(x=>x.toString(16).padStart(2,'0')).join(':').toUpperCase()},
 wrap(d){const a=this.addr(d.id);let w=this.devs.get(a);if(!w){w=new BtDevice();w.d=d;w.a=a;this.devs.set(a,w)}else w.d=d;return w},
 // בחירת מכשיר: הדפדפן מציג חלון בחירה משלו. חייב לקרות מיד אחרי לחיצה של המשתמש
 choose(ok,fail){
  if(!this.avail()){host.toast('הדפדפן הזה לא תומך בבלוטות׳. צריך Chrome או Edge במחשב.');fail&&fail();return}
  const go=()=>{const opt=[...new Set([...this.appUuids(),...this.extra,'battery_service','device_information','generic_access','heart_rate'])];
   navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:opt}).then(d=>ok(this.wrap(d))).catch(e=>{if(e.name!='NotFoundError')host.log('W','Bluetooth',e.message);fail&&fail(e)})};
  if(navigator.userActivation&&!navigator.userActivation.isActive)host.snack('האפליקציה מחפשת מכשיר בלוטות׳','חיפוש',go,-2);else go()},
};
class BtDevice extends JObject{
 getName(){return this.d&&this.d.name||null}getAlias(){return this.getName()}getAddress(){return this.a}getBondState(){return 10}getType(){return 2}getUuids(){return null}getBluetoothClass(){return null}fetchUuidsWithSdp(){return false}createBond(){return false}removeBond(){return false}setPin(){return false}
 connectGatt(ctx,auto,cb){const g=new BtGatt();g.dev=this;g.cb=cb;g.svcs=[];setTimeout(()=>g.connect(),0);return g}
 createRfcommSocketToServiceRecord(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)}createInsecureRfcommSocketToServiceRecord(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)}createL2capChannel(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)}
 equals(o){return o&&o.a==this.a}hashCode(){return Str.hashCode(this.a)}toString(){return this.a}
}
Object.assign(BtDevice,{BOND_NONE:10,BOND_BONDING:11,BOND_BONDED:12,DEVICE_TYPE_LE:2,DEVICE_TYPE_CLASSIC:1,DEVICE_TYPE_DUAL:3,DEVICE_TYPE_UNKNOWN:0,TRANSPORT_LE:2,TRANSPORT_AUTO:0,TRANSPORT_BREDR:1,PHY_LE_1M:1,PHY_LE_2M:2,ACTION_FOUND:'android.bluetooth.device.action.FOUND',ACTION_ACL_CONNECTED:'android.bluetooth.device.action.ACL_CONNECTED',ACTION_ACL_DISCONNECTED:'android.bluetooth.device.action.ACL_DISCONNECTED',ACTION_BOND_STATE_CHANGED:'android.bluetooth.device.action.BOND_STATE_CHANGED',EXTRA_DEVICE:'android.bluetooth.device.extra.DEVICE',EXTRA_RSSI:'android.bluetooth.device.extra.RSSI',EXTRA_NAME:'android.bluetooth.device.extra.NAME',EXTRA_BOND_STATE:'android.bluetooth.device.extra.BOND_STATE'});
def('android.bluetooth.BluetoothDevice',BtDevice);
class BtGatt extends JObject{
 fire(n,a3,a4){vm.safe(()=>{const o=this.cb&&(this.cb.$app||this.cb);if(a4&&o&&o.$c&&vm.findByName(o.$c,n,a4.length))vm.call(o,n,a4);else vm.call(this.cb,n,a3)})}
 connect(){const g=this.dev.d&&this.dev.d.gatt;if(!g){this.fire('onConnectionStateChange',[this,133,0]);return false}
  g.connect().then(s=>{this.server=s;if(!this.dev.lst){this.dev.lst=true;this.dev.d.addEventListener('gattserverdisconnected',()=>this.fire('onConnectionStateChange',[this,0,0]))}this.fire('onConnectionStateChange',[this,0,2])})
   .catch(e=>{host.log('W','Bluetooth','החיבור נכשל: '+e.message);this.fire('onConnectionStateChange',[this,133,0])});return true}
 discoverServices(){(async()=>{try{const ps=await this.server.getPrimaryServices();this.svcs=[];
   for(const p of ps){const s=new BtService();s.p=p;s.uuid=p.uuid;s.chars=[];
    try{for(const c of await p.getCharacteristics()){const ch=new BtChar();ch.c=c;ch.uuid=c.uuid;ch.svc=s;ch.descs=[];ch.val=null;ch.wtype=c.properties.write?2:1;try{for(const d of await c.getDescriptors()){const ds=new BtDesc();ds.d=d;ds.uuid=d.uuid;ds.ch=ch;ch.descs.push(ds)}}catch(e){}s.chars.push(ch)}}catch(e){}
    this.svcs.push(s)}
   this.fire('onServicesDiscovered',[this,0])}catch(e){host.log('W','Bluetooth','חיפוש שירותים נכשל: '+e.message);this.fire('onServicesDiscovered',[this,129])}})();return true}
 getServices(){return listOf(this.svcs.slice())}getService(u){const s=uuidStr(u);return this.svcs.find(x=>x.uuid==s)||null}getDevice(){return this.dev}
 readCharacteristic(ch){ch=ch.$b||ch;ch.c.readValue().then(v=>{ch.val=jbytes(v);this.fire('onCharacteristicRead',[this,ch,0],[this,ch,ch.val,0])}).catch(e=>{host.log('W','Bluetooth',e.message);this.fire('onCharacteristicRead',[this,ch,257],[this,ch,[],257])});return true}
 writeCharacteristic(ch,val,type){ch=ch.$b||ch;const isNew=val!==undefined;const u8=Uint8Array.from((isNew?val:ch.val)||[],x=>x&255);const t=isNew?type:ch.wtype;
  const c=ch.c,p=t==1&&c.writeValueWithoutResponse?c.writeValueWithoutResponse(u8):c.writeValueWithResponse?c.writeValueWithResponse(u8):c.writeValue(u8);
  p.then(()=>this.fire('onCharacteristicWrite',[this,ch,0])).catch(e=>{host.log('W','Bluetooth',e.message);this.fire('onCharacteristicWrite',[this,ch,257])});return isNew?0:true}
 setCharacteristicNotification(ch,en){ch=ch.$b||ch;const c=ch.c;
  if(en){if(!ch.lst){ch.lst=e=>{ch.val=jbytes(e.target.value);this.fire('onCharacteristicChanged',[this,ch],[this,ch,ch.val])};c.addEventListener('characteristicvaluechanged',ch.lst)}c.startNotifications().catch(e=>host.log('W','Bluetooth',e.message))}
  else c.stopNotifications().catch(()=>{});return true}
 readDescriptor(d){d=d.$b||d;d.d.readValue().then(v=>{d.val=jbytes(v);this.fire('onDescriptorRead',[this,d,0],[this,d,0,d.val])}).catch(()=>this.fire('onDescriptorRead',[this,d,257],[this,d,257,[]]));return true}
 writeDescriptor(d,val){d=d.$b||d;const isNew=val!==undefined;const v=isNew?val:d.val;
  // כתיבה ל-CCCD (0x2902) היא הדרך של אנדרואיד להפעיל התראות; בדפדפן זה startNotifications
  if(/^00002902-/.test(d.uuid)){const on=v&&(v[0]&3);this.setCharacteristicNotification(d.ch,!!on);setTimeout(()=>this.fire('onDescriptorWrite',[this,d,0]),30);return isNew?0:true}
  d.d.writeValue(Uint8Array.from(v||[],x=>x&255)).then(()=>this.fire('onDescriptorWrite',[this,d,0])).catch(()=>this.fire('onDescriptorWrite',[this,d,257]));return isNew?0:true}
 requestMtu(m){setTimeout(()=>this.fire('onMtuChanged',[this,Math.min(m,517),0]),10);return true}readRemoteRssi(){setTimeout(()=>this.fire('onReadRemoteRssi',[this,-60,0]),10);return true}
 requestConnectionPriority(){return true}setPreferredPhy(){}readPhy(){}beginReliableWrite(){return true}executeReliableWrite(){return true}abortReliableWrite(){}refresh(){return true}
 disconnect(){try{this.dev.d.gatt.disconnect()}catch(e){}}close(){}
 getConnectedDevices(){return listOf([])}getConnectionState(){return this.server&&this.server.connected?2:0}
}
Object.assign(BtGatt,{GATT_SUCCESS:0,GATT_FAILURE:257,GATT_READ_NOT_PERMITTED:2,GATT_WRITE_NOT_PERMITTED:3,GATT_INSUFFICIENT_AUTHENTICATION:5,GATT_REQUEST_NOT_SUPPORTED:6,GATT_INVALID_OFFSET:7,GATT_INVALID_ATTRIBUTE_LENGTH:13,GATT_CONNECTION_CONGESTED:143,CONNECTION_PRIORITY_BALANCED:0,CONNECTION_PRIORITY_HIGH:1,CONNECTION_PRIORITY_LOW_POWER:2,STATE_CONNECTED:2,STATE_DISCONNECTED:0,STATE_CONNECTING:1,STATE_DISCONNECTING:3});
def('android.bluetooth.BluetoothGatt',BtGatt);
class BtService extends JObject{getUuid(){return uuidObj(this.uuid)}getCharacteristics(){return listOf(this.chars.slice())}getCharacteristic(u){const s=uuidStr(u);return this.chars.find(c=>c.uuid==s)||null}getType(){return 0}getInstanceId(){return 0}getIncludedServices(){return listOf([])}}
Object.assign(BtService,{SERVICE_TYPE_PRIMARY:0,SERVICE_TYPE_SECONDARY:1});
def('android.bluetooth.BluetoothGattService',BtService);
const FMT={17:[1,'getUint8'],18:[2,'getUint16'],20:[4,'getUint32'],33:[1,'getInt8'],34:[2,'getInt16'],36:[4,'getInt32']};
class BtChar extends JObject{
 $init(u,props,perm){this.uuid=uuidStr(u);this.props=props|0;this.descs=[];this.val=null;this.wtype=2}
 getUuid(){return uuidObj(this.uuid)}getService(){return this.svc||null}getDescriptors(){return listOf(this.descs.slice())}getDescriptor(u){const s=uuidStr(u);return this.descs.find(d=>d.uuid==s)||null}addDescriptor(d){this.descs.push(d.$b||d);return true}
 getProperties(){if(!this.c)return this.props;const p=this.c.properties;return(p.broadcast?1:0)|(p.read?2:0)|(p.writeWithoutResponse?4:0)|(p.write?8:0)|(p.notify?16:0)|(p.indicate?32:0)|(p.authenticatedSignedWrites?64:0)}
 getPermissions(){return 0}getInstanceId(){return 0}setWriteType(t){this.wtype=t}getWriteType(){return this.wtype}
 getValue(){return this.val}
 setValue(v,fmt,off){if(typeof v=='string'){this.val=Array.from(new TextEncoder().encode(v),x=>x<<24>>24)}else if(typeof v=='number'){const[n]=FMT[fmt]||[1];const a=(this.val||[]).slice();for(let i=0;i<n;i++)a[(off|0)+i]=(v>>(8*i))<<24>>24;this.val=a}else this.val=v?Array.from(v):null;if(this.val)this.val.$t='B';return true}
 getIntValue(fmt,off){const f=FMT[fmt];if(!f||!this.val||off+f[0]>this.val.length)return null;const dv=new DataView(Uint8Array.from(this.val,x=>x&255).buffer);return dv[f[1]](off,true)}
 getFloatValue(fmt,off){return this.getIntValue(fmt==50?18:20,off)}
 getStringValue(off){return this.val?new TextDecoder().decode(Uint8Array.from(this.val.slice(off||0),x=>x&255)):null}
}
Object.assign(BtChar,{PROPERTY_BROADCAST:1,PROPERTY_READ:2,PROPERTY_WRITE_NO_RESPONSE:4,PROPERTY_WRITE:8,PROPERTY_NOTIFY:16,PROPERTY_INDICATE:32,PROPERTY_SIGNED_WRITE:64,PROPERTY_EXTENDED_PROPS:128,PERMISSION_READ:1,PERMISSION_WRITE:16,WRITE_TYPE_DEFAULT:2,WRITE_TYPE_NO_RESPONSE:1,WRITE_TYPE_SIGNED:4,FORMAT_UINT8:17,FORMAT_UINT16:18,FORMAT_UINT32:20,FORMAT_SINT8:33,FORMAT_SINT16:34,FORMAT_SINT32:36,FORMAT_FLOAT:52,FORMAT_SFLOAT:50});
def('android.bluetooth.BluetoothGattCharacteristic',BtChar);
const bArr=a=>{a.$t='B';return a};
class BtDesc extends JObject{$init(u){this.uuid=uuidStr(u)}getUuid(){return uuidObj(this.uuid)}getCharacteristic(){return this.ch||null}getValue(){return this.val||null}setValue(v){this.val=v?Array.from(v):null;return true}getPermissions(){return 0}}
Object.assign(BtDesc,{ENABLE_NOTIFICATION_VALUE:bArr([1,0]),ENABLE_INDICATION_VALUE:bArr([2,0]),DISABLE_NOTIFICATION_VALUE:bArr([0,0]),PERMISSION_READ:1,PERMISSION_WRITE:16});
def('android.bluetooth.BluetoothGattDescriptor',BtDesc);
def(['android.bluetooth.BluetoothGattCallback','android.bluetooth.le.ScanCallback','android.bluetooth.BluetoothAdapter$LeScanCallback'],class extends JObject{});
Object.assign(LIB['Landroid/bluetooth/le/ScanCallback;'],{SCAN_FAILED_ALREADY_STARTED:1,SCAN_FAILED_APPLICATION_REGISTRATION_FAILED:2,SCAN_FAILED_FEATURE_UNSUPPORTED:4,SCAN_FAILED_INTERNAL_ERROR:3});
class ScanRes extends JObject{getDevice(){return this.dev}getRssi(){return this.rssi}getTimestampNanos(){return Math.round(performance.now()*1e6)}isConnectable(){return true}isLegacy(){return true}getTxPower(){return 127}
 getScanRecord(){const dev=this.dev;return{$cn:'Landroid/bluetooth/le/ScanRecord;',getDeviceName:()=>dev.getName(),getServiceUuids:()=>null,getBytes:()=>bArr([]),getManufacturerSpecificData:()=>null,getServiceData:()=>null,getTxPowerLevel:()=>-2147483648,getAdvertiseFlags:()=>6}}}
def('android.bluetooth.le.ScanResult',ScanRes);
const chain=n=>class extends JObject{$init(){}build(){return this}};
def('android.bluetooth.le.ScanFilter$Builder',class extends JObject{$init(){}setServiceUuid(u){const s=uuidStr(u&&u.u?u.u:u);if(s)BT.extra.add(s);return this}setDeviceName(){return this}setDeviceAddress(){return this}setManufacturerData(){return this}setServiceData(){return this}build(){return this}});
def('android.bluetooth.le.ScanSettings$Builder',class extends JObject{$init(){}setScanMode(){return this}setCallbackType(){return this}setMatchMode(){return this}setNumOfMatches(){return this}setReportDelay(){return this}setLegacy(){return this}setPhy(){return this}build(){return this}});
def('android.bluetooth.le.ScanSettings',{SCAN_MODE_LOW_POWER:0,SCAN_MODE_BALANCED:1,SCAN_MODE_LOW_LATENCY:2,SCAN_MODE_OPPORTUNISTIC:-1,CALLBACK_TYPE_ALL_MATCHES:1,CALLBACK_TYPE_FIRST_MATCH:2,CALLBACK_TYPE_MATCH_LOST:4,MATCH_MODE_AGGRESSIVE:1,MATCH_MODE_STICKY:2,PHY_LE_ALL_SUPPORTED:255});
def('android.os.ParcelUuid',class extends JObject{$init(u){this.u=u}static fromString(s){const p=new(LIB['Landroid/os/ParcelUuid;'])();p.u=uuidObj(s);return p}getUuid(){return this.u}toString(){return uuidStr(this.u)}equals(o){return o&&uuidStr(o.u)==uuidStr(this.u)}hashCode(){return Str.hashCode(uuidStr(this.u)||'')}});
const SCANNER={$cn:'Landroid/bluetooth/le/BluetoothLeScanner;',
 startScan(a,b,c){const cb=[a,b,c].filter(x=>x&&typeof x=='object'&&!x.a&&!(x instanceof LIB['Ljava/util/ArrayList;'])).pop();if(a&&a.a)for(const f of a.a){}
  BT.choose(dev=>{const r=new ScanRes();r.dev=dev;r.rssi=-55;vm.safe(()=>vm.call(cb,'onScanResult',[1,r]))},e=>{if(e&&e.name&&e.name!='NotFoundError')vm.safe(()=>vm.call(cb,'onScanFailed',[3]))})},
 stopScan(){},flushPendingScanResults(){},startScanForIntent(){return 0}};
const ADAPTER={$cn:'Landroid/bluetooth/BluetoothAdapter;',
 isEnabled:()=>BT.avail(),enable:()=>true,disable:()=>false,getState:()=>BT.avail()?12:10,getName:()=>'APX',getAddress:()=>'02:00:00:00:00:00',setName:()=>false,getScanMode:()=>21,
 getBondedDevices:()=>{const s=new(LIB['Ljava/util/HashSet;'])();s.$init([...BT.devs.values()]);return s},
 getBluetoothLeScanner:()=>BT.avail()?SCANNER:null,getBluetoothLeAdvertiser:()=>null,
 startLeScan(a,b){const cb=b||a;BT.choose(dev=>vm.safe(()=>vm.call(cb,'onLeScan',[dev,-55,bArr([])])));return true},stopLeScan(){},
 startDiscovery(){host.log('W','Bluetooth',CLASSIC_MSG);return false},cancelDiscovery:()=>true,isDiscovering:()=>false,
 getRemoteDevice(a){a=txt(a).toUpperCase();let d=BT.devs.get(a);if(!d){d=new BtDevice();d.a=a;d.d=null}return d},getRemoteLeDevice(a){return this.getRemoteDevice(a)},
 checkBluetoothAddress:a=>/^([0-9A-F]{2}:){5}[0-9A-F]{2}$/.test(txt(a)),
 listenUsingRfcommWithServiceRecord(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)},listenUsingInsecureRfcommWithServiceRecord(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)},
 getProfileProxy:()=>false,closeProfileProxy(){},getProfileConnectionState:()=>0,isLe2MPhySupported:()=>false,isLeCodedPhySupported:()=>false,isMultipleAdvertisementSupported:()=>false,isOffloadedFilteringSupported:()=>false,getLeMaximumAdvertisingDataLength:()=>31,isLeExtendedAdvertisingSupported:()=>false,
 STATE_ON:12,STATE_OFF:10};
def('android.bluetooth.BluetoothAdapter',Object.assign({getDefaultAdapter:()=>ADAPTER,checkBluetoothAddress:ADAPTER.checkBluetoothAddress},{ACTION_STATE_CHANGED:'android.bluetooth.adapter.action.STATE_CHANGED',ACTION_REQUEST_ENABLE:'android.bluetooth.adapter.action.REQUEST_ENABLE',ACTION_REQUEST_DISCOVERABLE:'android.bluetooth.adapter.action.REQUEST_DISCOVERABLE',ACTION_DISCOVERY_STARTED:'android.bluetooth.adapter.action.DISCOVERY_STARTED',ACTION_DISCOVERY_FINISHED:'android.bluetooth.adapter.action.DISCOVERY_FINISHED',ACTION_CONNECTION_STATE_CHANGED:'android.bluetooth.adapter.action.CONNECTION_STATE_CHANGED',EXTRA_STATE:'android.bluetooth.adapter.extra.STATE',EXTRA_PREVIOUS_STATE:'android.bluetooth.adapter.extra.PREVIOUS_STATE',STATE_ON:12,STATE_OFF:10,STATE_TURNING_ON:11,STATE_TURNING_OFF:13,STATE_CONNECTED:2,STATE_DISCONNECTED:0,SCAN_MODE_CONNECTABLE_DISCOVERABLE:23,SCAN_MODE_CONNECTABLE:21,ERROR:-2147483648}));
def('android.bluetooth.BluetoothManager',{getAdapter:()=>ADAPTER});
def('android.bluetooth.BluetoothProfile',{STATE_CONNECTED:2,STATE_DISCONNECTED:0,STATE_CONNECTING:1,STATE_DISCONNECTING:3,GATT:7,GATT_SERVER:8,A2DP:2,HEADSET:1,HID_DEVICE:19});
def('android.bluetooth.BluetoothStatusCodes',{SUCCESS:0,ERROR_UNKNOWN:2147483647});
def(['android.bluetooth.BluetoothSocket','android.bluetooth.BluetoothServerSocket'],class extends JObject{connect(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)}accept(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)}close(){}isConnected(){return false}getInputStream(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)}getOutputStream(){vm.thr('Ljava/io/IOException;',CLASSIC_MSG)}getRemoteDevice(){return null}});
// שירותי מערכת: bluetooth + camera
{const orig=window.SVC;window.SVC=function(n){
 if(n=='bluetooth')return{$cn:'Landroid/bluetooth/BluetoothManager;',getAdapter:()=>ADAPTER,getConnectedDevices:()=>listOf([]),getConnectionState:()=>0,openGattServer:()=>null,getDevicesMatchingConnectionStates:()=>listOf([])};
 return orig(n)}}
SVC_BY_CLASS['Landroid/bluetooth/BluetoothManager;']='bluetooth';
// אנדרואיד: הרשאות הבלוטות' והמצלמה "ניתנות"; בפועל הדפדפן ישאל את המשתמש
