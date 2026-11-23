const G=2.3,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const tZp=(x,y,z,t,sz,fill)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="middle" transform="matrix(${K},0.5,${-K},0.5,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const rZ=(x0,x1,y0,y1,z)=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]];
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,16).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,16)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,16).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,16)));
const yCyl=(xc,zc,r,y0,y1)=>hull(arc(a=>[xc+r*Math.cos(a),y0,zc+r*Math.sin(a)],0,360,16).concat(arc(a=>[xc+r*Math.cos(a),y1,zc+r*Math.sin(a)],0,360,16)));
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>lerpC('#D3E3F2','#1F548F',Math.min(1,p/160));
const HW='#B4235A',BRZ='#C9A227',STL='#7E8893';
const WY=-9.6,WZ=22.4,ZT=25,HX=15;   // worm axis x, z; housing cut height
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-26,-16,-14],[26,-16,-14],[26,16,-14],[-26,16,-14]],`fill="currentColor" opacity=".035"`);
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={op:'worm',ra:60,sz:8,th:0,thD:0,turns:0,dirty:true,ph:0,knock:0,force:0,T:0};
const worm=()=>S.op==='worm',lever=()=>S.op==='lever';
const PARTS=[
{n:1,name:'Valve body',c:'#A3ADB7',a:()=>[0,0,-12],does:'Wafer butterfly body with the seat and stem bearings.',fails:'Seat damage from over-travel.',tip:'The gearbox sees the valve\'s torque, so the valve maker\'s torque figures size the operator.',spec:'Double-offset, Class 150.'},
{n:2,name:'Disc',c:'#A3ADB7',a:()=>{const t=S.thD*D;return [-6*Math.sin(t),-6*Math.cos(t),-4];},does:'Turns a quarter turn about the stem.',fails:'Flow torque drives it closed if nothing holds it.',tip:'Flow torque peaks around 70–80° open.',spec:'Stainless or ductile iron.'},
{n:3,name:'Stem',c:'#7E8893',a:()=>[0.9,0,15],does:'Carries the gearbox output torque to the disc.',fails:'Twisted or sheared by over-torque.',tip:'The stem is often the weakest link: gearbox output is limited to protect it.',spec:'17-4PH stainless.'},
{n:4,name:'Mounting adapter',c:'#A3ADB7',a:()=>[-4,0,18.6],does:'ISO 5211 flange and drive bush that couple the operator to the valve.',fails:'Loose bolts or worn drive flats: lost motion.',tip:'Check the bush is on the right flats; a 90° error makes the indicator lie.',spec:'ISO 5211 F07–F16.'},
{n:5,name:'Gearbox housing',c:'#A3ADB7',show:worm,a:()=>[-9,3,21],does:'Cast housing full of grease; top cover cut away here.',fails:'Water ingress: rust and seizing.',tip:'Weatherproof (IP67) boxes for outdoor and buried valves.',spec:'Cast iron or ductile iron.'},
{n:6,name:'Worm wheel (quadrant)',c:BRZ,show:worm,a:()=>{const a=(-45-S.thD+30)*D;return [4.5*Math.cos(a),4.5*Math.sin(a),23.6];},does:'Bronze toothed segment keyed to the output; turns 90° for the full stroke.',fails:'Teeth wear, giving backlash; stripped by over-torque.',tip:'Only a quarter of the wheel is needed, so quarter-turn boxes use a quadrant.',spec:'Bronze or ductile iron.'},
{n:7,name:'Worm',c:STL,show:worm,a:()=>[-3,WY,WZ+1.8],does:'Steel screw gear on the input shaft; each turn advances the wheel one tooth.',fails:'Rusts if water gets in; wears with the wheel.',tip:'Lead angle under about 5° makes it self-locking.',spec:'Hardened steel.'},
{n:8,name:'Input shaft and bearings',c:STL,show:worm,a:()=>[11.5,WY,WZ+0.9],does:'Carries the worm, with thrust bearings at each end.',fails:'Seal leak; bearing wear lets the worm float.',tip:'End float shows up as extra backlash.',spec:'Taper roller or ball bearings.'},
{n:9,name:'Handwheel',c:HW,show:worm,a:()=>[HX,WY+hwR()*0.7,WZ+hwR()*0.7],does:'Turned by hand; its radius is your lever arm.',fails:'Bent spokes; cheater bars break it.',tip:'Diameter is chosen with the ratio to keep rim force reasonable.',spec:'8–30 in, cast or fabricated.'},
{n:10,name:'Travel stops',c:STL,show:worm,a:()=>[7.4,0.7,23.1],does:'Adjustable bolts that end the stroke at closed and open.',fails:'Set wrong: valve leaks or over-travels.',tip:'Set the closed stop first, with the valve depressurised.',spec:'Locknutted set screws.'},
{n:11,name:'Position indicator',c:'#E0533A',a:()=>{const t=S.thD*D;return lever()?[0,0,22]:[2.6*Math.sin(t),2.6*Math.cos(t),25.2];},does:'Shows disc position (here on the hub with the cover off; normally on top of the cover).',fails:'Fitted 90° out; reads open when shut.',tip:'Confirm it against real flow after any work.',spec:'—'},
{n:12,name:'Lever',c:HW,show:lever,a:()=>{const t=S.thD*D;return [14*Math.sin(t),14*Math.cos(t),21.6];},does:'Turns the valve directly; you supply all the torque.',fails:'Let go unlatched, flow torque swings the disc shut.',tip:'On large butterflies the force gets beyond one person quickly.',spec:'Steel, 10–24 in.'},
{n:13,name:'Notch plate',c:'#A3ADB7',show:lever,a:()=>[-6,4,19.6],does:'Holds the lever at 10° steps with a spring latch.',fails:'Worn latch: disc creeps shut.',tip:'Page 4 shows a worn latch in action.',spec:'—'}
];
const hwR=()=>4+(+$('dia').value-8)/22*7;
const leg=$('legend');
const nm=p=>typeof p.name==='function'?p.name():p.name;
const tx=v=>typeof v==='function'?v():v;
let sel=1;
const drawLegend=()=>{leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}${p.show===worm?' (gear)':p.show===lever?' (lever)':''}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');};
drawLegend();
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-76,R:104};let co='';const top=-83,bot=43;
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
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${nm(o.p)}"><line class="lead" x1="${r1(bx+dx/L*7)}" y1="${r1(by+dy/L*7)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="9" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="6.9"/><text x="${bx}" y="${r1(by+2.5)}" text-anchor="middle" style="font-size:7px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=nm(p);$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
const setSeg=(attr,v)=>document.querySelectorAll(`[data-${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o.dataset[attr]===String(v)?'true':'false'));
function setOp(v){S.op=v;setSeg('op',v);S.dirty=true;drawLegend();showDetail();const on=v==='worm';['dia','dry','lash'].forEach(id=>{$(id).disabled=!on;});document.querySelectorAll('[data-ra]').forEach(b=>b.disabled=!on);}
function select(n,dim=true){sel=n;const p=PARTS[n-1];if(dim&&p.show&&!p.show())setOp(p.show===worm?'worm':'lever');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-op]').forEach(b=>b.addEventListener('click',()=>setOp(b.dataset.op)));
document.querySelectorAll('[data-ra]').forEach(b=>b.addEventListener('click',()=>{S.ra=+b.dataset.ra;setSeg('ra',S.ra);}));
document.querySelectorAll('[data-sz]').forEach(b=>b.addEventListener('click',()=>{S.sz=+b.dataset.sz;setSeg('sz',S.sz);}));
$('over').addEventListener('change',()=>{if($('over').checked)$('short').checked=false;});
$('short').addEventListener('change',()=>{if($('short').checked)$('over').checked=false;});

// ---------- model ----------
const cfg=()=>({pos:+$('pos').value,dp:+$('dp').value,dia:+$('dia').value,over:$('over').checked,short:$('short').checked,dry:$('dry').checked,lash:$('lash').checked});
const SZF={8:1,16:7,24:22},LEVL={8:20,16:36,24:48};
function vTorque(th,c){ // in·lb, worst direction
  const f=SZF[S.sz],a=Math.max(0,th);
  const run=(1.2*c.dp+150)+9*c.dp*Math.pow(a/78,3)*Math.exp(3*(1-a/78));
  const seat=700+2.5*c.dp;
  const T=a<6?Math.max(run,seat*(1-a/6)+run*(a/6)):run;
  return T*f;}
const eff=c=>(S.ra===120?0.25:0.35)*(c.dry?0.45:1);
function force(th,c){const T=vTorque(th,c);if(lever())return T/LEVL[S.sz];return T/(S.ra*eff(c)*c.dia/2);}
const thMin=c=>c.over?-6:c.short?5:0;
function step(dt,c){
  const tgt=Math.max(thMin(c),Math.min(90,c.pos===0?thMin(c):c.pos));
  const F=force(S.th,c);S.force=F;S.T=vTorque(S.th,c);
  let rate;if(lever())rate=F>150?0:F>80?15:45; else{const tps=F>250?0:F>80?0.5:1.2;rate=tps/(S.ra/4)*90;}
  const d=tgt-S.th;S.th+=Math.max(-rate*dt,Math.min(rate*dt,d));
  // displayed disc with backlash flutter
  let th=S.th;if(worm()&&c.lash&&S.th>12&&S.th<85&&c.dp>30){S.ph+=dt;const w=Math.sin(S.ph*9)+0.5*Math.sin(S.ph*23);th-=1.6+1.4*w;if(w<-1.2)S.knock=S.ph;}
  S.thD=th;
  S.turns=worm()?S.th/90*S.ra/4:0;
}
function chart(c){const x0=60,x1=520,y0=20,y1=180;
  const pts=[];let mx=0;for(let a=0;a<=90;a+=2){const f=force(a,c);pts.push([a,f]);mx=Math.max(mx,f);}
  const ym=Math.max(120,Math.min(400,mx*1.15));const X=a=>x0+a/90*(x1-x0),Y=f=>y1-Math.min(f,ym)/ym*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let a=0;a<=90;a+=15)g+=`<line x1="${X(a)}" y1="${y0}" x2="${X(a)}" y2="${y1}" stroke="currentColor" opacity=".08"/><text x="${X(a)}" y="${y1+12}" text-anchor="middle">${a}°</text>`;
  for(let k=0;k<=4;k++){const f=ym*k/4;g+=`<text x="${x0-4}" y="${Y(f)+3}" text-anchor="end">${f.toFixed(0)}</text>`;}
  g+=`<text x="${x0-4}" y="${y0-8}" text-anchor="end">lbf</text>`;
  g+=`<line x1="${x0}" y1="${Y(80)}" x2="${x1}" y2="${Y(80)}" stroke="#B4235A" stroke-dasharray="5 4"/><text x="${x1}" y="${Y(80)-4}" text-anchor="end" fill="#B4235A">80 lbf guideline</text>`;
  g+=`<path d="${pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="#C9A227" stroke-width="2.4"/>`;
  if(mx>ym)g+=`<text x="${x0+6}" y="${y0+10}" fill="#B4235A">off scale: up to ${mx.toFixed(0)} lbf</text>`;
  const a=Math.max(0,S.th);g+=`<circle cx="${X(a)}" cy="${Y(S.force)}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/>`;
  g+=`<text x="${(x0+x1)/2}" y="${y1+26}" text-anchor="middle" opacity=".75">disc angle → (force on ${lever()?'lever':'rim'} to keep it moving)</text></g>`;$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,coT=0,chT=0,lastTh=-99,hwPh=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  const prevTurns=S.turns;for(let k=0;k<4;k++)step(dt/4,c);if(!RM)hwPh+=(S.turns-prevTurns)*360;
  draw(c);
  if(ts-coT>150&&(Math.abs(S.thD-lastTh)>2||S.dirty)){coT=ts;lastTh=S.thD;S.dirty=false;callouts();}
  if(ts-chT>150){chT=ts;chart(c);}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function disc(th){const t=th*D,u=[Math.sin(t),Math.cos(t)];const R=9.6;
  return arc(f=>[-u[0]*R*Math.abs(Math.cos(f)),-u[1]*R*Math.abs(Math.cos(f)),R*Math.sin(f)],-90,90,30);}
function draw(c){
  const th=S.thD,t=th*D,closed=S.th<=1&&!c.over&&!c.short;
  const up=pc(c.dp),dn=closed?pc(2):pc(c.dp*Math.max(0.05,1-Math.max(0,S.th)/40));
  let g='';
  // pipes and body (back halves)
  g+=part(1,poly(sc(xH(-10,-7,13.5)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-7,-3.5,10.8)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-3.5,3.5,14)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(3.5,7,10.8)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(7,10,13.5)),`fill="${C.steel}" ${ES}`));
  // bore interiors (fluid)
  g+=part(1,poly(sc(xH(-10,0,10)),`fill="${up}" ${ES}`)+poly(sc(xH(0,10,10)),`fill="${dn}" ${ES}`));
  // disc (back half)
  g+=part(2,polyS(disc(th),`fill="#BFC7CF" ${ES}`));
  // cut faces of pipe walls and body
  g+=part(1,cutY(-10,-7,10,13.5)+cutY(-10,-7,-13.5,-10)+cutY(-7,-3.5,10,10.8)+cutY(-7,-3.5,-10.8,-10)+cutY(-3.5,3.5,10,14)+cutY(-3.5,3.5,-14,-10)+cutY(7,10,10,13.5)+cutY(7,10,-13.5,-10)+cutY(3.5,7,10,10.8)+cutY(3.5,7,-10.8,-10));
  // neck
  g+=part(1,poly(sc(vHc(3.2,14,18)),`fill="${C.steel}" ${ES}`)+cutY(-3.2,-1,14,18)+cutY(1,3.2,14,18));
  // stem in cut
  g+=part(3,rY(-0.9,0.9,-10,lever()?21.5:24.5,`fill="${STL}" ${ES}`));
  // adapter
  g+=part(4,poly(sc(vHc(5.5,18,19.5)),`fill="${C.steel}" ${ES}`)+cutY(-5.5,-1,18,19.5)+cutY(1,5.5,18,19.5));
  if(lever()){
    // notch plate
    let np=polyS(arc(a=>[7.5*Math.cos(a),7.5*Math.sin(a),20],0,100,20).concat([[0,0,20]]),`fill="${C.steelL}" ${ES}`);
    for(let a=0;a<=90;a+=10){const r=a*D;np+=`<path d="${path3([[6.6*Math.sin(r),6.6*Math.cos(r),20],[7.5*Math.sin(r),7.5*Math.cos(r),20]])}" stroke="#2a2f35" stroke-width=".7"/>`;}
    g+=part(13,np);
    const u=[Math.sin(t),Math.cos(t)],v=[-u[1],u[0]];const L=16;
    const bar=[[ -2*u[0]+0.8*v[0],-2*u[1]+0.8*v[1]],[L*u[0]+0.8*v[0],L*u[1]+0.8*v[1]],[L*u[0]-0.8*v[0],L*u[1]-0.8*v[1]],[-2*u[0]-0.8*v[0],-2*u[1]-0.8*v[1]]];
    g+=part(12,poly(hull(bar.map(p=>[p[0]*G,p[1]*G,20.6*G]).concat(bar.map(p=>[p[0]*G,p[1]*G,21.4*G]))),`fill="#8E1C47" ${ES}`)+polyS(bar.map(p=>[p[0],p[1],21.4]),`fill="${HW}" ${ES}`));
    g+=part(11,`<path d="${path3([[0,0,21.6],[3.4*u[0],3.4*u[1],21.6]])}" stroke="#E0533A" stroke-width="1.6"/>`);
  } else {
    // housing: outer box, interior, gears, front walls, cut tops
    const X0=-9,X1=9,Y0=-13,Y1=6,Z0=19.5,W=1.2;
    g+=part(5,boxS(X0,X1,Y0,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9']));
    g+=part(5,polyS(rZ(X0+W,X1-W,Y0+W,Y1-W,20.6),`fill="#4B545C"`)+polyS([[X0+W,Y0+W,20.6],[X0+W,Y1-W,20.6],[X0+W,Y1-W,ZT],[X0+W,Y0+W,ZT]],`fill="#5B6670"`)+polyS([[X0+W,Y0+W,20.6],[X1-W,Y0+W,20.6],[X1-W,Y0+W,ZT],[X0+W,Y0+W,ZT]],`fill="#6B7680"`));
    // stop bolts (along x at y 0.7)
    const cs=thMin(c),tipC=5.9-cs*0.12;
    g+=part(10,poly(sc(xCyl(X0-1.6,-5.9,0.7,22.4,0.7)),`fill="${STL}" ${ES}`)+poly(sc(xCyl(X0-1,X0,0.7,22.4,1.2)),`fill="#5B6670" ${ES}`));
    g+=part(10,poly(sc(xCyl(tipC,X1,0.7,22.4,0.7)),`fill="${STL}" ${ES}`));
    // worm wheel quadrant
    const ca=-45-th,R=7;const sector=z=>[[0,0,z]].concat(arc(a=>[R*Math.cos(a),R*Math.sin(a),z],(ca-52),(ca+52),26));
    let teeth=[];const n=26;for(let i=0;i<=n;i++){const a=(ca-52+104*i/n)*D,r=i%2?R:R-0.6;teeth.push([r*Math.cos(a),r*Math.sin(a),23.8]);}
    g+=part(6,poly(sc(hull(sector(21).concat(sector(23.8)))),`fill="#9C7C17" ${ES}`)+polyS([[0,0,23.8]].concat(teeth),`fill="${BRZ}" ${ES}`));
    g+=part(6,poly(sc(vCyl(0,0,2.6,20.6,24.4)),`fill="${BRZ}" ${ES}`)+polyS(arc(a=>[2.6*Math.cos(a),2.6*Math.sin(a),24.4],0,360,20),`fill="#DCC06A" ${ES}`));
    g+=part(11,`<path d="${path3([[0,0,24.5],[2.5*Math.sin(t),2.5*Math.cos(t),24.5]])}" stroke="#E0533A" stroke-width="1.6"/>`+polyS(rZ(-0.45,0.45,-0.45,0.45,24.5),`fill="${STL}"`));
    // worm + shaft (along x)
    g+=part(8,poly(sc(xCyl(X0+W,X1+5,WY,WZ,0.9)),`fill="${STL}" ${ES}`));
    g+=part(7,poly(sc(xCyl(-6.5,6.5,WY,WZ,2.2)),`fill="#99A2AB" ${ES}`));
    let th3='';const ph=((hwPh/360)%1+1)%1;for(let k=-6;k<=6;k++){const x=k+ph-0.5;if(x<-6.3||x>6.3)continue;th3+=`<path d="${path3([[x-0.45,WY-2.15,WZ+0.4],[x,WY,WZ+2.2],[x+0.45,WY+2.15,WZ+0.4]])}" fill="none" stroke="#4B545C" stroke-width=".8"/>`;}
    g+=part(7,th3);
    g+=part(8,poly(sc(xCyl(X0+W,X0+2.4,WY,WZ,1.6)),`fill="#5B6670" ${ES}`)+poly(sc(xCyl(X1-2.4,X1-W,WY,WZ,1.6)),`fill="#5B6670" ${ES}`));
    // front walls + cut tops
    g+=part(5,boxS(X0,X1,Y1-W,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9'])+boxS(X1-W,X1,Y0,Y1,Z0,ZT,[C.steelL,C.steel,'#B9C1C9']));
    g+=part(5,cutS(rZ(X0,X1,Y0,Y0+W,ZT))+cutS(rZ(X0,X1,Y1-W,Y1,ZT))+cutS(rZ(X0,X0+W,Y0+W,Y1-W,ZT))+cutS(rZ(X1-W,X1,Y0+W,Y1-W,ZT)));
    g+=part(10,poly(sc(xCyl(X1,X1+1,0.7,22.4,1.2)),`fill="#5B6670" ${ES}`)+poly(sc(xCyl(X1+1,X1+1.6,0.7,22.4,0.7)),`fill="${STL}" ${ES}`));
    g+=part(8,poly(sc(xCyl(X1,HX,WY,WZ,0.9)),`fill="${STL}" ${ES}`)+poly(sc(xCyl(X1,X1+1.2,WY,WZ,1.8)),`fill="#5B6670" ${ES}`));
    // handwheel in the y-z plane at x = HX
    const hr=hwR(),a0=hwPh*D;
    const ring=r=>arc(a=>[HX,WY+r*Math.cos(a),WZ+r*Math.sin(a)],0,360,40);
    let hw=`<path d="${path3(ring(hr))}Z" fill="none" stroke="${HW}" stroke-width="${r1(1.3*G)}"/>`;
    for(let k=0;k<3;k++){const a=a0+k*120*D;hw+=`<path d="${path3([[HX,WY,WZ],[HX,WY+hr*Math.cos(a),WZ+hr*Math.sin(a)]])}" stroke="${HW}" stroke-width="1.6"/>`;}
    hw+=poly(sc(xCyl(HX-0.6,HX+0.6,WY,WZ,1.2)),`fill="${HW}" ${ES}`);
    {const q=[WY+hr*Math.cos(a0),WZ+hr*Math.sin(a0)];hw+=poly(sc(xCyl(HX,HX+2.4,q[0],q[1],0.55)),`fill="#2a2f35"`);}
    g+=part(9,hw);
  }
  if(worm()&&c.lash&&S.ph-S.knock<0.08&&S.th>12)g+=tYp(11,0,4,'KNOCK',4,'#B4235A','start');
  // flow direction label
  g+=tYp(-8.5,0.1,-12.6,'FLOW →',2.2,'currentColor','start');
  $('dyn').innerHTML=g;
}
function ui(c){
  $('posV').textContent=c.pos+'°';$('dpV').textContent=c.dp+' psi';$('diaV').textContent=c.dia+' in';
  const shown=Math.max(0,S.th);
  $('roA').textContent=(S.th<0?S.th.toFixed(0):shown.toFixed(0))+'°'+(worm()?' · '+S.turns.toFixed(1)+' turns':'');
  $('roT').textContent=(S.T/12).toFixed(0)+' ft·lbf';
  $('roFL').textContent=lever()?`Force on the ${LEVL[S.sz]} in lever`:'Force on the rim';
  $('roF').textContent=S.force.toFixed(0)+' lbf';
  const tps=1.2;$('roN').textContent=lever()?'about 2 s':`${S.ra/4} turns · about ${Math.round(S.ra/4/tps)} s`;
  const n=[];let cls='ok';
  if(S.force>(lever()?150:250)){cls='warn';n.push(`Can't move it: ${S.force.toFixed(0)} lbf needed on the ${lever()?'lever':'rim'}. `+(lever()?`A ${S.sz} in butterfly at ${c.dp} psi needs a gearbox.`:'Go up a ratio, use a bigger handwheel, or fit a powered actuator.'));}
  else if(S.force>80){cls='warn';n.push(`Heavy: ${S.force.toFixed(0)} lbf on the ${lever()?'lever':'rim'}, over the 80 lbf guideline. `+(S.th<6?'This is the seating (break-out) torque, the worst point on this valve.':'This is flow torque near its peak.'));}
  if(worm()&&c.dry){if(cls==='ok')cls='warn';n.push(`Dry, rusted gearbox: efficiency drops from ${S.ra===120?25:35}% to about ${Math.round(eff(c)*100)}%, so the same valve needs more than twice the effort. Grease it and check the shaft seal.`);}
  if(c.over&&S.th<0.5){cls='warn';n.push('Closed stop backed out: the disc has turned 6° past centre and is lifting off the far side of the seat. It leaks and the seat gets worn.');}
  if(c.short&&S.th<5.5){cls='warn';n.push('Closed stop screwed in too far: the gearbox stops at 5°, before the disc reaches the seat. The indicator says shut but the valve passes flow.');}
  if(worm()&&c.lash&&S.th>12&&S.th<85&&c.dp>30){cls='warn';n.push('Worn worm wheel: flow torque rocks the disc in the free play, so it flutters and knocks. Position is a few degrees off the indicator.');}
  if(lever()&&S.th>10&&S.th<85&&c.dp>=40&&S.force<=150)n.push('Lever: flow torque is trying to swing the disc shut. Only the notch-plate latch holds it; let go with the latch up and it slams, causing water hammer.');
  if(!n.length){if(S.th<=0.5)n.push(`Closed and sealed. To open: ${S.force.toFixed(0)} lbf on the ${lever()?'lever':'rim'}${worm()?`, ${S.ra/4} handwheel turns to full open`:''}.`);
    else n.push(`${Math.round(S.th)}° open, needing ${S.force.toFixed(0)} lbf. `+(worm()?`The ${S.ra}:1 worm multiplies your ${S.force.toFixed(0)} lbf on a ${c.dia/2} in radius into ${(S.T/12).toFixed(0)} ft·lbf at the valve, and holds position on its own (self-locking).`:''));}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
setOp('worm');
requestAnimationFrame(frame);
select(1,false);
})();
