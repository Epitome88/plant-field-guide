const G=1.85,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const tXp=(x,y,z,t,sz,fill)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="middle" transform="matrix(${-K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const rZ=(x0,x1,y0,y1,z)=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]];
const rYat=(y,x0,x1,z0,z1)=>[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]];
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,18).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,18)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,18).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,18)));
const yCyl=(xc,zc,r,y0,y1)=>hull(arc(a=>[xc+r*Math.cos(a),y0,zc+r*Math.sin(a)],0,360,18).concat(arc(a=>[xc+r*Math.cos(a),y1,zc+r*Math.sin(a)],0,360,18)));
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>lerpC('#D3E3F2','#1F548F',Math.min(1,p/600));
const BRZ='#C9A227',STL='#7E8893',MOT='#4E7DB0',HW='#B4235A';
const WY=-9.4,WZ=1.5,ZT=6,PZ=-32;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-26,-18,-41],[26,-18,-41],[26,12,-41],[-26,12,-41]],`fill="currentColor" opacity=".035"`);
// static valve back halves
st+=part(1,poly(sc(xH(-14,-11,6.5,PZ)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-11,-9,4.8,PZ)),`fill="${C.steel}" ${ES}`)+boxS(-9,9,-7,0,-40,-24,[C.steelL,C.steel,'#B9C1C9'])+poly(sc(xH(9,11,4.8,PZ)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(11,14,6.5,PZ)),`fill="${C.steel}" ${ES}`));
st+=part(1,boxS(-6,6,-5,0,-24,-19,[C.steelL,C.steel,'#B9C1C9']));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={seatT:0,xSeat:0.01,maxT:0,tsDir:0,x:0,cmd:0,T:0,I:0,ol:0,olTrip:false,ts:false,damage:false,dmgT:0,state:'Closed',t:0,hist:[],dirty:true,run:0,msg:'',msgT:-9,peak:0,hum:false};
const PARTS=[
{n:1,name:'Gate valve',c:'#A3ADB7',a:()=>[8,0,-38],does:'6 in wedge gate valve; the wedge rises out of the bore to open.',fails:'Seat damage; thermal binding; pressure locking.',tip:'The valve, not the actuator, sets the torque needed: packing, ΔP and seating.',spec:'Class 600 carbon steel.'},
{n:2,name:'Valve stem',c:STL,a:()=>[0.8,0,-12],does:'Threaded, non-rotating stem that the stem nut drives up and down.',fails:'Galled or dry threads; bent by over-thrust.',tip:'Grease the threads: dry threads can halve the thrust for the same torque.',spec:'Acme thread; 410 SS.'},
{n:3,name:'Yoke',c:'#A3ADB7',a:()=>[-5.2,1.5,-12],does:'Carries the actuator and takes the stem thrust back to the bonnet.',fails:'Cracks from over-thrust.',tip:'Often the valve\'s weak link.',spec:'—'},
{n:4,name:'Gearcase',c:'#A3ADB7',a:()=>[11,-2,-4],does:'Grease-filled housing for the worm drive; cover cut away here.',fails:'Water ingress; grease breakdown.',tip:'Check grease at every PM.',spec:'Cast iron or aluminium.'},
{n:5,name:'Motor',c:MOT,a:()=>[20,WY+4.6,WZ+2],does:'3-phase induction motor, high starting torque, short-time rated.',fails:'Burned windings from stalling or single phasing.',tip:'Measure insulation resistance and all three phase currents.',spec:'460 V 3-ph, 15-min duty.'},
{n:6,name:'Worm',c:STL,a:()=>[2,WY,WZ+2.4],does:'Driven by the motor; free to slide along its splined shaft against the spring pack.',fails:'Wear; seized on its splines (torque switch stops working).',tip:'The worm sliding is how torque is measured.',spec:'Hardened steel.'},
{n:7,name:'Worm gear',c:BRZ,a:()=>[-4.6,-2.4,3],does:'Bronze wheel that turns the drive sleeve.',fails:'Tooth wear and breakage.',tip:'—',spec:'Bronze.'},
{n:8,name:'Drive sleeve and stem nut',c:BRZ,a:()=>[1.6,1.6,5.6],does:'Sleeve turned by the worm gear; the bronze stem nut inside it is threaded on the stem.',fails:'Worn stem nut threads.',tip:'The stem nut is a wear part: check its backlash.',spec:'Aluminium bronze nut.'},
{n:9,name:'Spring pack',c:'#5B6670',a:()=>[-6.4,WY,WZ+2.4],does:'Stack of disc springs the worm pushes against; deflection = output torque.',fails:'Grease-packed (hydraulic lock): it can\'t compress, so the torque switch may not open and the real torque goes too high.',tip:'Diagnostic testing checks spring pack calibration.',spec:'Belleville washers.'},
{n:10,name:'Torque switch',c:'#D64545',a:()=>[-13,-9.5,3.3],does:'Opens the open or close circuit when the spring pack deflects to the set torque.',fails:'Set too low: mid-stroke trips. Too high: damage.',tip:'Set below the valve weak link, allowing for inertia overshoot.',spec:'Dial settings 1–5.'},
{n:11,name:'Limit switch',c:'#3A4148',a:()=>[-13,-3,5],does:'Geared counter that opens contacts at set positions: limits, lights, torque bypass.',fails:'Slipped setting: stops short or overtravels.',tip:'Set limits by counting handwheel turns from the seat.',spec:'2-train (2 rotors) or 4-train (4 rotors); 4 contacts per rotor.'},
{n:12,name:'Handwheel and declutch',c:HW,a:()=>[5.4,9.6,4.4],does:'Pull the declutch lever and turn the handwheel to operate by hand.',fails:'Declutch stuck: motor drives the handwheel.',tip:'The motor re-engages automatically when it starts.',spec:'—'},
{n:13,name:'Stem cover',c:'#A3ADB7',a:()=>[-1.6,0,18],does:'Protects the rising stem above the actuator; sight marks show position.',fails:'Missing: debris on the threads.',tip:'Never put your hand on the stem cover while it can run.',spec:'—'},
{n:14,name:'Local control station',c:'#3A4148',a:()=>[-8.6,9.6,-4],does:'Open, Stop and Close buttons, a Local/Off/Remote selector, and red (open) and green (closed) lights.',fails:'Left in Local: remote control doesn\'t work.',tip:'Check direction mid-travel with Open and Stop.',spec:'—'}
];
const leg=$('legend');
const nm=p=>typeof p.name==='function'?p.name():p.name;
const tx=v=>typeof v==='function'?v():v;
let sel=1;
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-76,R:104};let co='';const top=-52,bot=84;
  const all=PARTS.map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){
    const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+17,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${nm(o.p)}"><line class="lead" x1="${r1(bx+dx/L*7)}" y1="${r1(by+dy/L*7)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="9" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="6.9"/><text x="${bx}" y="${r1(by+2.5)}" text-anchor="middle" style="font-size:7px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=nm(p);$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
function select(n,dim=true){sel=n;svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
let CM='tq';
document.querySelectorAll('[data-cm]').forEach(b=>b.addEventListener('click',()=>{CM=b.dataset.cm;document.querySelectorAll('[data-cm]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.cm===CM?'true':'false'));}));
const say=m=>{S.msg=m;S.msgT=S.t;};
$('bO').addEventListener('click',()=>{if(S.olTrip){say('Overload tripped: press Reset first.');return;}if(S.x>=0.999){say('Already open.');return;}S.cmd=1;S.ts=false;S.peak=0;S.msg='';});
$('bC').addEventListener('click',()=>{if(S.olTrip){say('Overload tripped: press Reset first.');return;}S.cmd=-1;S.ts=false;S.peak=0;S.msg='';});
$('bS').addEventListener('click',()=>{S.cmd=0;});
$('bR').addEventListener('click',()=>{S.olTrip=false;S.ol=0;S.ts=false;S.damage=false;S.maxT=0;S.cmd=0;S.msg='';});

// ---------- model ----------
const cfg=()=>({dp:+$('dp').value,ts:+$('ts').value,byp:$('byp').checked,rev:$('rev').checked,sph:$('sph').checked,dry:$('dry').checked});
const TSTALL=350,TWEAK=280,KW=5000,VS=1/8;
const trun=(x,c)=>{const g=x<0.85?1:Math.max(0,(1-x)/0.15);return (25+0.17*c.dp*g)*(c.dry?1.6:1);};
function load(x,dir,c){
  if(dir<0)return x>0?trun(x,c):trun(0,c)+KW*(-x);
  if(x>1)return trun(1,c)+KW*(x-1);
  return x<0?1.25*S.seatT*Math.min(1,(-x)/Math.max(1e-4,S.xSeat))+0.25*trun(0,c):trun(x,c);}
function stopMotor(why,msg){S.cmd=0;S.run=0;if(why==='ts')S.ts=true;if(msg)say(msg);}
function step(dt,c){
  S.t+=dt;let dir=S.cmd;S.hum=false;
  if(dir===0){S.T*=Math.max(0,1-dt*10);S.I=0;S.run=0;}
  else if(c.sph){S.T=0;S.I=18;S.hum=true;S.run=0;}
  else{
    const pd=c.rev?-dir:dir;let T=load(S.x,pd,c);
    let v=0;if(T<TSTALL){v=VS*Math.max(0.15,1-Math.pow(T/TSTALL,4));}else T=TSTALL;
    S.T=T;S.I=2.2+14*(T/TSTALL);S.run=pd;
    S.x+=pd*v*dt;
    // limit switches (wired by command direction)
    if(dir>0&&!c.rev&&S.x>=1){S.x=1;stopMotor('lim');}
    if(dir<0&&!c.rev&&CM==='lim'&&S.x<=0.005){S.x=Math.max(S.x,0.005);stopMotor('lim');}
    // torque switch: deflection direction must match the commanded circuit
    if(!c.rev&&S.cmd!==0){
      const bypassed=dir>0&&!c.byp&&S.x<0.05;
      if(T>=c.ts&&!bypassed){const over=1+0.12*Math.min(1,T/200);S.peak=T*over;if(dir<0&&S.x<0){S.x-=0.0035;S.seatT=S.peak;S.xSeat=-S.x;}S.T=S.peak;S.tsDir=dir;
        stopMotor('ts',dir<0?(S.x<=0.001?'':'Torque switch tripped mid-stroke while closing.'):(S.x<0.01?'Torque switch tripped the instant it tried to unseat: the open torque switch isn\'t bypassed.':'Torque switch tripped mid-stroke while opening.'));}}
    if(S.x>1.06)S.x=1.06;
    if(S.x<-0.06)S.x=-0.06;
  }
  if(S.T>TWEAK&&!S.damage){S.damage=true;S.dmgT=S.t;}if(S.damage)S.maxT=Math.max(S.maxT,S.T);
  // thermal overload
  if(S.I>11)S.ol+=dt;else S.ol=Math.max(0,S.ol-dt*0.5);
  if(S.ol>3&&!S.olTrip){S.olTrip=true;S.cmd=0;S.I=0;S.run=0;say(c.sph?'Thermal overload tripped: the motor hummed but couldn\'t start on two phases.':'Thermal overload tripped: the motor was stalled.');}
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.04){S.hist.push({t:S.t,x:Math.max(0,S.x),T:S.T});while(S.hist.length&&S.t-S.hist[0].t>15)S.hist.shift();}
}
function chart(c){const x0=60,x1=470,tN=S.t,X=t=>x1-(tN-t)/15*(x1-x0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  g+=`<text x="${x0-4}" y="38" text-anchor="end">position</text><line x1="${x0}" y1="60" x2="${x1}" y2="60" stroke="currentColor" opacity=".15"/><line x1="${x0}" y1="14" x2="${x1}" y2="14" stroke="currentColor" opacity=".07"/>`;
  const Ty=T=>180-Math.min(T,360)/360*100;
  g+=`<text x="${x0-4}" y="130" text-anchor="end">torque</text><line x1="${x0}" y1="180" x2="${x1}" y2="180" stroke="currentColor" opacity=".15"/>`;
  g+=`<line x1="${x0}" y1="${Ty(c.ts)}" x2="${x1}" y2="${Ty(c.ts)}" stroke="#E07B39" stroke-dasharray="5 4"/><text x="${x1+6}" y="${Ty(c.ts)+3}" fill="#E07B39">switch ${c.ts}</text>`;
  g+=`<line x1="${x0}" y1="${Ty(TWEAK)}" x2="${x1}" y2="${Ty(TWEAK)}" stroke="#B4235A" stroke-dasharray="2 3"/><text x="${x1+6}" y="${Ty(TWEAK)+3}" fill="#B4235A">valve limit ${TWEAK}</text>`;
  g+=`<text x="${x1+6}" y="${Ty(TSTALL)+3}" opacity=".6">stall ${TSTALL}</text>`;
  let d='',e='';S.hist.forEach((h,i)=>{d+=(i?'L':'M')+X(h.t).toFixed(1)+','+(60-h.x*46).toFixed(1);e+=(i?'L':'M')+X(h.t).toFixed(1)+','+Ty(h.T).toFixed(1);});
  g+=`<path d="${d}" fill="none" stroke="#7E8893" stroke-width="2.2"/><path d="${e}" fill="none" stroke="#C9A227" stroke-width="2.2"/>`;
  g+=`<text x="${x1+6}" y="22" fill="#7E8893">open</text><text x="${x1+6}" y="62" fill="#7E8893">closed</text>`;
  g+=`<text x="${x1}" y="200" text-anchor="end" opacity=".7">ft·lbf · last 15 s → now</text></g>`;$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,coT=0,chT=0,lastX=-9;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<8;k++)step(dt/8,c);
  draw(c);
  if(ts-coT>150&&(Math.abs(S.x-lastX)>0.03||S.dirty)){coT=ts;lastX=S.x;S.dirty=false;callouts();}
  if(ts-chT>80){chT=ts;chart(c);}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c){
  const x=Math.min(1,Math.max(0,S.x)),zw=-37+9*x,zs=zw+9.5,stTop=zs+40;
  const shut=S.x<=0.002,up=pc(c.dp),dn=shut?pc(CM==='lim'&&S.x>0?c.dp*0.25:3):pc(c.dp*Math.max(0.05,1-x*3));
  const rot=S.x*9*360,wph=S.x*360;
  let g='';
  // ---- valve section ----
  g+=part(1,cutY(-14,-11,PZ-6.5,PZ+6.5)+cutY(-11,-9,PZ-4.8,PZ+4.8)+cutY(-9,9,-40,-24)+cutY(9,11,PZ-4.8,PZ+4.8)+cutY(11,14,PZ-6.5,PZ+6.5)+cutY(-6,6,-24,-19));
  g+=part(1,rY(-14,-1.4,PZ-4,PZ+4,`fill="${up}"`)+rY(1.4,14,PZ-4,PZ+4,`fill="${dn}"`)+rY(-2.6,2.6,-38,-21,`fill="${x>0.05?up:lerpC(up,'#ffffff',0.15)}"`));
  // wedge (tapered)
  g+=part(1,polyS([[-1.6,0,zw],[1.6,0,zw],[1.9,0,zw+9.5],[-1.9,0,zw+9.5]],`fill="${C.steelD}" ${ES}`)+polyS([[-1.6,0,zw],[1.6,0,zw],[1.9,0,zw+9.5],[-1.9,0,zw+9.5]],`fill="url(#hatch)"`));
  // packing
  g+=part(1,rY(-2,-0.8,-21,-19.2,`fill="#2A2D30" ${ES}`)+rY(0.8,2,-21,-19.2,`fill="#2A2D30" ${ES}`));
  // stem lower
  g+=part(2,rY(-0.8,0.8,zs,-6,`fill="${STL}" ${ES}`));
  {let th='';for(let z=zs+18;z<-6;z+=1){th+=`<path d="${path3([[-0.8,0,z],[0.8,0,z+0.5]])}" stroke="#4B545C" stroke-width=".5"/>`;}g+=part(2,th);}
  // yoke posts
  g+=part(3,boxS(-6.5,-4.5,-1.5,1.5,-19,-6,[C.steelL,C.steel,'#B9C1C9'])+boxS(4.5,6.5,-1.5,1.5,-19,-6,[C.steelL,C.steel,'#B9C1C9']));
  // ---- switch compartment (left) ----
  {const X0=-18,X1=-9,Y0=-13,Y1=1,Z0=-6,W=1;
    g+=part(4,boxS(X0,X1,Y0,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9']));
    g+=part(4,polyS(rZ(X0+W,X1,Y0+W,Y1-W,-5),`fill="#4B545C"`)+polyS([[X0+W,Y0+W,-5],[X0+W,Y1-W,-5],[X0+W,Y1-W,ZT],[X0+W,Y0+W,ZT]],`fill="#5B6670"`)+polyS([[X0+W,Y0+W,-5],[X1,Y0+W,-5],[X1,Y0+W,ZT],[X0+W,Y0+W,ZT]],`fill="#6B7680"`));
    // torque switch
    const tsc=S.ts?'#D64545':'#2F9E5B';
    g+=part(10,boxS(-15.5,-11,-11.5,-8,-3,3,['#E9E4D8','#C9C3B5','#DDD7CA'])+polyS(rZ(-14.8,-13.6,-10.6,-9,3.05),`fill="${tsc}" ${ES}`)+polyS(rZ(-12.8,-11.6,-10.6,-9,3.05),`fill="${S.run<0&&!S.ts?'#2F9E5B':S.ts?'#D64545':'#2F9E5B'}" ${ES}`));
    // lever from spring pack
    g+=part(10,`<path d="${path3([[-11,-9.4,2.4],[-9,WY,WZ]])}" stroke="#2a2f35" stroke-width="1"/>`);
    // limit switch with rotating drums
    let ls=boxS(-16,-10,-6,-0.8,-1,2.8,['#4B545C','#3A4148','#5B6670']);
    for(let k=0;k<4;k++){const xc=-15+k*1.4,a=(rot/40+k*70)*D;ls+=poly(sc(xCyl(xc-0.5,xc+0.5,-3.4,3.9,1.1)),`fill="#E9E4D8" ${ES}`)+`<path d="${path3([[xc,-3.4+1.1*Math.cos(a),3.9+1.1*Math.sin(a)],[xc,-3.4,3.9]])}" stroke="#D64545" stroke-width=".8"/>`;}
    g+=part(11,ls);
    g+=part(4,boxS(X0,X1,Y1-W,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9']));
    g+=part(4,cutS(rZ(X0,X1,Y0,Y0+W,ZT))+cutS(rZ(X0,X1,Y1-W,Y1,ZT))+cutS(rZ(X0,X0+W,Y0+W,Y1-W,ZT)));
  }
  // ---- gearcase ----
  {const X0=-9,X1=11,Y0=-13,Y1=7,Z0=-6,W=1.2;
    g+=part(4,boxS(X0,X1,Y0,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9']));
    g+=part(4,polyS(rZ(X0,X1-W,Y0+W,Y1-W,-5),`fill="#4B545C"`)+polyS([[X0+W,Y0+W,-5],[X1-W,Y0+W,-5],[X1-W,Y0+W,ZT],[X0+W,Y0+W,ZT]],`fill="#6B7680"`));
    // worm wheel
    const R=7;let tth=[];const n=60;for(let i=0;i<=n;i++){const a=(i/n*360)*D,r=i%2?R:R-0.5;tth.push([r*Math.cos(a),r*Math.sin(a),3]);}
    let wg=poly(sc(vCyl(0,0,R,0,3)),`fill="#9C7C17" ${ES}`)+polyS(tth,`fill="${BRZ}" ${ES}`);
    for(let k=0;k<4;k++){const a=(rot+k*90)*D;wg+=polyS([[2.8*Math.cos(a-0.25),2.8*Math.sin(a-0.25),3.02],[6*Math.cos(a-0.12),6*Math.sin(a-0.12),3.02],[6*Math.cos(a+0.12),6*Math.sin(a+0.12),3.02],[2.8*Math.cos(a+0.25),2.8*Math.sin(a+0.25),3.02]],`fill="#A8871C"`);}
    g+=part(7,wg);
    // drive sleeve and stem nut
    g+=part(8,poly(sc(vCyl(0,0,2.6,3,5.4)),`fill="${BRZ}" ${ES}`)+polyS(arc(a=>[2.6*Math.cos(a),2.6*Math.sin(a),5.4],0,360,20),`fill="#DCC06A" ${ES}`)+polyS(arc(a=>[1.3*Math.cos(a),1.3*Math.sin(a),5.42],0,360,16),`fill="#8F7518" ${ES}`)+(()=>{const a=rot*D;return `<path d="${path3([[1.4*Math.cos(a),1.4*Math.sin(a),5.43],[2.5*Math.cos(a),2.5*Math.sin(a),5.43]])}" stroke="#5B4A10" stroke-width="1"/>`;})());
    // worm shaft, spring pack, worm (slides with torque)
    const sh=(S.run||S.ts?Math.sign(S.run||-1):0)*Math.min(1.3,S.T/TSTALL*1.6);
    g+=part(6,poly(sc(xCyl(X0,X1,WY,WZ,0.8)),`fill="${STL}" ${ES}`));
    let sp='';const comp=Math.max(0,-sh)*0.5;for(let k=0;k<6;k++){const xa=-8.6+k*(0.55-comp*0.12);sp+=poly(sc(xCyl(xa,xa+0.3,WY,WZ,2.1)),`fill="${k%2?'#5B6670':'#7E8893'}" ${ES}`);}
    g+=part(9,sp);
    g+=part(6,poly(sc(xCyl(-4+sh,6+sh,WY,WZ,2.1)),`fill="#99A2AB" ${ES}`));
    {let th='';const ph=((wph%1)+1)%1;for(let k=-5;k<=5;k++){const xx=1+sh+k+ph-0.5;if(xx<-3.8+sh||xx>5.8+sh)continue;th+=`<path d="${path3([[xx-0.45,WY-2.05,WZ+0.4],[xx,WY,WZ+2.1],[xx+0.45,WY+2.05,WZ+0.4]])}" fill="none" stroke="#4B545C" stroke-width=".8"/>`;}g+=part(6,th);}
    g+=part(4,boxS(X0,X1,Y1-W,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9'])+boxS(X1-W,X1,Y0,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9']));
    g+=part(4,cutS(rZ(X0,X1,Y0,Y0+W,ZT))+cutS(rZ(X0,X1,Y1-W,Y1,ZT))+cutS(rZ(X0,X0+W,Y0+W,Y1-W,ZT))+cutS(rZ(X1-W,X1,Y0+W,Y1-W,ZT)));
    // motor (right, on worm axis)
    let m=poly(sc(xCyl(X1,X1+11,WY,WZ,4.6)),`fill="${MOT}" ${ES}`);
    for(let k=1;k<9;k++){const xx=X1+k*1.2;m+=`<path d="${path3(arc(a=>[xx,WY+4.62*Math.cos(a),WZ+4.62*Math.sin(a)],20,200,10))}" fill="none" stroke="#2F5A88" stroke-width=".7"/>`;}
    m+=polyS(arc(a=>[X1+11,WY+4.6*Math.cos(a),WZ+4.6*Math.sin(a)],0,360,24),`fill="#3D6A9A" ${ES}`)+boxS(X1+3,X1+7,WY-2,WY+2,WZ+4.2,WZ+6.4,['#5D8CBF','#3D6A9A','#4E7DB0']);
    g+=part(5,m);
    if(S.hum&&!RM){const q=P((X1+6)*G,WY*G,(WZ+8.2+Math.sin(S.t*60)*0.3)*G);g+=`<text x="${r1(q[0])}" y="${r1(q[1])}" font-family="IBM Plex Mono, monospace" font-size="5" font-weight="700" fill="#B4235A">HMMM</text>`;}
    // handwheel on front face
    const hx=5.4,hz=0,hy=Y1+2.2,hr=4.6,a0=rot*D*0;
    let hw=poly(sc(yCyl(hx,hz,0.7,Y1,hy)),`fill="${STL}" ${ES}`);
    hw+=`<path d="${path3(arc(a=>[hx+hr*Math.cos(a),hy,hz+hr*Math.sin(a)],0,360,36))}Z" fill="none" stroke="${HW}" stroke-width="${r1(1.2*G)}"/>`;
    for(let k=0;k<3;k++){const a=a0+k*120*D;hw+=`<path d="${path3([[hx,hy,hz],[hx+hr*Math.cos(a),hy,hz+hr*Math.sin(a)]])}" stroke="${HW}" stroke-width="1.5"/>`;}
    hw+=poly(sc(yCyl(hx,hz,1.1,hy-0.5,hy+0.5)),`fill="${HW}" ${ES}`);
    hw+=polyS([[-0.6,Y1+0.3,-5.4],[3,Y1+0.3,-4.2],[3,Y1+0.3,-3.4],[-0.6,Y1+0.3,-4.6]],`fill="#E0533A" ${ES}`);
    g+=part(12,hw);
  }
  // ---- local control station (on the gearcase front) ----
  {const y=9.6;let cs=boxS(-8.6,-1.4,7,y,-5.5,4.6,['#4B545C','#3A4148','#5B6670']);
    const btn=(xc,zc,col,lab)=>polyS(rYat(y+0.02,xc-0.8,xc+0.8,zc-0.8,zc+0.8),`fill="${col}" ${ES}`)+tYp(xc,y+0.05,zc-1.9,lab,1.2,'#E9E4D8');
    cs+=btn(-7,-1.6,'#2F9E5B','OPEN')+btn(-5,-1.6,'#D64545','STOP')+btn(-3,-1.6,'#2F9E5B','CLOSE');
    const openL=S.x>0.02,closedL=S.x<0.98;
    cs+=polyS(arc(a=>[-7+0.7*Math.cos(a),y+0.02,2.4+0.7*Math.sin(a)],0,360,14),`fill="${openL?'#FF4A3D':'#5A2420'}" ${ES}`)+polyS(arc(a=>[-3+0.7*Math.cos(a),y+0.02,2.4+0.7*Math.sin(a)],0,360,14),`fill="${closedL?'#3BE07A':'#1F4A2E'}" ${ES}`);
    cs+=tYp(-7,y+0.05,0.9,'OPEN',1.1,'#E9E4D8')+tYp(-3,y+0.05,0.9,'CLOSED',1.1,'#E9E4D8')+polyS(arc(a=>[-5+0.8*Math.cos(a),y+0.02,2.4+0.8*Math.sin(a)],0,360,14),`fill="#1B1D1F" ${ES}`)+`<path d="${path3([[-5,y+0.03,2.4],[-4.5,y+0.03,3]])}" stroke="#E9E4D8" stroke-width=".8"/>`+tYp(-5,y+0.05,0.9,'L/O/R',1.1,'#E9E4D8');
    g+=part(14,cs);}
  // ---- stem above and stem cover ----
  g+=part(13,poly(sc(vHc(1.7,ZT,26)),`fill="${C.steelL}" ${ES}`));
  g+=part(2,rY(-0.8,0.8,5.4,Math.min(stTop,25.6),`fill="${STL}" ${ES}`));
  g+=part(13,cutY(-1.7,-1.2,ZT,26)+cutY(1.2,1.7,ZT,26)+cutY(-1.7,1.7,26,26.6));
  g+=part(13,tYp(-2.4,0.05,12.6,'C',1.6,'currentColor','end')+tYp(-2.4,0.05,21.6,'O',1.6,'currentColor','end')+`<path d="${path3([[-2.2,0,12.5],[-1.7,0,12.5]])}M${''}" stroke="currentColor" stroke-width=".6"/><path d="${path3([[-2.2,0,21.5],[-1.7,0,21.5]])}" stroke="currentColor" stroke-width=".6"/>`);
  if(S.damage&&S.t-S.dmgT<1.2)g+=tYp(9,0,-16,'OVERLOAD!',3.4,'#B4235A','start');
  $('dyn').innerHTML=g;
}
function ui(c){
  $('dpV').textContent=c.dp+' psi';$('tsV').textContent=c.ts+' ft·lbf';
  $('roX').textContent=(Math.min(1,Math.max(0,S.x))*100).toFixed(0)+' % open';
  $('roT').textContent=S.T.toFixed(0)+' ft·lbf'+(S.peak>0&&!S.run?` (peak ${S.peak.toFixed(0)})`:'');
  $('roI').textContent=S.I.toFixed(1)+' A';
  const st=S.olTrip?'Overload tripped':S.hum?'Humming, not turning':S.run>0?'Opening':S.run<0?'Closing':S.ts?'Stopped on torque':S.x>=0.999?'Open (on limit)':S.x<=0.006?(CM==='lim'?'Closed (on limit)':'Closed'):'Stopped mid-travel';
  $('roS').textContent=st;
  const n=[];let cls='ok';
  if(S.msg&&S.t-S.msgT<12){n.push(S.msg);cls='warn';}
  if(S.damage){cls='warn';n.push(`Torque reached ${Math.max(S.maxT,S.peak).toFixed(0)} ft·lbf, over the valve's ${TWEAK} ft·lbf limit: expect a bent stem, damaged yoke or galled stem nut.`+(c.rev?' With two phases swapped, the motor ran the opposite way to the button, so the limit and torque switches in that button\'s circuit never saw it.':c.ts>230?' The torque switch is set too high, and motor inertia after it opens adds more.':''));}
  if(c.rev&&S.run!==0&&!S.damage){cls='warn';n.push(`Phases swapped: the ${S.cmd>0?'Open':'Close'} button is driving the valve ${S.run>0?'open':'closed'}. Press Stop. The limit and torque switches for this circuit won't stop it.`);}
  if(c.sph&&S.cmd!==0){cls='warn';n.push('Single phasing: one phase lost, so the 3-phase motor has no starting torque. It hums and draws locked-rotor current until the overload trips.');}
  if(S.ts&&S.x>0.03&&S.run===0){cls='warn';const need=trun(S.x,c);n.push(`Stopped on torque at ${(S.x*100).toFixed(0)}% open: the valve needs about ${need.toFixed(0)} ft·lbf to keep moving, above the ${c.ts} ft·lbf setting.`+(c.dry?' Dry stem threads raise the torque needed for the same thrust.':''));}
  if(!S.run&&S.x<=0.006&&S.x>0.001&&CM==='lim'){cls='warn';n.push('Closed on limit: the green light says closed, but a wedge gate stopped by position isn\'t driven into its seats, so it passes. Wedge gates should close on torque.');}
  if(!S.run&&S.x<=0.001&&CM==='tq'&&S.ts&&S.tsDir<0&&!S.damage)n.push(`Seated on torque: the wedge was driven in until the spring pack reached ${c.ts} ft·lbf; inertia carried the peak to ${S.peak.toFixed(0)}. Breaking it out will take about ${(1.25*S.seatT+0.25*trun(0,c)).toFixed(0)} ft·lbf, more than the switch setting, so the open torque switch has to be bypassed at the start of opening.`);
  if(!n.length){if(S.run>0)n.push(`Opening: ${S.T.toFixed(0)} ft·lbf, ${S.I.toFixed(1)} A.`+(S.x<0.05&&!c.byp?' The open torque switch is bypassed for the first 5% while the wedge breaks out.':''));else if(S.run<0)n.push(`Closing: ${S.T.toFixed(0)} ft·lbf running torque (packing plus ΔP drag on the wedge).`);
    else if(S.x>=0.999)n.push('Open, stopped by the open limit switch. Red light on.');else if(S.x<=0.006)n.push('Closed. Press Open.');else n.push(`Stopped at ${(S.x*100).toFixed(0)}% open. Both lights on.`);}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
