// กิจวัตรใน 3D ต้องตรงกับ 2D: ทุกชาวบ้าน/จุดตามตาราง และครู/นักเรียนไม่มีของที่ 2D ไม่มี (เช่นลูกบาส)
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await E("closeM();paused=false;OPT.fp=1;S.pet=null;toScene('w')");
const bad=await E(`(()=>{const out=new Set();for(const d0 of [1,31,61,91])for(let d=d0;d<d0+8;d++)for(const rain of [false,true])for(let m=360;m<1320;m+=15){S.day=d;S.min=m;S.rain=rain;updateNPCs(.05);updateSchool(.05);
 NPCS.forEach(n=>{const r=S.npcR[n.id];if(!r||!r.loc)return;const l=r.loc;if(l==='yuFlag')return;const a=(NAD[n.id]||{})[l]||(r.inside?null:NAG[l]),b=A3(n.id,l);if(r.inside){const x=(NAD[n.id]||{})[l],y=A3(n.id,l);if(((x&&x.k)||'')!==((y&&y.k)||'')&&l.startsWith('in:'))out.add(n.id+' '+l)}else if(((a&&a.k)||'')!==((b&&b.k)||''))out.add(n.id+' '+l)})}return[...out].join(', ')})()`);
ok(!bad,'same activity in 2D and 3D '+bad);
ok(await E(`(()=>{S.day=2;S.rain=false;const got=[];const o=f3npcAct;f3npcAct=(A,t,r)=>{if(A&&r&&String(r.id).startsWith('mk')&&!/^m(sit|sweep|drum|water)$|^bowl$/.test(A.k))got.push(A.k);return o(A,t,r)};
 for(const k of SK){if(k.t==='monk')continue;for(const loc of ['play','play2','market','temple']){if(!k[loc])continue;S.min=16*60;updateSchool(.05);k.r={x:k[loc][0]*TS,y:k[loc][1]*TS,inside:null,loc,moving:false,dir:'d'};P.x=k.r.x-2*TS;P.y=k.r.y;P.fa=0;fpRender3D()}}f3npcAct=o;return!got.length})()`),'teacher and kids have no 3D-only props');
ok(await E("!FPG.pe")&&!errs.length,'no render errors '+errs.slice(0,2));
await done(g,'routine-parity')})();
