// หีบแบบ Stardew: ลากของระหว่างกระเป๋า↔หีบ • ลาก/สลับในหีบ • แตะย้ายทั้งกอง • เมล็ดก็เก็บได้ • หีบเต็ม • เซฟ
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p,wait=ms=>p.waitForTimeout(ms);
 await E("closeM()");
 await E("(()=>{S.inv={};S.chest={};S.chestLay=null;S.bagLay=null;addInv('wood',12);addInv('stone',7);addInv('seed:kang',3);addInv('junk',2);chestMenu()})()");await wait(520);
 const slots=g_=>JSON.parse(g_);
 const sl=async(gr)=>JSON.parse(await E(`JSON.stringify([...document.querySelectorAll('#modal .slot[data-g="${gr}"]')].map(e=>({k:e.dataset.k||null,i:e.dataset.i==null?null:+e.dataset.i,emp:e.classList.contains('emp')})))`));
 const ctr=async(gr,k,i)=>JSON.parse(await E(`JSON.stringify((()=>{const e=[...document.querySelectorAll('#modal .slot[data-g="${gr}"]')].find(x=>${k?`x.dataset.k==='${k}'`:`+x.dataset.i===${i}`});e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})())`));
 const drag=async(from,to)=>{const[ax,ay]=await from();await p.mouse.move(ax,ay);await p.mouse.down();await p.mouse.move(ax+8,ay+8,{steps:2});const[bx,by]=await to();await p.mouse.move(bx,by,{steps:8});await p.mouse.up();await wait(160)};
 const chest=async()=>JSON.parse(await E("JSON.stringify(S.chest)"));
 ok((await sl('b')).length===4&&(await sl('c')).length===30,'เปิดหีบ: ตารางกระเป๋า 4 ชนิด + ตารางหีบ 30 ช่อง (ไม่รวมเครื่องมือ)');
 // ลากกระเป๋า → ช่องว่างไกลๆ ในหีบ
 await drag(()=>ctr('b','wood'),()=>ctr('c',null,20));
 let c=await chest(),L=JSON.parse(await E("JSON.stringify(S.chestLay)"));
 ok(c.wood===12&&L[20]==='wood'&&!await E("S.inv.wood"),'ลากไม้ไปช่อง 20 ของหีบ → ทั้งกองเข้าหีบที่ช่องนั้น กระเป๋าไม่เหลือ');
 // เมล็ดก็เก็บได้
 await drag(()=>ctr('b','seed:kang'),()=>ctr('c',null,3));
 ok((await chest())['seed:kang']===3,'เมล็ดเก็บเข้าหีบได้ (เดิมเก็บไม่ได้)');
 // ลากในหีบ: ย้ายไปช่องว่าง / สลับ
 await drag(()=>ctr('c','wood'),()=>ctr('c',null,7));
 L=JSON.parse(await E("JSON.stringify(S.chestLay)"));ok(L[7]==='wood'&&L[20]===null,'ลากในหีบไปช่องว่าง = ย้าย');
 await drag(()=>ctr('c','wood'),()=>ctr('c','seed:kang'));
 L=JSON.parse(await E("JSON.stringify(S.chestLay)"));ok(L[7]==='seed:kang'&&L[3]==='wood','ลากทับของอื่นในหีบ = สลับที่กัน');
 // ลากกลับกระเป๋า
 await drag(()=>ctr('c','seed:kang'),async()=>JSON.parse(await E("JSON.stringify((()=>{const r=document.querySelector('#modal .slot[data-g=\"b\"]').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})())")));
 ok(await E("S.inv['seed:kang']")===3&&!(await chest())['seed:kang']&&JSON.parse(await E("JSON.stringify(S.chestLay)"))[7]===null,'ลากจากหีบกลับกระเป๋า → ของกลับมา ช่องหีบว่าง');
 // แตะ = ย้ายทั้งกอง
 {const[x,y]=await ctr('b','stone');await p.mouse.click(x,y);await wait(150);ok((await chest()).stone===7&&!await E("S.inv.stone"),'แตะของในกระเป๋า = ย้ายเข้าหีบทั้งกอง')}
 {const[x,y]=await ctr('c','stone');await p.mouse.click(x,y);await wait(150);ok(await E("S.inv.stone")===7&&!(await chest()).stone,'แตะของในหีบ = ย้ายกลับกระเป๋า')}
 // รวมกองเมื่อมีชนิดเดียวกันอยู่แล้ว
 await E("(()=>{addInv('wood',5);chestMenu()})()");await wait(520);
 await drag(()=>ctr('b','wood'),()=>ctr('c',null,25));
 ok((await chest()).wood===17&&JSON.parse(await E("JSON.stringify(S.chestLay.filter(k=>k==='wood').length)"))===1,'ของชนิดเดียวกันรวมกอง ไม่แยกสองช่อง (ไม้ 12+5=17)');
 // กระเป๋าเต็ม: เอาออกไม่ได้
 await E("(()=>{S.inv={wood:1};S.chest={junk:2};S.chestLay=null;BAG_TIERS[0][0]=1;S.bagLv=0;chestMenu()})()");await wait(520);
 {const[x,y]=await ctr('c','junk');await p.mouse.click(x,y);await wait(200);ok((await chest()).junk===2,'กระเป๋าเต็ม → เอาออกจากหีบไม่ได้ ของยังอยู่ในหีบ')}
 // หีบเต็ม: ฝากไม่ได้ / สลับได้
 await E("(()=>{BAG_TIERS[0][0]=32;S.houseLv=0;CHEST_CAPS[0]=2;S.inv={wood:3,stone:2,junk:1};S.chest={fiber:1,bait:1};S.chestLay=null;chestMenu()})()");await wait(520);
 await drag(()=>ctr('b','wood'),async()=>JSON.parse(await E("JSON.stringify((()=>{const e=document.querySelector('#modal .slot[data-g=\"c\"]');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})())")));
 ok((await chest()).wood===3&&await E("S.inv.fiber")===1||await E("S.inv.bait")===1&&!await E("S.inv.wood"),'หีบเต็ม: ลากทับของในหีบ = สลับกับของในกระเป๋า');
 {const[x,y]=await ctr('b','stone');await p.mouse.click(x,y);await wait(200);ok(!(await chest()).stone&&await E("S.inv.stone")===2,'หีบเต็ม: แตะฝากไม่ได้ (ไม่เกินจำนวนช่อง)')}
 await E('CHEST_CAPS[0]=30');
  ok(await E(`(()=>{const n=normState(JSON.parse(JSON.stringify(S)));return Array.isArray(n.chestLay)&&n.chestLay.length<=300})()`),'เซฟ: chestLay ผ่าน normState');
 ok(await E(`(()=>{const d=JSON.parse(JSON.stringify(S));d.chestLay=[1,{},'x'.repeat(99),...Array(400).fill(null)];const n=normState(d);return n.chestLay.length<=300&&n.chestLay.every(v=>v===null||typeof v==='string')})()`),'ล้างข้อมูลเพี้ยน');
 await done(g,'chestdrag')})();
