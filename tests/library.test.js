const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 // วันจันทร์ 10:00 ธีร์ต้องอยู่ในห้องสมุด
 const r=JSON.parse(await E(`(()=>{let d=1;while(true){S.day=d;if(dow()===1&&!festToday())break;d++;if(d>60)return 'x'}
  S.min=0;P.x=TS;P.y=TS;let seen=0,leave=0;for(let i=0;i<9000;i++){S.min+=.1;updateNPCs(.1);const h=S.min/60,rr=S.npcR.thee;if(h>=9.6&&h<11.8&&rr.inside==='library')seen++;if(h>=13.2&&h<14&&rr.inside==='library')leave++}
  const st=S.npcR.thee.inside;
  return JSON.stringify({seen,leave,bid:!!BID.library,nl:thLib(NPC.thee||NPCS.find(n=>n.id==='thee'),'school')})})()`));
 ok(r.seen>50,'จันทร์ 9:36–11:48 ธีร์อยู่ในห้องสมุด ('+r.seen+')');
 ok(r.leave===0,'บ่ายออกจากห้องสมุดแล้ว');
 ok(r.nl==='in:school','จ–ศ ใช้ in:school');
 // เข้าห้องสมุดได้ + ออกกลับโรงเรียน
 const t=JSON.parse(await E(`(()=>{S.min=10*60;toScene('i','library');const a=curInt.id;const n=NPCS.some(q=>S.npcR[q.id].inside==='library');leaveInt();return JSON.stringify({a,b:curInt.id,n})})()`));
 ok(t.a==='library'&&t.b==='school','เข้า/ออกห้องสมุดได้');
 await done(g,'library')})().catch(e=>{console.error(e);process.exit(1)});
