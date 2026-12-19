const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM();OPT.saver=0;OPT.gfx=1;S.day=3;S.min=12*60;S.rain=0");
ok(await E("[0,1,2].map(v=>{OPT.viewD=v;return f3viewD().R}).join()==='17,24,32'"),'ระยะมอง 3 ระดับ 17/24/32 ช่อง');
ok(await E("(()=>{OPT.viewD=2;OPT.saver=1;const a=f3viewD().R;OPT.saver=0;OPT.gfx=0;const b=f3viewD().R;OPT.gfx=1;OPT.viewD=1;return a===17&&b===17})()"),'โหมดประหยัดแบต/กราฟิกต่ำใช้ระยะใกล้เสมอ');
await E("(()=>{toScene('w');OPT.fp=1;OPT.fp3=1;P.x=8*TS;P.y=22*TS;P.fa=0;dirty=1})()");
const n=[];for(const v of [0,1,2]){await E(`OPT.viewD=${v}`);await p.waitForTimeout(400);n.push(await E("(()=>{fpRender3D();return F3.n})()"))}
ok(n[0]<n[1]&&n[1]<n[2],'ยิ่งไกลยิ่งวาดมากขึ้น '+n.join('<'));
ok((await E("FPG.pe||0"))===0,'วาดทุกระยะไม่ error');
ok(await E("(()=>{OPT.viewD=null;return f3viewD().R===24})()"),'ค่าเริ่มต้น = กลาง');
done(g,'viewd3d')})().catch(e=>{console.error(e);process.exit(1)});
