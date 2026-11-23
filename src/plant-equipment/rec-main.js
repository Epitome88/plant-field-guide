const G=2.9;
//@COMMON
const OIL='#D9A43A',WAT='#3E86C9';
initSvg([[-20,-12,-21],[22,-12,-21],[22,8,-21],[-20,8,-21]]);
CO={L:-75,R:97,top:-41,bot:89,gap:16};
const S={run:false,P:150,Pi:50,th:0,t:0,trip:'',head:0,water:0.05,Th:80,TdL:70,TdH:70,q:0,hp:0,drain:0,sv:false,tr:[],dut:[],trT:0,lastRun:false};
const cfg=()=>({dem:+$('dem').value,dl:$('dl').checked,sl:$('sl').checked,dh:$('dh').checked,rg:$('rg').checked,ic:$('ic').checked,un:$('un').checked,ps:$('ps').checked,wt:$('wt').checked});
const LX=-6,HX=5,RL=3.3,RH=2.0,CR=1.5,ROD=5,CZ=-7;
PARTS=[
{n:1,name:'LP cylinder and piston',c:'#B9C1C9',a:()=>[LX-2,0,1.5],does:'Large first-stage cylinder: atmospheric air to about 40 psi.',fails:'Scored bore from dirt; overheating.',tip:'Fins must be clean: they carry most of the heat away.',spec:'Cast iron, 4 in bore.'},
{n:2,name:'HP cylinder and piston',c:'#B9C1C9',a:()=>[HX+1.5,0,1.5],does:'Small second-stage cylinder: interstage pressure to 175 psi.',fails:'—',tip:'—',spec:'2.5 in bore.'},
{n:3,name:'Piston rings',c:'#3A3F45',a:()=>[LX+RL,0,pistonZ(0)+0.4],does:'Seal the piston in the bore and scrape oil back down.',fails:'Worn: blow-by, lower output, oil carried into the air.',tip:'Oil in the air and a breather puffing = rings.',spec:'2 compression + 1 oil ring.'},
{n:4,name:'Suction valves',c:'#2F9E5B',a:()=>[LX-1.6,0,4.2],does:'Thin spring-steel reeds or plates that open when cylinder pressure falls below inlet pressure.',fails:'Leaking: air pushed back out on compression; thin P-V loop.',tip:'A warm suction side or air blowing back out of the filter = leaking suction valve.',spec:'—'},
{n:5,name:'Discharge valves',c:'#E0533A',a:()=>[LX+1.6,0,4.2],does:'Open when cylinder pressure beats line pressure.',fails:'Carbon holds them open: hot air comes back; temperature and run time climb.',tip:'Change valve plates as a set; carbon means overheating or wrong oil.',spec:'—'},
{n:6,name:'Intercooler',c:'#7FA9CC',a:()=>[0,0,8.6],does:'Finned tube between stages: cools the air back towards ambient before the HP cylinder.',fails:'Clogged fins: hot HP inlet, more power and higher HP temperature.',tip:'There is a small safety valve on it; if it pops, suspect the HP valves.',spec:'—'},
{n:7,name:'Connecting rods',c:'#8E99A4',a:()=>[LX,0,-3.8],does:'Join the pistons to the crankshaft.',fails:'Bearing knock if oil is low.',tip:'—',spec:'—'},
{n:8,name:'Crankshaft',c:'#7E8893',a:()=>[-11,0,CZ],does:'Turns rotation into up-and-down motion; throws 180° apart balance the two pistons.',fails:'—',tip:'—',spec:'—'},
{n:9,name:'Crankcase and oil',c:OIL,a:()=>[2,0,-10.4],does:'Splash lubrication: a dipper on the rod flings oil onto the bearings and cylinder walls.',fails:'Low oil: bearings seize. Overfilled: oil carryover.',tip:'Check the sight glass with the unit level and stopped.',spec:'Non-detergent compressor oil.'},
{n:10,name:'Flywheel fan and belt',c:'#5B6670',a:()=>[12.4,0,-1],does:'Smooths the pulsing load and blows cooling air over the fins.',fails:'Loose belt: slip and heat.',tip:'Keep the belt guard on.',spec:'—'},
{n:11,name:'Motor',c:'#4E7DB0',a:()=>[13,-9,-4],does:'Drives the pump through the belt.',fails:'Trips on overload starting against pressure.',tip:'—',spec:'7.5 hp, single or three phase.'},
{n:12,name:'Receiver tank',c:'#A3ADB7',a:()=>[-15,0,-13.5],does:'Stores air so the compressor can stop and start rather than run continuously.',fails:'Rusts from the inside when not drained; can fail violently.',tip:'Drain daily; inspect old tanks with ultrasonic thickness testing.',spec:'80 gal, ASME stamped.'},
{n:13,name:'Pressure switch and unloader',c:'#2F9E5B',a:()=>[13,0,-10],does:'Starts the motor at 140 psi, stops it at 175, and vents the pump line when it stops.',fails:'Contacts weld (won\'t stop); unloader sticks (won\'t restart).',tip:'Listen for the hiss at shutdown: that\'s the unloader working.',spec:'140/175 psi.'},
{n:14,name:'Safety valve',c:'#C9A227',a:()=>[-13,0,-9.3],does:'Lifts at 200 psi if the switch fails, so the tank can\'t over-pressure.',fails:'Corroded shut.',tip:'Pull the ring to test it; never plug or adjust it.',spec:'ASME, set 200 psi.'},
{n:15,name:'Tank drain',c:WAT,a:()=>[0,0,-20],does:'Lets out the water that condenses in the tank.',fails:'Never opened: water fills the tank and rusts it.',tip:'Drain with some pressure in the tank so the water blows out.',spec:'—'}];
wireUI();legend();
function pistonZ(ph){const a=S.th+ph;return CZ+CR*Math.cos(a)+Math.sqrt(ROD*ROD-(CR*Math.sin(a))**2);}
$('bRun').addEventListener('click',()=>{S.on=!S.on;if(S.on){S.trip='';}btn();});
$('bDrain').addEventListener('click',()=>{S.drain=4;});
function btn(){$('bRun').textContent=S.on?'Switch off':'Switch on';}
// ---------- model ----------
const n=1.35,PS=14.7,TS=530,VDL=40,VDH=12;
function stage(c,Pd){const cL=c.dl?0.3:0.05,cH=c.dh?0.35:0.07,kic=c.ic?0.6:0.12;
  const at=Pi=>{const rL=Pi/PS;let evL=(1-cL*(Math.pow(rL,1/n)-1))*(c.sl?0.65:1)*(c.rg?0.88:1);evL=Math.max(0,evL);
    const TdLR=TS*Math.pow(rL,(n-1)/n)+(c.dl?80:0),Ti=TS+kic*(TdLR-TS),rH=Pd/Pi;let evH=(1-cH*(Math.pow(rH,1/n)-1))*(c.rg?0.9:1);evH=Math.max(0,evH);
    return {Pi,rL,rH,evL,evH,TdLR,Ti,mL:VDL*evL*PS/TS,mH:VDH*evH*Pi/Ti};};
  let lo=PS*1.01,hi=Pd;for(let i=0;i<40;i++){const m=(lo+hi)/2,r=at(m);if(r.mL>r.mH)lo=m;else hi=m;}
  const r=at((lo+hi)/2);r.TdHR=r.Ti*Math.pow(r.rH,(n-1)/n)+(c.dh?80:0);
  const W=(P,V,rr)=>n/(n-1)*P*144*V*(Math.pow(rr,(n-1)/n)-1)/33000;r.hp=(W(PS,VDL*r.evL,r.rL)+W(r.Pi,VDH*r.evH,r.rH))/0.85+0.6;r.q=VDL*r.evL;r.cL=cL;r.cH=cH;return r;}
