const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.setViewportSize({width:800,height:420});
await E("closeM();paused=false;OPT.fp=1;OPT.gfx=2");
/* ท่านั่งบนเก้าอี้: เท้าไม่จมใต้พื้น ก้นอยู่ระดับที่นั่ง */
const r=JSON.parse(await E(`(()=>{const lk=lookOf(),bb=(op)=>{F3.n=0;f3person(5,5,0,lk,op);let a=9,b=-9;for(let i=0;i<F3.n;i++){const y=F3.V[i*9+1];a=Math.min(a,y);b=Math.max(b,y)}return[a,b,F3.n]};
 const o={s:bb({t:1,sit:true,seat:.365}),f:bb({t:1,sit:true}),n:bb({t:1})};F3.n=0;f3person(5,5,0,lk,{t:1});const m=F3.n;f3copy(0,m);o.copy=F3.n===2*m&&F3.V[m*9+1]===F3.V[1];F3.n=0;return JSON.stringify(o)})()`));
ok(r.s[0]>-.04,'seated feet stay on the floor '+r.s[0].toFixed(3));ok(r.f[0]<-.05,'floor sit unchanged');ok(r.s[1]>r.f[1]+.2,'seated body raised to the bench');ok(r.copy,'reflection copy duplicates the drawn person');
/* ชาวบ้านริมน้ำกำลังตกปลา: ฉากเรนเดอร์ได้ */
await E("toScene('w');window.__c=0;const __f=f3copy;f3copy=(a,b)=>{__c++;__f(a,b)}");
const at=JSON.parse(await E(`(()=>{for(let y=WY0;y<WY1;y++)for(let x=WX0;x<WX1;x++){if(ground[y]&&ground[y][x]===2&&ground[y-1]&&ground[y-1][x]===0&&ground[y-2]&&ground[y-2][x]===0){const n=NPCS[0],r=S.npcR[n.id];r.inside=null;r.x=(x+.5)*TS;r.y=(y-.4)*TS;r.moving=false;P.x=(x+.5)*TS;P.y=(y-1.8)*TS;P.fa=Math.PI/2;FPT.pit=-.35;return JSON.stringify([x,y])}}return 'null'})()`));
ok(!!at,'found a bank');await p.waitForTimeout(500);ok(await E("__c>0&&!FPG.pe"),'villager near water is reflected from the drawn model');await p.screenshot({path:'/tmp/refl.png'});
await E("toScene('i','school');closeM();P.x=6*TS;P.y=8*TS;P.fa=-1.57;FPT.pit=-.25;S.min=10*60");await p.waitForTimeout(600);ok(await E("!FPG.pe"),'school renders');await p.screenshot({path:'/tmp/sch.png'});
ok(!errs.length,'no page errors '+errs.slice(0,2));
await done(g,'sit-reflect3d')})();
