// ไม่มีตัวเลือก "นอนบ้านเพื่อน" อีก — เลือกนอนแล้วส่งคำขอนอนปกติทันที
const {boot,ok,done}=require('./lib');
(async()=>{console.log('sleepnofriend');const g=await boot(),{E,p}=g;await E("closeM()");
 const r=await E(`(()=>{const t=MP._t,M=t.M;M.on=true;M.room='room-1';const sent=[];M.ws={readyState:1,send:s=>{try{sent.push(JSON.parse(s))}catch(e){}}};
  M.rp.clear();M.rp.set('f',{id:'f',uid:'U-f',name:'เพื่อนบ้านไกล',hsk:'i:player:zzz',x:0,y:0,tx:0,ty:0,wd:0,dir:'d',mv:false,mov:false,w:true,sc:'w',sit:false,look:t.cleanLook(null),tool:'',tier:0,hide:false});
  const txt0=document.body.innerText;t.sleepReq&&t.sleepReq();return JSON.stringify({sent:sent.filter(o=>/sleep|req/.test(o.type)).map(o=>[o.type,o.act,o.at]),txt:/นอนบ้านของ/.test(document.body.innerText)})})()`);
 const o=JSON.parse(r);console.log('  ',r);
 ok(!o.txt,'ไม่มีข้อความ "นอนบ้านของ …" (นอนบ้านเพื่อน) ในหน้าจอ');
 await E("MP._t.M.rp.clear();MP._t.M.on=false");
 await done(g,'sleepnofriend')})().catch(e=>{console.error(e);process.exit(1)});
