// เกาะชนสินใน 3D: กรอบแปลงเช่า เรือที่ท่า เกาะไกล ๆ และรอบเกาะเป็นทะเล
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await E("closeM();paused=false;OPT.fp=1;S.pet=null;S.min=600;toScene('w')");
const add=(x,y)=>E(`(()=>{const n=F3.n,l=[];f3island(${x},${y},l);const a=F3.n-n;F3.n=n;return a})()`);
ok(await add('IX0+14','14')>500,'lot borders on the island');
ok(await add('31','44')>100,'boat and distant island from the village pier');
ok(await add('60','20')===0,'nothing added far from the sea');
for(const saver of [0,1]){await E(`OPT.saver=${saver};P.x=(IX0+14)*TS;P.y=14*TS;P.dir='r';P.fa=0`);await p.waitForTimeout(500);ok(await E("!FPG.pe")&&!errs.length,'renders (saver '+saver+') '+errs.slice(0,2))}
ok(await add('IX0+3','14')>await add('31','20'),'village shore shown from the island pier');
await done(g,'island3d')})();
