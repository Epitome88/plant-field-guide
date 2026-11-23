const G=3.0;
//@COMMON
//@PROC
initSvg(null);
CO={L:-63,R:68,top:-50,bot:34,gap:10.5};
const LO=2.1655,HI=2.1659,W=1.27,RO=2.4,RI=1.1,HB=[-0.6,-8,6.35];
const S={bear:'old',bx:0,pull:0,mv:0,T:70,Tset:230,heating:false,cond:'good',meas:null,lock:false,probe:false,nut:false,grease:false,spare:false,find:''};
const FIND={good:'Spalling (flaking) in the inner raceway, a centered running track, clean bore: normal fatigue after a long run.',under:'The bore is polished with brown fretting marks, and so is the seat: the inner ring has been creeping on the shaft.',taper:'The running track is pushed to one side and one end of the bore shows fretting: the ring was rocking on the seat.'};
PARTS=[
{n:1,name:'Pump shaft',c:'#A3ADB7',a:()=>[-5,0,4.5],does:'Carries the impeller at one end and the coupling at the other. The inboard bearing sits next to the coupling end.',fails:'Worn bearing seats, bent shaft, damaged threads and keyways.',tip:()=>S.spare?'This is the spare shaft from stores. The worn one is tagged for repair.':'Support it on V-blocks, never on the seat or a seal surface.',spec:'Seat ⌀ 2.1655 / 2.1659 in.'},
{n:2,name:'Shaft shoulder',c:'#7E8893',a:()=>[0,0,4.35],does:'Locates the bearing axially. The inner ring clamps against it.',fails:'Burrs or a damaged corner cock the bearing.',tip:'The shoulder corner radius must be smaller than the bearing\'s chamfer, or the ring rides up on it.',spec:'Square to the axis.'},
{n:3,name:'Bearing seat',c:'#E2C25A',a:()=>[0.7,0,4.1],does:'Ground diameter for the inner ring, slightly bigger than the bore for an interference fit.',fails:'Fretting and wear from a creeping ring; taper; out of round.',tip:'Measure 3 positions × 2 angles at room temperature.',spec:'⌀ 2.1655 / 2.1659 in (k5).'},
{n:4,name:'Bearing 6311-C3',c:()=>S.bear==='old'||S.bear==='bench'?'#8C7D6A':lerpC('#A3ADB7','#E08A2A',(S.T-70)/180),a:()=>{const b=bPos();return [b[0]+W/2,b[1],b[2]+RO];},does:'Deep-groove ball bearing: 55 mm bore, 120 mm OD, 29 mm wide. Carries the radial load and some thrust.',fails:'Fatigue spalling, contamination, brinelling from mounting, overheating, lubrication failure.',tip:'C3 = more internal clearance than normal, for a shaft that runs hotter than the housing.',spec:'Mount at about 230 °F (110 °C), never over 257 °F (125 °C).'},
{n:5,name:'Locknut and lockwasher',c:'#5B6670',a:()=>[1.75,0,4.6],does:'Clamp the inner ring to the shoulder so it can\'t walk under thrust.',fails:'Nut backed off to line up a tab; tab not bent; tang not in the keyway.',tip:'Tighten to the next slot, never back off.',spec:'KM11 nut / MB11 washer (M55 × 2).'},
{n:6,name:'Three-jaw puller and separator',c:'#3A4048',a:()=>[10.8,0,4.2],does:'Pulls the old bearing off through the inner ring.',fails:'Jaws on the outer ring wreck the bearing and the evidence.',tip:'Center the screw on the shaft end; protect the center with a pad.',spec:'—'},
{n:7,name:'Induction bearing heater',c:'#2E6FA8',a:()=>[3.8,-8.3,1.6],does:'Heats the bearing evenly by induced current, holds a set temperature, then demagnetizes it.',fails:'Bearing touching the base gets uneven heat; no probe means no control.',tip:'Keep watches, phones and pacemakers away from the yoke.',spec:'Setpoint about 230 °F.'},
{n:8,name:'Temperature probe',c:'#E08A2A',a:()=>{const b=bPos();return [b[0]+W+0.1,b[1],b[2]+1.3];},does:'Magnetic thermocouple on the inner ring: the heater controls to it.',fails:'On the outer ring: the inner ring is cooler than you think.',tip:'Always on the inner ring, the one that needs to grow.',spec:'—'},
{n:9,name:'V-blocks',c:'#8E99A4',a:()=>[-6,1.4,1],does:'Support the shaft on its body without marking the seats.',fails:'Shaft on a seat or a seal surface gets marked.',tip:'—',spec:'—'},
{n:10,name:'Lock and tag on the motor disconnect',c:'#C8362A',a:()=>[-11,-6,5.4],does:'Proves the motor can\'t be started while the pump is apart.',fails:'A tagged stop button is not an isolation.',tip:'Try the start after locking out.',spec:'Page 31.'}
];
function bPos(){if(S.bear==='heater')return HB;if(S.bear==='bench')return [-9.5,4.6,RO];if(S.bear==='move'){const t=S.mv;if(t<0.5){const u=t/0.5;return [HB[0]+(10.5-HB[0])*u,HB[1]*(1-u),HB[2]+(3-HB[2])*u+3*Math.sin(Math.PI*u)];}return [10.5-10.5*(t-0.5)/0.5,0,3];}return [S.bx,0,3];}
wireUI();legend();
function seatRead(c){const t={good:[2.1657,2.1657,2.1658,2.1657,2.1656,2.1657],under:[2.1650,2.1648,2.1649,2.1647,2.1650,2.1649],taper:[2.1658,2.1657,2.1654,2.1653,2.1650,2.1649]}[c];
  return t.map(v=>Math.round((v+(Math.random()<0.5?0:(Math.random()<0.5?-1:1)*0.0001))*10000)/10000).map((v,i)=>c==='good'?Math.min(HI,Math.max(LO,v)):v);}
