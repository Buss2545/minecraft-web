const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
const r=JSON.parse(await E(`(()=>{const out={miss:[],small:[],dup:[],rep:0,uniq:0,hv:0};
 const ids=[].concat(NPCS.map(n=>n.id),SK.map(k=>k.id),HTR.map(n=>n.id),CTW.concat(CTS).map(n=>n.id));
 const all=new Set(),ss=new Set();
 ids.forEach(id=>{for(let s=0;s<3;s++){const a=(SEAX[id]||[])[s];if(!a||a.length<2)out.miss.push(id+':'+s);else a.forEach(l=>{if(all.has(l))out.dup.push(l);all.add(l)})}});
 [0,1,2].forEach(s=>{if(SEAG[s].length<5)out.small.push(s)});
 /* พูดซ้ำวันเดียวกัน 12 ครั้ง ต้องได้บทไม่ซ้ำกันหลายแบบ */
 const n=NPC.tonkla,st=S.npc[n.id];st.said2=S.day;const seen=new Set();for(let i=0;i<12;i++){seen.add(repTalk(n,st).join('|'))}out.uniq=seen.size;
 /* ฤดูกาลต่างกันได้บทต่างกัน */
 const o=[],d0=S.day,b=d0-((dayN()-1)%(SL*3));[0,1,2].forEach(s=>{S.day=b+s*SL;o.push(seaPool('namfon')[0])});S.day=d0;out.hv=new Set(o).size;
 return JSON.stringify(out)})()`));
ok(r.miss.length===0,'ทุกตัวมีบทครบ 3 ฤดู ขาด '+r.miss.join(','));
ok(r.dup.length===0,'ไม่มีบทซ้ำข้ามตัวละคร '+r.dup.slice(0,2).join('/'));
ok(r.small.length===0,'บทกลางครบ');
ok(r.uniq>=9,'คุยซ้ำวันเดียวกัน 12 ครั้ง ได้ '+r.uniq+' แบบ');
ok(r.hv===3,'3 ฤดูได้บทต่างกัน');
await done(g,'npc-season')})().catch(e=>{console.error(e);process.exit(1)});
