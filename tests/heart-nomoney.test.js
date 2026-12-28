const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM&&closeM()");
/* เล่นคัตซีนหัวใจทุกระดับของตัวละครที่จีบได้ โดยข้ามฉากทันที แล้วดูว่าเงินไม่เพิ่ม */
await E("window.__ps=playScene;playScene=(s,cb)=>cb&&cb();window.__t=[];window.__tt=toast;toast=m=>__t.push(String(m));void 0");
const r=await E("(()=>{const R=NPCS.concat(SK).filter(n=>n.rom),m0=S.money;let n=0;R.forEach(x=>[3,5,7,10].forEach(l=>{if(heartData(x,l)){playHeart(x,l);n++}}));return {who:R.length,n,d:S.money-m0,txt:__t.join('|')}})()");
ok(r.who===9&&r.n===36,'9 people x 4 heart scenes ('+r.who+'/'+r.n+')');
ok(r.d===0,'no money from heart scenes');
ok(!/บาท|฿|เงิน|ค่าขนม|ค่าความรู้|ค่าช่วย/.test(r.txt),'no money wording in reward messages');
ok(await E("NPCS.filter(n=>n.rom).every(n=>!/เงินค่าขนม/.test(JSON.stringify(heartData(n,5).lines)))"),'no money in five-heart lines');
await done(g,'heart-nomoney')})();