function step(dt){const c=cfg();const sdt=dt*4;S.t+=sdt;
  if(c.wt)S.water=Math.min(0.6,S.water+sdt*0.0015*(S.run?1:0.3));
  if(S.drain>0){S.drain-=dt;S.water=Math.max(0,S.water-dt*0.25);S.P=Math.max(0,S.P-dt*1.2);}
  // switch logic
  if(S.on){if(!S.run&&!S.trip&&S.P<140){if(S.head>30){S.trip='start';}else S.run=true;}if(S.run&&S.P>=175&&!c.ps){S.run=false;}}
  else S.run=false;
  if(S.run&&!S.lastRun)S.startT=S.t;
  if(!S.run&&S.lastRun)S.head=c.un?S.P:0;
  if(!c.un&&!S.run)S.head=Math.max(0,S.head-sdt*20);
  S.lastRun=S.run;
  const r=stage(c,Math.max(S.P,20)+PS+2);S.r=r;
  S.q=S.run?r.q:0;S.hp=S.run?r.hp:0;S.Pi=S.run?r.Pi-PS:Math.max(0,S.Pi-sdt*20);
  const V=10.7*(1-S.water);
  let out=c.dem*Math.sqrt((S.P+PS)/(150+PS))+(S.sv?60:0);
  S.P=Math.max(0,S.P+(S.q-out)/60*PS/V*sdt);
  if(S.P>200)S.sv=true;if(S.sv&&S.P<185)S.sv=false;
  S.TdL=S.run?r.TdLR-460:S.TdL+(70-S.TdL)*Math.min(1,sdt*0.05);S.TdH=S.run?r.TdHR-460:S.TdH+(70-S.TdH)*Math.min(1,sdt*0.05);
  const tgt=S.run?70+(Math.max(S.TdL,S.TdH)-70)*0.8:70;S.Th+=(tgt-S.Th)*Math.min(1,sdt*0.02);
  if(!RM&&S.run)S.th+=dt*2*Math.PI*1.1;
  if(S.t-S.trT>0.5){S.trT=S.t;S.tr.push(S.P);if(S.tr.length>140)S.tr.shift();S.dut.push(S.run?1:0);if(S.dut.length>140)S.dut.shift();}}
