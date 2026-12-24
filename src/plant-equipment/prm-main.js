const G=2.6;
//@COMMON
initSvg(null);
CO={L:-64,R:66,top:-62,bot:28,gap:10.5};
const PM=[['hot','Hot work',2,'Fire watch during and 60 min after (OSHA minimum 30); combustibles 35 ft away'],['gas','Gas test (O₂, LEL, toxics)',7,'Test before starting; LEL under 10% (often 0)'],['line','Line break',3,'Drained, depressurized, flushed; PPE for the fluid'],['loto','Lockout/tagout',8,'Every energy source isolated, locked and tried'],['cse','Confined space entry',4,'Attendant, ventilation, monitoring, rescue plan'],['eewp','Energized electrical work',5,'Justification, boundaries, arc flash PPE, manager signs'],['dig','Excavation',6,'Utilities located; shoring at 5 ft; ladder; daily check'],['height','Working at height',9,'Guardrails, or fall arrest with clearance and rescue'],['lift','Critical lift plan',10,'Crane capacity at radius, rigging, load path, signals']];
const JOBS=[
['Weld a new pipe support on the rack, 14 ft up, next to the solvent day tank.',['hot','gas','height'],'Welding is hot work, and solvent vapor nearby means a gas test first. At 14 ft you need fall protection.'],
['Replace the gasket on the 3 in caustic line flange at the pump discharge.',['line','loto'],'Opening a line that held caustic is a line break: isolate and lock the valves, drain, then open with acid/caustic PPE.'],
['Shovel sludge out of the rinse tank through the bottom manway.',['cse','loto','gas'],'A tank is a permit-required confined space: lock out the agitator and inlet lines, test the air, then enter with an attendant.'],
['Grind rust off a ground-level handrail outside the warehouse before painting.',['hot'],'Grinding throws sparks, so it\'s hot work, even outdoors at ground level. No gas test needed with no flammables around, unless your site requires one.'],
['Swap a 480 V breaker in a live MCC bucket because the line can\'t be shut down.',['eewp'],'Work on exposed live parts needs an energized work permit with a written justification: shutting down must be infeasible or more dangerous. Lost production alone is not enough. You can\'t lock out what you are keeping live.'],
['Dig a 6 ft deep trench to repair a leaking buried fire water line.',['dig','loto'],'Excavation: utilities located, and shoring or a trench box at 5 ft and deeper. The fire water line is isolated and locked out (and reported as a fire system impairment).'],
['Lift a 6,000 lb pump over the live process line with the mobile crane.',['lift'],'Lifting over live process equipment makes it a critical lift: a written plan with the crane\'s capacity at that radius and the load path.'],
['Change the drive motor on a ground-level conveyor.',['loto'],'Lockout is all this needs: no line opened, no heat, no entry, no height.'],
['Weld a patch on the inside wall of the empty slurry tank.',['cse','hot','gas','loto'],'Confined space plus hot work: lock out everything, ventilate and monitor continuously, and keep a fire watch. Welding uses up oxygen and makes fumes.'],
['Pull the screen out of the strainer on a 150 psi steam header drip leg.',['line','loto'],'Opening a steam strainer is a line break: isolate, lock out, let it cool and vent to zero before opening.'],
['Paint the outside of a tank from the ground with a roller.',[],'No permit: no heat, no energy to isolate, no line opened, no entry, no height. A job safety analysis and the paint\'s safety data sheet cover it.']];
const S={j:null,iss:false,res:null,score:0,n:0,msg:'',ph:0,ord:[]};
PARTS=[
{n:1,name:'Permit board',c:'#2F9E5B',a:()=>[-11,-4,5.6],does:'Posted permits for each job in the area, so anyone can see what is going on and who to ask.',fails:'Expired permits left up; work going on with no permit posted.',tip:'The permit lives at the job, not in a desk drawer.',spec:'Valid one shift unless renewed.'},
{n:2,name:'Hot work on the pipe rack',c:'#C8362A',a:()=>[-1,-5,6.6],does:'Welding screen, spark blanket and extinguisher at the job.',fails:'Sparks fall through grating and into drains or onto lagging.',tip:'Look below and around: sparks travel 35 ft.',spec:'Extinguisher within reach; fire watch.'},
{n:3,name:'Flange to be opened',c:'#C9A227',a:()=>[6.4,-2,2.4],does:'Bolted joint on a process line. Opening it is a line break.',fails:'Trapped pressure or liquid sprays the person on the wrench.',tip:'Crack the far-side bolts first; keep your face out of line.',spec:'Drain and vent open to zero.'},
{n:4,name:'Tank and manway',c:'#3D6A99',a:()=>[-6,6,3],does:'Vessel with a bolted manway: a permit-required confined space.',fails:'Bad air, engulfment, moving parts, hot surfaces inside.',tip:'Test top, middle and bottom before entry.',spec:'O₂ 19.5–23.5%, LEL < 10%.'},
{n:5,name:'Motor control center',c:'#8E99A4',a:()=>[11,-6,4],does:'Starters and breakers for the area motors.',fails:'Arc flash when a bucket is worked live.',tip:'De-energize and lock out whenever you can; live work needs its own permit.',spec:'480 V.'},
{n:6,name:'Trench',c:'#7E8893',a:()=>[8,7,-0.8],does:'Excavation to a buried line, with a trench box.',fails:'Cave-in: a cubic yard of soil weighs as much as a car.',tip:'Spoil 2 ft back; ladder within 25 ft.',spec:'Protective system at 5 ft and deeper.'},
{n:7,name:'Gas detector',c:'#E2C25A',a:()=>[-3.2,3.6,1.4],does:'Four-gas meter: oxygen, LEL (flammables), H₂S and CO.',fails:'Not bump-tested; reading only at the opening.',tip:'Bump-test daily; sample from outside before entry.',spec:'Alarms: O₂ 19.5%, LEL 10%, H₂S 10 ppm, CO 35 ppm.'},
{n:8,name:'Locks on isolation valves',c:'#C8362A',a:()=>[3,-2,2.4],does:'Each worker\'s lock on each isolation point.',fails:'A valve "closed" but not locked gets opened by someone else.',tip:'Try it: crack the drain, read the gauge.',spec:'One lock per person per point.'},
{n:9,name:'Ladder to the rack',c:'#E2C25A',a:()=>[-3.2,-2.6,3.6],does:'Access to work on the rack 14 ft up.',fails:'No tie-off once you are working off the ladder.',tip:'Work from a platform or lift if you can.',spec:'Protection at 4 ft (general industry).'},
{n:10,name:'Crane hook and load path',c:'#E2C25A',a:()=>[2,3,9],does:'The path a lifted load will take over equipment.',fails:'Load dropped onto a live line.',tip:'Route lifts around live equipment wherever you can.',spec:'Critical lift: written plan.'}
];
wireUI();legend();
$('cks').innerHTML=PM.map(p=>`<label data-k="${p[0]}"><input type="checkbox" value="${p[0]}"> <span>${p[1]}</span></label>`).join('');
$('cks').addEventListener('change',()=>{if(S.iss)return;coDue=true;});
function pick(){return [...$('cks').querySelectorAll('input:checked')].map(i=>i.value);}
function next(){if(!S.ord.length)S.ord=JOBS.map((_,i)=>i).sort(()=>Math.random()-0.5);S.j=JOBS[S.ord.pop()];S.iss=false;S.res=null;S.msg='';
  $('cks').querySelectorAll('label').forEach(l=>{l.className='';l.querySelector('input').checked=false;l.querySelector('input').disabled=false;});
  $('job').innerHTML='<b>Request:</b> '+S.j[0];coDue=true;}
