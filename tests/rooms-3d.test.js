const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 for(const id of ['staffroom','yuridorm','kuti2']){
  const r=JSON.parse(await E(`(()=>{const o=mkInt('${id}');const need=[[o.ex,o.h-2],[o.ex+1,o.h-2],[o.ex,o.h-3],[o.ex+1,o.h-3]];const bl=need.filter(([x,y])=>o.sol[y]&&o.sol[y][x]);const ow=o.owner;const owb=ow?!!(o.sol[Math.floor(ow[1])]&&o.sol[Math.floor(ow[1])][Math.floor(ow[0])]):false;return JSON.stringify({f3:F3IDS.has('${id}'),n:o.furn.length,bed:o.furn.some(f=>f.t==='bed')||''==='staffroom',bl,owb})})()`));
  ok(r.f3,id+': ใช้โมเดลเฟอร์นิเจอร์ 3D เหมือนบ้านอื่น');ok((r.bed||id==='staffroom')&&r.n>=10,id+': มีเตียงและของตกแต่งครบ ('+r.n+' ชิ้น)');ok(r.bl.length===0&&!r.owb,id+': ทางเข้าและจุดยืนเจ้าของห้องโล่ง');
 }
 await done(g,'rooms-3d')})().catch(e=>{console.error(e);process.exit(1)});
