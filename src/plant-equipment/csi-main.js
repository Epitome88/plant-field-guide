const G=3.3;
//@COMMON
//@PROC
initSvg(null);
CO={L:-74,R:76,top:-66,bot:32,gap:11};
const ZA=6,CX=-1.4,VX=0.8,IX=3.4;
const S={cx:12,vx:15,ix:18,cxT:12,vxT:15,ixT:18,dial:false,rot:0,bent:false,run:0,clips:true,screws:false,nuts:false,flush:false,full:false,clr:null,lube:false,spare:false};
PARTS=[
{n:1,name:'Pump shaft',c:'#A3ADB7',a:()=>[-4.5,0,ZA+1],does:'Carries the impeller; the seal sleeve rides on it.',fails:'Bent shaft, worn sleeve area, burrs on keyways and threads that cut O-rings.',tip:'Tape keyways and threads before sliding the seal over them.',spec:'Runout ≤ 0.002 in TIR at the seal.'},
{n:2,name:'Bearing frame',c:'#3D6A99',a:()=>[-10,-3,9],does:'Holds the bearings that locate the shaft radially and axially.',fails:'Worn bearings show as radial play and endplay, which the seal sees as movement.',tip:'Check endplay before blaming the seal.',spec:'Endplay ≤ 0.003 in.'},
{n:3,name:'Sleeve and drive collar',c:'#B9C1C9',a:()=>[S.cx+0.45,0,ZA+1.55],does:'The sleeve carries the rotating face. Set screws in the collar lock it to the shaft so it turns and stays at length.',fails:'Locked before the impeller is set; set screws not tightened evenly.',tip:'Tighten set screws evenly to the torque on the seal drawing.',spec:'Set screws: cup point, to torque.'},
{n:4,name:'Setting clips',c:'#F2C230',a:()=>[S.cx+1.2,1.6,ZA+1.2],does:'Hold the sleeve to the gland at the factory working length during installation.',fails:'Removed too early (length lost) or left in (they grind or shear).',tip:'Bolt them back on the gland for storage until the next removal.',spec:'3 clips.'},
{n:5,name:'Gland plate and flush port',c:'#C8D0D7',a:()=>[S.cx+1.85,0,ZA+2.4],does:'Carries the stationary face and bolts to the seal chamber. Ports for flush, vent and drain.',fails:'Cocked by uneven nut tightening; flush piped to the wrong port.',tip:'Port marked F (flush) at the top for Plan 11.',spec:'—'},
{n:6,name:'Seal chamber cover',c:'#8E99A4',a:()=>[S.vx+2.3,-3,ZA+4],does:'Back plate of the casing; its bore is the seal chamber.',fails:'Face out of square or bore off center to the shaft.',tip:'Sweep the face and bore with the dial before fitting the seal.',spec:'Face ≤ 0.003 in TIR.'},
{n:7,name:'Impeller',c:'#C9A227',a:()=>[S.ix+0.5,0,ZA+3.6],does:'Open impeller: its front clearance to the casing sets efficiency.',fails:'Too tight rubs; too open recirculates and loses head.',tip:'Set clearance before locking the seal.',spec:'Front clearance 0.015 in.'},
{n:8,name:'Dial indicator',c:'#E2C25A',a:()=>[6.5,3.2,ZA+3],does:'Measures runout as the shaft turns, and endplay as it is pushed and pulled.',fails:'Loose magnetic base or arm gives false readings.',tip:'Zero it, turn the shaft slowly by hand, read the swing (TIR).',spec:'0.0005 in divisions.'},
{n:9,name:'Plan 11 flush line and orifice',c:'#3E86C9',a:()=>[S.cx+2,0,ZA+6],does:'Carries pumped fluid from discharge through an orifice to the seal chamber to cool the faces.',fails:'Orifice plugged; piped to the drain port; valve left shut.',tip:'Feel the line: it should be warm all the way along.',spec:'Orifice about 1/8 in.'},
{n:10,name:'Gland studs and nuts',c:'#5B6670',a:()=>[S.cx+2.2,1.9,ZA+1.9],does:'Pull the gland square against the seal chamber.',fails:'One nut run down first cocks the gland.',tip:'Snug all four, then tighten across in two or three passes.',spec:'—'}
];
wireUI();legend();
function onReset(){Object.assign(S,{cx:12,vx:15,ix:18,cxT:12,vxT:15,ixT:18,dial:false,rot:0,bent:Math.random()<0.3,dialOff:false,run:0,clips:true,screws:false,nuts:false,flush:false,full:false,clr:null,lube:false,spare:false});coDue=true;}
window.__sj=b=>{procReset();S.bent=b;};
const TIR=()=>S.bent&&!S.spare?0.0065:0.0012;
const PROC_DONE='Couple the pump, align it (page 09), remove the locks with the permit holder and start it with the discharge valve cracked. Watch the gland: a new seal may weep a few drops while the faces bed in, then should be dry. Check the flush line is warm all along.';
procInit([
{t:'Before the seal goes on',ctx:'The old seal, impeller and seal chamber cover are off P-210\'s back pull-out and the shaft is clean. What do you check before fitting the new cartridge?',opts:[
  {t:'Shaft runout at the seal area and axial endplay with a dial indicator, plus burrs on keyways and threads',ok:true,why:'A seal can only be as good as the shaft it runs on. The dial is on; turn the shaft and read the swing.'},
  {t:'Nothing: a cartridge seal is self-aligning',why:'Cartridges center themselves on the shaft but can\'t fix a bent shaft or worn bearings: the faces open and close every turn.'},
  {t:'Only that the part number on the box matches the old seal',why:'Do that too, but it says nothing about the shaft the seal will run on.'}],
  go:()=>{S.dial=true;},rec:'Dial indicator set on the shaft at the seal area.'},
{t:'Read the dial',ctx:()=>`Turning the shaft by hand, the dial swings ${TIR().toFixed(4)} in total (TIR). Endplay pushing and pulling: 0.0020 in. The limits are 0.002 in runout and 0.003 in endplay.`,opts:()=>[
  {t:'Both within limits: carry on',ok:!S.bent,why:S.bent?'':'0.0012 in runout and 0.0020 in endplay are inside 0.002 and 0.003.'},
  {t:'Runout is too high: replace or straighten the shaft before fitting the seal',ok:S.bent,why:S.bent?'0.0065 in is over three times the limit. A spare shaft is fitted to the frame and reads 0.0010 in.':''},
  {t:'Runout is high, but a new seal will cope: carry on',why:'A seal on a bent shaft opens and closes its faces every revolution. It will leak in weeks.'}].map(o=>o.ok?o:Object.assign(o,{why:o.why||(S.bent?`Look again: the swing is ${TIR().toFixed(4)} in against a 0.002 in limit.`:'Look again: 0.0012 in runout and 0.0020 in endplay are both inside the limits.')})),
  go:()=>{if(S.bent){S.spare=true;}S.dialOff=true;},rec:()=>S.spare?'Runout 0.0065 in TIR: shaft bent. Spare shaft fitted: runout 0.0010 in TIR, endplay 0.0020 in.':'Runout 0.0012 in TIR, endplay 0.0020 in: within limits.'},
{t:'Lubricate the O-rings',ctx:'The seal drawing lists EPDM O-rings (hot water service). The sleeve O-ring has to slide along the shaft.',opts:[
  {t:'A light film of the lubricant supplied with the seal',ok:true,why:'It\'s compatible with EPDM and lets the O-ring slide without rolling or cutting.'},
  {t:'Petroleum grease from the shop',why:'Mineral oil and grease swell EPDM and make it soft. The seal hangs up and leaks.'},
  {t:'Nothing: install them dry',why:'A dry O-ring rolls and can cut on the keyway edge as the sleeve slides on.'},
  {t:'Anti-seize compound so it comes off easily next time',why:'Anti-seize is not an O-ring lubricant: it gets into the faces and can attack the elastomer.'}],
  go:()=>{S.lube=true;},rec:'Sleeve O-ring lubricated with the supplied, EPDM-compatible lubricant.'},
{t:'Slide the cartridge on',ctx:'The keyway and impeller thread are taped over.',opts:[
  {t:'Slide it on in one piece with the setting clips still fitted, pushing on the gland, not the faces',ok:true,why:'The clips hold the sleeve at its working length until the collar is locked.'},
  {t:'Remove the setting clips first so it slides on more easily',why:'Without the clips the faces can separate and the springs unload, letting dirt in and losing the factory length.'},
  {t:'Take the cartridge apart and fit the parts one by one',why:'That throws away the reason for a cartridge: the factory-set, tested assembly.'}],
  go:()=>{S.cxT=CX;},wait:()=>Math.abs(S.cx-CX)>0.05,waitT:'Sliding on…',rec:'Cartridge seal slid on as an assembly with setting clips fitted.'},
{t:'Fit the cover and the gland',ctx:'The seal chamber cover goes on, then the gland comes up to the cover face on its four studs.',opts:[
  {t:'Snug all four gland nuts, then tighten them evenly across in two or three passes',ok:true,why:'The gland pulls up square, so the stationary face is square to the shaft.'},
  {t:'Run one nut fully down, then the next, around the gland',why:'The first nut pulls the gland over. The stationary face ends up out of square and the seal leaks.'},
  {t:'Leave the nuts finger tight and finish them after start-up',why:'The gland is the pressure boundary: finger-tight nuts leak and let the stationary face move.'}],
  go:()=>{S.vx=10;S.vxT=VX;S.nuts=true;},wait:()=>Math.abs(S.vx-VX)>0.05,waitT:'Fitting the cover…',rec:'Seal chamber cover fitted; gland nuts tightened evenly across.'},
{t:'Impeller first, or seal first?',ctx:'The impeller is threaded on. The seal collar\'s set screws are still loose.',opts:[
  {t:'Set the impeller clearance first, then lock the seal collar',ok:true,why:'Adjusting the impeller moves the shaft axially. Lock the collar after that, so the faces stay at their set length.'},
  {t:'Lock the seal collar now so nothing moves, then set the impeller',why:'When the impeller adjustment moves the shaft, the locked sleeve goes with it and crushes or opens the faces.'}],
  go:()=>{S.ix=11;S.ixT=IX;},wait:()=>Math.abs(S.ix-IX)>0.05,waitT:'Fitting the impeller…',rec:'Impeller fitted; clearance to be set before locking the seal.'},
{t:'Set the impeller clearance',ctx:'The back pull-out is bolted into the casing on a new gasket. The manual gives the open impeller\'s front clearance as 0.015 in ±0.003 in. You set it with the bearing housing adjusting bolts and a feeler gauge.',
  num:{label:'Clearance',unit:'in',good:0.015,check:v=>{if(v>=0.012&&v<=0.018)return [true,`${v} in is inside 0.012–0.018 in. Jam nuts locked.`];
    return v<0.012?[false,`${v} in is too tight: the impeller can rub the casing as things grow with temperature.`]:[false,`${v} in is too open: fluid slips back across the vanes, losing head and efficiency.`];}},
  go:()=>{S.clr=+$('pIn').value;},rec:()=>`Impeller front clearance set to ${S.clr} in, jam nuts locked.`},
{t:'Lock the seal',ctx:'Now the shaft is in its final axial position.',opts:[
  {t:'Tighten the collar set screws evenly to the torque on the seal drawing',ok:true,why:'The sleeve is locked to the shaft at its working length.'},
  {t:'Tighten one set screw hard, then the rest',why:'One hard screw pushes the sleeve off center. Tighten them evenly.'},
  {t:'Leave them loose: the clips hold it',why:'The clips are for installation only. They come off next, and then nothing would drive the sleeve.'}],
  go:()=>{S.screws=true;},rec:'Drive collar set screws tightened evenly to drawing torque.'},
{t:'The setting clips',ctx:'The collar is locked.',opts:[
  {t:'Remove the clips and bolt them on the gland for the next removal',ok:true,why:'The faces are now free to run. The clips go back on before the seal is ever pulled.'},
  {t:'Leave them in as extra support',why:'They tie the rotating sleeve to the stationary gland: on start-up they grind or shear off.'},
  {t:'Remove them and throw them away',why:'Without them the seal can\'t be removed at its set length for rebuild.'}],
  go:()=>{S.clips=false;},rec:'Setting clips removed and stored on the gland.'},
{t:'Connect the flush',ctx:'The seal drawing shows API Plan 11. The gland has ports marked F (top), Q and D (bottom).',opts:[
  {t:'Pipe from the pump discharge through the orifice to port F at the top',ok:true,why:'Discharge fluid flows through the chamber over the faces and back to the impeller, carrying the heat away.'},
  {t:'Plug the ports: clean water doesn\'t need a flush',why:'Without flow the faces heat the trapped water until it flashes. The faces run dry.'},
  {t:'Pipe it into port D at the bottom',why:'D is the drain port. Flush into the wrong port can miss the faces and trap air at the top.'}],
  go:()=>{S.flush=true;coDue=true;},rec:'Plan 11 flush piped from discharge through the orifice to gland port F.'},
{t:'Before the first start',ctx:'The pump is coupled and aligned. Operations want to check rotation.',opts:[
  {t:'Fill the casing and seal chamber, vent at the gland and casing, check rotation with the coupling out',ok:true,why:'The faces never see a dry start, and rotation is checked on the motor alone.'},
  {t:'Bump the motor to check rotation, then fill',why:'A few dry seconds is enough to heat-check or crack the faces.'},
  {t:'Start it and vent the seal once it\'s running',why:'Air trapped at the top of the chamber leaves the faces dry until it clears.'}],
  go:()=>{S.full=true;},rec:'Casing and seal chamber filled and vented; rotation checked uncoupled.'},
{t:'Close out',ctx:'It started clean: no visible leakage, gland warm to the touch, flush line warm all along.',opts:[
  {t:'Record runout, endplay, impeller clearance, seal model and serial, flush plan and start-up leakage and temperature',ok:true,why:'The as-left numbers make the next failure analysis possible.'},
  {t:'"Replaced seal."',why:'That tells the next person nothing about the shaft, the clearance or the start-up.'}],
  rec:'Start-up: no visible leakage, gland warm, flush flowing.'}
]);
function onStep(){coDue=true;}
// ---------- sim ----------
function step(dt){const mv=(k,t)=>{const d=S[t]-S[k];if(Math.abs(d)>0.01)S[k]+=Math.sign(d)*Math.min(Math.abs(d),dt*6);};mv('cx','cxT');mv('vx','vxT');mv('ix','ixT');if(S.dial&&!S.screws)S.rot+=dt*0.5;}
// ---------- drawing ----------
const R=1.0;
function shaft(xa,xb){let g='';[[-6.5,9,R],[9,9.9,0.65]].forEach(([s0,s1,r],i)=>{const a=Math.max(s0,xa),b=Math.min(s1,xb);if(a>=b)return;
  g+=polyS(xCyl(a,b,0,ZA,r),`fill="#A3ADB7" ${ES}`);if(i===0&&a<8&&b>6)g+=polyS([[Math.max(a,6),-0.2,ZA+0.98],[Math.min(b,8.6),-0.2,ZA+0.98],[Math.min(b,8.6),0.2,ZA+0.98],[Math.max(a,6),0.2,ZA+0.98]],`fill="${S.cx<11&&S.cx>-1?'#E2C25A':'#3A4048'}"`);
  if(b===s1)g+=polyS(xEnd(b,0,ZA,r),`fill="#C8D0D7" ${ES}`);});return part(1,g);}
