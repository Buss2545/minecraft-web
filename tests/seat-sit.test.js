const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM&&closeM();toScene('w')");
const r=JSON.parse(await E(`(()=>{const out={n:0,fail:[]};const list=SEATS.concat(PROPS.filter(p=>p.t==='bench'));list.forEach(b=>{
 P.sit=null;P.sw=null;P.dir='u';const cx=Math.floor(b.x+.5),cy=Math.floor(b.y)+1;P.x=(cx+.5)*TS;P.y=(Math.floor(b.y)+1.45)*TS;try{act()}catch(e){out.fail.push('ERR '+e.message)}
 out.n++;if(!P.sit)out.fail.push((b.seat?'seat ':'prop ')+b.x+','+b.y);P.sit=null});return JSON.stringify(out)})()`));
ok(r.n>0&&r.fail.length===0,'ม้านั่งนั่งได้ทุกตัว '+r.n+' ตัว '+JSON.stringify(r.fail));
await done(g,'seat-sit')})().catch(e=>{console.error(e);process.exit(1)});
