const G=2.5;
//@COMMON
initSvg(null);
CO={L:-64,R:70,top:-50,bot:38,gap:10.5};
const S={dw:'pid',q:null,right:0,wrong:0,asked:0,used:[],hl:null,t:0,ph:0};
PARTS=[
{n:1,name:'P-101 pump and motor',c:'#4E7DB0',a:()=>[-14,0.8,2.6],does:'Centrifugal pump feeding the line. On the P&ID it is a circle with a tangent discharge.',fails:'—',tip:'The P&ID tag P-101 matches the tag plate on the pump.',spec:'200 gpm.'},
{n:2,name:'4" line PW-1001',c:'#2A3036',a:()=>[-11,0,7.4],does:'Pump discharge to the reducer. Line number 4"-PW-1001-CS1-IH.',fails:'—',tip:'The line number tells you size, service, spec and insulation.',spec:'4 in Sch 40 carbon steel, class 150.'},
{n:3,name:'PI-101 pressure gauge',c:'#F4F4F2',a:()=>[-13.2,0.4,5.4],does:'Local discharge pressure gauge.',fails:'—',tip:'Plain circle on the P&ID: field mounted, local reading only.',spec:'0–160 psi.'},
{n:4,name:'FT-101 magnetic flowmeter',c:'#2F9E5B',a:()=>[-9,0,7.9],does:'Measures flow for FIC-101; signal goes to JB-1.',fails:'—',tip:'Flanged in: on the isometric it has its own BOM item and two flanged joints.',spec:'4 in, 4–20 mA HART.'},
{n:5,name:'V-11 upstream block valve',c:'#8E99A4',a:()=>[-5.5,0,8.6],does:'Gate valve isolating the control valve from upstream.',fails:'—',tip:'V-11 and V-12 isolate the control valve; drain and vent between them. To stop all flow to E-101, the bypass V-13 must be closed too.',spec:'4 in class 150 gate.'},
{n:6,name:'FV-101 control valve (FC)',c:'#C9A227',a:()=>[0,0,9.6],does:'Throttles flow on FIC-101\'s output. FC: fails closed on loss of air or signal.',fails:'—',tip:'FC under the valve symbol on the P&ID; air-to-open on the actuator nameplate.',spec:'3 in globe, 4 in flanges.'},
{n:7,name:'V-12 downstream block valve',c:'#8E99A4',a:()=>[4,0,8.6],does:'Gate valve isolating the control valve from downstream.',fails:'—',tip:'—',spec:'4 in class 150 gate.'},
{n:8,name:'V-13 bypass globe (NC)',c:'#E2C25A',a:()=>[-0.5,3,7.8],does:'Manual bypass for running while the control valve is out. Normally closed.',fails:'Left cracked open: the loop can\'t control low flows.',tip:'NC next to a valve on the P&ID means it\'s normally closed.',spec:'4 in globe.'},
{n:9,name:'Reducer 4 × 3',c:'#A3ADB7',a:()=>[10.5,0,7.6],does:'Concentric reducer from 4 in to 3 in.',fails:'—',tip:'Shown as a trapezoid on the P&ID; a BOM item on the isometric.',spec:'4 × 3 concentric, Sch 40.'},
{n:10,name:'3" line PW-1002',c:'#2A3036',a:()=>[13,0,7.4],does:'From the reducer to the exchanger. Line number 3"-PW-1002-CS1-IH.',fails:'—',tip:'A new line number starts where the size changes.',spec:'3 in Sch 40.'},
{n:11,name:'E-101 exchanger nozzle',c:'#B9C1C9',a:()=>[18,1.6,3],does:'Tube-side inlet of the steam heater (page 14).',fails:'—',tip:'—',spec:'3 in nozzle.'},
{n:12,name:'Pipe supports',c:'#5B6670',a:()=>[-3,0,3],does:'Shoes on stanchions carrying the line.',fails:'—',tip:'On the isometric, supports are tagged with their own symbols and numbers.',spec:'—'},
{n:13,name:'V-14 drain valve',c:'#8E99A4',a:()=>[-13.2,1.2,4],does:'Low-point drain with a cap or plug.',fails:'—',tip:'Drains and vents are on the P&ID: use them when you release pressure for lockout.',spec:'3/4 in.'},
{n:14,name:'JB-1 and field cables',c:'#3A4048',a:()=>[-6,-3,3.4],does:'Field junction box where single-pair instrument cables join the multipair cable MC-01.',fails:'Water in the box; loose terminals.',tip:'The loop sheet gives the terminal numbers inside.',spec:'—'},
{n:15,name:'Marshalling and PLC cabinet (FIC-101)',c:'#5B6670',a:()=>[-11,-6,5],does:'Terminal strip TB-A, AI and AO cards, and the controller FIC-101 in the PLC.',fails:'—',tip:'FIC-101 is a circle in a square on the P&ID: a function in the control system.',spec:'—'}
];
wireUI();legend();
seg('data-dw',v=>{S.dw=v;});
const QS=[
{dw:'pid',t:'P&ID: tap the valve that fails closed.',a:['fv'],p:6,why:'FV-101 has FC under it: on loss of air or signal it closes.'},
{dw:'pid',t:'P&ID: tap the valve that is normally closed.',a:['v13'],p:8,why:'V-13, the bypass globe, is marked NC.'},
{dw:'pid',t:'P&ID: tap the line number of the 3-inch line.',a:['ln2'],p:10,why:'3"-PW-1002-CS1-IH starts after the 4 × 3 reducer.'},
{dw:'pid',t:'P&ID: tap the controller that is a function inside the PLC.',a:['fic'],p:15,why:'FIC-101 is a circle inside a square: a shared display and control function.'},
{dw:'pid',t:'P&ID: V-11 and V-12 are closed to stop flow to E-101. Tap the bypass valve you must also check is closed.',a:['v13'],p:8,why:'Flow still reaches E-101 if the bypass V-13 is open. For a repair of FV-101 alone, V-11 and V-12 isolate it and V-13 can carry the flow.'},
{dw:'loop',t:'Loop sheet: where does FT-101\'s + wire land in the marshalling cabinet? Tap the terminal.',a:['tba5'],p:15,why:'MC-01 pair 3 black lands on TB-A terminal 5.'},
{dw:'loop',t:'Loop sheet: tap the PLC channel that drives FV-101.',a:['ao'],p:15,why:'AO card slot 4, channel 1, through TB-A 7 and 8.'},
{dw:'loop',t:'Loop sheet: tap the multipair cable pair that carries FT-101.',a:['pr3'],p:14,why:'MC-01 pair 3, from JB-1 TB1 1–2 to TB-A 5–6.'},
{dw:'iso',t:'Isometric: tap a field weld.',a:['fw'],p:2,why:'Field welds (FW) are made on site and inspected there; shop welds are done in fabrication.'},
{dw:'iso',t:'Isometric: tap the elevation of the line at the control valve.',a:['el2'],p:6,why:'EL 107\'-6" is the centreline elevation of the 4-inch run.'},
{dw:'iso',t:'Isometric: tap the BOM line for the gaskets.',a:['gk'],p:2,why:'Item 7: spiral-wound gaskets, 4 in class 150, quantity 10.'},
{dw:'iso',t:'Isometric: tap the dimension from the pump discharge elbow to the flowmeter flange.',a:['d1'],p:4,why:'5\'-0" centre of elbow to face of the FT-101 flange.'}];
function newQ(){if(S.used.length>=QS.length)S.used=[];let i;do{i=Math.floor(Math.random()*QS.length);}while(S.used.includes(i));S.used.push(i);S.q=QS[i];S.asked++;
  S.dw=S.q.dw;document.querySelectorAll('[data-dw]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dw===S.dw));$('qText').textContent=S.q.t;S.hl=null;chart();}
$('bQ').addEventListener('click',newQ);
$('chart').addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,p=+t.dataset.p;S.hl=a;if(p)select(p);
  if(S.q){if(S.q.a.includes(a)){S.right++;$('qText').textContent='✔ '+S.q.why+' Tap "new question" for another.';S.q=null;}else{S.wrong++;$('qText').textContent='✘ Not that one. '+S.q.t;}}chart();});
