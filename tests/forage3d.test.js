const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await E("closeM&&closeM();OPT.fp=1;OPT.fp3=1");
 const r=JSON.parse(await E(`(()=>{const o={bad:[],tri:{}};S.min=11*60;S.rain=0;toScene('w');trafficTick=()=>{};
  const ids=Object.keys(FORAGE);o.n=ids.length;
  ids.forEach(id=>{try{F3.n=0;f3forage(id,10.5,10.5,3);o.tri[id]=F3.n}catch(e){o.bad.push(id+':'+e.message)}});
  try{F3.n=0;f3tuft(5.5,5.5,'w',2);o.w=F3.n;F3.n=0;f3tuft(5.5,5.5,'g',2);o.g=F3.n}catch(e){o.bad.push('tuft:'+e.message)}
  const k='20,20';S.forage={};S.forage[k]='for:mango';P.x=20.5*TS;P.y=22*TS;P.fa=-Math.PI/2;try{fpRender3D();o.full=FPG.ok}catch(e){o.bad.push('render:'+e.message)}
  return JSON.stringify(o)})()`));
 ok(!r.bad.length,'ของเก็บตามพื้นเรนเดอร์ได้ไม่ error '+r.bad.join(','));
 ok(r.n===14,'มีของป่า 14 ชนิด '+r.n);
 ok(Object.values(r.tri).every(n=>n>=30),'ทุกชนิดเป็นโมเดลจริง (ไม่ใช่ก้อนสำรอง) '+JSON.stringify(r.tri));
 ok(r.w>0&&r.g>0,'วัชพืชและกอหญ้ามีโมเดล '+r.w+'/'+r.g);
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'forage3d')})().catch(e=>{console.error(e);process.exit(1)});
