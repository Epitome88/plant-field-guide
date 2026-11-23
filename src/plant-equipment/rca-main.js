const G=2.7;
//@COMMON
//@PROC
initSvg(null);
CO={L:-66,R:68,top:-60,bot:32,gap:11};
const ZA=4;
const S={sc:'dry',ev:[],ch:{},ph:0};
const SC={
dry:{name:'seal',problem:'P-305\'s mechanical seal has failed three times in six months; it used to last about 18 months. Each failure costs about $9,000 and a day of lost production.',
  physEv:'The seal faces are covered in fine radial cracks (heat checking), the carbon face is blistered and the O-rings are hard and flattened.',
  phys:[['Heat: the faces ran hot, with too little liquid between them',1,'Heat checking and hardened elastomers point to overheating: dry running or the liquid at the faces flashing.'],['Abrasive particles in the fluid',0,'Abrasives leave grooves and polished wear, not radial heat cracks.'],['A defective batch of seals',0,'Three seals from two different batches failed the same way. The evidence is heat, not manufacture.']],
  dataEv:'The DCS trend shows the discharge flow at zero for 15–40 minutes after each start, with the casing temperature climbing 60 °F, before the discharge valve is opened.',
  data:[['The pump runs dead-headed (no flow) for long periods at each start-up',1,'With no flow, the motor\'s power goes into heating the liquid in the casing until it flashes at the seal faces.'],['The pump is cavitating from low suction pressure all the time',0,'Suction pressure is steady and normal; the problem is only after starts.'],['The motor is overloaded',0,'Motor current is low during those periods: a pump at shutoff draws its minimum power.']],
  whyEv:'The operating procedure says: "Start P-305 with the discharge valve closed. Open the discharge valve when the receiving tank is lined up." Lining up the tank takes 15–40 minutes.',
  why:[['The procedure tells operators to start first and line up later, with no time limit at shutoff',1,'Operators did exactly what the procedure said. The procedure creates the condition.'],['Operators ignored the procedure',0,'They followed it to the letter. Blaming them would leave the cause in place.'],['The seal flush was blocked',0,'The Plan 11 flush only flows when the pump makes pressure with some flow; it was clear when inspected.']],
  latent:[['The procedure was copied from an older pump with a minimum-flow line; nobody reviewed it when P-305, which has none, replaced it',1,'That\'s the system weakness: the change didn\'t trigger a review of the procedure or a check for minimum-flow protection.'],['Operators are poorly trained',0,'Training wouldn\'t help when the written procedure is the problem.'],['Seals are just unreliable on this service',0,'The same seal ran 18 months before the pump change.']],
  fix:'Add a minimum-flow recirculation line with an orifice; rewrite the start-up to line up first, with a 1-minute limit at shutoff; add a low-flow alarm; review other procedures copied in the same change',
  chain:['Seal failed ×3 in 6 months','Faces overheated','Dead-headed at every start','Procedure: start before line-up','Pump change not reviewed (MOC gap)']},
water:{name:'bearing',problem:'P-305\'s inboard bearing has failed three times in eight months; the bearing frame used to go 3–4 years. Each failure costs about $6,500 plus a day of lost production.',
  physEv:'The raceways show rust-brown etching in the spacing of the balls and fine spalling. The oil drained from the frame is milky.',
  phys:[['Water in the oil: corrosion and poor film strength',1,'Etched marks at ball spacing and milky oil are water damage.'],['Overload from the process',0,'Overload gives a wide, heavy load track and spalling without corrosion or milky oil.'],['Electrical fluting from a VFD',0,'Fluting is a washboard pattern of fine grey lines; this pump is across-the-line, not on a VFD.']],
  dataEv:'Oil samples show 3,000–5,000 ppm water. The bearing frame has a plain open vent on top, and the area is washed down with a hose every night shift.',
  data:[['Washdown water and humid air get into the frame through the plain vent and the lip seals',1,'Hot frame cools at night, draws wet air in through the vent; hose spray drives water past the lip seals.'],['The oil supplier delivered wet oil',0,'New oil from the same drum tests dry.'],['Condensation from a cooling water jacket leak',0,'This frame has no cooling jacket.']],
  whyEv:'The washdown was added a year ago for a hygiene audit. The pumps\' bearing frames were never looked at as part of that change; the lube standard doesn\'t specify breathers or seals for washdown areas.',
  why:[['Washdown started without anyone protecting the bearing frames from water',1,'The change to cleaning practice changed the environment the bearings live in.'],['The night shift sprays the pumps carelessly',0,'They\'re cleaning as instructed. The pumps weren\'t built for it.'],['The oil change interval is too long',0,'Shorter changes would remove water more often but not stop it getting in.']],
  latent:[['The lubrication standard has no requirement for sealed frames and desiccant breathers in washdown areas, and the washdown change wasn\'t reviewed for its effect on equipment',1,'That\'s the system gap: nothing in the standards or the change process caught it.'],['Bearings from the storeroom are poor quality',0,'Bearings from two suppliers failed the same way.'],['The pump is the wrong model for the service',0,'It ran 3–4 years before washdown started.']],
  fix:'Fit desiccant breathers and bearing isolators (labyrinth seals) on frames in washdown areas; shield the frames from direct spray; add oil analysis for water on a monthly route; update the lube standard and review the washdown change',
  chain:['Bearing failed ×3 in 8 months','Water in the oil','Washdown + open vent + lip seals','Washdown added without protecting frames','Standards and MOC missed it']},
strain:{name:'coupling-end bearing and seal',problem:'P-305\'s coupling-end bearing and seal have failed together three times in seven months; before that they lasted about 3 years. Each failure costs about $11,000.',
  physEv:'The bearing\'s load track runs at an angle around the outer race, the coupling insert is worn on one side, and the seal faces show uneven contact.',
  phys:[['Misalignment: the shaft was running at an angle',1,'An angled load track, one-sided coupling wear and uneven seal contact all point to misalignment.'],['Unbalance',0,'Unbalance gives an even, wide load track all the way round, not an angled one.'],['Lubrication failure',0,'The oil was clean and at the right level.']],
  dataEv:'Each time, the pump was laser-aligned to 0.002 in at installation. As-found alignment at each failure was 0.025–0.030 in off. When the suction flange bolts are loosened, the pipe springs 1/8 in sideways.',
  data:[['Pipe strain: the piping pulls the pump out of alignment once it\'s bolted up',1,'The alignment is right on the bench and wrong in service; the flange springing away is the proof.'],['The alignment was done badly',0,'The records show 0.002 in at every install.'],['The baseplate grout has failed',0,'The grout was sounded and is solid; the pump moves when the pipe is bolted, not by itself.']],
  whyEv:'Ten months ago a project re-routed a nearby line and removed one of P-305\'s suction pipe supports to make room. Nobody replaced it.',
  why:[['A pipe support was removed in a project and not replaced, so the pipe hangs on the pump',1,'The pump nozzle is carrying weight and thermal load the support used to take.'],['The millwrights didn\'t check for pipe strain',0,'They aligned to spec; pipe strain isn\'t on their alignment checklist.'],['The pump casing is too weak',0,'It ran three years before the change.']],
  latent:[['The project\'s management of change had no mechanical or piping review, and pipe-strain checks aren\'t part of the alignment procedure',1,'Two system gaps: changes aren\'t reviewed for their effect on nearby equipment, and the alignment procedure doesn\'t catch strain.'],['The project team was careless',0,'They followed their process. The process lacked the review.'],['Laser alignment tools are unreliable',0,'The tool read correctly every time.']],
  fix:'Reinstate the pipe support and re-fit the piping so the flanges line up free; check for pipe strain (dial on the coupling while bolting up, under 0.002 in movement); add a piping review to the MOC checklist and a strain check to the alignment procedure',
  chain:['Bearing + seal failed ×3 in 7 months','Misalignment in service','Pipe strain on the suction','Pipe support removed in a project','MOC had no mechanical review']}};