function seal(x0){let g='';const ys=S.full?'#6E9BC9':'#2A3036';
  g+=part(3,polyS(xCyl(x0,x0+0.9,0,ZA,1.55),`fill="#B9C1C9" ${ES}`)+polyS(xEnd(x0+0.9,0,ZA,1.55),`fill="#D3D9DF" ${ES}`)+[-0.7,0.7].map(y=>polyS(zEnd(x0+0.45,y,ZA+1.38,0.17),`fill="${S.screws?'#2F9E5B':'#2A3036'}"`)).join('')+polyS(xCyl(x0+0.9,x0+1.5,0,ZA,1.2),`fill="#C8D0D7" ${ES}`));
  if(S.clips)g+=part(4,[90,210,330].map(d=>{const a=d*D,cy=Math.cos(a),cz=Math.sin(a);return boxS(x0+0.85,x0+1.55,1.7*cy-0.28,1.7*cy+0.28,ZA+1.7*cz-0.35,ZA+1.7*cz+0.35,['#F2C230','#B08D1C','#C9A227']);}).join(''));
  g+=part(5,boxS(x0+1.5,x0+2.2,-2.4,2.4,ZA-2.4,ZA+2.4,['#C8D0D7','#A3ADB7','#B9C1C9'])+[[-1.9,-1.9],[1.9,-1.9],[1.9,1.9],[-1.9,1.9]].map(([y,z])=>polyS(xEnd(x0+2.2,y,ZA+z,0.28),`fill="#3A4048"`)).join('')+polyS(zCyl(x0+1.85,0,0.32,ZA+2.4,ZA+3.1),`fill="#B9C1C9" ${ES}`)+polyS(zEnd(x0+1.85,0,ZA+3.1,0.32),`fill="${ys}" ${ES}`)+tYp(x0+1.85,2.42,ZA+1.6,'F',0.9,'#2A3036'));
  return g;}
