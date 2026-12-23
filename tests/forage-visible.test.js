const {boot,done,ok}=require('./lib');
const ok_=(msg,c,x)=>ok(c,msg+(c||x===undefined?'':' → '+x)); // ok() ของ lib รับ (เงื่อนไข, ข้อความ)
(async()=>{const g=await boot(),{E}=g;
const r=JSON.parse(await E(`(()=>{let tot=0,bad=0;for(let d=0;d<100;d++){spawnForage();for(const k in S.forage){tot++;const [x,y]=k.split(',').map(Number);if(forageHidden(x,y))bad++}}return JSON.stringify({tot,bad})})()`));
ok_('ของป่ายังเกิดตามปกติ',r.tot>1500,JSON.stringify(r));
ok_('ไม่มีของป่าเกิดใต้ป้าย/เสาไฟ/ต้นไม้/บนท่าเรือ',r.bad===0,JSON.stringify(r));
ok_('ช่องใต้ป้ายท่าเรือนับว่าถูกบัง',await E("forageHidden(29,42)"));
await E("closeM&&closeM()");await E("OPT.fp=0;toScene('w');started=true;paused=false;S.forage={'20,43':'for:shell','22,43':'for:coconut'};window.__seen={};drawForage=function(c,k,X,Y){window.__seen[X/TS+','+Y/TS]=k};window.__iv=setInterval(()=>{P.x=21*TS;P.y=43*TS},10)");
await g.p.waitForTimeout(900);
const seen=await E("JSON.stringify(window.__seen)");
ok_('2D วาดหอย/มะพร้าวบนหาดทราย',seen.includes('20,43')&&seen.includes('22,43'),seen);
await E("S.weeds={'19,43':1};S.gr={'20,43':2};window.__w={};const oW=drawWeed,oG=drawGrass;drawWeed=function(X,Y,x,y){window.__w['w'+x+','+y]=1};drawGrass=function(X,Y,x,y){window.__w['g'+x+','+y]=1}");
await g.p.waitForTimeout(700);
const wg=await E("JSON.stringify(window.__w)");
ok_('2D วาดวัชพืช/หญ้าบนหาดทรายด้วย',wg.includes('w19,43')&&wg.includes('g20,43'),wg);
await done(g,'forage-visible')})().catch(e=>{console.error(e);process.exit(1)});
