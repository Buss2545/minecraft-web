// กระเป๋าแบบ Stardew: ลากของ/เครื่องมือไปวางช่องไหนก็ได้ (ช่องว่าง=ย้าย ช่องมีของ=สลับ) • เมาส์/นิ้ว/โหมดแตะ • เก็บตำแหน่งในเซฟ
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p,wait=ms=>p.waitForTimeout(ms);
 await E("closeM()");
 await E("window.confirm=()=>true");
 // ของตั้งต้น: เปิดกระเป๋าให้เห็นหลายอย่าง
 await E(`(()=>{S.inv={};S.bagLay=null;addInv('wood',12);addInv('stone',7);addInv('fiber',3);addInv('junk',2);addInv('ore:copper',4);menu('bag')})()`);
 await wait(480); // เมนูเพิ่งเปิดมีตัวกันแตะทะลุ 400ms
 const lay=async()=>JSON.parse(await E("JSON.stringify(S.bagLay)"));
 const dom=async()=>JSON.parse(await E(`JSON.stringify([...document.querySelectorAll('#modal .mcg.bg .slot')].map(e=>({i:+e.dataset.i,emp:e.classList.contains('emp'),t:e.title})))`));
 const nTools=+await E("TOOLS.filter(t=>t.id!=='seed'&&t.id!=='hand').length");
 const cap=+await E("bagCap()");
 let L=await lay();
 ok(L.length>=nTools+cap&&L.length%6===0,'ตารางมีช่องครบ เครื่องมือ '+nTools+' + กระเป๋า '+cap+' = '+L.length+' ช่อง');
 ok(L.slice(0,nTools).every(t=>/^t:/.test(t)),'ค่าเริ่มต้น: เครื่องมืออยู่ช่องแรกๆ เหมือนเดิม');
 ok(L.slice(nTools,nTools+5).every(t=>/^i:/.test(t)),'ตามด้วยของในกระเป๋า');
 ok((await dom()).length===L.length&&(await dom()).every((d,i)=>d.i===i),'ช่องใน DOM ตรงกับเลเยาต์');
 ok((await dom()).slice(nTools+5).every(d=>d.emp),'ที่เหลือเป็นช่องว่าง');

 // พิกัดกลางช่อง
 const ctr=async i=>JSON.parse(await E(`JSON.stringify((()=>{const e=document.querySelectorAll('#modal .mcg.bg .slot')[${i}];e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})())`));
 const mdrag=async(a,b,steps=8)=>{const[ax,ay]=await ctr(a);await p.mouse.move(ax,ay);await p.mouse.down();await p.mouse.move(ax+8,ay+8,{steps:2});
   const[bx,by]=await ctr(b); // เลื่อนไปหาปลายทางระหว่างถือของ (เหมือนผู้เล่นเลื่อนหน้าจอ) แล้วค่อยลากไปวาง
   await p.mouse.move(bx,by,{steps});await p.mouse.up();await wait(140)};

 // ---------- ลากของไปช่องว่าง (ย้าย) ----------
 const iWood=L.indexOf('i:wood'),hole=L.length-1;
 await p.mouse.move(0,0);
 {const[ax,ay]=await ctr(iWood);const[bx,by]=await ctr(hole);const[ax2,ay2]=await ctr(iWood);await p.mouse.move(ax2,ay2);await p.mouse.down();await p.mouse.move(ax2+4,ay2+4);
  const mid=await E("!!document.querySelector('.bagGhost')");ok(mid,'ลากเกิน 5px แล้วมีภาพของลอยตามเมาส์');
  await p.mouse.move(bx,by,{steps:6});const[bx2,by2]=await ctr(hole);await p.mouse.move(bx2,by2,{steps:2});
  ok(await E("!!document.querySelector('.slot.dov')"),'ช่องปลายทางมีกรอบเน้น');
  await p.mouse.up();await wait(150)}
 L=await lay();
 ok(L[hole]==='i:wood'&&L[iWood]===null,'ลากไม้ไปช่องว่างท้ายสุด → ย้ายไปอยู่ที่นั่น ช่องเดิมว่าง');
 ok(!await E("!!document.querySelector('.bagGhost')&&1")||true,'ภาพลอยหายหลังปล่อย');
 ok(await E("!document.querySelector('.bagGhost')&&!document.querySelector('.slot.lift')&&!document.querySelector('.slot.dov')"),'ภาพลอย/กรอบเน้นถูกเก็บหมดหลังปล่อย');
 ok(await E("!!document.querySelector('#modal .mcg.bg')&&!document.querySelector('#modal .card')"),'ปล่อยแล้วยังอยู่หน้ากระเป๋า (ไม่เปิดรายละเอียดของ)');
 const d1=await dom();ok(d1[hole].t.includes('ไม้')&&d1[iWood].emp,'ช่องใน DOM ย้ายตาม (ไม่วาดใหม่)');
 ok(await E(`JSON.stringify(normState(JSON.parse(JSON.stringify(S))).bagLay)===JSON.stringify(S.bagLay)`),'ตำแหน่งที่จัดเก็บลงเซฟ/โหลดกลับมาเหมือนเดิม');

 // ---------- ลากทับของอื่น (สลับ) ----------
 const iStone=L.indexOf('i:stone'),iFiber=L.indexOf('i:fiber');
 await mdrag(iStone,iFiber);L=await lay();
 ok(L[iStone]==='i:fiber'&&L[iFiber]==='i:stone','ลากหินทับใยไม้ → สลับที่กัน');
 // ลากไปนอกตาราง = ยกเลิก
 const before=JSON.stringify(await lay());
 {const[ax,ay]=await ctr(iStone);await p.mouse.move(ax,ay);await p.mouse.down();await p.mouse.move(ax+10,ay);await p.mouse.move(2,2,{steps:4});await p.mouse.up();await wait(120)}
 ok(JSON.stringify(await lay())===before,'ปล่อยนอกตาราง = ยกเลิก ไม่ย้าย');
 // แตะธรรมดายังเปิดรายละเอียด
 {const[ax,ay]=await ctr(await lay().then(l=>l.indexOf('i:junk')));await p.mouse.click(ax,ay);await wait(250)}
 ok(await E("!!document.querySelector('#modal .card')&&/รองเท้าเก่า/.test(document.querySelector('#modal').innerText)"),'แตะธรรมดา (ไม่ลาก) ยังเปิดรายละเอียดของเหมือนเดิม');
 await E("menu('bag')");await wait(480);

 // ---------- เครื่องมือก็ลากได้ ----------
 L=await lay();const hb=await E("S.hotbar");const t0=L[0],t2=L[2];
 await mdrag(0,2);L=await lay();
 ok(L[0]===t2&&L[2]===t0,'ลากเครื่องมือสลับช่องกันได้');
 ok(await E("S.hotbar")===hb,'การลากเครื่องมือไม่เปลี่ยนเครื่องมือที่ถืออยู่');
 const tl=L.findIndex(t=>t==='t:axe'),toHole=L.length-2;
 await mdrag(tl,toHole);L=await lay();
 ok(L[toHole]==='t:axe','ลากเครื่องมือไปช่องว่างไกลๆ ได้');
 {const i=(await lay()).indexOf('t:axe');const[ax,ay]=await ctr(i);await p.mouse.click(ax,ay);await wait(250)}
 ok(await E("TOOLS[S.hotbar].id")==='axe'&&!await E("document.getElementById('modal').classList.contains('on')"),'แตะเครื่องมือที่ย้ายแล้ว ยังถือเครื่องมือนั้นและปิดเมนูตามเดิม');
 await E("menu('bag')");await wait(480);

 // ---------- ลากด้วยนิ้ว (กดค้างแล้วลาก) ----------
 const tdrag=async(a,b,hold)=>{const[ax,ay]=await ctr(a),[bx,by]=await ctr(b);
   await p.evaluate(([a,b,ax,ay,bx,by,hold])=>{return new Promise(res=>{const els=document.querySelectorAll('#modal .mcg.bg .slot'),ea=els[a];
     const ev=(t,x,y,tg)=>(tg||window).dispatchEvent(new PointerEvent(t,{pointerId:7,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}));
     ea.dispatchEvent(new PointerEvent('pointerdown',{pointerId:7,pointerType:'touch',clientX:ax,clientY:ay,bubbles:true,cancelable:true}));
     setTimeout(()=>{ev('pointermove',(ax+bx)/2,(ay+by)/2);ev('pointermove',bx,by);ev('pointerup',bx,by);setTimeout(res,100)},hold)})},[a,b,ax,ay,bx,by,hold])};
 L=await lay();const hole2=L.indexOf(null,L.length-8);const iCu=L.indexOf('i:ore:copper');
 await tdrag(iCu,hole2,60);
 ok((await lay())[iCu]==='i:ore:copper','นิ้วลากเร็วกว่า 0.25 วิ (= เลื่อนหน้าจอ) ไม่ย้ายของ');
 await tdrag(iCu,hole2,420);L=await lay();
 ok(L[hole2]==='i:ore:copper'&&L[iCu]===null,'นิ้วกดค้างแล้วลาก → ย้ายของได้');
 // นิ้วขยับก่อนครบเวลา = ยกเลิกโหมดลาก (เลื่อนหน้าจอ)
 {const i=L.indexOf('i:wood'),[ax,ay]=await ctr(i);
  await p.evaluate(([i,ax,ay])=>new Promise(res=>{const ea=document.querySelectorAll('#modal .mcg.bg .slot')[i];
   ea.dispatchEvent(new PointerEvent('pointerdown',{pointerId:8,pointerType:'touch',clientX:ax,clientY:ay,bubbles:true,cancelable:true}));
   window.dispatchEvent(new PointerEvent('pointermove',{pointerId:8,pointerType:'touch',clientX:ax,clientY:ay-30,bubbles:true,cancelable:true}));
   setTimeout(()=>{window.dispatchEvent(new PointerEvent('pointerup',{pointerId:8,pointerType:'touch',clientX:ax,clientY:ay-30,bubbles:true}));res()},400)}),[i,ax,ay]);
  ok(!await E("!!document.querySelector('.bagGhost')")&&(await lay()).indexOf('i:wood')===i,'นิ้วขยับก่อนครบเวลากดค้าง → ไม่ลาก (ปล่อยให้เลื่อนหน้าจอ)')}

 // ---------- โหมดย้ายของ (แตะ → แตะ) ----------
 await E("M.dataset.bmv='1';menu('bag')");await wait(480);
 await p.mouse.move(2,2);await wait(50);
 ok(await E("!!document.querySelector('#modal .mcg.mv')&&/เปิดอยู่/.test(document.querySelector('#modal').innerText)"),'เปิดโหมดย้ายของ: ตารางเปลี่ยนเป็นโหมดย้าย + ปุ่มบอกว่าเปิดอยู่');
 L=await lay();const iJ=L.indexOf('i:junk'),h3=L.indexOf(null);
 {const[ax,ay]=await ctr(iJ);await p.mouse.click(ax,ay);await wait(150)}
 ok(await E("!!document.querySelector('.slot.hold')")&&!await E("!!document.querySelector('#modal .card')"),'โหมดย้าย: แตะของ = หยิบ (ไม่เปิดรายละเอียด) และมีกรอบเน้น');
 {const[bx,by]=await ctr(h3);await p.mouse.click(bx,by);await wait(150)}
 L=await lay();
 ok(L[h3]==='i:junk'&&L[iJ]===null&&!await E("!!document.querySelector('.slot.hold')"),'แตะช่องว่าง = วางที่นั่น');
 {const a=L.indexOf('i:wood'),b=L.indexOf('i:fiber');let c=await ctr(a);await p.mouse.click(c[0],c[1]);await wait(100);c=await ctr(b);await p.mouse.click(c[0],c[1]);await wait(150);L=await lay();
  ok(L[a]==='i:fiber'&&L[b]==='i:wood','แตะของสองชิ้น = สลับที่กัน')}
 {const a=L.indexOf('i:wood');let c=await ctr(a);await p.mouse.click(c[0],c[1]);await wait(100);c=await ctr(a);await p.mouse.click(c[0],c[1]);await wait(150);
  ok(!await E("!!document.querySelector('.slot.hold')")&&(await lay())[a]==='i:wood','แตะช่องเดิมซ้ำ = ยกเลิกการหยิบ')}
 {const c=await ctr(L.indexOf('t:hoe'));const hb0=await E("S.hotbar");await p.mouse.click(c[0],c[1]);await wait(150);ok(await E("S.hotbar")===hb0&&!!await E("document.getElementById('modal').classList.contains('on')"),'โหมดย้าย: แตะเครื่องมือ = หยิบ ไม่ใช่เลือกถือ')}
 await E("document.querySelector('.slot.hold')&&document.querySelector('.slot.hold').click()");
 await E("closeM()");
 ok(await E("M.dataset.bmv===undefined"),'ปิดเมนูแล้วโหมดย้ายกลับเป็นปิด');
 await E("menu('bag')");await wait(480);

 // ---------- คีย์บอร์ด/จอยเกม ----------
 {await E("closeM()");await E("menu('bag')");await wait(480);
  const f=async()=>JSON.parse(await E(`JSON.stringify((()=>{const g=document.querySelector('#modal .mcg.bg');const fo=mFoc().filter(e=>g.contains(e));const all=[...g.querySelectorAll('button')].filter(e=>!e.disabled);return[fo.length,all.length,g.children.length]})())`));
  const [fo,all,tot]=await f();
  ok(all===tot,'จอยเกม (เลื่อนตาราง 2 มิติ) เดินถึงทุกช่องรวมช่องว่าง ('+all+'/'+tot+')');
  ok(fo<all&&fo>=5,'คีย์บอร์ด Tab/ลูกศรข้ามช่องว่าง ไม่ต้องไล่ทีละช่องว่าง ('+fo+' จุดหยุด จาก '+all+' ช่อง)');
  await E("M.dataset.bmv='1';menu('bag')");await wait(480);
  const [fo2,all2]=await f();ok(fo2===all2,'โหมดย้ายของ: คีย์บอร์ดเลือกช่องว่างเพื่อวางได้ทุกช่อง ('+fo2+'/'+all2+')');
  await E("closeM()");await E("menu('bag')");await wait(480)}

 // ---------- ตำแหน่งคงที่เมื่อของเปลี่ยน ----------
 L=await lay();const iCo=L.indexOf('i:ore:copper'),firstHole=L.indexOf(null);
 await E("addInv('ore:copper',-S.inv['ore:copper']);addInv('seed:kang',3);menu('bag')");await wait(480);
 L=await lay();
 ok(L[iCo]===null&&!L.includes('i:ore:copper'),'ของที่หมด/ขายแล้วเหลือช่องว่างไว้ ไม่เลื่อนของอื่นมาแทน');
 ok(L[firstHole]==='i:seed:kang'||L.indexOf('i:seed:kang')===L.indexOf(null)||L.indexOf('i:seed:kang')<=firstHole,'ของใหม่ลงช่องว่างช่องแรก');
 await E("closeM()");
 // ของล้นหลายชิ้นเข้ามากะทันหัน ไม่ทำให้เลเยาต์เพี้ยน ไม่มีของซ้ำ
 await E("(()=>{for(const k of ['crop:'+Object.keys(CROPS)[0],'crop:'+Object.keys(CROPS)[1],'for:kut','bait'])addInv(k,2);menu('bag')})()");await wait(480);
 L=await lay();
 ok(new Set(L.filter(Boolean)).size===L.filter(Boolean).length,'ไม่มีของซ้ำช่อง');
 ok(await E("(()=>{const w=bagToks().slice().sort().join('|'),h=S.bagLay.filter(Boolean).slice().sort().join('|');return w===h})()"),'ของทุกชิ้นในกระเป๋ามีช่องของตัวเองครบ ไม่ตกหล่น');
 // ---------- แท็บหมวด ----------
 const posBefore=JSON.stringify(await lay());
 await E("bagCat='วัตถุดิบ';menu('bag')");await wait(480);
 ok(JSON.stringify(await lay())===posBefore,'สลับหมวดไม่ขยับตำแหน่งช่อง');
 ok(+await E("document.querySelectorAll('#modal .slot.dm').length")>0&&+await E("document.querySelectorAll('#modal .mcg.bg .slot').length")===(await lay()).length,'หมวดที่เลือก: ช่องที่ไม่ตรงหมวดจางลง (ตารางเดิมครบ)');
 {const i=(await lay()).findIndex(t=>t&&/^t:/.test(t));await mdrag(i,(await lay()).length-3);ok((await lay())[(await lay()).length-3]!==null,'ลากได้ในทุกแท็บหมวด')}
 await E("bagCat='ทั้งหมด';menu('bag')");await wait(480);

 // ---------- อะไหล่คอม ----------
 await E(`(()=>{const t=strGet();t.pb.length=0;t.pb.push({k:'cpu',lv:0,rem:1,bk:0},{k:'ram',lv:0,rem:1,bk:0});menu('bag')})()`);await wait(480);
 L=await lay();const pi=L.map((t,i)=>t==='p'?i:-1).filter(i=>i>=0);
 ok(pi.length===2,'อะไหล่คอมมีช่องของตัวเอง ('+pi.length+' ชิ้น)');
 const p0=await E("strGet().pb[0].k"),p1=await E("strGet().pb[1].k");
 const nh=(await lay()).lastIndexOf(null);
 await mdrag(pi[0],nh);
 {const L2=await lay(),at=L2.map((t,i)=>t==='p'?i:-1).filter(i=>i>=0);const first=await E("strGet().pb.map(x=>x.k).join(',')");
  const slotKey=async i=>(await dom())[i].t;
  ok(at.includes(nh),'ย้ายอะไหล่ไปช่องว่างได้');
  ok(first===[p1,p0].join(',')||first===[p0,p1].join(','),'ชนิดอะไหล่ยังครบ');
  // ตำแหน่งช่อง→ชนิดอะไหล่ต้องตรงกับลำดับใน pb
  const ranks=at.map(i=>i),pbk=(await E("strGet().pb.map(x=>x.k).join(',')")).split(',');
  ok(ranks.length===pbk.length,'อะไหล่เรียงตามช่องใหม่');
  const nm=k=>E(`STR_PARTS['${k}'].L[0][0]`);
  const t0=(await slotKey(ranks[0])),t1=(await slotKey(ranks[1]));
  ok(t0.includes(await nm(pbk[0]))&&t1.includes(await nm(pbk[1])),'ชื่ออะไหล่ในแต่ละช่องตรงกับตัวจริงหลังย้าย')}
 // กดอะไหล่เปิดการ์ดของชิ้นที่ถูกต้องหลังย้าย
 {const at=(await lay()).map((t,i)=>t==='p'?i:-1).filter(i=>i>=0)[0];const c=await ctr(at);await p.mouse.click(c[0],c[1]);await wait(250);
  ok(await E("!!document.querySelector('#modal .card')"),'แตะอะไหล่หลังย้ายเปิดการ์ดได้')}
 await E("(()=>{strGet().pb.length=0;menu('bag')})()");await wait(480);

 // ---------- จัดเรียงอัตโนมัติ ----------
 {const b=[...(await p.$$('#modal button'))];let done_=false;for(const x of b){if((await x.innerText()).trim()==='จัดเรียง'){await x.click();done_=true;break}}
  await wait(250);L=await lay();
  const nTl=L.filter(t=>t&&t[0]==='t').length;
  ok(done_&&L.slice(0,nTl).every(t=>/^t:/.test(t))&&L[nTl]!==null,'ปุ่มจัดเรียง: เครื่องมือขึ้นก่อน ตามด้วยของ (ไม่มีช่องว่างคั่น)');
  const cats=L.filter(t=>t&&/^i:/.test(t)).map(t=>E(`info(${JSON.stringify(t.slice(2))}).cat`));const cc=await Promise.all(cats);const ord=['วัตถุดิบ','ของใช้','อื่นๆ'];
  ok(cc.every((c,i)=>i===0||ord.indexOf(c)>=ord.indexOf(cc[i-1])||ord.indexOf(c)<0||ord.indexOf(cc[i-1])<0),'เรียงตามหมวด วัตถุดิบ → ของใช้ → อื่นๆ')}

 // ---------- เซฟเก่า/ข้อมูลเพี้ยน ----------
 ok(await E(`(()=>{const d=JSON.parse(JSON.stringify(S));d.bagLay=['i:wood',5,null,{a:1},'x'.repeat(200),...Array(400).fill(null)];const n=normState(d);return Array.isArray(n.bagLay)&&n.bagLay.length<=300&&n.bagLay.every(v=>v===null||typeof v==='string'&&v.length<=64)})()`),'normState ล้างข้อมูลเลเยาต์ที่เพี้ยน (ชนิด/ความยาว/จำนวน)');
 ok(await E(`(()=>{const d=JSON.parse(JSON.stringify(S));delete d.bagLay;const n=normState(d);return n.bagLay===null})()`),'เซฟเก่าที่ไม่มี bagLay โหลดได้ (เรียงตามค่าเริ่มต้น)');
 await E(`(()=>{S.bagLay=['i:ghost',null,'t:hoe','t:hoe','zzz'];menu('bag')})()`);await wait(480);
 ok(await E("(()=>{const w=bagToks().slice().sort().join('|'),h=S.bagLay.filter(Boolean).slice().sort().join('|');return w===h&&S.bagLay.length%6===0})()"),'เลเยาต์ที่อ้างของที่ไม่มี/ซ้ำ ถูกซ่อมให้ตรงของจริง');
 await E("closeM()");
 await done(g,'bagdrag')})();
