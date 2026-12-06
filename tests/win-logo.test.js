const {boot,done,ok}=require('./lib');
(async()=>{const g=await boot(),{E}=g;await E("closeM()");
 const r=JSON.parse(await E(`(()=>{const o={logos:{},tb:{}};for(const id of WIN_IDS){o.logos[id]=!!winLogo(id,24).querySelector('svg path,svg rect');}
  for(const id of WIN_IDS){const t=strGet();t.xo=id;t.xs=1;t.xt=1;t.xe=t.xe||{};t.xe[id]=S.day+50;cpPwr=1;cpSlp=0;cpTab='';cpMin=true;cpStart=0;cpOpen=[];computerMenu();const st=M.querySelector('.pctk .st');o.tb[id]=!!(st&&st.querySelector('svg'))&&M.querySelector('.card.pcwin').classList.contains('os-'+id)}
  o.orb=!!winOrb(34).querySelector('circle');return JSON.stringify(o)})()`));
 for(const id of Object.keys(r.logos))ok(r.logos[id],'โลโก้ '+id);
 for(const id of Object.keys(r.tb))ok(r.tb[id],'แถบงาน '+id+' มีปุ่มเริ่มแบบโลโก้');
 ok(r.orb,'ออร์บ Windows 7');
 await done(g,'win-logo')})().catch(e=>{console.error(e);process.exit(1)});
