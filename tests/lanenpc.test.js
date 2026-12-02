// รถเข็นพี่ก้อยไม่ขวางถนน • NPC ไม่ยืนบนเลนรถ • NPC หลบรถที่วิ่งเข้ามา
const {boot,ok,done}=require('./lib');
(async()=>{console.log('lanenpc');const g=await boot(),{E,p}=g;
 await E("closeM();S.day=3;S.min=6*60+50;S.rain=false;toScene('w');P.x=-9*TS;P.y=3*TS");
 ok(await E("(()=>{const k=koyPos();return !onLane(Math.floor(k.cx/TS),Math.floor(k.cy/TS))})()"),'รถเข็นพี่ก้อยจอดนอกถนน');
 for(let i=0;i<40;i++)await E("koyStep(.5)");
 ok(await E("(()=>{const k=koyPos();return !onLane(Math.floor(k.cx/TS),Math.floor(k.cy/TS))})()"),'รถเข็นยังอยู่นอกถนนหลังรอสักพัก');
 ok(await E("(()=>{const k=koyPos();return k.cx<(KOY_HUT.x0+KOY_HUT.w)*TS})()"),'รถเข็นอยู่ฝั่งเพิง ไม่ล้ำไปทางถนน');
 // จุดยืนทุก loc ไม่อยู่บนเลนรถ
 const bad=await E("(()=>{const o=[];for(const loc of Object.keys(LOC)){if(/^alms|^fx_|dock|pier/.test(loc))continue;for(const n of NPCS.slice(0,6)){const s=standSpot(loc,n);if(onLane(s.tx,s.ty)&&!onLane(Math.floor(LOC[loc][0]),Math.floor(LOC[loc][1]),.75))o.push(loc)}}return [...new Set(o)]})()");
 ok(bad.length===0,'จุดยืน NPC เลี่ยงเลนรถ'+(bad.length?' ผิด: '+bad:''));
 // NPC ยืนกลางเลน + รถวิ่งเข้ามา → ขยับออก
 const r=await E("(()=>{const n=NPCS[0],r=S.npcR[n.id];r.inside=null;r.moving=false;r.x=40.5*TS;r.y=14.5*TS;P.x=40*TS;P.y=5*TS;CARS.length=0;TRAF.live.clear();const c={id:'t',ri:0,s:1,L:99,x:34,y:14.5,dir:'r',al:1,k:'car',col:'#c33',pax:0,hk:0};const y0=r.y;for(let i=0;i<120;i++){c.x=34+i*.05;trafDodge(c,1,0)}return [y0,r.y,TRAF.hk]})()");
 ok(Math.abs(r[1]-r[0])>=10,'NPC ที่ยืนขวางเลนขยับหลบ ('+(r[1]-r[0]).toFixed(1)+'px)');
 ok(r[2]>0,'รถบีบแตรเตือน NPC');
 await done(g,'lanenpc')})().catch(e=>{console.error(e);process.exit(1)});
