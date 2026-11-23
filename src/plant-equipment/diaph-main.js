let G=2.8;const sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vH2=(cx,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const yCyl=(xc,zc,r,y0,y1)=>hull(arc(a=>[xc+r*Math.cos(a),y0,zc+r*Math.sin(a)],0,360,16).concat(arc(a=>[xc+r*Math.cos(a),y1,zc+r*Math.sin(a)],0,360,16)));
const circ=(cx,cz,r,n)=>arc(a=>[cx+r*Math.cos(a),0,cz+r*Math.sin(a)],0,360,n||20);
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const lc=(p,hi)=>lerpC('#CDEBE6','#1F6F64',Math.min(1,Math.max(0,p)/(hi||100)));
const air=p=>lerpC('#E6EEF4','#5FA3D6',Math.min(1,p/100));
const BLK='#2A2D30',BRZ='#C9A227',STL='#7E8893';
const svg=$('rig');
svg.innerHTML=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs><g id="st"></g><g id="dyn"></g><g id="co"></g>`;

const S={md:'aodd',run:false,s:0,dir:1,Q:0,Pd:0,Pi:0,cpm:0,scfm:0,ph:0,t:0,hist:[],dirty:true,ice:0,stallT:0,relief:0,Pm:0};
const aodd=()=>S.md==='aodd';
const PA_A=[
{n:1,name:'Centre section',c:'#A3ADB7',a:()=>[0,0,-7.5],does:'Holds the air chambers, air valve and shaft bushing.',fails:'Shaft seal wear lets air into the wrong chamber.',tip:'Rebuild kits include shaft seals: replace them with the diaphragms.',spec:'Aluminium, polypropylene, stainless.'},
{n:2,name:'Air valve',c:'#5FA3D6',a:()=>[3,0,6.2],does:'Shifting spool that sends air to one side and exhausts the other; shifted by a pilot at each end of stroke.',fails:'Ices up on wet air; sticks on dirt; centre-stalls at low pressure.',tip:'Most modern valves are lube-free and stall-free.',spec:'—'},
{n:3,name:'Diaphragms',c:BLK,a:()=>[-7,0,4.6],does:'Separate air from liquid and do the pumping.',fails:'Flex fatigue: rupture puts product into the air exhaust.',tip:'Change on hours or cycles, before they fail.',spec:'Santoprene, Buna, PTFE-faced, Viton.'},
{n:4,name:'Shaft and plates',c:STL,a:()=>[0,0,0.6],does:'Ties the two diaphragms together so one pushes while the other pulls.',fails:'Loose plate bolts tear diaphragms.',tip:'Torque outer plates to spec.',spec:'Stainless.'},
{n:5,name:'Liquid chambers',c:'#A3ADB7',a:()=>[-14.4,0,-4],does:'Outer covers forming each pumping chamber.',fails:'Cracked or eroded by abrasive slurry.',tip:'Conductive bodies for flammables (static).',spec:'Metal or plastic.'},
{n:6,name:'Inlet check balls',c:BRZ,a:()=>[-10.5,0,-9.5],does:'Let liquid in on the suction stroke, close on the discharge stroke.',fails:'Worn or swollen: flow drops.',tip:'Use flap valves for large solids.',spec:'PTFE, Buna, stainless.'},
{n:7,name:'Outlet check balls',c:BRZ,a:()=>[10.5,0,9.5],does:'Let liquid out on the discharge stroke, close on suction.',fails:'Stuck by debris: that side stops pumping.',tip:'An uneven rhythm means one ball is sticking.',spec:'—'},
{n:8,name:'Inlet manifold',c:'#A3ADB7',a:()=>[6,0,-13.8],does:'Feeds both chambers from the suction port.',fails:'Air leaks at manifold gaskets reduce suction lift.',tip:'Self-primes from dry up to about 15–20 ft.',spec:'—'},
{n:9,name:'Outlet manifold',c:'#A3ADB7',a:()=>[-6,0,13.8],does:'Collects both chambers into the discharge.',fails:'—',tip:'Pulsation is largest here.',spec:'—'},
{n:10,name:'Air exhaust and muffler',c:'#5B6670',a:()=>[-2,4,5.5],does:'Spent air leaves here; the muffler cuts the noise.',fails:'Frost blocks it on humid air; product here means a ruptured diaphragm.',tip:'Pipe the exhaust to a safe place on hazardous liquids.',spec:'—'},
{n:11,name:'Air inlet and regulator',c:'#5FA3D6',a:()=>[2.4,4,6.8],does:'Sets the air pressure, which sets the maximum discharge pressure.',fails:'Undersized air line starves the pump.',tip:'Use a needle valve for flow and a regulator for pressure.',spec:'Filter-regulator, 1/2 in.'},
{n:12,name:'Pulsation dampener',c:'#A3ADB7',show:()=>$('damp').checked,a:()=>[6,0,17.4],does:'Air cushion on the discharge that smooths the pulses.',fails:'Not charged: no smoothing.',tip:'Mount it right at the pump outlet.',spec:'—'}
];
const PA_M=[
{n:1,name:'Pump head',c:'#A3ADB7',a:()=>[-14,0,-4],does:'Liquid end: chamber in front of the diaphragm.',fails:'Cracked plastic heads leak chemical.',tip:'PVDF or PVC for acids; stainless for solvents.',spec:'—'},
{n:2,name:'Diaphragm',c:BLK,a:()=>[-7.5,0,5.4],does:'Moved a fixed distance each stroke by the drive; the volume it sweeps is the dose.',fails:'Rupture: chemical reaches the drive.',tip:'PTFE-faced for most chemicals.',spec:'—'},
{n:3,name:'Suction check valves',c:BRZ,a:()=>[-9.5,0,-11.5],does:'Two balls in series for a tight seal at low flow.',fails:'Dirty or crystallised: under-feeding.',tip:'Flush with water after shutting down sodium hypochlorite service.',spec:'Ceramic balls.'},
{n:4,name:'Discharge check valves',c:BRZ,a:()=>[-9.5,0,11.5],does:'Two balls in series stop backflow from the process.',fails:'Leaking: liquid slips back, flow falls.',tip:'Most common cause of low output.',spec:'—'},
{n:5,name:'Eccentric drive',c:STL,a:()=>()=>[7,0,0],does:'Motor and gearbox turn an eccentric; a connecting rod pushes the diaphragm.',fails:'Worn gears change stroke slightly.',tip:'Oil-filled; check the level.',spec:'—'},
{n:6,name:'Stroke length knob',c:'#B4235A',a:()=>[2,0,10],does:'Sets how far the diaphragm moves each stroke (0–100%).',fails:'Vibrates loose: dose drifts.',tip:'Lock it after calibration.',spec:'Best accuracy above 20–30%.'},
{n:7,name:'Motor',c:'#4E7DB0',a:()=>[14,3,0],does:'Constant or variable speed; flow ∝ speed.',fails:'—',tip:'Pace dosing to flow with the speed input.',spec:'1/2 hp, 4–20 mA speed input.'},
{n:8,name:'Backpressure valve',c:'#2F9E5B',a:()=>[1.5,0,18],does:'Keeps at least 25 psi on the discharge so liquid can\'t siphon through the checks and keeps them seating.',fails:'Missing: siphoning and over-feeding.',tip:'Essential when injecting into a low-pressure or downhill line.',spec:'Set 25–50 psi.'},
{n:9,name:'Pressure relief valve',c:'#D64545',a:()=>[-3,0,20],does:'Protects pump and tubing if the line is blocked: returns flow to the tank.',fails:'Missing: tubing bursts or the diaphragm fails.',tip:'Pipe its outlet back to the supply tank.',spec:'Set below the pump rating.'},
{n:10,name:'Calibration column',c:'#D7ECF5',a:()=>[-20,0,2],does:'Graduated tube on the suction: time the draw-down to measure real output.',fails:'—',tip:'Calibrate at real line pressure.',spec:'mL / gph scale.'},
{n:11,name:'Pulsation dampener',c:'#A3ADB7',show:()=>$('mdamp').checked,a:()=>[7,0,18],does:'Gas cushion that smooths the pulsed flow.',fails:'Lost charge.',tip:'Long discharge lines need one.',spec:'—'},
{n:12,name:'Leak detection',c:'#E0533A',a:()=>[-6.4,0,-6.6],does:'Sensor between the diaphragm and the drive that alarms on a rupture.',fails:'—',tip:'Wire it to stop the pump.',spec:'Conductivity or pressure.'}
];
PA_M[4].a=()=>[7,0,0];
let PARTS=PA_A;
const leg=$('legend');const tx=v=>typeof v==='function'?v():v;const nm=p=>tx(p.name);let sel=1;
const drawLegend=()=>{leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}${p.show?' (if fitted)':''}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');};
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-76,R:104};let co='';const top=-64,bot=64;
  const all=PARTS.filter(p=>!p.show||p.show()).map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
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
function select(n,dim=true){sel=n;const p=PARTS[n-1];if(dim&&p.show&&!p.show()){$(aodd()?'damp':'mdamp').checked=true;S.dirty=true;}svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{if(!aodd())setMd('aodd');select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
function setMd(v){S.md=v;document.querySelectorAll('[data-md]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.md===v?'true':'false'));document.querySelector('.g-aodd').hidden=v!=='aodd';document.querySelector('.g-meter').hidden=v!=='meter';
  PARTS=v==='aodd'?PA_A:PA_M;sel=1;drawLegend();showDetail();staticDraw();S.dirty=true;S.hist=[];S.Pd=0;S.Q=0;
  $('roQL').textContent=v==='aodd'?'Flow':'Dose to process';$('roCL').textContent=v==='aodd'?'Cycle rate':'Strokes';$('roAL').textContent=v==='aodd'?'Air use':'Relief · siphon';}
document.querySelectorAll('[data-md]').forEach(b=>b.addEventListener('click',()=>setMd(b.dataset.md)));
['damp','mdamp'].forEach(id=>$(id).addEventListener('change',()=>{S.dirty=true;staticDraw();}));
$('bRun').addEventListener('click',()=>{S.run=!S.run;$('bRun').textContent=S.run?'Stop':'Start';});
function staticDraw(){G=aodd()?2.75:2.3;let st=polyS([[-26,-14,-19],[26,-14,-19],[26,8,-19],[-26,8,-19]],`fill="currentColor" opacity=".04"`);
  if(aodd()){st+=part(5,poly(sc(xH(-15,-7,8.2)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(7,15,8.2)),`fill="${C.steel}" ${ES}`));
    st+=part(1,boxS(-7,7,-7,0,-7.5,7.5,[C.steelL,C.steel,'#B9C1C9']));
    st+=part(8,poly(sc(xH(-13,13,2.2,-12)),`fill="${C.steel}" ${ES}`)+poly(sc(vH2(0,2.2,-17,-12)),`fill="${C.steel}" ${ES}`));
    st+=part(9,poly(sc(xH(-13,13,2.2,12)),`fill="${C.steel}" ${ES}`)+poly(sc(vH2(0,2.2,12,17)),`fill="${C.steel}" ${ES}`));
    st+=boxS(-14,14,-6,4,-19,-17,[C.steelL,C.steel,'#B9C1C9']);}
  else{st+=part(1,boxS(-14,-7,-6,0,-6.5,6.5,[C.steelL,C.steel,'#B9C1C9']));
    st+=part(5,boxS(-7,10,-6,0,-7.5,7.5,[C.steelL,C.steel,'#B9C1C9']));
    st+=part(7,boxS(10,19,-5,3,-6,6,['#6E9CCB','#3D6A9A','#4E7DB0']));
    st+=boxS(-14,-7,-5,0,-9,-6.5,[C.steelL,C.steel,'#B9C1C9'])+boxS(-7,19,-5,2,-9,-7.5,[C.steelL,C.steel,'#B9C1C9']);}
  $('st').innerHTML=st;}

// ---------- models ----------
const cfg=()=>({pa:+$('pa').value,dv:+$('dv').value/100,damp:$('damp').checked,rup:$('rup').checked,ball:$('ball').checked,ice:$('ice').checked,starve:$('starve').checked,
  sl:+$('sl').value/100,spm:+$('spm').value,pdm:+$('pdm').value,bpv:$('bpv').checked,mdamp:$('mdamp').checked,gas:$('gas').checked,mball:$('mball').checked,blk:$('blk').checked});
const qmax=c=>50*Math.sqrt(c.pa/100)*(c.starve?0.5:1)*(c.rup?0.6:1)*(c.ball?0.72:1);
const qA=(Pd,c)=>Pd>=c.pa?0:qmax(c)*Math.pow(1-Pd/c.pa,0.6);
const pSys=(Q,c)=>c.dv<0.02?1e9:5+0.012/(c.dv*c.dv)*Q*Q;
function solveA(c){if(c.dv<0.02)return {Q:0,Pd:c.pa};let lo=0,hi=qmax(c);for(let i=0;i<40;i++){const m=(lo+hi)/2;if(qA(pSys(m,c),c)>m)lo=m;else hi=m;}const Q=(lo+hi)/2;return {Q,Pd:pSys(Q,c)};}
const BPV=25,RLF=165;
function step(dt,c){S.t+=dt;
  if(aodd()){let r=solveA(c);let stall=!S.run||c.pa<22||r.Q<0.3;
    if(c.ice&&S.run){S.ice+=dt;const cyc=S.ice%5;if(cyc>3.3)stall=true;}
    const Qt=stall?0:r.Q;S.Q+=(Qt-S.Q)*Math.min(1,dt/0.5);
    S.Pm+=((S.run?(stall&&c.dv<0.02?c.pa:r.Pd):0)-S.Pm)*Math.min(1,dt/0.6);
    S.cpm=S.Q/0.18;S.scfm=S.run&&!stall?0.0138*S.cpm*(c.pa+14.7)/14.7+(c.rup?2:0):0;
    if(S.cpm>0.5){S.s+=S.dir*S.cpm*4/60*dt;if(S.s>1){S.s=1;S.dir=-1;}if(S.s<-1){S.s=-1;S.dir=1;}}
    const f=Math.sin(Math.PI*(S.s+1)/2),amp=(c.damp?0.12:0.55)*S.Pm;S.Pi=S.cpm>0.5?S.Pm+amp*(f-0.64):S.Pm;
  }else{const run=S.run;const Lf=c.sl;
    const qset=10*Lf*c.spm/120;let q=qset*(1-0.0006*Math.max(c.pdm,c.bpv?BPV:0))*(c.gas?0.12:1)*(c.mball?0.7:1);
    const siph=(!c.bpv&&c.pdm<3)?7:0;
    const need=c.blk?1e9:Math.max(c.pdm,c.bpv?BPV:0)+2;
    if(run){S.Pm+=(Math.min(need,RLF)-S.Pm)*Math.min(1,dt/(c.blk?2.5:0.4));}else S.Pm+=((c.blk?S.Pm:c.pdm)-S.Pm)*Math.min(1,dt/1);
    S.relief=run&&S.Pm>=RLF-1?q:0;S.siph=siph;S.Q=run?(c.blk?0:q):0;S.Q+=siph;S.qset=run?qset:0;
    S.cpm=run?c.spm:0;if(run)S.ph+=c.spm/60*2*Math.PI*dt*0.5;
    const disch=Math.max(0,-Math.cos(S.ph))*Lf;S.Pi=S.Pm+(run?(c.mdamp?0.1:0.6)*(S.Pm*0.4+6)*(disch-0.32*Lf):0);}
  S.Pd=S.Pm;
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.02){S.hist.push({t:S.t,p:S.Pi});while(S.hist.length&&S.t-S.hist[0].t>4)S.hist.shift();}}
function chart(c){const x0=56,x1=470;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const y0=14,y1=170;
  if(aodd()){const PM=120,QM=60,X=p=>x0+p/PM*(x1-x0),Y=q=>y1-Math.min(q,QM)/QM*(y1-y0);
    for(let p=0;p<=PM;p+=20)g+=`<line x1="${X(p)}" y1="${y0}" x2="${X(p)}" y2="${y1}" stroke="currentColor" opacity=".07"/><text x="${X(p)}" y="${y1+12}" text-anchor="middle">${p}</text>`;
    for(let q=0;q<=QM;q+=20)g+=`<text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q}</text>`;
    g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end">gpm</text><text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">discharge pressure, psi</text>`;
    for(const pa of [40,70,100]){const cc=Object.assign({},c,{pa});let d='';for(let p=0;p<=pa;p+=2)d+=(p?'L':'M')+X(p).toFixed(1)+','+Y(qA(p,cc)).toFixed(1);g+=`<path d="${d}" fill="none" stroke="#9CC9E8" stroke-width="1.2"/><text x="${X(pa)-2}" y="${y1-4}" text-anchor="end" fill="#5FA3D6">${pa}</text>`;}
    {let d='';for(let p=0;p<=c.pa;p+=1)d+=(p?'L':'M')+X(p).toFixed(1)+','+Y(qA(p,c)).toFixed(1);g+=`<path d="${d}" fill="none" stroke="#2A9D8F" stroke-width="2.6"/>`;}
    if(c.dv>=0.02){let d='';for(let q=0;q<=QM;q+=1){const p=pSys(q,c);if(p>PM)break;d+=(q?'L':'M')+X(p).toFixed(1)+','+Y(q).toFixed(1);}g+=`<path d="${d}" fill="none" stroke="#C9A227" stroke-width="2"/>`;}
    g+=`<circle cx="${X(Math.min(PM,S.Pd))}" cy="${Y(S.Q)}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/>`;
    g+=`<text x="${x1+6}" y="30" fill="#2A9D8F">pump at</text><text x="${x1+6}" y="40" fill="#2A9D8F">${c.pa} psi air</text><text x="${x1+6}" y="54" fill="#5FA3D6">other air</text><text x="${x1+6}" y="64" fill="#5FA3D6">pressures</text><text x="${x1+6}" y="78" fill="#C9A227">system</text>`;}
  else{const PM=200,QM=14,X=p=>x0+p/PM*(x1-x0),Y=q=>y1-Math.min(q,QM)/QM*(y1-y0);
    for(let p=0;p<=PM;p+=50)g+=`<line x1="${X(p)}" y1="${y0}" x2="${X(p)}" y2="${y1}" stroke="currentColor" opacity=".07"/><text x="${X(p)}" y="${y1+12}" text-anchor="middle">${p}</text>`;
    for(let q=0;q<=QM;q+=2)g+=`<text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q}</text>`;
    g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end">gph</text><text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">pressure at the pump, psi</text>`;
    const qs=10*c.sl*c.spm/120;let d='';for(let p=0;p<=PM;p+=2){const q=p>=RLF?0:qs*(1-0.0006*p)*(c.gas?0.12:1)*(c.mball?0.7:1);d+=(p?'L':'M')+X(p).toFixed(1)+','+Y(q).toFixed(1);}
    g+=`<path d="${d}" fill="none" stroke="#2A9D8F" stroke-width="2.6"/><line x1="${X(RLF)}" y1="${y0}" x2="${X(RLF)}" y2="${y1}" stroke="#D64545" stroke-dasharray="3 3"/><text x="${X(RLF)+3}" y="${y0+10}" fill="#D64545">relief</text>`;
    if(c.bpv)g+=`<rect x="${X(0)}" y="${y0}" width="${X(BPV)-X(0)}" height="${y1-y0}" fill="#2F9E5B" opacity=".08"/><text x="${X(2)}" y="${y0+10}" fill="#2F9E5B">BPV holds ≥ ${BPV}</text>`;
    else g+=`<rect x="${X(0)}" y="${y0}" width="${X(3)-X(0)}" height="${y1-y0}" fill="#D64545" opacity=".15"/><text x="${X(4)}" y="${y0+10}" fill="#D64545">siphon zone</text>`;
    g+=`<line x1="${x0}" y1="${Y(qs)}" x2="${x1}" y2="${Y(qs)}" stroke="currentColor" stroke-dasharray="2 3" opacity=".4"/><text x="${x1}" y="${Y(qs)-3}" text-anchor="end" opacity=".6">setting ${qs.toFixed(1)} gph</text>`;
    g+=`<circle cx="${X(Math.min(PM,S.Pd))}" cy="${Y(S.Q)}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/>`;}
  // pulsation trace
  const b0=206,b1=286,mx=Math.max(20,...S.hist.map(h=>h.p))*1.1,X2=t=>x0+(t-(S.t-4))/4*(x1-x0),Y2=p=>b1-Math.max(0,p)/mx*(b1-b0);
  g+=`<text x="${x0}" y="${b0-6}" font-weight="600">discharge pressure, last 4 s</text><line x1="${x0}" y1="${b1}" x2="${x1}" y2="${b1}" stroke="currentColor" opacity=".2"/><text x="${x0-4}" y="${Y2(mx/1.1)+3}" text-anchor="end">${(mx/1.1).toFixed(0)}</text><text x="${x0-4}" y="${b1+3}" text-anchor="end">0</text>`;
  let d='';S.hist.forEach((h,i)=>{d+=(i?'L':'M')+X2(h.t).toFixed(1)+','+Y2(h.p).toFixed(1);});g+=`<path d="${d}" fill="none" stroke="#2A9D8F" stroke-width="1.8"/>`;
  g+='</g>';$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<4;k++)step(dt/4,c);draw(c);if(S.dirty){S.dirty=false;callouts();}
  if(ts-chT>120){chT=ts;chart(c);}if(ts-uiT>250){uiT=ts;ui(c);}requestAnimationFrame(frame);}
