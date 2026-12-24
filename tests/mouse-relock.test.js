// คอม บุคคลที่ 1: เกมปลดล็อกเมาส์เอง (นอน/เดินทาง/เมนู) แล้วล็อกกลับเอง • กด Esc เองไม่แย่งคืน (จำลอง pointer lock)
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E(`(()=>{const cv=document.querySelector('canvas');let el=null;window.__req=0;Object.defineProperty(document,'pointerLockElement',{configurable:true,get:()=>el});document.hasFocus=()=>true;
 const ev=()=>document.dispatchEvent(new Event('pointerlockchange'));
 HTMLCanvasElement.prototype.requestPointerLock=function(){window.__req++;el=this;setTimeout(ev,0)};document.exitPointerLock=()=>{el=null;setTimeout(ev,0)};window.__esc=()=>document.exitPointerLock()})()`);
await E(`OPT.fp=1;toScene('w');M.classList.remove('on');paused=false;document.getElementById('app').classList.add('kbd')`);
await p.waitForTimeout(300);
await E(`M.classList.remove('on');paused=false;IM_SET('kbd');fpRelock()`);await p.waitForTimeout(400);
ok(await E("!!document.pointerLockElement"),'ล็อกเมาส์ได้');
await E("paused=true");await p.waitForTimeout(500);ok(await E("!document.pointerLockElement"),'ตอนนอน/เดินทาง เกมปลดเมาส์');
await E("paused=false");await p.waitForTimeout(500);ok(await E("!!document.pointerLockElement"),'จบแล้วล็อกกลับเอง ไม่ต้องคลิก');
await E("__esc()");await p.waitForTimeout(600);ok(await E("!document.pointerLockElement"),'กด Esc เอง → ไม่แย่งเมาส์คืน');
await done(g,'mouse-relock')})();
