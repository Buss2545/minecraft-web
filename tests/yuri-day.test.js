const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{S.day=84;const a=yuriHere();S.day=85;const b=yuriHere();yuSync();const c=NPCS.some(n=>n.id==='yuri');S.min=8*60;updateNPCs(.1);return JSON.stringify({a,b,c,yd:YU_DAY,yr:yearN()})})()`));
 ok(r.yd===85&&r.yr===2,'YU_DAY = 85 (ปีที่ 2)');
 ok(r.a===false,'วันที่ 84 ยังไม่มียูริ');
 ok(r.b===true&&r.c===true,'วันที่ 85 ยูริมาถึงและอยู่ในรายชื่อ NPC');
 await done(g,'yuri-day')})().catch(e=>{console.error(e);process.exit(1)});
