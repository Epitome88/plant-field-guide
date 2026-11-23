const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x,y,z);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cut([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24)));
const vHc=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],180,360,24).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],180,360,24)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,14).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,14)));
const MZ=pts=>pts.map(p=>[p[0],-p[1]]);
const BR=C.brass,BRD='#8F7518',PTFE='#EDE9DC',RUB='#2A2D30',GRIP='#B23A3A';
const R=15.8,TH=3.4,LV=36;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=(p,p1)=>lerpC('#BBD5EE','#245E9E',p1>0?p/p1:0);
const DS={con:{e1:0,e2:0,bb:17,Kopen:0.30,seal:6,zone:15,Ts:p=>800+3.5*p,tag:'CONCENTRIC'},dbl:{e1:3.2,e2:1.2,bb:16.5,Kopen:0.40,seal:3,zone:5,Ts:p=>350+3*p,tag:'DOUBLE OFFSET'},tri:{e1:3.2,e2:1.2,bb:16.5,Kopen:0.55,seal:1,zone:2,Ts:p=>900+4*p,tag:'TRIPLE OFFSET'}};
const BOLT=[112.5,157.5,202.5,247.5].map(a=>[23.9*Math.cos(a*D),23.9*Math.sin(a*D)]);
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker><marker id="ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#B4235A"/></marker></defs>`;
st+=poly([[-58,-34,-32],[58,-34,-32],[58,14,-32],[-58,14,-32]],`fill="currentColor" opacity=".035"`);
let p2s=poly(xH(-26,-9.8,18),`fill="${C.steel}" ${ES}`);
for(const b of BOLT)p2s+=poly(xCyl(-12.6,-9.8,b[0],b[1],2.3),`fill="${C.steelD}" ${ES}`);
p2s+=poly(xH(-9.8,-5.8,27.5),`fill="${C.steel}" ${ES}`);
st+=part(2,p2s);
let b1=poly(xH(-5.5,5.5,21),`fill="${C.steel}" ${ES}`);
for(const b of BOLT)b1+=poly(xCyl(-5.5,5.5,b[0],b[1],3.3),`fill="${C.steel}" ${ES}`);
b1+=poly(vHc(0,0,6,21,38),`fill="${C.steel}" ${ES}`)+poly(vHc(0,0,5,-29,-21),`fill="${C.steel}" ${ES}`);
st+=part(1,b1)+part(10,box(-10,10,-10,0,38,41,[C.steelL,C.steel,'#B9C1C9']));
let p2d=poly(xH(5.8,9.8,27.5),`fill="${C.steel}" ${ES}`);
for(const b of BOLT)p2d+=poly(xCyl(9.8,12.6,b[0],b[1],2.3),`fill="${C.steelD}" ${ES}`)+poly(xCyl(12.6,13.8,b[0],b[1],1.3),`fill="${C.steelL}" ${ES}`);
p2d+=poly(xH(9.8,26,18),`fill="${C.steel}" ${ES}`);
st+=part(2,p2d);
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

// ---------- parts ----------
const S={ang:90,cmd:90,lastSet:90,ph:0,ds:'con',dirty:true,hit:90};
const dsv=()=>DS[S.ds];
const discGeo=phi=>{const d=dsv(),f=Math.max(0.3,Math.min(89.7,phi))*D,c=Math.cos(f),s=Math.sin(f),dx=-d.e1,dy=d.e2;return {sx:d.e1,sy:-d.e2,cx:d.e1+dx*c-dy*s,cy:-d.e2+dx*s+dy*c,c,s,n:[c,s],u:[-s,c]};};
const SEATTXT={con:['Rubber liner covering the bore and both faces. The disc squeezes into it to seal, and its faces act as the flange gaskets.','Cut by debris, swollen by the wrong fluid, or pulled out of shape by high velocity.','Match the elastomer to the fluid: EPDM for water, NBR for oils, FKM for hot or aggressive fluids.','EPDM, NBR, FKM; bubble-tight.'],
 dbl:['PTFE ring held in the body by a retainer. The offset disc cams onto it only at the end of the stroke.','Cut by debris; creeps with heat cycling.','Install with the pressure direction the body is marked for.','PTFE or RPTFE; fire-safe metal backup available.'],
 tri:['Hard-faced cone in the body. A laminated metal and graphite seal on the disc lands on it only when fully closed, with no rubbing.','Laminate damaged by over-torquing; erosion if throttled near closed.','Torque-seated: close it on torque, not by forcing the position.','Stellite seat; zero leakage to API 598.']};
const PARTS=[
{n:1,name:'Body (lug style)',c:'#A3ADB7',a:()=>[5.5,0,-19],does:'Ring-shaped body clamped between the flanges. Threaded lugs take the flange bolts from each side.',fails:'Lugs cracked by over-torqued bolts; corrosion behind a damaged liner.',tip:'Check the dead-end rating before unbolting one side.',spec:'Ductile iron, WCB, CF8M; Class 150 lug.'},
{n:2,name:'Mating flanges, pipe and bolting',c:'#7E8893',a:()=>[-9.8,0,25],does:'The pipe flanges on each side. Bolts or studs thread into the lugs.',fails:'Uneven bolting distorts the liner or seat.',tip:'Use flanges whose bore clears the disc: weld-neck or slip-on.',spec:'ASME B16.5 Class 150.'},
{n:3,name:'Disc',c:'#C9A227',a:()=>{const g=discGeo(S.ang),t=205*D,o=TH/2;return [g.cx+o*g.n[0]+11*Math.cos(t)*g.u[0],g.cy+o*g.n[1]+11*Math.cos(t)*g.u[1],11*Math.sin(t)];},does:'Turns in the flow: edge-on is open, square to the pipe is closed.',fails:'Edge nicked by debris; coating worn; hits the pipe if clearance is wrong.',tip:'The open disc sticks out of both body faces. Check clearance before installing.',spec:'Nylon-coated ductile iron, CF8M, aluminium bronze.'},
{n:4,name:'Seat',c:'#2A2D30',a:()=>S.ds==='con'?[-5.8,0,19]:S.ds==='dbl'?[-2.6,0,16]:[-1.5,0,16.2],does:()=>SEATTXT[S.ds][0],fails:()=>SEATTXT[S.ds][1],tip:()=>SEATTXT[S.ds][2],spec:()=>SEATTXT[S.ds][3]},
{n:5,name:'Stem',c:'#C9A227',a:()=>[dsv().e1,0,30],does:'One-piece stem through the body and disc, retained so pressure can\'t push it out.',fails:'Twisted by an oversized actuator; pins shear.',tip:'A flat or keyway on the top shows the disc position.',spec:'17-4 PH or 416 stainless.'},
{n:6,name:'Bushings',c:'#8F7518',a:()=>[dsv().e1-3.4,0,-22],does:'Guide the stem top and bottom and carry the pressure load on the disc.',fails:'Wear or seize, raising torque.',tip:'Mount the stem horizontal in slurry so grit doesn\'t settle in the bottom bushing.',spec:'Bronze, PTFE-lined or stainless.'},
{n:7,name:'Stem seals',c:'#1B1D1F',a:()=>[dsv().e1-3.6,0,36],does:'O-rings or packing at the top of the neck.',fails:'Weep as they wear.',tip:'On concentric valves the liner also seals around the stem.',spec:'EPDM or NBR O-rings; PTFE or graphite packing.'},
{n:8,name:'Disc hub and pins',c:'#8F7518',a:()=>[dsv().e1+2.2,0,S.ds==='con'?-9:-11],does:'Thick boss (or lugs on the back of an offset disc) that carries the stem. Taper pins or splines lock disc and stem together.',fails:'Loose pins let the stem turn before the disc.',tip:'If the lever moves but the flow doesn\'t change, suspect the disc-to-stem connection.',spec:'Taper pins, splines or keys.'},
{n:9,name:'Bottom plug',c:'#7E8893',a:()=>[0,0,-29.5],does:'Closes the lower stem bore and holds the lower bushing.',fails:'Corrodes; leaks if its gasket fails.',tip:'Never remove it under pressure.',spec:'—'},
{n:10,name:'Mounting pad',c:'#A3ADB7',a:()=>[8,-8,41],does:'ISO 5211 pad for the notch plate, a gear operator or an actuator.',fails:'Loose bolts let the operator shift.',tip:'Most butterfly valves above about 8 in use a gear operator.',spec:'ISO 5211.'},
{n:11,name:'Notch plate',c:'#A3ADB7',a:()=>{const g=discGeo(S.ang),t=(S.ang>45?110:165)*D;return [g.sx+22*Math.cos(t),g.sy+22*Math.sin(t),42.5];},does:'Fixed plate with notches, usually every 10°, that the lever latch drops into.',fails:'Worn notches let the lever creep.',tip:'Some plates have an adjustable memory stop to return to the same throttle position.',spec:'Steel; lockable.'},
{n:12,name:'Lever and latch',c:GRIP,a:()=>{const g=discGeo(S.ang),t=(90+S.ang)*D;return [g.sx+32*Math.cos(t),g.sy+32*Math.sin(t),45];},does:'Turns the stem. Squeezing the trigger lifts a spring latch out of the notch.',fails:'Worn latch or spring: the flow drives the disc towards closed.',tip:'Lever along the pipe means open; across the pipe means closed.',spec:'About 20 in long on an 8 in valve.'},
{n:13,name:'Flow path',c:'#3E86C9',a:()=>[30,0,-7],does:'Straight through, around both sides of the disc.',fails:'Cavitation and erosion when throttled near closed.',tip:'Give it several diameters of straight pipe upstream.',spec:'K about 0.3–0.6 fully open.'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;
const tx=v=>typeof v==='function'?v():v;
function callouts(){const colX={L:-80,R:92};let co='';const top=-66,bot=58;
  const all=PARTS.map(p=>({p,A:P(...p.a())})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){
    const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+17,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${o.p.name}"><line class="lead" x1="${r1(bx+dx/L*7.5)}" y1="${r1(by+dy/L*7.5)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="10" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="7.4"/><text x="${bx}" y="${r1(by+2.6)}" text-anchor="middle" style="font-size:7.4px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=p.name;$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
function select(n,dim=true){sel=n;svg.classList.toggle('focus',dim);reSel();
  leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-ds]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-ds]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.ds=b.dataset.ds;S.dirty=true;showDetail();}));
$('close').addEventListener('click',()=>{$('ang').value=0;});
$('open').addEventListener('click',()=>{$('ang').value=90;});

// ---------- model ----------
const G2=2*32.174,AP=0.3474,KL=40,DIA3=512,LEVER_IN=20,RPL=13.6,RPN=16.8,XF=5.8;
const FT=[0,0.015,0.06,0.13,0.23,0.37,0.55,0.75,0.9,1.0];
const fcap=a=>{a=Math.max(0,Math.min(90,a));const i=Math.min(8,Math.floor(a/10)),t=a/10-i;return FT[i]+(FT[i+1]-FT[i])*t;};
const cfg=()=>({ang:+$('ang').value,p1:+$('p1').value,ds:S.ds,seat:$('seat').checked,latch:$('latch').checked,lined:$('lined').checked});
function hitAngle(rp){for(let a=0;a<=90;a+=0.25){const s=Math.sin(a*D),c=Math.cos(a*D);for(let z=0;z<R;z+=0.25){const W=Math.sqrt(R*R-z*z);if(W*s>XF&&R*R*c*c+z*z*s*s>rp*rp)return a;}}return 90;}
const HIT=hitAngle(RPL);
function hyd(a,c,ds){const d=DS[ds||c.ds];const f=a<=d.seal?0:fcap(a);
  if(f<=0)return {f:0,Q:0,v:0,dPv:c.p1,K:Infinity};
  const K=d.Kopen/(f*f),v=Math.sqrt(c.p1/0.433*G2/(KL+K)),Q=v*AP*448.8,dPv=K*v*v/G2*0.433;return {f,Q,v,dPv,K};}
const Ct=a=>{const x=Math.max(0,Math.min(1,a/90));return 6.1*x*x*x*x*(1-x);};
function torques(a,h,c){const d=DS[c.ds],load=h.f>0?h.dPv:c.p1,Tb=4*load+40,Td=h.f>0?Ct(a)*DIA3*h.dPv:0,seatT=d.Ts(c.p1)*Math.max(0,1-a/d.zone);
  return {move:seatT+Tb+Td,Td,Tb,seatT};}
function chart(c){
  const x0=48,x1=520,y0=14,y1=180,X=t=>x0+t/90*(x1-x0);const Qm=hyd(90,c).Q*1.08,Y=q=>y1-q/Qm*(y1-y0);
  let Tm=10;for(let t=0;t<=90;t+=2){const h=hyd(t,c);Tm=Math.max(Tm,torques(t,h,c).Td);}Tm*=1.15;const YT=q=>y1-q/Tm*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let k=0;k<=4;k++){const q=Qm/1.08*k/4;g+=`<line x1="${x0}" y1="${Y(q)}" x2="${x1}" y2="${Y(q)}" stroke="currentColor" opacity=".08"/><text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q.toFixed(0)}</text><text x="${x1+4}" y="${Y(q)+3}" fill="#C26A1E">${(Tm/1.15*k/4).toFixed(0)}</text>`;}
  for(let t=0;t<=90;t+=10)g+=`<text x="${X(t)}" y="${y1+12}" text-anchor="middle">${t}°</text>`;
  g+=`<text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">disc angle</text><text x="${x0}" y="${y0-3}" opacity=".7">gpm</text><text x="${x1+4}" y="${y0-3}" fill="#C26A1E">in-lb</text>`;
  let d='',dt='';for(let t=0;t<=90;t+=1){const h=hyd(t,c);d+=(t?'L':'M')+X(t).toFixed(1)+','+Y(h.Q).toFixed(1);dt+=(t?'L':'M')+X(t).toFixed(1)+','+YT(torques(t,h,c).Td).toFixed(1);}
  g+=`<path d="${dt}" fill="none" stroke="#C26A1E" stroke-width="1.8" stroke-dasharray="5 3"/><path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  const h=hyd(S.ang,c);g+=`<circle cx="${X(S.ang)}" cy="${Y(h.Q)}" r="4.5" fill="#B4235A" stroke="#fff"/>`;
  if(c.lined)g+=`<line x1="${X(HIT)}" y1="${y0}" x2="${X(HIT)}" y2="${y1}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${X(HIT)+4}" y="${y1-30}" fill="#B4235A">disc hits pipe</text>`;
  g+=`<g transform="translate(${x0+12},${y0+12})"><line x1="0" y1="0" x2="16" y2="0" stroke="#3E86C9" stroke-width="2.4"/><text x="20" y="3">flow</text><line x1="0" y1="14" x2="16" y2="14" stroke="#C26A1E" stroke-width="1.8" stroke-dasharray="5 3"/><text x="20" y="17">flow torque (tries to close)</text></g>`;
  $('chart').innerHTML=g+'</g>';
}
let last=performance.now(),uiT=0,coT=0,driftT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  if(c.ang!==S.lastSet){S.cmd=c.ang;S.lastSet=c.ang;}
  const prev=S.ang;const rate=RM?1000:150;S.ang+=Math.max(-rate*dt,Math.min(rate*dt,S.cmd-S.ang));
  if(c.lined&&S.ang>HIT)S.ang=HIT;
  let h=hyd(S.ang,c);const T=torques(S.ang,h,c);S.drift=false;
  if(c.latch&&h.f>0&&T.Td>T.Tb&&Math.abs(S.ang-Math.min(S.cmd,c.lined?HIT:90))<0.6){S.drift=true;S.ang=Math.max(0,S.ang-(RM?40:8)*dt*Math.min(1,(T.Td-T.Tb)/Math.max(T.Tb,1)+0.2));S.cmd=S.ang;
    if(ts-driftT>300){driftT=ts;const v=Math.round(S.ang/10)*10;$('ang').value=v;S.lastSet=+$('ang').value;}}
  h=hyd(S.ang,c);S.h=h;
  draw(c,dt);
  if(ts-coT>120&&(Math.abs(S.ang-prev)>1e-3||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const d=dsv(),h=S.h,p1=c.p1,p2=h.f>0?Math.max(0,p1-h.dPv):0,rp=c.lined?RPL:RPN,g0=discGeo(S.ang);
  const bbIn=S.ds==='con'?15.5:d.bb;
  let g='';
  // inner back surfaces
  g+=part(13,poly(xH(-26,-5.8,rp),`fill="${pc(p1,p1)}"`)+poly(xH(-5.5,5.5,bbIn),`fill="${pc((p1+p2)/2,p1)}"`)+poly(xH(5.8,26,rp),`fill="${pc(p2,p1)}"`));
  // disc back half
  const F=off=>arc(t=>[g0.cx+off*g0.n[0]+R*Math.cos(t)*g0.u[0],g0.cy+off*g0.n[1]+R*Math.cos(t)*g0.u[1],R*Math.sin(t)],90,270,36);
  const Ff=F(TH/2),Fb=F(-TH/2);
  let dv=poly(hull(Ff.concat(Fb)),`fill="${BRD}" ${ES}`)+poly(Ff,`fill="${BR}" ${ES}`);
  if(S.ds==='tri'){const L=arc(t=>[g0.cx+(TH/2+0.05)*g0.n[0]+(R-0.7)*Math.cos(t)*g0.u[0],g0.cy+(TH/2+0.05)*g0.n[1]+(R-0.7)*Math.cos(t)*g0.u[1],(R-0.7)*Math.sin(t)],92,268,30);dv+=`<path d="${path3(L)}" fill="none" stroke="#3A3F44" stroke-width="1.1" stroke-dasharray=".7 .5"/>`;}
  g+=part(3,dv);
  const hr=3.6,hz=S.ds==='con'?[[-15.4,15.4]]:[[8,15],[-15,-8]];
  let hb='';for(const z of hz)hb+=poly(vHc(g0.sx,g0.sy,hr,z[0],z[1]),`fill="${BRD}" ${ES}`);
  g+=part(8,hb);
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,h.v*0.1))%1;
  let f='';if(h.Q>1){const n=Math.round(10+26*h.f);for(let k=0;k<n;k++){const u=(S.ph+k/n+((k*37)%11)/110)%1,x=-26+52*u,z=(((k*53)%17)-8)/8*(rp-2);const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".85" fill="#fff" opacity=".85"/>`;}}
  if(h.f===0&&c.seat&&!RM){for(let k=0;k<6;k++){const u=((performance.now()/900)+k/6)%1,x=-2+u*16,z=14.6-u*3;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".7" fill="#fff" opacity=".9"/>`;}}
  g+=part(13,f);
  // cut: pipes and flanges
  let pc2='';for(const s of [-1,1]){const xa=s<0?[-26,-9.8]:[9.8,26],xf=s<0?[-9.8,-5.8]:[5.8,9.8];
    pc2+=cutY(xa[0],xa[1],RPN,18)+cutY(xa[0],xa[1],-18,-RPN)+cutY(xf[0],xf[1],RPN,27.5)+cutY(xf[0],xf[1],-27.5,-RPN);
    if(c.lined){const xl=s<0?[-26,-5.8]:[5.8,26];pc2+=rY(xl[0],xl[1],RPL,RPN,`fill="${PTFE}" ${ES}`)+rY(xl[0],xl[1],-RPN,-RPL,`fill="${PTFE}" ${ES}`);}}
  g+=part(2,pc2);
  // cut: body
  const bb=d.bb,TOP=[[-5.5,bb],[5.5,bb],[5.5,21],[6,23],[6,38],[10,38],[10,41],[-10,41],[-10,38],[-6,38],[-6,23],[-5.5,21]],BOT=[[-5.5,-bb],[5.5,-bb],[5.5,-21],[5,-23],[5,-29],[-5,-29],[-5,-23],[-5.5,-21]];
  g+=part(1,cut(Y0(TOP))+cut(Y0(BOT)));
  g+=part(10,cutY(-10,10,38,41));
  // seat
  let sv='';
  if(S.ds==='con'){const LIN=[[-5.8,15.5],[5.8,15.5],[5.8,22],[5.5,22],[5.5,17],[-5.5,17],[-5.5,22],[-5.8,22]];sv+=poly(Y0(LIN),`fill="${RUB}" ${ES}`)+poly(Y0(MZ(LIN)),`fill="${RUB}" ${ES}`);}
  else{for(const s of [1,-1]){const z0=s>0?[RPN,24]:[-24,-RPN];sv+=rY(-5.8,-5.5,z0[0],z0[1],`fill="${RUB}"`)+rY(5.5,5.8,z0[0],z0[1],`fill="${RUB}"`);}
    if(S.ds==='dbl'){sv+=rY(-3,-0.6,15.3,17.6,`fill="${PTFE}" ${ES}`)+rY(-3,-0.6,-17.6,-15.3,`fill="${PTFE}" ${ES}`)+rY(-5.5,-3,15.8,19.5,`fill="${C.steelL}" ${ES}`)+rY(-5.5,-3,-19.5,-15.8,`fill="${C.steelL}" ${ES}`);}
    else{const SC=[[-1.9,15.3],[1.9,16.1],[1.9,16.9],[-1.9,16.9]];sv+=poly(Y0(SC),`fill="${BRD}" ${ES}`)+poly(Y0(MZ(SC)),`fill="${BRD}" ${ES}`);}}
  if(c.seat){const zz=S.ds==='con'?15.6:15.8;sv+=`<path d="${path3([[-1,0,zz],[0.2,0,zz+1.2],[1.2,0,zz]])}" fill="none" stroke="#B4235A" stroke-width=".7"/>`;}
  g+=part(4,sv);
  // disc cut face
  const rowsL=[],rowsR=[];for(let k=0;k<=40;k++){const z=-R*0.995+2*R*0.995*k/40,W=Math.sqrt(Math.max(0,R*R-z*z));
    const sA=(g0.cy*g0.s-TH/2)/g0.c,sB=(g0.cy*g0.s+TH/2)/g0.c,iA=(-W-g0.cy*g0.c)/g0.s,iB=(W-g0.cy*g0.c)/g0.s;
    const lo=Math.max(sA,iA),hi=Math.min(sB,iB);if(hi>lo){rowsL.push([g0.cx+lo,z]);rowsR.push([g0.cx+hi,z]);}}
  if(rowsL.length>1){const pg=rowsL.concat(rowsR.reverse());g+=part(3,poly(Y0(pg),`fill="${BR}" ${ES}`)+poly(Y0(pg),`fill="url(#hatchB)"`));}
  // hub cut, stem cut, bushings, seals, plug
  const hxh=Math.sqrt(hr*hr-d.e2*d.e2),hx=Math.sqrt(2.6*2.6-d.e2*d.e2),sx=d.e1;
  let hc='';for(const z of hz)hc+=rY(sx-hxh,sx+hxh,z[0],z[1],`fill="${BRD}" ${ES}`)+rY(sx-hxh,sx+hxh,z[0],z[1],`fill="url(#hatchB)"`);
  g+=part(8,hc);
  g+=part(5,rY(sx-hx,sx+hx,-27,44,`fill="${BR}" ${ES}`)+rY(sx-hx,sx+hx,-27,44,`fill="url(#hatchB)"`));
  g+=part(8,`<path d="${path3([[sx-hxh,0,S.ds==='con'?6:11],[sx+hxh,0,S.ds==='con'?6:11]])}" stroke="#2a2f35" stroke-width=".9"/>`);
  g+=part(6,rY(sx-hx-1.1,sx-hx,26,33,`fill="${BRD}" ${ES}`)+rY(sx+hx,sx+hx+1.1,26,33,`fill="${BRD}" ${ES}`)+rY(sx-hx-1.1,sx-hx,-25,-19,`fill="${BRD}" ${ES}`)+rY(sx+hx,sx+hx+1.1,-25,-19,`fill="${BRD}" ${ES}`));
  g+=part(7,rY(sx-hx-1.4,sx-hx,34,37.5,`fill="${RUB}"`)+rY(sx+hx,sx+hx+1.4,34,37.5,`fill="${RUB}"`));
  g+=part(9,rY(-3.6,3.6,-29.8,-27.4,`fill="${C.steelD}" ${ES}`));
  // notch plate
  const sy=g0.sy,PZ=41.6;const sect=r=>arc(t=>[sx+r*Math.cos(t),sy+r*Math.sin(t),PZ],80,190,28);
  const plate=[[sx,sy,PZ]].concat(sect(24.5));const plateB=plate.map(p=>[p[0],p[1],PZ-1]);
  let np=poly(hull(plate.concat(plateB)),`fill="#7E8893" ${ES}`)+poly(plate,`fill="${C.steelL}" ${ES}`);
  for(let a=0;a<=90;a+=10){const t=(90+a)*D;np+=`<path d="${path3([[sx+22.3*Math.cos(t),sy+22.3*Math.sin(t),PZ+0.02],[sx+24.5*Math.cos(t),sy+24.5*Math.sin(t),PZ+0.02]])}" stroke="#2a2f35" stroke-width=".8"/>`;}
  g+=part(11,np);
  // lever
  const r=(90+S.ang)*D,cs=Math.cos(r),sn=Math.sin(r),M=(a,b,z)=>[sx+a*cs-b*sn,sy+a*sn+b*cs,z];
  const outl=[[-4,-4],[4,-4],[4,-1.8],[LV,-1.8],[LV,1.8],[4,1.8],[4,4],[-4,4]];
  const top=outl.map(p=>M(p[0],p[1],44.6)),bot=outl.map(p=>M(p[0],p[1],43.3));
  let lv=poly([M(21.8,-1.3,43.3),M(24.6,-1.3,43.3),M(24.6,-1.3,c.latch?42.4:41.7),M(21.8,-1.3,c.latch?42.4:41.7)],`fill="${c.latch?'#B4235A':'#3A3F44'}" ${ES}`);
  lv+=poly(hull(top.concat(bot)),`fill="#5B6670" ${ES}`)+poly(top,`fill="#8A949D" ${ES}`);
  const tr=[[25,-3.2],[34,-3.2],[34,-2.2],[25,-2.2]];lv+=poly(hull(tr.map(p=>M(p[0],p[1],43.9)).concat(tr.map(p=>M(p[0],p[1],42.9)))),`fill="#3A3F44" ${ES}`);
  const gr=[[26,-2.4],[LV+0.6,-2.4],[LV+0.6,2.4],[26,2.4]];const gt=gr.map(p=>M(p[0],p[1],45.2)),gb=gr.map(p=>M(p[0],p[1],42.8));
  lv+=poly(hull(gt.concat(gb)),`fill="#7E2626" ${ES}`)+poly(gt,`fill="${GRIP}" ${ES}`);
  g+=part(12,lv);
  const hex=z=>arc(t=>[sx+3.6*Math.cos(t+r),sy+3.6*Math.sin(t+r),z],0,360,6);
  g+=part(5,poly(hull(arc(t=>[sx+2.2*Math.cos(t),sy+2.2*Math.sin(t),44.6],0,360,14).concat(arc(t=>[sx+2.2*Math.cos(t),sy+2.2*Math.sin(t),49],0,360,14))),`fill="${BR}" ${ES}`)+poly(hull(hex(46).concat(hex(48))),`fill="${C.steelD}" ${ES}`)+poly(hex(48),`fill="${C.steelL}" ${ES}`)+poly(arc(t=>[sx+2.2*Math.cos(t),sy+2.2*Math.sin(t),49],0,360,14),`fill="${BR}" ${ES}`)+`<path d="${path3([[sx+2.2*Math.cos(r),sy+2.2*Math.sin(r),49.05],[sx-2.2*Math.cos(r),sy-2.2*Math.sin(r),49.05]])}" stroke="#2a2f35" stroke-width=".9"/>`);
  g+=`<path d="${path3([[-25,0,-11],[-15,0,-11]])}" stroke="#fff" stroke-width="1.6" marker-end="url(#ahw)"/>`+tYp(-20,0.1,-8.6,'FLOW',2.4,'#fff');
  g+=tYp(30,0.1,-20,'8"  CL150  '+d.tag,2.2,'#2a2f35');
  $('dyn').innerHTML=g;
}
function ui(c){
  const a=S.ang,h=hyd(a,c),T=torques(a,h,c),F=T.move/LEVER_IN,d=DS[c.ds];
  $('angV').textContent=Math.round(a)+'° '+(a<0.5?'(closed)':a>89.5?'(open)':'');$('p1V').textContent=c.p1+' psig';
  $('roA').textContent=a.toFixed(0)+'° · '+(h.f*100).toFixed(0)+' %';
  const leak=h.f===0&&c.seat?(c.ds==='con'?6:c.ds==='dbl'?4:2.5)*Math.sqrt(c.p1/50):0;
  $('roF').textContent=(h.f>0?h.Q.toFixed(0):leak.toFixed(1))+' gpm · '+(h.f>0?h.dPv.toFixed(h.dPv<10?1:0):c.p1)+' psi';
  const sig=h.f>0&&h.dPv>0.5?(c.p1+14.7-0.34)/h.dPv:null;
  $('roV').textContent=(h.v).toFixed(1)+' ft/s · '+(sig===null?'—':sig.toFixed(1));
  $('roT').textContent=T.move.toFixed(0)+' · '+T.Td.toFixed(0)+' in-lb';
  chart(c);
  const n=[];let cls='ok';
  if(h.f===0){n.push(`Closed: ${c.p1} psi held.`);n.push(c.ds==='con'?'The disc edge is squeezed into the rubber liner.':c.ds==='dbl'?'The offset disc has cammed onto the PTFE seat.':'The laminated seal sits on the cone seat: metal to metal, no rubbing.');
    if(c.seat){cls='warn';n.push(`The damaged seat passes about ${leak.toFixed(1)} gpm.`);}
    n.push(`Breaking it open takes about ${T.move.toFixed(0)} in-lb (${F.toFixed(0)} lbf on a ${LEVER_IN} in lever).`);}
  else{n.push(`${a.toFixed(0)}° open: ${h.Q.toFixed(0)} gpm, ${h.dPv.toFixed(h.dPv<10?1:0)} psi across the valve.`);
    if(a<=d.zone&&d.zone>3)n.push('The disc is still rubbing the liner in this range.');
    if(h.v>16){cls='warn';n.push(`Velocity ${h.v.toFixed(1)} ft/s is above the usual 16 ft/s limit for a resilient-seated valve: expect noise, flow torque and liner damage.`);}
    if(a<30&&h.dPv>15){cls='warn';n.push('Throttling near closed: jets past the disc edge erode the seat.');}
    if(sig!==null&&sig<2){cls='warn';n.push(`Cavitation likely (σ ≈ ${sig.toFixed(1)}).`);}
    if(T.Td>20)n.push(`Flow is twisting the disc towards closed with about ${T.Td.toFixed(0)} in-lb; ${c.latch?(T.Td>T.Tb?'the worn latch can\'t hold it':'with the latch worn, only stem friction is holding it here'):'the latch in the notch holds it'}.`);}
  if(S.drift||(c.latch&&h.f>0&&T.Td>T.Tb)){cls='warn';n.push('The lever is creeping closed: the latch no longer holds the notch. Flow is falling, and a fast closure can cause water hammer. Fix the latch or fit a gear operator.');}
  if(c.lined&&S.cmd>HIT+0.5&&a>=HIT-0.5){cls='warn';n.push(`The disc hits the lined pipe at about ${HIT.toFixed(0)}° and can't open further. Use a spacer, a valve with a smaller disc swing, or pipe with enough bore.`);}
  if(F>100){cls='warn';n.push(`About ${F.toFixed(0)} lbf on the lever: fit a gear operator.`);}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
requestAnimationFrame(frame);
select(1,false);
})();