function cover(x0){if(S.vx>14)return part(6,'');const h=polyS(xH(x0,x0+2,2.6,ZA),`fill="#8E99A4" ${ES}`)+boxS(x0+2,x0+2.6,-5.4,0,ZA-5.4,ZA+5.4,['#A3ADB7','#7E8893','#8E99A4'])
  +cutY(x0,x0+2,ZA+1.8,ZA+2.6)+cutY(x0,x0+2,ZA-2.6,ZA-1.8)+cutY(x0+2,x0+2.6,ZA+1.3,ZA+5.4)+cutY(x0+2,x0+2.6,ZA-5.4,ZA-1.3);return part(6,`<g opacity="${S.cx<0?.5:1}">${h}</g>`);}
function impeller(x0){if(S.ix>14)return part(7,'');let s=polyS(xCyl(x0,x0+1,0,ZA,3.6),`fill="#B08D1C" ${ES}`)+polyS(xEnd(x0+1,0,ZA,3.6),`fill="#C9A227" ${ES}`);
  for(let k=0;k<6;k++){const a0=k/6*Math.PI*2;s+=`<path d="${path3(arc(t=>{const r=1.2+2.3*(t-a0)/1.2;return [x0+1.01,r*Math.cos(t),ZA+r*Math.sin(t)];},a0/D,(a0+1.2)/D,8))}" fill="none" stroke="#7A5F10" stroke-width="1.6"/>`;}
  s+=polyS(xEnd(x0+1.02,0,ZA,1.0),`fill="#E2C25A" ${ES}`)+polyS(xEnd(x0+1.03,0,ZA,0.45),`fill="#7A5F10"`);return part(7,`<g opacity="${S.cx<0?.45:1}">${s}</g>`);}
