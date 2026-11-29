// ช่องของในกระเป๋า/ลังขาย/ตารางขายของร้านต้องมีชื่อไอเท็มเขียนใต้ไอคอน (ไม่ต้องกดดูถึงจะรู้ว่าเป็นของอะไร)
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,wait=ms=>g.p.waitForTimeout(ms);
 await E("closeM();for(const k of Object.keys(CROPS).slice(0,6))addInv('crop:'+k,3);addInv('wood',5);S.money=500");
 const names=`(()=>[...document.querySelectorAll('#modal .slot:not(.emp)')].map(b=>[b.querySelector('.nm')?b.querySelector('.nm').textContent:null,b.title]))()`;
 const chk=async(label)=>{const r=await E(names);ok(r.length>0,label+': มีช่องของ ('+r.length+')');ok(r.every(([n,t])=>n&&t.startsWith(n)),label+': ทุกช่องมีชื่อตรงกับ tooltip')};
 await E("menu('bag')");await wait(600);await chk('กระเป๋า');
 ok(await E("(()=>{const w=[...document.querySelectorAll('#modal .slot.hn')].find(b=>b.title.startsWith('ไม้'));return !!w&&w.querySelector('.ct')&&w.querySelector('.ct').textContent==='5'})()"),'จำนวนยังแสดงอยู่ (มุมขวาบน)');
 await E("closeM();binMenu()");await wait(600);await chk('ลังขาย');
 await E("closeM();const c=h('div',{class:'card'});shopSell(c,()=>{});show(c)");await wait(600);await chk('ตารางขายร้าน');
 ok((await E("document.querySelectorAll('#modal .slot.emp .nm').length"))===0,'ช่องว่างไม่มีชื่อ');
 await done(g,'slotnames')})();
