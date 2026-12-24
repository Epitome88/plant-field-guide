const G=2.4,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const rZ=(x0,x1,y0,y1,z)=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]];
const fZ=(x0,x1,y0,y1,at)=>polyS(rZ(x0,x1,y0,y1,0),at);
const cZ=(x0,x1,y0,y1)=>cutS(rZ(x0,x1,y0,y1,0));
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const xLow=(x0,x1,yc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),-r*Math.sin(a)],0,180,22).concat(arc(a=>[x1,yc+r*Math.cos(a),-r*Math.sin(a)],0,180,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,18).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,18)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,16).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,16)));
const yCyl=(xc,zc,r,y0,y1)=>hull(arc(a=>[xc+r*Math.cos(a),y0,zc+r*Math.sin(a)],0,360,16).concat(arc(a=>[xc+r*Math.cos(a),y1,zc+r*Math.sin(a)],0,360,16)));
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=p=>lerpC('#D3E3F2','#1F548F',Math.min(1,p/285));
const ac=p=>p<-0.5?'#F4EFE6':lerpC('#E6F2FA','#2E79B5',Math.min(1,p/120));
const BRZ='#C9A227',STL='#7E8893',SPR='#E07B39',PZ=-19;
const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-26,-14,-26],[26,-14,-26],[26,12,-26],[-26,12,-26]],`fill="currentColor" opacity=".035"`);
st+=part(10,poly(sc(xH(-12,-10,5,PZ)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(-10,-7,3.8,PZ)),`fill="${C.steel}" ${ES}`)+boxS(-7,7,-6,0,-25,-13,[C.steelL,C.steel,'#B9C1C9'])+poly(sc(xH(7,10,3.8,PZ)),`fill="${C.steel}" ${ES}`)+poly(sc(xH(10,12,5,PZ)),`fill="${C.steel}" ${ES}`));
st+=part(9,boxS(-4.5,-3.5,-4,4,-12.6,-7,[C.steelL,C.steel,'#B9C1C9'])+boxS(-4.5,4.5,-4,4,-13,-12.6,[C.steelL,C.steel,'#B9C1C9']));
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={ty:'rp',ac:'sr',sp:0.4,sol:false,air:true,th:0,Pa:0,Pb:0,t:0,dirty:true,mv:0,t0:null,last:null,Ta:0,Tv:0,stall:'',from:0};
const sr=()=>S.ac==='sr',rp=()=>S.ty==='rp';
const L0=2.8;
const xsY=()=>L0*Math.tan((S.th-45)*D);
const PARTS=[
{n:1,name:()=>rp()?'Housing':'Centre body',c:'#A3ADB7',a:()=>rp()?[0,-6.3,-2.5]:[2,-5,-3],does:()=>rp()?'Extruded aluminium body that is both the cylinder and the gear housing.':'Cast or fabricated housing for the yoke and its bearings.',fails:'Scored bore leaks past the piston seals.',tip:'Hard-anodised bores last far longer on wet air.',spec:()=>rp()?'Aluminium, hard anodised.':'Ductile iron or steel.'},
{n:2,name:()=>rp()?'End caps':'Cylinder and end cap',c:'#A3ADB7',a:()=>rp()?[-16.4,-4,-2]:[-21.5,L0-3,-2],does:()=>rp()?'Close the ends of the bore; on spring-return they hold the springs.':'Separate cylinder bolted to the centre body; size it to the torque needed.',fails:'Cap bolts loosened on a spring-return can release the springs violently.',tip:'Follow the maker\'s procedure to release spring load.',spec:'—'},
{n:3,name:()=>rp()?'Pistons':'Piston',c:STL,a:()=>{if(rp()){const s=S.th/90;return [-4-6*s-0.8,-3.5,0];}return [xsY()-11-0.8,L0-3,0];},does:'Air pressure on the piston face makes the force.',fails:'Worn O-rings let air past: weak and slow, air bleeds.',tip:'Bleeding at the opposite port while stroking means piston seals.',spec:'Aluminium with NBR or FKM seals.'},
{n:4,name:()=>rp()?'Racks':'Yoke and slide block',c:BRZ,a:()=>{if(rp()){const s=S.th/90;return [-4-6*s+5,2.5,0];}const a=Math.atan2(L0,xsY());return [3.6*Math.cos(a)+0.6,3.6*Math.sin(a),0];},does:()=>rp()?'Toothed bars on each piston that turn the pinion between them.':'Slotted arm on the shaft; the slide block on the piston rod moves along the slot and swings it.',fails:'Worn teeth or slot: backlash at the ends.',tip:()=>rp()?'Two racks on opposite sides balance the side loads.':'The lever arm is longest at the ends, so torque is highest there.',spec:'—'},
{n:5,name:()=>rp()?'Pinion (output shaft)':'Drive shaft',c:BRZ,a:()=>[1.8,0,5],does:'Turns 90° and drives the valve stem through the coupling.',fails:'Shaft seal leaks; sheared key.',tip:'The top end carries the NAMUR slot for the indicator or switch box.',spec:'ISO 5211 drive, star or square.'},
{n:6,name:'Springs',c:SPR,show:sr,a:()=>rp()?[-14,2.6,0]:[17,L0+2,0],does:'Store energy on the air stroke and drive the valve back when air is vented.',fails:'Break or weaken: the valve won\'t seat or fail safe.',tip:'Spring end torque must beat the valve\'s seating torque.',spec:'Pre-loaded coil spring sets or a caged cartridge.'},
{n:7,name:'Position indicator',c:'#F2C230',a:()=>[0,-2.4,10.2],does:'Shows open or closed from a distance.',fails:'Fitted 90° out.',tip:'Yellow bar along the pipe = open.',spec:'—'},
{n:8,name:'Solenoid valve (NAMUR)',c:'#3A4148',a:()=>rp()?[-2.6,8.6,2]:[-2.8,9.4,1.8],does:()=>sr()?'3/2 valve: energised sends air to the piston; de-energised vents it so the springs return.':'5/2 valve: switches air between the two chambers.',fails:'Burned coil; stuck spool; blocked exhaust.',tip:'Most have a manual override button for testing.',spec:'24 V DC or 120 V AC; VDI/VDE 3845 face.'},
{n:9,name:'Bracket and coupling',c:'#A3ADB7',a:()=>[-4.5,0,-10],does:'Mount the actuator on the valve and transmit torque.',fails:'Loose bolts or worn coupling: lost motion, valve not fully shut.',tip:'Check alignment: side load on the stem wears the seals.',spec:'ISO 5211 both ends.'},
{n:10,name:'Ball valve',c:'#A3ADB7',a:()=>[6.6,0,-24],does:'4 in floating ball valve; torque is highest at break-out and seating.',fails:'Dry or dirty seats raise torque over time.',tip:'Valve torque grows if it isn\'t cycled; size with margin.',spec:'Class 150, PTFE seats.'},
{n:11,name:'Travel stops',c:STL,a:()=>rp()?[-17.2,0,0.6]:[-23.4,L0,0.6],does:'Adjustable screws that set the exact end of stroke.',fails:'Misadjusted: valve not fully open or not centred on the seats.',tip:'Adjust with the valve depressurised.',spec:'±5° adjustment typical.'},
{n:12,name:'Exhaust speed control',c:'#B4235A',a:()=>rp()?[2.6,10.2,-1.6]:[2.4,11,-1.6],does:'Needle valve on the solenoid exhaust: restricts air leaving, which sets stroke speed.',fails:'Closed too far: very slow; fully open: slamming.',tip:'Meter-out (restrict the exhaust) gives smooth control.',spec:'—'}
];
const leg=$('legend');
const nm=p=>typeof p.name==='function'?p.name():p.name;
const tx=v=>typeof v==='function'?v():v;
let sel=1;
const drawLegend=()=>{leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}${p.show?' (spring-return)':''}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');};
drawLegend();
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-76,R:104};let co='';const top=-34,bot=86;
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
function setAc(v){S.ac=v;setSeg('ac',v);S.dirty=true;drawLegend();showDetail();['brk','brth'].forEach(id=>{$(id).disabled=v!=='sr';$(id).parentElement.style.opacity=v==='sr'?1:.5;});}
function select(n,dim=true){sel=n;const p=PARTS[n-1];if(dim&&p.show&&!p.show())setAc('sr');svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
document.querySelectorAll('[data-ty]').forEach(b=>b.addEventListener('click',()=>{S.ty=b.dataset.ty;setSeg('ty',S.ty);S.dirty=true;drawLegend();showDetail();}));
document.querySelectorAll('[data-ac]').forEach(b=>b.addEventListener('click',()=>setAc(b.dataset.ac)));
document.querySelectorAll('[data-sp]').forEach(b=>b.addEventListener('click',()=>{S.sp=+b.dataset.sp;setSeg('sp',b.dataset.sp);}));
const cmd=()=>{S.t0=S.t;S.from=S.th;S.last=null;};
$('bOn').addEventListener('click',()=>{S.sol=true;cmd();});
$('bOff').addEventListener('click',()=>{S.sol=false;cmd();});
$('bAir').addEventListener('click',()=>{S.air=!S.air;$('bAir').textContent=S.air?'Air failure':'Restore air';cmd();});

// ---------- model (torques in in·lbf) ----------
const cfg=()=>({sup:+$('sup').value,dp:+$('dp').value,seal:$('seal').checked,brk:$('brk').checked&&sr(),brth:$('brth').checked&&sr()});
const geo=th=>rp()?1:1/Math.pow(Math.cos((th-45)*D),2);
const KA=()=>rp()?20:12;
function spring(th,c){if(!sr())return 0;let t=rp()?500+350*th/90:(300+210*th/90)*geo(th);return t*(c.brk?0.4:1);}
const tbo=c=>300+2.5*c.dp;
function vOpen(th,c){const B=tbo(c),r=0.35*B;return th<8?B*(1-th/8)+r*th/8:r;}
function vClose(th,c){const B=tbo(c),r=0.35*B;return th<8?r+(0.8*B-r)*(1-th/8):r;}
const breathP=(th,c)=>c.brth?14.7*(1/(1-0.6*th/90)-1):0;
function airT(th,pa,pb,c){let dpn=pa-pb;if(c.seal)dpn*=0.5;return KA()*dpn*geo(th);}
function step(dt,c){
  S.t+=dt;const sup=S.air?c.sup:0;
  // valve ports: A = centre (opening), B = outer (closing; vented on spring-return)
  let tA,tB;if(sr()){tA=S.sol?sup:0;tB=breathP(S.th,c);}else{tA=S.sol?sup:0;tB=S.sol?0:sup;}
  const fill=0.12,ex=S.sp;
  const rel=(P,T,ext)=>P+(T-P)*Math.min(1,dt/(T>P?fill:ext));
  S.Pa=rel(S.Pa,tA,ex);
  S.Pb=sr()?(c.brth?tB:0):rel(S.Pb,tB,ex);
  if(c.seal&&!sr()){const m=(S.Pa+S.Pb)/2;S.Pa+=(m-S.Pa)*dt*0.5;S.Pb+=(m-S.Pb)*dt*0.5;}
  const Ta=airT(S.th,S.Pa,sr()?0:S.Pb,c)-spring(S.th,c)-(c.brth?KA()*breathP(S.th,c)*geo(S.th):0);
  S.Ta=Ta;
  // meter-out speed limit (deg/s): full stroke in about 3.5×ex s, or fast spring breathing
  const wmax=90/Math.max(0.25,3.2*ex);
  let w=0;
  if(Ta>0&&S.th<90){const need=vOpen(S.th,c);S.Tv=need;if(Ta>need)w=wmax*Math.min(1,(Ta-need)/(0.25*need+60));}
  else if(Ta<0&&S.th>0){const need=vClose(S.th,c);S.Tv=need;if(-Ta>need)w=-wmax*Math.min(1,(-Ta-need)/(0.25*need+60));}
  else S.Tv=Ta>=0?vOpen(S.th,c):vClose(S.th,c);
  // exhausting chamber pressure throttles speed: falls as the stroke moves faster than the needle allows
  if(Math.abs(w)<0.6)w=0;
  S.th=Math.max(0,Math.min(90,S.th+w*dt));S.mv=w;
  if(S.t0!==null&&S.last===null&&(S.th>=89.9||S.th<=0.1)&&Math.abs(S.th-S.from)>80){S.last=S.t-S.t0;}
}
function chart(c){const x0=64,x1=470,y0=18,y1=180;
  const A=[],Sp=[],VO=[],VC=[];let mx=0;
  const pa=c.sup;
  for(let a=0;a<=90;a+=2){const air=airT(a,pa,0,c)-(sr()?spring(a,c):0)-(c.brth?KA()*breathP(a,c)*geo(a):0);A.push([a,air]);if(sr())Sp.push([a,spring(a,c)]);VO.push([a,vOpen(a,c)]);VC.push([a,vClose(a,c)]);mx=Math.max(mx,air,sr()?spring(a,c):0,vOpen(a,c));}
  const ym=Math.min(4000,Math.max(800,mx*1.1)),X=a=>x0+a/90*(x1-x0),Y=t=>y1-Math.max(0,Math.min(t,ym))/ym*(y1-y0);
  const pth=(arr,col,w,da)=>`<path d="${arr.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+','+Y(p[1]).toFixed(1)).join('')}" fill="none" stroke="${col}" stroke-width="${w}"${da?` stroke-dasharray="${da}"`:''}/>`;
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let a=0;a<=90;a+=15)g+=`<line x1="${X(a)}" y1="${y0}" x2="${X(a)}" y2="${y1}" stroke="currentColor" opacity=".08"/><text x="${X(a)}" y="${y1+12}" text-anchor="middle">${a}°</text>`;
  for(let k=0;k<=4;k++){const t=ym*k/4;g+=`<text x="${x0-4}" y="${Y(t)+3}" text-anchor="end">${t.toFixed(0)}</text>`;}
  g+=`<text x="${x0-4}" y="${y0-6}" text-anchor="end">in·lbf</text>`;
  g+=pth(VO,'#3E86C9',2)+pth(VC,'#3E86C9',1.6,'2 3')+pth(A,'#C9A227',2.4)+(sr()?pth(Sp,SPR,2.2,'6 4'):'');
  const lab=(y,col,t)=>`<text x="${x1+6}" y="${y}" fill="${col}">${t}</text>`;
  g+=lab(30,'#C9A227','air stroke')+(sr()?lab(44,SPR,'spring stroke'):'')+lab(58,'#3E86C9','valve: open')+lab(72,'#3E86C9','valve: close ···');
  const cur=Math.abs(S.Ta);g+=`<circle cx="${X(S.th)}" cy="${Y(cur)}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/>`;
  g+=`<text x="${(x0+x1)/2}" y="${y1+28}" text-anchor="middle" opacity=".75">valve angle (0° closed → 90° open) at ${c.sup} psi supply</text></g>`;$('chart').innerHTML=g;}
