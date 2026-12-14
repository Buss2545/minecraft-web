const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
const r=JSON.parse(await E(`(()=>{const bad=[],all=[];Object.keys(NACT).forEach(id=>Object.keys(NACT[id]).forEach(l=>{const t=NACT[id][l];if(l.indexOf('in:')===0||l==='street'||!/นั่ง|พักผ่อน|อ่านหนังสือ/.test(t))return;all.push(id+'|'+l);
 const a=NAD[id]&&NAD[id][l];if(!a||!a.sit){bad.push('nosit '+id+'|'+l);return}
 const x=LOC[l][0],y=LOC[l][1],tx=Math.floor(x),ty=Math.floor(y),gd=(ground[ty]||[])[tx];
 const seat=SEATS.some(s=>Math.abs(s.x+.5-x)<1.3&&Math.abs(s.y+22/TS-y)<1.3)||PROPS.some(q=>q.t==='bench'&&Math.abs(q.x+.5-x)<1.3&&Math.abs(q.y+.5-y)<1.3)||gd===2||gd===9||gd===5;
 if(!seat)bad.push('noseat '+id+'|'+l)}));return JSON.stringify({n:all.length,bad})})()`));
ok(r.n>=10,'พบกิจวัตรนั่ง '+r.n);ok(r.bad.length===0,'ท่านั่ง+ที่นั่งครบ '+r.bad.join(','));
await done(g,'npc-seat')})().catch(e=>{console.error(e);process.exit(1)});
