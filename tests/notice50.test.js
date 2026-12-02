// ประกาศจากทีมงาน: แสดงได้หลายรายการ มีป้ายใหม่ + ตัวนับ
const {ok}=require('./lib');const fs=require('fs');
(async()=>{console.log('notice50');const {chromium}=require('playwright');const b=await chromium.launch();
 const p=await (await b.newContext({viewport:{width:390,height:800}})).newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,200)));
 const items=[];for(let i=0;i<30;i++)items.push({id:'n'+i,k:['update','maint','info'][i%3],text:'ประกาศที่ '+(i+1)+' '.padEnd(i%4*40,'ข้อความยาว'),t:Date.now()-i*60000,at:Date.now()-i*60000});
 await p.route(/x\.test\/api\//,r=>r.fulfill({json:{}}));
 await p.route(/x\.test\/api\/notice/,r=>r.fulfill({json:{items}}));
 await p.route('https://x.test/',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fs.readFileSync(__dirname+'/../public/index.html','utf8')}));
 await p.goto('https://x.test/');await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>document.getElementById('ntDlg').open),'หน้าต่างประกาศเปิดเอง');
 ok(await p.evaluate(()=>document.querySelectorAll('#ntList .nt').length)===30,'แสดงครบ 30 รายการ');
 ok(/ทั้งหมด 30/.test(await p.textContent('#ntCount')),'มีตัวนับรายการ');
 ok(await p.evaluate(()=>document.querySelectorAll('#ntList .nw').length)===30,'มีป้าย "ใหม่"');
 ok(await p.evaluate(()=>{const l=document.getElementById('ntList');return l.scrollHeight>l.clientHeight}),'เลื่อนดูได้');
 await p.screenshot({path:'/tmp/claude-0/-home-claude/914e2ec0-2c6c-50da-9245-985b207dee98/scratchpad/notice.png'});
 await p.click('#ntOk');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('bsj_notice_seen')).length)===30,'บันทึกว่าอ่านแล้ว 30 รายการ');
 ok(!errs.length,'ไม่มี error '+errs[0]);await b.close()})().catch(e=>{console.error(e);process.exit(1)});
