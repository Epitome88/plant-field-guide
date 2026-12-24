const G=2.6;
//@COMMON
//@SCEN
initSvg(null);
CO={L:-70,R:72,top:-54,bot:34,gap:10.5};
const wave=(a,b,p)=>t=>a+(b-a)*Math.pow(Math.max(0,Math.sin(t/p*Math.PI)),2);
const VARS=[
{k:'P',name:'Header pressure',unit:'psig',lo:70,hi:120,sp:100,norm:100,col:'#2A5F8F',noise:0.8,dp:0},
{k:'L1',name:'C-1 load',unit:'%',lo:0,hi:110,norm:100,col:'#B4235A',noise:1,tau:2},
{k:'L2',name:'C-2 load',unit:'%',lo:0,hi:110,norm:30,col:'#C9A227',noise:3,tau:2},
{k:'DP',name:'Pressure dew point',unit:'°F',lo:20,hi:80,sp:38,norm:38,col:'#3E86C9',noise:0.6,tau:8},
{k:'Q',name:'Header flow',unit:'scfm',lo:0,hi:1600,norm:900,col:'#2F9E5B',noise:15}];
const FAULTS={
A:{name:'Plugged dryer outlet filters',call:'"Air pressure at the presses is way down, but the compressor room sounds quiet."',tgt:{P:83,L1:100,L2:8,Q:860},alarms:['PDI-21/22 FILTER DP HIGH','PI-30 HEADER PRESSURE LOW']},
B:{name:'Wet receiver auto drain failed closed',call:'"There\'s water spitting out of the air hoses at the paint booth."',tgt:{DP:63},alarms:['AT-20 DEW POINT HIGH']},
C:{name:'C-2 left in LOCAL: not available to the sequencer',call:'"Every afternoon the pressure sags and the packaging line faults on low air."',tgt:{P:wave(98,86,40),L1:100,L2:0,Q:wave(880,1000,40)},alarms:[['PI-30 HEADER PRESSURE LOW',()=>SN.v.P<92],'SEQ: C-2 NOT AVAILABLE']},
D:{name:'Large leak: cut hose on drop 14',call:'"Pressure is low everywhere and both compressors are running flat out. Do we need a third one?"',tgt:{P:91,L1:100,L2:100,Q:1360},alarms:['PI-30 HEADER PRESSURE LOW','SEQ: ALL COMPRESSORS LOADED']},
E:{name:'C-1 inlet filter clogged',call:'"The power bill jumped this month, and C-2 never seems to unload any more."',tgt:{L1:100,L2:72,P:98},alarms:['C-1 INLET FILTER RESTRICTION']},
F:{name:'Refrigerated dryer condenser fouled',call:'"We\'re getting water in the instrument air lines again."',tgt:{DP:61},alarms:['AT-20 DEW POINT HIGH','DRYER HIGH HEAD PRESSURE']}};
const V=k=>SN.v[k];
const CHECKS={
seq:{label:'Sequencer screen',txt:()=>`Sequencer: target 100 psig. C-1 ${scF('C')?'LOADED':'LOADED'} (lead), C-2 ${scF('C')?'NOT AVAILABLE (LOCAL)':V('L2')>90?'LOADED':V('L2')<10?'UNLOADED, available':'trimming, available'}. Header flow ${V('Q').toFixed(0)} scfm.`},
c1:{label:'C-1 panel',txt:()=>`C-1: discharge ${scF('A')?'106':'101'} psig, ${V('L1').toFixed(0)} % load, 192 °F discharge temp${scF('E')?', inlet restriction gauge in the RED (26 inH₂O), output down about 15 %':', inlet restriction 6 inH₂O'}.`},
c2:{label:'C-2 panel',txt:()=>scF('C')?'C-2: running unloaded, selector in LOCAL. "Remote" lamp off. No faults.':`C-2: ${V('L2').toFixed(0)} % load, REMOTE, discharge ${scF('A')?'106':'101'} psig, no faults.`},
fdp:{label:'Filter dP gauges',txt:()=>scF('A')?'PDI-21 coalescing filter: 12 psi. PDI-22 particulate: 9 psi. Both elements well past the change point.':'PDI-21: 2.1 psi. PDI-22: 1.6 psi. Normal.'},
dry:{label:'Dryer panel',txt:()=>scF('F')?`Dryer: dew point ${V('DP').toFixed(0)} °F, refrigerant head pressure HIGH, condenser fins packed with lint and dust, air out of the condenser fan hot. Inlet separator draining normally.`:scF('B')?`Dryer: dew point ${V('DP').toFixed(0)} °F, head pressure normal, condenser clean. Inlet separator drain running almost continuously: liquid water arriving at the dryer.`:`Dryer: dew point ${V('DP').toFixed(0)} °F, head pressure normal, condenser clean.`},
drn:{label:'Test the drains',txt:()=>scF('B')?'Wet receiver drain: press TEST, nothing comes out. Crack the manual drain: a long gush of water and oil. Filter drains test OK.':'All drains discharge a short burst on TEST.'},
uls:{label:'Ultrasonic leak walk',txt:()=>scF('D')?'Loud, steady hiss on drop 14 at the packaging line: a cut 1/2 in hose, roughly 400 scfm. A few small fitting leaks elsewhere.':'A few small fitting leaks (tag them), nothing big.'},
pou:{label:'Check a point-of-use drop',txt:()=>(scF('B')||scF('F'))?'Drop at the paint booth: open the drip leg, water runs out. Filter bowl full.':`Drop gauge ${V('P').toFixed(0)} psig, dry.`},
flow:{label:'Off-shift demand',txt:()=>scF('D')?'Last night, with the plant down: 750 scfm (normal off-shift ~300). Something is blowing all the time.':'Last night with the plant down: about 300 scfm (normal leaks and dryers).'}};
const REPAIRS=[['A','Change the dryer outlet filter elements'],['B','Repair the wet receiver auto drain'],['C','Put C-2 back in REMOTE on the sequencer'],['D','Repair the leaking hose on drop 14'],['E','Change C-1\'s inlet filter'],['F','Clean the dryer condenser'],
['X1','Raise the pressure setpoint to 115 psig','Header came up a few psi for a while; energy up about 7 % and the problem is still there.'],['X2','Rent a third compressor','The rental arrives in 2 days at $4,000 a week. The cause is still there.'],['X3','Replace the header pressure transmitter','The new transmitter reads the same as the gauge next to it. It wasn\'t the transmitter.']];
const OFFSPEC=v=>v.P<92||v.DP>45;
PARTS=[
{n:1,name:'C-1 rotary screw compressor',c:'#2F6E9E',a:()=>[-14,-6,7],does:'Base-load compressor, 700 scfm.',fails:()=>scF('E')?'Inlet filter clogged: output down.':'Inlet filter, separator, oil and cooling problems.',tip:'Watch the inlet restriction gauge.',spec:'150 hp.'},
{n:2,name:'C-2 rotary screw compressor',c:'#2F6E9E',a:()=>[-14,0.5,7],does:'Trim compressor, loads and unloads to hold pressure.',fails:()=>scF('C')?'Left in LOCAL after maintenance: the sequencer can\'t use it.':'—',tip:'After any maintenance, check it\'s back in REMOTE.',spec:'150 hp.'},
{n:3,name:'Sequencer panel',c:'#3A4048',a:()=>[-16,-9,6],does:'Starts, loads and unloads the compressors to hold header pressure.',fails:'Shows a machine as unavailable if it\'s in LOCAL or faulted.',tip:'First screen to look at.',spec:'—'},
{n:4,name:'Wet receiver and auto drain',c:'#A3ADB7',a:()=>[-5,-1,9],does:'Stores air and drops out liquid water before the dryer.',fails:()=>scF('B')?'Drain stuck closed: the receiver fills with water.':'—',tip:'Press TEST on every drain on the route.',spec:'1,060 gal.'},
{n:5,name:'Refrigerated dryer',c:'#5A86B8',a:()=>[1.5,-1.5,5.6],does:'Cools the air to about 38 °F so water condenses out.',fails:()=>scF('F')?'Condenser fouled: can\'t reject heat, dew point rises.':'Fouled condenser; overloaded by liquid water.',tip:'Blow out the condenser every few months.',spec:'1,400 scfm.'},
{n:6,name:'Coalescing and particulate filters',c:'#C9A227',a:()=>[6,0,6],does:'Remove oil aerosol and particles after the dryer.',fails:()=>scF('A')?'Elements plugged: 21 psi lost across them.':'Elements load over time.',tip:'Change on dP, not just on the calendar.',spec:'Change at 8–10 psi dP.'},
{n:7,name:'Dry receiver',c:'#A3ADB7',a:()=>[10,0,9],does:'Stores dry air close to the plant to cover peaks.',fails:'—',tip:'—',spec:'1,060 gal.'},
{n:8,name:'Header PT, gauge and flowmeter',c:'#2F9E5B',a:()=>[13,0,5],does:'Header pressure for the sequencer, a local gauge, and flow to the plant.',fails:'—',tip:'Off-shift flow is your leak rate.',spec:'—'},
{n:9,name:'Plant header and drops',c:'#7E8893',a:()=>[17,3,4],does:'Distributes air to the users through drops with drip legs.',fails:()=>scF('D')?'A cut hose on drop 14 is blowing about 400 scfm.':'Leaks at fittings, hoses and quick-connects.',tip:'An ultrasonic leak survey pays back fast.',spec:'—'}
];
wireUI();legend();
function onNew(){}
// ---------- drawing ----------
const PK=['#3D7CB0','#1F4E78','#2F6E9E'];
function tank(x,y,r,z0,z1){return polyS(zCyl(x,y,r,z0,z1),`fill="#A3ADB7" ${ES}`)+polyS(zEnd(x,y,z1,r),`fill="#C8D0D7" ${ES}`);}
function draw(){let g='';const fl=SN.ph*6;
  g+=polyS([[-18,-11,0],[20,-11,0],[20,8,0],[-18,8,0]],`fill="currentColor" opacity=".05"`);
  g+=part(3,boxS(-17,-15,-10.5,-8,0,8,['#4A5058','#2A3036','#3A4048'])+polyS([[-15,-9.8,4.6],[-15,-8.4,4.6],[-15,-8.4,6.6],[-15,-9.8,6.6]],`fill="#0F1A14" ${ES}`)+tXp(-14.98,-9.1,5.5,'SEQ',0.7,'#7CF0A0'));
  const comp=(n,y,load,bad)=>part(n,boxS(-17,-11,y,y+4.5,0,6,PK)+polyS([[-11,y+0.6,1],[-11,y+2.4,1],[-11,y+2.4,3],[-11,y+0.6,3]],`fill="#1A2A36" ${ES}`)+tXp(-10.98,y+1.5,1.8,Math.round(load)+'%',0.6,'#7CF0A0')+polyS([[-16,y+4.52,2],[-12,y+4.52,2],[-12,y+4.52,5],[-16,y+4.52,5]],`fill="#2A3036" opacity=".5"`)+polyS(zCyl(-12.5,y+2.2,0.6,6,6.8),`fill="${bad?'#C8362A':'#8E99A4'}" ${ES}`)+tYp(-14,y+4.52,5.4,n===1?'C-1':'C-2',0.9,'#FFFFFF'));
  g+=comp(1,-7,V('L1'),scF('E'))+comp(2,-1.5,V('L2'),false);
  if(scF('C'))g+=tYp(-14,3.02,0.6,'LOCAL',0.7,'#F2C230');
  g+=pipe([[-11,-4.8,5],[-8,-4.8,5],[-8,-1,5],[-6.3,-1,5]],'#A3ADB7',3)+pipe([[-11,0.7,5],[-8,0.7,5],[-8,-1,5]],'#A3ADB7',3);
  g+=part(4,tank(-5,-1,1.8,0,9)+polyS(zCyl(-5,0.6,0.4,0,0.8),`fill="${scF('B')?'#C8362A':'#5B6670'}" ${ES}`)+(scF('B')?polyS([[-6.6,0.8,0.2],[-3.4,0.8,0.2],[-3.4,0.8,3.6],[-6.6,0.8,3.6]],`fill="#3E86C9" opacity=".35"`):''));
  g+=pipe([[-5,-1,7],[-1,-1,7],[-1,-1,4.4]],'#A3ADB7',3);
  g+=part(5,boxS(-1,4,-3,0,0,4.4,['#7FA6D0','#2A4D73','#5A86B8'])+polyS([[4,-2.6,1],[4,-0.4,1],[4,-0.4,3.6],[4,-2.6,3.6]],`fill="${scF('F')?'#8C7D6A':'#3A4048'}" ${ES}`)+tXp(4.02,-1.5,4,Math.round(V('DP'))+'°F',0.6,'#FFFFFF'));
  g+=pipe([[2,-1.5,4.4],[2,-1.5,6.4],[5,-1.5,6.4],[5,0,6.4]],'#A3ADB7',3);
  const filt=(x,dp)=>polyS(zCyl(x,0,0.6,3,6.4),`fill="#C9A227" ${ES}`)+polyS(zEnd(x,0,6.4,0.6),`fill="#E2C25A" ${ES}`)+polyS(circ(x,7.4,0.45,12).map(p=>[p[0],0.62,p[2]]),`fill="${dp>6?'#C8362A':'#F6F3E8'}" ${ES}`);
  g+=part(6,pipe([[5,0,6.4],[7.6,0,6.4]],'#A3ADB7',3)+filt(5.6,scF('A')?12:2)+filt(7,scF('A')?9:1.6));
  g+=pipe([[7.6,0,6.4],[10,0,6.4]],'#A3ADB7',3)+part(7,tank(10,0,1.8,0,9));
  g+=part(8,pipe([[10,0,7.5],[13.5,0,7.5]],'#A3ADB7',3.4)+polyS(zCyl(12.6,0,0.25,7.5,8.6),`fill="#5B6670" ${ES}`)+polyS(circ(12.6,9.2,0.6,14).map(p=>[p[0],0.01,p[2]]),`fill="#F6F3E8" ${ES}`)+boxS(13.2,13.8,-0.6,0.6,7,8,['#5FBF85','#24804A','#2F9E5B']));
  let h=pipe([[13.5,0,7.5],[19,0,7.5]],'#7E8893',3.4)+flow([[10,0,7.5],[19,0,7.5]],'#3E86C9',1,fl);
  [15.5,18].forEach(x=>h+=pipe([[x,0,7.5],[x,0,8.6],[x,1.4,8.6],[x,1.4,2]],'#7E8893',2));
  if(scF('D'))for(let k=0;k<4;k++){const a=k*0.5+SN.ph*4%1;h+=`<path d="${path3([[18,1.4,2],[18+0.6+a,1.4+0.4*k,1.6-0.2*k]])}" stroke="#8FB7DA" stroke-width=".8" opacity=".8"/>`;}
  g+=part(9,h+tYp(19.2,0.2,8.4,'to plant',0.7,'currentColor','end'));
  $('dyn').innerHTML=g;}
function step(dt){scStep(dt);}
function chart(){scChart('Air system');}
function ui(){$('roP').textContent=V('P').toFixed(0)+' psig';$('roD').textContent=V('DP').toFixed(0)+' °F';$('roC').textContent=SN.checks.size;$('roS').textContent=Math.round(SN.off)+' s';scUi();}
scInit();
startLoop(step,draw,chart,ui,1);
select(4,false);
})();
