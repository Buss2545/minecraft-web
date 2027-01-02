// เกมซอมบี้: แมพกว้าง ไม่มีจุดตัน • ระดับความยาก • ของเติมตามเวลา • ซอมบี้มองไม่ทะลุหน้าต่าง
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{ok,done,ROOT}=require('./lib');
const HTML=fs.readFileSync(path.join(ROOT,'public/zombie/index.html'),'utf8');
(async()=>{
 const b=await chromium.launch(),errs=[];const p=await b.newPage({viewport:{width:900,height:600}});p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept());
 await p.route(/fonts\./,r=>r.fulfill({body:''}));await p.route('https://x.test/**',r=>new URL(r.request().url()).pathname==='/zombie/'?r.fulfill({contentType:'text/html; charset=utf-8',body:HTML}):r.fulfill({body:''}));
 const E=s=>p.evaluate(s),w=t=>p.waitForTimeout(t);
 await p.goto('https://x.test/zombie/');
 ok(await E(`(()=>{buildMap();const pass=(x,y)=>T(x,y)==='D'||!SOLID.has(T(x,y)),seen=new Set(['6,7']),q=[[6,7]],D=[[1,0],[-1,0],[0,1],[0,-1]];while(q.length){const [x,y]=q.shift();for(const [a,b] of D){const k=(x+a)+','+(y+b);if(!seen.has(k)&&pass(x+a,y+b)){seen.add(k);q.push([x+a,y+b])}}}
  for(let y=0;y<NH;y++)for(let x=0;x<NW;x++){const c=T(x,y);if(c==='f'&&!seen.has(x+','+y))return false;if('ckCSB'.includes(c)&&!D.some(([a,b])=>seen.has((x+a)+','+(y+b))))return false;if(c==='D'&&D.filter(([a,b])=>pass(x+a,y+b)).length<2)return false}return true})()`),'ทุกห้อง ตู้ และประตูเดินถึง');
 ok(await E("NW>=100&&BLD.length>=19"),'แมพกว้างและมีตึกเพิ่ม');
 await p.click('#diff [data-lv="0"]');await p.click('#bNew');await E("close()");const easy=await E("[W.diff,Z.length]");
 ok(easy[0]===0&&easy[1]<=18,'ง่าย: ซอมบี้น้อย '+easy);
 ok(await E("DIFF[0].night<DIFF[1].night&&DIFF[1].night<DIFF[2].night&&DIFF[2].night<=64"),'สามระดับ ซอมบี้ไม่ล้น');
 /* มองผ่านหน้าต่าง/กำแพง */
 ok(await E("!los(6.5,9.5,6.5,12.5)"),'หน้าต่างปิดมองไม่ทะลุ');
 await E("doorOf(6,11).o=1");ok(await E("los(6.5,9.5,6.5,12.5)"),'หน้าต่างเปิดมองเห็นกัน');await E("doorOf(6,11).o=0");
 await E("Z=[];P.x=6.5;P.y=10.4;spawnZombie({x:6.5,y:12.45});Z[0].st=0;Z[0].tx=6.5;Z[0].ty=12.45");await w(1200);ok(await E("Z[0].st!==2&&P.hp===100"),'ซอมบี้ข้างนอกไม่เห็นเรา');
 /* เติมของ */
 await E("Z=[];window.ci=CONT.findIndex(c=>c.x===7&&c.y===5);act({t:'take',c:ci,k:W.loot[ci][0]});W.loot[ci]=[]");ok(await E("W.rt[ci]===nowMin()+720||Math.abs(W.rt[ci]-nowMin()-720)<5"),'หยิบแล้วเริ่มจับเวลา');
 await E("P.x=30;P.y=22;W.rt[ci]=nowMin()-1;restock([P])");ok(await E("W.loot[ci].length>0&&!W.rt[ci]"),'ครบเวลาของกลับมา');
 /* เซฟเมืองเก่า (ตู้น้อยกว่า) โหลดต่อได้ */
 ok(await E("(()=>{const old=JSON.parse(JSON.stringify(W));old.loot.length=40;delete old.diff;delete old.rt;begin(old,null);return W.loot.length===CONT.length&&W.diff===1})()"),'เมืองจากเซฟเก่าได้ตู้ใหม่ครบ');
 await done({b,errs},'zombie-world');
})();
