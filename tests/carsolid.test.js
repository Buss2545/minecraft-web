// รถเป็นของแข็ง เดินทะลุไม่ได้
const {boot,ok,done}=require('./lib');
(async()=>{console.log('carsolid');const g=await boot(),{E,p}=g;
 await E("closeM();S.day=3;S.min=9*60;S.rain=false;toScene('w')");
 const R=await E(`(()=>{const c={id:'t1',ri:0,s:1,L:99,x:40.5,y:14.5,dir:'r',al:1,k:'car',col:'#c33',pax:0,hk:0};CARS.length=0;CARS.push(c);const o={};
  o.mid=!free(40.5*TS,14.5*TS);o.ends=!free(41.2*TS,14.5*TS)&&!free(39.8*TS,14.2*TS);o.out=free(40.5*TS,15.5*TS)&&free(44.5*TS,14.5*TS);
  P.x=40.5*TS;P.y=15.5*TS;let minY=P.y;for(let i=0;i<60;i++){const ny=P.y-3;if(free(P.x,ny))P.y=ny;minY=Math.min(minY,P.y)}o.minY=minY/TS;return o})()`);
 ok(R.mid,'จุดกลางรถเดินไม่ได้');ok(R.ends,'หัว/ท้ายรถเดินไม่ได้');ok(R.out,'นอกตัวรถเดินได้');
 ok(R.minY>=14.5+.5,'เดินชนตัวรถแล้วหยุด ('+R.minY.toFixed(2)+')');
 // รถวิ่งชนผู้เล่นที่ยืนนิ่ง → ถูกดันออกจากตัวรถ
 const pu=await E(`(()=>{const c={id:'t2',ri:0,s:1,L:99,x:40.5,y:14.5,dir:'r',al:1,k:'car',col:'#c33',pax:0,hk:0};CARS.length=0;CARS.push(c);P.x=40.5*TS;P.y=14.5*TS;
  return carHit(P.x,P.y)})()`);
 ok(pu===true,'ผู้เล่นอยู่ในตัวรถ → carHit จริง');
 await done(g,'carsolid')})().catch(e=>{console.error(e);process.exit(1)});
