// วันหิมะตก (ฤดูหนาววันที่ 25): ไอคอนนาฬิกา เกล็ดหิมะทุกฉาก (หมู่บ้าน/เมือง/สารใจ/ฉากนั่งรถ) ไม่มี error
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot();
 await g.E("S.day=SL*2+25;S.min=10*60;S.rain=false;closeM();toScene('w');P.x=30*TS;P.y=14*TS;P.moving=false");await g.p.waitForTimeout(900);
 ok(await g.E("snowDay()===true"),'วันที่ 25 ฤดูหนาว = วันหิมะตก');
 ok((await g.p.evaluate("document.getElementById('hdClock').textContent")).startsWith('🌨'),'นาฬิกาแสดงไอคอนหิมะในหมู่บ้าน');
 for(const sc of ['city','hometown']){await g.E("toScene('i','"+sc+"');P.x=22*TS;P.y=13*TS");await g.p.waitForTimeout(700);
  ok((await g.p.evaluate("document.getElementById('hdClock').textContent")).startsWith('🌨'),'นาฬิกาแสดงไอคอนหิมะใน '+sc)}
 await g.E("S.min=22*60;toScene('w');P.x=30*TS;P.y=14*TS");await g.p.waitForTimeout(700);
 await g.E("S.min=10*60;toScene('w');P.x=76*TS;P.y=13.5*TS;P.moving=false");
 await g.E("rideTrip('go',null,()=>{},0,{bg:['village','town'],dest:'สารใจ'})");await g.p.waitForTimeout(1500);
 await g.E("S.day=SL*2+24;closeM()");
 ok(await g.E("snowDay()===false"),'วันที่ 24 ไม่ใช่วันหิมะ');
 await done(g,'snowday')})();
