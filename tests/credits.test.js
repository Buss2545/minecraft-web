const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM();OPT.saver=0");
ok(await E("S.festDone={songkran1:1,songkran1f:1,songkran2:1,harvest1c:1,harvest2:1,loy1:1};festSeen()")===3,'ไปงานเดิมซ้ำนับเป็นเทศกาลเดียว');
ok(await E("S.festDone={};FEST.forEach(f=>S.festDone['adm100_'+f.k]=1);festSeen()===FEST.length"),'ปุ่มแอดมิน 100% ยังนับครบทุกเทศกาล');
await E("OPT.fp=1;OPT.fp3=1;toScene('i','ending');P.x=(curInt.ex+1)*TS;P.y=9*TS");await p.waitForTimeout(800);
ok(await E("FPG.ok!==false&&!(FPG.pe||0)"),'แมพตอนจบ 3D เรนเดอร์ไม่ error');
ok(await E("F3LB.some(l=>String(l[3]).includes('ตะเกียงสุขใจ'))"),'มีตะเกียงสุขใจใน 3D');
ok(await E("rideCredits(()=>{window._cred=1})"),'เริ่มคัทซีนเครดิตได้');
for(let i=0;i<8;i++){await p.waitForTimeout(600);await E("RIDE&&RIDE.cr&&rideSkip()")}
ok(await E("!RIDE||!RIDE.cr"),'แตะเลื่อนผ่านการ์ดได้ครบ');
await p.waitForTimeout(9000);
ok(await E("window._cred===1&&!RIDE&&!EDGE_BUSY"),'รถเข้าจอดและกลับสู่เกมได้');
await done(g,'credits')})().catch(e=>{console.error(e);process.exit(1)});
