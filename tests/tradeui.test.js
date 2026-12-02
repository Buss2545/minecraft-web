// แลกของกับผู้เล่น (หน้าแบบช่องไอเทม): แตะกระเป๋า=ใส่ข้อเสนอ, แตะข้อเสนอ=เอากลับ, ส่ง offer ให้เพื่อน, ตารางไม่เลื่อนหนีนิ้ว, ยืนยัน/commit
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p;await E("closeM()");
 await E("(()=>{addInv('stone',29);addInv('for:banana',3);addInv('wood',4);addInv('fiber',8);S.money=500})()");
 await E("(()=>{const m=MP._t.M;window.__sent=[];m.ws={readyState:1,send:x=>window.__sent.push(JSON.parse(x))};m.on=true})()");
 const sent=()=>E("JSON.stringify(window.__sent.filter(x=>x.type==='trade'))").then(JSON.parse);
 await E("MP._t.onTrade({from:'p2',act:'req',name:'เพื่อนเล่น'})");await p.waitForTimeout(600);
 ok(/ขอแลกของกับคุณ/.test(await g.modal()),'ได้รับคำขอแลกของ');
 await p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(b=>/ยอมรับ/.test(b.textContent)).click());
 ok((await sent()).some(x=>x.act==='yes'),'กดยอมรับ → ส่ง yes');
 await E("MP._t.onTrade({from:'p2',act:'start'})");await p.waitForTimeout(700);
 ok(/แลกของกับ เพื่อนเล่น/.test(await g.modal())&&await p.evaluate(()=>document.querySelectorAll('#modal .mcg').length===3),'เปิดหน้าแลกของ: 3 ตาราง (ข้อเสนอฉัน/เขา/กระเป๋า)');
 const slot=async ic=>{await p.evaluate(ic=>{const g=document.querySelectorAll('#modal .mcg')[2];[...g.querySelectorAll('.hn')].find(e=>e.innerText.includes(ic)).scrollIntoView({block:'center'})},ic);await p.waitForTimeout(200);return p.evaluate(ic=>{const g=document.querySelectorAll('#modal .mcg')[2];const e=[...g.querySelectorAll('.hn')].find(e=>e.innerText.includes(ic));e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},ic)};
 const offer=()=>E("JSON.stringify(MP._t.T().mine)").then(JSON.parse);
 const gy=()=>p.evaluate(()=>document.querySelectorAll('#modal .mcg')[2].offsetTop);
 const y0=await gy();
 let [x,y]=await slot('🪨');await p.mouse.click(x,y);await p.waitForTimeout(150);
 ok((await offer()).items.stone===1,'แตะหินในกระเป๋า → ใส่ข้อเสนอ 1 ก้อน');
 ok(await gy()===y0,'ตารางกระเป๋าไม่เลื่อนหลังแตะ');
 await p.evaluate(()=>[...document.querySelectorAll('#modal .tabs.sm button')].find(b=>/×10/.test(b.textContent)).click());
 [x,y]=await slot('🪨');await p.mouse.click(x,y);await p.waitForTimeout(150);
 ok((await offer()).items.stone===11,'โหมด ×10 → หินเป็น 11');
 [x,y]=await slot('🍌');await p.mouse.click(x,y);await p.waitForTimeout(150);
 ok((await offer()).items['for:banana']===3,'กล้วยมี 3 → ใส่ได้สูงสุด 3 (ไม่เกินที่มี)');
 const s1=await sent();const lastOff=s1.filter(x=>x.act==='offer').pop();
 ok(lastOff&&lastOff.items.stone===11&&lastOff.items['for:banana']===3,'ส่ง offer ให้เพื่อนตามข้อเสนอล่าสุด');
 ok(await p.evaluate(()=>[...document.querySelectorAll('#modal .mcg')[0].querySelectorAll('.hn')].length)===2,'ตารางข้อเสนอของฉันมี 2 ช่องที่มีของ');
 // แตะของในข้อเสนอ = เอากลับ
 await p.evaluate(()=>[...document.querySelectorAll('#modal .tabs.sm button')].find(b=>/×1$/.test(b.textContent.trim())).click());
 await p.evaluate(()=>{const e=[...document.querySelectorAll('#modal .mcg')[0].querySelectorAll('.hn')].find(e=>e.innerText.includes('🍌'));e.click()});await p.waitForTimeout(150);
 ok((await offer()).items['for:banana']===2,'แตะกล้วยในข้อเสนอ → เอากลับ 1');
 // ของเพื่อน + เงิน
 await E("MP._t.onTrade({from:'p2',act:'offer',money:50,items:{wood:2},v:1})");await p.waitForTimeout(200);
 ok(/ไม้/.test(await g.modal())&&/฿50/.test(await g.modal()),'แสดงของ/เงินที่เพื่อนเสนอ');
 // ยืนยัน → ส่ง lock
 await p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(b=>/^✅ ยืนยัน/.test(b.textContent.trim())).click());await p.waitForTimeout(150);
 ok((await sent()).some(x=>x.act==='lock'),'กดยืนยัน → ส่ง lock');
 // commit → ของเปลี่ยนจริง
 const w0=await E("S.inv.wood||0"),st0=await E("S.inv.stone||0"),m0=await E("S.money");
 await E("MP._t.onTrade({from:'p2',act:'commit',mine:{money:0,items:{stone:11}},theirs:{money:50,items:{wood:2}}})");await p.waitForTimeout(300);
 ok(await E("S.inv.stone")===st0-11&&await E("S.inv.wood")===w0+2&&await E("S.money")===m0+50,'commit: หิน −11, ไม้ +2, เงิน +50');
 await done(g,'tradeui')})();
