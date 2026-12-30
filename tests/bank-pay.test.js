/* เงินสดไม่พอ → โอนจ่ายจากบัญชี • ปิดได้ • ถือมือถือตอนเปิดโทรศัพท์ */
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM&&closeM()");
ok(await E("(()=>{S.money=30;const b=bankGet();b.bal=1000;b.auto=1;return funds()===1030&&(spend(100),S.money===0&&bankGet().bal===930)})()"),'เงินสดไม่พอ ดึงจากบัญชีเฉพาะส่วนที่ขาด');
ok(await E("(()=>{S.money=500;const b=bankGet();b.bal=1000;spend(100);return S.money===400&&bankGet().bal===1000})()"),'เงินสดพอ ไม่แตะบัญชี');
ok(await E("(()=>{S.money=30;const b=bankGet();b.bal=1000;b.auto=0;return funds()===30})()"),'ปิดโอนจ่ายแล้วใช้ได้เฉพาะเงินสด');
ok(await E("normState(JSON.parse(JSON.stringify(S))).bank.auto===0"),'การตั้งค่าอยู่หลังโหลดเซฟ');
await E("S.money=0;const b=bankGet();b.bal=50000;b.auto=1;S.bagLv=0;0");
ok(await E("(()=>{const src=[buyBag.toString()].join('');return src.includes('funds()')})()"),'ร้านค้าเช็กยอดรวมกับบัญชี');
await E("S.inv.phone=1;phoneApp()");await p.waitForTimeout(700);
ok(await E("phHeld()&&f3selfPhone().tool.id==='phone'"),'เปิดโทรศัพท์แล้วตัวละครถือมือถือ');
if(process.env.SHOT){await p.screenshot({path:process.env.SHOT+'0.png'});await E("OPT.fp=1");await p.waitForTimeout(2500);await p.screenshot({path:process.env.SHOT+'1.png'});await E("OPT.fp=0")}
await E("phClose()");await p.waitForTimeout(600);
ok(await E("!phHeld()&&!f3selfPhone().tool"),'ปิดโทรศัพท์แล้ววางมือ');
ok(g.errs.length===0,'ไม่มี error ในหน้าเกม');
done(g,'bank-pay')})();
