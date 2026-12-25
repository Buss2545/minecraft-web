const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(e.message));
await E("closeM();paused=false;OPT.fp=1;toScene('w');P.x=20*TS;P.y=20*TS");
const run=(cap,hz)=>E(`(()=>{OPT.fpsCap=${cap};FPNEXT=0;let n=0;for(let i=0;i<${hz}*2;i++)if(!fpsSkip(1000+i*1000/${hz}+(i%3)*.4))n++;return n/2})()`);
for(const [cap,hz,want] of [[0,120,120],[30,60,30],[60,60,60],[60,120,60],[90,120,90],[120,120,120],[120,60,60],[30,144,30]]){const r=await run(cap,hz);ok(Math.abs(r-want)<=1.5,`cap ${cap} on ${hz}Hz -> ${r} fps`)}
await E("OPT.fpsCap=0;FPNEXT=0");
for(const [ic,col] of [['','#5ab4ff'],['🍜','#c98f4a'],['🍙','']]){for(const t of [0,.3,.9,1.5,2.0]){await E(`P.sw=null;startEat('${ic}','${col}');P.sw.t=Math.min(${t},1.7);render()`)}ok(await E("!FPG.pe"),'first-person eat/drink renders '+(ic||'water'))}
await E("P.sw=null;setFps(90)");ok(await E("JSON.parse(localStorage.getItem(SAVE+'_opt')).fpsCap===90"),'choice is saved');
ok(!errs.length,'no page errors '+errs.slice(0,2));
await done(g,'fps-drink')})();
