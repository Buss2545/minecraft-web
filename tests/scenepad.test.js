// ฉากเต็มจอแบบ rideTrip ต้องข้ามได้ด้วยคีย์บอร์ดและจอย (เดิมแตะจอได้อย่างเดียว) + ปุ่มลัดวางคน/ลงจากอ้อมแขนตอนอุ้ม
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p;await E("closeM()");
 await p.evaluate(()=>{window.__pad={id:'Xbox',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.__pad]});
 const press=async i=>{await p.evaluate(i=>{__pad.buttons[i].pressed=true},i);await p.waitForTimeout(150);await p.evaluate(i=>{__pad.buttons[i].pressed=false},i);await p.waitForTimeout(150)};
 await p.waitForTimeout(700); // จอยอุ่นเครื่อง 0.35 วิ
 const ride=async()=>{await E("window.__rd=0;rideTrip('back',null,()=>{window.__rd=1},1)");await p.waitForTimeout(1200)};
 const gone=async()=>{for(let i=0;i<40;i++){if(await E("!document.getElementById('rideCv')"))return true;await p.waitForTimeout(150)}return false};
 await ride();ok(await E("!!document.getElementById('rideCv')"),'ฉากรถเปิดอยู่');
 await press(0);ok(await gone(),'จอยกด A ข้ามฉากรถได้');ok(await E("window.__rd===1"),'ฉากรถจบแล้วเรียก after');
 await ride();await p.keyboard.press('Enter');ok(await gone(),'คีย์บอร์ด Enter ข้ามฉากรถได้');
 // ฉากทำอาหาร
 await E("(()=>{const r=RECIPES[0];cookScene(r,[],()=>{})})()");await p.waitForTimeout(900);ok(await E("!!document.getElementById('cookCv')"),'ฉากทำอาหารเปิด');
 await press(1);for(let i=0;i<30&&await E("!!document.getElementById('cookCv')");i++)await p.waitForTimeout(150);ok(await E("!document.getElementById('cookCv')"),'จอยกด B ข้ามฉากทำอาหารได้');
 // อุ้ม: ลงจากอ้อมแขนด้วยปุ่มลัด
 await E("(()=>{DN.on=1;DN.fun=1;DN.by='zz';DN.byName='เพื่อน';DN.t=999})()");
 ok(await E("MP.carryKey()")===true&&await E("!DN.on"),'carryKey ทำให้คนถูกอุ้มเล่นๆ ลงจากอ้อมแขน');
 ok(await E("MP.carryKey()")===false,'ไม่ได้อุ้มอยู่ → carryKey ไม่ทำอะไร');
 await done(g,'scenepad')})();
