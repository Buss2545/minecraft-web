// เกมซอมบี้: ช่องสวมใส่ ปืนลูกซอง ของบนพื้น ตัดไม้ สร้างของ ชาวบ้านแลกของ สกิล แอดมินของดรอป
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{ok,done,ROOT}=require('./lib');
const HTML=fs.readFileSync(path.join(ROOT,'public/zombie/index.html'),'utf8');
(async()=>{
 const b=await chromium.launch(),errs=[];
 const open=async(role,vp)=>{const c=await b.newContext({viewport:vp||{width:360,height:740},isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
  await p.route(/fonts\./,r=>r.fulfill({body:''}));await p.route('https://x.test/**',r=>{const u=new URL(r.request().url()).pathname;return u==='/zombie/'?r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}):u==='/api/auth/me'?r.fulfill({json:{user:role?{role}:null}}):r.fulfill({body:''})});
  await p.goto('https://x.test/zombie/');await p.waitForTimeout(200);await p.click('#bNew');await p.evaluate("close();window.hs=hostStep;hostStep=()=>{};Z=[]");return p};
 const p=await open(),E=s=>p.evaluate(s),w=t=>p.waitForTimeout(t);
 /* สวมใส่ */
 await E("P.bag=['vest','helmet','backpack','boots','jacket'];openBag(false)");
 for(const k of ['vest','helmet','backpack','boots','jacket']){await p.click(`[data-s="${k}"]`);await p.click(`[data-u="${k}"]`)}
 ok(await E("P.eq.armor==='vest'&&P.eq.head==='helmet'&&P.eq.back==='backpack'&&P.bag.length===0"),'สวมเกราะ หมวก เป้ รองเท้า เสื้อ จากกระเป๋าได้');
 ok(await E("bagMax()===30&&defense()>.5&&defense()<=.6"),'เป้เพิ่มน้ำหนักที่แบกได้ เกราะกันกัด');
 ok(await E("document.querySelector('#box').scrollWidth<=document.querySelector('#box').clientWidth+1"),'หน้ากระเป๋าไม่ล้นจอมือถือ');
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/bag.png'});
 await p.click('[data-tab="body"]');await p.click('#doll [data-off="head"]');ok(await E("!P.eq.head&&count('helmet')===1"),'แตะช่องเพื่อถอด');await E("close()");
 await E("P.hp=100;P.grace=0;Math.random=()=>.99;onMsg({t:'bite',dmg:20,from:1})");ok(await E("P.hp>88"),'โดนกัดเบาลงเมื่อใส่เกราะ');
 /* ลูกซอง */
 await E("P.x=6.5;P.y=7.5;P.dir=[1,0];P.bag=['shotgun','shell','shell'];P.wp='shotgun';P.cd=0;Z=[];for(const dy of [0,.5,-.5]){spawnZombie({x:8,y:7.5+dy});}Z.forEach(z=>z.hp=50);attack()");
 ok(await E("count('shell')===1&&Z.length===0&&P.sk.shoot>0"),'ลูกซองโดนหลายตัว ใช้กระสุนหนึ่งนัด ได้สกิลยิง');
 /* ทิ้งแล้วเก็บ */
 await E("W.ground=[];P.bag=['axe','banana'];bagTab='items';openBag(false)");await p.click('[data-s="banana"]');await p.click('[data-d="banana"]');await E("close()");
 ok(await E("W.ground.length===1&&count('banana')===0"),'ทิ้งของลงพื้นได้');
 ok(await E("focus().k==='ground'"),'ยืนใกล้ของที่ตกแล้วมีปุ่มเก็บ');await E("use()");ok(await E("W.ground.length===0&&count('banana')===1"),'เก็บคืนได้');
 /* ตัดไม้ */
 const tr=await E("(()=>{for(let y=1;y<48;y++)for(let x=1;x<NW-1;x++)if(MAP[y][x]==='T'&&!blocked(x-.5,y+.5)){P.x=x-.5;P.y=y+.5;P.dir=[1,0];return [x,y]}})()");
 ok(await E("focus().k==='tree'"),'หันหน้าเข้าต้นไม้แล้วตัดได้');for(let i=0;i<5;i++){await E("P.cd=0;P.sta=100;if(focus()&&focus().k==='tree')use()")}
 ok(await E(`T(${tr})==='.'&&W.ground.filter(q=>q.k==='log').length>=2&&P.sk.carp>0`),'ต้นไม้ล้ม ได้ท่อนไม้และสกิลช่างไม้');
 /* คราฟต์และสร้าง */
 await E("P.bag=['log','log','log','axe','hammer','nail','nail','nail','nail','nail','nail','nail','nail'];bagTab='craft';openBag(false)");
 const idx=o=>E(`RECIPES.findIndex(r=>r.out==='${o}')`);for(let i=0;i<3;i++)await p.click(`[data-c="${await idx('plank')}"]`);
 ok(await E("count('plank')>=9"),'เลื่อยท่อนไม้เป็นแผ่นไม้');await p.click(`[data-c="${await idx('crate')}"]`);await p.click('[data-tab="items"]');await p.click('[data-s="crate"]');await p.click('[data-u="crate"]');
 ok(await E("Object.values(W.built).some(q=>q.t==='Z')"),'สร้างลังเก็บของและวางได้');
 ok(await E("focus().label==='เปิดลังเก็บของ'"),'เปิดลังได้');await E("P.bag.push('water');openBag(false)");await p.click('[data-s="water"]');await p.click('[data-p="water"]');await E("close()");
 ok(await E("Object.values(W.built)[0].loot.includes('water')&&count('water')===0"),'เก็บของใส่ลัง');
 await E("use()");await w(1200);await p.click('#all');await w(100);ok(await E("count('water')===1"),'หยิบจากลัง');
 await E("openCtx()");await p.click('#ctx button:has-text("รื้อ")');ok(await E("Object.keys(W.built).length===0&&count('crate')===1"),'รื้อแล้วได้ลังคืน');
 ok(await E("(()=>{P.x=6.5;P.y=7.5;P.dir=[1,0];P.bag=['wall'];P.sta=100;place('wall');return T(7,7)==='X'&&blocked(7.5,7.5)&&!los(6.5,7.5,8.5,7.5)})()"),'กำแพงไม้กั้นทางและบังสายตา');
 await p.reload();await p.click('#bCont');await w(300);await E("close();Z=[]");ok(await E(`T(${tr})==='.'&&T(7,7)==='X'`),'โหลดเซฟแล้วต้นที่ตัดและกำแพงยังอยู่');
 ok(await E("P.eq.armor==='vest'&&P.sk.carp>0"),'ของที่สวมและสกิลอยู่ในเซฟ');
 const p2=await open(),E2=s=>p2.evaluate(s);
 /* ซอมบี้ทุบกำแพง: ล้อมตัวไว้สี่ด้าน (ในบ้าน) มันเดินอ้อมไม่ได้จึงทุบ */
 await E2("Z=[];W.built={};for(const k of ['5,7','7,7','6,6','6,8'])W.built[k]={t:'X',hp:7};applyMap();P.x=6.5;P.y=7.5;DIFF[1].day=0;DIFF[1].night=0;spawnZombie({x:8.4,y:7.5});const z=Z[0];z.st=2;z.forget=9;z.think=99;z.cd=0");
 await E2("for(let i=0;i<60&&Object.keys(W.built).length===4;i++)window.hs(.1)");ok(await E2("Object.keys(W.built).length<4"),'ซอมบี้ทุบกำแพงพังได้');
 /* เตา */
 ok(await E2("(()=>{const c=CONT.length;for(let y=1;y<48;y++)for(let x=1;x<NW-1;x++)if(MAP[y][x]==='S')for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1]])if(T(x+i,y+j)==='f'){P.x=x+i+.5;P.y=y+j+.5;P.dir=[-i,-j];Z=[];W.ground=[];const f=focus();if(f&&f.k==='stove')return true}return false})()"),'ยืนหน้าเตา');
 await E2("close();P.bag=['noodle','water','dirty']");await p2.click('#bAtk');
 ok(await E2("ovKind==='stove'&&!$('#doll')&&$('#box').innerText.includes('ต้มน้ำคลอง')&&[...$('#box').querySelectorAll('[data-c]')].filter(b=>!b.disabled).length===2"),'กดทำที่เตา เปิดหน้าเตา ไม่ใช่กระเป๋า');
 if(process.env.SHOT)await p2.screenshot({path:process.env.SHOT+'/stove.png'});
 await p2.click('[data-c]:not([disabled])');ok(await E2("ovKind==='stove'&&count('soup')===1&&count('noodle')===0"),'ต้มบะหมี่ที่เตาได้');await E2("close()");

 /* ช่องกระเป๋าและแท็บ */
 await E2("close();bagTab='items';bagSel='';P.bag=['band','band','anti','syringe','axe','cap','vest','water'];P.eq={};openBag(false)");
 ok(await E2("$('#box').querySelectorAll('.tabs button').length===5&&$('#box').querySelectorAll('.grid .slot').length===16&&!$('#doll')&&!$('#box').innerText.includes('ต้มน้ำคลอง')"),'แท็บของเป็นช่อง 16 ช่อง แยกจากคราฟต์และตัว');
 if(process.env.SHOT)await p2.screenshot({path:process.env.SHOT+'/t-items.png'});
 await p2.click('[data-tab="body"]');ok(await E2("!!$('#doll')&&$('#box').querySelectorAll('.zones span').length===6&&!!$('#box [data-s=\"vest\"]')&&!$('#box [data-s=\"water\"]')"),'แท็บตัวเรา: ชุด โซนร่างกาย และเสื้อผ้าในกระเป๋าอยู่ด้วยกัน');
 await p2.click('[data-s="vest"]');await p2.click('[data-u="vest"]');ok(await E2("zoneDef('torso')>0&&zoneDef('legl')===0"),'เกราะกันเฉพาะส่วนที่คลุม');
 if(process.env.SHOT)await p2.screenshot({path:process.env.SHOT+'/t-body.png'});
 /* บาดแผลและรักษา */
 await E2("P.wounds=[];addWound('arml','bite',1);P.bleed=40;P.inf=50;P.hp=60;medSel='arml'");await p2.click('[data-tab="med"]');
 ok(await E2("$('#fig [data-z=\"arml\"]').classList.contains('hurt')"),'แผนร่างกายแสดงแขนที่บาดเจ็บ');
 if(process.env.SHOT)await p2.screenshot({path:process.env.SHOT+'/t-med.png'});
 await p2.click('[data-med="band"]');ok(await E2("!!$('.doing')"),'มีอนิเมชั่นระหว่างรักษา');await w(1200);ok(await E2("P.wounds[0].bd===1&&P.bleed===0&&count('band')===1"),'พันแผลตรงส่วนนั้น เลือดหยุด');
 const inf=await E2("P.inf");await p2.click('[data-med="syringe"]');await w(1200);ok(await E2(`P.inf<${inf}-30&&count('syringe')===0`),'ฉีดยาต้านเชื้อได้');await E2("close();bagTab='items';P.wounds=[];P.inf=0;P.bleed=0;P.eq={}");
 /* ประตู: ปิดทับตัวไม่ได้ เดินเข้าช่องแบบเฉียงมุมได้ และหลุดจากการติด */
 await E2("Z=[];W.doors={};P.x=9.5;P.y=11.5;P.bag=[];doorOf(9,11).o=1;P.dir=[0,1]");await E2("act({t:'door',x:9,y:11,op:'toggle'})");ok(await E2("doorOf(9,11).o===1"),'ยืนคาประตูอยู่ ประตูไม่ปิดทับ');
 await E2("P.x=9.86;P.y=10.7");for(let i=0;i<40;i++)await E2("if(!move(P,0,.05,.27))slide(P,0,.05,.27)");ok(await E2("P.y>12"),'เดินชนวงกบแล้วเลื่อนเข้าช่องประตูได้');
 await E2("P.x=9.5;P.y=11.5;doorOf(9,11).o=0;unstick(P,.25)");ok(await E2("!blocked(P.x,P.y,.25)"),'ถ้าติดอยู่ในประตูจะถูกดันออกมา');await E2("W.doors={}");
 /* ศพซอมบี้ */
 await E2("W.dead=[];Z=[];P.x=12.5;P.y=15.5;spawnZombie({x:13.5,y:15.5});Z[0].hp=1;act({t:'hit',id:Z[0].id,dmg:50,st:1,kd:0,kx:0,ky:0})");ok(await E2("W.dead.length===1"),'ซอมบี้ตายแล้วมีศพ');
 /* ค้นศพซอมบี้ */
 await E2("W.dead[0].loot=['can','tape'];P.bag=[];W.doors={};const q=W.dead[0];P.x=q.x-.6;P.y=q.y");ok(await E2("focus().label==='ค้นศพซอมบี้'"),'ยืนใกล้ศพซอมบี้แล้วค้นได้');
 await E2("use()");await w(1500);ok(await E2("ovKind==='cont'&&$('#box h2').innerText.includes('ศพซอมบี้')"),'เปิดดูของในศพ');await p2.click('#all');await w(100);
 ok(await E2("count('can')===1&&count('tape')===1&&W.dead[0].loot.length===0&&!(focus()&&focus().label==='ค้นศพซอมบี้')"),'เก็บของจากศพ ศพที่ค้นแล้วว่างไม่กวนอีก');
 await E2("for(const [dx,age] of [[-1.5,300],[-3,800]])W.dead.push({x:13.5+dx,y:16.5,col:1,at:nowMin()-age});P.x=12;P.y=15");await w(300);
 if(process.env.SHOT)await p2.screenshot({path:process.env.SHOT+'/t-dead.png'});
 await E2("for(const q of W.dead)q.at=nowMin()-2000;for(let i=0;i<5;i++)window.hs(.1)");ok(await E2("W.dead.length===0"),'ครบเวลาแล้วศพหายไป');
 /* อาวุธทุกทิศ */
 await E2("Z=[];P.x=12.5;P.y=15.5;P.bag=['axe','pistol','spear']");
 for(const wp of ['axe','pistol','spear','knife'])for(let i=0;i<8;i++)await E2(`P.wp='${wp}';P.dir=[Math.cos(${i}*Math.PI/4),Math.sin(${i}*Math.PI/4)];P.swing=${i%2?0.12:0};draw()`);
 if(process.env.SHOT){await E2("window.sheet=document.createElement('canvas');sheet.width=480;sheet.height=300;const keep=g;g=sheet.getContext('2d');g.fillStyle='#8a9a78';g.fillRect(0,0,480,300);['axe','pistol','knife'].forEach((wp,r)=>{for(let i=0;i<8;i++){const a=i*Math.PI/4;person({x:0,y:0,dir:[0,0],g:'m',look:P.look,eq:{},wp,swing:0,mv:0},'h')}});g=keep");
  const url=await E2(`(()=>{const c=document.createElement('canvas');c.width=640;c.height=330;const keep=g,cx=camX,cy=camY;g=c.getContext('2d');g.fillStyle='#8a9a78';g.fillRect(0,0,640,330);['axe','pistol','knife','spear'].forEach((wp,r)=>{for(let i=0;i<8;i++){const an=i*Math.PI/4,sxv=Math.cos(an),syv=Math.sin(an),dx=sxv/32,dy=syv/16,l=Math.hypot(dx,dy);camX=-(40+i*80);camY=-(75+r*80);person({x:0,y:0,dir:[(dx+dy)/2/l,(dy-dx)/2/l],g:'m',look:P.look,eq:{},wp,swing:0,mv:0},'h')}});camX=cx;camY=cy;g=keep;return c.toDataURL()})()`);
  fs.writeFileSync(process.env.SHOT+'/weapons.png',Buffer.from(url.split(',')[1],'base64'))}

 /* ชาวบ้าน */
 ok(await E2("NPCS.every(n=>T(n.x|0,n.y|0)==='f'&&!blocked(n.x,n.y)&&n.stock.every(k=>IT[k]&&VAL[k])&&n.like.concat(n.hate).every(k=>IT[k]))"),'ชาวบ้านยืนบนพื้นบ้าน ของครบ');
 await E2("const n=NPCS[0];P.x=n.x-1;P.y=n.y;P.dir=[1,0];P.bag=['can','can','can','can','can']");ok(await E2("focus().k==='npc'"),'ยืนใกล้แล้วคุยได้');
 await E2("use()");await p2.click('[data-m="gift"]');await p2.click('[data-gift="can"]');await p2.click('[data-gift="can"]');await p2.click('[data-gift="can"]');
 ok(await E2("affOf('sri')>=28&&count('can')===3"),'ให้ของที่ชอบ ความชอบขึ้น จำกัดวันละ 2 ชิ้น');
 await E2("openNpc('sri','trade')");await p2.click('[data-want="sticky"]');for(let i=0;i<2;i++){if(await E2("!$('#swap').disabled"))break;await p2.click('[data-give="can"]')}
 const before=await E2("stockOf('sri').filter(k=>k==='sticky').length");await p2.click('#swap');
 ok(await E2(`count('sticky')===1&&stockOf('sri').filter(k=>k==='sticky').length===${before}-1&&count('can')<3`),'แลกของได้ ของฝั่งชาวบ้านลดลง');
 ok(await E2("document.querySelector('#box').scrollWidth<=document.querySelector('#box').clientWidth+1"),'หน้าแลกของไม่ล้นจอ');
 if(process.env.SHOT)await p2.screenshot({path:process.env.SHOT+'/npc.png'});await E2("close()");
 ok(await E2("!ADMIN")&&await E2("(()=>{openMenu();const r=!$('#adm');close();return r})()"),'คนทั่วไปไม่เห็นเมนูแอดมิน');
 /* ตู้เย็นมีแต่ของกิน */
 ok(await E2("CONT.filter(c=>c.kind==='k').every(c=>{for(let i=0;i<20;i++)if(!rollLoot(c).every(k=>['food','drink'].includes(IT[k][2])))return false;return true})"),'ตู้เย็นออกแต่อาหารกับน้ำ');
 /* แอดมิน */
 const a=await open('admin'),A=s=>a.evaluate(s);await A("openMenu()");await a.click('#adm');await a.click('[data-mode="set"]');await a.click('[data-it="stew"]');await a.click('#refill');
 ok(await A("W.cfg.mode==='set'&&CONT.map((c,i)=>[c,i]).filter(q=>q[0].kind==='k').every(q=>W.loot[q[1]].filter(k=>IT[k][2]!=='quest').every(k=>k==='stew'))"),'แอดมินกำหนดของในตู้เย็นได้');
 await a.click('[data-give="shotgun"]');ok(await A("count('shotgun')===1&&W.loot.flat().includes('bkey')"),'เสกของได้ ของเนื้อเรื่องไม่หาย');
 if(process.env.SHOT){await a.screenshot({path:process.env.SHOT+'/adm.png'})}
 ok(await E("Object.keys(IT).every(k=>ART[k])"),'ของทุกชิ้นมีไอคอน');
 /* ภาพในเมือง */
 if(process.env.SHOT){await E2("close();P.eq={head:'helmet',armor:'vest',back:'backpack'};P.bag=[];P.wp='shotgun';W.built={};P.x=12.5;P.y=15.5;P.dir=[1,0];Z=[];W.built[((P.x|0)-1)+','+(P.y|0)]={t:'Z',loot:[]};W.built[((P.x|0))+','+((P.y|0)-1)]={t:'Y'};applyMap();W.ground=[];dropGround('axe',P.x+1.2,P.y+.2);dropGround('water',P.x+.6,P.y+1);dropGround('helmet',P.x-.4,P.y+1.4);W.built[(P.x|0)+2+','+((P.y|0)-1)]={t:'X',hp:99};W.built[(P.x|0)+','+((P.y|0)-2)]={t:'R',at:0};applyMap()");await p2.waitForTimeout(400);await p2.screenshot({path:process.env.SHOT+'/town.png'})}
 /* เล่นสองคนผ่านห้องจริง (ZedRoom): ทิ้ง เก็บ ตัดไม้ พันแผล แลกของ */
 const {ZedRoom}=await import(path.join(ROOT,'src/zed.js'));const room=new ZedRoom();
 const join=async()=>{const c=await b.newContext({viewport:{width:360,height:740},isMobile:true,hasTouch:true}),q=await c.newPage();q.on('pageerror',e=>errs.push(String(e)));
  await q.route(/fonts\./,r=>r.fulfill({body:''}));await q.route('https://x.test/**',r=>new URL(r.request().url()).pathname==='/zombie/'?r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}):r.fulfill({body:''}));
  await q.routeWebSocket(/\/zed\//,ws=>{const h={};const sv={send:m=>ws.send(m),close:(code,reason)=>ws.close({code,reason}),addEventListener:(t,fn)=>{h[t]=fn}};room.join(sv);ws.onMessage(m=>h.message&&h.message({data:String(m)}));ws.onClose(()=>h.close&&h.close())});
  await q.goto('https://x.test/zombie/');await q.fill('#code','GEAR12');await q.click('#bJoin');await q.waitForTimeout(900);await q.evaluate("close();Z=[];if(isHost())hostStep=()=>{}");return q};
 const h=await join(),gq=await join(),H=s=>h.evaluate(s),G=s=>gq.evaluate(s),z=()=>w(700);
 await H("P.x=12.5;P.y=15.5");await G("P.x=13.2;P.y=15.5;P.dir=[-1,0];P.bag=['axe','banana'];P.eq={head:'helmet'}");await z();
 ok(await H("Object.values(PEERS)[0].eq.head==='helmet'"),'เพื่อนเห็นหมวกที่เราสวม');
 await G("lose('banana');act({t:'drop',k:'banana',x:P.x,y:P.y})");await z();ok(await H("W.ground.length===1")&&await G("W.ground.length===1"),'เพื่อนทิ้งของ ทั้งห้องเห็น');
 await H("act({t:'pick',id:W.ground[0].id})");await z();ok(await H("count('banana')===1")&&await G("W.ground.length===0"),'อีกคนเก็บได้คนเดียว');
 const t=await G("(()=>{for(let y=1;y<48;y++)for(let x=1;x<NW-1;x++)if(MAP[y][x]==='T'){act({t:'chop',x,y,dmg:90});act({t:'chop',x,y,dmg:90});return [x,y]}})()");await z();ok(await G(`T(${t})==='.'&&P.sk.carp>0`),'เพื่อนตัดต้นไม้ได้ ได้สกิล');
 await H("P.x=12.5;P.y=15.5;P.bag=['band'];P.sk.first=40");await G("P.x=13.2;P.y=15.5;P.bleed=50;P.hp=40");await z();await H("openCtx()");await h.click('#ctx button:has-text("พันแผลให้")');await z();
 ok(await G("P.bleed===0&&P.hp>55")&&await H("count('band')===0"),'พันแผลให้เพื่อนได้');
 await G("const n=NPCS[0];P.x=n.x-1;P.y=n.y;P.bag=['can','can','can','can'];openNpc('sri','trade');deal.want='sticky';deal.give=['can','can','can'];openNpc('sri','trade',1)");await gq.click('#swap');await z();
 ok(await G("count('sticky')===1&&count('can')===1")&&await H("stockOf('sri').filter(k=>k==='sticky').length===1"),'เพื่อนแลกของได้ คลังตรงกันทั้งห้อง');
 await done({b,errs},'zombie-gear');
})();
