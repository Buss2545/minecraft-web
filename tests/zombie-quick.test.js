// เกมซอมบี้: ช่องลัดแบ่งหมวด กดได้ขณะเดิน และคุยกับชาวบ้านไม่แย่งปุ่มประตู
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{ok,done,ROOT}=require('./lib');
const HTML=fs.readFileSync(path.join(ROOT,'public/zombie/index.html'),'utf8');
(async()=>{
 const b=await chromium.launch(),errs=[],c=await b.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));
 await p.route(/fonts\./,r=>r.fulfill({body:''}));await p.route('https://x.test/**',r=>new URL(r.request().url()).pathname==='/zombie/'?r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}):r.fulfill({body:''}));
 await p.goto('https://x.test/zombie/');await p.click('#bNew');const E=s=>p.evaluate(s),w=t=>p.waitForTimeout(t);await E("close();hostStep=()=>{};Z=[]");
 const cdp=await c.newCDPSession(p),touch=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
 const mid=s=>E(`(()=>{const r=$('${s}').getBoundingClientRect();return {x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()`);
 await E("P.bag=['axe','knife','pistol','ammo','band','can','water','nail'];P.wp=null");await w(200);
 ok(await E("CATS.map((c,i)=>slotItem(i)).join()===',axe,pistol,band,can,,,'")||await E("['axe','knife'].includes(slotItem(1))&&slotItem(2)==='pistol'&&slotItem(3)==='band'&&['can','water'].includes(slotItem(4))&&!slotItem(5)"),'ช่องแบ่งหมวด หมัด อาวุธ ปืน ยา กิน และช่องว่าง');
 /* นิ้วหนึ่งกดจอยค้าง อีกนิ้วแตะช่อง */
 const s1=await mid('#stick'),t2=await mid('#tools [data-i="2"]'),walk={x:s1.x+40,y:s1.y,id:1};
 await touch('touchStart',[{...s1,id:1}]);await touch('touchMove',[walk]);await touch('touchStart',[walk,{...t2,id:2}]);await touch('touchEnd',[{...t2,id:2}]);await w(100);
 ok(await E("P.wp==='pistol'&&stick[0]>.5"),'เดินอยู่ก็แตะช่องปืนได้');
 const bag=await mid('#bBag');await touch('touchStart',[walk,{...bag,id:3}]);await touch('touchEnd',[{...bag,id:3}]);await w(100);ok(await E("ovKind==='bag'"),'เดินอยู่ก็เปิดกระเป๋าได้');
 await touch('touchEnd',[]);await E("close();stick=[0,0]");await w(400);
 await p.tap('#tools [data-i="0"]');ok(await E("P.wp===null"),'ช่อง 1 คือหมัด');
 await p.tap('#tools [data-i="1"]');const first=await E("P.wp");ok(await E("catOf(P.wp)==='melee'"),'ช่อง 2 หยิบอาวุธตี');
 await p.tap('#tools [data-i="1"]');await w(450);ok(await E("ovKind==='quick'&&$('#box').querySelectorAll('[data-q]').length===2"),'แตะซ้ำเพื่อเปลี่ยนอาวุธในหมวด');
 await p.tap(first==='axe'?'[data-q="knife"]':'[data-q="axe"]');ok(await E(`P.wp!=='${first}'&&slotItem(1)===P.wp`),'เลือกแล้วช่องจำไว้');
 /* กดค้าง และช่องว่าง */
 const t6=await mid('#tools [data-i="5"]');await p.touchscreen.tap(t6.x,t6.y);await w(450);ok(await E("ovKind==='quick'"),'แตะช่องว่างเพื่อเลือกของ');
 await p.tap('[data-q="water"]');ok(await E("slotItem(5)==='water'"),'ใส่น้ำในช่อง 6');
 const t5=await mid('#tools [data-i="4"]');await touch('touchStart',[{...t5,id:5}]);await w(700);await touch('touchEnd',[]);await w(400);ok(await E("ovKind==='quick'&&count('can')===1&&count('water')===1"),'กดค้างเปิดรายการ ของยังไม่ถูกใช้');await E("close()");
 await E("bagTab='items';bagSel='band';openBag(false)");await p.tap('#box [data-q="band"]');ok(await E("slotItem(6)==='band'"),'ใส่ปุ่มลัดจากกระเป๋าได้');await E("close()");
 await p.keyboard.press('Digit6');ok(await E("count('water')===0"),'กดเลข 6 ใช้ของในช่อง');
 /* ชาวบ้านกับประตู */
 await E("const n=NPCS[0];P.x=n.x;P.y=n.y+1;P.dir=[0,1];P.bag=[]");ok(await E("!focus()||focus().k!=='npc'"),'หันหลังให้ป้าศรี ปุ่มทำไม่แย่งไปคุย');
 await E("P.y=24.45;P.dir=[0,1]");ok(await E("focus()&&focus().k==='door'"),'ยืนที่ประตูบ้านป้าศรีแล้วเปิดประตูได้');
 await E("P.y=NPCS[0].y+1;P.dir=[0,-1]");ok(await E("focus().k==='npc'"),'หันหน้าหาแล้วคุยได้');
 await E("P.x=NPCS[0].x+.1;P.y=NPCS[0].y");await w(200);ok(await E("dist(P.x,P.y,NPCS[0].x,NPCS[0].y)>=.5"),'เดินทับชาวบ้านไม่ได้');
 if(process.env.SHOT){await E("P.bag=['axe','pistol','ammo','band','can'];P.wp='axe'");await w(300);await p.screenshot({path:process.env.SHOT+'/quick.png'})}
 await done({b,errs},'zombie-quick');
})();
