const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g,wait=ms=>new Promise(r=>setTimeout(r,ms));
 const errs=[];g.page&&g.page.on&&g.page.on('pageerror',e=>errs.push(String(e)));
 await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const t=strGet();t.hw=t.hw||1;let err='';try{computerMenu('str')}catch(e){err=String(e)}
  const c=document.querySelector('.card.pcwin');const o=c&&c.querySelector('.obs');
  return JSON.stringify({err,obs:!!o,cv:!!(o&&o.querySelector('canvas')),scs:o?o.querySelectorAll('.og .ol')[0].children.length:0,srs:o?o.querySelectorAll('.og .ol')[1].children.length:0,rng:o?o.querySelectorAll('input[type=range]').length:0,st:!!(o&&o.querySelector('.osb')),os:!!(o&&o.querySelector('.os')&&o.querySelector('.os').children.length)})})()`));
 ok(!r.err&&r.obs&&r.cv,'แอปสตรีมเมอร์เป็นหน้า OBS มี canvas พรีวิว '+JSON.stringify(r));
 ok(r.scs===5&&r.srs===5&&r.rng===2&&r.st&&r.os,'มีฉาก 5 แหล่ง 5 มิกเซอร์ 2 แถบสถานะ และแผงตั้งค่าเดิม '+JSON.stringify(r));
 await wait(600);
 const s=JSON.parse(await E(`(()=>{const o=document.querySelector('.obs');const sc=o.querySelectorAll('.og .ol')[0].children,sr=o.querySelectorAll('.og .ol')[1].children;
  const out={};for(let i=0;i<5;i++){sc[i].click();out['s'+i]=obsGet().sc;}
  const before=obsGet().src.cam;o.querySelectorAll('.og .ol')[1].children[1].click();out.cam=[before,obsGet().src.cam,strGet().wc];
  const sl=o.querySelector('input[type=range]');sl.value=33;sl.dispatchEvent(new Event('input'));out.mic=obsGet().mic;
  const mb=o.querySelector('.mb');mb.click();out.mm=obsGet().mm;
  const cv=o.querySelector('canvas');let px=0;const d=cv.getContext('2d').getImageData(0,0,320,180).data;for(let i=0;i<d.length;i+=40)px+=d[i];out.px=px>0;
  return JSON.stringify(out)})()`));
 ok([0,1,2,3,4].every(i=>s['s'+i]===i),'สลับฉากได้ครบ '+JSON.stringify(s));
 ok(s.cam[0]!==s.cam[1]&&s.mic===33&&s.mm===1&&s.px,'สลับแหล่ง/มิกเซอร์/พรีวิววาดภาพ '+JSON.stringify(s));
 const gg=await E(`(()=>{const o=document.querySelector('.obs');const bs=[...o.querySelectorAll('.oc button')];bs.find(x=>/การตั้งค่า/.test(x.textContent)).click();return getComputedStyle(o.querySelector('.os')).display})()`);
 ok(gg.includes('block'),'ปุ่มตั้งค่าเปิดแผงเดิม '+gg);
 await wait(500);
 const go=await E(`(()=>{let e='';try{[...document.querySelectorAll('.obs .oc button')].find(x=>/เริ่มสตรีม/.test(x.textContent)).click()}catch(x){e=String(x)}return e||'ok'})()`);
 ok(go==='ok','กดเริ่มสตรีมไม่พัง '+go);
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'obs')})().catch(e=>{console.error(e);process.exit(1)});
