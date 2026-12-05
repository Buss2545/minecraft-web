const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const o={};for(const bm of [0,1]){S.webBm=bm?['sansuk://home']:[];WEB=null;const b=h('div',{});webPC=false;document.body.append(b);webTab(b);const t=b.textContent;o['bm'+bm]={len:t.length,bad:/null|undefined|NaN/.test(t)};b.remove()}return JSON.stringify(o)})()`));
 ok(r.bm0.len>20&&!r.bm0.bad,'เบราว์เซอร์ไม่มีบุ๊กมาร์ก ไม่ขึ้นคำว่า null');
 ok(r.bm1.len>20&&!r.bm1.bad,'เบราว์เซอร์มีบุ๊กมาร์ก ไม่ขึ้นคำว่า null');
 await done(g,'web-null')})().catch(e=>{console.error(e);process.exit(1)});
