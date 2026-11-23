const G=3.4;
//@COMMON
initSvg(null);
CO={L:-90,R:90,top:-54,bot:54,gap:14};
const WD=100;
const S={ks:'run',t:0,ts:0,raw:0,filt:0,lastRaw:0,lastChg:0,img:0,prevImg:0,out:0,cmd:0,phys:0,cmdT:0,count:0,passed:0,boxX:[],nextBox:0,scanStart:0,phase:'in',fault:'',noprog:false,hist:[],scans:[],t2:0};
const cfg=()=>({sc:+$('sc').value,pw:+$('pw').value,fl:+$('fl').value,sl:+$('sl').value,f24:$('f24').checked,fss:$('fss').checked,ffu:$('ffu').checked,fbt:$('fbt').checked,rly:$('rly').checked});
const XS={ps:[-12,-9.6],cpu:[-9.6,-7],di:[-7,-5.6],gap:[-5.6,-4.4],dout:[-4.4,-3],ai:[-3,-1.6],en:[-1.6,-0.2]};
PARTS=[
{n:1,name:'Panel and DIN rail',c:'#C8CDD2',a:()=>[-13.6,-1,6],does:'Back plate and 35 mm DIN rail the rack mounts on, inside the control panel.',fails:'Poor grounding of the rail and plate: noise problems.',tip:'Bond the back plate to the panel ground bar with a short braid.',spec:'UL 508A panel.'},
{n:2,name:'Chassis and backplane',c:'#5B6670',a:()=>[-6.3,-0.9,6.3],does:'Carries power and data between the CPU and the I/O cards.',fails:'Bent pins or a card not fully seated: module faults.',tip:'Only remove or insert cards with power off, unless they\'re rated for removal under power.',spec:'7-slot chassis.'},
{n:3,name:'Power supply',c:'#6E7F90',a:()=>[-10.8,0.6,4.6],does:'Converts 120 VAC to backplane power for the modules.',fails:'Overloaded by too many cards; brownouts reset the CPU.',tip:'Field devices usually get their own 24 V supply, separate from the PLC\'s backplane supply.',spec:'120/240 VAC in.'},
{n:4,name:'CPU',c:'#3A4048',a:()=>[-8.3,0.6,3.8],does:'Runs the scan: reads inputs, solves logic, writes outputs, communicates.',fails:'Major fault from a watchdog timeout, bad instruction or lost I/O.',tip:'The fault log tells you the type, code and the routine and rung.',spec:'2 MB memory, 1 ms per 1 K of logic.'},
{n:5,name:'Keyswitch',c:'#E2C25A',a:()=>[-7.6,0.6,0.4],does:'RUN locks out edits; PROG stops the program; REM allows the software to choose.',fails:'Left in REM: anyone online can stop the process.',tip:'Leave it in RUN and take the key out; that\'s a basic cybersecurity step.',spec:'3-position.'},
{n:6,name:'Memory card and battery',c:'#C9A227',a:()=>[-9,0.6,0.4],does:'SD card holds a backup copy of the program; battery or capacitor holds RAM through power loss.',fails:'Dead battery and no backup: program lost on the next power cycle.',tip:'Change batteries with power on; keep the card image current after every change.',spec:'SD card, lithium battery.'},
{n:7,name:'Digital input card',c:'#2F9E5B',a:()=>[-5.6,-0.2,2.2],does:'16 × 24 VDC inputs. Optocouplers isolate the field wiring from the logic. Side cover removed to show the board.',fails:'Field power off; wrong sinking/sourcing type; a failed point.',tip:'The LED shows the field side has current. If the LED is on but the tag isn\'t, suspect configuration.',spec:'Sinking, 24 VDC, filter 0–16 ms.'},
{n:8,name:'Digital output card',c:'#4E7DB0',a:()=>[-3.7,0.6,4.6],does:'16 transistor outputs (or relays) switching 24 VDC loads.',fails:'Shorted load blows the fuse; the LED stays on but nothing happens.',tip:'Use interposing relays for big loads, and diodes across DC coils.',spec:'0.5 A per point, fused.'},
{n:9,name:'Analog input card',c:'#8E6FC1',a:()=>[-2.3,0.6,4.6],does:'4–20 mA inputs from transmitters, converted to counts (page 38).',fails:'Open loop reads under 4 mA; wrong range configuration.',tip:'See page i30 for loop wiring and page 38 for scaling.',spec:'8 channels, 16-bit.'},
{n:10,name:'Ethernet module',c:'#3E86C9',a:()=>[-0.9,0.6,4.6],does:'Connects to the HMI, drives and remote I/O (page 40).',fails:'Duplicate IP address; network storm; loose connector.',tip:'Link and activity LEDs show the physical layer is OK.',spec:'EtherNet/IP, 100 Mb/s.'},
{n:11,name:'Terminal blocks and wiring',c:'#C8D0D7',a:()=>[-4,0.4,-3.6],does:'Field wires land on terminal blocks and are labelled to the drawings.',fails:'Loose terminals, wrong commons, missing ferrules.',tip:'Wire numbers match the I/O drawing; check both ends.',spec:'Feed-through blocks, fused terminals.'},
{n:12,name:'Photo-eye',c:'#E08A2A',a:()=>[14,-1.6,-0.3],does:'Retro-reflective sensor: the beam to the reflector is broken by each box.',fails:'Dirty lens or reflector; misaligned; wrong output type (PNP/NPN).',tip:'Most photo-eyes have a light-operate/dark-operate switch and their own LED.',spec:'PNP (sourcing), 24 VDC.'},
{n:13,name:'Stack light',c:'#2F9E5B',a:()=>[21,0,2.6],does:'Shows the output: green pulses each time a box is seen.',fails:'Bulb failed; output fuse blown.',tip:'Lamp test buttons help separate lamp faults from PLC faults.',spec:'24 VDC LED.'},
{n:14,name:'24 V field supply and fuses',c:'#3E86C9',a:()=>[-10.5,0.4,-6],does:'Powers sensors, inputs and outputs, with fuses per group.',fails:'Tripped or switched off: every input goes dead at once.',tip:'When all inputs on a card go off together, check the field supply before the card.',spec:'24 VDC, 10 A.'}
];
wireUI();legend();
seg('data-ks',v=>{S.ks=v;});
$('bPwr').addEventListener('click',()=>{if(cfg().fbt)S.noprog=true;S.count=0;S.passed=0;S.fault='';S.pwrMsg=3;});
$('bClr').addEventListener('click',()=>{S.fault='';S.count=0;S.passed=0;if(!cfg().fbt)S.noprog=false;});
// ---------- model (simulated ms) ----------
function step(dt){const c=cfg();S.t2+=dt;S.pwrMsg=Math.max(0,(S.pwrMsg||0)-dt);
  const sdt=dt*c.sl;const sub=Math.max(1,Math.ceil(sdt/0.25));const h=sdt/sub;
  for(let i=0;i<sub;i++)tick(h,c);}
