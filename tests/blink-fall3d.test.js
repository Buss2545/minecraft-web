// 3D: ตัวผู้เล่นกระพริบตา ต้นไม้ล้มมีอนิเมชั่น และน้ำขยับ
const { boot, ok, done } = require('./lib');
(async () => {
  const g = await boot(), { E, p } = g;
  await E("OPT.fp=1;toScene('w');M.classList.remove('on');paused=false;OPT.gfx=1;OPT.saver=false");
  const eye = JSON.parse(await E("(()=>{const n=F3.n,c=b=>{F3.n=0;f3person(5,5,0,lookOf(),{t:0,blink:b});return F3.n};const r=[c(false),c(true)];F3.n=n;return JSON.stringify(r)})()"));
  ok(eye[1] < eye[0], 'หลับตาแล้ววาดตาแบบปิด: ' + eye);
  const bl = JSON.parse(await E("(()=>{const o=performance.now;let on=0;for(let t=0;t<3400;t+=20){performance.now=()=>t;if(f3blink('me'))on++}performance.now=o;return JSON.stringify(on)})()"));
  ok(bl >= 6 && bl <= 10, 'กระพริบสั้นๆ รอบละครั้ง: ' + bl);
  await E("(()=>{const t=trees.find(t=>!t.k&&!S.stump[t.x+','+t.y]);window.__t=t;P.x=(t.x+.5)*TS;P.y=(t.y+3)*TS;P.fa=-1.57;S.stump[t.x+','+t.y]=S.day;treeFell(t.x,t.y,0)})()");
  await p.waitForTimeout(600);
  ok(await E("!!TFALL[__t.x+','+__t.y]&&Math.abs(Math.hypot(TFALL[__t.x+','+__t.y].vx,TFALL[__t.x+','+__t.y].vz)-1)<.01"), 'กำลังล้มใน 3D พร้อมทิศทาง');
  await p.waitForTimeout(2800);
  ok(await E("!TFALL[__t.x+','+__t.y]"), 'ล้มเสร็จแล้วเคลียร์ออก เหลือตอ');
  ok(await E('(FPG.pe||0)') === 0, 'ไม่มี error ตอนเรนเดอร์ 3D');
  await done(g, 'blink-fall3d');
})();
