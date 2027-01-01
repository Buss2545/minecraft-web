/* คำพูดตอนเป็นแฟน/แต่งงาน และกันมอบช่อดอกไม้ซ้ำ */
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
ok(await E("NPCS.concat(SK).filter(n=>n.rom).every(n=>LOVETALK[n.id]&&LOVETALK[n.id].d.length>=5&&LOVETALK[n.id].w.length>=5)"),'คนที่จีบได้ทุกคนมีคำพูดแฟนและคู่ชีวิต');
const btn="[...((modalEl()&&modalEl().querySelectorAll('button'))||[])].find(b=>b.textContent.includes('ขอเป็นแฟน'))";
await E("S.npc.mali.pts=800;addInv('bouquet',3);npcMenu(NPC.mali)");await p.waitForTimeout(400);
await E(`window._b=${btn};_b.click()`);await p.waitForTimeout(500);
ok(await E("S.dating==='mali'&&S.inv.bouquet===2"),'มอบครั้งแรกเป็นแฟน เสียช่อเดียว');
for(let i=0;i<10&&await E('!!CS.on');i++){await E('CS.skp()');await p.waitForTimeout(800)}
ok(await E(`!(${btn})`),'จบฉากแล้วไม่มีปุ่มค้าง');
await E("_b.click();confess(NPC.mali)");await p.waitForTimeout(500);
ok(await E("S.inv.bouquet===2&&!CS.on"),'กดซ้ำไม่เสียช่อและไม่เล่นฉากอีก');
const say=async()=>{await E("closeM();window._s=[];S.npc.mali.ordSaid=S.day;/* กันใบสั่งของแบบสุ่มแทรกคำพูด */if(!window._say){window._say=say;say=(n,L,f)=>{window._s=L.slice();}}ordTalk(NPC.mali)");return E("JSON.stringify(window._s)")};
await E("S.npc.mali.ev4=S.npc.mali.ev8=true;S.npc.mali.said=S.npc.mali.said2=0;S.ill=null");
let t=JSON.parse(await say());ok(await E(`LOVETALK.mali.d.includes(${JSON.stringify(t[0])})`),'เป็นแฟน: คุยครั้งแรกของวันได้คำพูดแฟน');
await E("S.dating=null;S.spouse='mali';S.npc.mali.said=S.npc.mali.said2=0");
t=JSON.parse(await say());ok(await E(`LOVETALK.mali.w.includes(${JSON.stringify(t[0])})`),'แต่งงานแล้ว: คุยครั้งแรกได้คำพูดคู่ชีวิต');
await E("addInv('ring',1);propose(NPC.mali)");ok(await E("S.inv.ring===1&&!S.engaged"),'แต่งแล้วขอแต่งซ้ำไม่ได้ แหวนไม่หาย');
ok(g.errs.length===0,'ไม่มี error ในหน้าเกม');
done(g,'love-talk')})();