function tick(h,c){S.t+=h;const t=S.t;
  // boxes: spacing = pulse width × 2.6
  if(t>=S.nextBox){S.boxX.push(t);S.nextBox=t+c.pw*2.6;S.passed++;}
  S.boxX=S.boxX.filter(b=>t-b<c.pw*2.6*6);
  const raw=S.boxX.some(b=>t-b>=0&&t-b<c.pw)?1:0;
  if(raw!==S.lastRaw){S.lastRaw=raw;S.lastChg=t;}
  const fieldOK=!c.f24&&!c.fss;
  if(t-S.lastChg>=c.fl)S.filt=fieldOK?raw:0;
  const running=(S.ks!=='prog')&&!S.fault&&!S.noprog;
  if(running){if(c.sc>WD){S.fault='watchdog';}
    const Ts=c.sc;if(t-S.scanStart>=Ts||S.phase==='idle'){ // new scan
      S.cmd=S.out;S.cmdT=t;S.scanStart=t;S.scans.push(t);S.img=S.filt;if(S.img&&!S.prevImg)S.count++;S.prevImg=S.img;S.out=S.img;S.phase='in';}
    const f=(t-S.scanStart)/Ts;S.phase=f<0.1?'in':f<0.9?'logic':'out';}
  else{S.phase='idle';S.out=0;S.cmd=0;}
  const dly=c.rly?10:0.1;if(t-S.cmdT>=dly)S.phys=(S.cmd&&!c.ffu&&!c.f24)?1:0;
  if(!S.lastH||t-S.lastH>=0.25){S.lastH=t;S.hist.push([t,raw,S.filt,S.img,S.out,S.phys]);}
  const W=chartW(c);while(S.hist.length&&S.hist[0][0]<t-W)S.hist.shift();while(S.scans.length&&S.scans[0]<t-W)S.scans.shift();
  S.raw=raw;}
