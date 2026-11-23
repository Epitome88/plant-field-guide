const G=2.4,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at);
const $=id=>document.getElementById(id);
const MOT='#4E7DB0',PMP='#A3ADB7',SHIM='#C9A227',BRK='#2F9E5B',SHF='#7E8893';
const XF=-12,XB=-30,XM=-4,XP=4,EX=0.1,SAG=6,TOL=[3,0.5];
const S={me:'dial',th:0,thT:0,step:5,vf:0,vb:0,hf:0,hb:0,soft:0,hc:[0,0],rec:{A:{},B:{},stale:false},moves:0,msg:'',msgT:0,done:false,t:0};
const V=x=>S.vf+(S.vb-S.vf)*(x-XF)/(XB-XF),H=x=>S.hf+(S.hb-S.hf)*(x-XF)/(XB-XF);
// motor transform
const Tm=p=>[p[0],p[1]+H(p[0])*EX,p[2]+V(p[0])*EX];
const box3=(x0,x1,y0,y1,z0,z1,cols,f)=>{f=f||(p=>p);const v=(x,y,z)=>f([x,y,z]);const top=[v(x0,y0,z1),v(x1,y0,z1),v(x1,y1,z1),v(x0,y1,z1)],fr=[v(x0,y1,z0),v(x1,y1,z0),v(x1,y1,z1),v(x0,y1,z1)],en=[v(x1,y0,z0),v(x1,y1,z0),v(x1,y1,z1),v(x1,y0,z1)];
  return polyS(fr,`fill="${cols[1]}" ${ES}`)+polyS(en,`fill="${cols[2]}" ${ES}`)+polyS(top,`fill="${cols[0]}" ${ES}`);};
const cyl=(x0,x1,r,f,col,colE)=>{f=f||(p=>p);const side=hull(arc(a=>[x0,r*Math.sin(a),r*Math.cos(a)],-30,150,16).concat(arc(a=>[x1,r*Math.sin(a),r*Math.cos(a)],-30,150,16)).map(f));
  const end=arc(a=>[x1,r*Math.sin(a),r*Math.cos(a)],0,360,24).map(f);return polyS(side,`fill="${col}" ${ES}`)+polyS(end,`fill="${colE||col}" ${ES}`);};
const pt=(x,r,thd,f)=>{const a=thd*D;const p=[x,r*Math.sin(a),r*Math.cos(a)];return f?f(p):p;};

