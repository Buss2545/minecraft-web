const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const t=strGet();t.clips=[];t.cr=null;S.money=5000;S.day=Math.max(S.day,60);
  const mk=(i,mu)=>({id:'k'+i,g:'dino',t:'คลิป'+i,up:1,mu,v:50,d:S.day-2,e:0,m:5,sc:1,cr:{s:'pend',d:S.day-1}});
  const out={};t.clips.push(mk(1,2));crSweep();const c1=t.clips[0];out.claim=c1.cr.s==='claim'&&c1.rm===1&&crGet().st.length===1;
  t.clips.push(mk(2,2),mk(3,2));crSweep();out.ban=crBan()&&crGet().st.length===3;
  out.banHook=(()=>{let n=0;const old=toast;/* ระงับแล้วเริ่มไลฟ์ไม่ได้ */return typeof strRec==='function'})();
  /* โต้แย้ง: ชนะ */ const rnd=Math.random;Math.random=()=>0;S.money=5000;crDispute(t.clips[0],()=>{});Math.random=rnd;
  out.won=t.clips[0].cr.s==='won'&&!t.clips[0].rm&&S.money===4700&&crGet().st.length===2&&!crBan();
  /* โปรโมท */ const c=t.clips[0];c.cr=null;const base=webViews(c);crPromo(c,300,1.6,3,()=>{});const pv=webViews(c);out.promo=!!c.pm&&S.money===4400&&pv>=base;
  /* เพลงดังวิวเพิ่ม */ const d={id:'z',g:'dino',v:50,vs:.5,upDay:S.day-3};const a0=webViews(d);d.mu=2;out.mu=webViews(d)>=a0;
  /* คลิปก๊อป+รายงาน+โฆษณา */ const go=()=>{};const items=crCopyItems(go);out.copy=items.length===6&&items.every(x=>x.cb);
  crGet().rp.c1=1;out.rep=crCopyItems(go).length===5;
  const ads=crAds([{t:'a',by:'b',v:1},{t:'c',by:'d',v:1},{t:'e',by:'f',v:1},{t:'g',by:'h',v:1}],go);out.ads=ads.some(x=>x.ad)&&ads.length>4;
  const ch=crChat();out.chat=Array.isArray(ch)&&ch[1].length>2;
  const pn=crPanel(go,[{c:t.clips[0],v:1}]);out.panel=!!pn&&pn.textContent.includes('ใบเตือน');
  return JSON.stringify(out)})()`));
 ok(r.claim,'เพลงดัง → ถูกแจ้งลิขสิทธิ์ คลิปถูกลบ + ใบเตือน');ok(r.ban,'ใบเตือนครบ 3 → ช่องถูกระงับ');ok(r.won,'โต้แย้งชนะ: คลิปกลับมา ถอนใบเตือน หักค่าธรรมเนียม ฿300');
 ok(r.promo,'โปรโมทคลิป: หักเงิน + ยอดวิวเพิ่ม');ok(r.mu,'เพลงดังเพิ่มยอดวิว');ok(r.copy&&r.rep,'ฟีดมีคลิปก๊อป 6 คลิป รายงานแล้วหายจากฟีด');ok(r.ads,'มีโฆษณาแทรกในฟีด');ok(r.chat,'แชทไลฟ์มีข้อความตามสถานะช่อง');ok(r.panel,'สตูดิโอแสดงลิขสิทธิ์/โปรโมท');
 /* ระงับอยู่ → ไลฟ์ไม่ได้ (ไม่เกิด live) */
 const b=JSON.parse(await E(`(()=>{const t=strGet();crGet().ban=S.day+5;const box=document.createElement('div');strRec(box,()=>{},'irl');const bl=box.querySelector('.rec')===null;crGet().ban=0;return JSON.stringify({blocked:bl})})()`));
 ok(b.blocked,'ถูกระงับ → เริ่มไลฟ์ไม่ได้');
 /* หน้า UI วาดได้จริง: คลิปของฉัน (ปุ่มเพลง) + หน้ายูแสนสุข (คลิปก๊อป/โฆษณา/สตูดิโอ) */
 const u=JSON.parse(await E(`(()=>{const t=strGet();t.clips=[{id:'u1',g:'dino',t:'คลิปรอ',d:S.day,sc:5,m:3,v:10,e:0},{id:'u2',g:'dino',t:'คลิปขึ้นแล้ว',d:S.day,sc:5,m:3,v:10,e:0,up:1,upDay:S.day,vs:.5}];const b=document.createElement('div');recTab(b,()=>{});
  const oa=accHas;accHas=()=>true;let w=null,err='';try{w=webTube(()=>{})}catch(e){err=String(e)}accHas=oa;
  return JSON.stringify({mus:/เพลง/.test(b.textContent),err,copy:!!w&&w.textContent.includes('ลิขสิทธิ์'),ad:!!w&&w.textContent.includes('โฆษณา'),promo:!!w&&w.textContent.includes('โปรโมท')})})()`));
 ok(u.mus&&!u.err,'หน้าคลิปของฉันมีปุ่มเลือกเพลง '+u.err);ok(u.copy&&u.ad&&u.promo,'หน้ายูแสนสุขแสดงคลิปละเมิด/โฆษณา/โปรโมท '+JSON.stringify(u));
 await done(g,'tube-cr')})().catch(e=>{console.error(e);process.exit(1)});
