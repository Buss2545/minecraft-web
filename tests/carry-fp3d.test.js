// อุ้มเพื่อนในมุมมองบุคคลที่ 1: เห็นเพื่อนในวงแขน ไม่มีร่าง 3D มาบังกล้อง
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setViewportSize({width:800,height:420});
await E("closeM();paused=false;OPT.fp=1;S.pet=null;toScene('w');P.x=40*TS;P.y=14*TS;P.fa=0;window.__n=0;const __o=f3carryBuild;f3carryBuild=(...a)=>{__n++;return __o(...a)}");
await E(`(()=>{const t=MP._t,M=t.M;M.on=true;M.room='r';M.rp.clear();window.__k=()=>{M.on=true;M.rp.set('a',{id:'a',uid:'a',name:'เพื่อน',look:t.cleanLook({}),sc:'w',dir:'d',va:0,vp:0,tool:'hand',hide:true,swn:0,x:P.x,y:P.y,tx:P.x,ty:P.y,dn:2,cb:M.id})};__k();window.__t=setInterval(__k,30)})()`);
await p.waitForTimeout(600);
ok(await E("!!fpCarried()&&__n>0&&!FPG.pe"),'carried friend built from the real 3D character model');ok(await E("FPG.hand3"),'3D arms replace the tool hand while carrying');
const near=await E("(()=>{const px=P.x/TS,py=(P.y-4)/TS,n=F3.n;f3remotes(1,[],px,py);const a=F3.n-n;F3.n=n;f3remotes(1,[],px,py,(x,z,fn)=>fn());const b=F3.n-n;F3.n=n;return JSON.stringify([a,b])})()");
const [a,b]=JSON.parse(near);ok(a===0,'carried body not drawn over the camera');ok(b>0,'still drawn for reflection/shadow');
await E("clearInterval(__t);MP._t.M.rp.clear();__n=0");await p.waitForTimeout(300);ok(await E("__n===0&&!fpCarried()"),'gone after putting down');
ok(!errs.length,'no page errors '+errs.slice(0,2));
await done(g,'carry-fp3d')})();
