const G=2.0,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const MZ=pts=>pts.map(p=>[p[0],-p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const rYm=(x0,x1,z0,z1,at)=>rY(x0,x1,z0,z1,at)+rY(x0,x1,-z1,-z0,at);
const cutYm=(x0,x1,z0,z1)=>cutY(x0,x1,z0,z1)+cutY(x0,x1,-z1,-z0);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vH2=(cx,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const circY=(cx,cz,r,n)=>arc(a=>[cx+r*Math.cos(a),0,cz+r*Math.sin(a)],0,360,n||24);
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>p<0?lerpC('#E8F1F9','#F7F3EA',Math.min(1,-p/10)):lerpC('#CFE1F2','#1F548F',Math.min(1,p/70));
const BRZ='#C9A227',BRD='#8F7518',STL='#7E8893',OIL='#D9A441',BLK='#2A2D30';
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
// baseplate
st+=boxS(-14,47,-10,5,-18,-16.4,['#B9C1C9','#7E8893','#A3ADB7']);
// back halves
st+=part(2,poly(sc(xH(-26,-14,4.2)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-14,-12.5,7)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-12.5,-4.4,4.8)),`fill="${C.steel}" ${ES}`));
st+=part(1,poly(sc(xH(-4.4,5.6,13.6)),`fill="${C.steel}" ${ES}`)+boxS(-2,3,-6,0,-16.4,-13,[C.steelL,C.steel,'#B9C1C9']));
st+=part(3,poly(sc(vH2(0.6,4.2,14,21)),`fill="${C.steel}" ${ES}`)+poly(sc(vH2(0.6,7,21,22.6)),`fill="${C.steelL}" ${ES}`)+poly(sc(vH2(0.6,4.1,22.6,30)),`fill="${C.steel}" ${ES}`));
st+=part(8,poly(sc(xH(5.6,11,5.8)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(11,12.6,6.4)),`fill="${C.steelL}" ${ES}`));
st+=part(12,poly(sc(xH(12.6,33,6.6)),`fill="${C.steel}" ${ES}`)+boxS(26,32,-6,0,-16.4,-6.6,[C.steelL,C.steel,'#B9C1C9']));
st+=part(13,poly(sc(xH(35,38,3.2)),`fill="${C.steelD}" ${ES}`)+poly(sc(xH(38.6,41.6,3.2)),`fill="${C.steelD}" ${ES}`));
st+=boxS(42,47,-8,6,-9,9,['#5D8CBF','#3D6A9A','#4E7DB0'])+boxS(43,47,-7,5,-16.4,-9,['#4E7DB0','#2F5A88','#3D6A9A']);
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={run:false,s:0,Q:0,H:0,Ps:0,Pd:0,bhp:0,npa:0,npr:0,cav:0,Tc:70,ph:0,pph:0,t:0,dirty:true,eta:0};
const PARTS=[
{n:1,name:'Casing (volute)',c:'#A3ADB7',a:()=>[-4.4,0,-12],does:'Spiral passage around the impeller that slows the liquid and turns its speed into pressure.',fails:'Erosion at the cutwater; cracking from freezing or dead-heading.',tip:'The cutwater (tongue) is where the volute starts: look there for erosion.',spec:'Ductile iron, CF8M stainless, alloy 20.'},
{n:2,name:'Suction nozzle',c:'#A3ADB7',a:()=>[-13,0,7],does:'Brings liquid straight into the impeller eye.',fails:'Air leaks at the flange gasket on suction lift.',tip:'Suction pipe at least as big as the nozzle, short and straight.',spec:'ASME B16.5 flange.'},
{n:3,name:'Discharge nozzle',c:'#A3ADB7',a:()=>[4.2,0,19],does:'Top-centreline outlet; self-venting.',fails:'Pipe strain from unsupported piping.',tip:'Fit the gauge and isolation valve here.',spec:'Usually one size smaller than suction.'},
{n:4,name:'Impeller',c:BRZ,a:()=>[1.2,0,8.4],does:'Rotating vanes that throw the liquid outward; its diameter and speed set the head.',fails:'Cavitation pitting at the vane inlets; erosion; clogging.',tip:'Impellers are trimmed (machined smaller) to match a duty.',spec:'Closed or open; 6 vanes typical.'},
{n:5,name:'Wear rings',c:BRD,a:()=>[-2.6,0,4.6],does:'Close clearance between impeller eye and casing that limits leakage back to the suction.',fails:'Wear opens the gap: head and efficiency drop.',tip:'Replace at about twice the original clearance.',spec:'0.010–0.020 in diametral clearance (new).'},
{n:6,name:'Casing cover',c:'#A3ADB7',a:()=>[5.6,0,-11],does:'Back wall of the casing; forms the seal chamber.',fails:'Gasket leaks.',tip:'Back pull-out: the rotating element comes out without disturbing the piping.',spec:'—'},
{n:7,name:'Mechanical seal',c:BLK,a:()=>[9.6,0,3.4],does:'A spring-loaded rotating face runs against a stationary seat on a thin liquid film, sealing the shaft.',fails:'Faces burn if run dry; leaks if misaligned.',tip:'Page 06 covers seals and flush plans in detail.',spec:'Carbon vs silicon carbide faces.'},
{n:8,name:'Seal gland and flush',c:'#A3ADB7',a:()=>[11.8,0,9.2],does:'Holds the stationary seat; the flush line feeds clean liquid to the faces (here from the discharge: Plan 11).',fails:'Blocked flush: faces overheat.',tip:'Check the flush line with a thermometer, not your hand: it can be hot enough to burn. A change from its normal temperature can mean the orifice is plugged.',spec:'API 682 piping plans.'},
{n:9,name:'Shaft and sleeve',c:STL,a:()=>[20,0,-2],does:'Carries the impeller and transmits torque; the sleeve protects it under the seal.',fails:'Fretting under the sleeve; bent shaft.',tip:'Check run-out with a dial indicator at the seal: under 0.002 in.',spec:'Stainless; hook sleeve.'},
{n:10,name:'Inboard bearing',c:STL,a:()=>[16.2,0,4.2],does:'Radial ball bearing nearest the impeller; takes most of the radial load.',fails:'Fails early when run far from BEP (radial load) or with water in the oil.',tip:'Bearing temperature up to about 180 °F is normal for oil-lubricated frames.',spec:'Deep-groove ball bearing.'},
{n:11,name:'Thrust bearings',c:STL,a:()=>[30.2,0,4.2],does:'Back-to-back angular contact pair that takes the axial thrust towards the suction.',fails:'Overloaded by worn wear rings or blocked balance holes.',tip:'Mounted as a matched pair; don\'t mix them.',spec:'7300-series pair.'},
{n:12,name:'Bearing frame and oil',c:OIL,a:()=>[24,0,-4.6],does:'Holds the bearings in an oil bath; level shown in a sight glass or constant-level oiler.',fails:'Water contamination; level too low or too high (churning heat).',tip:'Oil level to the centre of the bottom ball.',spec:'ISO VG 68 turbine oil.'},
{n:13,name:'Coupling',c:'#5B6670',a:()=>[38.3,0,3.4],does:'Connects pump and motor shafts and absorbs small misalignment.',fails:'Insert wears; misalignment destroys bearings and seals.',tip:'Align hot if the pump runs hot (page 09).',spec:'Jaw, spacer or disc type.'},
{n:14,name:'Flow path',c:'#3E86C9',a:()=>[-18,0,-2],does:'Suction → eye → impeller → volute → discharge.',fails:'—',tip:'Gauges on both sides give the pump\'s differential head.',spec:'—'}
];
const leg=$('legend');
const nm=p=>p.name;const tx=v=>typeof v==='function'?v():v;
let sel=1;
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-76,R:104};let co='';const top=-64,bot=64;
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
$('bRun').addEventListener('click',()=>{S.run=!S.run;$('bRun').textContent=S.run?'Stop pump':'Start pump';});

