const G=2.6,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const rYm=(x0,x1,z0,z1,at)=>rY(x0,x1,z0,z1,at)+rY(x0,x1,-z1,-z0,at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const cutYm=(x0,x1,z0,z1)=>cutY(x0,x1,z0,z1)+cutY(x0,x1,-z1,-z0);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,a0,a1)=>hull(arc(a=>[x0,-r*Math.sin(a),r*Math.cos(a)],a0||0,a1||180,22).concat(arc(a=>[x1,-r*Math.sin(a),r*Math.cos(a)],a0||0,a1||180,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,20).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,20)));
const circ=(cx,cz,r,n)=>arc(a=>[cx+r*Math.cos(a),0,cz+r*Math.sin(a)],0,360,n||14);
const pipe=(pts,col,w)=>`<path d="${path3(pts)}" fill="none" stroke="#2a2f35" stroke-width="${(w||2.4)+0.9}" stroke-linejoin="round"/><path d="${path3(pts)}" fill="none" stroke="${col}" stroke-width="${w||2.4}" stroke-linejoin="round"/>`;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const RNG='#C8D0D7',BALL='#E4E8EC',CAGE='#B08D57',GRS='#E8C860',SEAL='#2A2D30',SNS='#2F9E5B';
const CDYN=52.7,NB=8,PR=6.5,BR=1.25,BPFO=3.04,BPFI=4.96,FTF=0.38;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern><radialGradient id="ballg" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#D6DCE1"/><stop offset="1" stop-color="#7E8893"/></radialGradient></defs>`;
st+=polyS([[-20,-18,-15],[20,-18,-15],[20,8,-15],[-20,8,-15]],`fill="currentColor" opacity=".04"`);
st+=`<g id="dyn"></g><g id="co"></g>`;svg.innerHTML=st;

