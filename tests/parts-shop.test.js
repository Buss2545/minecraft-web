const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM();S.money=900000;const t=strGet();t.ssd=0;t.ups=0");
 await E("shop('phone','pc')");await p.waitForTimeout(700);
 const names=JSON.parse(await E("JSON.stringify([...M.querySelectorAll('.shopRow .sTx')].map(e=>[e.querySelector('b').textContent,(e.querySelector('small')||{}).textContent||'']))"));
 ok(names.some(([n,d])=>n==='ฮาร์ดดิสก์/SSD: SSD SATA 512 GB (~520 MB/s)'&&d.includes('HDD เก่า 500 GB (7200 รอบ ~110 MB/s)')),'ชื่อดิสก์ไม่ถูกตัดครึ่ง');
 ok(names.some(([n,d])=>n==='เครื่องสำรองไฟ UPS: UPS 600VA'&&d.includes('ไม่มี (เสียบปลั๊กตรง)')),'ชื่อ UPS ไม่ถูกตัดครึ่ง');
 ok(names.every(([n,d])=>[n,d].every(s=>s.split('(').length===s.split(')').length)),'ไม่มีวงเล็บค้างครึ่งเดียว');
 ok(await E("!WEB_DESC.shop.includes('พรุ่งนี้')"),'ช้อปสุขบอกเวลาส่งตรงกับที่ได้จริง');
 await done(g,'parts-shop')})().catch(e=>{console.error(e);process.exit(1)});
