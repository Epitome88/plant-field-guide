const G=3.0;
//@COMMON
initSvg(null);
CO={L:-68,R:68,top:-46,bot:46,gap:12};
const FAULTS={F1:'Broken wire on the guard switch circuit',F2:'Jam photo-eye blocked or misaligned',F3:'Stop input forced off',F4:'Output fuse blown',F5:'Motor overload tripped',F6:'Guard tag aliased to the wrong input'};
const S={f:'F1',fixed:false,online:false,run:false,startT:0,tools:new Set(),log:[],wrong:0,meter:null,t:0,pos:0,job:1};
PARTS=[
{n:1,name:'PLC and I/O cards',c:'#3A4048',a:()=>[-8,0.6,5],does:'Input card I:1 (points 0–7) and output card O:3; LEDs show field-side state.',fails:'Rarely the cause: check field and program first.',tip:'An input LED shows current is flowing into the card, not what the program sees.',spec:'24 VDC sink inputs, sourcing outputs.'},
{n:2,name:'Programming laptop (online)',c:'#5B6670',a:()=>[-12.2,2.4,2.6],does:'Shows the running program with live values, cross-reference, forces and the fault log.',fails:'Offline file doesn\'t match the controller.',tip:'Upload from the controller, or verify the file, before trusting what you see.',spec:'—'},
{n:3,name:'Terminal strip',c:'#C8D0D7',a:()=>[-6.4,0.6,0.5],does:'Where field wires land: the halfway point between program and field.',fails:'Loose screw, wrong terminal, broken conductor at the ferrule.',tip:'Measure here first: it tells you which half the fault is in.',spec:'Numbered to the I/O drawing.'},
{n:4,name:'Multimeter',c:'#E2C25A',a:()=>[-3,2.4,1.4],does:'Measures terminal voltage to the 0 V common.',fails:'Wrong range, wrong reference, or a meter not rated for the panel.',tip:'Live-dead-live: prove the meter on a known source, test, then prove the meter again.',spec:'CAT III 600 V.'},
{n:5,name:'Start / stop station',c:'#2F9E5B',a:()=>[3,-3.6,4.2],does:'Start (NO) on I:1/0, stop (NC) on I:1/1.',fails:'Contact block fallen off; stop forced in software.',tip:'—',spec:'—'},
{n:6,name:'Guard door interlock',c:'#C9A227',a:()=>[8,-1.6,3.6],does:'Switch closed when the guard is shut: I:1/2 Guard_Closed. This input is only a status signal: a safety relay (not shown) must also stop the motor.',fails:'Actuator misaligned; cable crushed by the door.',tip:'Cables to door switches flex and break: check them first.',spec:'Coded tongue switch.'},
{n:7,name:'Jam photo-eye',c:'#E08A2A',a:()=>[13,1.6,2.4],does:'Detects a jam at the transfer: I:1/4 Jam_Detect is ON when blocked.',fails:'Dirty lens or reflector, knocked out of alignment: reads blocked all the time.',tip:'Its own LED tells you what it sees.',spec:'Retro-reflective, PNP.'},
{n:8,name:'Contactor and overload',c:'#4E7DB0',a:()=>[-1.6,0.6,5.6],does:'Contactor driven by O:3/0; overload aux on I:1/3 OL_OK.',fails:'Overload tripped: reset only after finding why.',tip:'Check for a jam and a bad motor before you reset. Then measure amps on all three phases on the first run.',spec:'—'},
{n:9,name:'Fused output terminal',c:'#E0533A',a:()=>[-4.6,0.6,0.5],does:'Fuse on the O:3/0 output with a blown-fuse indicator.',fails:'Blows on a shorted coil or wiring: output LED on, no voltage.',tip:'Find the short before you replace the fuse.',spec:'2 A, with LED indicator.'},
{n:10,name:'Conveyor 3 and motor',c:'#5D8BBB',a:()=>[10,0,1.8],does:'The thing that won\'t run.',fails:'—',tip:'Ask the operator exactly what they saw and what changed.',spec:'—'},
{n:11,name:'CPU status and force LED',c:'#E2C25A',a:()=>[-9.6,0.6,6.6],does:'RUN, FAULT and FORCE LEDs on the controller.',fails:'FORCE LED on and nobody knows why.',tip:'A force left on after a test is a classic cause of "it won\'t start".',spec:'—'}
];
wireUI();legend();
const TOOLS={tOn:'online',tLed:'LEDs',tXr:'cross-ref',tFrc:'forces',tVin:'input meter',tVout:'output meter',tFld:'field check'};
function newJob(){const ks=Object.keys(FAULTS);S.f=ks[Math.floor(Math.random()*ks.length)];S.fixed=false;S.online=false;S.run=false;S.tools=new Set();S.log=['Operator: "Conveyor 3 won\'t start. Nothing happens when I press start."'];S.wrong=0;S.meter=null;S.job++;$('dg').value='';}
$('bNew').addEventListener('click',newJob);
$('bStart').addEventListener('click',()=>{S.startT=0.8;});
const addLog=m=>{S.log.push(m);if(S.log.length>8)S.log.shift();};
function io(){const f=S.fixed?'':S.f;const term={0:S.startT>0?24:0,1:24,2:f==='F1'?0:24,3:f==='F5'?0:24,4:f==='F2'?24:0,6:0};const led={};for(const k in term)led[k]=term[k]>18?1:0;
  const img=Object.assign({},led);const force={};if(f==='F3'){img[1]=0;force[1]=0;}
  const alias={Start_PB:0,Stop_PB:1,Guard_Closed:f==='F6'?6:2,OL_OK:3,Jam_Detect:4};const tag={};for(const k in alias)tag[k]=img[alias[k]];
  return {term,led,img,force,alias,tag,f};}
