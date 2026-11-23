const G=2.0,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const cutYm=(x0,x1,z0,z1)=>cutY(x0,x1,z0,z1)+cutY(x0,x1,-z1,-z0);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,16).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,16)));
const vH2=(cx,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const circ=(cx,cz,r,n)=>arc(a=>[cx+r*Math.cos(a),0,cz+r*Math.sin(a)],0,360,n||18);
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const FL={1:['#D3E3F2','#1F548F'],1000:['#D9C7A8','#5E4422'],50000:['#E6D3B3','#7A4E1C']};
const STL='#7E8893',BLK='#2A2D30',CHR='#D3D9DE';
// geometry
const R=1.5,E=0.65,PS=8,L0=-24;
const XS=[];for(let x=L0;x<=0.001;x+=0.25)XS.push(+x.toFixed(2));
const PROF=XS.map(x=>{const a=2*Math.PI*x/PS,c=Math.cos(a),s=Math.sin(a);let lo=null,hi=null;
  for(let z=-3;z<=3;z+=0.01){let t=z*c;t=Math.max(-2*E,Math.min(2*E,t));const d2=(t*s)**2+(z-t*c)**2;if(d2<=R*R){if(lo===null)lo=z;hi=z;}}return [lo,hi];});
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-36,-12,-11],[42,-12,-11],[42,8,-11],[-36,8,-11]],`fill="currentColor" opacity=".04"`);
st+=part(13,boxS(-30,40,-7,4,-10.6,-9,[C.steelL,C.steel,'#B9C1C9'])+boxS(-27,-24,-5,0,-9,-5.4,[C.steelL,C.steel,'#B9C1C9'])+boxS(3,9,-5,0,-9,-6.4,[C.steelL,C.steel,'#B9C1C9'])+boxS(16,21,-4,0,-9,-4.4,[C.steelL,C.steel,'#B9C1C9'])+boxS(24,38,-5,3,-9,-5,[C.steelL,C.steel,'#B9C1C9']));
st+=part(10,poly(sc(xCyl(-27,1,-4.8,5.6,0.35)),`fill="${STL}"`)+poly(sc(xCyl(-27,1,-4.8,-5.6,0.35)),`fill="${STL}"`));
st+=part(9,poly(sc(xH(-34,-27,2.6)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-28.5,-27,5.8)),`fill="${C.steelL}" ${ES}`)+poly(sc(xH(-27,-24,5.8)),`fill="${C.steel}" ${ES}`));
st+=part(1,poly(sc(xH(-24,0,5.4)),`fill="${C.steel}" ${ES}`));
st+=part(4,poly(sc(xH(0,12,6.4)),`fill="${C.steel}" ${ES}`)+poly(sc(vH2(5.5,2.8,6.4,11)),`fill="${C.steel}" ${ES}`)+poly(sc(vH2(5.5,4.2,11,12)),`fill="${C.steelL}" ${ES}`));
st+=part(7,poly(sc(xH(12,22,4.4)),`fill="${C.steel}" ${ES}`));
st+=part(8,boxS(23,31,-5,3,-5,5,['#8FA3B8','#5D6E80','#6E7F90'])+poly(sc(xCyl(31,40,-1,0,4.2)),`fill="#4E7DB0" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={run:false,fl:1000,rpm:0,th:0,P:0,Q:0,Qth:0,slip:0,T:0,hp:0,Ts:75,burn:false,trip:'',ovT:0,t:0,startT:0,peak:0};
const PARTS=[
{n:1,name:'Stator',c:BLK,a:()=>[-12,0,4.4],does:'Steel tube lined with a moulded elastomer double helix: the stationary half of every cavity.',fails:'Burns in seconds dry; tears from over-pressure; swells in the wrong chemical.',tip:'A stator is the main wear part: budget for it.',spec:'NBR, NR, EPDM, FKM; 3 stages.'},
{n:2,name:'Rotor',c:CHR,a:()=>[-18,0,0.5],does:'Single-helix steel rotor that turns and rolls inside the stator.',fails:'Chrome worn or scored: chews new stators.',tip:'Undersized rotors are used for hot duties where the stator expands.',spec:'Hard-chrome tool steel.'},
{n:3,name:'Cavities',c:'#8B6B3E',a:()=>[-6,0,2.2],does:'Sealed pockets between rotor and stator that travel steadily from suction to discharge.',fails:'Leak back (slip) when pressure per stage is too high or parts are worn.',tip:'Same size all the way: no crushing of solids or shearing of polymer.',spec:'—'},
{n:4,name:'Suction housing and inlet',c:'#A3ADB7',a:()=>[8.2,0,11.4],does:'Feeds liquid to the rotor and houses the connecting rod.',fails:'Bridging of thick sludge over the inlet.',tip:'Hopper or auger-fed versions handle cake that won\'t flow on its own.',spec:'—'},
{n:5,name:'Connecting rod and joints',c:'#C9A227',a:()=>[6,0,1.2],does:'Takes the drive from the straight shaft to the orbiting rotor through two pin or gear joints.',fails:'Joint seal failure lets grit in; joints wear and knock.',tip:'Grease-filled joints have their own sleeves: check them at every stator change.',spec:'—'},
{n:6,name:'Shaft seal',c:BLK,a:()=>[13.2,0,2.6],does:'Packing or mechanical seal where the drive shaft enters the suction housing.',fails:'Sees full discharge pressure if the pump runs in reverse.',tip:'Low pressure on the suction side normally makes this an easy seal.',spec:'Packing or cartridge seal.'},
{n:7,name:'Bearing housing',c:'#A3ADB7',a:()=>[18,0,4.4],does:'Carries the drive shaft and the axial thrust from the rotor.',fails:'—',tip:'Some designs use the gearbox bearings instead (close-coupled).',spec:'—'},
{n:8,name:'Gearmotor drive',c:'#4E7DB0',a:()=>[36,-1,4.2],does:'Low-speed, high-torque drive: PC pumps typically run 50–400 rpm.',fails:'Overloads on start with a tight or swollen stator.',tip:'Use a VFD with high starting torque.',spec:'5 hp with reducer.'},
{n:9,name:'Discharge end',c:'#A3ADB7',a:()=>[-31,0,2.6],does:'Collects flow from the last cavity.',fails:'—',tip:'Reverse the rotation and this becomes the suction.',spec:'—'},
{n:10,name:'Tie rods',c:STL,a:()=>[-20,-4.8,6],does:'Clamp the stator between the suction and discharge housings.',fails:'Uneven tightening distorts the stator.',tip:'Loosen them and slide the stator off the rotor to replace it.',spec:'—'},
{n:11,name:'Dry-run sensor',c:'#E0533A',a:()=>[-12,0,6.6],does:'Temperature sensor in the stator that stops the pump if it starts to overheat.',fails:'Bypassed: one dry start can ruin the stator.',tip:'A flow switch or a pressure switch on the suction also works.',spec:'PTC or RTD.'},
{n:12,name:'Discharge pressure switch',c:'#2F9E5B',a:()=>[-30,0,5.6],does:'Stops the pump before a blocked line over-pressures it.',fails:'—',tip:'Use a diaphragm-seal gauge on sludge.',spec:'Set 10% over normal.'},
{n:13,name:'Base frame',c:'#A3ADB7',a:()=>[-28,4,-10],does:'Supports the long pump and drive in line.',fails:'—',tip:'Leave room to pull the stator.',spec:'—'}
];
const leg=$('legend');const tx=v=>typeof v==='function'?v():v;const nm=p=>tx(p.name);let sel=1;
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-97,R:116};let co="";const top=-56,bot=78;
  const all=PARTS.map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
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
document.querySelectorAll('[data-fl]').forEach(b=>b.addEventListener('click',()=>{S.fl=+b.dataset.fl;document.querySelectorAll('[data-fl]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));}));
$('bRun').addEventListener('click',()=>{if(S.run){S.run=false;}else{if(S.burn){S.burn=false;S.Ts=75;S.msgNew=S.t;}S.run=true;S.trip='';S.startT=S.t;S.peak=0;}$('bRun').textContent=S.run?'Stop pump':(S.burn?'Fit new stator and start':'Start pump');});

// ---------- model ----------
const DISP=0.06,RATE=225,TMAX=130;
const cfg=()=>({rpm:+$('rpm').value,dv:+$('dv').value/100,psw:$('psw').checked,worn:$('worn').checked,swl:$('swl').checked,dry:$('dry').checked,rev:$('rev').checked});
const vmax=f=>f<=1?500:f<=1000?300:150;
const slipQ=(P,c)=>{let s=0.012*Math.pow(Math.max(0,P),1.2)/Math.pow(S.fl,0.35)*(c.worn?3:1)*(S.burn?6:1);if(P>RATE)s*=1+(P/RATE-1)*6;return s;};
const sysQ=(P,c)=>{if(c.dv<0.02||P<=10)return 0;const kl=0.01*Math.sqrt(S.fl),kv=0.15/c.dv;return (-kl+Math.sqrt(kl*kl+4*kv*(P-10)))/(2*kv);};
function stop(why){S.run=false;S.trip=why;S.tripT=S.Ts;$('bRun').textContent=S.burn?'Fit new stator and start':'Start pump';}
function step(dt,c){S.t+=dt;
  const target=S.run&&!(c.swl&&S.t-S.startT<1.5)?c.rpm:0;S.rpm+=Math.max(-dt*400,Math.min(dt*400,target-S.rpm));
  const fill=S.rpm>vmax(S.fl)&&S.fl>1000?Math.pow(vmax(S.fl)/S.rpm,0.7):1;
  const qth=c.dry?0:DISP*S.rpm*fill;S.Qth=qth;
  const net=P=>qth-slipQ(P,c)-sysQ(P,c);let Peq;
  if(qth<0.05)Peq=0;else{let lo=0,hi=2000;if(net(hi)>0)Peq=hi;else{for(let i=0;i<50;i++){const m=(lo+hi)/2;if(net(m)>0)lo=m;else hi=m;}Peq=(lo+hi)/2;}}
  if(Peq>S.P+20)S.P+=Math.min(Peq-S.P,150*dt);else S.P+=(Peq-S.P)*Math.min(1,dt*4);
  S.slip=slipQ(S.P,c);S.Q=Math.max(0,qth-S.slip);if(c.rev)S.Q=-S.Q;S.peak=Math.max(S.peak,S.P);
  // torque & temperature
  const tf=25*(c.swl?3:1)*(S.fl>=50000?1.5:1),start=S.run&&S.t-S.startT<1.2?2:1;S.T=S.rpm>1||S.run?tf*start+0.184*S.P:0;S.hp=S.T*S.rpm/5252;
  if(S.T>TMAX&&S.run){S.ovT+=dt;if(S.ovT>0.6){stop(S.t-S.startT<1.5?'start':'torque');}}else S.ovT=Math.max(0,S.ovT-dt);
  const tgt=75+25*S.rpm/500*(c.swl?2:1);if(c.dry&&S.rpm>5)S.Ts+=dt*22;else S.Ts+=(tgt-S.Ts)*Math.min(1,dt*0.3);
  if(S.Ts>250&&!S.burn){S.burn=true;}
  if(c.psw&&S.run){if(S.Ts>140&&c.dry)stop('dry');if(S.P>RATE*1.1)stop('press');}
  if(!RM)S.th+=(c.rev?-1:1)*S.rpm/60*2*Math.PI*dt*0.35;}
function chart(c){const x0=56,x1=470,PM=400,X=p=>x0+Math.min(p,PM)/PM*(x1-x0);const y0=14,y1=196,QM=32,Y=q=>y1-Math.max(0,Math.min(q,QM))/QM*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let p=0;p<=PM;p+=100)g+=`<line x1="${X(p)}" y1="${y0}" x2="${X(p)}" y2="${y1}" stroke="currentColor" opacity=".07"/><text x="${X(p)}" y="${y1+12}" text-anchor="middle">${p}</text>`;
  for(let q=0;q<=QM;q+=8)g+=`<text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q}</text>`;
  g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end">gpm</text><text x="${x1}" y="${y1+26}" text-anchor="end" opacity=".7">discharge pressure, psi</text>`;
  for(const r of [100,200,300,400,500]){let d='';for(let p=0;p<=PM;p+=4){const q=Math.max(0,DISP*r-slipQ(p,c));d+=(p?'L':'M')+X(p).toFixed(1)+','+Y(q).toFixed(1);}const cur=Math.abs(r-c.rpm)<50;g+=`<path d="${d}" fill="none" stroke="#C9A227" stroke-width="${cur?2.4:1}" opacity="${cur?1:.55}"/><text x="${x0+4}" y="${Y(DISP*r)-3}" fill="#9C7C17">${r} rpm</text>`;}
  {let d='';for(let p=10;p<=PM;p+=4){const q=sysQ(p+0.001,c);d+=(p>10?'L':'M')+X(p).toFixed(1)+','+Y(q).toFixed(1);}if(c.dv>=0.02)g+=`<path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2"/>`;}
  g+=`<line x1="${X(RATE)}" y1="${y0}" x2="${X(RATE)}" y2="${y1}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${X(RATE)+3}" y="${y0+10}" fill="#B4235A">3 stages × 75 psi</text>`;
  g+=`<circle cx="${X(S.P)}" cy="${Y(Math.abs(S.Q))}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/><text x="${x1+6}" y="40" fill="#C9A227">pump</text><text x="${x1+6}" y="52" fill="#3E86C9">system</text></g>`;
  $('chart').innerHTML=g;}
