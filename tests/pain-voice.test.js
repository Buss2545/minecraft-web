const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 /* เรนเดอร์เสียงจริงด้วย OfflineAudioContext: ทุกชนิด × ชาย/หญิง × ไทย/ญี่ปุ่น ต้องมีเสียง (ไม่เงียบ ไม่ error) และชาย/หญิงต่างกัน */
 const r=JSON.parse(await E(`(async()=>{const res={};const oac=ac;let err=0;
  for(const lang of ['th','jp'])for(const gd of ['m','f'])for(const kind of ['hit','hard','faint','sick','bump']){
   const oc=new OfflineAudioContext(1,44100,44100);ac=()=>oc;PAIN_CH=null;S.eth=lang;S.gender=gd;
   try{painVoice(kind,1,oc.destination)}catch(e){err++}
   const buf=await oc.startRendering(),d=buf.getChannelData(0);let pk=0,z=0,n=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;if(i&&(d[i]>0)!==(d[i-1]>0)&&v>.002)z++;}
   res[lang+'_'+gd+'_'+kind]=[+pk.toFixed(3),z]}
  ac=oac;return JSON.stringify({res,err})})()`));
 ok(r.err===0,'สร้างเสียงทุกชนิดไม่ error');
 const quiet=Object.entries(r.res).filter(([k,v])=>v[0]<.02);ok(quiet.length===0,'ทุกชนิด/เพศ/ภาษา มีเสียงดังพอ '+JSON.stringify(quiet));
 ok(r.res.th_f_hit[1]>r.res.th_m_hit[1]*1.03,'เสียงหญิงสูงกว่าชาย (zero-cross '+r.res.th_f_hit[1]+' vs '+r.res.th_m_hit[1]+')');
 ok(r.res.th_m_faint[1]!==r.res.jp_m_faint[1],'ไทยกับญี่ปุ่นเสียงหมดสติต่างกัน (เสียงโดนตีเป็นเสียงเจ็บแบบเกมเดียวกันทุกภาษา)');
 /* ไม่ซ้อนกัน: เรนเดอร์ต่อเนื่อง hit รัวๆ + hard + faint ในช่องเดียว → มีเสียงไม่เกินหนึ่งเสียงพร้อมกัน (เทียบพลังงานกับเสียงเดี่ยว) */
 const ov=JSON.parse(await E(`(async()=>{const oac=ac;const run=async(fn)=>{const oc=new OfflineAudioContext(1,44100*2,44100);ac=()=>oc;PAIN_CH=null;S.eth='th';S.gender='m';fn(oc);const d=(await oc.startRendering()).getChannelData(0);let pk=0,e=0;for(let i=0;i<d.length;i++){const v=Math.abs(d[i]);if(v>pk)pk=v;e+=d[i]*d[i]}return{pk,e}};
  const one=await run(oc=>painVoice('hit',1,oc.destination));
  const many=await run(oc=>{for(let i=0;i<5;i++)painVoice('hit',1,oc.destination)});
  const mix=await run(oc=>{painVoice('hit',1,oc.destination);painVoice('hard',1,oc.destination);painVoice('faint',1,oc.destination);painVoice('hit',1,oc.destination)});
  const sol=await run(oc=>painVoice('faint',1,oc.destination));
  ac=oac;PAIN_CH=null;return JSON.stringify({one,many,mix,sol})})()`));
 ok(ov.many.e<ov.one.e*1.5,'hit รัวๆ 5 ครั้งพร้อมกัน ไม่ซ้อน (พลังงาน '+ov.many.e.toFixed(1)+' vs เดี่ยว '+ov.one.e.toFixed(1)+')');
 ok(ov.mix.e<ov.sol.e*1.6,'hit→hard→faint ซ้อนกันได้ แต่เสียงที่หนักกว่าตัดเสียงเก่า ไม่ดังทับ ('+ov.mix.e.toFixed(1)+' vs '+ov.sol.e.toFixed(1)+')');
 /* จุดเรียกใช้ในเกม */
 const src=require('fs').readFileSync(require('path').join(__dirname,'..','public/game-core/baan-suan-sukjai-core.html'),'utf8');
 ok(/sfx\('pain_faint'\)/.test(src)&&/sfx\('pain_sick'\)/.test(src)&&/pain_hard/.test(src)&&/pain_hit/.test(src),'ผูกเสียงกับ โดนตี/หมดสติ/ป่วย/ชน ครบ');
 await done(g,'pain-voice')})().catch(e=>{console.error(e);process.exit(1)});
