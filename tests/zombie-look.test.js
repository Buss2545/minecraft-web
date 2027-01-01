// เกมซอมบี้: แต่งตัวละคร (จำค่า + เพื่อนเห็น) • แถบของด้านล่าง • ปุ่มทำ
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{ok,done,ROOT}=require('./lib');
const HTML=fs.readFileSync(path.join(ROOT,'public/zombie/index.html'),'utf8');
(async()=>{
 const b=await chromium.launch(),errs=[];const c=await b.newContext({viewport:{width:360,height:720},isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));
 await p.route(/fonts\./,r=>r.fulfill({body:''}));await p.route('https://x.test/**',r=>new URL(r.request().url()).pathname==='/zombie/'?r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}):r.fulfill({body:''}));
 const E=s=>p.evaluate(s);
 await p.goto('https://x.test/zombie/');
 await p.click('#gf');await p.click('[data-k="hair"][data-v="#3b6fb6"]');await p.click('[data-hs="1"]');await p.click('[data-k="skirt"][data-v="1"]');
 const look=await E("JSON.stringify(LOOK)");
 await p.reload();await p.click('#gf');ok(await E("JSON.stringify(LOOK)")===look,'จำการแต่งตัวไว้');
 ok(await E("HSTY.length>20&&HSTY.every(h=>{LOOK.hs=h[0];drawPv();return true})"),'วาดได้ครบทุกทรงผม');
 ok(await E("cleanLook({hair:'red;x',hs:'zzz',top:5,acc:'<b>'},'m').hair==='#2b1d12'&&cleanLook({hs:'zzz'},'m').hs==='short'"),'ค่ารูปลักษณ์แปลกปลอมถูกตัดทิ้ง');
 await p.evaluate(s=>{LOOK=JSON.parse(s);saveLook()},look);
 await p.click('#bNew');await E("close();Z=[]");ok(await E("P.look.hair==='#3b6fb6'&&P.look.skirt===1"),'เริ่มเกมด้วยตัวที่แต่ง');
 await E("P.bag=['can','axe'];P.hun=50");await p.waitForTimeout(400);
 await p.click('#tools [data-i="0"]');ok(await E("P.wp==='axe'"),'แตะช่องเพื่อถืออาวุธ');
 await p.waitForTimeout(300);await p.keyboard.press('Digit2');ok(await E("P.hun>50&&count('can')===0"),'กดเลขเพื่อกิน');
 ok(await E("(()=>{const r=[...document.querySelectorAll('#acts button,#stick,#tools')].map(e=>e.getBoundingClientRect());return r.every((a,i)=>a.left>=0&&a.right<=innerWidth&&r.every((b,j)=>i===j||a.right<=b.left+4||b.right<=a.left+4||a.bottom<=b.top+4||b.bottom<=a.top+4))})()"),'จอ 360: ปุ่มกลม จอย แถบของ ไม่ล้นไม่ทับ');
 ok(await E("Math.abs(document.querySelector('#bAtk').offsetWidth-document.querySelector('#bAtk').offsetHeight)<2"),'ปุ่มทำเป็นวงกลม');
 await done({b,errs},'zombie-look');
})();
