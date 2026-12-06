const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 for(const full of [0,1]){
  const r=JSON.parse(await E(`(()=>{${full?'addFull&&addFull(200);':''}S.money=999;cityFood();const rows=[...M.querySelectorAll('.shopRow')];return JSON.stringify({n:rows.length,bad:rows.some(r=>/\\[object/.test(r.innerText)),cv:rows.filter(r=>r.querySelector('.sIc canvas')).length,nm:rows.map(r=>r.querySelector('.sTx b').innerText)})})()`));
  ok(r.n===3,'ร้านอาหารริมทาง มี 3 รายการ (อิ่ม='+full+')');
  ok(!r.bad,'ไม่มีข้อความ [object HTMLCanvasElement]');
  ok(r.cv===3,'ไอคอนอาหารเป็นรูปจริงทุกรายการ');
  ok(r.nm.some(x=>x.includes('ก๋วยเตี๋ยวเรือ'))&&r.nm.some(x=>x.includes('ข้าวมันไก่'))&&r.nm.some(x=>x.includes('ชาเย็น')),'ชื่อเมนูครบ');
  await E("closeM()")}
 await done(g,'city-food')})().catch(e=>{console.error(e);process.exit(1)});
