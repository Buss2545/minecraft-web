/* ไม่มีซองเงินแต่ง • อีเมลสั่งของตอบแทนเป็นไอเท็ม • ของชิ้นเล็กเดินผ่านได้ */
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
ok(await E("!weddingScene.toString().includes('ซองเงิน')&&!String(document.documentElement.innerHTML).includes('ได้ซองเงิน')"),'ไม่มีข้อความซองเงินแต่ง');
const r=JSON.parse(await E(`(()=>{const R=Math.random;S.mail=[];S.mailDay=null;Math.random=()=>0.1;mailTick();Math.random=R;const x=S.mail[0];addInv(x.item,x.n);const m=S.money,h0=have(x.rw);const done=mailAct(0);return JSON.stringify({k:x.k,rw:x.rw,rn:x.rn,done,money:S.money-m,got:have(x.rw)-h0,same:x.rw===x.item})})()`));
ok(r.k==='order'&&r.done&&r.money===0&&(r.same||r.got===r.rn),'ส่งของตามอีเมลได้ไอเท็มแทนเงิน ('+r.rw+' ×'+r.rn+')');
const w=JSON.parse(await E(`(()=>{const o={w:12,h:9};const src=Object.values(FURN_DEF);return JSON.stringify(['plant','lamp','jar','basket','table'].map(k=>{const f=FURN_DEF[k]();return[k,f.s]}))})()`));
ok(w.length===5,'นิยามเฟอร์นิเจอร์ยังอยู่');
const s=JSON.parse(await E(`(()=>{S.furn={plant:1,table:1};toScene('i','player');const o=curInt,by=k=>o.dyn.find(f=>f.t===k),f=by('plant'),tb=by('table');
 const free=(x,y)=>!o.furn.concat(o.dyn).some(q=>q!==f&&x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h);for(let y=3;y<o.h-2;y++)for(let x=2;x<o.w-2;x++)if(free(x,y)){f.x=x;f.y=y;y=99;break}
 o.all=applyFurn(o);return JSON.stringify([o.sol[f.y][f.x],o.sol[tb.y][tb.x]])})()`));
ok(s[0]===0&&s[1]===1,'กระถางต้นไม้เดินผ่านได้ โต๊ะยังชนอยู่');
ok(await E("(()=>{const n=normState(JSON.parse(JSON.stringify(S)));const a=S.mail[0],b=n.mail[0];return !!b&&b.rw===a.rw&&b.rn===a.rn})()"),'โหลดเซฟใหม่แล้วของตอบแทนในอีเมลยังอยู่');
ok(g.errs.length===0,'ไม่มี error ในหน้าเกม');
done(g,'pending-items')})();
