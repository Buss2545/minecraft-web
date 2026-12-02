// หมวกฟาง (ชุดลำลอง): ทุกเครื่องต้องเห็นตรงกัน — ธงหมวกเก่า/ใหม่/boolean ถูกรวมเป็น hw:'straw' และเวอร์ชันเก่ายังได้ hat:1
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E;await E("closeM()");
 const px=(look)=>E(`(()=>{const c=document.createElement('canvas');c.width=80;c.height=100;const x=c.getContext('2d');person(x,40,80,${JSON.stringify(look)},'d',0,3);return x.getImageData(0,0,80,40).data.filter((v,i)=>i%4==3&&v>0).length})()`);
 const base={hair:'#2b1d12',skin:'#f5d5b0',shirt:'#6bb7f0',pants:'#3d4a7a',g:'m',hs:'short',long:0};
 const none=await px(Object.assign({fit:'casual',hat:0,hw:''},base));
 // ผู้ส่ง: ตัวละครแบบต่างๆ → look ที่ส่งออกไป
 for(const [nm,l] of [['หมวกฟางระบบใหม่ (hw=straw)',{hat:0,hw:'straw'}],['ธงหมวกเก่า (hat=1)',{hat:1,hw:''}],['ทั้งคู่',{hat:1,hw:'straw'}]]){
  const out=await E(`(()=>{S.look=Object.assign({},S.look,${JSON.stringify(l)});S.outfit='casual';const o=lookOf();return JSON.stringify({hat:o.hat,hw:o.hw})})()`).then(JSON.parse);
  ok(out.hw==='straw'&&out.hat===1,nm+' → ส่ง hw=straw และ hat=1 (เครื่องเก่าก็เห็น) ได้ '+JSON.stringify(out));
  const back=await E(`JSON.stringify(MP._t.cleanLook(${JSON.stringify(out)}))`).then(JSON.parse);
  ok(back.hw==='straw',nm+' → ผู้รับได้ hw=straw');
  ok(await px(Object.assign({fit:'casual'},base,back))>none,nm+' → ผู้รับวาดหมวกออกมา');
 }
 // รับ look จากเครื่องที่ส่งธงหมวกเป็น boolean/สตริง
 for(const hat of [true,'1']){const back=await E(`JSON.stringify(MP._t.cleanLook({hair:'#222',hat:${JSON.stringify(hat)},fit:'casual'}))`).then(JSON.parse);ok(back.hw==='straw','ธงหมวก '+JSON.stringify(hat)+' ไม่ถูกทิ้ง → hw=straw')}
 // ไม่ใส่หมวก → ทุกชุดไม่มีหมวก
 const e=await E("(()=>{S.look=Object.assign({},S.look,{hat:0,hw:''});S.outfit='casual';const o=lookOf();return JSON.stringify({hat:o.hat,hw:o.hw})})()").then(JSON.parse);
 ok(e.hat===0&&e.hw==='','ไม่ใส่หมวก → ส่ง hat=0 hw=ว่าง');
 await done(g,'hatsync')})();
