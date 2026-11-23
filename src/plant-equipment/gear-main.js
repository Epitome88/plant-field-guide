const G=2.2,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const circY=(cx,cz,r,n,y)=>arc(a=>[cx+r*Math.cos(a),y||0,cz+r*Math.sin(a)],0,360,n||24);
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>p<0?'#F4EBD6':lerpC('#F1DCA6','#9A6514',Math.min(1,p/250));
const STL='#7E8893',BRZ='#C9A227';
// cavity outlines (x,z in the y=0 plane)
const deg=d=>d*Math.PI/180;
function arcPts(cx,cz,r,a0,a1,n){const o=[];for(let i=0;i<=n;i++){const a=deg(a0+(a1-a0)*i/n);o.push([cx+r*Math.cos(a),cz+r*Math.sin(a)]);}return o;}
const CAV={ext:(()=>{const c=6,r=6.9,yt=3.1,xi=Math.sqrt(r*r-(c-yt)**2),ang=Math.atan2(c-yt,xi)*180/Math.PI;// angle below horizontal
  // top circle centre (0,c): from point (-xi,yt) [angle 180+ang] going over the top to (xi,yt) [angle -ang]
  return [[-16,yt]].concat(arcPts(0,c,r,180+ang,-ang,40),[[16,yt],[16,-yt]],arcPts(0,-c,r,ang,-180-ang,40),[[-16,-yt]]);})(),
 int:(()=>{const r=9.2,yt=3.1,xi=Math.sqrt(r*r-yt*yt),ang=Math.asin(yt/r)*180/Math.PI;return [[-16,yt]].concat(arcPts(0,0,r,180-ang,ang,40),[[16,yt],[16,-yt]],arcPts(0,0,r,-ang,-180+ang,40),[[-16,-yt]]);})()};