// ---------- 3D ----------
const W4=3.2,W3=2.5;
function valveGate(x,y,z,col){return boxS(x-0.5,x+0.5,y-0.55,y+0.55,z-0.55,z+0.55,[col,'#5B6670','#6E7F90'])+`<path d="${path3([[x,y,z+0.55],[x,y,z+1.8]])}" stroke="#5B6670" stroke-width="1.2"/>`+polyS(zEnd(x,y,z+1.8,0.7),`fill="none" stroke="#C8362A" stroke-width="1.4"`);}
function draw(){let g='';const sel=(n)=>false;
  g+=polyS([[-22,-8,0],[24,-8,0],[24,6,0],[-22,6,0]],`fill="currentColor" opacity=".05"`);
  // cabinet + JB
  g+=part(15,boxS(-13,-9,-7,-5.6,0,8,['#6E7F90','#3A4048','#5B6670'])+tYp(-11,-5.58,6.6,'MC-A / PLC',0.8,'#C8D0D7'));
  g+=part(14,boxS(-6.8,-5.2,-3.4,-2.6,2.6,4.2,['#8E99A4','#5B6670','#6E7F90'])+tYp(-6,-2.58,3.2,'JB-1',0.6,'#F4F4F2')+`<path d="${path3([[-9,-6.2,0.4],[-6,-6,0.2],[-6,-3,2.6]])}" fill="none" stroke="#2A3036" stroke-width="1.4"/><path d="${path3([[-5.4,-2.6,3.6],[-9,-1,6.8],[-9,-0.6,7.4]])}" fill="none" stroke="#3E86C9" stroke-width=".8"/><path d="${path3([[-5.4,-2.6,3.8],[0.6,-1.2,9],[0.4,-0.4,9.6]])}" fill="none" stroke="#3E86C9" stroke-width=".8"/>`);
  // pump & motor
  g+=part(1,polyS(xCyl(-21,-16,0,2,1.3),`fill="#5D8BBB" ${ES}`)+polyS(xEnd(-16,0,2,1.3),`fill="#3D6A99" ${ES}`)+boxS(-21,-12.5,-1.2,1.2,0,0.6,['#6E7F90','#3A4048','#5B6670'])+polyS(yCyl(-14,2,1.6,-0.6,0.6),`fill="#4E7DB0" ${ES}`)+tYp(-14,0.82,1.6,'P-101',0.7,'#F4F4F2'));
  // supports
  g+=part(12,[-3,8.5].map(x=>boxS(x-0.3,x+0.3,-0.3,0.3,0,6.4,['#8E99A4','#5B6670','#6E7F90'])+boxS(x-0.6,x+0.6,-0.5,0.5,6.4,6.6,['#A3ADB7','#5B6670','#6E7F90'])).join(''));
  // main 4" line
  g+=part(2,pipe([[-14,0,3.6],[-14,0,7],[10,0,7]],'#8E99A4',W4));
  // drain + gauge
  g+=part(13,pipe([[-14,0,4.2],[-14,1.2,4.2]],'#8E99A4',1.2)+boxS(-14.25,-13.75,1.2,1.6,3.95,4.45,['#8E99A4','#5B6670','#6E7F90'])+boxS(-14.15,-13.85,1.6,1.9,4.05,4.35,['#3A4048','#2A3036','#3A4048']));
  g+=part(3,pipe([[-14,0,5.4],[-13.2,0,5.4]],'#8E99A4',1)+polyS(xEnd(-13.1,0,5.4,0.55),`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".5"`));
  // FT
  g+=part(4,polyS(xCyl(-9.8,-8.2,0,7,0.85),`fill="#2F9E5B" ${ES}`)+polyS(xEnd(-8.2,0,7,0.85),`fill="#24804A" ${ES}`)+boxS(-9.3,-8.7,-0.35,0.35,7.85,8.6,['#5FBF85','#24804A','#2F9E5B'])+tYp(-9,0.36,8,'FT-101',0.45,'#F4F4F2'));
  g+=part(5,valveGate(-5.5,0,7,'#A3ADB7'));
  g+=part(6,boxS(-0.7,0.7,-0.7,0.7,6.3,7.7,['#E2C25A','#9C7C17','#C9A227'])+`<path d="${path3([[0,0,7.7],[0,0,8.8]])}" stroke="#5B6670" stroke-width="1.4"/>`+polyS(zCyl(0,0,1.1,8.8,9.6),`fill="#6E9BC9" ${ES}`)+polyS(zEnd(0,0,9.6,1.1),`fill="#8FB7DA" ${ES}`)+boxS(0.8,1.5,-0.3,0.3,8.2,9,['#C8D0D7','#8E99A4','#A3ADB7'])+tYp(0,0.72,6.5,'FV-101',0.45,'#3A4048'));
  g+=part(7,valveGate(4,0,7,'#A3ADB7'));
  // bypass
  g+=part(8,pipe([[-7.2,0,7],[-7.2,3,7],[6.2,3,7],[6.2,0,7]],'#8E99A4',W4)+boxS(-1,0,2.45,3.55,6.45,7.55,['#E2C25A','#9C7C17','#C9A227'])+`<path d="${path3([[-0.5,3,7.55],[-0.5,3,8.5]])}" stroke="#5B6670" stroke-width="1.2"/>`+polyS(zEnd(-0.5,3,8.5,0.6),`fill="none" stroke="#C8362A" stroke-width="1.3"`)+tYp(-0.5,3.56,6.6,'NC',0.6,'#C8362A'));
  // reducer + 3" line + exchanger
  g+=part(9,polyS(hull([...xEnd(10,0,7,0.62),...xEnd(11,0,7,0.46)]),`fill="#A3ADB7" ${ES}`));
  g+=part(11,polyS(xCyl(14,22,0,3,1.8),`fill="#B9C1C9" ${ES}`)+polyS(xEnd(22,0,3,1.8),`fill="#A3ADB7" ${ES}`)+tYp(18,1.82,2.6,'E-101',0.8,'#2A3036'));
  g+=part(10,pipe([[11,0,7],[16,0,7],[16,0,4.8]],'#8E99A4',W3));
  if(!RM){S.ph+=0.03;g+=flow([[-14,0,3.6],[-14,0,7],[10,0,7]],'#DCEBF7',1,S.ph*20)+flow([[11,0,7],[16,0,7],[16,0,4.8]],'#DCEBF7',1,S.ph*20);}
  $('dyn').innerHTML=g;}
