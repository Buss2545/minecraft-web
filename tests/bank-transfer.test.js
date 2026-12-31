// โอนเงินธนาคารให้ผู้เล่นอื่น: สองหน้าจอในห้องเดียวกัน (ห้องในเครื่อง) + ตรรกะส่งต่อของเซิร์ฟเวอร์
const fs=require('fs'),path=require('path');
const {boot,ok,done,ROOT,TMP}=require('./lib');
(async()=>{
 const g=await boot(),ctx=g.b.contexts()[0],html=fs.readFileSync(path.join(TMP,'core.html'),'utf8');
 const open=async n=>{const p=await ctx.newPage();p.on('pageerror',e=>g.errs.push(String(e).slice(0,300)));
  await p.route(/x\.test\/api\//,r=>r.fulfill({json:{}}));await p.route(/x\.test\/game\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
  await p.goto('https://x.test/game.html?split=2&lroom=bank1&p='+n);await p.waitForTimeout(900);
  await p.click('#startBtn').catch(()=>{});await p.waitForTimeout(1500);
  for(let i=0;i<4;i++){await p.click('text=ข้าม',{timeout:600}).catch(()=>{});await p.waitForTimeout(200)}
  return{p,E:s=>p.evaluate(x=>__ev(x),s)}};
 const a=await open(1),b=await open(2);
 for(const [q,n] of [[a,'ก้อย'],[b,'ต้น']])await q.E(`(()=>{S.name='${n}';const k=bankGet();k.bal=1000;k.log=[];save()})()`);
 let peers=[];for(let i=0;i<20&&!peers.length;i++){await a.p.bringToFront();await a.p.waitForTimeout(500);await b.p.bringToFront();await b.p.waitForTimeout(500);peers=await a.E("MP.bank.peers()")}
 ok(peers.length===1,'เห็นเพื่อนในห้องให้โอน');
 const app=async()=>{await a.E("(()=>{const c=h('div',{class:'card'}),go=()=>{c.replaceChildren();bankApp(c,go)};go();window.__bk=c;show(c)})()");await a.p.waitForTimeout(200)};
 const tap=async t=>{await a.p.locator('#modal button',{hasText:t}).first().click();await a.p.waitForTimeout(250)};
 await a.p.bringToFront();await app();
 await a.p.screenshot({path:process.env.SHOT?process.env.SHOT+'/bank-home.png':path.join(TMP,'h.png')});
 await tap('💸 โอนเงิน');await tap('👤');
 await tap(/^1$/);await tap(/^00$/);await tap(/^0$/);await tap('ยืนยันโอน');
 await a.p.waitForTimeout(800);await b.p.bringToFront();await b.p.waitForTimeout(500);await a.p.bringToFront();await a.p.waitForTimeout(300);
 ok(await a.E("bankGet().bal")===0,'คนโอนถูกหักจากบัญชี');
 ok(await b.E("bankGet().bal")===2000,'ผู้รับได้เงินเข้าบัญชี');
 ok(/โอนเงินสำเร็จ/.test(await a.p.evaluate(()=>document.getElementById('modal').innerText)),'ขึ้นสลิปโอนสำเร็จ');
 if(process.env.SHOT)await a.p.screenshot({path:process.env.SHOT+'/bank-slip.png'});
 ok(/โอนให้ ต้น -฿1,000/.test(await a.E("bankGet().log[0]"))&&/รับโอนจาก ก้อย \+฿1,000/.test(await b.E("bankGet().log[0]")),'รายการเดินบัญชีทั้งสองฝั่ง');
 ok(await a.E("MP.bank.send('ไม่มีคนนี้','x',1,()=>{})")===false,'เงินไม่พอ โอนไม่ได้');
 await b.E("bankGet().bal=500");await a.E("bankGet().bal=300;MP.bank.send('no-such-player','ผี',300,()=>{})");
 ok(await a.E("bankGet().bal")===0,'หักไว้ก่อนระหว่างรอ');await a.p.waitForTimeout(11000);
 ok(await a.E("bankGet().bal")===300,'ส่งไม่ถึง คืนเงินใน 10 วินาที');
 // เซิร์ฟเวอร์: ดึงเมธอด handleBank มารันกับซ็อกเก็ตจำลอง
 const src=fs.readFileSync(path.join(ROOT,'src/room.js'),'utf8'),m=src.match(/\n  handleBank\(ws, d\) \{[\s\S]*?\n  \}\n/)[0];
 const H=new Function('return ({'+m+'}).handleBank')();
 const sock=(id,uid)=>{const s={out:[],deserializeAttachment:()=>({playerId:id,uid}),send:x=>s.out.push(JSON.parse(x))};return s};
 const x=sock('x','u1'),y=sock('y','u2'),same=sock('z','u1'),room={findWs:i=>[x,y,same].find(s=>s.deserializeAttachment().playerId===i)};
 H.call(room,x,{to:'y',act:'send',amt:50,tx:'t1'});ok(y.out[0]&&y.out[0].amt===50&&y.out[0].from==='x','เซิร์ฟเวอร์ส่งต่อถึงผู้รับ');
 H.call(room,y,{to:'x',act:'ok',tx:'t1'});ok(x.out[0]&&x.out[0].act==='ok','ตอบรับกลับถึงคนโอน');
 H.call(room,x,{to:'nobody',act:'send',amt:5,tx:'t2'});H.call(room,x,{to:'z',act:'send',amt:5,tx:'t3'});H.call(room,x,{to:'y',act:'send',amt:-5,tx:'t4'});
 ok(x.out.slice(1).map(o=>o.act).join()==='fail,fail,fail'&&!same.out.length&&y.out.length===1,'ปลายทางไม่อยู่ / บัญชีเดียวกัน / ยอดผิด = ปฏิเสธ');
 await done(g,'bank-transfer');
})();
