const {boot}=require('./lib');
(async()=>{const g=await boot();const {E}=g;await E("closeM()");
const r=await E(`(()=>{const ids=[...F3IDS].concat(Object.keys(typeof HTH_ROOMS!=='undefined'?HTH_ROOMS:{}),Object.keys(typeof NEWHOME!=='undefined'?NEWHOME:{}));const seen=new Set(),res={};
 const em=/[\\u{1F300}-\\u{1FAFF}\\u{2600}-\\u{27BF}]/u;let cur=null;const ofm=drawFurn;drawFurn=function(f,fx){cur=f;return ofm(f,fx)};const ft=g.fillText.bind(g);g.fillText=function(t,x,y){if(cur&&em.test(String(t))){const k=(curInt.id)+':'+cur.t+(cur.e?'('+cur.e+')':'');res[k]=(res[k]||0)+1}return ft(t,x,y)};
 ids.forEach(id=>{if(seen.has(id))return;seen.add(id);try{toScene('i',id);renderInt()}catch(e){res['ERR '+id]=String(e).slice(0,60)}});g.fillText=ft;drawFurn=ofm;return JSON.stringify({n:seen.size,res})})()`);
const o=JSON.parse(r);const {ok,done}=require('./lib');ok(o.n>=25,'ตรวจห้อง '+o.n);ok(Object.keys(o.res).length===0,'ไม่มีอีโมจิในของบ้าน '+r);await done(g,'furn-icons')})().catch(e=>{console.error(e);process.exit(1)});