// ---------- model ----------
const QB=300,H0=125,A0=(125-100)/(QB*QB),HS=40,KP=5e-4,KV0=1.67e-4,KS=2.5e-5;
const VPT=[[60,0.59],[80,1.17],[100,2.2],[120,3.9],[140,6.8],[160,11],[180,17.5],[200,27.1],[212,33.9]];
const hvp=T=>{for(let i=1;i<VPT.length;i++)if(T<=VPT[i][0]){const f=(T-VPT[i-1][0])/(VPT[i][0]-VPT[i-1][0]);return VPT[i-1][1]+(VPT[i][1]-VPT[i-1][1])*f;}return 33.9;};
const cfg=()=>({spd:+$('spd').value/100,dv:+$('dv').value/100,zs:+$('zs').value,tw:+$('tw').value,wr:$('wr').checked,rot:$('rot').checked,air:$('air').checked,clog:$('clog').checked,str:$('str').checked});
function pumpPar(c){let h0=H0,a=A0,pw=1;if(c.wr){h0*=0.9;pw*=1.12;}if(c.rot){h0*=0.55;a*=1.3;pw*=1.3;}if(c.clog){h0*=0.92;a*=2.4;pw*=1.1;}if(c.air){h0*=0.74;pw*=0.85;}return {h0,a,pw};}
const ks=c=>KS*(c.str?16:1);
const kv=c=>c.dv<0.02?1e9:KV0/(c.dv*c.dv);
const npr=(Q,s)=>s*s*(5+8*Math.pow(Q/(Math.max(0.05,s)*QB),2));
const npa=(Q,c)=>33.9+c.zs-ks(c)*Q*Q-hvp(c.tw);
const hp=(Q,s,c,m)=>{const p=pumpPar(c);return s*s*p.h0*m-p.a*Q*Q;};
function solve(s,c){const p=pumpPar(c);let m=1,Q=0,cav=0;
  for(let it=0;it<14;it++){Q=Math.sqrt(Math.max(0,(s*s*p.h0*m-HS)/(p.a+KP+kv(c)+ks(c))));
    const r=npa(Q,c)/Math.max(0.1,npr(Q,s));cav=r<1?Math.min(1,(1-r)/0.6):0;m=0.5*m+0.5*(1-0.55*cav*cav-(cav>0.9?0.3:0));}
  return {Q,cav,m};}