function onReset(){const r=Math.random();Object.assign(S,{bear:'old',bx:0,pull:0,mv:0,T:70,Tset:230,heating:false,meas:null,lock:false,probe:false,nut:false,grease:false,spare:false,cond:r<0.55?'good':r<0.8?'under':'taper'});S.find=FIND[S.cond];coDue=true;}
window.__bj=c=>{procReset();S.cond=c;S.find=FIND[c];procShow();};
const growth=T=>6.5e-6*2.1654*(T-70);
const fmt=v=>v.toFixed(4);
const mStr=()=>S.meas?`A ${fmt(S.meas[0])}/${fmt(S.meas[1])}, B ${fmt(S.meas[2])}/${fmt(S.meas[3])}, C ${fmt(S.meas[4])}/${fmt(S.meas[5])}`:'';
const PROC_DONE='The shaft is ready to go back into the power end. Next: reassemble, align the pump and motor (page 09), return the locks with the permit holder, and do a run-in with bearing temperature and vibration readings.';
const verdict=k=>{const lo=Math.min(...S.meas),hi=Math.max(...S.meas),c=S.cond;
  if(k===c)return {good:'All six readings are inside 2.1655–2.1659. The seat is round, straight and in tolerance.',under:`Everything reads ${fmt(lo)}–${fmt(hi)}: below the 2.1655 minimum all along the seat. The ring would creep again. A spare shaft is issued; the worn one is tagged for metal spray and regrind.`,taper:`The readings fall from ${fmt(S.meas[0])} at A to ${fmt(S.meas[5])} at C: worn at one end. The ring would rock and creep. A spare shaft is issued; the worn one is tagged for repair.`}[k];
  return c==='good'?`Look again: the lowest reading is ${fmt(lo)} and the highest ${fmt(hi)}, all inside 2.1655–2.1659.`:c==='under'?`Look again: every reading is below 2.1655 (lowest ${fmt(lo)}).`:`Look again: A reads ${fmt(S.meas[0])} but C reads ${fmt(S.meas[5])}. It changes along the seat.`;};