const svg=$('rig');
const cavPath=t=>path3(Y0(CAV[t]))+'Z';
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<clipPath id="cvext"><path d="${cavPath('ext')}"/></clipPath><clipPath id="cvint"><path d="${cavPath('int')}"/></clipPath></defs>`;
st+=polyS([[-26,-14,-18],[26,-14,-18],[26,8,-18],[-26,8,-18]],`fill="currentColor" opacity=".04"`);
st+=part(1,boxS(-10,10,-9,0,-14.5,14.5,[C.steelL,C.steel,'#B9C1C9'])+boxS(-11,11,-9.5,0,-17,-14.5,[C.steelL,C.steel,'#B9C1C9']));
st+=part(4,poly(sc(xH(-22,-13.2,3.6)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-13.2,-10,5.4)),`fill="${C.steelL}" ${ES}`));
st+=part(5,poly(sc(xH(13.2,22,3.6)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(10,13.2,5.4)),`fill="${C.steelL}" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={ty:'ext',vi:50,run:false,rpm:0,th:0,P:0,Q:0,Qth:0,slip:0,rel:0,bhp:0,trip:false,ovT:0,t:0,dirty:true,starve:1,peak:0,heat:0};
const ext=()=>S.ty==='ext';
const PARTS=[
{n:1,name:'Housing',c:'#A3ADB7',a:()=>[-10,0,12],does:'Close-fitting body around the gears; the tooth tips run within thousandths of an inch of it.',fails:'Scored by solids; the bore wears oval on the inlet side.',tip:'Scoring on the inlet side of the bore often means starvation or debris.',spec:'Cast iron, ductile iron, stainless.'},
{n:2,name:()=>ext()?'Drive gear':'Ring gear (rotor)',c:ext()?STL:BRZ,a:()=>ext()?[4.5,0,-11]:[6.4,0,-6.4],does:()=>ext()?'Keyed to the drive shaft; drives the idler through the mesh.':'Outer gear with internal teeth, driven by the shaft.',fails:'Tooth wear, scoring.',tip:'Gears and bore wear together: measure tip and end clearance.',spec:'Hardened steel.'},
{n:3,name:()=>ext()?'Idler gear':'Idler (pinion)',c:STL,a:()=>ext()?[4.5,0,11]:[3.2,0,-3.6],does:()=>ext()?'Driven gear on its own shaft; together the gears carry liquid round the outside.':'Smaller gear on a fixed pin, offset inside the ring gear.',fails:'Bushing wear lets it move and rub.',tip:'Idler bushings wear first.',spec:'Steel or iron.'},
{n:4,name:'Inlet port',c:'#A3ADB7',a:()=>[-16,0,4],does:'Liquid enters where the teeth come out of mesh.',fails:'Too small: starvation and cavitation on viscous liquids.',tip:'Suction line at least as big as the port; shorter is better.',spec:'—'},
{n:5,name:'Outlet port',c:'#A3ADB7',a:()=>[16,0,4],does:'Liquid is squeezed out where the teeth go back into mesh.',fails:'Blocked: pressure climbs until the relief valve lifts.',tip:'Rotation decides which port is the outlet.',spec:'—'},
{n:6,name:'Shafts and bushings',c:BRZ,a:()=>ext()?[0.9,0,-6]:[0.9,0,0],does:'Plain sleeve bushings lubricated by the pumped liquid.',fails:'Seize when run dry or on thin, dirty liquid.',tip:'Carbon or bronze bushings suit different liquids.',spec:'Bronze, carbon, carbide.'},
{n:7,name:'Wear plate (side clearance)',c:'#5B6670',a:()=>ext()?[-6.5,-4,-4]:[-7.6,-4,0],does:'Back wall the gear faces run against; end clearance here is the main slip path.',fails:'Wears and lets liquid slip back.',tip:'Some pumps restore end clearance with shims.',spec:'0.002–0.005 in typical.'},
{n:8,name:'Relief valve and return',c:'#2F9E5B',a:()=>[0,0,21],does:'Spring-loaded valve that returns flow to the suction when pressure reaches its setting.',fails:'Stuck shut: no protection. Set low or leaking: lost flow.',tip:'No isolation valve between pump and relief valve, ever.',spec:'Set 10–25% above working pressure.'},
{n:9,name:'Discharge gauge',c:'#F4F1EA',a:()=>[18,0,8],does:'Shows discharge pressure.',fails:'Pulsation wrecks gauges; use a snubber.',tip:'—',spec:'0–400 psi.'},
{n:10,name:'Suction gauge',c:'#F4F1EA',a:()=>[-18,0,8],does:'Compound gauge: shows vacuum when the pump is starving.',fails:'—',tip:'High vacuum on a viscous liquid means slow down.',spec:'30 inHg–30 psi.'},
{n:11,name:'Flow path',c:'#D9A441',a:()=>ext()?[0,0,13]:[0,0,8.4],does:'Round the outside of the gears in the tooth spaces, never through the middle.',fails:'—',tip:'A centrifugal pump flings liquid; a gear pump carries it.',spec:'—'},
{n:12,name:'Crescent',c:'#A3ADB7',show:()=>!ext(),a:()=>[0,0,5.4],does:'Fixed crescent-shaped spacer that separates the inlet and outlet between ring gear and pinion.',fails:'Worn crescent tips increase slip.',tip:'Internal gear pumps run slower and handle thick liquids gently.',spec:'Part of the head casting.'}
];
const leg=$('legend');const nm=p=>tx(p.name);const tx=v=>typeof v==='function'?v():v;let sel=1;
const drawLegend=()=>{leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}${p.show?' (internal)':''}</span><span class="sw" style="background:${tx(p.c)};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');};
drawLegend();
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
const setSeg=(attr,v)=>document.querySelectorAll(`[data-${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o.dataset[attr]===String(v)?'true':'false'));
function setTy(v){S.ty=v;setSeg('ty',v);S.dirty=true;drawLegend();showDetail();}
function select(n,dim=true){sel=n;const p=PARTS[n-1];if(dim&&p.show&&!p.show())setTy('int');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-ty]').forEach(b=>b.addEventListener('click',()=>setTy(b.dataset.ty)));
document.querySelectorAll('[data-vi]').forEach(b=>b.addEventListener('click',()=>{S.vi=+b.dataset.vi;setSeg('vi',S.vi);}));
$('bRun').addEventListener('click',()=>{S.run=!S.run;if(S.run){S.trip=false;S.peak=0;}$('bRun').textContent=S.run?'Stop pump':'Start pump';});

// ---------- model ----------
const DISP=0.04,PST=20,MOT=15;
const cfg=()=>({rpm:+$('rpm').value,dv:+$('dv').value/100,rs:+$('rs').value,wear:$('wear').checked,rstk:$('rstk').checked,dry:$('dry').checked,airx:$('airx').checked,rev:$('rev').checked});
const vmax=v=>v<=50?1800:v<=500?1150:400;
const slipK=c=>0.15*(c.wear?4:1)*(ext()?1:0.8);
const slipQ=(P,c)=>Math.max(0,P)*slipK(c)/Math.pow(S.vi,0.7);
const relQ=(P,c,qth)=>c.rstk?0:Math.max(0,Math.min(1,(P-c.rs)/(0.12*c.rs)))*qth*1.2;
const sysQ=(P,c)=>{if(c.dv<0.02||P<=PST)return 0;const kl=0.02*Math.sqrt(S.vi),kv=0.012/(c.dv*c.dv);// P=PST+kl Q+kv Q^2
  return (-kl+Math.sqrt(kl*kl+4*kv*(P-PST)))/(2*kv);};
function step(dt,c){S.t+=dt;
  const target=S.run&&!S.trip?c.rpm:0;S.rpm+=Math.max(-dt*2400,Math.min(dt*2400,target-S.rpm));
  const vm=vmax(S.vi);S.starve=S.rpm>vm?Math.pow(vm/S.rpm,0.8):1;
  let qth=DISP*S.rpm*S.starve*(c.airx?0.85+0.06*Math.sin(S.t*11):1);if(c.dry)qth=0;S.Qth=qth;
  if(c.rev){// pumping from the discharge line back to the suction tank
    S.P+=(Math.max(0,PST*0.2)-S.P)*Math.min(1,dt*3);S.Q=-Math.max(0,qth-slipQ(5,c));S.slip=slipQ(5,c);S.rel=0;}
  else{const net=P=>qth-slipQ(P,c)-relQ(P,c,qth)-sysQ(P,c);
    let lo=0,hi=3000;if(net(hi)>0){S.Peq=hi;}else{for(let i=0;i<50;i++){const m=(lo+hi)/2;if(net(m)>0)lo=m;else hi=m;}S.Peq=(lo+hi)/2;}
    if(S.Peq>S.P+30)S.P+=Math.min(S.Peq-S.P,220*dt);else S.P+=(S.Peq-S.P)*Math.min(1,dt*6);
    if(qth<0.5&&S.Peq<PST)S.P+=(0-S.P)*Math.min(1,dt*2);
    S.slip=slipQ(S.P,c);S.rel=relQ(S.P,c,qth);S.Q=Math.max(0,qth-S.slip-S.rel);}
  S.peak=Math.max(S.peak,S.P);
  const fr=0.35*(S.rpm/1750)*Math.pow(S.vi,0.22);S.bhp=S.rpm>10?(S.Qth*Math.abs(S.P))/(1714*0.88)+fr:0;
  if(S.bhp>MOT*1.15&&S.run){S.ovT+=dt;if(S.ovT>0.8){S.trip=true;S.run=false;$('bRun').textContent='Start pump';}}else S.ovT=Math.max(0,S.ovT-dt);
  if(c.dry&&S.rpm>50)S.heat=Math.min(1,S.heat+dt*0.08);else S.heat=Math.max(0,S.heat-dt*0.02);
  if(!RM){const dir=c.rev?-1:1;S.th+=dir*S.rpm/60*360*dt*0.12;}}
function chart(c){const x0=56,x1=470,PM=400,X=p=>x0+Math.min(p,PM)/PM*(x1-x0);
  const y0=14,y1=196,QM=90,Y=q=>y1-Math.max(0,Math.min(q,QM))/QM*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let p=0;p<=PM;p+=100)g+=`<line x1="${X(p)}" y1="${y0}" x2="${X(p)}" y2="${y1}" stroke="currentColor" opacity=".07"/><text x="${X(p)}" y="${y1+12}" text-anchor="middle">${p}</text>`;
  for(let q=0;q<=QM;q+=30)g+=`<text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q}</text>`;
  g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end">gpm</text><text x="${x1}" y="${y1+26}" text-anchor="end" opacity=".7">discharge pressure, psi</text>`;
  const qth=DISP*c.rpm*(S.rpm>vmax(S.vi)?Math.pow(vmax(S.vi)/c.rpm,0.8):1)*(c.dry?0:1);
  const L=(f,col,w,da)=>{let d='';for(let p=0;p<=PM;p+=4){const v=f(p);d+=(p?'L':'M')+X(p).toFixed(1)+','+Y(v).toFixed(1);}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;};
  g+=L(p=>Math.max(0,qth-slipQ(p,c)-relQ(p,c,qth)),'#C9A227',2.6);
  g+=L(p=>sysQ(p,c),'#3E86C9',2.2);
  g+=L(p=>{const q0=qth*1.1,h0=180;return p>=h0?0:q0*Math.sqrt(1-p/h0);},'#7E8893',1.3,'4 3');
  if(!c.rstk)g+=`<line x1="${X(c.rs)}" y1="${y0}" x2="${X(c.rs)}" y2="${y1}" stroke="#2F9E5B" stroke-dasharray="3 3"/><text x="${X(c.rs)+3}" y="${y0+10}" fill="#2F9E5B">relief set</text>`;
  g+=`<line x1="${X(300)}" y1="${y0}" x2="${X(300)}" y2="${y1}" stroke="#B4235A" stroke-dasharray="2 3"/><text x="${X(300)+3}" y="${y0+22}" fill="#B4235A">pump rating</text>`;
  g+=`<circle cx="${X(Math.max(0,S.P))}" cy="${Y(Math.max(0,S.Q))}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/>`;
  g+=`<text x="${x1+6}" y="40" fill="#C9A227">gear pump</text><text x="${x1+6}" y="52" fill="#3E86C9">system</text><text x="${x1+6}" y="64" fill="#7E8893">centrifugal</text><text x="${x1+6}" y="74" fill="#7E8893">(compare)</text>`;
  g+='</g>';$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<4;k++)step(dt/4,c);draw(c);if(S.dirty){S.dirty=false;callouts();}
  if(ts-chT>200){chT=ts;chart(c);}if(ts-uiT>250){uiT=ts;ui(c);}requestAnimationFrame(frame);}
