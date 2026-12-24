const G=2.6;
//@COMMON
//@SCEN
initSvg(null);
CO={L:-68,R:70,top:-68,bot:34,gap:10.5};
const wave=(a,b,p)=>t=>a+(b-a)*Math.pow(Math.max(0,Math.sin(t/p*Math.PI)),2);
const osc=(m,a,p)=>t=>m+a*Math.sin(t*2*Math.PI/p);
const VARS=[
{k:'P',name:'Steam pressure',unit:'psig',lo:80,hi:150,sp:125,norm:125,col:'#2A5F8F',noise:0.8},
{k:'L',name:'Drum level (screen)',unit:'%',lo:0,hi:100,sp:50,norm:50,col:'#3E86C9',noise:3,tau:2},
{k:'T',name:'Stack temperature',unit:'°F',lo:200,hi:650,norm:440,col:'#E08A2A',noise:3,tau:6},
{k:'O',name:'Flue O₂',unit:'%',lo:0,hi:10,norm:3,col:'#B4235A',noise:0.15,tau:3,dp:1},
{k:'C',name:'Boiler water conductivity',unit:'µS/cm',lo:0,hi:8000,sp:5000,norm:3000,col:'#2F9E5B',noise:40,tau:8},
{k:'F',name:'Firing rate',unit:'%',lo:0,hi:100,norm:60,col:'#C9A227',noise:1,tau:5}];
const FAULTS={
A:{name:'Blowdown valve not cycling: high TDS, foaming',call:'"The process dryers downstream are getting slugs of water in the steam, and the boiler level is jumping around."',tgt:{C:7300,L:osc(50,14,5)},alarms:['AT-110 CONDUCTIVITY HIGH',['LT-110 LEVEL DEVIATION',()=>Math.abs(SN.v.L-50)>10]]},
B:{name:'Feed pump P-112 worn: can\'t keep up on load swings',call:'"The boiler alarmed LOW WATER twice this morning when the plant picked up load."',tgt:{L:wave(50,24,25),P:wave(125,117,25),F:wave(60,78,25)},alarms:[['LSL-110 LOW WATER',()=>SN.v.L<30]]},
C:{name:'Fireside tubes sooted',call:'"Gas use is up about 6 % for the same steam load. Can you look at the boiler?"',tgt:{T:620,F:64},alarms:['TT-115 STACK TEMPERATURE HIGH']},
D:{name:'Burner air linkage slipped: excess air',call:'"The combustion tech\'s monthly check says O₂ is high, and gas use is up."',tgt:{O:7.6,T:485,F:66},alarms:['AT-116 FLUE O2 HIGH']},
E:{name:'Deaerator steam pressure valve failed closed',call:'"The lab found oxygen pitting in a feedwater line, and we\'ve doubled the oxygen scavenger."',tgt:{},alarms:['DA PRESSURE LOW']},
F:{name:'Water column and probes fouled: level indication stuck',call:'"Level on the screen has been dead steady at 50 % for hours. That seems odd."',tgt:{L:50},quiet:['L'],alarms:[]}};
const V=k=>SN.v[k];
const CHECKS={
pnl:{label:'Boiler panel',txt:()=>`Panel: steam ${V('P').toFixed(0)} psig, firing ${V('F').toFixed(0)} %, level ${V('L').toFixed(0)} %, stack ${V('T').toFixed(0)} °F, O₂ ${V('O').toFixed(1)} %. Burner sequence normal.`},
gg:{label:'Gauge glass',txt:()=>scF('F')?'Gauge glass: 34 % and falling slowly while the screen says 50 %. They disagree.':scF('A')?'Gauge glass: surging up and down, foamy.':`Gauge glass: ${V('L').toFixed(0)} %, matches the screen.`},
wc:{label:'Blow down the water column',txt:()=>scF('F')?'Water column blowdown: the screen level barely moves and the LWCO doesn\'t trip, then the glass comes back slowly. Column and probes are fouled with sludge. This is a safety issue.':'Water column blowdown: LWCO trips the burner as it should, level returns quickly. Healthy.'},
tds:{label:'Boiler water test',txt:()=>`Lab: conductivity ${V('C').toFixed(0)} µS/cm (limit 5,000)${scF('A')?'; the continuous blowdown valve is shut and the controller output is 100 %':''}.`},
bd:{label:'Blowdown valve',txt:()=>scF('A')?'Surface blowdown control valve: commanded open, stem not moving. Actuator air line cracked.':'Surface blowdown valve modulating normally.'},
fp:{label:'Feed pumps',txt:()=>scF('B')?'P-112 (duty): discharge 138 psig with the boiler at 125: barely enough to push water in. Pump noisy. P-113 (standby) available.':'P-112 discharge 175 psig, P-113 standby. Normal.'},
da:{label:'Deaerator',txt:()=>scF('E')?'DA: 0.5 psig and 205 °F (should be 5 psig, 227 °F). Steam pressure control valve closed, positioner signal 60 %. Vent plume small.':'DA: 5 psig, 227 °F, steady vent plume. Normal.'},
do:{label:'Feedwater oxygen test',txt:()=>scF('E')?'Dissolved oxygen after the DA: 45 ppb (should be under 7).':'Dissolved oxygen after the DA: 4 ppb.'},
stk:{label:'Combustion analyzer at the stack',txt:()=>scF('D')?`Stack: O₂ ${V('O').toFixed(1)} %, CO 5 ppm, stack ${V('T').toFixed(0)} °F. Air damper linkage set screw loose, arm slipped open.`:scF('C')?`Stack: O₂ ${V('O').toFixed(1)} %, CO 20 ppm, stack ${V('T').toFixed(0)} °F: about 180 °F hotter than the last tune with the same O₂.`:`Stack: O₂ ${V('O').toFixed(1)} %, CO 15 ppm, stack ${V('T').toFixed(0)} °F. Matches the last tune.`},
tubes:{label:'Look at the tubes (rear door)',txt:()=>scF('C')?'With the boiler down and cooled: tubes coated with soot, some nearly half blocked.':'Tubes clean, light dust.'}};
const REPAIRS=[['A','Repair the blowdown valve actuator and restore TDS control'],['B','Switch to standby feed pump P-113 and rebuild P-112'],['C','Brush the fireside tubes, then re-tune'],['D','Re-set the burner linkage and do a combustion tune'],['E','Repair the deaerator steam pressure control valve'],['F','Shut down, clean the water column and probes, test the low-water cutoffs'],
['X1','Raise the steam pressure setpoint','Steam pressure up 10 psi: more fuel, same problem.'],['X2','Increase the chemical feed','Chemicals up and costs up. The cause is still there.'],['X3','Replace the level transmitter','A new transmitter shows the same thing. The problem isn\'t the transmitter.']];
const OFFSPEC=v=>v.C>5000||v.L<30||v.T>540||v.O>5||scF('E')||scF('F');
PARTS=[
{n:1,name:'Firetube boiler',c:'#B9C1C9',a:()=>[0,0,7.4],does:'Hot gas passes through tubes surrounded by water. 300 hp, 125 psig.',fails:()=>scF('C')?'Sooted tubes: heat goes up the stack.':'Soot, scale, tube leaks.',tip:'Stack temperature is a running check on how clean the tubes are.',spec:'300 bhp.'},
{n:2,name:'Burner and air linkage',c:'#E08A2A',a:()=>[-8,0,6],does:'Mixes gas and air in the right ratio across the firing range.',fails:()=>scF('D')?'Air linkage slipped open: too much air.':'Linkage slip, dirty fan, worn parts.',tip:'Mark linkage positions after each tune.',spec:'O₂ 2.5–3.5 %.'},
{n:3,name:'Stack, O₂ analyzer and stack thermometer',c:'#8E99A4',a:()=>[7.4,0,15],does:'Carries flue gas out; O₂ and temperature show combustion and heat transfer.',fails:'—',tip:'Every 40 °F of extra stack temperature is about 1 % efficiency.',spec:'~440 °F.'},
{n:4,name:'Water column, gauge glass and LWCO',c:'#3E86C9',a:()=>[-2,3.6,7],does:'Shows level and trips the burner on low water.',fails:()=>scF('F')?'Fouled with sludge: the reading sticks and the cutoff may not trip.':'Sludge in the column if not blown down.',tip:'Blow down the column every shift as the plant requires.',spec:'Two independent LWCOs.'},
{n:5,name:'Steam header and valve',c:'#A3ADB7',a:()=>[3,0,11],does:'Main steam to the plant.',fails:'—',tip:'—',spec:'125 psig.'},
{n:6,name:'Deaerator',c:'#A3ADB7',a:()=>[0,-8,10],does:'Heats feedwater with steam to drive out oxygen and CO₂.',fails:()=>scF('E')?'Steam valve shut: too cold to strip oxygen.':'Vent closed, low pressure.',tip:'Saturation temperature at its pressure: 5 psig = 227 °F.',spec:'5 psig.'},
{n:7,name:'Feed pumps P-112 / P-113',c:'#2F6E9E',a:()=>[10,-5,1.9],does:'Pump feedwater from the DA into the boiler against steam pressure.',fails:()=>scF('B')?'P-112 worn: just above boiler pressure.':'Wear, cavitation from a low DA level.',tip:'Discharge must be well above boiler pressure.',spec:'175 psig.'},
{n:8,name:'Chemical feed',c:'#C9A227',a:()=>[-10,-6,3],does:'Feeds oxygen scavenger and internal treatment.',fails:'—',tip:'Rising chemical use is a symptom: find why.',spec:'—'},
{n:9,name:'Blowdown valve and tank',c:'#5B6670',a:()=>[9,4.5,3],does:'Removes concentrated boiler water to hold TDS down.',fails:()=>scF('A')?'Valve stuck shut: TDS climbs, the water foams and carries over.':'—',tip:'Conductivity controls the continuous blowdown.',spec:'TDS under 5,000 µS/cm.'},
{n:10,name:'Boiler control panel',c:'#3A4048',a:()=>[-10,4,6],does:'Flame safeguard, firing rate and level control, alarms.',fails:'—',tip:'—',spec:'—'}
];
wireUI();legend();
// ---------- drawing ----------
function tankH(x0,x1,y,z,r,c){return polyS(xCyl(x0,x1,y,z,r),`fill="${c||'#A3ADB7'}" ${ES}`)+polyS(xEnd(x1,y,z,r),`fill="#C8D0D7" ${ES}`);}
function draw(){let g='';
  g+=polyS([[-13,-11,0],[13,-11,0],[13,8,0],[-13,8,0]],`fill="currentColor" opacity=".05"`);
  // DA and feed pumps (back)
  let da=boxS(-4,-3.4,-8.5,-7.5,0,8.4,['#7E8893','#4A5058','#5B6670'])+boxS(3.4,4,-8.5,-7.5,0,8.4,['#7E8893','#4A5058','#5B6670'])+tankH(-5,5,-8,10,1.7)+polyS(zCyl(0,-8,0.3,11.7,12.6),`fill="#5B6670" ${ES}`);
  if(!scF('E'))da+=`<path d="${path3([[0,-8,12.8],[0.4,-8,13.6],[-0.2,-8,14.4]])}" stroke="#DCE6EE" stroke-width="1.4" fill="none" opacity=".8"/>`;
  da+=boxS(4.6,5.6,-8.5,-7.5,11,11.8,[scF('E')?'#C8362A':'#C9A227',scF('E')?'#8B2219':'#B08D1C',scF('E')?'#A82A20':'#C9A227']);
  g+=part(6,da);
  g+=part(7,[10,13].map((x,i)=>boxS(x-1,x+1,-5.8,-4.2,0,0.4,['#5B6670','#3A4048','#4A5058'])+polyS(xCyl(x-0.9,x+0.9,-5,1.2,0.7),`fill="${i===0&&scF('B')?'#8C7D6A':'#2F6E9E'}" ${ES}`)+polyS(xEnd(x+0.9,-5,1.2,0.7),`fill="#5A86B8" ${ES}`)).join('')+pipe([[4.5,-8,8.3],[4.5,-8,1.2],[9.1,-5,1.2]],'#3E86C9',1.6)+pipe([[10,-4.3,1.6],[8.6,-1.6,2.6]],'#3E86C9',1.8));
  g+=part(8,polyS(zCyl(-10,-6,1,0,3),`fill="#E2C25A" ${ES}`)+polyS(zEnd(-10,-6,3,1),`fill="#C9A227" ${ES}`)+boxS(-9.2,-8.2,-5,-4,0,1,['#8E99A4','#5B6670','#6E7F90']));
  // boiler
  let b=boxS(-6,8,-2.6,2.6,0,1.2,['#7E8893','#4A5058','#5B6670'])+polyS(xCyl(-6,8,0,4.6,3.4),`fill="#B9C1C9" ${ES}`)+polyS(xEnd(8,0,4.6,3.4),`fill="#D3D9DF" ${ES}`);
  if(scF('C'))for(let k=0;k<10;k++){const a=k/10*Math.PI*2;b+=polyS(xEnd(8.01,1.8*Math.cos(a),4.6+1.8*Math.sin(a),0.32),`fill="#1A1F24"`);}else for(let k=0;k<10;k++){const a=k/10*Math.PI*2;b+=polyS(xEnd(8.01,1.8*Math.cos(a),4.6+1.8*Math.sin(a),0.32),`fill="#5B6670"`);}
  g+=part(1,b);
  g+=part(2,boxS(-8.6,-6,-1.6,1.6,2.6,6.8,['#E8A060','#B06A1A','#E08A2A'])+polyS(yCyl(-7.3,7.4,0.7,1.6,2.6),`fill="#C97A22" ${ES}`)+`<path d="${path3([[-7.3,2.6,7.4],[-6.4,2.8,scF('D')?8.4:7.8]])}" stroke="${scF('D')?'#C8362A':'#3A4048'}" stroke-width="1.2"/>`);
  g+=part(3,polyS(zCyl(7.2,0,0.9,7.8,16),`fill="#8E99A4" ${ES}`)+polyS(zEnd(7.2,0,16,0.9),`fill="#3A4048" ${ES}`)+boxS(7.9,8.6,-0.3,0.3,12,12.8,['#E08A2A','#B06A1A','#C97A22'])+tXp(8.62,0,12.2,V('O').toFixed(1)+'%',0.55,'#FFFFFF'));
  g+=part(5,pipe([[3,0,8],[3,0,11],[-6,0,11]],'#A3ADB7',2.6)+polyS(zCyl(3,0,0.7,9.4,10.2),`fill="#C8362A" ${ES}`));
  let wc=pipe([[-2,2.6,6.6],[-2,3.6,6.6]],'#A3ADB7',1.2)+pipe([[-2,2.6,3],[-2,3.6,3]],'#A3ADB7',1.2)+polyS(zCyl(-2,3.8,0.5,2.6,7.4),`fill="#8E99A4" ${ES}`)+polyS([[-2.4,4.32,3.2],[-1.6,4.32,3.2],[-1.6,4.32,7],[-2.4,4.32,7]],`fill="#DCE6EE" ${ES}`);
  const gl=scF('F')?0.34:Math.max(0.1,Math.min(0.95,V('L')/100));wc+=polyS([[-2.4,4.33,3.2],[-1.6,4.33,3.2],[-1.6,4.33,3.2+3.8*gl],[-2.4,4.33,3.2+3.8*gl]],`fill="#3E86C9" opacity="${scF('A')?.55:.85}"`);
  if(scF('F'))wc+=polyS([[-2.4,4.34,2.8],[-1.6,4.34,2.8],[-1.6,4.34,3.6],[-2.4,4.34,3.6]],`fill="#6A5A3A" opacity=".8"`);
  g+=part(4,wc);
  g+=part(9,pipe([[6,2.8,1.2],[6,3.6,1.2],[9,4.5,1.2]],'#5B6670',1.6)+boxS(5.5,6.5,3,3.8,0.6,1.6,[scF('A')?'#C8362A':'#8E99A4',scF('A')?'#8B2219':'#5B6670',scF('A')?'#A82A20':'#6E7F90'])+polyS(zCyl(9.6,4.6,1.2,0,4),`fill="#7E8893" ${ES}`)+polyS(zEnd(9.6,4.6,4,1.2),`fill="#A3ADB7" ${ES}`));
  g+=part(10,boxS(-11.5,-8.5,3,5,0,7,['#4A5058','#2A3036','#3A4048'])+polyS([[-11,5.02,4],[-9,5.02,4],[-9,5.02,6],[-11,5.02,6]],`fill="#0F1A14" ${ES}`)+tYp(-10,5.02,4.8,Math.round(V('L'))+'%',0.7,'#7CF0A0'));
  $('dyn').innerHTML=g;}
function step(dt){scStep(dt);}
function chart(){scChart('Boiler B-1');}
function ui(){$('roP').textContent=V('P').toFixed(0)+' psig';$('roO').textContent=V('O').toFixed(1)+' %';$('roC').textContent=SN.checks.size;$('roS').textContent=Math.round(SN.off)+' s';scUi();}
scInit();
startLoop(step,draw,chart,ui,1);
select(4,false);
})();
