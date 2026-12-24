const G=1.75,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const tXp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${-K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,18).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,18)));
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>lerpC('#BFD8EE','#1F548F',Math.min(1,Math.max(0,p)/110));
const MOT='#4E7DB0',OPEN='#2F9E5B',SHUT='#D64545';
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-44,-14,-20],[38,-14,-20],[38,16,-20],[-44,16,-20]],`fill="currentColor" opacity=".04"`);
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={cf:'one',md:'thr',Q:0,Qa:0,Qb:0,H:0,s:1,o:1,ph:0,t:0,kW:0,dirty:true,Ha:0,Hb:0,vdp:0,back:0};
const PARTS=[
{n:1,name:'Suction tank',c:'#A3ADB7',a:()=>[-40,-1,-8],does:'Supplies the pumps; its level is one end of the static head.',fails:'Low level: vortexing and air into the pumps.',tip:'Keep enough submergence over the outlet to stop vortices.',spec:'—'},
{n:2,name:'Suction header and valves',c:'#A3ADB7',a:()=>[-20,-1,-12.6],does:'Feeds both pumps; isolation valves let one pump be removed.',fails:'Valves left partly closed starve a pump.',tip:'Suction isolation valves are fully open or fully shut, never throttled.',spec:'—'},
{n:3,name:'Pump A',c:'#A3ADB7',a:()=>[-12,-6,-10.5],does:'Duty pump.',fails:'See page 01.',tip:'Read its discharge gauge against the curve to find its flow.',spec:'300 gpm at 100 ft.'},
{n:4,name:'Pump B',c:'#A3ADB7',a:()=>[-12,4,-10.5],does:'Second pump: standby, parallel duty or series booster.',fails:'A weaker pump gets dead-headed in parallel.',tip:'Rotate duty and standby to even out wear.',spec:'Identical to A.'},
{n:5,name:'Check valves',c:'#5B6670',a:()=>[-10.5,4,-5.4],does:'Stop backflow through an idle pump.',fails:'Stuck open: flow recirculates through the idle pump.',tip:'Page 12 covers non-slam check valves for pump discharges.',spec:'Dual-plate or swing.'},
{n:6,name:'Discharge isolation valves',c:'#5B6670',a:()=>[-10.5,-6,-1.4],does:'Isolate each pump for maintenance.',fails:'Used to throttle: wear and waste.',tip:'Close only after the pump has stopped.',spec:'Gate or butterfly.'},
{n:7,name:'Pressure gauges',c:'#F4F1EA',a:()=>[-8.6,-6,-6.6],does:'Discharge pressure on each pump.',fails:'Plugged snubber: reading frozen.',tip:'(Discharge − suction pressure) × 2.31 = head in feet of water; find it on the curve.',spec:'0–100 psi.'},
{n:8,name:'Flow meter',c:'#2F9E5B',a:()=>[4,-1,4],does:'Measures the total flow for control.',fails:'See the Instrumentation guide (magnetic flowmeter).',tip:'Straight pipe before it for accuracy.',spec:'Magmeter.'},
{n:9,name:'Control valve',c:'#5B6670',a:()=>[12,-1,4.4],does:'Throttles flow by adding resistance.',fails:'Wastes energy when the pump is oversized.',tip:'If it lives below 30% open, the pump is too big.',spec:'Globe or V-ball.'},
{n:10,name:'VFD',c:'#3A4148',a:()=>[5,11,-9],does:'Changes motor speed so the pump makes only the head needed.',fails:'Minimum speed set too low: no flow against the static head.',tip:'On high-static systems the savings are smaller than the cube law suggests.',spec:'Variable frequency drive, 15 hp each.'},
{n:11,name:'Delivery tank',c:'#A3ADB7',a:()=>[35,-1,16],does:'Raised tank; its level sets the static head.',fails:'Higher level = more static head = less flow.',tip:'Static head is level difference, not pipe length.',spec:'—'},
{n:12,name:'Series crossover',c:'#D9731F',a:()=>[-16,-1,-4],does:'Pipes pump A\'s discharge into pump B\'s suction to run them in series.',fails:'Valves set wrong: one pump dead-heads the other.',tip:'Pump B\'s seal now sees A\'s discharge pressure.',spec:'—'}
];
const leg=$('legend');const nm=p=>p.name;const tx=v=>typeof v==='function'?v():v;let sel=1;
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-88,R:112};let co='';const top=-42,bot=62;
  const all=PARTS.map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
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
function select(n,dim=true){sel=n;svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
const setSeg=(attr,v)=>document.querySelectorAll(`[data-${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o.dataset[attr]===v?'true':'false'));
document.querySelectorAll('[data-cf]').forEach(b=>b.addEventListener('click',()=>{S.cf=b.dataset.cf;setSeg('cf',S.cf);syncFaults();}));
document.querySelectorAll('[data-md]').forEach(b=>b.addEventListener('click',()=>{S.md=b.dataset.md;setSeg('md',S.md);}));
function syncFaults(){const par=S.cf==='par';$('chk').disabled=!par;$('chk').parentElement.style.opacity=par?1:.5;const two=S.cf!=='one';$('wornB').disabled=!two;$('wornB').parentElement.style.opacity=two?1:.5;}

// ---------- model ----------
const H0=125,A0=25/90000,KF=2.5e-4,KV0=1.67e-4,KBK=2.2e-3;
const cfg=()=>({qsp:+$('qsp').value,hs:+$('hs').value,wornB:$('wornB').checked&&S.cf!=='one',chk:$('chk').checked&&S.cf==='par',foul:$('foul').checked});
const pa=()=>({h0:H0,a:A0}),pb=c=>c.wornB?{h0:H0*0.86,a:A0*1.15}:{h0:H0,a:A0};
const qAt=(p,s,H)=>{const v=(s*s*p.h0-H)/p.a;return v>0?Math.sqrt(v):0;};
const kv=o=>o>=0.999?0:KV0/(o*o)-KV0;
const ksys=(c,o)=>KF*(c.foul?2:1)+KV0+kv(o);
// solve for operating point for given speed s and valve o
function op(c,s,o){const k=ksys(c,o),A=pa(),B=pb(c);
  if(S.cf==='ser'){const a=A.a+B.a+k,h=s*s*(A.h0+B.h0)-c.hs;const Q=h>0?Math.sqrt(h/a):0;const Ha=Math.max(0,s*s*A.h0-A.a*Q*Q),Hb=Math.max(0,s*s*B.h0-B.a*Q*Q);return {Q,Qa:Q,Qb:Q,H:Ha+Hb,Ha,Hb,back:0};}
  let lo=c.hs,hi=s*s*Math.max(A.h0,B.h0)*1.0001;if(hi<=lo){return {Q:0,Qa:0,Qb:0,H:s*s*A.h0,Ha:s*s*A.h0,Hb:s*s*B.h0,back:0};}
  const f=H=>{let q=qAt(A,s,H);if(S.cf==='par'){if(c.chk)q-=Math.sqrt(Math.max(0,H)/KBK);else q+=qAt(B,s,H);}return q-Math.sqrt(Math.max(0,(H-c.hs)/k));};
  if(f(lo)<0){return {Q:0,Qa:qAt(A,s,lo),Qb:0,H:lo,Ha:lo,Hb:lo,back:0};}
  for(let i=0;i<50;i++){const m=(lo+hi)/2;if(f(m)>0)lo=m;else hi=m;}
  const H=(lo+hi)/2,Qa=qAt(A,s,H),back=S.cf==='par'&&c.chk?Math.sqrt(H/KBK):0,Qb=S.cf==='par'&&!c.chk?qAt(B,s,H):0;
  return {Q:Math.max(0,Qa+Qb-back),Qa,Qb:back>0?-back:Qb,H,Ha:H,Hb:H,back};}
function control(c,md){let s=1,o=1,r;
  if(md==='thr'){r=op(c,1,1);if(r.Q>c.qsp){let lo=0.02,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(op(c,1,m).Q>c.qsp)hi=m;else lo=m;}o=(lo+hi)/2;r=op(c,1,o);}}
  else{r=op(c,1,1);if(r.Q>c.qsp){let lo=0.3,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(op(c,m,1).Q>c.qsp)hi=m;else lo=m;}s=(lo+hi)/2;r=op(c,s,1);}}
  return {s,o,r};}
function bhp1(s,Q,H,worn){return Q<=0?4.4*s*s*s*(worn?1.05:1):(4.4*s*s*s+Q*H/3960*0.7)*(worn?1.12:1);}
function power(c,md,k){const r=k.r,s=k.s;let b=0;
  if(S.cf==='one')b=bhp1(s,r.Qa,r.Ha);
  else if(S.cf==='ser')b=bhp1(s,r.Q,r.Ha)+bhp1(s,r.Q,r.Hb,c.wornB);
  else b=bhp1(s,r.Qa,r.H)+(c.chk?0:bhp1(s,Math.max(0,r.Qb),r.H,c.wornB));
  return b*0.746/0.93/(md==='vfd'?0.97:1);}
function step(dt,c){S.t+=dt;const k=control(c,S.md);
  S.s+=(k.s-S.s)*Math.min(1,dt/0.6);S.o+=(k.o-S.o)*Math.min(1,dt/0.6);
  const r=op(c,S.s,S.o);const f=Math.min(1,dt/0.5);
  S.Q+=(r.Q-S.Q)*f;S.Qa+=(r.Qa-S.Qa)*f;S.Qb+=(r.Qb-S.Qb)*f;S.H+=(r.H-S.H)*f;S.Ha=r.Ha;S.Hb=r.Hb;S.back=r.back;
  S.vdp=kv(S.o)*S.Q*S.Q;S.kW=power(c,S.md,{s:S.s,r});
  S.kWthr=power(c,'thr',control(c,'thr'));S.kWvfd=power(c,'vfd',control(c,'vfd'));
  if(!RM)S.ph=(S.ph+dt*0.9)%1;}
function chart(c){const x0=56,x1=470,QM=700,X=q=>x0+q/QM*(x1-x0);
  const t0=12,t1=190,HM=Math.max(150,c.hs+60,S.cf==='ser'?260:0),Y=h=>t1-Math.max(0,Math.min(h,HM))/HM*(t1-t0);
  const b0=216,b1=290,KM=40,YK=k=>b1-Math.max(0,Math.min(k,KM))/KM*(b1-b0);
  const s=S.s,A=pa(),B=pb(c);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let q=0;q<=QM;q+=100)g+=`<line x1="${X(q)}" y1="${t0}" x2="${X(q)}" y2="${b1}" stroke="currentColor" opacity=".07"/><text x="${X(q)}" y="${b1+12}" text-anchor="middle">${q}</text>`;
  const hstep=HM>200?100:50;for(let h=0;h<=HM;h+=hstep)g+=`<text x="${x0-4}" y="${Y(h)+3}" text-anchor="end">${h}</text>`;
  for(let k=0;k<=KM;k+=20)g+=`<text x="${x0-4}" y="${YK(k)+3}" text-anchor="end">${k}</text>`;
  g+=`<text x="${x0-4}" y="${t0-2}" text-anchor="end">ft</text><text x="${x0}" y="${b0-6}" font-weight="600">electrical kW</text><text x="${x1}" y="${b1+24}" text-anchor="end" opacity=".7">flow, gpm</text>`;
  const L=(f,col,w,da,yy,step)=>{let d='',on=false;for(let q=0;q<=QM;q+=step||5){const v=f(q);if(v===null){on=false;continue;}d+=(on?'L':'M')+X(q).toFixed(1)+','+yy(v).toFixed(1);on=true;}return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;};
  const hA=q=>{const h=s*s*A.h0-A.a*q*q;return h>0?h:null;},hB=q=>{const h=s*s*B.h0-B.a*q*q;return h>0?h:null;};
  g+=`<line x1="${x0}" y1="${Y(c.hs)}" x2="${x1}" y2="${Y(c.hs)}" stroke="currentColor" stroke-dasharray="2 3" opacity=".5"/><text x="${x0+4}" y="${Y(c.hs)-3}" opacity=".7">static ${c.hs} ft</text>`;
  g+=L(hA,'#C9A227',1.6,S.cf==='one'?null:'4 3',Y);
  if(S.cf!=='one')g+=L(hB,c.wornB?'#B4235A':'#C9A227',1.4,'4 3',Y);
  if(S.cf==='par'&&!c.chk){g+=L(q=>{let lo=0,hi=s*s*H0;if(q===0)return hi;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(qAt(A,s,m)+qAt(B,s,m)>q)lo=m;else hi=m;}const h=(lo+hi)/2;return h>1?h:null;},'#C9A227',2.6,null,Y,10);}
  if(S.cf==='ser')g+=L(q=>{const h=(hA(q)||0)+(hB(q)||0);return h>0?h:null;},'#C9A227',2.6,null,Y);
  if(S.cf==='one')g+=L(hA,'#C9A227',2.6,null,Y);
  const k1=ksys(c,1),k2=ksys(c,S.o);
  g+=L(q=>{const h=c.hs+k1*q*q;return h<=HM?h:null;},'#3E86C9',1.4,'5 3',Y)+L(q=>{const h=c.hs+k2*q*q;return h<=HM?h:null;},'#3E86C9',2.4,null,Y);
  g+=`<circle cx="${X(Math.max(0,S.Q))}" cy="${Y(S.H)}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/>`;
  if(S.vdp>1)g+=`<line x1="${X(S.Q)}" y1="${Y(S.H)}" x2="${X(S.Q)}" y2="${Y(S.H-S.vdp)}" stroke="#E0533A" stroke-width="2" stroke-dasharray="3 2"/><text x="${X(S.Q)+6}" y="${(Y(S.H)+Y(S.H-S.vdp))/2+3}" fill="#E0533A">burned in valve</text>`;
  // power curves
  const md0=S.md;const PK=(md)=>q=>{const cc=Object.assign({},c,{qsp:q});const k=control(cc,md);if(k.r.Q<q*0.98)return null;return power(cc,md,k);};
  g+=L(PK('thr'),'#B4235A',2,null,YK,25)+L(PK('vfd'),'#2F9E5B',2,null,YK,25);
  g+=`<circle cx="${X(S.Q)}" cy="${YK(S.kW)}" r="4" fill="#E0533A" stroke="#fff" stroke-width="1.2"/>`;
  g+=`<text x="${x1+6}" y="30" fill="#C9A227">pump${S.cf==='one'?'':'s'}</text><text x="${x1+6}" y="42" fill="#3E86C9">system</text><text x="${x1+6}" y="${b0+14}" fill="#B4235A">throttle</text><text x="${x1+6}" y="${b0+26}" fill="#2F9E5B">VFD</text>`;
  g+='</g>';$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,chT=0,coDone=false;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  step(dt,c);draw(c);if(!coDone){coDone=true;callouts();}
  if(ts-chT>200){chT=ts;chart(c);}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
// ---------- drawing ----------
function pipe(pts,col,q,w){const d=path3(pts);w=w||3;let s=`<path d="${d}" fill="none" stroke="#3A4148" stroke-width="${w+1.3}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(Math.abs(q)>3){const off=(q>0?-1:1)*S.ph*24;s+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="${(w*0.35).toFixed(2)}" stroke-dasharray="1.2 4.8" stroke-dashoffset="${off.toFixed(2)}" stroke-linecap="round" opacity=".9"/>`;}return s;}
function valve(x,y,z,ax,open,lab){// bowtie in plane perpendicular to y (pipe along ax: 'x' or 'z')
  const c=open?OPEN:SHUT,r=1.2;let pts;if(ax==='x')pts=[[x-r,y,z-r],[x+r,y,z+r],[x+r,y,z-r],[x-r,y,z+r]];else pts=[[x-r,y,z-r],[x+r,y,z+r],[x-r,y,z+r],[x+r,y,z-r]];
  return polyS(pts,`fill="${c}" stroke="#2a2f35" stroke-width=".4"`)+`<path d="${path3([[x,y,z],[x,y,z+2.2]])}" stroke="#2a2f35" stroke-width=".8"/>`+polyS([[x-0.8,y,z+2.2],[x+0.8,y,z+2.2],[x+0.8,y,z+2.6],[x-0.8,y,z+2.6]],`fill="#2a2f35"`);}
function check(x,y,z,state){const c=state==='stuck'?'#D9731F':state?'#2F9E5B':'#7E8893';return polyS([[x-1.2,y,z-1.3],[x-1.2,y,z+1.3],[x+1.2,y,z]].map(p=>[p[0],p[1],p[2]]).map(p=>[x+(p[2]-z),y,z-(p[0]-x)]),`fill="${c}" stroke="#2a2f35" stroke-width=".4"`)+`<path d="${path3([[x-1.3,y,z+1.3],[x+1.3,y,z+1.3]])}" stroke="#2a2f35" stroke-width="1"/>`;}
function gauge(x,y,z,v,hi){let g=`<path d="${path3([[x,y,z],[x+1.6,y,z]])}" stroke="#3A4148" stroke-width="1"/>`;const cx=x+3;g+=polyS(arc(a=>[cx+1.6*Math.cos(a),y,z+1.6*Math.sin(a)],0,360,20),`fill="#F4F1EA" stroke="#2a2f35" stroke-width=".5"`);
  const f=Math.max(0,Math.min(1,v/hi)),a=(225-270*f)*D;g+=`<path d="${path3([[cx,y,z],[cx+1.3*Math.cos(a),y,z+1.3*Math.sin(a)]])}" stroke="#B4235A" stroke-width=".9"/>`;return g;}
function pumpG(y,run,label,worn,back){let g=poly(sc(xCyl(-13.5,-10.5,y,-14,3.4)),`fill="${worn?'#C79AA8':C.steel}" ${ES}`);
  g+=polyS(arc(a=>[-10.5,y+3.4*Math.cos(a),-14+3.4*Math.sin(a)],0,360,22),`fill="${C.steelL}" ${ES}`);
  const a0=S.ph*(back?-1:1)*6.28*(run?1:0);for(let k=0;k<3;k++){const a=a0+k*2.09;g+=`<path d="${path3([[-10.5,y,-14],[-10.5,y+2.6*Math.cos(a),-14+2.6*Math.sin(a)]])}" stroke="#2a2f35" stroke-width=".6"/>`;}
  g+=boxS(-10.5,-9.5,y-1.6,y+1.6,-15.6,-12.4,[C.steelL,C.steel,'#B9C1C9'])+boxS(-9.5,-1,y-2.6,y+2.6,-16.6,-11.4,[run?'#6E9CCB':'#8FA3B8',run?'#3D6A9A':'#5D6E80',run?'#4E7DB0':'#6E7F90']);
  g+=boxS(-14,-1,y-3.4,y+3.4,-18.6,-17.4,[C.steelL,C.steel,'#B9C1C9']);
  g+=tYp(-5,y+2.62,-15,label,2.2,'#fff');
  if(back)g+=tYp(-5,y+2.62,-12.9,'↺ BACKWARDS',1.3,'#FFD27A');
  return g;}
function tankBox(x0,x1,y0,y1,z0,z1,lvl,col){let g='';
  g+=polyS([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]],`fill="#C8CFD6" ${ES}`)+polyS([[x0,y0,z0],[x0,y1,z0],[x0,y1,z1],[x0,y0,z1]],`fill="#B9C1C9" ${ES}`)+polyS([[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0]],`fill="#AEB7C0" ${ES}`);
  g+=polyS([[x0,y0,lvl],[x1,y0,lvl],[x1,y1,lvl],[x0,y1,lvl]],`fill="${col}" opacity=".9"`)+polyS([[x0,y1,z0],[x1,y1,z0],[x1,y1,lvl],[x0,y1,lvl]],`fill="${col}" opacity=".8"`)+polyS([[x1,y0,z0],[x1,y1,z0],[x1,y1,lvl],[x1,y0,lvl]],`fill="${lerpC(col,'#000000',0.15)}" opacity=".85"`);
  g+=`<path d="${path3([[x0,y1,z1],[x1,y1,z1],[x1,y0,z1]])}" fill="none" stroke="#7E8893" stroke-width="1.2"/><path d="${path3([[x0,y1,z0],[x0,y1,z1]])}" stroke="#7E8893" stroke-width="1.2"/><path d="${path3([[x1,y1,z0],[x1,y1,z1]])}" stroke="#7E8893" stroke-width="1.2"/>`;
  return g;}
