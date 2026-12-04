const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
 // หาเวลาที่มีรถบนถนน
 let found=false;for(let k=0;k<60&&!found;k++){await E("window._clkOff="+(k*3000));await p.waitForTimeout(250);found=await E("CARS.some(c=>c.x!==undefined&&c.al>.9&&c.L-c.s>40)")}
 ok(found,'มีรถบนถนนให้ทดสอบ');
 const hp0=await E("S.hp=100;S.hp");
 // วางผู้เล่นยืนขวางเลนหน้ารถ 8 ช่อง
 await E("(()=>{const c=CARS.find(c=>c.x!==undefined&&c.al>.9&&c.L-c.s>40);window._tc=c.id;const dx=c.dir==='r'?1:c.dir==='l'?-1:0,dy=c.dir==='d'?1:c.dir==='u'?-1:0;P.x=(c.x+dx*8)*TS;P.y=(c.y+dy*8)*TS})()");
 let minGap=99,maxSf=0,minSf=1;
 for(let i=0;i<40;i++){await p.waitForTimeout(150);const r=await E("(()=>{const c=CARS.find(c=>c.id===window._tc);if(!c)return null;const dx=c.dir==='r'?1:c.dir==='l'?-1:0,dy=c.dir==='d'?1:c.dir==='u'?-1:0;return{gap:(P.x/TS-c.x)*dx+(P.y/TS-c.y)*dy,sf:c.sf==null?1:c.sf}})()");if(!r)break;minGap=Math.min(minGap,r.gap);minSf=Math.min(minSf,r.sf)}
 console.log('  minGap',minGap.toFixed(2),'minSf',minSf.toFixed(2));
 ok(minSf<.3,'รถชะลอลงเมื่อมีคนขวางหน้า');
 ok(minGap>1.2,'รถไม่พุ่งชนผู้เล่น (เว้นระยะ)');
 ok(await E("S.hp")===hp0,'ไม่เสีย HP');
 // เดินออกจากเลน แล้วรถออกตัวต่อ
 await E("P.y+=6*TS;P.x+=0");await p.waitForTimeout(3000);
 const sf=await E("(()=>{const c=CARS.find(c=>c.id===window._tc);return c?(c.sf==null?1:c.sf):1})()");
 ok(sf>.7,'พอทางโล่งรถเร่งต่อ (sf='+sf.toFixed(2)+')');
 await done(g,'car-slow')})().catch(e=>{console.error(e);process.exit(1)});