let last=performance.now(),uiT=0,coT=0,chT=0,lastTh=-9;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<6;k++)step(dt/6,c);
  draw(c);
  if(ts-coT>150&&(Math.abs(S.th-lastTh)>3||S.dirty)){coT=ts;lastTh=S.th;S.dirty=false;callouts();}
  if(ts-chT>150){chT=ts;chart(c);}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function coil(x0,x1,y,n,amp){const pts=[];for(let k=0;k<=n;k++)pts.push([x0+(x1-x0)*k/n,y+(k%2?amp:-amp)*(k===0||k===n?0:1),0]);return `<path d="${path3(pts)}" fill="none" stroke="${SPR}" stroke-width="1.3"/>`;}
function valve(c){
  const th=S.th,t=th*D,open=th>12,up=pc(c.dp),dn=open?pc(c.dp*Math.min(1,(th-12)/40)):pc(0);
  let g='';
  g+=part(10,cutY(-12,-10,PZ-5,PZ+5)+cutY(-10,-7,PZ-3.8,PZ+3.8)+cutY(-7,7,-25,-13)+cutY(7,10,PZ-3.8,PZ+3.8)+cutY(10,12,PZ-5,PZ+5));
  g+=part(10,rY(-12,-4,PZ-2.6,PZ+2.6,`fill="${up}"`)+rY(4,12,PZ-2.6,PZ+2.6,`fill="${dn}"`)+polyS(arc(a=>[5*Math.cos(a),0,PZ+5*Math.sin(a)],0,360,30),`fill="${lerpC(up,dn,0.5)}"`));
  // ball section with bore (axis u = (sin t, cos t, 0)); section in y=0: x²·uy²+z²<rb²
  const R=4.6,rb=2.6,uy=Math.cos(t);
  g+=part(10,polyS(arc(a=>[R*Math.cos(a),0,PZ+R*Math.sin(a)],0,360,40),`fill="${C.steelL}" ${ES}`)+polyS(arc(a=>[R*Math.cos(a),0,PZ+R*Math.sin(a)],0,360,40),`fill="url(#hatch)"`));
  const ex=Math.min(R,rb/Math.max(0.02,Math.abs(uy))),bore=[];for(let k=0;k<=40;k++){const a=k/40*2*Math.PI;let x=ex*Math.cos(a),z=rb*Math.sin(a);const r=Math.hypot(x,z);if(r>R){x*=R/r;z*=R/r;}bore.push([x,0,PZ+z]);}
  g+=part(10,polyS(bore,`fill="${th>20?lerpC(up,dn,0.4):lerpC(up,'#ffffff',0.35)}" ${ES}`));
  g+=part(10,rY(-4.9,-4,PZ+2.7,PZ+3.9,`fill="#2A2D30"`)+rY(-4.9,-4,PZ-3.9,PZ-2.7,`fill="#2A2D30"`)+rY(4,4.9,PZ+2.7,PZ+3.9,`fill="#2A2D30"`)+rY(4,4.9,PZ-3.9,PZ-2.7,`fill="#2A2D30"`));
  // stem + coupling + bracket front plate
  g+=part(10,rY(-0.8,0.8,-14.4,-10,`fill="${STL}" ${ES}`));
  g+=part(9,poly(sc(vCyl(0,0,1.5,-10.2,-7.6)),`fill="${C.steelD}" ${ES}`)+boxS(3.5,4.5,-4,4,-12.6,-7,[C.steelL,C.steel,'#B9C1C9'])+boxS(-4.5,4.5,-4,4,-7.2,-6.6,[C.steelL,C.steel,'#B9C1C9']));
  return g;}