$('bNew').addEventListener('click',next);
$('bIss').addEventListener('click',()=>{if(S.iss)return;const p=pick(),need=S.j[1];const miss=need.filter(k=>!p.includes(k)),extra=p.filter(k=>!need.includes(k));S.iss=true;S.n++;const ok=!miss.length&&!extra.length;if(ok)S.score++;S.res={p,miss,extra};
  $('cks').querySelectorAll('label').forEach(l=>{const k=l.dataset.k;l.querySelector('input').disabled=true;l.className=need.includes(k)?(p.includes(k)?'good':'miss'):(p.includes(k)?'extra':'');});
  const nm=k=>PM.find(x=>x[0]===k)[1].toLowerCase();
  S.msg=(ok?'✔ ':'✘ ')+(miss.length?'Missing: '+miss.map(nm).join(', ')+'. ':'')+(extra.length?'Not needed: '+extra.map(nm).join(', ')+'. ':'')+S.j[2];coDue=true;});
function step(dt){S.ph+=dt;}
const on=k=>S.iss&&S.j&&S.j[1].includes(k);
function draw(){let g='';
  g+=polyS([[-14,-8,0],[14,-8,0],[14,10,0],[-14,10,0]],`fill="#C9CED4" opacity=".5" ${ES}`);
  // trench (cut into floor)
  g+=part(6,polyS([[4,5.5,0],[12,5.5,0],[12,8.5,0],[4,8.5,0]],`fill="#5B4A3A" ${ES}`)+polyS([[4,5.5,0],[12,5.5,0],[12,5.5,-3],[4,5.5,-3]],`fill="#7A6450" ${ES}`)+boxS(5,11,5.7,5.9,-3,0.3,on('dig')?GREEN3:DARK3)+boxS(5,11,8.1,8.3,-3,0.3,on('dig')?GREEN3:DARK3)+poly(sc(xCyl(4,12,7,-2.6,0.35)),`fill="#C8362A" ${ES}`)+boxS(4.5,12,9,10,0,0.8,['#9C8466','#7A6450','#8A7458']));
  // permit board
  let pb=boxS(-12,-11.6,-6,-2,0,6.5,DARK3)+boxS(-11.6,-11.4,-6,-2,3.4,6.4,['#F2F0EA','#C8D0D7','#E8E1D3']);
  if(S.iss)S.j[1].forEach((k,i)=>{pb+=polyS([[-11.38,-5.6+i*0.95,6],[-11.38,-4.9+i*0.95,6],[-11.38,-4.9+i*0.95,4.4],[-11.38,-5.6+i*0.95,4.4]],`fill="#2F9E5B" ${ES}`);});
  g+=part(1,pb);
  // tank
  g+=part(4,poly(sc(zCyl(-6,6,3,0,7)),`fill="${on('cse')?'#5FBF85':'#6E9BC9'}" ${ES}`)+poly(sc(zEnd(-6,6,7,3)),`fill="#C8D0D7" ${ES}`)+polyS(arc(a=>[-6+3.05*0.7071-0.9*Math.cos(a)*0.7071,6+3.05*0.7071+0.9*Math.cos(a)*0.7071,2.2+0.9*Math.sin(a)],0,360,18),`fill="#3D6A99" ${ES}`));
  // pipe rack
  let rk='';for(const x of [-4,4])for(const y of [-6,-4])rk+=boxS(x-0.25,x+0.25,y-0.25,y+0.25,0,7,DARK3);rk+=boxS(-4.3,4.3,-6.3,-3.7,7,7.4,DARK3);
  g+=rk+poly(sc(xCyl(-6,6,-5.2,7.8,0.4)),`fill="#8E99A4" ${ES}`)+poly(sc(xCyl(-6,6,-4.4,7.8,0.4)),`fill="#C8D0D7" ${ES}`);
  g+=part(9,`<path d="${path3([[-3.2,-2.4,0],[-3.2,-3.6,7.2]])}" stroke="#B08D1C" stroke-width="1.6"/><path d="${path3([[-2.2,-2.4,0],[-2.2,-3.6,7.2]])}" stroke="#B08D1C" stroke-width="1.6"/>`+(on('height')?`<path d="${path3([[-1,-5,8.6],[-1,-5,10]])}" stroke="#2F9E5B" stroke-width="1.4"/>`:''));
  const hot=on('hot');g+=part(2,polyS([[-2,-3.6,7.4],[0,-3.6,7.4],[0,-3.6,9.6],[-2,-3.6,9.6]],`fill="${hot?'#E87A62':'#C8566F'}" opacity=".85" ${ES}`)+poly(sc(zCyl(1.2,-3.2,0.3,0,1.6)),`fill="#C8362A" ${ES}`));
  // process line with flange and valves
  let pl=poly(sc(xCyl(0,12,-2,1.8,0.45)),`fill="#A3ADB7" ${ES}`)+poly(sc(xCyl(6.2,6.6,-2,1.8,0.85)),`fill="${on('line')?'#5FBF85':'#C9A227'}" ${ES}`);
  for(const x of [3,9])pl+=boxS(x-0.4,x+0.4,-2.5,-1.5,1.2,2.4,DARK3)+`<path d="${path3([[x,-2,2.4],[x,-2,3.2]])}" stroke="#2A3036" stroke-width="1"/>`;
  g+=part(3,pl);
  g+=part(8,[3,9].map(x=>boxS(x-0.25,x+0.25,-1.6,-1.2,2.6,3.1,on('loto')?GREEN3:RED3)).join(''));
  // MCC
  let mc=boxS(9,13,-7.5,-5.5,0,6.5,['#C8D0D7','#8E99A4','#A3ADB7']);for(let z=1;z<6;z+=1.2)mc+=polyS([[9.2,-5.48,z],[12.8,-5.48,z],[12.8,-5.48,z+1],[9.2,-5.48,z+1]],`fill="${on('eewp')&&z>3&&z<4.5?'#5FBF85':'#B9C1C9'}" ${ES}`);
  g+=part(5,mc);
  g+=part(7,boxS(-3.5,-2.9,3.4,3.9,0,1.2,YEL3));
  g+=part(10,`<path d="${path3([[2,3,12],[2,3,9.6]])}" stroke="#5B6670" stroke-width="1"/>`+boxS(1.6,2.4,2.6,3.4,8.8,9.6,on('lift')?GREEN3:YEL3)+`<path d="${path3([[-2,1,9],[2,3,9],[8,3,9]])}" stroke="${on('lift')?'#2F9E5B':'#C9A227'}" stroke-width="1" stroke-dasharray="2 2" fill="none"/>`);
  $('dyn').innerHTML=g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 330':'0 0 560 200');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor"><text x="10" y="16" font-weight="700">${S.iss?'Permit as issued':'Permits and what each one requires'}</text>`;
  PM.forEach((p,i)=>{const y=34+i*(nar?33:18);const need=S.iss&&S.j[1].includes(p[0]),got=S.iss&&S.res.p.includes(p[0]);const c=!S.iss?'currentColor':need&&got?'#2F9E5B':need?'#C8362A':got?'#B08D1C':'currentColor';
    g+=`<text x="10" y="${y}" font-weight="700" fill="${c}" opacity="${S.iss&&!need&&!got?0.45:1}">${S.iss?(need&&got?'✓':need?'✗ missing':got?'– not needed':' '):''} ${p[1]}</text><text x="${nar?10:215}" y="${y+(nar?12:0)}" opacity="${S.iss&&!need?0.45:0.8}">${p[3]}</text>`;});
  $('chart').innerHTML=g+'</g>';}
function ui(){$('ro1').textContent=S.n+1>0&&S.j?'#'+(JOBS.indexOf(S.j)+1):'—';$('ro2').textContent=pick().length+' checked';$('ro3').textContent=S.iss?(S.msg[0]==='✔'?'Right':'Wrong'):'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✔'?'ok':'warn';}else n.push('Tick every permit and control this job needs (or none), then issue.');setStatus(n,cls);}
next();
startLoop(step,draw,chart,ui,1);
})();
