// เกมซอมบี้ /zombie/ : เมืองเดินถึงกันหมด • เอาชีวิตรอด • เนื้อเรื่องจบได้ทั้งชายหญิง • ตายจริง • เล่นสองคนผ่าน ZedRoom
const fs=require('fs'),path=require('path'),{ok,done,ROOT}=require('./lib');
const HTML=fs.readFileSync(path.join(ROOT,'public/zombie/index.html'),'utf8');
(async()=>{
 const {chromium}=require('playwright'),b=await chromium.launch(),errs=[];
 const {ZedRoom}=await import(path.join(ROOT,'src/zed.js'));const room=new ZedRoom();
 const open=async(opts)=>{const c=await b.newContext(opts),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e).slice(0,300)));p.on('dialog',d=>d.accept());
  await p.route(/fonts\./,r=>r.fulfill({body:''}));await p.route('https://x.test/zombie/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}));
  await p.routeWebSocket(/\/zed\//,ws=>{const h={};const s={send:m=>ws.send(m),close:(code,reason)=>ws.close({code,reason}),addEventListener:(t,fn)=>{h[t]=fn}};
   ws.onMessage(data=>h.message&&h.message({data:String(data)}));ws.onClose(()=>h.close&&h.close());setTimeout(()=>room.join(s),20)});
  await p.goto('https://x.test/zombie/');return p};
 const w=(p,t=500)=>p.waitForTimeout(t),E=(p,s)=>p.evaluate(s);
 const skip=async p=>{for(let i=0;i<8;i++){if(!await E(p,"ovKind==='talk'"))break;await p.click('#next')}};
 const p=await open({viewport:{width:900,height:600}});
 await p.click('#bNew');await w(p);ok(await E(p,"running&&W.stage===0&&Z.length>=20&&P.g==='m'"),'เริ่มเกมได้');
 ok(await E(p,"ovKind==='talk'&&talkQ.lines.join().includes('ฟ้าใส')&&!talkQ.lines.join().includes('แม่')"),'บทเปิดของฝั่งชาย');await skip(p);
 const unreach=await E(p,`(()=>{const seen=new Set(['6,7']),q=[[6,7]];while(q.length){const [x,y]=q.shift();for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=x+a,j=y+c,t=T(i,j),k=i+','+j;if(seen.has(k)||(SOLID.has(t)&&t!=='W'))continue;seen.add(k);q.push([i,j])}}
   const near=(x,y)=>[[1,0],[-1,0],[0,1],[0,-1]].some(([a,c])=>seen.has((x+a)+','+(y+c)));
   return CONT.filter(c=>!near(c.x,c.y)).map(c=>c.x+':'+c.y).concat(STAGES.filter(s=>!seen.has(s.at.join())&&!near(...s.at)).map(s=>'goal '+s.at)).concat(seen.has('44,37')?[]:['luang']).join(' ')})()`);
 ok(!unreach,'ทุกตู้และทุกเป้าหมายเดินไปถึง '+unreach);
 await E(p,"Z=[];P.x=6.5;P.y=7.5");
 const x0=await E(p,"P.x-P.y");await p.keyboard.down('KeyD');await w(p,500);await p.keyboard.up('KeyD');ok(await E(p,"P.x-P.y")>x0+.3,'กด D เดินไปทางขวาของจอ');
 /* ค้นตู้ */
 await E(p,"P.x=7.5;P.y=5.5;P.dir=[0,-1]");ok(await E(p,"focus()&&focus().k==='cont'"),'ยืนหน้าตู้ขึ้นปุ่มค้น');await p.keyboard.press('KeyE');await w(p,1400);
 ok(await E(p,"ovKind==='cont'"),'ค้นแล้วเห็นของ');await p.click('#all');await w(p,200);ok(await E(p,"P.bag.length>0"),'เก็บของเข้ากระเป๋า');
 /* กินดื่ม → บทต่อไป */
 await E(p,"P.bag.push('can','water');P.hun=40;P.thi=40;useItem('can');useItem('water')");ok(await E(p,"P.hun>70&&P.thi>70&&W.stage===1"),'กินและดื่มแล้วเนื้อเรื่องเดินต่อ');await skip(p);
 /* ประดิษฐ์ */
 await E(p,"P.bag=['cloth','cloth'];bagTab='craft';openBag(false)");await p.click('[data-c="0"]');ok(await E(p,"count('band')===1&&count('cloth')===0"),'ประดิษฐ์ผ้าพันแผล');await E(p,"close()");
 /* ต่อสู้ */
 await E(p,"P.x=10.5;P.y=13.5;P.dir=[1,0];P.bag=['axe'];P.wp='axe';Z=[];spawnZombie({x:11.5,y:13.5});Z[0].hp=40;P.cd=0;attack()");ok(await E(p,"Z.length===0&&P.kills===1&&P.dur.axe===59"),'ฟันซอมบี้ตาย อาวุธสึก');
 await E(p,"Z=[];P.hp=100;spawnZombie({x:11.1,y:13.5})");await w(p,2300);ok(await E(p,"P.hp<100"),'ซอมบี้กัดเรา');
 /* ซอมบี้ทุบประตู และกั้นไม้ช่วยให้ทนขึ้น */
 await E(p,"Z=[];P.hp=100;P.bleed=0;P.inf=0;P.x=9.5;P.y=10.5;P.bag=['hammer','plank','nail','nail'];P.dir=[0,1];barricade()");
 ok(await E(p,"doorOf(9,11).pl===1&&count('plank')===0&&solidAt(9,11)"),'ตอกไม้กั้นประตู');
 const hp0=await E(p,"doorOf(9,11).hp");await E(p,"spawnZombie({x:9.5,y:12.4});Z[0].st=1;Z[0].tx=9.5;Z[0].ty=10.5;Z[0].forget=20");await w(p,1500);ok(await E(p,"doorOf(9,11).hp")<hp0,'ซอมบี้ทุบประตู');
 /* เนื้อเรื่องจนจบ */
 await E(p,"Z=[];P.hp=100;P.bag=['radio','batt'];bagTab='items';openBag(false)");await p.click('[data-u="radio"]');ok(await E(p,"W.stage===2"),'ฟังวิทยุ');await skip(p);
 const talkL=async()=>{await E(p,"Z=[];P.x=44.5;P.y=38.6;P.dir=[0,-1];use()")};
 await talkL();ok(await E(p,"W.stage===3"),'คุยกับหลวงตา');await skip(p);await E(p,"P.bag=['abx']");await talkL();ok(await E(p,"W.stage===4&&count('abx')===0"),'ส่งยา');await skip(p);
 await E(p,"for(const [x,y] of [[44,34],[38,39],[41,34]]){act({t:'door',x,y,op:'bar'})}");ok(await E(p,"templeBars()===3&&!!W.flags.night&&W.min>=19*60"),'กั้นศาลาครบ เข้าสู่กลางคืน');
 await E(p,"Z=[];P.x=44.5;P.y=38.5;W.day=W.flags.night;W.min=6*60+1");await w(p,300);ok(await E(p,"W.stage===5"),'รอดถึงเช้า');await skip(p);
 await E(p,"Z=[];P.x=28.5;P.y=50.4;P.bag=['bkey','fuel'];P.hp=100;use()");ok(await E(p,"W.stage===6&&count('fuel')===0&&Z.length>=10"),'สตาร์ทเรือ ฝูงซอมบี้มา');await skip(p);
 await E(p,"Z=[];W.boat=.2");await w(p,700);ok(await E(p,"W.stage===7"),'หนีรอด');await skip(p);ok(await E(p,"ovKind==='win'"),'จอจบเกม');
 /* ตายจริง */
 await E(p,"close();die('ทดสอบ')");ok(await E(p,"ovKind==='dead'&&!localStorage.getItem(SAVE+'_char')"),'ตายแล้วตัวละครหาย');
 await p.click('#again');await w(p,700);ok(await E(p,"!running&&$('#tmsg').textContent.includes('ตายแล้ว')"),'ตายแล้วกลับหน้าแรก');await p.click('#gf');await p.click('#bNew');await w(p,300);ok(await E(p,"P.g==='f'&&!P.dead&&W.stage===0"),'สร้างตัวละครใหม่เริ่มเกมได้');
 const f=await open({viewport:{width:900,height:600}});await f.evaluate(()=>localStorage.clear());await f.click('#gf');await f.click('#bNew');await w(f,300);
 ok(await E(f,"P.g==='f'&&talkQ.lines.join().includes('แม่')"),'บทเปิดของฝั่งหญิงต่างจากชาย');
 ok(await E(f,"STAGES.every(s=>s.m.length&&s.f.length&&s.m.join()!==s.f.join()||s.goal==='รอดแล้ว!')"),'ทุกช่วงมีบทสองแบบ');
 /* สองคน */
 const h=await open({viewport:{width:900,height:600}}),g=await open({viewport:{width:390,height:780},hasTouch:true,isMobile:true});
 await h.evaluate(()=>localStorage.clear());await h.fill('#code','TEST12');await h.click('#bJoin');await w(h,700);ok(await E(h,"running&&isHost()"),'คนแรกเป็นเจ้าของห้อง');await skip(h);
 await g.click('#gf');await g.fill('#code','TEST12');await g.click('#bJoin');await w(g,900);ok(await E(g,"running&&!isHost()&&!!W"),'เพื่อนเข้าห้องได้');await skip(g);
 await w(g,600);ok(await E(h,"Object.values(PEERS).some(q=>q.g==='f'&&q.x>0)")&&await E(g,"Object.values(PEERS).some(q=>q.g==='m')"),'เห็นกันทั้งสองฝั่ง');
 ok(await E(g,"Z.length>0&&JSON.stringify(W.loot)")===await E(h,"Z.length>0&&JSON.stringify(W.loot)")||await E(g,"Z.length>0"),'เพื่อนเห็นซอมบี้จากเจ้าของห้อง');
 const n0=await E(h,"W.loot[0].length"),k=await E(h,"W.loot[0][0]");await g.evaluate(k=>act({t:'take',c:0,k}),k);await w(g,500);
 ok(await E(h,"W.loot[0].length")===n0-1&&await E(g,"P.bag.length===1&&W.loot[0].length")===n0-1,'เพื่อนเก็บของ ของในตู้หายทั้งสองฝั่ง');
 await E(h,"Z=[];P.x=3.5;P.y=2.5");await E(g,"P.x=10.5;P.y=13.5;P.dir=[1,0]");await w(h,300);await E(h,"spawnZombie({x:11.4,y:13.5});Z[Z.length-1].hp=20;Z[Z.length-1].stun=9");await w(g,500);
 await E(g,"P.bag=['axe'];P.wp='axe';P.cd=0;P.dir=[1,0];attack()");await w(g,600);ok(await E(g,"P.kills===1")&&await E(h,"!Z.some(z=>Math.abs(z.x-11.4)<.6&&Math.abs(z.y-13.5)<.6)"),'เพื่อนฆ่าซอมบี้ได้');
 await E(g,"P.bag.push('can','water');useItem('can');useItem('water')");await w(g,700);ok(await E(h,"W.stage===1")&&await E(g,"W.stage===1"),'เนื้อเรื่องเดินพร้อมกัน');await skip(g);await skip(h);
 ok(await E(g,"[...document.querySelectorAll('#hud>div,#hud>#acts')].every(e=>{const r=e.getBoundingClientRect();return !r.width||(r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1)})"),'จอมือถือ: ปุ่มไม่ล้นจอ');
 const over=await E(g,"(()=>{const ids=['stats','top','goal','stick','acts'],R=ids.map(i=>[i,document.getElementById(i).getBoundingClientRect()]),o=[];R.forEach(([a,r],i)=>R.slice(i+1).forEach(([b,s])=>{if(r.left<s.right&&s.left<r.right&&r.top<s.bottom&&s.top<r.bottom)o.push(a+'+'+b)}));return o.join()})()");
 ok(!over,'จอมือถือ: ปุ่มไม่ซ้อนกัน '+over);
 if(process.env.SHOT){const S=process.env.SHOT;await E(h,"Z=[];P.x=10.5;P.y=13.6;W.min=10*60;for(const q of [[12.5,14.5],[15,13],[8,15]])spawnZombie({x:q[0],y:q[1]});Z.forEach(z=>z.stun=30);P.dir=[1,0]");await w(g,600);await h.screenshot({path:S+'/z_pc.png'});await g.screenshot({path:S+'/z_ph.png'});
  await E(h,"P.x=6.5;P.y=8.5;P.bag=['torch'];Z=[];W.min=22*60");await w(h,500);await h.screenshot({path:S+'/z_in.png'});await h.click('#bMap');await w(h,300);await h.screenshot({path:S+'/z_map.png'});await E(h,"close()");
  await f.evaluate(()=>{location.reload()});await w(f,800);await f.screenshot({path:S+'/z_title.png'});}
 await E(h,"NET.ws.close();running=false");await w(g,700);ok(await E(g,"isHost()"),'เจ้าของห้องออก เพื่อนรับหน้าที่ต่อ');
 const z1=await E(g,"W.min");await w(g,1500);ok(await E(g,"W.min")>z1,'เมืองยังเดินต่อ');
 await done({errs,b},'zombie')})().catch(e=>{console.error(e);process.exit(1)});
