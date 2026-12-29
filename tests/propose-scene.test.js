const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM()");
ok(await E("botColor({g:'m',pants:'#123456',pl:1})")==='#123456','สีขาตอนคุกเข่าตรงกับกางเกง');
await E("playScene(proposeScene(NPC.namfon),()=>{window._pd=1})");
for(let i=0;i<30&&!await E("window._pd||0");i++){await p.waitForTimeout(400);await E("CS.adv&&CS.adv()")}
ok(await E("window._pd===1&&!CS.on"),'เล่นครบทุกช็อตแล้วกลับเข้าเกม');
await E("S.npc.namfon.pts=800;S.engaged=null;addInv('ring',1);propose(NPC.namfon)");
await p.waitForTimeout(800);
ok(await E("CS.on&&S.engaged==='namfon'&&S.wedDay===S.day+2"),'ขอแต่งงานจริงแล้วเข้าคัตซีน นัดงานแต่งอีก 2 วัน');
await done(g,'propose-scene')})().catch(e=>{console.error(e);process.exit(1)});
