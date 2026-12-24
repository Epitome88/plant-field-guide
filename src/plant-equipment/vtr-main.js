const G=3.1;
//@COMMON
//@PROC
initSvg(null);
CO={L:-70,R:70,top:-76,bot:30,gap:10.5};
const Z0=4;
const S={blk:false,byp:false,P:120,air:true,act:true,conn:true,lift:0,liftT:0,trimNew:false,gkNew:false,packOut:false,packNew:false,gland:false,trav:0.45,travT:0.45,cond:'wire',stroke:[],flow:0,ph:0,set:false,leak:true,pk:true};
PARTS=[
{n:1,name:'Valve body',c:'#BCC3CA',a:()=>[-6,0,Z0+2],does:'Pressure-containing body with the inlet passage under the seat and the outlet above it (flow-to-open).',fails:'Erosion and cavitation downstream of the seat; gasket face damage.',tip:'Drain and vent through the body before breaking any joint.',spec:'3 in, Class 300.'},
{n:2,name:'Seat ring',c:()=>S.trimNew?'#E2C25A':'#8C7D6A',a:()=>[1.3,0,Z0-0.7],does:'The ring the plug closes on. Its line contact sets the shutoff.',fails:'Wire drawing across the seat line; cavitation pitting just downstream of it.',tip:'Replace with the plug as a matched pair.',spec:'Class IV metal seat.'},
{n:3,name:'Plug',c:()=>S.trimNew?'#E2C25A':'#8C7D6A',a:()=>[0,0,Z0+0.4+L()],does:'Contoured plug: its position sets the flow area. Closed, it presses on the seat ring.',fails:()=>S.cond==='cav'?'Cavitation pitting on the contour.':'Wire-drawn grooves at the seat line.',tip:'Never lap a badly damaged plug: replace it.',spec:'Equal percentage, 3/4 in travel.'},
{n:4,name:'Stem',c:'#C8D0D7',a:()=>[0,0,Z0+6.5+L()],does:'Connects the plug to the actuator. Its surface finish is what the packing seals on.',fails:'Scratches leak through new packing; bent stems bind.',tip:'Run a fingernail along it: if it catches, replace the stem.',spec:'Polished, about 4–8 µin Ra.'},
{n:5,name:'Bonnet and guide bushing',c:'#A3ADB7',a:()=>[-2.8,0,Z0+5.4+L()],does:'Closes the top of the body, guides the stem and holds the packing.',fails:'Worn guide lets the plug vibrate.',tip:'Mark bonnet-to-body orientation before lifting.',spec:'—'},
{n:6,name:'Body/bonnet gasket',c:()=>S.gkNew?'#3E86C9':'#7E8893',a:()=>[2.8,0,Z0+5.05],does:'Seals the bonnet to the body.',fails:'Reused gaskets leak: spiral-wound gaskets don\'t spring back.',tip:'New gasket every time.',spec:'Spiral wound, 316/graphite.'},
{n:7,name:'Packing set',c:'#F2F0EA',a:()=>[0.7,0,Z0+7.6+L()],does:'Seals the stem where it leaves the bonnet.',fails:'Worn, scratched stem, wrong order or orientation, too tight or too loose.',tip:'PTFE V-rings: open side toward the pressure.',spec:'Adapter, 3 V-rings, adapter, spacer.'},
{n:8,name:'Packing follower and gland studs',c:'#7E8893',a:()=>[1.3,0,Z0+9.3+L()],does:'Push the packing down with a set load.',fails:'Uneven or excessive torque.',tip:'Torque to the manual, stroke, re-check.',spec:'Live-loaded with Belleville springs.'},
{n:9,name:'Stem connector',c:'#5B6670',a:()=>[0.9,0,Z0+12+L()],does:'Clamps the plug stem to the actuator stem at the right length.',fails:'Set wrong: no seat load, or the actuator bottoms out before the plug seats.',tip:'Set with the plug on the seat and the actuator at the travel the manual gives.',spec:'Travel indicator on the yoke.'},
{n:10,name:'Spring-diaphragm actuator',c:'#3E86C9',a:()=>[3.6,0,Z0+15.6+L()],does:'Air on the diaphragm against the spring strokes the valve; on air failure the spring closes it.',fails:'Torn diaphragm; air left on during maintenance.',tip:'Lock off and vent, then relieve the spring force, before separating the stem.',spec:'Air to open, fail closed. 6–30 psi bench set.'}
];
const L=()=>S.lift*5;
wireUI();legend();
function onReset(){Object.assign(S,{blk:false,byp:false,P:120,air:true,act:true,conn:true,lift:0,liftT:0,trimNew:false,gkNew:false,packOut:false,packNew:false,gland:false,trav:0.45,travT:0.45,cond:Math.random()<0.5?'wire':'cav',stroke:[],set:false,leak:true,pk:true});coDue=true;}
window.__vj=c=>{procReset();S.cond=c;};
const PROC_DONE='TV-210 is back in control with its bypass closed. Watch it for the first few hours: packing can consolidate and need a re-torque, and the loop may need retuning if the old valve had been sticking.';
procInit([
{t:'Take it out of service',ctx:'TV-210 controls cooling water to exchanger E-210. (Most cooling water valves fail open so cooling is not lost. This one fails closed because the process must not be overcooled.) It has two block valves and a hand bypass. The body is at about 120 psig.',opts:[
  {t:'With the operator: crack the bypass and close the control valve\'s blocks together while they hold temperature, then lock the blocks closed and drain and vent the body to zero',ok:true,why:'The process stays in control on the bypass, and the body is proved empty and at zero before anything is opened.'},
  {t:'Close both blocks quickly, then ask the operator to open the bypass',why:'Flow stops while nobody is controlling it: the exchanger temperature runs away until the bypass is opened.'},
  {t:'Close the blocks and start work: the valve is shut off on both sides',why:'Closed blocks trap 120 psig in the body. It has to be drained, vented and proved at zero.'}],
  go:()=>{S.blk=true;S.byp=true;},rec:'Bypass in use by the operator; blocks closed and locked; body drained and vented: 0 psig.'},
{t:'The actuator',ctx:'The actuator is air-to-open, fail-closed: the spring closes the valve. It\'s at 40 % open on air.',opts:[
  {t:'Lock off the air supply and signal, vent the actuator, relieve the spring force as the actuator manual says, then separate the stem connector',ok:true,why:'Venting removes the air energy, but the spring still pushes on the connector. Never loosen the connector with spring force on it: the parts can move suddenly.'},
  {t:'Leave the plant air and signal on so the positioner holds the plug off the seat while you unbolt',why:'Someone can change the signal and move the stem under your hands. If the manual needs air to lift the plug, use a separate regulated supply, not the positioner.'},
  {t:'Pull the signal wires but leave the supply air on',why:'With supply air the positioner can still stroke the valve, and the actuator holds stored energy.'}],
  go:()=>{S.air=false;S.travT=0;},wait:()=>S.trav>0.01,waitT:'Venting…',rec:'Air and signal locked off; actuator vented, valve at fail-closed; spring force relieved per the manual; stem connector separated.'},
{t:'Break the bonnet joint',ctx:'The body gauge reads 0 psig and the drain is open.',opts:[
  {t:'Loosen all the bonnet nuts evenly, leave two engaged until the joint breaks, then remove them and lift the actuator and bonnet with the stem and plug',ok:true,why:'If anything is still trapped, the joint seeps under the remaining nuts instead of launching the bonnet.'},
  {t:'Remove all the nuts, then pry the bonnet up',why:'A blocked drain or passing block can leave pressure trapped. With every nut off, it can lift the bonnet.'},
  {t:'Heat the nuts to loosen them faster',why:'Heat on a valve that may hold process fluid is a hot-work job, and it can damage the gasket faces.'}],
  go:()=>{S.liftT=1;},wait:()=>S.lift<0.98,waitT:'Lifting…',rec:'Bonnet joint broken evenly with two nuts engaged; actuator and bonnet lifted out.'},
{t:'Read the trim',ctx:()=>S.cond==='wire'?'The old plug and seat both have fine, sharp grooves cut straight across the seat line.':'The plug contour and the body just above the seat, on the outlet side, are pitted and rough, like cinder, with the seat line itself still fairly sharp.',opts:()=>[
  {t:'Wire drawing: leakage across a seat that wasn\'t closing tight. Replace plug and seat ring, and check the actuator\'s seat load at setup',ok:S.cond==='wire',why:S.cond==='wire'?'Sharp grooves across the seat line are fluid cutting through a small gap at high speed. New matched trim, and make sure the actuator can seat it.':'Look again: the damage is rough pitting downstream of the seat, not grooves across it.'},
  {t:'Cavitation: replace plug and seat ring, and tell the engineer the service may need anti-cavitation trim',ok:S.cond==='cav',why:S.cond==='cav'?'Pitting downstream of the seat is bubbles collapsing on the metal. Same trim will fail the same way: the sizing should be reviewed.':'Look again: these are sharp grooves across the seat line, not pitting downstream of it.'},
  {t:'Lap the plug into the old seat with grinding compound and refit them',why:'Lapping can clean up light marks, not deep grooves or pitting. It removes the contour and still leaks.'},
  {t:'Replace only the plug: the seat looks usable',why:'A new plug on a damaged seat still leaks. Plug and seat ring are replaced as a matched pair.'}],
  rec:()=>S.cond==='wire'?'Found: wire drawing across plug and seat line (passing when closed). Plug and seat ring to be replaced; seat load to be checked.':'Found: cavitation pitting on plug contour and body downstream of the seat. Plug and seat ring to be replaced; engineer notified to review trim selection.'},
{t:'Fit the new seat ring',ctx:'The old seat ring is out and the body threads and gasket face are cleaned.',opts:[
  {t:'New seat ring gasket, a light coat of the specified anti-seize on the threads, screw it in square and tighten to the manual torque with the seat ring tool',ok:true,why:'An even, correct torque seals the ring to the body so flow can\'t bypass under it.'},
  {t:'Reuse the old seat gasket: it looks fine',why:'Once crushed, it doesn\'t seal again: flow leaks under the ring and erodes the body.'},
  {t:'Tighten with a punch and hammer on the ring\'s lugs',why:'Uneven, unknown torque and burred lugs; the ring can sit out of square.'}],
  go:()=>{S.trimNew=true;coDue=true;},rec:'New seat ring fitted on a new gasket, torqued to the manual.'},
{t:'Close the body',ctx:'The new plug is on the stem and the bonnet is lowered back over the studs.',opts:[
  {t:'New spiral-wound bonnet gasket; lower the bonnet square with the plug guided into the seat; nuts in a star pattern in three passes to torque',ok:true,why:'An even load around the joint seats the gasket evenly, and the plug lands centered on the seat.'},
  {t:'Reuse the old bonnet gasket: it\'s only a few months old',why:'Spiral-wound gaskets don\'t spring back after being compressed. It will leak.'},
  {t:'Tighten the nuts one at a time, all the way, going round',why:'The first nuts pull the bonnet over: the joint leaks and the plug can bind in the guide.'}],
  go:()=>{S.gkNew=true;S.liftT=0;},wait:()=>S.lift>0.02,waitT:'Lowering…',rec:'New spiral-wound bonnet gasket; bonnet nuts tightened in a star pattern, three passes to torque.'},
{t:'Remove the old packing',ctx:'The follower is off. The old packing is hard and glazed. (On many valves it is easier to push it out from below while the bonnet is off, before the body is closed.)',opts:[
  {t:'Use a packing extractor, keeping off the stem, then check the stem with a fingernail and look at the bore',ok:true,why:'The packing seals on the stem and bore surfaces: any scratch is a leak path. This stem is smooth.'},
  {t:'Dig it out with a screwdriver',why:'The screwdriver scratches the stem and bore, and new packing leaks along the scratches.'},
  {t:'Leave the old rings in and add new rings on top',why:'Old hard rings don\'t seal and the new ones can\'t be loaded properly.'}],
  go:()=>{S.packOut=true;},rec:'Old packing removed with an extractor; stem and bore inspected: smooth.'},
{t:'Fit the new packing',ctx:'The new set is a PTFE V-ring set: male adapter, three V-rings, female adapter, plus a spacer.',opts:[
  {t:'In order, with the open side of the Vs facing down toward the process pressure',ok:true,why:'Pressure from below spreads the V lips against the stem and bore.'},
  {t:'With the Vs facing up toward the follower',why:'Pressure folds the lips away from the stem: it leaks as pressure rises.'},
  {t:'Alternate the Vs up and down so it seals both ways',why:'That\'s not how a chevron set works: each pair fights the other.'}],
  go:()=>{S.packNew=true;S.packOut=false;},rec:'New PTFE V-ring set fitted, open side toward pressure.'},
{t:'Tighten the packing',ctx:'The follower and live-loaded gland nuts are on.',opts:[
  {t:'Tighten the gland nuts evenly to the torque in the manual, stroke the valve a few times, then re-check the torque',ok:true,why:'The set consolidates as it strokes. The right load seals without adding friction.'},
  {t:'Crank them down hard so it never leaks again',why:'High friction: the valve sticks and jumps, the positioner hunts, and the stem wears.'},
  {t:'Leave them finger tight and adjust later if it leaks',why:'Low load lets it leak from the start. Leaking packing erodes the stem.'}],
  go:()=>{S.gland=true;S.pk=false;},rec:'Gland nuts torqued evenly to the manual; re-checked after strokes.'},
{t:'Set up the actuator',ctx:'The actuator is back on the yoke. Air is still locked off.',opts:[
  {t:'With the plug on the seat, set the stem connector at the travel the manual gives, then with air: stroke 0–100 % and back, check travel and seating, run the positioner calibration',ok:true,why:'The stem length sets the seat load. The stroke test proves full travel and low friction.'},
  {t:'Couple the stems wherever they meet and put it in service',why:'Too short and the actuator bottoms before the plug seats (it passes, the cause of wire drawing); too long and the plug seats early, so the valve never reaches full open.'},
  {t:'Skip the positioner: it remembers the old calibration',why:'New trim and packing change the travel and friction. The old calibration no longer fits.'}],
  go:()=>{S.air=true;S.set=true;S.stroke=[];S.sweep={t:0};},wait:()=>!!S.sweep,waitT:'Stroke test…',rec:()=>'Stem connector set at seated travel; stroke 0–100–0 %: full travel '+(0.75).toFixed(2)+' in, deadband about 0.5 %; positioner auto-calibrated.'},
{t:'Return to service',ctx:'The valve is stroked and calibrated, still isolated. The operator is on the radio.',opts:[
  {t:'Leak-check the bonnet joint and packing as you crack one block valve slowly, then open both; the operator puts TV-210 in control and closes the bypass',ok:true,why:'Pressure comes on slowly so any leak shows at low pressure, and control moves back from the bypass smoothly.'},
  {t:'Open both blocks fully together, then tell the operator',why:'A sudden pressure hit on a fresh joint, and two paths in parallel with nobody controlling the split.'},
  {t:'Close the bypass first, then open the blocks',why:'Flow stops between the two steps: the exchanger loses cooling.'}],
  go:()=>{S.blk=false;S.byp=false;S.leak=false;S.travT=0.5;},rec:'Blocks opened slowly; no leaks at bonnet or packing. Operator in control on TV-210, bypass closed.'},
{t:'Close out',ctx:'',opts:[
  {t:'Record the trim found and replaced, parts and serials, torques, packing type, stroke test, and the engineer\'s note',ok:true,why:'Repeated wire drawing or cavitation shows up in the history only if it\'s written down.'},
  {t:'"Trim and packing replaced."',why:'No evidence of what failed, why, or how it was set up.'}],
  rec:'Work order closed with findings, parts, torques and stroke test.'}
]);
function onStep(){coDue=true;}
// ---------- sim ----------
function step(dt){S.ph+=dt;const d=S.liftT-S.lift;if(Math.abs(d)>0.001){coDue=true;}if(Math.abs(d)>0.001)S.lift+=Math.sign(d)*Math.min(Math.abs(d),dt*0.45);
  const tT=S.sweep?null:S.travT;
  if(S.sweep){S.sweep.t+=dt;const u=S.sweep.t/6,sig=u<0.5?u*2*100:(1-u)*2*100;const db=0.5;S.travT=Math.max(0,Math.min(1,(sig+(u<0.5?-db:db))/100));if(S.sweep.t%0.25<dt)S.stroke.push([sig,S.travT*100,u<0.5]);if(u>=1){S.sweep=null;S.travT=0.5;}}
  const dv=S.travT-S.trav;S.trav+=Math.sign(dv)*Math.min(Math.abs(dv),dt*(S.sweep?1:0.6));
  const pt=S.blk?0:120;S.P+=(pt-S.P)*Math.min(1,dt*1.5);}
