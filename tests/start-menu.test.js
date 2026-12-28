const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E,p}=g;await E("closeM&&closeM()");
for(const [w,h] of [[1200,720],[390,760]]){await p.setViewportSize({width:w,height:h});
 for(const id of ['base','seven','eight','nine','ten','eleven']){
  const open=s=>E(`(()=>{const t=strGet();t.hw=1;t.xo='${id}';t.xs=1;t.xt=1;t.xe=t.xe||{};t.xe['${id}']=S.day+50;cpPwr=1;cpSlp=0;cpOpen=[];cpTab='';cpMin=true;cpNet=0;cpStart=${s};computerMenu()})()`);
  await open(1);await p.waitForTimeout(150);
  const r=await E(`(()=>{const P=M.querySelector('.pcstart'),a=cpApps(),n=new Set([...P.querySelectorAll('.pli')].map(x=>x.dataset.n)),R=P.getBoundingClientRect(),i=P.querySelector('.pcsearch');i.value=a[0][2];i.dispatchEvent(new Event('input'));const vis=[...i.parentNode.querySelectorAll('.pli')].filter(x=>x.style.display!=='none').length;return {all:a.every(x=>n.has(x[2])),vis,inside:R.left>=-1&&R.right<=innerWidth+1&&R.top>=-1}})()`);
  await open(2);await p.waitForTimeout(150);
  const q=await E(`(()=>{const b=[...M.querySelectorAll('.pcstart .ppop button')];return b.length===5&&b.every(x=>{const r=x.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return h===x||x.contains(h)})})()`);
  ok(r.all&&r.vis>=1&&r.vis<=2&&r.inside&&q,`${w}px ${id}: every app, search, on screen, power menu clickable ${JSON.stringify(r)} ${q}`);
 }}
await done(g,'start-menu')})();
