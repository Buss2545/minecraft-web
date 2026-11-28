/* เสาไฟฟ้าไทยในมหานคร: วาดกลางวัน/ค่ำได้โดยไม่ error และมีเสาครบ */
const {boot,ok,done}=require('./lib.js');
(async()=>{const g=await boot();
 await g.E("closeM();S.day=SL*2+8;S.min=12*60;toScene('i','city');P.x=17*TS;P.y=6*TS;P.moving=false");await g.p.waitForTimeout(700);
 ok(await g.E("curInt.all.filter(f=>f.t==='tpole').length===9&&curInt.all.filter(f=>f.t==='lamp').length===0"),'เมืองใหญ่มีเสาไฟฟ้า 9 ต้น แทนโคมกระดาษเดิม');
 ok(await g.E("curInt.all.filter(f=>f.t==='tpole'&&f.e===1).length===3"),'มีหม้อแปลง 3 ต้น');
 await g.E("S.min=18*60+57");await g.p.waitForTimeout(700);
 ok(await g.E("tpoleNight()>.5"),'ค่ำมีแสงโคมไฟ');
 await g.E("S.min=12*60");await g.p.waitForTimeout(400);
 ok(await g.E("tpoleNight()===0"),'กลางวันไม่เรืองแสง');
 await done(g,'tpole')})();
