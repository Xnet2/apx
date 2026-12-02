// לוח בעברית להתקנת אפליקציות בטלפון המרוחק. בלי ספריות חיצוניות.
const http=require('http'),fs=require('fs'),path=require('path'),{execFile}=require('child_process');
const DEV='127.0.0.1:5555';
const adb=(args,t=120000)=>new Promise(r=>execFile('adb',['-s',DEV,...args],{timeout:t,maxBuffer:1<<24},(e,o,er)=>r({ok:!e,out:(o||'')+(er||'')})));
const send=(res,code,body,type='application/json; charset=utf-8')=>{res.writeHead(code,{'Content-Type':type,'Cache-Control':'no-store'});res.end(typeof body=='string'||Buffer.isBuffer(body)?body:JSON.stringify(body))};
const okPkg=p=>/^[A-Za-z0-9_.]+$/.test(p||'');
http.createServer(async(req,res)=>{
 const u=new URL(req.url,'http://x');const p=u.pathname.replace(/^\/apx/,'')||'/';
 try{
  if(p=='/'||p=='/index.html')return send(res,200,fs.readFileSync(path.join(__dirname,'index.html')),'text/html; charset=utf-8');
  if(p=='/api/status'){const r=await adb(['get-state'],5000);return send(res,200,{ready:r.ok&&r.out.includes('device')})}
  if(p=='/api/apps'){const r=await adb(['shell','pm','list','packages','-3']);return send(res,200,{apps:r.out.split('\n').map(l=>l.replace('package:','').trim()).filter(okPkg)})}
  if(p=='/api/install'&&req.method=='PUT'){
   const f=path.join('/tmp','up-'+Date.now()+'.apk');const w=fs.createWriteStream(f);req.pipe(w);
   await new Promise((a,b)=>{w.on('finish',a);w.on('error',b)});
   const r=await adb(['install','-r','-g',f],300000);fs.unlink(f,()=>{});
   if(!r.ok||!/Success/.test(r.out))return send(res,200,{ok:false,msg:r.out.slice(-400)});
   const pk=(await adb(['shell','pm','list','packages','-3'])).out;return send(res,200,{ok:true})}
  if(p=='/api/open'&&okPkg(u.searchParams.get('p'))){await adb(['shell','monkey','-p',u.searchParams.get('p'),'-c','android.intent.category.LAUNCHER','1']);return send(res,200,{ok:true})}
  if(p=='/api/remove'&&req.method=='POST'&&okPkg(u.searchParams.get('p'))){const r=await adb(['uninstall',u.searchParams.get('p')]);return send(res,200,{ok:/Success/.test(r.out)})}
  if(p=='/api/key'&&/^(3|4|187)$/.test(u.searchParams.get('k')||'')){await adb(['shell','input','keyevent',u.searchParams.get('k')]);return send(res,200,{ok:true})}
  send(res,404,{error:'לא נמצא'})
 }catch(e){send(res,500,{error:String(e)})}
}).listen(8001,'127.0.0.1',()=>console.log('לוח מוכן על 8001'));