function indicator(){const t=S.th*D,u=[Math.sin(t),Math.cos(t)],v=[-u[1],u[0]];let g=poly(sc(vCyl(0,0,1.4,0,9.4)),`fill="${STL}" ${ES}`);
  g+=polyS(arc(a=>[3*Math.cos(a),3*Math.sin(a),9.6],0,360,28),`fill="#2a2f35" ${ES}`);
  const bar=[[ -2.8*u[0]+0.6*v[0],-2.8*u[1]+0.6*v[1]],[2.8*u[0]+0.6*v[0],2.8*u[1]+0.6*v[1]],[2.8*u[0]-0.6*v[0],2.8*u[1]-0.6*v[1]],[-2.8*u[0]-0.6*v[0],-2.8*u[1]-0.6*v[1]]];
  g+=polyS(bar.map(p=>[p[0],p[1],9.62]),`fill="#F2C230" ${ES}`);return part(7,g);}
function solenoid(yb,x0){let g=boxS(x0-3,x0+3,yb,yb+2.6,-2.4,2.4,['#4B545C','#3A4148','#5B6670'])+boxS(x0-1.6,x0+1.6,yb+0.3,yb+2.3,2.4,5.6,['#2a2f35','#1E2125','#3A4148']);
  g+=tYp(x0-1.6,yb+2.62,-1.2,S.sol?'ON':'OFF',1.6,S.sol?'#3BE07A':'#9AA3AC');
  return part(8,g)+part(12,poly(sc(yCyl(x0+2.2,-1.4,0.55,yb+2.6,yb+3.8)),`fill="#B4235A" ${ES}`));}
