// ท่าของเพื่อน (multiplayer) ในมุมมอง 3D: กิน • อีโมต • นอนในบ้านเรา
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E(`OPT.fp=1;OPT.fp3=1;S.pet=null;toScene('i','player')`);
await p.waitForTimeout(400);
await E(`(()=>{const t=MP._t,M=t.M;M.on=true;M.room='r';M.rp.clear();const mk=(id,o)=>M.rp.set(id,Object.assign({id,uid:id,name:id,look:t.cleanLook({}),sc:'i:player:'+M.id,dir:'d',va:0,vp:0,tool:'hand',hide:true,swn:0,tx:o.x,ty:o.y},o));
 mk('a',{x:5.4*TS,y:6.1*TS,eatAt:performance.now(),eatIc:'🍌'});mk('b',{x:6.8*TS,y:6.1*TS,emK:'cheer',emAt:performance.now()});mk('z',{x:6*TS,y:6*TS,zz:1})})()`);
ok(await E("MP.rem3d().length")===3,'3D เห็นเพื่อนครบ รวมคนที่นอนอยู่');
ok(await E("!!MP.sleepSpot(curInt,'z')"),'มีจุดนอนในบ้านเรา');
ok(await E("(()=>{FPG.pe=0;const n=F3.n,labs=[];f3remotes(1,labs,6,7.8);F3.n=n;return !FPG.pe&&labs.some(l=>l[3]==='z Zzz')&&labs.length===3})()"),'วาดท่ากิน/เชียร์/นอนได้โดยไม่ผิดพลาด');
ok(await E("f3emAct({emK:'cheer',emAt:performance.now()},performance.now()).al>2"),'เชียร์ = ชูแขน');
await E(`(()=>{toScene('w');const M=MP._t.M;M.rp.clear();M.rp.set('b',{id:'b',uid:'b',name:'b',look:MP._t.cleanLook({}),sc:'w',dir:'r',va:0,vp:0,tool:'hand',hide:true,swn:0,x:P.x,y:P.y-64,tx:P.x,ty:P.y-64,bk:1,bm:1,pe:2})})()`);
ok(await E("(()=>{const r=MP.rem3d()[0];return !!r&&r.bk===1&&r.bm===1&&!!r.pet&&r.pet.t==='cat'})()"),'ส่งข้อมูลรถ+สัตว์เลี้ยงของเพื่อนให้ 3D');
ok(await E("(()=>{FPG.pe=0;const n=F3.n;f3remotes(1,[],P.x/TS,P.y/TS);const more=F3.n>n;F3.n=n;return more&&!FPG.pe})()"),'วาดรถ+คนขี่+แมวได้โดยไม่ผิดพลาด');
await done(g,'friend-pose3d')})();
