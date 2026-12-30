const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM()");
ok(await E("botColor({g:'m',pants:'#123456',pl:1})")==='#123456','สีขาตอนคุกเข่าตรงกับกางเกง');
const play=async sc=>{await E(`window._pd=0;playScene(${sc},()=>{window._pd=1})`);for(let i=0;i<70&&!await E("window._pd");i++){await p.waitForTimeout(400);await E("CS.adv&&CS.adv()")}const r=await E("window._pd===1");await p.waitForTimeout(900);await E("CS.on&&CS.skp&&CS.skp()");await p.waitForTimeout(900);return r};
ok(await play('proposeScene(NPC.namfon)'),'ฉากขอแต่งงานเล่นครบทุกช็อตแล้วกลับเข้าเกม');
ok(await play('confessScene(NPC.namfon)'),'ฉากสารภาพรักเล่นครบทุกช็อตแล้วกลับเข้าเกม');
ok(await play('(()=>{let s;const P0=playScene;playScene=x=>{s=x};weddingScene(NPC.namfon,true);playScene=P0;return s})()'),'ฉากงานแต่งเล่นครบทุกช็อตแล้วกลับเข้าเกม');
ok(await play('(()=>{let s;const P0=playScene;playScene=x=>{s=x};S.spouse="namfon";S.kid=null;S.kidWait=0;S.wedDay=S.day-10;S.npc.namfon.pts=800;kidNpc(NPC.namfon);playScene=P0;S.spouse=null;return s})()'),'ฉากพร้อมมีลูกเล่นครบทุกช็อตแล้วกลับเข้าเกม');
const hs=JSON.parse(await E(`(()=>{let bad=[],n_=0,acted=0;NPCS.concat(SK).forEach(n=>[3,5,7,10].forEach(lv=>{if(!heartData(n,lv))return;const sc=heartScene(n,lv);n_++;const A=sc.steps.map(s=>s.act[n.id]);if(A.some(a=>Object.keys(a).length))acted++;if(n.t==='monk'&&sc.steps.some(s=>s.act[n.id].hands||s.act[n.id].gift||s.act.player.hands))bad.push(n.id+lv)}));return JSON.stringify({bad,n_,acted})})()`));
ok(hs.bad.length===0,'ฉากหัวใจของพระไม่มีการแตะตัวหรือยื่นของถึงมือ');
ok(hs.acted>hs.n_*.7,'ฉากหัวใจส่วนใหญ่มีท่าทาง ('+hs.acted+'/'+hs.n_+')');
for(let i=0;i<8&&await E('!!CS.on');i++){await E('CS.skp()');await p.waitForTimeout(900)}
ok(await play('heartScene(NPC.mali,10)'),'ฉากหัวใจเล่นครบแล้วกลับเข้าเกม');
await E("S.npc.namfon.pts=800;S.engaged=null;addInv('ring',1);propose(NPC.namfon)");
await p.waitForTimeout(800);
ok(await E("CS.on&&S.engaged==='namfon'&&S.wedDay===S.day+2"),'ขอแต่งงานจริงแล้วเข้าคัตซีน นัดงานแต่งอีก 2 วัน');
await done(g,'propose-scene')})().catch(e=>{console.error(e);process.exit(1)});