const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-36,-10,-7.5],[24,-10,-7.5],[24,10,-7.5],[-36,10,-7.5]],`fill="currentColor" opacity=".04"`);
st+=`<g id="dyn"></g><g id="co"></g>`;svg.innerHTML=st;
const PARTS=[
{n:1,name:'Pump (stationary machine)',c:PMP,a:()=>[17,0,6],does:'Stays put: it is piped in, so the motor is moved to it.',fails:'Pipe strain pulls it out of line.',tip:'Unbolt the flanges with an indicator on the pump: more than 2 mils of movement means pipe strain.',spec:'—'},
{n:2,name:'Motor (moveable machine)',c:MOT,a:()=>Tm([-20,0,4.5]),does:'Moved up and down with shims and sideways with jack bolts.',fails:'Bolt bound, soft foot.',tip:'Number the feet and write down every shim change.',spec:'25 hp, 1800 rpm.'},
{n:3,name:'Coupling hubs',c:'#8E99A4',a:()=>[2.2,0,1.8],does:'The brackets clamp to these; readings are taken on their rims.',fails:'Hub runout gives false readings.',tip:'Check rim runout first: over 2 mils, rotate both shafts together.',spec:'—'},
{n:4,name:()=>S.me==='dial'?'Indicator A (reads pump rim)':'Laser emitter',c:BRK,a:()=>S.me==='dial'?Tm(pt(XP-0.6,3.4,S.th)):Tm(pt(-2.5,3.2,S.th)),does:()=>S.me==='dial'?'Mounted on the motor shaft; its plunger rides on the pump hub rim 4 in from the coupling.':'Sends a beam across the coupling to the detector.',fails:()=>S.me==='dial'?'Sticky plunger, loose stem.':'Dirty lens; sunlight.',tip:'Preload the plunger to mid-travel before zeroing.',spec:()=>S.me==='dial'?'0.001 in per division.':'Class 2 laser.'},
{n:5,name:()=>S.me==='dial'?'Indicator B (reads motor rim)':'Detector',c:BRK,a:()=>S.me==='dial'?pt(XM+0.6,4.2,S.th):pt(2.5,3.2,S.th),does:()=>S.me==='dial'?'Mounted on the pump shaft; reads the motor hub rim 4 in the other side.':'Measures where the beam lands as the shafts turn.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Brackets',c:BRK,a:()=>Tm(pt(-1.6,3.4,S.th)),does:'Hold the indicators rigidly across the coupling.',fails:'Sag: the bar droops, so the 6 o\'clock reading is low by the sag amount.',tip:'Measure sag on a pipe with the same span.',spec:'Sag here: 6 mils TIR.'},
{n:7,name:'Shims (front feet)',c:SHIM,a:()=>Tm([XF,3.5,-5.2]),does:'Pre-cut stainless shims set the height of each foot.',fails:'Dirty, bent or too many shims give soft foot.',tip:'Use 3–4 shims at most; one thick plus thin ones.',spec:'1–125 mil shims.'},
{n:8,name:'Shims (back feet)',c:SHIM,a:()=>Tm([XB,3.5,-5.2]),does:'Back feet carry the larger corrections because they are further from the coupling.',fails:'—',tip:'—',spec:'—'},
{n:9,name:'Jack bolts',c:'#5B6670',a:()=>[XB,6.2,-4.6],does:'Push the motor feet sideways in a controlled way.',fails:'Missing: people use a hammer, and overshoot.',tip:'Back off the opposite jack bolt before pushing.',spec:'—'},
{n:10,name:'Hold-down bolts',c:'#3A3F45',a:()=>Tm([XF,3.5,-3.6]),does:'Clamp the feet once aligned.',fails:'Bolt bound: the bolt hits the side of the hole and the motor can\'t move further.',tip:'Torque in a pattern and recheck: torquing can move the motor.',spec:'—'},
{n:11,name:'Baseplate',c:'#C8D0D7',a:()=>[0,-8,-6.5],does:'Common, grouted base for both machines.',fails:'Twisted or not grouted: alignment wanders.',tip:'Machined pads should be flat and coplanar.',spec:'—'}];
const leg=$('legend');const tx=v=>typeof v==='function'?v():v;const nm=p=>tx(p.name);let sel=1;
function legend(){leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${tx(p.c)};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');}
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-102,R:82};let co='';const top=-56,bot=56;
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
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
let coDue=true;
const say=(m)=>{S.msg=m;S.msgT=S.t;};
// readings (true physics), integer mils
function reading(ind,thd){const a=thd*D,c=Math.cos(a),s=Math.sin(a);const sag=-SAG*(1-c)/2;
  if(ind==='B'){const dV=V(XM),dH=H(XM);return Math.round(dH*s+dV*(c-1)+sag);}
  const dV=V(XP),dH=H(XP);return Math.round(-dH*s-dV*(c-1)+sag);}
