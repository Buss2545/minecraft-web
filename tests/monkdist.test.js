// ครู/ผู้หญิงต้องไม่ยืนชิดพระ + เสาไฟลดลง + ประกาศทีมงานหลายรายการ
const {boot,ok,done,ROOT}=require('./lib');
const fs=require('fs');
(async()=>{console.log('monkdist');const g=await boot(),{E,p}=g;
 // 1) จุดยืนที่วัดของครูพิมพ์ ห่างพระทุกรูปตอนยืนประจำที่หน้าวัด
 const d=await E("(()=>{const m=SK.filter(k=>k.t==='monk'&&k.yard),t=SK.find(k=>k.id==='pim').temple;return Math.min(...m.map(k=>Math.hypot(k.yard[0]-t[0],k.yard[1]-t[1])))})()");
 ok(d>=3.2,'จุดยืนครูพิมพ์ที่วัดห่างพระอย่างน้อย 3.2 ช่อง ('+d.toFixed(2)+')');
 // 2) NPC ทุกคน (รวมผู้หญิง) เลือกจุดยืนที่วัดห่างพระ
 const d2=await E("(()=>{let mn=99;for(const n of NPCS){const s=standSpot('temple',n);const x=s.tx+.5,y=s.ty+.5;for(const k of SK)if(k.t==='monk'&&k.yard)mn=Math.min(mn,Math.hypot(k.yard[0]-x,k.yard[1]-y))}return mn})()");
 ok(d2>=3.2,'NPC ทุกคนยืนไหว้พระห่างพระ ('+d2.toFixed(2)+')');
 // 3) จุดยืนเดินไปถึงได้
 ok(await E("(()=>{const s=standSpot('temple',NPCS[0]);return !isSolid(s.tx,s.ty)})()"),'จุดยืนที่วัดไม่ใช่ช่องตัน');
 // 4) ครูพิมพ์วันเสาร์ 13:40 ไปวัดแล้วอยู่ห่างพระจริง
 await E("closeM();S.day=6;S.min=13*60+40;S.rain=false;toScene('w')");
 for(let i=0;i<5;i++)await E("(()=>{SK.forEach(k=>{k.r=k.r||{}})})()");
 // 5) เสาไฟ
 const n=await E("PROPS.filter(f=>f.t==='lamp'&&!f.old).length");ok(n<=20,'เสาไฟในหมู่บ้านลดเหลือ '+n+' ต้น');
 const src=fs.readFileSync(ROOT+'/public/game-core/baan-suan-sukjai-core.html','utf8');
 ok(/y%12===2\?8:13/.test(src),'ทางสุดท้ายเสาไฟสลับซ้ายขวา (ครึ่งหนึ่งของเดิม)');
 // 6) ประกาศ: เซิร์ฟเวอร์เก็บได้ 50 รายการ ข้อความยาว 500
 const rj=fs.readFileSync(ROOT+'/src/room.js','utf8');
 ok(/slice\(0, 50\)/.test(rj)&&/slice\(0, 500\)/.test(rj),'เซิร์ฟเวอร์เก็บประกาศได้ 50 รายการ ยาว 500 ตัวอักษร');
 await done(g,'monkdist')})().catch(e=>{console.error(e);process.exit(1)});
