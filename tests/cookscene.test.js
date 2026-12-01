// ฉากทำอาหาร: จานสุดท้ายต้องเป็นรูปเดียวกับเมนู/กระเป๋าของอาหารจานนั้น (ไม่ใช่อีโมจิ) ทุกสูตร
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,p=g.p;
 await E("closeM()");
 const res=JSON.parse(await E(`(()=>{const bad=[],proto=CanvasRenderingContext2D.prototype,od=proto.drawImage,of=proto.fillText;let n=0;
  const sig=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=7)h=(h*31+d[i])|0;return h};
  for(const r of RECIPES){const want=sig(foodArt(r.id,24));let drew=0,emoji=0;
   proto.drawImage=function(s,...a){if(s&&s.tagName==='CANVAS'&&s.width===24&&sig(s)===want)drew++;return od.call(this,s,...a)};
   proto.fillText=function(t,...a){if(t===r.ic)emoji++;return of.call(this,t,...a)};
   try{COOKV=null;HCUT=null;const ic=Object.keys(r.ing).map(k=>k.startsWith('food:')?foodArt(k.slice(5),24):ingIc(k));cookScene(r,ic,()=>{});
    // เล่นเฟรมสุดท้ายด้วยการกดข้ามไปจบ
    }finally{}
   const cv=document.getElementById('cookCv');n++;
   if(!cv)bad.push(r.id+':no scene');
   window.__chk=window.__chk||[];window.__chk.push({id:r.id,ic:r.ic,want});
   proto.drawImage=od;proto.fillText=of;
   if(cv){cv.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));}
   try{cv&&cv.remove();COOKV=null;setPause(false)}catch(e){}
  }
  return JSON.stringify({n,bad})})()`));
 ok(res.n===await E("RECIPES.length")&&res.bad.length===0,'เปิดฉากทำอาหารได้ครบทุกสูตร ('+res.n+')');
 // เล่นฉากจริง (3.3 วิแรกถึงช่วงจาน) แล้วดูว่าวาดรูปเดียวกับเมนู ไม่วาดอีโมจิของสูตร
 const ids=['omelet','honeytea',(await E("RECIPES.find(r=>r.id!=='omelet'&&r.id!=='honeytea'&&!Object.keys(r.ing).some(k=>{try{return ingIc(k)===r.ic}catch(e){return true}}))&&RECIPES.find(r=>r.id!=='omelet'&&r.id!=='honeytea'&&!Object.keys(r.ing).some(k=>{try{return ingIc(k)===r.ic}catch(e){return true}})).id"))];
 for(const id of ids){
  await E(`(()=>{window.__s={drew:0,emoji:0};const r=RECIPES.find(x=>x.id==='${id}'),proto=CanvasRenderingContext2D.prototype;window.__o=[proto.drawImage,proto.fillText];
   const sig=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let h=0;for(let i=0;i<d.length;i+=7)h=(h*31+d[i])|0;return h},want=sig(foodArt(r.id,24));
   proto.drawImage=function(s,...a){if(s&&s.tagName==='CANVAS'&&s.width===24&&sig(s)===want)window.__s.drew++;return window.__o[0].call(this,s,...a)};
   proto.fillText=function(t,...a){if(t===r.ic)window.__s.emoji++;return window.__o[1].call(this,t,...a)};
   COOKV=null;cookScene(r,Object.keys(r.ing).map(k=>ingIc(k)),()=>{})})()`);
  await g.p.waitForTimeout(3500);
  const st=JSON.parse(await E("JSON.stringify(window.__s)"));
  await E("(()=>{const proto=CanvasRenderingContext2D.prototype;proto.drawImage=window.__o[0];proto.fillText=window.__o[1];const c=document.getElementById('cookCv');if(c)c.remove();COOKV=null;try{setPause(false)}catch(e){}})()");
  ok(st.drew>3&&st.emoji===0,id+': จานในฉากเป็นรูปเดียวกับเมนู (วาด '+st.drew+' เฟรม) ไม่ใช้อีโมจิ');
 }
 await done(g,'cookscene')})();
