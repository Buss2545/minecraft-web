/* คลังคัตซีนของแอดมิน: ทุกแท็บเปิดได้ ปุ่มฉากความรักครบ เล่นแล้วกลับมาที่คลัง */
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
const txt=()=>E("modalEl().textContent");
for(const k of ['love','story','fest','life','end']){await E(`admCutTab='${k}';adminScenes()`);await p.waitForTimeout(300);
 ok(await E("modalEl().querySelectorAll('button').length")>3,'แท็บ '+k+' มีปุ่มฉาก')}
await E("admCutTab='love';adminScenes()");
const t=await txt();ok(['แฟน','ขอแต่ง','งานแต่ง','ลูก','♥3'].every(w=>t.includes(w)),'แท็บความรักมีฉากครบทุกชนิด');
const before=await E("JSON.stringify([S.money,S.spouse,S.kid,S.kidWait,S.engaged,S.dating])");
for(const lab of ['แฟน','ขอแต่ง','ลูก']){
 await E("admCutTab='love';adminScenes()");await p.waitForTimeout(300);
 await E(`[...modalEl().querySelectorAll('button')].find(b=>b.textContent==='${lab}').click()`);await p.waitForTimeout(500);
 ok(await E('!!CS.on'),'ปุ่ม '+lab+' เล่นคัตซีน');await E('CS.skp()');await p.waitForTimeout(900);
 ok((await txt()).includes('คลังคัตซีน'),'จบแล้วกลับมาที่คลัง ('+lab+')')}
ok(await E("JSON.stringify([S.money,S.spouse,S.kid,S.kidWait,S.engaged,S.dating])")===before,'ดูตัวอย่างแล้วเซฟไม่เปลี่ยน');
await E("admCutTab='end';adminScenes()");await p.waitForTimeout(300);
await E("[...modalEl().querySelectorAll('button')].find(b=>b.textContent.startsWith('เครดิต')).click()");await p.waitForTimeout(800);
ok(await E('!!RIDE'),'ปุ่มเครดิตเริ่มฉากนั่งรถ');await E('rideSkip()');await p.waitForTimeout(1500);
await E("ADMOK=true;admCat='cut';closeM();adminPanel()");await p.waitForTimeout(400);
ok((await txt()).includes('คลังคัตซีน')&&!(await txt()).includes('ดูฉากตาย'),'หน้าแอดมินเหลือปุ่มคลังปุ่มเดียว');
ok(g.errs.length===0,'ไม่มี error ในหน้าเกม');
for(let i=0;i<12&&await E('!!RIDE');i++){await E('rideSkip()');await p.waitForTimeout(700)}
await E("admCutTab='love';closeM();adminScenes()");await p.waitForTimeout(500);await p.setViewportSize({width:390,height:760});await p.waitForTimeout(500);
if(process.env.SHOT)await p.screenshot({path:process.env.SHOT});
done(g,'admin-cuts')})();
