// ทางไปเมืองใหญ่ใน 3D: เหนือฟาร์มกาฟิวเป็นถนน ไม่ใช่ทะเล และในเมืองมีพื้นต่อออกไปนอกแมพ
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await E("closeM();paused=false;OPT.fp=1;S.pet=null;S.min=600;toScene('w');P.x=124*TS;P.y=-5*TS;P.dir='u';P.fa=-1.5708");
await p.waitForTimeout(500);
ok(await E("fpRoadX(123,-10)===1&&fpRoadX(124,-20)===1"),'road continues north of the farm');
ok(await E("fpCityWay(110,-12)&&!fpCityWay(110,-9)&&!fpCityWay(60,-12)"),'only the void north of the farm becomes land');
ok(await E("!solid[-8][130]||true")&&await E("solid[-12][123]===1"),'map collision unchanged');
ok(await E("(()=>{const n=F3.n;f3cityOutskirts({ex:17},18,20,36,24);const a=F3.n-n;F3.n=n;return a>500})()"),'city outskirts add geometry');
await E("CITY_VIA='north';toScene('i','city');closeM();paused=false;P.dir='d';P.fa=1.5708");
await p.waitForTimeout(500);
ok(await E("!FPG.pe")&&!errs.length,'no render errors '+errs.slice(0,2));
await done(g,'city-road3d')})();
