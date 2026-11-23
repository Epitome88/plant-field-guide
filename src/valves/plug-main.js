const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x,y,z);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cut([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24)));
const vHc=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],180,360,24).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],180,360,24)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,14).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,14)));
const MX=pts=>pts.map(p=>[-p[0],p[1]]),MZ=pts=>pts.map(p=>[p[0],-p[1]]);
const BR=C.brass,BRD='#8F7518',PTFE='#EDE9DC',BLK='#1B1D1F',SEAL='#B07A1A',LV=40;
const rz=z=>13.5+0.1*z;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=(p,p1)=>lerpC('#BBD5EE','#245E9E',p1>0?p/p1:0);
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=poly([[-56,-32,-30],[56,-32,-30],[56,12,-30],[-56,12,-30]],`fill="currentColor" opacity=".035"`);
st+=part(2,poly(xH(-42,-38,15),`fill="${C.steel}" ${ES}`));
st+=part(1,poly(xH(-38,-19,12),`fill="${C.steel}" ${ES}`)+poly(vHc(0,0,20,-24,22),`fill="${C.steel}" ${ES}`)+poly(xH(19,38,12),`fill="${C.steel}" ${ES}`));
st+=part(2,poly(xH(38,42,15),`fill="${C.steel}" ${ES}`));
st+=part(5,poly(vHc(0,0,20,22,26),`fill="${C.steelD}" ${ES}`)+poly(vHc(0,0,7,26,33),`fill="${C.steel}" ${ES}`));
for(const a of [215,270,325]){const r=a*D;st+=part(7,poly(vCyl(15*Math.cos(r),15*Math.sin(r),1.8,26,28.4),`fill="#5B6670" ${ES}`)+poly(arc(t=>[15*Math.cos(r)+1.8*Math.cos(t),15*Math.sin(r)+1.8*Math.sin(t),28.4],0,360,12),`fill="${C.steelL}" ${ES}`));}
for(const a of [160,290]){const r=a*D;st+=part(9,box(6.2*Math.cos(r)-1,6.2*Math.cos(r)+1,6.2*Math.sin(r)-1,6.2*Math.sin(r)+1,33,35.6,[C.steelL,C.steel,'#B9C1C9']));}
const OUT=[[-42,-15],[-38,-15],[-38,-12],[-20,-12],[-19.5,-20],[-16,-24],[16,-24],[19.5,-20],[20,-12],[38,-12],[38,-15],[42,-15],[42,15],[38,15],[38,12],[20,12],[19.5,22],[-19.5,22],[-20,12],[-38,12],[-38,15],[-42,15]];
st+=part(1,cut(Y0(OUT)));
st+=part(2,cutY(-42,-38,9,15)+cutY(-42,-38,-15,-9)+cutY(38,42,9,15)+cutY(38,42,-15,-9));
st+=part(5,cut(Y0([[-19.5,22.6],[19.5,22.6],[19.5,26],[7,26],[7,33],[-7,33],[-7,26],[-19.5,26]]))+rY(-19.5,-15.5,22,22.6,`fill="${BLK}"`)+rY(15.5,19.5,22,22.6,`fill="${BLK}"`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={ang:90,ph:0,ds:'lub',ad:'set',L:0.9,dirty:true,inLine:0,jack:false,dz:0};
const SL={lub:['Sealant in grooves on the plug fills the gap between plug and body and makes the seal.','Dries out, washes out or hardens: the valve seizes and leaks.','Inject on a schedule, with the valve fully open or fully closed.','Sealant matched to the fluid and temperature.'],
 slv:['PTFE sleeve locked into the body. The plug is pressed into it to seal.','Cold-flows, wears, or is cut by solids; swells in some chemicals.','Try a small plug adjustment before replacing the sleeve.','PTFE; about 400 °F maximum.']};
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',a:()=>[16,0,-22],does:'Holds the plug in a tapered bore with a port on each side.',fails:'Bore galled or corroded, so no plug will seal in it again.',tip:'A scored bore usually means a new valve, not just a new plug.',spec:'Carbon steel, ductile iron, stainless; Class 150.'},
{n:2,name:'Flanged ends',c:'#A3ADB7',a:()=>[-42,0,13],does:'Connect to the pipe.',fails:'Gasket leaks from uneven bolting.',tip:'Plug valves are heavy and short: support the piping, not the valve.',spec:'ASME B16.5 RF; face-to-face to ASME B16.10.'},
{n:3,name:'Plug and stem',c:'#C9A227',a:()=>[rz(-12)-3,0,-12+S.dz],does:'Tapered plug with a rectangular port. A quarter turn opens or closes it.',fails:'Galls or seizes in the bore; scored by debris.',tip:'Never hammer the plug down. Use the adjuster.',spec:'Steel or stainless, often hard-faced or coated.'},
{n:4,name:'Sealant grooves / sleeve',c:'#B07A1A',a:()=>[-(rz(13)+(S.ds==='slv'?0.7:0.2)),0,13],does:()=>SL[S.ds][0],fails:()=>SL[S.ds][1],tip:()=>SL[S.ds][2],spec:()=>SL[S.ds][3]},
{n:5,name:'Top cover and gasket',c:'#7E8893',a:()=>[-17,0,24.4],does:'Bolted cover that closes the top of the body and carries the stem seal and adjuster.',fails:'Gasket leaks; bolts disturbed while adjusting.',tip:'Relieve the pressure trapped in the port before loosening anything on the cover.',spec:'—'},
{n:6,name:'Stem seal',c:'#1B1D1F',a:()=>[-5,0,29],does:'Packing or O-rings around the stem.',fails:'Weeps as it wears.',tip:'Snug the gland evenly; replace if it keeps weeping.',spec:'PTFE, graphite or elastomer O-rings.'},
{n:7,name:'Plug adjuster',c:'#5B6670',a:()=>[15,0,27.6],does:'Screws in the cover push a thrust ring down on the plug and set how tightly it sits in the taper.',fails:'Set too loose it leaks; too tight, torque climbs and the plug galls.',tip:'Adjust in small steps, turning the valve between steps.',spec:'Jack screws, gland bolts or a single adjusting screw, depending on the maker.'},
{n:8,name:'Sealant fitting (lubricated)',c:'#7E8893',show:()=>S.ds==='lub',a:()=>[0,0,41.5],does:'Button-head fitting on the stem top with a built-in check valve. Sealant runs down the stem to the plug grooves.',fails:'The check valve leaks, or the channel blocks with hardened sealant.',tip:'Never remove it under pressure; use the maker\'s gun adapter.',spec:'Button-head or giant button-head fitting.'},
{n:9,name:'Stop collar',c:'#A3ADB7',a:()=>[-5.5,0,34.6],does:'Collar on the stem with a lug that hits fixed stops at open and closed.',fails:'A worn or shifted collar lets the plug stop short and leak.',tip:'The collar is fitted to the port: if it\'s off, the wrench position lies.',spec:'—'},
{n:10,name:'Wrench',c:'#5B6670',a:()=>{const r=(90-S.ang)*D;return [32*Math.cos(r),32*Math.sin(r),37];},does:'Removable wrench on the square stem top. It lies along the port.',fails:'Refitted the wrong way after work.',tip:'A cheater bar on a seized plug usually snaps the stem. Inject sealant first.',spec:'About 18 in on a 4 in valve.'},
{n:11,name:'Port (flow path)',c:'#3E86C9',a:()=>[30,0,-4],does:'Rectangular port through the plug, smaller than the pipe bore on regular-pattern valves.',fails:'Port edges erode if it\'s used to throttle.',tip:'Plug valves are on/off valves. Throttle only if the maker allows it.',spec:'Regular pattern about 60% of the pipe area; full-bore versions exist.'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
function callouts(){const colX={L:-80,R:92};let co='';const top=-66,bot=58;
  const all=PARTS.filter(p=>!p.show||p.show()).map(p=>({p,A:P(...p.a())})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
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
function setDs(v){if(v==='slv'){S.inLine=0;S.jack=false;}document.querySelectorAll('[data-ds]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.ds===v?'true':'false'));S.ds=v;S.dirty=true;showDetail();}
function select(n,dim=true){sel=n;if(n===8&&dim&&S.ds!=='lub')setDs('lub');svg.classList.toggle('focus',dim);reSel();
  leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-ds]').forEach(b=>b.addEventListener('click',()=>setDs(b.dataset.ds)));
document.querySelectorAll('[data-ad]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-ad]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.ad=b.dataset.ad;S.jack=false;if(S.L>1.25)S.L=1;S.msg='';}));
$('close').addEventListener('click',()=>{$('ang').value=0;});
$('open').addEventListener('click',()=>{$('ang').value=90;});
$('neg').addEventListener('change',()=>{if($('neg').checked)S.L=Math.min(S.L,0.1);else{S.L=Math.max(S.L,0.9);S.jack=false;S.inLine=0;}S.msg='';});
$('inject').addEventListener('click',()=>{S.msgT=performance.now();if(S.ds!=='lub'){S.msg='Sleeved plugs have no sealant fitting: nothing to inject.';return;}
  const a=+$('ang').value;if(a>2&&a<88){S.inLine=Math.min(1,S.inLine+0.5);S.L=Math.min(1.5,S.L+0.05);S.msg='The valve is part open, so the grooves don\'t line up with the lands: most of that sealant went into the port and the line.';return;}
  S.L=Math.min(1.6,S.L+0.3);if(S.L>1.25){S.jack=true;S.inLine=Math.min(1,S.inLine+0.6);S.msg='Over-injected: excess sealant has been forced into the port and line, and its pressure has pushed the plug up the taper. The plug is now loose.';}
  else S.msg=S.L>=0.6?'Sealant injected: grooves full, torque down, seal restored.':'Sealant injected; the grooves still need more.';
  if(S.L>=0.6)$('neg').checked=false;});

// ---------- model ----------
const G2=2*32.174,AP=0.0884,WR=18,BETA=Math.asin(5/13.5)/D;
const cfg=()=>({ang:+$('ang').value,p1:+$('p1').value,ds:S.ds,ad:S.ad,neg:$('neg').checked,pack:$('pack').checked});
function hyd(ang,c){const phi=90-ang,a=Math.max(0,Math.min(1,1-phi/(2*BETA)));const KL=(c.p1/0.433)*G2/100-0.61;
  if(a<=1e-3)return {a:0,Q:0,v:0,dPv:c.p1,K:Infinity};
  const Cc=0.62+0.38*a*a*a,K=Math.pow(1/(Cc*a*0.63)-1,2)*0.9+0.3,v=Math.sqrt(c.p1/0.433*G2/(KL+K)),Q=v*AP*448.8,dPv=K*v*v/G2*0.433;return {a,Q,v,dPv,K};}
function seal(c){const lub=c.ds==='lub',adj=S.jack?'jack':c.ad;
  let mu=lub?0.05+0.3*Math.max(0,0.6-S.L)/0.6:(c.ad==='tight'?0.13:0.09);
  const pre={loose:600,set:2000,tight:4500,jack:300}[adj];
  let lk=0;if(lub){if(S.L<0.4)lk+=2*(0.4-S.L)/0.4;}else if(c.neg)lk+=1.5;
  if(adj==='loose')lk+=1.0;if(adj==='jack')lk+=1.4;
  return {mu,pre,lk};}
function torque(ang,c,h){const s=seal(c),load=h.a>0?h.dPv:c.p1;return s.mu*(s.pre+8*load)*3+(c.pack?20:40);}
function chart(c){
  const x0=48,x1=520,y0=14,y1=180,X=t=>x0+t/90*(x1-x0);const Qm=hyd(90,c).Q*1.08,Y=q=>y1-q/Qm*(y1-y0);
  let Tm=200;for(let t=0;t<=90;t+=3)Tm=Math.max(Tm,torque(t,c,hyd(t,c)));Tm*=1.15;const YT=q=>y1-q/Tm*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let k=0;k<=4;k++){const q=Qm/1.08*k/4;g+=`<line x1="${x0}" y1="${Y(q)}" x2="${x1}" y2="${Y(q)}" stroke="currentColor" opacity=".08"/><text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q.toFixed(0)}</text><text x="${x1+4}" y="${Y(q)+3}" fill="#C26A1E">${(Tm/1.15*k/4).toFixed(0)}</text>`;}
  for(let t=0;t<=90;t+=10)g+=`<text x="${X(t)}" y="${y1+12}" text-anchor="middle">${t}°</text>`;
  g+=`<text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">wrench angle from closed</text><text x="${x0}" y="${y0-3}" opacity=".7">gpm</text><text x="${x1+4}" y="${y0-3}" fill="#C26A1E">in-lb</text>`;
  let d='',dt='';for(let t=0;t<=90;t+=1){const h=hyd(t,c);d+=(t?'L':'M')+X(t).toFixed(1)+','+Y(h.Q).toFixed(1);dt+=(t?'L':'M')+X(t).toFixed(1)+','+YT(torque(t,c,h)).toFixed(1);}
  g+=`<path d="${dt}" fill="none" stroke="#C26A1E" stroke-width="1.8" stroke-dasharray="5 3"/><path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  const h=hyd(S.ang,c);g+=`<circle cx="${X(S.ang)}" cy="${Y(h.Q)}" r="4.5" fill="#B4235A" stroke="#fff"/>`;
  g+=`<g transform="translate(${x0+12},${y0+12})"><line x1="0" y1="0" x2="16" y2="0" stroke="#3E86C9" stroke-width="2.4"/><text x="20" y="3">flow</text><line x1="0" y1="14" x2="16" y2="14" stroke="#C26A1E" stroke-width="1.8" stroke-dasharray="5 3"/><text x="20" y="17">torque to turn</text></g>`;
  $('chart').innerHTML=g+'</g>';
}
let last=performance.now(),uiT=0,coT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.ang;const rate=RM?1000:150;S.ang+=Math.max(-rate*dt,Math.min(rate*dt,c.ang-S.ang));
  const dzT=(S.jack||c.ad==='loose')?0.9:c.ad==='tight'?-0.3:0;S.dz+=(dzT-S.dz)*Math.min(1,dt*5);
  S.h=hyd(S.ang,c);if(S.h.a>0.3&&S.inLine>0)S.inLine=Math.max(0,S.inLine-dt*0.04);if(S.msg&&ts-S.msgT>7000)S.msg='';draw(c,dt);
  if(ts-coT>120&&(Math.abs(S.ang-prev)>1e-3||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const h=S.h,p1=c.p1,p2=h.a>0?Math.max(0,p1-h.dPv):0,dz=S.dz,lub=c.ds==='lub',g0=lub?0.45:1.5;
  let g='';
  const BORE=[[-rz(-18.6)-g0,-18.6],[rz(-18.6)+g0,-18.6],[rz(17)+g0,17],[15.8,17],[15.8,22.6],[-15.8,22.6],[-rz(17)-g0,17]];
  g+=part(1,poly(Y0(BORE),`fill="${pc(p1*0.75,p1)}"`));
  const UP=[[-42,-9],[-21,-9],[-19,-8],[-12,-8],[-12,8],[-19,8],[-21,9],[-42,9]];
  g+=part(11,poly(Y0(UP),`fill="${pc(p1,p1)}"`)+poly(Y0(MX(UP)),`fill="${pc(p2,p1)}"`));
  // seal layer
  const band=(z0,z1,s)=>{const pts=[];for(let k=0;k<=6;k++){const z=z0+(z1-z0)*k/6;pts.push([s*(rz(z)+g0),z]);}for(let k=6;k>=0;k--){const z=z0+(z1-z0)*k/6;pts.push([s*rz(z),z]);}return pts;};
  const scol=lub?(S.L<0.3?'#D9D2C0':SEAL):PTFE;
  let sv='';for(const s of [-1,1])for(const zz of [[8,17.5],[-17.5,-8]])sv+=poly(Y0(band(zz[0],zz[1],s)),`fill="${scol}" ${ES}`);
  if(!lub&&c.neg){for(const s of [-1,1])sv+=`<path d="${path3([[s*(rz(10)+0.2),0,10],[s*(rz(12)+1.2),0,12],[s*(rz(14)+0.3),0,14]])}" fill="none" stroke="#B4235A" stroke-width=".7"/>`;}
  // plug
  const PL=[[-rz(-17),-17+dz],[rz(-17),-17+dz],[rz(17),17+dz],[-rz(17),17+dz]];
  let pv=poly(Y0(PL),`fill="${BR}" ${ES}`)+poly(Y0(PL),`fill="url(#hatchB)"`)+rY(-3,3,17+dz,37.4+dz,`fill="${BR}" ${ES}`)+rY(-3,3,17+dz,37.4+dz,`fill="url(#hatchB)"`);
  g+=part(4,sv)+part(3,pv);
  // port section
  const phi=Math.max(0.2,90-S.ang)*D,sp=Math.sin(phi),w=z=>Math.min(5/Math.max(sp,1e-4),rz(z));
  const PT=[[-w(-8),-8+dz],[w(-8),-8+dz],[w(8),8+dz],[-w(8),8+dz]];
  g+=part(11,poly(Y0(PT),`fill="${h.a>0?pc((p1+p2)/2,p1):pc(p1*0.6,p1)}" ${ES}`));
  if(S.inLine>0.05){let sb='';for(let k=0;k<5;k++){const x=16+k*4.5+((k*7)%3),z=-8.5+((k*5)%3)*0.6;sb+=rY(x,x+2.4*S.inLine+0.6,z,z+1.1,`fill="${SEAL}"`);}g+=part(11,sb);}
  // sealant grooves & channel
  if(lub){const gc=S.L<0.3?'#D9D2C0':SEAL;let gv='';for(const s of [-1,1])for(const z of [13.5,-13.5])gv+=rY(s>0?rz(z)-1.2:-rz(z),s>0?rz(z):-rz(z)+1.2,z-0.6+dz,z+0.6+dz,`fill="${gc}" ${ES}`);
    gv+=`<path d="${path3([[0,0,40+dz],[0,0,15+dz],[-rz(13.5)+1.2,0,13.5+dz]])}" fill="none" stroke="${gc}" stroke-width="1"/><path d="${path3([[0,0,15+dz],[rz(13.5)-1.2,0,13.5+dz]])}" fill="none" stroke="${gc}" stroke-width="1"/>`;
    g+=part(4,gv);}
  // thrust ring + adjusting screws (cut)
  g+=part(7,rY(-15,-3.2,17.3+dz,18.5+dz,`fill="${C.steelL}" ${ES}`)+rY(3.2,15,17.3+dz,18.5+dz,`fill="${C.steelL}" ${ES}`)+rY(-15.6,-14.4,18.5+dz,26,`fill="#5B6670" ${ES}`)+rY(14.4,15.6,18.5+dz,26,`fill="#5B6670" ${ES}`)+rY(-16.8,-13.2,26,28.4,`fill="#5B6670" ${ES}`)+rY(13.2,16.8,26,28.4,`fill="#5B6670" ${ES}`));
  g+=part(6,rY(-7,-3,27,31.2,`fill="${BLK}"`)+rY(3,7,27,31.2,`fill="${BLK}"`)+rY(-7,-3,31.2,33,`fill="${C.steelL}" ${ES}`)+rY(3,7,31.2,33,`fill="${C.steelL}" ${ES}`));
  // flow particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,h.v*0.12))%1;
  let f='';if(h.Q>0.5){const n=30,sc=Math.max(0.25,h.a);for(let k=0;k<n;k++){const u=(S.ph+k/n+((k*37)%11)/110)%1,x=-42+84*u,zb=(((k*53)%15)-7)/7*7.4,z=Math.abs(x)<16?zb*sc:zb;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".85" fill="#fff" opacity=".85"/>`;}}
  const sl=seal(c);if(h.a===0&&sl.lk>0.05&&!RM){for(let k=0;k<6;k++){const u=((performance.now()/900)+k/6)%1,x=13+u*16,z=6-u*2;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".7" fill="#fff" opacity=".9"/>`;}}
  g+=part(11,f);
  // stop collar
  const ps=(90-S.ang)*D;
  g+=part(9,poly(vCyl(0,0,5,33.4,35.4),`fill="${C.steel}" ${ES}`)+poly(arc(t=>[5*Math.cos(t),5*Math.sin(t),35.4],0,360,20),`fill="${C.steelL}" ${ES}`)+poly(hull([[5,-1.2],[7.6,-1.2],[7.6,1.2],[5,1.2]].map(p=>[p[0]*Math.cos(ps+Math.PI)-p[1]*Math.sin(ps+Math.PI),p[0]*Math.sin(ps+Math.PI)+p[1]*Math.cos(ps+Math.PI),33.4]).concat([[5,-1.2],[7.6,-1.2],[7.6,1.2],[5,1.2]].map(p=>[p[0]*Math.cos(ps+Math.PI)-p[1]*Math.sin(ps+Math.PI),p[0]*Math.sin(ps+Math.PI)+p[1]*Math.cos(ps+Math.PI),35.4]))),`fill="${C.steelD}" ${ES}`));
  // wrench
  const cs=Math.cos(ps),sn=Math.sin(ps),M=(a,b,z)=>[a*cs-b*sn,a*sn+b*cs,z];
  const outl=[[-4.5,-4.5],[4.5,-4.5],[4.5,-2],[LV,-2.4],[LV,2.4],[4.5,2],[4.5,4.5],[-4.5,4.5]];
  const top=outl.map(p=>M(p[0],p[1],37.6)),bot=outl.map(p=>M(p[0],p[1],36.2));
  g+=part(10,poly(hull(top.concat(bot)),`fill="#3A4148" ${ES}`)+poly(top,`fill="#5B6670" ${ES}`)+poly(arc(t=>[(LV-3)*cs+1.2*Math.cos(t),(LV-3)*sn+1.2*Math.sin(t),37.65],0,360,10),`fill="#3A4148"`));
  const sq=[[-2.4,-2.4],[2.4,-2.4],[2.4,2.4],[-2.4,2.4]];
  g+=part(3,poly(hull(sq.map(p=>M(p[0],p[1],37.6)).concat(sq.map(p=>M(p[0],p[1],39.2)))),`fill="${BRD}" ${ES}`)+poly(sq.map(p=>M(p[0],p[1],39.2)),`fill="${BR}" ${ES}`));
  if(lub){const hex=z=>arc(t=>[1.9*Math.cos(t),1.9*Math.sin(t),z],0,360,6);g+=part(8,poly(hull(hex(39.2).concat(hex(41))),`fill="${C.steelD}" ${ES}`)+poly(hull(arc(t=>[1.3*Math.cos(t),1.3*Math.sin(t),41],0,360,12).concat(arc(t=>[1.3*Math.cos(t),1.3*Math.sin(t),42.4],0,360,12))),`fill="${C.steelL}" ${ES}`)+poly(arc(t=>[1.3*Math.cos(t),1.3*Math.sin(t),42.4],0,360,12),`fill="#D8DDE2" ${ES}`));}
  if(c.pack&&!RM){for(let k=0;k<3;k++){const u=((performance.now()/1200)+k/3)%1;const q=P(7,0,33-u*7);g+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(0.9*(1-u*0.5)).toFixed(2)}" fill="#6FA7DA"/>`;}}
  g+=`<path d="${path3([[-36,0,-5.5],[-26,0,-5.5]])}" stroke="#fff" stroke-width="1.6" marker-end="url(#ahw)"/>`+tYp(-31,0.1,-3,'FLOW',2.4,'#fff');
  g+=tYp(30,0.1,-14,'4"  CL150  '+(lub?'LUB':'SLV'),2.4,'#2a2f35');
  $('dyn').innerHTML=g;
}
function ui(c){
  const h=hyd(S.ang,c),T=torque(S.ang,c,h),F=T/WR,s=seal(c);
  $('angV').textContent=c.ang+'° '+(c.ang===0?'(closed)':c.ang===90?'(open)':'');$('p1V').textContent=c.p1+' psig';
  $('roA').textContent=Math.round(S.ang)+'° · '+(h.a*63).toFixed(0)+' %';
  const leak=h.a===0?s.lk*Math.sqrt(c.p1/100):0;
  $('roF').textContent=(h.a>0?h.Q.toFixed(0):leak.toFixed(1))+' gpm · '+(h.a>0?h.dPv.toFixed(h.dPv<10?1:0):c.p1)+' psi';
  $('roT').textContent=T.toFixed(0)+' in-lb · '+F.toFixed(0)+' lbf';
  $('roS').textContent=c.ds==='lub'?(S.L>1.25?'sealant overfilled':'sealant '+Math.round(Math.min(S.L,1)*100)+' %')+(S.jack?' · plug lifted':''):(c.neg?'sleeve worn':'sleeve good')+(c.ad==='loose'?' · loose':c.ad==='tight'?' · tight':'');
  chart(c);
  const n=[];let cls='ok';
  if(S.msg)n.push(S.msg);
  if(h.a===0){n.push(`Closed: ${c.p1} psi across the plug.`);if(leak>0.05){cls='warn';n.push(`Passing about ${leak.toFixed(1)} gpm`+(S.jack?' because the plug has been lifted loose.':c.ad==='loose'?' because the plug is set too loose.':c.ds==='lub'?' because the sealant has dried out or washed away.':' past the worn sleeve.'));}
    if(S.ang<46.5&&c.ang>0)n.push(`The port doesn't start to open until about ${(90-2*BETA).toFixed(0)}° of wrench travel: the first half of the turn just moves the plug's sealing land.`);}
  else n.push(`${Math.round(S.ang)}° open: ${h.Q.toFixed(0)} gpm, ${h.dPv.toFixed(h.dPv<10?2:0)} psi across the valve.`);
  if(c.ds==='lub'&&S.L<0.4){cls='warn';n.push('Dry sealant: the plug is close to seizing. Inject sealant with the valve fully open or closed.');}
  if(c.ad==='tight'){cls='warn';n.push('Plug adjusted too tight: it is wedged in the taper and torque is high. Back the adjuster off in small steps.');}
  if(S.inLine>0.05&&!S.msg)n.push('Sealant has got into the port and line.');
  if(F>100){cls='warn';n.push(`About ${F.toFixed(0)} lbf on the wrench: too much by hand. Don't use a cheater bar.`);}
  if(c.pack){cls='warn';n.push('Stem seal weeping.');}
  if(S.msg&&/Over-injected|part open/.test(S.msg))cls='warn';
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
requestAnimationFrame(frame);
select(1,false);
})();
