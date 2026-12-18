const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;
await E("closeM&&closeM();OPT.saver=0;OPT.fp=1;OPT.fp3=1;S.day=3;S.rain=0;S.min=12*60");
const ids='namfon,baitoey,mali,grocery,clinic,clothes,flower,temple,chai,player,phone,barn,khaohom,kla,tonkla,thee,phum,bath,tian,yuridorm,gafiew,tachat,yaisee,staffroom,kuti2,kutisuk,kutijai,city,hospital,school'.split(',');
let pe=0;for(const id of ids){await E(`toScene('i','${id}')`);await p.waitForTimeout(250);pe+=await E("FPG.pe||0");await E("toScene('w')")}
ok(pe===0,'เข้าห้อง 3D ครบ 30 ห้องไม่มี error');
const r=JSON.parse(await E(`(()=>{const bad=[];for(const id of ${JSON.stringify(ids)}){const o=mkInt(id),fl=(o.all||o.furn||[]).filter(f=>!F3FLAT[f.t]&&!F3WP[f.t]&&f.s!==0&&!['monk','rug','carpet','runner'].includes(f.t));for(let a=0;a<fl.length;a++)for(let c=a+1;c<fl.length;c++){const A=fl[a],B=fl[c],x=Math.min(A.x+A.w,B.x+B.w)-Math.max(A.x,B.x),y=Math.min(A.y+A.h,B.y+B.h)-Math.max(A.y,B.y);if(x>.15&&y>.15)bad.push(id+':'+A.t+'x'+B.t)}}return JSON.stringify(bad)})()`));
ok(r.length===0,'เฟอร์นิเจอร์ตั้งพื้นไม่ทับช่องกันในทุกห้อง'+(r.length?' → '+r.join(','):''));
ok((await E("F3ZO"))===0,'ตัวแปรเลื่อนความลึกของติดผนังรีเซ็ตเป็น 0');
done(g,'int-overlap3d')})().catch(e=>{console.error(e);process.exit(1)});
