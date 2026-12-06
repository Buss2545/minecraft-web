const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await p.setViewportSize({width:390,height:800});await E("closeM()");
 await E("(()=>{const t=strGet();t.xo='seven';t.xs=1;t.xt=1})()");
 ok(await E("osId()")==='seven','คอมเราใช้วินโดวส์ของเรา');
 await E("shopPc=1");ok(await E("osId()")==='eleven','คอมร้านเป็นเครื่องคนละเครื่อง ใช้วินโดวส์ของร้าน');
 await E("shopPc=0");ok(await E("osId()")==='seven','ออกจากร้านแล้ววินโดวส์ของเรากลับมาเหมือนเดิม');
 await E("(()=>{const t=strGet();t.net=3;t.nd=S.day+9;cpPwr=1;cpSlp=0;cpTab='';cpMin=true;cpStart=0;cpOpen=[];computerMenu()})()");
 ok(await E("M.querySelector('.pcwin').className.includes('os-seven')"),'หน้าจอคอมเรายังเป็น Windows 7');
 await done(g,'shop-os')})().catch(e=>{console.error(e);process.exit(1)});
