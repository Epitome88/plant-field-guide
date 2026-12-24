const G=2.75;
//@COMMON
const JKT='#C8CDD2';
initSvg(null);
CO={L:-88,R:88,top:-62,bot:44,gap:13.5};
const AL=7.3e-6,KP=2500,KV=600,ALLOWN=1000,W0=2000,UZ=0.6,UX=0.33,XH=-9;
const S={ht:'var',T:70,t:0,H:2000,N:350,dz:0,trv:0,pos:0,fell:false,Ff:0,lim:false};
const cfg=()=>({tp:+$('tp').value,cl:+$('cl').value,so:+$('so').value,pin:$('pin').checked,hyd:$('hyd').checked,ptfe:$('ptfe').checked,ss:$('ss').checked});
PARTS=[
{n:1,name:'Vessel nozzle',c:'#6E9BC9',a:()=>[-16.6,0,11.2],does:'Where the line connects to the vessel. It grows upward with the vessel as it heats.',fails:'Overloaded by pipe weight or thermal forces: flange leaks, cracked nozzle welds, distorted shell.',tip:'Allowable nozzle loads come from the vessel or equipment maker; the stress engineer checks them.',spec:'6 in class 300, allowable about 1,000 lb vertical.'},
{n:2,name:'Overhead steel',c:'#7E8893',a:()=>[XH,-2.6,17],does:'Structure the hanger hangs from.',fails:'Beam attachment welded without the engineer\'s approval; beam overloaded.',tip:'Use a beam clamp or a welded lug rated for the load.',spec:'W8 beam.'},
{n:3,name:'Hanger rod',c:'#5B6670',a:()=>[XH,0,14.8],does:'Threaded rod with a turnbuckle or nuts for adjustment.',fails:'Slack (carrying nothing) or bent when the pipe lifts; rod angle too big from horizontal movement.',tip:'Rod angle should stay under about 4° hot. Offset the top attachment by the expected movement.',spec:'3/4 in rod, 2,710 lb at 650 °F (MSS SP-58).'},
{n:4,name:'Hanger',c:'#3E86C9',a:()=>[XH+1.1,0.6,13.6],does:'Rigid rod, variable spring (coil spring in a can) or constant spring (spring and lever) carrying the line near the vessel.',fails:'Wrong type for the movement; spring bottomed or topped out; wrong setting.',tip:'The hanger tag lists size, spring rate, cold and hot loads, and travel. Check it against the scale.',spec:'Size 10 variable spring, 600 lb/in.'},
{n:5,name:'Load scale and indicator',c:'#F2F0EA',a:()=>[XH+1.15,0.2,12.7],does:'Pointer shows spring position; C and H marks show where it should sit cold and hot.',fails:'Painted over, unreadable, or ignored on walkdowns.',tip:'Photograph the pointer cold and hot every outage.',spec:'Load and travel scale.'},
{n:6,name:'Travel stop',c:'#E2C25A',a:()=>[XH-1.6,0,13.35],does:'Pin or plate that locks the spring during erection and hydrotest.',fails:'Left in after startup: the spring acts as a rigid support and the line can\'t move.',tip:'Remove the stops only after hydrotest and insulation, then tag them for the record.',spec:'Yellow-painted, factory installed.'},
{n:7,name:'Pipe clamp',c:'#8E99A4',a:()=>[XH-0.4,0,11.3],does:'Two-bolt clamp around the pipe connects the rod to the line.',fails:'Slips along a vertical or sloping line; crushes insulation.',tip:'On hot lines, clamp under the insulation onto the pipe, with a rated clamp for the temperature.',spec:'Alloy clamp for 800 °F.'},
{n:8,name:'Riser and elbows',c:JKT,a:()=>[-2,0.9,5],does:'The vertical leg grows upward as it heats, lifting the run above it.',fails:'Riser movement ignored in support design.',tip:'Vertical growth = α × riser height × ΔT (about 0.56 in per 10 ft at 700 °F).',spec:'10 ft riser.'},
{n:9,name:'Pipe shoe',c:'#A3ADB7',a:()=>[3,0,-1.2],does:'Welded T-section under the pipe so it can slide on the rack without crushing the insulation.',fails:'Too short for the movement, or not cold-set: slides off the beam.',tip:'Offset the shoe by the expected growth when cold, so it sits centred when hot.',spec:'18 in long, 4 in high.'},
{n:10,name:'PTFE slide plate',c:'#F2F0EA',a:()=>[3.9,1,-1.45],does:'Low-friction pad (μ ≈ 0.1) under the shoe.',fails:'Missing or worn: steel on steel (μ ≈ 0.35), stick-slip banging and big loads on anchors.',tip:'PTFE is limited to about 400 °F at the pad; insulate the shoe or use graphite for hotter.',spec:'Bonded PTFE on stainless.'},
{n:11,name:'Rack beam',c:'#7E8893',a:()=>[3,2.6,-1.9],does:'Pipe rack steel that carries several lines.',fails:'Overloaded by friction from many lines sliding the same way.',tip:'Rack beams are checked for the friction loads from hot lines.',spec:'W8 beam on columns.'},
{n:12,name:'Guide',c:'#6E7F90',a:()=>[8,1.2,-0.8],does:'Blocks on either side of the shoe stop sideways movement and keep the line straight.',fails:'Gap too tight: the shoe binds. Missing: the line wanders and can buckle sideways.',tip:'Leave about 1/16 in each side.',spec:'Angle-iron guides.'},
{n:13,name:'Anchor',c:'#3A4048',a:()=>[13,0,1.2],does:'Fixes the line. Growth goes away from it, and it takes the friction and thermal forces.',fails:'Weld cracks from forces bigger than designed.',tip:'Everything on the isometric moves relative to the anchors.',spec:'Welded lugs to the beam.'},
{n:14,name:'Insulation',c:JKT,a:()=>[-12.5,0,11.1],does:'Mineral wool with an aluminium jacket keeps heat in and protects people.',fails:'Crushed at supports; water gets in and causes corrosion under insulation.',tip:'Seal jacket laps shed-water style, and inspect supports for CUI.',spec:'3 in mineral wool, 0.016 in aluminium jacket.'}
];
wireUI();legend();
seg('data-ht',v=>{S.ht=v;$('cl').value=v==='con'?2000:2500;$('cl').disabled=v==='rig';});
const dzhAt=T=>{const d=Math.max(0,T-70);const dzn=AL*240*d,dze=AL*120*d,f=10/19;return dzn*(1-f)+dze*f;};
// ---------- model ----------
function solve(T,c,ht){const d=Math.max(0,T-70);const W=W0*(c.hyd?1.6:1);const dzn=AL*240*d,dze=AL*120*d;const dzh=dzhAt(T);let H,lim=false,trv=0;
  const rigid=ht==='rig'||(ht!=='rig'&&c.pin);
  if(ht==='rig'){H=dzh>0?Math.max(0,W-KP*dzh):W+KP*(-dzh);}
  else if(c.pin){H=W-KP*dzh;}
  else if(ht==='var'){H=(c.cl-KV*dzh+KV*W/KP)/(1+KV/KP);trv=dzh-(W-H)/KP;if(Math.abs(trv)>1.5){lim=true;const tl=Math.sign(trv)*1.5;H=W-KP*(dzh-tl);H=Math.max(H,0);}}
  else {H=c.cl;trv=dzh-(W-H)/KP;}
  const dz=rigid?(ht==='rig'&&dzh>0&&H<=0?dzh-W/KP:0):dzh-(W-H)/KP;
  const N=350*(c.hyd?1.6:1)+(W-H)*0.75;return {H,N,dz,dzn,dze,dzh,W,lim,trv:rigid?0:trv};}