// ---------- 2D drawings ----------
const hlc=a=>S.hl===a?'#E2C25A':'transparent';
const T=(x,y,t,o)=>`<text x="${x}" y="${y}" ${o||''}>${t}</text>`;
function pid(){const L='stroke="currentColor" stroke-width="1.8" fill="none"';let g='';
  const tap=(a,p,x,y,w,h)=>`<rect data-a="${a}" data-p="${p}" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${hlc(a)}" opacity=".55" style="cursor:pointer"/>`;
  const bow=(x,y)=>`<path d="M${x-9} ${y-6} L${x+9} ${y+6} L${x+9} ${y-6} L${x-9} ${y+6} Z" ${L}/>`;
  g+=tap('p101',1,18,176,46,46)+`<circle cx="40" cy="200" r="16" ${L}/><path d="M40 184 H60" ${L}/>`+T(40,234,'P-101','text-anchor="middle"');
  g+=`<path d="M60 184 H70 V110 H520" ${L}/>`;
  g+=tap('v14',13,40,160,30,22)+`<path d="M70 170 H58" ${L}/>`+`<path d="M58 164 L46 176 L46 164 L58 176 Z" ${L}/>`+`<path d="M44 166 V174" stroke="currentColor" stroke-width="3"/>`+T(52,158,'V-14','text-anchor="middle" font-size="7.5"');
  g+=tap('pi',3,80,52,30,30)+`<line x1="95" y1="110" x2="95" y2="82" ${L}/><circle cx="95" cy="68" r="13" ${L}/>`+T(95,66,'PI','text-anchor="middle" font-size="8"')+T(95,76,'101','text-anchor="middle" font-size="8"');
  g+=tap('ft',4,118,40,30,80)+`<rect x="121" y="102" width="20" height="16" ${L}/><path d="M124 106 l14 8" stroke="currentColor"/>`+`<line x1="131" y1="102" x2="131" y2="82" ${L} stroke-dasharray="4 3"/><circle cx="131" cy="68" r="13" ${L}/>`+T(131,66,'FT','text-anchor="middle" font-size="8"')+T(131,76,'101','text-anchor="middle" font-size="8"');
  g+=`<path d="M175 110 V170 H345 V110" ${L}/>`;
  g+=tap('v11',5,180,98,22,24)+bow(191,110)+T(191,132,'V-11','text-anchor="middle" font-size="7.5"');
  g+=tap('fv',6,246,76,30,60)+bow(261,110)+`<path d="M249 92 Q261 78 273 92 Z" ${L}/><line x1="261" y1="92" x2="261" y2="104" ${L}/>`+T(261,130,'FV-101','text-anchor="middle" font-size="7.5"')+T(261,141,'FC','text-anchor="middle" font-size="8" font-weight="700"');
  g+=tap('v13',8,246,156,30,34)+bow(261,170)+`<circle cx="261" cy="170" r="2.5" fill="currentColor"/>`+T(261,188,'V-13 NC','text-anchor="middle" font-size="7.5"');
  g+=tap('v12',7,320,98,22,24)+bow(331,110)+T(331,132,'V-12','text-anchor="middle" font-size="7.5"');
  g+=tap('fic',15,240,14,42,42)+`<rect x="244" y="18" width="34" height="34" ${L}/><circle cx="261" cy="35" r="16" ${L}/><line x1="245" y1="35" x2="277" y2="35" ${L}/>`+T(261,31,'FIC','text-anchor="middle" font-size="8"')+T(261,46,'101','text-anchor="middle" font-size="8"');
  g+=`<path d="M144 68 H200 V35 H244" ${L} stroke-dasharray="4 3"/><line x1="261" y1="51" x2="261" y2="80" ${L} stroke-dasharray="4 3"/>`;
  g+=tap('red',9,392,98,24,24)+`<path d="M396 102 L412 106 L412 114 L396 118 Z" ${L}/>`+T(404,132,'4×3','text-anchor="middle" font-size="7.5"');
  g+=`<g data-a="ln1" data-p="2" style="cursor:pointer"><rect x="355" y="88" width="34" height="14" fill="${hlc('ln1')}" opacity=".55"/><text x="372" y="98" text-anchor="middle" font-size="6.8">4"-PW-1001</text></g><text x="372" y="106" text-anchor="middle" font-size="6.2" opacity=".7">-CS1-IH</text>`;
  g+=`<g data-a="ln2" data-p="10" style="cursor:pointer"><rect x="420" y="88" width="44" height="22" rx="3" fill="${hlc('ln2')}" opacity=".55"/><text x="442" y="98" text-anchor="middle" font-size="6.8">3"-PW-1002</text><text x="442" y="106" text-anchor="middle" font-size="6.2" opacity=".7">-CS1-IH</text></g>`;
  g+=tap('e101',11,470,92,76,40)+`<rect x="474" y="96" width="68" height="28" rx="14" ${L}/><path d="M480 110 l6 -8 l6 16 l6 -16 l6 16 l6 -16 l6 16 l6 -8" stroke="currentColor" fill="none"/>`+T(508,140,'E-101','text-anchor="middle"');
  g+=`<text x="8" y="268" font-size="8" opacity=".75">Not to scale. Solid: process line. Dashed: electrical signal.</text><text x="8" y="280" font-size="8" opacity=".75">Circle: field mounted. Circle in a square: a function in the PLC/DCS.</text>`;
  return g;}
