// จอสัมผัส: แตะช่องในกระเป๋า/หีบ/ลังขาย ต้องได้ของช่องที่แตะ (บั๊กเดิม: mouseenter ที่ยิงหลังแตะทำให้ข้อความ info เปลี่ยนความสูง ตารางเลื่อน แตะหินแล้วได้ช่องอื่น)
const fs=require('fs');const {chromium}=require('playwright');const L=require('./lib');
(async()=>{const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:360,height:800},isMobile:true,hasTouch:true,deviceScaleFactor:2})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 const html=fs.readFileSync(require('child_process').execFileSync('node',[__dirname+'/mkinst.js',L.ROOT+'/public/game-core/baan-suan-sukjai-core.html',L.TMP+'/t.html'])&&L.TMP+'/t.html','utf8');
 await p.route(/x\.test\/api\//,r=>r.fulfill({json:{}}));await p.route('https://x.test/g.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:html}));
 await p.goto('https://x.test/g.html');await p.waitForTimeout(800);await p.click('#startBtn');await p.waitForTimeout(1300);
 for(let i=0;i<4;i++){await p.click('text=ข้าม',{timeout:700}).catch(()=>{});await p.waitForTimeout(250)}
 const E=s=>p.evaluate(x=>__ev(x),s);
 await E("(()=>{addInv('stone',29);addInv('for:banana',3);addInv('ore:copper',2);addInv('wood',4);addInv('fiber',80);addInv('for:mango',2);addInv('for:tamarind',1)})()");
 const cases=[['🪨','หิน'],['🟠','แร่ทองแดง'],['🥭','มะม่วง'],['🍌','กล้วยน้ำว้า'],['🪵','ไม้']];let bad=[];
 for(const [ic,nm] of cases){
  await E("menu('bag')");await p.waitForTimeout(900);
  const xy=await p.evaluate(ic=>{const e=[...document.querySelectorAll('#modal .hn')].find(e=>e.innerText.includes(ic));e.scrollIntoView({block:'center'});return 0},ic);await p.waitForTimeout(600);
  const r=await p.evaluate(ic=>{const e=[...document.querySelectorAll('#modal .hn')].find(e=>e.innerText.includes(ic)).getBoundingClientRect();return [e.x+e.width/2,e.y+e.height/2]},ic);
  await p.touchscreen.tap(r[0],r[1]);await p.waitForTimeout(450);
  const t=await p.evaluate(()=>(document.getElementById('modal').innerText.split('\n')[0]||''));
  if(!t.includes(nm))bad.push(nm+'→'+t);await E("closeM()");await p.waitForTimeout(500);
 }
 L.ok(!bad.length,'แตะด้วยนิ้ว (touch) ได้การ์ดของช่องที่แตะทุกชิ้น'+(bad.length?' ผิด: '+bad.join(', '):''));
 await L.done({b,errs},'touchtap');
})();