function drawRP(c){
  const s=S.th/90,xL=-4-6*s,xR=4+6*s,R=5.5,RO=6.5;let g='';
  g+=part(1,poly(sc(xLow(-15,15,0,RO)),`fill="${C.steel}" ${ES}`));
  g+=part(2,poly(sc(xLow(-16.6,-15,0,RO+0.3)),`fill="${C.steelL}" ${ES}`)+poly(sc(xLow(15,16.6,0,RO+0.3)),`fill="${C.steelL}" ${ES}`));
  // chamber floors
  const pbC=sr()?(c.brth?breathP(S.th,c):-1):S.Pb;
  g+=part(1,fZ(xL,xR,-R,R,`fill="${ac(S.Pa)}"`)+fZ(-15,xL-1.6,-R,R,`fill="${ac(pbC)}"`)+fZ(xR+1.6,15,-R,R,`fill="${ac(pbC)}"`));
  // cut faces
  g+=part(1,cZ(-15,15,R,RO)+cZ(-15,15,-RO,-R));
  g+=part(2,cZ(-16.6,-15,-RO-0.3,RO+0.3)+cZ(15,16.6,-RO-0.3,RO+0.3));
  // springs
  if(sr()){let sp='';const n=c.brk?6:12;for(const y of [-3,0,3]){sp+=coil(-15,xL-1.6,y,n,0.9)+coil(xR+1.6,15,y,n,0.9);}g+=part(6,sp);if(c.brk)g+=part(6,polyS(rZ(-12.5,-11.8,-4,-2,0.02),`fill="#B4235A"`));}
  // racks
  const rack=(xa,xb,y0,y1,dir)=>{let r=fZ(xa,xb,y0,y1,`fill="${BRZ}" ${ES}`)+fZ(xa,xb,y0,y1,`fill="url(#hatch)"`);for(let x=xa+0.5;x<xb;x+=0.8){const yy=dir>0?y0:y1;r+=`<path d="${path3([[x,yy,0],[x+0.4,yy-dir*0.5,0]])}" stroke="#7A5E10" stroke-width=".7"/>`;}return r;};
  g+=part(4,rack(xL,xL+9.5,2.1,3.4,1)+rack(xR-9.5,xR,-3.4,-2.1,-1));
  // pistons
  const pist=(xa,xb)=>fZ(xa,xb,-R,R,`fill="${C.steelL}" ${ES}`)+fZ(xa,xb,-R,R,`fill="url(#hatch)"`)+fZ(xa+0.4,xb-0.4,R-0.35,R,`fill="#2A2D30"`)+fZ(xa+0.4,xb-0.4,-R,-R+0.35,`fill="#2A2D30"`);
  g+=part(3,pist(xL-1.6,xL)+pist(xR,xR+1.6));
  // stop bolts
  g+=part(11,poly(sc(xCyl(-17.6,-14.2,0,0.6,0.5)),`fill="${STL}" ${ES}`)+poly(sc(xCyl(14.2,17.6,0,0.6,0.5)),`fill="${STL}" ${ES}`)+poly(sc(xCyl(-18.2,-17.6,0,0.6,0.9)),`fill="#5B6670" ${ES}`)+poly(sc(xCyl(17.6,18.2,0,0.6,0.9)),`fill="#5B6670" ${ES}`));
  // pinion
  let pn=poly(sc(vCyl(0,0,1.9,0,1.2)),`fill="${BRZ}" ${ES}`);const rot=S.th*D*3;
  for(let k=0;k<10;k++){const a=rot+k*36*D;pn+=`<path d="${path3([[1.9*Math.cos(a),1.9*Math.sin(a),1.2],[1.9*Math.cos(a),1.9*Math.sin(a),0]])}" stroke="#7A5E10" stroke-width=".6"/>`;}
  g+=part(5,pn);
  g+=indicator();
  g+=solenoid(RO,-0.5);
  return g;}