function record(){if(S.me!=='dial')return;const k=Math.round(S.thT)%360;S.rec.A[k]=reading('A',k);S.rec.B[k]=reading('B',k);}
function computed(){if(S.me==='laser')return {v0:V(0),va:(V(XP)-V(XM))/(XP-XM),h0:H(0),ha:(H(XP)-H(XM))/(XP-XM),vf:V(XF),vb:V(XB),hf:H(XF),hb:H(XB),vOK:true,hOK:true};
  const A=S.rec.A,B=S.rec.B,sc2=$('sag').checked?SAG:0,o={};
  o.vOK=A[180]!=null&&B[180]!=null;o.hOK=A[90]!=null&&A[270]!=null&&B[90]!=null&&B[270]!=null;
  if(o.vOK){const vm=-(B[180]+sc2)/2,vp=(A[180]+sc2)/2,sl=(vp-vm)/(XP-XM);o.v0=vm+sl*(0-XM);o.va=sl;o.vf=vm+sl*(XF-XM);o.vb=vm+sl*(XB-XM);}
  if(o.hOK){const hm=(B[90]-B[270])/2,hp=-(A[90]-A[270])/2,sl=(hp-hm)/(XP-XM);o.h0=hm+sl*(0-XM);o.ha=sl;o.hf=hm+sl*(XF-XM);o.hb=hm+sl*(XB-XM);}
  return o;}
