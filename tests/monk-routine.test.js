// พระกวาดลานใน 3D ถือไม้กวาด • ผู้หญิง (NPC/ผู้เล่น) ไม่อยู่ชิดพระระหว่างทำกิจวัตร
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setViewportSize({width:800,height:420});
await E("closeM();paused=false;OPT.fp=1;S.pet=null;S.rain=false;S.day=2;S.min=10*60+5;S.gender='f';toScene('w')");
await E("SK.forEach(k=>{if(k.id==='suk'){k.r.inside=null;k.r.x=k.sweep[0]*TS;k.r.y=k.sweep[1]*TS;k.r.loc='sweep';k.r.sw=1;k.r.st=0;k.lag=0}})");
await E("const k=SK.find(q=>q.id==='suk');P.x=k.r.x+.2*TS;P.y=k.r.y+2.1*TS;P.dir='u';P.fa=-1.63;FPT.pit=-.3");
await p.waitForTimeout(1500);await E("closeM()");await p.screenshot({path:'/tmp/monk.png'});
ok(await E("(()=>{const k=SK.find(q=>q.id==='suk');return k.r.loc==='sweep'&&!!k.r.sw&&k.r.moving})()"),'monk is sweeping while moving');
ok(await E("(()=>{let got=null;const o=f3npcAct;f3npcAct=(A,t,r)=>{const k=SK.find(q=>q.id==='suk');if(r&&r.id==='mk3'&&A&&A.k==='msweep')got=A.k;return o(A,t,r)};fpRender3D();f3npcAct=o;return got==='msweep'})()"),'3D gives the sweeping monk the broom pose');
ok(await E("(()=>{const k=SK.find(q=>q.id==='suk'),r={x:k.r.x+6,y:k.r.y,inside:null};for(let i=0;i<120;i++)femYield([r],[true],.033);return Math.hypot(r.x-k.r.x,r.y-k.r.y)>=MONK_NEAR-2})()"),'a standing woman steps away from the monk');
ok(await E("(()=>{const k=SK.find(q=>q.id==='suk'),r={x:k.r.x+6,y:k.r.y,inside:null};femYield([r],[false],.5);const a=r.x;r.x=k.r.x+TS*.9;r.loc='alms_1';femYield([r],[true],.5);return a===k.r.x+6&&r.x===k.r.x+TS*.9})()"),'men and alms offering are not moved');
ok(await E("(()=>{const k=SK.find(q=>q.id==='suk');P.x=k.r.x+8;P.y=k.r.y;monkPush();return Math.hypot(P.x-k.r.x,P.y-k.r.y)>=MONK_NEAR-2})()"),'female player is moved away');
ok(await E("!FPG.pe")&&!errs.length,'no render errors '+errs.slice(0,2));
await done(g,'monk-routine')})();
