const G=4.4;
//@COMMON
const STL=['#C8D0D7','#8E99A4','#A3ADB7'];
initSvg(null);
CO={L:-88,R:88,top:-54,bot:54,gap:14.5};
const MAWP=100,PMARK=100;
const S={P:70,up:false,burst:false,open:0,fat:0,dmg:false,Psp:0,prv:false,prvL:0,tol:1,dt:'rv',ar:'alone',t:0,tr:[],trT:0,peak:0,burstAt:0,vacT:0};
const cfg=()=>({op:+$('op').value,tp:+$('tp').value,cyc:$('cyc').checked,ud:$('ud').checked,ph:$('ph').checked,tt:$('tt').checked,vac:$('vac').checked});
const COMMON=[
{n:1,name:'Vessel head',c:'#6E9BC9',a:()=>[-4.6,0,-4.4],does:'The pressure vessel the disc protects. Its MAWP (maximum allowable working pressure) is stamped on the nameplate.',fails:'Overpressure above about 1.5 × MAWP risks permanent deformation, leaks or rupture.',tip:'Relief devices are set at or below MAWP. Overpressure while relieving is limited to 10% (16% with multiple devices, 21% for fire).',spec:'MAWP 100 psig at 300 °F.'},
{n:2,name:'Inlet nozzle and flange',c:'#A3ADB7',a:()=>[-2.9,0,0.35],does:'Connects the disc directly to the vessel with a short, full-bore inlet.',fails:'Long or restricted inlet: big pressure drop, so the vessel goes higher than the disc set.',tip:'Inlet pressure loss to a relief valve should stay under 3% of set.',spec:'3 in class 150.'},
{n:3,name:'Disc holder',c:'#DCC06A',a:()=>[2.25,0,0.85],does:'Two-piece holder that clamps the disc rim and keeps it aligned. The flow arrow and tag show which way it goes.',fails:'Damaged seats; holder installed upside down; disc pre-torqued wrongly.',tip:'Many holders have pins that only fit one way. Never force them.',spec:'Insert-type holder between flanges.'},
{n:4,name:'Rupture disc',c:'#C8D0D7',a:()=>[0.4,0,1.15],does:'Thin domed metal membrane that bursts at its marked pressure and coincident temperature.',fails:'Fatigue from cycling, corrosion pinholes, handling dents, wrong orientation, vacuum collapse.',tip:'The tag gives burst pressure, temperature, lot number and size. Match it to the relief design data.',spec:'3 in, 316 SS, 100 psig at 300 °F, ±5%.'},
{n:5,name:'Studs and nuts',c:'#5B6670',a:()=>[-2.75,0,2.25],does:'Clamp the holder between the flanges.',fails:'Uneven torque distorts the holder and changes the burst pressure.',tip:'Torque per the disc maker; many use pre-torqued holder assemblies.',spec:'Per the holder maker.'},
{n:6,name:'Burst sensor',c:'#E2C25A',a:()=>[3.9,-0.6,1.75],does:'A thin wire or membrane across the outlet that breaks when the disc opens and alarms the control system.',fails:'Damaged during installation (false alarm), or not wired to anything.',tip:'Use an intrinsically safe barrier in hazardous areas.',spec:'Normally closed circuit.'}];
const ALONE=[
{n:7,name:'Vent stack',c:'#A3ADB7',a:()=>[-1.7,0,6.5],does:'Carries the release to a safe place, high and away from people.',fails:'Too long or with too many elbows: back pressure. Rain and condensate collect on the disc.',tip:'Supports must take the reaction force of the jet.',spec:'Same size or larger than the disc.'},
{n:8,name:'Rain cap and drain',c:'#7E8893',a:()=>[1.5,0,10.6],does:'Keeps rain out; a weep hole drains water that gets past it.',fails:'Cap jammed or frozen; drain plugged so water sits on the disc and corrodes it.',tip:'Caps must blow off or flip open easily.',spec:'Flapper cap.'}];
const COMBO=[
{n:7,name:'Spool (space above the disc)',c:'#A3ADB7',a:()=>[-1.7,0,3.4],does:'Short spool between the disc and the relief valve.',fails:'Pressure trapped here (pinhole) stops the disc bursting at its set pressure.',tip:'This space must be monitored or vented (ASME Section XIII, formerly UG-127).',spec:'Full bore.'},
{n:8,name:'Telltale gauge',c:'#F2F0EA',a:()=>[4.2,0,3.3],does:'Shows any pressure in the space, which means the disc is leaking.',fails:'Nobody reads it.',tip:'Add it to rounds. Any reading above zero means replace the disc.',spec:'0–160 psig.'},
{n:9,name:'Excess-flow valve / vent',c:'#C9A227',a:()=>[2.6,0,2.6],does:'Bleeds a pinhole leak away so the space stays at zero; closes on a full burst.',fails:'Closed or plugged: the space pressurises.',tip:'Route the vent to a safe place; it\'s process fluid.',spec:'Excess-flow check.'},
{n:10,name:'Relief valve (PSV)',c:'#3E86C9',a:()=>[-2.3,0,7.6],does:'Spring-loaded valve that opens at set pressure and recloses at about 93%, saving the rest of the inventory.',fails:'Fragments from a fragmenting disc jam the seat.',tip:'Rated capacity × 0.9 for the combination unless it was tested together.',spec:'Set 100 psig, 7% blowdown.'},
{n:11,name:'Relief discharge',c:'#A3ADB7',a:()=>[5.2,0,7.6],does:'Carries relief flow to a header, flare or safe location.',fails:'High built-up back pressure reduces valve capacity.',tip:'Check the back pressure limit for the valve type (10% conventional).',spec:'4 in outlet.'}];
function setParts(){PARTS=COMMON.concat(S.ar==='alone'?ALONE:COMBO);legend();coDue=true;if(sel>PARTS.length)sel=1;reSel&&reSel();}
setParts();wireUI();
seg('data-dt',v=>{S.dt=v;newDisc();});seg('data-ar',v=>{S.ar=v;setParts();newDisc();});
$('bUp').addEventListener('click',()=>{S.up=!S.up;});
$('bNew').addEventListener('click',newDisc);
function newDisc(){S.burst=false;S.open=0;S.fat=0;S.dmg=false;S.Psp=0;S.tol=1+(Math.random()-0.5)*0.08;S.peak=0;S.burstAt=0;S.up=false;S.P=Math.min(S.P,+$('op').value);}
function Pb(c){let b=PMARK*(1+0.0006*(300-c.tp))*S.tol*(1-0.4*S.fat);if(c.ud)b*=S.dt==='rv'?2.4:0.5;if(S.dmg)b*=0.55;return b;}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;const ratio=c.op/PMARK;
  // inputs
  let dP=0;const tgt=c.vac?-12:(c.op+(c.cyc?Math.sin(S.t*2.2)*Math.min(10,100-c.op+4):0));
  if(S.up)dP+=14;else dP+=(tgt-S.P)*1.2;
  // relief
  let rel=0;if(S.burst){const area=S.ar==='alone'?Math.min(1,S.open*1.5):(S.prvL);rel=Math.max(0,S.P)*1.6*area;}
  if(S.ar==='combo'&&S.burst){if(!S.prv&&S.P>=MAWP)S.prv=true;if(S.prv&&S.P<MAWP*0.93)S.prv=false;S.prvL+=((S.prv?1:0)-S.prvL)*Math.min(1,dt*8);}
  S.P+=(dP-rel)*dt;S.P=Math.max(-14.7,Math.min(185,S.P));
  // space above disc
  if(S.ar==='combo'&&!S.burst){if(c.ph&&!c.tt)S.Psp+=(Math.max(0,S.P)-S.Psp)*dt*0.25;else S.Psp+=(0-S.Psp)*dt*2;S.Psp=Math.min(S.Psp,MAWP);}else if(!S.burst)S.Psp=0;else S.Psp=Math.max(0,S.P);
  // vacuum
  if(c.vac&&S.P<-5&&S.dt==='fw'&&!S.dmg&&!S.burst){S.vacT+=dt;if(S.vacT>1.2)S.dmg=true;}
  // fatigue
  if(!S.burst&&S.dt==='fw'&&ratio>0.7)S.fat=Math.min(1,S.fat+dt*(ratio-0.68)*(c.cyc?0.09:0.012));
  if(!S.burst&&S.dt==='rv'&&ratio>0.92)S.fat=Math.min(1,S.fat+dt*(ratio-0.9)*(c.cyc?0.08:0.01));
  S.Pb=Pb(c);
  if(!S.burst&&S.P-S.Psp>=S.Pb){S.burst=true;S.burstAt=S.P;}
  if(S.burst)S.open=Math.min(1,S.open+dt*2.2);
  S.peak=Math.max(S.peak,S.P);
  if(S.t-S.trT>0.1){S.trT=S.t;S.tr.push(S.P);if(S.tr.length>200)S.tr.shift();}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=380,y0=16,y1=210,vmin=-20,vmax=200;const Y=v=>y1-(Math.max(vmin,Math.min(vmax,v))-vmin)/(vmax-vmin)*(y1-y0);
  for(const v of [0,50,100,150,200])g+=`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(v)+3}" text-anchor="end">${v}</text>`;
  const bm=PMARK*(1+0.0006*(300-c.tp));
  g+=`<rect x="${x0}" y="${Y(bm*1.05)}" width="${x1-x0}" height="${Y(bm*0.95)-Y(bm*1.05)}" fill="#E2C25A" opacity=".18"/><line x1="${x0}" y1="${Y(bm)}" x2="${x1}" y2="${Y(bm)}" stroke="#9C7C17" stroke-dasharray="4 3"/><text x="${x0+4}" y="${Y(bm*1.05)-3}" fill="#9C7C17">disc burst ±5% (${Math.round(bm)} at ${c.tp} °F)</text>`;
  g+=`<line x1="${x0}" y1="${Y(MAWP*1.1)}" x2="${x1}" y2="${Y(MAWP*1.1)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1}" y="${Y(MAWP*1.1)-3}" text-anchor="end" fill="#B4235A">110% MAWP</text>`;
  g+=`<line x1="${x0}" y1="${Y(MAWP*1.5)}" x2="${x1}" y2="${Y(MAWP*1.5)}" stroke="#B4235A" stroke-dasharray="1 3"/><text x="${x1}" y="${Y(MAWP*1.5)-3}" text-anchor="end" fill="#B4235A">1.5 × MAWP</text>`;
  g+=`<line x1="${x0}" y1="${Y(c.op)}" x2="${x1}" y2="${Y(c.op)}" stroke="#2F9E5B" stroke-dasharray="2 3"/><text x="${x0+4}" y="${Y(c.op)+11}" fill="#2F9E5B">operating ${c.op}</text>`;
  g=trend(g,S.tr,x0,x1,y0,y1,vmin,vmax,'#E0533A',2);g+=`<text x="${x0}" y="10" fill="#E0533A">vessel pressure, psig (last 20 s)</text>`;
  // ratio bar
  const bx=420,bw=120,by=40,bh=150;const lim=S.dt==='fw'?0.7:0.9;const r=c.op/PMARK;
  g+=`<text x="${bx}" y="${by-14}">operating ratio</text><rect x="${bx+40}" y="${by}" width="30" height="${bh}" fill="none" stroke="currentColor" opacity=".4"/>`;
  g+=`<rect x="${bx+40}" y="${by+bh*(1-Math.min(1,r))}" width="30" height="${bh*Math.min(1,r)}" fill="${r>lim?'#E0533A':'#2F9E5B'}"/><line x1="${bx+34}" y1="${by+bh*(1-lim)}" x2="${bx+76}" y2="${by+bh*(1-lim)}" stroke="#B4235A" stroke-width="1.5"/><text x="${bx+80}" y="${by+bh*(1-lim)+3}" fill="#B4235A">${Math.round(lim*100)}% max</text><text x="${bx+55}" y="${by+bh+14}" text-anchor="middle">${Math.round(r*100)}%</text>`;
  g+=`<text x="${bx}" y="${by+bh+34}">fatigue ${Math.round(S.fat*100)}%</text><rect x="${bx}" y="${by+bh+40}" width="${bw*S.fat}" height="7" fill="#B4235A"/><rect x="${bx}" y="${by+bh+40}" width="${bw}" height="7" fill="none" stroke="currentColor" opacity=".4"/>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function annH(r0,r1,z0,z1,col){return polyS(zH(0,r1,z0,z1),`fill="${col}" ${ES}`)+cutS([[-r1,0,z0],[-r0,0,z0],[-r0,0,z1],[-r1,0,z1]])+cutS([[r0,0,z0],[r1,0,z0],[r1,0,z1],[r0,0,z1]]);}
function draw(){const c=cfg();let g='';const t=S.t;const vap=S.P>c.op*1.05?lerpC('#9FC7E8','#E87A62',(S.P-c.op)/60):'#9FC7E8';
  const RH=7,HZ=-6,HH=3.2;
  // shell and head back half
  {const pts=[];for(let a=0;a<=180;a+=12){const aa=a*D;for(let k=0;k<=6;k++){const f=k/6;const rr=RH*Math.sqrt(1-f*f)+(k===6?0:0);pts.push([rr*Math.cos(aa),-rr*Math.sin(aa),HZ+HH*f]);}pts.push([RH*Math.cos(aa),-RH*Math.sin(aa),HZ-3]);}
   g+=part(1,poly(hull(sc(pts)),`fill="#6E9BC9" ${ES}`));
   // interior vapour on cut plane
   const prof=[];for(let i=0;i<=24;i++){const x=-RH+0.3+i*(2*RH-0.6)/24;const f=Math.sqrt(Math.max(0,1-Math.pow(x/(RH-0.3),2)));prof.push([x,0,HZ+(HH-0.3)*f]);}
   g+=polyS([[-RH+0.3,0,HZ-3]].concat(prof,[[RH-0.3,0,HZ-3]]),`fill="${vap}"`);
   // head wall in section
   const half=sg=>{const pts=[[sg*RH,0,HZ-3]];for(let i=0;i<=16;i++){const x=RH-(RH-1.7)*i/16;pts.push([sg*x,0,HZ+HH*Math.sqrt(Math.max(0,1-Math.pow(x/RH,2)))]);}for(let i=16;i>=0;i--){const x=(RH-0.3)-((RH-0.3)-1.7)*i/16;pts.push([sg*x,0,HZ+(HH-0.3)*Math.sqrt(Math.max(0,1-Math.pow(x/(RH-0.3),2)))]);}pts.push([sg*(RH-0.3),0,HZ-3]);return cutS(pts);};
   g+=part(1,half(-1)+half(1)+tYp(-4.4,0,HZ-1.6,'VESSEL',1.2,'#fff'));}
  // nozzle
  g+=polyS([[-1.4,0,-3.2],[1.4,0,-3.2],[1.4,0,1],[-1.4,0,1]],`fill="${vap}"`);
  g+=part(2,annH(1.4,1.7,-3.2,0,'#A3ADB7')+annH(1.4,3.2,-0.6,0.15,'#B9C1C9'));
  // holder
  g+=part(3,annH(1.4,2.4,0.15,0.5,'#DCC06A')+annH(1.4,2.4,0.55,0.9,'#C9A227'));
  // disc
  {const frac=Math.max(0,(S.P-S.Psp))/Math.max(1,S.Pb);let dc=frac<0.85?'#C8D0D7':(frac<0.97?'#E2C25A':'#E87A62');if(S.burst)dc='#E0533A';if(S.dmg)dc='#8E99A4';
   let sgn=S.dt==='fw'?1:-1;if(c.ud)sgn=-sgn;const zD=0.52,h=S.dmg?-0.15:0.45;
   if(!S.burst){const rings=[];for(let a=0;a<=180;a+=15){const aa=a*D;for(const rr of [1.4,1.0,0.5,0]){rings.push([rr*Math.cos(aa),-rr*Math.sin(aa),zD+sgn*h*(1-Math.pow(rr/1.4,2))]);}}
     g+=part(4,poly(hull(sc(rings)),`fill="${dc}" opacity=".85" ${ES}`));
     let d='';for(let i=0;i<=24;i++){const x=-1.4+i*2.8/24;d+=(i?'L':'M')+path3([[x,0,zD+sgn*h*(1-Math.pow(x/1.4,2))+(S.dmg?0.12*Math.sin(x*6):0)]]).slice(1);}
     g+=part(4,`<path d="${d}" fill="none" stroke="#2a2f35" stroke-width="2.4"/><path d="${d}" fill="none" stroke="${dc}" stroke-width="1.4"/>`+(c.ph?polyS(circ(0.3,zD+sgn*h*0.95,0.08,6),`fill="#B4235A"`):''));}
   else{const ang=Math.min(1,S.open)*82*D;const L=1.35;
     for(const s of [-1,1]){const hx=s*1.4,hz=zD;const ex=hx-s*L*Math.cos(ang),ez=hz+L*Math.sin(ang);g+=part(4,`<path d="${path3([[hx,0,hz],[ex,0,ez]])}" stroke="#2a2f35" stroke-width="2.6"/><path d="${path3([[hx,0,hz],[ex,0,ez]])}" stroke="${dc}" stroke-width="1.6"/>`);}
     // back petal
     const ex=0,ey=-1.4+L*Math.cos(ang),ez=zD+L*Math.sin(ang);g+=part(4,polyS([[-0.6,-1.35,zD],[0.6,-1.35,zD],[0.2,ey,ez],[-0.2,ey,ez]],`fill="${dc}" opacity=".8" ${ES}`));}}
  // studs (cut)
  g+=part(5,[-2.75,2.75].map(x=>polyS([[x-0.22,0,-1.0],[x+0.22,0,-1.0],[x+0.22,0,1.95],[x-0.22,0,1.95]],`fill="#7E8893" ${ES}`)+polyS([[x-0.4,0,-1.0],[x+0.4,0,-1.0],[x+0.4,0,-0.6],[x-0.4,0,-0.6]],`fill="#5B6670" ${ES}`)+polyS([[x-0.4,0,1.55],[x+0.4,0,1.55],[x+0.4,0,1.95],[x-0.4,0,1.95]],`fill="#5B6670" ${ES}`)).join(''));
  // outlet flange
  g+=part(2,annH(1.4,3.2,0.9,1.55,'#B9C1C9'));
  // burst sensor
  g+=part(6,(S.burst?`<path d="${path3([[-1.4,0,1.3],[-0.6,0,1.6]])}M${path3([[1.4,0,1.3],[0.7,0,1.7]]).slice(1)}" stroke="#E2C25A" stroke-width=".8" fill="none"/>`:`<path d="${path3([[-1.4,0,1.3],[1.4,0,1.3]])}" stroke="#E2C25A" stroke-width=".8"/>`)+boxS(3.3,4.5,-1.2,-0.2,1.1,2.3,[S.burst?'#E87A62':'#E2C25A','#B08D1C','#C9A227'])+pipe([[1.7,-0.7,1.3],[3.3,-0.7,1.6]],'#3A4048',0.5));
  const gasFlow=S.burst&&(S.ar==='alone'?S.P>2:S.prvL>0.05);
  if(S.ar==='alone'){
    g+=polyS([[-1.4,0,1.55],[1.4,0,1.55],[1.4,0,10],[-1.4,0,10]],`fill="${S.burst?vap:'#EEF2F5'}"`);
    g+=part(7,annH(1.4,1.7,1.55,10,'#A3ADB7'));
    const ca=gasFlow?Math.min(60,10+S.P*0.5):4;g+=part(8,polyS([[-1.9,0,10.3],[1.9,0,10.3+Math.tan(ca*D)*3.8],[1.9,-1.9,10.3+Math.tan(ca*D)*3.8],[-1.9,-1.9,10.3]],`fill="#7E8893" ${ES}`)+polyS(xCyl(1.7,2.0,-0.9,10.4,0.18),`fill="#5B6670"`));
    if(gasFlow&&!RM){for(let k=0;k<8;k++){const tt=((t*1.6+k*0.13)%1);g+=polyS(circ((k%2?0.6:-0.6)*tt*2,10.5+tt*5,0.4+tt*1.3,10),`fill="#E8EEF3" opacity="${0.8-tt*0.7}"`);}}
    if(c.ph&&!S.burst&&S.P>5&&!RM){const tt=(t*0.8)%1;g+=polyS(circ(0.3,2+tt*6,0.2+tt*0.4,8),`fill="#E8EEF3" opacity="${0.7-tt*0.6}"`);}}
  else{
    g+=polyS([[-1.4,0,1.55],[1.4,0,1.55],[1.4,0,5.4],[-1.4,0,5.4]],`fill="${S.Psp>5?lerpC('#9FC7E8','#E87A62',S.Psp/100):'#EEF2F5'}"`);
    g+=part(7,annH(1.4,1.7,1.55,4.6,'#A3ADB7'));
    // tee to gauge & vent
    g+=part(9,polyS(xCyl(1.7,3.2,-0.2,2.6,0.28),`fill="#A3ADB7" ${ES}`)+boxS(2.3,2.9,-0.5,0.1,2.2,3.0,[c.tt?'#C9A227':'#8E2020','#9C7C17','#B08D1C'])+pipe([[2.6,-0.2,2.2],[2.6,-0.2,1.0]],'#7E8893',0.6)+(c.tt?'':tYp(2.6,0.2,1.4,'SHUT',0.8,'#B4235A')));
    const ga=-Math.PI*0.75+Math.min(1,S.Psp/160)*Math.PI*1.5;
    g+=part(8,pipe([[3.2,-0.2,2.6],[4.2,-0.2,2.6],[4.2,-0.2,3.0]],'#A3ADB7',0.7)+polyS(circ(4.2,3.9,0.85,20).map(p=>[p[0],0.1,p[2]]),`fill="#F2F0EA" ${ES}`)+`<path d="${path3([[4.2,0.1,3.9],[4.2+0.7*Math.sin(ga),0.1,3.9+0.7*Math.cos(ga)]])}" stroke="${S.Psp>5?'#B4235A':'#2a2f35'}" stroke-width="1"/>`);
    // PRV
    g+=part(10,annH(1.4,3.0,4.6,5.2,'#6E9BC9')+polyS(zH(0,2.4,5.2,8.6),`fill="#4E7DB0" ${ES}`)+polyS([[-2.1,0,5.2],[2.1,0,5.2],[2.1,0,8.6],[-2.1,0,8.6]],`fill="${S.prvL>0.05?vap:'#EEF2F5'}"`)
      +cutS([[-2.4,0,5.2],[-2.1,0,5.2],[-2.1,0,8.6],[-2.4,0,8.6]])+cutS([[2.1,0,5.2],[2.4,0,5.2],[2.4,0,6.4],[2.1,0,6.4]])+cutS([[2.1,0,7.9],[2.4,0,7.9],[2.4,0,8.6],[2.1,0,8.6]])
      +cutS([[-1.0,0,5.2],[-0.8,0,5.2],[-0.8,0,6.6],[-1.0,0,6.6]])+cutS([[0.8,0,5.2],[1.0,0,5.2],[1.0,0,6.6],[0.8,0,6.6]])
      +polyS([[-1.1,0,6.6+S.prvL*0.5],[1.1,0,6.6+S.prvL*0.5],[1.1,0,6.9+S.prvL*0.5],[-1.1,0,6.9+S.prvL*0.5]],`fill="#3A4048" ${ES}`)
      +polyS([[-0.15,0,6.9+S.prvL*0.5],[0.15,0,6.9+S.prvL*0.5],[0.15,0,12.4],[-0.15,0,12.4]],`fill="#8E99A4"`)
      +annH(0.3,1.3,8.6,12.0,'#3E86C9')+(()=>{let d='';const z0=8.9+S.prvL*0.5,z1=11.6;for(let i=0;i<=14;i++){const z=z0+(z1-z0)*i/14;d+=(i?'L':'M')+path3([[i%2?0.9:-0.9,0,z]]).slice(1);}return `<path d="${d}" fill="none" stroke="#C9A227" stroke-width="1.2"/>`;})()
      +polyS(zH(0,0.8,12,12.6),`fill="#3E86C9" ${ES}`)+tYp(-1.6,0,9.6,'PSV',1.1,'#fff'));
    g+=part(11,polyS(xH(2.4,7,1.2,7.15),`fill="#A3ADB7" ${ES}`)+rY(2.4,7,6.15,8.15,`fill="${S.prvL>0.05?vap:'#EEF2F5'}"`)+cutY(2.4,7,8.15,8.35)+cutY(2.4,7,5.95,6.15));
    if(gasFlow&&!RM)g+=flow([[0,0,6],[0,0,7.6],[6.8,0,7.15]],'#E0533A',1.2,t*40);}
  if(S.burst&&!RM&&S.P>3)g+=flow([[0,0,-2.5],[0,0,S.ar==='alone'?9.8:5]],'#E0533A',1.2,t*40);
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('opV').textContent=c.op+' psig ('+Math.round(c.op)+'% of burst)';$('tpV').textContent=c.tp+' °F';$('bUp').textContent=S.up?'Stop upset':'Start upset (pressure climbs)';
  $('roP').textContent=Math.round(S.P)+' / '+MAWP+' psig';$('roD').textContent=S.burst?'BURST at '+Math.round(S.burstAt):(S.dmg?'Collapsed':'Intact · bursts at '+Math.round(S.Pb+S.Psp));
  $('roR').textContent=Math.round(c.op)+'% · '+Math.round(S.fat*100)+'%';$('roS').textContent=S.ar==='alone'?'Atmosphere':Math.round(S.Psp)+' psig';
  const ns=[];let cls='ok';const lim=S.dt==='fw'?70:90;
  if(S.burst){cls='warn';ns.push(`Disc burst at ${Math.round(S.burstAt)} psig${S.burstAt<c.op*1.1?' (at operating pressure)':''}.`);
    if(S.burstAt<PMARK*0.93){if(S.fat>0.1)ns.push(`It failed early from fatigue: running a ${S.dt==='fw'?'forward-acting':'reverse-acting'} disc at ${c.op}% of burst${c.cyc?' with pressure cycling':''} is over the ${lim}% limit.`);else if(c.ud)ns.push('It was installed upside down, so it burst far below its rating.');else if(S.dmg)ns.push('It was damaged by vacuum and burst low.');}
    ns.push(S.ar==='alone'?'With a disc alone the vessel vents to zero and stays open: the batch is lost and production stops until the disc is replaced.':'The relief valve took over after the burst and recloses at 93 psig, so most of the inventory is saved. Replace the disc and check the valve seat for fragments.');}
  else{
    if(S.P>MAWP*1.1){cls='warn';ns.push(`OVERPRESSURE: ${Math.round(S.P)} psig, ${Math.round(S.P/MAWP*100)}% of MAWP, and the disc hasn't burst.`+(c.ud&&S.dt==='rv'?' A reverse-acting disc installed upside down acts like a forward-acting disc 2–3× too strong.':'')+(S.Psp>10?` Pressure trapped above the disc (${Math.round(S.Psp)} psig) cancels out the vessel pressure: the disc only sees ${Math.round(S.P-S.Psp)} psi.`:''));}
    else if(S.up)ns.push(`Upset: pressure climbing, ${Math.round(S.P)} psig. The disc will burst at about ${Math.round(S.Pb+S.Psp)} psig.`);
    if(c.ph&&S.ar==='combo'&&!c.tt&&S.Psp>5){cls='warn';ns.push(`Pinhole leak with the telltale vent shut: the space above the disc is at ${Math.round(S.Psp)} psig, so the disc now needs ${Math.round(S.Pb+S.Psp)} psig in the vessel to burst. The gauge is telling you to replace it.`);}
    else if(c.ph&&S.ar==='combo'&&c.tt)ns.push('Pinhole leak: the open telltale vents it, so the space stays at zero and the disc still works. A hiss or gauge flicker on rounds means replace the disc.');
    else if(c.ph&&S.ar==='alone')ns.push('Pinhole leak: process is leaking up the stack. Replace the disc.');
    if(c.op>lim){cls='warn';ns.push(`Operating at ${c.op}% of burst: above the ${lim}% recommended for a ${S.dt==='fw'?'forward-acting':'reverse-acting'} disc. Fatigue is building (${Math.round(S.fat*100)}%).`);}
    if(S.dmg){cls='warn';ns.push('Vacuum collapsed the forward-acting disc (no vacuum support). It\'s deformed and will burst low or leak. Replace it and fit a vacuum support, or use reverse-acting.');}
    else if(c.vac&&S.dt==='rv')ns.push('Vacuum: a reverse-acting disc has its convex side toward the process, so vacuum just pulls it tighter; no damage.');
    if(!ns.length)ns.push(`Normal: vessel at ${Math.round(S.P)} psig. The disc is leak-tight and will burst at about ${Math.round(S.Pb)} psig (marked ${PMARK} at 300 °F, ±5%).`);}
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,3);
select(4,false);
})();
