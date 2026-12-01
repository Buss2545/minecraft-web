// แถบเครื่องมือล่างจอเรียงตามกระเป๋า + ลากสลับบนแถบโดยตรง
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p,wait=ms=>p.waitForTimeout(ms);
 await E("closeM()");await E("window.confirm=()=>true");
 await E("(()=>{S.bagLay=null;S.hotbar=0;updTools()})()");
 const bar=async()=>JSON.parse(await E("JSON.stringify([...document.querySelectorAll('#tools button')].map(b=>TOOLS.findIndex(t=>t.title===b.title)>=0?0:0).length?[...document.querySelectorAll('#tools button')].map(b=>+b.dataset.k):[])"));
 const ids=async()=>JSON.parse(await E("JSON.stringify(hbOrd().map(i=>TOOLS[i].id))"));
 const barIds=async()=>JSON.parse(await E("JSON.stringify([...document.querySelectorAll('#tools button')].map(b=>{const o=hbOrd();return TOOLS[o[+b.dataset.k-1]].id}))"));
 const tt=async()=>JSON.parse(await E("JSON.stringify([...document.querySelectorAll('#tools button')].map(b=>b.title))"));
 const def=['hoe','can','axe','pick','rod','sword','seed','hand'];
 ok(JSON.stringify(await ids())===JSON.stringify(def),'ค่าเริ่มต้น: ลำดับแถบเครื่องมือเหมือนเดิม');
 ok((await tt()).length===8,'แถบมี 8 ช่อง');

 // ---------- ย้ายในกระเป๋า → แถบล่างจอตาม ----------
 await E("(()=>{S.inv={};addInv('wood',3);menu('bag')})()");await wait(520);
 const lay=async()=>JSON.parse(await E("JSON.stringify(S.bagLay)"));
 let L=await lay();
 ok(def.every(id=>L.includes('t:'+id)),'กระเป๋ามีช่องของเครื่องมือครบ 8 (รวมเมล็ด/เคียว)');
 const ctr=async i=>JSON.parse(await E(`JSON.stringify((()=>{const e=document.querySelectorAll('#modal .mcg.bg .slot')[${i}];e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})())`));
 const mdrag=async(a,b)=>{const[ax,ay]=await ctr(a);await p.mouse.move(ax,ay);await p.mouse.down();await p.mouse.move(ax+8,ay+8,{steps:2});const[bx,by]=await ctr(b);await p.mouse.move(bx,by,{steps:8});await p.mouse.up();await wait(160)};
 // ค้อนทุบหิน(ช่อง 3) ↔ จอบ(ช่อง 0)
 await mdrag(L.indexOf('t:pick'),L.indexOf('t:hoe'));
 ok(JSON.stringify(await ids())===JSON.stringify(['pick','can','axe','hoe','rod','sword','seed','hand']),'สลับจอบกับค้อนในกระเป๋า → ลำดับแถบล่างจอสลับตาม');
 ok(JSON.stringify(await barIds())===JSON.stringify(await ids()),'ปุ่มบนแถบล่างจอ (วาดใหม่แล้ว) เรียงตามลำดับใหม่');
 ok(await E(`(()=>{const o=hbOrd();return[...document.querySelectorAll('#modal .slot[data-hb]')].every(e=>{const tg=e.querySelector('.tg');return tg&&parseInt(tg.textContent)===o.indexOf(+e.dataset.hb)+1})})()`),'เลขกำกับบนเครื่องมือในกระเป๋าตรงกับตำแหน่งบนแถบล่างจอ');
 // ย้ายเครื่องมือไปไว้ท้ายสุดของตาราง (ข้ามของอื่น) → ไปอยู่ท้ายแถบ
 L=await lay();const far=L.length-1;await mdrag(L.indexOf('t:can'),far);
 ok((await ids())[7]==='can'&&(await ids()).slice(0,7).join()===['pick','axe','hoe','rod','sword','seed','hand'].join(),'ย้ายบัวรดน้ำไปช่องท้ายสุดของกระเป๋า → ไปอยู่ท้ายแถบล่างจอ');
 await E("closeM()");

 // ---------- ปุ่มตัวเลข/Tab/ล้อเมาส์ ตามลำดับแถบ ----------
 await E("(()=>{S.hotbar=TOOLS.findIndex(t=>t.id==='hoe');updTools()})()");
 await p.keyboard.press('Digit1');await wait(60);
 ok(await E("TOOLS[S.hotbar].id")==='pick','กด 1 = เครื่องมือช่องแรกของแถบ (ค้อน) ไม่ใช่ช่องแรกของรายการเดิม');
 await p.keyboard.press('Digit8');await wait(60);
 ok(await E("TOOLS[S.hotbar].id")==='can','กด 8 = ช่องท้ายสุดของแถบ');
 await p.keyboard.press('Tab');await wait(60);
 ok(await E("TOOLS[S.hotbar].id")==='pick','Tab จากช่องท้าย วนกลับช่องแรกของแถบ');
 await p.keyboard.press('Tab');await wait(60);
 ok(await E("TOOLS[S.hotbar].id")==='axe','Tab ไปช่องถัดไปตามลำดับแถบ');
 await p.keyboard.press('Shift+Tab');await wait(60);
 ok(await E("TOOLS[S.hotbar].id")==='pick','Shift+Tab ถอยหลังตามลำดับแถบ');
 ok(await E("document.querySelector('#tools button.sel').dataset.k")==='1','ปุ่มที่เลือกอยู่ถูกไฮไลต์ที่ตำแหน่งใหม่');

 // ---------- แตะแถบเลือกเครื่องมือเหมือนเดิม ----------
 const btnC=async k=>JSON.parse(await E(`JSON.stringify((()=>{const r=document.querySelector('#tools button[data-k="${k}"]').getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]})())`));
 {const[x,y]=await btnC(4);await p.mouse.click(x,y);await wait(100);ok(await E("TOOLS[S.hotbar].id")===(await ids())[3]&&!await E("!!document.querySelector('.hbGhost')"),'แตะแถบ = เลือกเครื่องมือ (ไม่ลาก ไม่สลับ)')}

 // ---------- ลากสลับบนแถบโดยตรง (เมาส์) ----------
 const before=await ids();
 {const[ax,ay]=await btnC(1),[bx,by]=await btnC(6);await p.mouse.move(ax,ay);await p.mouse.down();await p.mouse.move(ax+8,ay-8,{steps:2});
  ok(await E("!!document.querySelector('.hbGhost')"),'ลากบนแถบ: มีภาพเครื่องมือลอยตามเมาส์');
  await p.mouse.move(bx,by,{steps:8});ok(await E("!!document.querySelector('#tools button.dov')"),'ช่องปลายทางบนแถบมีกรอบเน้น');
  await p.mouse.up();await wait(160)}
 const after=await ids();const exp=before.slice();[exp[0],exp[5]]=[exp[5],exp[0]];
 ok(JSON.stringify(after)===JSON.stringify(exp),'ลากช่อง 1 ไปวางช่อง 6 → สลับกัน '+after.join(','));
 ok(await E("!document.querySelector('.hbGhost')&&!document.querySelector('#tools button.lift')&&!document.querySelector('#tools button.dov')"),'ปล่อยแล้วภาพลอย/กรอบถูกเก็บหมด');
 ok(JSON.stringify(await barIds())===JSON.stringify(after),'แถบวาดใหม่ตามลำดับใหม่');
 ok(await E(`JSON.stringify(normState(JSON.parse(JSON.stringify(S))).bagLay)===JSON.stringify(S.bagLay)&&hbOrd().join()===(()=>{const n=normState(JSON.parse(JSON.stringify(S)));const keep=S.bagLay;S.bagLay=n.bagLay;const r=hbOrd().join();S.bagLay=keep;return r})()`),'ลำดับแถบเก็บในเซฟแล้วโหลดกลับได้เหมือนเดิม');
 // ลากออกนอกแถบ = ยกเลิก
 {const b4=JSON.stringify(await ids());const[ax,ay]=await btnC(2);await p.mouse.move(ax,ay);await p.mouse.down();await p.mouse.move(ax+8,ay-8,{steps:2});await p.mouse.move(60,150,{steps:6});await p.mouse.up();await wait(140);
  ok(JSON.stringify(await ids())===b4,'ลากออกนอกแถบแล้วปล่อย = ไม่สลับ')}
 // ลากด้วยนิ้ว (กดค้าง)
 const tdrag=async(ka,kb,hold)=>{const[ax,ay]=await btnC(ka),[bx,by]=await btnC(kb);
  await p.evaluate(([ka,ax,ay,bx,by,hold])=>new Promise(res=>{const el=document.querySelector('#tools button[data-k="'+ka+'"]');
   const ev=(t,x,y)=>window.dispatchEvent(new PointerEvent(t,{pointerId:9,pointerType:'touch',clientX:x,clientY:y,bubbles:true,cancelable:true}));
   el.dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,pointerType:'touch',clientX:ax,clientY:ay,bubbles:true,cancelable:true}));
   setTimeout(()=>{ev('pointermove',(ax+bx)/2,(ay+by)/2);ev('pointermove',bx,by);ev('pointerup',bx,by);setTimeout(res,100)},hold)}),[ka,ax,ay,bx,by,hold])};
 {const b4=await ids();await tdrag(2,7,60);ok(JSON.stringify(await ids())===JSON.stringify(b4),'นิ้วลากเร็วกว่ากดค้าง = ไม่สลับ (กันลากพลาดตอนเล่น)');
  await tdrag(2,7,420);const e2=b4.slice();[e2[1],e2[6]]=[e2[6],e2[1]];ok(JSON.stringify(await ids())===JSON.stringify(e2),'นิ้วกดค้างแล้วลากบนแถบ → สลับได้')}

 // ---------- กระเป๋า: ช่องเมล็ด/เคียว ใช้งานได้ ----------
 await E("menu('bag')");await wait(520);
 L=await lay();
 ok(await E(`(()=>{const e=[...document.querySelectorAll('#modal .slot[data-hb]')];return e.length===8})()`),'ในกระเป๋ามีช่องแถบเครื่องมือครบ 8 ช่อง');
 {const i=L.indexOf('t:hand');const[x,y]=await ctr(i);await p.mouse.click(x,y);await wait(300);
  ok(await E("TOOLS[S.hotbar].id")==='hand'&&!await E("document.getElementById('modal').classList.contains('on')"),'แตะช่องเคียวในกระเป๋า = ถือเคียวและปิดเมนู')}

 // ---------- เซฟเก่า (กระเป๋าที่มีแต่ 6 เครื่องมือ) ----------
 await E(`(()=>{S.bagLay=['t:hoe','t:can','t:axe','t:pick','t:rod','t:sword',null,null,'i:wood',...Array(33).fill(null)];S.inv={wood:3}})()`);
 ok(JSON.stringify(await ids())===JSON.stringify(def),'เซฟเก่าที่ไม่มีช่องเมล็ด/เคียว: ลำดับแถบไม่เพี้ยน');
 await E("menu('bag')");await wait(520);L=await lay();
 ok(L.slice(0,6).join()==='t:hoe,t:can,t:axe,t:pick,t:rod,t:sword'&&L.indexOf('t:seed')===6&&L.indexOf('t:hand')===7,'ช่องเมล็ด/เคียวที่เพิ่มใหม่ลงถัดจากเครื่องมือตัวท้าย');
 ok(JSON.stringify(await ids())===JSON.stringify(def),'ลำดับแถบหลังเพิ่มช่องใหม่ยังเหมือนเดิม');
 // ปุ่มจัดเรียง: เครื่องมือกลับค่าเริ่มต้น
 await E("closeM()");
 await E("(()=>{S.bagLay=null;bagLayout();const l=S.bagLay;const a=l.indexOf('t:hoe'),b=l.indexOf('t:hand');l[a]='t:hand';l[b]='t:hoe';S.hotbar=0;updTools()})()");
 ok((await ids())[0]==='hand','จัดเอง: เคียวมาอยู่ช่องแรก');
 await E("menu('bag')");await wait(520);
 {const bs=await p.$$('#modal button');for(const x of bs){if((await x.innerText()).trim()==='จัดเรียง'){await x.click();break}}await wait(300)}
 ok(JSON.stringify(await ids())===JSON.stringify(def),'ปุ่มจัดเรียง: แถบเครื่องมือกลับเป็นลำดับเริ่มต้น');
 await E("closeM()");
 await done(g,'hotbar')})();
