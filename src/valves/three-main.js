const G=1.55,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const BRD='#8F7518',RUB='#2A2D30';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const tc=T=>lerpC('#4A8FD0','#D64545',(T-105)/75);
const TH=180,TR=110,CV=12,CVL=15,DP=25;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=polyS([[-24,-16,-17],[24,-16,-17],[24,6,-17],[-24,6,-17]],`fill="currentColor" opacity=".035"`);
// B flange and neck (below body)
st+=part(3,poly(sc(vHc(6.5,-16.5,-13.5)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(4.8,-13.5,-11)),`fill="${C.steel}" ${ES}`));
st+=part(2,poly(sc(xH(-20,-17,6.5)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-17,-14,4.8)),`fill="${C.steel}" ${ES}`));
st+=part(1,boxS(-14,14,-9,0,-11,13,[C.steelL,C.steel,'#B9C1C9']));
st+=part(4,poly(sc(xH(14,17,4.8)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(17,20,6.5)),`fill="${C.steel}" ${ES}`));
st+=part(9,poly(sc(vHc(5.5,13,18.5)),`fill="${C.steel}" ${ES}`));
st+=part(11,boxS(-7,-5,-2,0,18.5,25,[C.steelL,C.steel,'#B9C1C9'])+boxS(5,7,-2,0,18.5,25,[C.steelL,C.steel,'#B9C1C9']));
st+=part(12,boxS(-9,9,-9,5,25,35,['#E7E9EB','#B9C1C9','#D3D8DD'])+boxS(-4,4,-6,2,35,37,['#9AA3AC','#7E8893','#8C959E']));
st+=part(12,tYp(0.5,5,30,'ACTUATOR',2.4,'#5B6670'));
st+=part(13,rY(7,8.4,18.8,24.6,`fill="#F2F0EA" ${ES}`)+tYp(7.7,0.05,19.4,'A',1.8,'#2a2f35')+tYp(7.7,0.05,23,'B',1.8,'#2a2f35'));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={md:'mix',ch:'lin',pos:0.5,s:0.5,t:0,hist:[],ph:0,dirty:true,chat:0,bang:0,bangT:-9,qa:0,qb:0,q:0};
const zb=()=>-4+5*(1-S.s);
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',a:()=>[13,0,-9],does:'Cast body with three ports and two seats; internal walls keep the A, B and AB chambers apart.',fails:'Erosion at the seats; cracked by freezing.',tip:'Port letters are cast or stamped on the body. Read them before piping.',spec:'Cast iron or bronze (HVAC), carbon or stainless steel (process); 1/2–12 in.'},
{n:2,name:()=>S.md==='mix'?'Port A (inlet)':'Port A (outlet)',c:'#D64545',a:()=>[-18,0,4.4],does:()=>S.md==='mix'?'Hot supply comes in here; it reaches the middle chamber through the upper seat.':'Flow leaves here to the coil when the upper seat is open.',fails:'Piped to the wrong line: control works backwards.',tip:'On a coil, A is normally the coil and B the bypass.',spec:'Flanged, threaded or sweat.'},
{n:3,name:()=>S.md==='mix'?'Port B (inlet)':'Port B (outlet)',c:'#4A8FD0',a:()=>[4.8,0,-15],does:()=>S.md==='mix'?'Cooler return water comes in here through the lower seat.':'Bypass outlet: flow skips the coil.',fails:'Bypass unbalanced: total flow changes with position.',tip:'Put a balancing valve in the bypass line.',spec:'—'},
{n:4,name:()=>S.md==='mix'?'Port AB (outlet)':'Port AB (inlet)',c:'#9B6FB0',a:()=>[18,0,4.4],does:()=>S.md==='mix'?'Common outlet: the blend of A and B.':'Common inlet from the pump.',fails:'—',tip:'AB always carries the full flow.',spec:'—'},
{n:5,name:'Upper seat (A)',c:BRD,a:()=>[-3.8,0,5.6],does:'Seat the top of the plug closes against to shut port A.',fails:'Wire-drawn or scaled: A leaks when it should be shut.',tip:'Leakage classes are in ANSI/FCI 70-2; HVAC 3-ways are often Class III–IV.',spec:'Bronze or stainless; screwed-in rings on larger valves.'},
{n:6,name:'Lower seat (B)',c:BRD,a:()=>[3.8,0,-5.6],does:'Seat the bottom of the plug closes against to shut port B.',fails:'Worn: B leaks at full A.',tip:'The two seats share one plug: the valve can never shut both.',spec:'—'},
{n:7,name:'Plug',c:'#C9A227',a:()=>[-4.6,0,zb()+1.5],does:'Double-faced plug between the seats. Its contoured skirts set how flow changes with stroke on each port.',fails:'Worn faces; loose on the stem.',tip:'Different contours top and bottom give different characteristics on A and B.',spec:'Brass, bronze or stainless.'},
{n:8,name:'Stem',c:'#C9A227',a:()=>[0.7,0,10],does:'Connects the plug to the actuator.',fails:'Scored or scaled: sticks and leaks at the packing.',tip:'A bent stem binds at one end of the stroke.',spec:'Stainless, polished.'},
{n:9,name:'Bonnet',c:'#A3ADB7',a:()=>[-5.5,0,16],does:'Closes the top of the body and holds the packing.',fails:'Gasket leak.',tip:'Drain the valve before removing it.',spec:'—'},
{n:10,name:'Packing',c:RUB,a:()=>[2.2,0,16.4],does:'Seals around the moving stem.',fails:'Leaks, or too tight so the stem sticks.',tip:'Spring-loaded PTFE V-rings on most HVAC valves; replace, don\'t over-tighten.',spec:'PTFE V-ring, EPDM O-rings.'},
{n:11,name:'Yoke',c:'#A3ADB7',a:()=>[-6,-1,22],does:'Holds the actuator on the bonnet.',fails:'Loose mounting: lost stroke.',tip:'—',spec:'—'},
{n:12,name:'Actuator',c:'#D3D8DD',a:()=>[-9,-2,32],does:'Electric or pneumatic linear actuator that strokes the stem to follow the control signal.',fails:'Burned motor; stripped gears; wrong direction setting.',tip:'Check the direct/reverse action switch when commissioning.',spec:'0–10 V or 4–20 mA; spring return for fail-safe.'},
{n:13,name:'Position indicator',c:'#F2F0EA',a:()=>[8.4,0,21.5],does:'Pointer on the stem coupling shows which port is open.',fails:'Coupling slipped: indicator lies.',tip:'Compare indicator with signal to find a stuck stem.',spec:'—'},
{n:14,name:'Flow path',c:'#3E86C9',a:()=>[-9,0,8],does:()=>S.md==='mix'?'A and B flow in through their seats and leave blended through AB.':'AB flow splits through the two seats to A and B.',fails:'—',tip:'Total flow stays nearly constant with linear ports.',spec:'—'}
];
const leg=$('legend');
const nm=p=>typeof p.name==='function'?p.name():p.name;
const tx=v=>typeof v==='function'?v():v;
let sel=1;
const drawLegend=()=>{leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');};
drawLegend();
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-72,R:100};let co='';const top=-66,bot=60;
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
const setSeg=(attr,v)=>document.querySelectorAll(`[data-${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o.dataset[attr]===v?'true':'false'));
document.querySelectorAll('[data-md]').forEach(b=>b.addEventListener('click',()=>{S.md=b.dataset.md;setSeg('md',S.md);S.dirty=true;drawLegend();showDetail();$('mixbody').disabled=S.md!=='div';$('mixbody').parentElement.style.opacity=S.md==='div'?1:.5;}));
document.querySelectorAll('[data-ch]').forEach(b=>b.addEventListener('click',()=>{S.ch=b.dataset.ch;setSeg('ch',S.ch);}));
$('mixbody').disabled=true;$('mixbody').parentElement.style.opacity=.5;

// ---------- model ----------
const cfg=()=>({sig:+$('sig').value/100,wear:$('wear').checked,stuck:$('stuck').checked,swap:$('swap').checked,mb:$('mixbody').checked&&S.md==='div'});
const fch=(u,ch)=>ch==='lin'?u:(Math.pow(30,u)-1)/29;
const coilOut=q=>Math.min(1,(1-Math.exp(-3*q/46.9))/(1-Math.exp(-3)));
function step(dt,c){
  if(!c.stuck){const d=c.sig-S.pos,v=dt/6;S.pos+=Math.max(-v,Math.min(v,d));}
  // chatter: mixing body in diverting service, flow over plug pulls it onto a nearby seat
  let s=S.pos;S.chat=0;
  if(c.mb){const gapA=S.pos,gapB=1-S.pos,g=Math.min(gapA,gapB);
    if(g<0.16&&g>0.002){S.ph+=dt*7;const cyc=S.ph%1;const amp=cyc<0.45?1:0;S.chat=1;s=gapA<gapB?S.pos*(1-amp):S.pos+(1-S.pos)*amp;
      if(amp&&!S.wasShut){S.bang++;S.bangT=S.t;}S.wasShut=!!amp;}else S.wasShut=false;}
  S.s=s;
  const lk=c.wear?0.07:0.0015;
  const fa=Math.max(lk,fch(s,S.ch)),fb=Math.max(lk,fch(1-s,S.ch));
  const cvt=CV*(fa+fb);const q=Math.sqrt(DP/(1/(CVL*CVL)+1/(cvt*cvt)));
  S.q+=(q-S.q)*Math.min(1,dt/0.15);
  S.qa=S.q*fa/(fa+fb);S.qb=S.q-S.qa;
  // physical routing: with swap, port A pipe is connected where B should be
  if(S.md==='mix'){const tA=c.swap?TR:TH,tB=c.swap?TH:TR;S.TA=tA;S.TB=tB;S.Tab=(S.qa*tA+S.qb*tB)/Math.max(1e-6,S.q);S.pv=S.Tab;}
  else{const qCoil=c.swap?S.qb:S.qa;S.qcoil=qCoil;S.pv=coilOut(qCoil)*100;S.TA=S.TB=S.Tab=TH;}
  S.t+=dt;
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.04){S.hist.push({t:S.t,sig:c.sig,s:S.s,qa:S.qa,qb:S.qb,pv:S.pv});while(S.hist.length&&S.t-S.hist[0].t>15)S.hist.shift();}
}
function chart(){const x0=74,x1=470,tN=S.t,X=t=>x1-(tN-t)/15*(x1-x0);
  const mix=S.md==='mix';
  const lanes=[['position',10,48],['flow',62,112],[mix?'supply °F':'coil heat',126,176]];
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(const L of lanes)g+=`<text x="${x0-4}" y="${(L[1]+L[2])/2+3}" text-anchor="end">${L[0]}</text><line x1="${x0}" y1="${L[2]}" x2="${x1}" y2="${L[2]}" stroke="currentColor" opacity=".15"/><line x1="${x0}" y1="${L[1]}" x2="${x1}" y2="${L[1]}" stroke="currentColor" opacity=".07"/>`;
  const line=(f,y0,y1,col,w,da)=>{let d='';S.hist.forEach((h,i)=>{d+=(i?'L':'M')+X(h.t).toFixed(1)+','+(y1-Math.max(0,Math.min(1,f(h)))*(y1-y0)).toFixed(1);});return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;};
  g+=line(h=>h.sig,10,48,'#7E8893',1.4,'4 3')+line(h=>h.s,10,48,'#C9A227',2.2);
  const qm=50;g+=line(h=>h.qa/qm,62,112,'#D64545',2)+line(h=>h.qb/qm,62,112,'#4A8FD0',2)+line(h=>(h.qa+h.qb)/qm,62,112,'#9B6FB0',2.2);
  g+=mix?line(h=>(h.pv-100)/90,126,176,'#E07B39',2.2):line(h=>h.pv/100,126,176,'#E07B39',2.2);
  const lab=(y,c,t)=>`<text x="${x1+6}" y="${y}" fill="${c}">${t}</text>`;
  g+=lab(22,'#7E8893','signal')+lab(34,'#C9A227','stem')+lab(74,'#D64545','A')+lab(86,'#4A8FD0','B')+lab(98,'#9B6FB0','total AB')+lab(150,'#E07B39',mix?'blend':'heat');
  g+=`<text x="${x0}" y="${126-2}" opacity=".6">${mix?'190':'100 %'}</text><text x="${x0}" y="${62-2}" opacity=".6">50 gpm</text>`;
  g+=`<text x="${x1}" y="196" text-anchor="end" opacity=".7">last 15 s → now</text></g>`;$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,coT=0,chT=0,lastZ=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<5;k++)step(dt/5,c);
  draw(c,dt);
  if(ts-coT>150&&(Math.abs(zb()-lastZ)>0.15||S.dirty)){coT=ts;lastZ=zb();S.dirty=false;callouts();}
  if(ts-chT>80){chT=ts;chart();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
let pph=0;
function draw(c,dt){
  const z0=zb(),zt=z0+3,mix=S.md==='mix';
  const cA=tc(S.TA),cB=tc(S.TB),cAB=tc(S.Tab);
  let g='';
  // body cut face
  const BODY=[[-14,-11],[14,-11],[14,13],[-14,13]];
  g+=part(1,cutS(BODY.map(p=>[p[0],0,p[1]])));
  // flanges/necks cut faces
  g+=part(2,cutY(-20,-17,-6.5,6.5)+cutY(-17,-14,-4.8,4.8));
  g+=part(4,cutY(14,17,-4.8,4.8)+cutY(17,20,-6.5,6.5));
  g+=part(3,cutY(-6.5,6.5,-16.5,-13.5)+cutY(-4.8,4.8,-13.5,-11));
  // cavities
  g+=part(14,rY(-20,-7,-3.5,3.5,`fill="${cA}"`)+rY(-11,-7,-3.5,10,`fill="${cA}"`)+rY(-11,8,6,10,`fill="${cA}"`)+rY(-3,3,4,6,`fill="${S.s>0.01?cA:cA}"`));
  g+=part(14,rY(-5.5,12,-4,4,`fill="${cAB}"`)+rY(12,20,-3.5,3.5,`fill="${cAB}"`));
  g+=part(14,rY(-8,8,-10,-6,`fill="${cB}"`)+rY(-3.5,3.5,-16.5,-10,`fill="${cB}"`)+rY(-3,3,-6,-4,`fill="${cB}"`));
  // seat rings
  g+=part(5,rY(-4.4,-3,4,6,`fill="${BRD}" ${ES}`)+rY(3,4.4,4,6,`fill="${BRD}" ${ES}`));
  g+=part(6,rY(-4.4,-3,-6,-4,`fill="${BRD}" ${ES}`)+rY(3,4.4,-6,-4,`fill="${BRD}" ${ES}`));
  // particles
  if(!RM)pph=(pph+dt*0.5)%1;
  const pts=(path,n,dir)=>{let f='';const L=[];let tot=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);L.push(l);tot+=l;}
    for(let k=0;k<n;k++){let u=(pph*(1+0.3*(k%3))+k/n)%1;if(dir<0)u=1-u;let d=u*tot,i=0;while(i<L.length-1&&d>L[i]){d-=L[i];i++;}const r=d/L[i];const a=path[i],b=path[i+1];const j=(((k*37)%7)-3)*0.35;
      const x=a[0]+(b[0]-a[0])*r+(a[1]===b[1]?0:j),z=a[1]+(b[1]-a[1])*r+(a[0]===b[0]?0:j);const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".8" fill="#fff" opacity=".85"/>`;}return f;};
  const dir=mix?1:-1;
  const pA=[[-20,0],[-9,0],[-9,8],[0,8],[0,zt+0.6>4?4:4],[0,4],[1.5,1],[20,0]];
  const pB=[[0,-16.5],[0,-8],[0,-4],[1.5,-1.5],[20,0]];
  let f='';const nA=Math.round(S.qa/3),nB=Math.round(S.qb/3);if(S.qa>0.3)f+=pts(pA,Math.max(2,nA),dir);if(S.qb>0.3)f+=pts(pB,Math.max(2,nB),dir);
  g+=part(14,f);
  // plug (3D back half then cut face)
  g+=part(7,poly(sc(vHc(4.6,z0,zt)),`fill="#C9A227" ${ES}`)+rY(-4.6,4.6,z0,zt,`fill="#C9A227" ${ES}`)+rY(-4.6,4.6,z0,zt,`fill="url(#hatch)"`));
  if(S.chat&&S.t-S.bangT<0.12){const q=P((S.s<0.5?6:6)*G,0,(S.s<0.5?5:-5)*G);g+=`<text x="${r1(q[0])}" y="${r1(q[1])}" font-family="IBM Plex Mono, monospace" font-size="5" font-weight="700" fill="#B4235A">BANG</text>`;}
  // stem
  g+=part(8,rY(-0.7,0.7,zt,zt+20,`fill="#DCC06A" ${ES}`));
  // bonnet cut + packing
  g+=part(9,cutY(-5.5,-2.6,13,18.5)+cutY(2.6,5.5,13,18.5)+cutY(-2.6,-0.7,13,14)+cutY(0.7,2.6,13,14)+cutY(-2.6,-0.7,17.4,18.5)+cutY(0.7,2.6,17.4,18.5));
  g+=part(10,rY(-2.6,-0.7,14,17.4,`fill="${RUB}" ${ES}`)+rY(0.7,2.6,14,17.4,`fill="${RUB}" ${ES}`));
  // coupling + pointer
  const zc=zt+19.3;
  g+=part(13,rY(-1.8,1.8,zc-1,zc+1,`fill="${C.steelD}" ${ES}`)+polyS([[1.8,0,zc-0.3],[7.2,0,zc-0.3],[7.6,0,zc],[7.2,0,zc+0.3],[1.8,0,zc+0.3]],`fill="#E0533A" ${ES}`));
  // port labels
  g+=tYp(-18.5,0.1,7.6,'A',3.2,'currentColor')+tYp(18.5,0.1,7.6,'AB',3.2,'currentColor')+tYp(-8.5,0.1,-15.6,'B',3.2,'currentColor');
  // arrows
  const ar=(a,b)=>`<path d="${path3([[a[0],0,a[1]],[b[0],0,b[1]]])}" stroke="#fff" stroke-width="1" marker-end="url(#ahw)"/>`;
  if(mix){g+=ar([-19.5,-1.6],[-15,-1.6])+ar([15,-1.6],[19.5,-1.6])+ar([-2,-15.5],[-2,-12]);}
  else{g+=ar([-15,-1.6],[-19.5,-1.6])+ar([19.5,-1.6],[15,-1.6])+ar([-2,-12],[-2,-15.5]);}
  $('dyn').innerHTML=g;
}
function ui(c){
  const mix=S.md==='mix';
  $('sigV').textContent=Math.round(c.sig*100)+' %';
  $('roS').textContent=Math.round(c.sig*100)+' % · '+Math.round(S.s*100)+' %';
  $('roAL').textContent=mix?'Flow in A · in B':'Flow out A · out B';
  $('roA').textContent=S.qa.toFixed(1)+' · '+S.qb.toFixed(1)+' gpm';
  $('roB').textContent=S.q.toFixed(1)+' gpm';
  $('roTL').textContent=mix?'Supply to the load':'Coil heat output';
  $('roT').textContent=mix?S.Tab.toFixed(0)+' °F':S.pv.toFixed(0)+' %';
  const n=[];let cls='ok';
  if(c.stuck&&Math.abs(c.sig-S.pos)>0.03){cls='warn';n.push(`Stem stuck at ${Math.round(S.pos*100)}%: the signal says ${Math.round(c.sig*100)}% but the indicator hasn't moved. Check for scale on the stem, over-tight packing, or a failed actuator.`);}
  if(c.mb&&S.chat){cls='warn';n.push(`Chatter: in diverting service this mixing body has flow coming over the plug. Within about 15% of a seat the flow pulls the plug shut, the actuator drags it back, and it slams again (${S.bang} slams so far). Fit a diverting body, or a mixing valve in the return line.`);}
  if(c.swap){cls='warn';n.push(mix?'A and B are piped backwards: the hot supply is on B, so opening A makes the supply cooler. The controller will drive the valve the wrong way.':'A and B are piped backwards: port A goes to the bypass, so opening A starves the coil. Control action is reversed.');}
  if(c.wear&&(S.s<0.02||S.s>0.98)){cls='warn';n.push(`Worn plug and seats: the "closed" port still passes ${(Math.min(S.qa,S.qb)).toFixed(1)} gpm.`+(mix?' The supply can\'t reach full hot or full cold.':' The coil keeps heating with the valve at full bypass.'));}
  if(S.ch==='eq'&&S.s>0.15&&S.s<0.85){n.push(`Equal-percentage on both ports: at ${Math.round(S.s*100)}% each port is far below half capacity, so total flow has dropped to ${S.q.toFixed(0)} gpm (vs about 47 gpm at the ends). The load and pump see that swing.`);if(cls==='ok')cls='warn';}
  if(!n.length){
    if(mix)n.push(`Mixing: ${S.qa.toFixed(1)} gpm of ${S.TA} °F water through A blends with ${S.qb.toFixed(1)} gpm of ${S.TB} °F through B, giving ${S.Tab.toFixed(0)} °F to the load. Total flow stays at ${S.q.toFixed(0)} gpm.`);
    else n.push(`Diverting: ${S.q.toFixed(0)} gpm from the pump splits ${S.qa.toFixed(1)} gpm to the coil (A) and ${S.qb.toFixed(1)} gpm through the bypass (B). The coil gives ${S.pv.toFixed(0)}% of its output; notice it isn't proportional to flow.`);
    if(Math.abs(c.sig-S.pos)>0.02)n.push('Actuator moving…');}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
