const G=2.6;
//@COMMON
const LIQ='#9FC7E8',STL=['#C8D0D7','#8E99A4','#A3ADB7'];
initSvg(null);
CO={L:-104,R:92,top:-48,bot:46,gap:13.5};
const AEFF=36,KB=1500,ALLOW=700,ALPHA=6.5e-6,EX=4;
const S={run:true,clog:0.05,col:false,dmg:0,T:70,an:'anch',db:'nm',t:0,trD:[],trA:[],trR:[],trT:0,sq:0,F:{p:0,s:0,g:0,tot:0},del:0};
const cfg=()=>({q:+$('q').value,tp:+$('tp').value,pr:+$('pr').value,fm:$('fm').checked,gd:$('gd').checked,ship:$('ship').checked});
PARTS=[
{n:1,name:'Main anchor',c:'#6E7F90',a:()=>[-27,-1.2,1.6],does:'Fixes the pipe completely, so growth goes toward the expansion joint and the anchor takes pressure thrust plus spring force.',fails:'Undersized anchor or one built as a plain support: the thrust slides the pipe.',tip:'An anchor is welded or clamped to steel that can take thousands of pounds. A U-bolt is not an anchor.',spec:'Rated for 1.5 × pressure thrust.'},
{n:2,name:'Pipe guide',c:'#8E99A4',a:()=>[-21,-1.6,1.4],does:'Lets the pipe slide along its axis but not sideways, so the bellows stays straight.',fails:'Missing or too far away: the bellows bows sideways under pressure (squirm).',tip:'First guide within 4 diameters of the joint, the second 14 diameters further on.',spec:'Sliding guide with a PTFE pad.'},
{n:3,name:'Bellows',c:'#C8D0D7',a:()=>[-15,0,1.75],does:'Thin stainless convolutions that flex to take axial movement.',fails:'Fatigue cracks from too many cycles or over-travel; squirm; chloride stress cracking; arc strikes.',tip:'Never weld near it without covering it. Check the movement indicator against the design.',spec:'321 SS, ±0.75 in axial, 1,500 lbf/in.'},
{n:4,name:'End flanges and liner',c:'#A3ADB7',a:()=>[-17.8,-1.6,2.1],does:'Flanged ends bolt into the line. An internal liner protects the convolutions from flow turbulence and erosion.',fails:'Liner installed backwards (it must point with the flow).',tip:'A flow arrow is stamped on the joint.',spec:'Class 300 flanges.'},
{n:5,name:'Tie rods / shipping bars',c:'#E2C25A',a:()=>[-15,-2.25,1.6],does:'Tie rods take the pressure thrust so the joint can only move laterally. Shipping bars (yellow) hold the length during installation.',fails:'Tie rods on an axial-growth joint block the movement. Shipping bars left on make the joint rigid.',tip:'Remove the shipping bars after the anchors and guides are in, before the pressure test.',spec:'Tie rods sized for test pressure thrust.'},
{n:6,name:'Main anchor (pump side)',c:'#6E7F90',a:()=>[-9,-1.2,1.6],does:'Separates the pump from the pressure thrust and from the growth of the pipe on the other side of the joint.',fails:'Left out to save cost: the pump nozzle becomes the anchor.',tip:'Pump nozzles are for flow, not for holding pipe.',spec:'Rated for full pressure thrust, like part 1. An intermediate anchor is not.'},
{n:7,name:'Strainer body',c:'#7E8893',a:()=>[-4.6,-1.4,2.2],does:'Pressure-rated body with a removable cover; flow enters, passes through the basket and leaves.',fails:'Cover gasket leaks; corrosion; drain plugged with debris.',tip:'Isolate, drain and vent before you open the cover.',spec:'6 in class 300 basket strainer, cast steel.'},
{n:8,name:'Basket',c:'#B9C1C9',a:()=>[-3,0,1.4],does:'Perforated plate (1/8 in holes), sometimes with a mesh liner for finer particles.',fails:'Fills with debris, then collapses when dP goes past its rating and dumps everything into the pump.',tip:'Clean at 5 psi over clean dP. A fine mesh liner catches more but fills faster.',spec:'Collapse rating 15 psi.'},
{n:9,name:'Cover and closure',c:'#5B6670',a:()=>[-3,-1.2,3.4],does:'Bolted or quick-opening cover for basket removal.',fails:'Opened under pressure: violent release.',tip:'Crack the vent first and check for zero pressure.',spec:'O-ring seal, swing bolts.'},
{n:10,name:'Differential pressure gauge',c:'#F2F0EA',a:()=>[-3,0,5.2],does:'Reads inlet minus outlet pressure: how clogged the basket is.',fails:'Plugged sensing lines read zero while the basket is full.',tip:'Note the clean dP after each cleaning; that is your baseline.',spec:'0–20 psid.'},
{n:11,name:'Drain valve',c:'#C9A227',a:()=>[-3,0,-4.1],does:'Drains the body before you open it, and blows down sludge.',fails:'Plugged with sludge, so the body stays full when you open it.',tip:'Put a pail under it and expect it to be dirty.',spec:'3/4 in ball valve.'},
{n:12,name:'Pump suction nozzle',c:'#3E86C9',a:()=>[3.9,-1.4,1.6],does:'Where the pipe meets the pump. Allowable forces are small (API 610 tables).',fails:'Pipe forces distort the casing and misalign the coupling: bearing and seal failures.',tip:'Check pipe strain with the line cold, drained and locked out: loosen the suction flange and watch a dial indicator on the coupling. The faces should stay parallel and not jump. Recheck coupling alignment after warm-up.',spec:'Axial allowable about 700 lbf (API 610, 6 in end suction).'}
];
wireUI();legend();
seg('data-an',v=>{S.an=v;coDue=true;});seg('data-db',v=>{S.db=v;});
$('bRun').addEventListener('click',()=>{S.run=!S.run;});
$('bCln').addEventListener('click',()=>{if(S.run){S.clnMsg=3;return;}S.clog=0.02;S.col=false;S.cleaned=3;});
function Pv(T){return Math.exp(11.72-7020/(T+400))*14.7/Math.exp(11.72-7020/612);}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;S.clnMsg=Math.max(0,(S.clnMsg||0)-dt);S.cleaned=Math.max(0,(S.cleaned||0)-dt);
  S.T+=(c.tp-S.T)*Math.min(1,dt*0.4);
  const Q=S.run?c.q:0;S.Q=Q;
  const rate={cl:0.0006,nm:0.004,su:0.022}[S.db]*(Q/600)*(c.fm?2.5:1)*(S.col?0:1);
  S.clog=Math.min(0.97,S.clog+rate*dt*(1-S.clog*0.5));
  const dpc=0.6*Math.pow(Q/600,2)*(c.fm?1.6:1);S.dp=Math.min(40,dpc/Math.pow(1-S.clog,2));S.dpc=dpc;
  if(S.dp>15&&!S.col){S.col=true;S.clog=0.25;S.dmg=1;}
  if(S.col)S.dp=Math.min(S.dp,dpc*1.2);
  S.npa=Math.max(0,(c.pr+14.7-S.dp-Pv(S.T))*2.31);S.npr=Q>0?20*Math.pow(Q/600,1.8):0;
  // thermal and forces
  const dT=Math.max(0,S.T-70);const gL=ALPHA*240*dT,gR=ALPHA*120*dT,gA=ALPHA*72*dT;S.gL=gL;S.gR=gR;
  const thrust=c.pr*AEFF;const rigid=S.an==='tie'||c.ship;let Fp=0,Fs=0,Fg=0,del=0;
  if(rigid){del=0;Fp=0;Fg=S.an==='anch'?4400*gA:5500*(gL+gR);}
  else if(S.an==='anch'){del=gL;Fg=4400*gA;}
  else {del=gL+gR;Fp=thrust;Fs=KB*del;}
  S.F={p:Fp,s:Fs,g:Fg,tot:Fp+Fs+Fg};S.del=del;S.thr=thrust;
  // squirm
  const pc=c.gd?220:75;S.pc=pc;const sqT=(!rigid&&c.pr>pc)?Math.min(1,(c.pr-pc)/60+0.3):0;S.sq+=(sqT-S.sq)*Math.min(1,dt*2);
  if(S.t-S.trT>0.15){S.trT=S.t;S.trD.push(S.dp);S.trA.push(S.npa);S.trR.push(S.npr);if(S.trD.length>160){S.trD.shift();S.trA.shift();S.trR.shift();}}
  if(!RM)S.ph=(S.ph||0)+dt*Q/150;}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=36,x1=262;let y0=20,y1=96;const YD=v=>y1-Math.min(20,v)/20*(y1-y0);
  g+=`<text x="${x0}" y="12" fill="#E0533A">strainer dP, psi</text>`;
  for(const v of [0,10,20])g+=`<line x1="${x0}" y1="${YD(v)}" x2="${x1}" y2="${YD(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${YD(v)+3}" text-anchor="end">${v}</text>`;
  g+=`<line x1="${x0}" y1="${YD(S.dpc+5)}" x2="${x1}" y2="${YD(S.dpc+5)}" stroke="#C9A227" stroke-dasharray="3 3"/><text x="${x1}" y="${YD(S.dpc+5)-3}" text-anchor="end" fill="#9C7C17">clean at</text><line x1="${x0}" y1="${YD(15)}" x2="${x1}" y2="${YD(15)}" stroke="#B4235A" stroke-dasharray="2 4"/><text x="${x1}" y="${YD(15)-3}" text-anchor="end" fill="#B4235A">collapse</text>`;
  g=trend(g,S.trD,x0,x1,y0,y1,0,20,'#E0533A',1.8);
  y0=128;y1=212;const YN=v=>y1-Math.min(60,v)/60*(y1-y0);
  g+=`<text x="${x0}" y="${y0-8}"><tspan fill="#3E86C9">NPSH available</tspan> · <tspan fill="#B4235A">required</tspan>, ft</text>`;
  for(const v of [0,30,60])g+=`<line x1="${x0}" y1="${YN(v)}" x2="${x1}" y2="${YN(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${YN(v)+3}" text-anchor="end">${v}</text>`;
  g=trend(g,S.trR,x0,x1,y0,y1,0,60,'#B4235A',1.4);g=trend(g,S.trA,x0,x1,y0,y1,0,60,'#3E86C9',1.8);
  // forces
  const fx0=392,fx1=545,fmax=Math.max(6000,S.F.tot*1.1);const W=v=>Math.min(1,v/fmax)*(fx1-fx0);
  g+=`<text x="${fx0-100}" y="12" opacity=".8">load on the pump nozzle, lbf</text>`;
  const rows=[['pressure thrust',S.F.p,'#8E6FC1'],['bellows spring',S.F.s,'#3E86C9'],['pipe growth',S.F.g,'#E08A2A'],['total',S.F.tot,S.F.tot>ALLOW?'#B4235A':'#2F9E5B']];
  rows.forEach((r,i)=>{const y=26+i*28;g+=`<text x="${fx0-6}" y="${y+10}" text-anchor="end">${r[0]}</text><rect x="${fx0}" y="${y}" width="${W(r[1])}" height="14" fill="${r[2]}"/><text x="${fx0+W(r[1])+4}" y="${y+11}">${Math.round(r[1])}</text>`;});
  const xa=fx0+W(ALLOW);g+=`<line x1="${xa}" y1="20" x2="${xa}" y2="${26+4*28}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${xa}" y="${26+4*28+10}" text-anchor="middle" fill="#B4235A">allowed ${ALLOW}</text>`;
  // bellows movement
  const by=190;g+=`<text x="${fx0-6}" y="${by+10}" text-anchor="end">bellows travel</text><rect x="${fx0}" y="${by}" width="${(fx1-fx0)*Math.min(1,S.del/1.2)}" height="14" fill="${S.del>0.75?'#B4235A':'#C8D0D7'}" stroke="currentColor" stroke-width=".4"/><line x1="${fx0+(fx1-fx0)*0.75/1.2}" y1="${by-4}" x2="${fx0+(fx1-fx0)*0.75/1.2}" y2="${by+18}" stroke="#B4235A"/><text x="${fx0}" y="${by+30}">${S.del.toFixed(2)} in · rated 0.75 in</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function pipeSeg(x0,x1,flowOn,ph){if(x1<=x0)return '';let s=polyS(xH(x0,x1,1.1),`fill="#A3ADB7" ${ES}`)+rY(x0,x1,-1,1,`fill="${flowOn?LIQ:'#DCE7EF'}"`)+cutY(x0,x1,1,1.1)+cutY(x0,x1,-1.1,-1);
  if(flowOn&&!RM)s+=flow([[x0,0,0.3],[x1,0,0.3]],'#3E86C9',0.8,ph)+flow([[x0,0,-0.4],[x1,0,-0.4]],'#3E86C9',0.8,ph*1.1);return s;}
function stand(x,h){return boxS(x-0.5,x+0.5,-0.8,0.8,-6,h,['#8E99A4','#5B6670','#6E7F90']);}
function draw(){const c=cfg();let g='';const ph=(S.ph||0)*6;const on=S.Q>0;const rigid=S.an==='tie'||c.ship;
  // displacements (inches → drawing units via EX/3)
  const u=EX/3;const gLd=S.gL*u,gRd=S.gR*u;const pS=Math.min(3,S.F.tot/10000*u*3);
  let eL=gLd,eR;if(S.an==='anch'&&!c.ship)eR=0;else if(rigid)eR=eL;else eR=pS-gRd;
  if(S.an==='anch')eR=rigid?gLd:0;
  const dB=x=>S.an==='anch'?(x<-9?eR*( -9-x)/3:pS*(x+9)/13):eR+(pS-eR)*(x+12)/16;
  // floor
  g+=polyS([[-30,-4,-6],[14,-4,-6],[14,3,-6],[-30,3,-6]],`fill="currentColor" opacity=".05"`);
  // main anchor stand
  g+=part(1,stand(-27,-1.1)+boxS(-27.8,-26.2,-1.4,0,-1.3,1.3,['#6E7F90','#3A4048','#5B6670'])+tYp(-27,0,-3.4,'ANCHOR',1.1,'#E3E6E9'));
  // pipe A
  const a0=-27,a1=-18+eL;g+=pipeSeg(-30,-27.8,on,ph)+pipeSeg(-26.2,a1-0.4,on,ph);
  // guide
  if(c.gd)g+=part(2,stand(-21,-1.5)+polyS(xH(-21.5,-20.5,1.5),`fill="#8E99A4" ${ES}`)+cutY(-21.5,-20.5,1.1,1.5)+cutY(-21.5,-20.5,-1.5,-1.1));
  else g+=part(2,polyS(xH(-21.5,-20.5,1.5),`fill="none" stroke="#B4235A" stroke-dasharray="1.5 1.5" stroke-width=".6"`)+tYp(-21,0,-2.6,'NO GUIDE',1.1,'#B4235A'));
  // expansion joint
  const xa=a1,xb=-12+eR;const L=xb-xa;const bow=S.sq*0.9;
  g+=part(4,polyS(xH(xa-0.4,xa,2.3),`fill="#A3ADB7" ${ES}`));
  {const n=7,ri=1.15,ro=1.75;const prof=(t,sg)=>{const x=xa+0.15+t*(L-0.3);const r=ri+(ro-ri)*(0.5-0.5*Math.cos(2*Math.PI*n*t));return [x,0,sg*r+bow*Math.sin(Math.PI*t)];};
   let back='';for(let k=0;k<=n*2;k++){const t=k/(n*2);const x=xa+0.15+t*(L-0.3);const r=k%2?ro:ri;back+=`<path d="${path3(arc(a=>[x,-r*Math.sin(a),r*Math.cos(a)+bow*Math.sin(Math.PI*t)],0,180,14))}" fill="none" stroke="${k%2?'#8E99A4':'#C8D0D7'}" stroke-width="${k%2?1.4:0.8}"/>`;}
   g+=part(3,polyS(hull(arc(a=>[xa+0.15,-ro*Math.sin(a),ro*Math.cos(a)],0,180,16).concat(arc(a=>[xa+0.15+(L-0.3)/2,-ro*Math.sin(a),ro*Math.cos(a)+bow],0,180,16),arc(a=>[xb-0.15,-ro*Math.sin(a),ro*Math.cos(a)],0,180,16))),`fill="#DDE2E6" ${ES}`)+back);
   // interior & liner
   g+=part(4,rY(xa,xb,-1.0,1.0,`fill="${on?LIQ:'#DCE7EF'}"`)+polyS([[xa,0,0.95],[xa+L*0.75,0,0.95],[xa+L*0.75,0,1.05],[xa,0,1.05]],`fill="#7E8893"`)+polyS([[xa,0,-0.95],[xa+L*0.75,0,-0.95],[xa+L*0.75,0,-1.05],[xa,0,-1.05]],`fill="#7E8893"`));
   if(on&&!RM)g+=flow([[xa,0,0.3],[xb,0,0.3]],'#3E86C9',0.8,ph);
   let pt='',pb='';for(let i=0;i<=120;i++){const t=i/120;const q1=prof(t,1),q2=prof(t,-1);pt+=(i?'L':'M')+path3([q1]).slice(1);pb+=(i?'L':'M')+path3([q2]).slice(1);}
   g+=part(3,`<path d="${pt}" fill="none" stroke="#2a2f35" stroke-width="2.6"/><path d="${pt}" fill="none" stroke="#C8D0D7" stroke-width="1.6"/><path d="${pb}" fill="none" stroke="#2a2f35" stroke-width="2.6"/><path d="${pb}" fill="none" stroke="#C8D0D7" stroke-width="1.6"/>`+(S.sq>0.3?tYp(xa+L/2,0,3.4+bow,'SQUIRM',1.3,'#B4235A'):'')+(S.del>0.75?tYp(xa+L/2,0,-3,'OVER-TRAVEL',1.1,'#B4235A'):''));
   g+=part(4,polyS(xH(xb,xb+0.4,2.3),`fill="#A3ADB7" ${ES}`)+cutY(xa-0.4,xa,1.0,2.3)+cutY(xa-0.4,xa,-2.3,-1.0)+cutY(xb,xb+0.4,1.0,2.3)+cutY(xb,xb+0.4,-2.3,-1.0));
   // tie rods / shipping bars
   const rodC=c.ship?'#E2C25A':'#7E8893';
   if(S.an==='tie'||c.ship){g+=part(5,[1.3,-1.3].map(z=>polyS(xCyl(xa-0.9,xb+0.9,-2.25,z,0.18),`fill="${rodC}" ${ES}`)+polyS(xCyl(xa-0.9,xa-0.5,-2.25,z,0.32),`fill="#5B6670" ${ES}`)+polyS(xCyl(xb+0.5,xb+0.9,-2.25,z,0.32),`fill="#5B6670" ${ES}`)).join('')+(c.ship?polyS([[xa-0.2,0,2.2],[xb+0.2,0,2.2],[xb+0.2,0,2.6],[xa-0.2,0,2.6]],`fill="#E2C25A" ${ES}`)+tYp(xa+L/2,0,2.75,'SHIP BAR',1,'#9C7C17'):''));}
   else g+=part(5,polyS(xCyl(xa-0.9,xb+0.9,-2.25,1.3,0.18),`fill="none" stroke="#8E99A4" stroke-dasharray="1 1.5" stroke-width=".5"`));}
  // pipe B to strainer
  const sx=-3+dB(-3);
  g+=pipeSeg(xb+0.4,sx-2.2,on,ph);
  // intermediate anchor
  if(S.an==='anch')g+=part(6,stand(-9+dB(-9),-1.1)+boxS(-9.8+dB(-9),-8.2+dB(-9),-1.4,0,-1.3,1.3,['#6E7F90','#3A4048','#5B6670'])+tYp(-9+dB(-9),0,-3.4,'ANCHOR',1.1,'#E3E6E9'));
  else g+=part(6,boxS(-9.8,-8.2,-1.4,0,-1.3,1.3,['none','none','none']).replace(/fill="none"/g,'fill="none" stroke-dasharray="1.5 1.5"')+tYp(-9,0,-2.6,'NO ANCHOR',1.1,'#B4235A'));
  // strainer
  {const cx=sx,r=2.2,z0=-3.2,z1=3;
   g+=part(11,boxS(cx-0.3,cx+0.3,-0.5,0.3,-4.6,z0,['#C9A227','#9C7C17','#B08D1C'])+boxS(cx+0.3,cx+1.6,-0.15,0.15,-4.3,-4.1,['#C8362A','#8E2020','#A82828']));
   g+=stand(cx-1.4,z0)+stand(cx+1.4,z0);
   g+=part(7,polyS(zH(cx,r,z0,z1),`fill="#8E99A4" ${ES}`)+polyS(zH(cx,r,z0-0.25,z0),`fill="#7E8893" ${ES}`));
   g+=polyS([[cx-r+0.2,0,z0],[cx+r-0.2,0,z0],[cx+r-0.2,0,z1],[cx-r+0.2,0,z1]],`fill="${on?LIQ:'#DCE7EF'}"`);
   // basket back half + debris + section
   const br=1.6,bz0=-2.8,bz1=2.6;const fill=bz0+(bz1-bz0)*Math.min(1,S.clog*1.05);
   g+=part(8,polyS(zH(cx,br,bz0,bz1),`fill="#E3E6E9" opacity=".55" ${ES}`)+(()=>{let d='';for(let z=bz0+0.3;z<bz1;z+=0.45)for(let a=200;a<340;a+=22){const aa=a*D;d+=polyS(circ(0,0,0.08,6).map(p=>[cx+br*Math.cos(aa)+p[0],br*Math.sin(aa),z+p[2]]),`fill="#7E8893"`);}return d;})());
   if(S.clog>0.03)g+=polyS([[cx-br+0.05,0,bz0],[cx+br-0.05,0,bz0],[cx+br-0.05,0,fill],[cx-br+0.05,0,fill]],`fill="#8A6A3A" ${ES}`)+(()=>{let d='';for(let k=0;k<Math.floor(S.clog*30);k++){const x=cx-1.4+((k*37)%28)/10,z=bz0+0.2+((k*53)%Math.max(1,Math.round((fill-bz0)*10)))/10;d+=polyS(circ(x,z,0.12,6),`fill="#5A4422"`);}return d;})();
   const bw=S.col?(z=>0.25*Math.sin(z*5)):(()=>0);let bl='',brr='';for(let i=0;i<=30;i++){const z=bz0+(bz1-bz0)*i/30;bl+=(i?'L':'M')+path3([[cx-br+bw(z),0,z]]).slice(1);brr+=(i?'L':'M')+path3([[cx+br-bw(z),0,z]]).slice(1);}
   g+=part(8,`<path d="${bl}" fill="none" stroke="${S.col?'#B4235A':'#5B6670'}" stroke-width="1.6" stroke-dasharray="2 1"/><path d="${brr}" fill="none" stroke="${S.col?'#B4235A':'#5B6670'}" stroke-width="1.6" stroke-dasharray="2 1"/><path d="${path3([[cx-br,0,bz0],[cx+br,0,bz0]])}" stroke="#5B6670" stroke-width="1.4"/>`+(S.col?tYp(cx,0,0.4,'COLLAPSED',1.2,'#B4235A'):''));
   if(on&&!RM)g+=flow([[cx-r,0,0.3],[cx-0.6,0,1.6],[cx-0.6,0,-1.4],[cx+r,0,0.2]],'#3E86C9',0.8,ph);
   g+=part(7,cutS([[cx-r,0,z0],[cx-r+0.2,0,z0],[cx-r+0.2,0,z1],[cx-r,0,z1]].filter(()=>true))+cutS([[cx+r-0.2,0,z0],[cx+r,0,z0],[cx+r,0,z1],[cx+r-0.2,0,z1]])+cutS([[cx-r,0,z0-0.25],[cx+r,0,z0-0.25],[cx+r,0,z0],[cx-r,0,z0]]));
   // cover
   g+=part(9,polyS(zH(cx,r+0.4,z1,z1+0.5),`fill="#5B6670" ${ES}`)+polyS(arc(a=>[cx+(r+0.4)*Math.cos(a),(r+0.4)*Math.sin(a),z1+0.5],180,360,20),`fill="#6E7F90" ${ES}`)+cutS([[cx-r-0.4,0,z1],[cx+r+0.4,0,z1],[cx+r+0.4,0,z1+0.5],[cx-r-0.4,0,z1+0.5]])+[-1.9,1.9].map(dx=>boxS(cx+dx-0.15,cx+dx+0.15,-0.15,0.15,z1+0.5,z1+0.9,['#3A4048','#2A3036','#2A3036'])).join(''));
   // dP gauge
   const ang=-Math.PI*0.75+Math.min(1,S.dp/20)*Math.PI*1.5;
   g+=pipe([[cx-r-0.2,0,0.9],[cx-r-0.2,0,5.2],[cx-0.9,0,5.2]],'#C8D0D7',0.7)+pipe([[cx+r+0.2,0,0.9],[cx+r+0.2,0,5.2],[cx+0.9,0,5.2]],'#C8D0D7',0.7);
   g+=part(10,polyS(circ(cx,5.2,0.95,20),`fill="#F2F0EA" ${ES}`)+`<path d="${path3([[cx,0,5.2],[cx+0.8*Math.sin(ang),0,5.2+0.8*Math.cos(ang)]])}" stroke="${S.dp>S.dpc+5?'#B4235A':'#2a2f35'}" stroke-width="1.2"/>`+tYp(cx,0,4.55,'dP',0.9,'#3A4048'));}
  // pipe C to pump
  const px=4+pS;g+=pipeSeg(sx+2.2,px-0.4,on,ph);
  // pump
  g+=boxS(px-0.5,px+9,-3,1.2,-3.8,-3.2,['#8E99A4','#5B6670','#6E7F90']);
  g+=part(12,polyS(xH(px-0.4,px,2),`fill="#3E86C9" ${ES}`)+cutY(px-0.4,px,1,2)+cutY(px-0.4,px,-2,-1)+polyS(xCyl(px,px+0.6,0,0,1.4),`fill="#4E7DB0" ${ES}`));
  g+=polyS(xCyl(px+0.6,px+2.4,-0.2,0.2,2.8),`fill="#4E7DB0" ${ES}`)+polyS(xEnd(px+2.4,-0.2,0.2,2.8),`fill="#6E9BC9" ${ES}`)+boxS(px+2.4,px+3.4,-1.2,0.8,-1,1,['#8E99A4','#5B6670','#6E7F90'])+polyS(xCyl(px+3.4,px+8.8,-0.2,0.2,2.2),`fill="#5D8BBB" ${ES}`)+polyS(xEnd(px+8.8,-0.2,0.2,2.2),`fill="#7EA6D0" ${ES}`)+tXp(px+8.85,-0.2,-0.2,'PUMP',1.2,'#fff');
  if(S.dmg)g+=tYp(px+1.5,0.2,3.4,'DEBRIS IN IMPELLER',1,'#B4235A');
  if(on&&S.npa<S.npr)g+=tYp(px+1.5,0.2,4.4,'CAVITATING',1.2,'#B4235A');
  // nozzle load arrow
  if(S.F.tot>50){const Lr=Math.min(5,S.F.tot/1500*1.6);const col=S.F.tot>ALLOW?'#E0533A':'#2F9E5B';
    g+=`<path d="${path3([[px-0.2-Lr,0,3.1],[px-0.2,0,3.1]])}" stroke="${col}" stroke-width="2.4"/>`+polyS([[px-0.2,0,3.6],[px+0.6,0,3.1],[px-0.2,0,2.6]],`fill="${col}"`)+tYp(px-0.2-Lr/2,0,3.5,Math.round(S.F.tot)+' lbf',1.1,col);}
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('qV').textContent=c.q+' gpm';$('tpV').textContent=c.tp+' °F';$('prV').textContent=c.pr+' psig';$('bRun').textContent=S.run?'Stop pump':'Start pump';
  $('roS').textContent=S.dp.toFixed(1)+' psi · '+Math.round(S.clog*100)+'%';$('roN').textContent=Math.round(S.npa)+' / '+Math.round(S.npr)+' ft';
  $('roE').textContent=S.del.toFixed(2)+' / 0.75 in';$('roF').textContent=Math.round(S.F.tot)+' / '+ALLOW+' lbf';
  const ns=[];let cls='ok';const rigid=S.an==='tie'||c.ship;
  if(S.clnMsg>0){cls='warn';ns.push('Stop the pump and isolate the strainer before opening it.');}
  if(S.cleaned>0)ns.push('Basket cleaned and refitted. Note the clean dP as the new baseline.');
  if(S.col){cls='warn';ns.push(`Basket collapsed at 15 psi dP: debris has gone into the pump. Clean at ${(S.dpc+5).toFixed(0)} psi next time.`);}
  else if(S.dp>S.dpc+5){cls='warn';ns.push(`Strainer dP ${S.dp.toFixed(1)} psi: past the clean-at point (5 psi over the ${S.dpc.toFixed(1)} psi clean reading). Clean it before it collapses at 15 psi.`);}
  if(S.Q>0&&S.npa<S.npr){cls='warn';ns.push(`Cavitating: NPSH available ${Math.round(S.npa)} ft is below the ${Math.round(S.npr)} ft the pump needs.${S.dp>2?' The strainer is eating '+(S.dp*2.31).toFixed(0)+' ft of it.':''}${S.T>180?' Hot liquid has a high vapour pressure, so it needs more suction pressure.':''}`);}
  if(S.F.tot>ALLOW){cls='warn';
    if(S.an==='none'&&!rigid)ns.push(`No anchor between the bellows and the pump: the pump nozzle is taking the pressure thrust (${c.pr} psig × ${AEFF} in² = ${Math.round(S.F.p)} lbf) plus the bellows spring force. That's ${(S.F.tot/ALLOW).toFixed(1)}× the allowable, and the pump casing and coupling are being pushed out of line.`);
    else if(rigid)ns.push(`${c.ship?'Shipping bars left on':'Tie rods on an axial joint'}: the bellows can't compress, so the pipe's thermal growth (${(S.gL+S.gR).toFixed(2)} in) goes straight into the pump nozzle (${Math.round(S.F.tot)} lbf).`);
    else ns.push(`Pump nozzle load ${Math.round(S.F.tot)} lbf: over the allowable.`);}
  else if(S.an==='anch'&&!rigid&&S.T>100)ns.push(`Anchored both sides: the bellows takes ${S.del.toFixed(2)} in of growth and the anchors take the ${Math.round(S.thr)} lbf pressure thrust. The pump sees only ${Math.round(S.F.tot)} lbf.`);
  if(S.del>0.75){cls='warn';ns.push(`Bellows over-travel: ${S.del.toFixed(2)} in against the 0.75 in rating. The convolutions yield and fatigue life drops sharply.`);}
  if(S.sq>0.3){cls='warn';ns.push(`Squirm: ${c.pr} psig is over the ${S.pc} psig column stability limit ${c.gd?'':'(no guide)'}, so the bellows bows sideways. Its convolutions distort and it can rupture.`);}
  if(!ns.length)ns.push(S.Q>0?`Pumping ${c.q} gpm. Strainer dP ${S.dp.toFixed(1)} psi, NPSH margin ${Math.round(S.npa-S.npr)} ft.`:'Pump stopped. You can clean the basket now.');
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,2);
select(3,false);
})();
