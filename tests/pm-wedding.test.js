/* คัตซีนคู่ผู้เล่น: ฝ่ายขอ/ฝ่ายถูกขอ ท่าสลับถูกคน เล่นครบแล้วเรียกขั้นต่อไป */
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
const r=JSON.parse(await E(`(()=>{S.name='เรา';const a=pmScenes('wed',true,'บี',lookOf()),b=pmScenes('wed',false,'บี',lookOf());const k=l=>l[0].steps[1].act;PMACT=null;
 return JSON.stringify({a:!!(k(a).player&&k(a).player.kneel),b:!!(k(b).pmspouse&&k(b).pmspouse.kneel&&!k(b).player),n:a.length,wed:!!a[1].steps[9].act.pmspouse.ring,who:b[0].steps[2].who,p:b[0].steps.some(s=>(s.text||'').includes('{p}'))})})()`));
ok(r.a,'ฝ่ายขอ: ตัวเราคุกเข่า');ok(r.b,'ฝ่ายถูกขอ: เพื่อนคุกเข่า');ok(r.n===2&&r.wed,'แต่งงาน = ขอแต่งงานแล้วต่อด้วยงานแต่งที่มีท่าทาง');ok(r.who==='player'&&!r.p,'ฝ่ายถูกขอเป็นคนตอบรับ');
for(const [k,a] of [['date',false],['wed',true]]){await E(`window._pd=0;pmPlay('${k}',${a},'บี',lookOf(),()=>{window._pd=1})`);
 for(let i=0;i<120&&!await E('window._pd');i++){await p.waitForTimeout(350);await E('CS.adv&&CS.adv()')}
 ok(await E('window._pd===1&&PMACT===null'),'เล่น '+k+' ครบแล้วไปขั้นต่อไป');await p.waitForTimeout(900)}
ok(g.errs.length===0,'ไม่มี error ในหน้าเกม');
done(g,'pm-wedding')})();
