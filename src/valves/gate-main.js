const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x,y,z);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cut([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const vH=(r,z0,z1,cx)=>{cx=cx||0;return hull(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z0],180,360,28).concat(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z1],180,360,28)));};
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24)));
const BR=C.brass,BRD='#8F7518',WATER='#3E86C9';
const TRV=19,ZB0=-12,SL=80; // drawing travel, closed wedge bottom, stem length above wedge top
let s=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern></defs>`;
s+=poly([[-50,-30,-20],[52,-30,-20],[52,12,-20],[-50,12,-20]],`fill="currentColor" opacity=".035"`);
// back halves
s+=part(2,poly(xH(-40,-36,16),`fill="${C.steel}" ${ES}`)+poly(xH(36,40,16),`fill="${C.steel}" ${ES}`));
s+=part(1,poly(xH(-36,36,10),`fill="${C.steel}" ${ES}`)+poly(vH(17,-18,20),`fill="${C.steel}" ${ES}`)+poly(vH(20,20,24),`fill="${C.steelD}" ${ES}`));
s+=part(6,poly(vH(20,24,28),`fill="${C.steelD}" ${ES}`)+poly(vH(13,28,44),`fill="${C.steel}" ${ES}`)+poly(vH(7,44,53),`fill="${C.steel}" ${ES}`));
s+=part(11,box(-12,-9,-3,0,53,82,[C.steelL,C.steel,'#B9C1C9'])+box(9,12,-3,0,53,82,[C.steelL,C.steel,'#B9C1C9'])+box(-12,12,-3,0,82,86,[C.steelL,C.steel,'#B9C1C9']));
// cut face: outer section
const OUT=[[-40,-16],[-36,-16],[-36,-10],[-16,-10],[-14,-15],[-10,-18],[10,-18],[14,-15],[16,-10],[36,-10],[36,-16],[40,-16],[40,16],[36,16],[36,10],[16,10],[17,20],[20,20],[20,28],[13,28],[13,44],[7,44],[7,53],[-7,53],[-7,44],[-13,44],[-13,28],[-20,28],[-20,20],[-17,20],[-16,10],[-36,10],[-36,16],[-40,16]];
s+=part(1,cut(Y0(OUT)));
// passages
s+=part(14,rY(-40,40,-7,7,`fill="${WATER}"`)+rY(-9,9,-15,-7,`fill="#4F8FCC"`)+rY(-9,9,7,40,`fill="#6A9FD3"`));
s+=`<g id="flow"></g>`;
// gasket, studs
s+=part(7,rY(-20,-13,23.6,24.4,`fill="#1B1D1F"`)+rY(13,20,23.6,24.4,`fill="#1B1D1F"`)+rY(-18.6,-17.4,18,30,`fill="${C.steelD}" ${ES}`)+rY(17.4,18.6,18,30,`fill="${C.steelD}" ${ES}`)+rY(-19.5,-16.5,30,31.5,`fill="${C.steelD}" ${ES}`)+rY(16.5,19.5,30,31.5,`fill="${C.steelD}" ${ES}`));
// stem bore / stuffing box interior
s+=part(9,rY(-5,-2,44,51.5,`fill="#1B1D1F"`)+rY(2,5,44,51.5,`fill="#1B1D1F"`)+[45.5,47.5,49.5].map(z=>`<path d="${path3([[-5,0,z],[-2,0,z]])} ${path3([[2,0,z],[5,0,z]])}" stroke="#555" stroke-width=".3"/>`).join(''));
s+=part(8,rY(-4.2,-1.8,40,42,`fill="${BRD}" ${ES}`)+rY(1.8,4.2,40,42,`fill="${BRD}" ${ES}`));
s+=part(1,rY(-2,2,42,44,`fill="#20262C"`));
// seat rings
s+=part(3,rY(-10.6,-8.4,7,10.5,`fill="${BRD}" ${ES}`)+rY(-10.6,-8.4,-10.5,-7,`fill="${BRD}" ${ES}`)+rY(8.4,10.6,7,10.5,`fill="${BRD}" ${ES}`)+rY(8.4,10.6,-10.5,-7,`fill="${BRD}" ${ES}`));
s+=`<g id="wedge"></g><g id="stem"></g><g id="leak"></g>`;
// gland and gland flange (static)
s+=part(10,rY(-5,-2,51.5,55,`fill="${BR}" ${ES}`)+rY(2,5,51.5,55,`fill="${BR}" ${ES}`)+rY(-9.5,-5,54,56,`fill="${C.steelL}" ${ES}`)+rY(5,9.5,54,56,`fill="${C.steelL}" ${ES}`)+rY(-8,-7,50,58,`fill="${C.steelD}"`)+rY(7,8,50,58,`fill="${C.steelD}"`));
// yoke cut faces
s+=part(11,cutY(-12,-9,53,82)+cutY(9,12,53,82)+cutY(-12,-4,82,86)+cutY(4,12,82,86));
s+=`<g id="nut"></g><g id="wheel"></g>`;
s+=tYp(-30,0.1,-13,'4"  CL150  WCB',2.4,'#2a2f35','start');
s+=`<g id="co"></g>`;
const svg=document.getElementById('rig');svg.innerHTML=s;
const $=id=>document.getElementById(id);
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',side:'L',a:()=>[-14,0,-15],does:'Pressure-retaining casting or forging with a straight-through bore and a cavity for the gate.',fails:'Erosion and corrosion of the cavity; cracking from water hammer or freezing.',tip:'Body markings (class, material, size, flow arrow if any) are cast or stamped on the body. Check them before installation.',spec:'WCB carbon steel, CF8M stainless, ductile or cast iron; Class 150–2500.'},
{n:2,name:'Flanged ends',c:'#A3ADB7',side:'L',a:()=>[-40,0,-12],does:'Bolt the valve into the pipe; face finish and gasket make the joint.',fails:'Damaged faces, wrong gasket or uneven bolt-up leak.',tip:'Raised-face flanges with spiral-wound gaskets are common; torque in a star pattern.',spec:'ASME B16.5 flanges; also butt-weld, socket-weld or threaded ends.'},
{n:3,name:'Seat rings',c:'#8F7518',side:'R',a:()=>[10.6,0,-8.7],does:'Hard-faced rings the wedge seals against, one on each side of the gate.',fails:'Wire drawing from throttling, scratches from debris, erosion.',tip:'Seats can be renewable (threaded or welded in); lap them in the shop.',spec:'Stellite (CoCr) or 13 Cr hard-facing.'},
{n:4,name:'Wedge (gate)',c:'#C9A227',side:'R',a:()=>[8.6,0,S.zb+12],does:'Tapered closure member that slides across the bore and wedges between the seats.',fails:'Thermal binding, galling, erosion, broken stem connection.',tip:'Flexible wedges accept seat distortion better than solid wedges.',spec:'Solid, flexible, split or parallel-slide.'},
{n:5,name:'Stem',c:'#C9A227',side:'R',a:()=>[1.6,0,64],does:'Lifts and lowers the wedge; T-head connection at the bottom, acme thread at the top, backseat shoulder.',fails:'Bending from over-torque, scoring in the packing area, worn threads.',tip:'A bent stem shows as uneven handwheel effort and packing leaks.',spec:'13 Cr or 316 SS; acme thread.'},
{n:6,name:'Bonnet',c:'#A3ADB7',side:'L',a:()=>[-13,0,36],does:'Closes the top of the body; houses the gate when open and carries the stuffing box.',fails:'Over-pressure from pressure locking; gasket leaks.',tip:'Pressure-seal bonnets (high-pressure steam) use line pressure to seal instead of bolts.',spec:'Bolted, pressure-seal or welded bonnet.'},
{n:7,name:'Bonnet gasket and bolting',c:'#1B1D1F',side:'R',a:()=>[20,0,24],does:'Seals and clamps the body-bonnet joint.',fails:'Relaxes with thermal cycling; leaks.',tip:'Retorque only cold and depressurised, to the procedure.',spec:'Spiral-wound or ring-joint gasket; B7 studs and 2H nuts.'},
{n:8,name:'Backseat',c:'#8F7518',side:'L',a:()=>[-4.2,0,41],does:'A seat in the bonnet that the stem shoulder closes against when fully open, isolating the packing.',fails:'Damaged backseat doesn\'t seal.',tip:'Backseat fully open, then come back a fraction of a turn in hot service so the stem isn\'t jammed by expansion (check site practice).',spec:'Hard-faced or 13 Cr.'},
{n:9,name:'Packing',c:'#1B1D1F',side:'L',a:()=>[-5,0,48],does:'Rings of compressed packing seal around the moving stem.',fails:'Wears and leaks (fugitive emissions); over-tightened packing raises friction.',tip:'Low-emission packing sets are tested to API 622 / API 624.',spec:'Die-formed graphite with braided end rings, or PTFE.'},
{n:10,name:'Gland and gland flange',c:'#C9A227',side:'R',a:()=>[9.5,0,55],does:'Compresses the packing via two gland bolts.',fails:'Cocked gland from uneven tightening; seized bolts.',tip:'Tighten both nuts the same small amount and check the gland stays square.',spec:'—'},
{n:11,name:'Yoke',c:'#A3ADB7',side:'L',a:()=>[-12,0,70],does:'Frame that holds the yoke nut above the bonnet and keeps the stem threads outside the process (OS&Y).',fails:'Cracked yoke from over-torque.',tip:'Stem height in the yoke shows open or closed at a glance.',spec:'Integral with bonnet or bolted.'},
{n:12,name:'Yoke nut (stem nut)',c:'#C9A227',side:'R',a:()=>[4,0,86],does:'Threaded bronze bushing turned by the handwheel; it drives the stem up or down.',fails:'Wears or strips; dry threads raise torque sharply.',tip:'Grease the stem threads and nut through the fitting regularly.',spec:'Aluminium bronze or Ni-resist.'},
{n:13,name:'Handwheel',c:'#3A4148',side:'R',a:()=>[17,-5,89.5],does:'Turned by hand; counter-clockwise opens (standard).',fails:'Bent or missing wheel; using cheater bars damages the stem and nut.',tip:'If more than about 80–100 lbf rim force is needed, fit a gearbox or actuator.',spec:'Rim diameter sized for the torque.'},
{n:14,name:'Bore and cavity (process)',c:'#3E86C9',side:'R',a:()=>[30,0,-3],does:'Full-bore straight passage: very low pressure drop when fully open. Cavity under and above the bore holds trapped fluid.',fails:'Liquid trapped in the cavity can pressure-lock the valve when heated.',tip:'Drain or vent the cavity during maintenance; some valves have a body drain.',spec:'Full bore; K about 0.1–0.2 fully open.'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;
function callouts(){const colX={L:-78,R:88};let co='';
  for(const side of ['L','R']){
    const list=PARTS.filter(p=>p.side===side).map(p=>({p,A:P(...p.a())})).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+21,-110);prev=o.y;});
    const over=list.length?list[list.length-1].y-36:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length&&list[0].y<-110){const n=list.length;list.forEach((o,i)=>o.y=-110+i*(146/(n-1)));}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${o.p.name}"><line class="lead" x1="${r1(bx+dx/L*8.5)}" y1="${r1(by+dy/L*8.5)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.4"/><circle cx="${bx}" cy="${r1(by)}" r="12" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="8.4"/><text x="${bx}" y="${r1(by+2.9)}" text-anchor="middle" style="font-size:8.2px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function select(n,dim=true){sel=n;const p=PARTS[n-1];svg.classList.toggle('focus',dim);reSel();
  leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));
  $('dNum').textContent=`Part ${n} of ${PARTS.length}`;$('dName').textContent=p.name;$('dDoes').textContent=p.does;$('dFails').textContent=p.fails;$('dTip').textContent=p.tip;$('dSpec').textContent=p.spec;}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));

// ---------- model (4 in water line) ----------
const TURNS=13,TRAVEL_IN=4.25,LAP=0.15,D_IN=4.0,R_IN=2.0,ASEAT=Math.PI*2.15*2.15,ASTEM=Math.PI*0.5625*0.5625,KLINE=220,AP=0.0884,WR=6,SF=0.156;
const segFrac=h=>{h=Math.max(0,Math.min(2*R_IN,h));const R=R_IN;if(h<=0)return 0;const A=R*R*Math.acos((R-h)/R)-(R-h)*Math.sqrt(Math.max(0,2*R*h-h*h));return A/(Math.PI*R*R);};
function hydraulics(turns,p1,c){const tr=turns/TURNS*TRAVEL_IN,a=segFrac(tr-LAP);
  if(a<=0){const leak=c.seat?2.0*Math.sqrt(p1/150):0;return {a:0,tr,Q:leak,dPv:p1,v:0,vg:leak>0?60*Math.sqrt(p1/150):0,Kv:Infinity};}
  const Cc=0.62+0.38*Math.pow(a,3),Kv=Math.pow(1/(Cc*a)-1,2)+0.12,KL=(p1/0.433)*2*32.174/100-0.12;
  const v=Math.sqrt(p1/0.433*2*32.174/(KL+Kv)),Q=v*AP*448.8,dPv=Kv*v*v/(2*32.174)*0.433;
  return {a,tr,Q,dPv,v,vg:v/(Cc*a),Kv};}
function rimForce(h,p1,c,opening){
  const nearSeat=h.a<0.03;const dp=nearSeat?p1:h.dPv;
  let seatF=0.3*dp*ASEAT,pk=c.pack?150:400,piston=p1*ASTEM;
  let extra=0,pc=p1;
  if(nearSeat&&c.bind)extra+=5000;
  if(nearSeat&&c.lock){pc=p1+50*60;seatF=0.3*(pc-0)*ASEAT*2*0.5+0.3*p1*ASEAT*0.5;}
  const thrust=Math.max(0,seatF+pk+extra+(opening?-piston:piston));
  return {F:Math.max(4,thrust*SF/WR),thrust,pc};}
const cfg=()=>({turns:+$('turns').value,p1:+$('p1').value,bind:$('bind').checked,lock:$('lockc').checked,seat:$('seat').checked,pack:$('pack').checked});
const S={tv:13,zb:ZB0+TRV,ang:0,ph:0};
function chart(c){
  const x0=48,x1=540,y0=12,y1=180,X=t=>x0+t/TURNS*(x1-x0),Qmax=hydraulics(TURNS,c.p1,c).Q*1.05,Y=q=>y1-q/Qmax*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let k=0;k<=4;k++){const q=Qmax/1.05*k/4;g+=`<line x1="${x0}" y1="${Y(q)}" x2="${x1}" y2="${Y(q)}" stroke="currentColor" opacity=".08"/><text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q.toFixed(0)}</text>`;}
  for(let t=0;t<=13;t++)g+=`<text x="${X(t)}" y="${y1+12}" text-anchor="middle">${t}</text>`;
  g+=`<text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">handwheel turns from closed</text><text x="${x0}" y="${y0-2}" opacity=".7">gpm</text>`;
  let d='',dl='';for(let t=0;t<=TURNS;t+=0.1){const h=hydraulics(t,c.p1,{});d+=(t?'L':'M')+X(t).toFixed(1)+','+Y(h.Q).toFixed(1);dl+=(t?'L':'M')+X(t).toFixed(1)+','+Y(t/TURNS*Qmax/1.05).toFixed(1);}
  g+=`<path d="${dl}" fill="none" stroke="currentColor" stroke-dasharray="4 3" opacity=".35"/>`;
  g+=`<path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  const h=hydraulics(c.turns,c.p1,c);g+=`<circle cx="${X(c.turns)}" cy="${Y(h.Q)}" r="4.5" fill="#B4235A" stroke="#fff"/>`;
  const q25=hydraulics(TURNS*0.25,c.p1,{}).Q/hydraulics(TURNS,c.p1,{}).Q*100;
  g+=`<text x="${X(5)}" y="${Y(Qmax*0.35)}" fill="#3E86C9">the first quarter of the travel gives ${q25.toFixed(0)} % of full flow</text>`;
  g+=`<text x="${X(9.5)}" y="${Y(Qmax*0.62)}" opacity=".6">dashed: linear (for comparison)</text>`;
  $('chart').innerHTML=g+'</g>';
}
let last=performance.now(),uiT=-1;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.tv;const rate=RM?100:4;S.tv+=Math.max(-rate*dt,Math.min(rate*dt,c.turns-S.tv));S.ang+=(S.tv-prev)*360;
  S.zb=ZB0+S.tv/TURNS*TRV;draw(c,dt,Math.abs(S.tv-prev)>1e-4);if(performance.now()-uiT>250){uiT=performance.now();ui(c);}requestAnimationFrame(frame);}
let lastCo=-1;
function draw(c,dt,moved){
  const zb=S.zb,zt=zb+20,h=hydraulics(S.tv,c.p1,c);
  // wedge (tapered) with T-slot
  const W=[[-7.6,zb],[7.6,zb],[8.6,zt],[2.6,zt],[2.6,zt-3],[-2.6,zt-3],[-2.6,zt],[-8.6,zt]];
  $('wedge').innerHTML=part(4,poly(Y0(W),`fill="${BR}" ${ES}`)+poly(Y0(W),`fill="url(#hatchB)"`)+(c.seat?`<path d="${path3([[7.6,0,zb+3],[8.0,0,zb+6]])}" stroke="#5a3d10" stroke-width=".6"/>`:''));
  // stem with T-head and threads
  const st=zt-3+SL;let sh=rY(-1.6,1.6,zt-3,st,`fill="${BR}" ${ES}`)+rY(-2.4,2.4,zt-3,zt-1.4,`fill="${BR}" ${ES}`)+rY(-2.6,2.6,zt+20.5,zt+22,`fill="${BRD}" ${ES}`);
  for(let z=Math.max(zt+30,56);z<st-1;z+=1.4)sh+=`<path d="${path3([[-1.6,0,z],[1.6,0,z+0.7]])}" stroke="#7a6014" stroke-width=".35"/>`;
  sh+=poly(arc(a=>[1.6*Math.cos(a),1.6*Math.sin(a),st],0,360,14),`fill="${C.brassL}" ${ES}`);
  $('stem').innerHTML=part(5,sh);
  // yoke nut and handwheel
  $('nut').innerHTML=part(12,rY(-4,-1.6,82,90,`fill="${BR}" ${ES}`)+rY(1.6,4,82,90,`fill="${BR}" ${ES}`));
  let w='';const zr=89.5,Rw=17,ang=S.ang*Math.PI/180;
  const ring=(r)=>arc(a=>[r*Math.cos(a),r*Math.sin(a),zr],0,360,40);
  w+=poly(ring(Rw+1.4),`fill="#3A4148" ${ES}`)+poly(ring(Rw-1.4),`fill="var(--panel, #fff)" opacity="0"`);
  const inner=ring(Rw-1.4);w+=poly(inner,`fill="#F4F6F8" opacity=".0"`);
  // draw ring as thick ellipse stroke
  w=`<path d="${path3(ring(Rw))}Z" fill="none" stroke="#2a2f35" stroke-width="3.6"/><path d="${path3(ring(Rw))}Z" fill="none" stroke="#5B6670" stroke-width="2.4"/>`;
  for(let k=0;k<3;k++){const a=ang+k*2*Math.PI/3;w+=`<path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#2a2f35" stroke-width="2.4"/><path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#5B6670" stroke-width="1.4"/>`;}
  w+=poly(arc(a=>[4.5*Math.cos(a),4.5*Math.sin(a),zr+0.8],0,360,16),`fill="#5B6670" ${ES}`);
  $('wheel').innerHTML=part(13,w);
  // flow particles squeezing under the wedge
  if(!RM)S.ph=(S.ph+dt*Math.min(3,h.v*0.12+(h.a>0?0:0)))%1;
  let f='';if(h.Q>0.5){const n=24;for(let k=0;k<n;k++){const u=(S.ph+k/n)%1,x=-40+u*80,z0=-6+((k*37)%12);
      const open=Math.max(-6,Math.min(6,zb-0.8));const near=Math.max(0,1-Math.abs(x)/14);const z=z0>open?z0+(open-z0)*near:z0;
      if(Math.abs(x)<9&&z>zb)continue;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".8" fill="#fff" opacity=".8"/>`;}}
  $('flow').innerHTML=part(14,f);
  // packing leak droplets
  let lk='';if(c.pack&&S.tv<TURNS-0.01&&!RM){for(let k=0;k<3;k++){const u=((performance.now()/1200)+k/3)%1;const q=P(5.6,0,55-u*8);lk+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(0.9*(1-u*0.5)).toFixed(2)}" fill="#6FA7DA"/>`;}}
  $('leak').innerHTML=lk;
  if(moved||lastCo<0){if(performance.now()-lastCo>120){lastCo=performance.now();callouts();}}
}
function ui(c){
  const h=hydraulics(c.turns,c.p1,c);const opening=true;const rf=rimForce(h,c.p1,c,true);
  $('turnsV').textContent=c.turns.toFixed(2)+' turns';$('p1V').textContent=c.p1+' psig';
  $('roT').textContent=h.tr.toFixed(2)+' in · '+(h.a*100).toFixed(0)+' %';
  $('roF').textContent=h.Q.toFixed(h.Q<10?1:0)+' gpm · '+(h.a>0?h.dPv.toFixed(h.dPv<1?2:0):c.p1.toFixed(0))+' psi';
  $('roV').textContent=h.vg>0?h.vg.toFixed(0)+' ft/s':'—';
  $('roR').textContent=rf.F.toFixed(0)+' lbf';
  chart(c);
  const n=[];let cls='ok';const atBack=c.turns>=TURNS-0.01;
  if(h.a<=0){n.push(`Closed: full ${c.p1} psi across the wedge.`);if(c.seat){cls='warn';n.push(`But it passes about ${h.Q.toFixed(1)} gpm through the wire-drawn seat, as a fast jet that erodes the damage further. Isolate upstream and repair.`);}}
  else if(h.a>=0.999)n.push(`Fully open: full bore, flow ${h.Q.toFixed(0)} gpm, only ${h.dPv.toFixed(2)} psi across the valve.`);
  else{n.push(`Partly open: ${(h.a*100).toFixed(0)} % of the bore uncovered, flow ${h.Q.toFixed(0)} gpm (${(h.Q/hydraulics(TURNS,c.p1,{}).Q*100).toFixed(0)} % of full).`);
    if(h.vg>30){cls='warn';n.push(`Liquid jets under the wedge at about ${h.vg.toFixed(0)} ft/s: this is wire-drawing territory. Don't throttle with a gate valve.`);}
    if(h.a<0.6)n.push('The wedge is held only at its guides here and can vibrate in the flow.');}
  if(rf.F>100){cls='warn';n.push(`Opening takes about ${rf.F.toFixed(0)} lbf on the rim (${rf.thrust.toFixed(0)} lbf stem thrust): beyond what a person should apply.`+(c.lock&&h.a<0.03?` Liquid trapped in the bonnet has been heated 50 °F and pushed cavity pressure to about ${rf.pc.toFixed(0)} psi, jamming both seats. That's pressure locking: relieve the cavity, don't force it.`:'')+(c.bind&&h.a<0.03?' The solid wedge was closed hot; the body shrank onto it as it cooled (thermal binding).':'')+' Use a bypass to equalise, a gearbox or an actuator, never a cheater bar.');}
  else if(h.a<0.03)n.push(`Unseating takes about ${rf.F.toFixed(0)} lbf on the rim.`);
  if(c.lock&&h.a>=0.03)n.push('Pressure locking only matters when the valve is closed with liquid trapped in the bonnet.');
  if(c.bind&&h.a>=0.03)n.push('Thermal binding only bites at the seat; once unseated the wedge moves freely.');
  if(c.pack){if(atBack)n.push('Stem shoulder is on the backseat: the packing is isolated from the process and the leak stops.');else{cls='warn';n.push('Stem leaking past worn packing. Tighten the gland evenly. If that does not stop it, isolate and depressurise the valve, then repack. Do not rely on the backseat to repack under pressure.');}}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
$('close').addEventListener('click',()=>{$('turns').value=0;});
$('crack').addEventListener('click',()=>{$('turns').value=1;});
$('open').addEventListener('click',()=>{$('turns').value=13;});
requestAnimationFrame(frame);
select(1,false);
})();
