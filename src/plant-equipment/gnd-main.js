const G=3.1;
//@COMMON
initSvg(null);
CO={L:-64,R:68,top:-44,bot:34,gap:11};
const FL={G1:'Equipment grounding conductor missing (open conduit coupling)',G2:'Equipment ground connection loose / corroded',G3:'Neutral bonded to ground at the sub-panel too',G4:'Main bonding jumper missing at the transformer',OK:'Grounding is fine'};
const S={f:'OK',fixed:false,fault:false,ft:0,tripped:false,job:0,log:[],checks:0,wrong:0,t:0,rod:25};
PARTS=[
{n:1,name:'Transformer (source)',c:'#5B6670',a:()=>[-10,1,5],does:'480 V delta to 480Y/277 V wye: a separately derived system. X0 is the neutral, the source of fault current.',fails:'—',tip:'Fault current always returns to the source, not "to ground".',spec:'150 kVA.'},
{n:2,name:'Main (system) bonding jumper',c:'#2F9E5B',a:()=>[-9.4,1.05,2.6],does:'Bonds X0 to the enclosure and grounding system: the link that completes the fault path.',fails:'Removed or never installed: no effective fault path anywhere downstream.',tip:'One bond, at the source.',spec:'Sized per NEC 250.102.'},
{n:3,name:'Grounding electrode conductor and rod',c:'#8A6B3A',a:()=>[-10,3,-1.4],does:'Connects the bond to earth through the electrode.',fails:'Corroded clamp; rod in dry soil.',tip:'Typically 5–25 Ω to earth: fine for surges, useless for clearing faults.',spec:'5/8 in × 8 ft rod.'},
{n:4,name:'Feeder conduit',c:'#A3ADB7',a:()=>[-5,0.4,4.6],does:'Carries phases, neutral and the equipment grounding conductor to the sub-panel.',fails:'—',tip:'—',spec:'—'},
{n:5,name:'Sub-panel neutral bar',c:'#E8E8E8',a:()=>[-1.2,0.05,5.4],does:'Lands neutrals; isolated from the enclosure in a sub-panel.',fails:'A green bonding screw left in: a second neutral-ground bond.',tip:'Neutral bar on insulators, ground bar bolted to the can.',spec:'—'},
{n:6,name:'Sub-panel ground bar',c:'#2F9E5B',a:()=>[0.2,0.05,3.2],does:'Lands all equipment grounding conductors; bonded to the enclosure.',fails:'—',tip:'Clamp each green wire: they should carry nearly nothing.',spec:'—'},
{n:7,name:'Branch breaker',c:'#3A4048',a:()=>[-0.5,0.05,6.4],does:'30 A, 3-pole. Trips instantly above about 10 × rating, slowly on smaller overcurrents.',fails:'Too little fault current: never trips.',tip:'The fault path must deliver enough current to reach the instantaneous trip.',spec:'30 A, inverse time.'},
{n:8,name:'Branch conduit (cutaway)',c:'#2F9E5B',a:()=>[4.5,0.5,1.6],does:'Three phase conductors and a green equipment grounding conductor.',fails:'Relying on the conduit alone as the ground path: one loose coupling breaks it.',tip:'Pull a green wire in every conduit.',spec:'#10 AWG, 100 ft.'},
{n:9,name:'Pump motor frame',c:'#5D8BBB',a:()=>[10,1.6,3.4],does:'Bonded to the EGC at the terminal box.',fails:'A winding fault puts phase voltage on the frame.',tip:'Bond at the terminal box ground screw, not a paint-covered foot bolt.',spec:'—'},
{n:10,name:'Local ground rod',c:'#8A6B3A',a:()=>[12,3,-1.4],does:'Supplementary electrode at the motor.',fails:'Mistaken for the fault path.',tip:'It adds nothing to clearing a fault. NEC 250.4(A)(5).',spec:'—'},
{n:11,name:'Earth',c:'#8A6B3A',a:()=>[2,3,-1.8],does:'The soil: a high-resistance, variable conductor.',fails:'—',tip:'—',spec:'—'},
{n:12,name:'Clamp meter',c:'#E2C25A',a:()=>[2.6,2.4,1.6],does:'Reads current on the green wire without breaking it.',fails:'—',tip:'Clamp the green wire alone: steady current means a problem.',spec:'True RMS, mA resolution.'}
];
wireUI();legend();
const Rs=0.015,Rp=0.12,Rf=0.05,Rsrc=5;
function loop(){const f=S.fixed?'OK':S.f;const Regc=f==='G1'?1e6:f==='G2'?2.0:0.12;const earth=S.rod+Rsrc;
  if(f==='G4')return {Z:2000,If:0.3,Vt:2,Regc,earthI:0};
  const Zr=1/(1/Regc+1/earth);const Z=Rs+Rp+Rf+Zr;const If=277/Z;const Iegc=If*Zr/Regc,Ie=If*Zr/earth;const Vt=f==='G1'?Ie*S.rod*0.85:If*Zr;return {Z:Z-Rf,If,Vt,Regc,Iegc,Ie};}