function newJob(){const r=(a,b)=>Math.round(a+Math.random()*(b-a));S.vf=r(-25,5);S.vb=r(-40,10);S.hf=r(-20,20);S.hb=S.hf+r(-25,25);S.soft=Math.random()<0.6?12:0;S.hc=[S.hf+r(-10,10),S.hb+r(-10,10)];S.rec={A:{},B:{},stale:false};S.moves=0;S.done=false;S.thT=0;setCk(0);record();say('New job: the motor has been set roughly in place. Check soft foot, then take a set of readings.');coDue=true;}
function setCk(d){S.thT=d;document.querySelectorAll('[data-ck]').forEach(o=>o.setAttribute('aria-pressed',+o.dataset.ck===d?'true':'false'));}
document.querySelectorAll('[data-ck]').forEach(b=>b.addEventListener('click',()=>{setCk(+b.dataset.ck);record();}));
$('bZero').addEventListener('click',()=>{if(S.me!=='dial')return;S.rec={A:{},B:{},stale:false};setCk(0);record();say('Dials zeroed at 12 o\'clock; earlier readings cleared.');});
document.querySelectorAll('[data-me]').forEach(b=>b.addEventListener('click',()=>{S.me=b.dataset.me;document.querySelectorAll('[data-me]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));$('sag').closest('label').hidden=S.me!=='dial';$('bZero').hidden=S.me!=='dial';legend();showDetail();coDue=true;}));
document.querySelectorAll('[data-st]').forEach(b=>b.addEventListener('click',()=>{S.step=+b.dataset.st;document.querySelectorAll('[data-st]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));}));
document.querySelectorAll('[data-mv]').forEach(b=>b.addEventListener('click',()=>{const [k,sg]=b.dataset.mv.split(',');const d=S.step*(+sg);
  if(k==='hf'||k==='hb'){const i=k==='hf'?0:1,nv=S[k]+d;if(Math.abs(nv-S.hc[i])>35){say(`Bolt bound: the ${i?'back':'front'} hold-down bolts are hard against the side of their holes; the motor won't go further ${d>0?'toward you':'away'}. Open up the holes or move the pump.`);return;}}
  S[k]+=d;S.moves++;
  if(S.soft){const j=()=>Math.round((Math.random()*2-1)*S.soft*0.45);S.vb+=j();S.hb+=Math.round(j()/2);say('After tightening the hold-downs the readings moved more than the shim change: something is springing the frame. Check soft foot.');}
  else say(`${k[0]==='v'?(d>0?'Added':'Removed')+' '+Math.abs(d)+' mils of shim under the '+(k==='vf'?'front':'back')+' feet':'Moved the '+(k==='hf'?'front':'back')+' feet '+Math.abs(d)+' mils '+(d>0?'toward you':'away')}. Take a new set of readings.`);
  if(S.me==='dial'){S.rec={A:{},B:{},stale:false};setCk(0);record();}coDue=true;}));
$('bSoft').addEventListener('click',()=>{if(S.soft){say(`Soft foot found: the back-left foot rose ${S.soft} mils when its bolt was loosened. Shimmed it to match and re-torqued. Readings should now repeat; take a new set.`);S.soft=0;S.vb+=Math.round((Math.random()*2-1)*4);if(S.me==='dial'){S.rec={A:{},B:{},stale:false};setCk(0);record();}}else say('Soft foot check: all four feet rose less than 2 mils when loosened. Good.');});
$('bNew').addEventListener('click',newJob);
$('sag').addEventListener('change',()=>{});
// ---------- chart ----------
function dial(cx,cy,r,val,lab){let g=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="#F7F5EF" stroke="#2a2f35" stroke-width="2"/>`;
  for(let i=0;i<100;i+=2){const a=(i*3.6-90)*D,l=i%10?4:8;g+=`<line x1="${(cx+(r-2)*Math.cos(a)).toFixed(1)}" y1="${(cy+(r-2)*Math.sin(a)).toFixed(1)}" x2="${(cx+(r-2-l)*Math.cos(a)).toFixed(1)}" y2="${(cy+(r-2-l)*Math.sin(a)).toFixed(1)}" stroke="#2a2f35" stroke-width="${i%10?0.6:1.2}"/>`;if(i%20===0)g+=`<text x="${(cx+(r-17)*Math.cos(a)).toFixed(1)}" y="${(cy+(r-17)*Math.sin(a)+3).toFixed(1)}" text-anchor="middle" fill="#2a2f35" font-size="8">${i<=50?i:100-i}</text>`;}
  const a=(val*3.6-90)*D;g+=`<line x1="${cx}" y1="${cy}" x2="${(cx+(r-8)*Math.cos(a)).toFixed(1)}" y2="${(cy+(r-8)*Math.sin(a)).toFixed(1)}" stroke="#B4235A" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="3" fill="#2a2f35"/>`;
  g+=`<text x="${cx}" y="${cy+r+14}" text-anchor="middle">${lab}: ${val>0?'+':''}${val}</text>`;return g;}
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const o=computed();
  if(S.me==='dial'){const k=Math.round(S.thT)%360;g+=dial(58,62,46,reading('A',k),'A')+dial(170,62,46,reading('B',k),'B');
    const cols=[0,90,180,270],cn=['12','3','6','9'],x0=250;g+=`<text x="${x0}" y="22" font-weight="700">readings (mils)</text>`;cn.forEach((c,i)=>g+=`<text x="${x0+60+i*44}" y="40" text-anchor="middle" opacity=".7">${c}</text>`);
    ['A','B'].forEach((ind,j)=>{g+=`<text x="${x0}" y="${60+j*20}">${ind}</text>`;cols.forEach((c,i)=>{const v=S.rec[ind][c];g+=`<text x="${x0+60+i*44}" y="${60+j*20}" text-anchor="middle" font-weight="${Math.round(S.thT)%360===c?700:400}">${v==null?'—':(v>0?'+':'')+v}</text>`;});
      const R=S.rec[ind];if(cols.every(c=>R[c]!=null)){const ok=Math.abs(R[0]+R[180]-R[90]-R[270])<=2;g+=`<text x="${x0+60+4*44}" y="${60+j*20}" fill="${ok?'#2F9E5B':'#B4235A'}">${ok?'✓ valid':'✗ 12+6≠3+9'}</text>`;}});
    g+=`<text x="${x0}" y="108" opacity=".75">Sag correction ${$('sag').checked?'on (+6 at 6, +3 at 3 and 9)':'off'}</text>`;}
  else{g+=`<text x="20" y="30" font-weight="700">Laser: live values</text><text x="20" y="54">Vertical   ${o.v0.toFixed(1)} mils · ${o.va.toFixed(2)} mil/in</text><text x="20" y="72">Horizontal ${o.h0.toFixed(1)} mils · ${o.ha.toFixed(2)} mil/in</text><text x="20" y="96" opacity=".75">Feet (V): front ${o.vf.toFixed(0)}, back ${o.vb.toFixed(0)} · (H): front ${o.hf.toFixed(0)}, back ${o.hb.toFixed(0)}</text>`;}
  // graphical plot
  const x0=50,x1=520,y0=150,y1=278,XM0=-34,XM1=8,X=x=>x0+(x-XM0)/(XM1-XM0)*(x1-x0),YM=50,Y=v=>(y0+y1)/2-Math.max(-YM,Math.min(YM,v))/YM*(y1-y0)/2;
  g+=`<line x1="${x0}" y1="${Y(0)}" x2="${x1}" y2="${Y(0)}" stroke="currentColor" stroke-width="1.6"/><text x="${x1}" y="${Y(0)-4}" text-anchor="end">pump centreline</text>`;
  for(const [x,l] of [[XB,'back feet'],[XF,'front feet'],[XM,'B'],[0,'coupling'],[XP,'A']])g+=`<line x1="${X(x)}" y1="${y0}" x2="${X(x)}" y2="${y1}" stroke="currentColor" opacity="${l.length<2?0.2:0.35}" stroke-dasharray="${l.length<2?'2 2':''}"/><text x="${X(x)}" y="${y1+12}" text-anchor="middle" opacity=".75">${l}</text>`;
  for(const v of [-50,-25,25,50])g+=`<text x="${x0-4}" y="${Y(v)+3}" text-anchor="end" opacity=".6">${v}</text>`;
  g+=`<rect x="${X(-1)}" y="${Y(TOL[0])}" width="${X(1)-X(-1)}" height="${Y(-TOL[0])-Y(TOL[0])}" fill="#2F9E5B" opacity=".35"/>`;
  if(o.vOK)g+=`<line x1="${X(XM0)}" y1="${Y(o.v0+o.va*XM0)}" x2="${X(XM1)}" y2="${Y(o.v0+o.va*XM1)}" stroke="#3E86C9" stroke-width="2"/><circle cx="${X(XF)}" cy="${Y(o.vf)}" r="3.5" fill="#3E86C9"/><circle cx="${X(XB)}" cy="${Y(o.vb)}" r="3.5" fill="#3E86C9"/>`;
  if(o.hOK)g+=`<line x1="${X(XM0)}" y1="${Y(o.h0+o.ha*XM0)}" x2="${X(XM1)}" y2="${Y(o.h0+o.ha*XM1)}" stroke="#E08A2A" stroke-width="2" stroke-dasharray="5 3"/><circle cx="${X(XF)}" cy="${Y(o.hf)}" r="3.5" fill="#E08A2A"/><circle cx="${X(XB)}" cy="${Y(o.hb)}" r="3.5" fill="#E08A2A"/>`;
  g+=`<text x="${x0}" y="${y0-4}" fill="#3E86C9">— motor vertical (+ high)</text><text x="${x0+190}" y="${y0-4}" fill="#E08A2A">- - motor horizontal (+ toward you)</text><text x="${x0-4}" y="${y0+6}" text-anchor="end" opacity=".6">mils</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const th=S.th;
  g+=part(11,box(-36*G,24*G,-9*G,9*G,-7.5*G,-6*G,['#D6DCE1','#B9C1C9','#C8D0D7']));
  // pump
  g+=part(1,box(4*G,20*G,-4*G,4*G,-6*G,-5*G,['#B9C1C9','#8E99A4','#A3ADB7'])+cyl(4,14,2.6,null,PMP,'#B9C1C9')+cyl(14,20,6.5,null,'#8E99A4','#A3ADB7')+cyl(20,21,2.5,null,'#6E7F90'));
  // pump hub and shaft
  g+=part(3,cyl(0.5,1,0.9,null,SHF)+cyl(1,4.5,1.8,null,'#8E99A4','#B9C1C9'));
  // motor feet + shims (behind)
  for(const xf of [XB,XF]){let feet='';for(const yf of [-3.5,3.5]){const sh=0.6+V(xf)*EX;feet+=box3(xf-1.4,xf+1.4,yf-1.2,yf+1.2,-6,-6+sh,['#E2C25A','#B08D1C','#C9A227'])+box3(xf-1.4,xf+1.4,yf-1.2,yf+1.2,-6+sh,-5.2+sh,['#6E9BC9','#3D6A99','#4E7DB0'],p=>[p[0],p[1]+H(xf)*EX,p[2]]);}
  g+=part(xf===XF?7:8,feet);}
  // jack bolts
  let jb='';for(const xf of [XB,XF]){const yb=6.4;jb+=box3(xf-0.6,xf+0.6,5.6,6.8,-6,-4.4,['#8E99A4','#5B6670','#6E7F90'])+`<path d="${path3([[xf,5.6,-5.1],[xf,4.7+H(xf)*EX,-5.1]])}" stroke="#3A3F45" stroke-width="1.2"/>`;}
  g+=part(9,jb);
  // motor body
  g+=part(2,box3(-31,-9,-4.6,4.6,-5.6,-3,['#6E9BC9','#3D6A99','#4E7DB0'],Tm)+cyl(-32,-8,4.6,Tm,MOT,'#6E9BC9')+cyl(-8,-6.5,1.6,Tm,'#3D6A99'));
  g+=part(10,[XB,XF].map(xf=>{const q=[xf,3.5,0];return box3(xf-0.35,xf+0.35,3.15,3.85,-5.6+V(xf)*EX,-3.4+V(xf)*EX,['#5B6670','#3A3F45','#4A525A'],p=>[p[0],p[1]+H(xf)*EX,p[2]]);}).join(''));
  g+=part(3,cyl(-6.5,-4.5,0.9,Tm,SHF)+cyl(-4.5,-0.5,1.8,Tm,'#8E99A4','#B9C1C9'));
  // brackets and indicators / laser
  if(S.me==='dial'){
    const a1=Tm(pt(-2.5,1.8,th)),a2=Tm(pt(-2.5,3.4,th)),a3=Tm(pt(XP-0.6,3.4,th)),a4=pt(XP-0.6,1.8,th);
    g+=part(6,`<path d="${path3([a1,a2,a3])}" fill="none" stroke="${BRK}" stroke-width="2.2" stroke-linejoin="round"/>`);
    g+=part(4,`<path d="${path3([a3,a4])}" stroke="#2a2f35" stroke-width="0.8"/>`+polyS(arc(a=>{const c=a3;return [c[0]+0.9*Math.cos(a),c[1],c[2]+0.9*Math.sin(a)];},0,360,16),`fill="#F7F5EF" stroke="${BRK}" stroke-width="1"`));
    const b1=pt(2.5,1.8,th),b2=pt(2.5,4.2,th),b3=pt(XM+0.6,4.2,th),b4=Tm(pt(XM+0.6,1.8,th));
    g+=part(6,`<path d="${path3([b1,b2,b3])}" fill="none" stroke="#24804A" stroke-width="2.2" stroke-linejoin="round"/>`);
    g+=part(5,`<path d="${path3([b3,b4])}" stroke="#2a2f35" stroke-width="0.8"/>`+polyS(arc(a=>{const c=b3;return [c[0]+0.9*Math.cos(a),c[1],c[2]+0.9*Math.sin(a)];},0,360,16),`fill="#F7F5EF" stroke="#24804A" stroke-width="1"`));}
  else{const e=Tm(pt(-2.5,3.2,th)),d=pt(2.5,3.2,th);
    g+=part(6,`<path d="${path3([Tm(pt(-2.5,1.8,th)),e])}" stroke="${BRK}" stroke-width="2"/><path d="${path3([pt(2.5,1.8,th),d])}" stroke="${BRK}" stroke-width="2"/>`);
    g+=part(4,box3(e[0]-0.6,e[0]+0.6,e[1]-0.6,e[1]+0.6,e[2]-0.6,e[2]+0.6,['#E87A62','#B4235A','#C8566F']));
    g+=part(5,box3(d[0]-0.6,d[0]+0.6,d[1]-0.6,d[1]+0.6,d[2]-0.6,d[2]+0.6,['#6E9BC9','#3D6A99','#4E7DB0']));
    g+=`<path d="${path3([[e[0]+0.6,e[1],e[2]],[d[0]-0.6,e[1]+(H(0)*0.02),e[2]+V(0)*0.02]])}" stroke="#E0533A" stroke-width="0.8"/>`;}
  g+=tYp(-20,0.1,8.2,'misalignment ×100',1.5,'currentColor');
  $('dyn').innerHTML=g;}
function xfPart(){return 7;}
function ui(){const o=computed();const f=(v,d)=>v==null?'—':(v>0?'+':'')+v.toFixed(d);
  $('roV').textContent=o.vOK?`${f(o.v0,1)} · ${f(o.va,2)}`:'take 12 and 6';$('roH').textContent=o.hOK?`${f(o.h0,1)} · ${f(o.ha,2)}`:'take 3 and 9';
  const sh=v=>v==null?'—':(v<=0?'add ':'remove ')+Math.abs(Math.round(v));
  $('roS').textContent=o.vOK?`${sh(o.vf)} · ${sh(o.vb)}`:'—';
  const mv=v=>v==null?'—':Math.abs(Math.round(v))+(v>0?' away':v<0?' toward':'');
  $('roM').textContent=o.hOK?`${mv(o.hf)} · ${mv(o.hb)}`:'—';
  const n=[];let cls='ok';
  if(S.msg&&S.t-S.msgT<6)n.push(S.msg);
  const tv=Math.abs(V(0))<=TOL[0]&&Math.abs((V(XP)-V(XM))/8)<=TOL[1],thz=Math.abs(H(0))<=TOL[0]&&Math.abs((H(XP)-H(XM))/8)<=TOL[1];
  if(S.me==='dial'){if(!(o.vOK&&o.hOK))n.push('Turn both shafts to 3, 6 and 9 o\'clock to complete the set of readings.');
    if(!$('sag').checked&&o.vOK){cls='warn';n.push('Sag correction off: the 6 o\'clock readings are 6 mils low, so the calculated vertical position is wrong by 3 mils at each plane. Your shim changes will be off.');}}
  if(o.vOK&&o.hOK){const inV=Math.abs(o.v0)<=TOL[0]&&Math.abs(o.va)<=TOL[1],inH=Math.abs(o.h0)<=TOL[0]&&Math.abs(o.ha)<=TOL[1];
    if(inV&&inH&&tv&&thz&&!S.soft){n.push(`In tolerance (3 mils, 0.5 mil/in at 1800 rpm) after ${S.moves} move${S.moves===1?'':'s'}. Torque the hold-downs, take a final set and record it.`);}
    else if(inV&&inH&&(!tv||!thz)){cls='warn';n.push('The readings say it\'s in tolerance but the true position isn\'t: check the sag correction and for soft foot.');}
    else{if(!inV)n.push(`Vertical: ${o.vf<=0?'add':'remove'} ${Math.abs(Math.round(o.vf))} mils at the front feet and ${o.vb<=0?'add':'remove'} ${Math.abs(Math.round(o.vb))} at the back. Do vertical first.`);
      else if(!inH)n.push(`Horizontal: move the front feet ${Math.abs(Math.round(o.hf))} mils ${o.hf>0?'away':'toward you'} and the back feet ${Math.abs(Math.round(o.hb))} mils ${o.hb>0?'away':'toward you'}.`);}}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
let last=performance.now(),uiT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;S.t+=dt;
  let d=((S.thT-S.th)%360+540)%360-180;S.th+=RM?d:d*Math.min(1,dt*6);
  draw();if(coDue){coDue=false;callouts();}
  if(ts-chT>150){chT=ts;chart();}if(ts-uiT>250){uiT=ts;ui();}requestAnimationFrame(frame);}
legend();newJob();
requestAnimationFrame(frame);
select(1,false);
})();
