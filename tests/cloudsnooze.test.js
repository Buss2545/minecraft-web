// "ตัดสินใจทีหลัง" ที่หน้าเซฟออนไลน์: เงียบถึงสิ้นวัน พรุ่งนี้ถามใหม่ ถ้าเซฟคลาวด์เปลี่ยนก็ถามใหม่
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p,wait=ms=>p.waitForTimeout(ms);
 const setup=`(()=>{document.querySelectorAll('div[style*="99998"]').forEach(e=>e.remove());started=false;CLOUD.boot=0;CLOUD.conflict=null;CLOUD.st='';MP.user=()=>({username:'mari'});
  window.__u=window.__u||111;cloudPost=async()=>({ok:true,save:{u:window.__u,sum:{name:'ไคโตะ',day:5}}});
  localStorage.setItem(SAVE,JSON.stringify({name:'ไคโตะ',day:6,v:1}));CLOUD.base=0})()`;
 const open=async()=>{await E(setup);await E("cloudBoot()");await wait(300);return await E("document.querySelectorAll('div[style*=\"99998\"]').length")};
 ok(await open()===1,'ครั้งแรก: ขึ้นหน้าเลือกเซฟ');
 await E(`[...document.querySelectorAll('div[style*="99998"] button')].find(b=>b.textContent==='ตัดสินใจทีหลัง').click()`);
 ok(await open()===0,'กด "ตัดสินใจทีหลัง" แล้ววันนี้เข้าเกมซ้ำ ไม่ถามอีก');
 ok(await E("CLOUD.st")==='conflict','ยังจำสถานะว่าเซฟต่างกัน (เลือกได้ที่ ตั้งค่า > เซฟออนไลน์)');
 await E("window.__u=222");ok(await open()===1,'เซฟบนคลาวด์ถูกอัปเดตใหม่ → ถามอีกครั้งแม้วันเดิม');
 await E(`localStorage.setItem(SAVE+'_snz',JSON.stringify({d:'2000-01-01',u:222}))`);
 ok(await open()===1,'ข้ามวัน → ถามใหม่');
 await done(g,'cloudsnooze')})();
