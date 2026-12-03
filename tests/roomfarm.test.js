// ฟาร์มร่วมตามห้อง: ทุกคนในห้องเป็นสมาชิกฟาร์มของเจ้าของห้อง (หลายคน) + แบ่งผลผลิต
const {boot,ok,done}=require('./lib');
(async()=>{console.log('roomfarm');const g=await boot(),{E,p}=g;await E("closeM()");
 const T="MP._t";
 const RP=(id,uid,name)=>`{id:'${id}',uid:'${uid}',name:'${name}',x:0,y:0,tx:0,ty:0,wd:0,dir:'d',mv:false,mov:false,w:true,sc:'w',sit:false,look:MP._t.cleanLook(null),tool:'',tier:0,hide:false}`;
 // ---- ฝั่งสมาชิก ----
 await E(`(()=>{const t=${T};t.AUTH.user={uid:'U-guest',role:'user'};const M=t.M;M.on=true;M.room='room-3';M.hostUid='U-host';M.hostName='ลุงชัย';M.pvpHost=false;S.pt=null;S.pm=null;M.rp.clear();M.rp.set('hid',${RP('hid','U-host','ลุงชัย')})})()`);
 ok(await E(`${T}.rmGuest()&&!${T}.rmHost()`),'เข้าห้องของคนอื่น → เป็นสมาชิก (guest) อัตโนมัติ');
 ok(await E(`${T}.PLK().uid==='U-host'&&${T}.PLK().room===1`),'PLK = เจ้าของห้อง');
 ok(await E(`${T}.factOk('U-host')&&!${T}.factOk('U-x')`),'สมาชิกรับคำตอบจากเจ้าของห้องเท่านั้น');
 // ---- ฝั่งเจ้าของห้อง หลายสมาชิก ----
 await E(`(()=>{const t=${T};t.AUTH.user={uid:'U-host',role:'user'};const M=t.M;M.hostUid='U-host';M.pvpHost=true;M.rp.clear();M.rp.set('a',${RP('a','U-a','เอ')});M.rp.set('b',${RP('b','U-b','บี')});M.rp.set('c',${RP('c','','ไม่ล็อกอิน')})})()`);
 ok(await E(`${T}.rmHost()`),'เจ้าของห้อง');
 ok(await E(`${T}.rmPeers().length`)===2,'สมาชิกที่ล็อกอิน 2 คน (คนไม่มี uid ไม่นับ)');
 ok(await E(`${T}.factOk('U-a')&&${T}.factOk('U-b')&&!${T}.factOk('U-z')`),'รับคำขอช่วยงานจากสมาชิกทุกคนในห้อง');
 // ---- ส่งไร่ให้ทุกคน ----
 const sent=await E(`(async()=>{const t=${T},M=t.M;const out=[];M.ws={readyState:1,send:s=>{try{out.push(JSON.parse(s))}catch(e){}}};
   S.soil['10,10']={w:false,c:{t:Object.keys(CROPS)[0],d:1},td:1};t.FSG.chk=0;t.FSG.rm=null;t.fsTick(performance.now()+1000);await new Promise(r=>setTimeout(r,1200));return out.filter(o=>o.type==='farm').map(o=>o.to)})()`);
 ok(sent.includes('a')&&sent.includes('b')&&!sent.includes('c'),'ส่งข้อมูลไร่ให้สมาชิก a,b ('+sent+')');
 // ---- แบ่งผลผลิต: สมาชิกขอเก็บเกี่ยว เจ้าของห้องได้ส่วนแบ่ง ----
 const r=await E(`(()=>{const t=${T},M=t.M,cr=Object.keys(CROPS)[0],cd=CROPS[cr];S.soil['11,11']={w:true,c:{t:cr,d:cd.d},td:1};
   // ให้ inFarm ผ่านโดยใช้ตำแหน่งที่อยู่ในไร่จริง
   let fx=null;for(const k in S.soil){}
   const sent=[];M.ws={readyState:1,send:s=>{try{sent.push(JSON.parse(s))}catch(e){}}};
   const before=S.inv['crop:'+cr]|0;
   let x=11,y=11;if(!inFarm(x,y)){for(let yy=0;yy<48&&!fx;yy++)for(let xx=0;xx<64;xx++)if(inFarm(xx,yy)){fx=[xx,yy];break}if(fx){x=fx[0];y=fx[1];S.soil[x+','+y]={w:true,c:{t:cr,d:cd.d},td:1}}}
   t.onFact({uid:'U-a',from:'a',op:'harvest',x,y});
   const after=S.inv['crop:'+cr]|0;return {before,after,ack:sent.find(o=>o.type==='fact'&&o.op==='ok')?1:0,left:S.soil[x+','+y]&&S.soil[x+','+y].c?1:0,cr}})()`);
 ok(r.ack===1,'เจ้าของห้องตอบ ok ให้สมาชิก');
 ok(r.after===r.before+1,'เจ้าของห้องได้ส่วนแบ่ง +1 ('+r.before+'→'+r.after+')');
 // ---- คนนอกห้องสั่งงานไม่ได้ ----
 const r2=await E(`(()=>{const t=${T},M=t.M;const sent=[];M.ws={readyState:1,send:s=>{try{sent.push(JSON.parse(s))}catch(e){}}};t.onFact({uid:'U-z',from:'z',op:'water',x:12,y:12});return sent.length})()`);
 ok(r2===0,'คนไม่ได้อยู่ในห้องสั่งงานไม่ได้');
 // ---- ปาร์ตี้/แต่งงานเดิมมาก่อน ----
 await E(`(()=>{S.pt={uid:'U-a',name:'เอ',host:true}})()`);
 ok(await E(`!${T}.rmOn()&&${T}.PLK().uid==='U-a'`),'มีปาร์ตี้ 1 ต่อ 1 เดิม → ใช้ระบบเดิม ไม่ซ้อนกับห้อง');
 await E("S.pt=null");
 await E(`(()=>{S.pm={uid:'U-a',st:'married',name:'เอ'}})()`);
 ok(await E(`!${T}.rmOn()`),'แต่งงานแล้ว → ใช้ไร่ร่วมของคู่เดิม');
 await E("S.pm=null");
 // ---- ไม่ล็อกอิน ----
 await E(`${T}.AUTH.user=null`);ok(await E(`!${T}.rmOn()`),'ไม่ล็อกอิน → ยังไม่ผูกฟาร์มร่วม');
 await E(`${T}.M.rp.clear();${T}.M.on=false`);
 await done(g,'roomfarm')})().catch(e=>{console.error(e);process.exit(1)});