function chartW(c){return Math.min(600,Math.max(160,Math.max(c.sc*5,c.pw*7)));}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=110,x1=548,W=chartW(c),t1=S.t,t0=t1-W;const X=t=>x0+(t-t0)/W*(x1-x0);
  const rows=[['sensor (raw)',1,'#E08A2A'],['after filter',2,'#C9A227'],['input image',3,'#2F9E5B'],['program output',4,'#3E86C9'],['physical output',5,'#8E6FC1']];
  S.scans.forEach(s=>{g+=`<line x1="${X(s)}" y1="14" x2="${X(s)}" y2="200" stroke="#E2C25A" stroke-width="1" opacity=".7"/>`;});
  rows.forEach(([lab,k,col],j)=>{const yb=40+j*34,hh=18;g+=`<text x="${x0-8}" y="${yb}" text-anchor="end">${lab}</text><line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" stroke="currentColor" opacity=".12"/>`;let d='',prev=null;S.hist.forEach(r=>{const x=X(r[0]).toFixed(1),y=(yb-r[k]*hh).toFixed(1);if(prev===null)d=`M${x},${y}`;else if(prev!==r[k])d+=`L${x},${(yb-prev*hh).toFixed(1)}L${x},${y}`;prev=r[k];});if(S.hist.length)d+=`L${x1},${(yb-prev*hh).toFixed(1)}`;g+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>`;});
  g+=`<text x="${x0}" y="10" fill="#9C7C17">│ scan starts (inputs read, outputs written)</text><text x="${x1}" y="214" text-anchor="end" opacity=".7">last ${Math.round(W)} ms</text>`;
  g+=`<text x="10" y="236">scan ${c.sc} ms · filter ${c.fl} ms · pulse ${c.pw} ms · worst response ≈ ${Math.round(c.fl+2*c.sc+(c.rly?10:0.1))} ms</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function card(x0,x1,col,front){return boxS(x0+0.04,x1-0.04,-0.9,0.6,-1,5.5,[lerpC(col,'#ffffff',0.25),lerpC(col,'#000000',0.25),col])+(front||'');}
const led=(x,z,on,col)=>polyS([[x-0.13,0.62,z-0.1],[x+0.13,0.62,z-0.1],[x+0.13,0.62,z+0.1],[x-0.13,0.62,z+0.1]],`fill="${on?col:'#2A3036'}" stroke="#111" stroke-width=".2"`);
function draw(){const c=cfg();let g='';const t=S.t;const run=(S.ks!=='prog')&&!S.fault&&!S.noprog;const fieldOK=!c.f24&&!c.fss;
  // panel & rail
  g+=part(1,polyS([[-14,-1,-8],[7,-1,-8],[7,-1,7.5],[-14,-1,7.5]],`fill="#E3E6E9" ${ES}`)+boxS(-13.5,6.5,-1,-0.85,1.9,2.6,['#C8D0D7','#A3ADB7','#B9C1C9']));
  // chassis
  g+=part(2,boxS(-12.1,0.1,-1,-0.9,-1.3,5.8,['#5B6670','#3A4048','#4A525C']));
  // power supply
  g+=part(3,card(XS.ps[0],XS.ps[1],'#6E7F90',led(-10.8,4.6,true,'#2F9E5B')+tYp(-10.8,0.62,3.6,'PS',1.1,'#E3E6E9')));
  // CPU
  const disp=S.noprog?'NO PROG':S.fault?'FAULT':S.ks==='prog'?'PROG':'RUN '+S.count;
  g+=part(4,card(XS.cpu[0],XS.cpu[1],'#3A4048',polyS([[-9.4,0.62,3.3],[-7.2,0.62,3.3],[-7.2,0.62,4.6],[-9.4,0.62,4.6]],`fill="${S.fault||S.noprog?'#E87A62':'#9FD3B0'}"`)+tYp(-8.3,0.62,3.75,disp,1.0,'#1E2A22')
    +led(-9.2,2.8,run,'#2F9E5B')+led(-8.7,2.8,!!S.fault||S.noprog,'#E0533A')+led(-8.2,2.8,c.fbt,'#E2C25A')+led(-7.7,2.8,run,'#3E86C9')
    +['in','logic','out'].map((p,i)=>polyS([[-9.3+i*0.7,0.62,2.0],[-8.75+i*0.7,0.62,2.0],[-8.75+i*0.7,0.62,2.3],[-9.3+i*0.7,0.62,2.3]],`fill="${run&&S.phase===p?'#E2C25A':'#4A525C'}"`)).join('')+tYp(-8.3,0.62,1.55,'IN LOG OUT',0.6,'#C8D0D7')
    +polyS([[-8.2,0.62,-0.6],[-7.2,0.62,-0.6],[-7.2,0.62,0.4],[-8.2,0.62,0.4]],`fill="#2A3036"`)));
  {const ang={run:-0.6,rem:0,prog:0.6}[S.ks];g+=part(5,polyS(circ(-7.7,0,0.45,16).map(p=>[p[0],0.64,p[2]]),`fill="#C9A227" ${ES}`)+`<path d="${path3([[-7.7-0.35*Math.sin(ang),0.66,-0.35*Math.cos(ang)],[-7.7+0.35*Math.sin(ang),0.66,0.35*Math.cos(ang)]])}" stroke="#3A4048" stroke-width="1.2"/>`);}
  g+=part(6,polyS([[-9.3,0.62,-0.4],[-8.6,0.62,-0.4],[-8.6,0.62,0.5],[-9.3,0.62,0.5]],`fill="${c.fbt?'#B4235A':'#C9A227'}" ${ES}`)+tYp(-8.95,0.62,-0.85,'SD',0.7,'#E3E6E9'));
  // DI card with side cover removed
  {const [x0,x1]=XS.di;const lit=S.filt&&fieldOK;
   g+=part(7,card(x0,x1,'#2F7A4A',(()=>{let s='';for(let k=0;k<16;k++){const xx=x0+0.4+(k%2)*0.55,zz=4.9-Math.floor(k/2)*0.45;s+=led(xx,zz,k===0&&(S.raw&&fieldOK),'#2F9E5B');}return s;})()+tYp((x0+x1)/2,0.62,0.6,'DI',1.0,'#E3E6E9'))
     +polyS([[x1-0.04,-0.85,-0.95],[x1-0.04,0.55,-0.95],[x1-0.04,0.55,5.45],[x1-0.04,-0.85,5.45]],`fill="#3E8A5A" ${ES}`)
     +(()=>{let s='';for(let k=0;k<6;k++){const zz=4.8-k*0.9;s+=boxS(x1-0.04,x1+0.12,-0.5,0.1,zz-0.25,zz+0.15,[k===0&&lit?'#7CFF9E':'#2A3036','#111','#2A3036'])+`<path d="${path3([[x1-0.02,0.1,zz],[x1-0.02,0.5,zz]])}" stroke="#C9A227" stroke-width=".5"/>`;}return s;})()+tXp(x1,-0.2,-0.4,'OPTO',0.7,'#E3E6E9'));}
  // empty slot
  g+=boxS(XS.gap[0],XS.gap[1],-0.9,-0.8,-1,5.5,['#3A4048','#2A3036','#4A525C']);
  // DO
  {const [x0,x1]=XS.dout;g+=part(8,card(x0,x1,'#3D6A99',(()=>{let s='';for(let k=0;k<16;k++){const xx=x0+0.4+(k%2)*0.55,zz=4.9-Math.floor(k/2)*0.45;s+=led(xx,zz,k===0&&S.cmd,'#E2C25A');}return s;})()+tYp((x0+x1)/2,0.62,0.6,'DO',1.0,'#E3E6E9')+(c.ffu?polyS(circ((x0+x1)/2,-0.4,0.25,8).map(p=>[p[0],0.62,p[2]]),`fill="#B4235A"`):'')));}
  // AI, ENET
  {const [x0,x1]=XS.ai;g+=part(9,card(x0,x1,'#6E5A9C',led(x0+0.7,4.9,true,'#2F9E5B')+tYp((x0+x1)/2,0.62,0.6,'AI',1.0,'#E3E6E9')));}
  {const [x0,x1]=XS.en;g+=part(10,card(x0,x1,'#3E86C9',led(x0+0.45,4.9,true,'#2F9E5B')+led(x0+0.95,4.9,Math.sin(S.t2*20)>0,'#E2C25A')+polyS([[x0+0.3,0.62,2.6],[x1-0.3,0.62,2.6],[x1-0.3,0.62,3.4],[x0+0.3,0.62,3.4]],`fill="#2A3036"`)+tYp((x0+x1)/2,0.62,0.6,'EN',1.0,'#E3E6E9')));}
  // terminal blocks + wiring
  g+=part(11,(()=>{let s='';for(let k=0;k<20;k++){const x=-11.5+k*0.6;s+=boxS(x,x+0.5,-0.9,0.2,-4.4,-3.4,['#DCE2E6','#A3ADB7','#C8D0D7']);}return s;})()+`<path d="${path3([[-6.3,0.4,-1],[-6.3,0.4,-3.4]])}" stroke="#3E86C9" stroke-width=".9"/><path d="${path3([[-3.7,0.4,-1],[-3.7,0.4,-3.4]])}" stroke="#E08A2A" stroke-width=".9"/>`);
  // field cables
  g+=`<path d="${path3([[-6.3,0.2,-4.4],[-6.3,0.2,-5.2],[14,0.2,-5.2],[14,-1.6,-2.4]])}" fill="none" stroke="#3E86C9" stroke-width="1.1"/><path d="${path3([[-3.7,0.2,-4.4],[-3.7,0.2,-4.8],[21,0.2,-4.8],[21,0,-1.6]])}" fill="none" stroke="#E08A2A" stroke-width="1.1"/>`;
  // 24 V supply
  g+=part(14,boxS(-12,-9,-0.9,0.4,-7.6,-5.4,[c.f24?'#8E99A4':'#6E9BC9','#3D6A99','#4E7DB0'])+tYp(-10.5,0.4,-6.6,c.f24?'24V OFF':'24 VDC',1.0,c.f24?'#B4235A':'#fff')+[-8.2,-7.6,-7].map(x=>boxS(x-0.2,x+0.2,-0.6,0.2,-7.2,-5.8,['#F2F0EA','#C8D0D7','#DCE2E6'])).join(''));
  // conveyor
  g+=polyS([[8,-1.4,-2.6],[23,-1.4,-2.6],[23,1.4,-2.6],[8,1.4,-2.6]],`fill="#3A4048" ${ES}`)+boxS(8,23,-1.4,1.4,-3.2,-2.6,['#5B6670','#2A3036','#4A525C']);
  // boxes (position = speed × age): box length ∝ pulse width
  const v=1.2/c.pw;const fut=[0,1,2].map(k=>S.nextBox+k*c.pw*2.6);S.boxX.concat(fut).forEach(b=>{const age=t-b;const xb=14-1.2+age*v*1.0*1.0;const L=1.2;if(xb>8&&xb<22.5)g+=boxS(xb,xb+L,-0.9,0.9,-2.6,-1.4,['#DCC06A','#9C7C17','#C9A227']);});
  // photo-eye & reflector
  const beamOn=!S.raw;g+=part(12,boxS(13.6,14.4,-2.2,-1.6,-2.6,-1.6,['#E08A2A','#B06A1A','#C97A22'])+polyS(circ(14,-1.9,0.15,8).map(p=>[p[0],-1.58,p[2]]),`fill="${S.raw?'#E2C25A':'#3A4048'}"`)+(beamOn?`<path d="${path3([[14,-1.6,-2.0],[14,1.6,-2.0]])}" stroke="#E0533A" stroke-width=".7" stroke-dasharray="1 1"/>`:'')+boxS(13.7,14.3,1.6,1.8,-2.4,-1.6,['#C8362A','#8E2020','#A82828']));
  // stack light
  g+=part(13,boxS(20.8,21.2,-0.2,0.2,-2.6,0.4,['#8E99A4','#5B6670','#6E7F90'])+polyS(zCyl(21,0,0.55,0.4,1.4),`fill="${S.phys?'#7CFF9E':'#24603A'}" ${ES}`)+polyS(zCyl(21,0,0.55,1.4,2.4),`fill="#9C7C17" ${ES}`)+polyS(zCyl(21,0,0.55,2.4,3.4),`fill="#8E2020" ${ES}`)+polyS(zEnd(21,0,3.4,0.55),`fill="#5B6670"`));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('scV').textContent=c.sc+' ms'+(c.sc>WD?' (> watchdog '+WD+')':'');$('pwV').textContent=c.pw+' ms';$('flV').textContent=c.fl+' ms';$('slV').textContent=c.sl+' ms per second';
  const run=(S.ks!=='prog')&&!S.fault&&!S.noprog;
  $('roC').textContent=(S.noprog?'NO PROGRAM':S.fault?'FAULT (watchdog)':S.ks==='prog'?'PROG':'RUN')+' · '+c.sc+' ms';$('roN').textContent=S.passed+' / '+S.count;$('roI').textContent=(S.filt&&!c.f24&&!c.fss?'ON':'off')+' · '+(S.cmd?'ON':'off')+(S.cmd&&!S.phys?' (light off)':'');$('roR').textContent=Math.round(c.fl+2*c.sc+(c.rly?10:0.1))+' ms';
  const ns=[];let cls='ok';const miss=S.passed-S.count;
  if(S.noprog){cls='warn';ns.push('Power cycled with a dead battery and no SD backup: the program is gone. Restore from your backup (uncheck the fault and clear).');}
  else if(S.fault){cls='warn';ns.push(`Major fault: the scan (${c.sc} ms) exceeded the ${WD} ms watchdog. The CPU stopped and all outputs turned off. Shorten the program or move slow code to a periodic task, then clear the fault.`);}
  else if(S.ks==='prog'){ns.push('Keyswitch in PROG: the program isn\'t scanning and the outputs are off.');}
  if(c.f24){cls='warn';ns.push('24 V field supply off: the photo-eye and every input on the card are dead, and the output can\'t drive the light.');}
  else if(c.fss){cls='warn';ns.push('Sourcing (PNP) photo-eye on a sourcing input card: there\'s no current path, so the photo-eye\'s own LED flashes but the input never turns on. Use a sinking card or an NPN sensor.');}
  if(c.ffu&&run){cls='warn';ns.push('Output fuse blown: the output LED comes on but the stack light stays dark. Find the short before replacing the fuse.');}
  if(run&&!c.f24&&!c.fss&&S.passed>3&&(miss>1||c.pw<c.sc+c.fl)){cls='warn';ns.push(`Missing boxes: ${miss} of ${S.passed} not counted. A ${c.pw} ms pulse${c.fl?` minus a ${c.fl} ms filter`:''} is shorter than the ${c.sc} ms scan, so some pulses fall between input reads. Speed up the scan, shorten the filter or use a high-speed counter input.`);}
  if(c.fl>=c.pw&&!c.f24&&!c.fss){cls='warn';ns.push(`The ${c.fl} ms input filter is as long as the ${c.pw} ms pulse: it filters out the boxes entirely.`);}
  if(c.rly)ns.push('Relay outputs add about 10 ms and wear with every operation; fine for a stack light, not for fast pulses.');
  if(S.pwrMsg>0&&!S.noprog)ns.push('Power cycled: the program was retained.');
  if(!ns.length)ns.push(`Scanning every ${c.sc} ms. Each box gives a ${c.pw} ms pulse, longer than the filter plus a scan, so every box is caught: ${S.count} counted.`);
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,1);
select(4,false);
})();