const S={run:false,lu:'g',f:1,c:1,ol:1,D:0,h:0,T:75,rpm:0,cage:0,dead:false,trend:[],seal:false,purge:0,vib:0,amps:{}};
const cfg=()=>({rpm:+$('rpm').value,ld:+$('ld').value,lv:+$('lv').value,rel:$('rel').checked,mix:$('mix').checked,con:$('con').checked||S.seal,mis:$('mis').checked,vfd:$('vfd').checked,loose:$('loose').checked});
const gr=()=>S.lu==='g';
const PARTS=[
{n:1,name:'Housing (pillow block)',c:'#A3ADB7',a:()=>[0,0,11.5],does:'Holds the bearing in line, carries the load to the base and contains the lubricant.',fails:'Cracked from over-tightened bolts on an uneven base; bore worn by a spinning outer ring.',tip:'Shim the base flat; a twisted housing pinches the bearing.',spec:'Cast iron, split or solid.'},
{n:2,name:'Outer ring',c:RNG,a:()=>[2.4,0,8.6],does:'Stationary ring in the housing bore with the outer raceway.',fails:'Spalls in the load zone; fluted by electrical current; spins if the fit is loose.',tip:'Mark the load zone when you remove it: it tells you where the load came from.',spec:'Bearing steel, 60 HRC.'},
{n:3,name:'Inner ring',c:RNG,a:()=>[2.4,0,-4.6],does:'Turns with the shaft; carries the inner raceway.',fails:'Cracks from an over-tight fit; creeps on the shaft if too loose.',tip:'The rotating ring gets the interference fit.',spec:'—'},
{n:4,name:'Balls',c:BALL,a:()=>[0,-3.3,5.6],does:'Roll between the raceways carrying the load.',fails:'Dented by dirt; banded by electrical current; skid when lightly loaded.',tip:'Eight 11/16 in balls in a 6309.',spec:'Steel or ceramic (hybrid).'},
{n:5,name:'Cage',c:CAGE,a:()=>[-1.45,0,6.5],does:'Keeps the balls evenly spaced; turns at about 0.38× shaft speed.',fails:'Wears or breaks when starved of grease or with heavy misalignment.',tip:'A broken cage gives a low, irregular frequency (FTF) in the spectrum.',spec:'Pressed steel, brass or polyamide.'},
{n:6,name:'Shaft',c:'#7E8893',a:()=>[10,0,3.8],does:'Carries the rotating load.',fails:'Worn bearing seat; fretting.',tip:'Measure the seat diameter in two planes before mounting.',spec:'45 mm seat here.'},
{n:7,name:'Lip seals',c:SEAL,a:()=>[7,0,-4.4],does:'Keep the lubricant in and water and dirt out.',fails:'Lip worn or pushed out by over-greasing: contamination follows.',tip:'Labyrinth or taconite seals for wet, dirty places.',spec:'Nitrile or FKM lip; labyrinth.'},
{n:8,name:()=>gr()?'Grease fitting':'Constant-level oiler',c:()=>gr()?'#C9A227':'#9BC2E3',a:()=>gr()?[4.8,0,14.4]:[-11,-0.5,1],does:()=>gr()?'Lets you pump fresh grease into the housing cavity.':'Glass reservoir that tops up the bath to a set level as oil is used.',fails:()=>gr()?'Blocked or capped fitting; greasing the wrong point.':'Set at the wrong height; bottle empty.',tip:()=>gr()?'Wipe the fitting first; count the shots; one shot is roughly a gram.':'Set it level with the middle of the bottom ball with the machine stopped.',spec:'—'},
{n:9,name:()=>gr()?'Relief plug':'Sight glass',c:'#5B6670',a:()=>gr()?[-8.2,0,-11]:[7.6,-6,-6.5],does:()=>gr()?'Lets old and excess grease escape when you grease.':'Shows the oil level and colour.',fails:()=>gr()?'Left in: grease has nowhere to go, the cavity packs solid and the bearing overheats or the seals blow out.':'Dirty glass hides a low or milky level.',tip:()=>gr()?'Take it out, grease, run 15–30 minutes, then refit.':'Milky oil = water.',spec:'—'},
{n:10,name:()=>gr()?'Grease':'Oil bath',c:GRS,a:()=>gr()?[-4.8,0,7.4]:[-4.8,0,-8],does:()=>gr()?'Thickener holds oil at the bearing and helps seal out dirt.':'Oil level reaches the lowest balls; they carry it round the bearing.',fails:'Oxidises with heat and time, gets contaminated, or is the wrong product.',tip:'Sample it: colour, smell and grit tell you a lot.',spec:()=>gr()?'NLGI 2 lithium complex, ISO VG 100 base oil.':'ISO VG 68–100.'},
{n:11,name:'Locknut and lock washer',c:'#8E99A4',a:()=>[-4.6,0,4.8],does:'Hold the inner ring against the shaft shoulder.',fails:'Unbent tab: the nut backs off.',tip:'Bend a tab of the lock washer into a nut slot.',spec:'KM/MB.'},
{n:12,name:'Temperature and vibration sensor',c:SNS,a:()=>[0,-2,15.5],does:'Measures bearing temperature and vibration for the control system or a route.',fails:'Loose mount: false low vibration readings.',tip:'Stud-mount on a flat, painted-free spot in the load zone.',spec:'RTD + 100 mV/g accelerometer.'},
{n:13,name:'Base and hold-down bolts',c:'#A3ADB7',a:()=>[5,-12,-13.4],does:'Fix the housing to the frame.',fails:'Soft foot twists the housing; loose bolts show as looseness in the spectrum.',tip:'Check soft foot with a dial indicator before final torque.',spec:'—'}];
const leg=$('legend');const tx=v=>typeof v==='function'?v():v;const nm=p=>tx(p.name);let sel=1;
function legend(){leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${tx(p.c)};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');}
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-70,R:80};let co='';const top=-58,bot=58;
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
let coDue=true;
document.querySelectorAll('[data-lu]').forEach(b=>b.addEventListener('click',()=>{S.lu=b.dataset.lu;document.querySelectorAll('[data-lu]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));
  document.querySelector('.g-oil').hidden=gr();document.querySelectorAll('.g-gr').forEach(e=>e.hidden=!gr());$('roLl').textContent=gr()?'Grease fill · condition':'Oil level · condition';S.c=1;S.f=1;btns();legend();coDue=true;showDetail();}));
function btns(){$('bRun').textContent=S.dead?'Replace bearing and start':S.run?'Stop':'Start';$('bLube').textContent=gr()?'Grease it (1 shot)':'Change the oil';}
$('bRun').addEventListener('click',()=>{if(S.dead){S.dead=false;S.D=0;S.h=0;S.c=1;S.f=1;S.seal=false;S.T=75;S.run=true;}else S.run=!S.run;btns();});
$('bLube').addEventListener('click',()=>{if(gr()){S.f+=0.3;S.c=Math.min(1,S.c+(cfg().mix?0.1:0.45));S.lubeT=S.t;}else{S.c=1;S.lubeT=S.t;}});
// ---------- model ----------
const HPS=100;S.t=0;
function lubQ(c){return gr()?Math.min(S.c,S.f/0.6):Math.min(S.c,c.lv/35,1);}
function step(dt,c){S.t+=dt;const run=S.run&&!S.dead;
  S.rpm+=Math.max(-dt*1500,Math.min(dt*1500,(run?c.rpm:0)-S.rpm));const n=Math.max(S.rpm,1),nr=S.rpm/1780;
  const hrs=run?dt*HPS:0;S.h+=hrs;
  // relubrication interval (h) at this temperature
  let tI=(gr()?4000:9000)*(1780/Math.max(n,300))*Math.pow(0.5,Math.max(0,(S.T-158)/27))*(c.con?0.2:1)*(c.mix&&gr()?0.25:1);
  S.tI=tI;S.c=Math.max(0,S.c-hrs/tI);if(gr())S.f=Math.max(0,S.f-hrs/(tI*2.5));
  // purge excess grease
  if(gr()&&S.f>1.15&&run){const k=c.rel?1.2:0.08;const d=Math.min(S.f-1.15,dt*k*(0.3+nr));S.f-=d;S.purge=c.rel?Math.min(1,S.purge+d*4):S.purge;if(!c.rel&&S.f>1.9&&!S.seal){S.seal=true;}}
  S.purge=Math.max(0,S.purge-dt*0.15);
  const q=lubQ(c);
  // temperature
  let rise=run||S.rpm>5?40*Math.pow(c.ld/5,0.3)*Math.pow(nr,0.7):0;
  if(gr())rise+=75*Math.max(0,S.f-1.3)*nr;else rise+=60*Math.max(0,(c.lv-70)/30)*nr;
  rise+=S.rpm>5?(90*Math.max(0,0.45-q)/0.45*nr+(c.mis?18:0)+(c.loose?15:0)+70*S.D*S.D):0;
  S.T+=(75+rise-S.T)*Math.min(1,dt*0.5);
  // life
  const L10=Math.pow(CDYN/c.ld,3)*1e6/(60*n);S.L10=L10;
  let a=1;if(q<0.45)a*=0.1+0.9*q/0.45;if(c.con)a*=0.15;if(c.mis)a*=0.4;if(c.vfd)a*=0.25;if(c.loose)a*=0.6;if(S.T>200)a*=0.5;if(gr()&&S.f>1.4)a*=0.7;
  S.a=a;S.Ladj=L10*a;
  if(run){S.D+=hrs/(S.Ladj*5)*(0.2+1.6*S.D);if(S.D>=1){S.D=1;S.dead=true;S.run=false;btns();}}
  if(!RM)S.cage+=S.rpm/60*2*Math.PI*FTF*dt*0.12;
  // vibration amplitudes (in/s)
  const A={1:0.04*nr,2:c.mis?0.16*nr:0.01*nr,o:0.02*nr*(c.vfd?3:0)*Math.min(1,S.h/3000)+0.35*S.D*nr*(c.vfd||!c.con?1:0.5),i:c.con?0.25*S.D*nr:0.05*S.D*nr,lo:c.loose?0.08*nr:0,nf:(0.004+0.03*Math.max(0,0.45-q)/0.45+0.02*S.D)*nr};
  S.amps=A;S.vib=Math.sqrt(A[1]**2+A[2]**2+2*A.o**2+A.i**2+4*A.lo**2+30*A.nf**2);
  if(S.t-(S.trT||0)>0.4){S.trT=S.t;S.trend.push(S.T);if(S.trend.length>120)S.trend.shift();}}
// ---------- chart ----------
function chart(c){const A=S.amps||{};let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=540,y0=14,y1=130,FM=11,X=f=>x0+f/FM*(x1-x0),VM=0.5,Y=v=>y1-Math.min(v,VM)/VM*(y1-y0);
  for(let v=0;v<=VM;v+=0.1)g+=`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${Y(v)+3}" text-anchor="end">${v.toFixed(1)}</text>`;
  for(let f=0;f<=FM;f++)g+=`<text x="${X(f)}" y="${y1+11}" text-anchor="middle" opacity=".7">${f}×</text>`;
  let nf='M'+x0+','+y1;for(let f=0.05;f<=FM;f+=0.05){const v=(A.nf||0)*(0.6+0.8*Math.abs(Math.sin(f*37.1+S.t*0.7)))*(f>5?1.6:1);nf+='L'+X(f).toFixed(1)+','+Y(v).toFixed(1);}
  g+=`<path d="${nf}" fill="none" stroke="#8E99A4" stroke-width=".8"/>`;
  const pk=(f,v,col,lab)=>v>0.006?`<line x1="${X(f)}" y1="${y1}" x2="${X(f)}" y2="${Y(v)}" stroke="${col}" stroke-width="2.4"/>${lab&&v>0.03?`<text x="${X(f)}" y="${Y(v)-4}" text-anchor="middle" fill="${col}">${lab}</text>`:''}`:'';
  g+=pk(1,A[1]||0,'#3E86C9','1×')+pk(2,A[2]||0,'#C9A227','2×');
  for(let h=3;h<=8;h++)g+=pk(h,(A.lo||0)*(1-h/10),'#8E6FC1',h===3?'loose':'');
  for(let k=1;k<=3;k++)g+=pk(BPFO*k,(A.o||0)/k,'#E0533A',k===1?'BPFO':'');
  for(let k=1;k<=2;k++){const v=(A.i||0)/k;g+=pk(BPFI*k,v,'#B4235A',k===1?'BPFI':'')+pk(BPFI*k-1,v*0.45,'#B4235A')+pk(BPFI*k+1,v*0.45,'#B4235A');}
  g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end">in/s</text><text x="${x1}" y="${y0-2}" text-anchor="end" opacity=".7">vibration spectrum (orders of running speed)</text>`;
  // trend
  const ty0=158,ty1=232,TT=t=>ty1-(Math.min(Math.max(t,60),260)-60)/200*(ty1-ty0);
  g+=`<line x1="${x0}" y1="${TT(180)}" x2="${x1}" y2="${TT(180)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1}" y="${TT(180)-3}" text-anchor="end" fill="#B4235A">180 °F alarm</text>`;
  for(const t of [100,200])g+=`<text x="${x0-4}" y="${TT(t)+3}" text-anchor="end">${t}°</text>`;
  if(S.trend.length>1){let d='';S.trend.forEach((t,i)=>{d+=(i?'L':'M')+(x0+i/119*(x1-x0)).toFixed(1)+','+TT(t).toFixed(1);});g+=`<path d="${d}" fill="none" stroke="#E0533A" stroke-width="2"/>`;}
  g+=`<text x="${x0}" y="${ty1+14}" opacity=".7">bearing temperature, last ${Math.round(120*0.4*HPS)} running hours</text>`;
  $('chart').innerHTML=g+'</g>';}
let last=performance.now(),uiT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<4;k++)step(dt/4,c);draw(c);if(coDue){coDue=false;callouts();}
  if(ts-chT>200){chT=ts;chart(c);}if(ts-uiT>250){uiT=ts;ui(c);}requestAnimationFrame(frame);}