// ---------- drawing ----------
function curve(xe,xd,zs,sgn){const o=[];for(let i=0;i<=20;i++){const z=-zs+2*zs*i/20;o.push([xe+(xd-xe)*(1-(z/zs)**2),z]);}return o;}
function band(pts,w){return pts.map(p=>[p[0]-w,p[1]]).concat(pts.slice().reverse().map(p=>[p[0]+w,p[1]]));}
function ballV(x,z,lift,col){return polyS(Y0([[x-1.5,z-0.2],[x-0.9,z-0.2],[x-0.9,z+0.3],[x-1.5,z+0.3]]),`fill="#5B6670"`)+polyS(Y0([[x+0.9,z-0.2],[x+1.5,z-0.2],[x+1.5,z+0.3],[x+0.9,z+0.3]]),`fill="#5B6670"`)+polyS(circ(x,z+0.85+lift,0.85,16),`fill="${col||BRZ}" ${ES}`);}
function drawA(c){const s=S.s,xl=-7+2.5*s,xr=7+2.5*s,stalled=S.cpm<0.5;
  const ps=c.starve?-4:-1,pd=S.Pi;const leftDis=S.dir<0&&!stalled,rightDis=S.dir>0&&!stalled;// right moving outward = discharging
  const cL=leftDis?lc(pd):lc(ps),cR=rightDis?lc(pd):lc(ps),cS=lc(ps),cD=lc(pd);
  const airL=S.run&&S.dir<0?air(c.pa):air(2),airR=S.run&&S.dir>0?air(c.pa):air(2);let g='';
  // cut covers and centre
  g+=part(5,cutY(-15,-7,-8.2,8.2)+cutY(7,15,-8.2,8.2));g+=part(1,cutY(-7,7,-7.5,7.5));
  // liquid chambers
  const cl=curve(-7,xl,6.5),cr=curve(7,xr,6.5);
  g+=part(5,polyS(Y0([[-13.6,-6.5],[-13.6,6.5]].concat(cl.slice().reverse())),`fill="${cL}"`)+polyS(Y0([[13.6,-6.5],[13.6,6.5]].concat(cr.slice().reverse())),`fill="${cR}"`));
  // passages to checks
  g+=part(5,rY(-11.4,-9.6,6.5,12,`fill="${cL}"`)+rY(-11.4,-9.6,-12,-6.5,`fill="${cS}"`)+rY(9.6,11.4,6.5,12,`fill="${cR}"`)+rY(9.6,11.4,-12,-6.5,`fill="${cS}"`));
  // air chambers
  g+=part(1,polyS(Y0(cl.concat([[-4.5,6.5],[-4.5,-6.5]])),`fill="${airL}"`)+polyS(Y0(cr.concat([[4.5,6.5],[4.5,-6.5]])),`fill="${airR}"`));
  // diaphragms + plates + shaft
  g+=part(4,rY(xl,xr,-0.6,0.6,`fill="${STL}" ${ES}`)+rY(xl-0.9,xl+0.5,-2.6,2.6,`fill="${C.steelL}" ${ES}`)+rY(xr-0.5,xr+0.9,-2.6,2.6,`fill="${C.steelL}" ${ES}`));
  g+=part(3,polyS(Y0(band(cl,0.35)),`fill="${c.rup?'#5A2F2F':BLK}" ${ES}`)+polyS(Y0(band(cr,0.35)),`fill="${BLK}" ${ES}`));
  if(c.rup)g+=part(3,`<path d="${path3([[xl-0.2,0,3.2],[xl+0.5,0,3.8],[xl-0.1,0,4.3]])}" stroke="#E0533A" stroke-width="1" fill="none"/>`);
  // checks
  const lift=stalled?0:0.7;const bc=c.ball?'#9C8A5A':BRZ;
  g+=part(6,ballV(-10.5,-10.4,(!leftDis&&!stalled)?lift:0,bc)+ballV(10.5,-10.4,(!rightDis&&!stalled)?lift:0,BRZ));
  g+=part(7,ballV(-10.5,8.4,leftDis?lift:0)+ballV(10.5,8.4,rightDis?lift:0));
  // manifolds (cut)
  g+=part(8,cutY(-13,13,-14.2,-13.6)+cutY(-13,-11.4,-10.4,-9.8)+cutY(-9.6,9.6,-10.4,-9.8)+cutY(11.4,13,-10.4,-9.8)+rY(-13,13,-13.6,-10.4,`fill="${cS}"`)+rY(-1.6,1.6,-17,-13.6,`fill="${cS}"`)+cutY(-2.2,-1.6,-17,-14.2)+cutY(1.6,2.2,-17,-14.2));
  g+=part(9,cutY(-13,13,13.6,14.2)+cutY(-13,-11.4,9.8,10.4)+cutY(-9.6,9.6,9.8,10.4)+cutY(11.4,13,9.8,10.4)+rY(-13,13,10.4,13.6,`fill="${cD}"`)+rY(-1.6,1.6,13.6,17,`fill="${cD}"`)+cutY(-2.2,-1.6,14.2,17)+cutY(1.6,2.2,14.2,17));
  // air valve
  const sp=S.dir>0?0.8:-0.8;g+=part(2,rY(-4,4,4.2,6.8,`fill="#4B545C"`)+rY(-2.6+sp,2.6+sp,4.6,6.4,`fill="#5FA3D6" ${ES}`)+rY(-1+sp,1+sp,4.6,6.4,`fill="#2F6E9E"`));
  // air inlet & exhaust (in front)
  g+=part(11,poly(sc(yCyl(2.4,5.5,0.5,0,4)),`fill="#5FA3D6" ${ES}`)+polyS([[1.6,4,4.7],[3.2,4,4.7],[3.2,4,6.3],[1.6,4,6.3]],`fill="#E9EDF1" ${ES}`)+tYp(2.4,4.02,5.2,c.pa,1.1,'#2a2f35'));
  const frost=c.ice?Math.min(1,S.ice/6):0;
  g+=part(10,poly(sc(yCyl(-2,5.5,0.9,0,4.4)),`fill="${lerpC('#5B6670','#F4FAFF',frost)}" ${ES}`));
  if(c.rup&&!stalled&&!RM){let b='';for(let k=0;k<5;k++){const u=(S.t*1.5+k*0.2)%1;const q=P(-2*G,(4.6+u*3)*G,(5.5-u*2)*G);b+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="1" fill="#2A9D8F"/>`;}g+=b;}
  // dampener
  if(c.damp){g+=part(12,poly(sc(vH2(6,0.6,14.2,15.6)),`fill="${STL}" ${ES}`)+polyS(arc(a=>[6+2.4*Math.cos(a),0,17.4+2.4*Math.sin(a)],0,360,24),`fill="#A3ADB7" ${ES}`)+polyS(arc(a=>[6+1.8*Math.cos(a),0,17.4+1.8*Math.sin(a)],180,360,14),`fill="${cD}"`)+polyS(arc(a=>[6+1.8*Math.cos(a),0,17.4+1.8*Math.sin(a)],0,180,14),`fill="#E6EEF4"`));}
  g+=tYp(0,0.1,-18.4,'IN ↑',2,'currentColor')+tYp(0,0.1,17.6,'OUT ↑',1.8,'currentColor');
  if(stalled&&S.run)g+=tYp(-6,0.1,-15.6,c.dv<0.02?'STALLED (dead-headed)':'STALLED',1.8,'#B4235A','start');
  return g;}
function drawM(c){const Lf=c.sl,xd=-7.5+1.2*Lf*Math.sin(S.ph),run=S.run;const dis=run&&Math.cos(S.ph)<-0.1,suc=run&&Math.cos(S.ph)>0.1;
  const ps=1.3,pd=S.Pi,cS=lc(ps,180),cH=dis?lc(pd,180):lc(ps,180),cD=lc(pd,180);let g='';
  g+=part(1,cutY(-14,-7,-6.5,6.5));
  const cv=curve(-7.5,xd,5.2);
  g+=part(1,polyS(Y0([[-11.6,-5.2],[-11.6,5.2]].concat(cv.slice().reverse())),`fill="${cH}"`)+rY(-10.4,-8.6,-14.4,-5.2,`fill="${cS}"`)+rY(-10.4,-8.6,5.2,14,`fill="${cD}"`));
  if(c.gas)g+=part(1,polyS(circ(-10,3.2,1.4,16),`fill="#F4FAFF" stroke="#9AA3AC" stroke-width=".4"`));
  g+=part(3,cutY(-11.6,-10.4,-14.4,-6.5)+cutY(-8.6,-7.4,-14.4,-6.5)+ballV(-9.5,-12.4,suc?0.5:0)+ballV(-9.5,-9.4,suc?0.5:0));
  g+=part(4,cutY(-11.6,-10.4,6.5,14)+cutY(-8.6,-7.4,6.5,14)+ballV(-9.5,7.6,dis?0.5:0,c.mball?'#9C8A5A':BRZ)+ballV(-9.5,10.6,dis?0.5:0));
  // drive
  g+=part(5,cutY(-7,10,-7.5,7.5)+rY(-6,9,-5.5,5.5,`fill="#4B545C"`));
  g+=part(2,polyS(Y0(band(cv,0.35)),`fill="${BLK}" ${ES}`)+rY(xd-0.2,xd+0.7,-2.4,2.4,`fill="${C.steelL}" ${ES}`));
  const e=1.2*Lf,ex=6.8,pin=[ex+e*Math.cos(S.ph+Math.PI),e*Math.sin(S.ph+Math.PI)*0.0];
  g+=part(5,polyS(circ(ex,0,3.2,28),`fill="${C.steelL}" ${ES}`)+polyS(circ(ex-e*Math.sin(S.ph)*0,0,0.6,10),`fill="${STL}"`)+polyS(circ(ex+e*Math.cos(S.ph),e*Math.sin(S.ph),1.1,14),`fill="${BRZ}" ${ES}`));
  g+=part(5,rY(xd+0.7,ex+e*Math.cos(S.ph)-1,-0.5,0.5,`fill="${STL}" ${ES}`)+`<path d="${path3([[xd+3,0,0],[ex+e*Math.cos(S.ph),0,e*Math.sin(S.ph)]])}" stroke="#3A4148" stroke-width="1.6"/>`);
  g+=part(12,polyS(circ(-6.4,-6.6,0.6,10),`fill="${c.gas?'#E0533A':'#2F9E5B'}"`));
  // stroke knob
  g+=part(6,poly(sc(vH2(2,1.4,7.5,10)),`fill="#B4235A" ${ES}`)+rY(-1.4+2,1.4+2,7.5,10,`fill="#B4235A" ${ES}`)+tYp(2,0.05,10.6,'L '+Math.round(Lf*100)+'%',1.4,'currentColor'));
  // motor face label
  g+=part(7,tYp(14.5,3.02,-1,run?c.spm+' spm':'OFF',1.6,'#fff'));
  // suction line & calibration column
  g+=pipeL([[-9.5,0,-14.4],[-9.5,0,-15],[-24,0,-15]],cS,S.Q+S.siph);
  g+=part(10,rY(-21,-19,-15,4,`fill="#D7ECF5" opacity=".7" ${ES}`)+rY(-21,-19,-15,-2,`fill="${cS}" opacity=".8"`)+(()=>{let t='';for(let z=-13;z<=3;z+=2)t+=`<path d="${path3([[-21,0,z],[-20.2,0,z]])}" stroke="#2a2f35" stroke-width=".4"/>`;return t;})());
  // discharge line, BPV, dampener, relief
  g+=pipeL([[-9.5,0,14],[-9.5,0,16],[20,0,16]],cD,S.Q);
  g+=part(8,polyS(Y0([[0,14.8],[3,17.2],[3,14.8],[0,17.2]]),`fill="${c.bpv?'#2F9E5B':'#D9DDE2'}" stroke="#2a2f35" stroke-width=".4"`)+(c.bpv?rY(0.9,2.1,17.2,20,`fill="${C.steelL}" ${ES}`):'')+tYp(1.5,0.05,c.bpv?20.6:18,c.bpv?'BPV '+BPV:'NO BPV',1.2,c.bpv?'currentColor':'#B4235A'));
  g+=part(9,pipeL([[-4,0,16],[-4,0,21],[-14,0,21]],S.relief>0?cD:'#E3E7EB',S.relief)+polyS(Y0([[-5.2,18],[-2.8,20],[-2.8,18],[-5.2,20]]),`fill="${S.relief>0?'#E0B03A':'#D64545'}" stroke="#2a2f35" stroke-width=".4"`)+tYp(-9,0.05,21.8,'to tank',1.2,'currentColor'));
  if(c.mdamp)g+=part(11,polyS(arc(a=>[7+2.2*Math.cos(a),0,18.8+2.2*Math.sin(a)],0,360,24),`fill="#A3ADB7" ${ES}`)+polyS(arc(a=>[7+1.6*Math.cos(a),0,18.8+1.6*Math.sin(a)],180,360,14),`fill="${cD}"`));
  g+=tYp(20,0.05,17.4,c.blk?'INJECTION ✕':'→ PROCESS '+c.pdm+' psi',1.4,c.blk?'#B4235A':'currentColor','end');
  if(S.siph>0)g+=tYp(-2,0.05,12.2,'SIPHONING',1.8,'#B4235A');
  return g;}
function pipeL(pts,col,flow){const d=path3(pts);let s=`<path d="${d}" fill="none" stroke="#3A4148" stroke-width="3.4" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" stroke-linejoin="round"/>`;if(flow>0.05)s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width=".8" stroke-dasharray="1 4" stroke-dashoffset="${(-S.t*8).toFixed(1)}"/>`;return s;}
function draw(c){$('dyn').innerHTML=aodd()?drawA(c):drawM(c);}
function ui(c){
  $('paV').textContent=c.pa+' psi';$('dvV').textContent=Math.round(c.dv*100)+'% open';$('slV').textContent=Math.round(c.sl*100)+'%';$('spmV').textContent=c.spm+' spm';$('pdmV').textContent=c.pdm+' psi';
  const n=[];let cls='ok';
  if(aodd()){const sw=S.hist.length?Math.max(...S.hist.map(h=>h.p))-Math.min(...S.hist.map(h=>h.p)):0;
    $('roQ').textContent=S.Q.toFixed(1)+' gpm';$('roP').textContent=S.Pd.toFixed(0)+' psi · ±'+(sw/2).toFixed(0);$('roC').textContent=Math.round(S.cpm)+' cpm';$('roA').textContent=S.scfm.toFixed(1)+' scfm';
    if(!S.run)n.push('Stopped. Press Start.');
    else{if(c.dv<0.02){n.push(`Discharge shut: the pump has stalled with ${c.pa} psi on the line. No harm done: it holds pressure and restarts when the valve opens. That's why AODD pumps suit filter presses and hose transfer.`);}
      else if(c.pa<22){cls='warn';n.push('Air pressure too low: the air valve has centre-stalled and the pump won\'t start. Raise the air pressure or use a stall-free air valve.');}
      else n.push(`Pumping ${S.Q.toFixed(1)} gpm at ${S.Pd.toFixed(0)} psi on ${c.pa} psi air (discharge can never exceed air pressure on a 1:1 pump), using ${S.scfm.toFixed(0)} scfm of compressed air.`);
      if(c.rup){cls='warn';n.push('Ruptured diaphragm: product is spraying out of the air exhaust and flow has dropped. Stop the pump and contain the exhaust.');}
      if(c.ball){cls='warn';n.push('Worn check ball: liquid slips back on that side, so flow drops and the rhythm turns uneven.');}
      if(c.ice){cls='warn';n.push('Icing: expanding air cools the valve and wet air freezes in it; the pump stalls and restarts, and frost builds on the muffler. Dry the air supply.');}
      if(c.starve){cls='warn';n.push('Plugged suction strainer: the pump cycles fast but delivers half the flow, chattering as it starves.');}
      if(!c.damp&&S.Q>2)n.push(`Pressure swings ±${(sw/2).toFixed(0)} psi each stroke. Tick the dampener to smooth it.`);}}
  else{const sw=S.hist.length?Math.max(...S.hist.map(h=>h.p))-Math.min(...S.hist.map(h=>h.p)):0;
    $('roQ').textContent=S.Q.toFixed(2)+' gph';$('roP').textContent=S.Pd.toFixed(0)+' psi · ±'+(sw/2).toFixed(0);$('roC').textContent=S.run?c.spm+' spm × '+Math.round(c.sl*100)+'%':'—';$('roA').textContent=(S.relief>0?S.relief.toFixed(1)+' gph':'0')+' · '+(S.siph>0?S.siph.toFixed(1)+' gph':'0');
    if(!S.run&&S.siph<=0)n.push('Stopped. Press Start.');
    else{if(S.siph>0){cls='warn';n.push(`Siphoning: with no backpressure valve and the process line at ${c.pdm} psi, liquid flows straight through the check valves${S.run?'':' even with the pump stopped'}. The dose is ${S.Q.toFixed(1)} gph against a setting of ${(10*c.sl*c.spm/120).toFixed(1)}. Fit a backpressure valve.`);}
      if(c.blk){cls='warn';n.push(`Injection point blocked (scale in the quill): pressure is climbing${S.relief>0?' and the relief valve is lifting at '+RLF+' psi, returning the dose to the tank':''}. No chemical reaches the process.`);}
      if(c.gas){cls='warn';n.push('Gas in the head: the diaphragm just compresses the bubble instead of opening the discharge checks, so output collapses. Off-gassing chemicals (bleach, peroxide) need degassing heads or flooded suction.');}
      if(c.mball){cls='warn';n.push('Dirty discharge ball: liquid slips back each suction stroke; output is about 30% low. Clean or replace the check valve.');}
      if(!n.length&&S.run)n.push(`Dosing ${S.Q.toFixed(2)} gph = 10 gph × ${Math.round(c.sl*100)}% stroke × ${c.spm}/120 spm. The flow barely changes with line pressure. ${c.sl<0.2?'Below about 20% stroke, accuracy suffers: lower the speed instead.':''}`);}
    if(c.bpv&&c.pdm<BPV&&S.run)n.push(`The backpressure valve holds ${BPV} psi on the pump even though the line is at ${c.pdm} psi.`);}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
setMd('aodd');
requestAnimationFrame(frame);
select(1,false);
})();
