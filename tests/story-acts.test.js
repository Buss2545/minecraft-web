/* ฉากเก่า (เทศกาล/ภารกิจ) ได้ท่าทางอัตโนมัติ โดยไม่แก้ข้อมูลต้นฉบับ */
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
const r=JSON.parse(await E(`(()=>{const all=[];FEST.forEach(f=>{const x=FESTX[f.k];if(x&&x.cut)all.push(x.cut())});MAINQ.forEach(m=>{if(!m.cs)return;const L=typeof m.cs==='function'?m.cs():m.cs,s=mqScn(m);all.push(mkSteps(L,s.pn,s.bg,s.fx,s.o))});
 let acted=0,low=true,mut=false,monk=true;all.forEach(s=>{const before=JSON.stringify(s.steps),o=storyActs(s.steps);if(JSON.stringify(s.steps)!==before)mut=true;
  if(o.some(x=>Object.values(x.act).some(a=>Object.keys(a).length)))acted++;o.forEach(x=>{(x.cast||[]).forEach(c=>{if(c.yo===undefined)low=false});for(const id in x.act){const n=NPC[id];if(n&&n.t==='monk'&&x.act[id].hop)monk=false}})});
 return JSON.stringify({n:all.length,acted,low,mut,monk})})()`));
ok(r.acted>r.n*.7,'ฉากเก่าส่วนใหญ่มีท่าทาง ('+r.acted+'/'+r.n+')');ok(r.low,'ตัวละครยกพ้นกล่องข้อความ');ok(!r.mut,'ไม่แก้ข้อมูลฉากต้นฉบับ');ok(r.monk,'พระไม่กระโดด');
ok(await E("(()=>{S.gender='f';const o=storyActs([{who:'player',text:'ขอบคุณค่ะ/ครับ',cast:[{id:'player',x:.3}]}]);return o[0].text==='ขอบคุณค่ะ'})()"),'คำลงท้ายตรงกับเพศตัวละคร');
for(const k of ['songkran','loy','newyear']){await E(`window._pd=0;playScene(FESTX.${k}.cut(),()=>{window._pd=1})`);
 for(let i=0;i<70&&!await E('window._pd');i++){await p.waitForTimeout(350);await E('CS.adv&&CS.adv()')}
 ok(await E('window._pd===1'),'เทศกาล '+k+' เล่นครบ');await p.waitForTimeout(900)}
ok(g.errs.length===0,'ไม่มี error ในหน้าเกม');
done(g,'story-acts')})();
