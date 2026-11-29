// ถังขยะสาธารณะ + กองขยะ ต้องชนเสมอ (เคยถูกโค้ดกวาดช่องชนตกค้างลบทิ้ง → เดินทะลุได้)
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot();
 ok(await g.E("BINS.length>=8&&BINS.every(b=>solid[b.y][b.x]===1&&isSolid(b.x,b.y))"),'ถังขยะสาธารณะทุกใบชน');
 ok(await g.E("solid[TRASH.y][TRASH.x]===1&&isSolid(TRASH.x,TRASH.y)"),'กองขยะ (9,18) ชน');
 await done(g,'binsolid')})();