// ---------- drawing ----------
const hot=(b,T)=>T>160?lerpC(b,'#FF6A3A',(T-160)/120):b;
function ringProfile(inner){const pts=[];if(inner){pts.push([-3,3.8],[3,3.8],[3,5.8],[1.15,5.8]);for(let x=1.15;x>=-1.151;x-=0.23)pts.push([x,PR-Math.sqrt(Math.max(0,1.35*1.35-x*x))]);pts.push([-1.15,5.8],[-3,5.8]);}
  else{pts.push([-3,9.2],[3,9.2],[3,7.2],[1.15,7.2]);for(let x=1.15;x>=-1.151;x-=0.23)pts.push([x,PR+Math.sqrt(Math.max(0,1.35*1.35-x*x))]);pts.push([-1.15,7.2],[-3,7.2]);}return pts;}
const mir=pts=>pts.map(p=>[p[0],-p[1]]);
function draw(c){const g0=gr();let g='';
  const lc=g0?lerpC(GRS,c.con?'#B9B4A6':'#6B4E22',1-S.c):lerpC(GRS,c.con?'#E9E4D6':'#6B4E22',1-S.c);
  g+=part(6,poly(sc(xH(-11,-7.5,3.8)),`fill="#7E8893" ${ES}`)+rY(-11,-7.5,-3.8,3.8,`fill="#9AA4AE" ${ES}`)+rY(-11,-7.5,-3.8,3.8,`fill="url(#hatch)" opacity=".4"`));
  // back halves
  g+=part(13,boxS(-8.5,8.5,-17,0,-15,-12.6,['#C8D0D7','#A3ADB7','#B9C1C9'])+boxS(4,6,-13.4,-10.6,-12.6,-11.2,['#8E99A4','#5B6670','#6E7F90'])+boxS(-6,-4,-13.4,-10.6,-12.6,-11.2,['#8E99A4','#5B6670','#6E7F90']));
  g+=part(1,poly(sc(xH(-7.5,7.5,12.5,0,180)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-3.6,3.6,9.2,0,180)),`fill="#8E99A4" ${ES}`)+poly(sc(xH(-7.5,7.5,12.5,0,90)),`fill="${C.steelL}" ${ES}`));
  // lubricant behind bearing
  if(!g0){const zl=-9+c.lv*0.05;g+=part(10,rY(-6,6,-8.6,Math.min(zl,8.4),`fill="${lc}" opacity=".9"`));}
  g+=part(6,poly(sc(xH(-7.5,7.5,3.8)),`fill="#7E8893" ${ES}`));
  // outer ring back (bore)
  g+=part(2,poly(sc(xH(-3,3,7.2)),`fill="#B9C1C9" ${ES}`));
  if(S.D>0.25||c.vfd&&S.h>1500){let fl='';const k=c.vfd?Math.min(1,S.h/3000):0;if(k>0)for(let x=-1;x<=1.01;x+=0.25)fl+=`<path d="${path3([[x,-1.5,7.1],[x,-5,5.1]])}" stroke="#5B6670" stroke-width=".5" opacity="${0.4+0.5*k}"/>`;
    if(S.D>0.25)fl+=polyS(arc(a=>[0.2*Math.cos(a)*3,-3-1.2*Math.sin(a),6.6],0,360,10),`fill="#4A3B2E" opacity="${Math.min(1,S.D*1.3)}"`);g+=part(2,fl);}
  // balls (back half) with cage
  let balls='';const L=[];for(let k=0;k<NB;k++){const a=S.cage+k*2*Math.PI/NB,s=Math.sin(a);if(s<-0.05)continue;L.push(a);}
  L.sort((p,q)=>Math.cos(q)-Math.cos(p)).sort((p,q)=>Math.sin(p)-Math.sin(q));
  for(const a of L){const y=-PR*Math.sin(a),z=PR*Math.cos(a),q=P(0,y*G,z*G);balls+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(BR*G)}" fill="url(#ballg)" stroke="#2a2f35" stroke-width=".4"/>`;}
  g+=part(4,balls);
  // cage band ring (back half, thin)
  g+=part(5,`<path d="${path3(arc(a=>[-1.45,-PR*Math.sin(a),PR*Math.cos(a)],0,180,24))}" fill="none" stroke="${CAGE}" stroke-width="1.1"/><path d="${path3(arc(a=>[1.45,-PR*Math.sin(a),PR*Math.cos(a)],0,180,24))}" fill="none" stroke="${CAGE}" stroke-width="1.1"/>`+rYm(-1.6,-1.3,5.6,7.4,`fill="${CAGE}" ${ES}`)+rYm(1.3,1.6,5.6,7.4,`fill="${CAGE}" ${ES}`));
  // shaft
  g+=part(6,rY(-7.5,7.5,-3.8,3.8,`fill="#9AA4AE" ${ES}`)+rY(-7.5,7.5,-3.8,3.8,`fill="url(#hatch)" opacity=".4"`));
  {let mk='';for(let k=0;k<3;k++){const aa=S.cage/FTF+k*2.09;if(Math.sin(aa)<0.2)continue;const zz=3.6*Math.cos(aa);mk+=`<path d="${path3([[-7,0,zz],[7,0,zz]])}" stroke="#B9C1C9" stroke-width=".5"/>`;}g+=mk;}
  // rings section
  const ringC=hot(RNG,S.T);
  g+=part(3,polyS(Y0(ringProfile(true)),`fill="${ringC}" ${ES}`)+polyS(Y0(mir(ringProfile(true))),`fill="${ringC}" ${ES}`)+polyS(Y0(ringProfile(true)),`fill="url(#hatch)" opacity=".35"`)+polyS(Y0(mir(ringProfile(true))),`fill="url(#hatch)" opacity=".35"`));
  g+=part(2,polyS(Y0(ringProfile(false)),`fill="${ringC}" ${ES}`)+polyS(Y0(mir(ringProfile(false))),`fill="${ringC}" ${ES}`)+polyS(Y0(ringProfile(false)),`fill="url(#hatch)" opacity=".35"`)+polyS(Y0(mir(ringProfile(false))),`fill="url(#hatch)" opacity=".35"`));
  // section balls on the plane
  for(const zc of [PR,-PR]){const q=P(0,0,zc*G);g+=part(4,`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${r1(BR*G)}" fill="url(#ballg)" stroke="#2a2f35" stroke-width=".4"/>`);}
  // locknut
  g+=part(11,rYm(-5.6,-3.2,3.8,5.4,`fill="#8E99A4" ${ES}`)+rYm(-3.2,-3,3.8,5.2,`fill="#5B6670"`));
  // housing section
  const hs=[[3.6,9.2,12.5],[-3.6,9.2,12.5]];
  g+=part(1,cutY(-3.6,3.6,9.2,12.5)+cutY(3.6,6,8.4,12.5)+cutY(-6,-3.6,8.4,12.5)+cutY(6,7.5,4.6,12.5)+cutY(-7.5,-6,4.6,12.5)+cutY(-3.6,3.6,-12.5,-9.2)+cutY(3.6,6,-12.5,-8.4)+cutY(-6,-3.6,-12.5,-8.4)+cutY(6,7.5,-12.5,-4.6)+cutY(-7.5,-6,-12.5,-4.6));
  // lubricant in section
  if(g0){const f=Math.min(S.f,2.2),h=Math.min(2.6,0.9+f*1.1),hb=Math.max(0,f-1.35)*2.4;
    for(const s of [1,-1]){g+=part(10,rY(3.6,6,s>0?8.4-h:-8.4,s>0?8.4:-8.4+h,`fill="${lc}"`)+rY(-6,-3.6,s>0?8.4-h:-8.4,s>0?8.4:-8.4+h,`fill="${lc}"`));
      if(hb>0)g+=part(10,rY(3,3.6,s>0?5.2:-8.4,s>0?8.4:-5.2,`fill="${lc}"`)+rY(-3.6,-3,s>0?5.2:-8.4,s>0?8.4:-5.2,`fill="${lc}"`)+rY(3.6,6,s>0?5.8:-8.4,s>0?8.4:-5.8,`fill="${lc}" opacity="${Math.min(1,hb)}"`)+rY(-6,-3.6,s>0?5.8:-8.4,s>0?8.4:-5.8,`fill="${lc}" opacity="${Math.min(1,hb)}"`));}
    // fitting and channel
    g+=part(8,rY(4.4,5.2,8.4,12.5,`fill="${lc}"`)+boxS(4.2,5.4,-0.6,0.6,12.5,13.4,['#E2C25A','#B08D1C','#C9A227'])+polyS(vCyl(4.8,0,0.35,13.4,14.6),`fill="#C9A227" ${ES}`));
    // relief plug
    g+=part(9,rY(-7.5,-6,-11.2,-10.2,`fill="${lc}"`)+(c.rel?'':boxS(-8.6,-7.5,-0.6,0.6,-11.3,-10.1,['#8E99A4','#5B6670','#6E7F90'])));
    if(c.rel&&S.purge>0.02)g+=part(9,polyS([[-7.5,0,-10.2],[-7.5-1.6*S.purge-0.4,0,-10.4],[-7.5-1.4*S.purge-0.6,0,-12.4],[-7.5,0,-11.2]],`fill="${lc}" ${ES}`));}
  else{const zl=-9+c.lv*0.05;
    for(const [a,b] of [[3.6,6],[-6,-3.6]])g+=part(10,rY(a,b,-8.4,Math.min(zl,8.4),`fill="${lc}"`));
    if(zl>-7.4)g+=part(10,rY(-3,3,-7.2,Math.min(zl,-5.8),`fill="${lc}" opacity=".85"`));
    if(c.lv>75&&S.rpm>5)g+=part(7,polyS(circ(8.4,-4.8-((S.t*1.2)%1)*5,0.35,8),`fill="${lc}" ${ES}`));
    // oiler
    const bz=zl;g+=part(8,pipe([[-7.5,-0.5,zl-0.4],[-11,-0.5,zl-0.4]],lc,1.4)+polyS(vCyl(-11,-0.5,1.5,zl-1,zl+6),`fill="#DDEBF6" stroke="#2a2f35" stroke-width=".5" opacity=".9"`)+polyS(vCyl(-11,-0.5,1.3,zl-1,zl+5*S.ol),`fill="${lc}" opacity=".8"`));
    // sight glass on end face
    g+=part(9,polyS(arc(a=>[7.55,-6+1.2*Math.cos(a),-6.5+1.2*Math.sin(a)],0,360,18),`fill="#F4F6F8" ${ES}`)+polyS(arc(a=>[7.56,-6+1.1*Math.cos(a),-6.5+Math.min(1.1*Math.sin(a),zl+6.5)],0,360,18),`fill="${lc}"`));}
  // seals
  g+=part(7,rYm(6,7.5,3.8,4.6,`fill="${SEAL}" ${ES}`)+rYm(-7.5,-6,3.8,4.6,`fill="${SEAL}" ${ES}`)+(c.con?polyS(circ(8.6,4.6,0.4,8),`fill="#7FA9CC"`)+polyS(circ(9.2,5.4,0.3,8),`fill="#8B6B3E"`):''));
  if(S.seal)g+=part(7,rY(7.5,8.6,3.6,4.6,`fill="${SEAL}" ${ES}`)+tYp(10,0.1,6,'SEAL PUSHED OUT',1.5,'#B4235A','start'));
  g+=part(6,poly(sc(xH(7.5,12,3.8)),`fill="#7E8893" ${ES}`)+rY(7.5,12,-3.8,3.8,`fill="#9AA4AE" ${ES}`)+rY(7.5,12,-3.8,3.8,`fill="url(#hatch)" opacity=".4"`));
  // sensor
  g+=part(12,polyS(vCyl(0,-2,1,12.4,15),`fill="${SNS}" ${ES}`)+pipe([[0,-2,15],[0,-2,16.4],[-6,-2,16.4]],'#2a2f35',0.8)+tYp(-0.2,-0.9,15.8,Math.round(S.T)+'°F',1.7,S.T>180?'#B4235A':'currentColor'));
  if(S.dead)g+=tYp(-16,0.1,-17,'BEARING FAILED',2.3,'#B4235A','start');
  $('dyn').innerHTML=g;}
