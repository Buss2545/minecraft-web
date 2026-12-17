const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 /* หญ้า 3D ให้เหมือน 2D: ใบโค้งเรียวเป็นพุ่ม สีตามฤดู โยกตามลม จำนวนจุดไม่บวมเกินสำหรับมือถือ */
 const r=JSON.parse(await E(`(()=>{const run=(v,seasonOverride)=>{F3.n=0;f3grass(10,10,v);return F3.n};const o={};
  o.v1=run(1);o.v2=run(2);o.v3=run(3);o.v4=run(4);
  const snap=()=>{F3.n=0;f3grass(12,12,2);return Array.from(F3.V.subarray(0,F3.n*9))};
  time=1;const A=snap();time=2.3;const B=snap();let d=0;for(let i=0;i<A.length;i++)if(Math.abs(A[i]-B[i])>1e-4)d++;o.sway=d;o.same=A.length===B.length;
  let ymax=0;for(let i=1;i<A.length;i+=9)ymax=Math.max(ymax,A[i]);o.hmax=+ymax.toFixed(2);
  const cols=new Set();for(let i=6;i<A.length;i+=9)cols.add(A[i].toFixed(2)+','+A[i+1].toFixed(2));o.cols=cols.size;
  const seas=[];const d0=S.day;for(let d=1;d<=360;d+=15){S.day=d;F3.n=0;f3grass(12,12,1);seas.push(F3.V[7].toFixed(3))}S.day=d0;o.seas=seas;
  return JSON.stringify(o)})()`));
 ok(r.v1>0&&r.v2>r.v1*2,'ระดับ 2 หนาแน่นกว่าระดับ 1 มาก ('+r.v1+' → '+r.v2+' จุด)');
 ok(r.v2<1500,'จุดต่อช่องไม่บวม (ระดับ 2 = '+r.v2+' < 1500)');
 ok(r.v3===r.v1&&r.v4===r.v2,'ระดับ 3/4 ใช้รูปเดียวกับระดับ 1/2 เหมือน 2D (st=v-2)');
 ok(r.same&&r.sway>20,'หญ้าโยกตามลมเมื่อเวลาเปลี่ยน ('+r.sway+' จุดขยับ)');
 ok(r.hmax>.15&&r.hmax<.9,'ความสูงใบสมเหตุสมผลเทียบตัวละคร (สูงสุด '+r.hmax+')');
 ok(r.cols>=4,'ไล่สีโคนเข้ม→ปลายสว่าง ('+r.cols+' เฉดสี)');
 ok(new Set(r.seas).size>=2,'สีหญ้าเปลี่ยนตามฤดู ('+[...new Set(r.seas)].join('/')+')');
 await done(g,'grass3d')})().catch(e=>{console.error(e);process.exit(1)});
