const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{let f=null;for(let y=2;y<ground.length-2&&!f;y++)for(let x=2;x<ground[y].length-2&&!f;x++)for(const d of ['l','r','u','d']){const v=DV[d],a=ground[y+v[1]]&&ground[y+v[1]][x+v[0]],b=ground[y+2*v[1]]&&ground[y+2*v[1]][x+2*v[0]];if(a===4&&(b===2||b===9||b===5)&&ground[y][x]!==2){f=[x,y,d];break}}
  if(!f)return JSON.stringify({none:1});P.x=(f[0]+.5)*TS;P.y=(f[1]+.9)*TS;P.dir=f[2];const w=waterT(),v=DV[f[2]];return JSON.stringify({f,ok:w.x===f[0]+2*v[0]&&w.y===f[1]+2*v[1]})})()`));
 if(r.none)console.log('ไม่มีช่องแบบนี้ ข้าม');else ok(r.ok,'ยืนหน้าแผ่นไม้ ตักน้ำช่องถัดไปได้');
 const w2=JSON.parse(await E(`(()=>{let f=null;for(let y=2;y<ground.length-2&&!f;y++)for(let x=2;x<ground[y].length-2&&!f;x++)for(const d of ['l','r','u','d']){const v=DV[d];if(ground[y+v[1]]&&ground[y+v[1]][x+v[0]]===4&&ground[y][x]===4){const b=ground[y+2*v[1]]&&ground[y+2*v[1]][x+2*v[0]];if(b!==2&&b!==9&&b!==5){f=[x,y,d];break}}}if(!f)return 'null';P.x=(f[0]+.5)*TS;P.y=(f[1]+.9)*TS;P.dir=f[2];const t=target(),w=waterT();return JSON.stringify(t.x===w.x&&t.y===w.y)})()`));
 ok(w2===true||w2===null,'แผ่นไม้ที่ไม่มีน้ำถัดไป ไม่ถือเป็นน้ำ');
 await done(g,'dock')})().catch(e=>{console.error(e);process.exit(1)});
