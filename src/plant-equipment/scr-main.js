const G=2.0;
//@COMMON
const AIR='#BFD9EE',OIL='#D9A43A',ROT='#C8D0D7';
initSvg([[-34,-12,-13],[34,-12,-13],[34,10,-13],[-34,10,-13]]);
CO={L:-88,R:88,top:-62,bot:62,gap:16};
const S={run:false,cm:'lu',V:32,P:92,loaded:false,f:0,qc:0,kw:0,kwu:0,T:70,trip:'',ph:0,t:0,tr:{P:[],K:[],Q:[]},trT:0,water:0,slug:0,sleep:false};
const cfg=()=>({dem:+$('dem').value,flt:$('flt').checked,cool:$('cool').checked,tv:$('tv').checked,sep:$('sep').checked,oil:$('oil').checked,drn:$('drn').checked});
PARTS=[
{n:1,name:'Inlet filter',c:'#E8D9A8',a:()=>[-8,-3,13],does:'Stops dust reaching the rotors and the oil.',fails:'Clogs: the machine breathes less air, so output falls while power stays about the same.',tip:'Watch the restriction indicator; change at the red mark.',spec:'Paper element, 99% at 3 µm.'},
{n:2,name:'Inlet valve',c:'#8E99A4',a:()=>[-5.5,0,7.6],does:'Opens to load the compressor, closes to unload it, or throttles in modulation.',fails:'Sticks shut: no output. Sticks open: won\'t unload and blows the safety valve.',tip:'Check it moves freely and the solenoid clicks on load/unload.',spec:'—'},
{n:3,name:'Male rotor',c:ROT,a:()=>[-2,0,4.2],does:'Four convex lobes; usually driven by the motor.',fails:'Bearing wear lets the rotors touch the housing.',tip:'Rising vibration and temperature point to airend bearings.',spec:'4 lobes.'},
{n:4,name:'Female rotor',c:'#B9C1C9',a:()=>[-4,0,-5.6],does:'Six concave flutes, driven by the male rotor through the oil film.',fails:'—',tip:'—',spec:'6 flutes.'},
{n:5,name:'Airend casing',c:'#A3ADB7',a:()=>[5,0,-6.4],does:'Holds the rotors with tight clearances; ports set the built-in pressure ratio.',fails:'—',tip:'Airends are usually exchanged, not rebuilt in the field.',spec:'—'},
{n:6,name:'Motor',c:'#4E7DB0',a:()=>[-22,-3,6.5],does:'Drives the airend through a coupling or belts.',fails:'Overloads if discharge pressure or separator drop is high.',tip:'Check amps at full load against the nameplate.',spec:'25 hp, 1,800 rpm.'},
{n:7,name:'Coupling',c:'#5B6670',a:()=>[-13.5,0,4.2],does:'Joins motor and male rotor.',fails:'See pages 08 and 09.',tip:'—',spec:'—'},
{n:8,name:'Separator tank and oil sump',c:OIL,a:()=>[12.2,0,-8],does:'The oil-air mix spins and drops most of the oil into the sump; the sump pressure pushes oil round the circuit.',fails:'Overfilled: oil carries over into the air.',tip:'Check the oil level with the machine stopped and blown down.',spec:'ASME pressure vessel.'},
{n:9,name:'Separator element',c:'#EDEBE4',a:()=>[16,0,5.5],does:'Coalescing filter that catches the fine oil mist.',fails:'Clogs (high pressure drop, more power) or ruptures (oil in the air).',tip:'Change at about 10 psi drop; check the scavenge line sight glass.',spec:'1–3 ppm carryover.'},
{n:10,name:'Minimum pressure / check valve',c:'#8E99A4',a:()=>[16,0,12],does:'Holds about 65 psi in the sump at start-up and stops plant air flowing back.',fails:'Stuck: no air to the plant, or back-flow on unload.',tip:'—',spec:'—'},
{n:11,name:'Oil cooler and aftercooler',c:'#7FA9CC',a:()=>[30,-6,4],does:'Fan-cooled radiator: one core cools the oil, the other cools the compressed air.',fails:'Dust-fouled fins: high temperature trips.',tip:'Blow out from the clean side; check for oil film holding dust.',spec:'Approach about 15 °F.'},
{n:12,name:'Thermostatic valve',c:'#C9A227',a:()=>[9,3,-9],does:'Sends oil round the cooler only when it\'s warm, keeping the airend above the dew point.',fails:'Stuck open: runs cold, water in the oil. Stuck closed: overheats.',tip:'Element is usually 160–185 °F.',spec:'—'},
{n:13,name:'Oil filter',c:'#5D8BBB',a:()=>[4,4,-5],does:'Cleans the oil before it goes back to the rotors and bearings.',fails:'Clogged: oil bypasses unfiltered, bearings wear.',tip:'Change with every oil change.',spec:'10 µm spin-on.'},
{n:14,name:'Moisture separator and drain',c:'#3E86C9',a:()=>[28,4,-1],does:'Catches the water condensed in the aftercooler and dumps it.',fails:'Drain stuck shut: slugs of water to the dryer and plant.',tip:'Use zero-loss level drains rather than timer drains.',spec:'—'},
{n:15,name:'Controller',c:'#2F9E5B',a:()=>[-28,-2,12],does:'Starts, loads, unloads, trips and logs the machine.',fails:'—',tip:'Look at the load hours vs run hours: lots of unloaded hours = wasted energy.',spec:'—'}];
wireUI();legend();
seg('data-cm',v=>{S.cm=v;S.tr={P:[],K:[],Q:[]};});
seg('data-rv',v=>{S.V=+v;});
$('bRun').addEventListener('click',()=>{if(S.run){S.run=false;}else{S.run=true;S.trip='';S.sleep=false;}btn();});
function btn(){$('bRun').textContent=S.run?'Stop compressor':(S.trip?'Reset and start':'Start compressor');}
// ---------- model ----------
function step(dt){const c=cfg();const sdt=dt*3;S.t+=sdt;
  const Qmax=100*(c.flt?0.82:1);const fullkw=18.5*(1+(Math.max(65,S.P)-100)*0.005)*(c.sep?1.06:1);
  let qc=0,kw=0,f=0;
  if(S.run){if(S.cm==='lu'){if(S.P<100)S.loaded=true;if(S.P>110)S.loaded=false;f=S.loaded?1:0;qc=Qmax*f;S.kwu=S.loaded?fullkw:Math.max(0.3*fullkw,S.kwu-fullkw*0.12*sdt);kw=S.loaded?fullkw:S.kwu;S.spin=1;}
    else if(S.cm==='mod'){f=S.P<100?1:Math.max(0,(110-S.P)/10);S.loaded=f>0;qc=Qmax*f;kw=fullkw*(0.7+0.3*f);S.spin=1;}
    else{if(S.sleep&&S.P<100)S.sleep=false;if(!S.sleep){S.f=Math.max(0.3,Math.min(1,S.f+(105-S.P)*0.06*sdt));if(S.f<=0.31&&S.P>110)S.sleep=true;}
      f=S.sleep?0:S.f;S.loaded=!S.sleep;qc=Qmax*f;kw=S.sleep?0:fullkw*(0.06+0.94*f)*1.03;S.spin=f;}}
  else{S.spin=Math.max(0,(S.spin||0)-sdt);S.loaded=false;}
  S.qc=qc;S.kw=kw;S.f=S.cm==='vfd'?S.f:f;
  const Qd=c.dem*(1+0.08*Math.sin(S.t*0.7)+0.05*Math.sin(S.t*2.3))*Math.sqrt(Math.max(0,S.P+14.7)/114.7);S.Qd=Qd;
  S.P=Math.max(0,S.P+(qc-Qd)/60*14.7/(S.V+8)*sdt*2.5);
  // temperature
  const ld=S.run?(S.loaded?Math.max(0.3,f):0.15):0;let Tt=70;
  if(S.run){Tt=c.tv?150+12*ld:175+15*ld+(c.cool?55*ld+10:0)+(c.oil?45*ld:0)+(c.sep?4:0);}
  S.T+=(Tt-S.T)*Math.min(1,sdt*0.08);
  if(S.T>235&&S.run){S.run=false;S.trip='temp';btn();}
  if(S.run&&c.tv&&S.T<170)S.water=Math.min(1,S.water+sdt*0.01);
  if(S.run&&c.drn)S.slug=Math.min(1,S.slug+qc*sdt*0.00025);else if(!c.drn)S.slug=Math.max(0,S.slug-sdt*0.05);
  if(!RM)S.ph+=(S.spin||0)*sdt*1.6;
  if(S.t-S.trT>0.5){S.trT=S.t;for(const [k,v] of [['P',S.P],['K',S.kw],['Q',S.qc]]){S.tr[k].push(v);if(S.tr[k].length>120)S.tr[k].shift();}}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const x0=50,x1=500;
  const y0=14,y1=118,YP=p=>y1-Math.min(130,Math.max(0,p))/130*(y1-y0);
  for(const p of [0,50,100])g+=`<text x="${x0-4}" y="${YP(p)+3}" text-anchor="end">${p}</text>`;
  const sets=S.cm==='vfd'?[[105,'setpoint']]:[[100,'load'],[110,'unload']];
  for(const [p,l] of sets)g+=`<line x1="${x0}" y1="${YP(p)}" x2="${x1}" y2="${YP(p)}" stroke="#C9A227" stroke-dasharray="3 3"/><text x="${x1+4}" y="${YP(p)+3}" fill="#9C7C17">${l} ${p}</text>`;
  g=trend(g,S.tr.P,x0,x1,y0,y1,0,130,'#3E86C9',2);g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end">psi</text>`;
  const k0=146,k1=230,YK=k=>k1-Math.min(25,k)/25*(k1-k0);
  for(const k of [0,10,20])g+=`<text x="${x0-4}" y="${YK(k)+3}" text-anchor="end">${k}</text>`;
  g=trend(g,S.tr.K,x0,x1,k0,k1,0,25,'#E0533A',2);g+=`<text x="${x0-4}" y="${k0-4}" text-anchor="end">kW</text>`;
  const ak=S.tr.K.reduce((a,b)=>a+b,0)/Math.max(1,S.tr.K.length),aq=S.tr.Q.reduce((a,b)=>a+b,0)/Math.max(1,S.tr.Q.length);
  g+=`<text x="${x0}" y="${k1+18}">last minute: average ${ak.toFixed(1)} kW for ${aq.toFixed(0)} cfm = ${aq>2?(ak/aq*100).toFixed(1)+' kW/100 cfm':'—'}</text>`;
  $('chart').innerHTML=g+'</g>';S.spec=aq>2?ak/aq*100:0;}
