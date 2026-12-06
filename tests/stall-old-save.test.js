const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM()");
 /* เซฟเก่า: มีค่าบาลานซ์แค่ชุดเก่า ไม่มี stMax/stPat/stGap */
 await E("(()=>{S.bal={fest:100,stMk:115,mlkVh:7,monNew:40};addInv('egg',4);S.min=10*60;toScene('i','city');P.x=(STL.x+STL.w/2)*TS;P.y=14.2*TS;const st=stallSt();Object.keys(S.inv).filter(k=>S.inv[k]>0&&stallBase(k)>0).forEach(k=>st.sh[k]=1);st.open=true;STC.length=0})()");
 const b=JSON.parse(await E("JSON.stringify([bal().stMax,bal().stPat,bal().stGap,stallGap()])"));
 ok(b[0]===3&&b[1]===4&&b[2]===100&&Number.isFinite(b[3]),'เซฟเก่าได้ค่าแผงเริ่มต้นครบ ('+b.join(',')+')');
 let n=0;for(let i=0;i<80&&n<1;i++){await p.waitForTimeout(250);n=await E("STC.length")}
 ok(n>=1,'ลูกค้าเดินมาที่แผงตามปกติ');
 await E("STC.length=0;_stNext=0");
 for(let i=0;i<200&&await E("STC.length")<1;i++)await p.waitForTimeout(100);
 ok(await E("Number.isFinite(_stNext)"),'ตัวนับลูกค้าคนถัดไปไม่เป็น NaN');
 await done(g,'stall-old-save')})().catch(e=>{console.error(e);process.exit(1)});
