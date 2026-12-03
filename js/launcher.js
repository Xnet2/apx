// מסך הבית של הטלפון: האפליקציות שנפתחו נשמרות בדפדפן (בתוך IndexedDB) ומוצגות כסמלים גם אחרי רענון
(()=>{
const $=s=>document.querySelector(s);
// ---------- אחסון ----------
let dbp=null;
const db=()=>dbp||(dbp=new Promise((ok,no)=>{try{const r=indexedDB.open('apx-apps',1);r.onupgradeneeded=()=>r.result.createObjectStore('apps',{keyPath:'pkg'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}}));
const tx=async(mode,fn)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('apps',mode);const r=fn(t.objectStore('apps'));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>no(t.error)})};
const all=()=>tx('readonly',s=>s.getAll()).catch(()=>[]);
const get=pkg=>tx('readonly',s=>s.get(pkg)).catch(()=>null);
const put=o=>tx('readwrite',s=>s.put(o)).catch(e=>{host.log&&host.log('W','','לא הצלחתי לשמור את האפליקציה במסך הבית: '+(e&&e.message||e))});
const del=pkg=>tx('readwrite',s=>s.delete(pkg)).catch(()=>{});
// סמל קטן כתמונה שנשמרת יחד עם האפליקציה
const iconData=url=>new Promise(ok=>{if(!url)return ok('');const i=new Image();i.onload=()=>{try{const c=document.createElement('canvas');c.width=c.height=96;c.getContext('2d').drawImage(i,0,0,96,96);ok(c.toDataURL('image/png'))}catch(e){ok('')}};i.onerror=()=>ok('');i.src=url});

// ---------- שעון ----------
function tick(){const d=new Date();const c=$('#lclock'),t=$('#ldate');if(c)c.textContent=d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});const sbt=document.getElementById('sbTime');if(sbt&&!(window.vm&&window.AM&&AM.top()))sbt.textContent=d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});if(t)t.textContent=d.toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'long'})}
tick();setInterval(tick,10000);

// ---------- ציור הסמלים ----------
async function draw(){const g=$('#lgrid');if(!g)return;
 g.querySelectorAll('.saved').forEach(e=>e.remove());
 const list=(await all()).sort((a,b)=>(a.t||0)-(b.t||0));const first=g.firstElementChild;
 for(const a of list){const b=document.createElement('button');b.className='lapp saved';b.title=a.label+'\nלחיצה ימנית: הסרה ממסך הבית';
  if(host.P&&host.P.pkgName==a.pkg)b.classList.add('cur');
  if(a.icon){const i=document.createElement('img');i.src=a.icon;i.alt='';b.append(i)}else{const d=document.createElement('div');d.className='lic';d.textContent=(a.label||'?')[0];b.append(d)}
  const s=document.createElement('span');s.textContent=a.label;b.append(s);
  b.onclick=()=>open(a.pkg);
  b.oncontextmenu=e=>{e.preventDefault();remove(a)};
  let lp;b.addEventListener('touchstart',()=>{lp=setTimeout(()=>remove(a),700)},{passive:true});b.addEventListener('touchend',()=>clearTimeout(lp));
  g.insertBefore(b,first)}
 const h=$('#lhint');if(h)h.hidden=list.length>0}
async function remove(a){if(!confirm('להסיר את "'+a.label+'" ממסך הבית? ההגדרות שהאפליקציה שמרה יישארו.'))return;await del(a.pkg);draw()}
async function open(pkg){
 // האפליקציה שכבר רצה ברקע: חוזרים אליה
 if(host.P&&host.P.pkgName==pkg&&window.vm&&AM.top()&&host.bg){$('#welcome').hidden=true;host.bg=false;const t=AM.top();vm.safe(()=>{vm.call(t.$J,'onRestart',[]);vm.call(t.$J,'onStart',[]);vm.call(t.$J,'onResume',[])});host.showActivity(t);return}
 const a=await get(pkg);if(!a){draw();return}
 a.t=Date.now();put(a);host.load(a.buf.slice(0),a.name||a.label)}