procInit([
{t:'Isolate the pump',ctx:'Pump P-210\'s inboard bearing was flagged on the vibration route (page 07) and the job is scheduled for today\'s window. What comes first?',opts:[
  {t:'Lock and tag the motor disconnect and try the start; close and lock the suction and discharge valves; drain and vent the casing',ok:true,why:'Zero energy: electrical, plus the pressure and fluid in the casing. Now the power end can come out to the bench.'},
  {t:'Press stop at the local station and hang a tag on it',why:'A stop button is a control, not an isolation. The pump can be restarted from the DCS or another station.'},
  {t:'Close the discharge valve and pull the motor fuses',why:'Partial: suction is still open, so the casing can be full and under pressure, and nobody has proved the motor won\'t start.'}],
  go:()=>{S.lock=true;},rec:'LOTO: motor disconnect locked and start tried; suction and discharge locked closed; casing drained and vented.'},
{t:'Remove the old bearing',ctx:'The power end is on the bench and the shaft is on V-blocks. The old 6311 sits on its seat against the shoulder. How do you get it off?',opts:[
  {t:'Fit a bearing separator behind the inner ring and pull with the three-jaw puller',ok:true,why:'The force goes through the ring that\'s tight. The bearing comes off whole, so you can read the damage.'},
  {t:'Grip the outer ring with the puller jaws and pull',why:'The pull goes through the balls into the inner ring: it dents the raceways, can tear the bearing apart and destroys the evidence.'},
  {t:'Heat the inner ring with a torch and drive it off with a drift',why:'A torch overheats the shaft locally and can soften or distort the seat, and the drift can nick it.'},
  {t:'Cut it off with a cutoff wheel',why:'A last resort, and far too risky right next to the seat: one slip and the shaft is scrap.'}],
  go:()=>{S.bear='pull';S.pull=0;},wait:()=>S.bear!=='bench',waitT:'Pulling…',rec:'Old bearing removed with separator and puller, kept whole for inspection.'},
{t:'Inspect and clean',ctx:()=>`The old bearing is on the bench. ${S.find} What do you do to the shaft before measuring it?`,opts:[
  {t:'Clean the seat and shoulder, dress burrs and raised fretting with a fine stone, and check the shoulder is square and undamaged',ok:true,why:'A burr makes the micrometer read high, and a burr on the shoulder cocks the new bearing.'},
  {t:'Polish the seat with emery cloth until it shines',why:'Emery takes metal off unevenly and can take the seat undersize. Stone only the high spots.'},
  {t:'Wipe it with a rag and go straight to mounting',why:'Dirt and burrs left on the seat end up under the inner ring: the bearing cocks or won\'t go fully home.'}],
  rec:()=>'Old bearing: '+S.find+' Seat and shoulder cleaned and stoned.'},
{t:'Measure the seat',ctx:'The seat is ⌀ 2.1655 / 2.1659 in. How do you measure it?',opts:[
  {t:'2–3 in micrometer checked on its standard; three positions along the seat, two angles at each, with the shaft at room temperature',ok:true,why:'That catches undersize, taper and out-of-round. The six readings are in the table under the drawing.'},
  {t:'One reading in the middle of the seat',why:'One number can\'t show taper or ovality, and seats rarely wear evenly.'},
  {t:'Dial caliper across the seat',why:'A caliper resolves 0.001 in. The whole tolerance band is 0.0004 in: it can\'t tell good from bad here.'},
  {t:'Measure right away while the shaft is still warm from running',why:'A warm shaft reads oversize: 70 °F of extra heat is about 0.001 in on this seat, more than twice the tolerance band (page 51).'}],
  go:()=>{S.meas=seatRead(S.cond);},rec:()=>'Seat measured (in, 0°/90°): '+mStr()+'.'},
{t:'Judge the seat',ctx:'Compare the six readings in the table with 2.1655 / 2.1659 in.',opts:()=>[
  {t:'All six are within 2.1655–2.1659: the seat is good',ok:S.cond==='good',why:verdict('good')},
  {t:'Undersize: the seat is worn. Repair it (metal spray and grind, or a sleeve) or use a spare shaft',ok:S.cond==='under',why:verdict('under')},
  {t:'Tapered: one end is worn. Repair it or use a spare shaft',ok:S.cond==='taper',why:verdict('taper')},
  {t:'A little loose: knurl the seat or use retaining compound to take up the gap',why:'Knurled peaks flatten within hours and the ring creeps again. Retaining compound is not a repair for a worn pump seat.'}],
  go:()=>{if(S.cond!=='good'){S.spare=true;S.was=S.cond;S.cond='good';S.meas=seatRead('good');}},
  rec:()=>S.spare?`Seat ${S.was==='under'?'undersize':'tapered'}. Spare shaft issued from stores and measured ${mStr()}: in tolerance. Worn shaft tagged for repair.`:'Seat in tolerance; no repair needed.'},
{t:'Check the new bearing',ctx:'Stores issued a box marked 6311-2Z. The pump parts list calls for 6311-C3, open, grease lubricated.',opts:[
  {t:'Send it back and get a 6311-C3 open bearing that matches the parts list',ok:true,why:'2Z means steel shields and, with no C suffix, normal (CN) clearance. Shields keep the housing grease out, and CN can run too tight when the shaft is hotter than the housing.'},
  {t:'Use it: the size is the same',why:'Same envelope, different bearing. The suffixes set clearance, seals, cage and precision.'},
  {t:'Use it, but pry the shields out first',why:'Prying distorts the shield groove and drops debris into the bearing, and it still has CN clearance.'}],
  rec:'6311-2Z from stores rejected; correct 6311-C3 issued and kept in its wrapper until mounting.'},
{t:'Choose the mounting method',ctx:'The 6311-C3 is out of its wrapper. The seat can be up to 0.0011 in bigger than the bore. How do you get it on?',opts:[
  {t:'Induction heater with the probe on the inner ring, then slide it on hot',ok:true,why:'Even, controlled heat grows the inner ring so it slides on with no force through the balls, and the heater demagnetizes it at the end.'},
  {t:'Drive it on with a brass drift against the outer ring',why:'Each blow goes from the outer ring through the balls into the inner ring and dents the raceways (brinelling). It\'s noisy from day one.'},
  {t:'Heat it with a rosebud torch',why:'No control: hot spots go well past 257 °F and soften the steel, and uneven growth lets it jam half on.'},
  {t:'Push it on in the shop press, pressing on the outer ring',why:'The same damage as hammering, just slower: the force goes through the balls.'}],
  go:()=>{S.bear='heater';S.probe=true;coDue=true;},rec:'Method: induction heater, probe on the inner ring.'},
{t:'Set the heater',ctx:'Room temperature is 70 °F. You want about 0.002 in of bore growth: enough to clear 0.0011 in of interference with time to spare. Steel grows about 0.0000065 in per inch per °F.',
  num:{label:'Heater setpoint',unit:'°F',good:230,check:v=>{const g=growth(v).toFixed(4);
    if(v>250)return [false,`Too hot. Above about 257 °F (125 °C) the ring steel can start to lose hardness, and cages and grease suffer before that. Bearing makers suggest about 230 °F (110 °C).`];
    if(v<210)return [false,`At ${v} °F the bore grows only ${g} in. That's ${v<190?'not enough to clear the interference':'almost no margin'}: the ring starts shrinking the moment it leaves the heater and could seize part-way on.`];
    return [true,`${v} °F gives about ${g} in of growth against 0.0011 in of interference. The heater ramps up, holds, and demagnetizes the bearing at the end of the cycle.`];}},
  go:()=>{S.Tset=+$('pIn').value;S.heating=true;},wait:()=>S.T<S.Tset-2,waitT:'Heating…',rec:()=>`Heated to ${S.Tset} °F on the induction heater, probe on the inner ring; demagnetized.`},
{t:'Mount it',ctx:()=>`The heater beeps at ${S.Tset} °F. You have about a minute before it shrinks too far.`,opts:[
  {t:'Heat gloves on; slide it on square in one smooth push and hold it hard against the shoulder until it grips',ok:true,why:'The ring shrinks in width as well as diameter. Let go too soon and it can pull itself back off the shoulder.'},
  {t:'Slide it on, then tap it home with a hammer and drift on the outer ring',why:'If it went on freely it needs no tapping, and tapping the outer ring brinells it. If it stuck part-way, a hammer won\'t save it: pull it and reheat.'},
  {t:'Let it cool on the bench first so you can handle it bare-handed',why:'By the time you can hold it bare-handed it has lost most of its growth, and it will seize part-way on the seat.'}],
  go:()=>{S.heating=false;S.bear='move';S.mv=0;},wait:()=>S.bear!=='seated'||S.T>95,waitT:()=>S.bear!=='seated'?'Mounting…':'Cooling…',rec:'Mounted hot in one push and held against the shoulder until it gripped.'},
{t:'Check that it\'s seated',ctx:'The bearing is back at room temperature. How do you know the inner ring is tight to the shoulder?',opts:[
  {t:'Try a 0.0015 in feeler gauge between the inner ring and the shoulder all the way round',ok:true,why:'It won\'t enter anywhere: the ring is tight to the shoulder.'},
  {t:'Look at it: it looks tight',why:'A gap of a few thousandths is invisible but enough to let the bearing move under thrust.'},
  {t:'Spin the outer ring: if it\'s smooth, it\'s seated',why:'Smooth rotation says nothing about where the inner ring sits on the shaft.'}],
  rec:'Seating checked: 0.0015 in feeler would not enter at the shoulder.'},
{t:'Lock it',ctx:'The MB11 lockwasher goes on with its tang in the shaft keyway, then the KM11 locknut.',opts:[
  {t:'Tighten the nut with the hook spanner, then go further to the next slot that lines up with a tab, and bend the tab in',ok:true,why:'Going forward to a slot keeps the clamp on the inner ring.'},
  {t:'Tighten it, then back the nut off to the nearest slot',why:'Backing off loosens the clamp on the inner ring. Always go forward to the next slot.'},
  {t:'Drive it tight with a hammer and punch in the nut slots',why:'A punch chews up the slots and you can\'t judge the tightness. Use the hook spanner, then bend a tab.'}],
  go:()=>{S.nut=true;},rec:'MB11 lockwasher and KM11 locknut fitted, tightened forward to the next slot, tab bent.'},
{t:'Lubricate',ctx:'The bearing frame is grease lubricated. The pump manual specifies a lithium-complex NLGI 2 grease.',opts:[
  {t:'Work the specified grease into the bearing from both sides, then fill about a third of the housing\'s free space',ok:true,why:'The grease needs somewhere to move aside. A packed housing churns, runs hot and pushes grease out past the seals.'},
  {t:'Pack the bearing and housing completely full so it never runs dry',why:'Over-greasing is one of the commonest causes of hot bearings. It churns, heats and breaks down, and temperature climbs for hours after start-up (page 07).'},
  {t:'Use whatever grease gun is on the cart',why:'Greases with incompatible thickeners can go runny or hard when mixed. Use the specified grease.'}],
  go:()=>{S.grease=true;},rec:'Lubricated with the specified NLGI 2 grease: bearing filled, housing about one third.'},
{t:'Close out the job',ctx:'The shaft turns smoothly and quietly by hand. What goes on the work order?',opts:[
  {t:'As-found and as-left: the failure findings, seat readings, bearing number, heating temperature, lubricant and fill; and tag the old bearing for the reliability engineer',ok:true,why:'That\'s what lets someone spot a repeat failure and find the root cause.'},
  {t:'"Replaced bearing."',why:'Nobody can learn anything from that the next time this pump fails.'},
  {t:'Nothing: the job is done',why:'An undocumented repair looks the same as no repair in the maintenance history.'}],
  rec:'Rotated by hand: smooth and quiet. Old bearing tagged for the reliability engineer.'}
]);
function onStep(){coDue=true;}
// ---------- sim ----------
function step(dt){
  if(S.bear==='pull'){S.pull=Math.min(1,S.pull+dt/3);S.bx=7.7*S.pull;if(S.pull>=1){S.bear='bench';S.bx=0;coDue=true;}}
  if(S.heating&&S.T<S.Tset)S.T=Math.min(S.Tset,S.T+38*dt);
  if(S.bear==='move'){S.mv=Math.min(1,S.mv+dt/2.4);if(S.mv>=1){S.bear='seated';S.bx=0;coDue=true;}}
  if(S.bear==='seated'&&!S.heating&&S.T>70)S.T=70+(S.T-70)*Math.exp(-dt/2.2);
}
// ---------- drawing ----------
const SHAFT=[[-9,0,1.5],[0,1.4,1.1],[1.4,2.2,1.0],[2.2,9,0.85]];
function shaft(xa,xb){let g='';SHAFT.forEach(([s0,s1,r],i)=>{const a=Math.max(s0,xa),b=Math.min(s1,xb);if(a>=b)return;
  const col=i===1?'#D3C48A':'#A3ADB7',pn=i===1?3:1;
  let s=polyS(xCyl(a,b,0,3,r),`fill="${col}" ${ES}`);
  if(i===2)for(let x=Math.max(a,1.48);x<b;x+=0.14)s+=`<path d="${path3(arc(t=>[x,r*Math.cos(t),3+r*Math.sin(t)],-40,140,8))}" fill="none" stroke="#5B6670" stroke-width=".35"/>`;
  if(i===3)s+=polyS([[Math.max(a,4),-0.2,3.84],[Math.min(b,8.6),-0.2,3.84],[Math.min(b,8.6),0.2,3.84],[Math.max(a,4),0.2,3.84]],`fill="#3A4048"`);
  g+=part(pn,s);
  if(b===s1){const cap=polyS(xEnd(b,0,3,r),`fill="${i===0?'#7E8893':'#C8D0D7'}" ${ES}`);g+=i===0?part(2,cap):part(pn,cap);}});return g;}
