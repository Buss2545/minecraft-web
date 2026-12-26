// สกิลกดทั้ง 12 อย่างมีเอฟเฟกต์ในมุมมองบุคคลที่ 1
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setViewportSize({width:800,height:420});
await E("closeM();paused=false;OPT.fp=1;S.pet=null;toScene('w');P.x=40*TS;P.y=17*TS;P.dir='r';P.fa=0;FPT.pit=-.15;S.cbs=S.cbs||{};for(const k in SKD)S.cbs[k]=1");
await p.waitForTimeout(500);
for(const id of await E("Object.keys(SKD)")){
 const r=JSON.parse(await E(`(()=>{SKL.fx.length=0;SKL.mt=[];SKL.cd.${id}=0;S.energy=999;P.sw=null;sklUse('${id}');SKL.fx.forEach(e=>e.t=Math.min(.45,e.l*.4));const k=SKL.fx.map(e=>e.k);FPG.pe=0;const n=F3.n;f3sklBuild(P.x/TS,(P.y-4)/TS,1,0);const a=F3.n-n;F3.n=n;return JSON.stringify([k,a,FPG.pe||0])})()`));
 ok(r[1]>0&&!r[2],id+' has a 3D effect ('+r[1]+' verts)');await p.waitForTimeout(120);await p.screenshot({path:'/tmp/sk_'+id+'.png'})}
await E("SKL.fx.length=0;SKL.sh=SKL.ls=SKL.pw=SKL.rg=0");
ok(await E("(()=>{const n=F3.n;f3sklBuild(1,1,1,0);return F3.n===n})()"),'nothing added without skills');
ok(await E("!FPG.pe")&&!errs.length,'no render errors '+errs.slice(0,2));
await done(g,'skill-fp3d')})();
