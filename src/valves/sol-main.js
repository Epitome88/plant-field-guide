const G=1.6,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const MX=pts=>pts.map(p=>[-p[0],p[1]]);
const BR=C.brass,BRD='#8F7518',RUB='#2A2D30',CU='#B87333';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>lerpC('#D3E3F2','#1F548F',Math.min(1,p/200));
const LPL=15.55,STR=2.6;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<pattern id="wind" patternUnits="userSpaceOnUse" width="2.4" height="2.4"><rect width="2.4" height="2.4" fill="#B87333"/><circle cx="1.2" cy="1.2" r=".8" fill="#9A5E25"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=polyS([[-24,-14,-13],[24,-14,-13],[24,6,-13],[-24,6,-13]],`fill="currentColor" opacity=".035"`);
st+=part(1,boxS(-20,20,-9,0,-12,3,['#E2C46A','#C9A227','#D8B85A']));
st+=part(13,poly(sc(vHc(12,3.8,6.5)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(4,6.5,8)),`fill="${C.steel}" ${ES}`));
st+=part(11,boxS(-9,9,-9,0,8,25.4,[C.steelL,C.steel,'#B9C1C9']));
st+=part(12,boxS(-15,-9,-4,0,12,20,['#3A4148','#2A3036','#4B545C'])+boxS(-17,-15,-2.5,-0.5,14.5,17.5,['#5B6670','#3A4148','#7E8893']));
st+=part(9,poly(sc(vHc(3,25.4,27)),`fill="${C.steelD}" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={on:false,ty:'pil',pl:0,y:0,Pc:60,T:25,I:0,t:0,hist:[],ph:0,dirty:true,burnt:false};
const pil=()=>S.ty==='pil';
const zc=()=>2.05+2.2*S.y;
const zpF=()=>pil()?2.85+STR*S.pl:2.6+STR*S.pl;
const zp=()=>pil()?Math.max(zpF(),2.85+2.2*S.y):zpF();
const prof=x=>{const u=Math.min(1,Math.abs(x)/12);return 3+(zc()-3)*(1-u*u);};
const PARTS=[
{n:1,name:'Body',c:'#C9A227',a:()=>[20,0,-10],does:'Brass or stainless body with the inlet, outlet and main seat.',fails:'Pipe sealant or debris in the ports blocks orifices.',tip:'The arrow on the body matters: pilot valves don\'t work backwards.',spec:'Brass, 316 SS; NPT 1/4–2 in.'},
{n:2,name:()=>pil()?'Main seat':'Orifice',c:'#8F7518',a:()=>[3.4,0,0.6],does:()=>pil()?'Big seat the diaphragm closes on.':'Small orifice the plunger seals directly.',fails:'Debris on the seat: leaks closed.',tip:'Orifice size and MOPD are on the nameplate.',spec:'—'},
{n:3,name:'Diaphragm',c:'#2A2D30',show:pil,a:()=>[-10,0,prof(-10)+0.4],does:'Flexible disc that seals the main seat; pressure difference across it opens and closes it.',fails:'Cracks or swells; tears around the bleed hole.',tip:'Replace with the plunger and spring as a kit.',spec:'NBR, EPDM, FKM.'},
{n:4,name:'Bleed orifice',c:'#7FA9D6',show:pil,a:()=>[-7,0,prof(-7)+0.4],does:'Tiny hole that lets inlet pressure into the chamber above the diaphragm.',fails:'Plugs: the valve won\'t close.',tip:'Clean with a fine wire; never drill it bigger.',spec:'About 1/64–1/32 in.'},
{n:5,name:'Pilot orifice',c:'#8F7518',show:pil,a:()=>[0.6,0,zc()+0.6],does:'Small hole through the centre of the diaphragm that the plunger opens and closes.',fails:'Plugs: the valve won\'t open.',tip:'Must be bigger than the bleed orifice, or the chamber can\'t empty.',spec:'—'},
{n:6,name:'Plunger (armature)',c:'#A3ADB7',a:()=>[2,0,zp()+6],does:'Magnetic steel slug pulled up by the coil, with a rubber or PTFE seal in its tip.',fails:'Sticks from dirt or scale; tip seal worn.',tip:'Dirt in the tube stops an AC plunger seating and burns the coil.',spec:'430 stainless.'},
{n:7,name:'Plunger spring',c:'#5B6670',a:()=>[1.4,0,zp()+LPL+1],does:'Pushes the plunger back down when the coil is off.',fails:'Weakens or breaks: slow or no closing.',tip:'—',spec:'Stainless.'},
{n:8,name:'Core tube',c:'#A3ADB7',a:()=>[2.4,0,7.6],does:'Thin non-magnetic tube that the plunger runs in. It seals the fluid in, so the coil stays dry.',fails:'Dented by over-tightening the coil nut: the plunger sticks.',tip:'Hand-tight on the coil nut is usually enough.',spec:'305 or 316 stainless.'},
{n:9,name:'Plug nut and shading coil',c:'#B87333',a:()=>[2.2,0,22],does:'Fixed iron pole the plunger is pulled against. A copper ring on its face (AC only) stops buzzing.',fails:'Broken shading coil: loud buzz and wear.',tip:'A buzzing AC valve that seats properly may have a cracked shading ring.',spec:'—'},
{n:10,name:'Coil',c:'#B87333',a:()=>[5.5,0,16],does:'Copper winding that makes the magnetic field when energised.',fails:'Burns out from overheating: open circuit.',tip:'Measure resistance: open (∞) means burned out.',spec:'120 V AC, 24 V DC etc.; class F or H insulation.'},
{n:11,name:'Coil housing (frame)',c:'#A3ADB7',a:()=>[9,0,20],does:'Steel frame that completes the magnetic circuit around the coil.',fails:'Corroded; nameplate lost.',tip:'Never energise a coil off the valve.',spec:'NEMA 4X / IP65, or explosion-proof.'},
{n:12,name:'Connector',c:'#3A4148',a:()=>[-15,-2,18],does:'DIN plug or conduit hub for the wiring.',fails:'Water ingress; loose terminal.',tip:'Gasket and screw the DIN plug down so it stays sealed.',spec:'DIN 43650 / EN 175301-803, or 1/2 in conduit.'},
{n:13,name:'Bonnet',c:'#A3ADB7',a:()=>[-12,0,5.2],does:'Clamps the diaphragm and holds the core tube.',fails:'Bolts loose: external leak.',tip:'Depressurise before removing.',spec:'—'},
{n:14,name:'Flow path',c:'#3E86C9',a:()=>[16,0,-6],does:'In, under the diaphragm, through the seat and out.',fails:'—',tip:'Fit a strainer upstream of pilot valves.',spec:'—'}
];
const leg=$('legend');
const nm=p=>typeof p.name==='function'?p.name():p.name;
const drawLegend=()=>{leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}${p.show?' (pilot)':''}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');};
let sel=1;drawLegend();const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-82,R:94};let co='';const top=-72,bot=42;
  const all=PARTS.filter(p=>!p.show||p.show()).map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){
    const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+15,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${nm(o.p)}"><line class="lead" x1="${r1(bx+dx/L*7)}" y1="${r1(by+dy/L*7)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="9" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="6.9"/><text x="${bx}" y="${r1(by+2.5)}" text-anchor="middle" style="font-size:7px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=nm(p);$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
function setTy(v){document.querySelectorAll('[data-ty]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.ty===v?'true':'false'));S.ty=v;S.dirty=true;S.y=0;drawLegend();showDetail();}
function select(n,dim=true){sel=n;const p=PARTS[n-1];if(dim&&p.show&&!p.show())setTy('pil');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-ty]').forEach(b=>b.addEventListener('click',()=>setTy(b.dataset.ty)));
$('on').addEventListener('click',()=>{S.on=true;});
$('off').addEventListener('click',()=>{S.on=false;});
$('burn').addEventListener('change',()=>{S.burnt=$('burn').checked;if(!S.burnt)S.T=Math.min(S.T,60);});

// ---------- physics ----------
const cfg=()=>({p1:+$('p1').value,vf:+$('volt').value/100,dirt:$('dirt').checked,bleed:$('bleed').checked,pilot:$('pilot').checked});
const MOPD=c=>(pil()?220:100)*c.vf*c.vf;
function step(dt,c){
  const ener=S.on&&!S.burnt;
  let tgt=0;if(ener&&c.p1<=MOPD(c))tgt=c.dirt?0.85:1;
  S.pl+=(tgt-S.pl)*Math.min(1,dt/0.025);
  const seated=ener&&S.pl>0.98;
  S.I=!ener?0:(seated?0.25*c.vf:0.9*c.vf);
  const Pw=!ener?0:(seated?10*c.vf*c.vf:38*c.vf*c.vf);
  S.T+=(25+Pw*8-S.T)*Math.min(1,dt/6);
  if(S.T>200&&!S.burnt){S.burnt=true;$('burn').checked=true;S.burnMsgT=S.t;}
  if(pil()){const gap=zpF()-(2.85+2.2*S.y),kp=c.pilot?0:42*Math.max(0,Math.min(1,gap/0.8)),kb=c.bleed?0:6;
    S.Pc+=(kb*(c.p1-S.Pc)-kp*S.Pc)*Math.min(0.5,dt);S.Pc=Math.max(0,Math.min(c.p1,S.Pc));
    let yt=Math.max(0,Math.min(1,(c.p1-S.Pc-4)/8));if(yt>S.y)yt=Math.min(yt,Math.max(S.y,S.pl*1.18));
    S.y+=(yt-S.y)*Math.min(1,dt/0.06);
    S.Q=4.0*S.y*Math.sqrt(c.p1);}
  else{S.Pc=c.p1;S.y=S.pl;S.Q=0.6*S.pl*Math.sqrt(c.p1);}
  S.t+=dt;
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.04){S.hist.push({t:S.t,on:S.on?1:0,pl:S.pl,y:S.y,q:S.Q,pc:c.p1>0?S.Pc/c.p1:0});while(S.hist.length&&S.t-S.hist[0].t>15)S.hist.shift();}
}
function chart(){const x0=48,x1=520,tN=S.t,X=t=>x1-(tN-t)/15*(x1-x0);
  const lanes=[['coil',14,30,'#B4235A','on'],['plunger',40,72,'#7E8893','pl'],['main valve',82,114,'#C9A227','y'],['flow',124,170,'#3E86C9','q']];
  const qm=Math.max(5,4*Math.sqrt(250));
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(const L of lanes){g+=`<text x="${x0-4}" y="${(L[1]+L[2])/2+3}" text-anchor="end">${L[0]}</text><line x1="${x0}" y1="${L[2]}" x2="${x1}" y2="${L[2]}" stroke="currentColor" opacity=".15"/>`;
    let d='';S.hist.forEach((h,i)=>{const v=L[4]==='q'?h.q/qm:h[L[4]];d+=(i?'L':'M')+X(h.t).toFixed(1)+','+(L[2]-v*(L[2]-L[1])).toFixed(1);});g+=`<path d="${d}" fill="none" stroke="${L[3]}" stroke-width="2.2"/>`;}
  if(pil()){let d='';S.hist.forEach((h,i)=>{d+=(i?'L':'M')+X(h.t).toFixed(1)+','+(114-h.pc*32).toFixed(1);});g+=`<path d="${d}" fill="none" stroke="#7E6FB5" stroke-width="1.4" stroke-dasharray="4 3"/><text x="${x1+4}" y="88" fill="#7E6FB5">chamber</text><text x="${x1+4}" y="98" fill="#7E6FB5">pressure</text>`;}
  g+=`<text x="${x1}" y="190" text-anchor="end" opacity=".7">last 15 s → now</text></g>`;$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,coT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  const prev=S.pl+S.y;for(let k=0;k<6;k++)step(dt/6,c);
  draw(c,dt);
  if(ts-coT>150&&(Math.abs(S.pl+S.y-prev)>0.01||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-chT>80){chT=ts;chart();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const p1=c.p1,p2=S.Q>0.05?Math.min(p1,p1*0.05+1):0,z_c=zc(),z_p=zp();
  let g='';
  // body cut first, then fluids
  g+=part(1,polyS(Y0([[-20,-12],[20,-12],[20,3],[-20,3]]),`fill="${BR}" ${ES}`)+polyS(Y0([[-20,-12],[20,-12],[20,3],[-20,3]]),`fill="url(#hatchB)"`));
  const inl=pc(p1),outl=pc(p2);
  g+=part(14,rY(-20,-3.4,-3.6,1.6,`fill="${inl}"`)+rY(-10,-3.4,-2.6,3,`fill="${inl}"`)+rY(3.4,10,-2.6,3,`fill="${inl}"`)+rY(-2.6,2.6,-8.6,pil()?2:2,`fill="${outl}"`)+rY(-2.6,20,-8.6,-3.6,`fill="${outl}"`));
  // seat lip
  g+=part(2,rY(-3.4,-2.6,1.2,2,`fill="${BRD}" ${ES}`)+rY(2.6,3.4,1.2,2,`fill="${BRD}" ${ES}`));
  if(!pil())g+=part(2,polyS(Y0([[-3.4,2],[-0.8,2],[-0.8,2.6],[-3.4,2.6]]),`fill="${BRD}" ${ES}`)+polyS(Y0([[0.8,2],[3.4,2],[3.4,2.6],[0.8,2.6]]),`fill="${BRD}" ${ES}`));
  // upper chamber (between diaphragm and bonnet)
  const xs=[];for(let k=0;k<=24;k++)xs.push(-12+24*k/24);
  if(pil()){const top=xs.map(x=>[x,prof(x)+0.8]);g+=part(13,polyS(Y0(top.concat([[12,5.8],[2.6,5.8],[2.6,6.5],[-2.6,6.5],[-2.6,5.8],[-12,5.8]])),`fill="${pc(S.Pc)}"`));}
  else g+=part(13,rY(-12,12,2.6,5.8,`fill="${inl}"`));
  // core tube interior fluid
  g+=part(8,rY(-2.2,2.2,5.8,21,`fill="${pil()?pc(S.Pc):inl}"`));
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,0.3+S.Q*0.06))%1;
  let f='';if(S.Q>0.05){const n=pil()?24:10;for(let k=0;k<n;k++){const u=(S.ph+k/n+((k*37)%11)/110)%1,j=(((k*53)%9)-4)/4;let x,z;
      if(u<0.35){x=-20+u/0.35*14;z=-1+j*2;}else if(u<0.5){const v=(u-0.35)/0.15;x=-6+v*4;z=1+v*(pil()?S.y*1.4:0.6);}else if(u<0.65){const v=(u-0.5)/0.15;x=j*1.6;z=2-v*8;}else{const v=(u-0.65)/0.35;x=v*20;z=-6+j*2;}
      const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".85" fill="#fff" opacity=".85"/>`;}}
  g+=part(14,f);
  // diaphragm
  if(pil()){const bot=xs.map(x=>[x,prof(x)]),top=xs.map(x=>[x,prof(x)+0.8]);
    g+=part(3,polyS(Y0(bot.concat(top.slice().reverse())),`fill="${RUB}" ${ES}`)+polyS(Y0([[-12,3],[-14,3],[-14,3.8],[-12,3.8]]),`fill="${RUB}" ${ES}`)+polyS(Y0([[12,3],[14,3],[14,3.8],[12,3.8]]),`fill="${RUB}" ${ES}`));
    g+=part(4,rY(-7.25,-6.75,prof(-7),prof(-7)+0.8,`fill="${c.bleed?'#6B5A45':pc(p1)}"`));
    g+=part(5,rY(-1.4,-0.5,z_c,z_c+1,`fill="${BRD}" ${ES}`)+rY(0.5,1.4,z_c,z_c+1,`fill="${BRD}" ${ES}`)+rY(-0.5,0.5,z_c,z_c+1,`fill="${c.pilot?'#6B5A45':outl}"`));}
  // bonnet cut
  g+=part(13,cutS(Y0([[-14,3.8],[-12,3.8],[-12,5.8],[-2.6,5.8],[-2.6,8],[-4,8],[-4,6.5],[-14,6.5]]))+cutS(Y0(MX([[-14,3.8],[-12,3.8],[-12,5.8],[-2.6,5.8],[-2.6,8],[-4,8],[-4,6.5],[-14,6.5]]))));
  // core tube walls
  g+=part(8,rY(-2.6,-2.2,8,25.4,`fill="${C.steelL}" ${ES}`)+rY(2.2,2.6,8,25.4,`fill="${C.steelL}" ${ES}`));
  // plunger
  g+=part(6,rY(-2,2,z_p,z_p+LPL,`fill="${C.steel}" ${ES}`)+rY(-2,2,z_p,z_p+LPL,`fill="url(#hatch)"`)+rY(-1.1,1.1,z_p,z_p+0.6,`fill="${RUB}"`));
  // spring
  {const zb=z_p+LPL-2.4,zt=21;let sp='';for(const s of [-1,1]){const pts=[];const n=7;for(let k=0;k<=n;k++)pts.push([s*(k%2?1.4:0.6),0,zb+(zt-zb)*k/n]);sp+=`<path d="${path3(pts)}" fill="none" stroke="#3A4148" stroke-width="1"/>`;}g+=part(7,sp);}
  // plug nut + shading coil
  g+=part(9,cutY(-2.2,2.2,21,27)+rY(-2.2,-1.3,20.6,21,`fill="${CU}" ${ES}`)+rY(1.3,2.2,20.6,21,`fill="${CU}" ${ES}`));
  // coil + housing
  const hot=S.burnt?'#4A2E1A':'url(#wind)';
  g+=part(10,rY(-8,-3,9,24,`fill="${hot}" ${ES}`)+rY(3,8,9,24,`fill="${hot}" ${ES}`));
  if(S.T>120&&!RM){const a=Math.min(0.55,(S.T-120)/200);g+=part(10,rY(-8,-3,9,24,`fill="#FF5A2A" opacity="${a.toFixed(2)}"`)+rY(3,8,9,24,`fill="#FF5A2A" opacity="${a.toFixed(2)}"`));}
  g+=part(11,cutY(-9,-8,8,25.4)+cutY(8,9,8,25.4)+cutY(-9,-2.6,24,25.4)+cutY(2.6,9,24,25.4)+cutY(-9,-2.6,8,9)+cutY(2.6,9,8,9));
  if(S.on&&!S.burnt&&S.pl<0.98&&!RM){const a=Math.sin(performance.now()/16)*0.6;const q=P(11*G,0,(22+a)*G);g+=`<text x="${r1(q[0])}" y="${r1(q[1])}" font-family="IBM Plex Mono, monospace" font-size="5" font-weight="700" fill="#B4235A">HMMM</text>`;}
  g+=`<path d="${path3([[-19,0,-1],[-12,0,-1]])}" stroke="#fff" stroke-width="1.2" marker-end="url(#ahw)"/>`+tYp(-15.5,0.1,0.5,'IN',2.1,'#fff');
  $('dyn').innerHTML=g;
}
function ui(c){
  $('p1V').textContent=c.p1+' psi';$('voltV').textContent=(c.vf*120).toFixed(0)+' V ('+(c.vf*100).toFixed(0)+' %)';
  $('roL').textContent=(S.pl*100).toFixed(0)+' % · '+(S.y*100).toFixed(0)+' %';
  $('roQ').textContent=S.Q.toFixed(1)+' gpm';
  $('roC').textContent=(S.burnt?'open circuit':S.I.toFixed(2)+' A')+' · '+S.T.toFixed(0)+' °C';
  $('roPc').textContent=pil()?S.Pc.toFixed(0)+' psi':'—';
  const n=[];let cls='ok';const mo=MOPD(c);
  if(S.on){
    if(S.burnt){cls='warn';n.push(S.burnMsgT!==undefined&&S.t-S.burnMsgT<20?'The coil overheated and burned out: it\'s now an open circuit and the valve has closed.':'Coil burned out: no current, no magnetic pull. A meter across the coil reads open circuit.');}
    else if(c.p1>mo){cls='warn';n.push(`${c.p1} psi differential is above the MOPD (${mo.toFixed(0)} psi at ${(c.vf*100).toFixed(0)}% voltage): the magnet can't lift the plunger. The AC coil keeps drawing inrush current (${S.I.toFixed(2)} A) and is heating up (${S.T.toFixed(0)} °C).`);}
    else if(c.dirt){cls='warn';n.push(`Dirt in the core tube stops the plunger seating against the plug nut: it hums, draws inrush current and heats up (${S.T.toFixed(0)} °C).`);}
    else if(pil()&&c.pilot){cls='warn';n.push('The plunger has lifted, but the pilot orifice is plugged, so the chamber can\'t empty and the diaphragm stays shut.');}
    else if(pil()&&S.y<0.05&&c.p1<4.5){cls='warn';n.push(`Only ${c.p1} psi across the valve: below the minimum differential, so there isn't enough pressure to lift the diaphragm. Use a direct-acting or assisted-lift valve for low pressure.`);}
    else if(pil()&&S.y<0.95&&c.p1<12){cls='warn';n.push(`Only partly open (${(S.y*100).toFixed(0)}%): ${c.p1} psi is barely above the minimum differential.`);}
    else n.push(`Open: ${S.Q.toFixed(1)} gpm. Plunger seated against the plug nut; the coil has dropped to its holding current (${S.I.toFixed(2)} A) and runs at ${S.T.toFixed(0)} °C.`);
    if(c.vf<0.86&&!S.burnt)n.push('Low voltage: magnetic pull falls with the square of the voltage, so MOPD drops fast.');}
  else{if(pil()&&c.bleed&&S.y>0.1){cls='warn';n.push('Coil off, but the valve is still open: the plugged bleed orifice can\'t refill the chamber above the diaphragm, so nothing pushes it back down.');}
    else if(S.y>0.02)n.push('Closing: the plunger has dropped and the chamber is refilling through the bleed orifice.');
    else n.push(`Closed. Press Energise coil. MOPD at this voltage: ${mo.toFixed(0)} psi.`);}
  if(S.T>155&&!S.burnt){cls='warn';n.push('Coil above its class F limit (155 °C).');}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
