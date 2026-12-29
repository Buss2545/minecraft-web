const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
ok(await E("(()=>{let max=0,shut=0;for(let t=0;t<6800;t+=10){const a=fpLidAmt(t);max=Math.max(max,a);if(a>0)shut++}return max>.9&&max<=1&&shut>20&&shut<50})()"),'blink is short and periodic');
const n=(hr,furn)=>E(`(()=>{const n=F3.n;f3sunPatch(${furn},12,9,[200,160,100],1,${hr});const c=F3.n-n;F3.n=n;return c})()`);
ok(await n(9,"[{t:'window',x:2,y:1,w:1}]")===12,'two panes of sunlight under a back-wall window');
ok(await n(9,"[{t:'window',x:2,y:5,w:1},{t:'bed',x:1,y:1}]")===0,'no patch for other furniture');
await done(g,'blink-indoor')})();
