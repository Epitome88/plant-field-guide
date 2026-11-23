const G=1.15,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const vHc2=(r0,r1_,z0,z1)=>hull(arc(a=>[r0*Math.cos(a),r0*Math.sin(a),z0],180,360,22).concat(arc(a=>[r1_*Math.cos(a),r1_*Math.sin(a),z1],180,360,22)));
const MX=pts=>pts.map(p=>[-p[0],p[1]]);
const BR=C.brass,BRD='#8F7518',RUB='#2A2D30';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>lerpC('#D3E3F2','#1F548F',Math.min(1,p/150));
const XL=3;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=polyS([[-34,-24,-20],[34,-24,-20],[34,8,-20],[-34,8,-20]],`fill="currentColor" opacity=".035"`);
st+=part(1,poly(sc(xH(-30,-10,7,-9)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(13,-17,9)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(10,30,7,3)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(6,9,12)),`fill="${C.steel}" ${ES}`));
st+=part(10,poly(sc(vHc2(8,22,12,16)),`fill="${C.steel}" ${ES}`));
st+=part(9,poly(sc(vHc2(22,8,16.8,23)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(7,23,40)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(4.5,40,46)),`fill="${C.steelD}" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={p2:20,x:0.3,rg:'int',dirty:true,ph:0,hold:null,t:0};
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',a:()=>[12,0,-15],does:'Inlet below the orifice, outlet above it.',fails:'Debris trapped at the orifice holds it open.',tip:'Fit a strainer upstream on dirty gas.',spec:'Ductile iron, steel or aluminium; NPT or flanged.'},
{n:2,name:'Orifice (seat ring)',c:'#8F7518',a:()=>[3.2,0,-3],does:'Replaceable ring the disc seals against. Its size sets the capacity.',fails:'Nicked by debris: the regulator won\'t lock up.',tip:'A smaller orifice gives tighter control on low flows and better lockup.',spec:'Brass or stainless; several sizes per body.'},
{n:3,name:'Valve disc',c:'#2A2D30',a:()=>[3.2,0,-5.3-S.x*XL],does:'Rubber-faced disc that the stem pushes down away from the orifice to open.',fails:'Insert hardens or cuts: leaks at lockup.',tip:'Lockup test: close the downstream valves; pressure should rise slightly and stop.',spec:'Nitrile or FKM insert.'},
{n:4,name:'Stem',c:'#C9A227',a:()=>[1,0,4-S.x*XL],does:'Connects the diaphragm to the disc.',fails:'Sticks in its guide: sluggish response.',tip:'—',spec:'—'},
{n:5,name:'Diaphragm',c:'#2A2D30',a:()=>[-18,0,16.4-S.x*XL*0.3],does:'Flexible sheet that feels outlet pressure underneath and the spring on top.',fails:'Ruptures or hardens with age.',tip:'Gas from the vent can mean a ruptured diaphragm.',spec:'Fabric-reinforced nitrile.'},
{n:6,name:'Diaphragm plate',c:'#C9A227',a:()=>[9,0,17.5-S.x*XL],does:'Rigid plate that spreads the diaphragm force onto the stem and carries the spring.',fails:'—',tip:'—',spec:'—'},
{n:7,name:'Spring',c:'#5B6670',a:()=>[-6.6,0,28],does:'Its compression sets the outlet pressure.',fails:'Wrong range fitted: setpoint can\'t be reached.',tip:'Springs come in colour-coded ranges; change the spring to move range.',spec:'Steel, colour-coded.'},
{n:8,name:'Adjusting screw and cap',c:'#7E8893',a:()=>[2,0,42],does:'Screw in to raise the setpoint; the closing cap protects it.',fails:'Turned by the wrong person, or the cap left off.',tip:'Lock the locknut after adjusting and refit the cap.',spec:'—'},
{n:9,name:'Spring case',c:'#A3ADB7',a:()=>[-16,0,19.5],does:'Upper casing above the diaphragm, at atmospheric pressure through the vent.',fails:'Fills with gas if the diaphragm ruptures.',tip:'—',spec:'—'},
{n:10,name:'Lower casing',c:'#A3ADB7',a:()=>[-19,0,13.8],does:'Space under the diaphragm that holds outlet pressure.',fails:'—',tip:'—',spec:'—'},
{n:11,name:'Vent and screen',c:'#7E8893',a:()=>[24.5,0,20],does:'Lets air in and out above the diaphragm as it moves.',fails:'Blocked by insects, paint or ice: slow, hunting response.',tip:'Point the vent down, and pipe it outdoors from indoor regulators.',spec:'1/4–3/4 in NPT with screen.'},
{n:12,name:'Registration',c:'#7FA9D6',a:()=>S.rg==='int'?[4,0,9]:[28,-1,12],does:()=>S.rg==='int'?'Internal passage that carries outlet pressure up to the underside of the diaphragm.':'External control line from straight pipe downstream to the lower casing.',fails:'Plugged, valved off or broken: the regulator can\'t feel outlet pressure.',tip:'Never valve off a control line.',spec:'Typically 1/2–3/4 in tubing on external lines.'},
{n:13,name:'Token relief',c:'#8F7518',a:()=>[-1,0,18.8-S.x*XL],does:'Small relief valve in the diaphragm plate. It vents gas through the vent if outlet pressure rises too far above setpoint.',fails:'Too small to handle a full regulator failure.',tip:'Only for small leaks: real protection needs a separate relief or slam-shut.',spec:'Opens a few psi above setpoint.'},
{n:14,name:'Flow path',c:'#3E86C9',a:()=>[22,0,3],does:'In low, up through the orifice and out.',fails:'—',tip:'Keep the inlet pressure high enough for the capacity you need.',spec:'—'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-82,R:94};let co='';const top=-64,bot=44;
  const all=PARTS.map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){
    const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+15,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${o.p.name}"><line class="lead" x1="${r1(bx+dx/L*7)}" y1="${r1(by+dy/L*7)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="9" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="6.9"/><text x="${bx}" y="${r1(by+2.5)}" text-anchor="middle" style="font-size:7px">${o.p.n}</text></g>`;}}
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
document.querySelectorAll('[data-rg]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-rg]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.rg=b.dataset.rg;S.dirty=true;showDetail();if(S.rg==='int')$('cl').checked=false;}));
$('cl').addEventListener('change',()=>{if($('cl').checked){if(S.rg!=='ext'){document.querySelector('[data-rg=ext]').click();$('cl').checked=true;}S.hold=S.p2;}else S.hold=null;});

// ---------- model ----------
const A=14.7,CG=135,CL=287;
const F=(pu,pd)=>{const a=pu+A,b=pd+A;if(a<=b)return 0;return a*Math.min(1,1.7*Math.sqrt((a-b)/a))*0.5;};
const cfg=()=>({ps:+$('ps').value,p1:+$('p1').value,dem:+$('dem').value/100,leak:$('leak').checked,vent:$('vent').checked,cl:$('cl').checked,rup:$('rup').checked});
const DB=c=>0.15*c.ps+0.5,LO=c=>0.04*c.ps+0.3;
const xOf=(p2,c)=>Math.max(0,Math.min(1,(c.ps-p2)/DB(c)));
const qReg=(x,c,p2)=>CG*x*F(c.p1,p2),qLoad=(c,p2)=>CL*c.dem*F(p2,0);
function steady(c,dem){const cc=Object.assign({},c,{dem});let lo=0,hi=Math.max(c.p1,c.ps+5);for(let i=0;i<40;i++){const m=(lo+hi)/2;const g=qReg(xOf(m,cc),cc,m)-qLoad(cc,m);if(g>0)lo=m;else hi=m;}return lo;}
function step(dt,c){
  let sense=S.p2;if(c.cl&&S.rg==='ext')sense=S.hold??S.p2;
  let xt=c.rup?1:xOf(sense,c);
  const tau=c.vent?1.6:0.07;S.x+=(xt-S.x)*Math.min(1,dt/tau);
  let qin=qReg(S.x,c,S.p2);
  // lockup: below LO above setpoint the disc is on the seat but sealing needs the extra
  if(S.x<0.002&&!c.rup)qin=0;
  if(c.leak&&!c.rup)qin+=110*Math.max(0,(c.p1-S.p2))/Math.max(1,c.p1);
  const qout=qLoad(c,S.p2);
  const prel=c.ps*1.25+2;S.qrel=(!c.rup&&S.p2>prel)?Math.min(300,120*(S.p2-prel)):0;
  S.qvent=c.rup?250:S.qrel;
  S.p2+=(qin-qout-S.qrel)/900*dt*14;S.p2=Math.max(0,Math.min(c.p1,S.p2));
  S.qin=qin;S.qout=qout;S.t+=dt;
}
function chart(c){const x0=52,x1=520,y0=12,y1=176;const qm=6000,pm=Math.max(c.ps*1.6,10),X=q=>x0+q/qm*(x1-x0),Y=p=>y1-Math.min(p,pm)/pm*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let k=0;k<=4;k++){const p=pm*k/4;g+=`<line x1="${x0}" y1="${Y(p)}" x2="${x1}" y2="${Y(p)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${Y(p)+3}" text-anchor="end">${p.toFixed(0)}</text>`;}
  for(let q=0;q<=qm;q+=1000)g+=`<text x="${X(q)}" y="${y1+12}" text-anchor="middle">${q/1000}k</text>`;
  g+=`<text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">flow, SCFH</text><text x="${x0}" y="${y0-2}" opacity=".7">outlet psig</text>`;
  g+=`<line x1="${x0}" y1="${Y(c.ps)}" x2="${x1}" y2="${Y(c.ps)}" stroke="#2E8B57" stroke-dasharray="4 3"/><text x="${x1-2}" y="${Y(c.ps)-3}" text-anchor="end" fill="#2E8B57">setpoint</text>`;
  const cc=Object.assign({},c,{leak:false,rup:false});let d='';let first=true;
  for(let k=0;k<=40;k++){const dem=k/40*1.6;const p2=steady(cc,dem);const q=qLoad(Object.assign({},cc,{dem}),p2);if(q>qm)break;d+=(first?'M':'L')+X(q).toFixed(1)+','+Y(p2).toFixed(1);first=false;}
  d='M'+X(0).toFixed(1)+','+Y(c.ps+LO(c)).toFixed(1)+'L'+d.slice(1);
  g+=`<path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  g+=`<circle cx="${X(Math.min(qm,S.qout))}" cy="${Y(S.p2)}" r="4.5" fill="#B4235A" stroke="#fff"/>`;
  g+=`<g transform="translate(${x0+200},${y0+10})"><line x1="0" y1="0" x2="14" y2="0" stroke="#3E86C9" stroke-width="2.4"/><text x="18" y="3">performance curve at ${c.p1} psig inlet</text><circle cx="7" cy="14" r="4" fill="#B4235A"/><text x="18" y="17">now</text></g>`;
  $('chart').innerHTML=g+'</g>';}
let last=performance.now(),uiT=0,coT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  const prev=S.x;for(let k=0;k<10;k++)step(dt/10,c);
  draw(c,dt);
  if(ts-coT>150&&(Math.abs(S.x-prev)>0.005||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-chT>200){chT=ts;chart(c);}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const L=S.x*XL,ext=S.rg==='ext';
  let g='';
  // fluid regions
  g+=part(14,polyS(Y0([[-30,-13],[-10,-13],[-10,-16],[10,-16],[10,-4],[-10,-4],[-10,-5],[-30,-5]]),`fill="${pc(c.p1)}"`));
  g+=part(14,polyS(Y0([[-10,-2],[10,-2],[10,-1],[30,-1],[30,7],[10,7],[8,9],[-8,9],[-10,6]]),`fill="${pc(S.p2)}"`));
  const dz=16-L*0.3;
  g+=part(10,polyS(Y0([[-21.5,12.6],[21.5,12.6],[21.5,dz],[-21.5,dz]]),`fill="${pc(ext&&c.cl?(S.hold??S.p2):S.p2)}"`));
  g+=part(9,polyS(Y0([[-21.5,dz+0.8],[21.5,dz+0.8],[8,22.4],[7,22.4],[7,39],[-7,39],[-7,22.4],[-8,22.4]]),`fill="${c.rup?pc(S.p2):'#EEF1F4'}"`));
  
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,0.2+S.qout/2500))%1;
  let f='';if(S.qout>20||S.qin>20){const n=Math.min(30,6+Math.round(S.qout/200));for(let k=0;k<n;k++){const u=(S.ph+k/n+((k*37)%11)/110)%1,j=(((k*53)%9)-4)/4;let x,z;
      if(u<0.4){x=-30+u/0.4*28;z=-9+j*3;}else if(u<0.55){const v=(u-0.4)/0.15;x=j*2.2;z=-9+v*8;}else{const v=(u-0.55)/0.45;x=v*30;z=3+j*3;}
      const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".85" fill="#fff" opacity=".85"/>`;}}
  g+=part(14,f);
  // body cut
  {const ri=ext?1.2:2.6;g+=part(1,cutS(Y0([[-30,-17],[30,-17],[30,-1],[10,-1],[10,-16],[-10,-16],[-10,-13],[-30,-13]]))+cutS(Y0([[-10,-4],[-3,-4],[-3,-2],[-10,-2]]))+cutS(Y0([[3,-4],[10,-4],[10,-2],[3,-2]]))+cutS(Y0([[-30,-5],[-10,-5],[-10,6],[-8,9],[-8,9.4],[-30,9.4]]))+cutS(Y0([[-8,9],[-1.2,9],[-1.2,12],[-6,12],[-6,9.4],[-8,9.4]]))+cutS(Y0([[ri,9],[8,9],[8,9.4],[6,9.4],[6,12],[ri,12]]))+cutS(Y0([[30,7],[10,7],[8,9],[8,9.4],[30,9.4]])));}
  g+=part(2,rY(-3.6,-3,-4.4,-2,`fill="${BRD}" ${ES}`)+rY(3,3.6,-4.4,-2,`fill="${BRD}" ${ES}`));
  // disc
  const zd=-4.4-L;
  g+=part(3,polyS(Y0([[-4.4,zd-1.8],[4.4,zd-1.8],[4.4,zd],[-4.4,zd]]),`fill="${BR}" ${ES}`)+rY(-3.8,3.8,zd-0.6,zd,`fill="${RUB}" ${ES}`));
  // stem
  g+=part(4,rY(-1,1,zd,dz,`fill="${BR}" ${ES}`)+rY(-1,1,zd,dz,`fill="url(#hatchB)"`));
  if(!ext)g+=part(12,rY(1.2,2.6,9,12.6,`fill="${pc(S.p2)}"`));
  // casings cut
  g+=part(10,cutS(Y0([[-22,11.4],[-6,11.4],[-6,12.6],[-21.5,12.6],[-21.5,16],[-23,16],[-23,11.4]]))+cutS(Y0([[22,11.4],[6,11.4],[6,12.6],[21.5,12.6],[21.5,16],[23,16],[23,11.4]])));
  g+=part(9,cutS(Y0([[-23,16.8],[-21.5,16.8],[-21.5,dz+0.8],[-8,22.4],[-7,22.4],[-7,39],[-4.6,39],[-4.6,40],[-8.4,40],[-8.4,24],[-23,18]].map(p=>p[1]<16.8?[p[0],16.8]:p)))+cutS(Y0(MX([[-23,16.8],[-21.5,16.8],[-21.5,17.5],[-8,22.4],[-7,22.4],[-7,39],[-4.6,39],[-4.6,40],[-8.4,40],[-8.4,24],[-23,18]]))));
  // diaphragm
  const DP=[];for(let k=0;k<=24;k++){const x=-22+44*k/24,u=Math.abs(x)/22;DP.push([x,16+(dz-16)*(1-u*u)]);}
  const DPt=DP.map(p=>[p[0],p[1]+0.8]);
  g+=part(5,polyS(Y0(DP.concat(DPt.slice().reverse())),`fill="${RUB}" ${ES}`)+(c.rup?`<path d="${path3([[-12,0,dz+0.2],[-11,0,dz+1.6],[-10,0,dz+0.3]])}" fill="none" stroke="#E55" stroke-width="1"/>`:''));
  // plate + token relief
  g+=part(6,polyS(Y0([[-13,dz+0.8],[13,dz+0.8],[13,dz+2],[-13,dz+2]]),`fill="${BR}" ${ES}`));
  g+=part(13,rY(-1.6,-0.6,dz+2,dz+3.2,`fill="${BRD}" ${ES}`)+rY(0.6,1.6,dz+2,dz+3.2,`fill="${BRD}" ${ES}`));
  // spring
  const zb=38-(c.ps-5)/35*7;
  let sp='';for(const s of [-1,1]){const pts=[];const n=11;for(let k=0;k<=n;k++)pts.push([s*(k%2?6.2:3.2),0,dz+2+(zb-dz-2)*k/n]);sp+=`<path d="${path3(pts)}" fill="none" stroke="#3A4148" stroke-width="1.4"/>`;}
  g+=part(7,sp+rY(-6.4,6.4,zb,zb+1,`fill="${C.steelL}" ${ES}`));
  g+=part(8,rY(-2.2,2.2,zb+1,44.5,`fill="${BR}" ${ES}`)+rY(-3.6,3.6,40,41.2,`fill="${BRD}" ${ES}`)+cutS(Y0([[-4.6,41.2],[-3.6,41.2],[-3.6,45.4],[3.6,45.4],[3.6,41.2],[4.6,41.2],[4.6,46.4],[-4.6,46.4]])));
  // vent
  g+=part(11,rY(22,25.5,19.2,21,`fill="${C.steelD}" ${ES}`)+rY(25.5,26.5,18.6,21.6,`fill="${c.vent?'#B4235A':'#7E8893'}" ${ES}`));
  if(S.qvent>5&&!RM){let v='';for(let k=0;k<5;k++){const u=((performance.now()/450)+k/5)%1;const q=P((26.5+u*8)*G,0,(20.1-u*2)*G);v+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(1.3-u*0.6).toFixed(2)}" fill="#C0506E" opacity=".75"/>`;}g+=part(11,v);}
  // external control line
  if(ext){const pts=[[22,0,12],[28,0,12],[28,0,7.2]];g+=part(12,`<path d="${path3(pts)}" fill="none" stroke="#5B6670" stroke-width="2.4"/><path d="${path3(pts)}" fill="none" stroke="${pc(c.cl?(S.hold??S.p2):S.p2)}" stroke-width="1.3"/>`);
    const q=P(28*G,0,9.6*G);g+=part(12,`<rect x="${r1(q[0]-2.4)}" y="${r1(q[1]-2.4)}" width="4.8" height="4.8" fill="${c.cl?'#B4235A':'#2E8B57'}" stroke="#2A3036" stroke-width=".5"/>`);
  }
  g+=`<path d="${path3([[-29,0,-11.5],[-20,0,-11.5]])}" stroke="#fff" stroke-width="1.3" marker-end="url(#ahw)"/>`+tYp(-24.5,0.1,-9.4,'IN',2.3,'#fff');
  g+=tYp(22,0.1,4.6,'OUT',2.3,'#fff');
  $('dyn').innerHTML=g;
}
function ui(c){
  $('psV').textContent=c.ps+' psig';$('p1V').textContent=c.p1+' psig';$('demV').textContent=(c.dem*100).toFixed(0)+' %';
  $('roP').textContent=S.p2.toFixed(1)+' psig';$('roQ').textContent=S.qout.toFixed(0)+' SCFH';$('roL').textContent=(S.x*100).toFixed(0)+' %';
  $('roD').textContent=(c.ps-S.p2>=0?'−':'+')+Math.abs(c.ps-S.p2).toFixed(1)+' psi';
  const n=[];let cls='ok';const max=c.ps*1.5;
  if(c.rup){cls='warn';n.push(`Diaphragm ruptured: nothing opposes the spring, so the valve is wide open and outlet pressure is ${S.p2.toFixed(0)} psig${c.dem<0.4?', heading for inlet pressure':''}. Gas is escaping from the vent. Downstream equipment needs its own relief, monitor or slam-shut.`);}
  else if(c.cl&&S.rg==='ext'){cls='warn';n.push(`Control line closed: the regulator is still feeling the ${(S.hold??0).toFixed(1)} psig trapped in the line, not the real outlet pressure (${S.p2.toFixed(1)} psig). It no longer regulates.`);}
  else{
    if(c.dem<0.01){if(c.leak&&S.p2>c.ps+LO(c)+0.5){cls='warn';n.push(`No flow, but outlet pressure keeps creeping up (${S.p2.toFixed(1)} psig): the seat is leaking, so it never locks up.${S.qrel>0?' The token relief is now venting gas.':''}`);}
      else n.push(`Locked up: no flow, outlet ${S.p2.toFixed(1)} psig, slightly above the ${c.ps} psig setpoint, which is normal.`);}
    else{n.push(`Supplying ${S.qout.toFixed(0)} SCFH at ${S.p2.toFixed(1)} psig: ${(c.ps-S.p2).toFixed(1)} psi of droop at ${(S.x*100).toFixed(0)}% lift.`);
      if(S.x>0.97&&c.ps-S.p2>DB(c)*0.95){cls='warn';n.push(c.p1<c.ps+15?`Wide open and still falling: the inlet pressure (${c.p1} psig) is too low to push this much flow through the orifice. Outlet pressure is following the inlet down.`:'Wide open: the demand is beyond the regulator\'s capacity at this inlet pressure. Use a bigger orifice or body, or a pilot-operated regulator.');}}
    if(c.vent){cls='warn';n.push('Vent blocked: air can\'t move in and out above the diaphragm, so it responds slowly. Change the demand and watch it overshoot.');}
  }
  if(S.p2>max){cls='warn';n.push(`Outlet is ${(S.p2/c.ps*100).toFixed(0)}% of setpoint: overpressure for downstream equipment.`);}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
