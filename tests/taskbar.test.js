const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await p.setViewportSize({width:390,height:800});await E("closeM()");
 for(const id of ['seven','eight','nine','ten','eleven']){
  const r=await E(`(()=>{const t=strGet();t.xo='${id}';t.xs=1;t.xt=1;t.xe=t.xe||{};t.xe['${id}']=S.day+50;t.net=3;t.nd=S.day+9;t.xu=null;cpPwr=1;cpSlp=0;cpTab='';cpMin=true;cpStart=0;cpOpen=[];computerMenu();
   const tk=M.querySelector('.pctk'),st=tk.querySelector('.st');const kids=[...tk.querySelectorAll('.pctray>*')].map(x=>x.getBoundingClientRect()).filter(r=>r.width>0);const a=st.getBoundingClientRect(),b={left:Math.min(...kids.map(r=>r.left)),right:Math.max(...kids.map(r=>r.right))},w=tk.getBoundingClientRect();
   return JSON.stringify({apart:a.right<=b.left+1,inside:b.right<=w.right+1&&b.left>=w.left,net:netTag()})})()`);
  const o=JSON.parse(r);
  ok(o.apart,id+': ปุ่มเริ่มไม่ถูกถาดระบบทับ');ok(o.inside,id+': ถาดระบบอยู่ในแถบงาน');ok(o.net.length<=14,id+': ป้ายเน็ตสั้น ('+o.net+')')}
 await E("shopPc=1");ok((await E("netTag()")).length<=14,'คอมร้านป้ายเน็ตสั้น');
 await done(g,'taskbar')})().catch(e=>{console.error(e);process.exit(1)});
