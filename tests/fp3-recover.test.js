const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
 await E("(()=>{trafficTick=()=>{};OPT.fp=1;scene='w';S.day=6;S.min=12*60;P.x=30*TS;P.y=12.5*TS})()");await p.waitForTimeout(1200);
 ok(await E("FPG.ok===true"),'3D เปิดอยู่ตอนเริ่ม');
 /* 1) WebGL หลุด (มือถือสลับแอป) แล้วคืนมา → ต้องกลับมาเป็น 3D เอง */
 await E("(()=>{window.__x=FPG.gl.getExtension('WEBGL_lose_context');__x.loseContext()})()");await p.waitForTimeout(700);
 ok(await E("FPG.ok===false&&FPG.lost===1"),'WebGL หลุด → ใช้ภาพสำรองชั่วคราว');
 await E("__x.restoreContext()");await p.waitForTimeout(1500);
 ok(await E("FPG.ok===true&&!FPG.lost"),'WebGL คืนมา → สร้าง 3D ใหม่เอง ไม่ค้างโหมด 2D');
 const fr=await E("(()=>{const n=F3.n;return n})()");ok(fr>1000,'วาด 3D ต่อได้หลังคืน ('+fr+' จุด)');
 /* 2) ตัวละครตัวเดียวพัง ต้องไม่ล้มทั้งเฟรม/ไม่ปิด 3D */
 await E("(()=>{window.__f=f3person;f3person=function(){throw new Error('boom')};})()");await p.waitForTimeout(900);
 ok(await E("FPG.ok===true"),'ตัวละครพัง ไม่ปิด 3D ทั้งเกม');
 await E("f3person=__f");await p.waitForTimeout(600);
 /* 3) พังทั้งเฟรมต่อเนื่อง → ปิดชั่วคราวแล้วลองเปิดใหม่เอง */
 await E("(()=>{window.__r=f3present;f3present=function(){throw new Error('boom2')}})()");await p.waitForTimeout(2500);
 ok(await E("FPG.ok===false&&FPG.retry>0"),'พังต่อเนื่อง → ปิดชั่วคราวพร้อมตั้งเวลาลองใหม่');
 await E("f3present=__r");await p.waitForTimeout(6000);
 ok(await E("FPG.ok===true"),'แก้แล้วเปิด 3D กลับมาเองภายในไม่กี่วินาที (ไม่ถาวร)');
 await done(g,'fp3-recover')})().catch(e=>{console.error(e);process.exit(1)});
