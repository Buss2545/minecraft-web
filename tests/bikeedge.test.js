/* ขี่จักรยาน/มอเตอร์ไซค์ (ก้าวทีละหลายพิกเซล) ต้องข้ามรอยต่อหมู่บ้าน↔ไร่กาฟิวได้ทั้งสองฝั่ง */
const {boot,ok,done}=require('./lib.js');
(async()=>{const g=await boot();
 await g.E("closeM();S.min=12*60;S.moto=1;S.bike=1;toScene('w')");
 /* จำลองการขี่ชิดกำแพง: ก้าวทีละ 6px จนชน แล้วดูว่าฟังก์ชันเปลี่ยนฉากทำงานไหม */
 await g.E("P.x=(WXM+1)*TS-60;P.y=13.5*TS;P.dir='r'");
 await g.E("for(let i=0;i<30;i++){tryMove(6,0)}P.moving=true;edgeTick()");await g.p.waitForTimeout(2500);
 ok(await g.E("P.x>=NX0*TS"),'ขี่จากถนนหมู่บ้าน → ไร่กาฟิวได้ (ก้าวละ 6px)');
 await g.E("P.moving=false");await g.p.waitForTimeout(500);
 await g.E("P.x=NX0*TS+60;P.y=13.5*TS;P.dir='l'");
 await g.E("for(let i=0;i<30;i++){tryMove(-6,0)}P.moving=true;edgeTick()");await g.p.waitForTimeout(2500);
 ok(await g.E("P.x<NX0*TS"),'ขี่จากไร่กาฟิว → ถนนหมู่บ้านได้');
 await done(g,'bikeedge')})();
