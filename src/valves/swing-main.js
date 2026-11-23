const G=1.2,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vHc=(cx,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,12).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,12)));
const yCyl=(x,z,r,y0,y1)=>hull(arc(a=>[x+r*Math.cos(a),y0,z+r*Math.sin(a)],0,360,14).concat(arc(a=>[x+r*Math.cos(a),y1,z+r*Math.sin(a)],0,360,14)));
const BR=C.brass,BRD='#8F7518',BLK='#1B1D1F';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=t=>lerpC('#C8DCEF','#245E9E',t);
// seat geometry
const TI=8*D,SD=[Math.sin(TI),Math.cos(TI)],SN=[Math.cos(TI),-Math.sin(TI)];
const xs=z=>-6+Math.tan(TI)*z;
const C0=[-6+1.3*SN[0],1.3*SN[1]],PIN=[-6+14*SD[0]+3*SN[0],14*SD[1]+3*SN[1]];
const RD=11.5,TH=2.4;
const rot=(p,c,a)=>{const dx=p[0]-c[0],dz=p[1]-c[1],cs=Math.cos(a),sn=Math.sin(a);return [c[0]+dx*cs-dz*sn,c[1]+dx*sn+dz*cs];};
const rv=(v,a)=>[v[0]*Math.cos(a)-v[1]*Math.sin(a),v[0]*Math.sin(a)+v[1]*Math.cos(a)];
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=polyS([[-44,-26,-22],[44,-26,-22],[44,8,-22],[-44,8,-22]],`fill="currentColor" opacity=".035"`);
st+=part(2,poly(sc(xH(-40,-36,18)),`fill="${C.steel}" ${ES}`));
st+=part(1,poly(sc(xH(-36,-20,13)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(1,19,-19,18)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(20,36,13)),`fill="${C.steel}" ${ES}`));
st+=part(8,boxS(-19,19,-19,0,18,22.5,[C.steelL,C.steel,'#B9C1C9']));
for(const p of [[-16,-16],[16,-16],[0,-17.5]])st+=part(9,poly(sc(vCyl(p[0],p[1],1.1,22.5,25)),`fill="#5B6670" ${ES}`)+poly(sc(vCyl(p[0],p[1],1.8,22.5,23.8)),`fill="${C.steelD}" ${ES}`));
st+=part(2,poly(sc(xH(36,40,18)),`fill="${C.steel}" ${ES}`));
st+=part(12,poly(sc(vCyl(4,-6,1.6,-22,-19)),`fill="${C.steelD}" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={V:0,th:0,om:0,run:false,dk:'plain',sy:'high',t:0,hist:[],lastVr:null,lastP:null,slamT:-9,dirty:true,flut:0,ph:0};
const DK={plain:{vfull:4.4,alpha:260,name:'plain disc'},weight:{vfull:6.5,alpha:800,name:'lever and weight'},spring:{vfull:8,alpha:1700,name:'lever and spring'}};
const THMAX=70;
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',a:()=>[16,0,-17],does:'Holds the seat and gives the disc room to swing up out of the flow.',fails:'Erosion behind the seat; hinge bosses worn.',tip:'The cast arrow shows flow direction. The cover always goes on top.',spec:'WCB, ductile iron, stainless; Class 150–2500.'},
{n:2,name:'Flanged ends',c:'#A3ADB7',a:()=>[-40,0,15],does:'Connect to the pipe.',fails:'Gasket leaks.',tip:'Allow straight pipe upstream so flow reaches the disc evenly.',spec:'ASME B16.5 RF.'},
{n:3,name:'Seat ring',c:'#8F7518',a:()=>[xs(11)+1,0,11],does:'Hard-faced ring, tilted a few degrees so the disc falls onto it.',fails:'Damaged by slamming or debris; leaks back.',tip:'Lap or replace seat and disc together.',spec:'Stellite or 13 Cr; screwed or welded in.'},
{n:4,name:'Disc',c:'#C9A227',a:()=>{const c=rot(C0,PIN,S.th*D);return [c[0]+1.5,-4,c[1]-4];},does:'Swings open with forward flow and drops onto the seat when flow stops.',fails:'Comes loose from the arm; edge damaged by slamming.',tip:'A disc that is free to rotate on its nut wears its seat evenly.',spec:'Steel or stainless, hard-faced edge.'},
{n:5,name:'Hinge arm',c:'#C9A227',a:()=>{const c=rot([PIN[0]+(C0[0]-PIN[0])*0.45,PIN[1]+(C0[1]-PIN[1])*0.45],PIN,S.th*D);return [c[0],0,c[1]];},does:'Carries the disc from the hinge pin.',fails:'Bent by repeated slamming, so the disc no longer lands square.',tip:'Check the arm is straight and the disc sits flat on the seat.',spec:'—'},
{n:6,name:'Hinge pin',c:'#C9A227',a:()=>[PIN[0]+1,0,PIN[1]+1],does:'Pivot for the arm, in bushings in the body.',fails:'Wears oval from flutter; the disc then lands off-centre and leaks.',tip:'Chatter while running wears the pin fast.',spec:'Stainless with hard bushings.'},
{n:7,name:'Disc nut',c:'#8F7518',a:()=>{const c=rot(C0,PIN,S.th*D),n=rv(SN,S.th*D);return [c[0]+n[0]*2.6,0,c[1]+n[1]*2.6];},does:'Fixes the disc to the arm, locked with a pin or tack weld.',fails:'Unscrews from flutter, and the disc goes downstream.',tip:'Check the lock every time the cover is off.',spec:'—'},
{n:8,name:'Cover',c:'#A3ADB7',a:()=>[-17,0,20.5],does:'Bolted cover for access to the disc, arm and pin.',fails:'Gasket leaks.',tip:'Never open it while the downstream line is under pressure: the check is holding it back.',spec:'—'},
{n:9,name:'Cover gasket and studs',c:'#5B6670',a:()=>[16,-16,24],does:'Seal and clamp the cover.',fails:'Relax with temperature cycles.',tip:'Tighten in a cross pattern to the specified torque.',spec:'Spiral-wound or graphite gasket.'},
{n:10,name:'Lever, weight or spring',c:'#5B6670',show:()=>S.dk!=='plain',a:()=>{const a=leverAng();return [PIN[0]+12*Math.cos(a),-22,PIN[1]+12*Math.sin(a)];},does:'External lever on the hinge shaft. The weight or spring adds closing force so the disc starts closing earlier and closes faster.',fails:'Weight moved or spring broken; shaft packing leaks.',tip:'The lever also shows disc position from outside.',spec:'Adjustable weight position or spring tension.'},
{n:11,name:'Flow path',c:'#3E86C9',a:()=>[30,0,-5],does:'Through the seat, under the open disc and out.',fails:'—',tip:'Velocity must exceed the minimum to hold the disc fully open.',spec:'K about 1–2 fully open.'},
{n:12,name:'Drain plug',c:'#7E8893',a:()=>[4,-6,-22],does:'Drains the body cavity.',fails:'Seized or leaking.',tip:'Drain before opening the cover.',spec:'1/2–1 in NPT.'}
];
const leverAng=()=>(-20+S.th)*D;
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-80,R:92};let co='';const top=-60,bot=44;
  const all=PARTS.filter(p=>!p.show||p.show()).map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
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
function setDk(v){document.querySelectorAll('[data-dk]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.dk===v?'true':'false'));S.dk=v;S.dirty=true;}
function select(n,dim=true){sel=n;if(n===10&&dim&&S.dk==='plain')setDk('weight');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-dk]').forEach(b=>b.addEventListener('click',()=>setDk(b.dataset.dk)));
document.querySelectorAll('[data-sy]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-sy]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.sy=b.dataset.sy;}));
$('start').addEventListener('click',()=>{S.run=true;S.lastEvent='start';});
$('trip').addEventListener('click',()=>{if(S.run){S.run=false;S.tripT=S.t;S.lastEvent='trip';S.closedLogged=false;}});
$('stuck').addEventListener('change',()=>{if($('stuck').checked)S.th=Math.max(S.th,40);});

// ---------- physics ----------
const GPMf=0.2006*448.8,JK=54;
function step(dt,c){const d=DK[S.dk],Vt=12*c.flow/100,D2=S.sy==='high'?9:2.5;
  if(S.run){S.V+=(Vt-S.V)*Math.min(1,dt/1.0);}
  else{if(S.th>0.05||c.stuck){S.V-=D2*dt;if(S.V<0){const lim=c.stuck?-6:-12;S.V=Math.max(lim,S.V);}}
    else{S.V=c.pin?-0.15:0;}}
  // disc
  const eq=S.V>0?THMAX*Math.min(1,Math.pow(S.V/d.vfull,2)):0;
  if(c.stuck){S.th=Math.max(40,S.th<40?40:S.th);if(eq>S.th)S.th+=(eq-S.th)*Math.min(1,dt/0.15);S.om=0;}
  else if(eq>=S.th){S.th+=(eq-S.th)*Math.min(1,dt/0.15);S.om=0;}
  else{const a=d.alpha*(0.4+0.6*Math.cos(S.th*D))+(S.V<0?260*(-S.V):0);S.om+=a*dt;S.th-=S.om*dt;if(S.V>0&&S.th<eq){S.th=eq;S.om=0;}
    if(S.th<=0){S.th=0;const vr=Math.max(0,-S.V);if(!S.run){S.lastVr=vr;S.lastP=JK*vr;if(vr>0.3)S.slamT=S.t;}S.om=0;if(S.V<0)S.V=c.pin?-0.15:0;}}
  // flutter
  S.flut=(S.run&&S.V>0.5&&S.V<d.vfull*0.97&&!c.stuck)?(1-S.V/d.vfull):0;
  S.t+=dt;
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.05){S.hist.push({t:S.t,V:S.V,th:S.th+(S.flut?Math.sin(S.t*22)*6*S.flut:0),sl:S.t-S.slamT<0.06?S.lastP:0});while(S.hist.length&&S.t-S.hist[0].t>12)S.hist.shift();}
}
const cfg=()=>({flow:+$('flow').value,pin:$('pin').checked,stuck:$('stuck').checked});
function chart(){const x0=48,x1=520,y0=12,y1=180,ym=(y0+y1)/2;const tN=S.t,X=t=>x1-(tN-t)/12*(x1-x0),YV=v=>ym-v/12*(ym-y0),YT=th=>y1-th/THMAX*(y1-y0)*0.48-(y1-ym)*0;
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor"><line x1="${x0}" y1="${ym}" x2="${x1}" y2="${ym}" stroke="currentColor" opacity=".25"/>`;
  for(const v of [-12,-6,6,12])g+=`<line x1="${x0}" y1="${YV(v)}" x2="${x1}" y2="${YV(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${YV(v)+3}" text-anchor="end">${v}</text>`;
  g+=`<text x="${x0-4}" y="${ym+3}" text-anchor="end">0</text><text x="${x0}" y="${y0-2}" opacity=".7">ft/s</text><text x="${x1}" y="${y1+14}" text-anchor="end" opacity=".7">last 12 s →  now</text>`;
  let dv='',dt='';S.hist.forEach((h,i)=>{dv+=(i?'L':'M')+X(h.t).toFixed(1)+','+YV(h.V).toFixed(1);dt+=(i?'L':'M')+X(h.t).toFixed(1)+','+(y1-h.th/THMAX*(y1-ym)).toFixed(1);});
  g+=`<path d="${dt}" fill="none" stroke="#C9A227" stroke-width="2"/><path d="${dv}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  for(const h of S.hist)if(h.sl>0){const hgt=Math.min(160,h.sl*0.6);g+=`<line x1="${X(h.t)}" y1="${ym}" x2="${X(h.t)}" y2="${ym-hgt}" stroke="#B4235A" stroke-width="3"/><text x="${X(h.t)+4}" y="${ym-hgt+8}" fill="#B4235A">${h.sl.toFixed(0)} psi</text>`;}
  g+=`<g transform="translate(${x0+10},${y1+4})"><line x1="0" y1="10" x2="14" y2="10" stroke="#3E86C9" stroke-width="2.4"/><text x="18" y="13">velocity (− = backflow)</text><line x1="170" y1="10" x2="184" y2="10" stroke="#C9A227" stroke-width="2"/><text x="188" y="13">disc opening (lower half)</text><line x1="340" y1="4" x2="340" y2="16" stroke="#B4235A" stroke-width="3"/><text x="346" y="13">surge</text></g>`;
  $('chart').innerHTML=g+'</g>';}
let last=performance.now(),uiT=0,coT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  const prev=S.th;for(let k=0;k<4;k++)step(dt/4,c);
  draw(c,dt);
  if(ts-coT>150&&(Math.abs(S.th-prev)>0.05||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-chT>80){chT=ts;chart();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const th=S.th+(S.flut&&!RM?Math.sin(S.t*22)*6*S.flut:0),a=th*D;
  const up=S.run?1:(S.V>0?0.6:0.08),dn=S.t-S.slamT<0.35?1:0.85,sl=S.t-S.slamT<0.35;
  let g='';
  // fluid
  const INL=[[-40,-10],[xs(-10),-10],[xs(10),10],[-40,10]];
  const CAV=[[xs(17)+3,17],[16,17],[18,14],[26,10],[40,10],[40,-10],[26,-10],[18,-14],[14,-16],[xs(-16)+3,-16],[xs(-12.5)+3,-12.5],[xs(-10),-10],[xs(10),10],[xs(12.5)+3,12.5]];
  g+=part(11,polyS(Y0(CAV),`fill="${sl?'#C0506E':pc(dn)}"`)+polyS(Y0(INL),`fill="${pc(up)}"`));
  // disc back half face
  const Cc=rot(C0,PIN,a),n=rv(SN,a),sd=rv(SD,a);
  const F=off=>arc(t=>[Cc[0]+off*n[0]+RD*Math.cos(t)*sd[0],-RD*Math.sin(t),Cc[1]+off*n[1]+RD*Math.cos(t)*sd[1]],0,180,30);
  const Ff=F(TH/2),Fb=F(-TH/2);
  g+=part(4,poly(sc(hull(Ff.concat(Fb))),`fill="${BRD}" ${ES}`)+poly(sc(Ff),`fill="${BR}" ${ES}`));
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,Math.abs(S.V)*0.12))%1;
  let f='';if(Math.abs(S.V)>0.3){const dir=S.V>0?1:-1;for(let k=0;k<24;k++){let u=(S.ph+k/24+((k*37)%11)/110)%1;if(dir<0)u=1-u;const x=-40+80*u,fr=(((k*53)%15)-7)/7;let z=fr*8;if(x>xs(0)&&x<20)z=-12+((k*53)%15)/14*Math.max(2,Math.min(26,4+th*0.4));const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".9" fill="#fff" opacity=".85"/>`;}}
  g+=part(11,f);
  // body cut
  const OUT=[[-40,-18],[-36,-18],[-36,-13],[-26,-13],[-20,-17],[-12,-19],[14,-19],[20,-17],[26,-13],[36,-13],[36,-18],[40,-18],[40,18],[36,18],[36,13],[26,13],[20,16],[18,18],[-18,18],[-20,16],[-26,13],[-36,13],[-36,18],[-40,18]];
  const holeT=[[-36,10],[xs(10),10],[xs(12.5)+3,12.5],[xs(17)+3,17],[16,17],[18,14],[26,10],[36,10]];
  // draw body as top and bottom pieces
  const TOPP=[[-40,10],[-40,18],[-36,18],[-36,13],[-26,13],[-20,16],[-18,18],[18,18],[20,16],[26,13],[36,13],[36,18],[40,18],[40,10],[26,10],[18,14],[16,17],[xs(17)+3,17],[xs(12.5)+3,12.5],[xs(10),10]];
  const BOTP=[[-40,-10],[-40,-18],[-36,-18],[-36,-13],[-26,-13],[-20,-17],[-12,-19],[14,-19],[20,-17],[26,-13],[36,-13],[36,-18],[40,-18],[40,-10],[26,-10],[18,-14],[14,-16],[xs(-16)+3,-16],[xs(-12.5)+3,-12.5],[xs(-10),-10]];
  g+=part(1,cutS(Y0(TOPP))+cutS(Y0(BOTP)));
  g+=part(2,cutY(-40,-36,10,18)+cutY(-40,-36,-18,-10)+cutY(36,40,10,18)+cutY(36,40,-18,-10));
  g+=part(12,rY(3,5,-22,-19,`fill="${C.steelD}" ${ES}`));
  // cover cut + gasket
  g+=part(8,cutY(-19,19,18.6,22.5));g+=part(9,rY(-19,-15,18,18.6,`fill="${BLK}"`)+rY(15,19,18,18.6,`fill="${BLK}"`));
  // seat ring
  const seatR=(z0,z1)=>[[xs(z0),z0],[xs(z1),z1],[xs(z1)+1.3*SN[0],z1+1.3*SN[1]],[xs(z0)+1.3*SN[0],z0+1.3*SN[1]]];
  g+=part(3,polyS(Y0(seatR(9.8,12.6)),`fill="${BRD}" ${ES}`)+polyS(Y0(seatR(-12.6,-9.8)),`fill="${BRD}" ${ES}`));
  // disc section, arm, pin, nut
  const dsec=[[-TH/2,-RD],[TH/2,-RD],[TH/2,RD],[-TH/2,RD]].map(p=>[Cc[0]+p[0]*n[0]+p[1]*sd[0],Cc[1]+p[0]*n[1]+p[1]*sd[1]]);
  g+=part(4,polyS(Y0(dsec),`fill="${BR}" ${ES}`)+polyS(Y0(dsec),`fill="url(#hatchB)"`));
  const nut=[[TH/2,-2.2],[TH/2+2.4,-1.6],[TH/2+2.4,1.6],[TH/2,2.2]].map(p=>[Cc[0]+p[0]*n[0]+p[1]*sd[0],Cc[1]+p[0]*n[1]+p[1]*sd[1]]);
  g+=part(7,polyS(Y0(nut),`fill="${BRD}" ${ES}`));
  const hub=[Cc[0]+(TH/2+2.4)*n[0],Cc[1]+(TH/2+2.4)*n[1]];
  const armD=[PIN[0]-hub[0],PIN[1]-hub[1]],aL=Math.hypot(...armD),an=[-armD[1]/aL,armD[0]/aL];
  const ARM=[[hub[0]+an[0]*1.1,hub[1]+an[1]*1.1],[PIN[0]+an[0]*1.1,PIN[1]+an[1]*1.1],[PIN[0]-an[0]*1.1,PIN[1]-an[1]*1.1],[hub[0]-an[0]*1.1,hub[1]-an[1]*1.1]];
  g+=part(5,polyS(Y0(ARM),`fill="${BR}" ${ES}`)+polyS(Y0(ARM),`fill="url(#hatchB)"`));
  g+=part(6,poly(sc(yCyl(PIN[0],PIN[1],1.2,-9,0)),`fill="${BRD}" ${ES}`)+polyS(Y0(arc(t=>[PIN[0]+1.4*Math.cos(t),PIN[1]+1.4*Math.sin(t)],0,360,14)),`fill="${BR}" ${ES}`)+polyS(Y0(arc(t=>[PIN[0]+1.4*Math.cos(t),PIN[1]+1.4*Math.sin(t)],0,360,14)),`fill="url(#hatchB)"`));
  // external lever
  if(S.dk!=='plain'){const la=leverAng(),E=[PIN[0]+12*Math.cos(la),PIN[1]+12*Math.sin(la)],nn=[-Math.sin(la),Math.cos(la)],YL=-21.5;
    let lv=poly(sc(yCyl(PIN[0],PIN[1],1.2,-21,-19)),`fill="${BRD}" ${ES}`)+poly(sc(yCyl(PIN[0],PIN[1],2.4,-20.4,-19)),`fill="#5B6670" ${ES}`);
    lv+=poly(sc([[PIN[0]+nn[0]*1.2,YL,PIN[1]+nn[1]*1.2],[E[0]+nn[0]*1.2,YL,E[1]+nn[1]*1.2],[E[0]-nn[0]*1.2,YL,E[1]-nn[1]*1.2],[PIN[0]-nn[0]*1.2,YL,PIN[1]-nn[1]*1.2]]),`fill="#5B6670" ${ES}`);
    if(S.dk==='weight'){const W=[E[0]-2.6,E[1]-2.6];lv+=boxS(W[0],W[0]+5.2,YL-2.6,YL+1,W[1],W[1]+5.2,['#5B6670','#3A4148','#7E8893']);}
    else{const A=[PIN[0]+13,PIN[1]-14],pts=[];for(let k=0;k<=10;k++){const t=k/10,x=E[0]+(A[0]-E[0])*t,z=E[1]+(A[1]-E[1])*t,o=(k%2?1.4:-1.4)*(k>0&&k<10?1:0);pts.push([x+o*0.7,YL,z+o*0.7]);}lv+=`<path d="${path3(pts)}" fill="none" stroke="#3A4148" stroke-width="1.1"/>`+boxS(A[0]-1.5,A[0]+1.5,YL-1.5,YL+1.5,A[1]-1.5,A[1],['#5B6670','#3A4148','#7E8893']);}
    g+=part(10,lv);}
  g+=`<path d="${path3([[-38,0,-6],[-28,0,-6]])}" stroke="#fff" stroke-width="1.4" marker-end="url(#ahw)"/>`+tYp(-33,0.1,-4,'FLOW',2.4,'#fff');
  if(sl)g+=tYp(10,0.1,4,'SLAM',4.5,'#fff');
  $('dyn').innerHTML=g;
}
function ui(c){const d=DK[S.dk];
  $('flowV').textContent=(12*c.flow/100).toFixed(1)+' ft/s';
  $('roV').textContent=S.V.toFixed(1)+' ft/s · '+(S.V*GPMf).toFixed(0)+' gpm';
  $('roD').textContent=S.th.toFixed(0)+'°'+(S.flut?' (fluttering)':'');
  $('roR').textContent=S.lastVr===null?'—':S.lastVr.toFixed(1)+' ft/s';
  $('roP').textContent=S.lastP===null?'—':S.lastP.toFixed(0)+' psi';
  const n=[];let cls='ok';
  if(S.run){n.push(`Pump running: ${S.V.toFixed(1)} ft/s, disc ${S.th.toFixed(0)}° open.`);
    if(S.flut){cls='warn';n.push(`Below the ${d.vfull} ft/s needed to hold the ${d.name} fully open: it floats part open and flutters, wearing the hinge pin and disc nut.`);}
    else if(S.th>=THMAX-0.5)n.push('Disc fully open against its stop.');}
  else{if(S.t<1)n.push('Pump stopped. Press Start pump, let the flow settle, then trip it.');
    else if(c.stuck){cls='warn';n.push(`Disc stuck open: the line is flowing backwards at ${(-S.V).toFixed(1)} ft/s (${(-S.V*GPMf).toFixed(0)} gpm) and spinning the pump in reverse. Isolate with the discharge valve and clear the debris.`);}
    else if(S.th>0.5)n.push(`Pump tripped: flow ${S.V>0?'slowing':'reversing'} (${S.V.toFixed(1)} ft/s), disc closing (${S.th.toFixed(0)}°).`);
    else{n.push('Closed: the disc is holding back the system.');
      if(S.lastVr!==null){if(S.lastVr>0.3){cls='warn';n.push(`It slammed: backflow reached ${S.lastVr.toFixed(1)} ft/s before the disc landed, giving a surge of about ${S.lastP.toFixed(0)} psi. ${S.dk==='plain'?'Try a lever and weight or a spring':S.dk==='weight'?'Try a spring':'In a system this fast, consider a non-slam nozzle or dual-plate check'}${S.sy==='high'?'':''}.`);}
        else n.push(`Closed quietly: backflow only reached ${S.lastVr.toFixed(1)} ft/s.`);}
      if(c.pin){cls='warn';n.push('The worn hinge pin lets the disc land off-centre: it seeps back slowly.');}}}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
