const G=1.3,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,12).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,12)));
const MX=pts=>pts.map(p=>[-p[0],p[1]]);
const BR=C.brass,BRD='#8F7518',BLK='#1B1D1F';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=t=>lerpC('#C8DCEF','#245E9E',t);
const LMAX=6,ZD=1.8;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=polyS([[-46,-26,-22],[46,-26,-22],[46,8,-22],[-46,8,-22]],`fill="currentColor" opacity=".035"`);
st+=part(2,poly(sc(xH(-42,-38,15)),`fill="${C.steel}" ${ES}`));
st+=part(1,poly(sc(xH(-38,38,10)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(19,-20,20)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(21,20,24)),`fill="${C.steelD}" ${ES}`));
st+=part(7,poly(sc(vHc(21,24.6,28)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(6,28,36)),`fill="${C.steel}" ${ES}`));
for(const a of [200,270,340]){const r=a*D;st+=part(8,poly(sc(vCyl(18*Math.cos(r),18*Math.sin(r),1.1,24.6,30)),`fill="#5B6670" ${ES}`)+poly(sc(vCyl(18*Math.cos(r),18*Math.sin(r),1.8,28,29.4)),`fill="${C.steelD}" ${ES}`));}
st+=part(2,poly(sc(xH(38,42,15)),`fill="${C.steel}" ${ES}`));
st+=part(12,poly(sc(vCyl(6,-8,1.6,-23,-19.5)),`fill="${C.steelD}" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={V:0,f:0,w:0,run:false,dk:'lift',sy:'high',t:0,hist:[],lastVr:null,lastP:null,slamT:-9,dirty:true,flut:0,ph:0};
const DK={lift:{vfull:5.1,tauO:0.08,acc:70,vmax:99,K:8,name:'lift disc'},piston:{vfull:5.5,tauO:0.6,acc:60,vmax:1.4,K:9,name:'piston'},spring:{vfull:7,tauO:0.06,acc:160,vmax:99,K:8,name:'spring-loaded disc'}};
const dk=c=>{const d=Object.assign({},DK[S.dk]);if(S.dk==='spring'&&c.brk){d.vfull=5.1;d.acc=70;}return d;};
const zd=()=>ZD+S.f*LMAX;
const PARTS=[
{n:1,name:'Body (globe pattern)',c:'#A3ADB7',a:()=>[14,0,-19],does:'Globe-pattern body that turns the flow up through a horizontal seat.',fails:'Erosion where the flow turns.',tip:'The arrow on the body must match the flow.',spec:'Forged or cast steel; Class 150–2500.'},
{n:2,name:'Flanged ends',c:'#A3ADB7',a:()=>[-42,0,13],does:'Connect to the pipe.',fails:'Gasket leaks.',tip:'Small lift checks are often socket-weld or threaded.',spec:'ASME B16.5 RF.'},
{n:3,name:'Bridge',c:'#BCC3CA',a:()=>[-12,0,7.5],does:'Cast wall that forces the flow under and up through the seat.',fails:'—',tip:'This wall is why a lift check has a higher pressure drop than a swing check.',spec:'—'},
{n:4,name:'Seat ring',c:'#8F7518',a:()=>[7,0,1.4],does:'Hard-faced ring the disc drops onto.',fails:'Hammered by chatter; cut by debris.',tip:'Lap disc and seat together.',spec:'Stellite or 13 Cr.'},
{n:5,name:'Disc / piston',c:'#C9A227',a:()=>[6.2,0,zd()+(S.dk==='piston'?5:1.2)],does:()=>S.dk==='piston'?'Piston-shaped disc that slides in a cylinder in the cover.':'Disc lifted straight up by forward flow and dropped back by gravity (and a spring, if fitted).',fails:'Sticks in a fouled guide; seat face hammered.',tip:'It should lift and drop freely by hand with the cover off.',spec:'Stainless or hard-faced steel.'},
{n:6,name:'Guide',c:'#C9A227',show:()=>S.dk!=='piston',a:()=>[3.2,0,zd()+13],does:'The disc stem slides in a bore in the cover so the disc lands square.',fails:'Scale or debris makes the disc stick open or part open.',tip:'Clean the guide and stem whenever the cover is off.',spec:'—'},
{n:7,name:'Cover',c:'#A3ADB7',a:()=>[-19,0,26.5],does:'Bolted cover carrying the guide (or the piston cylinder).',fails:'Gasket leaks.',tip:'It holds back the downstream line when the pump is off: depressurise first.',spec:'—'},
{n:8,name:'Cover gasket and studs',c:'#5B6670',a:()=>[0,-18,30],does:'Seal and clamp the cover.',fails:'Relax with heat cycles.',tip:'Cross-pattern tightening.',spec:'—'},
{n:9,name:'Spring',c:'#5B6670',show:()=>S.dk==='spring',a:()=>[-4.8,0,zd()+8],does:'Pushes the disc down so it closes before flow reverses, in any mounting position.',fails:'Breaks or weakens, so the valve slams or leaks.',tip:'A spring too strong for the flow makes the disc chatter.',spec:'Stainless or Inconel.'},
{n:10,name:'Dashpot and bleed',c:'#7FA9D6',show:()=>S.dk==='piston',a:()=>[0,0,zd()+9.4],does:'Fluid trapped above the piston can only escape through a small hole, so the piston moves slowly and smoothly.',fails:'Bleed hole blocked or enlarged: the piston sticks or slams.',tip:'Good on pulsating flow from reciprocating machines.',spec:'—'},
{n:11,name:'Flow path',c:'#3E86C9',a:()=>[30,0,-4],does:'Under the bridge, up through the seat, out over the bridge.',fails:'—',tip:'Velocity must exceed the minimum to hold the disc fully up.',spec:'K about 6–10 fully open.'},
{n:12,name:'Drain plug',c:'#7E8893',a:()=>[6,-8,-23],does:'Drains the body.',fails:'Seized.',tip:'Drain before opening the cover.',spec:'—'}
];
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
function setDk(v){document.querySelectorAll('[data-dk]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.dk===v?'true':'false'));S.dk=v;S.dirty=true;showDetail();}
function select(n,dim=true){sel=n;if(dim&&n===9&&S.dk!=='spring')setDk('spring');if(dim&&n===10&&S.dk!=='piston')setDk('piston');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-dk]').forEach(b=>b.addEventListener('click',()=>setDk(b.dataset.dk)));
document.querySelectorAll('[data-sy]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-sy]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.sy=b.dataset.sy;}));
$('start').addEventListener('click',()=>{S.run=true;});
$('trip').addEventListener('click',()=>{if(S.run){S.run=false;}});

// ---------- physics ----------
const GPMf=0.0884*448.8,JK=54;
const cfg=()=>({flow:+$('flow').value,foul:$('foul').checked,brk:$('brk').checked,vert:$('vert').checked});
const fMin=c=>c.vert?0.45:(c.foul&&S.stickArmed?S.stickAt:0);
function step(dt,c){const d=dk(c),Vt=12*c.flow/100,D2=S.sy==='high'?9:2.5,fm=fMin(c);
  if(c.foul&&S.f>0.3&&!S.stickArmed){S.stickArmed=true;S.stickAt=0.3;}if(!c.foul)S.stickArmed=false;
  if(S.run){S.V+=(Vt-S.V)*Math.min(1,dt/0.8);}
  else{if(S.f>0.002){S.V-=D2*dt;if(S.V<0)S.V=Math.max(fm>0?-5*fm/0.45:-12,S.V);}else S.V=0;}
  const eq=S.V>0?Math.min(1,Math.pow(S.V/d.vfull,2)):0;
  if(eq>=S.f){S.f+=(eq-S.f)*Math.min(1,dt/d.tauO);S.w=0;}
  else{S.w=Math.min(d.vmax,S.w+(d.acc+(S.V<0?40*(-S.V):0))*dt);S.f-=S.w*dt;if(S.V>0&&S.f<eq){S.f=eq;S.w=0;}
    if(S.f<=fm){if(fm>0){S.f=fm;S.w=0;}else{S.f=0;const vr=Math.max(0,-S.V);if(!S.run){S.lastVr=vr;S.lastP=JK*vr;if(vr>0.3)S.slamT=S.t;}S.w=0;S.V=0;}}}
  S.flut=(S.run&&S.V>0.5&&S.V<d.vfull*0.97&&S.dk!=='piston')?(1-S.V/d.vfull):0;
  S.t+=dt;
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.05){S.hist.push({t:S.t,V:S.V,f:S.f+(S.flut?Math.sin(S.t*26)*0.12*S.flut:0),sl:S.t-S.slamT<0.06?S.lastP:0});while(S.hist.length&&S.t-S.hist[0].t>12)S.hist.shift();}
}
function chart(){const x0=48,x1=520,y0=12,y1=180,ym=(y0+y1)/2;const tN=S.t,X=t=>x1-(tN-t)/12*(x1-x0),YV=v=>ym-v/12*(ym-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor"><line x1="${x0}" y1="${ym}" x2="${x1}" y2="${ym}" stroke="currentColor" opacity=".25"/>`;
  for(const v of [-12,-6,6,12])g+=`<line x1="${x0}" y1="${YV(v)}" x2="${x1}" y2="${YV(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${YV(v)+3}" text-anchor="end">${v}</text>`;
  g+=`<text x="${x0-4}" y="${ym+3}" text-anchor="end">0</text><text x="${x0}" y="${y0-2}" opacity=".7">ft/s</text><text x="${x1}" y="${y1+14}" text-anchor="end" opacity=".7">last 12 s →  now</text>`;
  let dv='',dt='';S.hist.forEach((h,i)=>{dv+=(i?'L':'M')+X(h.t).toFixed(1)+','+YV(h.V).toFixed(1);dt+=(i?'L':'M')+X(h.t).toFixed(1)+','+(y1-h.f*(y1-ym)).toFixed(1);});
  g+=`<path d="${dt}" fill="none" stroke="#C9A227" stroke-width="2"/><path d="${dv}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  for(const h of S.hist)if(h.sl>0){const hgt=Math.min(160,h.sl*0.6);g+=`<line x1="${X(h.t)}" y1="${ym}" x2="${X(h.t)}" y2="${ym-hgt}" stroke="#B4235A" stroke-width="3"/><text x="${X(h.t)+4}" y="${ym-hgt+8}" fill="#B4235A">${h.sl.toFixed(0)} psi</text>`;}
  g+=`<g transform="translate(${x0+10},${y1+4})"><line x1="0" y1="10" x2="14" y2="10" stroke="#3E86C9" stroke-width="2.4"/><text x="18" y="13">velocity (− = backflow)</text><line x1="170" y1="10" x2="184" y2="10" stroke="#C9A227" stroke-width="2"/><text x="188" y="13">disc lift (lower half)</text><line x1="340" y1="4" x2="340" y2="16" stroke="#B4235A" stroke-width="3"/><text x="346" y="13">surge</text></g>`;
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
  const f=Math.max(0,S.f+(S.flut&&!RM?Math.sin(S.t*26)*0.12*S.flut:0)),z0=ZD+f*LMAX,sl=S.t-S.slamT<0.35;
  const up=S.run?1:(S.V>0?0.6:0.08),dn=sl?1:0.85;
  let g='';
  const WIN=[[-42,7],[-7.5,7],[-7.5,0],[7.5,0],[7.5,-7.5],[16,-7.5],[16,-17],[-16,-17],[-16,-7],[-42,-7]];
  g+=part(11,rY(16,42,-7,7,`fill="${sl?'#C0506E':pc(dn)}"`)+rY(-16,16,-17,20,`fill="${sl?'#C0506E':pc(dn)}"`)+rY(-12,12,20,24.6,`fill="${sl?'#C0506E':pc(dn)}"`)+polyS(Y0(WIN),`fill="${pc(up)}"`));
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,Math.abs(S.V)*0.12))%1;
  let fp='';if(Math.abs(S.V)>0.3){const path=[[-42,0],[-20,-2],[-12,-10],[0,-8],[0,0.5],[0,z0+2],[10,8],[20,2],[42,0]],L=[];let tot=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);L.push(l);tot+=l;}
    for(let k=0;k<26;k++){let u=(S.ph+k/26)%1;if(S.V<0)u=1-u;let d=u*tot,i=0;while(i<L.length-1&&d>L[i]){d-=L[i];i++;}const p0=path[i],p1=path[i+1],t=d/L[i],jit=((k*29)%7-3)*0.8;let x=p0[0]+(p1[0]-p0[0])*t,z=p0[1]+(p1[1]-p0[1])*t;if(i===4)x+=jit*1.2;else z+=jit;if(i===4&&z>1.8&&z<z0)x=(x<0?-1:1)*(5.5+Math.abs(jit));const q=P(x*G,0,z*G);fp+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".9" fill="#fff" opacity=".85"/>`;}}
  g+=part(11,fp);
  // body cut
  const OUT=[[-42,-15],[-38,-15],[-38,-10],[-17,-10],[-19,-16],[-14,-20],[14,-20],[19,-16],[17,-10],[38,-10],[38,-15],[42,-15],[42,-7],[16,-7],[16,7],[42,7],[42,15],[38,15],[38,10],[18,10],[19,18],[21,20],[21,24],[12,24],[12,20],[16,20],[16,-17],[-16,-17],[-16,20],[-12,20],[-12,24],[-21,24],[-21,20],[-19,18],[-18,10],[-38,10],[-38,15],[-42,15],[-42,7],[-16,7],[-16,-7],[-42,-7]];
  g+=part(1,cutS(Y0([[-42,-15],[-38,-15],[-38,-10],[-17,-10],[-19,-16],[-14,-20],[14,-20],[19,-16],[17,-10],[38,-10],[38,-15],[42,-15],[42,-7],[16,-7],[16,-17],[-16,-17],[-16,-7],[-42,-7]]))+cutS(Y0([[-42,7],[-16,7],[-16,20],[-12,20],[-12,24],[-21,24],[-21,20],[-19,18],[-18,10],[-38,10],[-38,15],[-42,15]]))+cutS(Y0([[42,7],[16,7],[16,20],[12,20],[12,24],[21,24],[21,20],[19,18],[18,10],[38,10],[38,15],[42,15]])));
  g+=part(2,cutY(-42,-38,7,15)+cutY(-42,-38,-15,-7)+cutY(38,42,7,15)+cutY(38,42,-15,-7));
  const BL=[[-16,9],[-6,9],[-6,1],[-4.6,1],[-4.6,-1],[-9,-1],[-9,6],[-16,6]],BRp=[[16,-9],[6,-9],[6,-1],[4.6,-1],[4.6,1],[9,1],[9,-6],[16,-6]];
  g+=part(3,cutS(Y0(BL))+cutS(Y0(BRp)));
  g+=part(4,rY(-7,-4.6,1,1.8,`fill="${BRD}" ${ES}`)+rY(4.6,7,1,1.8,`fill="${BRD}" ${ES}`));
  g+=part(12,rY(5,7,-23,-20,`fill="${C.steelD}" ${ES}`));
  // cover cut (with guide / cylinder)
  const pist=S.dk==='piston';
  let cv=cutS(Y0([[-21,24.6],[21,24.6],[21,28],[6,28],[6,36],[3.2,36],[3.2,14],[4.6,14],[4.6,24.6],[-4.6,24.6],[-4.6,14],[-3.2,14],[-3.2,36],[-6,36],[-6,28],[-21,28]]));
  if(pist)cv=cutS(Y0([[-21,24.6],[21,24.6],[21,28],[6,28],[6,36],[3.2,36],[3.2,28],[-3.2,28],[-3.2,36],[-6,36],[-6,28],[-21,28]]))+cutS(Y0([[6.5,8],[7.8,8],[7.8,24.6],[6.5,24.6]]))+cutS(Y0([[-7.8,8],[-6.5,8],[-6.5,24.6],[-7.8,24.6]]))+cutY(-6.5,6.5,24.6,26)+`<path d="${path3([[0,0,24.6],[0,0,26]])}" stroke="#7FA9D6" stroke-width="1"/>`;
  g+=part(7,cv)+part(8,rY(-21,-14,24,24.6,`fill="${BLK}"`)+rY(14,21,24,24.6,`fill="${BLK}"`));
  // disc / piston
  if(pist){g+=part(10,rY(-6.5,6.5,z0+8,24.6,`fill="#7FA9D6"`));
    const PS=[[-6.2,z0],[6.2,z0],[6.2,z0+8],[-6.2,z0+8]];g+=part(5,polyS(Y0(PS),`fill="${BR}" ${ES}`)+polyS(Y0(PS),`fill="url(#hatchB)"`)+rY(-4.4,4.4,z0+1.6,z0+7,`fill="${pc(dn)}"`));}
  else{const DS=[[-6.2,z0],[6.2,z0],[6.2,z0+2.2],[4,z0+3.6],[-4,z0+3.6],[-6.2,z0+2.2]];g+=part(5,polyS(Y0(DS),`fill="${BR}" ${ES}`)+polyS(Y0(DS),`fill="url(#hatchB)"`));
    g+=part(6,rY(-3,3,z0+3.6,z0+19,`fill="${BR}" ${ES}`)+rY(-3,3,z0+3.6,z0+19,`fill="url(#hatchB)"`));
    if(S.dk==='spring'){const top=24.6,bot=z0+3.6;let sp='';for(const s of [-1,1]){const pts=[];const n=9;for(let k=0;k<=n;k++){pts.push([s*(k%2?5.6:4.4),0,bot+(top-bot)*k/n]);}sp+=`<path d="${path3(pts)}" fill="none" stroke="${c.brk?'#B4235A':'#3A4148'}" stroke-width="1.2"/>`;}if(c.brk)sp+=tYp(-9,0.1,bot+5,'✕',3,'#B4235A');g+=part(9,sp);}}
  g+=`<path d="${path3([[-38,0,-4.5],[-28,0,-4.5]])}" stroke="#fff" stroke-width="1.4" marker-end="url(#ahw)"/>`+tYp(-33,0.1,-2.5,'FLOW',2.4,'#fff');
  if(sl)g+=tYp(0,0.1,-12,'SLAM',4.5,'#fff');
  $('dyn').innerHTML=g;
}
function ui(c){const d=dk(c);
  $('flowV').textContent=(12*c.flow/100).toFixed(1)+' ft/s';
  $('roV').textContent=S.V.toFixed(1)+' ft/s · '+(S.V*GPMf).toFixed(0)+' gpm';
  $('roD').textContent=(S.f*100).toFixed(0)+' %'+(S.flut?' (chattering)':'');
  const dP=S.run&&S.f>0.05?d.K/Math.max(0.2,S.f*S.f)*S.V*S.V/64.35*0.433:0;
  $('roK').textContent=S.run?dP.toFixed(1)+' psi':'—';
  $('roP').textContent=S.lastP===null?'—':S.lastP.toFixed(0)+' psi ('+S.lastVr.toFixed(1)+' ft/s back)';
  const n=[];let cls='ok';
  if(c.vert){cls='warn';n.push('A horizontal-pattern disc in a vertical line hangs against its guide and never seats.');}
  if(S.run){n.push(`Pump running: ${S.V.toFixed(1)} ft/s, disc ${(S.f*100).toFixed(0)}% lifted, costing ${dP.toFixed(1)} psi (a swing check would cost about ${(1.5*S.V*S.V/64.35*0.433).toFixed(1)}).`);
    if(S.flut){cls='warn';n.push(`Below the ${d.vfull} ft/s needed to hold the ${d.name} fully up: it chatters on the seat.`);}
    if(S.dk==='piston'&&S.V<d.vfull*0.97&&S.V>0.5)n.push('The dashpot smooths the piston: no chatter even part lifted.');}
  else{if(S.t<1)n.push('Pump stopped. Press Start pump, let it settle, then trip it.');
    else if(S.f>0.01){if(S.V<0&&(c.foul||c.vert)){cls='warn';n.push(`The disc can't close: backflow ${(-S.V).toFixed(1)} ft/s (${(-S.V*GPMf).toFixed(0)} gpm) through the valve.${c.foul?' Scale in the guide is holding it up.':''}`);}
      else n.push(`Pump tripped: disc dropping (${(S.f*100).toFixed(0)}%).`);}
    else{n.push('Closed: the disc is holding back the system.');
      if(S.lastVr!==null){if(S.lastVr>0.3){cls='warn';n.push(`It slammed: ${S.lastVr.toFixed(1)} ft/s of backflow, about ${S.lastP.toFixed(0)} psi surge.${c.brk&&S.dk==='spring'?' The broken spring lets the disc close as slowly as a plain one.':''}${S.dk==='piston'?' The dashpot that stops chatter also slows the closing stroke, so some backflow builds: fine on pulsating flow, less good on fast-reversal pump stops.':''}`);}
        else n.push(`Closed with ${S.lastVr.toFixed(1)} ft/s of backflow: no slam. The short stroke gets the disc down before much backflow builds.`);}}}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