// ---------- drawing ----------
function gearPts(cx,cz,N,rr,rt,a0,inner){const p=2*Math.PI/N,o=[];for(let k=0;k<N;k++){const b=a0+k*p;
  const pr=inner?[[rt,0],[rr,0.22],[rr,0.5],[rt,0.72]]:[[rr,0],[rt,0.22],[rt,0.5],[rr,0.72]];
  for(const [r,f] of pr)o.push([cx+r*Math.cos(b+f*p),cz+r*Math.sin(b+f*p)]);}return o;}
function gauge(cx,cz,v,lo,hi,lab){let g=polyS(circY(cx,cz,2.6,30),`fill="#F4F1EA" stroke="#2a2f35" stroke-width=".6"`);
  for(let k=0;k<=10;k++){const a=(225-27*k)*D;g+=`<path d="${path3([[cx+2.0*Math.cos(a),0,cz+2.0*Math.sin(a)],[cx+2.35*Math.cos(a),0,cz+2.35*Math.sin(a)]])}" stroke="#2a2f35" stroke-width=".5"/>`;}
  const f=Math.max(0,Math.min(1,(v-lo)/(hi-lo))),a=(225-270*f)*D;g+=`<path d="${path3([[cx,0,cz],[cx+2.0*Math.cos(a),0,cz+2.0*Math.sin(a)]])}" stroke="#B4235A" stroke-width="1"/>`+tYp(cx,0.05,cz-1.7,lab,1.1,'#2a2f35');return g;}
