const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 for(const id of ['gafiew','tachat']){
  const r=JSON.parse(await E(`(()=>{const o=mkInt('${id}');const need=[[3,5],[4,5],[4,6],[5,6],[o.ex,o.h-2],[o.ex+1,o.h-2]];const blocked=need.filter(([x,y])=>o.sol[y]&&o.sol[y][x]);const k=new Set(o.furn.map(f=>f.t));return JSON.stringify({n:o.furn.length,blocked,types:[...k].length,td:!!o.dado,f3:F3IDS.has('${id}')})})()`));
  ok(r.f3,id+': ใช้โมเดลเฟอร์นิเจอร์ 3D เหมือนบ้านคนอื่น');
  ok(r.n>=10,id+': มีของตกแต่งครบ ('+r.n+' ชิ้น)');
  ok(r.blocked.length===0,id+': ทางเข้าและจุดยืนเจ้าของบ้านไม่ถูกบัง');
 }
 await done(g,'farm-homes')})().catch(e=>{console.error(e);process.exit(1)});
