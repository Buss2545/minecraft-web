const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;const errs=[];p.on('pageerror',e=>errs.push(String(e)));
 await E("closeM&&closeM()");
 const r=JSON.parse(await E(`(()=>{const o={};
  const txt=()=>M.innerText;
  /* วิทยุออนไลน์ส่วนตัว */
  radioPick();o.main=txt();
  radioList('anime');o.anime=txt();
  /* รายชื่อไทยจำลอง (ซ้ำ/สั้น/คุณภาพต่างกัน) */
  _thL=[{n:'คูลฟาเรนไฮต์',u:'https://a/1',b:64,c:'mp3'},{n:'คูล ฟาเรนไฮต์',u:'https://a/2',b:128,c:'aac'},{n:'Eazy FM',u:'https://a/3',b:32,c:'mp3'},{n:'!!',u:'https://a/4',b:64},{n:'ก',u:'https://a/5',b:64},{n:'Virgin Hitz',u:'https://a/6',b:192,c:'mp3'},{n:'ช่อง 9',u:'https://a/7',b:96,c:'mp3'}];_thC=null;
  const names=l=>thaiClean(l).map(x=>x.n);o.clean=names(_thL);
  _radioSort='pop';o.pop=thaiSorted(_thL).map(x=>x.n);_radioSort='name';o.name=thaiSorted(_thL).map(x=>x.n);_radioSort='br';o.br=thaiSorted(_thL).map(x=>x.n+':'+x.b);_radioSort='pop';
  o.keep=thaiClean(_thL).find(x=>/ฟาเรนไฮต์/.test(x.n)).b;
  /* โปรด / ล่าสุด */
  OPT.radFav=[];OPT.radRec=[];radioSelect({n:'Eazy FM',u:'https://a/3'});radioStop();o.rec=radRec().map(x=>x.n);radFavToggle();o.fav1=radFav().length;radioPick();o.mainFav=txt();radioList('fav');o.favL=txt();radFavToggle();o.fav0=radFav().length;
  radioThai();o.thai=txt();
  /* โซนญี่ปุ่น: ชื่ออักษรญี่ปุ่นต้องไม่ถูกตัดทิ้ง และแยกจากโซนไทย */
  _zl.JP=[{n:'NHK ラジオ第1',u:'https://j/1',b:64,c:'aac',z:'JP'},{n:'J-WAVE',u:'https://j/2',b:128,c:'aac',z:'JP'},{n:'ＮＨＫ ラジオ第１',u:'https://j/3',b:32,z:'JP'}];
  o.jpClean=thaiClean(_zl.JP).map(x=>x.n);radioZone('JP');o.jp=txt();o.jpZ=_radioZ;o.jpHasTh=/คูล|Eazy/.test(o.jp);
  radioSelect(_zl.JP[1]);radioStop();o.jpTag=RADIOS[RADIOS.length-1].n+'|'+RADIOS[RADIOS.length-1].z;
  radioZone('TH');o.thBack=txt();o.thZ=_radioZ;o.thHasJp=/J-WAVE|NHK/.test(o.thBack);
  radioPick();o.mainJp=txt();
  /* วิทยุหัวห้องไม่มีรายชื่อวิทยุออนไลน์ */
  try{MP&&MP.jbMenu&&MP.jbMenu();o.room=txt()}catch(e){o.roomErr=e.message}
  return JSON.stringify(o)})()`));
 ok(/อนิเมะ/.test(r.main)&&/วิทยุไทย/.test(r.main)&&/วิทยุญี่ปุ่น/.test(r.main)&&/วิทยุเกาหลี/.test(r.main)&&/วิทยุสากล/.test(r.main),'เมนูแบ่งโซน: อนิเมะ + ไทย + ญี่ปุ่น + เกาหลี + สากล');
 ok(/LISTEN\.moe/.test(r.anime),'หมวดอนิเมะแสดงสถานีในตัว');
 ok(r.clean.length===4&&!r.clean.includes('!!')&&!r.clean.includes('ก'),'ตัดชื่อซ้ำ/ชื่อสั้น/ไม่มีตัวอักษร: '+r.clean.join(' | '));
 ok(r.keep===128,'ชื่อซ้ำเก็บตัวที่เสียงคมสุด ('+r.keep+'k)');
 ok(/^[ก-๙]/.test(r.name[0])&&r.name[r.name.length-1]==='Virgin Hitz','เรียง ก–ฮ ทำงาน '+r.name.join(' | '));
 ok(r.br[0].endsWith(':192'),'เรียงเสียงคมสุดเอา bitrate สูงขึ้นก่อน '+r.br.join(' | '));
 ok(r.rec[0]==='Eazy FM','จำสถานีที่ฟังล่าสุด');
 ok(r.fav1===1&&/รายการโปรด \(1\)/.test(r.mainFav)&&/⭐ Eazy FM/.test(r.favL)&&r.fav0===0,'เพิ่ม/เอาออกรายการโปรดได้');
 ok(/เรียง:/.test(r.thai),'หน้าวิทยุไทยมีปุ่มเรียง');
 ok(!r.roomErr&&/วิทยุห้อง/.test(r.room||'')&&!/ไทยออนไลน์|วิทยุออนไลน์/.test(r.room||''),'วิทยุหัวห้องไม่มีรายชื่อวิทยุออนไลน์ปนอยู่ '+(r.roomErr||''));
 ok(r.jpClean.length===2&&r.jpClean.includes('J-WAVE'),'โซนญี่ปุ่นรองรับอักษรญี่ปุ่น: '+r.jpClean.join(' | '));
 ok(/วิทยุญี่ปุ่น/.test(r.jp)&&/J-WAVE/.test(r.jp)&&!r.jpHasTh&&r.jpZ==='JP','โซนญี่ปุ่นมีแต่สถานีญี่ปุ่น ไม่ปนไทย');
 ok(r.thZ==='TH'&&!r.thHasJp,'โซนไทยไม่มีสถานีญี่ปุ่นปน');
 ok(/J-WAVE 🇯🇵\|JP/.test(r.jpTag),'สถานีที่เลือกจำโซนของตัวเอง '+r.jpTag);
 ok(/\(3 สถานี\)|\(2 สถานี\)/.test(r.mainJp),'เมนูหลักบอกจำนวนสถานีของโซนที่โหลดแล้ว');
 ok(!errs.length,'ไม่มี page error '+errs.join('|'));
 await done(g,'radio-menu')})().catch(e=>{console.error(e);process.exit(1)});
