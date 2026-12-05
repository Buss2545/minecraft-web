const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
 await E("(()=>{for(let y=24;y<34;y++)for(let x=9;x<20;x++){if([-2,-1,0,1,2].every(d=>!isSolid(x,y+d)&&inFarm(x,y+d))){S.placed[x+','+y]='scarecrow';window._hp={x,y,dx:0,dy:1};return}}})()");
 const hp=await E("window._hp");console.log('  fence',JSON.stringify(hp));ok(!!hp,'หารั้วที่ข้ามได้เจอ');
 const dirOf=h=>h.dy===1?'d':h.dy===-1?'u':h.dx===1?'r':'l';
 const run=jump=>E(`(()=>{const h=window._hp;P.x=(h.x+.5-h.dx*.82)*TS;P.y=(h.y+.5-h.dy*.82)*TS+4;P.dir='${dirOf(hp)}';JMP.z=0;JMP.vz=0;P.sw=null;if(${jump})doJump();for(let i=0;i<70;i++){jumpTick(.016);tryMove(h.dx*2.2,h.dy*2.2)}const pr=(P.x/TS-h.x-.5)*h.dx+(P.y/TS-h.y-.5)*h.dy;return[pr,JMP.z]})()`);
 let r=await run(0);ok(r[0]<-.4,'ไม่กระโดด = รั้วกั้นเหมือนเดิม (pr='+r[0].toFixed(2)+')');
 await E("IM='kbd'");r=await run(1);ok(r[0]>.45&&await E("free0(P.x,P.y)"),'กระโดดข้ามรั้วได้และลงพื้นที่ว่าง (pr='+r[0].toFixed(2)+')');
 await E("IM='touch'");r=await run(1);ok(r[0]<-.4,'จอสัมผัสไม่ข้ามรั้ว (pr='+r[0].toFixed(2)+')');
 await E("IM='kbd'");
 // ข้ามต้นไม้/ตึกไม่ได้
 const tr=await E("(()=>{const k=Object.keys(TR).find(k=>!S.stump[k]);if(!k)return 1;const [x,y]=k.split(',').map(Number);P.x=(x+.5)*TS;P.y=(y-.4)*TS;P.dir='d';JMP.z=0;P.sw=null;doJump();for(let i=0;i<70;i++){jumpTick(.016);tryMove(0,2.2)}return P.y/TS<y+1?1:0})()");ok(tr===1,'ต้นไม้ยังกั้น');
 // หว่านเมล็ด
 await E("S.tools=S.tools||{};S.seedSel=Object.keys(CROPS).find(k=>CROPS[k].s.includes(season()));S.inv['seed:'+S.seedSel]=20;S.hotbar=TOOLS.findIndex(t=>t.id==='seed');S.placeSel=null");
 await E("(()=>{const t0=Math.floor(15), y0=24;for(let y=y0;y<y0+3;y++)for(let x=12;x<=18;x++){S.soil[x+','+y]={w:false,c:null,td:S.day}};P.x=15.5*TS;P.y=23.9*TS;P.dir='d';P.sw=null;paused=false;updTools()})()");
 if(0)console.log(await E("JSON.stringify({sp:spTool(),sc:scene,st:started,fi:S.fishing,hb:TOOLS[S.hotbar].id,sel:S.seedSel,n:S.inv['seed:'+S.seedSel],ps:S.placeSel})"));ok(await E("(()=>{S.hotbar=TOOLS.findIndex(t=>t.id==='seed');return spTool()==='seed'})()"),'ถือถุงเมล็ด = มีสกิลพิเศษหว่านเมล็ด');
 await E("S.hotbar=TOOLS.findIndex(t=>t.id==='seed');pressSp()");await p.waitForTimeout(1200);
 const planted=await E("Object.values(S.soil).filter(q=>q.c).length");console.log('  planted',planted);
 ok(planted>=9&&planted<=15,'หว่านทั่ว 3×5 (ปลูก '+planted+' ช่อง)');
 ok(await E("S.inv['seed:'+S.seedSel]")===20-planted,'หักเมล็ดตามจำนวนที่ปลูก');
 // กดปกติยังปลูกทีละช่อง
 await E("Object.values(S.soil).forEach(q=>q.c=null);S.inv['seed:'+S.seedSel]=20;P.sw=null;P.x=15.5*TS;P.y=23.9*TS;P.dir='d';P.swFire=false;S.hotbar=TOOLS.findIndex(t=>t.id==='seed');act()");await p.waitForTimeout(1000);
 ok(await E("Object.values(S.soil).filter(q=>q.c).length")===1,'กดปกติปลูกทีละช่อง');
 await done(g,'hop-seed')})().catch(e=>{console.error(e);process.exit(1)});
