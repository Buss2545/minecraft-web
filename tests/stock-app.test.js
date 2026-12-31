// แอปหุ้น: ตลาด → หน้ารายตัว (กราฟ/คิวราคา) → สั่งซื้อ/ขาย → พอร์ต/ประวัติ • ไม่ล้นแนวนอนบนจอแคบ
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const SHOT=process.env.SHOT;
 await p.setViewportSize({width:390,height:760});
 await E("(()=>{S.day=45;S.money=20000;S.stk={};S.stkLog=[];const c=h('div',{class:'card'});c.append(webStock(null));show(c)})()");await p.waitForTimeout(300);
 const txt=()=>g.modal(),tap=async(sel,t)=>{await p.locator('#modal '+sel,t?{hasText:t}:undefined).first().click();await p.waitForTimeout(250)};
 const fit=()=>p.evaluate(()=>{const s=document.querySelector('#modal .stk'),r=s.getBoundingClientRect();return[...s.querySelectorAll('*')].every(e=>e.getBoundingClientRect().right<=r.right+1)});
 ok(/SUKSET/.test(await txt())&&await p.locator('#modal .stkrow').count()===6,'หน้าตลาดมีดัชนีและหุ้น 6 ตัว');
 ok(await fit(),'หน้าตลาดไม่ล้นจอ');if(SHOT)await p.screenshot({path:SHOT+'/stk1.png'});
 await tap('.stkrow','NETC');
 ok(await p.locator('#modal .stk canvas').count()===1&&/ราคาเสนอซื้อ/.test(await txt())&&/ปิดก่อนหน้า/.test(await txt()),'หน้ารายตัวมีกราฟ สถิติ และคิวราคา');
 ok(await fit(),'หน้ารายตัวไม่ล้นจอ');if(SHOT)await p.screenshot({path:SHOT+'/stk2.png'});
 ok(await E("stkBars(STK[2],90).every(b=>b.h>=Math.max(b.o,b.c)-.01&&b.l<=Math.min(b.o,b.c)+.01)"),'แท่งราคาถูกต้อง (สูง ≥ เปิด/ปิด ≥ ต่ำ)');
 await tap('button',/^100$/);await tap('.stkgo');
 const a=JSON.parse(await E("JSON.stringify([S.stk.NETC.n,S.stk.NETC.c,20000-S.money,Math.ceil(stkPx(STK[2])*100*1.005)])"));
 ok(a[0]===100&&a[1]===a[3]&&a[2]===a[3],'สั่งซื้อ 100 หุ้น หักเงินรวมค่าธรรมเนียม');
 await tap('.stkgo');await E("0");if(SHOT){await p.locator('#modal .stkgo').scrollIntoViewIfNeeded();await p.screenshot({path:SHOT+'/stk3.png'})}
 await tap('button','พอร์ต');ok(/NETC/.test(await txt())&&/200 หุ้น/.test(await txt()),'พอร์ตแสดงหุ้นที่ถือ');ok(await fit(),'หน้าพอร์ตไม่ล้นจอ');ok(!/null|undefined|NaN/.test(await txt()),'ไม่มีข้อความหลุด (null/NaN)');if(SHOT)await p.screenshot({path:SHOT+'/stk4.png'});
 await tap('.stkrow','NETC');await tap('.stkgo');ok(await E("!S.stk.NETC&&S.stkLog.length===3&&S.stkLog[0].s==='sell'"),'ขายทั้งหมดจากพอร์ตได้');
 await tap('button','ประวัติ');ok(/ขาย NETC/.test(await txt()),'ประวัติคำสั่งซื้อขาย');
 await E("closeM()");await done(g,'stock-app');
})();