function draw(c){
  const par=S.cf==='par',ser=S.cf==='ser',one=S.cf==='one';
  const runB=!one&&!(par&&c.chk);
  const Ps=0.433*3,PdA=Ps+0.433*S.Ha,PdB=ser?PdA+0.433*S.Hb:Ps+0.433*(runB?S.Hb:S.H),Pm=par||one?Ps+0.433*S.H:PdB;
  const cs=pc(Ps),ca=pc(PdA),cb=pc(PdB),cm=pc(Pm-0.433*S.vdp),cv=pc(Pm);
  let g='';
  const lvlD=Math.min(22,5+c.hs/130*16);
  g+=part(11,tankBox(27,35,-5,3,4,24,lvlD,'#4F8CC9')+tYp(31,3.05,23,'DELIVERY',1.5,'#2a2f35'));
  g+=part(1,tankBox(-40,-32,-5,3,-20,-3,-6,'#8DB8E0')+tYp(-36,3.05,-4,'SUCTION',1.5,'#2a2f35'));
  // static head dimension
  g+=`<path d="${path3([[37,-1,-6],[37,-1,lvlD]])}" stroke="#B4235A" stroke-width="1" stroke-dasharray="2 2"/>`+tYp(38,-1,(lvlD-6)/2-6,'Hs '+c.hs+' ft',2,'#B4235A','start');
  // pump A suction and pump A
  const qA=S.Qa,qB=S.Qb;
  g+=part(2,pipe([[-32,-1,-14],[-20,-1,-14],[-20,-6,-14],[-13.5,-6,-14]],cs,qA+(ser?0:Math.max(0,qB))));
  g+=part(2,valve(-17,-6,-14,'x',true));
  g+=part(3,pumpG(-6,true,'A',false,false));
  // A discharge riser
  g+=part(6,pipe([[-10.5,-6,-10.6],[-10.5,-6,2]],ca,qA)+valve(-10.5,-6,-1.4,'z',!ser));
  g+=part(5,check(-10.5,-6,-5.4,qA>3));
  g+=part(7,gauge(-10.5,-6,-8.4,PdA,110));
  // crossover (series)
  g+=part(12,pipe([[-10.5,-6,-3.6],[-16,-6,-3.6],[-16,4,-3.6],[-16,4,-14]],ser?ca:'#C9CFD5',ser?qA:0,1.8)+valve(-16,-1,-3.6,'x',ser));
  // B suction
  g+=part(2,pipe([[-20,-1,-14],[-20,4,-14],[-13.5,4,-14]],ser?ca:cs,ser?0:qB)+valve(-18,4,-14,'x',!ser&&!one));
  g+=part(4,pumpG(4,runB,'B',c.wornB,par&&c.chk));
  g+=part(6,pipe([[-10.5,4,-10.6],[-10.5,4,2]],cb,ser?qA:qB)+valve(-10.5,4,-1.4,'z',!one));
  g+=part(5,check(-10.5,4,-5.4,par&&c.chk?'stuck':(ser?qA:qB)>3));
  g+=part(7,gauge(-10.5,4,-8.4,PdB,110));
  // discharge header and main line
  const qm=S.Q;
  g+=pipe([[-10.5,-6,2],[-10.5,4,2]],cv,0);
  g+=part(8,pipe([[-10.5,-1,2],[2,-1,2]],cv,qm)+boxS(2,6,-2.4,0.4,0.4,3.6,['#5FA36F','#3E9B5C','#4E8E5E'])+tYp(4,0.42,1.4,'FT',1.6,'#fff'));
  g+=pipe([[6,-1,2],[10,-1,2]],cv,qm);
  // control valve
  const o=S.o;g+=part(9,pipe([[10,-1,2],[14,-1,2]],cv,qm)+polyS([[10.6,-1,0.6],[13.4,-1,3.4],[13.4,-1,0.6],[10.6,-1,3.4]],`fill="${o<0.98?'#E07B39':OPEN}" stroke="#2a2f35" stroke-width=".4"`)+boxS(11.2,12.8,-2,0,3.6,6.4,['#C8CFD6','#7E8893','#A3ADB7'])+tYp(12,0.02,4.4,Math.round(o*100)+'%',1.5,'#2a2f35'));
  g+=pipe([[14,-1,2],[24,-1,2],[24,-1,22],[27,-1,22]],cm,qm);
  // VFD
  const hz=Math.round(S.s*60);let vf=boxS(2,8,10,12,-18,-9,['#4B545C','#3A4148','#5B6670'])+polyS([[2.6,12.02,-12],[7.4,12.02,-12],[7.4,12.02,-10],[2.6,12.02,-10]],`fill="#0E1A12"`)+tYp(5,12.04,-11.6,S.md==='vfd'?hz+' Hz':'60 Hz',1.4,'#3BE07A');
  vf+=`<path d="${path3([[2,11.5,-16],[-1,4,-15]])}" stroke="#2a2f35" stroke-width=".7" fill="none"/><path d="${path3([[2,10.5,-17],[-1,-6,-15]])}" stroke="#2a2f35" stroke-width=".7" fill="none"/>`;
  g+=part(10,vf);
  $('dyn').innerHTML=g;}
