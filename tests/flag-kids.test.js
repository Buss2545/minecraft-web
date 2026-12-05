const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{let d=1;while(true){S.day=d;if(schoolDay())break;d++}S.rain=0;S.min=6*60;P.x=TS;P.y=TS;const arr={};
  for(let i=0;i<3000&&S.min<8*60;i++){S.min+=.1;updateNPCs(.1);updateSchool(.1);
   SK.forEach(k=>{const q=k.r;if(!q||q.inside||!k.flag||!(k.t==='boy'||k.t==='girl'||k.t==='teacher'))return;if(q.loc==='flag'&&Math.hypot(q.x-k.flag[0]*TS,q.y-k.flag[1]*TS)<12&&!arr[k.id])arr[k.id]=S.min/60})}
  return JSON.stringify(arr)})()`));
 for(const id of ['pim','kluay','fah'])ok(r[id]&&r[id]<7.95,id+' ถึงเสาธงก่อน 08:00 ('+(r[id]||0).toFixed(2)+')');
 await done(g,'flag')})().catch(e=>{console.error(e);process.exit(1)});