function drawSY(c){
  const xs=xsY(),R=4,RO=5,yc=L0;let g='';
  // shells
  g+=part(2,poly(sc(xLow(-21,-6,yc,RO)),`fill="${C.steel}" ${ES}`)+poly(sc(xLow(-22.6,-21,yc,RO+0.3)),`fill="${C.steelL}" ${ES}`));
  if(sr())g+=part(6,poly(sc(xLow(6,21,yc,RO)),`fill="${C.steel}" ${ES}`)+poly(sc(xLow(21,22.6,yc,RO+0.3)),`fill="${C.steelL}" ${ES}`));
  g+=part(1,boxS(-6,6,-5,8,-5,0,[C.steelL,C.steel,'#B9C1C9']));
  // floors
  const xp=xs-11;
  g+=part(2,fZ(-21,xp-1.6,yc-R,yc+R,`fill="${ac(S.Pa)}"`)+fZ(xp,-6,yc-R,yc+R,`fill="${ac(sr()?-1:S.Pb)}"`));
  g+=part(1,fZ(-5,5,-4,7,`fill="#4B545C"`));
  if(sr())g+=part(6,fZ(6,21,yc-R,yc+R,`fill="${ac(c.brth?breathP(S.th,c):-1)}"`));
  // cuts
  g+=part(2,cZ(-21,-6,yc+R,yc+RO)+cZ(-21,-6,yc-RO,yc-R)+cZ(-22.6,-21,yc-RO-0.3,yc+RO+0.3));
  g+=part(1,cZ(-6,6,-5,-4)+cZ(-6,6,7,8)+cZ(-6,-5,-4,7)+cZ(5,6,-4,7));
  if(sr())g+=part(6,cZ(6,21,yc+R,yc+RO)+cZ(6,21,yc-RO,yc-R)+cZ(21,22.6,yc-RO-0.3,yc+RO+0.3));
  // rod
  g+=part(3,fZ(xp,sr()?xs+9:xs,yc-0.45,yc+0.45,`fill="${STL}" ${ES}`));
  // piston
  g+=part(3,fZ(xp-1.6,xp,yc-R,yc+R,`fill="${C.steelL}" ${ES}`)+fZ(xp-1.6,xp,yc-R,yc+R,`fill="url(#hatch)"`)+fZ(xp-1.2,xp-0.4,yc+R-0.35,yc+R,`fill="#2A2D30"`)+fZ(xp-1.2,xp-0.4,yc-R,yc-R+0.35,`fill="#2A2D30"`));
  // spring cartridge
  if(sr()){const xpl=xs+9;let sp=fZ(xpl,xpl+1,yc-R+0.3,yc+R-0.3,`fill="${C.steelL}" ${ES}`);for(const y of [yc-2.2,yc,yc+2.2])sp+=coil(xpl+1,21,y,c.brk?6:12,0.85);g+=part(6,sp);}
  // yoke
  const a=Math.atan2(yc,xs),u=[Math.cos(a),Math.sin(a)],v=[-u[1],u[0]];
  const prong=o=>{const p=(l,w)=>[l*u[0]+w*v[0],l*u[1]+w*v[1],0];return polyS([p(1.5,o-0.55),p(7.2,o-0.55),p(7.2,o+0.55),p(1.5,o+0.55)],`fill="${BRZ}" ${ES}`);};
  let yk=polyS(arc(q=>[2.6*Math.cos(q),2.6*Math.sin(q),0],0,360,24),`fill="${BRZ}" ${ES}`)+prong(1.25)+prong(-1.25);
  const L=Math.hypot(xs,yc),pb=(l,w)=>[l*u[0]+w*v[0],l*u[1]+w*v[1],0.01];
  yk+=polyS([pb(L-1.1,-0.7),pb(L+1.1,-0.7),pb(L+1.1,0.7),pb(L-1.1,0.7)],`fill="${C.steelD}" ${ES}`);
  g+=part(4,yk);
  // stops
  g+=part(11,poly(sc(xCyl(-24,-20.6,yc,0.6,0.5)),`fill="${STL}" ${ES}`)+poly(sc(xCyl(-24.6,-24,yc,0.6,0.9)),`fill="#5B6670" ${ES}`));
  g+=indicator();
  g+=solenoid(8,-1);
  return g;}