const trip=I=>I>=300?0.016:I>40.5?40/((I/30)**2-1):Infinity;
const CALL={G1:'"One of the operators got a tingle off pump P-7\'s frame last week. Nothing tripped."',G2:'"Routine check before the shutdown ends. P-7 was reworked yesterday."',G3:'"The 4–20 mA signals on this skid are noisy, and someone felt a shock between P-7 and the handrail."',G4:'"Electricians retrofitted the transformer last month. Please verify grounding on P-7."',OK:'"Annual grounding check on P-7."'};
function newJob(force){const ks=Object.keys(FL);let f=force;if(!f)do{f=ks[Math.floor(Math.random()*ks.length)];}while(f===S.f&&S.job>0);Object.assign(S,{f,fixed:false,fault:false,ft:0,tripped:false,checks:0,wrong:0,rod:25});S.job++;S.log=['Call: '+CALL[f]];$('dg').value='';$('bFault').setAttribute('aria-pressed','false');}
window.__gj=f=>newJob(f);
$('bNew').addEventListener('click',()=>newJob());
const addLog=m=>{S.log.push(m);if(S.log.length>8)S.log.shift();};
$('bFault').addEventListener('click',()=>{S.fault=!S.fault;S.ft=0;S.tripped=false;$('bFault').setAttribute('aria-pressed',S.fault);if(S.fault){const L=loop();const tt=trip(L.If);addLog(`What-if: phase A faults to P-7's frame. ${L.If.toFixed(L.If<10?1:0)} A flows; ${isFinite(tt)?'breaker trips in '+(tt<0.1?(tt*1000).toFixed(0)+' ms':tt.toFixed(1)+' s'):'breaker never trips'}; frame at ${L.Vt.toFixed(0)} V to nearby earth ${isFinite(tt)?'until it clears':'indefinitely'}.`);}});
const CK={clamp:()=>{const f=S.fixed?'OK':S.f;return `Clamp on P-7 feeder green wire, normal running: ${f==='G3'?'7.2 A':'0.03 A'}.${f==='G3'?' Ground is carrying neutral current.':''}`;},
 loop:()=>{const L=loop();return `Loop tester at P-7 terminal box (phase A to frame): ${L.Z>1000?'>2000 Ω, NO RETURN PATH':L.Z.toFixed(2)+' Ω'}, prospective fault current ${L.Z>1000?'~0':(277/L.Z).toFixed(0)+' A'}. Breaker needs ≥ 300 A to trip instantly.`;},
 ng:()=>{const f=S.fixed?'OK':S.f;return `Neutral-to-ground at the sub-panel, under load: ${f==='G3'?'0.0 V':f==='G4'?'31 V and drifting':'1.4 V'}.`;},
 lx:()=>{const f=S.fixed?'OK':S.f;return f==='G4'?'Transformer: no jumper between X0 and the enclosure. The bonding jumper lug is empty.':'Transformer: main bonding jumper from X0 to the enclosure, tight. Electrode conductor OK.';},
 lp:()=>{const f=S.fixed?'OK':S.f;return f==='G3'?'Sub-panel: a green bonding screw is installed through the neutral bar into the can.':'Sub-panel: neutral bar isolated, grounds on the ground bar. Looks right.';},
 lm:()=>{const f=S.fixed?'OK':S.f;return f==='G1'?'Conduit to P-7: a set-screw coupling has pulled apart at the pump, and there\'s no green wire inside: the EMT was the only ground path.':f==='G2'?'P-7 terminal box: green wire is there but its ground screw is loose over corrosion.':'Conduit couplings tight, green wire landed on the motor ground screw.';}};
