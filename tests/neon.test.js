const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g,wait=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await E("closeM()");await E("(()=>{const t=strGet();t.hw=1;if(!t.games.includes('neon'))t.games.push('neon');cpPwr=1;libG='neon';computerMenu('lib')})()");await wait(1000);
 const T=(js)=>E("(()=>{const T=document.querySelector('.card.pcwin canvas')._t;return JSON.stringify("+js+")})()").then(JSON.parse);
 const has=await E("(()=>!!document.querySelector('.card.pcwin canvas')&&!!document.querySelector('.card.pcwin canvas')._t)()");
 ok(has===true||has==='true','เกม Neon Siege ใหม่เปิดได้');
 /* ยิงโดนศัตรู: วางตรงหน้า ยิงด้วย Space */
 await T("(()=>{T.set(1.5,9.5,0);T.E().forEach((e,i)=>{e.x=9+i*.01;e.y=3});const e0=T.E()[0];e0.x=4;e0.y=9.5;e0.k='drone';e0.hp=1;return 0})()");
 await wait(150);await p.keyboard.press('Space');await wait(150);
 const k=await T("T.st()");
 ok(k.kills===1,'ยิงโดรนตรงหน้าแล้วตก (kills=1) '+JSON.stringify(k));
 /* ชนกำแพง: หันหน้าเข้ากำแพงแล้วเดินหน้านานๆ ไม่ทะลุ */
 await T("(T.set(1.5,1.5,Math.PI),0)");await p.keyboard.down('KeyW');await wait(1500);await p.keyboard.up('KeyW');
 const w=await T("T.st()");ok(w.px>1.1&&w.py>1.1&&w.px<12.9,'เดินชนกำแพงไม่ทะลุ '+JSON.stringify(w));
 /* รีโหลด */
 await p.keyboard.press('KeyR');await wait(4500);
 const r=await T("T.st()");ok(r.ammo===24,'รีโหลดแล้วกระสุนเต็ม '+JSON.stringify(r));
 /* ศัตรูเข้าหาผู้เล่น (ใช้เส้นทางอ้อมกำแพงได้) */
 await T("(T.set(1.5,12.5,0),T.E().forEach(e=>{if(!e.dead){e.x=12.5;e.y=1.5}}),0)");
 const d0=await T("Math.min(...T.E().filter(e=>!e.dead).map(e=>Math.hypot(e.x-T.st().px,e.y-T.st().py)))");
 await wait(7000);
 const d1=await T("Math.min(...T.E().filter(e=>!e.dead).map(e=>Math.hypot(e.x-T.st().px,e.y-T.st().py)))");
 const s1=await T("T.st()");
 ok(d1<d0-2||s1.hp<100,'ศัตรูหาทางเข้าหาผู้เล่นได้ ไม่ติดกำแพง d0='+d0.toFixed(1)+' d1='+d1.toFixed(1)+' hp='+s1.hp);
 /* คลื่น + ชนะ */
 await T("(T.set(1.5,1.5,0),T.kill(),0)");await wait(3500);
 const w2=await T("T.st()");ok(w2.wave===2,'เคลียร์คลื่น 1 แล้วขึ้นคลื่น 2 '+JSON.stringify(w2));
 await T("(T.kill(),0)");await wait(3500);await T("(T.kill(),0)");await wait(1200);
 const w3=await T("T.st()");ok(w3.over===2&&w3.wave===3,'เคลียร์ครบ 3 คลื่นแล้วชนะ '+JSON.stringify(w3));
 const hx=await E("(strGet().hx||{}).neon|0");ok(+hx>0,'บันทึกคะแนนสูงสุด '+hx);
 /* จอสัมผัส */
 await E(`(()=>{const c=document.querySelector('.card.pcwin canvas'),r=c.getBoundingClientRect();const ev=(ty,id,x,y)=>c.dispatchEvent(new PointerEvent(ty,{pointerId:id,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+x*r.width/320,clientY:r.top+y*r.height/200}));ev('pointerdown',7,60,140);ev('pointermove',7,80,120);ev('pointerdown',8,230,100);ev('pointermove',8,260,100);ev('pointerup',8,260,100);ev('pointerup',7,80,120)})()`);
 await wait(300);
 const s2=await T("T.st()");ok(s2.over===2||s2.over===0,'ควบคุมด้วยจอสัมผัสไม่พัง');
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'neon')})().catch(e=>{console.error(e);process.exit(1)});