const fh=h=>h>=8760?(h/8760).toFixed(h>=87600?0:1)+' yr':Math.round(h).toLocaleString()+' h';
function ui(c){const n=[];let cls='ok';const run=S.run;
  $('rpmV').textContent=c.rpm+' rpm';$('ldV').textContent=c.ld.toFixed(1)+' kN';$('lvV').textContent=c.lv<30?'low':c.lv>70?'high':'centre of bottom ball';
  $('roT').textContent=Math.round(S.T)+' °F';$('roV').textContent=S.vib.toFixed(2)+' in/s';
  $('roL').textContent=gr()?Math.round(S.f*100)+'% · '+Math.round(S.c*100)+'%':(c.lv<30?'low':c.lv>70?'high':'OK')+' · '+Math.round(S.c*100)+'%';
  const left=S.dead?0:Math.max(0,(1-S.D))*S.Ladj*5*0.6;
  $('roH').textContent=fh(S.h)+' · '+(S.dead?'failed':fh(S.Ladj));
  if(S.dead){cls='warn';n.push('Bearing failed: the raceway has spalled badly, the cage is wearing and it is running hot and rough. Replace it, then fix the cause'+(c.con?' (contamination: replace the seals)':c.vfd?' (fit a shaft grounding ring)':c.mis?' (align the shafts)':'')+'.');}
  else if(run){
    const q=lubQ(c);
    if(gr()&&S.f>1.3){cls='warn';n.push(`Over-greased (${Math.round(S.f*100)}%): the packed grease churns and heats the bearing to ${Math.round(S.T)} °F. `+(c.rel?'With the relief plug out it is purging; run it until the temperature settles.':'The relief plug is in, so it has nowhere to go'+(S.seal?' and it has pushed the seal out: dirt and water will follow.':': it will push the seals out.'))) ;}
    if(q<0.45){cls='warn';n.push(gr()?(S.f<0.6?`Starved of grease (${Math.round(S.f*100)}% fill): give it a shot.`:`Grease worn out (${Math.round(S.c*100)}% condition): it has oxidised and lost its oil. Relubricate.`):(c.lv<35?'Oil level too low: the balls are no longer dipping into the bath. Fill to the centre of the bottom ball.':`Oil worn out (${Math.round(S.c*100)}%): change it.`));}
    if(!gr()&&c.lv>70){cls='warn';n.push('Oil level too high: the bearing churns the oil, heats it and pushes it past the seals.');}
    if(c.mix&&gr()){cls='warn';n.push('Incompatible greases mixed: the thickeners react, the grease softens and runs out or hardens. Purge it fully with the right grease.');}
    if(c.con){cls='warn';n.push(`Water and dirt getting in: the ${gr()?'grease':'oil'} is going ${S.c<0.6?'milky and gritty':'off'} and the adjusted life is down to ${fh(S.Ladj)}.`);}
    if(c.mis){cls='warn';n.push('Misalignment: a 2× peak and extra heat; the load zone moves to the edges of the raceways.');}
    if(c.vfd){cls='warn';n.push(S.h>1500?'Electrical fluting: VFD current arcs through the bearing and etches washboard marks into the outer race; BPFO is showing in the spectrum.':'Shaft currents from the VFD are discharging through the bearing; damage builds over time.');}
    if(c.loose){cls='warn';n.push('Outer ring loose: it creeps in the housing, wearing the bore; you see many 1× harmonics.');}
    if(S.D>0.3&&!S.dead){cls='warn';n.push(`Defect developing (${Math.round(S.D*100)}% of the way to failure): BPFO/BPFI peaks are rising. Plan a replacement.`);}
    if(S.T>180&&cls==='ok')cls='warn';
    if(!n.length)n.push(`Running well: ${Math.round(S.T)} °F, ${S.vib.toFixed(2)} in/s. L10 at ${c.ld} kN and ${c.rpm} rpm is ${fh(S.L10)}. `+(gr()?`Relube interval at this temperature: about ${fh(S.tI)}.`:`Oil change interval: about ${fh(S.tI)}.`));}
  else n.push('Stopped. Press Start. Each second of running is about 100 hours.');
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
legend();btns();
requestAnimationFrame(frame);
select(1,false);
})();
