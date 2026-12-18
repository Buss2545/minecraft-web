const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await E("closeM&&closeM();OPT.fp=1;OPT.fp3=1;OPT.saver=0");
 const r=JSON.parse(await E(`(()=>{const o={};const n=NPCS.find(x=>x.id==='phum'),sp=standSpot('lake',n),rr={x:sp.fx,y:sp.fy,loc:'lake',id:'phum'},d=nFace(n,rr,NAD.phum.lake),sg=d==='r'?1:-1;
  const bx=Math.floor((sp.fx+sg*57)/TS),by=Math.floor((sp.fy-4)/TS);o.water=(ground[by]||[])[bx];
  F3.n=0;f3actProp('fish',10,10,0,1,1,null,null);let zmax=-9,ymin=9,ymax=-9,n3=F3.n;for(let i=0;i<F3.n;i++){const z=F3.V[i*9+2],y=F3.V[i*9+1];zmax=Math.max(zmax,z);ymin=Math.min(ymin,y);ymax=Math.max(ymax,y)}
  o.reach=zmax-10;o.ymin=ymin;o.ymax=ymax;o.tris=n3/3;return JSON.stringify(o)})()`));
 ok(r.water===2||r.water===9,'จุดตกของ 2D (57px ข้างหน้า) เป็นน้ำจริง ground='+r.water);
 ok(r.reach>=1.75&&r.reach<=2.1,'ทุ่น 3D อยู่ห่างตัว ~1.78 ช่อง เท่ากับ 2D ('+r.reach.toFixed(2)+')');
 ok(r.ymin<0&&r.ymax>1.2&&r.tris>60,'คันเบ็ดสูงเฉียงขึ้น ทุ่นลอยที่ระดับผิวน้ำ y['+r.ymin.toFixed(2)+','+r.ymax.toFixed(2)+'] '+r.tris+' รูป');
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'fish3d')})().catch(e=>{console.error(e);process.exit(1)});
