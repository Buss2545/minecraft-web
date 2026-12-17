const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 /* กิจวัตร NPC ใน 3D: ไหว้=คุกเข่า (ไม่นั่งลอย) • ใส่บาตรมีถาดอาหาร • พระบิณฑบาตถือบาตรและเดินได้ • ตกเบ็ดมีเบ็ด */
 const r=JSON.parse(await E(`(()=>{const o={};const a=f3npcAct({k:'pray'},1,{id:'x'});o.pray=[a.sit,typeof a.kneel];
  let kn=0,sit=0;for(let t=0;t<40;t+=.5){time=t;const q=f3npcAct({k:'pray'},t,{id:'abc'});if(q.kneel)kn++;if(q.sit)sit++}o.kn=kn;o.sit=sit;
  o.give=f3npcAct({k:'give'},1,{}).act;const b=f3npcAct({k:'bowl',mv:1},1,{});o.bowl=[b.act,b.mv];
  const src=f3actProp.toString();o.props=['pray','bowl','give','fish'].map(k=>src.indexOf("case'"+k+"'")>0);return JSON.stringify(o)})()`));
 ok(r.pray[0]===false,'ท่าไหว้ไม่ใช้ท่านั่งลอย');ok(r.kn>0&&r.sit===0,'ไหว้สลับคุกเข่าเป็นช่วงๆ ('+r.kn+' ครั้ง) และไม่เคยนั่งเอง');
 ok(r.give==='give'&&r.bowl[0]==='bowl'&&r.bowl[1]===true,'ใส่บาตรมีถาด/พระถือบาตรและเดินได้');ok(r.props.every(Boolean),'มีโมเดลของในมือ: ไหว้ บาตร ถาดใส่บาตร เบ็ดตกปลา');
 /* กิจวัตรทุก NPC: ที่ไหนมีคำอธิบายกิจกรรมใน 2D ต้องมีท่าใน 3D (ไม่ยืนเฉย) และกิจกรรมสำคัญตรงตามที่ 2D บอก */
 const cv=JSON.parse(await E(`(()=>{const o={miss:[],n:0};NPCS.forEach(n=>{const nx=NX[n.id]||{};const L=new Set();['sched','sat','sun'].forEach(k=>(nx[k]||[]).forEach(s=>L.add(s[1])));L.forEach(l=>{if(l==='home')return;o.n++;const t=(NACT[n.id]||{})[l];if(t&&!A3(n.id,l))o.miss.push(n.id+'@'+l)})});
  o.k=[A3('khaohom','street').k,A3('gafiew','gfFarm').k,A3('yuri','yuFlag').k,A3('namfon','in:flower').k,A3('mali','in:flower').k,A3('daeng','in:grocery').k,A3('phum','lake').k];return JSON.stringify(o)})()`));
 ok(cv.n>40&&cv.miss.length===0,'ทุกที่ที่ NPC มีกิจกรรมใน 2D ('+cv.n+' จุด) มีท่า 3D '+JSON.stringify(cv.miss));
 ok(cv.k.join()==='dine,mwater,salute,shop,bouquet,ledger,fish','ท่าตรงคำอธิบาย: ข้าวหอมกินข้าวริมถนน/กาฟิวรดน้ำ/ยูริเคารพธง/ลูกค้าถือตะกร้า/เจ้าของร้านยังทำงานเดิม ('+cv.k.join()+')');
 /* ลูกจ้างร้าน/เจ้าของบ้านชาวเมืองใช้ npcPose เหมือน 2D • เด็กเล่น/ไปตลาด/ไปวัดมีท่า • เคาน์เตอร์เตี้ยพอให้เห็นพนักงาน */
 const pz=JSON.parse(await E(`(()=>{const a=f3pzOp({a:'eat',t:.5,hop:0,ic:'🍜'},'k',1,1),b=f3pzOp({a:'wave',t:.5,hop:0},'k',1,1),c=f3pzOp({a:'',t:0,hop:2},'k',1,1),d=f3pzOp({a:'',t:0,hop:0},'k',1,1);
  const pl=f3npcAct({k:'play'},.3,{});return JSON.stringify({eat:!!a.eat&&a.ar>1.5,wave:b.ar>1.9,hop:c.hy>0,none:d===null,play:pl.hy>=0&&pl.al!==pl.ar,props:/case'play'/.test(f3actProp.toString())})})()`));
 ok(pz.eat&&pz.wave&&pz.hop&&pz.none,'f3pzOp: กิน/โบกมือ/กระโดดเล็ก/ไม่มีท่า ถูกต้อง');ok(pz.play&&pz.props,'เด็กเล่น มีท่าและลูกบอล');
 const src0=require('fs').readFileSync(require('path').join(__dirname,'..','public/game-core/baan-suan-sukjai-core.html'),'utf8');
 ok(/M\.counter=\(f,c,x0,z0,x1,z1\)=>\{[^}]*?\.5,z1-\.1/.test(src0),'เคาน์เตอร์ 3D เตี้ยพอให้เห็นพนักงาน (≤ .6)');
 const src=require('fs').readFileSync(require('path').join(__dirname,'..','public/game-core/baan-suan-sukjai-core.html'),'utf8');
 ok(/monkInDo\(k\)/.test(src)&&/k:'msit',sit:1/.test(src),'พระในวัด/กุฏิ นั่งตามกิจกรรมจริง ไม่ใช่นั่งตลอด');
 ok(/indexOf\('alms_'\)===0\)A=\{k:'give'/.test(src)&&/rr\.loc==='alms'\?\{k:'bowl',mv:1\}/.test(src),'ผูกบิณฑบาต/ใส่บาตรกับโมเดล 3D');
 await done(g,'act3d')})().catch(e=>{console.error(e);process.exit(1)});
