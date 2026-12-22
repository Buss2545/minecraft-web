const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
const r=JSON.parse(await E(`(()=>{let tot=0,bad=0;for(let d=0;d<100;d++){spawnForage();for(const k in S.forage){tot++;const [x,y]=k.split(',').map(Number);if(forageHidden(x,y))bad++}}return JSON.stringify({tot,bad})})()`));
ok('ของป่ายังเกิดตามปกติ',r.tot>1500,JSON.stringify(r));
ok('ไม่มีของป่าเกิดใต้ป้าย/เสาไฟ/ต้นไม้/บนท่าเรือ',r.bad===0,JSON.stringify(r));
ok('ช่องใต้ป้ายท่าเรือนับว่าถูกบัง',await E("forageHidden(29,42)"));
await done(g,'forage-visible')})().catch(e=>{console.error(e);process.exit(1)});
