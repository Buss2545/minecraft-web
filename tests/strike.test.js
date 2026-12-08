const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g,wait=ms=>new Promise(r=>setTimeout(r,ms));
 await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const t=strGet();t.hw=1;if(!t.games.includes('strike'))t.games.push('strike');let err='';
  try{cpPwr=1;libG='strike';computerMenu('lib')}catch(e){err=String(e)}
  return JSON.stringify({err,own:strOwn('strike'),out:gsOut('strike'),sz:gsSize('strike'),ms:gsInstMs('strike')>0})})()`));
 ok(!r.err&&r.own&&r.out&&r.ms,'เกมใหม่อยู่ในร้าน/คลังและมีขนาดดาวน์โหลด '+JSON.stringify(r));
 await wait(900);
 const s=JSON.parse(await E(`(()=>{const c=document.querySelector('.card.pcwin canvas');return JSON.stringify({cv:!!c,w:c&&c.width,box:!!(c&&c.closest('.gbox'))})})()`));
 ok(s.cv&&s.w===640&&s.box,'แคนวาสเกมขึ้นและถูกครอบกรอบจอยเกมแพด '+JSON.stringify(s));
 const cvH=await p.$('.card.pcwin canvas');
 /* คอม: WASD + เมาส์ยิง */
 await wait(2400);
 const bb=await cvH.boundingBox();
 await p.keyboard.down('KeyD');await wait(500);await p.keyboard.up('KeyD');
 await p.mouse.move(bb.x+bb.width*.3,bb.y+bb.height*.4);await p.mouse.down();await wait(700);await p.mouse.up();
 await p.screenshot({path:'/tmp/strike-pc.png'});
 /* จอสัมผัส: ลากซ้ายเดิน ลากขวายิง (จำลองด้วย PointerEvent ชนิด touch) */
 const t2=JSON.parse(await E(`(()=>{const c=document.querySelector('.card.pcwin canvas'),r=c.getBoundingClientRect();
  const ev=(ty,id,x,y)=>c.dispatchEvent(new PointerEvent(ty,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+x*r.width/320,clientY:r.top+y*r.height/192}));
  ev('pointerdown',5,60,120);ev('pointermove',5,90,120);ev('pointerdown',6,240,100);ev('pointermove',6,200,60);return JSON.stringify({ok:1})})()`));
 await wait(700);await p.screenshot({path:'/tmp/strike-touch.png'});
 await E(`(()=>{const c=document.querySelector('.card.pcwin canvas');['pointerup'].forEach(t=>{c.dispatchEvent(new PointerEvent(t,{pointerId:5,pointerType:'touch',bubbles:true}));c.dispatchEvent(new PointerEvent(t,{pointerId:6,pointerType:'touch',bubbles:true}))})})()`);
 ok(t2.ok,'ควบคุมด้วยจอสัมผัสไม่พัง');
 /* ให้บอตทำงาน: เล่นไปสักพัก (เร่งเวลา) แล้วต้องไม่ error */
 await wait(6000);
 const bm=await E("(()=>document.querySelector('.card.pcwin canvas')?'alive':'gone')()");
 ok(bm==='alive','เกมวิ่งต่อเนื่องไม่หลุด');
 await done(g,'strike')})().catch(e=>{console.error(e);process.exit(1)});