function step(dt){S.t+=dt;S.startT=Math.max(0,S.startT-dt);const I=io();const T=I.tag;
  const rung=(T.Start_PB||S.run)&&T.Stop_PB&&T.Guard_Closed&&T.OL_OK&&!T.Jam_Detect;S.run=!!rung;S.I=I;
  S.outV=S.run&&I.f!=='F4'?24:0;S.motor=S.outV>0&&I.f!=='F5';if(S.motor&&!RM)S.pos+=dt*2;}
$('tOn').addEventListener('click',()=>{S.online=true;S.tools.add('tOn');const I=S.I;const T=I.tag;const fl=[];if(!T.Stop_PB)fl.push('Stop_PB');if(!T.Guard_Closed)fl.push('Guard_Closed');if(!T.OL_OK)fl.push('OL_OK');if(T.Jam_Detect)fl.push('Jam_Detect (XIO)');
  addLog(fl.length?`Online: Conv_Run rung is held false by ${fl.join(', ')}${I.force[1]!==undefined?' — Stop_PB shows F (forced)':''}.`:(S.run?'Online: rung true, Conv_Run = 1. The program is happy: look at the output side.':'Online: everything on the rung is true except Start_PB. Ask the operator to press START while you watch.'));});
$('tLed').addEventListener('click',()=>{S.tools.add('tLed');const I=S.I;addLog('I/O LEDs: '+[0,1,2,3,4,6].map(k=>`I:1/${k} ${I.led[k]?'ON':'off'}`).join(' · ')+` · O:3/0 ${S.run?'ON':'off'}`);});
$('tXr').addEventListener('click',()=>{S.tools.add('tXr');const I=S.I;addLog(`Cross-ref: Guard_Closed → I:1/${I.alias.Guard_Closed}${I.alias.Guard_Closed!==2?' (drawing says I:1/2!)':''} · Conv_Run written once (OTE, rung 12) → O:3/0.`);});
$('tFrc').addEventListener('click',()=>{S.tools.add('tFrc');const I=S.I;addLog(Object.keys(I.force).length?'Forces: INSTALLED and ENABLED, I:1/1 (Stop_PB) forced OFF. FORCE LED on.':'Forces: none installed.');});
$('tVin').addEventListener('click',()=>{S.tools.add('tVin');S.meter='in';const I=S.I;addLog('Meter at input terminals: '+[0,1,2,3,4].map(k=>`I:1/${k} ${I.term[k]} V`).join(' · '));});
$('tVout').addEventListener('click',()=>{S.tools.add('tVout');S.meter='out';addLog(S.run?`Meter at O:3/0: ${S.outV} V with the output bit ON${S.outV?'; coil side is fine':'. Fused terminal indicator lit.'}`:'Meter at O:3/0: 0 V, but the output bit is off, so that tells you nothing yet.');});
$('tFld').addEventListener('click',()=>{S.tools.add('tFld');const f=S.fixed?'':S.f;addLog(`Field: guard door shut, actuator engaged${f==='F1'?'; cable to the switch is pinched in the hinge':''} · jam eye LED ${f==='F2'?'shows BLOCKED: reflector knocked askew':'clear'} · overload flag ${f==='F5'?'TRIPPED':'normal'}${f==='F4'?' · fused terminal F3 indicator lit':''}.`);});
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d)return;if(S.fixed)return;
  if(d===S.f){S.fixed=true;addLog(`Repair: ${FAULTS[d]} — fixed. Tools used: ${S.tools.size}, wrong guesses: ${S.wrong}. Ask the operator to test.`);}
  else{S.wrong++;addLog(d==='X'?'Replaced the input card: no change. The card was fine. Measure before swapping parts.':`Tried "${FAULTS[d]}": not the cause. Look again at what the tools showed.`);}});
