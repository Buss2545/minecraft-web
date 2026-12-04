// ปาร์ตี้ 1 ต่อ 1 (กลับมาใช้เหมือนเดิม) + ตัวเลือกแยกบ้านของคู่แต่งงาน (ที่ลุงชัย)
const {boot,ok,done}=require('./lib');
(async()=>{console.log('party-and-home');const g=await boot(),{E,p}=g;await E("closeM()");
 const T="MP._t";
 // ปาร์ตี้ถูกเก็บลงเซฟและยังอยู่หลังโหลด (normState ไม่ตัดทิ้ง) และอยู่ปาร์ตี้ → ไม่ใช้ไร่ห้อง
 ok(await E(`(()=>{const n=normState(JSON.parse(JSON.stringify(Object.assign({},S,{pt:{uid:'U-old12',name:'เพื่อน',host:true},pm:null}))));return !!(n.pt&&n.pt.uid==='U-old12'&&n.pt.host)})()`),'ปาร์ตี้ถูกเก็บลงเซฟ (normState ไม่ตัดทิ้ง)');
 await E("S.pt={uid:'U-old12',name:'เพื่อน',host:true};S.pm=null");
 ok(await E(`!${T}.rmOn()`),'อยู่ในปาร์ตี้ → ใช้ไร่ของปาร์ตี้ ไม่ใช้ไร่ห้อง');
 await E("S.pt=null");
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
 await done(g,'party-and-home')})().catch(e=>{console.error(e);process.exit(1)});