function draw(c){
  const t=ext()?'ext':'int',Pin=c.dry?-2:-0.2-(S.starve<1?8*(1-S.starve):0)-(S.rpm>10?0.4:0),Pout=S.P;
  const ci=c.dry?'#EEF1F4':pc(Pin),co=c.dry?'#EEF1F4':pc(Pout);let g='';
  // cut face of housing (outline minus cavity) and side plate
  const outer=[[-10,-14.5],[10,-14.5],[10,14.5],[-10,14.5]];
  g+=part(1,`<path d="${path3(Y0(outer))}Z ${cavPath(t)}" fill="#BCC3CA" fill-rule="evenodd" ${ES}/><path d="${path3(Y0(outer))}Z ${cavPath(t)}" fill="url(#hatch)" fill-rule="evenodd"/>`);
  g+=part(1,cutY(-11,11,-17,-14.5));
  // cavity: back wall + fluid halves
  g+=part(7,`<path d="${cavPath(t)}" fill="#5B6670"/>`);
  const inLeft=c.rev?co:ci,inRight=c.rev?ci:co;
  g+=part(11,`<g clip-path="url(#cv${t})">${rY(-16,0,-15,15,`fill="${inLeft}" opacity=".85"`)}${rY(0,16,-15,15,`fill="${inRight}" opacity=".85"`)}</g>`);
  // pipes (cut)
  g+=part(4,cutY(-22,-13.2,3.1,3.6)+cutY(-22,-13.2,-3.6,-3.1)+cutY(-13.2,-10,3.1,5.4)+cutY(-13.2,-10,-5.4,-3.1)+rY(-22,-16,-3.1,3.1,`fill="${inLeft}"`));
  g+=part(5,cutY(13.2,22,3.1,3.6)+cutY(13.2,22,-3.6,-3.1)+cutY(10,13.2,3.1,5.4)+cutY(10,13.2,-5.4,-3.1)+rY(16,22,-3.1,3.1,`fill="${inRight}"`));
  // gears
  const th=deg(S.th);
  if(ext()){const N=12,p=2*Math.PI/N,rr=5.0,rt=6.75;
    const dg=gearPts(0,-6,N,rr,rt,th,false),ig=gearPts(0,6,N,rr,rt,-th+Math.PI+p*0.5-0.5*p*0.94,false);
    g+=part(2,polyS(Y0(dg),`fill="${C.steelL}" ${ES}`)+polyS(Y0(circY(0,-6,1.6,18).map(q=>[q[0],q[2]])),`fill="${BRZ}" ${ES}`));
    g+=part(3,polyS(Y0(ig),`fill="#C3CAD1" ${ES}`)+polyS(Y0(circY(0,6,1.6,18).map(q=>[q[0],q[2]])),`fill="${BRZ}" ${ES}`));
    g+=part(6,polyS(Y0(circY(0,-6,0.9,14).map(q=>[q[0],q[2]])),`fill="${STL}" ${ES}`)+`<path d="${path3([[0,0,-6],[0.9*Math.cos(th),0,-6+0.9*Math.sin(th)]])}" stroke="#2a2f35" stroke-width=".8"/>`+polyS(Y0(circY(0,6,0.9,14).map(q=>[q[0],q[2]])),`fill="${STL}" ${ES}`));
    // carried pockets
    if(!c.dry&&S.rpm>10){let f='';for(const [cz,sg,off] of [[-6,1,th],[6,-1,-th+Math.PI+p*0.5-0.5*p*0.94]]){for(let k=0;k<N;k++){const a=off+(k+0.86)*p;const zz=cz+6.1*Math.sin(a),xx=6.1*Math.cos(a);if(Math.abs(xx)<3.6||(sg>0?zz>-6.5:zz<6.5))continue;const q=P(xx*G,0,zz*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(0.5*G)}" fill="${pc((xx+6)/12*Pout+Pin)}" stroke="#fff" stroke-width=".5" opacity=".9"/>`;}}g+=part(11,f);}
  }else{const Nr=14,Np=10,pz=-1.9;
    const ra=-th*Np/Nr,rg=gearPts(0,0,Nr,8.2,6.9,ra,true);
    // ring gear: annulus outer circle with internal teeth
    const outerR=circY(0,0,8.95,48).map(q=>[q[0],q[2]]);
    g+=part(2,`<path d="${path3(Y0(outerR))}Z ${path3(Y0(rg))}Z" fill="${BRZ}" fill-rule="evenodd" ${ES}/>`);
    const pg=gearPts(0,pz,Np,4.6,5.9,-th,false);
    g+=part(3,polyS(Y0(pg),`fill="${C.steelL}" ${ES}`));
    g+=part(6,polyS(Y0(circY(0,pz,1.3,16).map(q=>[q[0],q[2]])),`fill="${STL}" ${ES}`));
    const cres=arcPts(0,0,6.75,28,152,24).concat(arcPts(0,pz,6.05,140,40,24));
    g+=part(12,polyS(Y0(cres),`fill="#A3ADB7" ${ES}`)+polyS(Y0(cres),`fill="url(#hatch)"`));
    if(!c.dry&&S.rpm>10){let f='';for(let k=0;k<Nr;k++){const a=ra+(k+0.5)*2*Math.PI/Nr,xx=7.7*Math.cos(a),zz=7.7*Math.sin(a);if(zz<2.2||Math.abs(xx)>6.2)continue;const q=P(xx*G,0,zz*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(0.42*G)}" fill="${pc((xx+7)/14*Pout+Pin)}" stroke="#fff" stroke-width=".5"/>`;}
      for(let k=0;k<Np;k++){const a=-th+(k+0.5)*2*Math.PI/Np,xx=5.3*Math.cos(a),zz=pz+5.3*Math.sin(a);if(zz<1.2||Math.abs(xx)>5)continue;const q=P(xx*G,0,zz*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(0.42*G)}" fill="${pc((xx+7)/14*Pout+Pin)}" stroke="#fff" stroke-width=".5"/>`;}g+=part(11,f);}
  }
  // relief loop above
  const rOpen=S.rel>0.3,rc=rOpen?co:'#E3E7EB';
  const lp=[[19,0,3.6],[19,0,19],[2,0,19]],lr=[[-2,0,19],[-19,0,19],[-19,0,3.6]];
  const pipeL=(pts,col,flow)=>{const d=path3(pts);let s=`<path d="${d}" fill="none" stroke="#3A4148" stroke-width="3.6" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linejoin="round"/>`;if(flow)s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width=".9" stroke-dasharray="1 4" stroke-dashoffset="${(-S.t*12).toFixed(1)}"/>`;return s;};
  let rv=pipeL(lp,co,false)+pipeL(lr,rc,rOpen);
  rv+=polyS(Y0([[-2,17.6],[2,20.4],[2,17.6],[-2,20.4]]),`fill="${c.rstk?'#D64545':rOpen?'#E0B03A':'#2F9E5B'}" stroke="#2a2f35" stroke-width=".5"`)+rY(-0.8,0.8,20.4,25,`fill="${C.steelL}" ${ES}`);
  {const pts=[];const L=4.2*(1-0.25*Math.min(1,S.rel/10));for(let k=0;k<=8;k++)pts.push([k%2?0.55:-0.55,0,20.6+L*k/8]);rv+=`<path d="${path3(pts)}" fill="none" stroke="#E07B39" stroke-width=".9"/>`;}
  rv+=tYp(0,0.05,25.6,c.rstk?'STUCK':'RV '+c.rs,1.4,'currentColor');
  g+=part(8,rv);
  // gauges
  g+=part(10,rY(-18.3,-17.7,3.6,6.2,`fill="${STL}" ${ES}`)+gauge(-18,8.6,Pin,-15,30,'PSI'));
  g+=part(9,rY(17.7,18.3,3.6,6.2,`fill="${STL}" ${ES}`)+gauge(18,8.6,Pout,0,400,'PSI'));
  // arrows and labels
  g+=tYp(-19,0.05,-6,c.rev?'OUT ←':'IN →',2,'currentColor')+tYp(19,0.05,-6,c.rev?'← IN':'→ OUT',2,'currentColor');
  if(S.starve<1&&S.rpm>10&&!RM){let b='';for(let k=0;k<10;k++){const u=(S.t*1.3+k*0.37)%1,xx=-3-u*4,zz=(k%2?1:-1)*(1+u*6);const q=P(xx*G,0,zz*G);b+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(0.25*G)}" fill="#fff" stroke="#9AA3AC" stroke-width=".3"/>`;}g+=b;}
  if(S.heat>0.2)g+=tYp(-8,0.1,-16,'HOT '+Math.round(70+S.heat*250)+'°F',2.2,'#B4235A','start');
  if(S.P>300&&!c.rev)g+=tYp(10,0.1,-16,'OVERPRESSURE',2.2,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(c){
  $('rpmV').textContent=c.rpm+' rpm';$('dvV').textContent=Math.round(c.dv*100)+'% open';$('rsV').textContent=c.rs+' psi';
  $('roQ').textContent=(c.rev?S.Q:Math.max(0,S.Q)).toFixed(1)+' · '+S.slip.toFixed(1)+' · '+S.rel.toFixed(1)+' gpm';
  $('roP').textContent=S.P.toFixed(0)+' psi'+(S.peak>300&&S.peak>S.P+20?` (peak ${S.peak.toFixed(0)})`:'');
  const ve=S.Qth>0.5?Math.max(0,(S.Qth-S.slip)/(DISP*S.rpm))*100:0;
  $('roW').textContent=S.bhp.toFixed(1)+' hp · '+ve.toFixed(0)+'%';
  $('roL').textContent=vmax(S.vi)+' rpm';
  const n=[];let cls='ok';
  if(S.trip){cls='warn';n.push(`Motor tripped on overload at ${S.peak.toFixed(0)} psi.`+(c.rstk?' With the relief valve stuck shut and the discharge restricted, the pump kept pushing until the motor gave up; the pump and piping were taken well past their 300 psi rating.':''));}
  else if(!S.run&&S.rpm<5)n.push('Stopped. Press Start pump.');
  else{
    if(c.dry){cls='warn';n.push('Running dry: no liquid, so no flow and no lubrication for the bushings and gear faces. Heat builds fast; gear pumps seize in minutes this way.');}
    if(c.rev){cls='warn';n.push('Running backwards: the ports swap, so it pulls from the discharge line and pushes back into the suction tank. An external relief valve on the original discharge can\'t protect the new one.');}
    if(S.P>300&&!c.rev){cls='warn';n.push(`Discharge at ${S.P.toFixed(0)} psi, over the pump's 300 psi rating.`+(c.rstk?' The relief valve is stuck shut, so nothing limits the pressure.':' The relief setting is too high for this pump.'));}
    if(S.rel>0.5&&!c.rstk){cls='warn';n.push(`Relief valve lifting at ${S.P.toFixed(0)} psi: ${S.rel.toFixed(1)} gpm going back to the suction. Energy is turned into heat.`+(c.dv<0.05?' The discharge is shut; this is what the relief is for, but not for long.':''));}
    if(S.starve<1){cls='warn';n.push(`Too fast for ${S.vi.toLocaleString()} cP: the liquid can't fill the tooth spaces, so the pump starves and cavitates. Slow to ${vmax(S.vi)} rpm or below.`);}
    if(S.vi<=1&&!c.dry){if(cls==='ok')cls='warn';n.push(`Water slips back through the clearances (volumetric efficiency ${ve.toFixed(0)}%) and gives no lubrication: gear pumps aren't a good choice for water.`);}
    if(c.wear&&!c.dry)n.push(`Worn clearances: slip is ${S.slip.toFixed(1)} gpm, four times normal.`);
    if(c.airx)n.push('Air in the suction: flow drops and pulses, noise rises.');
    if(!n.length)n.push(`Pumping ${S.Q.toFixed(1)} gpm at ${S.P.toFixed(0)} psi. Close the discharge valve and the flow barely changes: the pressure rises instead. That's positive displacement.`);}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
