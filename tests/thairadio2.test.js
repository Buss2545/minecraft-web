// วิทยุออนไลน์ส่วนตัว (ไอเทมวิทยุ): เลือกสถานีเอง + วิทยุไทยออนไลน์ทั้งหมด
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p;await E("closeM()");
 const st=(name,url,x)=>Object.assign({name,url_resolved:url,codec:'MP3',bitrate:128,hls:0,lastcheckok:1},x||{});
 const data=[st('Eazy FM','https://s.example.th/eazy'),st('Cool 93','https://s.example.th/cool'),st('สถานี http','http://s.example.th/p'),st('สถานี HLS','https://s.example.th/a.m3u8',{hls:1})];
 await p.route(/radio-browser\.info/,r=>r.fulfill({json:data,headers:{'access-control-allow-origin':'*'}}));
 const reqs=[];await p.route(/s\.example\.th/,r=>{reqs.push(r.request().url());r.fulfill({contentType:'audio/mpeg',body:Buffer.alloc(2000)})});
 await E("addInv('radio',1)");
 await E("itemDetail('radio')");await p.waitForTimeout(700);
 let t=await g.modal();ok(/เลือกสถานี/.test(t),'ไอเทมวิทยุมีปุ่มเลือกสถานี');
 await p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(b=>/เลือกสถานี/.test(b.textContent)).click());await p.waitForTimeout(600);
 t=await g.modal();ok(/LISTEN\.moe/.test(t)&&/วิทยุออนไลน์ไทย/.test(t),'เมนูเลือกสถานี: อนิเมะ + วิทยุไทย');
 await p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(b=>/วิทยุออนไลน์ไทย/.test(b.textContent)).click());await p.waitForTimeout(1200);
 t=await g.modal();ok(/\(2 สถานี\)/.test(t)&&/Eazy FM/.test(t)&&!/สถานี http|สถานี HLS/.test(t),'แสดงเฉพาะสถานีไทย https ที่เล่นได้ (2 สถานี)');
 await p.waitForTimeout(450);
 await p.evaluate(()=>[...document.querySelectorAll('#modal button')].find(b=>/Eazy FM/.test(b.textContent)).click());await p.waitForTimeout(60); /* ก่อนที่สตรีมจำลอง (ไม่ใช่ MP3 จริง) จะ error แล้วข้ามสถานีเอง */
 await p.waitForTimeout(500);
 ok(reqs.some(u=>/\/eazy$/.test(u)),'เลือกสถานีไทย → เริ่มต่อสตรีมสถานีนั้นจริง');
 ok(await E("RADIOS.some(x=>/Eazy FM/.test(x.n))"),'สถานีที่เลือกถูกเพิ่มในรายการวิทยุ');
 await done(g,'thairadio2')})();