// ---------- drawing ----------
const sec=(pts,at)=>polyS(pts.map(([x,z])=>[x,0,z+Z0]),at);
const hat=pts=>cutS(pts.map(([x,z])=>[x,0,z+Z0]));
const DK='#262D34',FL='#3E86C9';
function body(){let g='';
  g+=polyS(xH(-9,-8,3,Z0),`fill="#8E99A4" ${ES}`)+polyS(xH(-8,-4,2,Z0),`fill="#A3ADB7" ${ES}`)+polyS(xH(-4,4,3.6,Z0),`fill="#A3ADB7" ${ES}`)+polyS(xH(4,8,2,Z0),`fill="#A3ADB7" ${ES}`)+polyS(xH(8,9,3,Z0),`fill="#8E99A4" ${ES}`)+polyS(zH(0,2.4,Z0+3.4,Z0+5),`fill="#A3ADB7" ${ES}`);
  g+=hat([[-9,-3],[-8,-3],[-8,-2],[-4,-2],[-4,-3.6],[4,-3.6],[4,-2],[8,-2],[8,-3],[9,-3],[9,3],[8,3],[8,2],[4,2],[4,3.4],[2.4,3.4],[2.4,5],[-2.4,5],[-2.4,3.4],[-4,3.4],[-4,2],[-8,2],[-8,3],[-9,3]]);
  const w=S.blk?'#2A3036':DK;
  g+=sec([[-9,-1.4],[-9,1.4],[-2.6,1.4],[-2.6,-1.0],[1.8,-1.0],[1.8,-2.8],[-3.2,-2.8],[-3.2,-1.4]],`fill="${w}"`);
  g+=sec([[-1.8,-0.4],[2.6,-0.4],[2.6,-1.4],[9,-1.4],[9,1.4],[2.6,1.4],[2.6,3.0],[1.6,3.0],[1.6,5],[-1.6,5],[-1.6,3.0],[-1.8,3.0]],`fill="${w}"`)+sec([[-1.0,-1.05],[1.0,-1.05],[1.0,-0.35],[-1.0,-0.35]],`fill="${w}"`);
  if(S.cond==='cav'&&!S.trimNew)for(let k=0;k<14;k++){const x=2.8+((k*37)%30)/10,z=-1.35+((k*13)%14)/40;g+=sec([[x,z],[x+0.12,z],[x+0.12,z+0.1],[x,z+0.1]],`fill="#C8566F"`);}
  if(!S.blk){const ph=S.ph*12;g+=flow([[-9,0,Z0],[-2.9,0,Z0],[-2.9,0,Z0-1.9],[0,0,Z0-1.9],[0,0,Z0+0.2],[2.6,0,Z0+0.6],[9,0,Z0]],FL,1.2,ph);}
  return part(1,g);}
