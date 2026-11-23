const G=3.0;
//@COMMON
const PRS='#E0533A',RET='#3E86C9';
initSvg([[-22,-12,-13],[22,-12,-13],[22,6,-13],[-22,6,-13]]);
CO={L:-76,R:96,top:-58,bot:58,gap:15};
const S={run:false,pt:'gear',T:90,t:0,ph:0,dmg:0,fdp:3,tr:[],trT:0,rpm:0};
const cfg=()=>({qd:+$('qd').value,pl:+$('pl').value,pr:+$('pr').value,sc:$('sc').checked,lo:$('lo').checked,cf:$('cf').checked,dr:$('dr').checked,wa:$('wa').checked});
const oilC=()=>{const c=cfg();let b=lerpC('#F2D27A','#B5651D',Math.max(0,(S.T-90)/110));if(c.wa)b=lerpC(b,'#EFE8D8',0.6);if(S.r&&S.r.aer)b=lerpC(b,'#FFFFFF',0.35);return b;};
PARTS=[
{n:1,name:'Reservoir',c:'#A3ADB7',a:()=>[-14,0,-3.4],does:'Stores the oil and lets air, water and dirt settle out.',fails:'Low level: the pump sucks air.',tip:'Keep the lid sealed; breathe only through the breather.',spec:'60 gal.'},
{n:2,name:'Baffle',c:'#7E8893',a:()=>[-3,0,-6],does:'Makes the oil take the long way from return to suction so it can de-aerate and cool.',fails:'—',tip:'—',spec:'—'},
{n:3,name:'Suction strainer',c:'#C8D0D7',a:()=>[-11,0,-10.4],does:'Coarse 100-mesh screen on the pump inlet.',fails:'Clogged: inlet vacuum, cavitation, pump destroyed.',tip:'Clean it at every oil change; or use a flooded inlet with no strainer.',spec:'149 µm.'},
{n:4,name:'Electric motor',c:'#4E7DB0',a:()=>[-12,-3,4.6],does:'Drives the pump.',fails:'—',tip:'Sized for the maximum pressure × flow.',spec:'40 hp, 1,800 rpm.'},
{n:5,name:'Bell housing and coupling',c:'#8E99A4',a:()=>[-4.6,-2,2.6],does:'Aligns the pump to the motor and encloses the coupling.',fails:'Worn spider: knocking.',tip:'—',spec:'—'},
{n:6,name:()=>S.pt==='gear'?'Gear pump':'Axial piston pump',c:'#A3ADB7',a:()=>[0,0,0.4],does:()=>S.pt==='gear'?'Fixed displacement: 20 gpm whenever it turns.':'Pistons in a rotating block stroke against a tilting swashplate; the angle sets the flow.',fails:'Worn: internal leakage, heat, slow actuators.',tip:'Measure case drain flow (piston pumps) to judge wear.',spec:'20 gpm max.'},
{n:7,name:()=>S.pt==='gear'?'Pump outlet':'Compensator',c:'#C9A227',a:()=>[1,0,3.6],does:()=>S.pt==='gear'?'High-pressure outlet port.':'Spool that de-strokes the swashplate when pressure reaches its setting, so flow only goes where it\'s needed.',fails:'Set above the relief: relief dumps all the time.',tip:'Set the compensator 200–300 psi below the relief.',spec:'—'},
{n:8,name:'Relief valve',c:'#E0533A',a:()=>[8.4,0,4.6],does:'Limits system pressure by dumping oil to tank.',fails:'Set too low: everything goes over it as heat. Leaking: slow, hot.',tip:'A relief tank line too hot to touch means it\'s passing oil.',spec:'Cartridge, 3,000 psi max.'},
{n:9,name:'Pressure filter',c:'#5D8BBB',a:()=>[4,-2,6.8],does:'Fine filter protecting valves from pump wear debris.',fails:'—',tip:'Non-bypass type in front of servo valves.',spec:'10 µm, β ≥ 200.'},
{n:10,name:'Manifold and gauge',c:'#8E99A4',a:()=>[8.4,0,1],does:'Block with the relief and the outlet ports; gauge shows system pressure.',fails:'—',tip:'Use a gauge isolator so the gauge lives longer.',spec:'—'},
{n:11,name:'Return filter',c:'#5D8BBB',a:()=>[12,-1,0.8],does:'Cleans all oil returning from the system, with a clog indicator and bypass valve.',fails:'Clogged: bypass opens and dirty oil goes straight back.',tip:'Change on the indicator (it may read high on cold start).',spec:'10 µm, 25 psi bypass.'},
{n:12,name:'Air-oil cooler',c:'#7FA9CC',a:()=>[16,-6,3.6],does:'Fan-cooled radiator on the return line.',fails:'Dirty fins or dead fan: oil overheats.',tip:'Thermostatic fan control keeps oil warm in winter.',spec:'Removes ~8 hp at 40 °F ΔT.'},
{n:13,name:'Breather / filler',c:'#5B6670',a:()=>[-8,-3,-1.2],does:'Lets air in and out as the level changes, through a filter (desiccant in wet places).',fails:'Missing: dust and water get in.',tip:'Fill through a filter cart, not the breather.',spec:'3 µm.'},
{n:14,name:'Level / temperature gauge',c:'#F4F1EA',a:()=>[10,-4,-6],does:'Sight glass with a thermometer on the tank end.',fails:'—',tip:'Log oil temperature every shift.',spec:'—'}];
wireUI();legend();
seg('data-pt',v=>{S.pt=v;legend();showDetail();});
$('bRun').addEventListener('click',()=>{S.run=!S.run;$('bRun').textContent=S.run?'Stop pump':'Start pump';});
$('bCold').addEventListener('click',()=>{S.T=35;});
// ---------- model ----------
function solve(c){const r={};const visc=Math.exp(-(S.T-100)/45);r.visc=visc;
  const n=S.rpm/1800;const slip=0.6*(c.pl/2000)/Math.max(0.3,visc)*0.7+(S.dmg*3);
  // inlet vacuum
  let vac=(c.sc?14:2)*n*Math.pow(visc,0.6);if(S.T<50)vac+=4*n;r.vac=vac;r.cav=vac>6&&n>0.5;r.aer=c.lo&&n>0.5;
  const Qth=20*n*(r.cav?0.75:1)*(r.aer?0.85:1);
  if(S.pt==='gear'){const Q=Math.max(0,Qth-slip);r.Qp=Q;
    if(c.pr<c.pl){r.P=c.pr;r.Qs=0;r.Qr=Q;}else if(c.qd<Q){r.P=c.pr;r.Qs=c.qd;r.Qr=Q-c.qd;}else{r.P=c.pl;r.Qs=Q;r.Qr=0;}
    r.hin=n>0?(Q+slip)*r.P/1714/0.85+0.5:0;}
  else{const Pc=c.pr-200;const Qmax=Math.max(0,Qth-slip);
    if(Pc<c.pl){r.P=Pc;r.Qs=0;r.Qp=slip;}else if(c.qd<Qmax){r.P=Pc;r.Qs=c.qd;r.Qp=c.qd+slip;}else{r.P=c.pl;r.Qs=Qmax;r.Qp=Qmax+slip;}
    r.Qr=0;r.hin=n>0?(r.Qp+0.6)*r.P/1714/0.88+0.6:0;r.swash=Math.min(1,r.Qp/20);}
  r.huse=r.Qs*c.pl/1714*(c.pr>=c.pl?1:0);r.hthr=r.Qs*Math.max(0,r.P-c.pl)/1714;r.hrel=r.Qr*r.P/1714;r.hloss=Math.max(0,r.hin-r.huse-r.hthr-r.hrel);
  r.heat=r.hin-r.huse;return r;}