function draw(){let g='';
  g+=polyS([[-15,-7,0],[12,-7,0],[12,7,0],[-15,7,0]],`fill="currentColor" opacity=".05"`);
  g+=part(2,boxS(-14,-6.5,-3,3,1.5,9,['#5A86B8','#2A4D73','#3D6A99'])+polyS(xEnd(-6.49,0,ZA,1.6),`fill="#2A4D73" ${ES}`)+boxS(-13,-9,-3.6,-3,1.5,2.5,['#3A4048','#2A3036','#3A4048']));
  // order along x: shaft pieces split by seal (x0..x0+2.2), cover, impeller
  const sx=S.cx,cv=S.vx,ix=S.ix;
  g+=shaft(-99,sx);g+=seal(sx);
  if(S.nuts&&cv<1)g+=part(10,[[-1.9,-1.9],[1.9,-1.9],[1.9,1.9],[-1.9,1.9]].map(([y,z])=>polyS(xCyl(sx+1.3,sx+1.5,y,ZA+z,0.38),`fill="#5B6670" ${ES}`)+polyS(xEnd(sx+1.5,y,ZA+z,0.38),`fill="#7E8893" ${ES}`)).join(''));
  else g+=part(10,'');
  const items=[[cv,()=>cover(cv)],[ix,()=>impeller(ix)]].sort((a,b)=>a[0]-b[0]);
  let x=sx+2.2;for(const [p,f] of items){if(p>x){g+=shaft(x,p);x=p;}g+=f();}g+=shaft(x,99);
  if(S.dial&&!S.dialOff){const nd=Math.sin(S.rot*Math.PI*2)*TIR()/0.008*60;
    g+=part(8,boxS(5.8,7.2,3,4.6,0,1.2,['#3A4048','#2A3036','#3A4048'])+pipe([[6.5,3.8,1.2],[6.5,3.8,ZA+3.2],[6.5,1.2,ZA+3.2],[6.5,0.2,ZA+1.6],[6.5,0,ZA+R]],'#A3ADB7',0.9)
      +`<g transform="translate(${P(6.5*G,3.3*G,(ZA+3.2)*G).map(r1).join(',')})"><circle r="6.2" fill="#F6F3E8" stroke="#2a2f35" stroke-width=".6"/><line x1="0" y1="0" x2="${r1(5*Math.sin(nd*D))}" y2="${r1(-5*Math.cos(nd*D))}" stroke="#C8362A" stroke-width=".9"/><circle r=".8" fill="#2a2f35"/></g>`);}
  else g+=part(8,'');
  if(S.flush&&S.cx<0){const px=S.cx+1.85,z0=ZA+3.1;g+=part(9,pipe([[px,0,z0],[px,0,ZA+6.4],[11,0,ZA+6.4],[11,-4,ZA+6.4]],'#3E86C9',1.3)+polyS(xEnd(6,0,ZA+6.4,0.55),`fill="#E2C25A" ${ES}`)+tYp(6,0.6,ZA+7.2,'RO',0.8,'currentColor')+tYp(11,-4.5,ZA+7.2,'from discharge',1.0,'currentColor','end'));}
  else g+=part(9,'');
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 280 300':'0 0 560 170');const ox=nar?-290:0,oy=nar?140:0;
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="10" fill="currentColor"><text x="10" y="16" font-weight="700">Dial indicator (TIR, in)</text>`;
  const X=v=>10+Math.min(1,v/0.008)*250;
  g+=`<rect x="10" y="26" width="250" height="16" rx="3" fill="currentColor" opacity=".08"/>`;
  if(S.dial){const t=TIR();g+=`<rect x="10" y="26" width="${(X(t)-10).toFixed(1)}" height="16" rx="3" fill="${t>0.002?'#C8362A':'#2F9E5B'}" opacity=".8"/><text x="${X(t)+4}" y="38">${t.toFixed(4)}</text>`;}
  g+=`<line x1="${X(0.002)}" y1="22" x2="${X(0.002)}" y2="46" stroke="currentColor" stroke-width="1.6"/><text x="${X(0.002)}" y="58" text-anchor="middle" font-size="9">limit 0.002</text>`;
  g+=`<text x="10" y="86" font-weight="700">Impeller clearance (in)</text><rect x="10" y="94" width="250" height="16" rx="3" fill="currentColor" opacity=".08"/>`;
  const Xc=v=>10+Math.min(1,v/0.03)*250;g+=`<rect x="${Xc(0.012)}" y="94" width="${Xc(0.018)-Xc(0.012)}" height="16" fill="#2F9E5B" opacity=".25"/>`;
  if(S.clr!=null)g+=`<line x1="${Xc(S.clr)}" y1="90" x2="${Xc(S.clr)}" y2="114" stroke="currentColor" stroke-width="2.4"/><text x="${Xc(S.clr)}" y="126" text-anchor="middle" font-size="9">${S.clr}</text>`;
  g+=`<g transform="translate(${ox},${oy})"><text x="300" y="16" font-weight="700">Seal state</text>`;
  [['Setting clips',S.clips?'fitted':'removed',!S.clips||!S.screws],['Collar set screws',S.screws?'tight':'loose',S.screws],['Gland nuts',S.nuts?'even, tight':'—',S.nuts],['Flush (Plan 11)',S.flush?'connected':'—',S.flush],['Seal chamber',S.full?'full, vented':'dry',S.full]].forEach(([l,v,ok],i)=>{const y=40+i*24;
    g+=`<text x="300" y="${y}">${l}</text><rect x="440" y="${y-13}" width="110" height="18" rx="3" fill="${ok?'#2F9E5B':'currentColor'}" opacity="${ok?.2:.07}"/><text x="495" y="${y}" text-anchor="middle">${v}</text>`;});
  $('chart').innerHTML=g+'</g></g>';}
function ui(){$('roStep').textContent=PR.done?'Done':(PR.i+1)+' / '+PR.steps.length;$('roMis').textContent=PR.mist;$('roR').textContent=S.dial?TIR().toFixed(4)+' in':'—';$('roC').textContent=S.clr!=null?S.clr+' in':'—';procWait();
  const n=[];let cls='ok';if(PR.done)n.push('Job complete. Start over for another shaft.');else n.push(PR.ok?'Read the result, then go to the next step.':'Choose what you would do next.');
  if(PR.mist>0&&!PR.done){cls='warn';n.push(`${PR.mist} mistake${PR.mist>1?'s':''} so far.`);}setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(4,false);
})();
