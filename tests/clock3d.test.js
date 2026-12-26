// นาฬิกาในบ้าน 3D: ใช้โมเดลที่เข็มเดินตามเวลา และนาฬิกาตั้งพื้นก็วาดได้
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await E("closeM();paused=false;OPT.fp=1;S.pet=null;toScene('i','player')");
const sig=m=>E(`(()=>{S.min=${m};const n=F3.n;F3ZO=.018;f3wallClock(6,2.08,1.04);const z=F3ZO;F3ZO=0;let s=0;for(let i=n*9;i<F3.n*9;i++)s+=F3.V[i];const c=F3.n-n;F3.n=n;return JSON.stringify([c,s.toFixed(2),z])})()`);
const a=JSON.parse(await sig(540)),b=JSON.parse(await sig(920));
ok(a[0]>100,'clock model has geometry');ok(a[1]!==b[1],'hands move with the game time');ok(a[2]===.018,'depth offset restored');
await E("P.x=6*TS;P.y=3*TS;P.dir='u';P.fa=-1.5708");await p.waitForTimeout(500);
await E("closeM();paused=false;toScene('i','hth_ht1')");await p.waitForTimeout(500);
ok(await E("!FPG.pe")&&!errs.length,'no render errors '+errs.slice(0,2));
await done(g,'clock3d')})();
