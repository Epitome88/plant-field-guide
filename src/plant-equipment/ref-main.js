const G=3.0;
//@COMMON
initSvg(null);
CO={L:-90,R:90,top:-54,bot:54,gap:14.5};
const HOT='#E0533A',LIQ='#E08A2A',MIX='#9FC7E8',SUC='#3E86C9';
const S={t:0,r:null,ph:0};
const cfg=()=>({ta:+$('ta').value,tr:+$('tr').value,ch:+$('ch').value/100,sp:+$('sp').value,dc:$('dc').checked,cf:$('cf').checked,lo:$('lo').checked,bl:$('bl').checked,lb:$('lb').checked,rd:$('rd').checked,nc:$('nc').checked,cv:$('cv').checked});
const Psat=T=>Math.exp(13.5-4797/(T+460));const Tsat=Pa=>4797/(13.5-Math.log(Pa))-460;
const hf=T=>24.7+0.33*(T-40)+0.0017*Math.pow(Math.max(0,T-100),2),hg=T=>108.6+0.144*(T-40)-0.00035*Math.pow(Math.max(0,T-40),2)-0.0046*Math.pow(Math.max(0,T-150),2);
PARTS=[
{n:1,name:'Scroll compressor',c:'#4E7DB0',a:()=>[-1.5,1.6,3.2],does:'Two interleaved spirals: one orbits, squeezing pockets of vapour toward the centre discharge port. Cutaway window shows the scrolls.',fails:'Liquid floodback washes out oil; overheating from high superheat or high head; worn tips leak (low capacity).',tip:'Discharge line temperature over about 225 °F, 6 in from the compressor, means trouble for the oil.',spec:'3 ton, 230 V, about 15 A.'},
{n:2,name:'Condenser coil',c:'#B9C1C9',a:()=>[8,2,4.8],does:'Finned coil where hot gas gives its heat to outdoor air and condenses.',fails:'Dirt, cottonwood or grease on the fins: high head pressure, high amps, low capacity.',tip:'Clean from the inside out with low-pressure water and coil cleaner.',spec:'Condensing about 25 °F above outdoor air.'},
{n:3,name:'Condenser fan',c:'#5B6670',a:()=>[8,0,7.3],does:'Pulls outdoor air through the coil.',fails:'Failed motor or capacitor: head pressure climbs until the high-pressure switch trips.',tip:'Check the run capacitor first on a fan that hums but won\'t turn.',spec:'1/4 hp PSC motor.'},
{n:4,name:'Receiver',c:'#8E99A4',a:()=>[7.5,1.2,-0.6],does:'Stores liquid so the system works over a range of conditions.',fails:'Overcharge fills it and backs liquid into the condenser.',tip:'Liquid level in the receiver (if it has a glass) tells you about charge.',spec:'With fusible plug.'},
{n:5,name:'Filter-drier',c:'#C9A227',a:()=>[3.2,1.6,-0.9],does:'Desiccant core removes moisture and acid and screens out debris.',fails:'Plugs with debris or sludge after a burnout: acts like an expansion device.',tip:'Temperature drop across the drier over about 3 °F means it\'s restricted.',spec:'Liquid line, flare 3/8 in.'},
{n:6,name:'Sight glass',c:'#F2F0EA',a:()=>[0.4,1.6,-0.9],does:'Window in the liquid line; also shows moisture by colour.',fails:'Bubbles: flash gas from low charge or a restriction upstream.',tip:'A clear glass doesn\'t prove full charge on every system; check subcooling.',spec:'With moisture indicator.'},
{n:7,name:'Thermostatic expansion valve',c:'#C9A227',a:()=>[-9,1.6,6.6],does:'Meters liquid to hold a set superheat at the evaporator outlet, sensed by the bulb.',fails:'Bulb lost its charge (valve closes, starves the coil); bulb loose or uninsulated (overfeeds).',tip:'Clamp the bulb at 4 or 8 o\'clock on the suction line and insulate it.',spec:'3 ton R-134a, external equaliser.'},
{n:8,name:'Sensing bulb and equaliser',c:'#B08D1C',a:()=>[-7,1.6,3.6],does:'Bulb on the suction line pushes on the valve diaphragm; the equaliser line compensates for coil pressure drop.',fails:'Capillary kinked or broken; equaliser capped or plugged.',tip:'Never mount the bulb where it can trap liquid, or on the bottom of the pipe.',spec:'—'},
{n:9,name:'Evaporator coil',c:'#B9C1C9',a:()=>[-12,2,4.2],does:'Refrigerant boils in the tubes, absorbing heat from the air passing over the fins.',fails:'Ices up from low airflow or low charge; dirty fins.',tip:'Ice on the coil is a symptom; find the cause (airflow, charge, metering).',spec:'40 °F evaporating at 75 °F return air.'},
{n:10,name:'Evaporator blower',c:'#5B6670',a:()=>[-12,-2.2,1.2],does:'Moves the building\'s air over the coil (about 400 cfm per ton).',fails:'Dirty filter or slipping belt: low airflow, ice, low suction.',tip:'Measure temperature drop across the coil: about 18–22 °F is normal.',spec:'1,200 cfm.'},
{n:11,name:'Manifold gauges',c:'#E0533A',a:()=>[-2,-3.8,8.5],does:'Low side (blue) on the suction service port, high side (red) on the liquid or discharge port.',fails:'Hoses left on lose charge; Schrader cores leak.',tip:'Use digital gauges with clamp thermometers to get superheat and subcooling directly.',spec:'R-134a scale.'}
];
wireUI();legend();
// ---------- model ----------
function model(c){const leak=Math.max(0,(1-c.ch)/0.5),over=Math.max(0,(c.ch-1)/0.3);
  let Te=c.tr-35+0.1*(c.ta-95)+(c.tr-75)*0.3-(c.lo?13:0)-leak*14-(c.bl?16:0)-(c.rd?11:0)+over*2+(c.lb?4:0)+(c.cv?7:0);
  let Tc=c.ta+25+(c.tr-75)*0.3+(c.dc?14:0)+(c.cf?40:0)+over*10-leak*7-(c.lo?3:0)-(c.bl?4:0)-(c.cv?6:0);
  let SH=c.sp+leak*32+(c.bl?32:0)+(c.rd?22:0)-(c.lo?6:0);if(c.lb)SH=1.5;SH=Math.max(0.5,SH);
  let SC=10*Math.max(0,1-leak*1.4)+over*14+(c.bl?6:0)+(c.rd?8:0)+(c.nc?5:0)-(c.lb?3:0);SC=Math.max(0,SC);
  const Pe=Psat(Te),Pc=Psat(Tc)+(c.nc?28:0);
  const h1=hg(Te)+0.22*SH,ratio=Pc/Pe,eis=c.cv?0.5:0.7;const h2=h1+9.5*Math.log(ratio)/eis*(1+0.002*SH);
  const h3=hf(Tc-SC),h4=h3;const flash=(SC<2&&leak>0.1)||c.rd;
  const rho=Pe/(Te+SH+460)/ (49.7/510);const ev=Math.max(0.2,(1-0.05*(ratio-1))*(c.cv?0.6:1));const mflow=rho*ev;
  const cap=3*mflow*(h1-h4)/(108.6+2.2-hf(110))/0.873*(SH<2?0.9:1);const work=mflow*(h2-h1);const COP=(h1-h4)/(h2-h1);
  const amps=15*work/(0.92*9.5*Math.log(Psat(120)/Psat(40))/0.7);
  const Td=Tc+(h2-hg(Tc))/0.25;
  return {Te,Tc,SH,SC,Pe,Pc,h1,h2,h3,h4,cap,COP,amps,Td,flash,leak,over,ice:Te<30,flood:SH<3};}
