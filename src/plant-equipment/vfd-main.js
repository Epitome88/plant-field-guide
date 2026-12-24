const G=3.0;
//@COMMON
const PHC=['#7A4A2A','#E08A2A','#D8B830'],DCP='#D24A3C',DCN='#2A3036',PCB='#2F7A4A';
initSvg(null);
CO={L:-82,R:98,top:-62,bot:48,gap:14.5};
const FLA=60;
const S={run:false,f:0,nm:0,Vdc:650,Th:40,Tm:40,trip:'',lt:'fan',T:0,I:0,cl:false,chop:0,brT:40,plT:0,t:0,ph:0,trF:[],trI:[],trV:[],trT:0,wav:0};
const cfg=()=>({hz:+$('hz').value,ac:+$('ac').value,dc:+$('dc').value,cr:+$('cr').value,cb:+$('cb').value,br:$('br').checked,fl:$('fl').checked,pl:$('pl').checked,hf:$('hf').checked});
PARTS=[
{n:1,name:'Enclosure and cover',c:'#C8CDD2',a:()=>[-8,-3,10],does:'Steel or plastic housing. The front cover carries the keypad. Here it\'s cut away below the keypad.',fails:'Mounted in a sealed cabinet with no airflow: overheating. Conductive dust: tracking and failure.',tip:'Keep the clearance above and below the drive that the manual calls for; heat goes up.',spec:'IP20/NEMA 1 for cabinet mounting; IP55/NEMA 12 for wall mounting.'},
{n:2,name:'Keypad',c:'#3A4048',a:()=>[2,0,9.5],does:'Shows status, faults and parameters, and can start, stop and set speed (local/hand mode).',fails:'Left in Hand mode: the PLC can\'t control it. Parameters changed and not recorded.',tip:'Back up parameters to the keypad or software before you change anything.',spec:'Copy/paste parameter memory.'},
{n:3,name:'Input terminals (L1, L2, L3)',c:PHC[0],a:()=>[-5.6,-3,-10.3],does:'Three-phase supply in, through fuses or a breaker and usually a line reactor.',fails:'A loose lug or blown fuse loses a phase: high DC ripple, input phase loss trip.',tip:'Never wire the supply to U, V, W. It destroys the IGBTs on power-up.',spec:'480 V, 3-phase.'},
{n:4,name:'Diode rectifier',c:'#5B6670',a:()=>[-5.4,-4,-4],does:'Six-pulse diode bridge that turns AC into about 650 V DC.',fails:'Diodes short from line surges, and the input fuses blow.',tip:'Diode check with a meter, power off and bus discharged: L1 to DC+, DC− to L1 and so on.',spec:'1,600 V diodes.'},
{n:5,name:'Pre-charge circuit',c:'#C98A4A',a:()=>[-1.6,-4.5,-5],does:'A resistor limits inrush while the capacitors charge, then a relay or SCR bypasses it.',fails:'Frequent power cycling burns out the resistor: no bus voltage or a charge fault.',tip:'Don\'t use the supply contactor to start and stop a drive; use the run command.',spec:'Charges in about 1 s.'},
{n:6,name:'DC bus capacitors',c:'#3E86C9',a:()=>[-3.6,-4.3,2.5],does:'Electrolytic capacitors that store energy and smooth the DC bus.',fails:'They dry out with age and heat: ripple rises and they can vent. A drive left on the shelf for years needs reforming.',tip:'Stay charged after power off. Wait for the label time and measure DC+ to DC− before touching.',spec:'About 4,700 µF total, 800 V.'},
{n:7,name:'Control board',c:PCB,a:()=>[4.2,-6.2,3],does:'Microprocessor that runs the motor model, PWM timing, protection and communications.',fails:'Contamination and condensation. Ground loops through the I/O.',tip:'Keep signal wiring away from motor cables and bond shields at the drive end.',spec:'Modbus, EtherNet/IP or PROFINET options.'},
{n:8,name:'I/O terminals',c:'#C8D0D7',a:()=>[4.2,-4.6,-1.9],does:'Run/stop, speed reference (4–20 mA or 0–10 V), fault relay, Safe Torque Off and analog outputs.',fails:'Floating or noisy speed reference: speed hunts. Wrong jumper for current or voltage input.',tip:'Use shielded twisted pair for analog signals, with the shield grounded at one end.',spec:'24 V DC logic.'},
{n:9,name:'IGBT inverter module',c:'#3A4048',a:()=>[4,-4,-5.5],does:'Six transistors switch each motor lead between DC+ and DC− at the carrier frequency (PWM).',fails:'Short circuits on the output, overheating, or a megger test with the drive still connected kill them.',tip:'Diode-check the output with power off: U to DC+, DC− to U and so on. A short reads near zero.',spec:'1,200 V, 100 A.'},
{n:10,name:'Brake chopper',c:'#E08A2A',a:()=>[-1.6,-4.5,-8],does:'A transistor that switches an external resistor across the DC bus when regen raises the voltage above about 750 V.',fails:'Without it, a fast stop on a high-inertia load trips on overvoltage. A resistor that\'s too small overheats.',tip:'Or lengthen the decel, coast to stop, or use a regenerative drive.',spec:'Turns on at 750 V; the drive trips at 800 V.'},
{n:11,name:'Output terminals (U, V, W)',c:PHC[1],a:()=>[4.6,-3,-10.3],does:'PWM output to the motor.',fails:'A contactor between the drive and motor opened under load causes spikes. Interlock it with the drive enable.',tip:'Swap two output leads to reverse rotation, or just change the direction parameter.',spec:'0–480 V, 0–60 Hz (or higher).'},
{n:12,name:'Heat sink',c:'#A3ADB7',a:()=>[7.7,-9,3],does:'Aluminium fins carry heat from the IGBTs and diodes.',fails:'Clogged with dust or lint: overtemperature trips.',tip:'Blow it out with dry air during an outage, pointing the airflow the normal way.',spec:'Trips at about 95 °C.'},
{n:13,name:'Cooling fan',c:'#5B6670',a:()=>[2.4,-8.5,Z1+2.2],does:'Pulls air up through the heat sink.',fails:'Bearings wear out in 3–7 years; a seized fan means overtemperature trips.',tip:'Replace fans on a schedule; it\'s the cheapest part of the drive.',spec:'24 V DC, temperature controlled.'},
{n:14,name:'Shielded motor cable',c:'#9C7C17',a:()=>[4.6,-4.5,-14],does:'Symmetrical three-core cable with an overall shield that carries high-frequency currents back to the drive.',fails:'Long runs cause reflected-wave voltage spikes and leakage current. A shield bonded only by a pigtail does little.',tip:'Bond the shield 360° in an EMC gland at both ends.',spec:'VFD cable, 1,000 V rated.'}
];
wireUI();legend();
seg('data-lt',v=>{S.lt=v;});
$('bRun').addEventListener('click',()=>{if(S.trip)return;S.run=!S.run;});
$('bRst').addEventListener('click',()=>{if(S.trip==='OH'&&S.Th>80){S.rstMsg=2.5;return;}if(S.trip==='OL'&&S.Tm>120){S.rstMsg=2.5;return;}S.trip='';S.plT=0;});
function TL(n){return S.lt==='fan'?0.9*n*n:(n<0.01?0.95:0.8);}
const H=()=>S.lt==='fan'?7:1.2;
function trip(code){S.trip=code;S.run=false;S.f=0;}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;S.rstMsg=Math.max(0,(S.rstMsg||0)-dt);
  const on=!S.trip&&(S.run||S.f>0.3);
  const fref=S.run?c.hz:0;
  // torque from slip (linear region), clamped by current limit
  const out=on&&!S.trip;const sync=S.f/60;
  let T=out?(sync-S.nm)/0.0139:0;S.cl=false;
  if(T>1.5){T=1.5;S.cl=true;}if(T<-1.5){T=-1.5;S.cl=true;}
  // ramp with stall prevention (hold when at current limit)
  if(out){if(S.f<fref-0.01){if(!(S.cl&&T>0))S.f=Math.min(fref,S.f+60/c.ac*dt);}
    else if(S.f>fref+0.01){if(!(S.cl&&T<0))S.f=Math.max(fref,S.f-60/c.dc*dt);}
    if(!S.run&&S.f<=0.3)S.f=0;}
  const tl=TL(S.nm);S.nm=Math.max(0,S.nm+((T-tl*(S.nm>0.001||T>tl?1:0))/H())*dt);
  if(!out&&S.nm<0.001)S.nm=0;
  S.T=T;const P=T*S.nm;S.P=P;
  S.I=out&&S.f>0?FLA*Math.sqrt(0.11*Math.min(1,S.f/5+0.2)+0.89*T*T):0;
  // DC bus
  const Vsrc=650-14*Math.max(0,P)-(c.pl?70*Math.max(0,P):0);
  let dV=-P*260;if(S.Vdc<Vsrc)dV+=(Vsrc-S.Vdc)*25;else dV-=(S.Vdc-Vsrc)*0.3;
  S.chop=0;if(c.br&&S.Vdc>750){S.chop=Math.min(1,(S.Vdc-745)/15);dV-=S.chop*400;}
  S.Vdc+=dV*dt;
  S.brT+=((40+S.chop*260)-S.brT)*dt*0.15;
  S.rip=(c.pl?95:14)*Math.max(0.05,Math.max(0,P));
  if(!c.br&&S.Vdc>=800)trip('OV');
  if(c.pl&&P>0.45){S.plT+=dt;if(S.plT>5)trip('PHL');}else S.plT=Math.max(0,S.plT-dt*0.5);
  // heat sink
  const ip=S.I/FLA;const loss=0.6*ip*ip+0.085*c.cr*ip+0.03;const R=c.hf?62:26;
  S.Th+=((40+loss*R)-S.Th)*dt*(c.hf?0.05:0.1);if(S.Th>=95)trip('OH');
  // motor temperature (self-cooled)
  const cool=0.4+0.6*Math.min(1,S.nm);S.Tm+=((40+80*ip*ip/cool)-S.Tm)*dt*0.04;if(S.Tm>=160)trip('OL');
  // reflected wave
  S.refl=Math.max(0,Math.min(0.95,(c.cb-25)/130))*(c.fl?0.2:1);S.Vpk=out&&S.f>0?S.Vdc*(1+S.refl):0;
  if(!RM)S.ph+=dt*S.nm*12;S.wav+=dt*Math.max(0.4,S.f/20);
  if(S.t-S.trT>0.1){S.trT=S.t;S.trF.push(S.f);S.trI.push(S.I);S.trV.push(S.Vdc+(c.pl?S.rip*Math.sin(S.t*37):0));if(S.trF.length>200){S.trF.shift();S.trI.shift();S.trV.shift();}}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  // PWM panel
  const x0=30,x1=290,ym=95,amp=55;
  g+=`<text x="${x0}" y="22" opacity=".8">output: PWM volts (grey) and motor current (red)</text>`;
  g+=`<line x1="${x0}" y1="${ym}" x2="${x1}" y2="${ym}" stroke="currentColor" opacity=".15"/>`;
  const out=!S.trip&&S.f>0.3;
  if(out){const m=Math.min(1,(S.f/60)*(650/Math.max(400,S.Vdc)));const nc=3*c.cr;const N=900;let d='',prev=0;const ph0=S.wav*2*Math.PI;
    for(let i=0;i<=N;i++){const u=i/N*2;const ref=m*Math.sin(2*Math.PI*u+ph0);const tri=Math.abs(((u*nc)%1)*4-2)-1;const v=ref>tri?1:-1;const X=x0+i/N*(x1-x0);const Y=ym-v*amp*0.75;
      if(i===0)d=`M${X.toFixed(1)},${Y}`;else if(v!==prev)d+=`L${X.toFixed(1)},${(ym-prev*amp*0.75)}L${X.toFixed(1)},${Y}`;prev=v;}
    d+=`L${x1},${ym-prev*amp*0.75}`;g+=`<path d="${d}" fill="none" stroke="currentColor" stroke-width=".7" opacity=".35"/>`;
    let dv='',di='';const Ia=Math.min(1,S.I/(FLA*1.6));const pf=Math.atan2(0.33,Math.max(0.05,Math.abs(S.T)));
    for(let i=0;i<=200;i++){const u=i/200*2;const X=x0+i/200*(x1-x0);dv+=(i?'L':'M')+X.toFixed(1)+','+(ym-m*amp*0.75*Math.sin(2*Math.PI*u+ph0)).toFixed(1);di+=(i?'L':'M')+X.toFixed(1)+','+(ym-Ia*amp*Math.sin(2*Math.PI*u+ph0-pf*(S.T<0?-1:1)-(S.T<0?Math.PI:0))).toFixed(1);}
    g+=`<path d="${dv}" fill="none" stroke="#5B6670" stroke-width="1.2" stroke-dasharray="3 2"/><path d="${di}" fill="none" stroke="#E0533A" stroke-width="2"/>`;
    g+=`<text x="${x0}" y="${ym+amp+14}">2 cycles at ${S.f.toFixed(1)} Hz · ${c.cr} kHz carrier (drawn slowed: ${nc} pulses per cycle shown, ${Math.round(c.cr*1000/Math.max(1,S.f))} real)</text>`;}
  else g+=`<text x="${(x0+x1)/2}" y="${ym+4}" text-anchor="middle" opacity=".6">${S.trip?'output off: tripped '+S.trip:'output off'}</text>`;
  // trends
  const tx0=330,tx1=548;let y0=24,y1=104;
  g+=`<text x="${tx0}" y="${y0-8}"><tspan fill="#3E86C9">Hz</tspan> · <tspan fill="#E0533A">amps</tspan> (last 20 s)</text>`;
  for(const v of [0,30,60])g+=`<line x1="${tx0}" y1="${y1-v/60*(y1-y0)}" x2="${tx1}" y2="${y1-v/60*(y1-y0)}" stroke="currentColor" opacity=".07"/><text x="${tx0-3}" y="${y1-v/60*(y1-y0)+3}" text-anchor="end">${v}</text>`;
  g=trend(g,S.trF,tx0,tx1,y0,y1,0,60,'#3E86C9',1.8);g=trend(g,S.trI.map(i=>i/2),tx0,tx1,y0,y1,0,60,'#E0533A',1.6);
  g+=`<text x="${tx1}" y="${y0-8}" text-anchor="end" opacity=".6">amps ÷ 2</text>`;
  y0=140;y1=224;const YV=v=>y1-(Math.max(500,Math.min(850,v))-500)/350*(y1-y0);
  g+=`<text x="${tx0}" y="${y0-8}" fill="#8E6FC1">DC bus, V</text>`;
  for(const v of [500,650])g+=`<line x1="${tx0}" y1="${YV(v)}" x2="${tx1}" y2="${YV(v)}" stroke="currentColor" opacity=".07"/><text x="${tx0-3}" y="${YV(v)+3}" text-anchor="end">${v}</text>`;
  g+=`<line x1="${tx0}" y1="${YV(750)}" x2="${tx1}" y2="${YV(750)}" stroke="#E08A2A" stroke-dasharray="3 3"/><text x="${tx1}" y="${YV(750)-2}" text-anchor="end" fill="#B06A1A">chopper 750</text>`;
  g+=`<line x1="${tx0}" y1="${YV(800)}" x2="${tx1}" y2="${YV(800)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${tx1}" y="${YV(800)-2}" text-anchor="end" fill="#B4235A">OV trip 800</text>`;
  g=trend(g,S.trV,tx0,tx1,y0,y1,500,850,'#8E6FC1',1.6);
  // heat sink bar
  g+=`<text x="${x0}" y="214">heat sink</text><rect x="${x0+60}" y="206" width="${(x1-x0-60)*Math.min(1,(S.Th-20)/80)}" height="8" fill="${S.Th>85?'#B4235A':'#E08A2A'}"/><rect x="${x0+60}" y="206" width="${x1-x0-60}" height="8" fill="none" stroke="currentColor" opacity=".4"/><text x="${x1}" y="226" text-anchor="end">${Math.round(S.Th)} °C / trip 95</text>`;
  g+=`<text x="${x0}" y="246">motor peak</text><rect x="${x0+60}" y="238" width="${(x1-x0-60)*Math.min(1,S.Vpk/1700)}" height="8" fill="${S.Vpk>1000?'#B4235A':'#3E86C9'}"/><rect x="${x0+60}" y="238" width="${x1-x0-60}" height="8" fill="none" stroke="currentColor" opacity=".4"/><line x1="${x0+60+(x1-x0-60)*1000/1700}" y1="234" x2="${x0+60+(x1-x0-60)*1000/1700}" y2="250" stroke="#B4235A"/><text x="${x1}" y="260" text-anchor="end">${Math.round(S.Vpk)} V / standard motor 1,000</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const X0=-8,X1=8,YB=-7,Z0=-12,Z1=12;
function draw(){const c=cfg();let g='';const fp=S.t*30;const out=!S.trip&&S.f>0.3;const pw=true;
  const hot=t=>lerpC('#3A4048','#F07C1B',(t-50)/45);
  // heat sink behind the back plate, fan on top
  {let fins='';for(let x=X0+0.3;x<=X1-0.2;x+=1.0)fins+=boxS(x,x+0.25,YB-3,YB,-11.5,Z1+0.8,['#C8D0D7',lerpC('#A3ADB7','#E87A62',(S.Th-60)/40),'#B9C1C9']);
   g+=part(12,boxS(X0,X1,YB-3.2,YB-3,-11.5,Z1+0.8,['#B9C1C9','#8E99A4','#A3ADB7'])+fins);
   const fs=c.hf?0:(out||S.Th>45?1:0);const fa=S.t*fs*14;
   g+=part(13,boxS(-5,5,YB-3,YB,Z1+0.8,Z1+2.2,['#5B6670','#3A4048','#4A525C'])+[-2.4,2.4].map(x=>polyS(zEnd(x,YB-1.5,Z1+2.22,1.2),`fill="#2A3036" ${ES}`)+(()=>{let q='';for(let k=0;k<4;k++){const a2=fa+k*Math.PI/2;q+=`<path d="${path3([[x,YB-1.5,Z1+2.24],[x+Math.cos(a2)*1.1,YB-1.5+Math.sin(a2)*1.1,Z1+2.24]])}" stroke="${c.hf?'#B4235A':'#A3ADB7'}" stroke-width="1.1"/>`;}return q;})()).join('')+(c.hf?tYp(0,YB,Z1+1.2,'SEIZED',1,'#E87A62'):''));}
  // enclosure: back, left wall, floor
  g+=part(1,polyS([[X0,YB,Z0],[X1,YB,Z0],[X1,YB,Z1],[X0,YB,Z1]],`fill="#E3E6E9" ${ES}`)+polyS([[X0,YB,Z0],[X0,0,Z0],[X0,0,Z1],[X0,YB,Z1]],`fill="#C8CDD2" ${ES}`)+polyS([[X0,YB,Z0],[X1,YB,Z0],[X1,0,Z0],[X0,0,Z0]],`fill="#D5D9DD" ${ES}`)
    +boxS(X0-0.5,X0,YB-0.5,0,Z0-0.5,Z1+0.5,['#B9C1C9','#9AA4AE','#A9B2BA'])+boxS(X0,X1,YB-0.5,YB,Z1,Z1+0.5,['#B9C1C9','#9AA4AE','#A9B2BA']));
  // glands and cables below
  const pl=c.pl;
  g+=part(3,polyS(zCyl(-5.6,-4.5,0.9,Z0-1.4,Z0),`fill="#8E99A4" ${ES}`)+polyS(zCyl(-5.6,-4.5,0.75,Z0-4,Z0-1.4),`fill="#4A525C" ${ES}`));
  g+=part(14,polyS(zCyl(4.6,-4.5,1,Z0-1.4,Z0),`fill="#8E99A4" ${ES}`)+polyS(zCyl(4.6,-4.5,0.85,Z0-4,Z0-1.4),`fill="#9C7C17" ${ES}`)+(()=>{let s='';for(let z=Z0-3.8;z<Z0-1.5;z+=0.45)s+=`<path d="${path3([[3.8,-3.8,z],[5.4,-3.8,z+0.3]])}" stroke="#6B5410" stroke-width=".4"/>`;return s;})());
  // input wires terminals → rectifier
  const LX=[-7,-5.6,-4.2],OX=[3.2,4.6,6];
  LX.forEach((x,i)=>{const dead=pl&&i===2;g+=pipe([[x,-5,-9.6],[x,-5,-7]],dead?'#B9C1C9':PHC[i],1.2);g+=pipe([[-5.6+(i-1)*0.4,-4.5,Z0],[x,-5,-11]],dead?'#B9C1C9':PHC[i],1.2);});
  // output wires IGBT → U V W → cable
  OX.forEach((x,i)=>{g+=pipe([[x,-5,-7.5],[x,-5,-9.6]],PHC[i],1.2);g+=pipe([[x,-5,-11],[4.6+(i-1)*0.4,-4.5,Z0]],PHC[i],1.2);});
  // rectifier
  g+=part(4,boxS(-7.6,-3.4,YB,-4,-7,-3.8,['#6E7F90','#3A4048','#5B6670'])+tYp(-5.5,-4,-5.6,'DIODES',1.1,'#E3E6E9'));
  // pre-charge
  g+=part(5,boxS(-2.8,-0.4,YB,-4.6,-6.8,-4.8,['#8E99A4','#5B6670','#6E7F90'])+polyS(xCyl(-2.6,-0.6,-5.7,-4.3,0.45),`fill="#C98A4A" ${ES}`)+boxS(-1.4,-0.6,-5.2,-4.6,-6.4,-5.6,[S.Vdc>500?'#2F9E5B':'#B4235A','#24804A','#2F9E5B']));
  // brake chopper
  g+=part(10,boxS(-2.8,-0.4,YB,-4.6,-8.8,-7.4,[S.chop>0.05?'#F07C1B':'#6E7F90','#3A4048','#5B6670'])+tYp(-1.6,-4.6,-8.4,'BRK',0.9,'#fff'));
  // IGBT with gate driver
  g+=part(9,boxS(0.6,7.4,YB,-4,-7.5,-3.6,[hot(S.Th),'#2A3036','#3A4048'])+tYp(4,-4,-6,'IGBT',1.4,'#E3E6E9')+boxS(0.8,7.2,YB+0.2,-4.4,-3.6,-3.2,['#4FA36E',PCB,'#3E8A5A']));
  // DC bus bars
  g+=pipe([[-5.5,-3.6,-3.8],[-5.5,-3.6,-3.1],[6,-3.6,-3.1],[6,-3.6,-3.6]],DCP,1.1)+pipe([[-4.5,-3.3,-3.8],[-4.5,-3.3,-2.6],[5,-3.3,-2.6],[5,-3.3,-3.6]],DCN,1.1);
  if(out&&!RM){g+=flow([[-5.5,-3.6,-3.1],[6,-3.6,-3.1]],'#fff',0.5,S.P>=0?fp:-fp);}
  // capacitors
  g+=part(6,[-6.6,-4.6,-2.6,-0.6].map(x=>polyS(zCyl(x,-5.2,0.9,-2.4,4.2),`fill="#3E86C9" ${ES}`)+polyS(zEnd(x,-5.2,4.2,0.9),`fill="#C8D0D7" ${ES}`)+`<path d="${path3([[x-0.5,-5.2,4.2],[x+0.5,-5.2,4.2]])}M${path3([[x,-5.7,4.2],[x,-4.7,4.2]]).slice(1)}" stroke="#5B6670" stroke-width=".4"/>`+tYp(x,-4.3,0.6,'−',1.4,'#E3E6E9')).join(''));
  // control board + I/O
  g+=part(7,boxS(1,7.4,YB+0.2,-6.2,-1.3,5.4,['#4FA36E',PCB,'#3E8A5A'])+boxS(2,3.6,-6.2,-5.6,2.6,4,['#3A4048','#2A3036','#2A3036'])+boxS(4.4,6.6,-6.2,-5.8,1,2,['#3A4048','#2A3036','#2A3036'])+boxS(2.2,3.2,-6.2,-5.9,0.2,1,['#C9A227','#9C7C17','#B08D1C'])+polyS([[1.2,-6.2,4.6],[2,-6.2,4.6],[2,-6.2,5],[1.2,-6.2,5]],`fill="${out?'#7CFF9E':'#3E5A48'}"`));
  g+=part(8,boxS(1.3,7.2,-6.2,-4.6,-2.4,-1.3,['#E3E6E9','#A3ADB7','#C8D0D7'])+(()=>{let s='';for(let k=0;k<8;k++){const x=1.7+k*0.7;s+=polyS(zEnd(x,-5.4,-1.3,0.22),`fill="#7E8893"`);}return s;})()+pipe([[2,-5,-2.4],[2,-4.2,-2.9],[-8,-4.2,-2.9]],'#3E86C9',0.5)+pipe([[2.7,-5,-2.4],[2.7,-4,-3.0],[-8,-4,-3.0]],'#E2C25A',0.5));
  // terminals
  g+=part(3,LX.map((x,i)=>boxS(x-0.6,x+0.6,-6,-3.2,-11,-9.6,['#E3E6E9','#A3ADB7','#C8D0D7'])+tYp(x,-3.2,-10.6,'L'+(i+1),0.9,'#3A4048')).join(''));
  g+=part(10,[['+',-1.2],['BR',0.2]].map(o=>boxS(o[1]-0.6,o[1]+0.6,-6,-3.2,-11,-9.6,[o[0]==='BR'&&S.chop>0.05?'#F07C1B':'#E3E6E9','#A3ADB7','#C8D0D7'])+tYp(o[1],-3.2,-10.6,o[0],0.9,'#3A4048')).join('')+(c.br?pipe([[-1.2,-4.5,-9.6],[-1.2,-2,-9],[0.2,-2,-9],[0.2,-4.5,-9.6]],lerpC('#7E8893','#E0533A',(S.brT-40)/200),0.6):''));
  g+=part(11,OX.map((x,i)=>boxS(x-0.6,x+0.6,-6,-3.2,-11,-9.6,['#E3E6E9','#A3ADB7','#C8D0D7'])+tYp(x,-3.2,-10.6,'UVW'[i],0.9,'#3A4048')).join(''));
  if(pl)g+=tYp(-4.2,-3,-8.4,'OPEN',0.9,'#B4235A');
  if(out&&!RM)OX.forEach(x=>{g+=flow([[x,-5,-7.5],[x,-5,-9.6]],'#fff',0.5,fp);});
  if(!RM&&S.Vdc>100)LX.forEach((x,i)=>{if(!(pl&&i===2)&&S.P>0.02)g+=flow([[x,-5,-9.6],[x,-5,-7]],'#fff',0.5,fp);});
  // front cover top piece with keypad
  g+=part(1,boxS(X0,X1,-0.6,0,6.2,Z1,['#D5D9DD','#B9C1C9','#E3E6E9'])+cutS([[X0,0,6.2],[X1,0,6.2],[X1,0,6.6],[X0,0,6.6]]));
  g+=part(2,polyS([[-3,0,7.4],[5,0,7.4],[5,0,11.4],[-3,0,11.4]],`fill="#3A4048" ${ES}`)+polyS([[-2.4,0,9.4],[4.4,0,9.4],[4.4,0,11],[-2.4,0,11]],`fill="${S.trip?'#E87A62':'#9FD3B0'}"`)+tYp(1,0,9.8,S.trip?'FAULT '+S.trip:S.f.toFixed(1)+' Hz',1.3,'#1E2A22')
    +[[-1.6,'#2F9E5B'],[0.4,'#C8362A'],[2.4,'#C8D0D7']].map(b=>polyS(circ(b[0],8.3,0.5,12).map(p=>[p[0],0,p[2]]),`fill="${b[1]}" ${ES}`)).join(''));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('hzV').textContent=c.hz+' Hz ('+Math.round(c.hz*30)+' rpm sync)';$('acV').textContent=c.ac+' s';$('dcV').textContent=c.dc+' s';$('crV').textContent=c.cr+' kHz';$('cbV').textContent=c.cb+' ft';
  $('bRun').textContent=S.run?'Stop (ramp)':'Run';
  const rpm=S.nm*1800;$('roF').textContent=S.f.toFixed(1)+' Hz · '+Math.round(rpm)+' rpm';$('roI').textContent=Math.round(S.I)+' A · '+Math.round(S.T*100)+'%';
  $('roD').textContent=Math.round(S.Vdc)+' V · '+Math.round(S.Vpk)+' V';$('roH').textContent=Math.round(S.Th)+' · '+Math.round(S.Tm)+' °C';
  const ns=[];let cls='ok';const out=!S.trip&&S.f>0.3;
  const TX={OV:`Tripped OV (DC bus overvoltage): decelerating the ${S.lt==='fan'?'big fan':'load'} faster than friction can slow it made the motor a generator, and with no braking resistor the energy pumped the DC bus to 800 V. Lengthen decel, coast to stop, or fit a brake resistor.`,
    OH:'Tripped OH (heat sink overtemperature): '+(c.hf?'the fan has failed, so the fins get no airflow.':'carrier frequency and current are making more heat than the heat sink can shed.')+' Let it cool before resetting.',
    PHL:'Tripped input phase loss: with only two phases the rectifier can\'t keep the DC bus up under load, and the capacitor ripple current climbs. Check input fuses and lugs.',
    OL:'Tripped OL (motor thermal model): running at full current at low speed means the shaft fan isn\'t moving enough air to cool the motor.'};
  if(S.trip){cls='warn';ns.push(TX[S.trip]);}
  if(S.rstMsg>0){cls='warn';ns.push('Reset refused: still too hot.');}
  if(out){
    if(S.cl&&S.T>0){cls='warn';ns.push(`At current limit (150%, ${Math.round(S.I)} A): the drive is holding the ramp (stall prevention) because accel is too fast for this load. Lengthen the accel time.`);}
    if(S.cl&&S.T<0){cls='warn';ns.push('At regen limit: the drive is holding the decel to protect the DC bus.');}
    if(S.T<-0.05){cls='warn';ns.push(`Regenerating: the load is overhauling the motor and pushing ${Math.round(-S.P*37)} kW back into the DC bus (${Math.round(S.Vdc)} V).`+(c.br&&S.chop>0.05?' The brake chopper is dumping it into the resistor.':''));}
    if(c.pl&&S.P>0.05){cls='warn';ns.push(`Input phase lost: DC bus ripple about ±${Math.round(S.rip)} V. The drive will trip if the load stays above about 45%.`);}
    if(S.Vpk>1000){cls='warn';ns.push(`Reflected wave: ${c.cb} ft of cable lets the pulse edges double up at the motor, about ${Math.round(S.Vpk)} V peak. That stresses standard motor insulation (1,000 V); use an inverter-duty motor (about 1,430 V) or a dV/dt filter.`);}
    if(c.hf&&S.Th>70){cls='warn';ns.push(`Heat sink fan failed: ${Math.round(S.Th)} °C and rising, trip at 95 °C.`);}
    if(c.cr>=12&&S.I>30)ns.push(`At ${c.cr} kHz the motor is quieter but the IGBTs switch more often and run hotter. Many drives derate current above 4–8 kHz.`);
    if(c.cr<=2)ns.push('2 kHz carrier: coolest for the drive, but the motor whines audibly.');
    if(S.lt==='cv'&&S.f<25&&S.Tm>110){cls='warn';ns.push(`Constant-torque load at ${S.f.toFixed(0)} Hz: full current, but the motor's own fan is slow, so the motor is at ${Math.round(S.Tm)} °C. Add a separate blower or derate.`);}
    if(!ns.length){if(Math.abs(S.f-c.hz)>0.2&&S.run)ns.push(`Ramping to ${c.hz} Hz: ${S.f.toFixed(1)} Hz, ${Math.round(S.I)} A.`);
      else if(S.run){const pw=S.lt==='fan'?Math.round(Math.pow(S.f/60,3)*100):Math.round(S.f/60*100);ns.push(`Running at ${S.f.toFixed(1)} Hz, ${Math.round(rpm)} rpm. Volts per hertz holds flux constant (${Math.round(S.f*7.67)} V out).`+(S.lt==='fan'?` Fan power is about ${pw}% of full speed's (affinity law).`:''));}
      else ns.push('Ramping down to stop.');}}
  else if(!S.trip)ns.push(S.nm>0.01?'Output off; the load is coasting.':'Ready. Press Run: the drive ramps the frequency up and the motor follows it with a little slip.');
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,4);
select(1,false);
})();