function iso(){let g='';const O=[92,150],ix=(x,y,z)=>[O[0]+(x-y)*0.866*17.5,O[1]+(x+y)*0.5*17.5-z*17.5];const pt=(x,y,z)=>ix(x,y,z).map(v=>v.toFixed(1)).join(',');
  const L='stroke="currentColor" stroke-width="2.2" fill="none"';
  const path=[[0,0,0],[0,0,4],[12,0,4]];g+=`<polyline points="${path.map(p=>pt(...p)).join(' ')}" ${L}/>`;
  g+=`<polyline points="${[[2.6,0,4],[2.6,-3,4],[9.6,-3,4],[9.6,0,4]].map(p=>pt(...p)).join(' ')}" ${L}/>`;
  g+=`<polyline points="${[[12.6,0,4],[15,0,4],[15,0,2.4]].map(p=>pt(...p)).join(' ')}" stroke="currentColor" stroke-width="1.6" fill="none"/>`;
  const bow=(x,y,z,lbl,a,p)=>{const A=ix(x-0.4,y,z),B=ix(x+0.4,y,z);const n=[-(B[1]-A[1]),B[0]-A[0]],l=Math.hypot(...n);const u=[n[0]/l*5,n[1]/l*5];return `<g ${a?`data-a="${a}" data-p="${p}" style="cursor:pointer"`:''}><circle cx="${(A[0]+B[0])/2}" cy="${(A[1]+B[1])/2}" r="10" fill="${a?hlc(a):'transparent'}" opacity=".55"/><path d="M${A[0]+u[0]} ${A[1]+u[1]} L${B[0]-u[0]} ${B[1]-u[1]} L${B[0]+u[0]} ${B[1]+u[1]} L${A[0]-u[0]} ${A[1]-u[1]} Z" stroke="currentColor" stroke-width="1.4" fill="none"/>${lbl?`<text x="${(A[0]+B[0])/2+6}" y="${(A[1]+B[1])/2-9}" font-size="7.5">${lbl}</text>`:''}</g>`;};
  g+=`<rect x="${ix(2,0,4)[0]-8}" y="${ix(2,0,4)[1]-6}" width="14" height="10" fill="none" stroke="currentColor"/><text x="${ix(2,0,4)[0]-4}" y="${ix(2,0,4)[1]-10}" font-size="7.5">FT-101</text>`;
  g+=bow(3.6,0,4,'V-11','v11',5)+bow(6,0,4,'FV-101','fv',6)+bow(8.4,0,4,'V-12','v12',7)+bow(6,-3,4,'V-13','v13',8);
  const red=ix(12.3,0,4);g+=`<path d="M${red[0]-6} ${red[1]-6} l10 2 l0 8 l-10 2 z" stroke="currentColor" fill="none"/>`;
  // welds: shop (S) and field (F)
  const welds=[[0,0,1.2,'S1'],[0,0,3,'F1'],[1.2,0,3,'S2'],[2.2,0,3,'S3'],[9.6,0,3,'S4'],[11.4,0,3,'F2'],[15,0,3,'F3'],[15,0,2.7,'S5']];
  welds.forEach(([x,y,z,n])=>{const p=ix(x,y,z),f=n[0]==='F';g+=f?`<g data-a="fw" data-p="2" style="cursor:pointer"><circle cx="${p[0]}" cy="${p[1]}" r="9" fill="${hlc('fw')}" opacity=".5"/><circle cx="${p[0]}" cy="${p[1]}" r="3.4" fill="#E0533A"/><text x="${p[0]+5}" y="${p[1]+12}" font-size="7" fill="#E0533A">FW-${n.slice(1)}</text></g>`:`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="currentColor"/>`;});
  // dimensions
  const dim=(a,b,off,t,id,p)=>{const A=ix(...a),B=ix(...b);const o=ix(a[0],a[1]+off,a[2]),oo=[o[0]-A[0],o[1]-A[1]];const A2=[A[0]+oo[0],A[1]+oo[1]],B2=[B[0]+oo[0],B[1]+oo[1]];return `<g ${id?`data-a="${id}" data-p="${p}" style="cursor:pointer"`:''}><line x1="${A2[0]}" y1="${A2[1]}" x2="${B2[0]}" y2="${B2[1]}" stroke="#3E86C9" stroke-width=".9"/><line x1="${A[0]}" y1="${A[1]}" x2="${A2[0]}" y2="${A2[1]}" stroke="#3E86C9" stroke-width=".5"/><line x1="${B[0]}" y1="${B[1]}" x2="${B2[0]}" y2="${B2[1]}" stroke="#3E86C9" stroke-width=".5"/>${id?`<rect x="${(A2[0]+B2[0])/2-16}" y="${(A2[1]+B2[1])/2-12}" width="32" height="13" rx="3" fill="${hlc(id)}" opacity=".6"/>`:''}<text x="${(A2[0]+B2[0])/2}" y="${(A2[1]+B2[1])/2-2}" text-anchor="middle" font-size="7.5" fill="#3E86C9">${t}</text></g>`;};
  g+=dim([0,0,4],[2,0,4],1.8,`5'-0"`,'d1',4)+dim([2,0,4],[6,0,4],1.8,`8'-6"`)+dim([6,0,4],[12,0,4],1.8,`9'-0"`)+dim([12,0,4],[15,0,4],1.8,`4'-6"`);
  // elevations
  const el=(p,t,id,pp,left,below)=>{const q=ix(...p),dx=left?-1:1,dy=below?1:-1,ty=below?q[1]+44:q[1]-20;return `<g ${id?`data-a="${id}" data-p="${pp}" style="cursor:pointer"`:''}><rect x="${left?q[0]-70:q[0]+4}" y="${ty-10}" width="66" height="13" rx="3" fill="${id?hlc(id):'transparent'}" opacity=".6"/><line x1="${q[0]}" y1="${q[1]}" x2="${q[0]+6*dx}" y2="${q[1]+(below?34:18)*dy}" stroke="currentColor" stroke-width=".6"/><text x="${q[0]+8*dx}" y="${ty}" font-size="7.5" text-anchor="${left?'end':'start'}">${t}</text></g>`;};
  g+=el([0,0,0.4],`EL 102'-0"`,'el1',1,true)+el([6.6,0,4],`EL 107'-6" CL`,'el2',6,false,true)+el([15,0,2.4],`EL 104'-9"`,'el3',11);
  // north arrow
  const n0=ix(-2,-4,4),n1=ix(-2,-1,4);g+=`<line x1="${n0[0]}" y1="${n0[1]}" x2="${n1[0]}" y2="${n1[1]}" stroke="currentColor" stroke-width="1.4" marker-end=""/><text x="${n1[0]+3}" y="${n1[1]}" font-weight="700">N</text>`;
  // BOM
  const bx=372;g+=`<text x="${bx}" y="16" font-weight="700">Bill of materials</text>`;
  const bom=[['1','Pipe 4" Sch 40 A106 B','28 ft',''],['2','Pipe 3" Sch 40 A106 B','6 ft',''],['3','Elbow 90° LR 4" BW','3',''],['4','Tee 4" BW','2',''],['5','Reducer 4×3 conc. BW','1',''],['6','Flange WN 4" cl 150 RF','10',''],['7','Gasket SW 4" cl 150','10','gk'],['8','Stud set 5/8" × 3½"','10',''],['9','Gate valve 4" cl 150','2',''],['10','Globe valve 4" cl 150','1',''],['11','FV-101 (by instruments)','1',''],['12','FT-101 (by instruments)','1','']];
  bom.forEach((r,i)=>{const y=30+i*13;g+=r[3]?`<g data-a="${r[3]}" data-p="2" style="cursor:pointer"><rect x="${bx-2}" y="${y-9}" width="186" height="12" fill="${hlc(r[3])}" opacity=".6"/>`:'<g>';g+=`<text x="${bx}" y="${y}" font-size="7.6">${r[0]}</text><text x="${bx+14}" y="${y}" font-size="7.6">${r[1]}</text><text x="${bx+182}" y="${y}" text-anchor="end" font-size="7.6">${r[2]}</text></g>`;});
  g+=`<text x="${bx}" y="${30+12*13+6}" font-size="7" opacity=".75">Line 4"-PW-1001-CS1-IH · Sheet 1 of 1 · Rev 2</text>`;
  g+=`<text x="8" y="306" font-size="8" opacity=".75">Dimensions centre to centre or centre to face. ● shop weld (SW) · <tspan fill="#E0533A">● field weld (FW)</tspan>. Not to scale.</text>`;
  return g;}
