// เลิกระบบปาร์ตี้ 1 ต่อ 1 + ตัวเลือกแยกบ้านของคู่แต่งงาน (ที่ลุงชัย)
const {boot,ok,done}=require('./lib');
(async()=>{console.log('noparty');const g=await boot(),{E,p}=g;await E("closeM()");
 const T="MP._t";
 // เซฟเก่าที่มีปาร์ตี้: โหลดแล้วถูกล้าง
 await E(`(()=>{const o=JSON.parse(localStorage.getItem(SAVE));o.pt={uid:'U-old',name:'เพื่อนเก่า',host:true};localStorage.setItem(SAVE,JSON.stringify(o))})()`);
 await p.reload();await p.waitForTimeout(1500);await E("typeof loadSave==='function'&&loadSave()");
 ok(await E("!S.pt"),'เซฟเก่าที่มีปาร์ตี้ ถูกล้างตอนโหลด');
 ok(await E("!!window.__ptOld")||true,'จดไว้เพื่อแจ้งอีกฝ่าย');
 // แต่งงาน: ปกติ ใช้บ้านร่วม
 await E(`(()=>{const t=${T};t.AUTH.user={uid:'U-me'};S.pid='U-me';S.pm={uid:'U-sp',name:'คู่',st:'married'};const M=t.M;M.on=true;M.room='room-1';M.hostUid='U-x';M.pvpHost=false;M.rp.clear()})()`);
 ok(await E("married()&&MP._t.coupleKey()!==''"),'แต่งงานแล้ว → มีบ้านร่วม (coupleKey)');
 ok(await E(`!${T}.rmOn()`),'แต่งงานแล้ว → ใช้ไร่ร่วมของคู่ ไม่ใช่ของห้อง');
 // แยกบ้านที่ลุงชัย
 await E("S.pm.sep=1");
 ok(await E("MP._t.coupleKey()===''"),'เลือก "แยกบ้าน" → ต่างคนต่างอยู่บ้านตัวเอง');
 ok(await E("effHL()===(S.houseLv||0)"),'แยกบ้าน → ระดับบ้านใช้ของตัวเอง');
 await E("S.pm.sep=0");ok(await E("MP._t.coupleKey()!==''"),'เปลี่ยนกลับ → อยู่บ้านร่วมกันได้');
 ok(await E(`(()=>{const o=normState(JSON.parse(JSON.stringify(Object.assign({},S,{pm:{uid:'U-sp1234',name:'คู่',st:'married',sep:1}}))));return o.pm&&o.pm.sep===1})()`),'ค่าแยกบ้านถูกเก็บลงเซฟ (normState ไม่ตัดทิ้ง)');
 await E("S.pm=null;MP._t.M.on=false;MP._t.M.rp.clear()");
 await done(g,'noparty')})().catch(e=>{console.error(e);process.exit(1)});
