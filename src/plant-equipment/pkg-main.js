const G=3.0;
//@COMMON
//@SCEN
initSvg(null);
CO={L:-74,R:76,top:-52,bot:38,gap:11};
const VARS=[
{k:'Q',name:'Line output',unit:'bpm',lo:0,hi:260,sp:200,norm:200,col:'#2A5F8F',noise:4,tau:3},
{k:'R',name:'Rejects',unit:'%',lo:0,hi:10,sp:1,norm:0.5,col:'#C8362A',noise:0.15,tau:5,dp:1},
{k:'S',name:'Stops',unit:'per hour',lo:0,hi:30,norm:2,col:'#C9A227',noise:0.5,tau:5},
{k:'A',name:'Accumulation table',unit:'%',lo:0,hi:100,norm:40,col:'#3E86C9',noise:2,tau:6},
{k:'O',name:'OEE',unit:'%',lo:0,hi:100,sp:80,norm:81,col:'#2F9E5B',noise:0.8,tau:6}];
const FAULTS={
A:{name:'Capper air filter-regulator clogged: low torque',call:'"QA found loose caps on two cases. Rejects at the leak tester are climbing."',tgt:{R:4.2,O:76},alarms:['CAPPER AIR PRESSURE LOW','LEAK TESTER REJECT RATE HIGH']},
B:{name:'Labeler product photo-eye dirty and knocked out of line',call:'"The labeler keeps stopping for no reason. We reset it and it runs for a few minutes."',tgt:{S:18,Q:155,O:61},alarms:['LABELER: NO PRODUCT / GAP FAULT']},
C:{name:'Case packer infeed conveyor VFD speed set too low',call:'"The filler keeps going into BLOCKED and sitting there."',tgt:{A:99,Q:166,S:7,O:67},alarms:['ACCUMULATION TABLE FULL','FILLER BLOCKED']},
D:{name:'Worn chain and loose guide rail at the capper infeed',call:'"Bottles keep falling over going into the capper and jamming it."',tgt:{S:14,Q:160,R:1.6,O:62},alarms:['CAPPER INFEED JAM']},
E:{name:'Check-weigher out of calibration',call:'"The check-weigher is kicking out tons of bottles, but QA says the ones they checked are full."',tgt:{R:7.5,O:74},alarms:['CHECKWEIGHER REJECT RATE HIGH']},
F:{name:'Filling valve 7 partly clogged',call:'"Rejects are up and they\'re all low-weight."',tgt:{R:4.1,O:77},alarms:['CHECKWEIGHER REJECT RATE HIGH']}};
const V=k=>SN.v[k];
const CHECKS={
hmi:{label:'Line HMI and OEE',txt:()=>`Line: ${V('Q').toFixed(0)} bpm of 200, OEE ${V('O').toFixed(0)} %, rejects ${V('R').toFixed(1)} %, ${V('S').toFixed(0)} stops/h, accumulation ${V('A').toFixed(0)} %.`},
stp:{label:'Stop log by machine',txt:()=>scF('B')?'Last hour: labeler 17 stops "no product/gap fault", 20–60 s each. Others normal.':scF('C')?'Last hour: filler 6 "blocked" waits of 1–2 min. Case packer 0 faults.':scF('D')?'Last hour: capper 13 "infeed jam" stops.':'Last hour: 2 minor stops, nothing repeating.'},
tq:{label:'Cap torque tester',txt:()=>scF('A')?'Five caps, all heads: removal torque 8–10 in·lb (spec 16–20). Every head low by the same amount.':'Five caps: 17–19 in·lb. In spec.'},
frl:{label:'Capper air FRL',txt:()=>scF('A')?'Capper FRL: supply 95 psi upstream, regulator output 48 psi (should be 80). Filter element dark and plugged, bowl full.':'Capper FRL: 80 psi, filter clean.'},
pe:{label:'Labeler photo-eye',txt:()=>scF('B')?'Labeler product sensor: lens filmed with glue, bracket knocked so the beam hits the bottle edge. Output LED flickers on every bottle.':'Labeler product sensor: lens clean, LED solid on each bottle.'},
acc:{label:'Accumulation and conveyor speeds',txt:()=>scF('C')?'Table full. Case packer infeed conveyor VFD at 24 Hz; the drawing says 42 Hz. Changed during last week\'s chain replacement.':`Table about ${V('A').toFixed(0)} %. Conveyor VFDs at their set speeds.`},
rail:{label:'Watch the capper infeed',txt:()=>scF('D')?'Chain links worn and stretched with a step at the transfer; a guide rail bracket has slipped, leaving a 3/8 in gap. Bottles wobble and tip.':'Bottles track smoothly into the capper star wheel.'},
cw:{label:'Check-weigher test weights',txt:()=>scF('E')?'Certified test weights read 11 g light on the check-weigher. It\'s rejecting good bottles.':'Test weights read within ±1 g.'},
lab:{label:'Weigh rejects on the lab scale',txt:()=>scF('E')?'Ten rejected bottles: all within the fill spec on the lab scale.':scF('F')?'Ten rejected bottles: all 15–20 g underweight.':'Rejected bottles: a mix, mostly genuinely off-spec.'},
fv:{label:'Reject log by filling valve',txt:()=>scF('F')?'Rejects by filling valve: valve 7 has 96 % of all low-weight rejects. The others are clean.':'Rejects spread evenly over all valves.'}};
const REPAIRS=[['A','Change the capper FRL filter and reset the regulator to 80 psi'],['B','Clean and re-align the labeler photo-eye, tighten its bracket'],['C','Set the case packer infeed VFD back to 42 Hz'],['D','Replace the worn chain section and reset the guide rail'],['E','Calibrate the check-weigher with certified weights'],['F','Clean and rebuild filling valve 7'],
['X1','Slow the line to 160 bpm','Fewer problems per minute, but output and OEE fall and the cause is still there.'],['X2','Bypass the check-weigher','QA stops the line: product can\'t ship without the check-weigher. Bypass removed.'],['X3','Replace the PLC input card','Four hours of downtime and the problem is still there. The PLC was fine.']];
const OFFSPEC=v=>v.O<75||v.R>2;
PARTS=[
{n:1,name:'Rotary filler',c:'#5A86B8',a:()=>[-12,0,7.4],does:'24 filling valves fill bottles to weight. It paces the line at 200 bpm.',fails:()=>scF('F')?'Valve 7 partly clogged: underfills.':'Clogged or worn valves, level control.',tip:'Reject logs by valve point straight at the bad one.',spec:'24 valves.'},
{n:2,name:'Capper',c:'#8E99A4',a:()=>[-6,0,7.6],does:'Spins caps on to a set torque with air-driven clutches.',fails:()=>scF('A')?'Low air: low torque, loose caps.':scF('D')?'Jams from tipping bottles at the infeed.':'Worn chucks, wrong torque.',tip:'Check torque with a tester every shift.',spec:'16–20 in·lb.'},
{n:3,name:'Capper air filter-regulator',c:'#C9A227',a:()=>[-6,-3,4.4],does:'Cleans and regulates the air that sets the cap torque.',fails:()=>scF('A')?'Plugged filter: regulator can\'t hold 80 psi.':'—',tip:'Add it to the PM route.',spec:'80 psi.'},
{n:4,name:'Labeler and photo-eye',c:'#2F9E5B',a:()=>[-1,0,6.6],does:'Applies labels; the photo-eye times each label to the bottle.',fails:()=>scF('B')?'Dirty, misaligned eye: missed and false triggers.':'Dirty lens, loose bracket.',tip:'Watch the output LED with bottles passing.',spec:'—'},
{n:5,name:'Check-weigher and reject pusher',c:'#E08A2A',a:()=>[4,0,5.6],does:'Weighs every bottle and pushes off light or heavy ones.',fails:()=>scF('E')?'Drifted: rejects good bottles.':'Calibration drift, dirty belt.',tip:'Verify with certified test weights each shift.',spec:'±1 g.'},
{n:6,name:'Accumulation table',c:'#B9C1C9',a:()=>[9.5,0,4.6],does:'Buffers product so short stops downstream don\'t stop the filler.',fails:()=>scF('C')?'Full: downstream is too slow.':'—',tip:'Full table = problem downstream; empty = upstream.',spec:'About 2 minutes of product.'},
{n:7,name:'Case packer',c:'#3D6A99',a:()=>[15,0,8],does:'Packs bottles into cases.',fails:'—',tip:'—',spec:'—'},
{n:8,name:'Conveyors, chain and VFDs',c:'#5B6670',a:()=>[-9,1.3,3.2],does:'Move bottles between machines at set speeds.',fails:()=>scF('D')?'Worn chain and a slipped guide rail.':scF('C')?'A VFD left at the wrong speed.':'Worn chain, loose rails, wrong speeds.',tip:'Record VFD speeds on the drawing; check after any work.',spec:'—'},
{n:9,name:'Line HMI',c:'#3A4048',a:()=>[-14,6,6],does:'OEE, stop log and reject data.',fails:'—',tip:'Start every investigation here.',spec:'—'}
];
wireUI();legend();
// ---------- drawing ----------
const MC=['#C8D0D7','#A3ADB7','#B9C1C9'];
let bot=[];for(let i=0;i<34;i++)bot.push(-14+i*0.8);
function bottle(x,y,z,c,tip){if(tip)return polyS(xCyl(x-0.5,x+0.5,y,z+0.3,0.3),`fill="${c}" ${ES}`);return polyS(zCyl(x,y,0.3,z,z+1.1),`fill="${c}" ${ES}`)+polyS(zEnd(x,y,z+1.1,0.15),`fill="#C9A227"`);}
function draw(){let g='';
  g+=polyS([[-17,-6,0],[19,-6,0],[19,8,0],[-17,8,0]],`fill="currentColor" opacity=".05"`);
  g+=part(9,boxS(-15,-13,5,7,0,7,['#4A5058','#2A3036','#3A4048'])+polyS([[-14.6,7.02,3.4],[-13.4,7.02,3.4],[-13.4,7.02,6.2],[-14.6,7.02,6.2]],`fill="#0F1A14" ${ES}`)+tYp(-14,7.02,5,Math.round(V('O'))+'%',0.6,'#7CF0A0'));
  g+=part(3,boxS(-7,-5,-3.4,-2.6,1,4,['#8E99A4','#5B6670','#6E7F90'])+polyS(zCyl(-6.4,-2.5,0.35,2,3.4),`fill="${scF('A')?'#6A5A3A':'#E2C25A'}" ${ES}`)+polyS(circ(-5.6,3.6,0.35,12).map(p=>[p[0],-2.58,p[2]]),`fill="${scF('A')?'#C8362A':'#F6F3E8'}" ${ES}`));
  g+=part(1,polyS(zCyl(-12,0,2.6,0,5.6),`fill="#5A86B8" ${ES}`)+polyS(zEnd(-12,0,5.6,2.6),`fill="#7FA6D0" ${ES}`)+polyS(zCyl(-12,0,1.2,5.6,7.4),`fill="#C8D0D7" ${ES}`)+polyS(zEnd(-12,0,7.4,1.2),`fill="#E8E8E8" ${ES}`));
  g+=part(8,boxS(-15,15,-0.6,0.6,2.2,3,['#7E8893','#4A5058','#5B6670'])+[-14,-4,6,12].map(x=>boxS(x,x+0.6,-0.4,0.4,0,2.2,['#5B6670','#3A4048','#4A5058'])).join('')+boxS(5.6,6.6,0.6,1.4,0.6,1.6,['#3A4048','#2A3036','#3A4048'])+(scF('D')?polyS([[-8,0.62,3],[-7,0.62,3],[-7,0.62,3.3],[-8,0.62,3.3]],`fill="#C8362A"`):''));
  // bottles moving
  const sp=V('Q')/200;let bs='';bot.forEach((x,i)=>{let xx=x;const rej=(scF('E')||scF('F')||scF('A'))&&i%(scF('E')?7:12)===3&&xx>4.4&&xx<5.5;const tip=scF('D')&&i%6===2&&xx>-8.5&&xx<-7;const full=xx>-12;const c=rej?'#C8362A':full?'#3E86C9':'#DCE6EE';const y=rej?Math.min(2.4,(xx-4.4)*2.5):0;bs+=bottle(xx,y,3,c,tip);});
  g+=bs;
  g+=part(2,boxS(-7.4,-4.6,-1.6,-0.8,3,6,MC)+polyS(zCyl(-6,0,1.4,6,7.4),`fill="#8E99A4" ${ES}`)+polyS(zEnd(-6,0,7.4,1.4),`fill="#B9C1C9" ${ES}`)+[0,1,2].map(k=>polyS(zCyl(-6+Math.cos(k*2.1+SN.ph*3),Math.sin(k*2.1+SN.ph*3),0.3,4.6,6),`fill="#5B6670" ${ES}`)).join(''));
  g+=part(4,boxS(-2.4,0.4,-2.6,-0.8,0,6,['#5FBF85','#24804A','#2F9E5B'])+polyS(yCyl(-1,5,0.9,-2.4,-0.9),`fill="#F2F0EA" ${ES}`)+boxS(-0.2,0.2,0.7,1.1,3.2,3.8,[scF('B')?'#C8362A':'#2F9E5B','#24804A','#2F9E5B'])+`<path d="${path3([[0,0.7,3.5],[0,-0.6,3.5]])}" stroke="${scF('B')?'#C8362A':'#7CF0A0'}" stroke-width=".7" stroke-dasharray="${scF('B')?'1 1':'none'}"/>`);
  g+=part(5,boxS(3.4,6,-1.4,-0.7,0,4.4,['#E8A060','#B06A1A','#E08A2A'])+boxS(3.6,5.8,-0.7,0.7,2,2.2,['#3A4048','#2A3036','#3A4048'])+polyS([[4,-0.72,3.4],[5.4,-0.72,3.4],[5.4,-0.72,4.2],[4,-0.72,4.2]],`fill="#0F1A14"`)+boxS(4.2,5,1.6,3.2,0,1.4,['#C8362A','#8B2219','#A82A20']));
  g+=part(6,boxS(7.6,11.6,-1.8,1.8,2.2,3,['#B9C1C9','#8E99A4','#A3ADB7'])+(()=>{let s='';const n=Math.round(V('A')/100*24);for(let k=0;k<n;k++){const x=7.9+(k%8)*0.48,y=-1.4+Math.floor(k/8)*1.0;s+=polyS(zEnd(x,y,3.4,0.22),`fill="#3E86C9" ${ES}`);}return s;})());
  g+=part(7,boxS(12.6,17.6,-2.2,2.2,0,7,['#5A86B8','#2A4D73','#3D6A99'])+polyS([[12.6,-1.6,2.4],[12.6,1.6,2.4],[12.6,1.6,5],[12.6,-1.6,5]],`fill="#1A2A36" opacity=".6"`));
  $('dyn').innerHTML=g;}
function step(dt){scStep(dt);const sp=V('Q')/200;bot=bot.map(x=>{x+=dt*2.2*sp;if(x>12.4)x-=26.4;return x;});}
function chart(){scChart('Line 3');}
function ui(){$('roP').textContent=V('Q').toFixed(0)+' bpm';$('roD').textContent=V('O').toFixed(0)+' %';$('roC').textContent=SN.checks.size;$('roS').textContent=Math.round(SN.off)+' s';scUi();}
scInit();
startLoop(step,draw,chart,ui,1);
select(2,false);
})();