function seat(){const c=S.trimNew?'#E2C25A':'#8C7D6A';let s=sec([[-1.55,-1.05],[-1.0,-1.05],[-1.0,-0.35],[-1.55,-0.35]],`fill="${c}" ${ES}`)+sec([[1.0,-1.05],[1.55,-1.05],[1.55,-0.35],[1.0,-0.35]],`fill="${c}" ${ES}`);
  if(S.cond==='wire'&&!S.trimNew)s+=[-1.3,1.25].map(x=>`<path d="${path3([[x,0,Z0-0.35],[x+0.1,0,Z0-0.75]])}" stroke="#2A3036" stroke-width=".5"/>`).join('');return part(2,s);}
function trim(dz){const c=S.trimNew?'#E2C25A':'#8C7D6A',tz=S.trav*0.9;let g='';const z=dz+tz;
  let pl=sec([[-1.25,0.9],[1.25,0.9],[1.25,-0.1],[0.95,-0.45],[0.5,-0.8],[-0.5,-0.8],[-0.95,-0.45],[-1.25,-0.1]].map(([x,zz])=>[x,zz+z]),`fill="${c}" ${ES}`);
  if(!S.trimNew&&S.cond==='wire')pl+=[-1.1,-0.6,0.7,1.05].map(x=>`<path d="${path3([[x,0,Z0+z-0.2],[x*0.8,0,Z0+z-0.55]])}" stroke="#2A3036" stroke-width=".45"/>`).join('');
  if(!S.trimNew&&S.cond==='cav')for(let k=0;k<8;k++)pl+=sec([[-0.8+k*0.22,-0.55+z+(k%3)*0.12],[-0.7+k*0.22,-0.55+z+(k%3)*0.12],[-0.7+k*0.22,-0.45+z+(k%3)*0.12],[-0.8+k*0.22,-0.45+z+(k%3)*0.12]],`fill="#C8566F"`);
  g+=part(3,pl);
  g+=part(4,polyS(zCyl(0,0,0.32,Z0+0.9+z,Z0+12+dz+(S.conn?tz:0)),`fill="#C8D0D7" ${ES}`));
  return g;}
