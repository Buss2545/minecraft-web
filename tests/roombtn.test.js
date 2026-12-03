// หน้าเริ่มเกมเมื่อเข้าห้องออนไลน์: ปุ่มบอกเลขห้อง
const {ok,TMP}=require('./lib');const fs=require('fs'),path=require('path'),cp=require('child_process');
(async()=>{console.log('roombtn');const {chromium}=require('playwright');const b=await chromium.launch();
 const o=path.join(TMP,'c2.html');cp.execFileSync('node',[path.join(__dirname,'mkinst.js'),path.join(__dirname,'../public/game-core/baan-suan-sukjai-core.html'),o]);const html=fs.readFileSync(o,'utf8');
 async function open(url,save){const p=await (await b.newContext({viewport:{width:660,height:700}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
  await p.route(/x\.test\/api\//,r=>r.fulfill({json:{rooms:[{id:'room-3',host:true,hostName:'ลุงชัย',online:2}]}}));await p.route(/x\.test\/game\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
  await p.goto('https://x.test/game.html?room=room-3&mode=join');await p.waitForTimeout(700);
  if(save){await p.click('#startBtn');await p.waitForTimeout(1200);await p.evaluate(()=>{try{__ev('save()')}catch(e){}});await p.reload();await p.waitForTimeout(800)}
  return {p,errs}}
 let {p,errs}=await open();
 ok((await p.textContent('#startBtn')).includes('เข้าห้อง 3'),'ปุ่มเริ่มใหม่บอกเข้าห้อง 3: '+await p.textContent('#startBtn'));
 ok((await p.textContent('#roomHint'))?.includes('ห้อง 3'),'มีป้ายบอกห้องเหนือปุ่ม');
 ok(await p.evaluate(()=>document.getElementById('title').classList.contains('roomui')&&getComputedStyle(document.getElementById('roomBanner')).display==='block'&&document.querySelector('#roomBanner b').textContent.includes('ห้อง 3')),'หน้าสร้างตัวละครใช้ธีมห้องออนไลน์ มีป้ายห้อง 3');
 await p.waitForTimeout(400);ok((await p.textContent('#roomOwner')).includes('ห้องของ ลุงชัย'),'บอกเจ้าของห้อง: '+await p.textContent('#roomOwner'));
 ok(!errs.length,'ไม่มี error '+errs[0]);
 ({p,errs}=await open(0,1));
 const t=await p.textContent('#contBtn');ok(/เข้าห้อง 3/.test(t)&&!/^▶/.test(t),'มีเซฟ: ปุ่มเปลี่ยนเป็น "'+t+'"');
 // โหมดเดี่ยวคงข้อความเดิม
 const p2=await (await b.newContext()).newPage();await p2.route(/x\.test\/api\//,r=>r.fulfill({json:{}}));await p2.route(/x\.test\/game\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
 await p2.goto('https://x.test/game.html');await p2.waitForTimeout(600);
 ok((await p2.textContent('#startBtn')).includes('เริ่มเกมใหม่')&&!(await p2.textContent('#startBtn')).includes('ห้อง'),'เล่นคนเดียว: ข้อความเดิม');
 ok(!(await p2.$('#roomHint')),'เล่นคนเดียว: ไม่มีป้ายห้อง');
 ok(await p2.evaluate(()=>!document.getElementById('title').classList.contains('roomui')&&getComputedStyle(document.getElementById('roomBanner')).display==='none'),'เล่นคนเดียว: หน้าตาเดิม ไม่ใช้ธีมห้อง');
 await b.close();process.exit(require('./lib').fails()?1:0)})().catch(e=>{console.error(e);process.exit(1)});
