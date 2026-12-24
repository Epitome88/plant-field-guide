const G=2.6;
//@COMMON
const PH=['#7A4A2A','#E08A2A','#D8B830'],CTL='#D24A3C',ON='#2F9E5B',GRY='#B9C1C9';
initSvg(null);
CO={L:-80,R:98,top:-58,bot:54,gap:14.5};
const FLA=60,NS=1800;
const S={lt:'pu',brk:true,arm:false,stopT:0,startT:0,s:1,t:0,ph:0,ol:0,olTrip:false,md:'dol',vss:0.4,byp:false,I:[0,0,0],Vb:1,Vm:0,Vc:1,chT:0,chat:false,arcs:0,trI:[],trN:[],trT:0,pole:40,cmd:false};
const cfg=()=>({ld:+$('ld').value,iv:+$('iv').value/100,rt:+$('rt').value,cl:+$('cl').value,os:+$('os').value,cv:+$('cv').value/100,cf:$('cf').checked,pc:$('pc').checked,wd:$('wd').checked});
PARTS=[
{n:1,name:'Enclosure',c:'#C8CDD2',a:()=>[-13,-4,10],does:'Steel box that keeps out dust, water and fingers. Here the door is removed and the right wall is ghosted so you can see in.',fails:'Door left open or gaskets torn: dust and moisture get on contacts. Missing knockout plugs let in rodents.',tip:'In an MCC each starter is a withdrawable "bucket" stabbed onto the vertical bus.',spec:'NEMA 12 (indoor, dust-tight); NEMA 4X for washdown.'},
{n:2,name:'Line terminals',c:PH[0],a:()=>[-6,-5,11],does:'Lugs where the incoming three-phase feeders land.',fails:'Loose or under-torqued lugs heat, oxidise and burn. This is the number-one starter failure.',tip:'Use the torque value on the label and an IR scan under load. Compare phases to each other.',spec:'Copper or Al-rated lugs, 75 °C.'},
{n:3,name:'Motor circuit protector',c:'#3A4048',a:()=>[-6,-3,8],does:'Instantaneous-trip breaker sized to the starting current. It clears short circuits and ground faults, and also serves as the disconnect.',fails:'Set too low: trips on start inrush. Set too high: a fault isn\'t cleared fast enough.',tip:'An MCP is only listed as part of a tested combination with a specific starter and overload relay.',spec:'100 A frame, magnetic trip adjustable 7–13× FLA.'},
{n:4,name:'Disconnect handle',c:'#E2C25A',a:()=>[13.6,-4.5,8.5],does:'Operates the breaker through the side wall. It interlocks with the door and has a padlock hasp.',fails:'Linkage bent or out of adjustment: the handle reads OFF while the breaker is still ON.',tip:'That is why you always test for absence of voltage after locking out.',spec:'Lockable with up to three padlocks.'},
{n:5,name:'Control power transformer',c:'#6E7F90',a:()=>[4.5,-3.5,9],does:'Steps 480 V down to 120 V for the coil, pushbuttons and pilot light.',fails:'Undersized: voltage sags when the coil inrushes and the contactor chatters.',tip:'Size it for the coil\'s inrush VA, not its sealed VA.',spec:'150 VA, 480:120 V.'},
{n:6,name:'Control fuses',c:'#C8D0D7',a:()=>[9.5,-3.5,8.8],does:'Protect the transformer primary and the 120 V control circuit.',fails:'A blown secondary fuse kills the whole control circuit: nothing happens on Start.',tip:'Measure across the fuse with power on: line voltage across a fuse means it\'s open.',spec:'Class CC, 1.5 A primary, 1.6 A secondary.'},
{n:7,name:'Main contactor',c:'#4E7DB0',a:()=>[-6,-2.5,3.5],does:'Three spring-loaded power poles that close when the coil pulls the armature in and open by spring when the coil drops out.',fails:'Pitted or eroded contacts run hot on one phase. Contacts can also weld shut after a short circuit or heavy chatter.',tip:'Measure millivolt drop across each pole under load. One pole much higher than the others is a bad contact.',spec:'NEMA size 3, 90 A.'},
{n:8,name:'Coil',c:'#2F9E5B',a:()=>[-8.5,-2.5,1.5],does:'Electromagnet that pulls in the armature. It has to see at least 85% of rated voltage to pull in reliably.',fails:'Low voltage: chatters or hums and burns out. An open coil does nothing.',tip:'Check volts at A1–A2 while someone presses Start, not just at the transformer.',spec:'120 V AC; about 200 VA inrush, 20 VA sealed.'},
{n:9,name:'Auxiliary contact',c:'#C8D0D7',a:()=>[-1.3,-3,3],does:'A small normally open contact that moves with the armature. It seals in around the Start button and feeds the run light or a PLC input.',fails:'Bad aux contact: the motor runs only while you hold Start.',tip:'Terminals 13–14 are normally open, 21–22 normally closed.',spec:'10 A, 1 NO + 1 NC.'},
{n:10,name:'Soft starter',c:'#3A4048',a:()=>[-6,-2,-3.5],does:'Back-to-back SCR pairs on each phase. They delay firing in each half-cycle to raise the motor voltage from an initial value to full, holding current under a set limit.',fails:'A shorted SCR causes single phasing or a "shorted SCR" fault. A clogged heat sink overheats it.',tip:'Torque falls with the square of voltage. At 40% voltage you get only 16% of full-voltage torque.',spec:'Starts at 20–80% voltage, 1–30 s ramp, 150–500% current limit.'},
{n:11,name:'Bypass contactor',c:'#4E7DB0',a:()=>[1.5,-3,-3.8],does:'Closes when the motor reaches speed so the current skips the SCRs, which would otherwise dissipate about 1 W per amp per phase.',fails:'Bypass fails to close: the soft starter overheats and trips.',tip:'Many soft starters have the bypass built in. Watch for the bypass-closed indication.',spec:'AC-1 rated.'},
{n:12,name:'Overload relay',c:'#C9A227',a:()=>[-6.5,-3,-8.5],does:'Models motor heating from current. When the model says the motor is too hot it opens its normally closed contact (95–96) in the coil circuit.',fails:'Dial set wrong: nuisance trips (too low) or no protection (too high). Bimetal heaters in the wrong size do the same.',tip:'Set it to nameplate FLA. Don\'t keep turning it up to stop trips; find out why it\'s tripping.',spec:'Electronic, class 10, 30–90 A, phase-loss trip.'},
{n:13,name:'Terminal blocks and motor leads',c:'#8E99A4',a:()=>[-1,-4,-11],does:'Land the motor leads (T1, T2, T3) and the field control wiring.',fails:'Loose screws, wrong ferrules, wires nicked when stripping.',tip:'Swap any two motor leads to reverse rotation. Bump-test direction before coupling.',spec:'T1–T3 power, 1–20 control.'},
{n:14,name:'Start and stop pushbuttons',c:'#2F9E5B',a:()=>[13.5,-3.5,2.7],does:'Stop is normally closed and Start is normally open. Together with the aux contact they make three-wire control.',fails:'A broken Stop wire stops the motor, which is fail-safe. A shorted Start runs it on its own, which is not.',tip:'An E-stop should drop a safety relay, not just the coil circuit, where risk assessment requires it.',spec:'22 mm, NEMA 4X.'},
{n:15,name:'Run light and reset',c:'#5FBF85',a:()=>[13.5,-3.5,-2.3],does:'The green light shows the contactor is closed. The blue button resets the overload relay through the side wall.',fails:'Burnt-out lamp: the motor looks off when it isn\'t. Use LED lamps and a push-to-test.',tip:'A run light shows the coil is energised, not that the motor is turning.',spec:'120 V LED.'}
];
wireUI();legend();
seg('data-md',v=>{S.md=v;});seg('data-lt',v=>{S.lt=v;});
$('bStart').addEventListener('click',()=>{S.startT=0.6;});
$('bStop').addEventListener('click',()=>{S.stopT=0.6;});
$('bRst').addEventListener('click',()=>{if(S.ol<0.6){S.olTrip=false;}else S.rstMsg=2.5;});
$('bBrk').addEventListener('click',()=>{S.brk=!S.brk;$('bBrk').textContent=S.brk?'Open disconnect':'Close disconnect';});
function Tm(s,V){s=Math.max(1e-4,s);const sm=0.0665;return (2*2.5/(s/sm+sm/s)+1.6*s*s)*V*V;}
function Ic(s,V){const a=0.0863;const Ir=V*350*s/Math.sqrt(s*s+a*a);const Im=0.33*FLA*V*V;return Math.sqrt(Ir*Ir+Im*Im);}
function TL(s,c){const n=1-s;const L=c.ld/100;return S.lt==='cv'?L*(0.35+0.65*Math.min(1,n*5)):L*(0.08+0.92*n*n);}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;S.startT=Math.max(0,S.startT-dt);S.stopT=Math.max(0,S.stopT-dt);S.rstMsg=Math.max(0,(S.rstMsg||0)-dt);
  // control circuit
  const ctl=S.brk&&!c.cf;S.Vc=ctl?c.cv*(1-(1-S.Vb)*1.0):0;
  const cmd=ctl&&S.stopT<=0&&!S.olTrip&&(S.startT>0||S.arm||S.chat);S.cmd=cmd;
  S.chat=false;
  if(cmd){if(S.Vc>=0.85)S.arm=true;else if(S.Vc>=0.6){S.chat=true;S.chT+=dt;if(S.chT>0.07){S.chT=0;S.arm=!S.arm;S.arcs++;}}else S.arm=false;}
  else S.arm=false;
  // power poles
  if(!c.wd)S.wl=false;else if(S.arm)S.wl=true;const closed=S.arm;
  let ph=[closed||S.wl,closed||S.wl,closed];
  if(!S.brk)ph=[false,false,false];
  const nClosed=ph.filter(x=>x).length;const live=nClosed===3,sp=nClosed===2;
  // soft starter
  if(S.md==='ss'&&live){if(!S.byp){const tgt=c.iv+(1-c.iv)*Math.min(1,(S.rampT||0)/c.rt);S.rampT=(S.rampT||0)+dt;
      S.vss=Math.min(tgt,S.vss+dt*2);const Inow=Ic(S.s,Math.max(0.05,S.vss)*S.Vb);const lim=c.cl/100*FLA;if(Inow>lim)S.vss=Math.max(0.05,S.vss*lim/Inow);S.ilim=Inow>=lim*0.98;
      if(S.vss>=0.985&&S.s<0.04)S.byp=true;}}
  else{S.byp=false;S.rampT=0;S.vss=c.iv;}
  const Vapp=(S.md==='ss'&&!S.byp)?S.vss:1;
  // motor
  const V=S.Vb*Vapp*(c.pc?0.985:1);S.Vm=(live||sp)?V:0;
  let tm=0;if(live)tm=Tm(S.s,V);else if(sp)tm=Tm(S.s,V)*(S.s<0.5?0.58:0.03);
  const tl=TL(S.s,c);
  if(live||sp)S.s=Math.max(0.0005,Math.min(1,S.s-(tm-tl)*dt/0.6));else S.s=Math.min(1,S.s+dt*0.45);
  let I=(live||sp)?Ic(S.s,V):0;let Ia=I,Ib=I,Icc=I;
  if(sp){Ia=I*1.73;Ib=I*1.73;Icc=0;}else if(live&&c.pc){Ia=I*1.18;Ib=I*0.92;Icc=I*0.92;}
  S.I=[Ia,Ib,Icc];const Imax=Math.max(Ia,Ib,Icc);
  // supply dip (weak source)
  const tgtVb=1-0.015*((Ia+Ib+Icc)/3)/FLA;S.Vb+=(tgtVb-S.Vb)*Math.min(1,dt*20);
  // overload relay: electronic, class 10, pickup 115% of dial, phase loss
  const ratio=Imax/(c.os*1.15);
  if(ratio>1)S.ol=Math.min(1,S.ol+dt*(ratio*ratio-1)/(S.s>0.2?240:35));else S.ol=Math.max(0,S.ol-dt*0.02);
  if(sp&&Imax>5)S.ol=Math.min(1,S.ol+dt*0.12);
  if(S.ol>=1)S.olTrip=true;
  // contact heating
  S.pole+=((40+(c.pc?Math.pow(Ia/FLA,2)*70:Math.pow(Imax/FLA,2)*8))-S.pole)*dt*0.08;
  if(!RM)S.ph+=dt*(1-S.s)*8;
  if(S.t-S.trT>0.1){S.trT=S.t;S.trI.push(Imax);S.trN.push((1-S.s)*NS);if(S.trI.length>200){S.trI.shift();S.trN.shift();}}
  S.live=live;S.sp=sp;S.Imax=Imax;}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=290,y0=16,y1=150;
  for(const v of [0,100,200,300,400]){const y=y1-v/400*(y1-y0);g+=`<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${y+3}" text-anchor="end">${v}</text>`;}
  const yfl=y1-c.os*1.15/400*(y1-y0);g+=`<line x1="${x0}" y1="${yfl}" x2="${x1}" y2="${yfl}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1}" y="${yfl-3}" text-anchor="end" fill="#B4235A">OL pickup ${Math.round(c.os*1.15)} A</text>`;
  if(S.md==='ss'){const yc=y1-c.cl/100*FLA/400*(y1-y0);g+=`<line x1="${x0}" y1="${yc}" x2="${x1}" y2="${yc}" stroke="#8E6FC1" stroke-dasharray="2 4"/><text x="${x0+2}" y="${yc-3}" fill="#8E6FC1">current limit</text>`;}
  g=trend(g,S.trN.map(n=>n/1800*400),x0,x1,y0,y1,0,400,'#3E86C9',1.6);
  g=trend(g,S.trI,x0,x1,y0,y1,0,400,'#E0533A',2);
  g+=`<text x="${x0}" y="${y0-5}" fill="#E0533A">current, A</text><text x="${x0+80}" y="${y0-5}" fill="#3E86C9">speed (0–1800 rpm)</text><text x="${(x0+x1)/2}" y="${y1+14}" text-anchor="middle" opacity=".7">last 20 s</text>`;
  g+=`<rect x="${x0}" y="${y1+24}" width="${(x1-x0)*S.ol}" height="7" fill="#B4235A"/><rect x="${x0}" y="${y1+24}" width="${x1-x0}" height="7" fill="none" stroke="currentColor" opacity=".4"/><text x="${x0}" y="${y1+42}">overload relay thermal model</text>`;
  // ladder rung
  const lx0=320,lx1=548,ry=50,ry2=124;const ctl=S.brk&&!c.cf;
  const hot=(b,col)=>b?(col||ON):'currentColor';
  const stopOK=S.stopT<=0,olOK=!S.olTrip,stA=S.startT>0;
  const p1=ctl,p2=p1&&stopOK,p3=p2&&(stA||S.arm),p4=p3&&olOK;
  g+=`<text x="${lx0}" y="${ry-34}" opacity=".8">120 V control rung</text>`;
  g+=`<line x1="${lx0}" y1="${ry-22}" x2="${lx0}" y2="${ry2+40}" stroke="${hot(p1)}" stroke-width="2"/><line x1="${lx1}" y1="${ry-22}" x2="${lx1}" y2="${ry2+40}" stroke="currentColor" stroke-width="2"/>`;
  g+=`<text x="${lx0}" y="${ry-26}" text-anchor="middle">X1${c.cf?' (fuse open)':''}</text><text x="${lx1}" y="${ry-26}" text-anchor="middle">X2</text>`;
  const ct=(x,y,nc,closedNow,lab,live)=>{const col=live?ON:'currentColor';return `<line x1="${x}" y1="${y-8}" x2="${x}" y2="${y+8}" stroke="${col}" stroke-width="2"/><line x1="${x+8}" y1="${y-8}" x2="${x+8}" y2="${y+8}" stroke="${col}" stroke-width="2"/>${nc?`<line x1="${x-2}" y1="${y+9}" x2="${x+10}" y2="${y-9}" stroke="${col}" stroke-width="1.5"/>`:''}${closedNow?`<rect x="${x}" y="${y-2}" width="8" height="4" fill="${col}"/>`:''}<text x="${x+4}" y="${y+22}" text-anchor="middle">${lab}</text>`;};
  g+=`<line x1="${lx0}" y1="${ry}" x2="${lx0+22}" y2="${ry}" stroke="${hot(p1)}" stroke-width="2"/>`+ct(lx0+22,ry,true,stopOK,'Stop',p1)+`<line x1="${lx0+30}" y1="${ry}" x2="${lx0+60}" y2="${ry}" stroke="${hot(p2)}" stroke-width="2"/>`;
  g+=ct(lx0+60,ry,false,stA,'Start',p2)+`<line x1="${lx0+68}" y1="${ry}" x2="${lx0+100}" y2="${ry}" stroke="${hot(p2&&stA||p3)}" stroke-width="2"/>`;
  g+=`<path d="M${lx0+50} ${ry} V${ry+42} H${lx0+60} M${lx0+68} ${ry+42} H${lx0+90} V${ry}" fill="none" stroke="${hot(p2&&S.arm)}" stroke-width="2"/>`+ct(lx0+60,ry+42,false,S.arm,'M aux',p2);
  g+=ct(lx0+100,ry,true,olOK,'OL',p3)+`<line x1="${lx0+108}" y1="${ry}" x2="${lx0+150}" y2="${ry}" stroke="${hot(p4)}" stroke-width="2"/>`;
  g+=`<circle cx="${lx0+162}" cy="${ry}" r="12" fill="${S.arm?'#5FBF85':'none'}" stroke="${hot(p4,S.chat?'#E08A2A':ON)}" stroke-width="2"/><text x="${lx0+162}" y="${ry+4}" text-anchor="middle" font-weight="700">M</text><line x1="${lx0+174}" y1="${ry}" x2="${lx1}" y2="${ry}" stroke="currentColor" stroke-width="2"/>`;
  g+=`<line x1="${lx0}" y1="${ry2+20}" x2="${lx0+60}" y2="${ry2+20}" stroke="${hot(p1)}" stroke-width="2"/>`+ct(lx0+60,ry2+20,false,S.arm,'M',p1)+`<line x1="${lx0+68}" y1="${ry2+20}" x2="${lx0+150}" y2="${ry2+20}" stroke="${hot(p1&&S.arm)}" stroke-width="2"/><circle cx="${lx0+162}" cy="${ry2+20}" r="10" fill="${S.arm&&p1?'#5FBF85':'none'}" stroke="currentColor" stroke-width="2"/><text x="${lx0+162}" y="${ry2+44}" text-anchor="middle">run light</text><line x1="${lx0+172}" y1="${ry2+20}" x2="${lx1}" y2="${ry2+20}" stroke="currentColor" stroke-width="2"/>`;
  g+=`<text x="${lx0}" y="${ry2+66}">coil ${Math.round(S.Vc*120)} V · pull-in 102 V</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const X0=-13,X1=13,YB=-7,Z0=-12,Z1=12;
function draw(){const c=cfg();let g='';const fl=S.Imax>1&&!RM;const fp=S.t*30;
  // enclosure: back wall, left wall interior, floor, top cut edge
  g+=part(1,polyS([[X0,YB,Z0],[X1,YB,Z0],[X1,YB,Z1],[X0,YB,Z1]],`fill="#E3E6E9" ${ES}`)+polyS([[X0,YB,Z0],[X0,0,Z0],[X0,0,Z1],[X0,YB,Z1]],`fill="#C8CDD2" ${ES}`)+polyS([[X0,YB,Z0],[X1,YB,Z0],[X1,0,Z0],[X0,0,Z0]],`fill="#D5D9DD" ${ES}`)
    +boxS(X0-0.6,X0,YB-0.6,0,Z0-0.6,Z1+0.6,['#B9C1C9','#9AA4AE','#A9B2BA'])+boxS(X0,X1+0.6,YB-0.6,YB,Z1,Z1+0.6,['#B9C1C9','#9AA4AE','#A9B2BA'])
    +polyS([[X0+0.5,YB,Z0+0.5],[X1-0.5,YB,Z0+0.5],[X1-0.5,YB,Z1-0.5],[X0+0.5,YB,Z1-0.5]],`fill="#F2F0EA" stroke="#B9C1C9" stroke-width=".4"`));
  // conduit hubs
  g+=part(2,polyS(zCyl(-6,-4.5,1.1,Z1,Z1+3),`fill="#8E99A4" ${ES}`)+polyS(zEnd(-6,-4.5,Z1+3,1.1),`fill="#5B6670" ${ES}`));
  // line wires from hub to lugs
  const PX=[-8.6,-6,-3.4];
  PX.forEach((x,i)=>{g+=pipe([[-6+(i-1)*0.5,-4.5,Z1+2],[-6+(i-1)*0.5,-4.5,Z1-0.3],[x,-4.6,11.6],[x,-4.6,10.9]],PH[i],1.3);});
  // breaker
  g+=part(3,boxS(-10,-2,YB+0.3,-3,6,10.6,['#5B6670','#3A4048','#4A525C'])+tYp(-6,-3,8.6,'MCP 100A',1.6,'#E3E6E9')+boxS(-6.8,-5.2,-3.6,-2.6,7.3,8.2,[S.brk?'#C9A227':'#8E99A4','#9C7C17','#B08D1C'])+tYp(-6,-2.6,6.6,S.brk?'ON':'OFF',1.4,S.brk?'#E2C25A':'#C8D0D7'));
  g+=part(2,PX.map((x,i)=>boxS(x-0.7,x+0.7,-5.4,-3.6,10.6,11.2,['#DCC06A','#B08D1C','#C9A227'])).join(''));
  // linkage to handle
  g+=part(4,polyS(xCyl(-2,13,-4.5,8.5,0.3),`fill="#7E8893" ${ES}`));
  // breaker → contactor wires
  const live=S.brk;PX.forEach((x,i)=>{g+=pipe([[x,-4.6,6],[x,-4.6,5]],PH[i],1.3);});
  // contactor
  const armC=S.arm?'#2F9E5B':(S.chat?'#E08A2A':'#4E7DB0');
  g+=part(7,boxS(-10,-2,YB+0.3,-2.5,0.6,5,['#6E9BC9','#3D6A99','#4E7DB0'])+PX.map((x,i)=>{const pit=c.pc&&i===0;return polyS([[x-0.8,-2.5,2.9],[x+0.8,-2.5,2.9],[x+0.8,-2.5,4.4],[x-0.8,-2.5,4.4]],`fill="${pit?lerpC('#3A4048','#E0533A',(S.pole-40)/80):'#2A3036'}" ${ES}`)+polyS([[x-0.6,-2.5,(S.arm||(S.wl&&i<2))?3.3:3.9],[x+0.6,-2.5,(S.arm||(S.wl&&i<2))?3.3:3.9],[x+0.6,-2.5,(S.arm||(S.wl&&i<2))?3.6:4.2],[x-0.6,-2.5,(S.arm||(S.wl&&i<2))?3.6:4.2]],`fill="${S.wl&&i<2?'#E0533A':'#DCC06A'}"`);}).join('')+tYp(-6,-2.5,5.1,'M',1.6,'#fff'));
  g+=part(8,polyS([[-9.4,-2.5,0.9],[-6.6,-2.5,0.9],[-6.6,-2.5,2.3],[-9.4,-2.5,2.3]],`fill="${armC}" ${ES}`)+tYp(-8,-2.5,1.25,'A1 A2',1.1,'#fff'));
  g+=part(9,boxS(-2,-0.6,YB+0.6,-3,1.4,4.6,['#E3E6E9','#A3ADB7','#C8D0D7'])+tXp(-0.6,-4.5,3,'13-14',0.9,'#3A4048'));
  // contactor → soft starter wires
  PX.forEach((x,i)=>{g+=pipe([[x,-4.6,0.6],[x,-4.6,-0.6]],PH[i],1.3);});
  // soft starter
  const ramping=S.md==='ss'&&S.live&&!S.byp;
  g+=part(10,boxS(-10.4,-1.8,YB+0.3,-2,-6.6,-0.6,['#4A525C','#2A3036','#3A4048'])+(()=>{let s='';for(let k=0;k<7;k++){const x=-10+k*1.2;s+=polyS([[x,YB+0.3,-0.6],[x+0.4,YB+0.3,-0.6],[x+0.4,YB+0.3,-0.2],[x,YB+0.3,-0.2]],`fill="#8E99A4"`);}return s;})()
    +PX.map((x,i)=>polyS([[x-1,-2,-5.2],[x+1,-2,-5.2],[x+1,-2,-2.4],[x-1,-2,-2.4]],`fill="${ramping?lerpC('#5B6670','#F07C1B',0.4+0.4*Math.abs(Math.sin(S.t*12+i))):'#5B6670'}" ${ES}`)+tYp(x,-2,-4.1,'SCR',0.9,'#E3E6E9')).join('')
    +tYp(-6,-2,-1.7,S.md==='ss'?(S.byp?'BYPASS':(S.live?'RAMP '+Math.round(S.vss*100)+'%':'READY')):'DOL MODE',1.2,ramping?'#F2C230':'#C8D0D7'));
  const bypC=(S.byp||(S.md==='dol'&&S.live))?'#2F9E5B':'#4E7DB0';
  g+=part(11,boxS(-1.2,3.4,YB+0.6,-3,-6,-1.4,['#6E9BC9','#3D6A99','#4E7DB0'])+polyS([[-0.6,-3,-4.6],[2.8,-3,-4.6],[2.8,-3,-2.6],[-0.6,-3,-2.6]],`fill="${bypC}" ${ES}`)+tYp(1.1,-3,-3.9,'BYP',1.1,'#fff')+pipe([[-1.8,-4.4,-1.4],[-1.2,-4.4,-1.8]],PH[2],0.9)+pipe([[-1.8,-4.4,-5.8],[-1.2,-4.4,-5.4]],PH[2],0.9));
  // soft starter → overload wires
  PX.forEach((x,i)=>{g+=pipe([[x,-4.6,-6.6],[x,-4.6,-7.6]],PH[i],1.3);});
  // overload relay
  g+=part(12,boxS(-10,-2.8,YB+0.4,-3,-9.8,-7.6,['#E2C25A','#B08D1C','#C9A227'])+polyS(circ(-4.4,-8.7,0.7,14).map(p=>[p[0],-3,p[2]]),`fill="#fff" ${ES}`)
    +path3([[-4.4,-3,-8.7],[-4.4+0.6*Math.cos(-0.5+(c.os-40)/50*3),-3,-8.7+0.6*Math.sin(-0.5+(c.os-40)/50*3)]]).replace(/^/,'<path d="')+'" stroke="#2a2f35" stroke-width=".8"/>'
    +polyS([[-9.4,-3,-9.4],[-7.6,-3,-9.4],[-7.6,-3,-8],[-9.4,-3,-8]],`fill="${S.olTrip?'#E0533A':'#3A4048'}" ${ES}`)+tYp(-8.5,-3,-9,S.olTrip?'TRIP':'OL',1,'#fff'));
  // overload → terminals → conduit
  PX.forEach((x,i)=>{g+=pipe([[x,-4.6,-9.8],[x,-4.6,-10.4]],PH[i],1.3);});
  g+=part(13,PX.map(x=>boxS(x-0.9,x+0.9,YB+0.4,-3.4,-11.4,-10.4,['#8E99A4','#5B6670','#6E7F90'])).join('')+(()=>{let s='';for(let k=0;k<8;k++){const x=1.5+k*1.1;s+=boxS(x,x+0.9,YB+0.6,-4,-11.3,-10.5,['#C8D0D7','#8E99A4','#A3ADB7']);}return s;})()
    +PX.map((x,i)=>pipe([[x,-5,-11.4],[x,-5,-11.9],[-6+(i-1)*0.5,-4.5,-12.4],[-6+(i-1)*0.5,-4.5,-14.5]],PH[i],1.3)).join('')+polyS(zCyl(-6,-4.5,1.1,Z0-3,Z0),`fill="#8E99A4" ${ES}`)+tYp(-6,-3.4,-10.9,'T1 T2 T3',1,'#fff'));
  // flows on power conductors
  if(fl){const segs=[[11.6,10.6],[6,5],[0.6,-0.6],[-6.6,-7.6],[-9.8,-10.4]];PX.forEach((x,i)=>{if(S.I[i]>1)segs.forEach(z=>{g+=flow([[x,-4.6,z[0]],[x,-4.6,z[1]]],'#fff',0.6,fp);});});}
  // control transformer & fuses
  g+=part(5,boxS(2,7,YB+0.4,-3.5,7,10.5,['#8E99A4','#5B6670','#6E7F90'])+polyS(xCyl(2.6,6.4,-3.6,8.75,1.2),`fill="#C98A4A" ${ES}`)+tYp(4.5,-3.5,10.7,'CPT',1.2,'#3A4048'));
  g+=part(6,boxS(8,11.4,YB+0.4,-4,7.4,10.2,['#E3E6E9','#A3ADB7','#C8D0D7'])+[8.9,10.5].map(z=>'').join('')+polyS(xCyl(8.4,11,-4.1,9.3,0.4),`fill="${c.cf?'#B4235A':'#F2F0EA'}" ${ES}`)+polyS(xCyl(8.4,11,-4.1,8.2,0.4),`fill="#F2F0EA" ${ES}`)+(c.cf?tYp(9.7,-4,10.4,'BLOWN',1,'#B4235A'):''));
  // control wiring
  const cw=S.brk&&!c.cf?CTL:'#C8A0A0';
  g+=pipe([[7,-4,9.5],[8,-4,9.5]],cw,0.6)+pipe([[11.4,-4.2,8.2],[12.4,-4.2,8.2],[12.4,-4.2,-0.5],[-0.6,-4.2,-0.5],[-0.6,-4.2,2]],cw,0.6)+pipe([[-9.4,-2.4,1.2],[-10.6,-2.4,1.2],[-10.6,-2.4,-0.3],[-10.4,-3,-0.3]],cw,0.6);
  // ghosted right wall
  g+=polyS([[X1,YB,Z0],[X1,0,Z0],[X1,0,Z1],[X1,YB,Z1]],`fill="#C8CDD2" opacity=".28" stroke="#5B6670" stroke-width=".5" stroke-dasharray="2 2"`);
  // handle on wall
  g+=part(4,boxS(X1,X1+0.6,-6.6,-2.4,7,10,['#C9A227','#B08D1C','#C9A227'])+boxS(X1+0.6,X1+1.6,-5,-4,S.brk?7.6:8.2,S.brk?9.8:10.4,['#E2C25A','#C9A227','#DCC06A'])+tXp(X1+0.7,-4.5,6.4,S.brk?'ON':'OFF',1.2,'#3A4048'));
  // pushbuttons & lights
  const btn=(z,col,txt)=>polyS(xCyl(X1,X1+0.8,-3.5,z,0.75),`fill="${col}" ${ES}`)+polyS(xEnd(X1+0.8,-3.5,z,0.75),`fill="${lerpC(col,'#ffffff',0.25)}" ${ES}`)+tXp(X1+0.1,-5.4,z-0.3,txt,0.9,'#3A4048','end');
  g+=part(14,btn(4,S.stopT>0?'#7A1A1A':'#C8362A','STOP')+btn(1.4,S.startT>0?'#1E6B3A':'#2F9E5B','START'));
  g+=part(15,btn(-1.2,S.arm&&S.brk&&!c.cf?'#7CFF9E':'#3E5A48','RUN')+btn(-3.8,'#3E86C9','RESET'));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('ldV').textContent=c.ld+'%';$('ivV').textContent=Math.round(c.iv*100)+'%';$('rtV').textContent=c.rt+' s';$('clV').textContent=c.cl+'% ('+Math.round(c.cl*FLA/100)+' A)';$('osV').textContent=c.os+' A'+(c.os===60?' (= FLA)':'');$('cvV').textContent=Math.round(c.cv*120)+' V';
  const n=(1-S.s)*NS;$('roS').textContent=Math.round(n)+' rpm';$('roI').textContent=S.I.map(i=>Math.round(i)).join(', ');
  $('roV').textContent=Math.round(S.Vb*460)+' · '+Math.round(S.Vm*460)+' V';
  const cs=!S.brk?'Disconnect open':(S.chat?'Chattering':(S.arm?(S.wl?'Closed (2 welded)':'Closed'):(S.wl?'Open, 2 poles welded':'Open')));
  $('roC').textContent=cs+' · '+Math.round(S.Vc*120)+' V';
  const ns=[];let cls='ok';
  if(!S.brk&&S.Imax<1)ns.push('Disconnect open: the load side has no power, but the line terminals above the breaker are still live at 480 V. Lock it out, test before touching, and stay clear of the line side.');
  if(S.rstMsg>0){cls='warn';ns.push('Reset refused: the overload\'s thermal model says the motor is still hot. Wait for it to cool.');}
  if(S.olTrip){cls='warn';ns.push(`Overload relay tripped: its 95–96 contact opened the coil circuit. Find the cause (load, phase loss, dial setting) before resetting.`);}
  if(c.cf&&S.brk){cls='warn';ns.push('Control fuse blown: no 120 V in the control circuit, so Start does nothing. Line voltage across the fuse with power on tells you it\'s open.');}
  if(S.chat){cls='warn';ns.push(`Contactor chattering: coil voltage ${Math.round(S.Vc*120)} V is below the 85% (102 V) it needs to pull in and hold, so the armature bounces. Every bounce draws an arc and damages the contacts (${S.arcs} arcs so far).`);}
  if(S.sp&&S.Imax>1){cls='warn';ns.push(S.arm?'':'');ns.push(`Two poles are welded shut: the coil has dropped out but the motor is still being fed on two phases (${Math.round(S.Imax)} A each) and single phasing. The Stop button and overload relay can only open the coil, so they can't stop it. Open the disconnect.`);}
  else if(S.wl&&S.arm){cls='warn';ns.push('Two contacts are welded (they show red). While the coil is on you can\'t tell; press Stop and see what happens.');}
  if(S.live){
    if(S.s>0.15){if(S.md==='dol')ns.push(`Across-the-line start: ${Math.round(S.Imax)} A (${(S.Imax/FLA).toFixed(1)}× FLA), bus dips to ${Math.round(S.Vb*460)} V.`);
      else{ if(S.vss<0.75&&Tm(S.s,S.vss*S.Vb)<TL(S.s,c)*1.02&&(S.rampT||0)>c.rt){cls='warn';ns.push(`Soft start stalled: at ${Math.round(S.vss*100)}% voltage the motor makes only ${Math.round(S.vss*S.vss*100)}% of its torque, not enough to accelerate this load. Raise the current limit or initial voltage, or use a VFD.`);}
        else ns.push(`Soft start ramp: ${Math.round(S.vss*100)}% voltage, ${Math.round(S.Imax)} A (${Math.round(S.Imax/FLA*100)}%), bus at ${Math.round(S.Vb*460)} V.`);}}
    if(c.pc){cls='warn';ns.push(`Pitted pole on phase A: extra resistance unbalances the phases (A ${Math.round(S.I[0])} A vs ${Math.round(S.I[1])} A) and the pole runs hot (${Math.round(S.pole)} °C). It will show up on an IR scan.`);}
    if(c.os>72){cls='warn';ns.push(`Overload dial at ${c.os} A is well above the 60 A nameplate: the motor can now overheat without a trip.`);}
    if(c.os<56&&S.s<0.1){cls='warn';ns.push(`Overload dial at ${c.os} A is below nameplate FLA: expect nuisance trips at full load.`);}
    if(!ns.length)ns.push(S.md==='ss'?`Up to speed, bypass closed: ${Math.round(n)} rpm, ${Math.round(S.Imax)} A. The SCRs are out of the circuit.`:`Running: ${Math.round(n)} rpm, ${Math.round(S.Imax)} A. The aux contact is holding the coil in.`);}
  else if(!ns.length)ns.push(S.s<0.95?'Coasting to a stop.':'Stopped. Press Start: the coil pulls in, the aux contact seals around the Start button, and the motor starts.');
  setStatus(ns.filter(x=>x),cls);}
startLoop(step,draw,chart,ui,4);
select(1,false);
})();