let last=performance.now(),uiT=0,chT=0,coDone=false;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<4;k++)step(dt/4,c);draw(c);if(!coDone){coDone=true;callouts();}
  if(ts-chT>200){chT=ts;chart(c);}if(ts-uiT>250){uiT=ts;ui(c);}requestAnimationFrame(frame);}
// ---------- drawing ----------
function draw(c){const fc=FL[S.fl],pcol=p=>lerpC(fc[0],fc[1],Math.min(1,Math.max(0,p)/250));
  const Pd=c.rev?0:S.P,Pin=c.rev?S.P:0,dry=c.dry;let g='';
  // discharge end
  g+=part(9,cutYm(-34,-27,2.6,3.1)+cutYm(-28.5,-27,3.1,5.8)+cutY(-27,-24,5,5.8)+cutY(-27,-24,-5.8,-5)+rY(-34,-24,-2.6,2.6,`fill="${dry?'#EEF1F4':pcol(Pd)}"`)+rY(-27,-24,-5,5,`fill="${dry?'#EEF1F4':pcol(Pd)}"`));
  // stator tube and fluid slices
  g+=part(1,cutYm(-24,0,4.6,5.4));
  let fl='';for(let i=0;i<XS.length-1;i++){const x=XS[i],x2=XS[i+1],[lo,hi]=PROF[i],[lo2,hi2]=PROF[i+1];const f=-x/24,p=c.rev?Pin*(1-f):Pd*f+Pin*(1-f);
    fl+=polyS(Y0([[x,lo],[x2,lo2],[x2,hi2],[x,hi]]),`fill="${dry?'#EEF1F4':pcol(p)}"`);}
  g+=part(3,fl);
  const top=XS.map((x,i)=>[x,PROF[i][1]]),bot=XS.map((x,i)=>[x,PROF[i][0]]);
  g+=part(1,polyS(Y0(top.concat([[0,4.6],[L0,4.6]])),`fill="${S.burn?'#5A2B1E':BLK}" ${ES}`)+polyS(Y0(bot.concat([[0,-4.6],[L0,-4.6]])),`fill="${S.burn?'#5A2B1E':BLK}" ${ES}`));
  // rotor band
  const th=S.th,rt=[],rb=[];for(let x=L0-0.5;x<=0.8;x+=0.25){const a=2*Math.PI*x/PS,s=2*E*Math.cos(a-th),yc=s*Math.sin(a),zc=s*Math.cos(a),h=Math.sqrt(Math.max(0,R*R-yc*yc));rt.push([x,zc+h]);rb.push([x,zc-h]);}
  g+=part(2,polyS(Y0(rt.concat(rb.slice().reverse())),`fill="${CHR}" ${ES}`)+polyS(Y0(rt.concat(rb.slice().reverse())),`fill="url(#hatch)" opacity=".5"`));
  // suction housing
  const zr=E*Math.cos(th);
  g+=part(4,cutYm(0,12,5.4,6.4)+cutY(11.4,12,1.6,5.4)+cutY(11.4,12,-5.4,-1.6)+rY(0,11.4,-5.4,5.4,`fill="${dry?'#F4F6F8':pcol(Pin)}"`)+cutY(3,3.8,6.4,11)+cutY(7.2,8,6.4,11)+rY(3.8,7.2,5.4,11,`fill="${dry?'#F4F6F8':pcol(Pin)}"`)+cutY(1.6,9.4,11,12));
  if(dry)g+=part(4,rY(0,11.4,-5.4,-4.4,`fill="#BFA77E" opacity=".6"`));
  // connecting rod
  {const ax=1.4,az=zr,bx=10.4,bz=0,L=Math.hypot(bx-ax,bz-az),nx=-(bz-az)/L*0.55,nz=(bx-ax)/L*0.55;
    g+=part(5,polyS(Y0([[ax+nx,az+nz],[bx+nx,bz+nz],[bx-nx,bz-nz],[ax-nx,az-nz]]),`fill="#C9A227" ${ES}`)+polyS(circ(ax,az,1.1),`fill="#9C7C17" ${ES}`)+polyS(circ(bx,bz,1.1),`fill="#9C7C17" ${ES}`)+rY(0.4,1.4,az-1.3,az+1.3,`fill="${CHR}" ${ES}`));}
  // shaft, seal, bearing housing
  g+=part(7,cutYm(14.6,22,2.6,4.4)+cutYm(14.6,15.4,1.2,2.6)+cutYm(21.2,22,1.2,2.6));
  g+=rY(10.4,24,-1.2,1.2,`fill="${STL}" ${ES}`);
  {let mk='';const a=S.th*1.0;for(let k=0;k<3;k++){const aa=a+k*2.09,sa=Math.sin(aa);if(sa<0.2)continue;mk+=`<path d="${path3([[12.4,0,1.2*Math.cos(aa)],[23.6,0,1.2*Math.cos(aa)]])}" stroke="#DCE1E5" stroke-width=".5"/>`;}g+=mk;}
  g+=part(6,cutYm(12,14.6,2.6,3.6)+(()=>{let p='';for(let k=0;k<4;k++)p+=rY(12.2+k*0.55,12.65+k*0.55,1.2,2.6,`fill="${BLK}" ${ES}`)+rY(12.2+k*0.55,12.65+k*0.55,-2.6,-1.2,`fill="${BLK}" ${ES}`);return p;})());
  g+=part(7,polyS(circ(16.6,1.9,0.6,12),`fill="#5B6670"`)+polyS(circ(16.6,-1.9,0.6,12),`fill="#5B6670"`)+polyS(circ(19.6,1.9,0.6,12),`fill="#5B6670"`)+polyS(circ(19.6,-1.9,0.6,12),`fill="#5B6670"`));
  // sensors
  g+=part(11,rY(-12.6,-11.4,5.4,6.8,`fill="${S.Ts>140?'#E0533A':'#2F9E5B'}" ${ES}`)+tYp(-12,0.05,7.2,Math.round(S.Ts)+'°F',1.4,'currentColor'));
  g+=part(12,rY(-30.3,-29.7,2.6,4.2,`fill="${STL}" ${ES}`)+polyS(circ(-30,5.6,1.4,20),`fill="#F4F1EA" stroke="#2a2f35" stroke-width=".5"`)+(()=>{const f=Math.min(1,Pd/400),a=(225-270*f)*D;return `<path d="${path3([[-30,0,5.6],[-30+1.1*Math.cos(a),0,5.6+1.1*Math.sin(a)]])}" stroke="#B4235A" stroke-width=".8"/>`;})());
  g+=part(8,tYp(35,3.0,0,S.run?Math.round(S.rpm)+' rpm':'OFF',1.8,'#fff'));
  g+=tYp(-31,0.1,-4.2,c.rev?'IN →':'← OUT',1.8,'currentColor')+tYp(5.5,0.1,12.8,c.rev?'OUT ↑':'IN ↓',1.8,'currentColor');
  if(S.burn)g+=tYp(-20,0.1,-7.6,'STATOR BURNED',2.2,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(c){
  $('rpmV').textContent=c.rpm+' rpm';$('dvV').textContent=Math.round(c.dv*100)+'% open';
  $('roQ').textContent=S.Q.toFixed(1)+' · '+S.slip.toFixed(1)+' gpm';$('roP').textContent=S.P.toFixed(0)+' psi · '+(S.P/3).toFixed(0)+' psi';
  $('roT').textContent=S.T.toFixed(0)+' lb·ft · '+S.hp.toFixed(1)+' hp';$('roS').textContent=Math.round(S.Ts)+' °F';
  const n=[];let cls='ok';
  if(S.trip==='dry'){cls='warn';n.push(`Dry-run protection stopped the pump at ${Math.round(S.tripT)} °F stator temperature: the suction ran empty. The stator survived because the sensor was in service.`);}
  if(S.trip==='press'){cls='warn';n.push(`The pressure switch stopped the pump at ${S.peak.toFixed(0)} psi: the discharge is blocked.`);}
  if(S.trip==='start'){cls='warn';n.push(c.swl?'Won\'t start: the swollen stator grips the rotor so hard that breakaway torque exceeds the drive. Check elastomer compatibility.':'Tripped on starting torque.');}
  if(S.trip==='torque'){cls='warn';n.push(`Drive tripped on torque (${S.T.toFixed(0)} lb·ft) at ${S.peak.toFixed(0)} psi.`+(!c.psw?' With no pressure switch, the blocked discharge drove the pressure far past the 225 psi rating: expect a torn stator or a broken connecting rod.':''));}
  if(S.burn){cls='warn';n.push('Stator burned: dry running destroyed the elastomer in seconds. Slip is now huge and rubber is going downstream. Fit a new stator.');}
  if(S.run){
    if(c.dry&&!S.burn&&!c.psw){cls='warn';n.push(`Running dry with no protection: the stator is at ${Math.round(S.Ts)} °F and climbing. Without liquid to cool and lubricate it, the rubber burns at the sealing lines.`);}
    else if(c.dry&&!S.burn){cls='warn';n.push(`Suction empty: stator heating (${Math.round(S.Ts)} °F); the dry-run sensor trips at 140 °F.`);}
    if(S.P>RATE&&!c.rev){cls='warn';n.push(`${S.P.toFixed(0)} psi is over the 225 psi rating for 3 stages (${(S.P/3).toFixed(0)} psi per stage): slip shoots up and the elastomer can tear.`);}
    if(c.dv<0.02&&S.P<RATE&&!c.rev){cls='warn';n.push('Discharge valve shut: pressure is climbing. A PC pump is positive displacement, so something must stop it.');}
    if(S.rpm>vmax(S.fl)+5){cls='warn';n.push(S.fl>1000?`Too fast for paste: the cavities can't fill (max about ${vmax(S.fl)} rpm), so output falls and the stator wears.`:`Above the ${vmax(S.fl)} rpm guide for ${S.fl>1?'abrasive sludge':'this duty'}: stator and rotor wear rises steeply with speed.`);}
    if(c.worn&&!S.burn){cls='warn';n.push(`Worn stator and rotor: slip is ${S.slip.toFixed(1)} gpm, three times normal. Raising the speed hides it for a while.`);}
    if(c.rev){cls='warn';n.push('Reverse rotation: the pump now pushes towards the suction housing. That\'s useful for clearing blockages, but the shaft seal and suction housing now see discharge pressure.');}
    if(S.fl===1&&!c.worn)n.push('On water a PC pump slips more and wears the stator without the lubrication a sludge gives. Use a centrifugal pump for clean water.');
    if(!n.length)n.push(`Moving ${S.Q.toFixed(1)} gpm at ${S.P.toFixed(0)} psi (${(S.P/3).toFixed(0)} psi per stage). Flow is set by speed: ${(DISP*c.rpm).toFixed(1)} gpm displaced, ${S.slip.toFixed(1)} gpm slipping back.`);}
  else if(!n.length)n.push('Stopped. Press Start pump.');
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
