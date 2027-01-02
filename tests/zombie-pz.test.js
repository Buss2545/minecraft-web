// เกมซอมบี้: เมนูเลือกแบบ Project Zomboid • ปีนหน้าต่าง/รั้ว • ค้นของ • ตายแล้วกลับหน้าแรก
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{ok,done,ROOT}=require('./lib');
const HTML=fs.readFileSync(path.join(ROOT,'public/zombie/index.html'),'utf8');
(async()=>{
 const b=await chromium.launch(),errs=[];const c=await b.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
 await p.route(/fonts\./,r=>r.fulfill({body:''}));await p.route('https://x.test/**',r=>new URL(r.request().url()).pathname==='/zombie/'?r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}):r.fulfill({body:''}));
 const E=s=>p.evaluate(s),w=t=>p.waitForTimeout(t),has=t=>E(`[...document.querySelectorAll('#ctx button')].some(q=>q.textContent.startsWith('${t}')&&!q.disabled)`),
  choose=t=>p.click(`#ctx button:has-text("${t}")`);
 await p.goto('https://x.test/zombie/');await p.click('#bNew');await E("close();hostStep=()=>{};Z=[]");
 /* ค้นของ: กดรัวๆ ต้องค้นเสร็จ และค้นทะลุกำแพงไม่ได้ */
 await E("P.x=7.5;P.y=5.5;P.dir=[0,-1]");for(let i=0;i<5;i++){await E("use()");await w(300)}ok(await E("ovKind==='cont'"),'กดรัวก็ค้นเสร็จ');await E("close()");
 await E("P.x=7.5;P.y=3.5;P.dir=[0,1]");ok(await E("!focus()||focus().k!=='cont'"),'ยืนนอกกำแพงค้นตู้ในบ้านไม่ได้');
 await E("P.x=7.5;P.y=5.5;P.dir=[0,-1];use();openBag(false);close()");await w(1300);ok(await E("!search&&ovKind===''"),'เปิดกระเป๋าแล้วการค้นถูกยกเลิก ไม่เด้งขึ้นทีหลัง');
 /* หน้าต่าง (หอพัก ผนังล่าง x=6 y=11) */
 ok(await E("T(6,11)==='W'"),'มีหน้าต่าง');await E("P.x=6.5;P.y=10.5;P.dir=[0,1];P.bag=[]");
 await p.click('#bUse');ok(await has('เปิด')&&await has('ทุบกระจก')&&!await has('ปีนข้าม'),'หน้าต่างปิด: เปิดหรือทุบได้ ยังปีนไม่ได้');
 await choose('เปิด');await w(100);await p.click('#bUse');await choose('ปีนข้าม');await w(1200);ok(await E("P.y>12&&!P.climb"),'ปีนออกนอกบ้านได้');
 await E("P.dir=[0,-1];act({t:'door',x:6,y:11,op:'toggle'});act({t:'door',x:6,y:11,op:'smash'})");ok(await E("doorOf(6,11).br===1"),'ทุบกระจกได้');
 await p.click('#bUse');await choose('เก็บเศษกระจก');ok(await E("doorOf(6,11).cl===1"),'เก็บเศษกระจก');
 await p.click('#bUse');await choose('ปีนข้าม');await w(1200);ok(await E("P.y<11&&P.bleed===0"),'ปีนกลับเข้าบ้าน ไม่โดนบาด');
 await E("P.dir=[0,1];P.bag=['hammer','plank','nail','nail']");await p.click('#bUse');await choose('ตอกไม้กั้น');ok(await E("doorOf(6,11).pl===1"),'ตอกหน้าต่างแตกได้');
 await p.click('#bUse');ok(!await has('ปีนข้าม'),'กั้นแล้วปีนไม่ได้');await choose('งัดไม้กั้น');ok(await E("doorOf(6,11).pl===0&&count('plank')===1"),'งัดออกได้ไม้คืน');
 /* ปุ่มทำ ต่างจากปุ่มเลือก: ทำทันทีไม่เปิดเมนู */
 await E("P.x=12.5;P.y=10.5;P.dir=[0,1];P.bag=[];Z=[]");const wx=await E("(()=>{const f=focus();return f&&f.k==='win'&&[f.x,f.y]})()");ok(!!wx,'ยืนหน้าหน้าต่างบานที่สอง');
 await w(300);ok(await E("$('#bAtk').textContent==='เปิด'"),'ปุ่มบอกว่าเปิด');await p.click('#bAtk');ok(await E(`!ctx&&doorOf(${wx}).o===1`),'กดทำ = เปิดทันที ไม่มีเมนู');
 await w(300);ok(await E("$('#bAtk').textContent==='ปีน'"),'เปิดแล้วปุ่มเปลี่ยนเป็นปีน');await p.click('#bAtk');await w(1200);ok(await E("!ctx&&P.y>12"),'กดทำ = ปีนข้ามเลย');
 /* พังประตู */
 await E("P.x=9.5;P.y=10.5;P.dir=[0,1];P.bag=['axe'];P.wp='axe';doorOf(9,11).o=0");
 for(let i=0;i<4&&!await E("doorOf(9,11).br");i++){await p.click('#bUse');await choose('ฟันประตู')}ok(await E("doorOf(9,11).br===1"),'ฟันประตูจนพัง');
 /* เมนูตัวเอง และคีย์ Q */
 await E("P.x=6.5;P.y=7.5;P.dir=[1,0];Z=[]");await p.keyboard.press('KeyQ');ok(!await has('ผลัก')&&await has('นั่งพัก'),'เมนูตัวเอง ไม่มีผลักปนแล้ว');await choose('นั่งพัก');ok(await E("P.sit===1"),'นั่งพักได้');
 await p.keyboard.press('KeyQ');await p.keyboard.down('KeyD');await w(250);await p.keyboard.up('KeyD');ok(await E("!ctx&&!P.sit"),'เดินแล้วเมนูปิดและลุก');
 /* รั้ว */
 ok(await E("(()=>{for(let x=36;x<54;x++)if(T(x,32)==='F'&&!blocked(x+.5,31.5,.2)&&!blocked(x+.5,33.5,.2)){P.x=x+.5;P.y=31.5;P.dir=[0,1];return focus()&&focus().k==='fence'}return false})()"),'หน้ารั้วมีปุ่มปีน');await E("use()");await w(1200);ok(await E("P.y>33"),'ปีนรั้วได้');
 /* ตายแล้วกลับหน้าแรกแต่งใหม่หมด */
 await E("LOOK.hair='#3b6fb6';saveLook();die('ทดสอบ')");await p.click('#again');await w(700);
 ok(await E("!running&&LOOK.hair==='#2b1d12'&&$('#nm').value===''"),'กลับหน้าแรก การแต่งตัวถูกล้าง');ok(await E("$('#bCont').style.display==='block'"),'เลือกเข้าเมืองเดิมได้');
 /* เกิดสุ่ม + ศพของเรา */
 await p.click('#bCont');await w(400);await E("close();hostStep=()=>{}");
 ok(await E("W.corpses.length===1&&W.corpses[0].loot.includes('axe')"),'มีศพพร้อมของที่ถืออยู่');
 ok(await E("Math.hypot(P.x-W.corpses[0].x,P.y-W.corpses[0].y)>=11&&!!bldAt(P.x|0,P.y|0)&&!blocked(P.x,P.y)"),'เกิดใหม่สุ่มในตึก ห่างจากศพ');
 const spots=await E("new Set(Array.from({length:20},()=>{const s=respawnSpot();return s.x+','+s.y})).size");ok(spots>8,'จุดเกิดไม่ซ้ำเดิม '+spots);
 await E("Z=[];const c=W.corpses[0];P.x=c.x;P.y=c.y;P.bag=[]");ok(await E("focus().label.startsWith('ค้นศพ')"),'ยืนที่ศพแล้วค้นได้');
 await E("use()");await w(1200);await p.click('#all');await w(200);ok(await E("count('axe')===1&&W.corpses[0].loot.length===0"),'เก็บของคืนจากศพ');
 /* ปุ่มผลักแยก */
 await E("Z=[];P.cd=0;P.sta=100;spawnZombie({x:P.x+.9,y:P.y});Z[0].hp=50");const d0=await E("Math.hypot(Z[0].x-P.x,Z[0].y-P.y)");await p.click('#bShove');ok(await E("Z[0].hp===48&&!ctx&&Z[0].stun>.9")&&await E("Math.hypot(Z[0].x-P.x,Z[0].y-P.y)")>d0,'ปุ่มผลักกดครั้งเดียวผลักได้');
 ok(await E("(()=>{const r=[...document.querySelectorAll('#acts button,#stick,#tools')].map(e=>e.getBoundingClientRect());return r.every((a,i)=>a.left>=0&&a.right<=innerWidth&&r.every((b,j)=>i===j||a.right<=b.left+4||b.right<=a.left+4||a.bottom<=b.top+4||b.bottom<=a.top+4))})()"),'ปุ่มใหม่ไม่ทับกัน');
 /* สตั้นและการกัด */
 await E("hostStep=window._hs||hostStep");await p.reload();await p.click('#bNew');await E("close();Z=[];DIFF[1].day=0;DIFF[1].night=0");
 await E("P.x=6.5;P.y=7.5;P.dir=[1,0];P.bag=['axe'];P.wp='axe';P.cd=0;spawnZombie({x:7.4,y:7.5});Z[0].hp=200;Math.random=()=>.01;attack()");
 ok(await E("Z[0].down===1&&Z[0].stun>2"),'ขวานฟาดล้มและมึน');const h=await E("Z[0].hp");await E("P.cd=0;attack()");ok(await E("Z[0].hp")===h-72,'ตีซ้ำตอนล้มแรงขึ้น');
 await w(900);ok(await E("P.hp===100"),'ซอมบี้ที่ล้มกัดไม่ได้');
 await E("Z[0].stun=0;Z[0].down=0;Z[0].cd=0;Z[0].st=2;Z[0].think=9;Z[0].x=7.2;Z[0].y=7.5");await w(250);ok(await E("Z[0].wind>0&&P.hp===100"),'ง้างก่อนกัด ยังไม่เจ็บ');
 await E("P.cd=0;shove()");await w(700);ok(await E("P.hp===100&&!Z[0].wind"),'ผลักสวนตอนง้าง ไม่โดนกัด');
 await E("P.grace=0;P.hp=100;for(let i=0;i<5;i++)onMsg({t:'bite',dmg:8,from:MYID})");ok(await E("P.hp===92"),'โดนรุมพร้อมกันเจ็บทีเดียว');
 await done({b,errs},'zombie-pz');
})();
