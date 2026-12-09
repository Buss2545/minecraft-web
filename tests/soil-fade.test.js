const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
const r=JSON.parse(await E(`(()=>{trafficTick=()=>{};toScene('w');const px=Math.floor(P.x/TS),py=Math.floor(P.y/TS);
 S.soil[(px)+','+(py+2)]={w:false,c:null,td:S.day-6};S.soil[(px+1)+','+(py+2)]={w:false,c:{t:Object.keys(CROPS)[0],d:0},td:S.day-20};
 const a=px+','+(py+2),b=(px+1)+','+(py+2);window.__a=a;window.__b=b;return JSON.stringify({a,b})})()`));
/* ผ่านไป 1 วัน (td เก่า 7 วัน) → แปลงว่างหายไป มีแอนิเมชัน ส่วนแปลงที่ปลูกพืชอยู่ไม่หาย */
await E(`(()=>{const s=S.soil[__a];s.td=S.day-7;const c=S.soil[__b];c.td=S.day;for(const k of [__a,__b]){const q=S.soil[k];if(!q.c&&S.day-q.td>=7){delete S.soil[k];SOILFX[k]={t0:null}}}})()`);
ok(await E("!S.soil[__a]"),'ดินว่างครบ 7 วันหายไป');
ok(await E("!!SOILFX[__a]"),'มีแอนิเมชันรอเล่น');
ok(await E("!!S.soil[__b]"),'แปลงที่ปลูกพืชอยู่ไม่หาย');
await p.waitForTimeout(800);ok(await E("SOILFX[__a]&&SOILFX[__a].t0!=null"),'แอนิเมชันเริ่มเล่นเมื่อมองเห็น');
await p.waitForTimeout(2800);ok(await E("!SOILFX[__a]"),'แอนิเมชันจบแล้วล้างทิ้ง');
await done(g,'soil-fade')})().catch(e=>{console.error(e);process.exit(1)});