function bonnet(dz){let g='';const Zb=Z0+dz;
  g+=polyS(zH(0,3.2,Zb+5,Zb+5.8),`fill="#8E99A4" ${ES}`)+polyS(zH(0,2.2,Zb+5.8,Zb+9),`fill="#A3ADB7" ${ES}`);
  g+=cutS([[-3.2,0,Zb+5.1],[-0.45,0,Zb+5.1],[-0.45,0,Zb+5.8],[-0.7,0,Zb+5.8],[-0.7,0,Zb+9],[-2.2,0,Zb+9],[-2.2,0,Zb+5.8],[-3.2,0,Zb+5.8]])+cutS([[0.45,0,Zb+5.1],[3.2,0,Zb+5.1],[3.2,0,Zb+5.8],[2.2,0,Zb+5.8],[2.2,0,Zb+9],[0.7,0,Zb+9],[0.7,0,Zb+5.8],[0.45,0,Zb+5.8]]);
  g+=polyS([[-0.7,0,Zb+5.8],[0.7,0,Zb+5.8],[0.7,0,Zb+6.8],[-0.7,0,Zb+6.8]],`fill="${DK}"`);
  return part(5,g);}
function packing(dz){const Zb=Z0+dz;if(S.packOut)return part(7,'');let s='';const c=S.packNew?'#F2F0EA':'#B9AE95';
  for(let k=0;k<5;k++){const z0=Zb+6.85+k*0.32;[-1,1].forEach(sd=>{const xa=sd*0.34,xb=sd*0.68;const v=S.packNew&&k>0&&k<4;s+=polyS(v?[[xa,0,z0+0.05],[xb,0,z0+0.05],[xb,0,z0+0.3],[(xa+xb)/2,0,z0+0.14],[xa,0,z0+0.3]]:[[xa,0,z0+0.03],[xb,0,z0+0.03],[xb,0,z0+0.3],[xa,0,z0+0.3]],`fill="${c}" stroke="#2a2f35" stroke-width=".3"`);});}
  return part(7,s);}
