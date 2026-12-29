const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
const r=JSON.parse(await E(`(()=>{closeM&&closeM();toScene('w');P.x=2*TS;P.y=2*TS;S.rain=false;S.day=1;let both=0,close=0,arrived=0;
 for(let m=360;m<=840;m++){S.min=m;for(let i=0;i<10;i++)updateNPCs(.1);const a=S.npcR.khaohom,b=S.npcR.kla;
  if(m>=780&&a.moving&&!a.inside&&!b.inside&&a.dir===b.dir){both++;if(Math.hypot(a.x-b.x,a.y-b.y)<TS*.5)close++}}
 arrived=['khaohom','kla','phum'].filter(id=>S.npcR[id].loc!=='home').length;return JSON.stringify({both,close,arrived})})()`));
ok(r.both>0&&r.close===0,'ออกจากร้านพร้อมกันไม่เดินซ้อนเป็นร่างเดียว ('+r.close+'/'+r.both+')');
ok(r.arrived===3,'ยังเดินถึงที่หมายและทำตารางต่อได้');
await done(g,'npc-space')})().catch(e=>{console.error(e);process.exit(1)});
