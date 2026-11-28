/* HUD ในมหานคร/สารใจ เหมือนโลกกลางแจ้ง: มีลม/อุณหภูมิ ป้ายสถานที่ ไม่มี ⏸ */
const {boot,ok,done}=require('./lib.js');
(async()=>{const g=await boot();
 const T=async(setup)=>{await g.E("closeM();S.day=SL*2+8;S.htSeen=1;S.min=12*60;"+setup);await g.p.waitForTimeout(1200);await g.E("hud()");return g.E("({clk:document.getElementById('hdClock').textContent,place:document.getElementById('hdPlace').textContent,wind:getComputedStyle(document.getElementById('hdWind')).display,wt:document.getElementById('hdWind').textContent})")};
 const w=await T("toScene('w')"),c=await T("toScene('i','city')"),h=await T("toScene('i','hometown')"),b=await T("toScene('i','bank')"),hs=await T("toScene('i','hth_ht1')"),pl=await T("toScene('i','player')");
 console.log(JSON.stringify({w,c,h,b,hs,pl}));
 ok(w.wind!=='none'&&c.wind!=='none'&&h.wind!=='none'&&/°/.test(c.wt)&&/°/.test(h.wt),'ลม/อุณหภูมิขึ้นในโลก มหานคร และสารใจ');
 ok(c.place.includes('มหานคร')&&h.place.includes('สารใจ'),'ป้ายสถานที่');
 ok(!c.clk.includes('⏸')&&!h.clk.includes('⏸')&&!b.clk.includes('⏸')&&!hs.clk.includes('⏸'),'ไม่มี ⏸ ในเมือง/อาคารเมือง (เวลาเดิน)');
 ok(pl.clk.includes('⏸')&&pl.place.includes('ในอาคาร')&&pl.wind==='none','บ้านตัวเองยังเป็น ⏸ ในอาคาร ไม่มีลม');
 await done(g,'hudtown')})();
