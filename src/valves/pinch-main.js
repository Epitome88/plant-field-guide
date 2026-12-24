const G=1.25,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,12).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,12)));
const yCyl=(x,z,r,y0,y1)=>hull(arc(a=>[x+r*Math.cos(a),y0,z+r*Math.sin(a)],0,360,14).concat(arc(a=>[x+r*Math.cos(a),y1,z+r*Math.sin(a)],0,360,14)));
const BR=C.brass,BRD='#8F7518',RUB='#2A2D30',AIR='#B9AEDB';
const R0=10,T=2.4,LP=14;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=(p,pm,sl)=>lerpC(sl?'#CFC7B6':'#C8DCEF',sl?'#6E5B3E':'#245E9E',pm>0?p/pm:0);
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={tv:8,c:0,ph:0,op:'mech',fl:'slurry',dirty:true};
const TURNS=8;
const hOf=(x,g)=>{const u=Math.abs(x)<LP?Math.cos(Math.PI*x/(2*LP))**2:0;return R0-(R0-g)*u;};
const wOf=h=>R0+(R0-h)*0.57;
const mech=()=>S.op==='mech';
const PARTS=[
{n:1,name:'Sleeve',c:'#2A2D30',a:()=>[-16,0,R0+T*0.6],does:'Fabric-reinforced rubber tube: the only part the fluid touches. Squeezed flat to close.',fails:'Worn through at the pinch by abrasives; cracked by over-pinching or age; swollen by the wrong fluid.',tip:'Replace on a schedule based on cycles; inspect the pinch area for bulges and cracks.',spec:'Natural rubber, EPDM, NBR, CSM, food grade.'},
{n:2,name:'Sleeve flanges',c:'#2A2D30',a:()=>[-26.7,0,17],does:'Rubber flanges moulded onto the sleeve that act as the flange gaskets.',fails:'Cut or extruded by uneven bolting.',tip:'Usually no extra gaskets: the sleeve flange is the seal.',spec:'—'},
{n:3,name:'Valve end flanges',c:'#A3ADB7',a:()=>[-22,0,-19],does:'Steel flanges that clamp the sleeve flanges and carry the frame or housing.',fails:'Corrosion where slurry gets in after a sleeve failure.',tip:'Tighten mating bolts evenly in a cross pattern.',spec:'Drilled to ASME B16.5 or ISO.'},
{n:4,name:'Frame / housing',c:'#A3ADB7',a:()=>mech()?[16,-22,-24]:[14,0,-21],does:()=>mech()?'Open frame that ties the end flanges together and carries the pinch mechanism.':'Sealed body round the sleeve that holds the closing air.',fails:()=>mech()?'Bent by forcing the handwheel.':'Corrodes or fills with slurry after a sleeve failure.',tip:()=>mech()?'An open frame lets you see sleeve leaks straight away.':'Fit a drain or sight glass to spot sleeve failures early.',spec:'Cast iron, steel or aluminium.'},
{n:5,name:'Pinch bars',c:'#C9A227',show:mech,a:()=>[3,-4,hOf(0,S.g)+T+2.4],does:'Round bars that squeeze the sleeve from top and bottom so it closes on the centreline.',fails:'Rough or sharp bars cut the sleeve.',tip:'Double-acting bars keep wear even top and bottom.',spec:'Steel, rounded.'},
{n:6,name:'Stem and yoke nut',c:'#C9A227',show:mech,a:()=>[2,0,hOf(0,S.g)+T+12],does:'Screw that drives the bars; the yoke nut in the top crossbar takes the thrust.',fails:'Dry or dirty threads.',tip:'Fit a travel stop so it can\'t over-pinch the sleeve.',spec:'Stainless stem, bronze nut.'},
{n:7,name:'Handwheel',c:'#3A4148',show:mech,a:()=>[10,-6,40],does:'Turns the yoke nut.',fails:'Forced past closed, over-pinching the sleeve.',tip:'Close until the stop, no further.',spec:'Counter-clockwise opens.'},
{n:8,name:'Air port and solenoid',c:'#7E8893',show:()=>!mech(),a:()=>[2,0,26],does:'Supplies air to the housing to close and vents it to open, usually through a 3-way solenoid valve.',fails:'Undersized line or regulator set low: the valve won\'t close against line pressure.',tip:'Housing air must be line pressure plus the maker\'s closing margin, often 15–35 psi and more for stiff sleeves.',spec:'1/4–1/2 in NPT; 3-way solenoid.'},
{n:9,name:'Housing air space',c:'#B9AEDB',show:()=>!mech(),a:()=>[-8,0,17.5],does:'Air here presses all round the sleeve and collapses it.',fails:'Fills with process if the sleeve bursts.',tip:'If housing air turns up in the line, the sleeve is worn through.',spec:'—'},
{n:10,name:'Mating flanges and bolts',c:'#7E8893',a:()=>[-31,0,19],does:'The pipe flanges each side.',fails:'Uneven bolting distorts the sleeve flange.',tip:'Check flange drilling (ASME, AWWA, ISO) before ordering.',spec:'—'},
{n:11,name:'Flow path',c:'#3E86C9',a:()=>[36,0,-5],does:'Straight, smooth bore with nothing in the way when open.',fails:'Throttling near closed wears the sleeve at the pinch.',tip:'Keep slurry velocity moderate.',spec:'K about 0.3 fully open.'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}${p.show?(p.n<=7?' (mech.)':' (air)'):''}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-80,R:92};let co='';const top=-76,bot=46;
  const all=PARTS.filter(p=>!p.show||p.show()).map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){
    const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+18,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${o.p.name}"><line class="lead" x1="${r1(bx+dx/L*7.5)}" y1="${r1(by+dy/L*7.5)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="10" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="7.4"/><text x="${bx}" y="${r1(by+2.6)}" text-anchor="middle" style="font-size:7.4px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=p.name;$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
function setOp(v){document.querySelectorAll('[data-op]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.op===v?'true':'false'));S.op=v;S.dirty=true;$('turns').disabled=v!=='mech';$('pa').disabled=v==='mech';$('roXl').textContent=v==='mech'?'Thrust · rim force':'Housing air · needed to close';showDetail();}
function select(n,dim=true){sel=n;const p=PARTS[n-1];if(dim&&p.show&&!p.show())setOp(n<=7?'mech':'air');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-op]').forEach(b=>b.addEventListener('click',()=>setOp(b.dataset.op)));
document.querySelectorAll('[data-fl]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-fl]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.fl=b.dataset.fl;}));
$('close').addEventListener('click',()=>{if(mech())$('turns').value=0;else $('pa').value=Math.min(140,+$('p1').value+30);});
$('open').addEventListener('click',()=>{if(mech())$('turns').value=8;else $('pa').value=0;});
setOp('mech');

// ---------- model ----------
const G2=2*32.174,AP=0.0513,PCL=25;
const cfg=()=>({turns:+$('turns').value,pa:+$('pa').value,p1:+$('p1').value,worn:$('worn').checked,over:$('over').checked,vac:$('vac').checked});
function closureTarget(c){let cl=mech()?1-c.turns/TURNS:Math.max(0,Math.min(1,(c.pa-c.p1)/PCL));
  if(c.vac)cl=Math.max(cl,0.45);return cl;}
function hyd(cl,c){const g=R0*(1-cl),a=(g/R0)*(1+0.57*(1-g/R0));const KL=(c.p1/0.433)*G2/100-0.3;
  if(a<=0.004){return {a:0,Q:0,v:0,dPv:c.p1,g};}
  const Cc=0.62+0.38*a*a*a,K=Math.pow(1/(Cc*a)-1,2)+0.3,v=Math.sqrt(c.p1/0.433*G2/(KL+K)),Q=v*AP*448.8,dPv=K*v*v/G2*0.433;return {a,Q,v,dPv,g,vj:v/(Cc*a)};}
let last=performance.now(),uiT=0,coT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.c,tgt=closureTarget(c),rate=RM?100:(mech()?0.35:1.6);S.c+=Math.max(-rate*dt,Math.min(rate*dt,tgt-S.c));
  S.g=R0*(1-S.c);S.h=hyd(S.c,c);draw(c,dt);
  if(ts-coT>120&&(Math.abs(S.c-prev)>1e-4||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const h=S.h,p1=c.p1,sl=S.fl==='slurry',p2=h.a>0?Math.max(0,p1-h.dPv):0,g=S.g,sq=(c.over&&S.c>0.995)?0.8:1,TT=T*sq;
  let o=polyS([[-46,-28,-26],[46,-28,-26],[46,8,-26],[-46,8,-26]],`fill="currentColor" opacity=".035"`);
  // pipe & flanges upstream (back)
  o+=part(10,poly(sc(xH(-46,-31.4,13)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-31.4,-27.4,22)),`fill="${C.steel}" ${ES}`));
  o+=part(2,poly(sc(xH(-27.4,-26,19)),`fill="${RUB}" ${ES}`));
  o+=part(3,poly(sc(xH(-26,-22,22)),`fill="${C.steel}" ${ES}`));
  if(mech()){o+=part(4,boxS(-22,22,-25,-22,-24,32,[C.steelL,C.steel,'#B9C1C9'])+boxS(-7,7,-25,0,32,36,[C.steelL,C.steel,'#B9C1C9'])+boxS(-7,7,-25,0,-28,-24,[C.steelL,C.steel,'#B9C1C9']));}
  else{o+=part(4,poly(sc(xH(-22,22,22)),`fill="${C.steel}" ${ES}`));o+=part(9,poly(sc(xH(-22,22,19)),`fill="${lerpC('#DCD6EE','#7E6FB5',c.pa/140)}" ${ES}`));}
  // sleeve outer & inner back surfaces by slices
  const N=36,xs=[];for(let k=0;k<=N;k++)xs.push(-22+44*k/N);
  const ring=(x,hh,ww)=>arc(a=>[x,-ww*Math.sin(a),hh*Math.cos(a)],0,180,16);
  let so='',si='';for(let k=0;k<N;k++){const x0=xs[k],x1=xs[k+1],h0=hOf(x0,g),h1=hOf(x1,g),w0=wOf(h0),w1=wOf(h1);
    so+=poly(sc(hull(ring(x0,h0+TT,w0+TT).concat(ring(x1,h1+TT,w1+TT)))),`fill="${RUB}"`);
    const pp=x1<0?p1:p2;si+=poly(sc(hull(ring(x0,Math.max(0.15,h0),w0).concat(ring(x1,Math.max(0.15,h1),w1)))),`fill="${pc(pp,p1,sl)}"`);}
  o+=part(1,so)+part(11,si);
  // pipe/flange interior back
  o+=part(11,poly(sc(xH(-46,-22,R0)),`fill="${pc(p1,p1,sl)}"`));
  // bars (mech), back halves
  if(mech()){const zb=hOf(0,g)+TT+2.4;const wy=wOf(hOf(0,g))+4;o+=part(5,poly(sc(yCyl(0,-zb,2.4,-wy,0)),`fill="${BRD}" ${ES}`)+poly(sc(yCyl(0,zb,2.4,-wy,0)),`fill="${BRD}" ${ES}`));}
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,h.v*0.12))%1;
  let f='';if(h.Q>1){for(let k=0;k<30;k++){const u=(S.ph+k/30+((k*37)%11)/110)%1,x=-46+92*u,fr=(((k*53)%15)-7)/7;const hh=Math.abs(x)<22?hOf(x,g):R0;const q=P(x*G,0,fr*hh*0.8*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${sl?1.1:0.9}" fill="${sl?'#E9DFC9':'#fff'}" opacity=".85"/>`;}}
  o+=part(11,f);
  // cut faces: pipes and flanges
  let cf='';for(const s of [-1,1]){const xp=s<0?[-46,-31.4]:[31.4,46],xm=s<0?[-31.4,-27.4]:[27.4,31.4],xv=s<0?[-26,-22]:[22,26];
    cf+=cutY(xp[0],xp[1],R0,13)+cutY(xp[0],xp[1],-13,-R0)+cutY(xm[0],xm[1],R0,22)+cutY(xm[0],xm[1],-22,-R0);}
  o+=part(10,cf);
  let vf='';for(const s of [-1,1]){const xv=s<0?[-26,-22]:[22,26];vf+=cutY(xv[0],xv[1],R0+T,22)+cutY(xv[0],xv[1],-22,-R0-T);}
  o+=part(3,vf);
  // sleeve cut walls + flanges
  const top=xs.map(x=>[x,hOf(x,g)]),topO=xs.map(x=>[x,hOf(x,g)+TT]);
  let sw=polyS(Y0(top.concat(topO.slice().reverse())),`fill="${RUB}" ${ES}`)+polyS(Y0(top.map(p=>[p[0],-p[1]]).concat(topO.slice().reverse().map(p=>[p[0],-p[1]]))),`fill="${RUB}" ${ES}`);
  for(const s of [-1,1]){const xa=s<0?[-27.4,-22]:[22,27.4],xf=s<0?[-27.4,-26]:[26,27.4];sw+=rY(xa[0],xa[1],R0,R0+T,`fill="${RUB}" ${ES}`)+rY(xa[0],xa[1],-R0-T,-R0,`fill="${RUB}" ${ES}`)+rY(xf[0],xf[1],R0,19,`fill="${RUB}" ${ES}`)+rY(xf[0],xf[1],-19,-R0,`fill="${RUB}" ${ES}`);}
  if(c.worn){const z=hOf(3,g)+TT*0.5;sw+=`<path d="${path3([[2,0,z-0.8],[3,0,z+0.8],[4,0,z-0.8]])}" fill="none" stroke="#E55" stroke-width="1.1"/>`;}
  o+=part(1,sw);
  // downstream pipe & flanges (front of x) back halves drawn after? they are further from viewer than nothing; draw now
  o+=part(3,poly(sc(xH(22,26,22)),`fill="${C.steel}" ${ES}`)+cutY(22,26,R0+T,22)+cutY(22,26,-22,-R0-T));
  o+=part(2,poly(sc(xH(26,27.4,19)),`fill="${RUB}" ${ES}`)+rY(26,27.4,R0,19,`fill="${RUB}" ${ES}`)+rY(26,27.4,-19,-R0,`fill="${RUB}" ${ES}`));
  o+=part(10,poly(sc(xH(27.4,31.4,22)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(31.4,46,13)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(27.4,46,R0)),`fill="${pc(p2,p1,sl)}"`)+cutY(27.4,31.4,R0,22)+cutY(27.4,31.4,-22,-R0)+cutY(31.4,46,R0,13)+cutY(31.4,46,-13,-R0));
  if(h.Q>1){let f2='';for(let k=0;k<10;k++){const u=(S.ph+k/10+0.03)%1,x=27.4+18.6*u,fr=(((k*53)%15)-7)/7;const q=P(x*G,0,fr*R0*0.8*G);f2+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${sl?1.1:0.9}" fill="${sl?'#E9DFC9':'#fff'}" opacity=".85"/>`;}o+=part(11,f2);}
  // operator
  if(mech()){const zb=hOf(0,g)+TT+2.4;
    o+=part(5,polyS(Y0(arc(a=>[2.4*Math.cos(a),zb+2.4*Math.sin(a)],0,360,16)),`fill="${BR}" ${ES}`)+polyS(Y0(arc(a=>[2.4*Math.cos(a),-zb+2.4*Math.sin(a)],0,360,16)),`fill="${BR}" ${ES}`));
    o+=part(4,cutY(-7,-1.8,32,36)+cutY(1.8,7,32,36)+cutY(-7,-1.8,-28,-24)+cutY(1.8,7,-28,-24));
    o+=part(6,rY(-1.8,1.8,zb+2.4,zb+2.4+34,`fill="${BR}" ${ES}`)+rY(-1.8,1.8,-zb-2.4-12,-zb-2.4,`fill="${BR}" ${ES}`)+rY(-2.6,-1.8,32,36.6,`fill="${BRD}" ${ES}`)+rY(1.8,2.6,32,36.6,`fill="${BRD}" ${ES}`));
    const zr=40,Rw=12,ang=(S.c)*TURNS*2*Math.PI;const ring2=sc(arc(a=>[Rw*Math.cos(a),Rw*Math.sin(a),zr],0,360,40));const pth=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
    let w=`<path d="${pth(ring2)}Z" fill="none" stroke="#2a2f35" stroke-width="3.4"/><path d="${pth(ring2)}Z" fill="none" stroke="#5B6670" stroke-width="2.1"/>`;
    for(let k=0;k<3;k++){const a=-ang+k*2*Math.PI/3;w+=`<path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#2a2f35" stroke-width="2.2"/><path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#5B6670" stroke-width="1.2"/>`;}
    w+=poly(sc(hull(arc(a=>[3.4*Math.cos(a),3.4*Math.sin(a),zr-1],0,360,14).concat(arc(a=>[3.4*Math.cos(a),3.4*Math.sin(a),zr+1],0,360,14)))),`fill="#5B6670" ${ES}`);
    o+=part(7,w);
    const stp=zb+2.4+34;if(stp>zr+1)o+=part(6,poly(sc(hull(arc(a=>[1.8*Math.cos(a),1.8*Math.sin(a),zr+1],0,360,12).concat(arc(a=>[1.8*Math.cos(a),1.8*Math.sin(a),stp],0,360,12)))),`fill="${BR}" ${ES}`));
  }else{
    const ac=lerpC('#DCD6EE','#7E6FB5',c.pa/140);
    o+=part(9,polyS(Y0(xs.map(x=>[x,hOf(x,g)+TT]).concat([[22,19],[-22,19]])),`fill="${ac}"`)+polyS(Y0(xs.map(x=>[x,-hOf(x,g)-TT]).concat([[22,-19],[-22,-19]])),`fill="${ac}"`));
    o+=part(4,cutY(-22,22,19,22)+cutY(-22,22,-22,-19));
    o+=part(8,rY(-1.2,1.2,19,22,`fill="${ac}"`)+poly(sc(vCyl(0,0,1.6,22,26)),`fill="${C.steelD}" ${ES}`)+boxS(-4,4,-3,3,26,31,['#3A4148','#2A3036','#5B6670'])+poly(sc(vCyl(0,0,2.2,31,34)),`fill="#B23A3A" ${ES}`));
    if(c.worn&&!RM){let b='';if(c.pa>c.p1){for(let k=0;k<6;k++){const u=((performance.now()/800)+k/6)%1,x=4+u*20,z=(((k*7)%5)-2)*1.5;const q=P(x*G,0,z*G);b+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="1.2" fill="none" stroke="#fff" stroke-width=".7"/>`;}}o+=part(9,b);}
  }
  if(c.worn&&!RM&&mech()&&S.c<0.99){let d='';for(let k=0;k<4;k++){const u=((performance.now()/900)+k/4)%1;const q=P(3*G,0,(-R0-T-u*12)*G);d+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(1.1*(1-u*0.4)).toFixed(2)}" fill="${sl?'#8A7759':'#6FA7DA'}"/>`;}o+=part(1,d);}
  o+=`<path d="${path3([[-44,0,-4],[-34,0,-4]])}" stroke="#fff" stroke-width="1.4" marker-end="url(#ahw)"/>`+tYp(-39,0.1,-2,'FLOW',2.4,'#fff');
  $('dyn').innerHTML=o;
}
function ui(c){
  const h=S.h,closed=h.a===0;
  $('turnsV').textContent=c.turns.toFixed(1)+' turns';$('paV').textContent=c.pa+' psig';$('p1V').textContent=c.p1+' psig';
  $('roA').textContent=(S.c*100).toFixed(0)+' % · '+(h.a*100).toFixed(0)+' %';
  $('roF').textContent=h.Q.toFixed(h.Q<10?1:0)+' gpm · '+(h.a>0?h.dPv.toFixed(h.dPv<10?1:0):c.p1)+' psi';
  const need=c.p1+PCL;
  if(mech()){const F=(S.c>0.995?c.p1*9:c.p1*9*S.c)+1500*S.c+(c.over&&S.c>0.995?2500:0);$('roX').textContent=F.toFixed(0)+' lbf · '+Math.max(3,F*0.15/7).toFixed(0)+' lbf';}
  else $('roX').textContent=c.pa+' · '+need+' psig';
  $('roS').textContent=c.worn?'worn through':(c.over&&S.c>0.995)?'over-pinched':c.vac?'collapsing':'OK';
  const n=[];let cls='ok';
  if(closed)n.push(`Closed: the sleeve walls are pressed together, holding ${c.p1} psi.`);
  else n.push(`${(h.a*100).toFixed(0)} % flow area: ${h.Q.toFixed(0)} gpm, ${h.dPv.toFixed(h.dPv<10?1:0)} psi across the valve.`);
  if(!mech()){if(c.pa>0&&c.pa<need&&!closed){cls='warn';n.push(`Housing air ${c.pa} psig isn't enough: line pressure ${c.p1} psi plus about ${PCL} psi to collapse the sleeve means about ${need} psig is needed to close.`);}
    if(c.pa===0&&!c.vac)n.push('Air vented: line pressure and the sleeve\'s own stiffness hold it open.');}
  if(!closed&&h.a<0.15&&S.fl==='slurry'){cls='warn';n.push(`Throttling slurry near closed: about ${h.vj.toFixed(0)} ft/s through the pinch. That wears the sleeve fast.`);}
  if(c.vac){cls='warn';n.push('On a pump suction the vacuum pulls the sleeve in even when it should be open: flow is choked and the pump can cavitate. Use a vacuum-rated sleeve or a vacuum-assisted housing.');}
  if(c.over&&mech()&&S.c>0.995){cls='warn';n.push('Over-pinched: there\'s no travel stop, so the bars keep squeezing after the sleeve has sealed. It will crack at the folds. Set a stop.');}
  if(c.worn){cls='warn';n.push(mech()?'Sleeve worn through: '+(S.fl==='slurry'?'slurry':'water')+' is leaking out of the frame.':(c.pa>c.p1?'Sleeve worn through: housing air is bubbling into the line.':'Sleeve worn through: process is getting into the housing and out of the air exhaust.'));}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
requestAnimationFrame(frame);
select(1,false);
})();