function gland(dz){const Zb=Z0+dz,z1=Zb+8.45;let s=polyS(zH(0,1.6,z1+0.95,z1+1.35),`fill="#7E8893" ${ES}`)+cutS([[-1.6,0,z1+0.95],[-0.36,0,z1+0.95],[-0.36,0,z1],[-0.66,0,z1],[-0.66,0,z1+0.95]].concat([[-0.66,0,z1+0.95]]))
  +cutS([[-1.6,0,z1+0.95],[1.6,0,z1+0.95],[1.6,0,z1+1.35],[-1.6,0,z1+1.35]])+cutS([[-0.66,0,z1],[-0.36,0,z1],[-0.36,0,z1+0.95],[-0.66,0,z1+0.95]])+cutS([[0.36,0,z1],[0.66,0,z1],[0.66,0,z1+0.95],[0.36,0,z1+0.95]]);
  [-1.25,1.25].forEach(x=>{s+=polyS(zCyl(x,-0.01,0.16,Zb+8.6,z1+2.1),`fill="#5B6670" ${ES}`)+boxS(x-0.32,x+0.32,-0.32,0.32,z1+1.35,z1+1.8,S.gland?['#5FBF85','#24804A','#2F9E5B']:['#8E99A4','#5B6670','#6E7F90']);});
  return part(8,s);}