function step(dt){const c=cfg();const sdt=dt*3;S.t+=sdt;S.rpm+=Math.max(-dt*2400,Math.min(dt*2400,(S.run?1800:0)-S.rpm));
  const r=solve(c);S.r=r;
  const cool=(c.cf?0.35:1)*8*Math.max(0,S.T-75)/40;const tank=0.8*Math.max(0,S.T-75)/40;
  S.T+=(r.heat-cool-tank)*0.12*sdt*(S.T<200?1:0.2);
  if(r.cav)S.dmg=Math.min(1,S.dmg+sdt*0.004);
  if(c.dr)S.fdp=Math.min(30,S.fdp+sdt*0.6);else S.fdp=3;S.bypass=S.fdp>25||(S.T<50&&S.rpm>100);
  if(!RM)S.ph+=dt*S.rpm/1800;
  if(S.t-S.trT>0.5){S.trT=S.t;S.tr.push(S.T);if(S.tr.length>120)S.tr.shift();}}
// ---------- chart ----------
function chart(){const r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=520,W=x1-x0,sc2=h=>h/45*W;let x=x0;g+=`<text x="${x0}" y="14" font-weight="700">Where the motor's ${r.hin.toFixed(1)} hp goes</text>`;
  for(const [v,col,l] of [[r.huse,'#2F9E5B','useful'],[r.hthr,'#C9A227','throttling'],[r.hrel,PRS,'over relief'],[r.hloss,'#8E6FC1','pump/motor']]){if(v<=0.05)continue;g+=`<rect x="${x}" y="22" width="${sc2(v)}" height="26" fill="${col}" opacity=".85"/>`;if(sc2(v)>50)g+=`<text x="${x+sc2(v)/2}" y="39" text-anchor="middle" fill="#fff">${l} ${v.toFixed(1)}</text>`;x+=sc2(v);}
  g+=`<text x="${x0}" y="64">heat into the oil: ${r.heat.toFixed(1)} hp (${Math.round(r.heat*2545).toLocaleString()} Btu/h)</text>`;
  const t0=96,t1=200,Y=t=>t1-(Math.min(220,Math.max(30,t))-30)/190*(t1-t0);
  for(const [t,l,col] of [[140,'140 °F','#C9A227'],[180,'180 °F damage','#B4235A']])g+=`<line x1="${x0}" y1="${Y(t)}" x2="${x1}" y2="${Y(t)}" stroke="${col}" stroke-dasharray="3 3"/><text x="${x1+4}" y="${Y(t)+3}" fill="${col}">${l}</text>`;
  g=trend(g,S.tr,x0,x1,t0,t1,30,220,'#E08A2A',2);g+=`<text x="${x0}" y="${t0-6}" fill="#B06A1A">oil temperature</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg(),r=S.r;if(!r)return;let g='';const oc=oilC(),on=S.rpm>50;const lvl=c.lo?-8.6:-4;
  // reservoir
  g+=part(1,boxS(-18,12,-9,0,-12,-2.2,STEEL3)+rY(-17.5,11.5,-11.5,lvl,`fill="${oc}"`)+cutY(-18,12,-12,-11.5)+cutY(-18,-17.5,-11.5,-2.2)+cutY(11.5,12,-11.5,-2.2)+cutY(-18,12,-2.2,-1.6)+(r.aer?(()=>{let s='';for(let k=0;k<8;k++)s+=polyS(circ(-14+k*1.8,lvl-0.4-((S.t*0.6+k*0.2)%1)*1.2,0.25,6),`fill="#FFFFFF"`);return s;})():''));
  g+=part(2,rY(-3.2,-2.8,-11.5,lvl+1,`fill="#7E8893" ${ES}`));
  g+=part(14,boxS(12,12.4,-5,-3,-10,-3,DARK3)+polyS([[12.42,-4.6,-9.5],[12.42,-3.4,-9.5],[12.42,-3.4,-3.5],[12.42,-4.6,-3.5]],`fill="#F3F7FB" ${ES}`)+polyS([[12.43,-4.5,-9.4],[12.43,-3.5,-9.4],[12.43,-3.5,Math.min(-3.6,lvl)],[12.43,-4.5,Math.min(-3.6,lvl)]],`fill="${oc}"`)+tXp(12.5,-4,-2.3,Math.round(S.T)+'°F',1.3,S.T>160?'#B4235A':'currentColor'));
  g+=part(13,polyS(zCyl(-8,-3,0.9,-1.6,0.6),`fill="#5B6670" ${ES}`)+polyS(zEnd(-8,-3,0.6,0.9),`fill="#8E99A4" ${ES}`));
  // suction line + strainer
  g+=part(3,pipe([[-1,0,-1.6],[-1,0,-7],[-9,0,-7],[-9,0,-9.4]],oc,1.6)+polyS(zCyl(-9,0,1.3,-11.2,-9.4),`fill="${c.sc?'#6B5B3E':'#C8D0D7'}" ${ES}`)+(r.cav?tYp(-9,0.1,-6,'VACUUM '+r.vac.toFixed(0)+' inHg',1.3,'#B4235A'):''));
  // motor, bell, pump
  g+=part(4,boxS(-17,-7,-4,2,-1.6,0.4,BLUE3)+polyS(xCyl(-17,-7,-1,3.4,3),`fill="#4E7DB0" ${ES}`)+polyS(xEnd(-7,-1,3.4,3),`fill="#6E9BC9" ${ES}`)+tYp(-12,1.95,3,on?Math.round(S.rpm)+' rpm':'OFF',1.4,'#fff'));
  g+=part(5,polyS(xCyl(-7,-3,-1,3.4,2.2),`fill="#8E99A4" ${ES}`)+polyS(xEnd(-3,-1,3.4,2.2),`fill="#A3ADB7" ${ES}`));
  // pump section
  g+=part(6,boxS(-3,3,-4,0,-1.6,6.2,STEEL3)+cutY(-3,3,-1.6,6.2));
  if(S.pt==='gear'){for(const [cz,dir] of [[3.6,1],[0.8,-1]]){g+=part(6,polyS(circ(0,cz,1.35,20),`fill="#C8D0D7" ${ES}`)+(()=>{let s='';for(let k=0;k<8;k++){const a=dir*S.ph*8+k*Math.PI/4;s+=`<path d="${path3([[0,0,cz],[1.35*Math.cos(a),0,cz+1.35*Math.sin(a)]])}" stroke="#7E8893" stroke-width=".5"/>`;}return s;})());}
    g+=part(7,rY(1.4,3,1.6,2.8,`fill="${PRS}"`));}
  else{const ang=(r.swash||0)*18*D,cx=-2,cz=2.3,L=3;
    g+=part(6,`<path d="${path3([[cx-L*Math.sin(ang),0,cz-L*Math.cos(ang)],[cx+L*Math.sin(ang),0,cz+L*Math.cos(ang)]])}" stroke="#5B6670" stroke-width="2.6"/>`+rY(-0.8,2.4,-0.6,5.2,`fill="#B9C1C9" ${ES}`)+(()=>{let s='';for(let k=0;k<3;k++){const z=0.4+k*1.8,st=(r.swash||0)*1.2*Math.sin(S.ph*8+k*2.1);s+=rY(-1.6+st,1.4,z,z+0.9,`fill="#8E99A4" ${ES}`);}return s;})()+tYp(-2,0.1,-1.2,'SWASH '+Math.round((r.swash||0)*18)+'°',1.1,'#2a2f35'));
    g+=part(7,boxS(1,3.6,-1.8,0.4,6.2,7.6,YEL3)+tYp(2.3,0.45,6.6,'COMP',1.1,'#2a2f35'));}
  // pressure line, filter, manifold, relief
  const pc=on?lerpC(oc,PRS,Math.min(1,r.P/3000)):oc;
  g+=part(9,pipe([[3,0,3.6],[4,0,3.6],[4,-2,3.6],[4,-2,5]],pc,1.6)+polyS(zCyl(4,-2,1.1,5,8.4),`fill="#5D8BBB" ${ES}`)+polyS(zEnd(4,-2,8.4,1.1),`fill="#6E9BC9" ${ES}`)+pipe([[4,-2,8.4],[4,-2,9.2],[7,0,9.2],[7,0,3.4]],pc,1.6));
  g+=part(10,boxS(6,11,-2,0,-1.6,3.4,DARK3)+polyS(arc(a=>[8.4+1.2*Math.cos(a),0.1,1.2+1.2*Math.sin(a)],0,360,18),`fill="#F4F1EA" ${ES}`)+(()=>{const f=Math.min(1,r.P/3500),a=(225-270*f)*D;return `<path d="${path3([[8.4,0.15,1.2],[8.4+0.95*Math.cos(a),0.15,1.2+0.95*Math.sin(a)]])}" stroke="#B4235A" stroke-width=".8"/>`;})()+tYp(8.4,0.15,-0.4,Math.round(r.P)+' psi',1.2,'#2a2f35'));
  g+=part(8,boxS(7.8,9,-1.4,-0.2,3.4,6.4,RED3)+pipe([[9,-0.8,5],[10.4,-0.8,5],[10.4,-0.8,-1.6]],r.Qr>0.3?lerpC(oc,PRS,0.6):'#D5DADF',1)+(r.Qr>0.3?flow([[9,-0.8,5],[10.4,-0.8,5],[10.4,-0.8,-1.6]],'#fff',0.8,S.ph*12):''));
  // to system and return
  g+=pipe([[11,-1,2.4],[20,-1,2.4]],pc,1.6)+(r.Qs>0.2?flow([[11,-1,2.4],[20,-1,2.4]],'#fff',0.8,S.ph*10):'')+tYp(20,-0.9,3.4,'TO VALVES',1.2,'currentColor','end');
  g+=part(11,pipe([[20,1.6,0.4],[13.4,1.6,0.4]],RET,1.6)+polyS(zCyl(12,1.6,1.1,-1.6,1.6),`fill="#5D8BBB" ${ES}`)+boxS(11.4,12.6,2.6,3.2,1,1.6,S.fdp>25?RED3:GREEN3)+tYp(20,1.7,1.4,'FROM VALVES',1.2,'currentColor','end'));
  g+=part(12,pipe([[12,1.6,1.6],[12,1.6,3],[14,-4,3]],RET,1.4)+boxS(14,18,-8,-4,-1.6,8,['#9BB4CB','#5D7E9E','#7896B3'])+(()=>{let s='';for(let z=-1;z<7.8;z+=0.7)s+=`<path d="${path3([[14,-4,z],[18,-4,z]])}" stroke="#4F6F8E" stroke-width=".35"/>`;return s;})()+polyS(arc(a=>[18,-6+1.6*Math.cos(a),3.2+1.6*Math.sin(a)],0,360,18),`fill="#5D7E9E" ${ES}`)+(c.cf?tYp(16,-3.95,5.2,'FAN OFF',1.2,'#B4235A'):(()=>{let s='';if(on)for(let k=0;k<3;k++){const a=S.ph*20+k*2.09;s+=`<path d="${path3([[18.05,-6,3.2],[18.05,-6+1.4*Math.cos(a),3.2+1.4*Math.sin(a)]])}" stroke="#DDE6EE" stroke-width="1"/>`;}return s;})())+pipe([[16,-6,-1.6],[16,-6,-2.2],[10,-6,-2.2],[6,0,-2.2],[6,0,-9]],RET,1.4));
  if(r.cav)g+=tYp(0,0.1,8.4,'CAVITATING',1.6,'#B4235A');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg(),r=S.r;if(!r)return;$('qdV').textContent=c.qd+' gpm';$('plV').textContent=c.pl+' psi';$('prV').textContent=c.pr+' psi'+(S.pt==='pc'?' (comp. '+(c.pr-200)+')':'');
  $('roP').textContent=Math.round(r.P)+' psi';$('roQ').textContent=r.Qs.toFixed(1)+' · '+r.Qr.toFixed(1)+' gpm';$('roT').textContent=Math.round(S.T)+' °F';$('roH').textContent=r.hin.toFixed(1)+' · '+r.heat.toFixed(1)+' hp';
  const n=[];let cls='ok';const on=S.rpm>50;
  if(on){
    if(S.T<50){cls='warn';n.push(`Cold oil (${Math.round(S.T)} °F) is thick: the pump is starving and the return filter is bypassing. Warm it at low pressure before working it.`);}
    if(r.cav){cls='warn';n.push(`Cavitation: ${r.vac.toFixed(0)} in Hg vacuum at the inlet (limit about 5). The pump is screaming and eroding (wear ${Math.round(S.dmg*100)}%).`);}
    if(r.aer){cls='warn';n.push('Low oil level: the suction is pulling a vortex of air. Foamy oil, noisy pump, spongy actuators.');}
    if(c.pr<c.pl){cls='warn';n.push(`The relief is set below the ${c.pl} psi the load needs: nothing moves and all the flow goes over the relief as heat.`);}
    else if(r.Qr>1){cls='warn';n.push(`${r.Qr.toFixed(1)} gpm is going over the relief at ${Math.round(r.P)} psi: ${r.hrel.toFixed(1)} hp of pure heat. A pressure-compensated pump would only make the flow the actuators use.`);}
    if(r.hthr>3)n.push(`${r.hthr.toFixed(1)} hp is lost throttling from ${Math.round(r.P)} psi supply down to the ${c.pl} psi the load needs. Load sensing would cut this.`);
    if(S.T>160){cls='warn';n.push(`Oil at ${Math.round(S.T)} °F: viscosity is falling, leakage and wear rise, seals harden and the oil oxidises.`);}
    if(c.cf)n.push('Cooler fan off or core fouled: little heat being rejected.');
    if(S.fdp>25){cls='warn';n.push('Return filter clogged: its bypass is open, so dirty oil is circulating unfiltered.');}
    if(c.wa){cls='warn';n.push('Water in the oil: milky, rusting, poor lubrication. Find the source (cooler leak, condensation, washdown) and dry or change the oil.');}
    if(S.pt==='pc'&&r.Qs<c.qd-0.5&&c.pr>=c.pl&&!r.cav)n.push('Demand is more than the pump\'s maximum flow: actuators slow down.');
    if(!n.length)n.push(`${r.Qs.toFixed(1)} gpm to the actuators at ${Math.round(r.P)} psi. Useful work ${r.huse.toFixed(1)} hp of ${r.hin.toFixed(1)} hp in; oil steady at ${Math.round(S.T)} °F.`);}
  else n.push('Stopped. Start the pump.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
