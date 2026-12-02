// วิทยุหัวห้อง: โหลดสถานีวิทยุไทยออนไลน์ (radio-browser.info จำลองด้วย route) กรองเฉพาะ https/ไม่ใช่ HLS/ยังออนไลน์ แล้วเลือกสถานีเปิดให้ทั้งห้อง
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p;await E("closeM()");
 const st=(name,url,extra)=>Object.assign({name,url_resolved:url,codec:'MP3',bitrate:128,hls:0,lastcheckok:1},extra||{});
 const data=[st('Eazy FM','https://s.example.th/eazy'),st('Cool 93','https://s.example.th/cool'),st('สถานี http','http://s.example.th/plain'),st('สถานี HLS','https://s.example.th/live.m3u8',{hls:1}),st('สถานีเสีย','https://s.example.th/dead',{lastcheckok:0}),st('Eazy FM ซ้ำ','https://s.example.th/eazy'),st('ลูกทุ่ง 100','https://s.example.th/lt')];
 let calls=0;await p.route(/radio-browser\.info/,r=>{calls++;r.fulfill({json:data,headers:{'access-control-allow-origin':'*'}})});
 const l=await p.evaluate(()=>__ev("MP.thrLoad(true)"));
 ok(Array.isArray(l)&&l.length===3,'กรองเหลือ 3 สถานี (ตัด http / HLS / เสีย / ซ้ำ) ได้ '+(l&&l.length));
 ok(l.every(x=>x.u.startsWith('https://')),'ทุกสถานีเป็น https');
 await p.evaluate(()=>{window.__tp=[];const o=window.toast;});
 await E("MP.thrMenu(false)");await p.waitForTimeout(700);
 let t=await g.modal();ok(/วิทยุออนไลน์ไทย \(3 สถานี\)/.test(t),'เมนูแสดงจำนวนสถานี');ok(/Eazy FM/.test(t)&&/ลูกทุ่ง 100/.test(t)&&!/สถานี http|สถานี HLS|สถานีเสีย/.test(t),'รายชื่อถูกต้อง');
 const n0=calls;await E("MP.thrLoad(false)");ok(calls===n0,'ครั้งถัดไปใช้แคช ไม่ยิงเน็ตซ้ำ');
 await p.waitForTimeout(450);
 await p.evaluate(()=>{[...document.querySelectorAll('#modal button')].find(b=>/Eazy FM/.test(b.textContent)).click()});await p.waitForTimeout(300);
 t=await p.evaluate(()=>document.body.innerText);ok(/ต้องออนไลน์ในห้องก่อน/.test(t),'แตะสถานี → เรียกส่งให้ห้อง (offline จึงเตือนให้เข้าห้อง)');
 // โหลดไม่ได้ → ข้อความผิดพลาด + ปุ่มลองใหม่
 await p.unroute(/radio-browser\.info/);await p.route(/radio-browser\.info/,r=>r.abort());
 await E("closeM()");await p.waitForTimeout(500);await p.evaluate(()=>{localStorage.removeItem('bssj_thr')});
 await E("(async()=>{await MP.thrMenu(true)})()");await p.waitForTimeout(1500);t=await g.modal();ok(/โหลดรายชื่อสถานีไม่ได้/.test(t)&&/ลองใหม่/.test(t),'ออฟไลน์: แจ้งโหลดไม่ได้ + ปุ่มลองใหม่');
 await done(g,'thairadio')})();