function bearing(x0,yc,zc,col,old){const x1=x0+W,dk=old?'#4A3F33':'#2A3036';let s=polyS(xCyl(x0,x1,yc,zc,RO),`fill="${col}" ${ES}`)+polyS(xEnd(x1,yc,zc,RO),`fill="${lerpC(col,'#FFFFFF',.25)}" ${ES}`)
  +polyS(xEnd(x1,yc,zc,2.0),`fill="${S.grease&&!old?'#C9A227':dk}" ${ES}`);
  for(let k=0;k<9;k++){const a=k/9*Math.PI*2+0.3;s+=polyS(xEnd(x1,yc+1.72*Math.cos(a),zc+1.72*Math.sin(a),0.27),`fill="${old?'#9C8D78':'#DCE0E4'}" stroke="#2a2f35" stroke-width=".3"`);}
  s+=polyS(xEnd(x1,yc,zc,1.5),`fill="${lerpC(col,'#FFFFFF',.15)}" ${ES}`)+polyS(xEnd(x1,yc,zc,RI),`fill="#262D34" ${ES}`);
  return part(4,s);}
function bCol(){return S.bear==='old'||S.bear==='bench'||S.bear==='pull'?'#8C7D6A':lerpC('#A3ADB7','#E08A2A',(S.T-70)/180);}
function heater(withB){let g='';const bp=bPos();
  let h=boxS(-3,3.8,-10,-6.6,0,3.2,['#3D6A99','#2A4D73','#2E6FA8'])+polyS([[-2.2,-6.6,0.6],[1.4,-6.6,0.6],[1.4,-6.6,2.4],[-2.2,-6.6,2.4]],`fill="#111820"`)+tYp(-0.4,-6.6,1.2,Math.round(S.T>70&&S.probe&&S.bear!=='seated'?S.T:70)+'°F',0.85,'#7CF0A0')
  +polyS([[2,-6.6,1],[3.2,-6.6,1],[3.2,-6.6,2],[2,-6.6,2]],`fill="#C8362A" ${ES}`)+boxS(-2.4,-1.6,-8.5,-7.5,3.2,7.5,['#8E99A4','#5B6670','#6E7F90']);
  const bar=(a,b)=>polyS(xCyl(a,b,-8,7,0.42),`fill="#7E8893" ${ES}`)+polyS(xEnd(b,-8,7,0.42),`fill="#A3ADB7" ${ES}`);
  if(withB){h+=bar(-1.6,bp[0]);g+=part(7,h);g+=bearing(bp[0],bp[1],bp[2],bCol(),false);g+=part(7,bar(bp[0]+W,2.6)+boxS(2.6,3.4,-8.5,-7.5,3.2,7.5,['#8E99A4','#5B6670','#6E7F90']));}
  else g+=part(7,h+bar(-1.6,2.6)+boxS(2.6,3.4,-8.5,-7.5,3.2,7.5,['#8E99A4','#5B6670','#6E7F90']));
  return g;}
