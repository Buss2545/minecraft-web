const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
 const miss=JSON.parse(await E(`JSON.stringify(['alms_kla','alms_thee','alms_tonkla','wpq','street'].concat(NPCS.map(n=>'fx_'+n.id)).filter(l=>!NAG[l]))`));
 ok(miss.length===0,'ทุกจุดยืนของ NPC มีท่า '+miss.join(','));
 await E(`(()=>{S.day=16;S.min=0;P.x=TS;P.y=TS;for(let i=0;i<9000;i++){S.min+=.1;updateNPCs(.1)}})()`);
 const bad=await E(`NPCS.filter(n=>{const r=S.npcR[n.id];return r&&!r.inside&&pxSolid(r.x,r.y)}).length`);
 ok(+bad===0,'ไม่มี NPC ยืนในช่องตัน');
 await done(g,'npc-anim')})().catch(e=>{console.error(e);process.exit(1)});
