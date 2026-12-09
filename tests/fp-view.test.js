const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");await p.setViewportSize({width:900,height:520});
ok(await E("!OPT.fp"),'ค่าเริ่มต้น: ปิด (เกมเหมือนต้นฉบับ)');
await E("(()=>{trafficTick=()=>{};toScene('w');P.x=20*TS;P.y=11*TS;dirty=1})()");
const base=await E("(()=>{render();const d=g.getImageData(0,0,cv.width,cv.height).data;let s=0;for(let i=0;i<d.length;i+=4000)s+=d[i];return s})()");
await E("(()=>{OPT.fp=1;P.fa=0;dirty=1})()");await p.waitForTimeout(800);
const r=JSON.parse(await E(`(()=>{const t0=performance.now();for(let i=0;i<10;i++)render();const ms=(performance.now()-t0)/10;const d=g.getImageData(0,0,cv.width,cv.height).data;let s=0,nz=0;for(let i=0;i<d.length;i+=4){if(d[i]+d[i+1]+d[i+2]>30)nz++}return JSON.stringify({ms:ms,nz:nz/(d.length/4),dir:P.dir})})()`));
ok(r.nz>.8,'ภาพบุคคลที่ 1 เต็มจอ '+r.nz.toFixed(2));ok(r.ms<120,'เรนเดอร์ไม่หนักเกิน '+r.ms.toFixed(1)+'ms');ok(r.dir==='r','ทิศ P.dir ตามที่หัน '+r.dir);
/* เดินไปข้างหน้าตามทิศที่หัน (หัน 0 = ทิศ +x) */
const m=JSON.parse(await E(`(()=>{P.x=30*TS;P.y=12.5*TS;const x0=P.x,y0=P.y;P.fa=Math.PI/2;keys.KeyW=1;for(let i=0;i<30;i++)update(.03);keys.KeyW=0;return JSON.stringify({dx:P.x-x0,dy:P.y-y0,dir:P.dir})})()`));
ok(m.dy>3&&Math.abs(m.dx)<1.5,'W เดินไปข้างหน้าตามที่หัน dy='+m.dy.toFixed(1)+' dx='+m.dx.toFixed(1));ok(m.dir==='d','หันลง = d');
const t=JSON.parse(await E(`(()=>{P.fa=0;keys.ArrowRight=1;for(let i=0;i<20;i++)update(.03);keys.ArrowRight=0;const a=P.fa;FPT.d=.5;fpTurn(0);return JSON.stringify({a:a,b:P.fa})})()`));
ok(t.a>1,'→ หมุนขวา '+t.a.toFixed(2));ok(t.b-t.a>.45,'ลากจอหันมอง');
/* ในบ้านยังเป็นมุมมองเดิม */
await E("(()=>{toScene('i','player');dirty=1})()");await p.waitForTimeout(600);ok(await E("scene==='i'&&!fpOn()"),'ในบ้านไม่ใช้บุคคลที่ 1');
/* ปิดแล้วกลับมามุมมองบน */
await E("(()=>{toScene('w');OPT.fp=0;dirty=1;render()})()");ok(await E("!fpOn()"),'ปิดแล้วกลับมุมมองเดิม');
await done(g,'fp-view')})().catch(e=>{console.error(e);process.exit(1)});
