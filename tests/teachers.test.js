const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 /* ห้องครูรวมกัน: ไม่มี yuriroom, ประตูหอพัก/ห้องพักครูยังอยู่ */
 const a=JSON.parse(await E(`(()=>{S.day=Math.max(S.day,SL*3+2);S.min=9*60;const sch=mkInt('school');const st=mkInt('staffroom');const dm=mkInt('yuridorm');return JSON.stringify({bid:!!BID.yuriroom,dyn:(sch.dyn||[]).length,desks:st.furn.filter(f=>f.t==='desk').length,beds:dm.furn.filter(f=>f.t==='bed').length,f3:F3IDS.has('staffroom')&&F3IDS.has('yuridorm'),yu:citySp(NPC.yuri,st)})})()`));
 ok(!a.bid&&a.dyn===0,'ไม่มีห้องแยกของยูริแล้ว');ok(a.desks>=2&&a.f3,'ห้องพักครูมีโต๊ะของทั้งสองคน ใช้โมเดล 3D');ok(a.beds>=2,'หอพักครูมีเตียง 2 หลัง');
 /* หอพัก = ที่นอนครู: กลางคืนครูพิมพ์อยู่ในหอพัก, กลางวันไม่ */
 const d=JSON.parse(await E(`(()=>{const k=SK.find(q=>q.id==='pim');k.r={x:0,y:0,inside:'x',loc:'x',moving:false,dir:'d'};const o=[];S.min=22*60;o.push(skRoom(k));S.min=3*60;o.push(skRoom(k));S.min=10*60;o.push(skRoom(k));S.min=22*60;o.push(skActivity(k));return JSON.stringify(o)})()`));
 ok(d[0]==='yuridorm'&&d[1]==='yuridorm'&&d[2]==='x','ครูพิมพ์นอนที่หอพักครูตอนกลางคืน '+d);ok(/หอพัก/.test(d[3]),'สถานะบอกว่าพักที่หอพัก');
 /* เดินไปถึงโต๊ะทั้งสองคนในห้องพักครูได้ ไม่ติดตู้/ของตกแต่ง */
 const rc=JSON.parse(await E(`(()=>{toScene('i','staffroom');const o=curInt,sx=(o.ex+1)*TS,sy=(o.h-2)*TS,key=(x,y)=>Math.round(x/4)+','+Math.round(y/4),seen=new Set([key(sx,sy)]),q=[[sx,sy]];
 while(q.length){const [x,y]=q.shift();for(const [dx,dy] of [[4,0],[-4,0],[0,4],[0,-4]]){const nx=x+dx,ny=y+dy;if(seen.has(key(nx,ny))||!free0(nx,ny))continue;seen.add(key(nx,ny));q.push([nx,ny])}}
 const ok=(x,y)=>seen.has(key(x*TS,y*TS));const boxes=o.furn.filter(f=>f.t==='box'&&f.e==='🗾').length;return JSON.stringify({yuri:ok(7.5,3.3),pim:ok(5,3.9),tea:ok(8,3.2),nomap:boxes===0,n2:[ok(6,2.5),ok(5.5,2.5)]})})()`));
 ok(rc.yuri&&rc.pim&&rc.tea&&rc.n2.every(Boolean),'เดินไปถึงโต๊ะยูริ/พิมพ์/ชาในห้องพักครูได้ '+JSON.stringify(rc));ok(rc.nomap,'ไม่มีกล่องแผนที่ลอยติดผนัง');
 /* วาดห้องเรียนระหว่างคาบ: กระดานไม่มีข้อความตายตัว ไม่มี error */
 await E(`(()=>{S.min=9*60;S.day=Math.max(S.day,SL*3+2);toScene('i','school')})()`);await new Promise(r=>setTimeout(r,1500));
 ok(g.errs.length===0,'วาดห้องเรียนช่วงคาบ (กระดาน+ครูเขียน) ไม่มี error '+g.errs.join('|'));
 ok(!(await E(`document.documentElement.innerHTML.includes('1+1=2')`)),'ไม่มีข้อความ ก ข ค 1+1=2 ตายตัวแล้ว');
 /* ตารางสอน: ทุกคาบมีครูสอนคนเดียว อีกคนอยู่ห้องพักครู กระดานเขียนตามวิชา */
 const tt=JSON.parse(await E(`(()=>{const out={bad:[],board:[],off:[],card:true};const pk=SK.find(q=>q.id==='pim');pk.r={x:0,y:0,inside:'school',loc:'in',moving:false,dir:'d'};
  S.day=Math.max(S.day,SL*3+2);let d0=0;for(let i=0;i<14;i++){S.day++;if(dow()===0){d0=S.day;break}}
  for(let wd=0;wd<5;wd++){S.day=d0+wd;for(const h of [8.6,9.6,10.6,13.1,14.1,15.1]){S.min=h*60;S.rain=0;const c=curSubj();if(!c){out.bad.push([wd,h,'none']);continue}
   if(c.t==='tanto')continue;const pimIn=skRoom(pk),yuOff=yuRoomNow();
   const ok=c.t==='pim'?(pimIn==='school'&&yuOff):(pimIn==='staffroom'&&!yuOff);if(!ok)out.off.push([wd,h,c.s,pimIn,yuOff]);
   const bl=boardLine(c,3);if(!bl||bl.length<2)out.board.push([c.s,bl])}
   S.min=12.3*60;if(skRoom(pk)!=='staffroom'||!yuRoomNow()===false&&false)out.off.push([wd,'lunch',skRoom(pk)]);S.min=16.5*60;if(skRoom(pk)!=='staffroom')out.off.push([wd,'after',skRoom(pk)])}
  Object.keys(SUBJ).forEach(k=>{if(!boardLine({s:k,p:0},1))out.board.push(k)});
  try{ttCard();closeM()}catch(e){out.card=false}
  return JSON.stringify(out)})()`));
 ok(tt.bad.length===0&&tt.off.length===0,'ครูที่ไม่มีคาบอยู่ห้องพักครู ครูที่สอนอยู่ห้องเรียน ตรงตามตาราง '+JSON.stringify(tt.off.concat(tt.bad)));
 ok(tt.board.length===0&&tt.card,'กระดานมีเนื้อหาทุกวิชา และเปิดตารางสอนได้');
 /* ท่าสอน: ตำแหน่งอยู่ในห้อง, มีช่วงเขียนกระดาน (หันหน้าขึ้น) และเดินดูนักเรียน */
 const t=JSON.parse(await E(`(()=>{let w=0,m=0,bad=0,dirs=new Set();const o=Date.now;for(let i=0;i<400;i++){const T=i*.1;Date.now=()=>o()+0;const q=(()=>{Date.now=()=>T*1000;return teachPos(0)})();Date.now=o;if(q.write)w++;if(q.mv)m++;dirs.add(q.dir);if(q.p[0]<1||q.p[0]>10||q.p[1]<2||q.p[1]>7)bad++}return JSON.stringify({w,m,bad,dirs:[...dirs]})})()`));
 ok(t.w>0&&t.m>0&&t.bad===0,'ครูเขียนกระดาน+เดินดูนักเรียน และไม่หลุดห้อง '+JSON.stringify(t));
 /* บทเรียนอังกฤษของยูริ: เมนู + ทำครบ 3 รอบได้ 3 ดาว */
 const mn=JSON.parse(await E(`JSON.stringify([lsMenuItems('yuri').length,lsMenuItems('pim').length,ENL.length,ENL.every(q=>q.length===6)])`));
 ok(mn[0]===2&&mn[1]===2&&mn[2]>=24&&mn[3],'มีเมนูเรียนอังกฤษของยูริ และคำศัพท์ครบ');
 const money0=await E(`(S.enL=null,S.money=1000,S.money)`);
 await E(`lsQuiz('yuri',NPC.yuri,0)`);
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const click=async(txt)=>{await wait(450);return await E(`(()=>{const b=[...document.querySelectorAll('.card button')].find(x=>x.textContent.trim()===${JSON.stringify(txt)});if(b)b.click();return !!b})()`)};
 await wait(450);
 ok(await click('สวัสดี'),'รอบ 1 ฟังแล้วเลือก: กดคำตอบได้');
 /* รอบ 2 จับคู่ */
 const pairs=JSON.parse(await E(`(()=>{const bs=[...document.querySelectorAll('.card button.b.alt')].filter(x=>ENL.some(q=>q[0]===x.textContent.trim()));return JSON.stringify(bs.map(x=>{const q=ENL.find(q=>q[0]===x.textContent.trim());return [q[0],q[2]]}))})()`));
 ok(pairs.length===3,'รอบ 2 จับคู่ 3 คู่ ('+pairs.length+')');
 for(const [w,m] of pairs){await click(w);await click(m)}
 await wait(800);
 ok(await click('Hello'),'รอบ 3 เติมประโยค: กดคำตอบได้');
 await new Promise(r=>setTimeout(r,300));
 const f=JSON.parse(await E(`JSON.stringify({n:S.enL.n,ok:S.enL.ok,w:S.enL.w,m:S.money})`));
 ok(f.n===1&&f.ok===1&&f.m===1000+30+120+50,'ได้ 3 ดาว บันทึกบทที่ 1 และรางวัลตามคะแนน '+JSON.stringify(f));
 await done(g,'teachers')})().catch(e=>{console.error(e);process.exit(1)});