function draw(c){let g=valve(c)+(rp()?drawRP(c):drawSY(c));
  if(!S.air)g+=tYp(-14,0,12,'NO AIR',3.2,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(c){
  $('supV').textContent=c.sup+' psi';$('dpV').textContent=c.dp+' psi';
  $('roA').textContent=S.th.toFixed(0)+'° '+(S.th>=89.5?'(open)':S.th<=0.5?'(closed)':'');
  $('roT').textContent=Math.abs(S.Ta).toFixed(0)+' · '+S.Tv.toFixed(0)+' in·lbf';
  const pbS=sr()?(c.brth?breathP(S.th,c).toFixed(0)+' psi (trapped)':'vented'):S.Pb.toFixed(0)+' psi';
  $('roP').textContent=S.Pa.toFixed(0)+' psi · '+pbS;
  $('roN').textContent=S.last!==null?S.last.toFixed(1)+' s':S.t0!==null&&S.mv!==0?'stroking…':'—';
  const n=[];let cls='ok';const want=S.air&&S.sol?90:(sr()||(S.air&&!S.sol))?0:null;
  if(!S.air){n.push(sr()?'Air failure: the solenoid output is vented and the springs drive the valve to its fail-safe (closed) position.':'Air failure: a double-acting actuator has nothing to move it, so the valve tends to stay where it was (fail last position). Nothing holds it, so flow forces can still move it.');if(sr()&&S.th>0.5&&S.mv===0){cls='warn';n.push(`It hasn't closed: spring torque (${spring(S.th,c).toFixed(0)}) is below the valve's ${vClose(S.th,c).toFixed(0)} in·lbf.`);}}
  if(want!==null&&Math.abs(S.th-want)>0.5&&S.mv===0&&Math.abs(S.Pa-(S.sol&&S.air?c.sup:0))<2){cls='warn';
    if(want===90)n.push(`Stalled at ${S.th.toFixed(0)}°: the actuator gives ${Math.max(0,S.Ta).toFixed(0)} in·lbf but the valve needs ${vOpen(S.th,c).toFixed(0)}.`+(c.sup<60?' The air supply is too low.':'')+(c.seal?' Leaking piston seals halve the useful pressure.':'')+(c.brth?' Air trapped behind the pistons by the plugged breather is pushing back.':''));
    else n.push(`Won't close fully: it stopped at ${S.th.toFixed(0)}°. ${sr()?'Spring':'Air'} torque near closed (${sr()?spring(0,c).toFixed(0):Math.max(0,-S.Ta).toFixed(0)} in·lbf) is below the valve's seating torque (${vClose(0,c).toFixed(0)}).`+(c.brk?' A broken spring has cut the spring torque by more than half.':sr()?' The spring end torque is the weak point: at high line pressure the seats need more.':''));}
  if(c.seal){if(cls==='ok')cls='warn';n.push(sr()?'Piston seal leak: air bleeds past into the spring chamber and out of the breather; torque drops.':'Piston seal leak: air crosses from one chamber to the other and bleeds from the exhaust continuously; torque drops.');}
  if(c.brth&&S.th>30&&S.mv>0)n.push(`Plugged breather: air behind the pistons is compressed to ${breathP(S.th,c).toFixed(0)} psi, slowing the end of the air stroke.`);
  if(!n.length){if(S.mv>0)n.push(`Opening: ${S.Ta.toFixed(0)} in·lbf available, valve needs ${S.Tv.toFixed(0)}. Exhaust needle is setting the speed.`);
    else if(S.mv<0)n.push(`Closing: ${sr()?'springs':'air on the outer chambers'} driving, ${(-S.Ta).toFixed(0)} in·lbf vs ${S.Tv.toFixed(0)} needed.`);
    else if(S.th>=89.5)n.push(`Open. Margin over the valve's break-out torque at this supply: ${((airT(0,c.sup,0,c)-spring(0,c))/tbo(c)).toFixed(2)}× (aim for 1.25 or more).`);
    else if(S.th<=0.5){n.push(`Closed. ${sr()?`Spring end torque ${spring(0,c).toFixed(0)} vs seating torque ${vClose(0,c).toFixed(0)} in·lbf.`:'Energise to open.'}`);if(sr()&&spring(0,c)<vClose(0,c)){cls='warn';n.push('It\'s shut now, but at this line pressure the springs couldn\'t seat it again on the next trip.');}}
    else n.push(`Holding at ${S.th.toFixed(0)}°.`);}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
setAc('sr');
requestAnimationFrame(frame);
select(1,false);
})();
