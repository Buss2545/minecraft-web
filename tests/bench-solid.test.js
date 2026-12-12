const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
 const r=JSON.parse(await E(`(()=>{toScene('w');const o={n:SEATS.length,bad:0,blk:0};
  SEATS.forEach(s=>{const cx=(s.x+.5)*TS,cy=s.y*TS+20;P.x=cx;P.y=cy+60;o.blk+=free(cx,cy)?0:1;
   if(!free(cx,cy))o.blk+=0;});
  // ผู้เล่นยืนห่างม้านั่ง ต้องเข้าไปในม้านั่งไม่ได้ ส่วนยืนเปล่าๆ ต้องเดินได้
  SEATS.forEach(s=>{P.x=(s.x+.5)*TS;P.y=s.y*TS+20;if(!free(P.x,P.y))o.bad++});
  return JSON.stringify(o)})()`));
 ok(r.n>0,'มีม้านั่ง NPC '+r.n);ok(r.blk===r.n*1||r.blk>=r.n,'ผู้เล่นเดินทะลุม้านั่ง NPC ไม่ได้ '+JSON.stringify(r));
 ok(r.bad===0,'ผู้เล่นที่อยู่บนม้านั่งอยู่แล้วไม่ติดตาย '+r.bad);
 await done(g,'bench-solid')})().catch(e=>{console.error(e);process.exit(1)});
