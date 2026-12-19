const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM();OPT.saver=0;S.energy=999");
ok(await E("[1,29,30,59,60,89,90,100].map(f=>mineTheme(f).id).join()==='earth,earth,frost,frost,lava,lava,crystal,crystal'"),'ธีมถ้ำเปลี่ยนตามความลึก ดิน→น้ำแข็ง→ลาวา→คริสตัล');
const ids=[];
for(const fl of [5,35,65,95]){for(const fp of [0,1]){await E(`(()=>{enterMine(${fl});OPT.fp=${fp};OPT.fp3=1;P.x=15.5*TS;P.y=14*TS;dirty=1})()`);await p.waitForTimeout(500)}
 ids.push(await E("MINE.th.id+':'+(MINE.mons.length>0)+':'+(MINE.rocks.length>=15)"))}
ok(ids.join()==='earth:true:true,frost:true:true,lava:true:true,crystal:true:true','เข้าถ้ำ 4 ธีม ทั้ง 2D/3D มีหินและมอนสเตอร์');
ok((await E("FPG.pe||0"))===0,'วาดถ้ำทุกธีมไม่ error');
done(g,'minetheme')})().catch(e=>{console.error(e);process.exit(1)});
