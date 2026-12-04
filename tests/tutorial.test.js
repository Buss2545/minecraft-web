const {boot,done,ok}=require('./lib');
(async()=>{
 const g=await boot(),{E,p}=g;
 // 1) หน้าสร้างตัวละคร: มีตัวเลือกสอน/ไม่สอน -> ดูใน DOM เกมใหม่
 ok(await p.evaluate(()=>!!document.getElementById('tutSeg')),'มีตัวเลือกคู่มือที่หน้าสร้างตัวละคร');
 await E("closeM()");
 await E("S.tut={on:1}");await p.waitForTimeout(600);
 const bar=()=>p.evaluate(()=>{const b=document.getElementById('tutBar');return b.classList.contains('on')?b.innerText:''});
 ok(/เดิน/.test(await bar()),'ขั้น 1: เดิน');
 await E("P.x+=5*TS");await p.waitForTimeout(500);
 ok(/ลุงชัย/.test(await bar()),'ขั้น 2: คุยลุงชัย');
 await E("S.talkedSet.chai=1");await p.waitForTimeout(500);
 ok(/ขุดดิน/.test(await bar()),'ขั้น 3: ขุดดิน');
 ok(await E("!!tutTile(0)"),'มีจุดให้ลูกศรชี้ (ขุด)');
 await E("(()=>{const k='14,26';S.soil[k]={w:0,c:null,td:S.day}})()");await p.waitForTimeout(500);
 ok(/ปลูก/.test(await bar()),'ขั้น 4: ปลูก');
 await E("S.soil['14,26'].c={t:Object.keys(CROPS)[0],d:0};S.stat.plant=1");await p.waitForTimeout(500);
 ok(/รดน้ำ/.test(await bar()),'ขั้น 5: รดน้ำ');
 await E("S.stat.water=1");await p.waitForTimeout(500);
 ok(/รอพืชโต/.test(await bar()),'ขั้น 6: รอพืชโต');
 await E("S.soil['14,26'].c.d=99");await p.waitForTimeout(500);
 ok(/เก็บเกี่ยว/.test(await bar())&&await E("!!tutTile(3)"),'พืชโต -> เก็บเกี่ยว');
 await E("S.stat.harvest=1");await p.waitForTimeout(500);
 ok(/ลังขาย/.test(await bar()),'ขั้น 7: ส่งขาย');
 await E("S.stat.ship=1");await p.waitForTimeout(500);
 ok(/ภารกิจ/.test(await bar()),'ขั้น 8: ภารกิจ');
 await E("menu('quest')");await p.waitForTimeout(600);await E("closeM()");await p.waitForTimeout(600);
 ok(await bar()==='' && await E("S.tut.fin===1&&S.tut.on===0"),'จบคู่มือแล้วซ่อนแถบ');
 await E("menu('settings')");await p.waitForTimeout(500);
 ok(/คู่มือมือใหม่/.test(await p.evaluate(()=>document.body.innerText)),'ตั้งค่ามีสวิตช์คู่มือ');
 await E("closeM()");
 // ปิดด้วยปุ่ม
 await E("S.tut={on:1};TUTC.t=-9");await p.waitForTimeout(500);
 await p.evaluate(()=>document.getElementById('tutX').click());await p.waitForTimeout(500);
 ok(await bar()===''&&await E("S.tut.on===0"),'ปุ่มปิดคู่มือใช้ได้');
 // เซฟเก่า (ไม่มี S.tut) ไม่แสดง
 await E("delete S.tut;TUTC.t=-9");await p.waitForTimeout(500);ok(await bar()==='','เซฟเก่าไม่มีคู่มือ');
 await done(g,'tut')})().catch(e=>{console.error(e);process.exit(1)});
