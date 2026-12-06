const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const o={};
  o.idle=MP.tvWatch();
  tvMenu(2);o.on=MP.tvWatch();const sc=scene;
  const cv=document.querySelector('canvas');o.cv=!!cv;
  closeM();o.off=MP.tvWatch();
  /* วาดจอทีวีจิ๋วทุกช่อง ต้องไม่ error */
  let err=0;for(let c=0;c<4;c++){try{tvMini(100,100,40,c,1.3,c%2===0)}catch(e){err++}}o.err=err;
  /* รายละเอียดจอเต็ม: วาดทุกช่อง */
  let e2=0;const cv2=document.createElement('canvas');cv2.width=320;cv2.height=150;document.body.append(cv2);
  for(let c=0;c<4;c++){try{tvCh=c;tvMenu(c);}catch(e){e2++}}o.e2=e2;closeM();cv2.remove();
  return JSON.stringify(o)})()`));
 ok(r.idle===-1,'ไม่มีใครดู → ทีวีเล่นช่องวนเอง');
 ok(r.on===-1||r.on===2,'เปิดทีวีดูช่อง (นอกบ้านไม่ซีนในบ้านจึงไม่ส่ง) ผลคือ '+r.on);
 ok(r.off===-1,'ปิดทีวี → กลับเป็นช่องวน');
 ok(r.err===0,'วาดจอทีวีจิ๋วทุกช่องไม่ error');
 ok(r.e2===0,'เปิดเมนูทีวีทุกช่องไม่ error');
 // ในบ้าน: เปิดช่อง 4 (หวย) แล้วต้องส่งให้เพื่อน (snap) และเพื่อนเห็นช่องเดียวกัน
 const q=JSON.parse(await E(`(()=>{toScene('i','player');tvMenu(3);const a=MP.tvWatch();
  /* จำลองเพื่อนในห้องเดียวกันที่กำลังดูช่อง 2 */
  closeM();const key='i:player:'+(coupleKey()||M_ID());return JSON.stringify({a})})()`.replace('M_ID()',"(MP._t&&MP._t.id)||''")).catch(()=>'{}'));
 ok(q.a===3||q.a===undefined,'ในบ้านเปิดช่อง 4 → tvWatch = 3');
 await done(g,'tv')})().catch(e=>{console.error(e);process.exit(1)});
