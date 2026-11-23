const G=3.6;
//@COMMON
initSvg(null);
CO={L:-90,R:90,top:-54,bot:54,gap:14};
const URV=200,LIM={HH:180,H:160,L:40,LL:20};
const S={pr:'hold',h:100,mA:12,cnt:16000,eu:100,euF:100,t:0,tr:[],trT:0,al:{HH:0,H:0,L:0,LL:0,BAD:0},tmr:{HH:0,H:0,L:0,LL:0},cntA:{HH:0,H:0,L:0,LL:0},unack:0};
const cfg=()=>({eu:+$('eu').value,nz:+$('nz').value,ft:+$('ft').value,db:+$('db').value,dl:+$('dl').value,c020:$('c020').checked,int:$('int').checked,wb:$('wb').checked,fh:$('fh').checked});
PARTS=[
{n:1,name:'Tank',c:'#A3ADB7',a:()=>[-4.6,0,3],does:'Vented tank; its level is what we\'re measuring.',fails:'—',tip:'Know the level at the transmitter tap (0 in) and at the overflow.',spec:'200 in of water span.'},
{n:2,name:'DP level transmitter',c:'#3E86C9',a:()=>[-5.2,-1.4,-1.6],does:'Measures the hydrostatic head and sends 4–20 mA. Ranged 0–200 in WC.',fails:'Ranged differently from the PLC scaling; failed high or low; plugged tap.',tip:'Read the range over HART and compare it with the scaling.',spec:'LRV 0, URV 200 in WC, NE 43 alarms.'},
{n:3,name:'Loop wiring and junction box',c:'#E08A2A',a:()=>[0.4,-1,-1.2],does:'Shielded twisted pair from the transmitter to the marshalling cabinet.',fails:'Broken wire, wet junction box, shield grounded at both ends.',tip:'Measure loop current with a clamp-on mA meter without breaking the loop.',spec:'18 AWG STP.'},
{n:4,name:'Loop power supply',c:'#6E9BC9',a:()=>[6,0,0.9],does:'24 VDC powers the 2-wire loop.',fails:'Fuse blown: every loop on it reads 0 mA.',tip:'Check loop voltage at the transmitter: at least 12 V for most.',spec:'24 VDC, fused per loop.'},
{n:5,name:'Analog input card',c:'#8E6FC1',a:()=>[8.6,0.4,5.8],does:'Converts current to raw counts: 4–20 mA → 0–32,000 here.',fails:'Range configured 0–20 mA, or voltage mode, by mistake.',tip:'Check the module configuration for the channel: input type, range, filter, alarms.',spec:'16-bit, 8 channels.'},
{n:6,name:'PLC CPU (scaling and alarms)',c:'#3A4048',a:()=>[6.2,0.4,8.4],does:'Scales counts to inches and runs the alarm logic with deadband and delay.',fails:'Integer math; wrong EU range; alarms without deadband.',tip:'Watch raw counts and the scaled value side by side online.',spec:'REAL tags.'},
{n:7,name:'HMI',c:'#3E86C9',a:()=>[13.6,0.4,9.2],does:'Shows level, quality and the alarm banner; operators acknowledge alarms here.',fails:'Shows a number even when the signal is bad.',tip:'Show bad quality clearly (grey with "BAD"), never as a believable number.',spec:'—'},
{n:8,name:'Fill pump',c:'#4E7DB0',a:()=>[-9.6,0,-2.6],does:'Raises the level.',fails:'—',tip:'—',spec:'—'},
{n:9,name:'Drain valve',c:'#2F9E5B',a:()=>[0.2,0,-3.9],does:'Lowers the level.',fails:'—',tip:'—',spec:'—'}
];
wireUI();legend();
seg('data-pr',v=>{S.pr=v;});
$('bAck').addEventListener('click',()=>{S.unack=0;});
let nzS=0;
function step(dt){const c=cfg();S.t+=dt;
  S.h=Math.max(0,Math.min(200,S.h+({fill:9,hold:0,drain:-9})[S.pr]*dt));
  nzS+=((Math.random()-0.5)*2*c.nz-nzS)*Math.min(1,dt*25);
  let mA=4+16*(S.h+nzS)/URV;mA=Math.max(3.8,Math.min(20.5,mA));if(c.wb)mA=0;if(c.fh)mA=22.6;S.mA=mA;
  let cnt=c.c020?mA/20*32000:(mA-4)/16*32000;cnt=Math.round(Math.max(-8000,Math.min(34400,cnt)));S.cnt=cnt;
  let eu=c.int?Math.trunc(cnt/32000)*c.eu:cnt/32000*c.eu;
  if(c.ft>0)S.euF+=(eu-S.euF)*Math.min(1,dt/c.ft);else S.euF=eu;S.eu=S.euF;
  S.bad=mA<3.6||mA>21;S.al.BAD=S.bad?1:0;
  // alarms
  for(const k of ['HH','H','L','LL']){const hi=k[0]==='H';const lim=LIM[k];const beyond=hi?S.eu>=lim:S.eu<=lim;const clear=hi?S.eu<lim-c.db:S.eu>lim+c.db;
    if(S.bad){S.al[k]=0;S.tmr[k]=0;continue;}
    if(!S.al[k]){if(beyond){S.tmr[k]+=dt;if(S.tmr[k]>=c.dl){S.al[k]=1;S.cntA[k]++;S.unack++;}}else S.tmr[k]=0;}
    else if(clear){S.al[k]=0;S.tmr[k]=0;}}
  if(S.t-S.trT>0.1){S.trT=S.t;S.tr.push([S.h,S.bad?null:S.eu]);if(S.tr.length>240)S.tr.shift();}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  // scaling plot
  const x0=36,x1=230,y0=16,y1=210,X=m=>x0+m/22*(x1-x0),Y=e=>y1-Math.max(-60,Math.min(260,e))/260*(y1-y0);
  for(const e of [0,100,200])g+=`<line x1="${x0}" y1="${Y(e)}" x2="${x1}" y2="${Y(e)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(e)+3}" text-anchor="end">${e}</text>`;
  for(const m of [0,4,12,20])g+=`<text x="${X(m)}" y="${y1+12}" text-anchor="middle">${m}</text>`;g+=`<text x="${(x0+x1)/2}" y="${y1+24}" text-anchor="middle" opacity=".7">mA</text><text x="${x0}" y="10" opacity=".8">inches</text>`;
  g+=`<rect x="${X(3.6)}" y="${y0}" width="${X(21)-X(3.6)}" height="${y1-y0}" fill="#2F9E5B" opacity=".05"/>`;
  g+=`<line x1="${X(4)}" y1="${Y(0)}" x2="${X(20)}" y2="${Y(200)}" stroke="#3E86C9" stroke-width="2"/><text x="${X(20)-4}" y="${Y(200)-6}" text-anchor="end" fill="#3E86C9">correct</text>`;
  let d='';for(let m=3.8;m<=20.5;m+=0.1){let cnt=c.c020?m/20*32000:(m-4)/16*32000;let e=c.int?Math.trunc(cnt/32000)*c.eu:cnt/32000*c.eu;d+=(d?'L':'M')+X(m).toFixed(1)+','+Y(e).toFixed(1);}
  g+=`<path d="${d}" fill="none" stroke="#E08A2A" stroke-width="2" stroke-dasharray="4 2"/><text x="${x0+4}" y="${y0+10}" fill="#E08A2A">as configured</text>`;
  g+=`<circle cx="${X(Math.min(22,S.mA))}" cy="${Y(S.eu)}" r="5" fill="${S.bad?'#8E99A4':'#E08A2A'}" stroke="#fff" stroke-width="1.5"/>`;
  // trend
  const tx0=270,tx1=548,ty0=16,ty1=210;const TY=e=>ty1-Math.max(-20,Math.min(220,e)+20)/240*(ty1-ty0);
  for(const [k,col] of [['HH','#B4235A'],['H','#C9A227'],['L','#C9A227'],['LL','#B4235A']]){g+=`<line x1="${tx0}" y1="${TY(LIM[k])}" x2="${tx1}" y2="${TY(LIM[k])}" stroke="${col}" stroke-dasharray="3 3"/><text x="${tx1}" y="${TY(LIM[k])-2}" text-anchor="end" fill="${col}">${k} ${LIM[k]}</text>`;
    if(c.db)g+=`<rect x="${tx0}" y="${k[0]==='H'?TY(LIM[k]):TY(LIM[k]+c.db)}" width="${tx1-tx0}" height="${Math.abs(TY(LIM[k])-TY(LIM[k]+(k[0]==='H'?-c.db:c.db)))}" fill="${col}" opacity=".08"/>`;}
  let da='',dp='';S.tr.forEach((r,i)=>{const x=tx0+i/239*(tx1-tx0);da+=(i?'L':'M')+x.toFixed(1)+','+TY(r[0]).toFixed(1);if(r[1]!==null)dp+=(dp&&S.tr[i-1]&&S.tr[i-1][1]!==null?'L':'M')+x.toFixed(1)+','+TY(r[1]).toFixed(1);});
  g+=`<path d="${da}" fill="none" stroke="#3E86C9" stroke-width="1.8"/><path d="${dp}" fill="none" stroke="#E08A2A" stroke-width="1.6"/>`;
  g+=`<text x="${tx0}" y="10"><tspan fill="#3E86C9">actual</tspan> · <tspan fill="#E08A2A">PLC</tspan> (last 24 s)</text>`;
  g+=`<text x="${tx0}" y="${ty1+14}">alarm activations: HH ${S.cntA.HH} · H ${S.cntA.H} · L ${S.cntA.L} · LL ${S.cntA.LL}</text>`;
  g+=`<text x="${tx0}" y="${ty1+28}">active: ${['HH','H','L','LL','BAD'].filter(k=>S.al[k]).join(' ')||'none'} · unacknowledged ${S.unack}</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const t=S.t;const R=3.6,Z1=8.5;const lz=S.h/200*Z1;
  g+=polyS([[-12,-5,-5],[16,-5,-5],[16,3,-5],[-12,3,-5]],`fill="currentColor" opacity=".05"`);
  [[-6.6,-1.8],[-2.6,-1.8]].forEach(([x,y])=>g+=boxS(x-0.2,x+0.2,y-0.2,y+0.2,-5,0,['#8E99A4','#5B6670','#6E7F90']));
  g+=part(1,polyS(zH(-4.6,R,0,Z1+0.6),`fill="#B9C1C9" ${ES}`)+polyS(arc(a=>[-4.6+R*Math.cos(a),R*Math.sin(a),0],180,360,20),`fill="#A3ADB7"`));
  if(lz>0.05)g+=polyS([[-4.6-R+0.2,0,0.1],[-4.6+R-0.2,0,0.1],[-4.6+R-0.2,0,lz],[-4.6-R+0.2,0,lz]],`fill="#5D9BD5" opacity=".85"`)+polyS(arc(a=>[-4.6+(R-0.2)*Math.cos(a),(R-0.2)*Math.sin(a),lz],180,360,20),`fill="#5D9BD5" opacity=".45"`);
  g+=part(1,cutS([[-4.6-R-0.2,0,0],[-4.6-R,0,0],[-4.6-R,0,Z1+0.6],[-4.6-R-0.2,0,Z1+0.6]])+cutS([[-4.6+R,0,0],[-4.6+R+0.2,0,0],[-4.6+R+0.2,0,Z1+0.6],[-4.6+R,0,Z1+0.6]])+cutS([[-4.6-R-0.2,0,-0.2],[-4.6+R+0.2,0,-0.2],[-4.6+R+0.2,0,0],[-4.6-R-0.2,0,0]])+(()=>{let s='';for(const v of [0,50,100,150,200]){const z=v/200*Z1;s+=`<path d="${path3([[-4.6-R-0.2,0,z],[-4.6-R-0.8,0,z]])}" stroke="#5B6670" stroke-width=".6"/>`+tYp(-4.6-R-1.5,0,z-0.2,String(v),0.7,'#5B6670');}return s;})());
  // transmitter at bottom nozzle
  g+=part(2,pipe([[-4.6,-2,0.4],[-4.6,-2.6,-0.6],[-5.2,-2.6,-1.0]],'#7E8893',0.6)+boxS(-6.2,-4.4,-3.2,-2,-2.2,-0.8,['#6E9BC9','#3D6A99','#4E7DB0'])+polyS(yCyl(-5.3,-0.2,0.6,-2,-1.6),`fill="#4E7DB0" ${ES}`)+polyS(arc(a=>[-5.3+0.55*Math.cos(a),-1.58,-0.2+0.55*Math.sin(a)],0,360,16),`fill="${c.fh?'#E87A62':'#9FD3B0'}" ${ES}`)+tYp(-5.3,-1.56,-0.35,c.wb?'—':S.mA.toFixed(1),0.6,'#1E2A22'));
  // wiring
  const wc=c.wb?'#B4235A':'#E08A2A';
  g+=part(3,`<path d="${path3([[-5.3,-2,0.4],[-5.3,-1.5,1.2],[0.4,-1.5,1.2]])}" stroke="${wc}" stroke-width="1" fill="none"/>`+boxS(0,1.8,-2,-0.8,0.4,2,['#B9C1C9','#8E99A4','#A3ADB7'])+`<path d="${path3([[1.8,-1.4,1.2],[c.wb?4:6.6,-1.4,1.2]])}" stroke="${wc}" stroke-width="1" fill="none"/>`+(c.wb?tYp(4.6,-1.4,1.8,'OPEN',0.8,'#B4235A'):''));
  // cabinet: loop PSU, AI card, CPU
  g+=boxS(5,12,-2,-1.6,-1,11,['#DCE0E4','#A3ADB7','#E3E6E9']);
  g+=part(4,boxS(5.4,7,-1.6,0.2,0,2,['#6E9BC9','#3D6A99','#4E7DB0'])+tYp(6.2,0.2,0.8,'24V',0.8,'#fff'));
  g+=`<path d="${path3([[6.6,-1.4,1.2],[6.6,-0.4,2],[8.6,-0.4,3.6]])}" stroke="${wc}" stroke-width="1" fill="none"/>`;
  g+=part(5,boxS(7.8,9.4,-1.6,0.4,3.6,8,['#8E6FC1','#5E4691','#7759A8'])+polyS([[7.95,0.42,6.4],[9.25,0.42,6.4],[9.25,0.42,7.6],[7.95,0.42,7.6]],`fill="#1E2A22"`)+tYp(8.6,0.43,6.8,String(S.cnt),0.6,'#7CFF9E')+polyS(circ(8.1,5.2,0.12,8).map(p=>[p[0],0.42,p[2]]),`fill="${S.bad?'#E0533A':'#2F9E5B'}"`)+tYp(8.6,0.43,4.0,'AI',0.8,'#fff'));
  g+=part(6,boxS(5.4,7.6,-1.6,0.4,3.6,10.2,['#5B6670','#2A3036','#3A4048'])+tYp(6.5,0.42,9.2,'CPU',0.8,'#E3E6E9')+tYp(6.5,0.42,8.2,(c.int?'INT':'REAL'),0.7,c.int?'#E87A62':'#9FD3B0'));
  // HMI
  const any=['HH','H','L','LL'].find(k=>S.al[k]);const banner=S.bad?'BAD QUALITY':any?'LT-101 '+(any.length>1?any:'')+' '+(any[0]==='H'?'HIGH':'LOW')+(any.length>1?'-'+(any[0]==='H'?'HIGH':'LOW'):''):'NO ALARMS';
  const bcol=S.bad?'#8E99A4':(S.al.HH||S.al.LL)?'#E0533A':any?'#E2C25A':'#9FD3B0';
  g+=part(7,boxS(12.4,16.4,-1,-0.6,6,11.2,['#3A4048','#2A3036','#2A3036'])+polyS([[12.6,-0.58,6.2],[16.2,-0.58,6.2],[16.2,-0.58,11],[12.6,-0.58,11]],`fill="#E3E6E9"`)+polyS([[12.7,-0.56,10.2],[16.1,-0.56,10.2],[16.1,-0.56,10.9],[12.7,-0.56,10.9]],`fill="${bcol}"`)+tYp(14.4,-0.55,10.4,banner,0.6,'#1E2A22')
    +polyS([[13,-0.56,6.6],[13.8,-0.56,6.6],[13.8,-0.56,9.6],[13,-0.56,9.6]],`fill="#C8D0D7" ${ES}`)+(S.bad?'':polyS([[13,-0.55,6.6],[13.8,-0.55,6.6],[13.8,-0.55,6.6+3*Math.max(0,Math.min(1,S.eu/200))],[13,-0.55,6.6+3*Math.max(0,Math.min(1,S.eu/200))]],`fill="#5D9BD5"`))+tYp(15,-0.55,8,S.bad?'BAD':S.eu.toFixed(c.int?0:1),0.9,S.bad?'#8E99A4':'#1E2A22')+tYp(15,-0.55,7.2,'in',0.6,'#5B6670'));
  // pump & valve
  g+=part(8,pipe([[-11,0,-2.6],[-8.6,0,-2.6],[-8.6,0,Z1+1.4],[-5,0,Z1+1.4],[-5,0,Z1+0.6]],'#7E8893',1.1)+polyS(xCyl(-11,-9.6,0,-2.6,0.7),`fill="${S.pr==='fill'?'#6E9BC9':'#4E7DB0'}" ${ES}`));
  g+=part(9,pipe([[-4.6,0,-0.2],[-4.6,0,-3.9],[2,0,-3.9]],'#7E8893',1.1)+boxS(-0.4,0.8,-0.5,0.5,-4.4,-3.4,[S.pr==='drain'?'#2F9E5B':'#8E99A4','#24804A','#2F9E5B']));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('euV').textContent=c.eu+' in'+(c.eu!==200?' (transmitter URV is 200)':'');$('nzV').textContent='±'+c.nz+' in';$('ftV').textContent=c.ft?c.ft+' s':'off';$('dbV').textContent=c.db+' in';$('dlV').textContent=c.dl+' s';
  $('roA').textContent=S.h.toFixed(1)+' in';$('roI').textContent=S.mA.toFixed(2)+' mA';$('roC').textContent=S.cnt;$('roE').textContent=(S.bad?'BAD':S.eu.toFixed(1)+' in')+' · '+(['HH','H','L','LL'].filter(k=>S.al[k]).join(' ')||'none');
  const ns=[];let cls='ok';const err=S.eu-S.h;
  if(S.bad){cls='warn';ns.push(c.wb?`Loop open: 0 mA is below 3.6 mA, so the signal is flagged BAD and the level alarms are suppressed. Without the bad-quality check it would read ${(-0.25*c.eu).toFixed(0)} in ("tank empty").`:'Transmitter failed high: 22.6 mA is above 21 mA (NAMUR fault level), so it\'s flagged BAD instead of "overflowing".');}
  else{
    if(c.c020){cls='warn';ns.push(`Card set to 0–20 mA while the scaling assumes 4–20 mA: 4 mA gives 6,400 counts instead of 0. The PLC reads ${err>=0?'+':''}${err.toFixed(0)} in from actual (worst at the bottom of the range).`);}
    if(c.eu!==200){cls='warn';ns.push(`Scaling says 20 mA = ${c.eu} in but the transmitter is ranged 0–200 in. Every reading is off by ${Math.round((c.eu/200-1)*100)}%: now ${err>=0?'+':''}${err.toFixed(0)} in.`);}
    if(c.int){cls='warn';ns.push('Integer math: counts ÷ 32,000 truncates to 0 below full scale, so the level reads 0 until 20 mA. Convert to REAL first, or multiply before dividing.');}
    const tot=S.cntA.HH+S.cntA.H+S.cntA.L+S.cntA.LL;if(tot>8&&(c.db<2||c.dl<0.5)){cls='warn';ns.push(`Chattering: ${tot} alarm activations. Noise near a limit with ${c.db} in deadband and ${c.dl} s delay re-fires the alarm again and again.`);}
    if(c.nz>2&&c.ft===0)ns.push(`±${c.nz} in of noise reaches the PLC unfiltered. A 1–2 s filter smooths it; better, find the source (shield, routing).`);
    if(c.ft>=3)ns.push(`A ${c.ft} s filter delays the reading: after a step it takes about ${c.ft} s to show 63% of the change.`);}
  if(!ns.length)ns.push(`${S.mA.toFixed(2)} mA → ${S.cnt} counts → ${S.eu.toFixed(1)} in (actual ${S.h.toFixed(1)}). Fill or drain through the limits to see the alarms.`);
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,1);
select(2,false);
})();
