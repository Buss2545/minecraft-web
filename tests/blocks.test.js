const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g,wait=ms=>new Promise(r=>setTimeout(r,ms));const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await E("closeM()");await E("(()=>{const t=strGet();t.hw=1;delete t.bw;delete t.bi;if(!t.games.includes('blocks'))t.games.push('blocks');cpPwr=1;libG='blocks';computerMenu('lib')})()");await wait(1200);
 const B=js=>E("(()=>{const B=document.querySelector('.card.pcwin canvas')._bk,{st,P,inv,W,H,TS}=B;const at=(x,y)=>x<0||x>=W||y<0||y>=H?11:B.g[y*W+x];return JSON.stringify("+js+")})()").then(JSON.parse);
 const r0=await B("({n:B.g.length,gr:B.g[(B.H-1)*B.W]===11,hp:P.hp})");
 ok(r0.n===3200&&r0.gr&&r0.hp===10,'สร้างโลกใหม่ 80×40 มีหินก้นบึ้ง '+JSON.stringify(r0));
 /* ขุด → ได้ของ, วาง → ใช้ของ, คราฟต์ */
 const m=await B("(()=>{const tx=Math.floor(P.x/TS),sy=(()=>{for(let y=0;y<H;y++){const v=B.g[y*W+tx];if(v&&v!==5&&v!==4)return y}})();for(let i=0;i<300;i++)B.step(1/30);return {sy,solidBelow:at(tx,Math.floor(P.y/TS))!==0}})()");
 ok(m.sy>5,'ผู้เล่นยืนบนพื้นหลังเริ่มเกม '+JSON.stringify(m));
 await B("(()=>{inv[4]=3;inv[3]=0;return 1})()");await wait(600);
 const c=await B("(()=>{const before=inv[6];const rc=[...document.querySelectorAll('.card.pcwin .bkc')].find(b=>b.textContent.includes('กระดาน ×4'));rc.click();return {b:before,a:inv[6],w:inv[4]}})()");
 ok(c.a===c.b+4&&c.w===2,'คราฟต์กระดานจากไม้ได้ '+JSON.stringify(c));
 /* ผิวเปลี่ยนเพราะผู้เล่นสร้างหอสูงที่คอลัมน์ข้างๆ — ซอมบี้ต้องไม่เกิดฝังในบล็อก */
 const z=await B(`(()=>{inv[2]=999;const px=Math.floor(P.x/TS);let bad=0,spawned=0,mz=0;
   for(let dx=-18;dx<=18;dx++){const x=px+dx;if(x<1||x>=W-1||Math.abs(dx)<8)continue;let y=0;for(;y<H;y++){const v=B.g[y*W+x];if(v&&v!==5&&v!==4)break}for(let k=1;k<=6;k++)if(y-k>=0)B.g[(y-k)*W+x]=2}
   const inS=o=>{for(let ty=Math.floor((o.y-o.h)/TS);ty<=Math.floor((o.y-.01)/TS);ty++)for(let tx=Math.floor((o.x-o.w/2)/TS);tx<=Math.floor((o.x+o.w/2-.01)/TS);tx++){const v=at(tx,ty);if(v&&v!==5)return true}return false};
   st.t=95;for(let i=0;i<1500;i++){B.step(1/30);mz=Math.max(mz,st.z.length);st.z.forEach(q=>{if(inS(q))bad++});if(P.hp<10)P.hp=10}
   return {bad,mz}})()`);
 ok(z.bad===0&&z.mz>0,'ซอมบี้กลางคืนไม่เกิดฝังในบล็อก แม้ผิวดินถูกก่อสูง '+JSON.stringify(z));
 /* เซฟ/โหลด */
 const s=await B("(()=>{B.persist();const t=strGet();return {len:t.bw.length,inv:t.bi.length}})()");
 ok(s.len===3200&&s.inv===14,'เซฟโลกและของลง state '+JSON.stringify(s));
 /* คีย์ค้างตอนสลับหน้าต่าง: blur แล้วต้องหยุดเดิน */
 await p.keyboard.down('KeyD');await wait(200);await E("window.dispatchEvent(new Event('blur'))");await p.keyboard.up('KeyD');
 const x0=await B("P.x");await wait(500);const x1=await B("P.x");ok(Math.abs(x1-x0)<2,'blur แล้วเลิกเดิน (ไม่ค้าง) '+x0+'→'+x1);
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'blocks')})().catch(e=>{console.error(e);process.exit(1)});