function probe(){if(!S.probe||S.bear==='seated')return'';const b=bPos(),x=b[0]+W+0.05;
  return part(8,`<path d="${path3([[x+0.2,b[1],b[2]+1.3],[x+1.2,b[1]+1,b[2]+0.4],[3.4,-6.6,2.6]])}" fill="none" stroke="#E08A2A" stroke-width=".7"/>`+boxS(x,x+0.35,b[1]-0.25,b[1]+0.25,b[2]+1.05,b[2]+1.55,['#E08A2A','#B06A1A','#C97A22']));}
function puller(){const show=S.bear==='pull'||(PR.i===1&&!PR.ok&&S.bear==='old');if(!show)return'';const bx=S.bx,xc=10.4+bx*0.02;let s='';
  s+=polyS(xCyl(9,xc+1.4,0,3,0.22),`fill="#C8D0D7" ${ES}`)+boxS(xc,xc+0.6,-0.7,0.7,0.6,5.4,['#4A5058','#2A3036','#3A4048']);
  [90,210,330].forEach(d=>{const a=d*D,cy=Math.cos(a),cz=Math.sin(a),R=2.75;s+=pipe([[xc,1.6*cy,3+2.3*cz],[xc-0.4,R*cy,3+R*cz],[bx-0.25,R*cy,3+R*cz],[bx-0.25,1.25*cy,3+1.25*cz]],'#4A5058',2.2);});
  return part(6,s);}
