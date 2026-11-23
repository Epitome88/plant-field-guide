const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x,y,z);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cut([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const vH=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,28).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,28)));
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24)));
const BR=C.brass,BRD='#8F7518',WATER='#3E86C9';
const LIFT=4.5,ZD0=1.8,SL=74;
let s=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern></defs>`;
s+=poly([[-52,-30,-22],[52,-30,-22],[52,12,-22],[-52,12,-22]],`fill="currentColor" opacity=".035"`);
s+=part(2,poly(xH(-42,-38,15),`fill="${C.steel}" ${ES}`)+poly(xH(38,42,15),`fill="${C.steel}" ${ES}`));
s+=part(1,poly(xH(-38,38,10),`fill="${C.steel}" ${ES}`)+poly(vH(19,-20,20),`fill="${C.steel}" ${ES}`)+poly(vH(21,20,24),`fill="${C.steelD}" ${ES}`));
s+=part(8,poly(vH(21,24,28),`fill="${C.steelD}" ${ES}`)+poly(vH(12,28,40),`fill="${C.steel}" ${ES}`));
s+=part(9,poly(vH(6,40,48),`fill="${C.steel}" ${ES}`));
s+=part(11,box(-12,-9,-3,0,48,70,[C.steelL,C.steel,'#B9C1C9'])+box(9,12,-3,0,48,70,[C.steelL,C.steel,'#B9C1C9'])+box(-12,12,-3,0,70,74,[C.steelL,C.steel,'#B9C1C9']));
const OUT=[[-42,-15],[-38,-15],[-38,-10],[-17,-10],[-19,-16],[-14,-20],[14,-20],[19,-16],[17,-10],[38,-10],[38,-15],[42,-15],[42,15],[38,15],[38,10],[18,10],[19,18],[18,20],[21,20],[21,28],[12,28],[12,40],[6,40],[6,48],[-6,48],[-6,40],[-12,40],[-12,28],[-21,28],[-21,20],[-18,20],[-19,18],[-18,10],[-38,10],[-38,15],[-42,15]];
s+=part(1,cut(Y0(OUT)));
// passages (water)
const WIN='#2F6FB0',WOUT='#5E9DD8';s+=part(14,rY(16,42,-7,7,`fill="${WOUT}"`)+rY(-16,16,-17,18,`fill="${WOUT}"`)+rY(-8,8,18,38,`fill="${WOUT}"`)+poly(Y0([[-42,7],[-7.5,7],[-7.5,0],[7.5,0],[7.5,-7.5],[16,-7.5],[16,-17],[-16,-17],[-16,-7],[-42,-7]]),`fill="${WIN}"`));
s+=`<g id="flow"></g>`;
// bridge (S partition)
const BL=[[-16,9],[-6,9],[-6,1],[-4.6,1],[-4.6,-1],[-9,-1],[-9,6],[-16,6]],BRp=[[16,-9],[6,-9],[6,-1],[4.6,-1],[4.6,1],[9,1],[9,-6],[16,-6]];
s+=part(3,cut(Y0(BL))+cut(Y0(BRp)));
s+=part(4,rY(-7,-4.6,1,1.8,`fill="${BRD}" ${ES}`)+rY(4.6,7,1,1.8,`fill="${BRD}" ${ES}`));
s+=`<g id="seatcut"></g>`;
// gasket, studs
s+=part(8,rY(-21,-10,23.6,24.4,`fill="#1B1D1F"`)+rY(10,21,23.6,24.4,`fill="#1B1D1F"`)+rY(-18.6,-17.4,18,30,`fill="${C.steelD}" ${ES}`)+rY(17.4,18.6,18,30,`fill="${C.steelD}" ${ES}`));
s+=part(9,rY(-4.5,-1.6,40,46.5,`fill="#1B1D1F"`)+rY(1.6,4.5,40,46.5,`fill="#1B1D1F"`));
s+=part(1,rY(-1.6,1.6,38,40,`fill="#20262C"`));
s+=`<g id="disc"></g><g id="stem"></g><g id="leak"></g>`;
s+=part(10,rY(-4.5,-1.6,46.5,50,`fill="${BR}" ${ES}`)+rY(1.6,4.5,46.5,50,`fill="${BR}" ${ES}`)+rY(-8.5,-4.5,49,51,`fill="${C.steelL}" ${ES}`)+rY(4.5,8.5,49,51,`fill="${C.steelL}" ${ES}`));
s+=part(11,cutY(-12,-9,48,70)+cutY(9,12,48,70)+cutY(-12,-4,70,74)+cutY(4,12,70,74));
s+=part(12,rY(-4,-1.6,70,76,`fill="${BRD}" ${ES}`)+rY(1.6,4,70,76,`fill="${BRD}" ${ES}`));
s+=`<g id="wheel"></g><g id="arrow"></g>`;
s+=tYp(-30,0.1,-13,'4"  CL300  WCB',2.4,'#2a2f35','start');
s+=`<g id="co"></g>`;
const svg=document.getElementById('rig');svg.innerHTML=s;
const $=id=>document.getElementById(id);
const PARTS=[
{n:1,name:'Body (Z pattern)',c:'#A3ADB7',side:'L',a:()=>[-14,0,-19],does:'Pressure-retaining casting with an S-shaped flow path around the bridge.',fails:'Erosion where the flow turns; cracking from water hammer.',tip:'The flow arrow is cast on the body: install with it.',spec:'WCB, CF8M, bronze; Class 150–2500.'},
{n:2,name:'Flanged ends',c:'#A3ADB7',side:'L',a:()=>[-41,0,-13],does:'Connect to the pipe.',fails:'Gasket leaks from uneven bolt-up.',tip:'Support the valve weight; globe valves are heavy for their size.',spec:'ASME B16.5 RF; also BW, SW, threaded.'},
{n:3,name:'Bridge (partition)',c:'#BCC3CA',side:'L',a:()=>[-14,0,7.5],does:'Cast wall that forces the flow under and up through the seat.',fails:'Erosion at the edges in high-velocity service.',tip:'This wall is why a globe valve has a high pressure drop.',spec:'Integral with the body.'},
{n:4,name:'Seat ring',c:'#8F7518',side:'R',a:()=>[7,0,1.4],does:'Hard-faced ring the disc closes onto.',fails:'Wire drawing, erosion, scratches from debris.',tip:'Screwed-in seats can be replaced in place with a seat wrench.',spec:'Stellite 6 hard-facing.'},
{n:5,name:'Disc',c:'#C9A227',side:'R',a:()=>[6.4,0,S.zd+2],does:'Closes straight down onto the seat; throttles by lift.',fails:'Cut seating face; loose on the stem.',tip:'Lap disc and seat together after light damage.',spec:'Plug, flat or composition disc.'},
{n:6,name:'Disc nut and swivel',c:'#8F7518',side:'R',a:()=>[3,0,S.zd+5],does:'Joins disc and stem and lets the stem keep turning after the disc touches the seat, so the faces don\'t grind.',fails:'Locking pin or nut lost: disc comes off.',tip:'"Stem moves, no flow" usually means a detached disc.',spec:'Stainless with locking pin or tack weld.'},
{n:7,name:'Stem (rotating, rising)',c:'#C9A227',side:'R',a:()=>[1.6,0,60],does:'Turns with the handwheel and screws up and down through the yoke bushing.',fails:'Scored in the packing; bent from over-torque.',tip:'The stem rising with the handwheel shows how far open the valve is.',spec:'13 Cr or 316; acme thread.'},
{n:8,name:'Bonnet and gasket',c:'#A3ADB7',side:'L',a:()=>[-12,0,34],does:'Closes the body and carries the stuffing box and yoke.',fails:'Gasket relaxes with thermal cycling.',tip:'All trim comes out through the bonnet opening: no need to cut the valve out.',spec:'Bolted or pressure-seal bonnet.'},
{n:9,name:'Packing',c:'#1B1D1F',side:'L',a:()=>[-4.5,0,43],does:'Seals the stem.',fails:'Leaks as it wears; extra friction if over-tightened.',tip:'Rotating-rising stems wear packing faster than gate stems that only slide.',spec:'Graphite or PTFE rings.'},
{n:10,name:'Gland and gland flange',c:'#C9A227',side:'R',a:()=>[8.5,0,50],does:'Compresses the packing.',fails:'Cocked gland from uneven bolts.',tip:'Tighten nuts in small equal steps.',spec:'—'},
{n:11,name:'Yoke',c:'#A3ADB7',side:'L',a:()=>[-12,0,62],does:'Holds the threaded bushing above the packing.',fails:'Cracks if levered on.',tip:'Keep threads greased.',spec:'Integral with the bonnet.'},
{n:12,name:'Yoke bushing (stem nut)',c:'#8F7518',side:'R',a:()=>[4,0,73],does:'Fixed threaded bushing: the turning stem screws through it.',fails:'Worn threads give backlash.',tip:'Backlash shows as free play before the stem moves.',spec:'Bronze.'},
{n:13,name:'Handwheel (rising)',c:'#3A4148',side:'R',a:()=>[13,-4,S.zd+SL+8],does:'Fixed to the stem: it turns and rises with it.',fails:'Over-tightening the closed valve damages the seat.',tip:'Close firmly by hand; don\'t use a wheel key to "make sure".',spec:'Counter-clockwise opens.'},
{n:14,name:'Flow path',c:'#3E86C9',side:'R',a:()=>[30,0,-3],does:'Under the bridge, up through the seat, and out: two sharp turns.',fails:'Cavitation and erosion when throttled at high pressure drop.',tip:'Throttle with the right size of valve so it works mid-stroke.',spec:'K about 5–10 fully open (Z pattern).'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;
function callouts(){const colX={L:-78,R:90};let co='';
  for(const side of ['L','R']){
    const list=PARTS.filter(p=>p.side===side).map(p=>({p,A:P(...p.a())})).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+21,-110);prev=o.y;});
    const over=list.length?list[list.length-1].y-34:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length&&list[0].y<-110){const n=list.length;list.forEach((o,i)=>o.y=-110+i*(144/(n-1)));}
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
document.querySelectorAll('[data-fd]').forEach(b=>b.addEventListener('click',()=>document.querySelectorAll('[data-fd]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'))));

// ---------- model ----------
const TURNS=5,LIFT_IN=1.0,DS=4.0,AS=Math.PI*DS*DS/4,KL=150,AP=0.0884,G2=2*32.174,WR=7,SF=0.15,KPAT={z:8,y:2.5,a:4},GATEK=0.12;
const cfg=()=>({turns:+$('turns').value,p1:+$('p1').value,pat:$('pat').value,fd:document.querySelector('[data-fd][aria-pressed="true"]').dataset.fd,loose:$('loose').checked,cut:$('cutseat').checked,pack:$('pack').checked});
function eff(turns,c){let x=turns/TURNS;if(c.loose)x=c.fd==='under'?Math.min(x,0.035*(1+0.3*Math.sin(performance.now()/180))):0;return x;}
function hyd(turns,c,opt){opt=opt||{};const x=opt.raw?turns/TURNS:eff(turns,c);const kf=opt.k??KPAT[c.pat];
  if(x<=0){const leak=c.cut?1.5*Math.sqrt(c.p1/100):0;return {x:0,Q:leak,dPv:c.p1,v:0,K:Infinity};}
  const a=Math.min(1,x*1.05),K=kf/(a*a)+ (1/(a*0.95)-1)*(1/(a*0.95)-1)*0.6;
  const v=Math.sqrt(c.p1/0.433*G2/(KL+K)),Q=v*AP*448.8,dPv=K*v*v/G2*0.433;return {x,Q,dPv,v,K};}
function forces(h,c){const dpS=h.x<0.05?c.p1:h.dPv,pk=c.pack?120:300,seatLoad=40*Math.PI*DS;
  const pres=dpS*AS;let close,open;
  if(c.fd==='under'){close=pres+seatLoad+pk;open=pk;}else{close=seatLoad+pk;open=pres+pk;}
  return {close:close*SF/WR,open:open*SF/WR};}
const S={tv:2.5,zd:ZD0+LIFT*0.5,ang:0,ph:0};
function chart(c){
  const x0=48,x1=540,y0=12,y1=180,X=t=>x0+t/TURNS*(x1-x0);const Qg=hyd(TURNS,c,{raw:true,k:GATEK}).Q,Qmax=Qg*1.08,Y=q=>y1-q/Qmax*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let k=0;k<=4;k++){const q=Qg*k/4;g+=`<line x1="${x0}" y1="${Y(q)}" x2="${x1}" y2="${Y(q)}" stroke="currentColor" opacity=".08"/><text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q.toFixed(0)}</text>`;}
  for(let t=0;t<=5;t++)g+=`<text x="${X(t)}" y="${y1+12}" text-anchor="middle">${t}</text>`;
  g+=`<text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">handwheel turns from closed (globe); gate valve scaled to the same travel</text><text x="${x0}" y="${y0-2}" opacity=".7">gpm</text>`;
  // gate curve (from page 01 model, scaled to 0-5)
  const seg=h=>{const R=2;h=Math.max(0,Math.min(4,h));if(h<=0)return 0;return (R*R*Math.acos((R-h)/R)-(R-h)*Math.sqrt(Math.max(0,2*R*h-h*h)))/(Math.PI*R*R);};
  let dg='',d='';for(let t=0;t<=TURNS+1e-9;t+=0.05){const a=seg(t/TURNS*4.25-0.15);let q=0;if(a>0){const Cc=0.62+0.38*a*a*a,K=Math.pow(1/(Cc*a)-1,2)+0.12;q=Math.sqrt(c.p1/0.433*G2/(KL+K))*AP*448.8;}
    dg+=(t?'L':'M')+X(t).toFixed(1)+','+Y(q).toFixed(1);d+=(t?'L':'M')+X(t).toFixed(1)+','+Y(hyd(t,c,{raw:true}).Q).toFixed(1);}
  g+=`<path d="${dg}" fill="none" stroke="#9AA4AE" stroke-width="1.6" stroke-dasharray="5 3"/><path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  const h=hyd(c.turns,c);g+=`<circle cx="${X(c.turns)}" cy="${Y(h.Q)}" r="4.5" fill="#B4235A" stroke="#fff"/>`;
  g+=`<g transform="translate(${x0+260},${y1-40})"><line x1="0" y1="0" x2="16" y2="0" stroke="#3E86C9" stroke-width="2.4"/><text x="20" y="3">globe (${c.pat.toUpperCase()} pattern)</text><line x1="0" y1="14" x2="16" y2="14" stroke="#9AA4AE" stroke-width="1.6" stroke-dasharray="5 3"/><text x="20" y="17">gate valve, same line</text></g>`;
  $('chart').innerHTML=g+'</g>';
}
let last=performance.now(),uiT=0,lastCo=-1;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.tv;const rate=RM?100:2;S.tv+=Math.max(-rate*dt,Math.min(rate*dt,c.turns-S.tv));S.ang+=(S.tv-prev)*360;
  const x=eff(S.tv,c);S.zd=ZD0+(c.loose?x:S.tv/TURNS)*LIFT;S.zs=ZD0+S.tv/TURNS*LIFT;
  draw(c,dt);if(performance.now()-uiT>250){uiT=performance.now();ui(c);}
  if(Math.abs(S.tv-prev)>1e-4||lastCo<0){if(performance.now()-lastCo>120){lastCo=performance.now();callouts();}}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const zd=S.zd,zs=S.zs;const h=hyd(S.tv,c);
  // disc
  const D=[[-6.2,zd],[6.2,zd],[6.2,zd+2.2],[4,zd+3.6],[-4,zd+3.6],[-6.2,zd+2.2]];
  let ds=poly(Y0(D),`fill="${BR}" ${ES}`)+poly(Y0(D),`fill="url(#hatchB)"`);
  if(c.cut)ds+=`<path d="${path3([[5.4,0,zd],[5.9,0,zd+0.9]])}" stroke="#5a3d10" stroke-width=".6"/>`;
  ds+=rY(-3,3,zd+3.6,zd+6,`fill="${BRD}" ${ES}`);
  $('disc').innerHTML=part(5,ds.split(rY(-3,3,zd+3.6,zd+6,`fill="${BRD}" ${ES}`)).join(''))+part(6,rY(-3,3,zd+3.6,zd+6,`fill="${BRD}" ${ES}`));
  // stem
  const sb=zs+(c.loose?7.5:5),st=zs+SL;let sh=rY(-1.6,1.6,sb,st,`fill="${BR}" ${ES}`);
  for(let z=Math.max(sb+40,52);z<Math.min(st-2,82);z+=1.4)sh+=`<path d="${path3([[-1.6,0,z],[1.6,0,z+0.7]])}" stroke="#7a6014" stroke-width=".35"/>`;
  $('stem').innerHTML=part(7,sh);
  // handwheel on stem top
  const zr=st+1,Rw=14,ang=S.ang*Math.PI/180;const ring=r=>arc(a=>[r*Math.cos(a),r*Math.sin(a),zr],0,360,40);
  let w=`<path d="${path3(ring(Rw))}Z" fill="none" stroke="#2a2f35" stroke-width="3.4"/><path d="${path3(ring(Rw))}Z" fill="none" stroke="#5B6670" stroke-width="2.2"/>`;
  for(let k=0;k<3;k++){const a=ang+k*2*Math.PI/3;w+=`<path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#2a2f35" stroke-width="2.2"/><path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#5B6670" stroke-width="1.2"/>`;}
  w+=poly(arc(a=>[3.5*Math.cos(a),3.5*Math.sin(a),zr+0.6],0,360,16),`fill="#5B6670" ${ES}`);
  $('wheel').innerHTML=part(13,w);
  // flow particles along S path
  if(!RM)S.ph=(S.ph+dt*Math.min(2.5,h.v*0.1))%1;
  const dir=c.fd==='under'?1:-1;
  const path=[[-42,0],[-20,-2],[-12,-10],[0,-8],[0,0.5],[0,zd+5],[10,8],[20,2],[42,0]];
  const L=[];let tot=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);L.push(l);tot+=l;}
  let f='';if(h.Q>0.5){const n=26;for(let k=0;k<n;k++){let u=(S.ph+k/n)%1;if(dir<0)u=1-u;let d=u*tot,i=0;while(i<L.length-1&&d>L[i]){d-=L[i];i++;}const p0=path[i],p1=path[i+1],f2=d/L[i];
      const jit=((k*29)%7-3)*0.8;let x=p0[0]+(p1[0]-p0[0])*f2,z=p0[1]+(p1[1]-p0[1])*f2;if(i===4)x+=jit*1.2;else z+=jit;
      if(i===4&&(z>1.8&&z<zd))x=(x<0?-1:1)*(5.5+Math.abs(jit));const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".8" fill="#fff" opacity=".85"/>`;}}
  $('flow').innerHTML=part(14,f);
  // flow arrow at inlet
  const ax=c.fd==='under'?[-36,-26]:[-26,-36];$('arrow').innerHTML=`<path d="${path3([[ax[0],0,12.5],[ax[1],0,12.5]])}" stroke="#B4235A" stroke-width="1.6" marker-end="url(#ah)"/>`+`<defs><marker id="ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#B4235A"/></marker></defs>`+tYp(-31,0.1,14.5,c.fd==='under'?'FLOW':'FLOW (reversed)',2,'#B4235A');
  let lk='';if(c.pack&&!RM){for(let k=0;k<3;k++){const u=((performance.now()/1200)+k/3)%1;const q=P(5,0,51-u*8);lk+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(0.9*(1-u*0.5)).toFixed(2)}" fill="#6FA7DA"/>`;}}
  $('leak').innerHTML=lk;
}
function ui(c){
  const h=hyd(c.turns,c),f=forces(h,c),hg=hyd(TURNS,c,{raw:true,k:GATEK}),hv=hyd(TURNS,c,{raw:true});
  $('turnsV').textContent=c.turns.toFixed(2)+' turns';$('p1V').textContent=c.p1+' psig';
  $('roL').textContent=(c.turns/TURNS*LIFT_IN).toFixed(2)+' in · '+(h.x*100).toFixed(0)+' %';
  $('roF').textContent=h.Q.toFixed(h.Q<10?1:0)+' gpm · '+(h.x>0?h.dPv.toFixed(h.dPv<10?1:0):c.p1)+' psi';
  const sig=h.x>0&&h.dPv>0.5?(c.p1+14.7-0.34)/h.dPv:null;
  $('roS').textContent=sig===null?'—':sig.toFixed(2);
  $('roR').textContent=f.close.toFixed(0)+' · '+f.open.toFixed(0)+' lbf';
  chart(c);
  const n=[];let cls='ok';
  if(h.x<=0){n.push(`Closed${c.loose&&c.fd==='over'?' (the disc never left the seat)':''}: ${c.p1} psi across the seat.`);if(c.cut){cls='warn';n.push(`The cut seat passes about ${h.Q.toFixed(1)} gpm.`);}}
  else{n.push(`${(h.x*100).toFixed(0)} % open: ${h.Q.toFixed(0)} gpm, ${h.dPv.toFixed(1)} psi across the valve.`);
    if(c.turns>=TURNS-0.01){const dpG=hg.dPv,extra=h.dPv-dpG,hp=h.Q*extra/1714,kw=hp*0.746/0.75;n.push(`Wide open it still loses ${h.dPv.toFixed(1)} psi (a gate valve would lose ${dpG.toFixed(2)} psi): about ${kw.toFixed(2)} kW of pump power, roughly $${(kw*8000*0.10).toFixed(0)} a year at $0.10/kWh running continuously.`);}
    else if(!c.loose)n.push('Throttling part open: this is the job a globe valve is built for.');
    if(sig!==null&&sig<1.5){cls='warn';n.push(`Cavitation likely (σ ≈ ${sig.toFixed(2)}): vapour bubbles form in the throttling gap and collapse downstream with a gravel-like noise, pitting the disc, seat and body. Reduce the pressure drop or use anti-cavitation trim.`);}
    else if(sig!==null&&sig<2.5)n.push(`σ ≈ ${sig.toFixed(2)}: close to incipient cavitation. Watch for noise.`);}
  if(c.loose){cls='warn';n.push(c.fd==='under'?'Disc detached from the stem: the stem rises, but flow only lifts the loose disc a little and it bounces about. Flow is low and erratic whatever the handwheel says.':'Disc detached with flow over the seat: pressure holds it shut. No flow at any handwheel position.');}
  if(c.fd==='over'&&h.x<0.05&&!c.loose&&c.turns<0.05){n.push(`Flow over the seat: pressure helps hold it shut, but cracking it open takes about ${f.open.toFixed(0)} lbf on the rim.`);if(f.open>100)cls='warn';}
  if(c.fd==='under'&&h.x<0.05&&!c.loose&&c.turns<0.05)n.push(`Flow under the seat: closing it fully takes about ${f.close.toFixed(0)} lbf on the rim because the disc pushes against the pressure.`);
  if(Math.max(f.open,f.close)>100&&c.turns<0.05&&!c.loose)n.push('Over 100 lbf: use the bypass to equalise, or fit a gearbox.');
  if(c.pack){cls='warn';n.push('Stem leaking past worn packing.');}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
$('close').addEventListener('click',()=>{$('turns').value=0;});
$('open').addEventListener('click',()=>{$('turns').value=5;});
// body pattern sketches
(function(){const W='fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"',FL='fill="none" stroke="#3E86C9" stroke-width="2.4" marker-end="url(#pah)"';
  const T=(x,t)=>`<text x="${x}" y="142" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="currentColor">${t}</text>`;
  const disc=(x,y,w)=>`<rect x="${x-w/2}" y="${y}" width="${w}" height="8" rx="1.5" fill="#C9A227" stroke="#8F7518"/>`;
  let g=`<defs><marker id="pah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#3E86C9"/></marker></defs>`;
  // Z pattern
  g+=`<g transform="translate(5,0)"><path d="M0,45 H40 V20 H110 V45 H150 M0,85 H40 V112 H110 V85 H150" ${W}/><path d="M40,45 H62 V72 M88,72 V85 H110" ${W} stroke-width="3"/><line x1="60" y1="72" x2="66" y2="72" stroke="#8F7518" stroke-width="4"/><line x1="84" y1="72" x2="90" y2="72" stroke="#8F7518" stroke-width="4"/>${disc(75,50,26)}<line x1="75" y1="50" x2="75" y2="4" stroke="currentColor" stroke-width="2.5"/><path d="M4,66 H30 Q48,66 52,92 Q58,100 75,96 Q80,90 76,80 Q72,62 94,40 Q104,34 110,46 Q114,58 146,62" ${FL}/>${T(75,'Z pattern  K ≈ 5–10')}</g>`;
  // Y pattern
  g+=`<g transform="translate(170,0)"><path d="M0,40 H92 L110,22 M128,40 H150 M0,105 H150" ${W}/><path d="M110,22 L128,40" ${W} stroke-dasharray="2 3"/><path d="M40,40 L62,62 M88,88 L105,105" ${W} stroke-width="3"/><line x1="59" y1="59" x2="65" y2="65" stroke="#8F7518" stroke-width="4"/><line x1="85" y1="85" x2="91" y2="91" stroke="#8F7518" stroke-width="4"/><g transform="rotate(-45 87 63)">${disc(87,59,26)}</g><line x1="87" y1="63" x2="132" y2="18" stroke="currentColor" stroke-width="2.5"/><line x1="122" y1="28" x2="138" y2="12" stroke="currentColor" stroke-width="2.5"/><path d="M4,76 H34 Q58,98 72,86 Q84,72 102,74 H146" ${FL}/>${T(75,'Y pattern  K ≈ 2–3')}</g>`;
  // Angle
  g+=`<g transform="translate(340,0)"><path d="M0,45 H50 V20 H110 V112 H92 V130 M0,85 H50 V112 H62 V130" ${W}/><path d="M50,72 H66 M92,72 H110" ${W} stroke-width="3"/><line x1="62" y1="72" x2="68" y2="72" stroke="#8F7518" stroke-width="4"/><line x1="90" y1="72" x2="96" y2="72" stroke="#8F7518" stroke-width="4"/>${disc(79,52,26)}<line x1="79" y1="52" x2="79" y2="4" stroke="currentColor" stroke-width="2.5"/><path d="M4,60 H44 Q58,60 70,64 Q80,68 79,84 V126" ${FL}/>${T(75,'Angle  K ≈ 2–4')}</g>`;
  $('patSvg').setAttribute('viewBox','0 0 500 150');$('patSvg').innerHTML=g;})();
requestAnimationFrame(frame);
select(1,false);
})();