// ---------- drawing ----------
function lobes(x0,x1,zc,r,pitch,w,sh,ph,col,grad){let s='';const span=x1-x0;
  for(let i=0;i<8;i++){const xs=((i*pitch+ph)%span+span)%span+x0-pitch;const pts=[[xs,zc-r],[xs+w,zc-r],[xs+w+sh,zc+r],[xs+sh,zc+r]];
    const cl=pts.map(p=>[Math.max(x0,Math.min(x1,p[0])),p[1]]);if(cl.every(p=>p[0]===x0)||cl.every(p=>p[0]===x1))continue;s+=polyS(Y0(cl),`fill="${col}" stroke="#7E8893" stroke-width=".3"`);}return s;}
function draw(){const c=cfg();let g='';const pc=p=>lerpC('#E3EFF8','#5D8BBB',p/130);const oilC=S.water>0.3?lerpC(OIL,'#E9E2CF',S.water):OIL;
  // skid
  g+=boxS(-32,32,-10,8,-13,-11.5,STEEL3);
  // controller
  g+=part(15,boxS(-31,-25,-3,-1,0,13,GREEN3)+boxS(-30.6,-29.4,-2.4,-1.6,-11.5,0,DARK3)+tYp(-28,-0.9,10.5,Math.round(S.P)+' psi',1.6,'#fff')+tYp(-28,-0.9,8.6,S.trip?'TRIP':S.run?(S.loaded?'LOADED':(S.sleep?'SLEEP':'UNLOADED')):'STOP',1.4,S.trip?'#FFD24A':'#E9FFF0')+tYp(-28,-0.9,6.8,Math.round(S.T)+'°F',1.4,'#fff'));
  // cooler (back right)
  g+=part(11,boxS(22,31,-10,-3,-10,10,['#9BB4CB','#5D7E9E','#7896B3'])+(()=>{let s='';for(let x=23;x<30.6;x+=0.8)s+=`<path d="${path3([[x,-3,-9.5],[x,-3,9.5]])}" stroke="#4F6F8E" stroke-width=".35"/>`;return s;})()+`<path d="${path3([[22,-3,0],[31,-3,0]])}" stroke="#2a2f35" stroke-width=".6"/>`+tYp(26.5,-2.9,5,'AIR',1.6,'#fff')+tYp(26.5,-2.9,-5,'OIL',1.6,'#fff')+polyS(arc(a=>[31,-6.5+3*Math.cos(a),0+3*Math.sin(a)],0,360,24),`fill="#5D7E9E" ${ES}`)+(()=>{let s='';for(let k=0;k<3;k++){const a=S.ph*3+k*2.09;s+=`<path d="${path3([[31.05,-6.5,0],[31.05,-6.5+2.6*Math.cos(a),2.6*Math.sin(a)]])}" stroke="#DDE6EE" stroke-width="1.2"/>`;}return s;})()+(c.cool?tYp(26.5,-2.9,0.8,'DUST',1.4,'#8B6B3E'):''));
  // motor
  g+=part(6,boxS(-29,-17,-4,4,-11.5,-3,BLUE3)+polyS(xCyl(-30,-15,0,2,5),`fill="#4E7DB0" ${ES}`)+polyS(xEnd(-15,0,2,5),`fill="#6E9BC9" ${ES}`)+tYp(-22.5,4.9*0.7,6.5,S.spin>0.05?Math.round(1780*(S.cm==='vfd'?S.spin:1))+' rpm':'',1.5,'#fff'));
  g+=part(7,polyS(xCyl(-15,-12,0,2,2),`fill="#5B6670" ${ES}`));
  // airend back + section
  g+=part(5,boxS(-12,6,-6,0,-7,5.5,STEEL3)+cutY(-12,6,-7,5.5));
  // compression gradient in rotor bores
  const Pd=Math.max(15,S.P+(c.sep?12:2)),act=S.spin>0.05;
  for(const [zc,r] of [[2,2.4],[-3.2,2.8]]){for(let i=0;i<8;i++){const xa=-10+i*1.75,xb=xa+1.76,p=act&&S.loaded?Pd*Math.pow(i/7,1.5):(act?8:0);g+=part(zc>0?3:4,rY(xa,xb,zc-r,zc+r,`fill="${lerpC(pc(p),oilC,0.25)}"`));}}
  g+=part(3,lobes(-10,4,2,2.4,3.5,1.4,1.2,S.ph*2.2,'#9AA4AE'));
  g+=part(4,lobes(-10,4,-3.2,2.8,5.25,1.6,-1.6,-S.ph*1.47,'#7E8893'));
  g+=part(3,rY(-12,-10,1.2,2.8,`fill="#7E8893" ${ES}`)+rY(4,6,1.2,2.8,`fill="#7E8893" ${ES}`))+part(4,rY(-12,-10,-4,-2.4,`fill="#7E8893" ${ES}`)+rY(4,6,-4,-2.4,`fill="#7E8893" ${ES}`));
  // inlet valve + filter
  const op=S.run?(S.cm==='mod'?S.f:(S.loaded?1:0)):0;
  g+=part(2,rY(-9.6,-6,4.4,5.5,`fill="${pc(act?5:0)}"`)+boxS(-10.5,-5.5,-3,3,5.5,9.5,DARK3)+rY(-9.6,-6.4,5.5,9.5,`fill="#E3EFF8"`)+rY(-9.6,-6.4,7.1+0.9*op,7.9-0.9*op,`fill="#3A3F45"`)+tYp(-8,0.1,9.9,op>0.5?'OPEN':op>0.05?'THROTTLED':'CLOSED',1.3,'currentColor'));
  g+=part(1,polyS(zCyl(-8,-1,3,9.5,14.5),`fill="${c.flt?'#B9A36E':'#E8D9A8'}" ${ES}`)+polyS(zEnd(-8,-1,14.5,3),`fill="#8E99A4" ${ES}`));
  // discharge to separator
  const ac=pc(Pd);
  g+=part(8,pipe([[4,0,-7],[4,0,-9.4],[9,0,-9.4],[9,0,-2.5],[11.5,0,-2.5]],lerpC(ac,oilC,0.4),2));
  // separator tank section
  const lvl=c.oil?-8.2:-6;
  g+=part(8,polyS(zH(16,4.5,-10,7),`fill="${C.steel}" ${ES}`)+rY(11.5,20.5,-10,lvl,`fill="${oilC}"`)+rY(11.5,20.5,lvl,7,`fill="${pc(Pd)}"`)+cutY(11,11.5,-10.5,7)+cutY(20.5,21,-10.5,7)+cutY(11,21,-11,-10)+(S.run&&act?polyS(circ(13+((S.t*2)%1)*3,-3,0.3,6),`fill="${OIL}"`):''));
  g+=part(9,rY(13.5,18.5,0,6.6,`fill="${c.sep?'#B8B19C':'#EDEBE4'}" ${ES}`)+(()=>{let s='';for(let x=14;x<18.5;x+=0.5)s+=`<path d="${path3([[x,0,0.2],[x,0,6.4]])}" stroke="#A3ADB7" stroke-width=".3"/>`;return s;})());
  g+=part(8,cutY(10.6,21.4,7,8));
  // MPV and air line to cooler
  const mo=S.P>0&&S.run&&S.loaded;
  g+=part(10,pipe([[16,0,8],[16,0,10.2]],pc(Pd),1.6)+boxS(15,17,-1,1,10.2,12.4,DARK3));
  g+=part(11,pipe([[16,0,12.4],[16,0,13.5],[26,0,13.5],[26,-6.5,13.5],[26,-6.5,10]],pc(S.P),1.6)+(mo?flow([[16,0,13.5],[26,0,13.5],[26,-6.5,13.5]],'#fff',1,S.ph*6):''));
  // moisture separator & drain & outlet
  g+=part(14,pipe([[30,-3,6],[30,4,6],[28,4,6],[28,4,1]],pc(S.P),1.6)+polyS(zCyl(28,4,1.6,-9,1),`fill="#7FA9CC" ${ES}`)+polyS(zEnd(28,4,1,1.6),`fill="#9BC2E3" ${ES}`)+pipe([[28,4,-9],[28,4,-11]],'#3A3F45',1)+(S.run&&!c.drn&&Math.sin(S.t*1.3)>0.85?polyS(circ(28,-11.6,0.4,8).map(p=>[p[0],4,p[2]]),`fill="#3E86C9"`):''));
  g+=pipe([[29.6,4,-1],[34,4,-1]],pc(S.P),1.6)+tYp(33,4.1,0.2,'TO RECEIVER',1.3,'currentColor','end');
  // oil circuit
  const hot=S.T>(c.tv?999:175);
  g+=part(12,pipe([[16,1,-10.5],[16,3,-10.5],[9,3,-10.5]],oilC,1.4)+boxS(8,10,2,4,-11.4,-9.2,YEL3));
  g+=part(11,pipe([[9,3,-9.2],[9,3,-8],[24,-3,-8]],hot?oilC:'#D5DADF',1.4));
  g+=part(13,pipe([[24,-3,-4],[4,4,-4]],hot?oilC:'#D5DADF',1.4)+pipe([[8,3,-10.3],[4,4,-10.3],[4,4,-8]],!hot?oilC:'#D5DADF',1.4)+polyS(zCyl(4,4,1.2,-8,-4.5),`fill="#5D8BBB" ${ES}`)+polyS(zEnd(4,4,-4.5,1.2),`fill="#6E9BC9" ${ES}`));
  g+=part(13,pipe([[4,4,-4.5],[4,4,6.4],[0,0,6.4],[0,0,5.5]],oilC,1.2));
  if(S.trip)g+=tYp(-12,0.1,-14.6,'HIGH TEMPERATURE TRIP',2,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg();$('demV').textContent=c.dem+' cfm';
  $('roP').textContent=S.P.toFixed(0)+' psi';$('roQ').textContent=S.qc.toFixed(0)+' · '+(S.Qd||0).toFixed(0)+' cfm';$('roT').textContent=Math.round(S.T)+' °F';$('roK').textContent=S.kw.toFixed(1)+' kW · '+(S.spec?S.spec.toFixed(1):'—');
  const n=[];let cls='ok';
  if(S.trip){cls='warn';n.push(`Tripped on high discharge temperature (over 235 °F). ${c.cool?'The cooler fins are packed with dust: clean them.':c.oil?'Oil level is low: top up with the right oil.':''} The plant pressure is falling.`);}
  if(S.run){
    if(c.dem>(c.flt?82:100)&&S.P<95){cls='warn';n.push(`Demand (${c.dem} cfm) is more than the compressor can make (${c.flt?82:100} cfm): pressure keeps falling. Fix leaks or add a compressor.`);}
    if(c.flt){cls='warn';n.push('Inlet filter clogged: the airend breathes thinner air, so output drops about 18% for nearly the same power.');}
    if(c.cool&&!S.trip){cls='warn';n.push(`Cooler fouled: discharge ${Math.round(S.T)} °F and climbing with load. It trips at 235 °F.`);}
    if(c.oil&&!S.trip){cls='warn';n.push('Low oil: less heat carried away and less sealing; temperature rises.');}
    if(c.tv){cls='warn';n.push(`Thermostatic valve stuck open: discharge only ${Math.round(S.T)} °F, below the dew point. Water is condensing in the oil (${Math.round(S.water*100)}% milky): sludge and bearing damage follow.`);}
    if(c.sep){cls='warn';n.push('Separator element clogged: about 12 psi extra drop, so the airend works harder for the same line pressure: about 6% more power.');}
    if(c.drn&&S.slug>0.3){cls='warn';n.push('Condensate drain stuck: water is building up and slugging through to the dryer and plant.');}
    if(S.cm==='lu'&&S.V<10&&S.loaded!==undefined){const ld=S.tr.Q.filter(q=>q>1).length/Math.max(1,S.tr.Q.length);if(S.tr.Q.length>30)n.push(`Small receiver: the compressor is cycling between load and unload every few seconds. Loaded ${Math.round(ld*100)}% of the time; unloaded power is wasted.`);}
    if(S.cm==='mod')n.push('Modulation: the inlet valve throttles, but power only falls to about 70% at zero output. Poor part-load efficiency.');
    if(S.cm==='vfd')n.push(S.sleep?'VFD: demand is below minimum speed, so it has stopped (sleep) until pressure drops to 100 psi.':`VFD at ${Math.round(S.f*100)}% speed holding 105 psi; power follows demand.`);
    if(n.length<=1&&cls==='ok'&&S.cm==='lu')n.push(`Load/unload: ${S.loaded?'loaded, making 100 cfm':'unloaded, running at about 30% power and making no air'}.`);}
  else if(!S.trip)n.push('Stopped. Press Start compressor, then change the demand.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui);
select(1,false);
})();
