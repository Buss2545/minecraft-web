// ใบสั่งยืนขวางถนน → แจ้งเตือน → จ่ายที่สถานีตำรวจ
const {boot,ok,done}=require('./lib');
(async()=>{console.log('tickets');const g=await boot(),{E,p}=g;
 await E("closeM();S.day=10;S.min=9*60;S.money=500;S.law={n:{},paid:0,k:{},kd:0,last:{}};toScene('w')");
 // ตั้งรถวิ่งเข้าหาผู้เล่นที่ยืนนิ่งบนเลน
 const setup="P.x=40.5*TS;P.y=14.5*TS;P.moving=false;const c={id:'t1',ri:0,s:1,L:99,x:38,y:14.5,dir:'r',al:1,k:'car',col:'#c33',pax:0,hk:0};CARS.length=0;CARS.push(c);";
 const run="(async()=>{"+setup+"for(let i=0;i<260;i++){if(!CARS.includes(c))CARS.push(c);P.x=40.5*TS;P.y=14.5*TS;lawRoad();await new Promise(r=>setTimeout(r,12))}return JSON.stringify([lawGet().n.road|0,(lawGet().tk||[]).length])})()";
 const r1=JSON.parse(await p.evaluate("window.__ev?0:0")||'0'||'0');
 await E("window.__r=null;"+"(async()=>{"+setup+"for(let i=0;i<260;i++){if(!CARS.includes(c))CARS.push(c);P.x=40.5*TS;P.y=14.5*TS;lawRoad();await new Promise(r=>setTimeout(r,12))}window.__r=[lawGet().n.road|0,(lawGet().tk||[]).length]})()");
 await p.waitForTimeout(3800);
 let r=await E("window.__r");ok(r&&r[0]===1&&r[1]===0,'ครั้งแรก: ตักเตือน ไม่มีใบสั่ง '+JSON.stringify(r));
 await E("_LR.cd=0;window.__r=null;(async()=>{"+setup+"for(let i=0;i<260;i++){if(!CARS.includes(c))CARS.push(c);P.x=40.5*TS;P.y=14.5*TS;lawRoad();await new Promise(r=>setTimeout(r,12))}window.__r=[lawGet().n.road|0,(lawGet().tk||[]).length]})()");
 await p.waitForTimeout(3800);
 r=await E("window.__r");ok(r&&r[0]===2&&r[1]===1,'ครั้งที่ 2: ออกใบสั่ง 1 ใบ '+JSON.stringify(r));
 ok(await E("S.money")===500,'ใบสั่งไม่หักเงินทันที');
 // เดินอยู่ ไม่ผิด
 await E("_LR.cd=0;_LR.t=0");
 // จ่ายที่สถานีตำรวจ
 await E("toScene('i','police');policeMenu()");await p.waitForTimeout(500);
 ok(/ใบสั่งค้างชำระ 1 ใบ/.test(await E("document.querySelector('.card')?document.querySelector('.card').innerText:''")),'เคาน์เตอร์ตำรวจแสดงใบสั่งค้าง');
 await E("tkPay(0)");ok(await E("S.money")===460&&(await E("(lawGet().tk||[]).length"))===0,'จ่าย ฿40 แล้วใบสั่งหาย');
 // เลยกำหนด +50%
 await E("lawGet().tk=[{id:'road',f:40,d:S.day-9}]");ok(await E("tkFee(lawGet().tk[0])")===60,'ค้างเกิน 7 วัน ปรับเพิ่ม 50%');
 await E("lawGet().dd=0;lawDecay()");await p.waitForTimeout(3000);
 ok(/ใบสั่งค้างชำระ/.test(await E("document.body.innerText")),'มีแจ้งเตือนใบสั่งค้างชำระ');
 await done(g,'tickets')})().catch(e=>{console.error(e);process.exit(1)});
