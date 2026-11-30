// ที่ว่างโรงนา: ตัวละคร/NPC ที่เดินบนที่ว่างต้องไม่จมหายใต้พื้นดิน • กองไม้/หินตัน • ที่เหลือเดินผ่านได้
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,wait=ms=>g.p.waitForTimeout(ms);
 await E("closeM()");
 const bb=JSON.parse(await E("JSON.stringify((()=>{const b=BID.barn;return[b.x1,b.x2,b.y1,b.y2]})())"));
 const [x1,x2,y1,y2]=bb;
 await E("(()=>{S.barnB=0;S.bup=0;barnSite()})()");

 // ---------- ชั้นการวาด ----------
 const parts=JSON.parse(await E(`JSON.stringify(barnLotParts(BID.barn).map(p=>p[0]))`));
 ok(parts.length>=6,'ที่ว่างแยกวาดเป็นชิ้น (พื้นดิน + หลัก + กองไม้ + หิน + ป้าย) ไม่ใช่ก้อนเดียว');
 ok(Math.min(...parts)<0&&parts.filter(k=>k<0).length===1,'พื้นดินเป็นชั้นล่างสุดชั้นเดียว');
 ok(parts.filter(k=>k>=0).every(k=>k>=y1*32&&k<=(y2+1)*32),'ชิ้นที่ตั้งสูงเรียงความลึกตามตำแหน่งจริงในที่ว่าง');

 // ---------- ตัวละครบนที่ว่างต้องมองเห็น ----------
 // วางผู้เล่นกลางที่ว่าง แล้วนับพิกเซลเข้ม (ผม/เสื้อผ้า/เส้นขอบ) รอบตัว — เดิมถูกพื้นดินทับจนเหลือ 0
 await E(`(()=>{const b=BID.barn;P.x=(b.x1+2.5)*TS;P.y=(b.y1+2.7)*TS;P.dir='d';P.sw=null;NPCS.forEach(n=>{const r=S.npcR[n.id];if(r){r.inside=null;r.x=(WX0+3)*TS;r.y=(WY0+3)*TS;r.path=null}})})()`); // เก็บ NPC ไว้ไกลๆ ไม่ให้ปนในภาพ
 await wait(600);
 const dark=async()=>JSON.parse(await E(`JSON.stringify((()=>{const sx=Math.round((P.x-cam.x)*DPR*Z),sy=Math.round((P.y-cam.y)*DPR*Z),w=Math.round(26*DPR*Z),h=Math.round(46*DPR*Z);
   const d=cv.getContext('2d').getImageData(Math.max(0,sx-w/2),Math.max(0,sy-h),w,h).data;let n=0;
   for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]*.3+d[i+1]*.59+d[i+2]*.11<95)n++;return n})())`));
 const dPlayer=await dark();
 ok(dPlayer>60,'ผู้เล่นที่ยืนบนที่ว่างโผล่เหนือพื้นดิน (พิกเซลเข้มรอบตัว '+dPlayer+')');
 // NPC ก็เช่นกัน
 await E(`(()=>{const b=BID.barn,n=NPCS[0],r=S.npcR[n.id];window.__nid=n.id;r.inside=false;r.x=(b.x1+3.5)*TS;r.y=(b.y1+2.9)*TS;r.path=null;r.moving=false;r.at=1e12;r.loc='x';P.x=r.x;P.y=(b.y1+0.9)*TS;P.dir='d'})()`);
 await wait(500);
 const dNpc=JSON.parse(await E(`JSON.stringify((()=>{const r=S.npcR[window.__nid],sx=Math.round((r.x-cam.x)*DPR*Z),sy=Math.round((r.y-cam.y)*DPR*Z),w=Math.round(26*DPR*Z),h=Math.round(46*DPR*Z);
   const d=cv.getContext('2d').getImageData(Math.max(0,sx-w/2),Math.max(0,sy-h),w,h).data;let n=0;
   for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&d[i]*.3+d[i+1]*.59+d[i+2]*.11<95)n++;return n})())`));
 ok(dNpc>60,'NPC ที่เดินผ่านที่ว่างโผล่เหนือพื้นดิน (พิกเซลเข้มรอบตัว '+dNpc+')');

 // ---------- ตัน/เดินผ่านได้ ----------
 const sol=JSON.parse(await E(`JSON.stringify({sign:isSolid(${x1},${y2}),stone:isSolid(${x1}+1,${y2}),wood:isSolid(${x1}+3,${y1}+1),mid:isSolid(${x1}+2,${y1}+2),top:isSolid(${x1}+2,${y1}),gate:isSolid(${x1}+2,${y2})})`));
 ok(sol.sign&&sol.stone&&sol.wood,'ช่องป้าย กองหิน กองไม้ ตัน (ตัวละครไม่เดินทะลุของ)');
 ok(!sol.mid&&!sol.top&&!sol.gate,'ที่โล่งในที่ว่างยังเดินผ่านได้ (กลาง/แถวบน/ทางเข้า)');
 // ช่องที่เดินได้ทั้งหมดในที่ว่างต้องเชื่อมถึงถนนด้านล่าง (ไม่มีช่องโดนล้อมตัน)
 const reach=JSON.parse(await E(`JSON.stringify((()=>{const b=BID.barn,seen=new Set(),q=[[b.x1+2,b.y2+1]];let walk=0,got=0;
   while(q.length){const [x,y]=q.pop(),k=x+','+y;if(seen.has(k))continue;seen.add(k);
    for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<b.x1||nx>b.x2||ny<b.y1||ny>b.y2+1)continue;if(isSolid(nx,ny))continue;q.push([nx,ny])}}
   for(let y=b.y1;y<=b.y2;y++)for(let x=b.x1;x<=b.x2;x++)if(!isSolid(x,y)){walk++;if(seen.has(x+','+y))got++}
   return{walk,got}})())`));
 ok(reach.walk>=14&&reach.walk===reach.got,'ช่องเดินได้ในที่ว่างเชื่อมถึงถนนครบ '+reach.got+'/'+reach.walk);

 // ---------- ไซต์ก่อสร้าง/โรงนาที่สร้างแล้ว ยังวาดปกติ ----------
 await E("(()=>{S.bup=1;barnSite()})()");await wait(400);
 const site=JSON.parse(await E(`JSON.stringify({parts:barnLotParts(BID.barn).map(p=>p[0]),solid:(()=>{const b=BID.barn;let n=0;for(let y=b.y1;y<=b.y2;y++)for(let x=b.x1;x<=b.x2;x++)if(isSolid(x,y))n++;return n})()})`));
 ok(site.parts.length===2&&site.parts[0]<0,'ไซต์ก่อสร้าง: พื้นดินชั้นล่าง + โครงไม้เรียงความลึก');
 ok(site.solid===(x2-x1+1)*(y2-y1+1),'ไซต์ก่อสร้างตันทั้งผืน');
 await E("(()=>{S.bup=0;S.barnB=1;barnSite()})()");await wait(400);
 ok(await E("(()=>{const b=BID.barn;for(let y=b.y1;y<=b.y2;y++)for(let x=b.x1;x<=b.x2;x++)if(!isSolid(x,y))return false;return true})()"),'โรงนาที่สร้างเสร็จตันทั้งหลัง');
 await E("(()=>{S.barnB=0;barnSite();const c=document.createElement('canvas');c.width=400;c.height=300;const o=g;g=c.getContext('2d');try{drawBarnLot(BID.barn)}finally{g=o}})()");
 ok(true,'drawBarnLot รวมชิ้น (ใช้กับภาพอาคาร/แผนที่) ยังเรียกได้');
 await done(g,'barnlot')})();
