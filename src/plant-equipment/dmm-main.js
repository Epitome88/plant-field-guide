const G=3.0;
//@COMMON
initSvg(null);
CO={L:-44,R:72,top:-50,bot:42,gap:11};
const PT={ref:'Line side L1–L2 (known live: proving)',l12:'Load side L1–L2',l23:'Load side L2–L3',l13:'Load side L1–L3',l1g:'Load side L1–ground',l2g:'Load side L2–ground',l3g:'Load side L3–ground',dc:'24 VDC supply: + to 0 V',loop:'TB5 loop test terminals (link out)',fuse:'Fuse FU3, out of its holder',spare:'Spare wire W17 to ground'};
const LOADS=['l12','l23','l13','l1g','l2g','l3g'];
const S={fn:'VAC',jk:'V',pt:'ref',disc:true,fMA:true,fA:true,disp:'—',done:{},mist:0,log:[],seq:[],back:false,fuseBad:false,job:0,t:0,flash:0};
PARTS=[
{n:1,name:'Display',c:'#9FD3B0',a:()=>[0,1,9.8],does:'Shows the reading, units, AC/DC and warnings such as LEAD or OL.',fails:'Misread units (mV vs V) or a frozen HOLD reading.',tip:'Check the units and the AC/DC symbol every time.',spec:'6,000 count, true RMS.'},
{n:2,name:'Rotary function switch',c:'#3A4048',a:()=>[0,1,5.6],does:'Selects V~, V⎓, LoZ, Ω, mA and A.',fails:'Left on the wrong function from the last job.',tip:'Set the function before the probes touch anything.',spec:'—'},
{n:3,name:'COM jack',c:'#2A3036',a:()=>[0.8,1,1.3],does:'Common: the black lead always goes here.',fails:'—',tip:'—',spec:'—'},
{n:4,name:'VΩ jack',c:'#C8362A',a:()=>[2.6,1,1.3],does:'Red lead for voltage, resistance, continuity and diode.',fails:'—',tip:'Make VΩ the default "home" position for the red lead.',spec:'1,000 V max.'},
{n:5,name:'mA jack',c:'#C8362A',a:()=>[-1,1,1.3],does:'Red lead for small currents such as 4–20 mA loops. Goes through a low-value shunt and fuse.',fails:'Fuse blows if connected across a voltage.',tip:'After any current job, move the red lead straight back to VΩ.',spec:'400 mA, fused 440 mA / 1,000 V.'},
{n:6,name:'10 A jack',c:'#C8362A',a:()=>[-2.8,1,1.3],does:'Red lead for currents up to 10 A, through a heavier shunt and fuse.',fails:'Across 480 V, the fuse must clear thousands of amps.',tip:'Use a clamp instead whenever you can.',spec:'10 A, fused 11 A / 1,000 V, 20 kA interrupting.'},
{n:7,name:'Internal fuses',c:'#E0533A',a:()=>[4.02,-0.2,3],does:'High-rupture-capacity fuses that clear a short through the current jacks before the meter explodes.',fails:'Replaced with cheap glass fuses, which can arc over on 480 V.',tip:'Only use the fuse type in the manual.',spec:'440 mA and 11 A, 1,000 V.'},
{n:8,name:'Test leads and probes',c:'#C8362A',a:()=>[6,4,2],does:'Carry the measurement to the meter; finger guards and short tips limit flash risk.',fails:'Cracked insulation, long exposed tips, the wrong CAT rating.',tip:'Inspect leads before use and use short tip caps in CAT III/IV.',spec:'CAT III 1,000 V / CAT IV 600 V.'},
{n:9,name:'CAT rating label',c:'#F4F4F2',a:()=>[0,1,11.6],does:'States the measurement categories the meter survives.',fails:'—',tip:'CAT III 600 V minimum for MCCs and motor circuits.',spec:'CAT III 1,000 V / CAT IV 600 V.'},
{n:10,name:'Motor bucket disconnect',c:'#8E99A4',a:()=>[12,0.1,8.4],does:'Disconnects the motor circuit; the handle locks out in OFF.',fails:'A backfeed can still energise the load side.',tip:'Off is not dead until you prove it.',spec:'480 V, 30 A.'},
{n:11,name:'Line and load terminals',c:'#C8D0D7',a:()=>[12,0.1,4],does:'Line side (always live) at the top, load side below the disconnect.',fails:'—',tip:'The line side is your known live source for proving the meter.',spec:'—'},
{n:12,name:'24 V supply and TB5 loop terminals',c:'#5B6670',a:()=>[19,0.1,8],does:'24 VDC for sensors; TB5 is a test link in a 4–20 mA loop.',fails:'—',tip:'Pull the link and put the meter in series to read loop current.',spec:'—'},
{n:13,name:'Spare wire W17',c:'#E2C25A',a:()=>[19,0.1,3.4],does:'An unused conductor in a cable with live 120 V control wires.',fails:'Reads a "ghost" voltage on a high-impedance meter.',tip:'LoZ tells you if it can actually deliver current.',spec:'—'},
{n:14,name:'Fuse FU3',c:'#E8E8E8',a:()=>[16,3,0.6],does:'A control fuse pulled for testing.',fails:'Blown fuses can look fine.',tip:'Test fuses out of the circuit, with ohms or continuity.',spec:'2 A, time delay.'}
];
wireUI();legend();
$('pt').innerHTML=Object.entries(PT).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
$('pt').addEventListener('change',()=>{S.pt=$('pt').value;});
seg('data-fn',v=>{S.fn=v;});seg('data-jk',v=>{S.jk=v;});
$('bDisc').addEventListener('click',()=>{S.disc=!S.disc;$('bDisc').setAttribute('aria-pressed',S.disc);$('bDisc').textContent='Disconnect '+(S.disc?'ON':'OFF (locked)');S.seq=[];addLog(S.disc?'Disconnect switched ON.':'Disconnect OFF and locked. Now prove it dead: live-dead-live.');});
const JOBS={J1:'Prove load side of bucket MCC-3 dead (live-dead-live)',J2:'Check the 24 VDC sensor supply',J3:'Read the 4–20 mA loop at TB5',J4:'Is fuse FU3 good?',J5:'Is spare wire W17 live?'};
function newJob(){Object.assign(S,{fMA:true,fA:true,done:{},mist:0,seq:[],back:Math.random()<0.4,fuseBad:Math.random()<0.5,disp:'—',flash:0});S.job++;S.log=['Five jobs today. The meter came back from the last tech with the red lead in the 10 A jack.'];
  S.jk='A';document.querySelectorAll('[data-jk]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.jk==='A'));
  S.disc=true;$('bDisc').setAttribute('aria-pressed','true');$('bDisc').textContent='Disconnect ON';}
window.__dj=(b,fb)=>{newJob();S.back=b;S.fuseBad=fb;};
$('bNew').addEventListener('click',newJob);
const addLog=m=>{S.log.push(m);if(S.log.length>9)S.log.shift();};
const mistake=m=>{S.mist++;addLog('✘ '+m);};
// source model: returns {ac,dc,z} ac/dc volts (high-Z), z = 'hard'|'ghost'|'none'
function src(p){if(p==='ref')return {ac:480,z:'hard'};
  if(LOADS.includes(p)){if(S.disc){return {ac:p.endsWith('g')?277:480,z:'hard'};}
    if(S.back){const v={l12:480,l1g:277,l2g:277,l13:277,l23:277,l3g:0}[p];return {ac:v,z:v?'hard':'none'};}return {ac:0,z:'none'};}
  if(p==='dc')return {dc:24.1,z:'hard'};if(p==='loop')return {dc:23.6,z:'loop'};if(p==='spare')return {ac:41.3,z:'ghost'};return {z:'none'};}
function measure(){const p=S.pt,s=src(p),fn=S.fn,jk=S.jk;let d='—';const live=(s.ac||0)>5||(s.dc||0)>5;
  // red lead in a current jack across a hard voltage: short through the meter
  if(jk!=='V'&&live&&s.z!=='ghost'&&s.z!=='loop'){
    if(jk==='MA'){if(S.fMA){S.fMA=false;mistake(`Red lead in mA across ${PT[p]}: dead short through the 440 mA fuse. Fuse blown.`);}}
    else{if(S.fA){S.fA=false;S.flash=(s.ac||0)>200?1.5:0.4;mistake((s.ac||0)>200?`Red lead in 10 A across 480 V: thousands of amps through the meter. The HRC fuse cleared, with a bang and a flash at the probe tips. With a cheap fuse this is an arc flash in your hand.`:`Red lead in 10 A across ${PT[p]}: short through the 11 A fuse. Fuse blown.`);}}
    d='FUSE';S.disp=d;return;}
  if(jk!=='V'&&(fn==='VAC'||fn==='VDC'||fn==='LOZ'||fn==='OHM')){d='LEAD';addLog(`Display "LEAD": red lead is in the ${jk==='MA'?'mA':'10 A'} jack with a ${fn} function.`);S.disp=d;return;}
  if(jk==='V'&&(fn==='MA'||fn==='A')){d='LEAD';addLog('Display "LEAD": current function selected but the red lead is in VΩ.');S.disp=d;return;}
  if(fn==='OHM'){if(live){mistake(`Ohms on a live circuit (${PT[p]}): reading is garbage and you're relying on the meter's protection.`);d='Ω ---';}
    else if(p==='fuse'){d=S.fuseBad?'OL Ω':'0.1 Ω';S.done.J4=1;addLog(`FU3 reads ${d}: ${S.fuseBad?'open, fuse is blown':'good'}.`);}
    else d=s.z==='none'&&LOADS.includes(p)?'OL Ω':'OL Ω';
    if(!live&&p!=='fuse')addLog(`Ω on ${PT[p]}: ${d}`);S.disp=d;return;}
  if(fn==='MA'||fn==='A'){const ok=jk==='MA'?S.fMA:S.fA;if(!ok){d='0.00';addLog(`Reads 0: the ${jk==='MA'?'mA':'10 A'} fuse is blown. Replace it with the correct HRC fuse.`);S.disp=d;return;}
    if(p==='loop'){d=fn==='MA'?'12.42 mA':'0.01 A';if(fn==='MA'&&jk==='MA'){S.done.J3=1;addLog('In series at TB5: 12.42 mA (≈ 53 % of range). Put the link back afterwards.');}else addLog('0.01 A on the 10 A range: too coarse for a 4–20 mA loop. Use mA.');}
    else{d='0.00';addLog(`Current function on ${PT[p]}: nothing flowing through the meter.`);}S.disp=d;return;}
  // voltage functions, red lead in VΩ
  let v=0,unit=fn==='VDC'?'V⎓':'V~';
  if(fn==='VAC')v=s.ac||0;else if(fn==='VDC')v=s.dc||0;else{v=(s.ac||s.dc||0);if(s.z==='ghost')v=0.4;unit=s.dc?'V⎓':'V~';}
  d=v.toFixed(v<10?2:1)+' '+unit;S.disp=d;
  if(p==='loop'){addLog(`${d} across the open TB5 link. You've opened the loop: the PLC now sees 0 mA and alarms. Read loop current in series with mA.`);S.mist++;return;}
  if(p==='dc'){if(fn==='VAC'){addLog(`${d} on a 24 V DC supply: the AC function can't see DC. Wrong function, not a dead supply.`);S.mist++;}else{S.done.J2=1;addLog(`24 VDC supply reads ${d}. Good.`);}return;}
  if(p==='spare'){if(fn==='LOZ'){S.done.J5=1;addLog(`LoZ on W17: ${d}. The 41 V on high-Z was ghost voltage: the wire is not live.`);}else addLog(`W17 reads ${d}. Real, or ghost? Confirm with LoZ.`);return;}
  if(p==='fuse'){addLog(`Voltage across a fuse in your hand: ${d}. Use ohms for this.`);return;}
  // MCC bucket
  if(!S.disc)S.seq.push([p,v]);
  addLog(`${PT[p]}: ${d}`);}
$('bMeas').addEventListener('click',measure);
function ldl(){const s=S.seq;const fi=s.findIndex(x=>LOADS.includes(x[0]));const before=fi>0&&s.slice(0,fi).some(x=>x[0]==='ref'&&x[1]>400);
  const lastL=s.map(x=>LOADS.includes(x[0])).lastIndexOf(true);const after=lastL>=0&&s.slice(lastL+1).some(x=>x[0]==='ref'&&x[1]>400);
  const seen=LOADS.filter(l=>s.some(x=>x[0]===l));const live=s.some(x=>LOADS.includes(x[0])&&x[1]>30);return {before,after,seen,live};}
$('bDead').addEventListener('click',()=>{if(S.disc){mistake('The disconnect is still ON.');return;}const L=ldl();
  if(S.back){if(L.live){addLog('You saw voltage on the load side but declared it dead anyway.');}mistake('Declared dead, but L1 and L2 are backfed at 480 V from a control transformer on another circuit. Someone would have been working on a live bucket.');return;}
  if(!L.before||!L.after||L.seen.length<6){mistake(`Declared dead without a full live-dead-live: ${!L.before?'no proving before, ':''}${L.seen.length<6?(6-L.seen.length)+' combinations untested, ':''}${!L.after?'no proving after':''}. It happened to be dead this time.`);S.done.J1=1;return;}
  S.done.J1=1;addLog('✔ Verified dead: proved on a known source, all six combinations at 0, proved again. The load side is safe to work on, under your lock. The line side of the disconnect is still live at 480 V: keep its cover on and stay clear.');});
$('chart').addEventListener('click',e=>{const t=e.target.closest('[data-rep]');if(t&&!S.disc&&S.back){const L=ldl();if(L.live){S.done.J1=1;addLog('✔ Reported: load side still live with the disconnect off (backfeed on L1–L2). Locked out the other source after finding it on the drawings. Good catch.');}else addLog('You haven\'t measured anything live on the load side yet.');}});
newJob();
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  g+=`<text x="8" y="14" font-weight="700">Today's jobs</text>`;Object.entries(JOBS).forEach(([k,v],i)=>{const d=S.done[k];g+=`<text x="8" y="${30+i*14}" fill="${d?'#2F9E5B':'currentColor'}">${d?'✔':'☐'} ${v}</text>`;});
  // LDL checklist
  const L=ldl();const x0=330;g+=`<text x="${x0}" y="14" font-weight="700">Live-dead-live: MCC-3</text>`;
  g+=`<text x="${x0}" y="30" fill="${!S.disc?'#2F9E5B':'#8E99A4'}">${!S.disc?'✔':'☐'} Disconnect OFF, locked</text><text x="${x0}" y="44" fill="${L.before?'#2F9E5B':'#8E99A4'}">${L.before?'✔':'☐'} Proved on known live source</text>`;
  LOADS.forEach((l,i)=>{const r=S.seq.filter(x=>x[0]===l).pop();const cx=x0+(i%3)*72,cy=60+Math.floor(i/3)*14;g+=`<text x="${cx}" y="${cy}" fill="${r?(r[1]>30?'#C8362A':'#2F9E5B'):'#8E99A4'}">${l.slice(1).toUpperCase().replace('G','-G').replace(/^(\d)(\d)$/,'L$1-L$2').replace(/^(\d)-G$/,'L$1-G')} ${r?r[1].toFixed(0)+'V':'?'}</text>`;});
  g+=`<text x="${x0}" y="96" fill="${L.after?'#2F9E5B':'#8E99A4'}">${L.after?'✔':'☐'} Proved again after</text>`;
  if(L.live&&!S.disc)g+=`<g data-rep="1" style="cursor:pointer"><rect x="${x0}" y="104" width="200" height="18" rx="4" fill="#C8362A"/><text x="${x0+100}" y="116" text-anchor="middle" fill="#fff" font-weight="700">Report: still live, don't work</text></g>`;
  // display big
  g+=`<rect x="8" y="112" width="150" height="40" rx="6" fill="#9FD3B0" stroke="#2a2f35"/><text x="150" y="140" text-anchor="end" font-size="20" font-weight="700" fill="#1E2A22">${S.disp}</text><text x="14" y="124" font-size="8" fill="#1E2A22">${S.fn==='MA'?'mA':S.fn==='A'?'A':S.fn==='OHM'?'Ω':S.fn==='LOZ'?'LoZ':S.fn==='VDC'?'V DC':'V AC'}</text>`;
  g+=`<text x="170" y="126" font-size="8.5">Red lead: ${S.jk==='V'?'VΩ':S.jk==='MA'?'mA':'10 A'}</text><text x="170" y="140" font-size="8.5">Fuses: mA ${S.fMA?'OK':'BLOWN'} · 10 A ${S.fA?'OK':'BLOWN'}</text>`;
  g+=`<text x="8" y="174" font-weight="700">Log</text>`;let yy=188;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,100).forEach(l=>lines.push(l)));lines.slice(-12).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const PP={ref:[[11,0.1,10.6],[12.4,0.1,10.6]],l12:[[11,0.1,4],[12.4,0.1,4]],l23:[[12.4,0.1,4],[13.8,0.1,4]],l13:[[11,0.1,4],[13.8,0.1,4]],l1g:[[11,0.1,4],[15.4,0.1,1.4]],l2g:[[12.4,0.1,4],[15.4,0.1,1.4]],l3g:[[13.8,0.1,4],[15.4,0.1,1.4]],dc:[[18,0.1,9],[19.4,0.1,9]],loop:[[18,0.1,6.4],[19.4,0.1,6.4]],fuse:[[15,3,0.7],[17,3,0.7]],spare:[[18.7,0.1,3.4],[15.4,0.1,1.4]]};
