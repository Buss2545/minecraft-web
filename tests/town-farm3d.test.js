// 3D: แปลงผักของ NPC, เมืองใหญ่ และเมืองต้นทาง ต้องแสดงเหมือน 2D
const { boot, ok, done } = require('./lib');
(async () => {
  const g = await boot(), { E, p, errs } = g;
  await E("OPT.fp=1;toScene('w');M.classList.remove('on');paused=false");
  const soil = await E("(()=>{const q=gfS().p['121,16']={t:1,c:null,wd:-1};const dry=fpFloorTile(121,16,PAL[season()]);q.wd=gfWd();const wet=fpFloorTile(121,16,PAL[season()]);return JSON.stringify([dry,wet,!!gfSoil(121,16),gfSoil(121,17)])})()");
  ok(soil === '[[138,94,56,1],[90,58,34,1],true,null]', 'แปลง NPC ที่ขุดแล้วเป็นดินใน 3D (แห้ง/เปียก): ' + soil);
  for (const id of ['city', 'hometown']) {
    await E(`toScene('i','${id}');M.classList.remove('on');paused=false;P.x=10*TS;P.y=10*TS;P.fa=-1.57`);
    await p.waitForTimeout(900);
  }
  ok(await E('(FPG.pe||0)') === 0, 'เรนเดอร์ 3D ของฟาร์มและสองเมืองไม่มี error');
  ok(errs.length === 0, 'ไม่มี pageerror ' + errs.slice(0, 2));
  await done(g, 'town-farm3d');
})();
