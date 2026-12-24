const G=1.1,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,14).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,14)));
const MX=pts=>pts.map(p=>[-p[0],p[1]]);
const BR=C.brass,BRD='#8F7518',BLK='#1B1D1F';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=t=>lerpC('#C8DCEF','#245E9E',t);
const LM=2.6;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern></defs>`;
st+=polyS([[-24,-22,-34],[40,-22,-34],[40,10,-34],[-24,10,-34]],`fill="currentColor" opacity=".035"`);
st+=part(1,poly(sc(vHc(13,-34,-30)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(8,-30,-8)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(13,-8,12)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(13,30,9.5,2)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(30,34,14,2)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(10.5,12,14)),`fill="${C.steelD}" ${ES}`));
st+=part(10,poly(sc(vHc(10,14,36)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(5,36,40)),`fill="${C.steel}" ${ES}`));
st+=part(12,poly(sc(vHc(5.5,41.5,48)),`fill="${C.steelD}" ${ES}`));
st+=part(14,poly(sc(vCyl(-7,-7.5,1.2,21,23.5)),`fill="${C.steelD}" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const PS=100,NORM=85;
const S={p:NORM,lift:0,open:false,sv:'gas',ds:'conv',t:0,hist:[],tr:[],ph:0,dirty:true,maxP:NORM,relief:0};
const PARTS=[
{n:1,name:'Body (angle pattern)',c:'#A3ADB7',a:()=>[12,0,-6],does:'Inlet flange at the bottom, outlet flange at the side; the outlet is bigger to keep backpressure down.',fails:'Corrosion or deposits in the outlet.',tip:'Support the outlet piping: reaction force at full lift can be large.',spec:'API 526 dimensions, e.g. 1-1/2 J 3.'},
{n:2,name:'Nozzle',c:'#A3ADB7',a:()=>[-6,0,-14],does:'Full nozzle: the only part the vessel pressure touches when closed. Its bore sets the orifice area.',fails:'Corroded or plugged by deposits.',tip:'The orifice letter (D to T) is stamped on the nameplate.',spec:'Stainless.'},
{n:3,name:'Seat',c:'#8F7518',a:()=>[5,0,0.3],does:'Lapped flat face on top of the nozzle.',fails:'Damaged by chatter or debris: simmers or leaks.',tip:'Seat leakage is tested to API 527.',spec:'Lapped metal; soft seats for tight shutoff.'},
{n:4,name:'Disc',c:'#C9A227',a:()=>[5.5,0,0.6+S.lift*LM+0.8],does:'Held on the seat by the spring; lifted by pressure.',fails:'Seat face damaged; sticks in the holder.',tip:'Lap disc and seat together on repair.',spec:'Stainless, hardened.'},
{n:5,name:'Disc holder',c:'#C9A227',a:()=>[-4.5,0,0.6+S.lift*LM+3.5],does:'Carries the disc and forms the huddling chamber that gives the pop.',fails:'Galls in the guide.',tip:'—',spec:'—'},
{n:6,name:'Guide',c:'#A3ADB7',a:()=>[6.5,0,9],does:'Keeps the disc holder moving straight up and down.',fails:'Deposits make the valve stick open or shut.',tip:'Clean guide surfaces at every overhaul.',spec:'—'},
{n:7,name:'Blowdown (adjusting) ring',c:'#8F7518',a:()=>[8,0,-2],does:'Ring screwed on the nozzle. Its position sets how much the valve pops and how far pressure falls before it reseats.',fails:'Set wrong: chatter or long blowdown.',tip:'Locked by a set screw: set by the repair shop only.',spec:'—'},
{n:8,name:'Spindle',c:'#C9A227',a:()=>[1.2,0,26+S.lift*LM],does:'Transmits spring force to the disc holder.',fails:'Bent: binds in the guide.',tip:'—',spec:'—'},
{n:9,name:'Spring',c:'#5B6670',a:()=>[-6.6,0,24],does:'Its compression sets the opening pressure.',fails:'Corrodes or relaxes, so the set pressure drops.',tip:'Each spring covers a set-pressure range; changing range means changing the spring.',spec:'Carbon steel, stainless, Inconel for heat.'},
{n:10,name:'Bonnet',c:'#A3ADB7',a:()=>[-10,0,30],does:'Encloses the spring. On conventional valves it sees outlet pressure.',fails:'—',tip:'Open bonnets are used on steam to keep the spring cool.',spec:'Closed or open (yoke) bonnet.'},
{n:11,name:'Adjusting screw and locknut',c:'#C9A227',a:()=>[3,0,40],does:'Compresses the spring to set the pressure.',fails:'Tampered with: seal broken.',tip:'Sealed with a wire seal after bench setting.',spec:'—'},
{n:12,name:'Cap and lifting lever',c:'#7E8893',a:()=>[5.5,-1,46],does:'Covers the adjusting screw; a lever lets you lift the disc in service to prove it\'s free.',fails:'Lever caught or forced, holding the valve open.',tip:'Lift tests above about 75% of set, per site procedure only.',spec:'Screwed, bolted or packed lever cap.'},
{n:13,name:'Bellows',c:'#BCC3CA',show:()=>S.ds==='bal',a:()=>[-4.2,0,7.5+S.lift*LM*0.5],does:'Seals the disc holder from the outlet, so backpressure can\'t act on the back of the disc.',fails:'Fatigue cracks: gas comes out the bonnet vent and the valve acts as conventional.',tip:'Gas from the vent means a failed bellows.',spec:'Stainless or Inconel convolutions.'},
{n:14,name:'Bonnet vent',c:'#7E8893',a:()=>[-7,-7.5,23.5],does:'Vents the bonnet of a balanced valve to atmosphere (or a safe place).',fails:'Plugged or painted over: the bonnet pressurises and the balance is lost.',tip:'Must be open on bellows valves. On conventional closed-bonnet valves the vent plug must be fitted.',spec:'—'},
{n:15,name:'Flow path',c:'#3E86C9',a:()=>[22,0,2],does:'Up through the nozzle, out past the disc into the body and outlet.',fails:'—',tip:'Keep inlet loss under 3% and backpressure within limits.',spec:'—'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-82,R:94};let co='';const top=-64,bot=44;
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
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${o.p.name}"><line class="lead" x1="${r1(bx+dx/L*7)}" y1="${r1(by+dy/L*7)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="9" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="6.9"/><text x="${bx}" y="${r1(by+2.5)}" text-anchor="middle" style="font-size:7px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=p.name;$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
function setDs(v){document.querySelectorAll('[data-ds]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.ds===v?'true':'false'));S.ds=v;S.dirty=true;}
function select(n,dim=true){sel=n;if(dim&&n===13&&S.ds!=='bal')setDs('bal');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-ds]').forEach(b=>b.addEventListener('click',()=>setDs(b.dataset.ds)));
document.querySelectorAll('[data-sv]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-sv]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.sv=b.dataset.sv;}));
const setDem=v=>{$('dem').value=v;};
$('up').addEventListener('click',()=>{setDem(80);S.maxP=S.p;});
$('stop').addEventListener('click',()=>setDem(0));
$('dem').addEventListener('input',()=>{S.maxP=S.p;});

// ---------- physics ----------
const cfg=()=>({dem:+$('dem').value/100,bps:+$('bps').value,lout:$('lout').checked,inl:$('inl').checked,gag:$('gag').checked,leak:$('leak').checked,bel:$('bel').checked});
const conv=c=>S.ds==='conv'||c.bel;
function step(dt,c){const gas=S.sv==='gas',R=gas?16:60,BD=gas?0.07:0.05;
  const effConv=conv(c),Popen=PS+(effConv?c.bps:0),Pbd=Popen*(1-BD);
  const bpb=(c.lout?0.28:0.06)*PS*S.relief*S.relief;S.bpb=bpb;
  let capF=1;if(effConv&&bpb>0.1*PS)capF=Math.max(0.4,1-(bpb/PS-0.1)*2.2);if(!effConv&&bpb>0.4*PS)capF=0.85;
  const il=(c.inl?0.16:0.02)*PS*S.relief*S.relief;const pv=S.p-il;S.pv=pv;
  let target=0;
  if(c.gag){S.open=false;target=0;}
  else if(gas){
    if(!S.open&&pv>=Popen){S.open=true;S.tr.push(S.t);}
    if(S.open){const unstable=(effConv&&bpb>0.1*PS)||(c.inl&&il>BD*PS*0.85);if(pv<Pbd||(unstable&&Math.random()<dt*6)){S.open=false;S.tr.push(S.t);}else target=pv>=Popen?Math.min(1,0.7+0.3*(pv-Popen)/(0.1*PS)):Math.max(0.3,0.3+0.4*(pv-Pbd)/(Popen-Pbd));}}
  else{target=Math.max(0,Math.min(1,(pv-Popen*0.98)/(0.12*PS)));const wasOpen=S.open;S.open=target>0.01;if(S.open!==wasOpen)S.tr.push(S.t);}
  const tau=gas?(target>S.lift?0.02:0.04):0.15;S.lift+=(target-S.lift)*Math.min(1,dt/tau);if(!S.open&&gas)S.lift+=(0-S.lift)*Math.min(1,dt/0.03);
  let leakF=0;if(!S.open&&!c.gag){if(c.leak&&S.p>0.85*Popen)leakF=0.04;else if(gas&&pv>0.96*Popen)leakF=0.01;}
  S.simmer=leakF>0;
  S.relief=S.lift*capF*((S.p+14.7)/(1.1*PS+14.7))+leakF;
  if(c.dem>0)S.p+=R*(c.dem-S.relief)*dt;else{S.p+=(NORM-S.p)*Math.min(1,dt*0.6)-R*S.relief*dt*0.5;}
  S.p=Math.max(0,S.p);S.maxP=Math.max(S.maxP,S.p);
  S.t+=dt;S.tr=S.tr.filter(t=>S.t-t<10);
  if(!S.hist.length||S.t-S.hist[S.hist.length-1].t>0.04){S.hist.push({t:S.t,p:S.p,l:S.lift});while(S.hist.length&&S.t-S.hist[0].t>20)S.hist.shift();}
}
function chart(c){const x0=48,x1=468,y0=12,y1=150,yl0=162,yl1=200,tN=S.t,X=t=>x1-(tN-t)/20*(x1-x0),Y=p=>y1-(Math.max(70,Math.min(140,p))-70)/70*(y1-y0),YL=l=>yl1-l*(yl1-yl0);
  const effConv=conv(c),Popen=PS+(effConv?c.bps:0),Pbd=Popen*(1-(S.sv==='gas'?0.07:0.05));
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const ln=(p,col,lab,dash)=>`<line x1="${x0}" y1="${Y(p)}" x2="${x1}" y2="${Y(p)}" stroke="${col}" stroke-dasharray="${dash||''}" opacity=".8"/><text x="${x1+4}" y="${Y(p)+3}" fill="${col}">${lab}</text>`;
  for(const p of [80,90,100,110,120,130,140])g+=`<text x="${x0-4}" y="${Y(p)+3}" text-anchor="end">${p}</text>`;
  g+=ln(PS,'#5B6670','set / MAWP')+ln(110,'#C26A1E','+10%','4 3')+ln(121,'#B4235A','+21% fire','2 3')+ln(Pbd,'#2E8B57','reseat','4 3');
  if(effConv&&c.bps>0)g+=ln(Popen,'#7E6FB5','opens');
  let d='',dl='';S.hist.forEach((h,i)=>{d+=(i?'L':'M')+X(h.t).toFixed(1)+','+Y(h.p).toFixed(1);dl+=(i?'L':'M')+X(h.t).toFixed(1)+','+YL(h.l).toFixed(1);});
  g+=`<path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2.4"/><line x1="${x0}" y1="${yl1}" x2="${x1}" y2="${yl1}" stroke="currentColor" opacity=".2"/><path d="${dl}" fill="none" stroke="#C9A227" stroke-width="2"/>`;
  g+=`<text x="${x0}" y="${y0-2}" opacity=".7">psig</text><text x="${x0-4}" y="${YL(1)+3}" text-anchor="end">lift</text><text x="${x1}" y="${yl1+14}" text-anchor="end" opacity=".7">last 20 s → now</text>`;
  $('chart').innerHTML=g+'</g>';}
let last=performance.now(),uiT=0,coT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  const prev=S.lift;for(let k=0;k<8;k++)step(dt/8,c);
  draw(c,dt);
  if(ts-coT>150&&(Math.abs(S.lift-prev)>0.01||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-chT>80){chT=ts;chart(c);}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const L=S.lift*LM,zd=0.6+L,bal=S.ds==='bal';
  const pin=Math.min(1,S.p/120),pout=Math.min(1,(c.bps+(S.bpb||0))/60);
  let g='';
  // fluids: inlet (vessel) and body/outlet
  g+=part(15,rY(-4.5,4.5,-34,0.6,`fill="${pc(pin)}"`)+polyS(Y0([[-11,-6],[-6,-6],[-6,0.6],[6,0.6],[6,-6],[13,-6],[13,-5],[30,-5],[30,9],[13,9],[11,12],[-11,12]]),`fill="${pc(pout)}"`)+rY(30,34,-5,9,`fill="${pc(pout)}"`));
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,0.3+S.relief*2.5))%1;
  let f='';if(S.relief>0.005){const n=S.lift>0.05?28:6;for(let k=0;k<n;k++){const u=(S.ph+k/n+((k*37)%11)/110)%1;let x,z;const j=(((k*53)%9)-4)/4;
      if(u<0.4){x=j*3.5;z=-32+u/0.4*32.5;}else if(u<0.6){const v=(u-0.4)/0.2;x=(j>=0?1:-1)*(4+v*6);z=0.6+L*0.5+v*2;}else{const v=(u-0.6)/0.4;x=10+v*22;z=2+j*4;}
      const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".9" fill="#fff" opacity=".85"/>`;}}
  g+=part(15,f);
  // body cut
  const BODY=[[-13,-34],[-4.5,-34],[-4.5,-30],[-8,-30],[-8,-8],[-11,-6],[-11,12],[-10.5,12],[-10.5,14],[10.5,14],[10.5,12],[11,12],[13,9],[30,9],[30,14],[34,14],[34,-10],[30,-10],[30,-5],[13,-5],[13,-6],[8,-8],[8,-30],[13,-30]];
  g+=part(1,cutS(Y0([[-13,-34],[-4.5,-34],[-4.5,-30],[-13,-30]]))+cutS(Y0([[4.5,-34],[13,-34],[13,-30],[4.5,-30]]))+cutS(Y0([[-8,-30],[-6,-30],[-6,-8],[-11,-6],[-11,12],[-10.5,14],[-6.5,14],[-6.5,11.5],[-9,11.5],[-9,-5],[-8,-8]]))+cutS(Y0([[6,-30],[8,-30],[8,-8],[13,-6],[13,-5],[30,-5],[30,-10],[34,-10],[34,14],[30,14],[30,9],[13,9],[11,12],[10.5,14],[6.5,14],[6.5,11.5],[9,11.5],[9,-5],[6,-6]])));
  // nozzle
  g+=part(2,cutS(Y0([[-6,-30],[-4.5,-30],[-4.5,0],[-6,0]]))+cutS(Y0([[4.5,-30],[6,-30],[6,0],[4.5,0]])));
  g+=part(3,rY(-6,-4.5,0,0.6,`fill="${BRD}" ${ES}`)+rY(4.5,6,0,0.6,`fill="${BRD}" ${ES}`));
  g+=part(7,rY(-8,-6,-3.2,-0.6,`fill="${BRD}" ${ES}`)+rY(6,8,-3.2,-0.6,`fill="${BRD}" ${ES}`));
  // guide (from body top plate)
  g+=part(6,cutS(Y0([[-6.5,11.5],[-4.8,11.5],[-4.8,5],[-6.5,5]]))+cutS(Y0([[4.8,11.5],[6.5,11.5],[6.5,5],[4.8,5]])));
  // disc, holder
  const DH=[[-6,zd+0.2],[-6,zd+1.6],[-4.7,zd+1.6],[-4.7,zd+6],[4.7,zd+6],[4.7,zd+1.6],[6,zd+1.6],[6,zd+0.2],[5.2,zd-0.4],[5.2,zd+0.2]];
  g+=part(5,polyS(Y0([[-6.2,zd-0.6],[-5.4,zd-0.6],[-5.4,zd+0.4],[5.4,zd+0.4],[5.4,zd-0.6],[6.2,zd-0.6],[6.2,zd+1.6],[4.7,zd+1.6],[4.7,zd+6],[-4.7,zd+6],[-4.7,zd+1.6],[-6.2,zd+1.6]]),`fill="${BR}" ${ES}`)+polyS(Y0([[-6.2,zd-0.6],[6.2,zd-0.6],[6.2,zd+1.6],[-6.2,zd+1.6]]),`fill="url(#hatchB)"`));
  g+=part(4,rY(-5.4,5.4,zd,zd+0.9,`fill="${BRD}" ${ES}`));
  // bellows
  if(bal){const z0=zd+6,z1=11.5;let bl='';for(const s of [-1,1]){const pts=[];const n=10;for(let k=0;k<=n;k++)pts.push([s*(k%2?4.4:3),0,z0+(z1-z0)*k/n]);bl+=`<path d="${path3(pts)}" fill="none" stroke="${c.bel?'#B4235A':'#7E8893'}" stroke-width="1.3"/>`;}g+=part(13,bl);}
  // spindle
  g+=part(8,rY(-1.2,1.2,zd+6,46+L,`fill="${BR}" ${ES}`));
  // bonnet cut
  const BN=[[-10.5,14],[-8.5,14],[-8.5,36],[-3,36],[-3,40],[-5,40],[-5,37.6],[-10,37.6],[-10,16]];
  g+=part(10,cutS(Y0(BN))+cutS(Y0(MX(BN))));
  // spring: lower washer on spindle (moves), upper washer at 32
  const lw=15.5+L,uw=31.5;
  g+=part(9,rY(-7,7,lw-1.2,lw,`fill="${C.steelL}" ${ES}`)+rY(-7,7,uw,uw+1.2,`fill="${C.steelL}" ${ES}`));
  let sp='';for(const s of [-1,1]){const pts=[];const n=12;for(let k=0;k<=n;k++)pts.push([s*(k%2?7:3.6),0,lw+(uw-lw)*k/n]);sp+=`<path d="${path3(pts)}" fill="none" stroke="#3A4148" stroke-width="1.4"/>`;}
  g+=part(9,sp);
  g+=part(11,rY(-3,-1.2,uw+1.2,42,`fill="${BR}" ${ES}`)+rY(1.2,3,uw+1.2,42,`fill="${BR}" ${ES}`)+rY(-4.5,-1.2,40,41.5,`fill="${BRD}" ${ES}`)+rY(1.2,4.5,40,41.5,`fill="${BRD}" ${ES}`));
  g+=part(12,cutS(Y0([[-5.5,41.5],[-4.5,41.5],[-4.5,47],[4.5,47],[4.5,41.5],[5.5,41.5],[5.5,48],[-5.5,48]]))+polyS([[5.5,-1,45],[14,-1,47.5],[14,-1,48.8],[5.5,-1,46.3]],`fill="#5B6670" ${ES}`)+rY(-2,2,46+L-1,46+L,`fill="${BRD}" ${ES}`));
  // vent drips / bellows leak
  if(bal&&c.bel&&S.relief>0.02&&!RM){let v='';for(let k=0;k<5;k++){const u=((performance.now()/500)+k/5)%1;const q=P((-8.5-u*6)*G,-7.5*G,(22.2+u*2)*G);v+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(1.2-u*0.6).toFixed(2)}" fill="#C0506E" opacity=".8"/>`;}g+=part(14,v);}
  if(S.simmer&&!RM){let v='';for(let k=0;k<4;k++){const u=((performance.now()/700)+k/4)%1;const q=P((6+u*8)*G,0,(1+u*1.5)*G);v+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".7" fill="#fff"/>`;}g+=part(15,v);}
  g+=tYp(-2,0.1,-24,'FROM VESSEL',2,'#fff');g+=tYp(24,0.1,4,'TO FLARE',2,'#fff');
  if(c.gag)g+=polyS(Y0([[-1.6,48],[1.6,48],[1.6,53],[-1.6,53]]),`fill="#B4235A" ${ES}`)+tYp(6,0.1,51,'GAG',2.6,'#B4235A','start');
  $('dyn').innerHTML=g;
}
function ui(c){const gas=S.sv==='gas',effConv=conv(c),Popen=PS+(effConv?c.bps:0),Pbd=Popen*(1-(gas?0.07:0.05)),bp=c.bps+(S.bpb||0);
  $('demV').textContent=(c.dem*100).toFixed(0)+' %';$('bpsV').textContent=c.bps+' psig';
  $('roP').textContent=S.p.toFixed(1)+' psig ('+(S.p/PS*100).toFixed(0)+' %)';
  $('roL').textContent=(S.lift*100).toFixed(0)+' %';
  $('roW').textContent=(S.relief*100).toFixed(0)+' % rated';
  $('roB').textContent=bp.toFixed(1)+' psig';
  const n=[];let cls='ok';const chat=S.tr.filter(t=>S.t-t<2).length,cyc=S.tr.length;
  if(c.dem===0&&S.p<Popen*0.97&&!S.open)n.push(`Normal operation at ${S.p.toFixed(0)} psig. Press Start upset to block the vessel outlet.`);
  if(c.gag){cls='warn';n.push(S.p>110?`The test gag is still in: the valve can't open and the vessel is at ${S.p.toFixed(0)} psig, ${(S.p-PS).toFixed(0)}% over MAWP. Stop the upset now. Gags must be removed after a hydrotest.`:'The test gag is still fitted: the valve cannot open.');}
  if(chat>=5){cls='warn';n.push(`Chattering: ${chat} open/close cycles in 2 s. ${c.inl?'The inlet pipe loses so much pressure at full flow that the valve sees its own pressure drop as falling pressure and slams shut, then reopens.':effConv&&S.bpb>0.1*PS?'Built-up backpressure is over 10% of set on a conventional valve, so it can\'t hold steady lift.':''} Chatter hammers the seat and guide and can break the valve.`);}
  else if(cyc>=4&&c.dem>0&&c.dem<0.35){cls='warn';n.push(`Cycling: the relief load (${(c.dem*100).toFixed(0)}% of capacity) is much smaller than the valve can pass. It pops, dumps the vessel down to reseat pressure in a moment, closes, and repeats: ${Math.round(cyc/2)} pops in 10 s. An oversized valve wears its seat out; a smaller orifice or two staggered valves is better.`);}
  else if(S.open&&!c.gag){n.push(`${gas?'Popped open':'Open'} at ${(S.lift*100).toFixed(0)}% lift, relieving ${(S.relief*100).toFixed(0)}% of rated capacity; vessel at ${(S.p/PS*100).toFixed(0)}% of set.`);
    if(c.dem>1&&S.p>110){cls='warn';n.push(`The upset is bigger than the valve's rated capacity: pressure is past 10% overpressure (${S.p.toFixed(0)} psig). The valve is undersized for this case.`);}
    else if(gas&&c.dem>0.3)n.push(`It will hold here, and reseat at about ${Pbd.toFixed(0)} psig (${gas?'7':'5'}% blowdown) once the upset ends.`);}
  else if(c.dem>0&&!c.gag&&!S.open)n.push(`Pressure rising: ${S.p.toFixed(1)} psig. The valve opens at ${Popen.toFixed(0)} psig.`);
  if(effConv&&c.bps>0){if(!c.bel){cls=cls==='ok'&&c.bps>5?'warn':cls;n.push(`Conventional valve with ${c.bps} psig superimposed backpressure: it won't open until ${Popen.toFixed(0)} psig. If the backpressure is constant, the bench set (CDTP) is lowered to suit; if it varies, use a balanced bellows valve.`);}}
  if(S.ds==='bal'&&!c.bel&&c.bps>0)n.push('The bellows cancels the superimposed backpressure: it still opens at 100 psig.');
  if(c.bel&&S.ds==='bal'){cls='warn';n.push('Ruptured bellows: the valve now behaves as a conventional valve, and when it relieves, gas escapes from the bonnet vent.');}
  if(S.simmer){n.push(c.leak?'Seat leaking: process is passing to the flare below set pressure.':'Simmering just below set pressure: normal close to set, but don\'t run here.');if(c.leak)cls='warn';}
  if(S.maxP>121&&!c.gag){cls='warn';}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
requestAnimationFrame(frame);
select(1,false);
})();
