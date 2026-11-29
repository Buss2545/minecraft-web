// ไฟบ้านตามกิจวัตร: มีคนอยู่บ้านและยังไม่นอน = เปิดไฟ • ไม่อยู่/หลับ/กลางวัน = ปิดไฟ
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot();
 const hid=await g.E("NX.namfon.home");
 await g.E("S.rain=false;S.min=19*60;S.npcR.namfon.inside=NX.namfon.home");
 ok(await g.E("houseOn(BID['"+hid+"'])===true"),'19:00 เจ้าของอยู่บ้าน → เปิดไฟ');
 await g.E("S.npcR.namfon.inside=null");
 ok(await g.E("houseOn(BID['"+hid+"'])===false"),'19:00 เจ้าของไม่อยู่บ้าน → ปิดไฟ');
 await g.E("S.npcR.namfon.inside=NX.namfon.home;S.min=23*60");
 ok(await g.E("houseOn(BID['"+hid+"'])===false"),'23:00 หลับแล้ว → ปิดไฟ');
 await g.E("S.min=12*60");
 ok(await g.E("houseOn(BID['"+hid+"'])===false"),'เที่ยงวัน แดดจ้า → ปิดไฟ');
 await g.E("S.rain=true");
 ok(await g.E("houseOn(BID['"+hid+"'])===true"),'ฝนตก อยู่บ้าน → เปิดไฟ');
 ok(await g.E("houseOn(BID.player)===null"),'บ้านผู้เล่นใช้กติกาเดิม');
 await g.E("S.rain=false;S.min=19*60;toScene('w');P.x=20*TS;P.y=10*TS");await g.p.waitForTimeout(800);
 ok(await g.E("WL_B===null&&winLit()===true"),'ไม่ค้าง WL_B หลังวาดเสร็จ');
 await done(g,'houselight')})();
