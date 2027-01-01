const {boot,done,ok}=require('./lib');
const ok_=(msg,c,x)=>ok(c,msg+(c||x===undefined?'':' → '+x)); // ok() ของ lib รับ (เงื่อนไข, ข้อความ)
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM()");await E("OPT.fp=1;started=true;paused=false;toScene('w')");await p.waitForTimeout(500);
const txt=()=>E("(document.getElementById('pick3')||{innerText:''}).innerText");
await E("addInv('for:mango',1);addInv('for:mango',2)");
ok_('3D ขึ้นป้ายบอกของที่ได้ และรวมจำนวนชิ้นเดียวกัน',(await txt()).includes('+3'),await txt());
await E("floatTxt('ทดสอบ XP')");ok_('ข้อความลอยแสดงใน 3D',(await txt()).includes('ทดสอบ XP'));
await E("closeM&&closeM()");if(process.env.SHOT){await p.setViewportSize({width:700,height:500});await p.waitForTimeout(600);await E("closeM&&closeM();addInv('for:shell',1);addInv('for:mango',1)");await p.waitForTimeout(200);await p.screenshot({path:'/tmp/pk.png'})}
/* ป้ายอยู่ ~3 วิ แต่เครื่องช้าจับเวลาคลาดได้ จึงรอจนหายจริง (ไม่เกิน 12 วิ) */await p.waitForFunction(()=>!__ev("(document.getElementById('pick3')||{innerText:''}).innerText").trim(),null,{timeout:12000}).catch(()=>{});ok_('ป้ายหายเองหลังสักครู่',(await txt()).trim()==='',await txt());
await E("OPT.fp=0;addInv('for:shell',1)");ok_('2D ไม่ขึ้นป้ายนี้',(await txt()).trim()==='',await txt());
ok_('ดอกไม้พื้นเว้นระยะ ไม่ติดกัน',await E("(()=>{let n=0;for(let y=0;y<60;y++)for(let x=0;x<60;x++){if(!flowerAt(x,y))continue;n++;for(const [a,b] of [[1,0],[0,1],[1,1],[-1,1]])if(flowerAt(x+a,y+b))return false}return n>60&&n<300})()"));
await done(g,'pick3d')})().catch(e=>{console.error(e);process.exit(1)});