function actuator(dz){const Za=Z0+dz;let g='';
  g+=boxS(-2.1,-1.5,-0.4,0.4,Za+9.8,Za+14,['#8E99A4','#5B6670','#6E7F90'])+boxS(1.5,2.1,-0.4,0.4,Za+9.8,Za+14,['#8E99A4','#5B6670','#6E7F90']);
  g+=part(9,boxS(-0.6,0.6,-0.6,0.6,Za+11.6+S.trav*0.9,Za+12.4+S.trav*0.9,S.conn?['#7E8893','#3A4048','#5B6670']:['#C8362A','#8B2219','#A82A20']));
  g+=part(10,polyS(zCyl(0,0,0.32,Za+12.4,Za+14),`fill="#C8D0D7" ${ES}`)+polyS(zCyl(0,0,4,Za+14,Za+16.6),`fill="#3D6A99" ${ES}`)+polyS(zEnd(0,0,Za+16.6,4),`fill="#5A86B8" ${ES}`)+polyS(zEnd(0,0,Za+15.3,4.25),`fill="none" stroke="#2A4D73" stroke-width=".8"`)+(S.air?'':polyS([[-0.5,-4,Za+15],[0.5,-4,Za+15],[0.5,-4,Za+16],[-0.5,-4,Za+16]],`fill="#C8362A" ${ES}`))+tYp(1.2,0,Za+13.2,Math.round(S.trav*100)+'%',0.7,'currentColor','start'));
  return g;}