function draw(){let g='';S.t+=0.016;
  g+=polyS([[-6,-3,0],[22,-3,0],[22,6,0],[-6,6,0]],`fill="currentColor" opacity=".05"`);
  // panel
  g+=boxS(9,17,-2,0,0,12,['#C8CDD2','#8E99A4','#DCE0E4']);
  g+=part(10,boxS(10.4,14.4,0,0.6,6.6,8.8,['#6E7F90','#3A4048','#5B6670'])+boxS(15,16,0,1.2,7.2,8.2,[S.disc?'#C8362A':'#2F9E5B','#8E2020','#A82828'])+tYp(15.5,1.22,6.6,S.disc?'ON':'OFF',0.8,'#2A3036')+(!S.disc?boxS(15.2,15.8,1.2,1.6,6.4,7.2,['#E2C25A','#9C7C17','#C9A227']):''));
  g+=part(11,[11,12.4,13.8].map((x,i)=>boxS(x-0.4,x+0.4,-0.2,0.1,10.2,11,['#C8D0D7','#8E99A4','#B9C1C9'])+boxS(x-0.4,x+0.4,-0.2,0.1,3.6,4.4,[(S.disc||(S.back&&i<2))?'#E87A62':'#C8D0D7','#8E99A4','#B9C1C9'])+tYp(x,0.12,11.3,'L'+(i+1),0.6,'#2A3036')).join('')+tYp(12.4,0.12,2.9,'LOAD',0.6,'#2A3036')+boxS(15,15.8,-0.2,0.1,1,1.8,['#5FBF85','#24804A','#2F9E5B'])+tYp(15.4,0.12,0.5,'GND',0.5,'#2A3036'));
  // 24V + TB5 + spare
  g+=part(12,boxS(17.4,20,-2,0,7.6,10,['#6E7F90','#3A4048','#5B6670'])+tYp(18.7,0.02,9.6,'24 VDC',0.6,'#C8D0D7')+boxS(17.6,18.4,-0.2,0.1,6,6.8,['#C8D0D7','#8E99A4','#B9C1C9'])+boxS(19,19.8,-0.2,0.1,6,6.8,['#C8D0D7','#8E99A4','#B9C1C9'])+tYp(18.7,0.12,5.4,'TB5',0.6,'#2A3036'));
  g+=part(13,`<path d="${path3([[18.7,-1,0],[18.7,-0.2,3.4]])}" stroke="#E2C25A" stroke-width="1.4" fill="none"/>`+boxS(18.4,19,-0.2,0.1,3.1,3.7,['#E2C25A','#9C7C17','#C9A227'])+tYp(18.7,0.12,2.4,'W17',0.6,'#2A3036'));
  g+=part(14,polyS(xCyl(15,17,3,0.7,0.35),`fill="#E8E8E8" ${ES}`)+polyS(xEnd(17,3,0.7,0.35),`fill="#B9C1C9" ${ES}`)+polyS(xCyl(15.4,16.6,3,0.7,0.36),`fill="${S.fuseBad?'#D0C8C0':'#F4F4F2'}" opacity=".6"`));
  // meter body
  const fnA={VAC:-60,VDC:-30,LOZ:0,OHM:30,MA:60,A:90}[S.fn]*Math.PI/180;
  g+=boxS(-4,4,-1,1,0,12.4,['#C9A227','#9C7C17','#E2C25A']);
  // translucent side showing fuses
  g+=part(7,boxS(4.02,4.4,-0.6,-0.1,1.6,3.8,[S.fMA?'#E8E8E8':'#E0533A','#A3ADB7',S.fMA?'#E8E8E8':'#E0533A'])+boxS(4.02,4.4,0.1,0.7,1.6,4.4,[S.fA?'#E8E8E8':'#E0533A','#A3ADB7',S.fA?'#E8E8E8':'#E0533A']));
  g+=part(1,polyS([[-3.2,1.02,8.4],[3.2,1.02,8.4],[3.2,1.02,11],[-3.2,1.02,11]],`fill="#9FD3B0" stroke="#2a2f35" stroke-width=".5"`)+tYp(2.8,1.03,9.1,S.disp,1.5,'#1E2A22','end'));
  g+=part(9,tYp(0,1.03,11.6,'CAT III 1000V  CAT IV 600V',0.55,'#2A3036'));
  g+=part(2,polyS(circ(0,5.6,2.2,24).map(p=>[p[0],1.02,p[2]]),`fill="#3A4048"`)+polyS(circ(0,5.6,1.4,20).map(p=>[p[0],1.03,p[2]]),`fill="#5B6670"`)+`<path d="${path3([[0,1.04,5.6],[1.3*Math.sin(fnA),1.04,5.6+1.3*Math.cos(fnA)]])}" stroke="#F4F4F2" stroke-width="1.4"/>`+['V~','V⎓','LoZ','Ω','mA','A'].map((t,i)=>{const a=(-60+i*30)*Math.PI/180;return tYp(2.75*Math.sin(a),1.03,5.5+2.75*Math.cos(a),t,0.55,'#2A3036');}).join(''));
  const J={A:[-2.8,1.3],MA:[-1,1.3],COM:[0.8,1.3],V:[2.6,1.3]};
  g+=part(6,polyS(circ(-2.8,1.3,0.45,12).map(p=>[p[0],1.02,p[2]]),`fill="#2A3036" stroke="#C8362A" stroke-width=".5"`)+tYp(-2.8,1.03,2.1,'10A',0.5,'#2A3036'));
  g+=part(5,polyS(circ(-1,1.3,0.45,12).map(p=>[p[0],1.02,p[2]]),`fill="#2A3036" stroke="#C8362A" stroke-width=".5"`)+tYp(-1,1.03,2.1,'mA',0.5,'#2A3036'));
  g+=part(3,polyS(circ(0.8,1.3,0.45,12).map(p=>[p[0],1.02,p[2]]),`fill="#2A3036"`)+tYp(0.8,1.03,2.1,'COM',0.5,'#2A3036'));
  g+=part(4,polyS(circ(2.6,1.3,0.45,12).map(p=>[p[0],1.02,p[2]]),`fill="#2A3036" stroke="#C8362A" stroke-width=".5"`)+tYp(2.6,1.03,2.1,'VΩ',0.5,'#2A3036'));
  // leads
  const pp=PP[S.pt],rj=J[S.jk];
  const lead=(from,to,col)=>`<path d="${path3([[from[0],1.1,from[1]],[from[0],3.5,0.2],[(from[0]+to[0])/2,4.5,0.2],[to[0],to[1]+1.6,to[2]+0.4],[to[0],to[1]+0.3,to[2]]])}" fill="none" stroke="${col}" stroke-width="1.3" stroke-linejoin="round"/>`;
  g+=part(8,lead(rj,pp[0],'#C8362A')+lead(J.COM,pp[1],'#2A3036')+polyS(circ(0,0,0.18,8).map(p=>[pp[0][0]+p[0],pp[0][1]+0.3,pp[0][2]+p[2]]),`fill="#C8362A"`)+polyS(circ(0,0,0.18,8).map(p=>[pp[1][0]+p[0],pp[1][1]+0.3,pp[1][2]+p[2]]),`fill="#2A3036"`));
  if(S.flash>0){S.flash-=0.016;g+=polyS(circ(0,0,1.4*S.flash,14).map(p=>[pp[0][0]+p[0],pp[0][1]+0.6,pp[0][2]+p[2]]),`fill="#FFF3B0" opacity="${Math.min(1,S.flash)}"`)+tYp(pp[0][0],pp[0][1]+0.7,pp[0][2]+1.8,'FLASH!',1.4,'#C8362A');}
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){$('roD').textContent=S.disp;$('roF').textContent=(S.fMA&&S.fA)?'OK':((S.fMA?'':'mA ')+(S.fA?'':'10A ')+'blown');const n=Object.keys(S.done).length;$('roJ').textContent=n+' of 5';$('roM').textContent=S.mist;
  const m=[];let cls=S.mist?'warn':'ok';
  if(n===5)m.push(S.mist?`All five jobs done, with ${S.mist} mistake${S.mist>1?'s':''}. Press New shift to try for a clean run.`:'All five jobs done with no mistakes. Clean work.');
  else m.push(S.jk!=='V'&&!['MA','A'].includes(S.fn)?'Check the red lead: it is in a current jack.':'Pick a job, set the function and jack, choose where the probes go, then Measure.');
  setStatus(m,cls);}
startLoop(()=>{},draw,chart,ui,1);
select(4,false);
})();
