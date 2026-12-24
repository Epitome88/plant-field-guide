const G=1.3,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const xH=(x0,x1,r)=>hull(arc(a=>[x0,-r*Math.sin(a),r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),r*Math.cos(a)],0,180,22)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,12).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,12)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,12).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,12)));
const BR=C.brass,BRD='#8F7518',RUB='#2A2D30';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=t=>lerpC('#C8DCEF','#245E9E',t);
const R=13,RP=14.6,PX=3.9,THMAX=82,SPX=5.2;
const BOLT=[112.5,157.5,202.5,247.5].map(a=>[20.5*Math.cos(a*D),20.5*Math.sin(a*D)]);
const svg=$('rig');
svg.innerHTML=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs><g id="dyn"></g><g id="co"></g>`;

const S={V:0,f:0,w:0,run:false,sp:'std',sy:'high',t:0,hist:[],lastVr:null,lastP:null,slamT:-9,dirty:true,flut:0,ph:0};
const SP={std:{vfull:8,tauO:0.1,acc:25,K:1.6,name:'standard springs'},heavy:{vfull:10,tauO:0.08,acc:45,K:2.0,name:'heavy springs'},none:{vfull:5,tauO:0.12,acc:1.5,K:1.4,name:'broken springs'}};
const fMax=c=>c.tight?0.6:1;
const plateFace=(off,f)=>{const th=f*THMAX*D,cs=Math.cos(th),sn=Math.sin(th);return arc(t=>{const d=RP*Math.cos(t),z=RP*Math.sin(t),lx=2.25+off-PX,ly=-d;return [PX+lx*cs-ly*sn,lx*sn+ly*cs,z];},-90,90,30);};
const PARTS=[
{n:1,name:'Body (wafer)',c:'#A3ADB7',a:()=>[6,0,-17],does:'Short ring clamped between the pipe flanges; holds the seat and pins.',fails:'Off-centre on the bolts, so the plates rub.',tip:'Centre it on the flange studs before tightening.',spec:'Carbon steel, ductile iron, stainless; Class 150–2500.'},
{n:2,name:'Seat',c:'#2A2D30',a:()=>[1.4,0,-14],does:'Face the plates close on: bonded rubber for tight shutoff, or metal for high temperature.',fails:'Torn or swollen rubber; hammered metal.',tip:'Rubber seats bubble-tight; metal seats allow a small test leakage.',spec:'EPDM, NBR, FKM or integral metal.'},
{n:3,name:'Plate',c:'#C9A227',a:()=>{const p=plateFace(0.75,S.f)[18];return [p[0],p[1],p[2]-3];},does:'One of two D-shaped half discs. The front one is cut away here.',fails:'Bushings wear; edges hammered by chatter.',tip:'Both plates should swing freely and land together.',spec:'Stainless, bronze or ductile iron.'},
{n:4,name:'Hinge pin',c:'#8F7518',a:()=>[4.8,0,-9],does:'Vertical pin across the bore that both plates swing on.',fails:'Wears where the plate bushings ride.',tip:'Fit with the pin vertical in a horizontal line.',spec:'Stainless.'},
{n:5,name:'Stop pin',c:'#8F7518',a:()=>[SPX+0.6,0,9],does:'Second pin the plates rest on when fully open, so they can\'t go past centre and stick.',fails:'Worn from chatter.',tip:'Plates hammering the stop pin mean the flow is unsteady.',spec:'Stainless.'},
{n:6,name:'Torsion springs',c:'#5B6670',a:()=>[PX+1.6,0,5],does:'Coiled round the hinge pin; their legs push the plates closed.',fails:'Break or lose tension: the plates close late and slam.',tip:'Replace springs as a set.',spec:'Stainless or Inconel.'},
{n:7,name:'Pin retainers',c:'#7E8893',a:()=>[4,0,19.6],does:'Plugs in the body that hold the pins on retainer-type valves.',fails:'Seal weeps: an external leak path.',tip:'Retainerless designs have no holes through the body at all.',spec:'Threaded plugs with seals.'},
{n:8,name:'Mating flanges and bolts',c:'#7E8893',a:()=>[-10.3,0,20],does:'Clamp the wafer body between them.',fails:'Uneven bolting distorts the body.',tip:'Use the gaskets the maker specifies.',spec:'ASME B16.5.'},
{n:9,name:'Flow path',c:'#3E86C9',a:()=>[28,0,-6],does:'Through the two half-moon openings either side of the plates.',fails:'—',tip:'Keep at least 5 diameters of straight pipe upstream.',spec:'K about 1.5–2 fully open.'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-80,R:92};let co='';const top=-56,bot=42;
  const all=PARTS.map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){
    const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+18,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${o.p.name}"><line class="lead" x1="${r1(bx+dx/L*7.5)}" y1="${r1(by+dy/L*7.5)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="10" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="7.4"/><text x="${bx}" y="${r1(by+2.6)}" text-anchor="middle" style="font-size:7.4px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=p.name;$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
function select(n,dim=true){sel=n;svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
const segB=(a,k)=>document.querySelectorAll(`[data-${a}]`).forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll(`[data-${a}]`).forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S[k]=b.dataset[a];}));
segB('sp','sp');segB('sy','sy');
$('start').addEventListener('click',()=>{S.run=true;});
$('trip').addEventListener('click',()=>{S.run=false;});

// ---------- physics ----------
const GPMf=0.3474*448.8,JK=54;
const cfg=()=>({flow:+$('flow').value,elbow:$('elbow').checked,tight:$('tight').checked,seat:$('seat').checked});
function step(dt,c){const d=SP[S.sp],Vt=12*c.flow/100,D2=S.sy==='high'?9:2.5,fm=fMax(c);
  if(S.run)S.V+=(Vt-S.V)*Math.min(1,dt/0.8);
  else{if(S.f>0.002){S.V-=D2*dt;S.V=Math.max(-12,S.V);}else S.V=c.seat?-0.25:0;}
  const eq=S.V>0?Math.min(fm,Math.pow(S.V/d.vfull,2)):0;
  if(eq>=S.f){S.f+=(eq-S.f)*Math.min(1,dt/d.tauO);S.w=0;}
  else{S.w+=(d.acc+(S.V<0?6*(-S.V):0))*dt;S.f-=S.w*dt;if(S.V>0&&S.f<eq){S.f=eq;S.w=0;}
    if(S.f<=0){S.f=0;const vr=Math.max(0,-S.V);if(!S.run){S.lastVr=vr;S.lastP=JK*vr;if(vr>0.3)S.slamT=S.t;}S.w=0;S.V=c.seat?-0.25:0;}}
  S.f=Math.min(S.f,fm);
  S.flut=S.run&&S.V>0.5?Math.max(S.V<d.vfull*0.97?(1-S.V/d.vfull):0,c.elbow?0.35:0):0;
  S.t+=dt;
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.05){S.hist.push({t:S.t,V:S.V,f:Math.max(0,S.f+(S.flut?Math.sin(S.t*24)*0.12*S.flut:0)),sl:S.t-S.slamT<0.06?S.lastP:0});while(S.hist.length&&S.t-S.hist[0].t>12)S.hist.shift();}
}
function chart(){const x0=48,x1=520,y0=12,y1=180,ym=(y0+y1)/2;const tN=S.t,X=t=>x1-(tN-t)/12*(x1-x0),YV=v=>ym-v/12*(ym-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor"><line x1="${x0}" y1="${ym}" x2="${x1}" y2="${ym}" stroke="currentColor" opacity=".25"/>`;
  for(const v of [-12,-6,6,12])g+=`<line x1="${x0}" y1="${YV(v)}" x2="${x1}" y2="${YV(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${YV(v)+3}" text-anchor="end">${v}</text>`;
  g+=`<text x="${x0-4}" y="${ym+3}" text-anchor="end">0</text><text x="${x0}" y="${y0-2}" opacity=".7">ft/s</text><text x="${x1}" y="${y1+14}" text-anchor="end" opacity=".7">last 12 s →  now</text>`;
  let dv='',dt='';S.hist.forEach((h,i)=>{dv+=(i?'L':'M')+X(h.t).toFixed(1)+','+YV(h.V).toFixed(1);dt+=(i?'L':'M')+X(h.t).toFixed(1)+','+(y1-h.f*(y1-ym)).toFixed(1);});
  g+=`<path d="${dt}" fill="none" stroke="#C9A227" stroke-width="2"/><path d="${dv}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  for(const h of S.hist)if(h.sl>0){const hgt=Math.min(160,h.sl*0.6);g+=`<line x1="${X(h.t)}" y1="${ym}" x2="${X(h.t)}" y2="${ym-hgt}" stroke="#B4235A" stroke-width="3"/><text x="${X(h.t)+4}" y="${ym-hgt+8}" fill="#B4235A">${h.sl.toFixed(0)} psi</text>`;}
  g+=`<g transform="translate(${x0+10},${y1+4})"><line x1="0" y1="10" x2="14" y2="10" stroke="#3E86C9" stroke-width="2.4"/><text x="18" y="13">velocity (− = backflow)</text><line x1="170" y1="10" x2="184" y2="10" stroke="#C9A227" stroke-width="2"/><text x="188" y="13">plate opening (lower half)</text><line x1="350" y1="4" x2="350" y2="16" stroke="#B4235A" stroke-width="3"/><text x="356" y="13">surge</text></g>`;
  $('chart').innerHTML=g+'</g>';}
let last=performance.now(),uiT=0,coT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  const prev=S.f;for(let k=0;k<4;k++)step(dt/4,c);
  draw(c,dt);
  if(ts-coT>150&&(Math.abs(S.f-prev)>0.002||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-chT>80){chT=ts;chart();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const f=Math.max(0,Math.min(1,S.f+(S.flut&&!RM?Math.sin(S.t*24)*0.12*S.flut:0))),sl=S.t-S.slamT<0.35;
  const up=S.run?1:(S.V>0?0.6:0.08),dn=sl?1:0.85,rp=c.tight?10.5:R;
  let g=polyS([[-38,-26,-26],[38,-26,-26],[38,8,-26],[-38,8,-26]],`fill="currentColor" opacity=".035"`);
  // backs, upstream to downstream
  let b=poly(sc(xH(-34,-10.3,14.5)),`fill="${C.steel}" ${ES}`);for(const q of BOLT)b+=poly(sc(xCyl(-12.8,-10.3,q[0],q[1],1.8)),`fill="${C.steelD}" ${ES}`);b+=poly(sc(xH(-10.3,-6.3,22)),`fill="${C.steel}" ${ES}`);
  g+=part(8,b);
  g+=part(1,poly(sc(xH(-6,6,18.5)),`fill="${C.steel}" ${ES}`));
  g+=part(7,poly(sc(vCyl(4,0,1.4,18.5,20.2)),`fill="${C.steelD}" ${ES}`));
  let b2='';for(const q of BOLT)b2+=poly(sc(xCyl(-6.3,6.3,q[0],q[1],1.1)),`fill="#5B6670" ${ES}`);b2+=poly(sc(xH(6.3,10.3,22)),`fill="${C.steel}" ${ES}`);for(const q of BOLT)b2+=poly(sc(xCyl(10.3,12.8,q[0],q[1],1.8)),`fill="${C.steelD}" ${ES}`);b2+=poly(sc(xH(10.3,34,14.5)),`fill="${C.steel}" ${ES}`);
  g+=part(8,b2);
  // inner surfaces
  g+=part(9,poly(sc(xH(-34,-6,R)),`fill="${pc(up)}"`)+poly(sc(xH(-6,1.5,R)),`fill="${pc(up)}"`)+poly(sc(xH(1.5,6,15)),`fill="${pc(dn)}"`)+poly(sc(xH(6,34,rp)),`fill="${pc(dn)}"`));
  // plate (back one)
  const Ff=plateFace(0.75,f),Fb=plateFace(-0.75,f);
  g+=part(3,poly(sc(hull(Ff.concat(Fb))),`fill="${BRD}" ${ES}`)+poly(sc(Ff),`fill="${BR}" ${ES}`));
  // springs (helix around hinge pin)
  let sp='';for(const z0 of [3,-8]){const pts=[];for(let a=0;a<=360*4;a+=20){const r=a*D;pts.push([PX+1.6*Math.cos(r),1.6*Math.sin(r),z0+a/360*1.2]);}sp+=`<path d="${path3(pts)}" fill="none" stroke="${S.sp==='none'?'#B4235A':'#3A4148'}" stroke-width="0.9"/>`;}
  g+=part(6,sp);
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,Math.abs(S.V)*0.12))%1;
  let fp='';if(Math.abs(S.V)>0.3){const dir=S.V>0?1:-1;for(let k=0;k<28;k++){let u=(S.ph+k/28+((k*37)%11)/110)%1;if(dir<0)u=1-u;const x=-34+68*u,fr=(((k*53)%15)-7)/7;const q=P(x*G,0,fr*Math.min(rp,R)*0.8*G);fp+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".9" fill="#fff" opacity=".85"/>`;}}
  if(!S.run&&S.f===0&&c.seat&&!RM){for(let k=0;k<5;k++){const u=((performance.now()/900)+k/5)%1,x=2-u*14,z=12.6-u;const q=P(x*G,0,z*G);fp+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".8" fill="#fff"/>`;}}
  g+=part(9,fp);
  // cut faces
  let cf='';for(const s of [-1,1]){const xp=s<0?[-34,-10.3]:[10.3,34],xf=s<0?[-10.3,-6.3]:[6.3,10.3],xg=s<0?[-6.3,-6]:[6,6.3];
    cf+=cutY(xp[0],xp[1],R,14.5)+cutY(xp[0],xp[1],-14.5,-R)+cutY(xf[0],xf[1],R,22)+cutY(xf[0],xf[1],-22,-R)+rY(xg[0],xg[1],R,18.5,`fill="${RUB}"`)+rY(xg[0],xg[1],-18.5,-R,`fill="${RUB}"`);}
  if(c.tight)cf+=rY(6.3,34,rp,R,`fill="#EDE9DC" ${ES}`)+rY(6.3,34,-R,-rp,`fill="#EDE9DC" ${ES}`);
  g+=part(8,cf);
  const BT=[[-6,R],[1.5,R],[1.5,15],[6,15],[6,18.5],[-6,18.5]];
  g+=part(1,cutS(Y0(BT))+cutS(Y0(BT.map(p=>[p[0],-p[1]]))));
  g+=part(2,rY(1.15,1.5,12.4,15,`fill="${RUB}" ${ES}`)+rY(1.15,1.5,-15,-12.4,`fill="${RUB}" ${ES}`)+(c.seat?`<path d="${path3([[1.2,0,13.2],[0.4,0,13.8],[1.2,0,14.4]])}" fill="none" stroke="#E55" stroke-width=".7"/>`:''));
  g+=part(4,rY(PX-0.9,PX+0.9,-17,17,`fill="${BRD}" ${ES}`)+rY(PX-0.9,PX+0.9,-17,17,`fill="url(#hatchB)"`));
  g+=part(5,rY(SPX-0.6,SPX+0.6,-16,16,`fill="${BRD}" ${ES}`));
  g+=part(7,rY(3,5,17,18.5,`fill="${C.steelD}" ${ES}`)+rY(3,5,-18.5,-17,`fill="${C.steelD}" ${ES}`));
  g+=`<path d="${path3([[-32,0,-5],[-22,0,-5]])}" stroke="#fff" stroke-width="1.4" marker-end="url(#ahw)"/>`+tYp(-27,0.1,-3,'FLOW',2.4,'#fff');
  if(sl)g+=tYp(18,0.1,-2,'SLAM',4.5,'#fff');
  $('dyn').innerHTML=g;
}
function ui(c){const d=SP[S.sp];
  $('flowV').textContent=(12*c.flow/100).toFixed(1)+' ft/s';
  $('roV').textContent=S.V.toFixed(1)+' ft/s · '+(S.V*GPMf).toFixed(0)+' gpm';
  $('roD').textContent=(S.f*THMAX).toFixed(0)+'°'+(S.flut?' (chattering)':'');
  const dP=S.run&&S.f>0.05?d.K/Math.max(0.15,S.f*S.f)*S.V*S.V/64.35*0.433:0;
  $('roK').textContent=S.run?dP.toFixed(1)+' psi':'—';
  $('roP').textContent=S.lastP===null?'—':S.lastP.toFixed(0)+' psi ('+S.lastVr.toFixed(1)+' ft/s back)';
  const n=[];let cls='ok';
  if(S.run){n.push(`Pump running: ${S.V.toFixed(1)} ft/s, plates ${(S.f*THMAX).toFixed(0)}° open, costing ${dP.toFixed(1)} psi.`);
    if(c.tight){cls='warn';n.push('The plates hit the small-bore (lined) pipe at about 50° and can\'t open fully: pressure drop is several times normal and the plate edges get damaged. Fit a spacer or check clearance.');}
    if(S.flut){cls='warn';n.push(c.elbow?'Uneven flow from the elbow right upstream makes the plates flap and hammer the stop pin. Allow at least 5 diameters of straight pipe.':`Below the ${d.vfull} ft/s needed to hold the plates fully open with ${d.name}: they chatter.`);}}
  else{if(S.t<1)n.push('Pump stopped. Press Start pump, let it settle, then trip it.');
    else if(S.f>0.01||S.V>0.05)n.push(`Pump tripped: plates closing (${(S.f*THMAX).toFixed(0)}°).`);
    else{n.push('Closed: both plates on the seat.');
      if(S.lastVr!==null){if(S.lastVr>0.3){cls='warn';n.push(`It slammed: ${S.lastVr.toFixed(1)} ft/s of backflow, about ${S.lastP.toFixed(0)} psi surge.${S.sp==='none'?' With no springs, nothing closes the plates until the flow has already reversed.':''}`);}
        else n.push(`Closed with only ${S.lastVr.toFixed(1)} ft/s of backflow, about ${S.lastP.toFixed(0)} psi: the springs had the plates nearly shut before the flow reversed.`);}
      if(c.seat){cls='warn';n.push('The damaged seat lets it seep back.');}}}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