function loop(){let g='';const cols=[['FIELD',20],['JB-1',140],['CABLE MC-01',250],['MARSHALLING MC-A',350],['PLC',470]];
  cols.forEach(([t,x])=>{g+=`<text x="${x}" y="18" font-weight="700" font-size="8.5">${t}</text>`;});cols.slice(1).forEach(([,x])=>{g+=`<line x1="${x-12}" y1="8" x2="${x-12}" y2="300" stroke="#A3ADB7" stroke-dasharray="3 3"/>`;});
  const term=(x,y,t,a,p)=>`<g ${a?`data-a="${a}" data-p="${p}" style="cursor:pointer"`:''}><rect x="${x}" y="${y-8}" width="28" height="12" rx="2" fill="${a?(S.hl===a?'#E2C25A':'#ECEEF0'):'#ECEEF0'}" stroke="#8E99A4"/><text x="${x+14}" y="${y+1}" text-anchor="middle" font-size="7.5" fill="#2A3036">${t}</text></g>`;
  const wire=(pts,c)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="1.4"/>`;
  // FT-101 row
  let y=60;g+=`<g data-a="ftdev" data-p="4" style="cursor:pointer"><circle cx="50" cy="${y+10}" r="16" fill="${hlc('ftdev')}" stroke="currentColor"/><text x="50" y="${y+8}" text-anchor="middle" font-size="8">FT</text><text x="50" y="${y+18}" text-anchor="middle" font-size="8">101</text></g><text x="20" y="${y+40}" font-size="7.5">+  −  (2-wire)</text>`;
  g+=wire([[66,y+4],[140,y+4]],'#2A3036')+wire([[66,y+16],[140,y+16]],'#8E99A4')+`<text x="80" y="${y}" font-size="7">101-C1 BK/WH</text>`;
  g+=term(140,y+4,'TB1-1')+term(140,y+16,'TB1-2');
  g+=wire([[168,y+4],[350,y+4]],'#2A3036')+wire([[168,y+16],[350,y+16]],'#8E99A4');
  g+=`<g data-a="pr3" data-p="14" style="cursor:pointer"><rect x="240" y="${y-8}" width="70" height="30" rx="4" fill="${hlc('pr3')}" opacity=".6"/><text x="250" y="${y}" font-size="7.5">Pair 3 BK/WH</text></g>`;
  g+=term(350,y+4,'TB-A 5','tba5',15)+term(350,y+16,'TB-A 6','tba6',15);
  g+=wire([[378,y+4],[470,y+4]],'#2A3036')+wire([[378,y+16],[470,y+16]],'#8E99A4');
  g+=`<g data-a="ai" data-p="15" style="cursor:pointer"><rect x="470" y="${y-10}" width="80" height="34" rx="4" fill="${S.hl==='ai'?'#E2C25A':'#ECEEF0'}" stroke="#8E99A4"/><text x="476" y="${y+2}" font-size="7.5" fill="#2A3036">AI slot 3 ch 2</text><text x="476" y="${y+14}" font-size="7" fill="#2A3036">24 V loop power</text></g>`;
  g+=`<text x="380" y="${y+36}" font-size="7" opacity=".75">Fuse F5 · 24 VDC from PS-1</text>`;
  // FV-101 row
  y=170;g+=`<g data-a="fvdev" data-p="6" style="cursor:pointer"><circle cx="50" cy="${y+10}" r="16" fill="${hlc('fvdev')}" stroke="currentColor"/><text x="50" y="${y+8}" text-anchor="middle" font-size="8">FY</text><text x="50" y="${y+18}" text-anchor="middle" font-size="8">101</text></g><text x="20" y="${y+40}" font-size="7.5">Positioner on FV-101</text>`;
  g+=wire([[66,y+4],[140,y+4]],'#2A3036')+wire([[66,y+16],[140,y+16]],'#8E99A4')+`<text x="80" y="${y}" font-size="7">101-C2 BK/WH</text>`;
  g+=term(140,y+4,'TB1-3')+term(140,y+16,'TB1-4');
  g+=wire([[168,y+4],[350,y+4]],'#2A3036')+wire([[168,y+16],[350,y+16]],'#8E99A4')+`<text x="250" y="${y}" font-size="7.5">Pair 4 BK/WH</text>`;
  g+=term(350,y+4,'TB-A 7')+term(350,y+16,'TB-A 8');
  g+=wire([[378,y+4],[470,y+4]],'#2A3036')+wire([[378,y+16],[470,y+16]],'#8E99A4');
  g+=`<g data-a="ao" data-p="15" style="cursor:pointer"><rect x="470" y="${y-10}" width="80" height="34" rx="4" fill="${S.hl==='ao'?'#E2C25A':'#ECEEF0'}" stroke="#8E99A4"/><text x="476" y="${y+2}" font-size="7.5" fill="#2A3036">AO slot 4 ch 1</text><text x="476" y="${y+14}" font-size="7" fill="#2A3036">4–20 mA out</text></g>`;
  g+=`<text x="8" y="250" font-size="8" opacity=".75">Shields grounded at the marshalling cabinet only. Loop 101 · Sheet L-101 · Rev 1.</text>`;
  return g;}
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;g+=S.dw==='pid'?pid():S.dw==='iso'?iso():loop();$('chart').innerHTML=g+'</g>';}
// ---------- ui ----------
function ui(){$('roS').textContent=PARTS[sel-1]?PARTS[sel-1].name.split(' ')[0]:'—';$('roR').textContent=S.right;$('roW').textContent=S.wrong;$('roQ').textContent=Math.min(S.asked,QS.length)+' of '+QS.length;
  setStatus([S.q?'Find it on the '+(S.dw==='pid'?'P&ID':S.dw==='iso'?'isometric':'loop sheet')+', then tap it.':S.asked?`Score ${S.right} right, ${S.wrong} wrong. Keep going with a new question.`:'Switch drawings and tap items to see them in 3D, or start the find-it challenge.'],S.wrong>S.right?'warn':'ok');}
let lastDw='';
startLoop(()=>{},draw,()=>{if(S.dw!==lastDw){lastDw=S.dw;chart();}},ui,1);
chart();select(6,false);
})();