// ---------- chart ----------
function pvLoop(Pin,Pout,cl,vscale){const pts=[];const v1=1+cl,v0=cl;let v=v1;
  for(let i=0;i<=20;i++){const vv=v1-(v1-v0)*i/20,p=Pin*Math.pow(v1/vv,n);if(p>=Pout){pts.push([vv,Pout]);break;}pts.push([vv,p]);}
  pts.push([v0,Pout]);const ve=v0*Math.pow(Pout/Pin,1/n);for(let i=0;i<=20;i++){const vv=v0+(ve-v0)*i/20;pts.push([vv,Pout*Math.pow(v0/vv,n)]);}
  pts.push([v1,Pin]);return pts.map(p=>[p[0]*vscale,p[1]]);}
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=320,y0=14,y1=170,PM=220,X=v=>x0+v/1.05*(x1-x0),Y=p=>y1-Math.min(PM,p)/PM*(y1-y0);
  for(const p of [0,50,100,150,200])g+=`<line x1="${x0}" y1="${Y(p)}" x2="${x1}" y2="${Y(p)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${Y(p)+3}" text-anchor="end">${p}</text>`;
  g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end">psia</text><text x="${(x0+x1)/2}" y="${y1+14}" text-anchor="middle" opacity=".7">cylinder volume (LP stroke = 1)</text>`;
  const r=S.r;if(r){const L=pvLoop(PS,r.Pi,r.cL,1),H=pvLoop(r.Pi,Math.max(S.P,20)+PS+2,r.cH,VDH/VDL*1.6);
    const dp=pts=>pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('')+'Z';
    g+=`<path d="${dp(L)}" fill="#3E86C9" fill-opacity=".15" stroke="#3E86C9" stroke-width="2" opacity="${S.run?1:0.35}"/><path d="${dp(H)}" fill="#E08A2A" fill-opacity=".15" stroke="#E08A2A" stroke-width="2" opacity="${S.run?1:0.35}"/>`;
    // crank marker on LP loop
    if(S.run){const k=((S.th%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(2*Math.PI),idx=Math.floor(k*(L.length-1));const pp=L[idx];g+=`<circle cx="${X(pp[0])}" cy="${Y(pp[1])}" r="4" fill="#3E86C9" stroke="#fff"/>`;const ih=Math.floor(((k+0.5)%1)*(H.length-1)),ph=H[ih];g+=`<circle cx="${X(ph[0])}" cy="${Y(ph[1])}" r="4" fill="#E08A2A" stroke="#fff"/>`;}
    g+=`<text x="${x1-90}" y="${y0+12}" fill="#3E86C9">LP cylinder</text><text x="${x1-90}" y="${y0+24}" fill="#E08A2A">HP cylinder</text>`;}
  // tank trend
  const tx0=360,tx1=545,ty0=20,ty1=150,YT=p=>ty1-Math.min(210,p)/210*(ty1-ty0);
  g+=`<text x="${tx0}" y="${ty0-6}">tank psi</text>`;for(const [p,l,col] of [[140,'cut-in','#2F9E5B'],[175,'cut-out','#C9A227'],[200,'safety','#B4235A']])g+=`<line x1="${tx0}" y1="${YT(p)}" x2="${tx1}" y2="${YT(p)}" stroke="${col}" stroke-dasharray="3 3"/><text x="${tx1}" y="${YT(p)-2}" text-anchor="end" fill="${col}">${l} ${p}</text>`;
  g=trend(g,S.tr,tx0,tx1,ty0,ty1,0,210,'#3E86C9',2);
  let dd='';S.dut.forEach((d,i)=>{if(d)dd+=`<rect x="${(tx0+i/139*(tx1-tx0)).toFixed(1)}" y="${ty1+8}" width="1.5" height="10" fill="#E0533A"/>`;});g+=dd+`<text x="${tx0}" y="${ty1+32}">motor running (red)</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const ac=p=>lerpC('#E3EFF8','#5D8BBB',Math.min(1,p/190));const hot=t=>t>150?lerpC('#B9C1C9','#E0533A',(t-150)/250):'#B9C1C9';
  // tank (cut)
  const tz=-16,tr=3.6,wl=tz-tr+2*tr*S.water;
  g+=part(12,polyS(xH(-17,17,tr,tz),`fill="${C.steel}" ${ES}`)+rY(-16.4,16.4,tz-tr+0.4,tz+tr-0.4,`fill="${ac(S.P)}"`)+(S.water>0.01?rY(-16.4,16.4,tz-tr+0.4,Math.min(tz+tr-0.4,wl),`fill="${lerpC(WAT,'#8B5A2B',S.water)}" opacity=".85"`):'')+cutY(-17,17,tz+tr-0.4,tz+tr)+cutY(-17,17,tz-tr,tz-tr+0.4)+cutY(-17,-16.4,tz-tr,tz+tr)+cutY(16.4,17,tz-tr,tz+tr));
  g+=part(12,boxS(-14,-12,-2,1,tz-tr-1.4,tz-tr+0.2,DARK3)+boxS(12,14,-2,1,tz-tr-1.4,tz-tr+0.2,DARK3));
  g+=part(15,pipe([[0,0,tz-tr],[0,0,tz-tr-1.6]],'#5B6670',1.2)+(S.drain>0?pipe([[0,0,tz-tr-1.6],[0.3,0,tz-tr-4]],S.water>0.02?'#8B5A2B':'#E3EFF8',1):''));
  g+=part(14,pipe([[-13,0,tz+tr],[-13,0,-10.4]],STL2(),1.4)+boxS(-13.7,-12.3,-0.7,0.7,-10.4,-8.6,YEL3)+(S.sv?`<path d="${path3([[-13,0,-8.4],[-14,0,-6],[-12.5,0,-4]])}" stroke="#C9D2DA" stroke-width="2" fill="none"/>`+tYp(-13,0.1,-3.6,'SAFETY VALVE LIFTING',1.4,'#B4235A'):''));
  g+=part(13,pipe([[13,0,tz+tr],[13,0,-11]],STL2(),1.2)+boxS(12,15,-1.5,0.5,-11,-8.6,GREEN3)+polyS(arc(a=>[16,0.6+1.2*Math.cos(a),-9.8+1.2*Math.sin(a)],0,360,18),`fill="#F4F1EA" ${ES}`)+(()=>{const f=Math.min(1,S.P/250),a=(225-270*f)*D;return `<path d="${path3([[16,0.6,-9.8],[16,0.6+0.9*Math.cos(a),-9.8+0.9*Math.sin(a)]])}" stroke="#B4235A" stroke-width=".8"/>`;})()+tYp(13.5,0.6,-7.6,Math.round(S.P)+' psi',1.5,'currentColor'));
  // motor and belt
  g+=part(11,boxS(6,15,-11,-7,-12,-10.6,BLUE3)+polyS(xCyl(6,14,-9,-7,2.6),`fill="#4E7DB0" ${ES}`)+polyS(xEnd(14,-9,-7,2.6),`fill="#6E9BC9" ${ES}`));
  g+=part(10,`<path d="${path3([[13.6,-9,-5.2],[12.2,0,-2],[12.2,0,-12+0]])}" fill="none"/>`+pipe([[13.6,-9,-4.6],[12.4,0,-1.6]],'#2a2f35',0.8)+pipe([[13.6,-9,-9.2],[12.4,0,-12.2]],'#2a2f35',0.8));
  // crankcase back + section
  g+=part(9,boxS(-11,10,-5,0,-12.2,-3.4,STEEL3)+cutY(-11,10,-12.2,-3.4)+rY(-10.4,9.4,-11.6,-4,`fill="#F2EFE8"`)+rY(-10.4,9.4,-11.6,-10.2,`fill="${OIL}"`));
  // crankshaft
  g+=part(8,rY(-11.5,12.2,CZ-0.6,CZ+0.6,`fill="#7E8893" ${ES}`));
  for(const [cx,ph,R,pn] of [[LX,0,RL,1],[HX,Math.PI,RH,2]]){const a=S.th+ph,py=CR*Math.sin(a),pz=CZ+CR*Math.cos(a),wz=pistonZ(ph);
    g+=part(8,polyS([[cx-1.2,0,CZ-0.9],[cx+1.2,0,CZ-0.9],[cx+1.2,py,pz+0.5],[cx-1.2,py,pz+0.5]],`fill="#8E99A4" ${ES}`)+polyS(circ(cx,pz,0.5,10).map(p=>[p[0],py,p[2]]),`fill="#5B6670"`));
    g+=part(7,`<path d="${path3([[cx,py,pz],[cx,0,wz]])}" stroke="#5B6670" stroke-width="${G*1.1}" stroke-linecap="round"/>`);
    // cylinder walls with fins
    const ztop=2.6,zbot=-3.4;let fins='';for(let z=zbot+0.6;z<ztop;z+=0.9)fins+=rY(cx-R-1.6,cx-R-0.4,z,z+0.35,`fill="${hot(S.Th)}" ${ES}`)+rY(cx+R+0.4,cx+R+1.6,z,z+0.35,`fill="${hot(S.Th)}" ${ES}`);
    const pr=pn===1?(S.run?(Math.cos(a)>0?S.Pi*0.6:S.Pi*0.1):0):(S.run?(Math.cos(a)>0?S.P*0.8:S.Pi):0);
    g+=part(pn,rY(cx-R,cx+R,wz+1.2,ztop,`fill="${ac(pr)}"`)+cutY(cx-R-0.4,cx-R,zbot,ztop)+cutY(cx+R,cx+R+0.4,zbot,ztop)+fins+rY(cx-R+0.05,cx+R-0.05,wz-0.8,wz+1.2,`fill="#B9C1C9" ${ES}`)+rY(cx-0.5,cx+0.5,wz-0.5,wz+0.1,`fill="#5B6670"`));
    g+=part(3,rY(cx-R+0.05,cx+R-0.05,wz+0.75,wz+0.9,`fill="#3A3F45"`)+rY(cx-R+0.05,cx+R-0.05,wz+0.4,wz+0.55,`fill="#3A3F45"`)+(c.rg&&S.run?polyS(circ(cx-R+0.4,wz-1.2,0.25,6),`fill="${OIL}"`):''));
    // head with valves
    const hz0=ztop,hz1=ztop+2.6,suc=S.run&&Math.sin(a)<0&&Math.cos(a)<0.3,dis=S.run&&Math.sin(a)>0&&Math.cos(a)>0.5;
    g+=part(pn,cutY(cx-R-0.4,cx+R+0.4,hz1-0.4,hz1)+cutY(cx-R-0.4,cx-R,hz0,hz1)+cutY(cx+R,cx+R+0.4,hz0,hz1)+cutY(cx-0.25,cx+0.25,hz0+0.4,hz1));
    g+=part(4,rY(cx-R,cx-0.25,hz0+0.4,hz1-0.4,`fill="${ac(pn===1?0:S.Pi)}"`)+rY(cx-R+0.3,cx-0.6,hz0+(suc?0.1:0.4),hz0+(suc?0.3:0.6),`fill="#2F9E5B"`));
    g+=part(5,rY(cx+0.25,cx+R,hz0+0.4,hz1-0.4,`fill="${ac(pn===1?S.Pi:S.P)}"`)+rY(cx+0.6,cx+R-0.3,hz0+(dis?0.9:0.4),hz0+(dis?1.1:0.6),`fill="#E0533A"`)+((pn===1&&c.dl)||(pn===2&&c.dh)?rY(cx+0.6,cx+R-0.3,hz0+0.7,hz0+0.85,`fill="#3A3F45"`):''));}
  // intercooler & lines
  const icc=c.ic?'#8E7F62':'#7FA9CC';
  g+=part(6,pipe([[LX+1.6,0,5.2],[LX+1.6,0,8],[HX-1.0,0,8],[HX-1.0,0,5.2]],ac(S.Pi),1.8)+(()=>{let s='';for(let x=LX+2.4;x<HX-1.6;x+=0.55)s+=polyS(arc(a=>[x,0.9*Math.cos(a),8+0.9*Math.sin(a)],0,360,10),`fill="none" stroke="${icc}" stroke-width=".6"`);return s;})());
  g+=part(5,pipe([[HX+1.2,0,5.2],[HX+1.2,0,6.6],[9.6,0,6.6],[9.6,0,-12.4]],ac(S.P),1.4));
  g+=part(4,polyS(zCyl(LX-1.6,0,1.1,5.2,7.6),`fill="#E8D9A8" ${ES}`));
  // flywheel
  g+=part(10,polyS(arc(a=>[12.2,4.8*Math.cos(a),CZ+4.8*Math.sin(a)],0,360,28),`fill="#6E7F90" ${ES}`)+(()=>{let s='';for(let k=0;k<5;k++){const a=S.th+k*2*Math.PI/5;s+=`<path d="${path3([[12.25,0,CZ],[12.25,4.3*Math.cos(a),CZ+4.3*Math.sin(a)]])}" stroke="#C8D0D7" stroke-width="1.4"/>`;}return s;})());
  if(S.trip)g+=tYp(-16,0.1,13,'MOTOR WON\'T START: TRIPPED',1.8,'#B4235A','start');
  $('dyn').innerHTML=g;}
function STL2(){return '#8E99A4';}
function ui(){const c=cfg();$('demV').textContent=c.dem+' cfm';const r=S.r||{};
  $('roP').textContent=S.P.toFixed(0)+' · '+S.Pi.toFixed(0)+' psi';$('roQ').textContent=S.q.toFixed(1)+' cfm · '+S.hp.toFixed(1)+' hp';
  $('roT').textContent=Math.round(S.TdL)+' · '+Math.round(S.TdH)+' °F';const du=S.dut.reduce((a,b)=>a+b,0)/Math.max(1,S.dut.length);$('roD').textContent=Math.round(du*100)+'% · '+Math.round(S.water*100)+'%';
  const n=[];let cls='ok';
  if(S.trip){cls='warn';n.push(`Motor hums and trips: the unloader didn't vent the pump line at shutdown, so it is trying to start against ${Math.round(S.head)} psi. ${c.un?'Fix the unloader valve, then switch off and on.':'Switch off and on to retry.'}`);if(!c.un&&S.head<1){S.trip='';}}
  if(S.on&&!S.trip){
    if(S.run)n.push(`Running: ${S.q.toFixed(1)} cfm into the tank, interstage ${S.Pi.toFixed(0)} psi.`);else n.push(`Stopped at cut-out; restarts at 140 psi.`);
    if(c.dl){cls='warn';n.push('LP discharge valve leaking: hot interstage air flows back into the LP cylinder; its loop re-expands far to the right, output and interstage pressure drop, and the LP head runs hot.');}
    if(c.sl){cls='warn';n.push('LP suction valve leaking: some of each charge is pushed back out of the inlet; the LP loop is thin and interstage pressure is low.');}
    if(c.dh){cls='warn';n.push('HP discharge valve leaking: tank air leaks back into the HP cylinder, so interstage pressure rises and the HP head overheats.');}
    if(c.rg){cls='warn';n.push('Worn rings: blow-by into the crankcase, oil carried into the air, about 12% less output.');}
    if(c.ic){cls='warn';n.push(`Intercooler clogged: HP inlet is hot, HP discharge ${Math.round(S.TdH)} °F, more power for the same air.`);}
    if(S.sv){cls='warn';n.push(c.ps?'Pressure switch contacts welded: the motor never stops, the tank reached 200 psi and the safety valve is lifting. Shut it off and replace the switch.':'Safety valve lifting.');}
    const du=S.dut.reduce((a,b)=>a+b,0)/Math.max(1,S.dut.length);
    if(S.dut.length>60&&du>0.8){cls='warn';n.push(`Duty cycle ${Math.round(du*100)}%: over the 75% this unit is built for. Valves and oil will overheat and coke up. Reduce air use, fix leaks or add capacity.`);}
    if(S.water>0.15){cls='warn';n.push(`Tank ${Math.round(S.water*100)}% full of rusty water: less storage, so it cycles more often, and the tank is rusting from inside. Open the drain.`);}
    if(c.dem>(S.r?S.r.q:30)+1&&S.P<140){cls='warn';n.push('Air use is more than the pump can supply: pressure keeps dropping.');}}
  else if(!S.on)n.push('Off. Switch on, then set the air use.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui);
select(1,false);
})();
