const G=2.6;
//@COMMON
const CU='#C98A4A',LAM='#8E99A4',AL='#C8D0D7',FRM='#4E7DB0';
initSvg([[-22,-10,-11],[20,-10,-11],[20,8,-11],[-22,8,-11]]);
CO={L:-86,R:86,top:-54,bot:54,gap:15};
const FLA=60,SFL=0.0139,NS=1800;
const S={run:false,s:1,t:0,ph:0,Tw:40,ol:0,trip:false,lt:'ct',tr:[],trT:0,I:[0,0,0]};
const cfg=()=>({ld:+$('ld').value,vo:+$('vo').value/100,ub:+$('ub').value,sp:$('sp').checked,bc:$('bc').checked,rb:$('rb').checked});
PARTS=[
{n:1,name:'Frame',c:FRM,a:()=>[-4,-5,7.6],does:'Cast iron housing; the fins carry heat away in the fan\'s airflow.',fails:'Fins packed with dirt: overheating.',tip:'TEFC = totally enclosed, fan cooled.',spec:'NEMA 326T.'},
{n:2,name:'Stator core',c:LAM,a:()=>[-3,0,5.8],does:'Stack of thin insulated steel laminations that carries the magnetic field.',fails:'Damaged laminations (from a rotor rub) make hot spots.',tip:'—',spec:'—'},
{n:3,name:'Stator windings',c:CU,a:()=>[2,0,5],does:'Enamelled copper coils in the slots; three phases make the rotating field.',fails:'Insulation breaks down from heat, moisture, contamination or voltage spikes.',tip:'Megger them before you put a motor back in service.',spec:'Class F insulation.'},
{n:4,name:'End turns',c:CU,a:()=>[-8.6,0,5.4],does:'Where the coils loop round from one slot to the next.',fails:'Most turn-to-turn and phase-to-phase faults start here.',tip:'Single phasing burns two phases on a wye motor, or one phase on a delta motor: a telltale pattern.',spec:'—'},
{n:5,name:'Rotor core',c:LAM,a:()=>[3,0,1.8],does:'Laminated core on the shaft.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Rotor bars and end rings',c:AL,a:()=>[-7.3,0,3.4],does:'Die-cast aluminium bars, slightly skewed, shorted by end rings: the "squirrel cage".',fails:'Cracked bars or end rings from frequent hard starts: current pulses, slip rises.',tip:'Current signature analysis finds them without opening the motor.',spec:'—'},
{n:7,name:'Air gap',c:'#FFFFFF',a:()=>[5,0,4.45],does:'Small gap (about 0.02 in) between rotor and stator.',fails:'Worn bearings let the rotor rub the stator.',tip:'—',spec:'—'},
{n:8,name:'Shaft and key',c:'#7E8893',a:()=>[-15,0,1.2],does:'Carries torque to the load.',fails:'Fatigue from belt over-tension or misalignment.',tip:'—',spec:'2⅛ in.'},
{n:9,name:'Drive-end bearing',c:'#5B6670',a:()=>[-11,0,2.3],does:'Takes the radial load from the coupling or belts.',fails:'See page 07; also electrical fluting on VFDs.',tip:'—',spec:'6313.'},
{n:10,name:'Opposite-end bearing',c:'#5B6670',a:()=>[11,0,2.3],does:'Locates the rotor axially.',fails:'—',tip:'—',spec:'6310.'},
{n:11,name:'Cooling fan',c:'#5B6670',a:()=>[13.4,0,4],does:'Shaft-mounted fan blowing air over the frame fins.',fails:'Broken blades: hot motor and vibration.',tip:'Slow motors (VFD) cool less: watch temperature at low speed.',spec:'—'},
{n:12,name:'Fan cover',c:FRM,a:()=>[15.6,-3,5.2],does:'Guards the fan and directs the air.',fails:'Inlet clogged with dust or a bag: overheating.',tip:'Keep 12 in clear around the inlet.',spec:'—'},
{n:13,name:'Terminal box and leads',c:'#5B6670',a:()=>[0,-2,10],does:'Where the supply connects to the motor leads (T1–T9 for dual voltage).',fails:'Loose lugs overheat and burn.',tip:'Check lug torque and look for discoloured terminals.',spec:'—'},
{n:14,name:'Feet',c:FRM,a:()=>[-6,-3,-8.6],does:'Bolt to the base.',fails:'Soft foot distorts the frame and air gap.',tip:'—',spec:'—'}];
wireUI();legend();
seg('data-lt',v=>{S.lt=v;});
$('bRun').addEventListener('click',()=>{if(S.trip)return;S.run=!S.run;$('bRun').textContent=S.run?'Stop':'Start (across the line)';});
$('bRst').addEventListener('click',()=>{if(S.ol<0.7){S.trip=false;}});
// ---------- model ----------
function Tm(s,V,c){s=Math.max(1e-4,s);const sm=0.0665;let T=(2*2.5/(s/sm+sm/s)+1.6*s*s)*V*V;if(c.sp)T*=(s<0.5?0.58:0.05);if(c.rb)T*=0.9;return T;}
function TL(s,c){const n=1-s;const L=c.ld/100;return S.lt==='ct'?L*(0.15+0.85*Math.min(1,n*5)):L*n*n;}
function Icalc(s,V,c){const a=0.0863;const Ir=V*350*s/Math.sqrt(s*s+a*a)*(c.rb?0.97:1);const Im=0.33*FLA*V*V;return Math.sqrt(Ir*Ir+Im*Im);}
function step(dt){const c=cfg();S.t+=dt;const V=c.vo;const on=S.run&&!S.trip;
  if(on){const tm=Tm(S.s,V,c)+(c.rb?0.06*Math.sin(S.t*2*Math.PI*2*S.s*60/20):0),tl=TL(S.s,c);S.s=Math.max(0.0005,Math.min(1,S.s-(tm-tl)*dt/1.6));}
  else S.s=Math.min(1,S.s+dt*0.35);
  const I=on?Icalc(S.s,V,c):0;
  let Ia=I,Ib=I,Ic=I;if(c.sp&&on){Ia=I*1.73;Ib=I*1.73;Ic=0;}else if(c.ub>0){const k=c.ub*0.08;Ia=I*(1+k);Ib=I*(1-k*0.5);Ic=I*(1-k*0.5);}
  if(c.rb&&on&&S.s<0.2){const m=1+0.05*Math.sin(S.t*2*Math.PI*2*S.s*60/15);Ia*=m;Ib*=m;Ic*=m;}
  S.I=[Ia,Ib,Ic];const Imax=Math.max(Ia,Ib,Ic);
  // thermal
  const heat=Math.pow(Imax/FLA,2)*(1+2*Math.pow(c.ub/100*6,2)*10)*(c.bc?1.7:1)*(c.sp&&on?1.3:1);const acc=S.s>0.2?0.7:3;S.Tw+=((on?0.6*Math.min(heat,10):0)-0.007*(S.Tw-40))*dt*acc;
  // overload relay (class 10 like)
  const ratio=Imax/(FLA*1.15);if(on&&ratio>1)S.ol=Math.min(1,S.ol+dt*(ratio*ratio-1)*(S.s>0.2?0.004:0.03));else S.ol=Math.max(0,S.ol-dt*0.03);
  if(S.ol>=1){S.trip=true;S.run=false;$('bRun').textContent='Start (across the line)';}
  if(!RM)S.ph+=dt*(1-S.s)*6;
  if(S.t-S.trT>0.3){S.trT=S.t;S.tr.push(S.Tw);if(S.tr.length>140)S.tr.shift();}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=330,y0=14,y1=170,X=n=>x0+n/1800*(x1-x0),YT=t=>y1-Math.min(3,t)/3*(y1-y0);
  for(const t of [0,1,2,3])g+=`<line x1="${x0}" y1="${YT(t)}" x2="${x1}" y2="${YT(t)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${YT(t)+3}" text-anchor="end">${t*100}%</text>`;
  for(const n of [0,600,1200,1800])g+=`<text x="${X(n)}" y="${y1+12}" text-anchor="middle">${n}</text>`;g+=`<text x="${(x0+x1)/2}" y="${y1+24}" text-anchor="middle" opacity=".7">speed, rpm</text>`;
  let dm='',dl='',di='';for(let i=0;i<=120;i++){const s=1-i/120*0.9999;const n=(1-s)*1800;dm+=(i?'L':'M')+X(n).toFixed(1)+','+YT(Tm(s,c.vo,c)).toFixed(1);dl+=(i?'L':'M')+X(n).toFixed(1)+','+YT(TL(s,c)).toFixed(1);di+=(i?'L':'M')+X(n).toFixed(1)+','+(y1-Math.min(400,Icalc(s,c.vo,c))/400*(y1-y0)).toFixed(1);}
  g+=`<path d="${di}" fill="none" stroke="#8E6FC1" stroke-width="1.4" stroke-dasharray="4 3"/><path d="${dm}" fill="none" stroke="#E0533A" stroke-width="2.2"/><path d="${dl}" fill="none" stroke="#3E86C9" stroke-width="2"/>`;
  const n=(1-S.s)*1800;g+=`<circle cx="${X(n)}" cy="${YT(TL(S.s,c))}" r="5" fill="#2F9E5B" stroke="#fff" stroke-width="1.5"/>`;
  g+=`<text x="${x0+4}" y="${y0+8}" fill="#E0533A">motor torque</text><text x="${x0+4}" y="${y0+20}" fill="#3E86C9">load torque</text><text x="${x0+4}" y="${y0+32}" fill="#8E6FC1">current (0–400 A)</text>`;
  const tx0=370,tx1=545,ty0=20,ty1=170,YW=t=>ty1-(Math.min(200,Math.max(20,t))-20)/180*(ty1-ty0);
  g+=`<line x1="${tx0}" y1="${YW(155)}" x2="${tx1}" y2="${YW(155)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${tx1}" y="${YW(155)-3}" text-anchor="end" fill="#B4235A">class F 155 °C</text><line x1="${tx0}" y1="${YW(130)}" x2="${tx1}" y2="${YW(130)}" stroke="#C9A227" stroke-dasharray="3 3"/><text x="${tx1}" y="${YW(130)-3}" text-anchor="end" fill="#9C7C17">class B 130 °C</text>`;
  g=trend(g,S.tr,tx0,tx1,ty0,ty1,20,200,'#E08A2A',2);g+=`<text x="${tx0}" y="${ty0-6}" fill="#B06A1A">winding temperature</text>`;
  g+=`<rect x="${tx0}" y="${ty1+12}" width="${(tx1-tx0)*S.ol}" height="8" fill="#B4235A"/><rect x="${tx0}" y="${ty1+12}" width="${tx1-tx0}" height="8" fill="none" stroke="currentColor" opacity=".4"/><text x="${tx0}" y="${ty1+32}">overload relay</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const wc=lerpC(CU,'#E0533A',Math.max(0,(S.Tw-90)/80));const th=S.ph;
  // feet, frame back
  g+=part(14,boxS(-9,9,-6,-1,-8.6,-6.8,['#6E9BC9','#3D6A99','#4E7DB0']));
  g+=part(1,polyS(xH(-10,10,7.6),`fill="${FRM}" ${ES}`)+(()=>{let s='';for(let a=20;a<=160;a+=20){const r=7.6,aa=a*D;s+=`<path d="${path3([[-10,-r*Math.sin(aa),r*Math.cos(aa)],[10,-r*Math.sin(aa),r*Math.cos(aa)]])}" stroke="#3D6A99" stroke-width="1.4"/>`;}return s;})());
  g+=part(12,polyS(xH(10.6,16,7.2),`fill="${c.bc?'#9C8A60':'#5D8BBB'}" ${ES}`)+(c.bc?tYp(16.1,-2,0,'DUST',1.5,'#5A4A2A'):''));
  // shaft back half
  g+=part(8,polyS(xH(-18,15,1.2),`fill="#7E8893" ${ES}`)+rY(-18,15,-1.2,1.2,`fill="#9AA4AE" ${ES}`)+rY(-17,-12.5,1.2,1.6,`fill="#3A3F45"`));
  // rotor
  g+=part(5,rY(-7,7,1.2,4.3,`fill="${LAM}" ${ES}`)+rY(-7,7,-4.3,-1.2,`fill="${LAM}" ${ES}`)+(()=>{let s='';for(let x=-6.6;x<7;x+=0.5)s+=`<path d="${path3([[x,0,1.3],[x,0,4.2]])}" stroke="#7E8893" stroke-width=".25"/><path d="${path3([[x,0,-1.3],[x,0,-4.2]])}" stroke="#7E8893" stroke-width=".25"/>`;return s;})());
  {let bars='';for(let k=0;k<4;k++){const a=th+k*Math.PI/2;const sn=Math.sin(a);if(sn<0.1)continue;const z=4*Math.cos(a);bars+=`<path d="${path3([[-7,-3.8*sn*0.2,z-0.4],[7,-3.8*sn*0.2,z+0.4]])}" stroke="${c.rb&&k===1?'#B4235A':AL}" stroke-width="1.8"/>`;}
    g+=part(6,rYm(-7.6,-7,3.2,4.3,`fill="${AL}" ${ES}`)+rYm(7,7.6,3.2,4.3,`fill="${AL}" ${ES}`)+rYm(-6.8,6.8,3.9,4.3,`fill="${AL}"`)+bars+(c.rb?polyS(circ(2,4.1,0.25,6),`fill="#B4235A"`):''));}
  g+=part(7,rYm(-7,7,4.3,4.5,`fill="#FFFFFF" opacity=".9"`));
  // stator
  g+=part(2,rYm(-7,7,4.5,6.8,`fill="${LAM}" ${ES}`)+(()=>{let s='';for(let x=-6.6;x<7;x+=0.5)s+=`<path d="${path3([[x,0,4.5],[x,0,6.8]])}" stroke="#6E7882" stroke-width=".25"/><path d="${path3([[x,0,-4.5],[x,0,-6.8]])}" stroke="#6E7882" stroke-width=".25"/>`;return s;})());
  g+=part(3,rYm(-7,7,4.8,5.5,`fill="${wc}" opacity=".85"`)+rYm(-7,7,5.8,6.4,`fill="${wc}" opacity=".85"`));
  g+=part(4,polyS(Y0([[-7,4.6],[-8.6,4.9],[-9.2,5.6],[-8.6,6.5],[-7,6.6]]),`fill="${wc}" ${ES}`)+polyS(Y0([[-7,-4.6],[-8.6,-4.9],[-9.2,-5.6],[-8.6,-6.5],[-7,-6.6]]),`fill="${wc}" ${ES}`)+polyS(Y0([[7,4.6],[8.6,4.9],[9.2,5.6],[8.6,6.5],[7,6.6]]),`fill="${wc}" ${ES}`)+polyS(Y0([[7,-4.6],[8.6,-4.9],[9.2,-5.6],[8.6,-6.5],[7,-6.6]]),`fill="${wc}" ${ES}`)+(c.sp&&S.Tw>120?polyS(Y0([[-8.8,5.2],[-8.2,6],[-8.6,6.4]]),`fill="#3A2A1A"`):''));
  // frame section & end bells
  g+=part(1,cutYm(-10,10,6.8,7.6)+cutYm(-11.6,-10,1.6,7.6)+cutYm(10,11.6,1.6,7.6));
  g+=part(9,rYm(-11.6,-10.4,1.2,2.6,`fill="#5B6670" ${ES}`)+polyS(circ(-11,1.9,0.45,10),`fill="#C8D0D7"`)+polyS(circ(-11,-1.9,0.45,10),`fill="#C8D0D7"`));
  g+=part(10,rYm(10.4,11.6,1.2,2.6,`fill="#5B6670" ${ES}`)+polyS(circ(11,1.9,0.45,10),`fill="#C8D0D7"`)+polyS(circ(11,-1.9,0.45,10),`fill="#C8D0D7"`));
  // fan
  g+=part(11,(()=>{let s=rY(12.6,13.2,-5.6,5.6,`fill="#7E8893" ${ES}`);for(let k=0;k<6;k++){const a=th*1+k*Math.PI/3;const z=5.4*Math.cos(a);s+=`<path d="${path3([[12.9,-5.4*Math.sin(a)*0.3,1.4*Math.cos(a)],[12.9,-5.4*Math.sin(a)*0.3,z]])}" stroke="#5B6670" stroke-width="1.6"/>`;}return s;})());
  g+=part(12,cutYm(15.4,16,1.4,7.2));
  // terminal box
  g+=part(13,boxS(-2,4,-4,0,7.4,10.8,['#6E9BC9','#3D6A99','#4E7DB0'])+tYp(1,0.1,8.6,`${Math.round(S.I[0])} ${Math.round(S.I[1])} ${Math.round(S.I[2])} A`,1.3,'#fff'));
  g+=tYp(-10,0.1,-10.4,`${Math.round((1-S.s)*NS)} rpm`,1.8,'currentColor','start');
  if(S.trip)g+=tYp(-16,0.1,12.4,'OVERLOAD TRIPPED',1.8,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg();$('ldV').textContent=c.ld+'%';$('voV').textContent=Math.round(c.vo*460)+' V ('+Math.round(c.vo*100)+'%)';$('ubV').textContent=c.ub+'%';
  const on=S.run&&!S.trip;const n=(1-S.s)*NS;$('roS').textContent=Math.round(n)+' rpm · '+(S.s*100).toFixed(1)+'%';$('roI').textContent=S.I.map(i=>Math.round(i)).join(', ');
  const T=on?Tm(S.s,c.vo,c):0,P=T*n/1800*50,Iav=(S.I[0]+S.I[1]+S.I[2])/3;const kva=Math.sqrt(3)*460*c.vo*Iav/1000;const kw=on?P*0.746/0.945:0;const pf=kva>0.1?Math.min(0.92,kw/kva):0;
  $('roT').textContent=Math.round(T*100)+'% · '+pf.toFixed(2)+' · '+(on&&S.s<0.1?Math.round(94.5-(c.ub*0.8)-(c.rb?1:0)-(Math.abs(c.vo-1)*20)):0)+'%';$('roW').textContent=Math.round(S.Tw)+' °C';
  const ns=[];let cls='ok';
  if(S.trip){cls='warn';ns.push(`Overload relay tripped: current stayed above 115% of full load (${Math.round(FLA*1.15)} A) long enough to threaten the windings. Let it cool, find the cause, then reset.`);}
  if(S.run&&!S.trip){
    if(c.sp&&S.s>0.5){cls='warn';ns.push('Single phasing at start: with only two phases there\'s no rotating field, so there\'s no starting torque. It just hums and draws locked-rotor current until the overload trips.');}
    else if(c.sp){cls='warn';ns.push(`Lost a phase while running: it keeps turning, but the two remaining phases carry about 1.7× current (${Math.round(S.I[0])} A). Winding at ${Math.round(S.Tw)} °C and climbing.`);}
    else if(S.s>0.2)ns.push(`Accelerating: drawing ${Math.round(S.I[0])} A, about ${(S.I[0]/FLA).toFixed(1)}× full-load current.`);
    if(c.vo<0.93){cls='warn';ns.push(`Low voltage (${Math.round(c.vo*460)} V): torque falls with the square of voltage (${Math.round(c.vo*c.vo*100)}%), so slip and current rise for the same load.`);}
    if(c.ub>1&&!c.sp){cls='warn';ns.push(`${c.ub}% voltage unbalance gives about ${Math.round(c.ub*8)}% current unbalance and extra heating. NEMA says derate above 1%.`);}
    if(c.bc){cls='warn';ns.push('Fan cover clogged: little cooling air over the fins, so the winding runs much hotter at the same load.');}
    if(c.rb){cls='warn';ns.push('Broken rotor bars: current pulses at twice slip frequency (the readings swing), torque drops and the rotor heats. Current signature analysis shows sidebands around 60 Hz.');}
    if(c.ld>100&&!c.sp){cls='warn';ns.push(`${c.ld}% load: inside the 1.15 service factor the motor will carry it, but hotter; above that the overload relay counts towards a trip.`);}
    if(S.Tw>155){cls='warn';ns.push(`Winding at ${Math.round(S.Tw)} °C, above the class F limit: insulation life halves for every 10 °C over.`);}
    if(!ns.length)ns.push(`Running at ${Math.round(n)} rpm (slip ${(S.s*100).toFixed(1)}%), ${Math.round(Iav)} A, winding ${Math.round(S.Tw)} °C.`);}
  else if(!S.trip)ns.push('Stopped. Start it across the line and watch the current while it accelerates.');
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,4);
select(1,false);
})();
