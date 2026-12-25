// 3D: ทุกเทศกาลต้องวาดของตกแต่งได้โดยไม่มี error และเพิ่มชิ้นงานในฉาก
const { boot, ok, done } = require('./lib');
(async () => {
  const g = await boot(), { E, errs } = g;
  const r = JSON.parse(await E(`(()=>{toScene('w');const out={};for(const f of FEST){S.day=f.s*SL+f.d;S.min=1200;if(!festOn(f))S.min=720;const labs=[],n=F3.n,v0=vis3;F3.n=0;f3festdec(f,v0,labs,31,12);out[f.k]=[F3.n,labs.length];F3.n=n}return JSON.stringify(out)})()`.replace('v0=vis3', 'v0=()=>true')));
  for (const k of ['songkran', 'natsu', 'bangfai', 'harvest', 'loy', 'snow', 'newyear']) ok(r[k] && r[k][0] > 500, `เทศกาล ${k} มีของตกแต่งใน 3D: ${r[k]}`);
  ok(errs.length === 0, 'ไม่มี pageerror ' + errs.slice(0, 2));
  await done(g, 'fest3d');
})();
