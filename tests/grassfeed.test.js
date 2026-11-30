// หญ้าเป็นอาหารสัตว์ฟาร์ม (ไก่/เป็ด/แกะ/วัว/ควาย — หมา/แมวไม่กิน): เดินไปกินหญ้าโตแล้วในทุ่ง • กินแล้วกลับเป็นหน่อ งอกใหม่วันถัดไป • ป้อนด้วยกอหญ้าได้
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,wait=ms=>g.p.waitForTimeout(ms);
 await E("closeM();S.barnB=1;S.barnLv=1;S.grP=1;S.rain=false;S.min=9*60;S.animals=[];S.inv.feed=0;delete S.inv['place:grass'];toScene('w')");
 const clearPen=`(()=>{for(let y=PEN.y1;y<=PEN.y2;y++)for(let x=PEN.x1;x<=PEN.x2;x++)delete S.gr[x+','+y]})()`;
 const mk=(list)=>E(`(()=>{S.animals=${JSON.stringify(list)}.map(([t,kid,sx])=>mkAnimal(t,kid,sx));S.animals.forEach(a=>{a.hungry=true;a.fed=false;a.ate=0});return S.animals.length})()`);

 // ---------- 1) จำนวนกอที่ต้องกินจนอิ่ม ----------
 const need=JSON.parse(await E(`(()=>{const o={};for(const t of ['chicken','duck','sheep','cow','buffalo']){const a=mkAnimal(t,false,'f');const k=mkAnimal(t,true,'f');o[t]=[grazeNeed(a),grazeNeed(k)]}return JSON.stringify(o)})()`));
 ok(need.chicken[0]===1&&need.duck[0]===1&&need.sheep[0]===2&&need.cow[0]===3&&need.buffalo[0]===3,'ไก่/เป็ดกิน 1 กอ แกะ 2 วัว/ควาย 3 '+JSON.stringify(need));
 ok(Object.values(need).every(v=>v[1]===1),'ลูกสัตว์กิน 1 กอ');

 // ---------- 2) โรยหญ้าตั้งต้นในทุ่ง ----------
 await E(clearPen);
 const sd=JSON.parse(await E(`(()=>{const n=seedPasture();return JSON.stringify({n,m:pastGrass().length,vals:[...new Set(Object.keys(S.gr).filter(k=>{const[x,y]=k.split(',').map(Number);return inRect(PEN,x,y)}).map(k=>S.gr[k]))]})})()`));
 ok(sd.n>=15&&sd.n<=45,'โรยหญ้าในทุ่งราวครึ่งหนึ่งของ 56 ช่อง ('+sd.n+')');
 ok(sd.m===sd.n&&sd.vals.length===1&&sd.vals[0]===4,'หญ้าที่โรยเป็นกอโตเต็ม (ชนิดที่ปลูก ลามเองได้)');
 // ข้าวหอมสร้างโรงนาเสร็จ → โรยหญ้าให้
 await E(clearPen);
 await E("S.barnB=0;S.bup=1;S.grP=0;barnWake()");
 ok(await E("S.barnB===1&&S.grP===1&&pastGrass().length>0"),'สร้างโรงนาเสร็จ ข้าวหอมโรยหญ้าในทุ่งให้ด้วย');
 // เซฟเก่าที่มีโรงนาแล้ว → โรยให้ครั้งเดียวตอนโหลด
 await E(clearPen);
 await E("S.grP=0;save()");
 ok(await E("(()=>{const r=loadSave();return r===true&&S.grP===1&&pastGrass().length>0})()"),'โหลดเซฟเก่าที่มีโรงนา → โรยหญ้าในทุ่งให้ครั้งเดียว');
 await E("closeM();S.rain=false;S.min=9*60;toScene('w')");

 // ---------- 3) สัตว์ที่หิวเดินไปกินหญ้า ----------
 await E(clearPen);
 await E(`(()=>{for(const [x,y] of [[25,23],[27,24],[29,23],[26,26],[30,26],[28,27],[25,25],[30,24],[27,22],[29,27],[24,26],[31,23]])S.gr[x+','+y]=4})()`);
 const before=await E("pastGrass().length");
 await mk([['chicken',false,'f'],['sheep',false,'f'],['cow',false,'f']]);
 await E("S.animals.forEach(a=>releaseAnimal(a,true))");
 ok(await E("S.animals.every(a=>a.out&&a.hungry)"),'ปล่อยออกทุ่งแล้ว ยังหิวอยู่');
 await E("(()=>{for(let i=0;i<4000;i++)updateAnimals(.05)})()");
 const r1=JSON.parse(await E("JSON.stringify(S.animals.map(a=>({t:a.t,h:a.hungry,f:a.fed,ate:a.ate})))"));
 ok(r1.every(a=>!a.h&&a.f),'ทุกตัวอิ่มจากการกินหญ้าในทุ่ง '+JSON.stringify(r1));
 ok(r1[0].ate===1&&r1[1].ate===2&&r1[2].ate===3,'กินตามจำนวนที่ต้องการพอดี (ไก่ 1 แกะ 2 วัว 3)');
 const after=await E("pastGrass().length");
 ok(before-after===6,'หญ้าโตแล้วในทุ่งลดลง 6 กอ ('+before+' → '+after+')');
 ok(await E("Object.keys(S.gr).filter(k=>inRect(PEN,...k.split(',').map(Number))).length===6"),'กอที่ถูกกินหายไปเลย ช่องโล่ง (แบบสตาร์ดิว ไม่เหลือหน่อ)');
 ok(await E("S.animals.every(a=>a.hl>=85)"),'อิ่มจากทุ่งได้สุขภาพเพิ่ม');

 // ---------- 4) ช่องที่ถูกกินโล่ง รอหญ้าข้างเคียงลามกลับมา + ทุ่งโล่งฟื้นเองช้าๆ ----------
 const reg=JSON.parse(await E(`(()=>{const rc=Math.random;S.rain=false;const eaten=[];for(let y=PEN.y1;y<=PEN.y2;y++)for(let x=PEN.x1;x<=PEN.x2;x++){const k=x+','+y;if(!S.gr[k]&&grPlantOk(x,y))eaten.push([x,y])}
  const e0=eaten.length;
  /* หาช่องโล่งที่ติดกับกอโตเต็มที่ปลูก (ลามเข้าได้) */
  let tgt=null,src=null;for(const [x,y] of eaten){for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){const q=(x+dx)+','+(y+dy);if(S.gr[q]===4){tgt=[x,y];src=[x+dx,y+dy];break}}if(tgt)break}
  let spread=false;if(tgt){const k=tgt[0]+','+tgt[1],sk=src[0]+','+src[1],snap=S.gr;const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
   const di=dirs.findIndex(d=>src[0]+d[0]===tgt[0]&&src[1]+d[1]===tgt[1]);
   S.gr={[sk]:4}; /* เหลือกอต้นทางกอเดียว ให้ลำดับสุ่มตรงกับที่ตั้งไว้ */
   let c=0;Math.random=()=>{c++;return c===1?0:c===2?di/4+.01:.999};
   growGrass();Math.random=rc;spread=S.gr[k]===3;S.gr=snap}
  return JSON.stringify({e0,hasTgt:!!tgt,spread})})()`));
 ok(reg.e0>=6&&reg.hasTgt,'ช่องที่ถูกกินโล่งอยู่ ติดกับกอโตเต็ม');
 ok(reg.spread,'หญ้าข้างเคียงลามกลับเข้าช่องที่ถูกกินได้ (เป็นหน่อใหม่)');
 // ทุ่งโล่งหมด ก็ฟื้นเองช้าๆ
 ok(await E(`(()=>{const rc=Math.random;S.rain=false;for(let y=PEN.y1;y<=PEN.y2;y++)for(let x=PEN.x1;x<=PEN.x2;x++)delete S.gr[x+','+y]; /* ล้างทุ่ง */
  const cnt=()=>{let n=0;for(let y=PEN.y1;y<=PEN.y2;y++)for(let x=PEN.x1;x<=PEN.x2;x++)if(S.gr[x+','+y])n++;return n};
  const z=cnt();Math.random=()=>0.3;growGrass();Math.random=rc;const a=cnt();
  /* ไม่ฟื้นถ้ายังไม่มีโรงนา */
  const nb=S.barnB;S.barnB=0;for(let y=PEN.y1;y<=PEN.y2;y++)for(let x=PEN.x1;x<=PEN.x2;x++)delete S.gr[x+','+y];Math.random=()=>0.3;growGrass();Math.random=rc;const b=cnt();S.barnB=nb;
  return z===0&&a>=1&&b===0})()`),'ทุ่งโล่งหมดยังมีหน่อใหม่โผล่เองได้ (มีโรงนาแล้วเท่านั้น)');

 // ---------- 5) หน่อยังไม่โต สัตว์ไม่กิน • ไม่มีหญ้า = ไม่อิ่มด้วยเวลา ----------
 await E(clearPen);
 await E(`(()=>{for(const [x,y] of [[25,23],[27,24]])S.gr[x+','+y]=3})()`);
 await mk([['chicken',false,'f']]);
 await E("S.animals.forEach(a=>releaseAnimal(a,true));(()=>{for(let i=0;i<3600;i++)updateAnimals(.05)})()");
 ok(await E("S.animals[0].hungry===true&&S.animals[0].ate===0&&S.animals[0].go>=45"),'ทุ่งมีแต่หน่ออ่อน: ออกมานานเกิน 45 วิก็ไม่อิ่ม (ไม่นับเวลาแล้ว)');
 ok(await E("(()=>{let n=0;for(const k of Object.keys(S.gr))if(S.gr[k]===3)n++;return n>=2})()"),'หน่ออ่อนไม่ถูกกิน');
 await E("S.animals.forEach(a=>{a.out=false;a.back=false;a.tr=false});S.animals.forEach(a=>{a.hungry=true});toScene('w');releaseAll()");await wait(200);
 ok((await E("document.getElementById('toast').textContent")).includes('ไม่มีหญ้า'),'ปล่อยตอนทุ่งไม่มีหญ้าโตแล้ว มีข้อความเตือน');

 // ---------- 6) ป้อนด้วยกอหญ้า (หญ้าอาหารสัตว์ใช้ก่อน) ----------
 await mk([['chicken',false,'f'],['sheep',false,'f'],['cow',false,'f']]);
 await E("S.inv.feed=1;S.inv['place:grass']=2;feedAllBarn()");
 ok(await E("S.animals.every(a=>!a.hungry&&a.fed)&&(S.inv.feed|0)===0&&(S.inv['place:grass']|0)===0"),'ให้อาหารทั้งโรงนา ใช้หญ้าอาหารสัตว์ก่อน แล้วค่อยกอหญ้า');
 await mk([['sheep',false,'f'],['sheep',false,'m']]);
 await E("S.inv.feed=0;S.inv['place:grass']=1;feedAllBarn()");
 ok(await E("S.animals.filter(a=>!a.hungry).length===1&&(S.inv['place:grass']|0)===0"),'กอหญ้าไม่พอ ป้อนได้เท่าที่มี');
 await mk([['cow',false,'f']]);
 await E("closeM();S.inv.feed=0;S.inv['place:grass']=3;toScene('w');animalMenu(S.animals[0])");await wait(650);
 ok((await g.modal()).includes('กอหญ้า 3'),'เมนูสัตว์แสดงจำนวนกอหญ้า');
 await E("(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>x.textContent.startsWith('🌾 ให้อาหาร'));if(b&&!b.disabled)b.click()})()");await wait(500);
 ok(await E("!S.animals[0].hungry&&S.animals[0].fed&&(S.inv['place:grass']|0)===2"),'ป้อนกอหญ้าทีละตัวได้ (หักไป 1 กอ)');
 await E("closeM();barnMenu()");await wait(600);
 ok((await g.modal()).includes('หญ้าที่โตแล้วในทุ่ง'),'เมนูโรงนาบอกจำนวนหญ้าในทุ่ง');

 // ---------- 7) ผสมพันธุ์ใช้กอหญ้าแทนหญ้าอาหารสัตว์ได้ ----------
 await E("closeM()");
 await mk([['chicken',false,'f'],['chicken',false,'m']]);
 ok(await E(`(()=>{S.animals.forEach(a=>{a.bd=60;a.hl=90});S.inv.feed=0;S.inv['place:grass']=1;const pr={t:'chicken',f:S.animals[0],m:S.animals[1]};doBreed(pr);const a1=(S.inv['place:grass']|0)===1; /* ไม่พอ ไม่หัก */
  S.inv['place:grass']=2;S.animals[0].bredD=0;doBreed(pr);return a1&&(S.inv['place:grass']|0)===0})()`),'ผสมพันธุ์ใช้หญ้า/กอหญ้ารวม 2 ที่');

 // ---------- 8) ข้ามวัน: กินหญ้าที่ทุ่งได้โบนัส และรีเซ็ตตัวนับ ----------
 await mk([['sheep',false,'f'],['sheep',false,'f']]);
 const dd=JSON.parse(await E(`(()=>{const [A,B]=S.animals;[A,B].forEach(a=>{a.hl=60;a.cl=80;a.fed=true;a.hungry=false;a.bd=30;a.ix=1;a.age=99});A.ate=2;B.ate=0;
  const sv=Math.random;Math.random=()=>.99;animalDaily();Math.random=sv;return JSON.stringify({dhl:A.hl-B.hl,dcl:B.cl-A.cl,ateA:A.ate,hungry:A.hungry,gk:A.gk||null})})()`));
 ok(dd.dhl===3,'สุขภาพ: ตัวที่กินหญ้าที่ทุ่งได้โบนัส +3');
 ok(dd.dcl===6,'ออกทุ่งกินหญ้าแล้วตัวเลอะกว่า (ความสะอาดลดมากกว่า 6)');
 ok(dd.ateA===0&&dd.hungry===true&&dd.gk===null,'เช้าวันใหม่ ตัวนับการกินรีเซ็ต กลับมาหิวใหม่');

 // ---------- 9) เซฟ: กรองค่าชั่วคราว ----------
 const ns=JSON.parse(await E(`(()=>{const d=JSON.parse(JSON.stringify(S));d.animals=[Object.assign({},mkAnimal('cow',false,'f'),{gk:'1,1',eating:'2,2',gsT:3,ate:1e9})];d.grP=5;const n=normState(d);const a=n.animals[0];return JSON.stringify({gk:a.gk,eating:a.eating,gsT:a.gsT,ate:a.ate,grP:n.grP})})()`));
 ok(ns.gk===undefined&&ns.eating===undefined&&ns.gsT===undefined,'เซฟไม่เก็บเป้าหมายกินหญ้าชั่วคราว');
 ok(ns.ate===999&&ns.grP===1,'ตัวนับถูกจำกัดช่วง และเก็บธง grP');

 // ---------- 10) หมา/แมวไม่กินหญ้า ----------
 await E("closeM();S.inv.feed=0;S.inv['place:grass']=9;S.pet=S.pet||{t:'dog',n:'ถุงทอง',x:P.x,y:P.y,tx:P.x,ty:P.y,fed:false,fl:1};S.pet.fed=false;toScene('w');petMenu()");await wait(650);
 ok(await E("(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>x.textContent.startsWith('🌾 ให้อาหาร'));return !!b&&b.disabled})()"),'สัตว์เลี้ยง (หมา/แมว) ให้กอหญ้าไม่ได้ แม้มีกอหญ้าเต็มกระเป๋า');
 await E("closeM()");
 await E("(()=>{S.pet.fed=false;S.gr['27,24']=4;for(let i=0;i<200;i++)updateAnimals(.05)})()");
 ok(await E("S.gr['27,24']===4&&S.pet.fed===false"),'หมา/แมวไม่กินหญ้าในทุ่ง');
 await wait(300);
 await done(g,'grassfeed')})();