PARTS=[
{n:1,name:'Motor',c:'#3D6A99',a:()=>[-7,0,ZA+3],does:'Drives P-305 across-the-line at 1780 rpm.',fails:'—',tip:'—',spec:'40 hp.'},
{n:2,name:'Coupling',c:'#E08A2A',a:()=>[-1.2,0,ZA+1.3],does:'Connects motor and pump and shows misalignment as one-sided wear.',fails:()=>S.sc==='strain'&&S.ev.length?'Insert worn on one side.':'—',tip:'Inspect the insert at every failure.',spec:'—'},
{n:3,name:'Bearing frame',c:'#8E99A4',a:()=>[2.6,0,ZA+1.7],does:'Holds the pump bearings in an oil bath.',fails:()=>S.sc==='water'&&S.ev.length?'Milky oil, plain open vent.':'—',tip:'Keep failed bearings unwashed for inspection.',spec:'—'},
{n:4,name:'Mechanical seal',c:'#B9C1C9',a:()=>[6,1.2,ZA+1.2],does:'Seals the shaft where it enters the casing.',fails:()=>S.sc==='dry'&&S.ev.length?'Heat-checked faces, hardened O-rings.':'—',tip:'Bag failed seals without cleaning them.',spec:'Cartridge, Plan 11.'},
{n:5,name:'Pump casing',c:'#A3ADB7',a:()=>[8,0,ZA+3.5],does:'End-suction centrifugal pump.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Suction piping and support',c:'#7E8893',a:()=>[14,0,ZA+0.8],does:'Brings liquid to the pump, carried by its own supports.',fails:()=>S.sc==='strain'?'A support has been removed: the pipe hangs on the pump nozzle.':'—',tip:'Loosen the flange bolts: if the pipe moves, there\'s strain.',spec:'—'},
{n:7,name:'Discharge valve',c:'#C8362A',a:()=>[7.7,0,ZA+9],does:'Isolates and, at start-up, holds the pump at shutoff.',fails:()=>S.sc==='dry'?'Left closed for up to 40 minutes after each start.':'—',tip:'Limit time at shutoff to about a minute without minimum-flow protection.',spec:'—'},
{n:8,name:'DCS trend',c:'#2A3036',a:()=>[-8,6,5],does:'Shows flow, pressure and temperature history around each failure.',fails:'—',tip:'Pull the trends before they roll off the historian.',spec:'—'},
{n:9,name:'Washdown hose station',c:'#3E86C9',a:()=>[-3,7,3],does:'Hose for nightly area cleaning.',fails:()=>S.sc==='water'?'Sprays the bearing frames every night.':'—',tip:'—',spec:'—'},
{n:10,name:'Evidence tags',c:'#F2C230',a:()=>[3,3.5,0.4],does:'Bagged and tagged failed parts, kept as found.',fails:'Cleaned or thrown away before the RCA.',tip:'Photograph in place first.',spec:'—'}
];
wireUI();legend();
function onReset(){const k=['dry','water','strain'];S.sc=k[Math.floor(Math.random()*3)];S.ev=[];S.ch={};coDue=true;}
window.__rj=s=>{procReset();S.sc=s;procShow();};
const T=()=>SC[S.sc];
const mk=(arr,blame)=>arr.map(([t,ok,why])=>({t,ok:!!ok,why}));
const PROC_DONE='Root cause analysis is a loop: evidence, causes, fixes in the system, then proof that the failures have stopped. The same method works on anything that fails more than once.';
procInit([
{t:'Preserve the evidence',ctx:()=>`P-305 failed again last night: its ${T().name} is out on the bench. The planner asks you to run the root cause analysis.`,opts:[
  {t:'Bag and tag the failed parts unwashed, photograph them in place, and pull the DCS trends and the past work orders before anything is cleaned or thrown away',ok:true,why:'Deposits, wear patterns and the lubricant on the parts are evidence, and trends roll off the historian.'},
  {t:'Clean the parts so you can see the damage properly',why:'Cleaning destroys the deposits, lubricant and debris that tell you what happened.'},
  {t:'Throw them away: we know what failed',why:'You know what failed, not why. Without the parts there\'s nothing to analyze.'}],
  go:()=>{S.ev.push('tags');coDue=true;},rec:'Failed parts bagged and tagged unwashed; photos, DCS trends and work order history collected.'},
{t:'State the problem',ctx:'A good problem statement says what, where, when and how much, with no cause and no blame.',opts:()=>[
  {t:T().problem,ok:true,why:'Specific, measurable and neutral: it sets the target (back to the old life) without assuming a cause.'},
  {t:'Operators keep wrecking P-305.',why:'That\'s blame, not a problem. People defend themselves instead of helping find the cause.'},
  {t:`The ${T().name}s we buy are poor quality.`,why:'That\'s a conclusion before any evidence: it decides the answer first.'}],
  go:()=>{S.ch.p=T().chain[0];},rec:()=>'Problem: '+T().problem},
{t:'What does the part say?',ctx:()=>T().physEv,opts:()=>mk(T().phys),go:()=>{S.ch.a=T().chain[1];S.ev.push('part');},rec:()=>'Physical cause: '+T().phys[0][0]+'.'},
{t:'What does the data say?',ctx:()=>T().dataEv,opts:()=>mk(T().data),go:()=>{S.ch.b=T().chain[2];S.ev.push('data');coDue=true;},rec:()=>'Mechanism: '+T().data[0][0]+'.'},
{t:'Why did that happen?',ctx:()=>T().whyEv,opts:()=>mk(T().why),go:()=>{S.ch.c=T().chain[3];},rec:()=>'Why: '+T().why[0][0]+'.'},
{t:'What let it happen?',ctx:'Keep asking why until you reach something in the system (a standard, a procedure, a review) that would stop it happening anywhere else too.',opts:()=>mk(T().latent),go:()=>{S.ch.d=T().chain[4];},rec:()=>'Root (system) cause: '+T().latent[0][0]+'.'},
{t:'Corrective actions',ctx:'Actions should break the chain at the physical cause and at the root, so it can\'t happen here or anywhere else.',opts:()=>[
  {t:T().fix,ok:true,why:'Each action targets a link in the chain, from the physical condition to the system gap.'},
  {t:'Retrain the people on shift when it failed',why:'Nobody did anything wrong by the rules they had. Training won\'t change the condition.'},
  {t:`Buy a premium ${T().name} so it lasts longer`,why:'A better part in the same conditions fails the same way, just more expensively.'}],
  go:()=>{S.ch.f=1;},rec:()=>'Actions: '+T().fix+'.'},
{t:'Close the loop',ctx:'The actions are assigned with owners and dates.',opts:[
  {t:'Track the failures and the leading evidence for 6–12 months, and close the RCA only when it\'s clear the failures have stopped',ok:true,why:'An RCA is only finished when the problem is gone, proved by data.'},
  {t:'Close it now: the actions are assigned',why:'Assigned isn\'t done, and done isn\'t proven. Many RCAs close with the failures still happening.'},
  {t:'Close it once the actions are done',why:'Better, but without checking the result you don\'t know the cause was right.'}],
  rec:'Effectiveness check set for 6 and 12 months: failure count and leading indicators.'}
]);
function onStep(){coDue=true;}
function step(dt){S.ph+=dt;}
// ---------- drawing ----------
function draw(){let g='';
  g+=polyS([[-13,-5,0],[17,-5,0],[17,9,0],[-13,9,0]],`fill="currentColor" opacity=".05"`);
  g+=boxS(-12.2,11.4,-3,3,0,0.6,['#7E8893','#4A5058','#5B6670']);
  g+=part(1,boxS(-11,-4,-2.4,2.4,0.6,1.3,['#4A5058','#3A4048','#4A5058'])+polyS(xCyl(-11,-3.2,0,ZA,2.8),`fill="#3D6A99" ${ES}`)+polyS(xEnd(-3.2,0,ZA,2.8),`fill="#5A86B8" ${ES}`)+boxS(-8,-5.6,-1.1,1.1,ZA+2.6,ZA+3.9,['#5A86B8','#2A4D73','#3D6A99']));
  g+=polyS(xCyl(-3.2,-2,0,ZA,0.5),`fill="#C8D0D7" ${ES}`)+part(2,polyS(xCyl(-2,-0.4,0,ZA,1.3),`fill="#E08A2A" ${ES}`)+polyS(xEnd(-0.4,0,ZA,1.3),`fill="#F0A64E" ${ES}`));
  g+=part(3,boxS(1.2,4.8,-1.1,1.1,0.6,ZA-1.4,['#8E99A4','#5B6670','#6E7F90'])+polyS(xCyl(-0.4,5.6,0,ZA,1.7),`fill="#8E99A4" ${ES}`)+polyS(zCyl(2.8,0,0.3,ZA+1.6,ZA+2.3),`fill="${S.sc==='water'?'#C8D0D7':'#3E86C9'}" ${ES}`));
  g+=part(4,polyS(xCyl(5.6,6.4,0,ZA,1.5),`fill="#B9C1C9" ${ES}`)+polyS(xEnd(6.4,0,ZA,1.5),`fill="#D3D9DF" ${ES}`));
  g+=part(5,boxS(6.8,9,-1.5,1.5,0.6,1.2,['#7E8893','#4A5058','#5B6670'])+polyS(xCyl(6.4,9.4,0,ZA,3.2),`fill="#A3ADB7" ${ES}`)+polyS(xEnd(9.4,0,ZA,3.2),`fill="#C8D0D7" ${ES}`)+polyS(zCyl(7.7,0,1.1,ZA+3,ZA+5),`fill="#A3ADB7" ${ES}`));
  // discharge piping and valve
  g+=part(7,pipe([[7.7,0,ZA+5],[7.7,0,ZA+11],[1,0,ZA+11]],'#A3ADB7',7)+boxS(6.9,8.5,-0.8,0.8,ZA+7.6,ZA+8.6,['#C8362A','#8B2219','#A82A20'])+polyS(zCyl(7.7,0,0.15,ZA+8.6,ZA+9.6),`fill="#C8D0D7" ${ES}`)+polyS(zEnd(7.7,0,ZA+9.6,1.0),`fill="none" stroke="#C8362A" stroke-width="1.4"`));
  // suction pipe and supports
  let sp=pipe([[9.4,0,ZA],[16,0,ZA]],'#7E8893',8)+boxS(15,15.8,-0.6,0.6,0,ZA-1.1,['#8E99A4','#5B6670','#6E7F90']);
  if(S.sc!=='strain')sp+=boxS(12,12.8,-0.6,0.6,0,ZA-1.1,['#8E99A4','#5B6670','#6E7F90']);else sp+=polyS([[12,-0.6,0.02],[12.8,-0.6,0.02],[12.8,0.6,0.02],[12,0.6,0.02]],`fill="none" stroke="#C8362A" stroke-width=".8" stroke-dasharray="1.5 1.5"`)+tYp(12.4,0.7,0.5,'removed',0.55,'#C8362A');
  g+=part(6,sp);
  // DCS screen
  g+=part(8,boxS(-10,-6,5,7,0,1.2,['#5B6670','#3A4048','#4A5058'])+boxS(-9.6,-6.4,6.2,6.6,1.2,6,['#2A3036','#1A1F24','#2A3036'])+polyS([[-9.4,6.62,1.6],[-6.6,6.62,1.6],[-6.6,6.62,5.6],[-9.4,6.62,5.6]],`fill="#0F1A14" ${ES}`)+(S.ev.includes('data')?`<path d="${path3([[-9.3,6.63,2],[-8.6,6.63,2.1],[-8.2,6.63,4.8],[-7.4,6.63,5],[-7,6.63,2.4],[-6.7,6.63,2.3]])}" fill="none" stroke="#7CF0A0" stroke-width=".8"/>`:''));
  // washdown station
  g+=part(9,polyS(zCyl(-3,7,0.25,0,4.5),`fill="#5B6670" ${ES}`)+polyS(yCyl(-3,3.6,1.2,6.6,7.4),`fill="#3E86C9" ${ES}`)+`<path d="${path3([[-3,7,3.6],[-1,6,1],[1,5.5,0.2]])}" fill="none" stroke="#3E86C9" stroke-width="1.3"/>`);
  // evidence bags
  let ev='';if(S.ev.includes('tags')){ev+=boxS(2,4.4,3.4,5,0,0.9,['#F2F0EA','#C9C4B5','#DCD8CB'])+boxS(2.6,3.2,4.95,5.1,0.2,0.8,['#F2C230','#B08D1C','#C9A227']);}
  g+=part(10,ev);
  $('dyn').innerHTML=g;}
