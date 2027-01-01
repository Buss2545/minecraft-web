const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");const w=(t=700)=>p.waitForTimeout(t);
 const miss=await E("[...Object.values(NPC),...SK,...HTR,YS].map(n=>n.id).filter(id=>!CHATQ[id]).join()");
 ok(!miss,'ทุกตัวละครมีคำถามชวนคุย '+miss);
 ok(await E("Object.entries(CHATQ).every(([id,L])=>L.length===2&&L.every(q=>q.length===4&&q.slice(1).every(o=>o.length===2&&o[0]&&o[1])))"),'คนละ 2 คำถาม ข้อละ 3 คำตอบ');
 const skip=async()=>{for(let i=0;i<14;i++){if(await E("!M.querySelector('.dlg:not(.chatq)')"))break;await E("M.querySelector('.dlg').click()");await w(60)}await w(500)};
 /* คุยผ่านเมนูจริงของตัวละครแต่ละกลุ่ม */
 const run=async(label,open,id)=>{await E("closeM();S.day++;CHATQ_P=1;"+open);await w();
  await p.locator('#modal button',{hasText:'คุย'}).first().click();await w(300);await skip();
  const has=await E("!!M.querySelector('.chatq')");ok(has,label+': คุยจบแล้วมีตัวเลือกให้ตอบ');if(!has)return;
  ok(await p.locator('.chatq button').count()===3,label+': มี 3 ตัวเลือก');
  if(process.env.SHOT&&id==='chai'){await p.setViewportSize({width:360,height:760});await w();await p.screenshot({path:process.env.SHOT+'/chatq.png'});await p.setViewportSize({width:660,height:500})}
  const pts=()=>E(id==='yaisee'?"ysD().pts":"S.npc['"+id+"'].pts");const a=await pts();
  await p.locator('.chatq button[data-pts="10"]').click();await w(300);ok(await pts()>a,label+': เลือกแล้วความสนิทเพิ่ม');
  ok(await E("!!M.querySelector('.dlg:not(.chatq)')"),label+': ตัวละครตอบกลับ');await skip();ok(await E("!M.querySelector('.chatq')"),label+': ตอบแล้วจบ ไม่ถามซ้ำ');};
 await run('ลุงชัย',"npcMenu(NPC.chai)",'chai');
 await run('น้ำฝน',"S.npc.namfon.ev4=S.npc.namfon.ev8=true;npcMenu(NPC.namfon)",'namfon');
 await run('น้องกล้วย',"skMenu(SK.find(k=>k.id==='kluay'))",'kluay');
 await run('ชาวเมือง',"htSt(HTR_BY.ht1).met=1;htMenu(HTR_BY.ht1)",'ht1');
 /* วันเดียวกันไม่ถามอีก */
 await E("closeM();npcMenu(NPC.chai);S.askq.chai={d:S.day,i:1}");await w();await p.locator('#modal button',{hasText:'คุย'}).first().click();await w(300);await skip();
 ok(await E("!M.querySelector('.chatq')"),'ถามได้วันละครั้งต่อคน');
 await done(g,'chat-ask')})().catch(e=>{console.error(e);process.exit(1)});
