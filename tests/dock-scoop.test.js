const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{let f=null;for(let y=2;y<ground.length-2&&!f;y++)for(let x=2;x<ground[y].length-2&&!f;x++)for(const d of ['l','r','u','d']){const v=DV[d],a=ground[y+v[1]]&&ground[y+v[1]][x+v[0]];if(a===4&&ground[y][x]!==2&&ground[y][x]!==9&&ground[y][x]!==5&&ground[y][x]!==4){f=[x,y,d];break}}
  if(!f)return JSON.stringify({none:1});P.x=(f[0]+.5)*TS;P.y=(f[1]+.9)*TS;P.dir=f[2];S.hotbar=TOOLS.findIndex(t=>t.id==='can');S.energy=50;P.sw=null;act();return JSON.stringify({sw:!!P.sw})})()`));
 if(r.none)console.log('ไม่พบช่องทดสอบ');else ok(r.sw===false,'หันหน้าเข้าแป้นไม้ ไม่เล่นท่าตัก/รดน้ำ');
 await done(g,'dock')})().catch(e=>{console.error(e);process.exit(1)});
