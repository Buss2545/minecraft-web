const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),r={};await E("(()=>{const t=strGet();t.bk={cpu:1,ram:1};t.ch=t.ch||{};t.xe=t.xe||{}})()");
 for(const id of ['base','seven','eight','nine','ten','eleven']){
  r[id]=JSON.parse(await E(`(()=>{const t=strGet();t.xo='${id}';closeM();let err='';try{cpBrokenScreen()}catch(e){err=String(e)}const c=document.querySelector('.card.pcwin');
   return JSON.stringify({err,bs:!!c&&(c.textContent.includes('STOP')||c.textContent.includes(':(')),bar:!!c&&[...c.querySelectorAll('button')].some(b=>/ลุกจากโต๊ะ/.test(b.textContent)),bg:c?getComputedStyle(c.children[1]).backgroundColor:''})})()`));
  await wait(500);
  r[id].closed=await E(`(()=>{const b=[...document.querySelectorAll('.card.pcwin button')].find(b=>/ลุกจากโต๊ะ/.test(b.textContent));if(b)b.click();return !document.querySelector('.card.pcwin')})()`);}
 for(const id of Object.keys(r)){ok(!r[id].err&&r[id].bs,'หน้าจอฟ้ารุ่น '+id+' แสดงได้ '+r[id].err);ok(r[id].bar&&r[id].closed,'รุ่น '+id+' มีปุ่ม ลุกจากโต๊ะ ที่กดแล้วปิดหน้าจอ')}
 ok(new Set(Object.values(r).map(x=>x.bg)).size>=4,'สีหน้าจอฟ้าต่างกันตามรุ่น Windows '+JSON.stringify(Object.values(r).map(x=>x.bg)));
 /* ปุ่มแอดมิน: ทำชิ้นส่วนพัง → hwBroken มีของเสีย → ซ่อมทั้งหมด */
 const ad=JSON.parse(await E(`(()=>{const t=strGet();t.hw=t.hw||1;t.ch=t.ch||{};t.ch.brk=1;t.bk={};['cpu','ram','gpu'].forEach(k=>{hwHl(k);t.bk[k]=1});const a=hwBroken().length;t.bk={};return JSON.stringify({a,b:hwBroken().length,src:typeof adminPanel==='function'})})()`));
 ok(ad.a===3&&ad.b===0,'ตั้งชิ้นส่วนพัง/ซ่อมผ่านสถานะเกมได้ '+JSON.stringify(ad));
 const src=require('fs').readFileSync(require('path').join(__dirname,'..','public/game-core/baan-suan-sukjai-core.html'),'utf8');
 ok(src.includes('แอดมินคอม: ทำ CPU/RAM/การ์ดจอ พังทันที')&&src.includes('แอดมินคอม: ซ่อมทุกชิ้นส่วนทันที'),'แอดมินมีปุ่มทำคอมพัง/ซ่อมคอม');
 await done(g,'bsod')})().catch(e=>{console.error(e);process.exit(1)});
