const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g,wait=ms=>new Promise(r=>setTimeout(r,ms));
 await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const b=bankGet();b.bal=500;b.hs=[];let err='';
  for(let d=1;d<=20;d++){S.day=d;b.bal=500+d*30;try{closeM();computerMenu('bank')}catch(e){err=String(e)}}
  const c=document.querySelector('.card.pcwin');const sv=c&&c.querySelector('svg.bkch');
  return JSON.stringify({err,n:b.hs.length,svg:!!sv,pts:sv?sv.querySelectorAll('circle').length:0,line:!!(sv&&sv.querySelector('polyline'))})})()`));
 ok(!r.err&&r.svg&&r.line,'มีกราฟยอดเงินในแอปธนาคาร '+JSON.stringify(r));
 ok(r.n===14&&r.pts===14,'เก็บประวัติแค่ 14 วันล่าสุด '+JSON.stringify(r));
 await done(g,'bank-chart')})().catch(e=>{console.error(e);process.exit(1)});
