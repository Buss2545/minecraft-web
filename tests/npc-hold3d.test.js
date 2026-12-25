// 3D: ของในมือชาวบ้านต้องยึดกับตำแหน่งมือ (ทุกท่า ทุกจังหวะ)
const { boot, ok, done } = require('./lib');
(async () => {
  const g = await boot(), { E } = g;
  const acts = ['bowl', 'give', 'paint', 'fish', 'fiddle', 'hammer', 'tian', 'dine', 'book', 'phone', 'chart', 'ledger', 'bouquet', 'lift', 'sew', 'pot', 'fold', 'shop', 'msweep', 'mdrum', 'mwater', 'dig', 'sow', 'water', 'pluck', 'pray'];
  const bad = JSON.parse(await E(`(()=>{const bad=[];const n=F3.n;for(const k of ${JSON.stringify(acts)})for(const t of [0.3,1.4,2.7,10.7]){const ac=f3npcAct({k},t,{id:'x'}),by=(ac.kneel?-2.4*.055:ac.sit?-1.2*.055:0)+ac.hy,hands=[f3handPos(ac.al,-1,1,by),f3handPos(ac.ar,1,1,by)];
    F3.n=0;f3actProp(k,0,0,0,t,1,null,null,{al:ac.al,ar:ac.ar,by});let best=9;for(let i=0;i<F3.n;i++){const V=F3.V,o=i*9;for(const h of hands)best=Math.min(best,Math.hypot(V[o]-h[0],V[o+1]-h[1],V[o+2]-h[2]))}if(!(best<.12))bad.push(k+'@'+t+':'+best.toFixed(2))}F3.n=n;return JSON.stringify(bad)})()`));
  ok(bad.length === 0, 'ของทุกท่าอยู่ติดมือ ' + bad.join(' '));
  await done(g, 'npc-hold3d');
})();
