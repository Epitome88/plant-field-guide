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
const BR=C.brass,BRD='#8F7518',RUB='#2A2D30',PTFE='#EDE9DC';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=(p,pm)=>lerpC('#C8DCEF','#245E9E',pm>0?p/pm:0);
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=polyS([[-40,-24,-16],[40,-24,-16],[40,8,-16],[-40,8,-16]],`fill="currentColor" opacity=".035"`);
st+=part(12,poly(sc(xH(-34,-30,14)),`fill="${C.steel}" ${ES}`));
st+=part(1,poly(sc(xH(-30,-14,12)),`fill="${C.steel}" ${ES}`)+boxS(-16,16,-14,0,-15,9,[C.steelL,C.steel,'#B9C1C9'])+boxS(-18,18,-18,0,9,12,[C.steelL,C.steel,'#B9C1C9'])+poly(sc(xH(14,30,12)),`fill="${C.steel}" ${ES}`));
st+=part(12,poly(sc(xH(30,34,14)),`fill="${C.steel}" ${ES}`));
st+=part(6,boxS(-18,18,-18,0,13.2,18,[C.steelL,C.steel,'#B9C1C9'])+poly(sc(vHc(13,18,23)),`fill="${C.steel}" ${ES}`)+poly(sc(vHc(5.5,23,34)),`fill="${C.steel}" ${ES}`));
for(const p of [[-16,-16],[16,-16]])st+=part(7,poly(sc(vCyl(p[0],p[1],1.1,6.5,19.6)),`fill="#5B6670" ${ES}`)+poly(sc(vCyl(p[0],p[1],1.9,18,19.6)),`fill="${C.steelD}" ${ES}`)+poly(sc(vCyl(p[0],p[1],1.9,6.5,8.2)),`fill="${C.steelD}" ${ES}`));
st+=part(11,poly(sc(vCyl(-12,-12,0.9,15,17.6)),`fill="${C.steelD}" ${ES}`));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={tv:5,ph:0,bd:'weir',dm:'epdm',dirty:true};
const TURNS=5,ZOPEN=19;
const zClosed=()=>S.bd==='weir'?6:-8.4;
const nExp=()=>S.bd==='weir'?2:4;
const dProf=(x,zc)=>{const u=Math.min(1,Math.abs(x)/14);return 12+(zc-12)*(1-Math.pow(u,nExp()));};
const zw=x=>dProf(x,6);
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',a:()=>[16,0,-12],does:'Holds the flow passage, the weir and the flat face the diaphragm clamps onto.',fails:'Lining damaged or body eroded at the weir.',tip:'Lined bodies: check the lining for blisters and pinholes whenever the bonnet is off.',spec:'Cast iron, ductile, stainless; often lined.'},
{n:2,name:'Weir / passage',c:'#A3ADB7',a:()=>S.bd==='weir'?[-4,0,zw(4)-1]:[-6,0,-9],does:()=>S.bd==='weir'?'Raised dam across the passage that the diaphragm closes onto. Short stroke, long diaphragm life.':'Full-bore passage with no weir. The diaphragm travels all the way down to the bottom of the bore.',fails:'Worn or chipped crest; debris on the weir stops shutoff.',tip:'Install weir valves at the maker\'s drain angle so they empty over the weir.',spec:()=>S.bd==='weir'?'K about 2–3 fully open.':'K under 1 fully open.'},
{n:3,name:'Diaphragm',c:'#2A2D30',a:()=>[-11,0,dProf(11,S.zc)+0.6],does:'Flexible sheet clamped round its edge. It forms the top of the passage and isolates the bonnet from the fluid.',fails:'Cracks at the weir after many cycles; swells or hardens in the wrong fluid; ruptures.',tip:'Replace on a schedule and tag the date; don\'t wait for it to leak.',spec:()=>S.dm==='epdm'?'EPDM, NBR, FKM or natural rubber, fabric reinforced.':'PTFE face backed by an EPDM cushion.'},
{n:4,name:'Diaphragm stud',c:'#C9A227',a:()=>[1.2,0,S.zc+2.4],does:'Threaded stud moulded into the diaphragm that screws into the compressor, so the diaphragm is pulled open.',fails:'Pulls out of the diaphragm, so it stays down and the valve won\'t open fully.',tip:'Screw the stud fully home when fitting a new diaphragm, then back off to align the bolt holes.',spec:'—'},
{n:5,name:'Compressor',c:'#C9A227',a:()=>[9,0,S.zc+4.2],does:'Shaped plate on the stem that presses the diaphragm evenly onto the weir.',fails:'Sharp or damaged edges cut the diaphragm.',tip:'Check that the compressor fingers and guides are smooth when the bonnet is off.',spec:'Cast iron, bronze or stainless.'},
{n:6,name:'Bonnet',c:'#A3ADB7',a:()=>[-16,0,21],does:'Clamps the diaphragm to the body and carries the stem, bearing and handwheel. Not wetted in normal service.',fails:'Corroded inside after a diaphragm failure.',tip:'A sealed bonnet with a leak port gives a second barrier for hazardous fluids.',spec:'Cast iron, ductile or plastic.'},
{n:7,name:'Bonnet bolts',c:'#5B6670',a:()=>[16,-16,19],does:'Clamp bonnet, diaphragm and body together.',fails:'Relax with heat and PTFE cold flow, so the joint leaks.',tip:'Re-torque after the first heat cycle, in a cross pattern, with the valve partly open.',spec:'Four or more studs and nuts.'},
{n:8,name:'Stem',c:'#C9A227',a:()=>[2,0,S.zc+16],does:'Rises and falls with the compressor; its top shows the valve position.',fails:'Dry threads make it stiff.',tip:'The stem top (or an indicator) shows open and closed at a glance.',spec:'Stainless, acme thread.'},
{n:9,name:'Handwheel',c:'#3A4148',a:()=>[11,-6,37],does:'Turns a nut in the bonnet to drive the stem. It turns but doesn\'t rise.',fails:'Forced past the closing stop, which crushes the diaphragm.',tip:'Close until it stops. More force isn\'t a tighter seal, just a shorter diaphragm life.',spec:'Counter-clockwise opens.'},
{n:10,name:'Closing stop and indicator',c:'#B23A3A',a:()=>[0,0,S.zc+38.5-zClosed()],does:'Adjustable stop that limits how far the compressor squeezes the diaphragm, and a cap that shows position.',fails:'Missing or wrongly set: the diaphragm is over-compressed or doesn\'t seal.',tip:'Re-set the stop after fitting a new diaphragm.',spec:'—'},
{n:11,name:'Leak detection port',c:'#7E8893',a:()=>[-12,-12,17.6],does:'Small tapped hole in the bonnet that shows fluid if the diaphragm fails.',fails:'Plugged with paint, so a failure goes unnoticed.',tip:'Check it on rounds; pipe it to a safe place on hazardous service.',spec:'1/8–1/4 in NPT.'},
{n:12,name:'Flanged ends',c:'#A3ADB7',a:()=>[-34,0,12],does:'Connect to the pipe.',fails:'Over-tightened bolts crack plastic or lined flanges.',tip:'Lined valves: use the gasket and torque the maker specifies.',spec:'ASME B16.5 or ISO; also threaded, socket, sanitary clamp.'},
{n:13,name:'Flow path',c:'#3E86C9',a:()=>[24,0,-3],does:'Under the diaphragm and over the weir.',fails:'Throttling near closed wears the diaphragm and weir.',tip:'Weir valves throttle fairly well mid-stroke; don\'t throttle near closed.',spec:'—'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-80,R:92};let co='';const top=-88,bot=40;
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
const segBind=(attr,key)=>document.querySelectorAll(`[data-${attr}]`).forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll(`[data-${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S[key]=b.dataset[attr];S.dirty=true;showDetail();}));
segBind('bd','bd');segBind('dm','dm');
$('close').addEventListener('click',()=>{$('turns').value=0;});
$('open').addEventListener('click',()=>{$('turns').value=5;});

// ---------- model ----------
const G2=2*32.174,AP=0.0233;
const cfg=()=>({turns:+$('turns').value,p1:+$('p1').value,crack:$('crack').checked,rupt:$('rupt').checked,bolts:$('bolts').checked,stop:$('stop').checked});
function hyd(tv,c){const x=tv/TURNS,weir=S.bd==='weir',Kopen=weir?2.4:0.6,f=weir?Math.pow(x,0.8):x;
  const KL=(c.p1/0.433)*G2/100-Kopen;
  if(f<=0.002){const q=c.crack?0.5*Math.sqrt(c.p1/50):0;return {f:0,Q:q,v:0,dPv:c.p1,leak:q};}
  const K=Kopen/(f*f),v=Math.sqrt(c.p1/0.433*G2/(KL+K)),Q=v*AP*448.8,dPv=K*v*v/G2*0.433;return {f,Q,v,dPv,leak:0};}
function force(c,h){const weir=S.bd==='weir',ptfe=S.dm==='ptfe',A=weir?4:6,closed=h.f===0;
  if(closed){let F=c.p1*A+(ptfe?600:250)+(weir?0:300);if(c.stop)F+=1200;return F;}
  return (ptfe?220:150)+(weir?0:120);}
let last=performance.now(),uiT=0,coT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.tv;const rate=RM?100:2.5;S.tv+=Math.max(-rate*dt,Math.min(rate*dt,c.turns-S.tv));
  const zc0=zClosed()-(c.stop&&S.tv<0.01?0.8:0);S.zcT=zc0+(ZOPEN-zClosed())*(S.tv/TURNS);S.zc=S.zc===undefined?S.zcT:S.zc+(S.zcT-S.zc)*Math.min(1,dt*10);
  S.h=hyd(S.tv,c);draw(c,dt);
  if(ts-coT>120&&(Math.abs(S.tv-prev)>1e-4||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const h=S.h,p1=c.p1,p2=h.f>0?Math.max(0,p1-h.dPv):(c.crack?p1*0.1:0),zc=S.zc,th=(c.stop&&S.tv<0.01)?0.7:1.2;
  let g='';
  // water (inlet / outlet halves) and bonnet air
  g+=part(13,polyS(Y0([[-30,-9],[0,-9],[0,21],[-14,21],[-14,9],[-30,9]]),`fill="${pc(p1,p1)}"`)+polyS(Y0([[30,-9],[0,-9],[0,21],[14,21],[14,9],[30,9]]),`fill="${pc(p2,p1)}"`));
  const xs=[];for(let k=0;k<=28;k++)xs.push(-14+28*k/28);
  const dTop=xs.map(x=>[x,dProf(x,zc)+th]),dBot=xs.map(x=>[x,dProf(x,zc)]);
  g+=part(6,polyS(Y0(dTop.concat([[14,24],[-14,24]])),`fill="${c.rupt?pc(p1*0.7,p1):'#E9EDF1'}"`));
  // flow particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,h.v*0.12))%1;
  let f='';if(h.Q>0.3&&h.f>0){const weir=S.bd==='weir';for(let k=0;k<26;k++){const u=(S.ph+k/26+((k*37)%11)/110)%1,x=-30+60*u,fr=((k*53)%13)/12;
      const zf=Math.abs(x)<14?(weir?Math.max(-9,Math.abs(x)<13?zw(x)+0.6:-9):-8.4):-8.4,zr=Math.abs(x)<14?dProf(x,zc)-0.8:8.4;const z=zf+fr*Math.max(0.3,zr-zf);const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".9" fill="#fff" opacity=".85"/>`;}}
  if(h.f===0&&c.crack&&!RM){for(let k=0;k<6;k++){const u=((performance.now()/900)+k/6)%1,x=-2+u*12,z=(S.bd==='weir'?zw(x)+0.4:-8.4)+0.3-u*2.5;const q=P(x*G,0,z*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".8" fill="#fff" opacity=".9"/>`;}}
  g+=part(13,f);
  // body cut
  const weir=S.bd==='weir';
  const BOT=weir?[[-30,-12],[-30,-9],[-13,-9],[-8,zw(8)-1.5]].concat([-5,-3,-1.5,0,1.5,3,5].map(x=>[x,zw(x)])).concat([[8,zw(8)-1.5],[13,-9],[30,-9],[30,-12],[16,-12],[12,-15],[-12,-15],[-16,-12]]):[[-30,-12],[-30,-9],[30,-9],[30,-12],[16,-12],[12,-15],[-12,-15],[-16,-12]];
  let bc=cutS(Y0(BOT))+cutY(-30,-14,9,12)+cutY(14,30,9,12);
  bc+=cutS(Y0([[-14,12],[-18,12],[-18,9],[-14,9]]));
  g+=part(1,bc);
  if(weir)g+=part(2,polyS(Y0([-5,-3,-1.5,0,1.5,3,5].map(x=>[x,zw(x)]).concat([[5,zw(5)-0.6],[-5,zw(-5)-0.6]])),`fill="${C.steelL}" ${ES}`));
  g+=part(12,cutY(-34,-30,9,14)+cutY(-34,-30,-14,-9)+cutY(30,34,9,14)+cutY(30,34,-14,-9));
  // diaphragm (edge clamped 12..13.2 over x 14..18)
  const dm=S.dm==='ptfe';
  const DP=dTop.concat(dBot.slice().reverse());
  let dv=polyS(Y0([[-18,12],[-14,12],[-14,13.2],[-18,13.2]]),`fill="${RUB}" ${ES}`)+polyS(Y0([[14,12],[18,12],[18,13.2],[14,13.2]]),`fill="${RUB}" ${ES}`)+polyS(Y0(DP),`fill="${RUB}" ${ES}`);
  if(dm){const FB=dBot.map(p=>[p[0],p[1]+0.35]);dv+=polyS(Y0(dBot.concat(FB.slice().reverse())),`fill="${PTFE}" ${ES}`);}
  if(c.crack)dv+=`<path d="${path3([[-2,0,dProf(-2,zc)],[-1.4,0,dProf(-1.4,zc)+0.7],[-0.7,0,dProf(-0.7,zc)+0.2]])}" fill="none" stroke="#E55" stroke-width=".8"/>`;
  if(c.rupt)dv+=`<path d="${path3([[3,0,dProf(3,zc)-0.2],[3.6,0,dProf(3.6,zc)+1.4],[4.4,0,dProf(4.4,zc)-0.1]])}" fill="none" stroke="#E55" stroke-width="1.1"/>`;
  g+=part(3,dv);
  // stud
  g+=part(4,rY(-1.2,1.2,dProf(0,zc)+th,dProf(0,zc)+th+3.2,`fill="${BRD}" ${ES}`));
  // compressor
  const cb=xs.filter(x=>Math.abs(x)<=12).map(x=>[x,dProf(x,zc)+th]),ctop=Math.max(dProf(12,zc),dProf(0,zc))+th+5;
  g+=part(5,polyS(Y0(cb.concat([[12,ctop],[-12,ctop]])),`fill="${BR}" ${ES}`)+polyS(Y0(cb.concat([[12,ctop],[-12,ctop]])),`fill="url(#hatchB)"`));
  // bonnet cut
  const BL=[[-18,13.2],[-14,13.2],[-14,21],[-3,24],[-3,34],[-5.5,34],[-5.5,27],[-9,26],[-16,22],[-18,18]];
  g+=part(6,cutS(Y0(BL))+cutS(Y0(MX(BL))));
  if(c.bolts&&!RM){let lk='';for(const s of [-1,1])for(let k=0;k<2;k++){const u=((performance.now()/1100)+k/2+(s>0?.25:0))%1;const q=P(s*18.4*G,0,(12.6-u*7)*G);lk+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(1*(1-u*0.4)).toFixed(2)}" fill="#6FA7DA"/>`;}g+=part(7,lk);}
  if(c.rupt&&!RM){let lk='';for(let k=0;k<3;k++){const u=((performance.now()/900)+k/3)%1;const q=P(-12*G,-12*G,(15-u*8)*G);lk+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(1*(1-u*0.4)).toFixed(2)}" fill="#6FA7DA"/>`;}g+=part(11,lk);}
  // stem
  const sb=ctop,stp=zc+(38-zClosed());
  g+=part(8,rY(-2,2,sb,stp,`fill="${BR}" ${ES}`)+rY(-2,2,sb,stp,`fill="url(#hatchB)"`));
  // handwheel
  const zr=36.5,Rw=13,ang=S.tv*2*Math.PI;const ring=r=>sc(arc(a=>[r*Math.cos(a),r*Math.sin(a),zr],0,360,40));
  const pth=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
  let w=`<path d="${pth(ring(Rw))}Z" fill="none" stroke="#2a2f35" stroke-width="3.6"/><path d="${pth(ring(Rw))}Z" fill="none" stroke="#5B6670" stroke-width="2.3"/>`;
  for(let k=0;k<3;k++){const a=ang+k*2*Math.PI/3;w+=`<path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#2a2f35" stroke-width="2.3"/><path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#5B6670" stroke-width="1.3"/>`;}
  w+=poly(sc(hull(arc(a=>[3.6*Math.cos(a),3.6*Math.sin(a),zr-1],0,360,14).concat(arc(a=>[3.6*Math.cos(a),3.6*Math.sin(a),zr+1],0,360,14)))),`fill="#5B6670" ${ES}`);
  g+=part(9,w);
  if(stp>zr+1)g+=part(8,poly(sc(hull(arc(a=>[2*Math.cos(a),2*Math.sin(a),zr+1],0,360,12).concat(arc(a=>[2*Math.cos(a),2*Math.sin(a),stp],0,360,12)))),`fill="${BR}" ${ES}`));
  if(!c.stop)g+=part(10,poly(sc(hull(arc(a=>[2.6*Math.cos(a),2.6*Math.sin(a),stp],0,360,12).concat(arc(a=>[2.6*Math.cos(a),2.6*Math.sin(a),stp+1.4],0,360,12)))),`fill="#8E2C2C" ${ES}`)+poly(sc(arc(a=>[2.6*Math.cos(a),2.6*Math.sin(a),stp+1.4],0,360,12)),`fill="#B23A3A" ${ES}`));
  g+=`<path d="${path3([[-28,0,-6],[-18,0,-6]])}" stroke="#fff" stroke-width="1.4" marker-end="url(#ahw)"/>`+tYp(-23,0.1,-4,'FLOW',2.3,'#fff');
  $('dyn').innerHTML=g;
}
function ui(c){
  const h=S.h,F=force(c,h),rim=Math.max(3,F*0.1/3.5);
  $('turnsV').textContent=c.turns.toFixed(2)+' turns';$('p1V').textContent=c.p1+' psig';
  $('roL').textContent=(S.tv/TURNS*(S.bd==='weir'?0.6:1.4)).toFixed(2)+' in · '+(h.f*100).toFixed(0)+' %';
  $('roF').textContent=h.Q.toFixed(h.Q<10?1:0)+' gpm · '+(h.f>0?h.dPv.toFixed(h.dPv<10?1:0):c.p1)+' psi';
  $('roR').textContent=(h.f===0?F.toFixed(0)+' lbf':'—')+' · '+rim.toFixed(0)+' lbf';
  $('roD').textContent=c.rupt?'ruptured':c.crack?'cracked':(c.stop&&h.f===0)?'over-compressed':'OK';
  const n=[];let cls='ok';
  if(h.f===0){n.push(`Closed: the diaphragm is pressed onto the ${S.bd==='weir'?'weir':'bottom of the bore'}, holding ${c.p1} psi.`);
    if(c.crack){cls='warn';n.push(`The crack at the ${S.bd==='weir'?'weir':'seal line'} passes about ${h.leak.toFixed(1)} gpm. Replace the diaphragm.`);}
    if(c.stop){cls='warn';n.push('No closing stop: the compressor has squashed the diaphragm well past what it needs to seal. It will crack early.');}}
  else{n.push(`${(h.f*100).toFixed(0)} % open: ${h.Q.toFixed(0)} gpm, ${h.dPv.toFixed(h.dPv<10?1:0)} psi across the valve.`);
    if(h.f<0.15&&h.dPv>30){cls='warn';n.push('Throttling near closed: the jet wears the diaphragm and the weir.');}
    if(S.tv>4.99)n.push(S.bd==='weir'?'Fully open, the flow still has to rise over the weir.':'Fully open: a clear, full-bore passage.');}
  if(c.rupt){cls='warn';n.push('Diaphragm ruptured: process fluid is in the bonnet and dripping from the leak detection port. Isolate and replace it now.');}
  if(c.bolts){cls='warn';n.push(`Bonnet bolts have relaxed${S.dm==='ptfe'?' (PTFE cold-flows, so this is common after the first heat cycle)':''}: leaking at the body–bonnet joint. Re-torque in a cross pattern with the valve partly open.`);}
  if(S.dm==='ptfe'&&h.f===0&&!c.stop)n.push('PTFE-faced diaphragms need more closing force than rubber.');
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
requestAnimationFrame(frame);
select(1,false);
})();