// ---------- chart: causal chain ----------
function chart(){const nar=$('chart').clientWidth<520;const W=nar?300:560;$('chart').setAttribute('viewBox',nar?'0 0 300 380':'0 0 560 210');
  let g=`<g font-family="IBM Plex Sans, system-ui, sans-serif" font-size="${nar?10:10.5}" fill="currentColor"><text x="10" y="16" font-weight="700" font-family="IBM Plex Mono, monospace">Causal chain</text>`;
  const lv=[['Problem','p'],['Physical cause','a'],['Mechanism','b'],['Why','c'],['Root (system)','d']];
  const wrap=(t,n)=>{const w=t.split(' '),o=[];let l='';w.forEach(x=>{if((l+' '+x).trim().length>n){o.push(l.trim());l=x;}else l+=' '+x;});if(l.trim())o.push(l.trim());return o;};
  lv.forEach(([l,k],i)=>{let x,y,w=nar?280:100,h=nar?52:110;if(nar){x=10;y=26+i*66;}else{x=10+i*110;y=30;}
    const v=S.ch[k];g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${v?(k==='d'?'#B4235A':'#3E86C9'):'currentColor'}" opacity="${v?.16:.05}" stroke="${v?(k==='d'?'#B4235A':'#3E86C9'):'none'}"/><text x="${x+6}" y="${y+14}" font-weight="700" font-size="9" opacity=".75">${l.toUpperCase()}</text>`;
    if(v)wrap(v,nar?40:15).slice(0,nar?2:5).forEach((s,j)=>g+=`<text x="${x+6}" y="${y+30+j*13}">${esc_(s)}</text>`);
    if(i<4)g+=nar?`<path d="M${x+w/2},${y+h+2} l0,10 m-4,-4 l4,4 l4,-4" stroke="currentColor" fill="none" opacity=".5"/>`:`<path d="M${x+w+1},${y+h/2} l8,0 m-4,-4 l4,4 l-4,4" stroke="currentColor" fill="none" opacity=".5"/>`;});
  const fy=nar?360:170;g+=`<rect x="10" y="${fy-14}" width="${W-20}" height="22" rx="5" fill="${S.ch.f?'#2F9E5B':'currentColor'}" opacity="${S.ch.f?.18:.05}"/><text x="18" y="${fy+1}">${S.ch.f?'Actions break the chain at the physical cause and at the system cause':'Corrective actions: not set yet'}</text>`;
  $('chart').innerHTML=g+'</g>';}
const esc_=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
function ui(){$('roStep').textContent=PR.done?'Done':(PR.i+1)+' / '+PR.steps.length;$('roMis').textContent=PR.mist;$('roEv').textContent=S.ev.length;$('roCase').textContent=SC[S.sc].name;procWait();
  const n=[];let cls='ok';if(PR.done)n.push('Done. Start over for a different failure: there are three cases.');else n.push(PR.ok?'Read the result, then go to the next step.':'Choose the answer the evidence supports.');
  if(PR.mist>0&&!PR.done){cls='warn';n.push(`${PR.mist} mistake${PR.mist>1?'s':''} so far.`);}setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(10,false);
})();