newJob();S.job=1;
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const I=S.I;if(!I)return;const T=I.tag;
  const ON='#2F9E5B',OFF='#9AA3AC';
  // rung
  g+=`<text x="8" y="12" opacity=".8">Rung 12: Conv_Run ${S.online?'(online)':'(offline: press "Go online")'}</text>`;
  const y=40,L=16,W=72;g+=`<line x1="${L}" y1="20" x2="${L}" y2="92" stroke="${ON}" stroke-width="3"/><line x1="544" y1="20" x2="544" y2="92" stroke="currentColor" stroke-width="3" opacity=".5"/>`;
  const els=[['Start_PB','XIC'],['Stop_PB','XIC'],['Guard_Closed','XIC'],['OL_OK','XIC'],['Jam_Detect','XIO']];let p=true;let x=L;
  const cont=(x,tag,ty,v,pin,yy,forced)=>{const pass=ty==='XIC'?v===1:v===0;const on=S.online;const col=on?(pin?ON:OFF):'#8E99A4';const cc=on?(pass?ON:'#8E99A4'):'#8E99A4';const po=pin&&pass;
    return {s:`<line x1="${x}" y1="${yy}" x2="${x+26}" y2="${yy}" stroke="${col}" stroke-width="2"/><line x1="${x+26}" y1="${yy-9}" x2="${x+26}" y2="${yy+9}" stroke="${cc}" stroke-width="2.4"/><line x1="${x+38}" y1="${yy-9}" x2="${x+38}" y2="${yy+9}" stroke="${cc}" stroke-width="2.4"/>`+(ty==='XIO'?`<line x1="${x+24}" y1="${yy+10}" x2="${x+40}" y2="${yy-10}" stroke="${cc}" stroke-width="1.5"/>`:'')+(on&&pass?`<rect x="${x+26}" y="${yy-3}" width="12" height="6" fill="${pin?ON:'#B9E3C6'}"/>`:'')+`<line x1="${x+38}" y1="${yy}" x2="${x+W}" y2="${yy}" stroke="${on?(po?ON:OFF):'#8E99A4'}" stroke-width="2"/><text x="${x+32}" y="${yy-13}" text-anchor="middle" font-size="8">${tag}</text>`+(on&&!forced?`<text x="${x+32}" y="${yy+20}" text-anchor="middle" font-size="7.5" opacity=".75">${ty}=${v}</text>`:'')+(on&&forced?`<rect x="${x+14}" y="${yy+12}" width="36" height="11" fill="#E2C25A" opacity=".9"/><text x="${x+32}" y="${yy+20.5}" text-anchor="middle" font-size="7.5" fill="#1E2A22">FORCED</text>`:''),po};};
  // branch for start/seal
  const a=cont(x,'Start_PB','XIC',T.Start_PB,true,y);const b=cont(x,'Conv_Run','XIC',S.run?1:0,true,y+44);g+=a.s+b.s+`<path d="M${x} ${y} V${y+44} M${x+W} ${y+44} V${y}" stroke="${S.online?((a.po||b.po)?ON:OFF):'#8E99A4'}" stroke-width="2" fill="none"/>`;p=a.po||b.po;x+=W;
  els.slice(1).forEach(([tag,ty])=>{const r=cont(x,tag,ty,T[tag],p,y,tag==='Stop_PB'&&I.force[1]!==undefined);g+=r.s;p=r.po;x+=W;});
  const cc=S.online?(p?ON:'#8E99A4'):'#8E99A4';g+=`<line x1="${x}" y1="${y}" x2="480" y2="${y}" stroke="${S.online?(p?ON:OFF):'#8E99A4'}" stroke-width="2"/><path d="M488 ${y-10} q-8 10 0 20 M504 ${y-10} q8 10 0 20" fill="none" stroke="${cc}" stroke-width="2.4"/>${S.online&&p?`<circle cx="496" cy="${y}" r="5" fill="${ON}"/>`:''}<line x1="480" y1="${y}" x2="488" y2="${y}" stroke="${cc}" stroke-width="2"/><line x1="504" y1="${y}" x2="544" y2="${y}" stroke="currentColor" stroke-width="2" opacity=".4"/><text x="496" y="${y-14}" text-anchor="middle" font-size="8">Conv_Run</text><text x="496" y="${y+22}" text-anchor="middle" font-size="7.5" opacity=".7">O:3/0</text>`;
  // IO table
  const ty0=118;g+=`<text x="8" y="${ty0}" font-weight="700">I/O</text>`;const rows=[['I:1/0','Start_PB',0],['I:1/1','Stop_PB',1],['I:1/2','Guard_Closed',2],['I:1/3','OL_OK',3],['I:1/4','Jam_Detect',4],['I:1/6','(spare)',6]];
  const seen=S.tools.has('tLed');rows.forEach((r,i)=>{const yy=ty0+14+i*13;const led=I.led[r[2]];const alias=(r[1]==='Guard_Closed'&&I.alias.Guard_Closed!==2&&S.tools.has('tXr'))?' ← tag now points to I:1/6':'';g+=`<text x="8" y="${yy}">${r[0]}</text><text x="52" y="${yy}">${r[1]}${alias}</text>`+(seen?`<circle cx="210" cy="${yy-3}" r="4" fill="${led?ON:'#2A3036'}"/>`:`<text x="206" y="${yy}" opacity=".4">?</text>`);});
  g+=`<text x="200" y="${ty0}" opacity=".7">LED</text>`;
  // log
  const lx=250;g+=`<text x="${lx}" y="${ty0}" font-weight="700">Findings</text>`;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  let yy=ty0+14;S.log.slice(-6).forEach(m=>{wrap(m,50).forEach(l=>{if(yy<306){g+=`<text x="${lx}" y="${yy}" font-size="8.5">${l}</text>`;yy+=11;}});yy+=3;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const I=S.I;if(!I)return;const f=S.fixed?'':S.f;const t=S.t;
  g+=polyS([[-15,-6,0],[17,-6,0],[17,5,0],[-15,5,0]],`fill="currentColor" opacity=".05"`);
  // panel back
  g+=boxS(-11,0,-1.2,-0.8,0,8,['#DCE0E4','#A3ADB7','#E3E6E9']);
  // PLC
  g+=part(1,boxS(-10.4,-5.4,-0.8,0.6,3.6,7.4,['#5B6670','#2A3036','#3A4048'])+[0,1,2,3,4,6].map((k,i)=>polyS(circ(-8.6+i*0.4,6.6,0.12,6).map(p=>[p[0],0.62,p[2]]),`fill="${I.led[k]?'#2F9E5B':'#1A1F24'}"`)).join('')+polyS(circ(-6.4,6.6,0.14,6).map(p=>[p[0],0.62,p[2]]),`fill="${S.run?'#E2C25A':'#1A1F24'}"`)+tYp(-7.6,0.62,5.6,'I:1   O:3',0.7,'#C8D0D7'));
  g+=part(11,polyS(circ(-9.8,6.6,0.16,8).map(p=>[p[0],0.62,p[2]]),`fill="#2F9E5B"`)+polyS(circ(-9.8,6.0,0.16,8).map(p=>[p[0],0.62,p[2]]),`fill="${Object.keys(I.force).length&&Math.sin(t*5)>0?'#E2C25A':'#1A1F24'}"`)+tYp(-9.8,0.62,5.3,'FRC',0.55,'#C8D0D7'));
  // contactor + OL
  g+=part(8,boxS(-3,-0.4,-0.8,0.6,4,6.8,[S.outV?'#6E9BC9':'#8E99A4','#3D6A99','#4E7DB0'])+boxS(-3,-0.4,-0.8,0.6,2.8,4,[f==='F5'?'#E87A62':'#DCC06A','#9C7C17','#C9A227'])+tYp(-1.7,0.62,3.2,f==='F5'?'TRIP':'OL',0.7,'#3A4048'));
  // terminal strip + fused terminal
  g+=part(3,(()=>{let s='';for(let k=0;k<12;k++){const x=-10.4+k*0.6;s+=boxS(x,x+0.5,-0.8,0.4,0.2,1.4,['#DCE2E6','#A3ADB7','#C8D0D7']);}return s;})());
  g+=part(9,boxS(-4.9,-4.3,-0.8,0.4,0.2,1.6,['#3A4048','#2A3036','#3A4048'])+polyS(circ(-4.6,1.2,0.12,6).map(p=>[p[0],0.42,p[2]]),`fill="${f==='F4'&&S.run?'#E0533A':'#1A1F24'}"`));
  // meter
  if(S.meter){const tx=S.meter==='in'?-9.2:-4.6;g+=part(4,boxS(-4,-2,1.6,3,0,2.6,['#E2C25A','#B08D1C','#C9A227'])+polyS([[-3.8,3.02,1.4],[-2.2,3.02,1.4],[-2.2,3.02,2.3],[-3.8,3.02,2.3]],`fill="#9FD3B0"`)+tYp(-3,3.03,1.65,S.meter==='in'?String(I.term[2])+' V':String(S.outV)+' V',0.7,'#1E2A22')+`<path d="M${path3([[-3.4,1.6,1.2]]).slice(1)}Q${path3([[tx,1.8,2.4]]).slice(1)} ${path3([[tx,0.4,1.0]]).slice(1)}" fill="none" stroke="#C8362A" stroke-width=".9"/><path d="M${path3([[-2.6,1.6,1.2]]).slice(1)}Q${path3([[-6,2,2.2]]).slice(1)} ${path3([[-10.2,0.4,1.0]]).slice(1)}" fill="none" stroke="#2A3036" stroke-width=".9"/>`);}
  else g+=part(4,boxS(-4,-2,1.6,3,0,0.6,['#E2C25A','#B08D1C','#C9A227']));
  // laptop
  g+=part(2,boxS(-13.6,-11,1.4,3.2,0,0.2,['#3A4048','#2A3036','#2A3036'])+polyS([[-13.6,1.4,0.2],[-11,1.4,0.2],[-11,1.4,1.9],[-13.6,1.4,1.9]],`fill="${S.online?'#D9DCDF':'#5B6670'}" ${ES}`)+(S.online?tYp(-12.3,1.4,1.2,'ONLINE',0.7,'#2F9E5B'):'')+`<path d="${path3([[-11,2,0.2],[-10,1,0.2],[-10,0.6,3.8]])}" fill="none" stroke="#3E86C9" stroke-width=".8"/>`);
  // field cables
  g+=`<path d="${path3([[-6,0,0.2],[-6,-3,0.2],[3,-3,0.2]])}" fill="none" stroke="#8E99A4" stroke-width=".8"/><path d="${path3([[-5,0,0.2],[-5,-1.6,0.2],[f==='F1'?6:8,-1.6,0.2]])}" fill="none" stroke="${f==='F1'?'#B4235A':'#8E99A4'}" stroke-width=".8"/><path d="${path3([[-4,0,0.2],[-4,1.6,0.2],[13,1.6,0.2]])}" fill="none" stroke="#8E99A4" stroke-width=".8"/>`;
  // start/stop station
  g+=part(5,boxS(2.6,3.4,-4,-3.2,0,3,['#8E99A4','#5B6670','#6E7F90'])+boxS(2.2,3.8,-4.2,-3.2,3,5,['#DCE0E4','#A3ADB7','#C8CDD2'])+polyS(circ(3,4.4,0.3,10).map(p=>[p[0],-3.18,p[2]]),`fill="${S.startT>0?'#1E6B3A':'#2F9E5B'}"`)+polyS(circ(3,3.6,0.3,10).map(p=>[p[0],-3.18,p[2]]),`fill="#C8362A"`));
  // conveyor + guard + jam eye + motor
  g+=boxS(4,16,-1,1,1.4,2,['#3A4048','#2A3036','#3A4048']);
  for(let k=0;k<3;k++){const x=5+((S.pos+k*4)%11+11)%11;g+=boxS(x,x+1.2,-0.7,0.7,2,2.9,['#DCC06A','#9C7C17','#C9A227']);}
  g+=part(6,polyS([[6,-1.4,0.2],[10,-1.4,0.2],[10,-1.4,4.2],[6,-1.4,4.2]],`fill="#C8CDD2" opacity=".35" stroke="#7E8893" stroke-width=".8"`)+boxS(7.6,8.4,-1.8,-1.4,3.2,4,[f==='F1'?'#E0533A':'#E2C25A','#9C7C17','#C9A227']));
  g+=part(7,boxS(12.6,13.4,1.2,1.8,1.8,2.8,['#E08A2A','#B06A1A','#C97A22'])+polyS(circ(13,2.4,0.15,8).map(p=>[p[0],1.82,p[2]]),`fill="${f==='F2'?'#E2C25A':'#2F9E5B'}"`)+boxS(12.6,13.4,-1.8,-1.2,1.8,2.8,['#C8362A','#8E2020','#A82828']));
  g+=part(10,polyS(xCyl(16,18,0,1.7,0.9),`fill="${S.motor?'#6E9BC9':'#5D8BBB'}" ${ES}`)+(S.motor?tYp(10,0,4.6,'RUNNING',1.2,'#2F9E5B'):''));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){$('roC').textContent=S.motor?'RUNNING':'Stopped';$('roT').textContent=S.tools.size+' of 7'+(S.wrong?' · '+S.wrong+' wrong':'');$('roO').textContent=S.online?'Yes':'No';$('roJ').textContent='#'+S.job+(S.fixed?' · fixed':' · open');
  const ns=[];let cls='ok';
  if(S.fixed&&S.motor)ns.push(`Fixed: ${FAULTS[S.f]}. Conveyor running. ${S.tools.size<=4&&!S.wrong?'Efficient diagnosis: program side, then terminal, then field.':'Next time: go online first, find the false instruction, then measure at the terminal to split the problem in half.'} Press New job for another fault.`);
  else if(S.fixed)ns.push('Repair made. Ask the operator to press START.');
  else{cls=S.wrong?'warn':'ok';ns.push(S.online?'You\'re online. Follow the false instruction to its I/O point: LED, terminal voltage, then the field device or the program.':'Start by going online and finding which instruction on the Conv_Run rung is false.');}
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,1);
select(3,false);
})();
