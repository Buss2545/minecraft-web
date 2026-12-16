const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await p.setViewportSize({width:800,height:500});
 await E("closeM&&closeM();S.min=11*60;S.rain=0;toScene('w');OPT.fp=1;OPT.fp3=1;trafficTick=()=>{};P.x=20*TS;P.y=24*TS;P.fa=-Math.PI/2;FPT.pit=0;P.dir='u';dirty=1");
 await p.waitForTimeout(500);
 const click=async(btn)=>{await p.evaluate(b=>{const c=document.querySelector('canvas');const o={pointerType:'mouse',button:b,buttons:b===0?1:2,bubbles:true,cancelable:true,pointerId:7,clientX:300,clientY:200};c.dispatchEvent(new PointerEvent('pointerdown',o));window.dispatchEvent(new PointerEvent('pointerup',Object.assign({},o,{buttons:0})))},btn)};
 // เลือกจอบ ซ้ายต้องฟาด (P.sw ถูกตั้ง)
 await E("pickTool(TOOLS.findIndex(t=>t.id==='hoe'));P.sw=null;CHG.on=false;dirty=1");
 await click(2);await p.waitForTimeout(150);
 let sw=await E("P.sw?P.sw.id:null");ok(!sw,'คลิกขวาตอนถือจอบ ไม่ฟาดจอบ ('+sw+')');
 await click(0);await p.waitForTimeout(250);
 sw=await E("(P.sw&&P.sw.id)||(CHG.on?'charge':null)");ok(!!sw,'คลิกซ้ายตอนถือจอบ เริ่มขุด/ชาร์จ ('+sw+')');
 // เมาส์ล็อกหันมอง: จำลอง mousemove เมื่อ pointerLockElement=canvas
 const r=await E(`(()=>{Object.defineProperty(document,'pointerLockElement',{get:()=>cv,configurable:true});const a0=P.fa,p0=FPT.pit;document.dispatchEvent(new MouseEvent('mousemove',{movementX:100,movementY:-60}));fpTurn(.016);const o={dFa:P.fa-a0,dPit:FPT.pit-p0};delete document.pointerLockElement;return JSON.stringify(o)})()`);
 const j=JSON.parse(r);ok(j.dFa>.2,'ขยับเมาส์ไปขวา หันขวา '+j.dFa);ok(j.dPit>.1,'ขยับเมาส์ขึ้น เงยขึ้น '+j.dPit);
 // NPC: ซ้ายไม่เปิดเมนูคุย ขวาเปิด
 const nr=await E(`(()=>{CHG.on=false;P.sw=null;pickTool(TOOLS.findIndex(t=>t.id==='hand'));const n=NPCS.find(n=>npcWorldPos(n));if(!n)return 'none';const q=npcWorldPos(n);P.x=q.x-20;P.y=q.y;P.dir='r';P.fa=0;dirty=1;return n.id})()`);
 ok(nr!=='none','มี NPC ให้ทดสอบ '+nr);
 await click(0);await p.waitForTimeout(250);
 let mo=await E("M.classList.contains('on')");ok(!mo,'คลิกซ้ายใส่ NPC ไม่เปิดเมนูคุย');
 await E("closeM&&closeM();P.sw=null;CHG.on=false");await p.waitForTimeout(300);
 await click(2);await p.waitForTimeout(300);
 mo=await E("M.classList.contains('on')");ok(mo,'คลิกขวาใส่ NPC เปิดเมนูคุย');
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'mouse-fp')})().catch(e=>{console.error(e);process.exit(1)});
