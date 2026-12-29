// CompletableFuture: שרשור פעולות אסינכרוניות
{const thr=(m,e)=>{const o=new(LIB['Ljava/util/concurrent/'+m+';']||LIB['Ljava/lang/RuntimeException;'])();o.$init(e);throw new JT(o)};
 class CF extends JObject{
  $init(){this.st=0;this.v=null;this.w=[]}
  fin(st,v){if(this.st)return false;this.st=st;this.v=v??null;const w=this.w;this.w=[];for(const f of w)f();return true}
  on(f){if(this.st)f();else this.w.push(f);return this}
  run(fn){try{return this.fin(1,fn())}catch(e){if(!(e instanceof JT))throw e;return this.fin(2,e.o)}}
  force(){if(!this.st&&this.task){const t=this.task;this.task=null;t()}}
  // המשך: ok מקבל ערך, bad מקבל שגיאה; בלי bad השגיאה עוברת הלאה עטופה
  then(ok,bad,as){const n=mk();n.up=this;this.on(()=>{const go=()=>{if(this.st==2&&!bad)n.fin(2,wrap(this.v));else n.run(()=>this.st==2?bad(this.v):ok(this.v))};as?later(go):go()});return n}
  complete(v){return this.fin(1,v)}completeExceptionally(e){return this.fin(2,e)}obtrudeValue(v){this.st=1;this.v=v}isDone(){return!!this.st}isCompletedExceptionally(){return this.st==2}isCancelled(){return!!this.cc}
  cancel(){if(this.st)return this.cc||false;this.cc=true;const E=new(LIB['Ljava/util/concurrent/CancellationException;']||LIB['Ljava/lang/RuntimeException;'])();E.$init();this.fin(2,E);return true}
  pull(){for(let f=this;f;f=f.up)f.force&&f.force()}
  get(){this.pull();if(this.st==2)thr('ExecutionException',this.v);return this.v}join(){this.pull();if(this.st==2)thr('CompletionException',this.v);return this.v}getNow(d){return this.st?this.join():d}resultNow(){return this.v}exceptionNow(){return this.v}
  exceptionally(f){return this.then(v=>v,e=>vm.call(f,'apply',[e]))}toCompletableFuture(){return this}copy(){return this.then(v=>v)}orTimeout(){return this}completeOnTimeout(v,n,u){setTimeout(()=>vm.safe(()=>this.fin(1,v)),unitMs(n,u));return this}getNumberOfDependents(){return this.w.length}
  static supplyAsync(s){return start(()=>vm.call(s,'get'))}static runAsync(r){return start(()=>{vm.call(r,'run');return null})}static completedFuture(v){const n=mk();n.fin(1,v);return n}static failedFuture(e){const n=mk();n.fin(2,e);return n}static completedStage(v){return CF.completedFuture(v)}
  static allOf(a){const n=mk(),l=[...a];let k=l.length,bad=null;if(!k)n.fin(1,null);for(const f of l)f.on(()=>{if(f.st==2)bad=bad||f.v;if(!--k)bad?n.fin(2,wrap(bad)):n.fin(1,null)});return n}static anyOf(a){const n=mk();for(const f of a)f.on(()=>n.fin(f.st,f.v));return n}
 }
 const real=f=>f&&f.$b||f,mk=()=>{const n=new CF();n.$init();return n},later=f=>{const v=vm;setTimeout(()=>{if(vm===v)vm.safe(f)})},start=fn=>{const n=mk();n.task=()=>n.run(fn);later(()=>n.force());return n};
 const wrap=e=>{const C=LIB['Ljava/util/concurrent/CompletionException;'];if(!C||e instanceof C)return e;const o=new C();o.$init(e);return o};
 const both=(a,o,fn)=>{const n=mk();o=real(o);const g=()=>{if(a.st&&o.st)a.st==2?n.fin(2,wrap(a.v)):o.st==2?n.fin(2,wrap(o.v)):n.run(()=>fn(a.v,o.v))};a.on(g);o.on(g);return n};
 const ops={thenApply:(t,f,as)=>t.then(v=>vm.call(f,'apply',[v]),null,as),thenAccept:(t,f,as)=>t.then(v=>{vm.call(f,'accept',[v])},null,as),thenRun:(t,f,as)=>t.then(()=>{vm.call(f,'run')},null,as),
  handle:(t,f,as)=>t.then(v=>vm.call(f,'apply',[v,null]),e=>vm.call(f,'apply',[null,e]),as),whenComplete:(t,f,as)=>t.then(v=>{vm.call(f,'accept',[v,null]);return v},e=>{vm.call(f,'accept',[null,e]);throw new JT(e)},as),
  thenCompose:(t,f,as)=>{const n=mk();n.up=t;t.then(v=>{const r=real(vm.call(f,'apply',[v]));r.on(()=>n.fin(r.st,r.v))},e=>{n.fin(2,wrap(e))},as).on(function(){});return n}};
 for(const k in ops){CF.prototype[k]=function(f){return ops[k](this,f,false)};CF.prototype[k+'Async']=function(f){return ops[k](this,f,true)}}
 Object.assign(CF.prototype,{thenCombine(o,f){return both(this,o,(a,b)=>vm.call(f,'apply',[a,b]))},thenAcceptBoth(o,f){return both(this,o,(a,b)=>{vm.call(f,'accept',[a,b])})},runAfterBoth(o,f){return both(this,o,()=>{vm.call(f,'run')})}});
 const JX=['Ljava/util/concurrent/CompletionException;','Ljava/util/concurrent/ExecutionException;','Ljava/util/concurrent/CancellationException;'];JX.forEach((d,i)=>{if(!LIB[d])LIB[d]=class extends LIB[i==1?'Ljava/lang/Exception;':i==2?'Ljava/lang/IllegalStateException;':'Ljava/lang/RuntimeException;']{}});
 def(['java.util.concurrent.CompletableFuture','java.util.concurrent.CompletionStage'],CF);Exec.prototype.setRemoveOnCancelPolicy=function(){};Exec.prototype.setKeepAliveTime=function(){};
}
