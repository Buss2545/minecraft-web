// มินิเกมตกปลา: จอย (กดค้าง A/RT/RB) และคีย์บอร์ด (Space/E/Enter/↑) ต้อง "ยก" ได้จริง
// (เดิมจอยแค่ยิง click ไม่ใช่กดค้าง; และจอยที่เสียบอยู่ห้ามทับคีย์บอร์ดที่กดค้าง)
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p;await E("closeM()");
 await p.evaluate(()=>{window.__pad={id:'Xbox',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.__pad]});
 await p.waitForTimeout(700);
 const top=()=>p.evaluate(()=>{const z=document.querySelector('.fzone');return z?parseFloat(z.style.top)||0:-1});
 // วัดการ "ยก": เทียบก่อน/หลังกดค้าง 250ms (สุ่มปลา เกมอาจจบเอง → ลองใหม่ได้ 4 รอบ)
 const lift=async(down,up)=>{for(let n=0;n<4;n++){await E("closeM()");await p.waitForTimeout(520);await E("fishGame(Object.keys(FISH)[0])");await p.waitForTimeout(120);
   const a=await top();await down();await p.waitForTimeout(250);const b=await top();await up();if(a>=0&&b>=0)return [a,b]}return [0,0]};
 const idle=async()=>{for(let n=0;n<4;n++){await E("closeM()");await p.waitForTimeout(520);await E("fishGame(Object.keys(FISH)[0])");await p.waitForTimeout(120);const a=await top();await p.waitForTimeout(250);const b=await top();if(a>=0&&b>=0)return [a,b]}return [0,0]};
 let [a,b]=await idle();ok(b>a,'ไม่กด: แถบจมลง ('+a.toFixed(1)+'→'+b.toFixed(1)+')');
 for(const [bt,nm] of [[0,'A'],[7,'RT'],[5,'RB']]){
  [a,b]=await lift(()=>p.evaluate(i=>{__pad.buttons[i].pressed=true},bt),()=>p.evaluate(i=>{__pad.buttons[i].pressed=false},bt));
  ok(b<a,'จอยกดค้าง '+nm+': แถบยกขึ้น ('+a.toFixed(1)+'→'+b.toFixed(1)+') ทั้งที่จอยเสียบอยู่')}
 for(const k of ['Space','KeyE','Enter','ArrowUp']){
  [a,b]=await lift(()=>p.keyboard.down(k),()=>p.keyboard.up(k));
  ok(b<a,'คีย์บอร์ด '+k+' กดค้าง: แถบยกขึ้น ('+a.toFixed(1)+'→'+b.toFixed(1)+') ทั้งที่จอยเสียบอยู่')}
 await done(g,'fishpad')})();
