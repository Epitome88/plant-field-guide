const G=1.8,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const vHc=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const MX=pts=>pts.map(p=>[-p[0],p[1]]);
const BR=C.brass,BRD='#8F7518',BLK='#1B1D1F';
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=(p,pm)=>lerpC('#C8DCEF','#245E9E',pm>0?p/pm:0);
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#B4235A"/></marker></defs>`;
st+=polyS([[-26,-18,-12],[26,-18,-12],[26,6,-12],[-26,6,-12]],`fill="currentColor" opacity=".035"`);
st+=part(1,boxS(-16,16,-10,0,-12,12,[C.steelL,C.steel,'#B9C1C9']));
st+=part(6,poly(sc(vHc(5.5,12,20)),`fill="${C.steel}" ${ES}`));
{const hx=z=>arc(a=>[7*Math.cos(a+Math.PI/6),7*Math.sin(a+Math.PI/6),z],180,360,4);st+=part(6,poly(sc(hull(hx(13).concat(hx(17)))),`fill="${C.steelD}" ${ES}`)+poly(sc(arc(a=>[7*Math.cos(a+Math.PI/6),7*Math.sin(a+Math.PI/6),17],0,360,6)),`fill="${C.steelL}" ${ES}`));}
st+=part(8,poly(sc(vHc(4.2,19.6,23)),`fill="${C.steelD}" ${ES}`));
st+=part(1,cutY(-16,16,-12,12));
st+=part(6,cutS(Y0([[3,8],[5.5,8],[5.5,13],[7,13],[7,17],[5.5,17],[5.5,19.6],[3.2,19.6],[3.2,15],[2.2,15],[2.2,9.2],[3,9.2]]))+cutS(Y0(MX([[3,8],[5.5,8],[5.5,13],[7,13],[7,17],[5.5,17],[5.5,19.6],[3.2,19.6],[3.2,15],[2.2,15],[2.2,9.2],[3,9.2]]))));
st+=part(8,cutS(Y0([[1.6,23],[4.2,23],[4.2,17.6],[5.9,17.6],[5.9,19.6],[3.2,19.6],[3.2,19.3],[1.6,19.3]]))+cutS(Y0(MX([[1.6,23],[4.2,23],[4.2,17.6],[5.9,17.6],[5.9,19.6],[3.2,19.6],[3.2,19.3],[1.6,19.3]]))));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={tv:1.5,ph:0,tp:'metal',dirty:true};
const LMAX=3.3,TURNS=5;
const zt=()=>0.2+S.tv/TURNS*LMAX;
const TIP={metal:['Hardened, finely tapered cone that closes into the seat.','Crushed or ring-grooved by over-tightening; cut by debris.','Firm hand force seals a metal tip; more only damages it.','17-4 PH or 316 with hardened or Stellite tip.'],soft:['Cone with a PEEK, Delrin or PCTFE insert that seals bubble-tight with light force.','Cut or extruded by over-tightening, debris or heat.','Check the temperature limit of the insert material.','PEEK to about 450 °F, Delrin much lower.']};
const PARTS=[
{n:1,name:'Body (bar stock)',c:'#A3ADB7',a:()=>[16,0,-10],does:'Machined from solid bar; holds the ports, seat and bonnet.',fails:'Cracked port from over-torqued fittings.',tip:'Hold the body with a wrench when making up fittings, not the bonnet.',spec:'316 stainless or carbon steel; 6,000 psi typical.'},
{n:2,name:'Ports (NPT)',c:'#A3ADB7',a:()=>[-16,0,-1.5],does:'Threaded inlet and outlet connections; an arrow or "IN" mark shows flow under the seat.',fails:'Galled threads; sealant or tape getting into the bore.',tip:'Tape the male thread only, leaving the first thread bare.',spec:'1/4 or 1/2 in NPT; also tube fittings.'},
{n:3,name:'Seat',c:'#8F7518',a:()=>[2.4,0,1.8],does:'Small conical seat machined into the body.',fails:'Grooved by a crushed tip or wire-drawn by throttling at high ΔP.',tip:'A damaged integral seat means a new valve.',spec:'Integral in the body.'},
{n:4,name:'Needle tip',c:'#C9A227',a:()=>[-0.6,0,zt()+1.4],does:()=>TIP[S.tp][0],fails:()=>TIP[S.tp][1],tip:()=>TIP[S.tp][2],spec:()=>TIP[S.tp][3]},
{n:5,name:'Stem threads',c:'#C9A227',a:()=>[2.2,0,11.5],does:'Fine threads move the tip a little per turn and multiply the closing force.',fails:'Gall if dry or wetted by process; cross-thread after repair.',tip:'A few turns from closed to fully open is normal for a needle valve.',spec:'Rolled threads, lubricated.'},
{n:6,name:'Bonnet',c:'#A3ADB7',a:()=>[7,0,15],does:'Threads into the body and carries the stem threads and packing.',fails:'Loosens when someone turns it instead of the handle.',tip:'Many bonnets have a lock pin. Never unscrew a bonnet on a pressurised valve.',spec:'Hex bonnet, often pinned.'},
{n:7,name:'Packing',c:'#1B1D1F',a:()=>[-3.2,0,17],does:'Seals around the stem.',fails:'Weeps after many cycles or temperature swings.',tip:'A small snug on the packing nut usually stops a weep.',spec:'PTFE or graphite.'},
{n:8,name:'Packing nut',c:'#7E8893',a:()=>[4.2,0,21.5],does:'Compresses the packing.',fails:'Over-tightened, making the stem stiff.',tip:'Adjust with the valve open a turn so the packing seats evenly.',spec:'—'},
{n:9,name:'Stem shoulder (anti-blowout)',c:'#C9A227',a:()=>[-2.6,0,zt()+3.9],does:'Collar on the stem that stops it being unscrewed out of the bonnet.',fails:'Hits the bonnet when the valve is forced open past the end of travel.',tip:'Fully open is when the handle stops: don\'t keep turning.',spec:'—'},
{n:10,name:'Handle',c:'#3A4148',a:()=>{const a=S.tv*2*Math.PI;return [9*Math.cos(a),9*Math.sin(a),zt()+27];},does:'T-bar handle on the stem top. Turn clockwise to close.',fails:'Bent by levering; colour tag lost.',tip:'Close by hand. A wrench or bar on the handle crushes the tip.',spec:'Colour-coded on manifolds.'},
{n:11,name:'Flow path',c:'#3E86C9',a:()=>[12,0,4],does:'In under the seat, up past the tip and out the side.',fails:'Erosion at the tip and seat when throttling a big pressure drop.',tip:'Mount with flow under the seat (follow the arrow).',spec:'Cv about 0.3 fully open (1/4 in valve).'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-80,R:92};let co='';const top=-72,bot=44;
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
document.querySelectorAll('[data-tp]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tp]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.tp=b.dataset.tp;showDetail();}));
$('close').addEventListener('click',()=>{$('turns').value=0;});
$('open').addEventListener('click',()=>{$('turns').value=5;});

// ---------- needle model ----------
const cfg=()=>({turns:+$('turns').value,p1:+$('p1').value,dmg:$('dmg').checked,pack:$('pack').checked});
function nhyd(tv,c){const x=tv/TURNS;let Cv=0.3*Math.pow(x,1.15);let leak=0;
  if(x<=0.001){if(c.dmg)leak=0.0035;else if(S.tp==='metal'&&c.p1>2000)leak=0;}
  const CvE=Math.max(Cv,leak);const Q=CvE*Math.sqrt(c.p1);
  const lift=x*0.125,ann=Math.PI*0.08*lift*0.17+(leak>0?0.0002:0);const v=ann>0?Q*0.3208/ann:0;
  return {Cv:CvE,Q,v,lift,closed:x<=0.001};}
let last=performance.now(),uiT=0,coT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.tv;const rate=RM?100:2;S.tv+=Math.max(-rate*dt,Math.min(rate*dt,c.turns-S.tv));
  S.h=nhyd(S.tv,c);draw(c,dt);
  if(ts-coT>120&&(Math.abs(S.tv-prev)>1e-4||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  mstep(dt);
  requestAnimationFrame(frame);}
function draw(c,dt){
  const h=S.h,p1=c.p1,p2=h.closed?(c.dmg?p1*0.05:0):p1*0.02,z0=zt();
  let g='';
  // passages
  const pin=pc(p1,p1),pout=pc(p2,p1);
  g+=part(2,rY(-16,-8,-9,-1,`fill="${pin}"`)+rY(8,16,0,8,`fill="${pout}"`));
  let th='';for(let x=-15.5;x<-8;x+=1.1)th+=`<path d="${path3([[x,0,-1],[x+0.55,0,-1.6],[x+1.1,0,-1]])}" fill="none" stroke="#5B6670" stroke-width=".5"/><path d="${path3([[x,0,-9],[x+0.55,0,-8.4],[x+1.1,0,-9]])}" fill="none" stroke="#5B6670" stroke-width=".5"/>`;
  for(let x=8.5;x<16;x+=1.1)th+=`<path d="${path3([[x,0,8],[x+0.55,0,7.4],[x+1.1,0,8]])}" fill="none" stroke="#5B6670" stroke-width=".5"/><path d="${path3([[x,0,0],[x+0.55,0,0.6],[x+1.1,0,0]])}" fill="none" stroke="#5B6670" stroke-width=".5"/>`;
  g+=part(2,th);
  g+=part(11,rY(-8,1.2,-6.6,-3.4,`fill="${pin}"`)+rY(-1.2,1.2,-6.6,1,`fill="${pin}"`)+polyS(Y0([[-1.2,1],[1.2,1],[2.4,2.2],[-2.4,2.2]]),`fill="${pout}"`)+rY(-3,3,2.2,8,`fill="${pout}"`)+rY(3,8,2.4,5.6,`fill="${pout}"`)+rY(-3,3,8,9.2,`fill="${pout}"`));
  const SE=[[1.2,0.4],[1.2,1],[2.4,2.2],[3.1,2.2],[1.8,0.4]];
  g+=part(3,polyS(Y0(SE),`fill="${BRD}" ${ES}`)+polyS(Y0(MX(SE)),`fill="${BRD}" ${ES}`)+(c.dmg?`<path d="${path3([[1.5,0,1.25],[1.9,0,1.75]])}" stroke="#B4235A" stroke-width=".8"/>`:''));
  // stem: tip cone, shank, shoulder
  const cone=[[0,z0],[1.6,z0+3.4],[1.6,z0+3.4],[-1.6,z0+3.4]];
  let sv=polyS(Y0(cone),`fill="${BR}" ${ES}`)+polyS(Y0(cone),`fill="url(#hatchB)"`);
  if(S.tp==='soft')sv+=polyS(Y0([[-0.9,z0+1.9],[0.9,z0+1.9],[1.35,z0+2.9],[-1.35,z0+2.9]]),`fill="#E8E2CF" ${ES}`);
  if(c.dmg)sv+=`<path d="${path3([[-1.05,0,z0+2.2],[1.05,0,z0+2.2]])}" stroke="#5a3d10" stroke-width=".9"/>`;
  g+=part(4,sv);
  g+=part(9,rY(-2.6,2.6,z0+3.4,z0+4.3,`fill="${BRD}" ${ES}`));
  const top=z0+26;
  let stv=rY(-1.6,1.6,z0+4.3,top,`fill="${BR}" ${ES}`)+rY(-1.6,1.6,z0+4.3,top,`fill="url(#hatchB)"`);
  g+=part(5,stv);
  let thr='';for(let z=9.4;z<14.8;z+=0.55)thr+=`<path d="${path3([[-2.2,0,z],[-1.6,0,z+0.27],[-2.2,0,z+0.55]])}" fill="none" stroke="#7a6014" stroke-width=".55"/><path d="${path3([[2.2,0,z],[1.6,0,z+0.27],[2.2,0,z+0.55]])}" fill="none" stroke="#7a6014" stroke-width=".55"/>`;
  g+=part(5,rY(-2.2,-1.6,9.2,15,`fill="${BR}" ${ES}`)+rY(1.6,2.2,9.2,15,`fill="${BR}" ${ES}`)+thr);
  g+=part(7,rY(-3.2,-1.6,15.2,19.3,`fill="${BLK}"`)+rY(1.6,3.2,15.2,19.3,`fill="${BLK}"`));
  // handle (rotates)
  const a=S.tv*2*Math.PI,zr=top+1,cs=Math.cos(a),sn=Math.sin(a);
  const hub=poly(sc(hull(arc(t=>[2.4*Math.cos(t),2.4*Math.sin(t),top-1.6],0,360,14).concat(arc(t=>[2.4*Math.cos(t),2.4*Math.sin(t),top+2],0,360,14)))),`fill="#3A4148" ${ES}`);
  const bar=(s)=>{const e=[s*9*cs,s*9*sn];return poly(sc(hull(arc(t=>[0.9*Math.cos(t)*(-sn),0.9*Math.cos(t)*cs,zr+0.9*Math.sin(t)],0,360,10).concat(arc(t=>[e[0]+0.9*Math.cos(t)*(-sn),e[1]+0.9*Math.cos(t)*cs,zr+0.9*Math.sin(t)],0,360,10)))),`fill="#5B6670" ${ES}`)+poly(sc(arc(t=>[e[0]+1.3*Math.cos(t),e[1]+1.3*Math.sin(t),zr+0.2],0,360,12)),`fill="#B23A3A" ${ES}`);};
  const back=sn*cs>=0?-1:1;
  g+=part(10,bar(back)+hub+bar(-back));
  // flow particles
  if(!RM)S.ph=(S.ph+dt*Math.min(2.5,0.4+h.Q*0.6))%1;
  let f='';const path=[[-16,-5],[0,-5],[0,1],[0,z0+1.2],[2.6,z0+1.6],[2.6,4],[16,4]];
  if(h.Q>0.002){const Ls=[];let tot=0;for(let i=1;i<path.length;i++){const l=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);Ls.push(l);tot+=l;}
    const n=h.closed?6:18;for(let k=0;k<n;k++){let d=((S.ph+k/n)%1)*tot,i=0;while(i<Ls.length-1&&d>Ls[i]){d-=Ls[i];i++;}const p0=path[i],p1_=path[i+1],t=d/Ls[i];const q=P((p0[0]+(p1_[0]-p0[0])*t)*G,0,(p0[1]+(p1_[1]-p0[1])*t)*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".9" fill="#fff" opacity=".9"/>`;}}
  if(c.pack&&!RM&&!h.closed){for(let k=0;k<3;k++){const u=((performance.now()/1200)+k/3)%1;const q=P(1.9*G,0,(23-u*6)*G);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(1*(1-u*0.4)).toFixed(2)}" fill="#6FA7DA"/>`;}}
  g+=part(11,f);
  g+=`<path d="${path3([[-14,0,-11],[-6,0,-11]])}" stroke="#B4235A" stroke-width="1.4" marker-end="url(#ahw)"/>`+tYp(-10,0.1,-9.3,'IN',2.6,'#B4235A');
  $('dyn').innerHTML=g;
}
function ui(c){
  const h=S.h;$('turnsV').textContent=c.turns.toFixed(2)+' turns';$('p1V').textContent=c.p1+' psig';
  $('roL').textContent=(h.lift*1000).toFixed(0)+' thou · '+h.Cv.toFixed(3);
  $('roF').textContent=h.Q<0.05?(h.Q*3785).toFixed(0)+' mL/min':h.Q.toFixed(2)+' gpm';
  $('roV').textContent=h.v>0?h.v.toFixed(0)+' ft/s':'—';
  $('roS').textContent=h.closed?(c.dmg?'passing':'tight'):(c.pack?'stem weeping':'open');
  const n=[];let cls='ok';
  if(h.closed){if(c.dmg){cls='warn';n.push(`Closed but passing about ${(h.Q*3785).toFixed(0)} mL/min: the tip has a ring crushed into it and no longer matches the seat. Replace the stem (and the valve if the seat is grooved).`);}
    else n.push(`Closed and tight against ${c.p1} psi. ${S.tp==='metal'?'Firm hand force is all a metal tip needs.':'The soft insert seals with light force.'}`);}
  else{n.push(`${c.turns.toFixed(2)} turns open: Cv ${h.Cv.toFixed(3)}, ${h.Q.toFixed(2)} gpm to drain.`);
    if(h.v>150&&c.turns<1.5){cls='warn';n.push(`Throttling ${c.p1} psi through a tiny gap: about ${h.v.toFixed(0)} ft/s past the tip. Over time it wire-draws the tip and seat, and it won't shut off. Throttle with a valve sized for it, or drop the pressure in stages.`);}
    else n.push('Fine control: about a quarter of the flow per turn.');
    if(S.tp==='soft'&&c.p1>2000)n.push('Check the soft-seat pressure and temperature rating for this service.');}
  if(c.turns>=4.99)n.push('Fully open: the stem shoulder is against the bonnet. Stop turning.');
  if(c.pack&&!h.closed){cls='warn';n.push('Packing weeping while open. Snug the packing nut.');}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}

// ---------- manifold simulator ----------
const M={type:3,v:{hp:true,lp:true,eq:false,eq1:false,eq2:false,vent:false},TH:0,TL:0,MM:0,ovp:false,zshift:0,trim:0,legs:false,btT:0,msg:'',msgT:0,init:false};
const mf=$('mf');
const VDEF={3:[['hp',140,100,'v','HP block'],['lp',380,100,'v','LP block'],['eq',260,170,'h','Equalizer']],5:[['hp',140,100,'v','HP block'],['lp',380,100,'v','LP block'],['eq1',200,170,'h','Equalizer (HP)'],['eq2',320,170,'h','Equalizer (LP)'],['vent',260,128,'v','Vent']]};
const mcfg=()=>({ps:+$('ps').value,dp:+$('dp').value,wet:$('wet').checked,drift:$('drift').checked});
function edges(){const v=M.v,e=[];if(v.hp)e.push(['PH','TH']);if(v.lp)e.push(['PL','TL']);
  if(M.type===3){if(v.eq)e.push(['TH','TL']);}else{if(v.eq1)e.push(['TH','MM']);if(v.eq2)e.push(['MM','TL']);if(v.vent)e.push(['MM','ATM']);}return e;}
function conn(a,b,e){const seen=new Set([a]),q=[a];while(q.length){const n=q.shift();for(const[x,y]of e){const o=x===n?y:y===n?x:null;if(o&&!seen.has(o)){seen.add(o);q.push(o);}}}return seen.has(b);}
function mstep(dt){const c=mcfg(),PH=c.ps+c.dp/27.68,PL=c.ps,e=edges();
  if(!M.init){M.TH=PH;M.TL=PL;M.MM=PL;M.init=true;}
  const fix={PH,PL,ATM:0},val={TH:M.TH,TL:M.TL,MM:M.MM};
  for(let it=0;it<80;it++){for(const n of ['TH','TL','MM']){const nb=[];for(const[x,y]of e){if(x===n)nb.push(y);else if(y===n)nb.push(x);}if(!nb.length)continue;val[n]=nb.reduce((s,m)=>s+(m in fix?fix[m]:val[m]),0)/nb.length;}}
  const k=Math.min(1,dt*7);M.TH+=(val.TH-M.TH)*k;M.TL+=(val.TL-M.TL)*k;M.MM+=(val.MM-M.MM)*k;
  M.blow=conn('PH','PL',e);M.ventProc=M.type===5&&(conn('ATM','PH',e)||conn('ATM','PL',e));
  if(M.blow){M.btT+=dt;if(c.wet&&M.btT>0.6)M.legs=true;}else M.btT=0;
  const dpin=(M.TH-M.TL)*27.68;if(Math.abs(dpin)>1000&&!M.ovpNow){M.ovpNow=true;M.ovp=true;M.zshift+=dpin>0?4:-4;}
  if(Math.abs(dpin)<500)M.ovpNow=false;
  if(performance.now()-(M.drawT||0)>100){M.drawT=performance.now();mdraw(c,PH,PL);mui(c,PH,PL);}
}
function bow(x,y,o,open,id,label){const s=11,pts=o==='v'?`${x-s},${y-s} ${x+s},${y-s} ${x-s},${y+s} ${x+s},${y+s}`:`${x-s},${y-s} ${x-s},${y+s} ${x+s},${y-s} ${x+s},${y+s}`;
  const fill=open?'#FFFFFF':'#2A3036',stroke=open?'#2E8B57':'#2A3036';
  const lx=o==='v'?x+16:x,ly=o==='v'?y+4:y-17;
  return `<g class="mv" data-v="${id}" tabindex="0" role="button" aria-pressed="${open}" aria-label="${label}, ${open?'open':'closed'}" style="cursor:pointer"><circle cx="${x}" cy="${y}" r="17" fill="transparent"/><polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/><text x="${lx}" y="${ly}" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="600" fill="currentColor" text-anchor="${o==='v'?'start':'middle'}">${label.replace(' block','').replace('Equalizer','EQ').replace(' (HP)','').replace(' (LP)','')}</text><text x="${o==='v'?x+16:x}" y="${o==='v'?y+16:y+26}" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="${open?'#2E8B57':'#8A949D'}" text-anchor="${o==='v'?'start':'middle'}">${open?'open':'closed'}</text></g>`;}
function mdraw(c,PH,PL){const pm=PH*1.02,col=p=>pc(p,pm),w=7,L=(x1,y1,x2,y2,p)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col(p)}" stroke-width="${w}" stroke-linecap="round"/>`;
  let g=`<rect x="30" y="18" width="460" height="24" rx="4" fill="${col(PL+(PH-PL)/2)}" opacity=".9"/><line x1="260" y1="12" x2="260" y2="48" stroke="#2A3036" stroke-width="3"/><text x="40" y="34" font-family="IBM Plex Mono, monospace" font-size="10" fill="#fff">FLOW →</text><text x="268" y="58" font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">orifice</text>`;
  g+=L(140,42,140,89,PH)+L(380,42,380,89,PL)+L(140,111,140,250,M.TH)+L(140,250,160,250,M.TH)+L(380,111,380,250,M.TL)+L(380,250,360,250,M.TL);
  if(M.type===3){g+=L(140,170,249,170,M.TH)+L(271,170,380,170,M.TL);}
  else{g+=L(140,170,189,170,M.TH)+L(211,170,309,170,M.MM)+L(331,170,380,170,M.TL)+L(260,170,260,139,M.MM)+L(260,117,260,92,0);
    g+=`<path d="M252,92 L260,78 L268,92" fill="none" stroke="currentColor" stroke-width="1.6"/><text x="272" y="86" font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">to vent / flare</text>`;}
  if(c.wet){for(const x of [140,380])g+=`<rect x="${x-10}" y="50" width="20" height="14" rx="2" fill="${M.legs?'#E7D9C4':'#3E86C9'}" stroke="#2A3036"/>`;g+=`<text x="396" y="61" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="currentColor">seal pots${M.legs?' (drained!)':''}</text>`;}
  g+=`<rect x="160" y="226" width="200" height="66" rx="8" fill="#A3ADB7" stroke="#2A3036" stroke-width="1.5"/><rect x="160" y="226" width="22" height="66" rx="3" fill="#7E8893"/><rect x="338" y="226" width="22" height="66" rx="3" fill="#7E8893"/><text x="171" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#fff">H</text><text x="349" y="290" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" font-weight="700" fill="#fff">L</text>`;
  const r=M.reading;g+=`<rect x="200" y="238" width="120" height="34" rx="4" fill="#1E2A22"/><text x="260" y="261" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="700" fill="${M.sat?'#FF8A8A':'#9BE59B'}">${r===undefined?'':(M.sat?(r>0?'OVR':'UNDER'):r.toFixed(1))}</text><text x="260" y="286" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#2A3036">DP TRANSMITTER · inH₂O</text>`;
  for(const d of VDEF[M.type])g+=bow(d[1],d[2],d[3],M.v[d[0]],d[0],d[4]);
  mf.innerHTML=g;}
function mui(c,PH,PL){const raw=(M.TH-M.TL)*27.68,inSvc=M.v.hp&&M.v.lp&&!(M.type===3?M.v.eq:(M.v.eq1&&M.v.eq2));
  let r=raw+(c.drift?3:0)+M.zshift+M.trim+(M.legs&&inSvc?-28:0);M.reading=r;
  const mA=Math.max(3.9,Math.min(20.8,4+16*r/100));M.sat=r>103||r<-2;
  $('psV').textContent=c.ps+' psig';$('dpV').textContent=c.dp+' inH₂O';
  $('moP').textContent=M.TH.toFixed(1)+' · '+M.TL.toFixed(1)+' psig';
  $('moR').textContent=r.toFixed(1)+' inH₂O';$('moA').textContent=mA.toFixed(2)+' mA'+(M.sat?(r>0?' (high sat.)':' (low sat.)'):'');
  $('moS').textContent=M.ovp?'overpressured: check zero':'OK';
  const n=[];let cls='ok';const eqOpen=M.type===3?M.v.eq:(M.v.eq1&&M.v.eq2);const equal=Math.abs(M.TH-M.TL)<0.02;
  if(M.msg&&performance.now()-M.msgT<7000)n.push(M.msg);
  if(M.blow){cls='warn';n.push('Blow-through: both blocks and the equalizer are open, so process is flowing HP to LP through the manifold. That bypasses the orifice'+(c.wet?' and is draining the wet legs':'')+'. Close a block now.');}
  if(M.ventProc){cls='warn';n.push('The vent is open to live process: you are venting process fluid. Close the vent or a block.');}
  if(Math.abs(raw)>1000){cls='warn';n.push(`One-sided pressure: ${Math.abs(M.TH-M.TL).toFixed(0)} psi across a 100 inH₂O sensor. That's an overpressure and can shift or damage the cell.`);}
  if(!M.blow&&!M.ventProc){
    if(inSvc&&!eqOpen&&M.v.hp&&M.v.lp){n.push(`In service: reading ${r.toFixed(1)} inH₂O against ${c.dp} inH₂O actual.`);if(Math.abs(r-c.dp)>1){cls='warn';n.push(M.legs&&c.wet?'The wet legs have been drained, so the reading is wrong. Refill the legs.':'Reading is off: do a zero check.');}}
    else if(eqOpen&&equal&&(M.v.hp||M.v.lp)&&!(M.v.hp&&M.v.lp))n.push(`Zero check at line pressure: both sides at ${M.TH.toFixed(0)} psi, reading ${r.toFixed(1)} inH₂O. ${Math.abs(r)>0.3?'It should read 0: trim zero.':'Zero is good.'}`);
    else if(!M.v.hp&&!M.v.lp){n.push(M.TH<1&&M.TL<1?'Out of service and vented.':`Isolated with ${Math.max(M.TH,M.TL).toFixed(0)} psi trapped in the transmitter.${M.type===5&&!M.v.vent?' Open the equalizers, then the vent, to bleed it.':''}`);}
  }
  if(M.ovp&&!(Math.abs(raw)>1000))n.push('The sensor was overpressured: check zero on line pressure before trusting it.');
  $('mstatus').className='status '+cls;$('mstatus').textContent=n.join(' ');}
mf.addEventListener('click',e=>{const g=e.target.closest('.mv');if(!g)return;const id=g.dataset.v;M.v[id]=!M.v[id];M.drawT=0;});
mf.addEventListener('keydown',e=>{const g=e.target.closest('.mv');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const id=g.dataset.v;M.v[id]=!M.v[id];M.drawT=0;setTimeout(()=>{const n=mf.querySelector(`[data-v="${id}"]`);if(n)n.focus();},120);}});
document.querySelectorAll('[data-mf]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-mf]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));M.type=+b.dataset.mf;M.v={hp:true,lp:true,eq:false,eq1:false,eq2:false,vent:false};M.drawT=0;}));
$('mfReset').addEventListener('click',()=>{M.v={hp:false,lp:false,eq:true,eq1:true,eq2:true,vent:M.type===5};M.TH=0;M.TL=0;M.MM=0;M.ovp=false;M.ovpNow=false;M.msg='Out of service: blocks closed, equalizer open, transmitter vented to zero. Now put it back in service in the right order.';M.msgT=performance.now();M.drawT=0;});
$('mfTrim').addEventListener('click',()=>{const eqOpen=M.type===3?M.v.eq:(M.v.eq1&&M.v.eq2);M.msgT=performance.now();
  if(!(eqOpen&&Math.abs(M.TH-M.TL)<0.02)){M.msg='Can\'t trim: the two sides aren\'t equalized, so trimming now would zero out real differential pressure. Open the equalizer with one block closed first.';return;}
  if(M.blow){M.msg='Close a block before trimming.';return;}
  M.trim=-(($('drift').checked?3:0)+M.zshift);M.ovp=false;M.msg=M.TH<1?'Zero trimmed with the sides vented to atmosphere. It reads 0 now, but on high static pressure a zero trim at line pressure is better.':'Zero trimmed at line pressure: reads 0.0.';});
$('mfRefill').addEventListener('click',()=>{M.legs=false;M.msg=$('wet').checked?'Wet legs refilled.':'No wet legs on this installation.';M.msgT=performance.now();});
$('drift').addEventListener('change',()=>{M.trim=0;});
requestAnimationFrame(frame);
select(1,false);
})();
