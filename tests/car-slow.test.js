const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
 await E("window.straight=c=>{const q=trafPos(TRAF_RT[c.ri],c.s+10),q2=trafPos(TRAF_RT[c.ri],c.s+2);return q.dir===c.dir&&q2.dir===c.dir&&(c.dir==='l'||c.dir==='r'?Math.abs(q.y-c.y)<.01:Math.abs(q.x-c.x)<.01)}");
 // หาเวลาที่มีรถบนถนน
 let found=false;for(let k=0;k<60&&!found;k++){await E("window._clkOff="+(k*3000));await p.waitForTimeout(250);found=await E("CARS.some(c=>c.x!==undefined&&c.al>.9&&c.L-c.s>40&&straight(c))")}
 ok(found,'มีรถบนถนนให้ทดสอบ');
 const hp0=await E("S.hp=100;S.hp");
 // วางผู้เล่นยืนขวางเลนหน้ารถ 8 ช่อง
 await E("(()=>{const c=CARS.find(c=>c.x!==undefined&&c.al>.9&&c.L-c.s>40&&straight(c));window._tc=c.id;const dx=c.dir==='r'?1:c.dir==='l'?-1:0,dy=c.dir==='d'?1:c.dir==='u'?-1:0;P.x=(c.x+dx*8)*TS;P.y=(c.y+dy*8)*TS})()");
 let minGap=99,maxSf=0,minSf=1;
 for(let i=0;i<40;i++){await p.waitForTimeout(150);const r=await E("(()=>{const c=CARS.find(c=>c.id===window._tc);if(!c)return null;const dx=c.dir==='r'?1:c.dir==='l'?-1:0,dy=c.dir==='d'?1:c.dir==='u'?-1:0;return{gap:(P.x/TS-c.x)*dx+(P.y/TS-c.y)*dy,sf:c.sf==null?1:c.sf}})()");if(!r)break;minGap=Math.min(minGap,r.gap);minSf=Math.min(minSf,r.sf)}
 console.log('  minGap',minGap.toFixed(2),'minSf',minSf.toFixed(2));
 ok(minSf<.3,'รถชะลอลงเมื่อมีคนขวางหน้า');
 ok(minGap>1.2,'รถไม่พุ่งชนผู้เล่น (เว้นระยะ)');
 ok(await E("S.hp")===hp0,'ไม่เสีย HP');
 // เดินออกจากเลน แล้วรถออกตัวต่อ
 await E("P.x=1*TS;P.y=1*TS");await p.waitForTimeout(3000);
 const sf=await E("(()=>{const c=CARS.find(c=>c.id===window._tc);return c?(c.sf==null?1:c.sf):1})()");
 ok(sf>.7,'พอทางโล่งรถเร่งต่อ (sf='+sf.toFixed(2)+')');
 // รถที่ถูกชะลอไม่หายกลางถนน: ถึงเวลากลางสุดทางแล้วยังต้องเห็นจนถึงปลายทางจริง
 let f2=false;for(let k=0;k<80&&!f2;k++){await E("window._clkOff="+(k*1700));await p.waitForTimeout(250);f2=await E("CARS.some(c=>c.x!==undefined&&c.al>.9&&c.L-c.s>6&&c.L-c.s<14)")}
 ok(f2,'มีรถใกล้ปลายทาง');
 await E("(()=>{const c=CARS.find(c=>c.x!==undefined&&c.al>.9&&c.L-c.s>6&&c.L-c.s<14);window._te=c.id;window._eL=c.L;c.lag=9;P.x=1;P.y=1})()");
 await p.waitForTimeout(4200);
 ok(await E("CARS.some(c=>c.id===window._te&&c.s>window._eL&&c.x!==undefined)"),'รถที่ชะลออยู่ยังไม่หายเมื่อเวลากลางเลยปลายทาง');
 await p.waitForTimeout(9000);
 ok(await E("!CARS.some(c=>c.id===window._te)"),'ถึงปลายทางจริงแล้วค่อยหายไป');
 await done(g,'car-slow')})().catch(e=>{console.error(e);process.exit(1)});
