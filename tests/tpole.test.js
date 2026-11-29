/* เสาไฟฟ้าไทยในมหานคร: วาดกลางวัน/ค่ำได้โดยไม่ error และมีเสาครบ */
const {boot,ok,done}=require('./lib.js');
(async()=>{const g=await boot();
 await g.E("closeM();S.day=SL*2+8;S.min=12*60;toScene('i','city');P.x=17*TS;P.y=6*TS;P.moving=false");await g.p.waitForTimeout(700);
 ok(await g.E("curInt.all.filter(f=>f.t==='tpole').length===10&&curInt.all.filter(f=>f.t==='lamp').length===0"),'เมืองใหญ่มีเสาไฟฟ้า 10 ต้น แทนโคมกระดาษเดิม');
 ok(await g.E("curInt.all.filter(f=>f.t==='tpole'&&f.e===1).length===3"),'มีหม้อแปลง 3 ต้น');
 await g.E("S.min=18*60+57");await g.p.waitForTimeout(700);
 ok(await g.E("tpoleNight()>.5"),'ค่ำมีแสงโคมไฟ');
 await g.E("S.min=12*60");await g.p.waitForTimeout(400);
 ok(await g.E("tpoleNight()===0"),'กลางวันไม่เรืองแสง');
 /* สายไฟเชื่อมทุกเสาเป็นโครงข่ายเดียวต่อพื้นที่ (ไม่มีเสาลอย) */
 ok(await g.E("(()=>{const ps=PROPS.filter(p=>p.t==='lamp'&&!p.old).map(p=>({px:p.x*TS,py:p.y*TS})),n=tpNet(ps),par=ps.map((_,i)=>i),f=x=>par[x]===x?x:(par[x]=f(par[x]));n.links.forEach(([a,b])=>par[f(a)]=f(b));const roots=new Set(ps.map((_,i)=>f(i)));return roots.size<=3})()"),'เสาหมู่บ้านต่อกันเป็นโครงข่ายเดียว (เหลือแยกได้เฉพาะโซนไร่/ถนนเหนือ)');
 await g.E("S.day=SL*2+8;S.htSeen=1;toScene('i','hometown')");await g.p.waitForTimeout(600);
 ok(await g.E("curInt.all.filter(f=>f.t==='tpole').length>=15&&curInt.all.filter(f=>f.t==='lamp').length===0"),'สารใจมีเสาไฟฟ้าแทนโคมเดิม');
 await done(g,'tpole')})();
