const {boot,done,ok}=require('./lib');
const ok_=(msg,c,x)=>ok(c,msg+(c||x===undefined?'':' → '+x)); // ok() ของ lib รับ (เงื่อนไข, ข้อความ)
(async()=>{const g=await boot(),{E}=g;
await E("closeM&&closeM();OPT.fp=1;OPT.fp3=1;OPT.saver=0");
const r=await E(`(()=>{toScene('w');S.day=7;S.min=15*60+40;S.rain=0;
 ['khaohom','tonkla','chai'].forEach(id=>{const n=NPCS.find(x=>x.id===id),r=S.npcR[id],l=nextLoc(n),sp=standSpot(l,n);r.inside=null;r.loc=l;r.x=sp.fx;r.y=sp.fy;r.at=true;r.moving=false});
 const r0=S.npcR.tonkla;P.x=r0.x+TS*.5;P.y=r0.y+TS*3.2;P.fa=-Math.PI/2;dirty=1;return 1})()`);
await new Promise(r=>setTimeout(r,1200));
ok_('3D seat render no page error',(await E("FPG.pe||0"))===0);
done(g,'seat3d')})().catch(e=>{console.error(e);process.exit(1)});
