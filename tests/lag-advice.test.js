const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g,wait=ms=>new Promise(r=>setTimeout(r,ms));
 await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const t=strGet();t.hw=1;t.q=3;let err='';let lw;try{lw=strLagWhy('irl')}catch(e){err=String(e)}
  const gid=strCur()||Object.keys(STR_GM||{})[0];let w;try{w=strLagWhy(gid)}catch(e){err+=String(e)}
  return JSON.stringify({err,irl:lw&&lw.r.length,n:w&&w.r.length,risk:w&&w.risk,gid:String(gid)})})()`));
 ok(!r.err&&r.irl===0,'วินิจฉัยเฟรมตกทำงาน '+JSON.stringify(r));
 await E("(()=>{const t=strGet();t.q=3;t.path='game';computerMenu('str')})()");await wait(600);
 const o=JSON.parse(await E(`(()=>{const c=document.querySelector('.card.pcwin');const bt=[...c.querySelectorAll('.obs .oc button')].filter(b=>/Mbps|M$/.test(b.textContent)||/480p|720p|1080p|4K/.test(b.textContent));
  return JSON.stringify({q:bt.length,txt:c.textContent.includes('โอกาสเฟรมตก'),warn:c.textContent.includes('⚠️')||c.textContent.includes('✅')})})()`));
 ok(o.q===4&&o.txt&&o.warn,'OBS มีปุ่มปรับคุณภาพ + โอกาสเฟรมตก + คำแนะนำ '+JSON.stringify(o));
 const f=JSON.parse(await E(`(()=>{const t=strGet(),c=document.querySelector('.card.pcwin');const b=[...c.querySelectorAll('.obs .oc button')].find(x=>x.textContent.startsWith('480p'));b.click();return JSON.stringify({q:t.q})})()`));
 await wait(500);
 ok(f.q===0,'กดเลือกคุณภาพแล้ว t.q เปลี่ยน '+JSON.stringify(f));
 await done(g,'lag-advice')})().catch(e=>{console.error(e);process.exit(1)});
