const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
ok(await E("typeof fpBlink==='undefined'"),'no screen blink in first person');
const n=(hr,furn)=>E(`(()=>{const n=F3.n;f3sunPatch(${furn},12,9,[200,160,100],1,${hr});const c=F3.n-n;F3.n=n;return c})()`);
ok(await n(9,"[{t:'window',x:2,y:1,w:1}]")===12,'two panes of sunlight under a back-wall window');
ok(await n(9,"[{t:'window',x:2,y:5,w:1},{t:'bed',x:1,y:1}]")===0,'no patch for other furniture');
await done(g,'blink-indoor')})();
