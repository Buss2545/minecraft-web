// เมนู admin ของหน้าแรกคุมเกมซอมบี้เหมือนเกมอื่น: ล็อกเกม (หน้าเกม + ห้องออนไลน์) • จำกัดเวลาคนไม่ล็อกอิน
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{ok,done,ROOT}=require('./lib');
const read=f=>fs.readFileSync(path.join(ROOT,'public',f),'utf8');
(async()=>{
 /* ฝั่งเซิร์ฟเวอร์ */
 const {ZedRoom}=await import(path.join(ROOT,'src/zed.js'));
 const {AuthCore}=await import(path.join(ROOT,'src/auth-core.js'));
 const mem=new Map(),core=new AuthCore({get:async k=>mem.get(k),put:async(k,v)=>void mem.set(k,v)});
 ok((await core.locksSet({game:'zed',on:true,msg:'ปรับปรุง'})).ok,'ล็อกเกมซอมบี้ได้');
 ok((await core.locksGet()).zed.on,'อ่านสถานะล็อกกลับได้');
 const env={ACCOUNTS:{idFromName:()=>1,get:()=>({fetch:async()=>new Response(JSON.stringify({locks:await core.locksGet()}))})}};
 const room=new ZedRoom(null,env);const closed=[];
 const sock=n=>{const h={};return{h,send(){},close(c){closed.push(n+':'+c)},addEventListener:(t,f)=>h[t]=f}};
 const a=sock('admin'),u=sock('user');room.join(a,true);room.join(u);
 await room.checkLock(1e9);ok(closed.join()==='user:4003','ล็อกแล้วเตะเฉพาะคนที่ไม่ใช่แอดมิน');
 ok(room.peers.size===1,'แอดมินยังอยู่ในห้อง');
 /* หน้าเว็บ */
 const b=await chromium.launch(),errs=[];
 const open=async(guest)=>{const p=await b.newPage({viewport:{width:390,height:780}});p.on('pageerror',e=>errs.push(String(e)));
  await p.route(/fonts\./,r=>r.fulfill({body:''}));
  await p.route('https://x.test/**',r=>{const u=new URL(r.request().url()).pathname,j=o=>r.fulfill({contentType:'application/json',body:JSON.stringify(o)});
   if(u==='/api/auth/locks')return j({ok:true,locks:{farm:{on:false},life:{on:false},zed:{on:!guest,msg:'ปรับปรุง'}}});
   if(u.startsWith('/api/auth/guest-'))return j(guest?{ok:true,on:true,member:false,left:guest.left}:{ok:false});
   if(u.startsWith('/api/'))return j({ok:false});
   if(u==='/'||u==='/zombie/')return r.fulfill({contentType:'text/html; charset=utf-8',body:read(u==='/'?'index.html':'zombie/index.html')});
   if(u==='/guest-timer.js')return r.fulfill({contentType:'text/javascript',body:read('guest-timer.js')});
   return r.fulfill({status:404,body:''})});return p};
 let p=await open();await p.goto('https://x.test/');await p.waitForSelector('#zedBtn.locked',{timeout:5000}).catch(()=>{});
 ok(await p.$('#zedBtn.locked'),'หน้าแรกแสดงว่าเกมซอมบี้ถูกล็อก');
 ok(await p.isVisible('#lockZed'),'มีข้อความล็อก');
 ok(await p.$('.lockrow[data-g="zed"]'),'เมนู admin มีช่องเกมซอมบี้');
 p=await open({left:600});await p.goto('https://x.test/zombie/');await p.waitForSelector('#guestChip');
 const box=await p.$eval('#guestChip',e=>{const r=e.getBoundingClientRect();return[r.left,r.right,r.top,r.bottom]});
 ok(box[0]>=0&&box[1]<=390,'ป้ายเวลาอยู่ในจอ');
 p=await open({left:0});await p.goto('https://x.test/zombie/');await p.waitForTimeout(600);
 ok(await p.evaluate(()=>window._paused===true&&document.body.innerText.includes('หมดเวลาทดลองเล่น')),'หมดเวลาแล้วหยุดเกมและขึ้นหน้าต่าง');
 await done({b,errs},'zombie-admin');
})();
