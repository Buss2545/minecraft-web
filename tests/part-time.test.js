const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`JSON.stringify({all:NPCS.every(n=>JOBS[n.id]),miss:NPCS.filter(n=>!JOBS[n.id]).map(n=>n.id),min:Math.min(...Object.values(JOBS).map(j=>j.sc.length)),gen:JOB_GEN.length,bad:Object.keys(JOBS).filter(k=>JOBS[k].sc.some(s=>typeof s[0]!=='string'||!Array.isArray(s[1])||s[1].length<2||s[1].some(c=>typeof c[0]!=='string'||typeof c[1]!=='string'))).concat(JOB_GEN.some(s=>!Array.isArray(s[1])||s[1].length<2)?['GEN']:[])})`));
 ok(r.all,'NPC ทุกคนมีงานพาร์ทไทม์ (ขาด: '+r.miss+')');ok(r.min>=3,'ทุกงานมีคำถามเฉพาะตัวอย่างน้อย 3 ข้อ');ok(r.gen>=6,'มีคำถามทั่วไปเสริม');ok(r.bad.length===0,'โครงคำถามถูกต้องทุกข้อ '+r.bad);
 /* รอ 2 วัน: ทำแล้ววันนี้/พรุ่งนี้ไม่ขึ้น วันที่ 3 ขึ้น */
 const c=JSON.parse(await E(`(()=>{const o=[];S.jobDay={};o.push(jobReady('tonkla'));S.jobDay.tonkla=S.day;o.push(jobReady('tonkla'));S.day++;o.push(jobReady('tonkla'));S.day++;o.push(jobReady('tonkla'));S.day-=2;return JSON.stringify(o)})()`));
 ok(c[0]===true&&c[1]===false&&c[2]===false&&c[3]===true,'ทำแล้วต้องรอ 2 วันงานถึงจะขึ้นใหม่ '+c);
 /* ปุ่มในเมนู NPC + เล่นกะจนจบสำหรับทุกคน */
 const t=JSON.parse(await E(`(()=>{const out=[];for(const n of NPCS){S.jobDay={};S.energy=100;S.min=8*60;npcMenu(n);const has=[...M.querySelectorAll('button')].some(b=>/งานพาร์ทไทม์/.test(b.innerText));S.jobDay[n.id]=S.day;npcMenu(n);const hid=![...M.querySelectorAll('button')].some(b=>/งานพาร์ทไทม์/.test(b.innerText));out.push([n.id,has,hid])}closeM();return JSON.stringify(out.filter(x=>!x[1]||!x[2]))})()`));
 ok(t.length===0,'ปุ่มงานขึ้นเมื่อพร้อม/หายเมื่อพักอยู่ ('+JSON.stringify(t)+')');
 const f=JSON.parse(await E(`(()=>{const bad=[];for(const k of Object.keys(JOBS)){const J=JOBS[k];for(const sc of J.sc.concat(JOB_GEN))for(const ch of sc[1]){try{S.money=100;S.jobs[k]=0;finishJob(NPCS.find(n=>n.id===k),J,ch);closeM()}catch(e){bad.push(k+':'+e.message)}}}return JSON.stringify(bad)})()`));
 ok(f.length===0,'จบกะได้ทุกตัวเลือกไม่มี error '+JSON.stringify(f));
 await done(g,'part-time')})().catch(e=>{console.error(e);process.exit(1)});
