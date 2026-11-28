/* เวลาเดินในมหานคร/สารใจ (ถนนกลางแจ้งเดินเต็มความเร็ว ในอาคารเมืองครึ่งความเร็ว) */
const {boot,ok,done}=require('./lib.js');
(async()=>{const g=await boot();
 const run=async(setup)=>{await g.E("closeM();S.day=SL*2+8;S.htSeen=1;S.min=9*60;"+setup);await g.p.waitForTimeout(500);const a=await g.E("S.min");await g.p.waitForTimeout(3000);return (await g.E("S.min"))-a};
 const w=await run("toScene('w');P.x=16.5*TS;P.y=20.6*TS"),c=await run("toScene('i','city');P.x=17*TS;P.y=6*TS"),h=await run("toScene('i','hometown')"),b=await run("toScene('i','bank')"),hh=await run("toScene('i','hth_ht1')"),hm=await run("toScene('i','player')");
 console.log('เทียบ นาทีเกม/3วิ: โลก',w.toFixed(2),'เมือง',c.toFixed(2),'สารใจ',h.toFixed(2),'ธนาคาร',b.toFixed(2),'บ้านสารใจ',hh.toFixed(2),'บ้านเรา',hm.toFixed(2));
 ok(c>w*.8&&h>w*.8,'ถนนมหานคร/สารใจเดินเต็มความเร็ว');
 ok(b>w*.3&&b<w*.7&&hh>w*.3&&hh<w*.7,'ในอาคารเมืองครึ่งความเร็ว');
 ok(hm<.01,'บ้านตัวเองเวลาหยุดเหมือนเดิม');
 await done(g,'towntime')})();