function step(dt,c){S.t+=dt;
  const ts=S.run?c.spd:0;S.s+=Math.max(-dt*0.6,Math.min(dt*0.6,ts-S.s));
  const r=solve(S.s,c);let Qt=r.Q;
  if(c.air&&S.run)Qt*=1+0.06*Math.sin(S.t*7)+0.04*Math.sin(S.t*17);
  if(S.Tc>205&&Qt<5)Qt=0;
  S.Q+=(Qt-S.Q)*Math.min(1,dt/0.4);S.cav=S.run?r.cav:0;
  S.H=Math.max(0,hp(S.Q,S.s,c,r.m));
  const hs=c.zs-ks(c)*S.Q*S.Q;S.Ps=0.433*hs;S.Pd=S.Ps+0.433*S.H;
  const p=pumpPar(c);S.bhp=(4.4*Math.pow(S.s,3)+S.Q*S.H/3960*0.7)*p.pw;S.eta=S.bhp>0.05?S.Q*S.H/3960/S.bhp:0;
  S.npa=npa(S.Q,c);S.npr=npr(S.Q,S.s);
  if(S.run&&S.Q<4&&S.s>0.3){S.Tc+=(S.bhp*2545/60)/16.7*dt*10/60*6;}else S.Tc+=(c.tw-S.Tc)*Math.min(1,dt*(S.Q>4?2:0.05));
  if(!S.run&&S.Q<1)S.Tc+=(c.tw-S.Tc)*Math.min(1,dt*0.05);
  if(!RM){S.ph+=S.s*dt*6;S.pph=(S.pph+dt*S.Q/300*0.6)%1;}
}
function chart(c){const x0=56,x1=470,QM=480;const X=q=>x0+q/QM*(x1-x0);
  const t0=12,t1=170,HM=150,Y=h=>t1-Math.max(0,Math.min(h,HM))/HM*(t1-t0);
  const b0=196,b1=270,NM=45,YN=h=>b1-Math.max(0,Math.min(h,NM))/NM*(b1-b0);
  const s=Math.max(S.s,0.01),p=pumpPar(c);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let q=0;q<=QM;q+=100)g+=`<line x1="${X(q)}" y1="${t0}" x2="${X(q)}" y2="${b1}" stroke="currentColor" opacity=".07"/><text x="${X(q)}" y="${b1+12}" text-anchor="middle">${q}</text>`;
  for(let h=0;h<=HM;h+=50)g+=`<text x="${x0-4}" y="${Y(h)+3}" text-anchor="end">${h}</text>`;
  for(let h=0;h<=40;h+=20)g+=`<text x="${x0-4}" y="${YN(h)+3}" text-anchor="end">${h}</text>`;
  g+=`<text x="${x0-4}" y="${t0-2}" text-anchor="end">ft</text><text x="${x0}" y="${b0-6}" font-weight="600">NPSH (ft)</text><text x="${x1}" y="${b1+24}" text-anchor="end" opacity=".7">flow, gpm</text>`;
  const L=(f,lo,hi,col,w,da,yy)=>{let d='',started=false;for(let q=lo;q<=hi;q+=5){const v=f(q);if(v===null)continue;d+=(started?'L':'M')+X(q).toFixed(1)+','+yy(v).toFixed(1);started=true;}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;};
  if(s<0.99)g+=L(q=>{const h=H0-A0*q*q;return h>0?h:null;},0,QM,'#C9A227',1.2,'4 3',Y);
  g+=L(q=>{const h=s*s*p.h0-p.a*q*q;return h>0?h:null;},0,QM,'#C9A227',2.6,null,Y);
  g+=L(q=>{const h=HS+(KP+kv(c)+ks(c))*q*q;return h<=HM?h:null;},0,QM,'#3E86C9',2.2,null,Y);
  g+=`<circle cx="${X(QB*s)}" cy="${Y(100*s*s)}" r="4" fill="none" stroke="#2F7A4B" stroke-width="2"/><text x="${X(QB*s)+7}" y="${Y(100*s*s)-6}" fill="#2F7A4B">BEP</text>`;
  g+=`<rect x="${X(0.7*QB*s)}" y="${t0}" width="${X(1.2*QB*s)-X(0.7*QB*s)}" height="${t1-t0}" fill="#2F7A4B" opacity=".06"/>`;
  g+=L(q=>npr(q,s),0,QM,'#B4235A',2.2,null,YN)+L(q=>npa(q,c),0,QM,'#3E86C9',2.2,'5 3',YN);
  g+=`<text x="${x1+6}" y="40" fill="#C9A227">pump</text><text x="${x1+6}" y="52" fill="#3E86C9">system</text><text x="${x1+6}" y="${b0+14}" fill="#B4235A">NPSHr</text><text x="${x1+6}" y="${b0+26}" fill="#3E86C9">NPSHa</text>`;
  if(S.s>0.05){g+=`<circle cx="${X(S.Q)}" cy="${Y(S.H)}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/><circle cx="${X(S.Q)}" cy="${YN(S.npr)}" r="4" fill="#E0533A" stroke="#fff" stroke-width="1.2"/>`;}
  g+='</g>';$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,chT=0,coDone=false;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<4;k++)step(dt/4,c);
  draw(c);if(!coDone){coDone=true;callouts();}
  if(ts-chT>150){chT=ts;chart(c);}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function gauge(cx,cz,v,lo,hi,lab){let g=polyS(circY(cx,cz,3.2,30),`fill="#F4F1EA" stroke="#2a2f35" stroke-width=".6"`);
  for(let k=0;k<=10;k++){const a=(225-27*k)*D;g+=`<path d="${path3([[cx+2.5*Math.cos(a),0,cz+2.5*Math.sin(a)],[cx+2.9*Math.cos(a),0,cz+2.9*Math.sin(a)]])}" stroke="#2a2f35" stroke-width=".5"/>`;}
  const f=Math.max(0,Math.min(1,(v-lo)/(hi-lo))),a=(225-270*f)*D;
  g+=`<path d="${path3([[cx,0,cz],[cx+2.5*Math.cos(a),0,cz+2.5*Math.sin(a)]])}" stroke="#B4235A" stroke-width="1"/>`+tYp(cx,0.05,cz-2.1,lab,1.3,'#2a2f35');return g;}
