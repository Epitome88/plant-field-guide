const G=2.4;
//@COMMON
const TUBE='#C9A227';
initSvg([[-30,-10,-12],[28,-10,-12],[28,8,-12],[-30,8,-12]]);
CO={L:-84,R:84,top:-58,bot:60,gap:15};
const S={rfi:0.0005,t:0,ph:0,r:null,tr:[],trT:0,leak:0};
const cfg=()=>({qh:+$('qh').value,qc:+$('qc').value,tc:+$('tc').value,sc:$('sc').checked,bf:$('bf').checked,vt:$('vt').checked,lk:$('lk').checked});
const THI=250,A=600;
const tcol=t=>t<150?lerpC('#3E86C9','#E8D9A8',(t-60)/90):lerpC('#E8D9A8','#E0533A',(t-150)/100);
PARTS=[
{n:1,name:'Channel head',c:'#A3ADB7',a:()=>[-24,0,-3.5],does:'Distributes water into the tubes and collects it back.',fails:'Leaking pass-partition gasket: water short-circuits from inlet to outlet.',tip:'Pull the channel cover to inspect tube ends without disturbing the piping.',spec:'TEMA type A (removable cover).'},
{n:2,name:'Pass partition',c:'#5B6670',a:()=>[-21.5,0,0],does:'Divides the channel so water makes two passes.',fails:'Gasket blown: part of the water bypasses the tubes.',tip:'—',spec:'—'},
{n:3,name:'Tubesheets',c:'#8E99A4',a:()=>[-18.5,0,4.8],does:'Thick plates the tubes are rolled or welded into; they separate the two fluids.',fails:'Leaking tube joints.',tip:'Re-roll leaking tube ends.',spec:'—'},
{n:4,name:'Tube bundle',c:TUBE,a:()=>[-8,0,-2.4],does:'Hundreds of small tubes give a large area in a small shell.',fails:'Scale inside; erosion at inlets; vibration wear at baffles.',tip:'Eddy-current testing finds thinning before leaks.',spec:'¾ in 90/10 Cu-Ni, 600 ft².'},
{n:5,name:'Shell',c:'#A3ADB7',a:()=>[4,-3,6.4],does:'Pressure boundary for the shell-side fluid.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Baffles',c:'#7E8893',a:()=>[0,0,-3.2],does:'Segmental plates that make the oil cross the tubes repeatedly and support the tubes.',fails:'Corroded or loose: oil bypasses around them, U drops, tubes vibrate.',tip:'Low shell ΔP with poor duty points to bypassing.',spec:'25% cut.'},
{n:7,name:'Shell inlet (hot oil)',c:'#E0533A',a:()=>[-14,0,8.6],does:'Hot oil in, with an impingement plate to protect the tubes.',fails:'No impingement plate: tube erosion.',tip:'—',spec:'—'},
{n:8,name:'Shell outlet',c:'#E8A87C',a:()=>[14,0,-8.6],does:'Cooled oil out.',fails:'—',tip:'—',spec:'—'},
{n:9,name:'Water nozzles',c:'#3E86C9',a:()=>[-21,0,-8.6],does:'Water in at the bottom, out at the top, so the tubes stay full and air is pushed out.',fails:'—',tip:'—',spec:'—'},
{n:10,name:'Rear head',c:'#A3ADB7',a:()=>[21,0,3],does:'Turns the water round for the second pass.',fails:'—',tip:'—',spec:'TEMA type M (bonnet).'},
{n:11,name:'Thermometers',c:'#F4F1EA',a:()=>[-14,0,12],does:'Inlet and outlet temperatures on both streams let you calculate duty and approach.',fails:'—',tip:'Use thermowells; log them to trend fouling.',spec:'—'},
{n:12,name:'Vent and drain',c:'#5B6670',a:()=>[16,0,8.4],does:'Vent air on filling; drain for maintenance.',fails:'Vent left shut: an air pocket blanks off the top tubes.',tip:'Vent the shell and the channel every time you fill.',spec:'—'},
{n:13,name:'Saddles',c:'#A3ADB7',a:()=>[12,-4,-9],does:'Support the exchanger; one end is slotted to allow thermal growth.',fails:'Both ends bolted tight: piping stress.',tip:'Leave the sliding-end nuts loose.',spec:'—'}];
wireUI();legend();
$('bClean').addEventListener('click',()=>{S.rfi=0.0005;});
// ---------- model ----------
function solve(c){const Ch=c.qh*7.2*60*0.5,Cc=c.qc*8.34*60;
  const vi=c.qc/150,hi=900*Math.pow(Math.max(0.05,vi),0.8),ho=95*Math.pow(c.qh/100,0.6)*(c.bf?0.55:1);
  const U=1/(1/hi+1/ho+S.rfi+0.0005);const Aeff=A*(c.vt?0.72:1);
  const Cmin=Math.min(Ch,Cc),Cmax=Math.max(Ch,Cc),Cr=Cmin/Cmax,NTU=U*Aeff/Cmin,s=Math.sqrt(1+Cr*Cr),e=Math.exp(-NTU*s);
  const eps=2/(1+Cr+s*(1+e)/(1-e));const Q=eps*Cmin*(THI-c.tc);
  const tho=THI-Q/Ch,tco=c.tc+Q/Cc;const d1=THI-tco,d2=tho-c.tc;const lm=Math.abs(d1-d2)<0.01?d1:(d1-d2)/Math.log(d1/d2);
  return {Ch,Cc,U,hi,ho,Q,tho,tco,lm,vi,eps,NTU};}