document.querySelectorAll('[data-ck]').forEach(b=>b.addEventListener('click',()=>{S.checks++;addLog('▸ '+CK[b.dataset.ck]());}));
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.fixed)return;
  if(d==='X'){S.wrong++;S.rod=10;const L=loop();addLog(`✘ Drove an extra rod: motor electrode now 10 Ω. ${S.f==='G1'?'Fault current would be '+L.If.toFixed(0)+' A: still no trip. Earth can\'t clear a fault.':'Didn\'t change the problem.'}`);return;}
  if(d===S.f){S.fixed=true;S.fault=false;$('bFault').setAttribute('aria-pressed','false');addLog(`✔ ${FL[d]}${d==='OK'?': confirmed.':': fixed.'} ${S.checks} checks, ${S.wrong} wrong. Try the what-if fault again.`);}
  else{S.wrong++;addLog(`✘ Not "${FL[d]}". What do the clamp, loop and N-G readings say?`);}});
newJob();
function step(dt){S.t+=dt;if(S.fault&&!S.tripped){S.ft+=dt;const L=loop();if(S.ft>=trip(L.If)*Math.max(1,1)){S.tripped=true;}}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const L=loop();const f=S.fixed?'OK':S.f;const on=S.fault&&!S.tripped;
  // loop diagram
  const red='#C8362A',gr='#2F9E5B';const box=(x,y,w,t)=>`<rect x="${x}" y="${y}" width="${w}" height="22" rx="4" fill="#ECEEF0" stroke="#8E99A4"/><text x="${x+w/2}" y="${y+14}" text-anchor="middle" font-size="8.5" fill="#2A3036">${t}</text>`;
  g+=`<text x="8" y="12" font-weight="700">Fault loop (what-if: phase A to frame)</text>`;
  g+=box(8,22,70,'X0 / source')+box(110,22,62,'Breaker')+box(206,22,76,'Phase A wire')+box(206,92,76,'Motor frame')+box(110,92,62,'Ground bar')+box(8,92,70,'MBJ → X0');
  const ln=(x1,y1,x2,y2,c,dash)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${on?2.4:1.4}" ${dash?'stroke-dasharray="4 3"':''}/>`;
  g+=ln(78,33,110,33,on?red:'#5B6670')+ln(172,33,206,33,on?red:'#5B6670')+ln(244,44,244,92,on?red:'#5B6670')+ln(206,103,172,103,f==='G1'?'#C8362A':gr,f==='G1'||f==='G2')+ln(110,103,78,103,gr)+ln(43,92,43,44,f==='G4'?'#C8362A':gr,f==='G4');
  if(f==='G1')g+=`<text x="189" y="98" text-anchor="middle" fill="#C8362A" font-size="8">OPEN</text>`;if(f==='G2')g+=`<text x="189" y="98" text-anchor="middle" fill="#E08A2A" font-size="8">2 Ω</text>`;if(f==='G4')g+=`<text x="48" y="70" fill="#C8362A" font-size="8">NO BOND</text>`;
  g+=`<path d="M244 114 V140 H43 V114" fill="none" stroke="#8A6B3A" stroke-width="1.2" stroke-dasharray="2 3"/><text x="140" y="152" text-anchor="middle" font-size="8" fill="#8A6B3A">earth path: rods ${S.rod} Ω + 5 Ω</text>`;
  g+=`<text x="8" y="174">Loop impedance ${L.Z>1000?'> 2000':L.Z.toFixed(2)} Ω · fault current ${L.If.toFixed(L.If<10?1:0)} A</text><text x="8" y="187">Touch voltage on frame ${L.Vt.toFixed(0)} V · breaker ${isFinite(trip(L.If))?'trips in '+(trip(L.If)<0.1?(trip(L.If)*1000).toFixed(0)+' ms':trip(L.If).toFixed(1)+' s'):'never trips'}</text>`;
  // trip curve log-log
  const x0=320,x1=550,y0=20,y1=180;const lx=I=>x0+(Math.log10(I)-0)/(4)*(x1-x0),ly=t=>y0+(3-Math.log10(t))/(5)*(y1-y0);
  g+=`<text x="${x0}" y="12" font-weight="700">30 A breaker: time vs current</text><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#A3ADB7"/>`;
  [1,10,100,1000,10000].forEach(I=>{g+=`<line x1="${lx(I)}" y1="${y0}" x2="${lx(I)}" y2="${y1}" stroke="#A3ADB7" stroke-width=".4"/><text x="${lx(I)}" y="${y1+10}" text-anchor="middle" font-size="7.5">${I}A</text>`;});
  [0.01,0.1,1,10,100,1000].forEach(t=>{g+=`<line x1="${x0}" y1="${ly(t)}" x2="${x1}" y2="${ly(t)}" stroke="#A3ADB7" stroke-width=".4"/><text x="${x0-3}" y="${ly(t)+3}" text-anchor="end" font-size="7.5">${t}s</text>`;});
  let d='';for(let I=41;I<300;I*=1.05){const t=Math.min(1000,trip(I));d+=(d?'L':'M')+lx(I).toFixed(1)+','+ly(t).toFixed(1);}d+=`L${lx(300)},${ly(trip(299))} L${lx(300)},${ly(0.016)} L${x1},${ly(0.016)}`;
  g+=`<path d="${d}" fill="none" stroke="#2A5F8F" stroke-width="2"/><line x1="${lx(40.5)}" y1="${y0}" x2="${lx(40.5)}" y2="${ly(1000)}" stroke="#2A5F8F" stroke-dasharray="3 2"/>`;
  const fx=lx(Math.max(1.01,Math.min(9999,L.If)));g+=`<line x1="${fx}" y1="${y0}" x2="${fx}" y2="${y1}" stroke="#C8362A" stroke-width="1.6"/><text x="${fx+3}" y="${y0+12}" fill="#C8362A" font-size="8">${L.If.toFixed(L.If<10?1:0)} A</text>`;
  g+=`<text x="8" y="210" font-weight="700">Log</text>`;let yy=224;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-8).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=10.5;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const f=S.fixed?'OK':S.f;const on=S.fault&&!S.tripped;const L=loop();const pulse=0.5+0.5*Math.sin(S.t*8);
  // soil block
  g+=part(11,boxS(-14,15,-3,3,-2.6,0,['#C8B48A','#7A5E35','#8A6B3A']));
  [-12,-6,0,6,12].forEach(x=>{g+=polyS(circ(0,0,0.15,6).map(p=>[x+p[0]+0.7,3.01,-1.2+p[2]+0.6*Math.sin(x)]),`fill="#A88A5A"`);});
  // transformer
  g+=part(1,boxS(-12,-8,-2,1,0,6,['#6E7F90','#3A4048','#5B6670'])+tYp(-10,1.02,4.6,'XFMR',1,'#C8D0D7'));
  g+=part(2,boxS(-10.6,-9.8,1,1.3,2.8,3.4,['#E8E8E8','#A3ADB7','#DCE0E4'])+tYp(-10.2,1.32,3.6,'X0',0.6,'#C8D0D7')+(f!=='G4'?`<path d="${path3([[-10.2,1.3,2.8],[-10.2,1.3,1.6],[-9,1.3,1.6]])}" stroke="#2F9E5B" stroke-width="1.4" fill="none"/>`:polyS([[-9.2,1.32,1.4],[-8.6,1.32,1.4],[-8.6,1.32,1.9],[-9.2,1.32,1.9]],`fill="#C8362A"`)));
  g+=part(3,`<path d="${path3([[-9,1,0.4],[-9,3,0],[-10,3,-0.1]])}" stroke="#2F9E5B" stroke-width="1.2" fill="none"/><path d="${path3([[-10,3.02,0],[-10,3.02,-2.4]])}" stroke="#B87333" stroke-width="2"/>`);
  // feeder
  g+=part(4,polyS(xCyl(-8,-2,0,4.4,0.35),`fill="#A3ADB7" ${ES}`));
  // sub-panel
  g+=boxS(-2,1.2,-1,0,1,7.6,['#A3ADB7','#5B6670','#8E99A4']);
  g+=part(5,boxS(-1.8,-0.6,0,0.25,5.2,5.6,['#F4F4F2','#A3ADB7','#E8E8E8'])+(f==='G3'?polyS(circ(-1.2,5.4,0.16,8).map(p=>[p[0],0.27,p[2]]),`fill="#2F9E5B" stroke="#C8362A" stroke-width=".4"`):''));
  g+=part(6,boxS(-0.4,0.9,0,0.25,3,3.4,['#5FBF85','#24804A','#2F9E5B']));
  g+=part(7,boxS(-1,0,0,0.35,6,6.9,[S.tripped?'#E2C25A':'#3A4048','#2A3036','#3A4048'])+(S.tripped?tYp(-0.5,0.37,7.2,'TRIPPED',0.55,'#C8362A'):''));
  // branch conduit with cutaway
  g+=polyS(xCyl(1.2,3,0.5,1.6,0.35),`fill="#A3ADB7" ${ES}`)+polyS(xCyl(6,f==='G1'?6.6:7.8,0.5,1.6,0.35),`fill="#A3ADB7" ${ES}`)+(f==='G1'?polyS(xCyl(7,7.8,0.5,1.6,0.35),`fill="#A3ADB7" ${ES}`):'');
  g+=part(8,['#2A3036','#C8362A','#3E86C9','#2F9E5B'].map((c,i)=>{const y=0.3+i*0.14,z=1.5+(i%2)*0.14;const brk=i===3&&f==='G1';return `<path d="${path3([[3,y,z],[6,y,z]])}" stroke="${brk?'transparent':(i===0&&on?lerpC('#2A3036','#E0533A',pulse):c)}" stroke-width="1.2"/>`;}).join('')+polyS(xEnd(3,0.5,1.6,0.35),`fill="#8E99A4"`));
  // motor
  g+=boxS(7.8,8.6,-0.4,1.4,0,1.6,['#A3ADB7','#5B6670','#8E99A4']);
  g+=part(9,boxS(9,12.6,-0.6,1.6,0,0.6,['#6E9BC9','#3D6A99','#4E7DB0'])+polyS(xCyl(8.6,13,0.5,2.2,1.6),`fill="${on?lerpC('#5D8BBB','#E0533A',pulse*0.7):'#5D8BBB'}" ${ES}`)+polyS(xEnd(13,0.5,2.2,1.6),`fill="#3D6A99" ${ES}`)+(on?tYp(10.8,2.12,4.4,`FRAME ${L.Vt.toFixed(0)} V`,1,'#C8362A'):''));
  g+=part(10,`<path d="${path3([[12,1.6,0.3],[12,3,0],[12,3.02,-2.4]])}" stroke="#B87333" stroke-width="1.8" fill="none"/>`);
  // fault current animation along path
  if(on&&L.If>1&&!RM){const pts=[[-10.2,1.3,3],[-8,0,4.4],[-1,0,6],[1.2,0.5,1.6],[9,0.5,2.2],[3,0.8,1.5],[0.2,0.2,3.2],[-8,0,4.2],[-9,1.3,1.6]];g+=`<path d="${path3(pts)}" fill="none" stroke="#C8362A" stroke-width="${Math.min(2.4,0.6+Math.log10(L.If))}" stroke-dasharray="3 3" stroke-dashoffset="${-S.t*30}" opacity=".85"/>`;}
  g+=part(12,boxS(2,3.2,2,2.8,0,2.6,['#E2C25A','#B08D1C','#C9A227'])+`<path d="${path3([[2.6,2,2.4],[1,1,3.2],[0.4,0.3,3.2]])}" fill="none" stroke="#2A3036" stroke-width=".8"/>`);
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const L=loop();$('roI').textContent=(S.fault?L.If.toFixed(L.If<10?1:0)+' A':'—');$('roV').textContent=S.fault&&!S.tripped?L.Vt.toFixed(0)+' V':'—';$('roB').textContent=S.tripped?'Tripped':S.fault?(isFinite(trip(L.If))?'Tripping…':'Not tripping'):'Closed';$('roJ').textContent='#'+S.job+(S.fixed?' · done':' · open');
  const n=[];let cls=S.wrong?'warn':'ok';if(S.fault&&!S.tripped&&!isFinite(trip(L.If))){cls='warn';n.push((S.fixed?'OK':S.f)==='G4'?'No trip and no alarm: the fault current has no way back to X0. The system is now running ungrounded with phase A on the frame; a second fault on another phase will be a phase-to-phase short through the grounding.':`The frame is live at ${L.Vt.toFixed(0)} V and the breaker will never trip. This is how people die.`);}
  else if(S.fixed)n.push(`Done: ${FL[S.f]}. Press New job for another.`);else n.push('Run the field checks, then diagnose. The what-if fault button shows what would happen if the winding failed today.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(2,false);
})();
