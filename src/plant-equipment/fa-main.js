const G=3.4;
//@COMMON
initSvg(null);
CO={L:-73,R:103,top:-68,bot:40,gap:14};
const PS=2.6,PV=-0.87,PEM=4.5,PD=5.2,VD=-1.7,GV=10000,CAP=2600;
const S={p:0,L:0.5,pm:'off',rain:0,t:0,tr:[],trT:0,flame:false,flash:0,Te:70,boom:false,col:false,Qo:0,Qi:0,Qe:0,Qn:0,dpA:0};
const cfg=()=>({q:+$('q').value,sp:$('sp').checked,sv:$('sv').checked,pl:$('pl').checked,dm:$('dm').checked,eb:$('eb').checked,n2:$('n2').checked});
const XN=3.2,ZR=10.6;
PARTS=[
{n:1,name:'Tank shell',c:'#B9C1C9',a:()=>[-7.9,0,4],does:'Thin welded steel shell, strong in tension from the liquid but weak against external pressure.',fails:'Buckles inward under a vacuum of only a couple of inches of water column.',tip:'Never block in a tank while pumping out or after steaming it.',spec:'API 650, 40 ft dia, 1/4 in shell.'},
{n:2,name:'Fixed cone roof',c:'#A3ADB7',a:()=>[-4.5,-3,10.6],does:'Low-slope roof on rafters. The roof-to-shell joint is designed as the weak point (frangible) so overpressure opens the roof, not the bottom seam.',fails:'Seam lifts from overpressure; corrosion holes leak vapour.',tip:'Bulged roof plates or fresh paint cracks at the seam mean overpressure.',spec:'Frangible roof joint per API 650.'},
{n:3,name:'Vapour space',c:'#E8B36A',a:()=>[-3,0,8.6],does:'Space above the liquid, full of vapour and air.',fails:'Inside the flammable range: one spark away from an explosion.',tip:'A nitrogen blanket keeps oxygen out, so the vapour space can\'t burn.',spec:'Solvent, flash point 50 °F.'},
{n:4,name:'Roof nozzle',c:'#8E99A4',a:()=>[XN-1.5,0,11.1],does:'Flanged connection for the vent stack.',fails:'Undersized for the breathing rate.',tip:'Vent capacity is the sum of pumping and thermal breathing (API 2000).',spec:'6 in.'},
{n:5,name:'Flame arrester housing',c:'#6E7F90',a:()=>[XN-1.8,0,12.4],does:'Holds the element and spreads the flow across it.',fails:'Bolts loose, gasket missing: a flame path around the element.',tip:'Mark flow direction; some arresters are bidirectional, some aren\'t.',spec:'End-of-line deflagration arrester, gas group IIA.'},
{n:6,name:'Arrester element',c:'#C9A227',a:()=>[XN,0,12.3],does:'Crimped-ribbon bank with tiny passages that cool and quench a flame front.',fails:'Plugged (polymer, wax, ice, insects): high pressure drop. Damaged or deformed: flame passes.',tip:'Check dP across it on rounds; pull it for inspection on a schedule.',spec:'0.03 in passages (below the MESG).'},
{n:7,name:'Pressure pallet',c:'#3E86C9',a:()=>[XN,0,15.9],does:'Weighted disc that lifts when tank pressure exceeds the set point and vents out.',fails:'Stuck to its seat (polymer, paint): the tank overpressures.',tip:'The weight sets the pressure; never add extra weights.',spec:'Set 1.5 oz/in² (2.6 in WC).'},
{n:8,name:'Vacuum pallet',c:'#2F9E5B',a:()=>[XN+2.6,0,14.6],does:'Weighted disc that opens inward to admit air when the tank goes into vacuum.',fails:'Frozen shut (ice after rain or steam): the tank implodes on pump-out.',tip:'In freezing weather, check the vacuum pallet moves freely before you pump out.',spec:'Set 0.5 oz/in² (0.9 in WC vacuum).'},
{n:9,name:'Weather hood and screen',c:'#7E8893',a:()=>[XN-1.6,0,16.6],does:'Keeps rain and birds out of the pallets.',fails:'Bird nests, wasp nests or ice block the screen.',tip:'Fine screens plug fastest; keep them clear.',spec:'Stainless screen.'},
{n:10,name:'Emergency vent',c:'#C9A227',a:()=>[-4.4,0,11.1],does:'Large hinged cover that lifts for fire exposure or when normal venting can\'t keep up.',fails:'Bolted down or painted shut.',tip:'It must be free to lift; check the hinge and seal.',spec:'24 in, set about 4.5 in WC.'},
{n:11,name:'Nitrogen blanket regulator',c:'#8E99A4',a:()=>[-1.3,0,11.6],does:'Adds nitrogen to keep a slight positive pressure as the tank empties or cools, so air never comes in.',fails:'Set too high: vents nitrogen and vapour all the time. Supply runs out: air comes in.',tip:'Set below the PVRV pressure setting and above the vacuum setting.',spec:'Set 0.5 in WC.'},
{n:12,name:'Manometer',c:'#F2F0EA',a:()=>[6.1,0,11.6],does:'Shows tank pressure in inches of water.',fails:'Fluid evaporated or the line blocked.',tip:'On critical tanks, a pressure transmitter alarms at both limits.',spec:'±10 in WC.'},
{n:13,name:'Fill/draw line and pump',c:'#4E7DB0',a:()=>[10.5,0,1.4],does:'Fills or empties the tank. Pumping rate sets the breathing rate.',fails:'Pump-out faster than the vent can supply air.',tip:'Transfer rate limits come from the vent sizing.',spec:'Up to 1,000 gpm.'}
];
wireUI();legend();
seg('data-pm',v=>{S.pm=v;});
$('bRain').addEventListener('click',()=>{S.rain=1;});
$('bIgn').addEventListener('click',()=>{S.ign=1;});
$('bRst').addEventListener('click',()=>{S.boom=false;S.col=false;S.flame=false;S.Te=70;S.p=0;});
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;S.rain=Math.max(0,S.rain-dt/25);S.flash=Math.max(0,S.flash-dt);
  if(S.boom||S.col){S.p+=(0-S.p)*dt*2;S.Qo=S.Qi=S.Qe=0;S.Te+=(70-S.Te)*dt*0.1;S.flame=false;return;}
  let pmp=S.pm==='in'?1:S.pm==='out'?-1:0;if(pmp>0&&S.L>0.95){S.pm='off';pmp=0;S.ofl=3;}if(pmp<0&&S.L<0.08){S.pm='off';pmp=0;}
  S.L=Math.max(0.05,Math.min(0.97,S.L+pmp*c.q/24000*dt));
  const Qnet=pmp*c.q*8.02-3800*S.rain+150;
  const Geff=GV/(c.pl?12:1);
  S.Qo=(!c.sp&&S.p>PS)?Geff*(S.p-PS):0;
  S.Qi=(!c.sv&&S.p<PV)?Geff*(S.p-PV):0;
  S.Qe=S.p>PEM?24000*(S.p-PEM):0;
  S.Qn=c.n2&&S.p<0.5?Math.min(6000,(0.5-S.p)*30000):0;
  S.p+=(Qnet-S.Qo-S.Qi-S.Qe+S.Qn)/CAP*dt;
  S.dpA=c.pl?Math.abs(S.Qo+S.Qi)/GV*11/12*1:Math.abs(S.Qo+S.Qi)/GV*0.15;
  if(S.p<VD*1.3){S.col=true;}
  // flames
  const flam=!c.n2;
  if(S.ign){S.ign=0;if(!flam)S.inert=3;else if(c.dm){S.boom=true;S.why='dm';}else if(S.Qo>300)S.flame=true;else S.flash=1.2;}
  if(S.flame&&S.Qo<300){S.flame=false;}
  if(S.flame){S.Te+=((c.eb?1400:620)-S.Te)*dt*0.08;if(c.eb&&S.Te>750){S.boom=true;S.why='burn';}}else S.Te+=(70-S.Te)*dt*0.08;
  S.inert=Math.max(0,(S.inert||0)-dt);S.ofl=Math.max(0,(S.ofl||0)-dt);
  if(S.t-S.trT>0.12){S.trT=S.t;S.tr.push(S.p);if(S.tr.length>200)S.tr.shift();}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=400,y0=16,y1=214,vmin=-3,vmax=8;const Y=v=>y1-(Math.max(vmin,Math.min(vmax,v))-vmin)/(vmax-vmin)*(y1-y0);
  for(const v of [-2,0,2,4,6,8])g+=`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(v)+3}" text-anchor="end">${v}</text>`;
  const ln=(v,col,lab,dash,al)=>`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="${col}" stroke-dasharray="${dash}"/><text x="${al?x0+4:x1}" y="${Y(v)-3}" text-anchor="${al?'start':'end'}" fill="${col}">${lab}</text>`;
  g+=ln(PD,'#B4235A','tank design +5.2','2 3')+ln(PEM,'#9C7C17','emergency vent 4.5','4 3',1)+ln(PS,'#3E86C9','PVRV pressure 2.6','4 3')+ln(PV,'#2F9E5B','PVRV vacuum −0.9','4 3')+ln(VD,'#B4235A','tank design vacuum −1.7','2 3',1);
  g=trend(g,S.tr,x0,x1,y0,y1,vmin,vmax,'#E0533A',2);g+=`<text x="${x0}" y="10" fill="#E0533A">tank pressure, in WC (last 24 s)</text>`;
  // element temp
  const bx=440,by=30,bh=170;const T=S.Te,tmax=1000;g+=`<text x="${bx-10}" y="${by-12}">element temperature</text><rect x="${bx+20}" y="${by}" width="26" height="${bh}" fill="none" stroke="currentColor" opacity=".4"/><rect x="${bx+20}" y="${by+bh*(1-Math.min(1,T/tmax))}" width="26" height="${bh*Math.min(1,T/tmax)}" fill="${T>300?'#F07C1B':'#8E99A4'}"/>`;
  g+=`<line x1="${bx+14}" y1="${by+bh*(1-300/tmax)}" x2="${bx+52}" y2="${by+bh*(1-300/tmax)}" stroke="#B4235A"/><text x="${bx+56}" y="${by+bh*(1-300/tmax)+3}" fill="#B4235A">alarm 300</text><text x="${bx+33}" y="${by+bh+14}" text-anchor="middle">${Math.round(T)} °F</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function annH(cx,r0,r1,z0,z1,col){return polyS(zH(cx,r1,z0,z1),`fill="${col}" ${ES}`)+cutS([[cx-r1,0,z0],[cx-r0,0,z0],[cx-r0,0,z1],[cx-r1,0,z1]])+cutS([[cx+r0,0,z0],[cx+r1,0,z0],[cx+r1,0,z1],[cx+r0,0,z1]]);}
function flameAt(x,y,z,t,sz){sz=sz||1.1;let s='';for(let k=0;k<5;k++){const ph=Math.sin(t*14+k*1.7)*0.25;const w=sz*(0.6+0.1*k%3),h=sz*(1.6+ph);s+=polyS([[x-w+k*0.15-0.3,0,z],[x+w*0.4*Math.sin(t*9+k),0,z+h],[x+w-k*0.12,0,z]],`fill="${['#F07C1B','#F2C230','#E0533A','#F7A83A','#FFD66B'][k]}" opacity=".85"`);}return s;}
function draw(){const c=cfg();let g='';const t=S.t;const R=8,H=10;const flam=!c.n2;const vapC=S.boom?'#F07C1B':(flam?'#E8B36A':'#B9C1C9');
  const lift=S.boom?4:0;
  // ground
  g+=polyS([[-11,-11,0],[14,-11,0],[14,4,0],[-11,4,0]],`fill="currentColor" opacity=".05"`);
  // shell back half
  const dent=S.col?(z=>0.9*Math.sin(z*0.9)*Math.max(0,1-Math.abs(z-6)/6)):(()=>0);
  g+=part(1,polyS(zH(0,R,0,H),`fill="${S.col?'#8E99A4':'#B9C1C9'}" ${ES}`)+(S.col?(()=>{let d='';for(let k=0;k<5;k++){const a=(200+k*30)*D;d+=`<path d="${path3([[R*Math.cos(a),R*Math.sin(a),2],[R*0.9*Math.cos(a+0.1),R*0.9*Math.sin(a+0.1),5],[R*Math.cos(a),R*Math.sin(a),8.5]])}" fill="none" stroke="#5B6670" stroke-width="1"/>`;}return d;})():''));
  // interior on cut plane
  const zl=H*S.L;g+=polyS([[-R+0.25,0,0.2],[R-0.25,0,0.2],[R-0.25,0,zl],[-R+0.25,0,zl]],`fill="#3E86C9" opacity=".85"`);
  g+=polyS([[-R+0.25,0,zl],[R-0.25,0,zl],[R-0.25,0,H],[0,0,H+0.9],[-R+0.25,0,H]],`fill="${vapC}" opacity="${S.boom?0.95:0.55}"`);
  if(S.flash>0&&!S.boom)g+='';
  // shell cut walls (dented if collapsed)
  const wall=sg=>{const pts=[];for(let i=0;i<=20;i++){const z=H*i/20;pts.push([sg*(R-dent(z)),0,z]);}for(let i=20;i>=0;i--){const z=H*i/20;pts.push([sg*(R-0.25-dent(z)),0,z]);}return cutS(pts);};
  g+=part(1,wall(-1)+wall(1)+cutS([[-R,0,-0.2],[R,0,-0.2],[R,0,0.2],[-R,0,0.2]])+(S.col?tYp(0,0,5,'SHELL BUCKLED',2,'#B4235A'):''));
  // roof (lifted on explosion)
  g+=part(2,poly(hull(sc(arc(a=>[R*Math.cos(a),-R*Math.sin(a),H+lift],0,180,24).concat([[0,0,H+0.9+lift]]))),`fill="#A3ADB7" ${ES}`)+cutS([[-R,0,H+lift],[0,0,H+0.9+lift],[R,0,H+lift],[R,0,H+0.25+lift],[0,0,H+1.15+lift],[-R,0,H+0.25+lift]]));
  if(S.boom){g+=flameAt(-3,0,H,t)+flameAt(3,0,H,t)+flameAt(0,0,H+0.5,t)+tYp(0,0,H+lift+3,'VAPOUR SPACE EXPLOSION',2,'#B4235A');}
  const zr=x=>H+0.9*(1-Math.abs(x)/R)+lift;
  // emergency vent
  {const x=-4.4,z=zr(x);const op=S.Qe>100?Math.min(1,S.Qe/30000+0.4):0;g+=part(10,annH(x,0.9,1.1,z,z+0.6,'#8E99A4')+polyS([[x-1.3,0,z+0.6],[x+1.3,0,z+0.6+op*1.6],[x+1.3,-1.3,z+0.6+op*1.6],[x-1.3,-1.3,z+0.6]],`fill="#C9A227" ${ES}`));
   if(op>0&&!RM)for(let k=0;k<4;k++){const tt=((t*1.4+k*0.25)%1);g+=polyS(circ(x+0.9+tt*1.4,z+1+tt*3,0.3+tt*0.7,8),`fill="${flam?'#E8D5B0':'#DDE2E6'}" opacity="${0.8-tt*0.7}"`);}}
  // N2 regulator
  {const x=-1.3,z=zr(x);g+=part(11,pipe([[x,0,z],[x,0,z+0.8]],'#8E99A4',1)+boxS(x-0.5,x+0.5,-0.5,0.3,z+0.8,z+1.6,[c.n2?'#6E9BC9':'#B9C1C9','#4E7DB0','#5D8BBB'])+pipe([[x+0.5,-0.1,z+1.2],[x+1.6,-0.1,z+1.2],[x+1.6,-0.1,zr(x+1.6)-0.0]].slice(0,2),'#3E86C9',0.6)+(S.Qn>50&&!RM?flow([[x,0,z+0.8],[x,0,z-0.4]],'#3E86C9',0.9,t*30):'')+tYp(x,0.35,z+1.9,'N₂',1.1,c.n2?'#3E86C9':'#8E99A4'));}
  // manometer
  {const x=6.1,z=zr(x);const h=Math.max(-1,Math.min(1,S.p/8));g+=part(12,pipe([[x,0,z],[x,0,z+0.5]],'#8E99A4',0.6)+polyS([[x-0.7,0,z+0.5],[x+0.7,0,z+0.5],[x+0.7,0,z+3.1],[x-0.7,0,z+3.1]],`fill="#F2F0EA" ${ES}`)+`<path d="${path3([[x-0.3,0,z+0.8],[x-0.3,0,z+2.8]])}M${path3([[x+0.3,0,z+0.8],[x+0.3,0,z+2.8]]).slice(1)}" stroke="#8E99A4" stroke-width=".8"/>`+polyS([[x-0.4,0,z+0.8],[x-0.2,0,z+0.8],[x-0.2,0,z+1.8-h*0.9],[x-0.4,0,z+1.8-h*0.9]],`fill="#E0533A"`)+polyS([[x+0.2,0,z+0.8],[x+0.4,0,z+0.8],[x+0.4,0,z+1.8+h*0.9],[x+0.2,0,z+1.8+h*0.9]],`fill="#E0533A"`));}
  // roof nozzle + arrester + PVRV (lift with roof)
  const zb=zr(XN);
  g+=polyS([[XN-0.75,0,zb],[XN+0.75,0,zb],[XN+0.75,0,zb+5.8],[XN-0.75,0,zb+5.8]],`fill="${vapC}" opacity=".45"`);
  g+=part(4,annH(XN,0.75,0.95,zb-0.2,zb+0.5,'#8E99A4')+annH(XN,0.75,1.7,zb+0.5,zb+0.8,'#A3ADB7'));
  const hot=lerpC('#C9A227','#F07C1B',(S.Te-150)/400);
  g+=part(5,annH(XN,1.4,1.7,zb+0.8,zb+3.0,'#6E7F90')+annH(XN,0.75,1.7,zb+3.0,zb+3.3,'#A3ADB7'));
  g+=part(6,polyS(zH(XN,1.4,zb+1.2,zb+2.6),`fill="${hot}" ${ES}`)+polyS([[XN-1.4,0,zb+1.2],[XN+1.4,0,zb+1.2],[XN+1.4,0,zb+2.6],[XN-1.4,0,zb+2.6]],`fill="${c.pl?'#6B5A3A':hot}" ${ES}`)+(()=>{let d='';for(let z=zb+1.3;z<zb+2.6;z+=0.14)d+=`<path d="${path3([[XN-1.4,0,z],[XN+1.4,0,z]])}" stroke="#2a2f35" stroke-width=".35" opacity=".6"/>`;for(let x=XN-1.3;x<XN+1.4;x+=0.22)d+=`<path d="${path3([[x,0,zb+1.2],[x+0.11,0,zb+2.6]])}" stroke="#2a2f35" stroke-width=".25" opacity=".4"/>`;return d;})()+(c.dm?polyS([[XN-0.4,0,zb+1.2],[XN+0.3,0,zb+1.2],[XN+0.1,0,zb+2.6],[XN-0.2,0,zb+2.6]],`fill="${vapC}"`)+tYp(XN,0,zb+0.95,'DAMAGED',0.9,'#B4235A'):'')+(c.pl?tYp(XN,0,zb+0.95,'PLUGGED',0.9,'#6B5A3A'):''));
  // PVRV body
  const zp=zb+3.3;const pl=S.Qo>50?Math.min(1,S.Qo/8000+0.25):0;const vl=S.Qi<-50?Math.min(1,-S.Qi/8000+0.25):0;
  g+=annH(XN,0.75,1.2,zp,zp+2.4,'#4E7DB0');
  g+=part(8,polyS(xH(XN+1.2,XN+2.6,0.7,zp+1.3),`fill="#5D8BBB" ${ES}`)+polyS([[XN+1.2,0,zp+0.6],[XN+2.6,0,zp+0.6],[XN+2.6,0,zp+2.0],[XN+1.2,0,zp+2.0]],`fill="${vl?'#DCE7EF':vapC}" opacity=".7"`)+cutS([[XN+1.2,0,zp+0.4],[XN+2.6,0,zp+0.4],[XN+2.6,0,zp+0.6],[XN+1.2,0,zp+0.6]])+cutS([[XN+1.2,0,zp+2.0],[XN+2.6,0,zp+2.0],[XN+2.6,0,zp+2.2],[XN+1.2,0,zp+2.2]])
    +polyS([[XN+1.25-vl*0.6,0,zp+0.55],[XN+1.45-vl*0.6,0,zp+0.55],[XN+1.45-vl*0.6,0,zp+2.05],[XN+1.25-vl*0.6,0,zp+2.05]],`fill="${c.sv?'#DDEEFF':'#2F9E5B'}" ${ES}`)+polyS(xEnd(XN+2.6,0,zp+1.3,0.7).filter(p=>p[1]<=0.01),`fill="#7E8893" opacity=".8"`)+(c.sv?tYp(XN+2,0,zp+2.5,'ICE',1,'#3E86C9'):''));
  g+=part(7,polyS([[XN-0.95,0,zp+2.4+pl*0.8],[XN+0.95,0,zp+2.4+pl*0.8],[XN+0.95,0,zp+2.7+pl*0.8],[XN-0.95,0,zp+2.7+pl*0.8]],`fill="${c.sp?'#5B6670':'#3E86C9'}" ${ES}`)+boxS(XN-0.4,XN+0.4,-0.4,0.4,zp+2.7+pl*0.8,zp+3.1+pl*0.8,['#5B6670','#3A4048','#4A525C'])+(c.sp?tYp(XN-2,0,zp+3,'STUCK',1,'#B4235A'):''));
  g+=part(9,polyS(zH(XN,1.8,zp+3.6,zp+3.9),`fill="#7E8893" ${ES}`)+cutS([[XN-1.8,0,zp+3.6],[XN+1.8,0,zp+3.6],[XN+1.8,0,zp+3.9],[XN-1.8,0,zp+3.9]])+`<path d="${path3([[XN-1.75,0,zp+2.4],[XN-1.75,0,zp+3.6]])}M${path3([[XN+1.75,0,zp+2.4],[XN+1.75,0,zp+3.6]]).slice(1)}" stroke="#7E8893" stroke-width=".8" stroke-dasharray="1 1"/>`);
  // breathing flows
  if(!RM){if(pl>0){g+=flow([[XN,0,zb],[XN,0,zp+2.9],[XN+2.4,0,zp+3.1]],'#2F9E5B',1.2,t*40);for(let k=0;k<4;k++){const tt=((t*1.5+k*0.25)%1);g+=polyS(circ(XN+2+tt*2,zp+3.1-tt*0.5,0.2+tt*0.5,8),`fill="${flam?'#E8D5B0':'#DDE2E6'}" opacity="${0.75-tt*0.65}"`);}}
    if(vl>0)g+=flow([[XN+3.6,0,zp+1.3],[XN+0.3,0,zp+1.3],[XN+0.3,0,zb]],'#2F9E5B',1.2,t*40);
    if(S.Qn>50)g+='';}
  // flames
  if(S.flame)g+=flameAt(XN+2.6,0,zp+2.9,t)+polyS([[XN-1.4,0,zb+2.4],[XN+1.4,0,zb+2.4],[XN+1.4,0,zb+2.6],[XN-1.4,0,zb+2.6]],`fill="#F07C1B" opacity="${Math.min(0.9,(S.Te-100)/400)}"`);
  if(S.flash>0)g+=flameAt(XN+1,0,zp+3.9,t*2);
  // pump & line
  g+=part(13,polyS(xH(R-0.2,12,0.6,1.4),`fill="#4E7DB0" ${ES}`)+rY(R-0.2,12,0.85,1.95,`fill="#3E86C9"`)+cutY(R-0.2,12,1.95,2.0)+cutY(R-0.2,12,0.8,0.85)+boxS(12,13.6,-1.2,1.0,0,2.6,['#6E9BC9','#3D6A99','#4E7DB0'])+(S.pm!=='off'&&!RM?flow([[12,0,1.4],[R,0,1.4]],'#fff',1,(S.pm==='in'?1:-1)*t*40):'')+tYp(12.8,1.0,1.3,S.pm==='in'?'IN':S.pm==='out'?'OUT':'OFF',1.1,'#fff'));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('qV').textContent=c.q+' gpm ('+Math.round(c.q*8.02)+' ft³/h of vapour)';
  document.querySelectorAll('[data-pm]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pm===S.pm?'true':'false'));
  $('roP').textContent=(S.p>=0?'+':'')+S.p.toFixed(2);const qv=S.Qo+S.Qi+S.Qe;$('roQ').textContent=qv>50?'out '+Math.round(qv)+' ft³/h':qv<-50?'in '+Math.round(-qv)+' ft³/h':(S.Qn>50?'N₂ in '+Math.round(S.Qn):'none');
  $('roA').textContent=S.dpA.toFixed(2)+' in · '+Math.round(S.Te)+' °F';$('roV').textContent=(c.n2?'Inert (N₂)':'Flammable')+' · '+Math.round(S.L*100)+'% full';
  const ns=[];let cls='ok';
  if(S.boom){cls='warn';ns.push(S.why==='dm'?'Flashback: the damaged element let the flame through into the vapour space. The roof seam failed, as designed, but the tank is on fire. A damaged element must be replaced, never straightened.':'Burn-through: the flame sat on the arrester face while vapour kept flowing out. The element (not rated for endurance burning) got hot enough to pass the flame into the tank. The temperature alarm was the signal to stop the pump.');}
  else if(S.col){cls='warn';ns.push(`Tank collapsed: vacuum reached ${S.p<-2?'beyond':'past'} the −1.7 in WC design${c.sv?' because the vacuum pallet was frozen shut':c.pl?' because the plugged arrester couldn\'t pass enough air':''}. A tank can't stand even a small vacuum.`);}
  else{
    if(S.p>PD){cls='warn';ns.push(`Tank at +${S.p.toFixed(1)} in WC, above its +5.2 design. The roof seam is being stressed.`);}
    else if(S.Qe>100){cls='warn';ns.push(`Emergency vent lifting: the normal vent path can't keep up${c.sp?' (pressure pallet stuck)':c.pl?' (plugged arrester)':''}.`);}
    if(S.p<VD*0.88){cls='warn';ns.push(`Vacuum ${S.p.toFixed(2)} in WC and falling toward the −1.7 design: ${c.sv?'the vacuum pallet is frozen shut':'air can\'t get in fast enough'}. Stop pumping out!`);}
    if(S.flame){cls='warn';ns.push(`Stabilized burning: vapour pushed out by ${S.pm==='in'?'filling':'breathing'} is burning on the arrester outlet. The element stopped the flame but is heating up (${Math.round(S.Te)} °F). ${S.Te>300?'Temperature alarm: stop the pump so the flow, and the flame, stop.':''}`);}
    if(S.flash>0)ns.push('Lightning flashed the vapour at the vent, but nothing was flowing out to feed a flame. The arrester stopped it.');
    if(S.inert>0)ns.push('Lightning at the vent: with a nitrogen blanket there is no oxygen in the vapour, so nothing burns.');
    if(S.ofl>0){cls='warn';ns.push('High level: pump stopped to prevent overfill.');}
    if(S.rain>0.2&&!c.sv&&S.p>VD*0.88)ns.push(`Rainstorm: cooling the hot roof and shell shrinks the vapour, and the tank breathes in ${Math.round(3800*S.rain)} ft³/h through the vacuum pallet.`);
    if(c.n2&&S.Qn>50)ns.push(`Nitrogen blanket replacing the ${S.pm==='out'?'pumped-out liquid':'contracting vapour'}: no air is drawn in.`);
    if(!ns.length)ns.push(S.pm==='in'?`Filling: vapour displaced out through the arrester and pressure pallet at ${Math.round(S.Qo)} ft³/h, tank at +${S.p.toFixed(1)} in WC.`:S.pm==='out'?`Emptying: air drawn in through the vacuum pallet, tank at ${S.p.toFixed(2)} in WC.`:'Idle. The pallets are seated and the tank is sealed between the vacuum and pressure settings.');}
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,3);
select(6,false);
})();
