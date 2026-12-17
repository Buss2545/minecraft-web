const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await E("closeM&&closeM();OPT.fp=1;OPT.fp3=1;OPT.saver=0");
 const r=JSON.parse(await E(`(()=>{const o={};toScene('i','wc');
  const px=6,py=3.3,lk=lookOf(),bb=()=>{let a=[9,9,9],b=[-9,-9,-9];for(let i=0;i<F3.n;i++)for(let k=0;k<3;k++){a[k]=Math.min(a[k],F3.V[i*9+k]);b[k]=Math.max(b[k],F3.V[i*9+k])}return[a,b]};
  F3.n=0;f3person(px,py,Math.PI,lk,{t:1});const n0=F3.n;
  const made=f3reflect(0,[px,.95,py],'z',1.08,vs=>[f3clipRect(vs,5.23,6.77,.96,1.84)],()=>[.1,.82,.92,.96],null,.72);const [a,b]=bb();
  o.mirror={n0,made,x:[a[0],b[0]],y:[a[1],b[1]],z:[a[2],b[2]]};
  /* กระจกต้องไม่ทะลุกรอบ: ทุกจุดอยู่ในกรอบ (เผื่อเลื่อนเข้าหากล้องเล็กน้อย) */
  F3.n=0;f3person(px,py,Math.PI,lk,{t:1});const m2=f3reflect(0,[px,.95,py],'z',1.08,vs=>[f3clipRect(vs,0,0.001,0,0.001)],()=>[.1,.8,.9,.9],null,.72);o.empty=m2;
  /* ผิวน้ำ: เงาอยู่ในช่องน้ำ 1 ช่อง และเกาะผิวน้ำ */
  toScene('w');F3.n=0;f3person(5.5,6.5,0,lk,{t:1});const w=f3reflect(0,[5.5,.8,9],'y',-.09,vs=>{const pl=f3clipRect(vs,5,7,6,8);return pl.length>=3?[pl]:[]},()=>[.5,.13,.42,.6],p=>0);const [c,d]=bb();
  o.water={made:w,x:[c[0],d[0]],z:[c[2],d[2]],y:[c[1],d[1]]};
  /* วางบนระนาบเดียวกับกระจกจริง: ภาพสะท้อนซ้อนกันถูก (หน้าใกล้กว่าหลัง) */
  F3.n=0;try{fpRender3D();o.full=FPG.ok}catch(e){o.err=e.message}
  return JSON.stringify(o)})()`));
 ok(r.mirror.made>20&&r.mirror.n0/3>100,'กระจกสะท้อนตัวผู้เล่นได้ ('+r.mirror.made+' สามเหลี่ยม)');
 ok(r.mirror.x[0]>=5.2&&r.mirror.x[1]<=6.8&&r.mirror.y[0]>=.95&&r.mirror.y[1]<=1.85,'ภาพสะท้อนถูกตัดอยู่ในกรอบกระจก x['+r.mirror.x.map(v=>v.toFixed(2))+'] y['+r.mirror.y.map(v=>v.toFixed(2))+']');
 ok(r.mirror.z[0]>1.0&&r.mirror.z[1]<1.2,'ภาพแบนติดผิวกระจก ไม่ลอยออกมา z['+r.mirror.z.map(v=>v.toFixed(3))+']');
 ok(r.empty===0,'กรอบว่าง = ไม่มีภาพหลุดออกนอกกระจก');
 ok(r.water.made>0&&r.water.x[0]>=4.9&&r.water.x[1]<=7.1&&r.water.z[0]>=5.9&&r.water.z[1]<=8.1,'เงาน้ำอยู่ในช่องน้ำเท่านั้น x['+r.water.x.map(v=>v.toFixed(1))+'] z['+r.water.z.map(v=>v.toFixed(1))+']');
 ok(r.water.y[0]>-.2&&r.water.y[1]<0,'เงาน้ำเกาะผิวน้ำ y['+r.water.y.map(v=>v.toFixed(3))+']');
 ok(r.full&&!r.err,'เรนเดอร์เต็มฉากไม่ error '+(r.err||''));
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'reflect3d')})().catch(e=>{console.error(e);process.exit(1)});
