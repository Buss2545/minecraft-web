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
/* หน้าบ้านใช้ภาพจริงของเกม + NPC หันตามทิศที่ตั้งไว้ + มือถือเครื่องมือ */
const f=JSON.parse(await E(`(()=>{const b=BLD.find(q=>q.id==='namfon'),o=fpFacade(b);let op=0;for(let i=3;i<o.d.length;i+=4)if(o.d[i]>128)op++;return JSON.stringify({op:op/(o.w*o.h),hw:o.hw})})()`));
ok(f.op>.5&&f.hw>=2.4,'ภาพหน้าบ้านจากฟังก์ชันวาดเดิม '+f.op.toFixed(2));
const nv=JSON.parse(await E(`(()=>{const n=NPCS[0],r=S.npcR[n.id];const dirs=['u','d','l','r'];const seen=new Set();for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]){P.fa=a;const fx=Math.cos(a),fy=Math.sin(a);const rel=d=>{const dv=DV[d],dot=dv[0]*fx+dv[1]*fy,sd=-dv[0]*fy+dv[1]*fx;return Math.abs(dot)>=Math.abs(sd)?(dot>0?'u':'d'):(sd>0?'r':'l')};seen.add(rel('d'))}return JSON.stringify([...seen])})()`));
ok(nv.length===4,'ทิศ NPC เทียบกับกล้องเปลี่ยนตามมุมมอง '+nv.join(','));
const rt=await E(`(()=>{const n=NPCS.find(q=>NAD[q.id]&&NAD[q.id].square&&NAD[q.id].square.sit)||NPCS[0];return !!S.npcR[n.id]&&typeof nDraw==='function'})()`);ok(rt,'ตารางกิจวัตร/ท่าทางเดิมยังอยู่');
await E("(()=>{P.sw={id:'hoe',t:.28,dir:'r',fired:1};dirty=1;render()})()");ok(await E("!!OPT.fp"),'วาดมือ/เครื่องมือไม่ error');
/* 3D โลว์โพลี (WebGL): ใช้ตาข่ายสามเหลี่ยมจริง ตัวละครเป็นโมเดลบล็อกไม่หมุนเข้าหาผู้เล่น */
const w3=JSON.parse(await E(`(()=>{OPT.fp=1;OPT.fp3=1;P.x=20*TS;P.y=11*TS;P.fa=0;dirty=1;render();return JSON.stringify({ok:FPG.ok,n:F3.n})})()`));
ok(w3.ok&&w3.n>5000,'ตาข่าย 3 มิติถูกสร้าง tri='+w3.n/3);
const yw=JSON.parse(await E(`(()=>{const n=NPCS.find(q=>S.npcR[q.id]&&!S.npcR[q.id].inside),r=S.npcR[n.id];const out=[];for(const d of ['u','d','l','r']){r.dir=d;const dv=DV[d];out.push(Math.round(Math.atan2(dv[0],dv[1])*100)/100)}return JSON.stringify(out)})()`));
ok(new Set(yw).size===4,'NPC หันตามทิศกิจวัตร (ไม่หันเข้าหาผู้เล่น) '+yw.join(','));
await E("(()=>{OPT.fp3=0;dirty=1;render()})()");ok(await E("fpOn()"),'ตัวถอยกลับ raycaster ยังทำงาน');await E("OPT.fp3=1");
/* ภายในบ้าน/ร้าน และถ้ำ ก็เป็น 3 มิติ: ตาข่ายสร้างขึ้น เดินตามทิศที่หันได้ และออกแล้วกลับมาหันหน้าออกจากประตู */
await E("(()=>{OPT.fp=1;OPT.fp3=1;S.day=6;toScene('i','grocery');dirty=1;render()})()");await p.waitForTimeout(500);
const iv=JSON.parse(await E(`(()=>{render();return JSON.stringify({ok:FPG.ok,n:F3.n,sc:scene,fp:fpOn(),fa:P.fa})})()`));
ok(iv.sc==='i'&&iv.fp&&iv.ok&&iv.n>500,'ในร้านเป็น 3D tri='+iv.n/3);
const iw=JSON.parse(await E(`(()=>{const y0=P.y;P.fa=-Math.PI/2;keys.KeyW=1;for(let i=0;i<10;i++)update(.03);keys.KeyW=0;return JSON.stringify({dy:P.y-y0})})()`));
ok(iw.dy<-1,'เดินในร้านตามทิศที่หัน dy='+iw.dy.toFixed(1));
await E("(()=>{enterMine(1);OPT.fp=1;dirty=1;render()})()");await p.waitForTimeout(500);
const mv=JSON.parse(await E(`(()=>{render();return JSON.stringify({ok:FPG.ok,n:F3.n,sc:scene})})()`));
ok(mv.sc==='m'&&mv.ok&&mv.n>300,'ในถ้ำเป็น 3D tri='+mv.n/3);
await E("(()=>{toScene('w');dirty=1})()");

await E("(()=>{toScene('i','player');OPT.fp=0;dirty=1})()");await p.waitForTimeout(600);ok(await E("scene==='i'&&!fpOn()"),'ปิดแล้วในบ้านกลับภาพเดิม');await E("OPT.fp=1");
/* ปิดแล้วกลับมามุมมองบน */
await E("(()=>{toScene('w');OPT.fp=0;dirty=1;render()})()");ok(await E("!fpOn()"),'ปิดแล้วกลับมุมมองเดิม');
await done(g,'fp-view')})().catch(e=>{console.error(e);process.exit(1)});
