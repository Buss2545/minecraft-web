const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 /* กิจวัตร NPC ใน 3D: ไหว้=คุกเข่า (ไม่นั่งลอย) • ใส่บาตรมีถาดอาหาร • พระบิณฑบาตถือบาตรและเดินได้ • ตกเบ็ดมีเบ็ด */
 const r=JSON.parse(await E(`(()=>{const o={};const a=f3npcAct({k:'pray'},1,{id:'x'});o.pray=[a.sit,typeof a.kneel];
  let kn=0,sit=0;for(let t=0;t<40;t+=.5){time=t;const q=f3npcAct({k:'pray'},t,{id:'abc'});if(q.kneel)kn++;if(q.sit)sit++}o.kn=kn;o.sit=sit;
  o.give=f3npcAct({k:'give'},1,{}).act;const b=f3npcAct({k:'bowl',mv:1},1,{});o.bowl=[b.act,b.mv];
  const src=f3actProp.toString();o.props=['pray','bowl','give','fish'].map(k=>src.indexOf("case'"+k+"'")>0);return JSON.stringify(o)})()`));
 ok(r.pray[0]===false,'ท่าไหว้ไม่ใช้ท่านั่งลอย');ok(r.kn>0&&r.sit===0,'ไหว้สลับคุกเข่าเป็นช่วงๆ ('+r.kn+' ครั้ง) และไม่เคยนั่งเอง');
 ok(r.give==='give'&&r.bowl[0]==='bowl'&&r.bowl[1]===true,'ใส่บาตรมีถาด/พระถือบาตรและเดินได้');ok(r.props.every(Boolean),'มีโมเดลของในมือ: ไหว้ บาตร ถาดใส่บาตร เบ็ดตกปลา');
 const src=require('fs').readFileSync(require('path').join(__dirname,'..','public/game-core/baan-suan-sukjai-core.html'),'utf8');
 ok(/monkInDo\(k\)/.test(src)&&/k:'msit',sit:1/.test(src),'พระในวัด/กุฏิ นั่งตามกิจกรรมจริง ไม่ใช่นั่งตลอด');
 ok(/indexOf\('alms_'\)===0\)A=\{k:'give'/.test(src)&&/rr\.loc==='alms'\?\{k:'bowl',mv:1\}/.test(src),'ผูกบิณฑบาต/ใส่บาตรกับโมเดล 3D');
 await done(g,'act3d')})().catch(e=>{console.error(e);process.exit(1)});
