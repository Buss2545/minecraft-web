const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
/* ทุกชิ้นใน ทุกห้อง ต้องมีโมเดล ไม่ตกไปเป็นกล่อง */
const r=JSON.parse(await E(`(()=>{const bad=[],seen=new Set();const n0=F3.n;F3.n=0;F3M.box({t:'box',e:'??',w:1,h:1,x:0,y:0},'#888',0,0,1,1);const base=F3.n;
for(const id in BID){const o=mkInt(id);for(const f of (o.all||o.furn||[])){if(f.t==='monk'||(f.t!=='box'&&!/^gym|teaset|kutidoor/.test(f.t)))continue;const k=f.t+' '+(f.e||'')+' '+f.w;if(seen.has(k))continue;seen.add(k);
 if(!F3M[f.t]){bad.push('no model '+k);continue}F3.n=0;try{F3M[f.t](f,'#888',f.x,f.y,f.x+f.w,f.y+f.h)}catch(e){bad.push(k+' '+e.message);continue}if(!F3.n||(f.t==='box'&&F3.n===base))bad.push('plain '+k)}}
F3.n=n0;return JSON.stringify([bad,seen.size])})()`));
ok(r[1]>40,'checked '+r[1]+' kinds');ok(!r[0].length,'every item has its own model '+r[0].slice(0,6));
/* จักรยาน / มอเตอร์ไซค์ มุมมองบุคคลที่ 1 */
await p.setViewportSize({width:640,height:360});
await E("closeM();paused=false;OPT.fp=1;toScene('w');P.x=20*TS;P.y=20*TS;S.bike=1;S.moto=1;window.__n=0;const __o=fpBikeOverlay;fpBikeOverlay=(a,b)=>{__n++;__o(a,b)}");
for(const k of ['bike','moto']){await E(`S.bikePick='${k}';BIKE={st:'ride',t0:time};__n=0`);await p.waitForTimeout(400);ok(await E("__n>0&&!FPG.pe&&!FPG.hand3"),'handlebars drawn while riding '+k);
 await p.screenshot({path:`/tmp/bk_${k}.png`})}
await E("BIKE=null;__n=0");await p.waitForTimeout(300);ok(await E("__n===0"),'gone after getting off');
ok(!errs.length,'no page errors '+errs.slice(0,2));
await done(g,'props-bike3d')})();
