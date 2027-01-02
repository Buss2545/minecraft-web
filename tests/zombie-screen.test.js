// เกมซอมบี้: ปุ่มเต็มจอ ล็อกแนวจอ และหน้าจอแนวตั้ง/แนวนอนบนมือถือ
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{ok,done,ROOT}=require('./lib');
const HTML=fs.readFileSync(path.join(ROOT,'public/zombie/index.html'),'utf8');
(async()=>{
 const b=await chromium.launch(),errs=[];
 for(const [name,vp] of [['แนวตั้ง',{width:360,height:740}],['แนวนอน',{width:740,height:360}],['แนวนอนจอเล็ก',{width:640,height:320}]]){
  const c=await b.newContext({viewport:vp,isMobile:true,hasTouch:true}),p=await c.newPage();p.on('pageerror',e=>errs.push(String(e)));
  await p.route(/fonts\./,r=>r.fulfill({body:''}));await p.route('https://x.test/**',r=>new URL(r.request().url()).pathname==='/zombie/'?r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}):r.fulfill({body:''}));
  await p.goto('https://x.test/zombie/');await p.waitForTimeout(200);const E=s=>p.evaluate(s),tag=name.startsWith('แนวตั้ง')?'p':vp.width>700?'l':'s';
  ok(await E("$('#scrT [data-fs]').innerText==='เล่นเต็มจอ'&&$('#scrT').querySelectorAll('[data-ori]').length===3"),name+': หน้าแรกมีปุ่มเต็มจอและเลือกแนวจอ');
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/s-title-'+tag+'.png'});
  await p.click('#scrT [data-ori="landscape"]');await p.waitForTimeout(300);
  ok(await E("store.get('zed_ori')==='landscape'&&$('#scrT [data-ori=\"landscape\"]').classList.contains('on')"),name+': จำแนวจอที่เลือก');
  await E("document.fullscreenElement&&document.exitFullscreen()");await p.waitForTimeout(200);
  await p.click('#bNew');await E("close();hostStep=()=>{};Z=[]");await p.waitForTimeout(300);
  /* ปุ่มและแถบต่าง ๆ ต้องอยู่ในจอและไม่ทับกัน */
  const bad=await E(`(()=>{const q=[...document.querySelectorAll('#top button,#acts button,#stick,#tools,#stats,#goal')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>[e.id||e.innerText.slice(0,8),e.getBoundingClientRect()]).filter(a=>a[1].width>0),out=[];
   for(const [n,r] of q)if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push(n+' หลุดจอ');
   for(let i=0;i<q.length;i++)for(let j=i+1;j<q.length;j++){const a=q[i][1],c=q[j][1];if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>3&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>3)out.push(q[i][0]+' ทับ '+q[j][0])}return out.join(', ')})()`);
  ok(!bad,name+': ไม่มีปุ่มหลุดจอหรือทับกัน '+bad);
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/s-game-'+tag+'.png'});
  /* จอยตามนิ้ว */
  const pt={x:Math.round(vp.width*.28),y:Math.round(vp.height*.58)};
  const cdp=await c.newCDPSession(p),touch=(type,q)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:q?[q]:[]});
  await touch('touchStart',pt);const r=await E("(()=>{const r=$('#stick').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()");
  ok(Math.hypot(r[0]-pt.x,r[1]-pt.y)<14,name+': แตะฝั่งซ้าย จอยย้ายมาใต้นิ้ว');
  await touch('touchMove',{x:pt.x+50,y:pt.y});ok(await E("stick[0]>.8"),name+': ลากแล้วเดินได้');await touch('touchEnd');
  ok(await E("stick[0]===0&&$('#stick').style.left===''"),name+': ปล่อยแล้วหยุด จอยกลับที่เดิม');
  if(tag!=='p')ok(await E("$('#bAtk').offsetWidth>=90&&[...document.querySelectorAll('#acts button')].every(b=>b.offsetWidth>=60)"),name+': ปุ่มแนวนอนใหญ่พอ');
  await p.click('#bMenu');await p.click('#scrM [data-fs]');await p.waitForTimeout(300);
  ok(await E("!!document.fullscreenElement&&$('#scrM [data-fs]').innerText==='ออกจากเต็มจอ'"),name+': กดเต็มจอจากเมนูได้');
  await p.click('#scrM [data-fs]');await p.waitForTimeout(300);ok(await E("!document.fullscreenElement"),name+': ออกจากเต็มจอได้');
  await E("close();P.bag=['band','axe'];bagTab='body';openBag(false)");
  ok(await E("$('#box').scrollWidth<=$('#box').clientWidth+1&&$('#box').getBoundingClientRect().bottom<=innerHeight+1"),name+': กระเป๋าพอดีจอ');
  if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+'/s-bag-'+tag+'.png'});await c.close();
 }
 await done({b,errs},'zombie-screen');
})();
