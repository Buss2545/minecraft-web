// แถบออนไลน์ไม่ล้นจอ (มือถือแคบ) แม้ชื่อเจ้าของห้องยาว
const {boot,ok,done}=require('./lib');
(async()=>{console.log('mpbar');const g=await boot(),{p,E}=g;await p.setViewportSize({width:360,height:740});await E("closeM()");
 await E(`(()=>{const t=MP._t,M=t.M;t.AUTH.user={uid:'U-h'};M.on=true;M.room='room-1';M.hostUid='U-h';M.hostName='ชื่อเจ้าของห้องที่ยาวมากๆๆๆ';M.pvpHost=false;M.rp.clear();t.buildUI();t.upd()})()`);
 await p.waitForTimeout(900);
 const r=await p.evaluate(()=>{const top=document.getElementById('mpTop'),bar=document.getElementById('mpBar'),pill=document.getElementById('mpOnline');const rect=e=>e.getBoundingClientRect();const kids=[...bar.children].map(rect);
  return {W:innerWidth,pillR:rect(pill).right,maxR:Math.max(...kids.map(k=>k.right)),txt:pill.textContent,vis:kids.every(k=>k.right<=innerWidth+1)}});
 ok(r.vis,'ปุ่มและป้ายทุกอันอยู่ในจอ (ขวาสุด '+Math.round(r.maxR)+'/'+r.W+') '+r.txt);
 ok(/ห้อง 1/.test(r.txt)&&!/room-1/.test(r.txt),'แสดง "ห้อง 1" ไม่ใช่ room-1');
 await E(`${'MP._t'}.M.on=false`);
 await done(g,'mpbar')})().catch(e=>{console.error(e);process.exit(1)});
