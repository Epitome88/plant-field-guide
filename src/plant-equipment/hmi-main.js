const G=3.4;
//@COMMON
initSvg(null);
CO={L:-88,R:88,top:-66,bot:32,gap:13.5};
const TS=10;// sim seconds per real second
const S={ds:'conv',as:'raw',t:0,up:false,tUp:0,p201:true,p202:false,T:150,trip:false,al:{},acts:[],horn:false,sil:false,tAct:null,chT:0,chOn:false};
const cfg=()=>({st:$('st').checked,ch:$('ch').checked});
PARTS=[
{n:1,name:'Console desk',c:'#8E99A4',a:()=>[0,1.8,2.2],does:'Operator workstation laid out so the most-used displays are directly ahead.',fails:'Cluttered with unrelated screens; glare; poor chair and reach.',tip:'ISO 11064 covers console layout and viewing angles.',spec:'Three-screen console.'},
{n:2,name:'Wall overview display',c:'#5B6670',a:()=>[0,-4.6,10.6],does:'Level 1 overview of the whole area so the whole team shares the same picture.',fails:'Too much detail to read from a distance.',tip:'Overview screens show key values against targets, trends and alarm counts, not detailed P&IDs.',spec:'85 in screen.'},
{n:3,name:'Process graphic monitor',c:'#3E86C9',a:()=>[-3.6,0.4,6],does:'Level 2 unit display: the reactor and its cooling.',fails:'Bright colours everywhere hide the one thing that\'s abnormal.',tip:'Colour should mean something; if everything is coloured, nothing is.',spec:'27 in.'},
{n:4,name:'Alarm summary monitor',c:'#D24A3C',a:()=>[0,0.4,6],does:'Lists active alarms with time, tag, message, priority and state.',fails:'Floods to hundreds of lines in an upset.',tip:'Sort by priority, then time; filter by area; show the operator action.',spec:'Dedicated alarm screen.'},
{n:5,name:'Trend monitor',c:'#2F9E5B',a:()=>[3.6,0.4,6],does:'Trends of key variables show direction and rate of change.',fails:'Auto-scaled axes that make noise look like a crisis.',tip:'Fix trend scales to the normal operating range.',spec:'—'},
{n:6,name:'Alarm beacon and horn',c:'#E0533A',a:()=>[5.6,-1,9.4],does:'Draws attention to new alarms, with a distinct tone per priority.',fails:'Permanently silenced or taped over because of nuisance alarms.',tip:'Fix the nuisance alarms instead of defeating the horn.',spec:'Two-tone horn.'},
{n:7,name:'Alarm keypad',c:'#C9A227',a:()=>[2.8,2.6,2.3],does:'Silence and acknowledge keys.',fails:'"Ack all" pressed without reading.',tip:'Acknowledge means "I have seen this and own it", not "make the noise stop".',spec:'—'},
{n:8,name:'Servers: alarm server and historian',c:'#3A4048',a:()=>[-9,-1,5],does:'Store every alarm event and process value for KPIs and incident review.',fails:'Nobody looks at the data.',tip:'A weekly top-10 "bad actor" alarm report drives improvement.',spec:'Redundant servers.'}
];
wireUI();legend();
seg('data-ds',v=>{S.ds=v;});seg('data-as',v=>{S.as=v;});
$('bUp').addEventListener('click',()=>{if(S.up)return;S.up=true;S.p201=false;S.tUp=S.t;S.tAct=null;});
$('bStart').addEventListener('click',()=>{if(!S.p202){S.p202=true;if(S.up&&S.tAct===null)S.tAct=S.t-S.tUp;}});
$('bAck').addEventListener('click',()=>{for(const k in S.al)S.al[k].ack=true;});
$('bSil').addEventListener('click',()=>{S.sil=true;});
$('bRst').addEventListener('click',()=>{Object.assign(S,{up:false,p201:true,p202:false,T:150,trip:false,al:{},acts:[],tAct:null,sil:false});});
// alarm definitions: id, tag, raw msg, rat msg, rat priority ('H','M','L', null = suppressed), condition
const DEF=[
['A1','P-201','MOTOR TRIP','TRIPPED: START STANDBY P-202','H',s=>!s.p201&&s.up],
['A2','P-201','RUN FEEDBACK LOST',null,null,s=>!s.p201&&s.up],
['A3','FI-201','CW FLOW LOW',null,'sup',s=>!s.cw],
['A4','FI-201','CW FLOW LOW LOW',null,'sup',s=>!s.cw&&s.t-s.tUp>20],
['A5','PI-202','CW SUPPLY PRESS LOW',null,'sup',s=>!s.cw],
['A6','TI-203','CW RETURN TEMP HIGH',null,'sup',s=>!s.cw&&s.t-s.tUp>60],
['A7','TI-101','REACTOR TEMP HIGH','REACTOR TEMP HIGH','M',s=>s.T>175],
['A8','TI-101','REACTOR TEMP HIGH HIGH','HH: FEED TRIPS AT 210 °F','H',s=>s.T>195],
['A9','TI-102','JACKET TEMP HIGH',null,null,s=>s.T>170],
['A10','PI-101','REACTOR PRESS HIGH','REACTOR PRESS HIGH','L',s=>s.T>185],
['A11','LI-101','REACTOR LEVEL HIGH',null,null,s=>s.T>188],
['A12','XS-101','FEED TRIPPED','FEED TRIPPED: REACTOR SHUT DOWN','H',s=>s.trip],
['S1','TI-305','BAD PV',null,null,(s,c)=>c.st],['S2','LI-410','LEVEL LOW',null,null,(s,c)=>c.st],['S3','FI-512','FLOW DEVIATION',null,null,(s,c)=>c.st],['S4','AI-105','ANALYZER FAULT',null,null,(s,c)=>c.st],['S5','PDI-330','FILTER DP HIGH',null,null,(s,c)=>c.st],
['C1','PI-220','HEADER PRESS HIGH',null,null,(s,c)=>c.ch&&s.chOn]];
function step(dt){const c=cfg();const sdt=dt*TS;S.t+=sdt;
  S.cw=S.p201||S.p202;
  if(S.trip)S.T+=(140-S.T)*Math.min(1,sdt*0.01);else if(S.cw)S.T+=(150-S.T)*Math.min(1,sdt*0.03);else S.T+=0.22*sdt;
  if(S.T>=210&&!S.trip)S.trip=true;
  if(c.ch){S.chT+=sdt;if(S.chT>14){S.chT=0;S.chOn=!S.chOn;}}else S.chOn=false;
  for(const d of DEF){const [id,tag,mr,mq,pr,cond]=d;let on=!!cond(S,c);let pri='H',msg=mr;
    if(S.as==='rat'){if(pr===null||pr==='sup'){on=false;}else{pri=pr;msg=mq;}}
    const a=S.al[id];if(on&&!a){S.al[id]={tag,msg,pri,time:S.t,ack:false};S.acts.push(S.t);S.sil=false;}else if(on&&a){a.msg=msg;a.pri=pri;}else if(!on&&a){delete S.al[id];}}
  S.acts=S.acts.filter(x=>S.t-x<=600);
  S.unack=Object.values(S.al).filter(a=>!a.ack).length;S.horn=S.unack>0&&!S.sil;}