function ui(c){
  $('qspV').textContent=c.qsp+' gpm';$('hsV').textContent=c.hs+' ft';
  $('roQ').textContent=S.Q.toFixed(0)+' · '+S.Qa.toFixed(0)+' · '+(S.cf==='one'?'—':S.Qb.toFixed(0))+' gpm';
  $('roH').textContent=S.H.toFixed(0)+' ft · '+Math.round(S.s*1780)+' rpm';
  $('roV').textContent=Math.round(S.o*100)+'% · '+S.vdp.toFixed(0)+' ft';
  $('roE').textContent=S.kW.toFixed(1)+' kW · $'+Math.round(S.kW*8000*0.12).toLocaleString();
  const n=[];let cls='ok';const short=S.Q<c.qsp*0.97;
  if(short){cls='warn';n.push(`Can't reach ${c.qsp} gpm: the most this arrangement can push against ${c.hs} ft of static head${c.foul?' and fouled pipe':''} is ${S.Q.toFixed(0)} gpm${S.Q<5?' (the pumps can\'t even lift it)':''}. ${S.cf==='one'?'Try two pumps.':S.cf==='par'&&c.hs<60?'Two pumps in parallel don\'t double the flow: friction rises with flow squared, so the extra pump mostly adds head.':S.cf==='par'?'With high static head, series may do better.':''}`);}
  else{const save=S.kWthr-S.kWvfd;
    if(S.md==='thr')n.push(`Throttling: the pump${S.cf==='one'?'':'s'} make${S.cf==='one'?'s':''} ${S.H.toFixed(0)} ft but the system only needs ${(S.H-S.vdp).toFixed(0)}; the valve burns off ${S.vdp.toFixed(0)} ft. A VFD would need ${S.kWvfd.toFixed(1)} kW instead of ${S.kWthr.toFixed(1)}, saving about $${Math.round(Math.max(0,save)*8000*0.12).toLocaleString()} a year.`);
    else n.push(`Speed control: running at ${Math.round(S.s*100)}% speed (${Math.round(S.s*60)} Hz), valve wide open. ${S.kWvfd.toFixed(1)} kW vs ${S.kWthr.toFixed(1)} kW throttled${c.hs>=80?'; with this much static head the savings shrink, because the pump must still make the lift':''}.`);}
  if(S.cf==='par'&&!c.chk){if(S.Qb<5&&S.Qa>5){cls='warn';n.push(`Pump B is dead-headed: ${c.wornB?'it is worn, and ':''}its shutoff head is below the ${S.H.toFixed(0)} ft pump A is making, so its check valve stays shut and it just churns and heats.`);}
    else if(!short&&S.Qa/300<0.6&&S.Q>20){n.push(`Each pump is only at ${Math.round(S.Qa/3)}% of its BEP flow; at this low demand one pump would be better.`);}
    else if(c.wornB){cls='warn';n.push(`Worn pump B is only giving ${S.Qb.toFixed(0)} gpm against A's ${S.Qa.toFixed(0)}: in parallel the weaker pump gets pushed back on its curve.`);}}
  if(S.cf==='par'&&c.chk){cls='warn';n.push(`Pump B has tripped and its check valve is stuck open: ${S.back.toFixed(0)} gpm of pump A's ${S.Qa.toFixed(0)} gpm goes straight back through B to the suction, spinning B backwards. Isolate B's discharge valve, and never restart a pump that is turning backwards.`);}
  if(S.cf==='ser'){n.push(`Series: same flow through both, heads add (${S.Ha.toFixed(0)} + ${S.Hb.toFixed(0)} ft). Pump B's casing sees ${(0.433*(3+S.Ha)).toFixed(0)} psi on its suction.`);if(c.hs<40)n.push('With this little static head, parallel would usually suit better.');}
  if(c.foul){if(cls==='ok')cls='warn';n.push('Fouled pipe doubles the friction: the system curve is steeper, so the same flow needs more head.');}
  if(S.md==='vfd'&&S.s<0.55&&!short)n.push('Low speed: keep above the minimum speed the pump maker allows, and check you stay above the static head.');
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
syncFaults();
requestAnimationFrame(frame);
select(1,false);
})();