function draw(){let g='';
  g+=polyS([[-13,-11,0],[13,-11,0],[13,7.5,0],[-13,7.5,0]],`fill="currentColor" opacity=".05"`);
  g+=part(10,boxS(-12.4,-10,-7.2,-5.6,0,6.4,['#9AA3AC','#6E7780','#828B94'])+polyS([[-12.4,-5.6,3.6],[-10.6,-5.6,3.6],[-10.6,-5.6,5.4],[-12.4,-5.6,5.4]],`fill="#C8D0D7" ${ES}`)+(S.lock?boxS(-11.6,-11,-5.6,-5.2,3.2,4.2,['#E87A62','#B4235A','#C8362A'])+polyS([[-11.3,-5.15,2.0],[-10.4,-5.15,2.0],[-10.4,-5.15,3.2],[-11.3,-5.15,3.2]],`fill="#F2C230" ${ES}`):''));
  const onHeater=S.bear==='heater'||(S.bear==='move'&&S.mv<0.12);
  g+=heater(onHeater);
  g+=part(9,boxS(-6.8,-5.2,-1.4,1.4,0,1.7,['#8E99A4','#5B6670','#6E7F90'])+boxS(4.4,5.6,-1.2,1.2,0,2.2,['#8E99A4','#5B6670','#6E7F90']));
  const onShaft=['old','pull','seated'].includes(S.bear)||(S.bear==='move'&&S.mv>=0.5);
  if(onShaft){const x0=bPos()[0];g+=shaft(-99,x0)+bearing(x0,0,3,bCol(),S.bear!=='seated')+shaft(x0+W,99);}else g+=shaft(-99,99);
  if(S.nut)g+=part(5,polyS(xCyl(1.42,1.95,0,3,1.65),`fill="#5B6670" ${ES}`)+polyS(xEnd(1.95,0,3,1.65),`fill="#7E8893" ${ES}`)+[0,90,180,270].map(d=>polyS(xEnd(1.96,1.5*Math.cos(d*D+.4),3+1.5*Math.sin(d*D+.4),0.18),`fill="#2A3036"`)).join('')+shaft(1.95,2.2));
  else g+=part(5,'');
  g+=puller();
  if(S.bear==='move'&&S.mv>=0.12&&S.mv<0.5){const b=bPos();g+=bearing(b[0],b[1],b[2],bCol(),false);}
  if(S.bear==='bench'||S.spare&&S.bear!=='old'&&S.bear!=='pull'){const b=[-9.5,4.6,RO];g+=bearing(b[0],b[1],b[2],'#8C7D6A',true).replace('data-p="4"','data-p="0"');}
  g+=probe();
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const nar=$('chart').clientWidth<520,ox=nar?-290:0,oy=nar?160:0;$('chart').setAttribute('viewBox',nar?'0 0 280 310':'0 0 560 170');let g=`<g font-family="IBM Plex Mono, monospace" font-size="10" fill="currentColor">`;
  const X=(v,a,b,x0,x1)=>x0+(Math.max(a,Math.min(b,v))-a)/(b-a)*(x1-x0);
  g+=`<text x="10" y="16" font-weight="700">Bearing temperature</text><rect x="10" y="24" width="250" height="16" rx="3" fill="currentColor" opacity=".08"/><rect x="10" y="24" width="${(X(S.T,70,300,10,260)-10).toFixed(1)}" height="16" rx="3" fill="${lerpC('#A3ADB7','#E08A2A',(S.T-70)/180)}"/>`;
  const xl=X(257,70,300,10,260);g+=`<line x1="${xl}" y1="20" x2="${xl}" y2="44" stroke="#C8362A" stroke-width="2"/><text x="${xl}" y="56" text-anchor="middle" fill="#C8362A" font-size="9">257 max</text>`;
  if(S.probe){const xs=X(S.Tset,70,300,10,260);g+=`<path d="M${xs-4},20 L${xs+4},20 L${xs},26 Z" fill="currentColor"/><text x="${xs}" y="17" text-anchor="middle" font-size="9">set ${S.Tset}</text>`;}
  g+=`<text x="10" y="56" font-size="9" opacity=".7">70 °F</text><text x="260" y="56" font-size="9" opacity=".7" text-anchor="end">300</text>`;
  const gr=Math.max(0,growth(S.T));g+=`<text x="10" y="84" font-weight="700">Bore growth (in)</text><rect x="10" y="92" width="250" height="16" rx="3" fill="currentColor" opacity=".08"/><rect x="10" y="92" width="${(X(gr,0,0.003,10,260)-10).toFixed(1)}" height="16" rx="3" fill="#3E86C9"/>`;
  [[0.0011,'interference','#C8362A'],[0.002,'target','#2F9E5B']].forEach(([v,l,c],i)=>{const x=X(v,0,0.003,10,260);g+=`<line x1="${x}" y1="88" x2="${x}" y2="112" stroke="${c}" stroke-width="2"/><text x="${x}" y="${124+i*11}" text-anchor="middle" fill="${c}" font-size="9">${l} ${v}</text>`;});
  g+=`<g transform="translate(${ox},${oy})"><text x="300" y="16" font-weight="700">Seat ⌀ 2.1655 / 2.1659 in</text><text x="350" y="36" opacity=".7">0°</text><text x="440" y="36" opacity=".7">90°</text>`;
  ['A','B','C'].forEach((p,i)=>{const y=58+i*24;g+=`<text x="304" y="${y}" font-weight="700">${p}</text>`;[0,1].forEach(j=>{const v=S.meas?S.meas[i*2+j]:null,ok=v!=null&&v>=LO&&v<=HI;g+=`<rect x="${336+j*90}" y="${y-14}" width="80" height="20" rx="3" fill="${v==null?'currentColor':ok?'#2F9E5B':'#C8362A'}" opacity="${v==null?.06:.18}"/><text x="${376+j*90}" y="${y}" text-anchor="middle">${v==null?'—':fmt(v)}</text>`;});});
  if(S.spare)g+=`<text x="300" y="140" font-size="9" opacity=".75">Spare shaft from stores</text>`;g+='</g>';
  $('chart').innerHTML=g+'</g>';}
function ui(){$('roStep').textContent=PR.done?'Done':(PR.i+1)+' / '+PR.steps.length;$('roMis').textContent=PR.mist;
  const hot=S.probe&&S.bear!=='bench';$('roT').textContent=hot?Math.round(S.T)+' °F':'—';$('roG').textContent=hot?growth(S.T).toFixed(4)+' in':'—';procWait();
  const n=[];let cls='ok';if(PR.done)n.push('Job complete. Start over for a new shaft: the seat condition changes each run.');
  else if(S.bear==='pull')n.push('Pulling the old bearing through its inner ring…');
  else if(S.heating&&S.T<S.Tset-2)n.push('Heating on the induction heater…');
  else if(S.bear==='move')n.push('Mounting: one smooth push to the shoulder.');
  else if(S.T>95&&S.bear==='seated'){n.push('Holding against the shoulder while it cools and grips.');}
  else n.push(PR.ok?'Read the result, then go to the next step.':'Choose what you would do next.');
  if(PR.mist>0&&!PR.done){cls='warn';n.push(`${PR.mist} mistake${PR.mist>1?'s':''} so far.`);}
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(4,false);
})();
