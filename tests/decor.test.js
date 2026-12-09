const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g,wait=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await E("closeM()");
 const r=JSON.parse(await E(`(()=>{S.houseLv=S.houseLv||0;S.furn=S.furn||{};S.furn.table=1;S.furn.shelf=1;S.money=50000;['fiber','wood','stone','honey','wool','ore:gold'].forEach(k=>S.inv[k]=20);S.decor={};let err='';
  try{toScene('i','player');decEdit()}catch(e){err=String(e)}
  const sl=decSlots(curInt);const kinds={};sl.forEach(s=>kinds[s.k]=(kinds[s.k]||0)+1);
  return JSON.stringify({err,n:sl.length,kinds,card:!!document.querySelector('#decEd'),uniq:new Set(sl.map(s=>s.id)).size===sl.length})})()`));
 ok(!r.err&&r.card&&r.kinds.wall>0&&r.kinds.floor>0,'เข้าโหมดตกแต่ง มีจุดวางผนัง/พื้น '+JSON.stringify(r));
 ok(r.kinds.top>0&&r.uniq,'มีจุดบนโต๊ะ/ตู้ตามเฟอร์นิเจอร์ และ id ไม่ซ้ำ '+JSON.stringify(r));
 const b=JSON.parse(await E(`(()=>{const sl=decSlots(curInt),d=decGet();const out={};
  const w=sl.find(s=>s.k==='wall'),f=sl.find(s=>s.k==='floor'),t=sl.find(s=>s.k==='top');
  const m0=S.money,i0=S.inv.fiber;decBuy(w,'w_rice');out.w=d[w.id];out.paid=m0-S.money;out.mat=i0-S.inv.fiber;
  decBuy(f,'f_urn');decBuy(t,'t_trophy');out.n=Object.keys(d).length;out.score=decScore(curInt);
  out.wrong=(()=>{const before=Object.keys(d).length;decBuy(w,'f_basket');return Object.keys(d).length===before&&d[w.id]==='w_rice'})();
  S.money=5;const s2=sl.filter(s=>s.k==='wall')[1];if(s2){decBuy(s2,'w_art');out.poor=!d[s2.id]}else out.poor=true;S.money=50000;
  S.inv.fiber=0;if(s2){decBuy(s2,'w_rice');out.nomat=!d[s2.id]}else out.nomat=true;S.inv.fiber=20;
  const m1=S.money;decBuy(w,'w_hat');out.swap=d[w.id]==='w_hat';out.refund=(m1-S.money)===70-Math.floor(90/2);
  return JSON.stringify(out)})()`));
 ok(b.w==='w_rice'&&b.paid===90&&b.mat===3,'ซื้อ+วางผนัง หักเงิน/วัสดุถูก '+JSON.stringify(b));
 ok(b.n===3&&b.score===2+2+4,'วางพื้น/โต๊ะได้ คะแนนบ้านอบอุ่นรวม 8 '+JSON.stringify(b));
 ok(b.wrong&&b.poor&&b.nomat,'ชนิดไม่ตรงจุด/เงินไม่พอ/วัสดุไม่พอ ถูกปฏิเสธ '+JSON.stringify(b));
 ok(b.swap&&b.refund,'เปลี่ยนของที่จุดเดิมได้ คืนเงินครึ่งหนึ่งของเดิม '+JSON.stringify(b));
 /* วาด + เซฟ */
 await E("closeM()");await wait(300);await E("(()=>{decEdit()})()");await wait(500);
 await p.screenshot({path:'/tmp/decor.png'});
 const sv=JSON.parse(await E("JSON.stringify({d:JSON.parse(JSON.stringify(S)).decor})"));
 ok(sv.d&&Object.keys(sv.d).length>=3,'S.decor อยู่ในข้อมูลเซฟ '+JSON.stringify(sv));
 /* แตะจุดในห้อง */
 const tap=JSON.parse(await E(`(()=>{const sl=decSlots(curInt),s=sl.find(x=>x.k==='floor'&&!decGet()[x.id])||sl[0],r=cv.getBoundingClientRect(),L=intLayout();
  M.dispatchEvent(new PointerEvent('pointerdown',{pointerId:3,pointerType:'touch',bubbles:true,cancelable:true,clientX:r.left+L.tx+s.x*TS*L.sc,clientY:r.top+L.ty+(s.y-.4)*TS*L.sc}));return JSON.stringify({sel:DM.sel===s.id})})()`));
 ok(tap.sel,'แตะจุดในห้องแล้วเลือกจุดนั้น '+JSON.stringify(tap));
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'decor')})().catch(e=>{console.error(e);process.exit(1)});