function draw(){let g='';
  g+=polyS([[-10,-6,0],[10,-6,0],[10,6,0],[-10,6,0]],`fill="currentColor" opacity=".05"`);
  g+=body();g+=seat();
  const dz=L();
  g+=bonnet(dz)+part(6,sec([[-3.2,5.0],[-2.4,5.0],[-2.4,5.12],[-3.2,5.12]],`fill="${S.gkNew?'#3E86C9':'#7E8893'}"`)+sec([[2.4,5.0],[3.2,5.0],[3.2,5.12],[2.4,5.12]],`fill="${S.gkNew?'#3E86C9':'#7E8893'}"`))+packing(dz)+trim(dz)+gland(dz)+actuator(dz);
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 280 370':'0 0 560 190');const ox=nar?-290:0,oy=nar?180:0;
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="10" fill="currentColor"><text x="10" y="16" font-weight="700">Stroke test: travel vs signal</text>`;
  const x0=40,x1=260,y0=28,y1=158,X=v=>x0+v/100*(x1-x0),Y=v=>y1-v/100*(y1-y0);
  g+=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="currentColor" opacity=".04"/><line x1="${X(0)}" y1="${Y(0)}" x2="${X(100)}" y2="${Y(100)}" stroke="currentColor" opacity=".25" stroke-dasharray="3 3"/>`;
  [0,50,100].forEach(v=>g+=`<text x="${x0-4}" y="${Y(v)+3}" text-anchor="end" font-size="8" opacity=".6">${v}</text><text x="${X(v)}" y="${y1+12}" text-anchor="middle" font-size="8" opacity=".6">${v}</text>`);
  g+=`<text x="${(x0+x1)/2}" y="${y1+24}" text-anchor="middle" font-size="9" opacity=".7">signal %</text><text x="12" y="${(y0+y1)/2}" font-size="9" opacity=".7" transform="rotate(-90 12 ${(y0+y1)/2})" text-anchor="middle">travel %</text>`;
  const up=S.stroke.filter(p=>p[2]),dn=S.stroke.filter(p=>!p[2]);
  [[up,'#3E86C9'],[dn,'#E08A2A']].forEach(([a,c])=>{if(a.length>1)g+=`<path d="${a.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="2"/>`;});
  if(!S.stroke.length)g+=`<text x="${(x0+x1)/2}" y="${(y0+y1)/2}" text-anchor="middle" opacity=".5">runs at setup</text>`;
  g+=`<g transform="translate(${ox},${oy})"><text x="300" y="16" font-weight="700">Status</text>`;
  [['Block valves',S.blk?'closed, locked':'open',S.blk],['Bypass',S.byp?'in use':'closed',S.byp],['Actuator air',S.air?'on':'locked off',!S.air],['Body',S.P<1?'0 psig':Math.round(S.P)+' psig',S.P<1],['Trim',S.trimNew?'new':S.cond==='wire'?'wire-drawn':'cavitated',S.trimNew],['Bonnet gasket',S.gkNew?'new':'old',S.gkNew],['Packing',S.packNew?(S.gland?'new, torqued':'new'):S.packOut?'out':'old, weeping',S.packNew&&S.gland]].forEach(([l,v,ok],i)=>{const y=38+i*21;
    g+=`<text x="300" y="${y}">${l}</text><rect x="420" y="${y-13}" width="130" height="18" rx="3" fill="${ok?'#2F9E5B':'currentColor'}" opacity="${ok?.2:.07}"/><text x="485" y="${y}" text-anchor="middle">${v}</text>`;});
  $('chart').innerHTML=g+'</g></g>';}
function ui(){$('roStep').textContent=PR.done?'Done':(PR.i+1)+' / '+PR.steps.length;$('roMis').textContent=PR.mist;$('roP').textContent=Math.round(S.P)+' psig';$('roT').textContent=Math.round(S.trav*100)+' %';procWait();
  const n=[];let cls='ok';if(PR.done)n.push('Done. Start over: the trim damage changes each run.');else if(S.sweep)n.push('Stroking 0 → 100 → 0 %…');else n.push(PR.ok?'Read the result, then go to the next step.':'Choose what you would do next.');
  if(PR.mist>0&&!PR.done){cls='warn';n.push(`${PR.mist} mistake${PR.mist>1?'s':''} so far.`);}setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(3,false);
})();
