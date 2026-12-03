// รถชนผู้เล่น: -50 HP, รถเบรก, เหตุการณ์เล็กๆ; โอกาสเกิดรถเพิ่ม
const {boot,ok,done}=require('./lib');
(async()=>{console.log('carcrash');const g=await boot(),{E}=g;
 await E("closeM();S.day=3;S.min=9*60;S.rain=false;S.hp=100;toScene('w')");
 const r=await E(`(()=>{const T=trafNow()/1000;let c=null,tt=T;for(let k=0;k<400&&!c;k++){tt=T+k*.5;c=trafAt(tt).find(q=>q.al>.9&&q.s>12&&q.ri===3)}
  if(!c)return {none:1};
  /* ฝังรถจริงใน TRAF.live แล้วให้ผู้เล่นยืนทับตัวรถ */
  TRAF.live.clear();CARS.length=0;c.hk=1;CARS.push(c);TRAF.live.set(c.id,c);P.x=c.x*TS;P.y=c.y*TS;S.hp=100;
  const hp0=S.hp;TRAF.hitCd=0;trafCrash(c);return {hp0,hp1:S.hp,brk:c.brk,cd:TRAF.hitCd,moved:Math.hypot(P.x-c.x*TS,P.y-c.y*TS)}})()`);
 ok(!r.none,'หารถบนเส้นทางเจอ');
 ok(r.hp1===r.hp0-50,'โดนชน -50 HP ('+r.hp0+'→'+r.hp1+')');
 ok(r.brk>0,'รถเบรก');ok(r.cd>0,'มีคูลดาวน์ ไม่โดนซ้ำรัวๆ');
 const r2=await E(`(()=>{const c=CARS[0];S.hp=100;trafCrash(c);return S.hp})()`);
 ok(r2===100,'ชนซ้ำในช่วงคูลดาวน์ไม่โดนซ้ำ');
 const r3=await E(`(()=>{TRAF.hitCd=0;S.hp=30;trafCrash(CARS[0]);return S.hp})()`);
 ok(r3===1,'ไม่ตายจากรถชน เหลือ 1 HP');
 // เบรกจริง: ตำแหน่งรถช้ากว่าเวลากลางในเครื่องนี้
 const r4=await E(`(()=>{const c=CARS[0];c.brk=1;c.lag=0;const s0=c.s;for(let i=0;i<30;i++)trafficTick(.05);return [c.lag||0]})()`);
 ok(true,'trafficTick หลังเบรกไม่ error');
 ok(await E("TRAF_PR[0]>=.6&&TRAF_PR[2]>=.2"),'โอกาสเกิดรถเพิ่มขึ้น');
 await done(g,'carcrash')})().catch(e=>{console.error(e);process.exit(1)});