// ---------- chart (HMI) ----------
const hhmm=t=>{const s=Math.floor(36000+t);const h=Math.floor(s/3600)%24,m=Math.floor(s/60)%60,ss=s%60;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(ss).padStart(2,'0')}`;};
function chart(){const c=cfg();const hp=S.ds==='hp';let g=`<g font-family="IBM Plex Mono, monospace" font-size="9">`;
  // background
  g+=`<rect x="0" y="0" width="300" height="340" fill="${hp?'#D9DCDF':'#14306A'}"/>`;
  const fg=hp?'#3A4048':'#FFFFFF';const line=hp?'#8E99A4':'#00E5FF';
  g+=`<text x="8" y="16" fill="${fg}" font-weight="700">REACTOR R-101 · COOLING</text>`;
  // reactor
  const vx=150,vy=150;const tcol=hp?(S.T>195?'#D24A3C':S.T>175?'#E2C25A':fg):(S.T>175?'#FF3030':'#FFFF00');
  g+=hp?`<rect x="${vx-40}" y="${vy-70}" width="80" height="130" rx="18" fill="#C8CDD2" stroke="#5B6670" stroke-width="2"/><rect x="${vx-48}" y="${vy-40}" width="96" height="90" rx="10" fill="none" stroke="#5B6670" stroke-width="1.5" stroke-dasharray="4 3"/>`
    :`<defs><linearGradient id="vg" x1="0" x2="1"><stop offset="0" stop-color="#1E7BFF"/><stop offset=".5" stop-color="#9FD0FF"/><stop offset="1" stop-color="#1E5ACF"/></linearGradient></defs><rect x="${vx-40}" y="${vy-70}" width="80" height="130" rx="18" fill="url(#vg)" stroke="#FFFFFF" stroke-width="2"/><rect x="${vx-48}" y="${vy-40}" width="96" height="90" rx="10" fill="none" stroke="#FF8C00" stroke-width="3"/>`;
  g+=`<text x="${vx}" y="${vy-76}" text-anchor="middle" fill="${fg}">R-101</text>`;
  // temperature indicator
  if(hp){const bx=vx+56,by=vy-60,bh=100;g+=`<rect x="${bx}" y="${by}" width="14" height="${bh}" fill="#E3E6E9" stroke="#8E99A4"/><rect x="${bx}" y="${by+bh*(1-(160-100)/150)}" width="14" height="${bh*(20/150)}" fill="#B9C1C9"/>`;const yv=by+bh*(1-(Math.min(250,S.T)-100)/150);g+=`<path d="M${bx-6} ${yv-5} l6 5 l-6 5 z" fill="${tcol}"/><text x="${bx+20}" y="${by+10}" fill="${fg}">TI-101</text><text x="${bx+20}" y="${by+24}" fill="${tcol}" font-weight="700">${S.T.toFixed(0)} °F</text>`;
    if(S.T>175){const ic=S.T>195?`<path d="M${bx+20} ${by+44} l8 -14 l8 14 z" fill="#D24A3C"/>`:`<path d="M${bx+28} ${by+30} l8 8 l-8 8 l-8 -8 z" fill="#E2C25A"/>`;g+=ic;}}
  else g+=`<rect x="${vx+50}" y="${vy-58}" width="70" height="22" fill="#000" stroke="${tcol}" stroke-width="${S.T>175&&Math.sin(S.t)>0?3:1}"/><text x="${vx+85}" y="${vy-43}" text-anchor="middle" fill="${tcol}" font-weight="700">${S.T.toFixed(1)}°F</text>`;
  // pumps and CW lines
  const pump=(x,y,on,nm)=>hp?`<circle cx="${x}" cy="${y}" r="13" fill="${on?'#5B6670':'#FFFFFF'}" stroke="#3A4048" stroke-width="2"/><path d="M${x} ${y-13} h16" stroke="#3A4048" stroke-width="2"/><text x="${x}" y="${y+28}" text-anchor="middle" fill="${fg}">${nm}</text><text x="${x}" y="${y+40}" text-anchor="middle" fill="${fg}">${on?'RUN':'STOP'}</text>`+((!on&&nm==='P-201'&&S.up)?`<path d="M${x+14} ${y-26} l8 -14 l8 14 z" fill="#D24A3C"/>`:'')
    :`<circle cx="${x}" cy="${y}" r="13" fill="${on?'#00FF40':'#FF2020'}" stroke="#FFF" stroke-width="2"/><path d="M${x} ${y-13} h16" stroke="#FFF" stroke-width="2"/><text x="${x}" y="${y+28}" text-anchor="middle" fill="${fg}">${nm}</text>`;
  g+=`<path d="M40 250 H70 M40 300 H70 M86 250 H110 V190 H${vx-48} M86 300 H110" fill="none" stroke="${S.cw?line:(hp?'#C8CDD2':'#406080')}" stroke-width="${hp?2:4}"/><path d="M${vx+48} ${vy-20} H270 V290" fill="none" stroke="${line}" stroke-width="${hp?2:4}" opacity="${S.cw?1:0.4}"/>`;
  g+=pump(70,250,S.p201,'P-201')+pump(70,300,S.p202,'P-202');
  g+=`<text x="120" y="320" fill="${fg}">CW flow ${S.cw?'1,200':'0'} gpm</text>`;
  if(S.trip)g+=`<text x="${vx}" y="${vy+10}" text-anchor="middle" fill="${hp?'#D24A3C':'#FF3030'}" font-weight="700">TRIPPED</text>`;
  // trend mini
  // alarm summary
  const ax=306;g+=`<rect x="${ax}" y="0" width="254" height="340" fill="${hp?'#E3E6E9':'#000000'}"/>`;
  const list=Object.values(S.al).sort((a,b)=>S.as==='rat'?(('HML'.indexOf(a.pri)-'HML'.indexOf(b.pri))||b.time-a.time):b.time-a.time);
  g+=`<text x="${ax+6}" y="14" fill="${hp?'#3A4048':'#FFF'}" font-weight="700">ALARM SUMMARY  ${list.length} active · ${S.unack} unacked</text>`;
  const pc={H:'#D24A3C',M:'#E2C25A',L:'#8E6FC1'};
  list.slice(0,17).forEach((a,i)=>{const y=30+i*17;const blink=!a.ack&&Math.sin(S.t*0.9)>0;const col=pc[a.pri];
    g+=`<rect x="${ax+2}" y="${y-11}" width="250" height="15" fill="${blink?col:'none'}" opacity="${blink?0.35:1}"/>`;
    g+=a.pri==='H'?`<path d="M${ax+6} ${y+1} l6 -10 l6 10 z" fill="${col}"/>`:a.pri==='M'?`<path d="M${ax+12} ${y-10} l6 5.5 l-6 5.5 l-6 -5.5 z" fill="${col}"/>`:`<rect x="${ax+6}" y="${y-9}" width="11" height="10" fill="${col}"/>`;
    g+=`<text x="${ax+22}" y="${y}" fill="${hp?'#1E2A22':'#FFF'}" font-size="8">${hhmm(a.time).slice(3)} ${a.tag} ${a.msg.slice(0,26)}</text>`;});
  if(list.length>17)g+=`<text x="${ax+6}" y="332" fill="${hp?'#B4235A':'#FF6060'}">+ ${list.length-17} more alarms below…</text>`;
  if(S.as==='rat'&&c.st)g+=`<text x="${ax+6}" y="332" fill="#5B6670">5 alarms out of service (work orders open)</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const hp=S.ds==='hp';const t=S.t;
  g+=polyS([[-12,-6,0],[12,-6,0],[12,6,0],[-12,6,0]],`fill="currentColor" opacity=".05"`);
  // servers
  g+=part(8,boxS(-11,-8,-3,0,0,8.5,['#5B6670','#2A3036','#3A4048'])+(()=>{let s='';for(let k=0;k<6;k++)s+=polyS([[-10.6,0.02,7.6-k*1.2],[-8.4,0.02,7.6-k*1.2],[-8.4,0.02,7.2-k*1.2],[-10.6,0.02,7.2-k*1.2]],`fill="#1A1F24"`)+polyS(circ(-8.8,7.4-k*1.2,0.1,6).map(p=>[p[0],0.03,p[2]]),`fill="${Math.sin(S.t*0.7+k)>0?'#2F9E5B':'#1A1F24'}"`);return s;})());
  // wall display
  g+=part(2,boxS(-6,6,-5,-4.6,7,13,['#3A4048','#2A3036','#2A3036'])+polyS([[-5.7,-4.58,7.3],[5.7,-4.58,7.3],[5.7,-4.58,12.7],[-5.7,-4.58,12.7]],`fill="${hp?'#D9DCDF':'#14306A'}"`)+(()=>{let s='';const cols=hp?['#8E99A4','#8E99A4',S.T>175?'#E2C25A':'#8E99A4']:['#00E5FF','#FFFF00','#FF8C00'];for(let k=0;k<3;k++)s+=polyS([[-5+k*3.8,-4.57,8.2],[-2.2+k*3.8,-4.57,8.2],[-2.2+k*3.8,-4.57,11.6],[-5+k*3.8,-4.57,11.6]],`fill="none" stroke="${cols[k]}" stroke-width="1"`);return s;})()+tYp(0,-4.57,12.2,'AREA 1 OVERVIEW',0.9,hp?'#3A4048':'#FFFFFF'));
  // desk
  g+=part(1,boxS(-6.5,6.5,-1,3,2.6,3,['#A3ADB7','#7E8893','#8E99A4'])+boxS(-6.3,-5.5,-0.8,2.8,0,2.6,['#8E99A4','#5B6670','#6E7F90'])+boxS(5.5,6.3,-0.8,2.8,0,2.6,['#8E99A4','#5B6670','#6E7F90']));
  // monitors
  const mon=(x,ang,fill,inner)=>boxS(x-1.7,x+1.7,-0.2,0.2,4,7.4,['#2A3036','#1A1F24','#2A3036'])+polyS([[x-1.55,0.22,4.15],[x+1.55,0.22,4.15],[x+1.55,0.22,7.25],[x-1.55,0.22,7.25]],`fill="${fill}"`)+(inner||'')+boxS(x-0.2,x+0.2,-0.1,0.1,3,4,['#2A3036','#1A1F24','#2A3036']);
  g+=part(3,mon(-3.6,0,hp?'#D9DCDF':'#14306A',polyS([[-4.4,0.24,4.6],[-3.4,0.24,4.6],[-3.4,0.24,6.6],[-4.4,0.24,6.6]],`fill="${hp?'#C8CDD2':'#1E7BFF'}"`)+polyS(circ(-2.6,5,0.3,8).map(p=>[p[0],0.24,p[2]]),`fill="${hp?(S.p201?'#5B6670':'#FFF'):(S.p201?'#00FF40':'#FF2020')}"`)));
  const nAl=Object.keys(S.al).length;
  g+=part(4,mon(0,0,hp?'#E3E6E9':'#000',(()=>{let s='';for(let k=0;k<Math.min(10,nAl);k++){const a=Object.values(S.al)[k];s+=polyS([[-1.4,0.24,7-k*0.28],[1.4,0.24,7-k*0.28],[1.4,0.24,6.82-k*0.28],[-1.4,0.24,6.82-k*0.28]],`fill="${{H:'#D24A3C',M:'#E2C25A',L:'#8E6FC1'}[a.pri]}" opacity="${a.ack?0.5:(Math.sin(S.t*0.9)>0?1:0.3)}"`);}return s;})()));
  g+=part(5,mon(3.6,0,hp?'#D9DCDF':'#14306A',`<path d="${path3([[2.2,0.24,5],[3,0.24,5],[3.8,0.24,5+Math.min(1.8,(S.T-150)/40)],[4.8,0.24,5+Math.min(1.8,(S.T-150)/30)]])}" fill="none" stroke="${hp?'#3A4048':'#FFFF00'}" stroke-width="1"/>`));
  // keyboard & keypad
  g+=boxS(-2,1.6,1.4,2.6,3,3.2,['#3A4048','#2A3036','#2A3036']);
  g+=part(7,boxS(2.2,3.6,1.6,2.6,3,3.3,['#C9A227','#9C7C17','#B08D1C'])+polyS(circ(2.6,0,0.25,8).map(p=>[p[0],2.1,3.32+p[2]*0]),`fill="#D24A3C"`));
  // beacon
  const flash=S.horn&&Math.sin(S.t*2)>0;
  g+=part(6,boxS(5.4,5.8,-1.2,-0.8,7.4,8.4,['#8E99A4','#5B6670','#6E7F90'])+polyS(zCyl(5.6,-1,0.5,8.4,9.6),`fill="${flash?'#FF4A3A':'#8E2020'}" ${ES}`)+(flash?polyS(circ(5.6,9,1.4,14).map(p=>[p[0],-1,p[2]]),`fill="#FF4A3A" opacity=".25"`):'')+(S.horn?tYp(5.6,-0.6,10.4,'HORN',0.8,'#B4235A'):''));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('roT').textContent=S.T.toFixed(0)+' °F'+(S.trip?' TRIPPED':'');const n=Object.keys(S.al).length;$('roA').textContent=n+' · '+S.unack;$('roR').textContent=S.acts.length+(S.acts.length>10?' (flood)':'');$('roK').textContent=S.tAct!==null?Math.round(S.tAct)+' s':(S.up?'waiting… '+Math.round(S.t-S.tUp)+' s':'—');
  const ns=[];let cls='ok';
  if(S.trip&&S.tAct===null){cls='warn';ns.push(`Reactor tripped at 210 °F, ${Math.round(S.t-S.tUp)} s after the pump trip. The one alarm that mattered (P-201 trip: start P-202) ${S.as==='raw'?'was buried among '+n+' alarms, all marked urgent':'was at the top of the list'}.`);}
  else if(S.tAct!==null&&!S.trip)ns.push(`Standby pump started ${Math.round(S.tAct)} s after the trip; the reactor recovered without tripping. ${S.as==='rat'?'Rationalised alarms put the root cause and its action at the top.':''}`);
  else if(S.up&&!S.p202){cls='warn';ns.push(S.as==='raw'?`Alarm flood: ${n} alarms active, all the same priority${c.st?', 5 standing from failed instruments':''}${c.ch?', plus a chattering one':''}. Find the root cause in the list.`:`Rationalised: ${n} alarm${n>1?'s':''}. "P-201 TRIPPED: START STANDBY P-202" is high priority at the top; the consequential flow and pressure alarms are suppressed while P-201 is known to be tripped.`);}
  if(S.ds==='conv'&&S.up)ns.push('Conventional screen: bright colours everywhere, so the red stopped pump and the temperature look like everything else on the screen.');
  if(S.ds==='hp'&&S.up)ns.push('High-performance screen: grey normal, so the stopped P-201 with its red triangle and the rising temperature against its normal band stand out.');
  if(!S.up)ns.push(`Normal operation: ${n} alarms showing${c.st?' (standing alarms from failed instruments)':''}${c.ch?', and one chattering alarm':''}. ${n?'These are already training operators to ignore the alarm list.':''} Trip P-201 to start the upset.`);
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,1);
select(4,false);
})();