// ---------- שמירה כשנפתחת אפליקציה ----------
const load0=host.load.bind(host);
host.load=async function(file,name){
 let buf;try{buf=file instanceof ArrayBuffer?file:await file.arrayBuffer()}catch(e){return load0(file,name)}
 const copy=buf.slice(0);
 await load0(buf,name||(file&&file.name));
 const P=this.P;if(!P||!P.pkgName||name=='demo.apk')return;
 const old=await get(P.pkgName);
 put({pkg:P.pkgName,label:P.label||P.pkgName,name:name||(file&&file.name)||'',icon:await iconData(this.iconUrl)||(old&&old.icon)||'',buf:copy,t:old?old.t:Date.now()}).then(draw)};

// ---------- כפתור הבית: מסך הבית עם כל האפליקציות ----------
host.homeScreen=function(closed){const area=$('#appArea');area.querySelectorAll(':scope>.actwrap,:scope>.home').forEach(e=>e.remove());
 if(!closed){const t=window.AM&&AM.top();if(t){vm.safe(()=>{vm.call(t.$J,'onPause',[]);vm.call(t.$J,'onStop',[])});this.bg=true}}else this.bg=false;
 $('#welcome').hidden=false;$('#sb').classList.remove('hide');draw()};
// כשאין אפליקציה פתוחה, גם כפתור הבית מחזיר למסך הבית
$('#navHome').addEventListener('click',()=>{if(!(window.vm&&AM.top()))host.homeScreen(true)});
draw();
})();

// ---------- שורת המצב והווילון ----------
(()=>{
const $=s=>document.querySelector(s),scr=$('#scr'),sh=$('#shade'),wel=$('#welcome');
// מסך הבית מתחת לשורת המצב
const home=()=>scr.classList.toggle('athome',!wel.hidden);
new MutationObserver(home).observe(wel,{attributes:true,attributeFilter:['hidden']});home();
function tick(){const d=new Date();$('#shTime').textContent=d.toLocaleTimeString('he-IL',{hour:'2-digit',minute:'2-digit'});$('#shDate').textContent=d.toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'long'});
 const b=host.battery??87;$('#sbBatFill').style.width=Math.max(8,b*.8)+'%';$('#shBat').textContent='סוללה '+b+'%';
 const run=!!(window.vm&&window.AM&&AM.top());sh.querySelectorAll('[data-tile=restart],[data-tile=close]').forEach(t=>t.disabled=!host.P);
 sh.querySelector('[data-tile=dark]').classList.toggle('on',$('#optDark').checked)}
const open=()=>{tick();host.drawShade();sh.hidden=false},close=()=>sh.hidden=true;
// לחיצה על שורת המצב פותחת; גם משיכה למטה
$('#sb').onclick=()=>sh.hidden?open():close();
let y0=null;$('#sb').addEventListener('pointerdown',e=>{y0=e.clientY});
window.addEventListener('pointermove',e=>{if(y0!=null&&e.clientY-y0>25){y0=null;if(sh.hidden)open()}});window.addEventListener('pointerup',()=>y0=null);
// משיכה למעלה או לחיצה על הידית סוגרת
$('#shadeClose').onclick=close;
let y1=null;sh.addEventListener('pointerdown',e=>{if(!e.target.closest('button,.notif'))y1=e.clientY});
sh.addEventListener('pointermove',e=>{if(y1!=null&&y1-e.clientY>40){y1=null;close()}});sh.addEventListener('pointerup',e=>{if(y1!=null&&Math.abs(e.clientY-y1)<5&&e.target.closest('.shNotifs')&&!e.target.closest('#shadeList>*,.shadeHead'))close();y1=null});
$('#shClear').onclick=()=>{host.notifs.clear();host.drawShade()};
sh.querySelector('.tiles').onclick=e=>{const t=e.target.closest('[data-tile]');if(!t||t.disabled)return;const k=t.dataset.tile;close();
 if(k=='home')$('#navHome').click();
 else if(k=='restart'){wel.hidden=true;host.restart()}
 else if(k=='close')$('#closeBtn').click();
 else if(k=='dark'){const o=$('#optDark');o.checked=!o.checked;o.onchange&&o.onchange()}};
setInterval(()=>{if(!sh.hidden)tick()},10000);
})();