function step(dt){const c=cfg();S.t+=dt;S.T+=(c.tp-S.T)*Math.min(1,dt*0.8);
  const r=solve(S.T,c,S.ht);Object.assign(S,r);
  const d=Math.max(0,S.T-70);S.grow=AL*360*d;S.pos=c.so-S.grow;const half=c.ss?4:9;S.fell=Math.abs(S.pos)>half-1;
  S.Ff=(c.ptfe?0.1:0.35)*2500*(c.hyd?1.6:1);S.ptfeHot=c.ptfe&&S.T>400;}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=44,x1=300,y0=18,y1=200;const W=W0*(c.hyd?1.6:1);const Hmax=4000;const X=t=>x0+(t-70)/730*(x1-x0),Y=h=>y1-Math.max(-500,Math.min(Hmax,h))/Hmax*(y1-y0);
  g+=`<text x="${x0}" y="10" opacity=".8">hanger load vs line temperature</text>`;
  for(const h of [0,1000,2000,3000,4000])g+=`<line x1="${x0}" y1="${Y(h)}" x2="${x1}" y2="${Y(h)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(h)+3}" text-anchor="end">${h}</text>`;
  for(const t of [70,300,500,800])g+=`<text x="${X(t)}" y="${y1+12}" text-anchor="middle">${t}</text>`;g+=`<text x="${(x0+x1)/2}" y="${y1+24}" text-anchor="middle" opacity=".7">°F</text>`;
  g+=`<rect x="${x0}" y="${Y(W*1.25)}" width="${x1-x0}" height="${Y(W*0.75)-Y(W*1.25)}" fill="#2F9E5B" opacity=".08"/><line x1="${x0}" y1="${Y(W)}" x2="${x1}" y2="${Y(W)}" stroke="#2F9E5B" stroke-dasharray="4 3"/><text x="${x1}" y="${Y(W)-3}" text-anchor="end" fill="#2F9E5B">weight ${Math.round(W)} lb</text>`;
  const cols={rig:'#7E8893',var:'#3E86C9',con:'#8E6FC1'};
  for(const ht of ['rig','var','con']){let dp='';for(let t=70;t<=800;t+=10){const r=solve(t,c,ht);dp+=(t===70?'M':'L')+X(t).toFixed(1)+','+Y(r.H).toFixed(1);}g+=`<path d="${dp}" fill="none" stroke="${cols[ht]}" stroke-width="${ht===S.ht?2.4:1}" opacity="${ht===S.ht?1:0.4}"/>`;}
  g+=`<circle cx="${X(S.T)}" cy="${Y(S.H)}" r="5" fill="#E08A2A" stroke="#fff" stroke-width="1.5"/>`;
  g+=`<text x="${x0+4}" y="${y0+10}" fill="#7E8893">rigid</text><text x="${x0+44}" y="${y0+10}" fill="#3E86C9">variable</text><text x="${x0+104}" y="${y0+10}" fill="#8E6FC1">constant</text>`;
  // nozzle bar
  const nx=350,nw=190;g+=`<text x="${nx}" y="10" opacity=".8">vessel nozzle load, lb</text>`;
  const sc=v=>Math.min(1,Math.abs(v)/2500)*nw;g+=`<rect x="${nx}" y="18" width="${sc(S.N)}" height="14" fill="${Math.abs(S.N)>ALLOWN?'#B4235A':'#2F9E5B'}"/><rect x="${nx}" y="18" width="${nw}" height="14" fill="none" stroke="currentColor" opacity=".3"/><line x1="${nx+sc(ALLOWN)}" y1="14" x2="${nx+sc(ALLOWN)}" y2="36" stroke="#B4235A" stroke-dasharray="2 2"/><text x="${nx}" y="46">${Math.round(S.N)} lb ${S.N<0?'(upward)':'(down)'} · allowed ±${ALLOWN}</text>`;
  // shoe on beam top view
  const bx=445,by=150;const half=c.ss?4:9;const s=6;
  g+=`<text x="${nx}" y="80" opacity=".8">shoe on the rack beam (top view)</text>`;
  g+=`<rect x="${bx-2*s}" y="${by-60}" width="${4*s}" height="120" fill="#7E8893" opacity=".55"/><text x="${bx}" y="${by+76}" text-anchor="middle">beam flange</text>`;
  g+=`<rect x="${bx+S.pos*s-half*s}" y="${by-14}" width="${2*half*s}" height="28" fill="${S.fell?'#E0533A':'#A3ADB7'}" stroke="currentColor"/>`;
  g+=`<line x1="${bx-190*0.5}" y1="${by}" x2="${bx+190*0.5}" y2="${by}" stroke="currentColor" opacity=".25" stroke-width="10"/>`;
  g+=`<text x="${bx-95}" y="${by-22}">← growth ${S.grow.toFixed(2)} in</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const tube=(pts,r,col)=>{const p=path3(pts);return `<path d="${p}" fill="none" stroke="#2a2f35" stroke-width="${2*r*G+1}" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${col}" stroke-width="${2*r*G}" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="${r*G*0.45}" stroke-linejoin="round" transform="translate(0,${-r*G*0.45})"/>`;};
