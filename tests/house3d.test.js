const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;
await E("closeM&&closeM();OPT.fp=1;OPT.fp3=1;OPT.saver=0;S.day=3;S.min=12*60;S.rain=0");
for(const id of ['namfon','baitoey','mali','chai','khaohom','phum','kla','thee','tonkla']){
 await E(`(()=>{toScene('w');const b=BID['${id}'];P.x=(b.d+1)*TS;P.y=(b.y2+4.2)*TS;P.fa=-Math.PI/2;dirty=1})()`);
 await new Promise(r=>setTimeout(r,500));
 ok('3D บ้าน '+id+' วาดได้ไม่มี error',(await E("FPG.pe||0"))===0);}
ok('มี decor ครบ 9 หลัง',await E("typeof F3HD==='object'&&Object.keys(F3HD).length===9"));
done(g,'house3d')})().catch(e=>{console.error(e);process.exit(1)});
