// หญ้า: เกิดกระจายบางๆ ทั่วแมพ • เคียว(มือ)ตัดได้กอหญ้า • ปลูกกอหญ้าได้ • โตแล้วลามเองทีละวัน • เซฟ/โหลด
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,wait=ms=>g.p.waitForTimeout(ms);
 await E("closeM()");

 // ---------- 1) เกิดบางๆ ทั่วแมพ ----------
 const st=JSON.parse(await E(`(()=>{const G=S.gr,ks=Object.keys(G);let el=0,bad=0,inF=0,zones={w:0,h:0,n:0,i:0};
  for(let y=WY0;y<=WY1;y++)for(let x=WX0;x<=WX1;x++)if(ground[y]&&ground[y][x]===0&&!isSolid(x,y)&&!farmRectAt(x,y))el++;
  ks.forEach(k=>{const[x,y]=k.split(',').map(Number);if(ground[y][x]!==0||isSolid(x,y)||S.soil[k]||S.placed[k])bad++;if(farmRectAt(x,y))inF++;zones[x<0?'w':x<64?'h':x<160?'n':'i']++});
  return JSON.stringify({n:ks.length,el,bad,inF,zones,vals:[...new Set(ks.map(k=>G[k]))]})})()`));
 ok(st.n>=60,'มีหญ้าป่าโรยอยู่ทั่วแมพ ('+st.n+' กอ)');
 ok(st.n/st.el<.08,'ไม่เยอะเกินไป ('+(100*st.n/st.el).toFixed(1)+'% ของพื้นหญ้าว่าง)');
 ok(st.bad===0,'ไม่มีหญ้าทับถนน/ของแข็ง/แปลงดิน');
 ok(st.inF===0,'ไม่มีหญ้าป่าขึ้นในผืนไร่ของผู้เล่น');
 ok(st.zones.w>0&&st.zones.h>0&&st.zones.n>0&&st.zones.i>0,'ขึ้นครบทุกโซน: ตะวันตก/หมู่บ้าน/ตะวันออก/เกาะ '+JSON.stringify(st.zones));
 ok(st.vals.length===1&&st.vals[0]===2,'หญ้าป่าเริ่มต้นเป็นระยะโตแล้ว');

 // ---------- 2) เคียวตัดหญ้า ----------
 const pos=JSON.parse(await E(`(()=>{const k=Object.keys(S.gr).find(k=>{const[x,y]=k.split(',').map(Number);return !isSolid(x-1,y)&&x>=0&&x<64});const[x,y]=k.split(',').map(Number);
  closeM();S.hotbar=7;S.placeSel=null;P.x=(x-.5)*TS;P.y=y*TS+TS/2+4;P.dir='r';P.sw=null;S.inv['place:grass']=0;delete S.inv['place:grass'];return JSON.stringify({x,y,k})})()`));
 ok(await E(`(()=>{const t=target();return t.x===${pos.x}&&t.y===${pos.y}})()`),'เล็งหน้าไปที่ช่องหญ้า');
 await E('pressA()');await wait(900);
 ok(await E(`!S.gr['${pos.k}']`),'เคียวตัดหญ้าแล้วกอหายไป');
 const got=await E("S.inv['place:grass']|0");
 ok(got>=1,'ได้กอหญ้าเข้ากระเป๋า ('+got+')');
 ok(await E("info('place:grass').n==='กอหญ้า'&&info('place:grass').sell===1"),'ไอเท็มกอหญ้า ขายได้ ฿1');

 // ตัดแล้วถือเคียวแตะช่องว่างๆ ไม่พัง
 await E('pressA()');await wait(500);

 // ---------- 3) ปลูกกอหญ้า ----------
 const free=JSON.parse(await E(`(()=>{for(let x=${pos.x}-6;x<${pos.x}+6;x++){const y=${pos.y};if(grPlantOk(x,y)&&grPlantOk(x+1,y))return JSON.stringify({x,y})}return 'null'})()`));
 ok(!!free,'หาช่องหญ้าว่างปลูกได้');
 await E(`(()=>{addInv('place:grass',3);S.placeSel='grass';S.hotbar=6;P.x=(${free.x}-.5)*TS;P.y=${free.y}*TS+TS/2+4;P.dir='r';P.sw=null})()`);
 const before=await E("S.inv['place:grass']|0");
 await E('pressA()');await wait(400);
 const tg=await E("(()=>{const t=target();return JSON.stringify({x:t.x,y:t.y,k:t.x+','+t.y,v:S.gr[t.x+','+t.y]||0})})()");
 const T=JSON.parse(tg);
 ok(T.v===3,'ปลูกกอหญ้าได้ (ระยะหน่อที่ปลูก)');
 ok((await E("S.inv['place:grass']|0"))===before-1,'กอหญ้าในกระเป๋าลดลง 1');
 const cnt0=await E("Object.keys(S.gr).length");
 await E('pressA()');await wait(300);
 ok((await E("Object.keys(S.gr).length"))===cnt0,'ปลูกซ้ำช่องเดิมไม่ได้');
 // ปลูกบนถนน/ในดินไม่ได้
 ok(await E("(()=>{let rd=null;for(let x=10;x<60&&!rd;x++)if(ground[12]&&ground[12][x]===1)rd=x;return rd!==null&&!grPlantOk(rd,12)})()"),'ปลูกบนถนนไม่ได้');
 ok(await E("(()=>{S.soil['10,25']={w:false,c:null,td:S.day};const r=!grPlantOk(10,25);delete S.soil['10,25'];return r})()"),'ปลูกบนแปลงที่ขุดแล้วไม่ได้');

 // ---------- 4) โต + ลาม ----------
 await E(`window.__open=()=>{for(let y=-12;y<40;y++)for(let x=-18;x<150;x++){let o=true;for(let j=-2;j<=2&&o;j++)for(let i=-2;i<=2;i++)if(!grBase(x+i,y+j)||farmRectAt(x+i,y+j)){o=false;break}if(o)return[x,y]}return null}`);
 const op=JSON.parse(await E("JSON.stringify(__open())"));
 ok(!!op,'หาที่โล่งสำหรับทดสอบลามได้ '+JSON.stringify(op));
 const sim=JSON.parse(await E(`(()=>{const [sx,sy]=__open();const rc=Math.random,seen=[];S.rain=false;const snap=Object.assign({},S.gr);
  const near=()=>Object.keys(S.gr).filter(q=>{const[x,y]=q.split(',').map(Number);return !(q in snap)&&(x!==sx||y!==sy)&&Math.abs(x-sx)+Math.abs(y-sy)===1}).length;
  const k=sx+','+sy;S.gr[k]=3;Object.assign(snap,{[k]:3});delete snap[k];
  Math.random=()=>0;growGrass();seen.push([S.gr[k],near()]);
  growGrass();seen.push([S.gr[k],near(),S.gr[(sx+1)+','+sy]]);
  Math.random=rc;S.gr=snap;return JSON.stringify({seen})})()`));
 ok(sim.seen[0][0]===4,'วันถัดมา: หน่อที่ปลูกโตเป็นกอเต็ม (3→4)');
 ok(sim.seen[0][1]===0,'วันแรกที่ยังเป็นหน่อ ยังไม่ลาม');
 ok(sim.seen[1][1]>=1&&sim.seen[1][2]===3,'โตแล้ว วันต่อมาลามไปช่องข้างๆ (กอใหม่เป็นหน่อ)');

 // อัตราลามต่างกันตามสภาพอากาศ: ฝนตก > ฤดูฝน > ฤดูร้อน > ฤดูหนาว
 const rates=JSON.parse(await E(`(()=>{const [sx,sy]=__open();const d0=S.day,out={};
  const run=(rain,day)=>{S.rain=rain;S.day=day;let tot=0;for(let r=0;r<800;r++){const k=sx+','+sy;const snap=Object.assign({},S.gr);S.gr[k]=4;growGrass();
    for(const q of Object.keys(S.gr)){if(q!==k&&!(q in snap)){const[x,y]=q.split(',').map(Number);if(Math.abs(x-sx)+Math.abs(y-sy)===1)tot++}}S.gr=snap}return tot};
  out.rainDay=run(true,1);out.summer=run(false,1);out.rainySeason=run(false,29);out.winter=run(false,57);out.s=[1,29,57].map(d=>{S.day=d;return season()});S.day=d0;S.rain=false;return JSON.stringify(out)})()`));
 console.log('    ลาม/800 ครั้ง: วันฝนตก '+rates.rainDay+' • ฤดูฝน '+rates.rainySeason+' • ฤดูร้อน '+rates.summer+' • ฤดูหนาว '+rates.winter);
 ok(JSON.stringify(rates.s)==='[0,1,2]','จำลองฤดูถูกต้อง');
 ok(rates.rainDay>rates.rainySeason&&rates.rainySeason>rates.summer&&rates.summer>rates.winter&&rates.winter>0,'ฝนลามไวสุด • หน้าหนาวช้าสุดแต่ยังลาม');

 // ---------- 5) หญ้าที่ปลูกไม่ลามเข้าไร่จากข้างนอก • เพดานจำนวน ----------
 ok(await E(`(()=>{const rc=Math.random,snap=Object.assign({},S.gr);let leaked=0,tried=0;
  for(let y=FARM.y1;y<=FARM.y2;y++){const x=FARM.x1-1;if(!grPlantOk(x,y))continue;tried++;const k=x+','+y,t=(x+1)+','+y;S.gr[k]=4;
   Math.random=()=>0; /* ทิศแรก = +x เข้าไร่ */ growGrass();Math.random=rc;
   if(S.gr[t])leaked++;S.gr=Object.assign({},snap)}
  return tried>0&&leaked===0})()`),'หญ้าจากนอกไร่ ไม่ลามเข้ามาในไร่');
 ok(await E(`(()=>{const snap=Object.assign({},S.gr),G=S.gr,rc=Math.random,fake=[];const [sx,sy]=__open();
  for(let i=0;Object.keys(G).length<GR_CAP;i++){const k=(300+(i%100))+','+(100+((i/100)|0));if(!G[k]){G[k]=4;fake.push(k)}}
  const k=sx+','+sy;G[k]=4;const n0=Object.keys(G).length;Math.random=()=>0;for(let i=0;i<4;i++)growGrass();Math.random=rc;
  const n1=Object.keys(G).length;S.gr=snap;return n1===n0})()`),'ครบเพดานแล้วไม่ลามต่อ (ไม่ให้หญ้าเต็มแมพ)');

 // ---------- 6) จอบ: ไถบนกอหญ้า → ถอนก่อน ----------
 const fk=JSON.parse(await E(`(()=>{let q=null;for(let y=FARM.y1;y<=FARM.y2&&!q;y++)for(let x=FARM.x1+1;x<=FARM.x2&&!q;x++)if(grPlantOk(x,y)&&grPlantOk(x-1,y))q={x,y};return JSON.stringify(q)})()`));
 await E(`(()=>{const k='${fk.x},${fk.y}';S.gr[k]=4;delete S.inv['place:grass'];S.hotbar=0;P.x=(${fk.x}-.5)*TS;P.y=${fk.y}*TS+TS/2+4;P.dir='r';P.sw=null;S.energy=100})()`);
 await E('pressA()');await wait(1100);
 ok(await E(`!S.gr['${fk.x},${fk.y}']&&!S.soil['${fk.x},${fk.y}']`),'จอบถอนกอหญ้าออกก่อน (ยังไม่ไถ)');
 ok((await E("S.inv['place:grass']|0"))>=1,'ถอนด้วยจอบก็ได้กอหญ้า');

 // ---------- 7) เซฟ/โหลด ----------
 const ns=JSON.parse(await E(`(()=>{const d=JSON.parse(JSON.stringify(S));d.gr={'1,2':3,'-3,4':1,'bad':2,'5,5':9,'7,7':2.5,'__proto__':1};const n=normState(d);const d2=JSON.parse(JSON.stringify(S));delete d2.gr;const n2=normState(d2);return JSON.stringify({k:Object.keys(n.gr).sort(),old:n2.gr})})()`));
 ok(JSON.stringify(ns.k)===JSON.stringify(['-3,4','1,2']),'เซฟ: กรองคีย์/ค่าที่ผิดออก เก็บพิกัดติดลบได้ '+JSON.stringify(ns.k));
 ok(ns.old===null,'เซฟเก่าไม่มีหญ้า → รู้ว่าต้องโรยหญ้าให้ครั้งแรก');
 ok(await E(`(()=>{const n0=Object.keys(S.gr).length;save();const r=JSON.parse(localStorage.getItem(SAVE));return Object.keys(r.gr||{}).length===n0})()`),'บันทึกลงเครื่องแล้วจำนวนหญ้าตรงกัน');

 // ---------- 8) คราฟต์อาหารสัตว์จากกอหญ้า ----------
 await E("closeM();S.inv['place:grass']=6;S.inv.feed=0;menu('craft')");await wait(700);
 const crafted=await E(`(()=>{const r=[...document.querySelectorAll('#modal .row')].find(x=>x.innerText.includes('จากกอหญ้า'));if(!r)return 'norow';const b=r.querySelector('button');if(!b||b.disabled)return 'disabled';return 'ok'})()`);
 ok(crafted==='ok','มีสูตรหญ้าอาหารสัตว์จากกอหญ้า และกดสร้างได้ ('+crafted+')');
 if(crafted==='ok'){await wait(500);await E(`[...document.querySelectorAll('#modal .row')].find(x=>x.innerText.includes('จากกอหญ้า')).querySelector('button').click()`);await wait(400);
  ok((await E("S.inv.feed|0"))===8&&(await E("S.inv['place:grass']|0"))===3,'สร้างแล้วได้หญ้าอาหารสัตว์ 8 และหัก กอหญ้า 3')}

 // หญ้าป่าลามช้า ไม่เกินเพดาน: จำลอง 120 วันแล้วหญ้าป่ายังไม่เกิน GR_WILD
 const wild=JSON.parse(await E(`(()=>{const snap=Object.assign({},S.gr);S.rain=false;const d0=S.day;const n0=Object.keys(S.gr).length;let mx=0;
  for(let i=0;i<120;i++){S.day=1+(i%84);growGrass();mx=Math.max(mx,Object.values(S.gr).filter(v=>v<3).length)}
  const n1=Object.keys(S.gr).length;S.gr=snap;S.day=d0;return JSON.stringify({n0,n1,mx,cap:GR_WILD})})()`));
 console.log('    หญ้าป่าจำลอง 120 วัน: '+wild.n0+' → '+wild.n1+' (สูงสุด '+wild.mx+', เพดาน '+wild.cap+')');
 ok(wild.mx<=wild.cap+5,'หญ้าป่าลามช้าและไม่เกินเพดาน');
 ok(wild.n1>wild.n0,'หญ้าป่าค่อยๆ งอกเพิ่มเองบ้างตามเวลา');

 // ---------- 9) เปลี่ยนวันผ่านการนอน: หน่อหญ้าโตเอง + วาดหญ้าไม่มี error ----------
 await E("closeM()");
 await E(`(()=>{const k=Object.keys(S.gr).find(k=>S.gr[k]===2);window.__gk=k;S.gr[k]=1})()`);
 await E("toScene('w');P.x=26*TS;P.y=21*TS;S.energy=40;sleepNow(true,'ทดสอบ')");await wait(4800);
 ok(await E("S.gr[window.__gk]===2"),'ข้ามวันแล้วหน่อหญ้าโตขึ้น (growGrass ถูกเรียกตอนเปลี่ยนวัน)');
 await wait(400);
 await done(g,'grass')})();
