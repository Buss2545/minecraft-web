// รถวิ่งบนถนน: ทุกเครื่องเห็นตรงกัน (คำนวณจากเวลา) • วิ่งบนถนนจริงเท่านั้น • มาจากทางเหนือ/ตะวันออก ไม่ผุดจากขอบซ้ายที่ไม่มีถนน
const {boot,ok,done}=require('./lib');
(async()=>{console.log('traffic');const g=await boot(),{E,p}=g;
 await E("closeM();S.day=3;S.min=11*60;S.rain=false;toScene('w');P.x=40*TS;P.y=12*TS;CARS.length=0");
 // 1) ตรงกัน: เวลาเดียวกัน = รถชุดเดียวกัน (สองหน้าต่างคือสองเครื่อง)
 const T0=1767312000;const sig=T=>`JSON.stringify(trafAt(${T}).map(c=>[c.id,c.k,c.col,c.pax,+c.x.toFixed(3),+c.y.toFixed(3),c.dir]))`;
 const a=await E(sig(T0)),b=await E(sig(T0));ok(a===b,'trafAt(T) ให้ผลเหมือนกันทุกครั้ง');
 ok(await E("(()=>{const m=Math.random;Math.random=()=>.123;const x=JSON.stringify(trafAt("+T0+").map(c=>c.id+c.col+c.k));Math.random=()=>.987;const y=JSON.stringify(trafAt("+T0+").map(c=>c.id+c.col+c.k));Math.random=m;return x===y})()"),'ไม่ขึ้นกับ Math.random (เครื่องไหนก็ได้ผลเดียวกัน)');
 // 2) ช่วงเวลา 1 ชั่วโมง: มีรถอยู่เสมอ ไม่เยอะเกินไป
 const st=await E("(()=>{let mn=99,mx=0,tot=0,N=400;for(let i=0;i<N;i++){const n=trafAt(1767312000+i*9).length;mn=Math.min(mn,n);mx=Math.max(mx,n);tot+=n}return {mn,mx,avg:tot/N}})()");console.log('cars',JSON.stringify(st));
 ok(st.avg>1.2&&st.avg<6&&st.mx<=10,'จำนวนรถบนถนนพอเหมาะ (เฉลี่ย '+st.avg.toFixed(1)+', สูงสุด '+st.mx+')');
 // 3) ทุกจุดของทุกเส้นทางอยู่บนถนนจริง (ground=1)
 const bad=await E("(()=>{const out=[];TRAF_RT.forEach((r,ri)=>{const L=trafLen(r);for(let s=0;s<=L;s+=.5){const q=trafPos(r,s),tx=Math.floor(q.x),ty=Math.floor(q.y);if(!(ground[ty]&&ground[ty][tx]===1))out.push(ri+'@'+tx+','+ty)}});return out})()");
 ok(bad.length===0,'ทุกเส้นทางอยู่บนช่องถนน'+(bad.length?' ผิด: '+[...new Set(bad)].slice(0,8).join(' '):''));
 // 4) ไม่มีรถที่ขอบซ้ายสุด (ทางตัน) และจุดเกิด/จบอยู่ที่ทางเหนือหรือปลายตะวันออกเท่านั้น
 ok(await E("TRAF_RT.every(r=>r.every(p=>p[0]>-8))"),'ไม่มีเส้นทางไปถึงขอบซ้ายสุดของแมพ');
 ok(await E("TRAF_RT.every(r=>{const a=r[0],b=r[r.length-1];const ok=p=>(p[1]<=-15)||(p[0]>=82);return ok(a)&&ok(b)})"),'ต้นทาง/ปลายทางอยู่ทางเหนือ (สารใจ) หรือปลายถนนตะวันออกเท่านั้น');
 ok(await E("TRAF_RT.some(r=>r[0][1]<=-15)&&TRAF_RT.some(r=>r[r.length-1][1]<=-15)"),'มีรถมาจากและไปทางเหนือ (สารใจ)');
 // 5) ผุดแบบจาง ไม่ผุดกลางอากาศ
 ok(await E("trafAt("+T0+").every(c=>c.s>=0)&&(()=>{const l=trafAt("+T0+");return l.every(c=>c.al<=1&&c.al>=0)})()"),'ค่าความจางอยู่ในช่วง 0-1');
 ok(await E("(()=>{for(let T="+T0+";T<"+T0+"+600;T+=.5){for(const c of trafAt(T)){if((c.s<.3||c.L-c.s<.3)&&c.al>.2)return false}}return true})()"),'ปลายทางเริ่ม/จบรถจางจนมองไม่เห็น');
 // 6) ในเกม: tick สร้าง/ลบรถตามเวลาจริง และไม่มีรถในฉากอื่น
 await E("P.x=72*TS;P.y=5*TS;scene='w'");
 await p.evaluate(T=>{window.__rt=Date.now;Date.now=()=>T*1000},T0);
 for(let i=0;i<5;i++)await E("trafficTick(.1)");
 const n0=await E("CARS.length");ok(n0===await E("trafAt("+T0+").length"),'trafficTick สร้างรถตรงกับตารางเวลา ('+n0+' คัน)');
 await p.evaluate(()=>{Date.now=window.__rt});
 await E("toScene('i','player')");for(let i=0;i<5;i++)await E("trafficTick(.1)");ok(await E("CARS.length===0"),'ไม่มีรถในฉากอื่น');
 await done(g,'traffic')})().catch(e=>{console.error(e);process.exit(1)});
