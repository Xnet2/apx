// הממשק של האתר: טעינת APK, מסך הטלפון, פעילויות, דיאלוגים, התראות ויומן
const $=s=>document.querySelector(s);
let vm=null;
// כל הטיימרים שהאפליקציה יוצרת נרשמים, כדי לעצור אותם כשסוגרים אותה
const TIMERS=new Set(),_st=window.setTimeout.bind(window),_si=window.setInterval.bind(window),_ct=window.clearTimeout.bind(window),_ci=window.clearInterval.bind(window);
window.setTimeout=(f,ms,...a)=>{const id=_st(()=>{TIMERS.delete(id);f(...a)},ms);TIMERS.add(id);return id};
window.setInterval=(f,ms,...a)=>{const id=_si(f,ms,...a);TIMERS.add(id);return id};
window.clearTimeout=id=>{TIMERS.delete(id);_ct(id)};window.clearInterval=id=>{TIMERS.delete(id);_ci(id)};
const killTimers=()=>{for(const id of TIMERS){_ct(id);_ci(id)}TIMERS.clear()};
const DARK_SYS=new Set([0x1030005,0x1030006,0x1030007,0x1030008,0x1030009,0x103000a,0x103000b,0x103006b,0x103006c,0x103006d,0x1030128,0x1030129,0x103012a,0x1030224,0x1030225,0x1030226]);
const BAR_SYS=new Set([0x1030005,0x1030008,0x103000c,0x103006b,0x103006e,0x1030119,0x1030128,0x103012b,0x103012e,0x1030224,0x1030237,0x1030238]);
const host={
 P:null,rtl:false,picked:new Map(),pickedName:new Map(),created:new Map(),battery:87,charging:false,notifs:new Map(),dialogs:[],overlays:new Map(),missing:new Map(),logLines:0,
 W(){return $('#appArea').clientWidth||360},H(){return $('#appArea').clientHeight||736},screenRect(){return $('#appArea').getBoundingClientRect()},
 curCtx(){const a=AM.top();return a?a.$J:APP()},topActivity(){const a=AM.top();return a?a.$J:null},
 // ---------- יומן ----------
 log(lv,tag,msg){if(lv!='S'&&lv!='E'&&!$('#optLog').checked)return;const el=$('#log');if(this.logLines>1500){el.firstChild&&el.firstChild.remove()}this.logLines++;const s=document.createElement('span');s.className=lv;s.textContent=(lv=='S'?'• ':lv+'/'+tag+': ')+msg+'\n';el.append(s);if(el.scrollHeight-el.scrollTop<el.clientHeight+80)el.scrollTop=el.scrollHeight},
 status(t){$('#st').textContent=t||''},
 onMissing(k){this.missing.set(k,1);const li=document.createElement('li');li.textContent=k;$('#miss').append(li)},
 // ---------- סידור מחדש אחרי אירוע ----------
 relayoutSoon(){if(this.rl)return;this.rl=requestAnimationFrame(()=>{this.rl=0;this.relayout()})},
 afterEvent(){this.relayoutSoon()},
 relayout(){const roots=[];const a=AM.top();if(a&&a.decor)roots.push(a.decor);for(const d of this.dialogs)if(d.boxView)roots.push(d.boxView);for(const v of this.overlays.keys())roots.push(v);for(const p of this.popWins||[])if(p.v)roots.push(p.v);
  const walk=v=>{if(v.kids)for(const k of v.kids)if(k.vis!=8)walk(k);if(v.cells)for(const c of v.cells)walk(c);if(v.holders)for(const h of v.holders){const iv=h.itemView&&(h.itemView.$b||h.itemView);if(iv)walk(iv)}try{v.tick&&v.tick()}catch(e){console.error(e)}};
  for(let i=0;i<2;i++)for(const r of roots)walk(r)},
 invalidateAll(){const a=AM.top();if(!a||!a.decor)return;const w=v=>{if(v.canvasView)v.scheduleDraw();if(v.kids)v.kids.forEach(w)};w(a.decor)},
 // ---------- פעילויות ----------
 hasBar(a){if(a.toolbar)return false;if(a.abVisible!=null)return a.abVisible;if(a.noTitle)return false;return!!a.themeBar},
 themeInfo(a){
  const t=a.info&&a.info.theme?a.info.theme:this.P.app&&this.P.app.attrs.theme;let bar=false,dark=false,m3=false,name='';
  if(t&&t.t==1){const id=t.d>>>0;if(id>>>24==1){bar=BAR_SYS.has(id);dark=DARK_SYS.has(id)}else{
   const chain=[];let cur=id;for(let i=0;i<12&&cur;i++){const n=RS.name(cur);if(!n)break;chain.push(n);const e=RS.entry(cur);let p=e&&e.parent;if(!p){const j=n.lastIndexOf('.');p=j>0?RS.id('style',n.slice(6,j)):0}if(p>>>24==1){chain.push('sys:'+p);if(DARK_SYS.has(p>>>0))dark=true;bar=bar||BAR_SYS.has(p>>>0);break}cur=p}
   name=chain.join(' > ');m3=/Material3|MaterialComponents/.test(name);
   bar=!/NoActionBar|NoTitle|Fullscreen|Translucent|Splash/i.test(chain[0]||'')&&(/AppCompat|MaterialComponents|Material3|DarkActionBar|ActionBar/.test(name)||bar);
   const map=RS.bagAll(id);const nb=RS.themeAttr('windowNoTitle'),wab=RS.themeAttr('windowActionBar');
   for(const k in map){const n=RS.name(+k);if(n=='attr/windowNoTitle'&&RS.bool(map[k]))bar=false;if(n=='attr/windowActionBar'&&!RS.bool(map[k]))bar=false}
   if(/\bDark|Night|Black/.test(chain.slice(0,3).join(' '))&&!/DarkActionBar/.test(chain[0]||''))dark=true;if(/Light/.test(name)&&!/\.Dark/.test(chain[0]||''))dark=dark&&/NoActionBar_Dark|\.Dark$/.test(chain[0]);}}
  if($('#optDark').checked)dark=true;
  return{bar,dark,m3,name};
 },
 applyTheme(a){
  const s=$('#scr'),ti=this.themeInfo(a);a.themeBar=ti.bar;
  s.classList.toggle('dark',ti.dark);s.classList.toggle('m3',ti.m3);
  const col=n=>{const x=RS.themeAttr(n);return x?RS.color(x):null};
  const acc=col('colorAccent')||col('colorSecondary')||col('colorPrimary');s.style.setProperty('--accent',acc||'#1a73e8');
  const pr=col('colorPrimary');s.style.setProperty('--abg',pr||(ti.dark?'#1f1f1f':acc||'#1a73e8'));
  const onp=col('colorOnPrimary');s.style.setProperty('--abfg',onp||'#fff');
  const wb=RS.themeAttr('windowBackground');let bg=null;if(wb){const v=RS.val(wb);if(v&&v.t>=0x1c&&v.t<=0x1f)bg=RS.argb(v.d)}
  s.style.setProperty('--wbg',bg||(ti.dark?'#121212':'#fff'));
  const tc=col('textColorPrimary');s.style.setProperty('--fg',tc&&!/rgba\(0,0,0,0/.test(tc)?tc:ti.dark?'#e8eaed':'#212121');s.style.color='var(--fg)';
  const sb=col('statusBarColor')||col('colorPrimaryDark');a.sbDefault=sb;this.statusBar(a);
 },
 showActivity(a){
  const area=$('#appArea');$('#welcome')&&($('#welcome').hidden=true);area.querySelectorAll(':scope>.msgbox,:scope>.home').forEach(e=>e.remove());
  for(const w of area.querySelectorAll(':scope>.actwrap'))if(!a||w!==a.wrap)w.remove();
  if(!a)return;
  if(!a.wrap){const w=document.createElement('div');w.className='actwrap';const bar=document.createElement('div');bar.className='abar';w.append(bar);w.append(a.decorView().el);a.wrap=w;a.barEl=bar;w.dir=this.rtl?'rtl':'ltr';this.applyTheme(a)}
  if(a.wrap.parentNode!==area){area.append(a.wrap);attachTree(a.decor)}
  this.applyTheme(a);this.updateBar(a);this.relayoutSoon();
 },
 updateBar(a){if(!a||!a.barEl)return;const b=a.barEl,show=this.hasBar(a);b.style.display=show?'':'none';if(!show)return;b.innerHTML='';
  if(a.abBg){Object.assign(b.style,a.abBg.css())}
  if(a.upBtn){const u=document.createElement('button');u.className='up';u.textContent=this.rtl?'→':'←';u.onclick=()=>vm.safe(()=>{const it=new MenuItemL();it.$init(0,0x0102002c,0,'');const h=vm.call(a.$J,'onOptionsItemSelected',[it]);if(!h&&!vm.call(a.$J,'onSupportNavigateUp',[]))a.finish()});b.append(u)}
  const t=document.createElement('div');t.className='ttl';if(!a.hideTitle){t.textContent=a.getTitle();if(a.subtitle){const s=document.createElement('small');s.textContent=a.subtitle;t.append(s)}}b.append(t);
  if(a.abCustom){const c=document.createElement('div');c.style.flex='1';c.append(a.abCustom.el);b.append(c)}
  const m=document.createElement('div');m.className='menu';b.append(m);renderMenuBar(m,a.menu,it=>this.menuSelect(a,it))},
 menuSelect(a,it){if(!it||!it.enabled)return;if(it.checkable)it.checked=!it.checked;if(it.cl&&vm.call(it.cl,'onMenuItemClick',[it]))return;if(vm.call(a.$J,'onOptionsItemSelected',[it]))return;if(a.fm)for(const f of a.fm.frags)if(f.hasMenu&&vm.call(f.$J,'onOptionsItemSelected',[it]))return;for(const p of a.menuProviders||[])if(vm.call(p,'onMenuItemSelected',[it]))return;if(it.intent)AM.start(it.intent,-1,a)},
 statusBar(o){const a=o&&o.win?o:AM.top();if(!a)return;const sb=$('#sb'),w=a.win;const full=(w.flags&1024)||a.noStatus;sb.classList.toggle('hide',!!full);
  const c=w.sb!=null?colorCss(w.sb):a.sbDefault||'#000';sb.style.background=c;const m=/rgba\((\d+),(\d+),(\d+)/.exec(c);const light=m?(m[1]*.3+m[2]*.59+m[3]*.11)>170:false;sb.classList.toggle('light',light)},
 appClosed(){this.homeScreen(true)},
 homeScreen(closed){const area=$('#appArea');area.querySelectorAll(':scope>.actwrap').forEach(e=>e.remove());if(!closed){const t=AM.top();if(t){vm.safe(()=>{AM.lc(t,'Pause');AM.lc(t,'Stop')});this.bg=true}}
  const h=document.createElement('div');h.className='home';const i=document.createElement('img');i.src=this.iconUrl||'';const s=document.createElement('span');s.textContent=this.P.label;const n=document.createElement('small');n.textContent=closed?'האפליקציה נסגרה. לחצו על הסמל כדי לפתוח שוב':'לחצו על הסמל כדי לחזור לאפליקציה';n.style.opacity='.8';
  i.onclick=()=>{h.remove();if(this.bg&&AM.top()){this.bg=false;const t=AM.top();vm.safe(()=>{vm.call(t.$J,'onRestart',[]);AM.lc(t,'Start');AM.lc(t,'Resume')});this.showActivity(t)}else this.restart()};h.append(i,s,n);area.append(h);$('#sb').classList.remove('hide');$('#sb').style.background='#000'},
 exitApp(){AM.stack=[];this.homeScreen(true);throw Object.assign(new Error('האפליקציה יצאה'),{fatal:true,exit:true})},
 // ---------- קריסה ----------
 crash(e,th){
  if(e&&e.exit)return;
  let msg,trace='';
  if(e instanceof JT){msg=txt(e.o);trace=(e.trace||[]).slice(0,12).join('\n  at ');const js=e.o&&e.o.$js;if(js&&!e.o.$jsLogged){console.error(js);e.o.$jsLogged=true}}
  else{msg=(e&&e.message)||String(e);console.error(e)}
  if(this.crashing)return;
  this.log('E','AndroidRuntime','FATAL EXCEPTION: '+(th?th.name:'main')+'\n'+msg+(trace?'\n  at '+trace:''));
  const native=e&&e.native||/native/.test(msg);
  this.crashing=true;
  const box=document.createElement('div');box.className='dlglayer';const d=document.createElement('div');d.className='dlg';
  d.innerHTML='<div class="dt"></div><div class="dm"></div><div class="db"></div>';
  d.querySelector('.dt').textContent=native?'האפליקציה צריכה קוד native':'האפליקציה '+this.P.label+' נעצרה';
  d.querySelector('.dm').textContent=(native?msg:'אירעה שגיאה בזמן ההרצה:\n'+msg.slice(0,300))+'\n\nהפרטים המלאים ביומן (הגדרות נוספות).';
  const mk=(t,f)=>{const b=document.createElement('button');b.className='v btn dlgbtn';b.textContent=t;b.style.border='0';b.style.padding='8px 12px';b.onclick=()=>{box.remove();this.crashing=false;f()};d.querySelector('.db').append(b)};
  mk('להמשיך בכל זאת',()=>{});mk('סגירת האפליקציה',()=>{this.stopApp();this.homeScreen(true)});
  box.append(d);$('#dlgs').append(box);
  if(!AM.top()||!AM.top().wrap){this.msg('האפליקציה לא הצליחה לעלות','',msg)}
 },
 msg(title,sub,detail,btn){const area=$('#appArea');area.querySelectorAll(':scope>.msgbox').forEach(e=>e.remove());const m=document.createElement('div');m.className='msgbox';const h=document.createElement('h3');h.textContent=title;m.append(h);if(sub){const p=document.createElement('p');p.textContent=sub;m.append(p)}if(detail){const pre=document.createElement('pre');pre.textContent=detail;m.append(pre)}if(btn){const b=document.createElement('button');b.textContent=btn[0];b.onclick=btn[1];m.append(b)}area.append(m);return m},
 // ---------- Toast / Snackbar ----------
 toast(t,d){this.toastHide();const e=document.createElement('div');e.className='toast';e.textContent=t;$('#toasts').append(e);this.tt=setTimeout(()=>e.remove(),d==1?3500:2000)},
 toastView(v,d){this.toastHide();const e=document.createElement('div');e.className='toast';e.style.background='none';e.style.boxShadow='none';e.style.padding='0';e.append(v.el);$('#toasts').append(e);this.tt=setTimeout(()=>e.remove(),d==1?3500:2000)},
 toastHide(){clearTimeout(this.tt);$('#toasts').innerHTML=''},
 snack(t,at,cb,d){this.toastHide();const e=document.createElement('div');e.className='toast snack';const s=document.createElement('span');s.textContent=t;e.append(s);if(at){const b=document.createElement('button');b.textContent=at;b.onclick=()=>{e.remove();cb&&cb()};e.append(b)}$('#toasts').append(e);if(d!=-2)this.tt=setTimeout(()=>e.remove(),d==0?3500:2200)},
 buzz(){const p=$('#phone');p.animate([{transform:'translateX(0)'},{transform:'translateX(-3px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],{duration:180,iterations:2})},
 // ---------- תפריטים קופצים ----------
 popupList(items,cb,anchor,onDismiss){this.closePopup();const L=$('#pops'),bg=document.createElement('div');bg.className='popbg';const p=document.createElement('div');p.className='pop';
  items.forEach((t,i)=>{const d=document.createElement('div');d.textContent=t;d.onclick=e=>{e.stopPropagation();this.closePopup(true);cb(i)};p.append(d)});
  bg.onclick=()=>{this.closePopup();onDismiss&&onDismiss()};L.append(bg,p);
  const r=$('#pops').getBoundingClientRect();if(anchor&&anchor.getBoundingClientRect){const a=anchor.getBoundingClientRect();p.style.top=Math.min(a.bottom-r.top,r.height-p.offsetHeight-8)+'px';if(this.rtl)p.style.left=Math.max(8,a.left-r.left)+'px';else p.style.right=Math.max(8,r.right-a.right)+'px'}else{p.style.top='8px';p.style[this.rtl?'left':'right']='8px'}
  p.dir=this.rtl?'rtl':'ltr'},
 closePopup(){$('#pops').querySelectorAll('.popbg,.pop').forEach(e=>e.remove())},
 showPopupWin(pw,anchor,x,y,g){const L=$('#pops');const w=document.createElement('div');w.className='pop';w.style.padding='0';w.style.maxWidth='90%';pw.box=w;(this.popWins||(this.popWins=new Set())).add(pw);
  const v=pw.v;if(v.parent)v.parent.removeView(v);v.el.style.width=pw.w>0?pw.w+'px':pw.w==-1?'100%':'';v.el.style.height=pw.h>0?pw.h+'px':'';w.append(v.el);
  if(pw.out){const bg=document.createElement('div');bg.className='popbg';bg.onclick=()=>vm.safe(()=>pw.dismiss());pw.bg=bg;L.append(bg)}L.append(w);attachTree(v);
  const r=L.getBoundingClientRect();if(anchor){const a=anchor.getBoundingClientRect();w.style.top=(a.bottom-r.top+y)+'px';w.style.left=Math.max(0,Math.min(r.width-w.offsetWidth,a.left-r.left+x))+'px'}else{const gv=g&0x70,gh=g&7;w.style.top=gv==0x10||g==17?((r.height-w.offsetHeight)/2+y)+'px':gv==0x50?(r.height-w.offsetHeight-y)+'px':y+'px';w.style.left=gh==1||g==17?((r.width-w.offsetWidth)/2+x)+'px':gh==5?(r.width-w.offsetWidth-x)+'px':x+'px'}this.relayoutSoon()},
 hidePopupWin(pw){pw.box&&pw.box.remove();pw.bg&&pw.bg.remove();this.popWins&&this.popWins.delete(pw)},
 // ---------- דיאלוגים ----------
 showDialog(d){const L=$('#dlgs'),bg=document.createElement('div');bg.className='dlglayer'+(d.bottom?' bottom':'');const box=document.createElement('div');box.className='dlg';box.dir=this.rtl?'rtl':'ltr';
  bg.onclick=e=>{if(e.target===bg&&d.cancelable&&d.cot)vm.safe(()=>d.cancel())};
  d.layer=bg;d.dlgEl=box;bg.append(box);L.append(bg);this.dialogs.push(d);
  if(!(d instanceof AlertL)){if(d.title){const t=document.createElement('div');t.className='dt';t.textContent=d.title;box.append(t)}const dv=document.createElement('div');dv.className='dv';dv.append(d.boxView.el);box.append(dv);attachTree(d.boxView)}
  this.applyDialogWin(d);this.relayoutSoon()},
 applyDialogWin(d){if(!d.dlgEl)return;const a=d.win.attrs,b=d.dlgEl;if(a.width==-1)b.style.width='100%';else if(a.width>0)b.style.width=a.width+'px';b.classList.toggle('fullh',a.height==-1);if(a.height==-1){b.style.height='100%';b.style.maxHeight='100%'}else if(a.height>0)b.style.height=a.height+'px';if(d.winBg){const c=d.winBg.css();if(c.background=='transparent'||/,0\.000\)/.test(c.background||'')){b.style.background='transparent';b.style.boxShadow='none'}else Object.assign(b.style,c)}if(a.dimAmount===0)d.layer.style.background='transparent';const g=a.gravity;if(g){d.layer.style.alignItems=(g&0x70)==0x50?'flex-end':(g&0x70)==0x30?'flex-start':'center'}},
 hideDialog(d){d.layer&&d.layer.remove();this.dialogs=this.dialogs.filter(x=>x!==d)},
 topDialog(){return this.dialogs[this.dialogs.length-1]||null},
 renderAlert(d){const b=d.dlgEl;if(!b)return;b.innerHTML='';
  if(d.customTitle){b.append(d.customTitle.el)}else if(d.title){const t=document.createElement('div');t.className='dt';t.textContent=d.title;b.append(t)}
  if(d.msg!=null){const m=document.createElement('div');m.className='dm';if(d.msg.$spanned)m.append(d.msg.toDom());else m.textContent=d.msg;b.append(m)}
  if(d.items){const it=d.items,l=document.createElement('div');l.className='dl';const ch=it.mode==2?(it.ch||it.list.map(()=>false)).map(Boolean):null;
   it.list.forEach((t,i)=>{const r=document.createElement('label');r.className='di';if(it.mode){const inp=document.createElement('input');inp.type=it.mode==1?'radio':'checkbox';inp.name='dlg';inp.checked=it.mode==1?i==it.ch:ch[i];r.append(inp)}const s=document.createElement('span');s.textContent=t;r.append(s);
    r.onclick=e=>{e.preventDefault();vm.safe(()=>{if(it.mode==2){ch[i]=!ch[i];r.querySelector('input').checked=ch[i];if(it.l)vm.call(it.l,'onClick',[d.$J,i,ch[i]])}else{if(it.mode==1){it.ch=i;b.querySelectorAll('.di input').forEach((x,j)=>x.checked=j==i)}if(it.l)vm.call(it.l,'onClick',[d.$J,i]);if(it.mode==0)d.dismiss()}})};l.append(r)});b.append(l)}
  if(d.view){const v=document.createElement('div');v.className='dv';if(d.view.parent)d.view.parent.removeView(d.view);v.append(d.view.el);b.append(v);attachTree(d.view)}
  if(d.boxView&&d.boxView.kids.length&&!d.view){const v=document.createElement('div');v.className='dv';v.append(d.boxView.el);b.append(v)}
  const bs=document.createElement('div');bs.className='db';
  for(const k of['neu','neg','pos']){const x=d.btns[k];if(!x)continue;d.getButton(k=='pos'?-1:k=='neg'?-2:-3);const bv=x.v;bv.setText(x.t);bv.el.onclick=null;
   if(!bv.bound){bv.bound=true;bv.el.addEventListener('click',e=>{e.stopPropagation();vm.safe(()=>{if(bv.onClickL){vm.call(bv.onClickL,'onClick',[bv.$J]);return}if(x.l)vm.call(x.l,'onClick',[d.$J,k=='pos'?-1:k=='neg'?-2:-3]);d.dismiss()})})}
   if(k=='neu'){bv.el.style.marginInlineEnd='auto'}bs.append(bv.el)}
  if(bs.children.length)b.append(bs);this.relayoutSoon()},
 pickDate(d){const box=this.simpleDlg('בחירת תאריך');const i=document.createElement('input');i.type='date';i.value=d.y+'-'+String(d.m+1).padStart(2,'0')+'-'+String(d.dd).padStart(2,'0');box.body.append(i);box.ok(()=>{const[y,m,dd]=i.value.split('-').map(Number);if(y&&d.l)vm.safe(()=>vm.call(d.l,'onDateSet',[d.getDatePicker(),y,m-1,dd]))})},
 pickTime(d){const box=this.simpleDlg('בחירת שעה');const i=document.createElement('input');i.type='time';i.value=String(d.h).padStart(2,'0')+':'+String(d.mi).padStart(2,'0');box.body.append(i);box.ok(()=>{const[h,m]=i.value.split(':').map(Number);if(d.l)vm.safe(()=>vm.call(d.l,'onTimeSet',[null,h,m]))})},
 simpleDlg(title){const L=$('#dlgs'),bg=document.createElement('div');bg.className='dlglayer';const b=document.createElement('div');b.className='dlg';b.dir='rtl';b.innerHTML='<div class="dt"></div><div class="picker"></div><div class="db"></div>';b.querySelector('.dt').textContent=title;bg.append(b);L.append(bg);
  const db=b.querySelector('.db');const mk=(t,f)=>{const x=document.createElement('button');x.className='v btn dlgbtn';x.style.border='0';x.style.padding='8px 12px';x.textContent=t;x.onclick=()=>{bg.remove();f&&f()};db.append(x)};
  return{body:b.querySelector('.picker'),ok:f=>{mk('ביטול');mk('אישור',f)}}},
 askPerms(perms,cb){const list=toArr(perms).map(p=>String(p).replace('android.permission.',''));this.log('S','',('האפליקציה ביקשה הרשאות: '+list.join(', ')+' – ניתנו אוטומטית (הדמיה)'));setTimeout(cb,0)},
 // ---------- חלונות צפים ----------
 addOverlay(v,lp){const w=document.createElement('div');w.className='overlay';w.append(v.el);$('#ovl').append(w);this.overlays.set(v,w);v.parent=null;this.updateOverlay(v,lp);attachTree(v);this.relayoutSoon()},
 updateOverlay(v,lp){const w=this.overlays.get(v);if(!w||!lp)return;lp=lp.$b||lp;v.lp=lp;const s=w.style,g=lp.gravity>0?lp.gravity:0x33;s.left=s.right=s.top=s.bottom='';s.width=lp.width==-1?'100%':lp.width>0?lp.width+'px':'';s.height=lp.height==-1?'100%':lp.height>0?lp.height+'px':'';
  const h=g&7,vv=g&0x70;if(h==5)s.right=(lp.x||0)+'px';else if(h==1){s.left='50%';s.transform='translateX(-50%)'}else s.left=(lp.x||0)+'px';if(vv==0x50)s.bottom=(lp.y||0)+'px';else if(vv==0x10){s.top='50%';s.transform=(s.transform||'')+' translateY(-50%)'}else s.top=(lp.y||0)+'px';
  v.el.style.width=v.el.style.height='100%';if(lp.width==-2)v.el.style.width='';if(lp.height==-2)v.el.style.height='';w.style.pointerEvents=lp.flags&16?'none':'auto'},
 removeOverlay(v){const w=this.overlays.get(v);if(w){w.remove();this.overlays.delete(v)}},
 // ---------- התראות ----------
 notify(id,n,fg){n=n&&(n.$b||n);if(!n||!n.n)return;const x=n.n;this.notifs.set(id,x);this.log('S','','התראה: '+x.title+(x.text?' – '+x.text:''));
  const e=this.notifEl(id,x);e.classList.add('heads');$('#scr').querySelectorAll('.notif.heads').forEach(o=>o.remove());$('#scr').append(e);setTimeout(()=>e.remove(),4500);this.drawShade()},
 notifEl(id,x){const e=document.createElement('div');e.className='notif';const i=document.createElement('img');const d=x.icon?loadDrawable(x.icon):null;i.src=d&&d.url()?tintedUrl(d,0xff1a73e8|0):this.iconUrl||'';const t=document.createElement('div');const b=document.createElement('b');b.textContent=x.title||this.P.label;const s=document.createElement('span');s.textContent=x.big||x.text||'';t.append(b,s);
  if(x.progress){const p=document.createElement('progress');p.max=x.progress[0]||100;if(!x.progress[2])p.value=x.progress[1];p.style.width='100%';t.append(p)}
  if(x.actions&&x.actions.length){const r=document.createElement('div');r.style.marginTop='6px';for(const a of x.actions){const bt=document.createElement('button');bt.textContent=a.t;bt.style.cssText='background:none;border:0;color:#1a73e8;font-weight:500;cursor:pointer;margin-inline-end:10px;font-family:var(--font)';bt.onclick=ev=>{ev.stopPropagation();vm.safe(()=>AM.firePending(a.p))};r.append(bt)}t.append(r)}
  e.append(i,t);e.onclick=ev=>{ev.stopPropagation();e.remove();$('#shade').hidden=true;if(x.intent)vm.safe(()=>AM.firePending(x.intent));if(x.auto){this.notifs.delete(id);this.drawShade()}};return e},
 cancelNotif(id){if(id==null)this.notifs.clear();else this.notifs.delete(id);this.drawShade()},
 activeNotifs(){return[...this.notifs.keys()].map(id=>({getId:()=>id,getNotification:()=>null}))},
 drawShade(){const l=$('#shadeList');l.innerHTML='';if(!this.notifs.size){l.innerHTML='<p style="opacity:.7">אין התראות</p>';return}for(const[id,x]of this.notifs)l.append(this.notifEl(id,x))},
 alarmSet(t,type){const ms=type==2||type==3?t-SystemClock.elapsedRealtime():t-Date.now();this.log('S','','האפליקציה קבעה תזמון בעוד '+Math.round(ms/1000)+' שניות'+(ms>36e5?' (יופעל רק אם הדף יישאר פתוח)':''))},
 serviceState(){},
 netError(u){this.log('W','net','בקשת רשת נכשלה: '+u+' (השרת לא מאפשר גישה מדפדפן, או שהאתר חסום)')},
 // ---------- Intent חיצוני (דפדפן, שיתוף, בחירת קובץ...) ----------
 externalIntent(i,rc,from,frag,cb){
  const a=i.action,data=i.data?i.data.s:null,res=(code,d)=>{if(cb)cb(code,d);else AM.externalResult(from,frag,rc,code,d)};
  if(a=='android.intent.action.VIEW'&&data&&/^https?:/.test(data)){window.open(data,'_blank','noopener');this.toast('נפתח בלשונית חדשה');return true}
  if(a=='android.intent.action.VIEW'&&data&&/^market:|play\.google/.test(data)){this.toast('חנות Play לא זמינה כאן');return true}
  if((a=='android.intent.action.DIAL'||a=='android.intent.action.CALL')&&data){this.toast('חיוג: '+data.replace('tel:',''));return true}
  if(a=='android.intent.action.SENDTO'&&data&&/^mailto:|^smsto?:/.test(data)){location.href=data;return true}
  if(a=='android.intent.action.SEND'||a=='android.intent.action.CHOOSER'){const t=i.getStringExtra('android.intent.extra.TEXT')||(i.ex.get('android.intent.extra.INTENT')&&i.ex.get('android.intent.extra.INTENT').getStringExtra('android.intent.extra.TEXT'));if(t!=null){if(navigator.share)navigator.share({text:txt(t)}).catch(()=>{});else{try{navigator.clipboard.writeText(txt(t))}catch(e){}this.toast('הטקסט הועתק ללוח')}}else this.toast('שיתוף קבצים לא זמין כאן');return true}
  if(a=='android.intent.action.GET_CONTENT'||a=='android.intent.action.OPEN_DOCUMENT'||a=='android.intent.action.PICK'){const multi=!!i.getBooleanExtra('android.intent.extra.ALLOW_MULTIPLE',false);this.pickFile(i.type||'*/*',multi,u=>{if(!u){res(0,null);return}const r=new IntentL();r.$init();if(Array.isArray(u)){r.data=UriL.parse(u[0]);const cd=ClipDataL.newRawUri('',UriL.parse(u[0]));cd.items=u;r.clip=cd}else r.data=UriL.parse(u);res(-1,r)});return true}
  if(a=='android.intent.action.CREATE_DOCUMENT'){const u='content://apx/created/'+(++AM.reqs);this.created.set(u,txt(i.getStringExtra('android.intent.extra.TITLE')||'file'));const r=new IntentL();r.$init();r.data=UriL.parse(u);res(-1,r);return true}
  if(a=='android.intent.action.OPEN_DOCUMENT_TREE'){this.toast('בחירת תיקייה לא זמינה בדפדפן');res(0,null);return true}
  if(a&&/^android\.settings\.|^android\.provider\.Settings/.test(a)){this.toast('מסך הגדרות של המערכת לא זמין כאן');return true}
  if(a=='android.media.action.IMAGE_CAPTURE'||a=='android.media.action.VIDEO_CAPTURE'){this.toast('המצלמה לא זמינה בהרצה בדפדפן');res(0,null);return true}
  if(a=='android.intent.action.MAIN'&&i.cats.includes('android.intent.category.HOME')){this.homeScreen();return true}
  if(a=='android.intent.action.VIEW'&&data){this.toast('אין אפליקציה שיכולה לפתוח: '+data.slice(0,40));return true}
  return false},
 pickFile(mime,multi,cb){const inp=document.createElement('input');inp.type='file';if(mime&&mime!='*/*')inp.accept=mime;inp.multiple=multi;
  inp.onchange=async()=>{const us=[];for(const f of inp.files){const u='content://apx/picked/'+(++AM.reqs)+'/'+encodeURIComponent(f.name);this.picked.set(u,new Uint8Array(await f.arrayBuffer()));this.pickedName.set(u,f.name);VFS.blobs.set(u,URL.createObjectURL(f));us.push(u)}cb(multi?us:us[0]||null)};
  inp.oncancel=()=>cb(null);inp.click()},
 saveFile(name,bytes){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([bytes]));a.download=name;a.click();this.toast('הקובץ נשמר להורדות')},
 // ---------- פרגמנטים ----------
 showFragment(f,container){const a=AM.top();if(!a)return;const fm=a.getSupportFragmentManager();const fb=f.$b||f;if(!container.vid||container.vid<0)container.setId(View.generateViewId());if(fb.added&&fb.view&&fb.view.parent===container)return;fm.attach(fb,container.vid,null)},
 addFragmentByName(name,container,ctx,attrs){const d=desc(name);if(!vm.C[d]){vm.report('Fragment מספרייה: '+name);return}const o=vm.mk(d);vm.callInit(o);const a=(ctx&&ctx.getSupportFragmentManager?ctx:AM.top());if(!a)return;if(!container.vid||container.vid<0)container.setId(View.generateViewId());
  // כמו באנדרואיד: Fragment מקבל את מאפייני ה-XML שלו (למשל app:navGraph) לפני שהוא נוצר
  o.$b.act=a;if(attrs)vm.call(o,'onInflate',[a.$J,attrs,null]);a.getSupportFragmentManager().attach(o.$b,container.vid,null)},
 appIcon(){return this.iconDrawable||null},
 // ---------- טעינה והרצה ----------
 async load(file,name){
  this.stopApp();$('#welcome').hidden=true;this.status('');$('#log').textContent='';$('#miss').textContent='';this.missing.clear();this.logLines=0;
  const box=this.msg('טוען את האפליקציה…','');const sp=document.createElement('div');sp.className='spin';box.prepend(sp);
  try{
   const buf=file instanceof ArrayBuffer?file:await file.arrayBuffer();
   const P=await loadPackage(buf,s=>{box.querySelector('p')?box.querySelector('p').textContent=s:box.append(Object.assign(document.createElement('p'),{textContent:s}))});
   this.P=P;RS=P.res;window.RS=RS;this.rtl=P.res.rtl;
   this.log('S','','נטען: '+P.label+' ('+P.pkgName+') גרסה '+(P.versionName||'?')+' • '+P.dex.length+' קובצי קוד');
   this.showInfo(name||file.name||'');
   const libs=Object.keys(P.owner).filter(n=>/^lib\/.*\.so$/.test(n));
   if(libs.length)this.log('W','',('בחבילה יש '+libs.length+' ספריות native (‎.so). חלקים שמשתמשים בהן לא ירוצו.'));
   if(!P.dex.length)throw new Error('אין בחבילה קוד (classes.dex)');
   if(!P.mainActivity)throw new Error('לא נמצא מסך ראשי (Activity) באפליקציה');
   await this.maybeSql();
   // מצב ניסיוני: רכיבי המסך המקוריים של אנדרואיד
   // אפליקציות שבנויות כדף אינטרנט (קפסיטור, קורדובה) רצות תמיד במצב הרגיל
   if(window.AOSP)AOSP.web=Object.keys(P.owner).some(n=>/^assets\/(capacitor\.config\.json|(public|www)\/index\.html)$/.test(n));
   if(window.AOSP)AOSP.auto=!AOSP.web&&ownUiOf(P);
   if(window.AOSP&&AOSP.ON())await AOSP.fetchFramework('aosp/framework.zip?v=20261229',s=>{const p=box.querySelector('p');if(p)p.textContent=s});
   // חלקים שחסרים במריץ מגיעים מהקוד המקורי של אנדרואיד
   if(window.FILL&&FILL.needs(P))try{await FILL.load(s=>{const p=box.querySelector('p');if(p)p.textContent=s})}catch(e){this.log('W','','רכיבי אנדרואיד המקוריים לא נטענו: '+(e.message||e))}
   // אפליקציות Jetpack Compose: נתמכות (ציור דרך שכבות, טקסט, מגע והקלדה). הפתיחה הראשונה איטית יותר
   const compose=P.dex.some(d=>d.classNames().some(c=>c.startsWith('Landroidx/compose/ui/platform/')));
   if(compose)this.log('I','','האפליקציה בנויה ב-Jetpack Compose. הפתיחה הראשונה עשויה לקחת כמה שניות.');
   this.start();
  }catch(e){console.error(e);box.remove();this.msg('לא הצלחתי לפתוח את הקובץ',e.message||String(e));this.status('')}
 },
 async maybeSql(){if(window.SQL||!$('#optSql').checked)return;const uses=this.P.dex.some(d=>{for(let i=0;i<d.n[1];i++){const t=d.type(i);if(t=='Landroid/database/sqlite/SQLiteDatabase;')return true}return false});if(!uses)return;
  this.log('S','','האפליקציה משתמשת במסד נתונים – טוען את SQLite…');
  try{await new Promise((ok,no)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/sql-wasm.js';s.onload=ok;s.onerror=no;document.head.append(s)});window.SQL=await initSqlJs({locateFile:f=>'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.8.0/'+f})}catch(e){this.log('W','','לא הצלחתי לטעון את SQLite: '+(e&&e.message||'שגיאת רשת'))}},
 start(activity){
  const P=this.P;this.stopApp();
  vm=new VM(P,this);window.vm=vm;VFS.init(P.pkgName);
  if(window.AOSP&&AOSP.ON()&&AOSP.fz){try{AOSP.install();this.log('I','',(AOSP.auto?'':'מצב ניסיוני: ')+'רכיבי אנדרואיד המקוריים נטענו ('+AOSP.names.length+' מחלקות)')}catch(e){console.error(e);this.log('E','','טעינת רכיבי אנדרואיד המקוריים נכשלה: '+(e.message||e))}}
  if(window.FILL&&FILL.buf)try{FILL.install()}catch(e){console.error(e);this.log('E','','השלמה מהקוד המקורי נכשלה: '+(e.message||e))}
  for(const k of Object.keys(drawCache))delete drawCache[k];for(const k of Object.keys(services))delete services[k];for(const k of Object.keys(PREFS))delete PREFS[k];_app=null;_mh=null;
  AM.stack=[];AM.services.clear();AM.receivers=[];AM.bound.clear();AM.lcb=null;
  const t=P.app&&P.app.attrs.theme;this.appTheme=t&&t.t==1&&((t.d>>>24)!=1||P.$aosp&&AOSP.ON())?t.d:0;if(!this.appTheme&&P.$aosp&&AOSP.ON())this.appTheme=AOSP.sysTheme();RS.themeMap={};if(this.appTheme)RS.setTheme(this.appTheme);
  // אייקון
  const ic=P.app&&P.app.attrs.icon;this.iconDrawable=ic&&ic.t==1?loadDrawable(ic.d):null;this.iconUrl=this.iconDrawable?this.iconDrawable.url():'';if(!this.iconUrl&&this.iconDrawable){const c=this.iconDrawable.css();this.iconUrl=''}
  $('#appIcon').src=this.iconUrl||'';$('#appName').textContent=P.label;$('#appVer').textContent=(P.versionName?'גרסה '+P.versionName+' • ':'')+P.pkgName;$('#appCard').hidden=false;$('#introCard').hidden=true;document.title=P.label+' – מריץ אפליקציות';
  $('#appArea').dir=this.rtl?'rtl':'ltr';
  this.status('האפליקציה רצה');
  // Application
  // כמו באנדרואיד: Application נוצר, אחריו ה-ContentProviders (שם androidx.startup מאתחל ספריות), ואז Application.onCreate
  let appObj=null;
  try{const an=P.app&&P.attr(P.app,'name');if(an){const cls=P.full(an);if(vm.C[desc(cls)]){appObj=vm.mk(desc(cls));_app=appObj.$b;vm.callInit(appObj);vm.call(appObj,'attachBaseContext',[appObj])}}}
  catch(e){this.crash(e);}
  for(const pr of P.providers){const d=desc(pr.name);if(!vm.C[d])continue;
   try{const o=vm.mk(d);vm.callInit(o);vm.call(o,'attachInfo',[APP(),PM.getProviderInfo(pr.name)])}
   catch(e){this.log('W','',('רכיב אתחול '+pr.name.split('.').pop()+' נכשל: '+(e instanceof JT?txt(e.o):e.message)))}}
  if(appObj){try{vm.call(appObj,'onCreate',[])}catch(e){this.crash(e)}}
  const i=new IntentL();i.$init('android.intent.action.MAIN');i.addCategory('android.intent.category.LAUNCHER');i.cmp=activity||P.mainActivity;
  vm.safe(()=>AM.start(i,-1,null));
  if(!this.clock){this.clock=setInterval(()=>this.tickClock(),15000);this.tickClock()}
 },
 stopApp(){if(vm){vm.stop()}killTimers();this.clock=null;for(const t of ALARM.timers.values())clearTimeout(t);ALARM.timers.clear();$('#dlgs').innerHTML='';$('#pops').innerHTML='';$('#ovl').innerHTML='';$('#toasts').innerHTML='';this.dialogs=[];this.overlays.clear();this.notifs.clear();this.drawShade();this.crashing=false;
  $('#scr').querySelectorAll('.notif').forEach(e=>e.remove());$('#appArea').querySelectorAll(':scope>.actwrap,:scope>.msgbox,:scope>.home').forEach(e=>e.remove());
  if(window.speechSynthesis)speechSynthesis.cancel();document.querySelectorAll('audio').forEach(a=>a.pause());if(typeof AM!='undefined'){for(const a of AM.stack)a.destroyed=true;AM.stack=[]}},
 restart(){if(this.P){this.start()}},
 tickClock(){const d=new Date();$('#sbTime').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')},
 showInfo(fname){const P=this.P,e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const nCls=P.dex.reduce((s,d)=>s+d.n[5],0);
  let h='<dl><dt>קובץ</dt><dd>'+e(fname)+'</dd><dt>חבילה</dt><dd>'+e(P.pkgName)+'</dd><dt>גרסה</dt><dd>'+e(P.versionName)+'</dd><dt>מחלקות קוד</dt><dd>'+nCls+'</dd><dt>הרשאות</dt><dd>'+(P.perms.map(p=>e(String(p).replace('android.permission.',''))).join(', ')||'—')+'</dd></dl>';
  h+='<p class="muted" style="margin-top:10px">מסכים באפליקציה (אפשר להפעיל כל אחד ישירות):</p>';
  h+=P.activities.map((a,i)=>'<div class="act"><span>'+e(a.name.replace(P.pkgName,''))+(a.main?' ★':'')+'</span><button class="btn2" data-i="'+i+'">הפעלה</button></div>').join('');
  $('#info').innerHTML=h;$('#info').onclick=ev=>{const i=ev.target.dataset.i;if(i!=null)this.start(P.activities[+i].name)}},
};
window.host=host;
// ---------- אירועי הדף ----------
const pick=f=>{if(f)host.load(f,f.name)};
// מצב ניסיוני: נשמר בדפדפן; כיבוי טוען את הדף מחדש כדי לחזור למריץ הרגיל במלואו
{const o=$('#optAosp');if(o){o.checked=localStorage.getItem('apx:aosp')=='1';o.onchange=()=>{localStorage.setItem('apx:aosp',o.checked?'1':'0');if(!o.checked)location.reload();else host.log('I','','המצב הניסיוני יופעל באפליקציה הבאה שנפתחת')}}}
// הורדת APK מהרשת: סינון (למשל נטפרי) עלול לחסום, ואז מחזירים הסבר ברור
const fetchApk=u=>fetch(u).then(r=>{const blocked=r.status==418||/text\/html/.test(r.headers.get('content-type')||'');if(blocked)throw new Error('ההורדה נחסמה, כנראה על ידי הסינון (למשל נטפרי). אפשר להוריד את הקובץ בדרך אחרת ולבחור אותו מהמחשב.');if(!r.ok)throw new Error('ההורדה נכשלה ('+r.status+')');return r.arrayBuffer()});
$('#demoBtn').onclick=()=>{host.msg('טוען את אפליקציית הדוגמה…','');fetchApk('sample/demo.apk').then(b=>host.load(b,'demo.apk')).catch(e=>host.msg('לא הצלחתי לטעון את הדוגמה',String(e.message||e),'',['בחירת קובץ APK',()=>$('#f').click()]))};
$('#f').onchange=e=>pick(e.target.files[0]);$('#f2').onchange=e=>pick(e.target.files[0]);
let dragN=0;document.addEventListener('dragenter',e=>{if(e.dataTransfer&&[...e.dataTransfer.types].includes('Files')){dragN++;$('#drop').hidden=false}});
document.addEventListener('dragleave',()=>{if(--dragN<=0){dragN=0;$('#drop').hidden=true}});document.addEventListener('dragover',e=>e.preventDefault());
document.addEventListener('drop',e=>{e.preventDefault();dragN=0;$('#drop').hidden=true;pick(e.dataTransfer.files[0])});
$('#navBack').onclick=()=>{if(!$('#shade').hidden){$('#shade').hidden=true;return}if($('#pops').children.length){host.closePopup();return}if(vm&&AM.top())AM.back()};
$('#navHome').onclick=()=>{if(vm&&AM.top()&&!host.bg)host.homeScreen()};
$('#navMenu').onclick=()=>{const a=AM.top();if(a)vm.safe(()=>a.openOptionsMenu())};
$('#sb').onclick=()=>{host.drawShade();$('#shade').hidden=!$('#shade').hidden};$('#shadeClose').onclick=()=>$('#shade').hidden=true;
$('#restartBtn').onclick=()=>host.restart();$('#closeBtn').onclick=()=>{host.stopApp();host.homeScreen(true)};
$('#clearLog').onclick=()=>{$('#log').textContent='';host.logLines=0};
$('#tabs2').onclick=e=>{const t=e.target.dataset.t;if(!t)return;document.querySelectorAll('#tabs2 button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));document.querySelectorAll('.tpane').forEach(p=>p.classList.toggle('on',p.id=='t-'+t))};
$('#optDark').onchange=()=>{const a=typeof AM!='undefined'&&AM.top();if(a)host.applyTheme(a)};
$('#wipeBtn').onclick=()=>{if(!host.P)return;if(!confirm('למחוק את כל מה שהאפליקציה שמרה בדפדפן (הגדרות וקבצים)?'))return;try{for(const k of Object.keys(localStorage))if(k.includes(':'+host.P.pkgName))localStorage.removeItem(k)}catch(e){}host.toast('הנתונים נמחקו');host.restart()};
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&vm&&AM.top()&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){AM.back()}});
if(navigator.getBattery)navigator.getBattery().then(b=>{const u=()=>{host.battery=Math.round(b.level*100);host.charging=b.charging;$('#sbBat').textContent=host.battery+'%'};u();b.onlevelchange=u;b.onchargingchange=u}).catch(()=>{});
window.addEventListener('resize',()=>host.relayoutSoon());
// טעינה מכתובת: ‎?apk=https://...
(()=>{const u=new URLSearchParams(location.search).get('apk');if(!u)return;host.msg('מוריד את הקובץ…','');fetchApk(u).then(b=>host.load(b,u.split('/').pop())).catch(e=>host.msg('לא הצלחתי להוריד את הקובץ',e.message))})();

// טלפון מרוחק: שומרים את הכתובת ופותחים בלשונית חדשה
(()=>{const i=document.getElementById('remoteUrl'),b=document.getElementById('remoteGo');if(!i||!b)return;try{i.value=localStorage.getItem('apx:remote')||''}catch(e){}
 b.onclick=()=>{let u=i.value.trim();if(!u){i.focus();return}if(!/^https?:/i.test(u))u='https://'+u;try{localStorage.setItem('apx:remote',u)}catch(e){}window.open(u,'_blank','noopener')}})();