function step(dt){const c=cfg();S.t+=dt;const r=solve(c);S.r=r;
  if(c.sc){const rate=0.0002*Math.pow(1/Math.max(0.2,r.vi),1.5)*(1+(c.tc-50)/50);S.rfi=Math.min(0.012,S.rfi+rate*dt);}
  if(c.lk)S.leak=Math.min(1,S.leak+dt*0.2);else S.leak=Math.max(0,S.leak-dt*0.2);
  if(!RM)S.ph+=dt;
  if(S.t-S.trT>0.5){S.trT=S.t;S.tr.push(r.U);if(S.tr.length>120)S.tr.shift();}}
// ---------- chart ----------
function chart(){const c=cfg(),r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=500,y0=14,y1=140,Tm=[50,260],Y=t=>y1-(t-Tm[0])/(Tm[1]-Tm[0])*(y1-y0);
  for(const t of [50,100,150,200,250])g+=`<line x1="${x0}" y1="${Y(t)}" x2="${x1}" y2="${Y(t)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${Y(t)+3}" text-anchor="end">${t}</text>`;
  // oil: exponential-ish decay along shell; water: 2 passes
  let dh='',d1='',d2='';const N=30,tw=(r.tco+c.tc)/2;
  for(let i=0;i<=N;i++){const f=i/N,X=x0+f*(x1-x0);const th=THI-(THI-r.tho)*(1-Math.exp(-2.2*f))/(1-Math.exp(-2.2));dh+=(i?'L':'M')+X.toFixed(1)+','+Y(th).toFixed(1);
    const w1=c.tc+(tw-c.tc)*f,w2=tw+(r.tco-tw)*(1-f);d1+=(i?'L':'M')+X.toFixed(1)+','+Y(w1).toFixed(1);d2+=(i?'L':'M')+X.toFixed(1)+','+Y(w2).toFixed(1);}
  g+=`<path d="${dh}" fill="none" stroke="#E0533A" stroke-width="2.4"/><path d="${d1}" fill="none" stroke="#3E86C9" stroke-width="2"/><path d="${d2}" fill="none" stroke="#3E86C9" stroke-width="2" stroke-dasharray="5 3"/>`;
  g+=`<text x="${x1+4}" y="${Y(r.tho)+3}" fill="#E0533A">oil ${Math.round(r.tho)}</text><text x="${x0+4}" y="${Y(THI)-4}" fill="#E0533A">oil in 250</text><text x="${x1+4}" y="${Y(tw)+3}" fill="#3E86C9">pass 1</text><text x="${x0-4}" y="${Y(r.tco)-4}" fill="#3E86C9" text-anchor="start">water out ${Math.round(r.tco)} (pass 2)</text>`;
  g+=`<text x="${(x0+x1)/2}" y="${y1+12}" text-anchor="middle" opacity=".7">shell inlet → length → shell outlet</text>`;
  const u0=172,u1=230;g+=`<text x="${x0}" y="${u0-4}">U, Btu/h·ft²·°F (last minute)</text>`;g=trend(g,S.tr,x0,x1,u0,u1,0,90,'#2F9E5B',2);
  for(const u of [0,45,90])g+=`<text x="${x0-4}" y="${u1-(u/90)*(u1-u0)+3}" text-anchor="end">${u}</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg(),r=S.r;if(!r)return;let g='';const ph=S.ph;
  const tw=(r.tco+c.tc)/2;const sco=S.rfi>0.002?Math.min(0.35,(S.rfi-0.002)*60):0;
  // saddles
  g+=part(13,boxS(-14,-10,-6,4,-11.5,-5,STEEL3)+boxS(10,14,-6,4,-11.5,-5,STEEL3));
  // shell back + channel + rear head backs
  g+=part(5,polyS(xH(-18,18,7),`fill="${C.steel}" ${ES}`));
  g+=part(1,polyS(xH(-25,-18,7),`fill="${C.steelL}" ${ES}`));
  g+=part(10,polyS(xH(18,22,7),`fill="${C.steelL}" ${ES}`));
  // shell fluid gradient
  for(let i=0;i<12;i++){const xa=-17.4+i*2.9,f=(i+0.5)/12,th=THI-(THI-r.tho)*(1-Math.exp(-2.2*f))/(1-Math.exp(-2.2));g+=part(5,rY(xa,xa+2.95,-6.4,6.4,`fill="${tcol(th)}" opacity=".55"`));}
  if(c.vt)g+=part(12,rY(-17.4,17.4,3.6,6.4,`fill="#FFFFFF" opacity=".9"`)+tYp(0,0.1,4.6,'AIR POCKET',1.5,'#5B6670'));
  // tubes
  for(const z of [-5,-3.5,-2,2,3.5,5]){const pass1=z<0;const x0=-18,x1=18;let seg='';
    for(let i=0;i<9;i++){const xa=x0+i*4,f=(i+0.5)/9,tt=pass1?c.tc+(tw-c.tc)*f:tw+(r.tco-tw)*(1-f);seg+=rY(xa,xa+4,z-0.4,z+0.4,`fill="${tcol(tt)}"`);}
    g+=part(4,seg+rY(x0,x1,z+0.4,z+0.55,`fill="${TUBE}"`)+rY(x0,x1,z-0.55,z-0.4,`fill="${TUBE}"`)+(sco>0?rY(x0,x1,z+0.4-sco,z+0.4,`fill="#8B6B3E"`)+rY(x0,x1,z-0.4,z-0.4+sco,`fill="#8B6B3E"`):''));}
  // baffles
  [-12,-6,0,6,12].forEach((x,i)=>{const top=i%2===0;const hole=c.bf&&i===2;g+=part(6,hole?rY(x-0.25,x+0.25,top?-6.4:-2.6,top?-1:6.4,`fill="#7E8893" opacity=".5"`):rY(x-0.25,x+0.25,top?-6.4:-2.6,top?2.8:6.4,`fill="#7E8893" ${ES}`));});
  // flow arrows (shell)
  {const pts=[[-14,0,6],[-12.5,0,4.4],[-9,0,-4.6],[-6,0,-4.4],[-3,0,4.6],[0,0,4.4],[3,0,-4.6],[6,0,-4.4],[9,0,4.6],[12,0,4.4],[14,0,-5]];g+=c.bf?flow([[-14,0,6],[14,0,-5]],'#fff',1,ph*8):flow(pts,'#fff',1,ph*8);}
  // shell wall section
  g+=part(5,cutY(-18,18,6.4,7)+cutY(-18,18,-7,-6.4));
  // tubesheets
  g+=part(3,cutY(-18.6,-18,-7.4,7.4)+cutY(18,18.6,-7.4,7.4));
  // channel
  g+=part(1,rY(-24.4,-18.6,-6.4,0,`fill="${tcol(c.tc)}" opacity=".8"`)+rY(-24.4,-18.6,0,6.4,`fill="${tcol(r.tco)}" opacity=".8"`)+cutY(-25,-24.4,-7,7)+cutY(-24.4,-18.6,6.4,7)+cutY(-24.4,-18.6,-7,-6.4));
  if(c.lk)g+=part(1,polyS(circ(-21,3,0.5,8),`fill="#3A2A12"`)+polyS(circ(-20,4.6,0.35,8),`fill="#3A2A12"`));
  g+=part(2,rY(-24.4,-18.6,-0.2,0.2,`fill="#5B6670"`));
  g+=part(10,rY(18.6,21.4,-6.4,6.4,`fill="${tcol(tw)}" opacity=".8"`)+cutY(21.4,22,-7,7)+cutY(18.6,21.4,6.4,7)+cutY(18.6,21.4,-7,-6.4));
  // nozzles
  g+=part(7,pipe([[-14,0,7],[-14,0,10.6]],tcol(THI),2.2));g+=part(8,pipe([[14,0,-7],[14,0,-10.4],[17,0,-10.4]],tcol(r.tho),2.2));
  g+=part(9,pipe([[-21,0,-7],[-21,0,-10.4],[-26,0,-10.4]],tcol(c.tc),2)+pipe([[-21,0,7],[-21,0,10.4],[-26,0,10.4]],c.lk?lerpC(tcol(r.tco),'#3A2A12',S.leak*0.5):tcol(r.tco),2));
  g+=part(12,pipe([[16,0,7],[16,0,8.6]],'#5B6670',1)+boxS(15.4,16.6,-0.6,0.6,8.6,9.6,c.vt?RED3:DARK3)+pipe([[-16,0,-7],[-16,0,-8.4]],'#5B6670',1)+boxS(-16.6,-15.4,-0.6,0.6,-9.4,-8.4,DARK3));
  // thermometers
  const tm=(x,z,t,up)=>polyS(arc(a=>[x+1.1*Math.cos(a),0.2,z+1.1*Math.sin(a)],0,360,16),`fill="#F4F1EA" ${ES}`)+tYp(x,0.3,z-0.4,Math.round(t)+'°',1.3,'#2a2f35');
  g+=part(11,tm(-14,12,THI)+tm(17.8,-12,r.tho)+tm(-27.4,-10.4,c.tc)+tm(-27.4,10.4,r.tco));
  $('dyn').innerHTML=g;}
function ui(){const c=cfg(),r=S.r;if(!r)return;$('qhV').textContent=c.qh+' gpm';$('qcV').textContent=c.qc+' gpm ('+(r.vi*5).toFixed(1)+' ft/s)';$('tcV').textContent=c.tc+' °F';
  $('roH').textContent='250 → '+Math.round(r.tho)+' °F';$('roC').textContent=c.tc+' → '+Math.round(r.tco)+' °F';$('roQ').textContent=(r.Q/1e6).toFixed(2)+' MBtu/h · '+Math.round(r.lm)+' °F';
  $('roU').textContent=Math.round(r.U)+' · '+S.rfi.toFixed(4);
  const n=[];let cls='ok';
  if(r.tho>150){cls='warn';n.push(`Oil leaving at ${Math.round(r.tho)} °F, above the 150 °F the process needs.`);}
  if(c.sc&&S.rfi>0.002){cls=S.rfi>0.004?'warn':cls;n.push(`Scale building inside the tubes: fouling resistance ${S.rfi.toFixed(4)}, U down to ${Math.round(r.U)}. ${r.vi<0.6?'Low water velocity makes it grow faster. ':''}Clean the tubes.`);}
  if(c.bf){cls='warn';n.push('Damaged baffles: the oil takes the short route along the shell instead of crossing the tubes; the shell-side film coefficient drops by almost half, and loose tubes can vibrate and fail.');}
  if(c.vt){cls='warn';n.push('Shell not vented: an air pocket blanks off the top of the bundle, losing about 28% of the area. Open the vent while filling.');}
  if(c.lk){cls='warn';n.push('Tube leak: the oil side is at higher pressure, so oil is getting into the cooling water. Look for a sheen at the cooling tower; isolate, hydrotest the shell side and plug the leaking tube.');}
  if(r.tco>120){cls='warn';n.push(`Water leaving at ${Math.round(r.tco)} °F: scaling accelerates fast above about 120 °F wall temperature.`);}
  if(r.vi>1.6)n.push('High water velocity: good heat transfer and little fouling, but watch for erosion at the tube inlets (over about 8 ft/s for Cu-Ni).');
  if(!n.length)n.push(`Duty ${(r.Q/1e6).toFixed(2)} MBtu/h; oil cooled from 250 to ${Math.round(r.tho)} °F; approach ${Math.round(r.tho-c.tc)} °F. U = ${Math.round(r.U)} (water film ${Math.round(r.hi)}, oil film ${Math.round(r.ho)}: the oil side controls).`);
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(1,false);
})();