function step(dt){const c=cfg();S.t+=dt;const m=model(c);if(!S.r)S.r=m;else for(const k in m){if(typeof m[k]==='number')S.r[k]+=(m[k]-S.r[k])*Math.min(1,dt*2);else S.r[k]=m[k];}if(!RM)S.ph+=dt*30;}
// ---------- chart ----------
function chart(){const c=cfg();const r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=545,y0=16,y1=222,hmin=10,hmax=140,lpmin=Math.log(8),lpmax=Math.log(700);const X=h=>x0+(h-hmin)/(hmax-hmin)*(x1-x0),Y=p=>y1-(Math.log(Math.max(8,p))-lpmin)/(lpmax-lpmin)*(y1-y0);
  for(const p of [10,20,50,100,200,500])g+=`<line x1="${x0}" y1="${Y(p)}" x2="${x1}" y2="${Y(p)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(p)+3}" text-anchor="end">${p}</text>`;
  for(const h of [20,40,60,80,100,120,140])g+=`<text x="${X(h)}" y="${y1+12}" text-anchor="middle">${h}</text>`;
  g+=`<text x="${(x0+x1)/2}" y="${y1+26}" text-anchor="middle" opacity=".7">enthalpy, Btu/lb</text><text x="${x0}" y="10" opacity=".8">pressure, psia (log)</text>`;
  let dl='',dv='';for(let T=-30;T<=214;T+=4){const P=Psat(T);dl+=(T===-30?'M':'L')+X(hf(T)).toFixed(1)+','+Y(P).toFixed(1);}for(let T=214;T>=-30;T-=4){const P=Psat(T);dv+='L'+X(hg(T)).toFixed(1)+','+Y(P).toFixed(1);}
  g+=`<path d="${dl}${dv}" fill="#3E86C9" fill-opacity=".06" stroke="currentColor" stroke-width="1.2" opacity=".6"/>`;
  for(const T of [40,80,120,160])g+=`<text x="${X(hf(T))-4}" y="${Y(Psat(T))+3}" text-anchor="end" opacity=".5">${T}°F</text>`;
  const n=model(Object.assign({},c,{ch:1,dc:false,cf:false,lo:false,bl:false,lb:false,rd:false,nc:false,cv:false,ta:95,tr:75,sp:10}));
  const cyc=(m,st,w,col)=>`<path d="M${X(m.h1)},${Y(m.Pe)} L${X(m.h2)},${Y(m.Pc)} L${X(m.h3)},${Y(m.Pc)} L${X(m.h4)},${Y(m.Pe)} Z" fill="${col}" fill-opacity="${st?0:0.12}" stroke="${col}" stroke-width="${w}" ${st?'stroke-dasharray="4 3"':''}/>`;
  g+=cyc(n,1,1.2,'#8E99A4')+cyc(r,0,2.2,'#E0533A');
  [[r.h1,r.Pe,'1'],[r.h2,r.Pc,'2'],[r.h3,r.Pc,'3'],[r.h4,r.Pe,'4']].forEach(([h,p,l])=>g+=`<circle cx="${X(h)}" cy="${Y(p)}" r="7" fill="#fff" stroke="#E0533A" stroke-width="1.4"/><text x="${X(h)}" y="${Y(p)+3}" text-anchor="middle" font-weight="700">${l}</text>`);
  g+=`<text x="${x1}" y="${y0+8}" text-anchor="end" fill="#E0533A">this system</text><text x="${x1}" y="${y0+20}" text-anchor="end" fill="#8E99A4">normal</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const tube=(pts,r,col,dash)=>{const p=path3(pts);return `<path d="${p}" fill="none" stroke="#2a2f35" stroke-width="${2*r*G+1}" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${col}" stroke-width="${2*r*G}" stroke-linejoin="round"/>`+(dash&&!RM?`<path d="${p}" fill="none" stroke="#fff" stroke-width="${r*G*0.6}" stroke-dasharray="1.5 4" stroke-dashoffset="${-S.ph}" opacity=".7"/>`:'');};
function coil(x0,x1,y0,y1,z0,z1,col,dirty){let s=boxS(x0,x1,y0,y1,z0,z1,[lerpC('#C8CDD2',col,0.2),'#8E99A4',col]);for(let x=x0+0.25;x<x1;x+=0.3)s+=`<path d="${path3([[x,y1,z0+0.1],[x,y1,z1-0.1]])}" stroke="${dirty?'#8A6A3A':'#8E99A4'}" stroke-width=".5"/>`;for(let z=z0+0.6;z<z1;z+=1.0)s+=`<path d="${path3([[x0+0.05,y1,z],[x1-0.05,y1,z]])}" stroke="#C98A4A" stroke-width="1"/>`;return s;}
function draw(){const c=cfg();const r=S.r;if(!r)return;let g='';const t=S.t;
  g+=polyS([[-16,-5,-2],[13,-5,-2],[13,4,-2],[-16,4,-2]],`fill="currentColor" opacity=".05"`);
  // evaporator & blower
  g+=part(10,boxS(-14.5,-9.5,-4,-0.5,-1.5,2.2,['#8E99A4','#5B6670','#6E7F90'])+polyS(arc(a=>[-12+1.4*Math.cos(a),-0.5,0.4+1.4*Math.sin(a)],0,360,20),`fill="#3A4048" ${ES}`)+(()=>{let d='';for(let k=0;k<4;k++){const a=t*(c.lo?4:10)+k*Math.PI/2;d+=`<path d="${path3([[-12,-0.48,0.4],[-12+1.2*Math.cos(a),-0.48,0.4+1.2*Math.sin(a)]])}" stroke="#A3ADB7" stroke-width="1"/>`;}return d;})()+(c.lo?tYp(-12,-0.5,-1.0,'DIRTY FILTER',0.9,'#B4235A'):''));
  g+=part(9,coil(-14.5,-9.5,-1,1.6,2.4,6.4,'#B9C1C9',false)+(r.ice?polyS([[-14.4,1.62,2.5],[-9.6,1.62,2.5],[-9.6,1.62,2.5+Math.min(3.8,(32-r.Te)/12*3.8)],[-14.4,1.62,2.5+Math.min(3.8,(32-r.Te)/12*3.8)]],`fill="#E8EEF3" opacity=".85"`)+tYp(-12,1.62,4.2,'ICE',1.4,'#3E86C9'):''));
  // compressor
  g+=part(1,polyS(zCyl(-1.5,0,1.5,-1.5,3.6),`fill="#4E7DB0" ${ES}`)+polyS(zEnd(-1.5,0,3.6,1.5),`fill="#6E9BC9" ${ES}`)+polyS([[-2.4,1.25,0.2],[-0.6,1.25,0.2],[-0.6,1.25,2.6],[-2.4,1.25,2.6]],`fill="#2A3036" ${ES}`)+(()=>{let d='';for(const [ph,col] of [[0,'#C8D0D7'],[Math.PI,'#E2C25A']]){let p='';for(let i=0;i<=60;i++){const a=i/60*4*Math.PI;const rr=0.12*a;const ox=ph?0.12*Math.cos(t*6):0,oz=ph?0.12*Math.sin(t*6):0;p+=(i?'L':'M')+path3([[-1.5+rr*Math.cos(a+ph)+ox,1.27,1.4+rr*Math.sin(a+ph)*0.9+oz]]).slice(1);}d+=`<path d="${p}" fill="none" stroke="${col}" stroke-width="1"/>`;}return d;})()+tYp(-1.5,1.4,-0.9,'COMP',1,'#fff')+(r.flood?tYp(-1.5,1.4,4.6,'FLOODBACK',1,'#3E86C9'):r.Td>225?tYp(-1.5,1.4,4.6,Math.round(r.Td)+'°F',1.2,'#B4235A'):''));
  // condenser + fan + receiver
  g+=part(2,coil(4.5,11.5,-1,1.6,0.5,6.2,'#B9C1C9',c.dc)+(c.dc?tYp(8,1.62,3.4,'DIRTY',1.4,'#8A6A3A'):''));
  g+=part(3,polyS(zEnd(8,0.3,6.25,2.1),`fill="#3A4048" ${ES}`)+(()=>{let d='';const sp=c.cf?0:14;for(let k=0;k<3;k++){const a=t*sp+k*2.1;d+=`<path d="${path3([[8,0.3,6.3],[8+1.9*Math.cos(a),0.3+1.9*Math.sin(a),6.3]])}" stroke="#A3ADB7" stroke-width="1.4"/>`;}return d;})()+(c.cf?tYp(8,0.3,7.2,'FAN FAILED',1.2,'#B4235A'):''));
  const lvl=Math.min(0.95,0.35+r.over*0.6-r.leak*0.4);
  g+=part(4,polyS(xH(5.5,10,0.9,-0.6),`fill="#8E99A4" ${ES}`)+rY(5.5,10,-1.4,-1.4+1.6*Math.max(0.03,lvl),`fill="${LIQ}" opacity=".85"`)+rY(5.5,10,-1.4+1.6*Math.max(0.03,lvl),0.2,`fill="#F2E3D0"`)+cutY(5.5,10,0.2,0.3)+cutY(5.5,10,-1.5,-1.4));
  // piping
  g+=tube([[-1.5,0,3.6],[-1.5,0,7.6],[6,0,7.6],[6,0,6.2]],0.22,HOT,1);// discharge to condenser top (via fan side)
  g+=tube([[10,0,0.5],[10,0,-0.2]],0.2,LIQ,0);
  g+=tube([[5.5,0,-0.6],[4,0,-0.9],[-6,0,-0.9],[-8,0,-0.9],[-8,0,6.6],[-9.2,0,6.6]],0.2,LIQ,1);
  // drier & sight glass
  g+=part(5,polyS(xCyl(2.4,4.0,0,-0.9,0.45),`fill="${c.rd?'#9C7C17':'#C9A227'}" ${ES}`)+(c.rd?polyS(circ(4.4,-0.9,0.3,8).map(p=>[p[0],0.3,p[2]]),`fill="#E8EEF3"`):''));
  g+=part(6,polyS(circ(0.4,-0.9,0.42,14).map(p=>[p[0],0.45,p[2]]),`fill="#F2F0EA" ${ES}`)+(r.flash&&!RM?(()=>{let d='';for(let k=0;k<4;k++){const tt=((t*2+k/4)%1);d+=polyS(circ(0.4-0.3+tt*0.6,-0.9+Math.sin(k*2)*0.15,0.07,6).map(p=>[p[0],0.47,p[2]]),`fill="#fff" stroke="#8E99A4" stroke-width=".2"`);}return d;})():''));
  // TXV and after
  g+=part(7,boxS(-10.2,-9.2,-0.5,0.5,6.1,7.1,['#DCC06A','#9C7C17','#C9A227'])+polyS(zCyl(-9.7,0,0.55,7.1,7.5),`fill="#C9A227" ${ES}`)+(r.SH>30?polyS(xCyl(-11,-10.2,0,6.6,0.32),`fill="#E8EEF3"`):''));
  g+=tube([[-10.2,0,6.6],[-12,0,6.6],[-12,0,6.4]],0.2,MIX,1);
  // suction line from evaporator to compressor
  g+=tube([[-9.5,0,3.0],[-6,0,3.0],[-6,0,2.6],[-3,0,2.6]],0.3,r.flood?MIX:SUC,1);
  // bulb & equaliser
  g+=part(8,polyS(xCyl(-7.6,-6.6,0.35,3.25,0.18),`fill="${c.bl?'#7E8893':'#B08D1C'}" ${ES}`)+`<path d="${path3([[-7.1,0.35,3.25],[-7.1,0.35,7.9],[-9.7,0,7.9],[-9.7,0,7.5]])}" stroke="#B08D1C" stroke-width=".8" fill="none" ${c.lb?'stroke-dasharray="1 1"':''}/>`+`<path d="${path3([[-8.4,0,3.0],[-8.4,-0.3,5.2],[-9.6,-0.4,6.3]])}" stroke="#7E8893" stroke-width=".7" fill="none"/>`+(c.lb?tYp(-7.1,0.5,2.3,'LOOSE',0.9,'#B4235A'):'')+(c.bl?tYp(-7.1,0.5,2.3,'DEAD BULB',0.9,'#B4235A'):''));
  // gauges
  g+=part(11,[[-3.4,SUC,r.Pe-14.7,150],[-0.6,HOT,r.Pc-14.7,500]].map(([x,col,p,mx])=>{const a=-Math.PI*0.75+Math.min(1,Math.max(0,p)/mx)*Math.PI*1.5;return polyS(circ(x,8.5,1.1,22).map(q=>[q[0],-3.8,q[2]]),`fill="#F2F0EA" stroke="${col}" stroke-width="1.6"`)+`<path d="${path3([[x,-3.8,8.5],[x+0.9*Math.sin(a),-3.8,8.5+0.9*Math.cos(a)]])}" stroke="#2a2f35" stroke-width="1"/>`+tYp(x,-3.8,7.0,Math.round(p),1.1,col);}).join('')+boxS(-3.6,-0.4,-4.0,-3.6,6.4,6.9,['#8E99A4','#5B6670','#6E7F90'])+`<path d="${path3([[-3,-3.8,6.4],[-3,-1,3.0],[-3,0,2.8]])}" stroke="${SUC}" stroke-width="1" fill="none"/><path d="${path3([[-1,-3.8,6.4],[-1,-1,7.6],[-1,0,7.6]])}" stroke="${HOT}" stroke-width="1" fill="none"/>`);
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();const r=S.r;if(!r)return;$('taV').textContent=c.ta+' °F';$('trV').textContent=c.tr+' °F';$('chV').textContent=Math.round(c.ch*100)+'%';$('spV').textContent=c.sp+' °F';
  $('roS').textContent=Math.round(r.Pe-14.7)+' · '+Math.round(r.Te)+' °F';$('roH').textContent=Math.round(r.Pc-14.7)+' · '+Math.round(c.nc?Tsat(r.Pc-28):r.Tc)+' °F';$('roX').textContent=Math.round(r.SH)+' · '+Math.round(r.SC)+' °F';$('roC').textContent=r.cap.toFixed(1)+' t · '+r.COP.toFixed(1)+' · '+r.amps.toFixed(1)+' A';
  const ns=[];let cls='ok';const f=[];
  if(r.leak>0.15)f.push(`Low charge: low suction and head, high superheat (${Math.round(r.SH)} °F), subcooling near ${Math.round(r.SC)} °F and bubbles in the sight glass. Find and fix the leak, then weigh in the charge.`);
  if(r.over>0.15)f.push(`Overcharged: high subcooling (${Math.round(r.SC)} °F) and high head. Liquid is backing up in the condenser, cutting its surface. Recover the excess.`);
  if(c.dc||c.cf)f.push(`${c.cf?'Condenser fan failed':'Dirty condenser'}: head pressure ${Math.round(r.Pc-14.7)} psig (condensing ${Math.round(r.Tc)} °F, ${Math.round(r.Tc-c.ta)} °F over outdoor air). Amps up, capacity and COP down.${r.Pc-14.7>330?' The high-pressure switch would trip.':''}`);
  if(c.lo)f.push('Low evaporator airflow: suction pressure and superheat both drop, and the coil ices. Change the filter and check the blower.');
  if(c.bl)f.push(`TXV bulb lost its charge: nothing pushes the valve open, so it starves the coil. Superheat ${Math.round(r.SH)} °F, low suction; frost only right after the valve.`);
  if(c.lb)f.push('TXV bulb loose: it feels warmer air than the suction line, so the valve overfeeds. Superheat near zero: liquid floodback to the compressor.');
  if(c.rd)f.push('Restricted drier: it acts like a second expansion device. Bubbles in the sight glass after it, a temperature drop across it, and a starved evaporator.');
  if(c.nc)f.push(`Air in the system: head pressure is ${28} psi above saturation for the condensing temperature. Recover, evacuate below 500 microns and recharge.`);
  if(c.cv)f.push(`Leaking compressor valves: suction high, head low, amps low (${r.amps.toFixed(1)} A) and capacity poor (${r.cap.toFixed(1)} tons).`);
  if(r.Td>225&&!c.lb){f.push(`Discharge temperature about ${Math.round(r.Td)} °F: oil breaks down above about 250 °F.`);}
  if(f.length){cls='warn';ns.push(...f);}else ns.push(`Normal: ${Math.round(r.Te)} °F evaporating, ${Math.round(r.Tc)} °F condensing, ${Math.round(r.SH)} °F superheat, ${Math.round(r.SC)} °F subcooling. ${r.cap.toFixed(1)} tons at COP ${r.COP.toFixed(1)}.`);
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,2);
select(7,false);
})();
