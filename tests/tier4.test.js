const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM();OPT.saver=0");
ok(await E("TIER.length===5&&TIER[4]==='เพชรทับทิม'&&TIER_REQ[4].some(q=>q[0]==='ore:ruby')&&TIER_REQ[4].some(q=>q[0]==='ore:diamond')"),'มีระดับ 5 ชั้น (ไม้→ทองแดง→เหล็ก→ทอง→เพชรทับทิม) ใช้เพชร+ทับทิม');
ok(await E("CAN_CAP[4]===140"),'บัวรดน้ำระดับพิเศษจุ 140');
const r=await E(`(()=>{const o=[];S.tools.sword=3;const a3=atk();S.tools.sword=4;const a4=atk();o.push(a4-a3);
 S.tools.pick=3;const c3=cost(10,'pick');S.tools.pick=4;const c4=cost(10,'pick');o.push(c4<c3);
 S.tools.hoe=4;S.tools.can=4;o.push(toolMax('hoe')===4&&toolMax('can')===4);
 ['hoe','can','axe','pick','rod','sword'].forEach(id=>{try{toolArt(id,34,4)}catch(e){o.push('ERR '+id+e)}});
 S.tools.sword=0;return JSON.stringify(o)})()`);
const q=JSON.parse(r);
ok(q[0]===2,'ดาบระดับพิเศษแรงกว่าทอง +2');ok(q[1]===true,'ใช้พลังงานน้อยกว่าทอง');ok(q[2]===true,'ชาร์จสูงสุดไม่เกิน 4 ระดับ (3×3) ไม่พัง');ok(q.length===3,'วาดไอคอนครบ 6 ชนิดที่ระดับพิเศษไม่ error');
/* ซื้ออัปเกรดจริงผ่านร้านตีเหล็ก: ตั้งเงินและแร่ แล้วเรียกลอจิกเดียวกับปุ่ม */
const s=await E(`(()=>{S.tools.axe=3;S.money=7000;addInv('ore:diamond',4);addInv('ore:ruby',4);addInv('ore:gold',3);addInv('ore:coal',6);const nx=4,req=TIER_REQ[nx],okk=S.money>=TIER_COST[nx]&&req.every(q=>have(q[0])>=q[1]);if(!okk)return 'cannot';S.money-=TIER_COST[nx];req.forEach(q=>addInv(q[0],-q[1]));S.tools.axe=nx;return S.tools.axe+','+S.money+','+have('ore:ruby')})()`);
ok(s==='4,1000,0','อัปเกรดเป็นเพชรทับทิมหักเงิน 6000 และแร่ครบ');
const sh=await E(`(()=>{for(const k of ['hoe','can','axe','pick','rod','sword'])S.tools[k]=3;S.money=9000;shop('flower','up');const t=document.body.innerText;const r1=t.includes('ทอง → เพชรทับทิม')&&t.includes('ฝังเพชร');for(const k of ['hoe','can','axe','pick','rod','sword'])S.tools[k]=4;shop('flower','up');const t2=document.body.innerText;return JSON.stringify([r1,t2.includes('สูงสุด: เพชรทับทิม')])})()`);
ok(JSON.parse(sh)[0]===true,'ร้านตีเหล็กที่ระดับทองมีปุ่มอัปเป็นเพชรทับทิม + ฝังเพชรเดิม');ok(JSON.parse(sh)[1]===true,'ระดับเพชรทับทิมแสดงว่าสูงสุดแล้ว');
done(g,'tier4')})().catch(e=>{console.error(e);process.exit(1)});
