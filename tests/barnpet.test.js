// โรงนา (ไม่มีตอนเริ่มเกม → จ้างข้าวหอมสร้าง/ขยายข้ามคืน) + ซื้อ/ขายสัตว์ที่กาฟิว + สัตว์เลี้ยงมาถึงวันที่ 4 (คัทซีนรถสองแถว)
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot({freshPet:1}),E=g.E,wait=ms=>g.p.waitForTimeout(ms);
 /* ---- เริ่มเกม ---- */
 ok(await E("S.barnB===0&&S.bup===0&&S.barnLv===0"),'เริ่มเกม: ยังไม่มีโรงนา');
 ok(await E("S.pet===null&&!!S.petW&&S.petW.t==='dog'"),'เริ่มเกม: ยังไม่มีสัตว์เลี้ยง (รอวันที่ 4)');
 ok(await E("bOff(BID.barn)===true&&isSolid(26,17)===false&&isSolid(25,18)===false"),'ที่โรงนาเป็นที่ว่าง เดินผ่านได้');
 ok(await E("isSolid(BID.barn.x1,BID.barn.y2)===true"),'ช่องป้ายที่ว่างตัน');
 await E("closeM();toScene('w');P.x=26*TS;P.y=21*TS;P.moving=false;enterBld(BID.barn)");await wait(500);
 ok(await E("scene==='w'"),'ที่ว่างเข้าโรงนาไม่ได้');
 await E("closeM();animalShop(NPC.gafiew)");await wait(550);
 ok((await g.modal()).includes('ยังไม่มีโรงนา'),'กาฟิวบอกให้สร้างโรงนาก่อน');
 /* ---- จ้างข้าวหอมสร้างโรงนา ---- */
 await E("closeM();S.money=9000;addInv('wood',100);addInv('stone',60);S.min=10*60;barnBuildMenu()");await wait(550);
 ok((await g.modal()).includes('สร้างโรงนา'),'เมนูสร้างโรงนาที่ข้าวหอม');
 await g.p.click('text=✅ จ้างสร้างโรงนา');await wait(550);
 ok(await E("S.bup===1&&S.money===9000-1500&&isSolid(26,17)===true"),'จ้างแล้วหักเงิน/วัสดุ มีไซต์ก่อสร้าง');
 ok(await E("have('wood')===80&&have('stone')===52"),'หักไม้ 20 หิน 8');
 await E("closeM();barnBuildMenu()");await wait(500);
 ok((await g.modal()).includes('กำลังก่อสร้าง'),'ระหว่างสร้างมีข้อความบอก');
 await E("closeM();toScene('w');P.x=26*TS;P.y=21*TS;");await wait(600);
 await E("S.energy=40;sleepNow(true,'ทดสอบ')");await wait(2500);
 for(let i=0;i<6;i++){await E("closeM()");await wait(550)}
 ok(await E("S.barnB===1&&S.barnLv===0&&S.bup===0&&bOff(BID.barn)===false"),'ตื่นเช้า โรงนาสร้างเสร็จ');
 await E("closeM();toScene('w');P.x=26*TS;P.y=21*TS;enterBld(BID.barn)");await wait(1500);
 ok(await E("scene==='i'&&curInt&&curInt.id==='barn'&&curInt.w===14"),'เข้าโรงนาได้ ห้อง 14 ช่อง');
 /* ---- ซื้อ/ขายสัตว์ที่กาฟิว ---- */
 await E("closeM();toScene('w');S.money=5000;animalShop(NPC.gafiew)");await wait(550);
 ok((await g.modal()).includes('ตลาดสัตว์'),'เมนูตลาดสัตว์');
 await E("(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>x.textContent==='ซื้อ');b.click()})()");await wait(500);
 ok(await E("S.animals.length===1&&S.animals[0].t==='chicken'&&S.money===4600"),'ซื้อไก่ ฿400');
 const pr=await E("animalSellPrice(S.animals[0])");ok(pr>0&&pr<400,'ราคาขายต่ำกว่าราคาซื้อ ('+pr+')');
 await E("(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>x.textContent==='ขาย');b.click()})()");await wait(500);
 await E("(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>x.textContent.startsWith('💰 ขายเลย'));b.click()})()");await wait(500);
 ok(await E("S.animals.length===0&&S.money===4600+"+pr),'ขายสัตว์ได้เงิน');
 ok(await E("(()=>{closeM();barnMenu();return !document.getElementById('modal').innerText.includes('ซื้อสัตว์ใหม่')})()"),'เมนูโรงนาไม่มีซื้อสัตว์แล้ว');
 /* ---- ขยายโรงนา ---- */
 await E("closeM();S.money=40000;addInv('wood',200);addInv('stone',200);barnBuildMenu()");await wait(550);
 await g.p.click('text=✅ จ้างขยายโรงนา');await wait(550);
 ok(await E("S.bup===2"),'จ้างขยายโรงนาขั้น 1');
 await E("closeM();toScene('w');P.x=26*TS;P.y=21*TS;S.energy=40;sleepNow(true,'ทดสอบ')");await wait(2500);
 for(let i=0;i<6;i++){await E("closeM()");await wait(550)}
 ok(await E("S.barnLv===1&&barnCap()===24&&!INT.barn"),'ขยายเป็น 24 ตัว (ภายในถูกสร้างใหม่)');
 ok(await E("mkInt('barn').w===18"),'ห้องโรงนากว้างขึ้นตามระดับ');
 await E("closeM();toScene('w');P.x=20*TS;P.y=21*TS;");await wait(700);
 /* ---- เซฟเก่า ---- */
 ok(await E("(()=>{const c=JSON.parse(JSON.stringify(S));delete c.barnB;c.barnLv=0;c.animals=[{t:'cow'}];return normState(c).barnB===1})()"),'เซฟเก่าที่มีสัตว์ = มีโรงนา');
 ok(await E("(()=>{const c=JSON.parse(JSON.stringify(S));delete c.barnB;c.barnLv=0;c.animals=[];return normState(c).barnB===0})()"),'เซฟเก่าไม่มีสัตว์ = ยังไม่มีโรงนา');
 /* ---- สัตว์เลี้ยงวันที่ 4 ---- */
 await E("closeM();S.pet=null;S.petW={t:'dog',n:'ถุงทอง',fl:1};S.day=3;S.min=9*60;toScene('w');P.x=30*TS;P.y=14*TS;P.moving=false");await wait(900);
 ok(await E("S.pet===null&&!RIDE"),'วันที่ 3 ยังไม่มา');
 await E("S.day=4");await wait(900);
 ok(await E("!!RIDE&&RIDE.pet==='dog'&&RIDE.leg===1"),'วันที่ 4 เริ่มคัทซีนรถสองแถว');
 await wait(2600);
 ok(await E("!!RIDE&&RIDE.stNow&&!!RIDE.stNow.dg"),'ในคัทซีนมีสัตว์เลี้ยงกระโดดลงจากรถ');
 await g.p.screenshot({path:'/tmp/barnpet-ride.png'});
 await wait(6500);
 ok(await E("!RIDE&&!!S.pet&&S.pet.n==='ถุงทอง'&&S.petW===null&&S.petCome===1"),'จบคัทซีน สัตว์เลี้ยงมาอยู่ด้วยกัน');
 ok((await g.modal()).includes('เพื่อนใหม่มาถึงแล้ว'),'การ์ดต้อนรับเพื่อนใหม่');
 /* แมว */
 await E("closeM();S.pet=null;S.petCome=0;S.petW={t:'cat',n:'ส้มจี๊ด',fl:1};S.min=9*60;toScene('w');P.x=30*TS;P.y=14*TS;P.moving=false");await wait(900);
 ok(await E("!!RIDE&&RIDE.pet==='cat'"),'เลือกแมว → แมวมาวันที่ 4');
 await wait(8500);
 ok(await E("!RIDE&&S.pet&&S.pet.t==='cat'"),'แมวมาอยู่ด้วยกัน');
 await done(g,'barnpet')})();
