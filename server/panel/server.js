// לוח בעברית לטלפון המרוחק. שומר את האפליקציות שהותקנו (שם וסמל) בתיקייה /data. בלי ספריות חיצוניות.
const http=require('http'),fs=require('fs'),path=require('path'),{execFile}=require('child_process');
const DEV='127.0.0.1:5555',DATA='/data',DB=path.join(DATA,'apps.json'),ICONS=path.join(DATA,'icons');
fs.mkdirSync(ICONS,{recursive:true});
const run=(cmd,args,t=120000)=>new Promise(r=>execFile(cmd,args,{timeout:t,maxBuffer:1<<26,encoding:'buffer'},(e,o,er)=>r({ok:!e,buf:o||Buffer.alloc(0),out:String(o||'')+String(er||'')})));
const adb=(a,t)=>run('adb',['-s',DEV,...a],t);
const load=()=>{try{return JSON.parse(fs.readFileSync(DB,'utf8'))}catch(e){return{}}};
const save=d=>fs.writeFileSync(DB,JSON.stringify(d));
const send=(res,code,body,type='application/json; charset=utf-8')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(typeof body=='string'||Buffer.isBuffer(body)?body:JSON.stringify(body))};
const okPkg=p=>/^[A-Za-z0-9_.]+$/.test(p||'');
async function info(f){ // שם החבילה, השם בעברית אם יש, וסמל
 const b=(await run('aapt',['dump','badging',f])).out;const pkg=(b.match(/package: name='([^']+)'/)||[])[1];
 const name=(b.match(/application-label-he:'([^']*)'/)||b.match(/application-label-iw:'([^']*)'/)||b.match(/application-label:'([^']*)'/)||[])[1]||pkg;
 const icons=[...b.matchAll(/application-icon-(\d+):'([^']+)'/g)].sort((x,y)=>y[1]-x[1]).map(m=>m[2]);
 let icon=false;
 for(const ic of icons){const c=ic.endsWith('.xml')?[ic.replace(/\.xml$/,'.png'),ic.replace('-anydpi-v26','-xxxhdpi').replace(/\.xml$/,'.png'),ic.replace('-anydpi-v26','-xxhdpi').replace(/\.xml$/,'.png')]:[ic];
  for(const x of c){const r=await run('unzip',['-p',f,x]);if(r.ok&&r.buf.length>100&&r.buf[1]==0x50){fs.writeFileSync(path.join(ICONS,pkg+'.png'),r.buf);icon=true;break}}if(icon)break}
 return{pkg,name,icon}}
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x');const p=u.pathname.replace(/^\/apx/,'')||'/';const q=u.searchParams.get('p');
 try{
  if(p=='/'||p=='/index.html')return send(res,200,fs.readFileSync(path.join(__dirname,'index.html')),'text/html; charset=utf-8');
  if(p=='/api/status'){const r=await adb(['get-state'],5000);return send(res,200,{ready:r.ok&&r.out.includes('device')})}
  if(p=='/api/apps'){const r=await adb(['shell','pm','list','packages','-3']);const db=load();
   const list=r.out.split('\n').map(l=>l.replace('package:','').trim()).filter(okPkg);
   return send(res,200,{apps:list.map(k=>({p:k,name:(db[k]||{}).name||k,icon:!!(db[k]||{}).icon}))})}
  if(p=='/api/icon'&&okPkg(q)){const f=path.join(ICONS,q+'.png');return fs.existsSync(f)?send(res,200,fs.readFileSync(f),'image/png'):send(res,404,'')}
  if(p=='/api/install'&&req.method=='PUT'){
   const f=path.join('/tmp','up-'+Date.now()+'.apk');const w=fs.createWriteStream(f);req.pipe(w);
   await new Promise((a,b)=>{w.on('finish',a);w.on('error',b)});
   const r=await adb(['install','-r','-g',f],300000);
   if(!r.ok||!/Success/.test(r.out)){fs.unlink(f,()=>{});return send(res,200,{ok:false,msg:r.out.slice(-400)})}
   const i=await info(f);fs.unlink(f,()=>{});if(i.pkg){const db=load();db[i.pkg]={name:i.name,icon:i.icon};save(db)}
   return send(res,200,{ok:true,p:i.pkg})}
  if(p=='/api/open'&&okPkg(q)){await adb(['shell','monkey','-p',q,'-c','android.intent.category.LAUNCHER','1']);return send(res,200,{ok:true})}
  if(p=='/api/remove'&&req.method=='POST'&&okPkg(q)){const r=await adb(['uninstall',q]);const db=load();delete db[q];save(db);fs.unlink(path.join(ICONS,q+'.png'),()=>{});return send(res,200,{ok:/Success/.test(r.out)})}
  if(p=='/api/key'&&/^(3|4|187)$/.test(u.searchParams.get('k')||'')){await adb(['shell','input','keyevent',u.searchParams.get('k')]);return send(res,200,{ok:true})}
  send(res,404,{error:'לא נמצא'})
 }catch(e){send(res,500,{error:String(e)})}
}).listen(8001,'127.0.0.1',()=>console.log('לוח מוכן על 8001'));