function draw(){const c=cfg();let g='';const hot=lerpC('#C8CDD2','#E8B080',(S.T-300)/500);
  const zN=10+S.dzn*UZ,zH=10+S.dz*UZ,zE=10+S.dze*UZ;const dxr=x=>-AL*12*(13-x)*Math.max(0,S.T-70)*UX;const xr=-2+dxr(-2);
  // floor
  g+=polyS([[-25,-5,-5],[19,-5,-5],[19,5,-5],[-25,5,-5]],`fill="currentColor" opacity=".05"`);
  // vessel
  g+=part(1,polyS(zCyl(-20,0,3.2,-5,12.4+S.dzn*UZ),`fill="#6E9BC9" ${ES}`)+polyS(zEnd(-20,0,12.4+S.dzn*UZ,3.2),`fill="#8EB3D9" ${ES}`)+tXp(-16.9,0,4,'VESSEL',1.6,'#fff'));
  // overhead beam
  g+=part(2,boxS(XH-0.7,XH+0.7,-4,3,16.2,17,['#8E99A4','#5B6670','#6E7F90'])+boxS(XH-0.15,XH+0.15,-4,3,15.5,16.2,['#8E99A4','#5B6670','#6E7F90'])+boxS(XH-0.7,XH+0.7,-4,3,15.1,15.5,['#8E99A4','#5B6670','#6E7F90']));
  // rack steel
  const beam=x=>boxS(x-0.55,x+0.55,-3.2,3.2,-2.3,-1.55,['#8E99A4','#5B6670','#6E7F90'])+boxS(x-0.3,x+0.3,-3.2,-2.6,-5,-2.3,['#8E99A4','#5B6670','#6E7F90'])+boxS(x-0.3,x+0.3,2.6,3.2,-5,-2.3,['#8E99A4','#5B6670','#6E7F90']);
  g+=part(11,beam(3));g+=beam(8);g+=beam(13);
  // PTFE pad
  if(c.ptfe)g+=part(10,boxS(2.1,3.9,-0.7,0.7,-1.55,-1.42,['#F2F0EA','#C8D0D7','#DCE2E6']));else g+=part(10,tYp(3,0.8,-1.9,'NO PTFE',1.4,'#B4235A'));
  // shoe at x=4
  const sxp=3+dxr(3),half=(c.ss?4:9)*UX;const drop=S.fell?0.6:0;
  g+=part(9,boxS(sxp-half,sxp+half,-0.3,0.3,-1.42-drop,-0.95-drop,['#A3ADB7','#7E8893','#8E99A4'])+(S.fell?tYp(sxp,0.4,-2.8,'OFF THE BEAM',1.8,'#B4235A'):''));
  // guide shoe + blocks
  const gx=8+dxr(8);g+=boxS(gx-1.2,gx+1.2,-0.3,0.3,-1.55,-0.95,['#A3ADB7','#7E8893','#8E99A4']);
  g+=part(12,boxS(7.4,8.6,-1.1,-0.5,-1.55,-0.8,['#6E7F90','#3A4048','#5B6670'])+boxS(7.4,8.6,0.5,1.1,-1.55,-0.8,['#6E7F90','#3A4048','#5B6670']));
  // rack pipe run (back to front by x)
  g+=part(14,tube([[xr,0,zE-1.2],[xr,0,0.6+0],[xr+0.6,0,0],[17,0,0]].map((p,i)=>i===0?p:[p[0]+(i>1?dxr(p[0])*0:0),p[1],p[2]-(S.fell&&p[0]<6&&p[0]>0?drop:0)]),1.15,hot));
  // re-draw shoe front part over pipe? (shoe sits under pipe; pipe drawn after is fine)
  // anchor
  g+=part(13,boxS(12.2,13.8,-1.25,1.25,-1.55,1.25,['#5B6670','#2A3036','#3A4048'])+tYp(13,1.25,0,'ANCHOR',1.1,'#E3E6E9'));
  g+=tube([[14,0,0],[17,0,0]],1.15,hot)+`<path d="${path3([[17,0,-1.4],[17.4,0,-0.4],[16.8,0,0.4],[17.2,0,1.4]])}" stroke="currentColor" stroke-width="1" fill="none"/>`;
  // riser
  g+=part(8,tube([[xr,0,0.8],[xr,0,zE-0.9]],1.15,hot)+tube([[xr,0,0.9],[xr+0.15,0,0.15],[xr+0.9,0,0]],1.15,hot));
  // upper run: nozzle → hanger → elbow
  g+=part(1,polyS(xCyl(-17.2,-16.2,0,zN,0.75),`fill="#4E7DB0" ${ES}`)+polyS(xCyl(-16.2,-15.9,0,zN,1.4),`fill="#6E9BC9" ${ES}`)+polyS(xEnd(-15.9,0,zN,1.4),`fill="#8EB3D9" ${ES}`));
  g+=part(14,tube([[-15.9,0,zN],[XH,0,zH],[xr-0.9,0,zE],[xr-0.15,0,zE-0.15],[xr,0,zE-0.9]],1.15,hot)+(()=>{let b='';for(const x of [-14,-12,-6,-4]){const z=zN+(zH-zN)*Math.min(1,(x+15.9)/(XH+15.9))+(x>XH?(zE-zH)*(x-XH)/(xr-XH)-(zH-zN)*0:0);const zz=x<XH?zN+(zH-zN)*(x+15.9)/(XH+15.9):zH+(zE-zH)*(x-XH)/(xr-0.9-XH);b+=`<path d="${path3(arc(a=>[x,-1.0*Math.sin(a),zz+1.0*Math.cos(a)],0,180,10))}" fill="none" stroke="#8E99A4" stroke-width=".6"/>`;}return b;})());
  // hanger near vessel
  const slack=S.H<30;const zClamp=zH+1.0;
  g+=part(7,polyS(xCyl(XH-0.35,XH+0.35,0,zH,1.12),`fill="#8E99A4" ${ES}`)+boxS(XH-0.35,XH+0.35,-0.2,0.2,zClamp,zClamp+0.5,['#8E99A4','#5B6670','#6E7F90']));
  const rod=(z0,z1)=>slack?`<path d="M${path3([[XH,0,z0]]).slice(1)}Q${path3([[XH+0.9,0,(z0+z1)/2]]).slice(1)} ${path3([[XH,0,z1]]).slice(1)}" stroke="#B4235A" stroke-width="2.4" fill="none"/>`:`<path d="${path3([[XH,0,z0],[XH,0,z1]])}" stroke="#5B6670" stroke-width="1.8"/>`;
  if(S.ht==='rig'){g+=part(3,rod(15.1,zClamp+0.5)+boxS(XH-0.25,XH+0.25,-0.25,0.25,13,14,['#8E99A4','#5B6670','#6E7F90'])+(slack?tYp(XH+1.2,0,14.4,'SLACK',2.0,'#B4235A'):''));}
  else {const z0c=12.2,z1c=14.5;g+=part(3,rod(15.1,z1c)+rod(z0c,zClamp+0.5));
    if(S.ht==='var'){const comp=Math.max(-1.5,Math.min(1.5,S.trv));
      g+=part(4,polyS(zCyl(XH,0,1.1,z0c,z1c),`fill="#3E86C9" ${ES}`)+polyS(zEnd(XH,0,z1c,1.1),`fill="#6EA6DA" ${ES}`)+polyS([[XH+0.4,0.95,z0c+0.4],[XH+1.05,0.4,z0c+0.4],[XH+1.05,0.4,z1c-0.4],[XH+0.4,0.95,z1c-0.4]],`fill="#2A3036"`));
      const zc=13.35,zp=zc+comp*0.6,zh=zc+dzhAt(700)*0.6*(Math.sign(1));
      g+=part(5,polyS([[XH+0.55,0.95,z0c+0.5],[XH+1.0,0.5,z0c+0.5],[XH+1.0,0.5,z1c-0.5],[XH+0.55,0.95,z1c-0.5]],`fill="#F2F0EA" ${ES}`)+`<path d="${path3([[XH+0.5,1.0,zp],[XH+1.05,0.45,zp]])}" stroke="${S.lim?'#B4235A':'#E0533A'}" stroke-width="1.6"/>`+tXp(XH+0.45,1.05,zc-0.1,'C',0.9,'#3A4048','end')+tXp(XH+0.45,1.05,zh-0.1,'H',0.9,'#3A4048','end')+`<path d="${path3([[XH+0.55,0.95,zc],[XH+0.75,0.75,zc]])}M${path3([[XH+0.55,0.95,zh],[XH+0.75,0.75,zh]]).slice(1)}" stroke="#3A4048" stroke-width=".6"/>`);}
    else {g+=part(4,boxS(XH-1.5,XH+1.5,-1.0,1.0,z0c,z1c,['#8E6FC1','#5E4691','#7759A8'])+tYp(XH,1.0,13.35,'CONST',1.1,'#fff'));
      g+=part(5,polyS([[XH+1.5,-0.6,z0c+0.6],[XH+1.5,0.6,z0c+0.6],[XH+1.5,0.6,z1c-0.6],[XH+1.5,-0.6,z1c-0.6]],`fill="#F2F0EA" ${ES}`)+`<path d="${path3([[XH+1.52,-0.6,13.35+S.trv*0.6],[XH+1.52,0.6,13.35+S.trv*0.6]])}" stroke="#E0533A" stroke-width="1.6"/>`);}
    if(c.pin)g+=part(6,polyS(xCyl(XH-1.8,XH+1.8,0,13.35,0.18),`fill="#E2C25A" ${ES}`)+tYp(XH-2.2,0,13.85,'PIN',1.4,'#9C7C17'));}
  // nozzle load arrow
  if(Math.abs(S.N)>40){const L=Math.min(5,Math.abs(S.N)/1000*2.2);const col=Math.abs(S.N)>ALLOWN?'#E0533A':'#2F9E5B';const sg=S.N>0?-1:1;const z0=zN+(S.N>0?2.6+L:-2.6-L);const z1=zN+(S.N>0?2.6:-2.6);
    g+=`<path d="${path3([[-15.5,0,z0],[-15.5,0,z1]])}" stroke="${col}" stroke-width="2.2"/>`+polyS([[-15.9,0,z1],[-15.1,0,z1],[-15.5,0,z1+sg*0.9]],`fill="${col}"`)+tYp(-12.6,0,z0,Math.round(Math.abs(S.N))+' lb',1.8,col);}
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('tpV').textContent=c.tp+' °F';$('clV').textContent=S.ht==='rig'?'— (rigid)':c.cl+' lb';$('soV').textContent=(c.so>0?'+':'')+c.so+' in';
  $('roH').textContent=Math.round(S.H)+' lb · '+(S.ht==='rig'||c.pin?'locked':(S.trv>=0?'+':'')+S.trv.toFixed(2)+' in');
  $('roN').textContent=Math.round(S.N)+' / ±'+ALLOWN+' lb';$('roS').textContent=(S.fell?'OFF · ':'')+(S.pos>=0?'+':'')+S.pos.toFixed(1)+' in from centre';$('roA').textContent=Math.round(S.Ff)+' lb';
  const ns=[];let cls='ok';const W=S.W;
  if(Math.abs(S.N)>ALLOWN){cls='warn';
    if(S.ht==='rig')ns.push(`Rigid rod at ${Math.round(S.T)} °F: the vessel and riser grow upward and lift the pipe ${S.dzh.toFixed(2)} in, so the rod ${S.H<30?'goes slack':'unloads'}. Its share of the weight (${Math.round(W-S.H)} lb) now hangs on the vessel nozzle. Use a spring hanger here.`);
    else if(c.pin)ns.push(`Travel stop left in: the spring can't follow the ${S.dzh.toFixed(2)} in of movement, so it behaves like a rigid support and the nozzle carries ${Math.round(S.N)} lb. Pull the pins after hydrotest.`);
    else if(S.lim)ns.push('Spring has run out of travel (topped or bottomed out): it now acts rigid.');
    else ns.push(`Hanger set at ${c.cl} lb cold carries ${Math.round(S.H)} lb at ${Math.round(S.T)} °F against a ${Math.round(W)} lb weight. The difference lands on the nozzle (${Math.round(S.N)} lb). ${S.ht==='con'?'A constant hanger must be set to the actual hot load.':'Reset the cold load to weight + rate × travel.'}`);}
  else if(S.ht==='var'&&S.T>200&&!c.pin){const v=Math.abs(KV*S.dzh)/Math.max(1,S.H)*100;ns.push(`Variable spring: ${S.dzh.toFixed(2)} in of upward travel unloads it by ${Math.round(KV*S.dzh)} lb (${Math.round(v)}% variability, limit 25%). Hot load ${Math.round(S.H)} lb against ${Math.round(W)} lb weight.`);}
  else if(S.ht==='con'&&S.T>200&&!c.pin)ns.push(`Constant spring: carries ${Math.round(S.H)} lb at any position, so the nozzle sees only its own small share.`);
  if(c.hyd){if(S.ht!=='rig'&&!c.pin){cls='warn';ns.push(`Hydrotest with the springs unpinned: water adds ${Math.round(W-W0)} lb, the springs stretch and the line sags ${Math.abs(S.trv).toFixed(2)} in. Pin them for the test.`);}else ns.push('Hydrotest: water weight is carried by the locked supports.');}
  if(S.fell){cls='warn';ns.push(`Shoe has slid off the beam: ${S.grow.toFixed(2)} in of rack growth${c.so?' plus a '+c.so+' in installation offset':''} moved it past the edge${c.ss?' of a short shoe':''}. The line drops and the insulation gets crushed. Use a longer shoe or cold-set it the other way.`);}
  if(!c.ptfe&&S.T>100){cls='warn';ns.push(`Steel on steel (μ 0.35): ${Math.round(S.Ff)} lb of friction per support pushes on the anchor, and the line moves in jerks (stick-slip).`);}
  if(S.ptfeHot&&S.T>500)ns.push('Note: bare PTFE is limited to about 400 °F. On hot lines the shoe height keeps the pad cooler.');
  if(!ns.length)ns.push(`Cold: hanger carries ${Math.round(S.H)} lb. Heat the line and watch where the weight goes.`);
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,2);
select(4,false);
})();
