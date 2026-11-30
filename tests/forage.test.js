// ของป่า (ของเก็บตามพื้น): วาดใหม่ทั้ง 14 ชนิด — ไม่มีสีดำเกินออกมา • สมดุล/อยู่ในช่อง • โยกตามทิศลม
const {boot,ok,done}=require('./lib');
(async()=>{const g=await boot(),E=g.E,wait=ms=>g.p.waitForTimeout(ms);
 await E("closeM()");
 const keys=JSON.parse(await E("JSON.stringify(Object.keys(FORAGE))"));
 ok(keys.length===14,'ของป่ามี 14 ชนิด');

 // ---------- วาดทีละชนิดลงผ้าใบเปล่า แล้วตรวจพิกเซล ----------
 const rep=JSON.parse(await E(`(()=>{
  const out={};const px=(id,vx,s)=>{WIND.s=s;WIND.vx=vx;WIND.gust=0;time=3.3;const c=document.createElement('canvas');c.width=64;c.height=64;const g2=c.getContext('2d');
   const pn=performance.now;performance.now=()=>1e9; /* ไม่ให้ประกายสุ่มโผล่ */
   try{drawForage(g2,'for:'+id,16,16)}finally{performance.now=pn}
   const d=g2.getImageData(0,0,64,64).data;let n=0,dark=0,x0=99,x1=-1,y0=99,y1=-1,sx=0,sn=0;
   for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4,a=d[i+3];if(a>40){n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(a>200&&d[i]<46&&d[i+1]<46&&d[i+2]<46)dark++;if(y-16<14&&a>200){sx+=x;sn++}}}
   return{n,dark,x0:x0-16,x1:x1-16,y0:y0-16,y1:y1-16,cx:sn?sx/sn-16:0}};
  const keep={s:WIND.s,vx:WIND.vx,g:WIND.gust,t:time};
  for(const k of Object.keys(FORAGE)){out[k]={calm:px(k,0,.25),L:px(k,-.8,.9),R:px(k,.8,.9)}}
  WIND.s=keep.s;WIND.vx=keep.vx;WIND.gust=keep.g;time=keep.t;
  return JSON.stringify(out)})()`));
 const names=Object.keys(rep);
 ok(names.every(k=>rep[k].calm.n>120),'ทุกชนิดวาดออกมาได้ (ไม่ว่างเปล่า)');
 const darkBad=names.filter(k=>rep[k].calm.dark>0||rep[k].L.dark>0||rep[k].R.dark>0);
 ok(darkBad.length===0,'ไม่มีสีดำ/ขอบดำเกินออกมาในชนิดไหนเลย'+(darkBad.length?' ('+darkBad.map(k=>k+':'+rep[k].calm.dark).join(', ')+')':''));
 const out=names.filter(k=>{const c=rep[k].calm;return c.x0<-2||c.x1>34||c.y0<-1||c.y1>31});
 ok(out.length===0,'ทุกชนิดอยู่ในกรอบช่อง 32px ไม่ล้นข้าง'+(out.length?' ('+out.map(k=>k+JSON.stringify(rep[k].calm)).join(' ')+')':''));
 const grounded=names.filter(k=>rep[k].calm.y1<26||rep[k].calm.y1>31);
 ok(grounded.length===0,'ทุกชนิดวางบนพื้น (เงา/โคนอยู่ระดับเดียวกัน)');
 const hs=names.map(k=>rep[k].calm.y1-rep[k].calm.y0),ws=names.map(k=>rep[k].calm.x1-rep[k].calm.x0);
 ok(Math.min(...hs)>=14&&Math.max(...hs)<=31&&Math.min(...ws)>=17&&Math.max(...ws)<=34,'ขนาดสมดุลกัน สูง '+Math.min(...hs)+'–'+Math.max(...hs)+' กว้าง '+Math.min(...ws)+'–'+Math.max(...ws)+' px');

 // ---------- โยกตามลม ----------
 const sway=['kut','jasmine','bamboo','pandan','lemongrass','galangal','orchid','banana','mango','lotus','tamarind'];
 const noSway=sway.filter(k=>Math.abs(rep[k].R.cx-rep[k].L.cx)<.15);
 ok(noSway.length===0,'พืชทุกชนิดโยกตามลมต่างกันเมื่อลมเปลี่ยนทิศ'+(noSway.length?' (ไม่ขยับ: '+noSway.join(',')+')':''));
 const lean=['kut','jasmine','pandan','lemongrass','orchid','galangal','mango'].filter(k=>!(rep[k].R.cx>rep[k].L.cx));
 ok(lean.length===0,'ลมพัดไปทางขวา ยอด/ใบเอนไปทางขวา (ซ้ายก็เอนซ้าย)'+(lean.length?' ('+lean.join(',')+')':''));
 const calmVs=sway.filter(k=>Math.abs(rep[k].R.cx-rep[k].calm.cx)<.05&&Math.abs(rep[k].L.cx-rep[k].calm.cx)<.05);
 ok(calmVs.length===0,'ลมแรงเอนมากกว่าลมสงบ');
 const strong=['pandan','lemongrass','kut'].every(k=>Math.abs(rep[k].R.cx-rep[k].L.cx)>=.8);
 ok(strong,'ใบเตย/ตะไคร้/ผักกูด เอนเห็นชัดในลมแรง');

 // ---------- ในเกมจริง: วางของป่าทุกชนิดแล้ววาดหลายเฟรม ไม่มี error + เก็บได้ปกติ ----------
 await E(`(()=>{const [sx,sy]=(()=>{for(let y=-12;y<40;y++)for(let x=-18;x<150;x++){let o=true;for(let j=0;j<=3&&o;j++)for(let i=0;i<=8;i++)if(!grBase(x+i,y+j)||farmRectAt(x+i,y+j)){o=false;break}if(o)return[x,y]}return[0,0]})();
  S.forage={};Object.keys(FORAGE).forEach((k,i)=>{S.forage[(sx+1+i%7)+','+(sy+1+(i>6?2:0))]='for:'+k});
  window.__fs=[sx,sy];P.x=(sx+4)*TS;P.y=(sy+4.2)*TS;P.dir='u'})()`);
 await wait(900);
 await E("WIND.s=.8;WIND.vx=.7;WIND.gust=.5");await wait(700);
 ok(await E("Object.keys(S.forage).length===14"),'วางของป่าครบ 14 ชนิดในโลก');
 // เก็บของป่า: เล็งช่องแรกแล้วกดทำ
 await E(`(()=>{const [sx,sy]=window.__fs;S.hotbar=7;P.x=(sx+1.5)*TS;P.y=(sy+2.6)*TS;P.dir='u';P.sw=null;delete S.inv['for:kut']})()`);
 await E('pressA()');await wait(900);
 ok(await E("(S.inv['for:kut']|0)===1&&!Object.values(S.forage).includes('for:kut')"),'ยังเก็บของป่าได้ตามปกติ');
 await done(g,'forage')})();