function draw(c){
  const cA=pc(S.Ps),cD=pc(S.Pd),cM=pc((S.Ps+S.Pd)/2);let g='';
  // ---- casing and suction cut ----
  g+=part(2,cutYm(-12.5,-4.4,3.6,4.8)+cutYm(-14,-12.5,3.6,7));
  const CB=[[-4.4,-13],[-4.4,13.5],[-3.8,14.6],[-3.8,21],[-6.5,21],[-6.5,22.6],[7.5,22.6],[7.5,21],[4.8,21],[4.8,14.6],[5.6,13.6],[5.6,-13],[3,-13],[3,-16.4],[-2,-16.4],[-2,-13]];
  g+=part(1,cutS(Y0(CB)));
  // fluid: volute + nozzle (discharge), suction + eye
  g+=part(14,rY(-3,4,-11.6,14.6,`fill="${cD}"`)+rY(-2.6,3.6,14.6,22.6,`fill="${cD}"`)+rY(-26,-2.6,-3.6,3.6,`fill="${cA}"`));
  // discharge pipe section
  g+=part(3,cutY(-3.6,-2.6,22.6,30)+cutY(3.6,4.6,22.6,30)+rY(-2.6,3.6,22.6,30,`fill="${cD}"`));
  // suction pipe section
  g+=part(2,cutYm(-26,-14,3.6,4.2));
  // cover
  g+=part(6,cutYm(4,5.6,2.4,13.6));
  // impeller (top & mirrored)
  const front=[[-2.8,3.95],[-1.9,3.95],[-0.9,5.3],[0.3,7.2],[1.2,9.2],[1.8,9.2],[0.9,7],[-0.3,5],[-1.5,3.35],[-2.8,3.35]];
  const pass=[[-1.5,3.35],[-0.3,5],[0.9,7],[1.8,9.2],[2.9,9.2],[2.9,2.6],[-1.2,2.6]];
  const vo=(0.12+0.5*Math.max(0,Math.cos(S.ph*6))).toFixed(2);
  for(const m of [1,-1]){const F=pts=>pts.map(p=>[p[0],0,m*p[1]]);
    g+=part(14,polyS(F(pass),`fill="${cM}"`));
    g+=part(4,polyS(F(pass),`fill="${BRZ}" opacity="${vo}"`)+polyS(F(front),`fill="${BRZ}" ${ES}`)+polyS(F(front),`fill="url(#hatch)"`)+polyS(F([[2.9,2.6],[3.5,2.6],[3.5,9.2],[2.9,9.2]]),`fill="${BRZ}" ${ES}`)+polyS(F([[2.9,2.6],[3.5,2.6],[3.5,9.2],[2.9,9.2]]),`fill="url(#hatch)"`)+polyS(F([[-1.2,1.6],[3.5,1.6],[3.5,2.6],[-1.2,2.6]]),`fill="${BRZ}" ${ES}`));}
  g+=part(4,rY(-2.6,-1.2,-1.9,1.9,`fill="${C.steelD}" ${ES}`));
  // wear rings
  const gap=c.wr?0.55:0.1;g+=part(5,rYm(-3,-1.7,3.95+gap,4.9,`fill="${BRD}" ${ES}`));
  // shaft
  g+=part(9,rY(-1.2,13,-1.6,1.6,`fill="${STL}" ${ES}`)+rY(12.6,34,-2,2,`fill="${STL}" ${ES}`)+rY(34,38.2,-1.6,1.6,`fill="${STL}" ${ES}`)+rYm(4,13,1.6,2,`fill="#A3ADB7" ${ES}`));
  // seal chamber
  g+=part(8,cutYm(5.6,11,4.6,5.8)+rYm(5.6,11,2,4.6,`fill="${pc(S.Ps+0.3*(S.Pd-S.Ps))}"`));
  {let sl='';for(const m of [1,-1]){sl+=rY(6.6,7.4,m>0?2:-3.6,m>0?3.6:-2,`fill="${C.steelD}" ${ES}`);
      const pts=[];for(let k=0;k<=8;k++)pts.push([7.4+1.8*k/8,0,m*(2.8+(k%2?0.5:-0.5))]);sl+=`<path d="${path3(pts)}" fill="none" stroke="#3A4148" stroke-width=".7"/>`;
      sl+=rY(9.2,9.9,m>0?2.1:-3.4,m>0?3.4:-2.1,`fill="${BLK}" ${ES}`)+rY(9.9,10.8,m>0?2.1:-3.8,m>0?3.8:-2.1,`fill="#E9E4D8" ${ES}`);}
    g+=part(7,sl);}
  g+=part(8,cutYm(11,12.6,2.2,6.4)+rY(11.5,12.1,6.4,9.6,`fill="${STL}" ${ES}`)+`<path d="${path3([[11.8,0,9.6],[11.8,0,12],[6,0,16.5],[4.8,0,16.5]])}" fill="none" stroke="#3A4148" stroke-width="1.3"/>`);
  // bearing frame
  g+=part(12,rY(13.4,32.2,-5.6,5.6,`fill="#5B6670"`)+rY(13.4,32.2,-5.6,-3,`fill="${OIL}" opacity=".9"`)+cutYm(12.6,33,5.6,6.6)+cutYm(12.6,13.4,2,5.6)+cutYm(32.2,33,2,5.6)+cutYm(15,17.4,4.2,5.6)+cutYm(28,32.4,4.2,5.6));
  g+=part(9,rY(12.6,34,-2,2,`fill="${STL}" ${ES}`)+rY(12.6,34,-2,2,`fill="url(#hatch)" opacity=".5"`));
  const brg=(x0,x1,ang)=>{let b='';for(const m of [1,-1]){b+=rY(x0,x1,m>0?2:-2.6,m>0?2.6:-2,`fill="#A3ADB7" ${ES}`)+rY(x0,x1,m>0?3.6:-4.2,m>0?4.2:-3.6,`fill="#A3ADB7" ${ES}`);
      const cx=(x0+x1)/2;b+=polyS(circY(cx,m*3.1,0.65,14),`fill="#5B6670" ${ES}`);if(ang)b+=`<path d="${path3([[cx-ang*0.7,0,m*2.4],[cx+ang*0.7,0,m*3.8]])}" stroke="#2a2f35" stroke-width=".4"/>`;}return b;};
  g+=part(10,brg(15,17.4,0));g+=part(11,brg(28,30.2,1)+brg(30.2,32.4,-1));
  g+=part(12,rYm(12.6,13.4,2,2.6,`fill="${BLK}"`)+rYm(32.2,33,2,2.6,`fill="${BLK}"`));
  // coupling (cut + rotating marks on back half)
  g+=part(13,cutYm(35,38,1.6,3.2)+rY(38,38.6,-3,3,`fill="${BLK}" ${ES}`)+cutYm(38.6,41.6,1.6,3.2)+rY(38.6,42,-1.6,1.6,`fill="${STL}" ${ES}`));
  {let mk='';for(let k=0;k<3;k++){const a=S.ph+k*2.094;const sa=Math.sin(a);if(sa<0.1)continue;for(const [xa,xb] of [[35,38],[38.6,41.6]])mk+=`<path d="${path3([[xa,-3.2*sa,3.2*Math.cos(a)],[xb,-3.2*sa,3.2*Math.cos(a)]])}" stroke="#E9E4D8" stroke-width=".8"/>`;}g+=part(13,mk);}
  // particles
  if(S.Q>3){let f='';const pA=[[-25,1],[-3,1],[-0.4,4.6],[1.6,8.4],[2,11.5],[0.6,15],[0.6,29.5]],pB=[[-25,-1],[-3,-1],[-0.4,-4.6],[1.6,-8.4],[1,-10.6],[-2.4,-10.6]];
    const run=(path,n,off)=>{const L=[];let tot=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);L.push(l);tot+=l;}
      for(let k=0;k<n;k++){let u=(S.pph+off+k/n)%1,d=u*tot,i=0;while(i<L.length-1&&d>L[i]){d-=L[i];i++;}const r=d/L[i],a=path[i],b=path[i+1],j=(((k*37)%7)-3)*0.35;
        const x=a[0]+(b[0]-a[0])*r,z=a[1]+(b[1]-a[1])*r+(Math.abs(b[1]-a[1])<0.5?j:0);const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${c.air&&k%3===0?1.1:0.75}" fill="#fff" opacity="${c.air&&k%3===0?0.95:0.8}"/>`;}};
    const n=Math.round(8+S.Q/16);run(pA,n,0);run(pB,Math.round(n*0.6),0.37);g+=part(14,f);}
  // cavitation bubbles
  if(S.cav>0&&!RM){let b='';const n=Math.round(6+S.cav*22);for(let k=0;k<n;k++){const m=k%2?1:-1,u=((S.t*1.7+k*0.618)%1),x=-0.8+u*2.6,z=m*(3.8+u*3.2+0.6*Math.sin(k*3.1+S.t*9)),r=0.35*(1-u)+0.1;const q=P(x*G,0,z*G);b+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(r*G*1.6)}" fill="#fff" stroke="#9AA3AC" stroke-width=".3"/>`;}g+=b;}
  // gauges
  g+=part(2,rY(-20.4,-19.6,4.2,8.8,`fill="${STL}" ${ES}`)+gauge(-20,12,S.Ps,-15,30,'PSI'));
  g+=part(3,rY(4.6,8,26.6,27.4,`fill="${STL}" ${ES}`)+gauge(11.2,27,S.Pd,0,100,'PSI'));
  if(S.run&&S.Q<4&&S.s>0.3)g+=tYp(-3,0.1,-15,'HOT: '+S.Tc.toFixed(0)+'°F',2.4,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(c){
  $('spdV').textContent=Math.round(c.spd*1780)+' rpm ('+Math.round(c.spd*100)+'%)';$('dvV').textContent=Math.round(c.dv*100)+'% open';
  $('zsV').textContent=(c.zs>=0?'+':'')+c.zs+' ft'+(c.zs<0?' (suction lift)':' (flooded)');$('twV').textContent=c.tw+' °F';
  $('roQ').textContent=S.Q.toFixed(0)+' gpm · '+S.H.toFixed(0)+' ft';
  const pv=p=>p<0?(p*2.036).toFixed(1)+' inHg':p.toFixed(1)+' psig';
  $('roP').textContent=pv(S.Ps)+' · '+S.Pd.toFixed(0)+' psig';
  $('roW').textContent=S.bhp.toFixed(1)+' hp · '+(S.eta*100).toFixed(0)+'%';
  $('roN').textContent=S.npa.toFixed(1)+' · '+(S.s>0.05?S.npr.toFixed(1):'—')+' ft';
  const n=[];let cls='ok';const s=S.s,qr=S.Q/(QB*Math.max(s,0.01));
  if(!S.run&&S.s<0.02){n.push('Stopped. Press Start pump.');if(c.zs<0)n.push(`With a ${-c.zs} ft suction lift, a standard end-suction pump must be primed (filled) first and needs a foot valve; otherwise use a self-priming pump.`);}
  else{
    if(S.cav>0.02){cls='warn';n.push(`Cavitation: NPSH available ${S.npa.toFixed(1)} ft is below the ${S.npr.toFixed(1)} ft the pump needs, so the water boils in the impeller eye. Head is down and it sounds like pumping gravel.`+(c.str?' The plugged strainer is eating suction head.':'')+(c.tw>140?` Hot water: vapour pressure is ${hvp(c.tw).toFixed(1)} ft.`:'')+(c.zs<0?' The suction lift takes head away.':'')+(qr>1.15?' Running far right on the curve raises NPSHr.':''));}
    else if(S.npa<S.npr*1.2&&S.s>0.3){cls='warn';n.push(`Low NPSH margin: ${S.npa.toFixed(1)} ft available vs ${S.npr.toFixed(1)} required (aim for at least 1.2×).`);}
    if(S.run&&S.Q<4&&s>0.3&&c.dv>=0.02&&S.cav>0.5){cls='warn';n.push(`The pump has lost suction: so much vapour in the eye that flow has collapsed. The water left in the casing is heating (${S.Tc.toFixed(0)} °F). Stop it and fix the suction.`);}
    else if(S.run&&S.Q<4&&s>0.3){cls='warn';n.push(`Dead-headed: no flow, so all ${S.bhp.toFixed(1)} hp goes into heating the water in the casing (${S.Tc.toFixed(0)} °F and rising).`+(S.Tc>205?' It has flashed to steam: the pump is vapour-bound and the casing can rupture. Stop it now.':' Open the discharge valve or fit a minimum-flow bypass.'));}
    else if(S.run&&qr<0.35&&s>0.3){cls='warn';n.push(`Running at ${(qr*100).toFixed(0)}% of BEP flow: recirculation, high radial load and vibration. Keep above about 70% for long life.`);}
    else if(qr>1.25){cls='warn';n.push(`Running out on the curve at ${(qr*100).toFixed(0)}% of BEP flow: NPSHr climbs and the motor works harder.`);}
    if(S.bhp>15){cls='warn';n.push(`Motor overload: ${S.bhp.toFixed(1)} hp on a 15 hp motor.`);}
    if(c.rot){cls='warn';n.push('Running backwards (two motor leads swapped): a centrifugal pump still pumps, but only about half the head, with poor efficiency. Check the rotation arrow before coupling up.');}
    if(c.wr){cls='warn';n.push('Worn wear rings: discharge leaks back to the eye, so head drops about 10% and more power is wasted.');}
    if(c.air){cls='warn';n.push('Air leaking into the suction: head falls and wanders, flow surges, the pump gets noisy. Check suction flange gaskets, valve packing and vortexing in the tank.');}
    if(c.str){cls='warn';n.push(`Plugged suction strainer: the suction gauge has dropped to ${S.Ps<0?(S.Ps*2.036).toFixed(1)+' inHg':S.Ps.toFixed(1)+' psig'} and NPSH available is down to ${S.npa.toFixed(1)} ft. Clean it before it cavitates; a differential gauge across the strainer catches this early.`);}
    if(c.clog){cls='warn';n.push('Impeller partly clogged: head falls off steeply with flow, and vibration rises from unbalance.');}
    if(!n.length){if(S.s<c.spd-0.02)n.push('Ramping up to speed…');else n.push(`Running at ${S.Q.toFixed(0)} gpm and ${S.H.toFixed(0)} ft, ${(qr*100).toFixed(0)}% of BEP flow, ${(S.eta*100).toFixed(0)}% efficient. The operating point is where the pump curve crosses the system curve.`);}}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
