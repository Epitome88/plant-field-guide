const G=2.3,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r)=>hull(arc(a=>[x0,-r*Math.sin(a),r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),r*Math.cos(a)],0,180,22)));
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const HUB='#A3ADB7',SPI='#E0B43A',GRS='#E8C860',DSC='#C8D0D7',GRD='#F2A33A',MOT='#4E7DB0',SHF='#7E8893';
// pump-side transform (exaggerated misalignment)
let TR={dz:0,a:0};
const Tp=p=>{const [x,y,z]=p,c=Math.cos(TR.a),s=Math.sin(TR.a);return [x*c-z*s,y,x*s+z*c+TR.dz];};
const mode=(m,xa,xb)=>p=>{if(m==='m')return p;if(m==='p')return Tp(p);const t=Math.max(0,Math.min(1,(p[0]-xa)/(xb-xa))),q=Tp(p);return p.map((v,i)=>v+(q[i]-v)*t);};
const sub=(pts,n)=>{const o=[];for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];for(let k=0;k<n;k++){const t=k/n;o.push(a.map((v,j)=>v+(b[j]-v)*t));}}return o;};
const R=(x0,x1,z0,z1,m,at,xa,xb)=>{const f=mode(m,xa,xb);return polyS(sub([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],m==='b'?6:1).map(f),at);};
const Rm=(x0,x1,z0,z1,m,at,xa,xb)=>R(x0,x1,z0,z1,m,at,xa,xb)+R(x0,x1,-z1,-z0,m,at,xa,xb);
const HT=`fill="url(#hatch)" opacity=".35"`;
const Rh=(x0,x1,z0,z1,m,col,xa,xb)=>R(x0,x1,z0,z1,m,`fill="${col}" ${ES}`,xa,xb)+R(x0,x1,z0,z1,m,HT,xa,xb);
const Rhm=(x0,x1,z0,z1,m,col,xa,xb)=>Rh(x0,x1,z0,z1,m,col,xa,xb)+Rh(x0,x1,-z1,-z0,m,col,xa,xb);
const shell=(x0,x1,r,m,at)=>polyS(xH(x0,x1,r).map(mode(m)),at);
const ln=(pts,m,at,xa,xb)=>`<path d="${path3(pts.map(mode(m,xa,xb)))}" ${at}/>`;

const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-33,-12,-13],[29,-12,-13],[29,8,-13],[-33,8,-13]],`fill="currentColor" opacity=".04"`);
st+=`<g id="dyn"></g><g id="co"></g>`;svg.innerHTML=st;

const S={run:false,ty:'jaw',n:1800,rpm:0,prpm:0,th:0,thp:0,w:0,e:1,T:80,broken:false,t:0,offR:0,angR:0,F:0,v2:0,v:0};
const cfg=()=>({off:+$('off').value,ang:+$('ang').value,tq:+$('tq').value,hot:$('hot').checked,worn:$('worn').checked,dry:$('dry').checked&&S.ty==='gear',key:$('key').checked});
const EL={jaw:'Elastomer spider',gear:'Gear teeth and sleeves',disc:'Disc packs'};
const PARTS=[
{n:1,name:'Motor hub',c:HUB,a:()=>S.ty==='disc'?[-9,0,4.5]:[-6,0,5.5],does:'Keyed to the motor shaft; carries half the coupling.',fails:'Loose on the shaft: the key wallows out its keyway.',tip:'Heat interference-fit hubs to about 250 °F; slide on, don\'t hammer.',spec:'2 in bore, standard keyway.'},
{n:2,name:'Pump hub',c:HUB,a:()=>Tp(S.ty==='disc'?[9,0,4.5]:[6,0,5.5]),does:'Keyed to the pump shaft.',fails:'Fretting and cracking at the keyway.',tip:'Set the hub flush with the shaft end unless the drawing says otherwise.',spec:'—'},
{n:3,name:()=>EL[S.ty],c:()=>S.ty==='jaw'?SPI:S.ty==='gear'?HUB:DSC,a:()=>S.ty==='jaw'?mode('b',-1.5,1.5)([-1.25,0,-4.3]):S.ty==='gear'?[-2.2,0,4.6]:mode('b',-5.5,5.5)([-5.2,0,7]),
 does:()=>({jaw:'Rubber or urethane spider squeezed between the jaws: it passes torque, soaks up shock and lets the shafts be slightly out of line.',gear:'Crowned hub teeth slide inside the sleeve teeth to take up misalignment, lubricated by grease.',disc:'Stacks of thin stainless steel discs bolted alternately to the hub and spacer; they bend to take up misalignment with no sliding and no lubrication.'})[S.ty],
 fails:()=>({jaw:'Hardens, cracks and turns to dust from misalignment, heat, overload or oil.',gear:'Dry or misaligned teeth wear fast, then lock up and pass big bending loads to the bearings.',disc:'Cracks from fatigue when the angle per pack is too great; then the coupling stops driving.'})[S.ty],
 tip:()=>({jaw:'Look for rubber dust under the coupling on every round.',gear:'Grease every 6–12 months; keep the seals in good shape.',disc:'Check the packs for buckled or cracked laminations.'})[S.ty],
 spec:()=>({jaw:'Shore 92A urethane: about 1° and 0.015 in.',gear:'About 1.5° per mesh.',disc:'About 0.5° per pack at most. This model starts cracking discs above about 0.25°.'})[S.ty]},
{n:4,name:()=>({jaw:'Jaws',gear:'Sleeve flanges and bolts',disc:'Spacer'})[S.ty],c:HUB,a:()=>S.ty==='jaw'?[-0.3,0,4.6]:S.ty==='gear'?[-0.9,0,8.6]:mode('b',-5.5,5.5)([0,0,3.8]),
 does:()=>({jaw:'Interlocking jaws on each hub push on the spider legs.',gear:'Join the two sleeves at the centre.',disc:'Tube between the disc packs; lets you take out the pump\'s rotating assembly without moving the motor.'})[S.ty],
 fails:()=>({jaw:'Metal-to-metal contact if the spider fails: noisy, but still drives.',gear:'Loose bolts let the sleeves shift and leak grease.',disc:'Wrong length: the discs are pre-bent.'})[S.ty],tip:'Torque bolts to the manufacturer\'s figure.',spec:()=>S.ty==='disc'?'7.8 in between packs.':'—'},
{n:5,name:()=>({jaw:'Set screws',gear:'Grease and end seals',disc:'Fitted bolts'})[S.ty],c:()=>S.ty==='gear'?GRS:'#5B6670',a:()=>S.ty==='jaw'?[-5,0,6]:S.ty==='gear'?[-5.8,0,-4.7]:[-5.2,0,-6.5],
 does:()=>({jaw:'Lock the hub over the key.',gear:'Grease fills the tooth mesh; O-ring or lip seals keep it in.',disc:'Precision bolts that drive through the discs.'})[S.ty],fails:()=>({jaw:'Back out: hub slides.',gear:'Grease thrown out or dried: teeth wear.',disc:'Loose or wrong grade: fretting, cracked discs.'})[S.ty],tip:()=>S.ty==='jaw'?'Use thread locker; one screw over the key, one at 90°.':'—',spec:'—'},
{n:6,name:'Keys',c:'#3A3F45',a:()=>[-5.5,0,1.8],does:'Transmit torque from shaft to hub.',fails:'Loose key knocks at start and reversal and wears the keyway.',tip:'A key should be a snug side fit with a little top clearance.',spec:'1/2 in square.'},
{n:7,name:'Motor shaft',c:SHF,a:()=>[-12,0,1.8],does:'Driving shaft.',fails:'—',tip:'Check runout with an indicator before blaming the coupling.',spec:'—'},
{n:8,name:'Pump shaft',c:SHF,a:()=>Tp([S.ty==='disc'?12:10.5,0,-1.8]),does:'Driven shaft.',fails:'Bending fatigue from misalignment loads.',tip:'—',spec:'—'},
{n:9,name:'Motor',c:MOT,a:()=>[-23,-3,6],does:'Driver; the motor is usually the machine that gets moved during alignment.',fails:'—',tip:'Set it on its magnetic centre before setting the shaft-end gap.',spec:'25 hp.'},
{n:10,name:'Pump bearing frame',c:'#A3ADB7',a:()=>Tp([21,0,5.5]),does:'Holds the pump shaft; its bearings feel every pound of coupling force.',fails:'Bearings and seal fail early when misaligned.',tip:'Pipe strain can pull the pump out of line: check with the pipes unbolted.',spec:'—'},
{n:11,name:'Coupling guard',c:GRD,a:()=>[-8,-8.7,5],does:'Keeps hands and clothing away from the spinning coupling.',fails:'Missing or open guards are a leading cause of amputations.',tip:'Never run without it; lock out before removing it.',spec:'OSHA 1910.219.'},
{n:12,name:'Shims and jack bolts',c:'#C9A227',a:()=>[-27.5,-2.5,-10.4],does:'Stainless shims under the motor feet set its height; jack bolts push it sideways.',fails:'Too many shims, dirty or bent shims cause soft foot.',tip:'Use no more than 3–4 shims per foot.',spec:'—'},
{n:13,name:'Base',c:'#A3ADB7',a:()=>[4,-6,-11.4],does:'Common baseplate for motor and pump.',fails:'Not grouted solid: it twists and the alignment wanders.',tip:'—',spec:'—'}];
const leg=$('legend');const tx=v=>typeof v==='function'?v():v;const nm=p=>tx(p.name);let sel=1;
function legend(){leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${tx(p.c)};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');}
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-88,R:88};let co='';const top=-59,bot=63;
  const all=PARTS.map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+16,top);prev=o.y;});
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
const fresh=()=>{S.e=$('worn').checked?(S.ty==='disc'?0.3:0.25):1;S.broken=false;S.T=80;};
document.querySelectorAll('[data-ty]').forEach(b=>b.addEventListener('click',()=>{S.ty=b.dataset.ty;document.querySelectorAll('[data-ty]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));document.querySelector('.g-gear').hidden=S.ty!=='gear';$('roEl').textContent=S.ty==='jaw'?'Spider condition · temp':S.ty==='gear'?'Teeth condition · temp':'Disc packs · angle per pack';fresh();legend();coDue=true;showDetail();btns();}));
document.querySelectorAll('[data-n]').forEach(b=>b.addEventListener('click',()=>{S.n=+b.dataset.n;document.querySelectorAll('[data-n]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));}));
['off','ang'].forEach(id=>$(id).addEventListener('input',()=>{coDue=true;}));
$('worn').addEventListener('change',fresh);
function btns(){$('bRun').textContent=(S.e<=0||S.broken)?'Replace element and start':S.run?'Stop motor':'Start motor';}
$('bRun').addEventListener('click',()=>{if(S.e<=0||S.broken){if($('worn').checked)$('worn').checked=false;fresh();S.run=true;}else S.run=!S.run;btns();});
// ---------- model ----------
const KS={jaw:[6,25],gear:[10,40],disc:[20,60]};const r0=v=>(Math.round(v)||0);
function step(dt,c){S.t+=dt;const run=S.run;
  S.rpm+=Math.max(-dt*2400,Math.min(dt*2400,(run?S.n:0)-S.rpm));
  const driven=!(S.ty==='disc'&&S.broken);S.prpm=driven?S.rpm:Math.max(0,S.prpm-dt*900);if(driven)S.prpm=S.rpm;
  S.w+=((run?1:0)-S.w)*Math.min(1,dt*0.18);
  S.offR=c.off+(c.hot?10*S.w:0);S.angR=c.ang+(c.hot?0.25*S.w:0);
  const oa={1200:4,1800:3,3600:1.5}[S.n],aa={1200:0.8,1800:0.5,3600:0.3}[S.n];S.oa=oa;S.aa=aa;S.sev=Math.max(Math.abs(S.offR)/oa,Math.abs(S.angR)/aa);
  const nr=S.rpm/1800,tqf=c.tq/75,ty=S.ty;let [kO,kA]=KS[ty];
  if(ty==='gear'){const f=(c.dry?4:1)*(S.e<0.2?3:1);kO*=f;kA*=f;kO*=0.6+0.5*tqf;kA*=0.6+0.5*tqf;}
  if(ty==='jaw'&&S.e<=0){kO*=4;kA*=4;}
  S.F=S.rpm>5?kO*Math.abs(S.offR)+kA*Math.abs(S.angR):0;S.life=Math.pow(400/(400+S.F),3);
  S.ap=Math.abs(S.angR)/2+Math.abs(S.offR)/7.8;
  // wear / fatigue
  if(S.rpm>5&&!S.broken){let r=0;
    if(ty==='jaw')r=0.0025*S.sev*S.sev*Math.pow(tqf,1.5)*nr+(c.tq>110?0.01*(c.tq-110)/20:0)+(S.T>180?0.01:0);
    if(ty==='gear')r=0.0012*(1+S.sev*S.sev)*tqf*(c.dry?10:0.15)*nr;
    if(ty==='disc')r=(S.ap>4.5?0.02*Math.pow(S.ap/4.5,6):0)+(c.tq>115?0.03:0);
    S.e=Math.max(0,S.e-r*dt);
    if(S.e<=0){if(ty==='disc'){S.broken=true;}btns();}}
  let Tt=82;if(S.rpm>5){if(ty==='jaw')Tt+=12+28*S.sev*tqf*(S.e<=0?0:1)+(c.tq>110?40:0);if(ty==='gear')Tt+=8+(10+12*S.sev)*(c.dry?5:1)*tqf;if(ty==='disc')Tt+=4;}
  S.T+=(Tt-S.T)*Math.min(1,dt*0.4);
  const stf=ty==='disc'?1.2:ty==='gear'?(c.dry?1.7:1):0.8;
  S.v1=(0.05+(c.key?0.22:0)+(ty==='jaw'&&S.e<=0?0.3:0))*nr*(driven?1:0.5);S.v2=Math.min(0.9,(0.02+0.06*S.sev*stf))*nr*(driven?1:0.2);S.v=Math.hypot(S.v1,S.v2,ty==='jaw'&&S.e<=0?0.2*nr:0);
  if(!RM){S.th+=S.rpm/60*2*Math.PI*dt*0.05;S.thp+=S.prpm/60*2*Math.PI*dt*0.05;}
  const E1=0.13,E2=0.03;const tgt={dz:S.offR*E1,a:S.angR*E2};TR.dz+=(tgt.dz-TR.dz)*Math.min(1,dt*8);TR.a+=(tgt.a-TR.a)*Math.min(1,dt*8);}
// ---------- chart ----------
function chart(c){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=56,x1=440,y0=14,y1=226,OM=30,AM=3,X=o=>x0+(Math.max(-OM,Math.min(OM,o))+OM)/(2*OM)*(x1-x0),Y=a=>y1-(Math.max(-AM,Math.min(AM,a))+AM)/(2*AM)*(y1-y0);
  const oa={1200:4,1800:3,3600:1.5}[S.n],aa={1200:0.8,1800:0.5,3600:0.3}[S.n];
  g+=`<rect x="${X(-oa)}" y="${Y(aa)}" width="${X(oa)-X(-oa)}" height="${Y(-aa)-Y(aa)}" fill="#C9A227" opacity=".18"/><rect x="${X(-oa/2)}" y="${Y(aa/2)}" width="${X(oa/2)-X(-oa/2)}" height="${Y(-aa/2)-Y(aa/2)}" fill="#2F9E5B" opacity=".28"/>`;
  for(let o=-30;o<=30;o+=10)g+=`<line x1="${X(o)}" y1="${y0}" x2="${X(o)}" y2="${y1}" stroke="currentColor" opacity="${o?0.07:0.25}"/><text x="${X(o)}" y="${y1+12}" text-anchor="middle">${o}</text>`;
  for(let a=-3;a<=3;a+=1)g+=`<line x1="${x0}" y1="${Y(a)}" x2="${x1}" y2="${Y(a)}" stroke="currentColor" opacity="${a?0.07:0.25}"/><text x="${x0-4}" y="${Y(a)+3}" text-anchor="end">${a}</text>`;
  g+=`<text x="${(x0+x1)/2}" y="${y1+26}" text-anchor="middle" opacity=".7">offset, mils (pump high +)</text><text x="${x0-4}" y="${y0-4}" text-anchor="end">mil/in</text>`;
  g+=`<circle cx="${X(c.off)}" cy="${Y(c.ang)}" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  if(Math.abs(S.offR-c.off)>0.3||Math.abs(S.angR-c.ang)>0.02)g+=`<line x1="${X(c.off)}" y1="${Y(c.ang)}" x2="${X(S.offR)}" y2="${Y(S.angR)}" stroke="#E0533A" stroke-dasharray="3 2"/>`;
  g+=`<circle cx="${X(S.offR)}" cy="${Y(S.angR)}" r="5.5" fill="${S.sev>1?'#E0533A':S.sev>0.5?'#C9A227':'#2F9E5B'}" stroke="#fff" stroke-width="1.5"/>`;
  const lx=x1+10;g+=`<rect x="${lx}" y="20" width="10" height="10" fill="#2F9E5B" opacity=".5"/><text x="${lx+14}" y="29">excellent</text><rect x="${lx}" y="38" width="10" height="10" fill="#C9A227" opacity=".4"/><text x="${lx+14}" y="47">acceptable</text>`;
  g+=`<circle cx="${lx+5}" cy="62" r="4" fill="none" stroke="currentColor" stroke-width="1.4"/><text x="${lx+14}" y="65">set cold</text><circle cx="${lx+5}" cy="78" r="4" fill="#E0533A"/><text x="${lx+14}" y="81">running</text>`;
  g+=`<text x="${lx}" y="104" opacity=".8">at ${S.n} rpm:</text><text x="${lx}" y="117" opacity=".8">±${oa.toFixed(1)} mils</text><text x="${lx}" y="130" opacity=".8">±${aa.toFixed(2)} mil/in</text>`;
  const rt={jaw:'±15 mils, ±17 mil/in',gear:'±20 mils, ±26 mil/in',disc:'±70 mils, ±17 mil/in'}[S.ty];
  g+=`<text x="${lx}" y="156" fill="#B4235A">coupling rating</text><text x="${lx}" y="169" fill="#B4235A">${rt.split(', ')[0]}</text><text x="${lx}" y="182" fill="#B4235A">${rt.split(', ')[1]}</text><text x="${lx}" y="195" fill="#B4235A" opacity=".8">(off chart)</text>`;
  $('chart').innerHTML=g+'</g>';}
let last=performance.now(),uiT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<4;k++)step(dt/4,c);draw(c);if(coDue){coDue=false;callouts();}
  if(ts-chT>200){chT=ts;chart(c);}if(ts-uiT>250){uiT=ts;ui(c);}requestAnimationFrame(frame);}
// ---------- drawing ----------
function marks(x0,x1,r,th,m){let s='';for(let k=0;k<3;k++){const a=th+k*2.09;if(Math.sin(a)<0.2)continue;const z=r*Math.cos(a);s+=ln([[x0,0,z],[x1,0,z]],m,`stroke="#DCE1E5" stroke-width=".5"`);}return s;}
function draw(c){const ty=S.ty;let g='';const hotC=b=>S.T>140?lerpC(b,'#FF6A3A',(S.T-140)/120):b;
  const bse=ty==='jaw'?1.5:ty==='gear'?0.6:5.5;
  // base, motor (back), shims
  g+=part(13,boxS(-31,27,-8,5,-13,-11.4,['#C8D0D7','#A3ADB7','#B9C1C9'])+boxS(14,24,-5,0,-11.4,-6.4,['#C8D0D7','#A3ADB7','#B9C1C9']));
  g+=part(12,boxS(-28,-25,-5,1,-11.4,-10.4,['#E2C25A','#B08D1C','#C9A227'])+boxS(-20,-17,-6,1,-11.4,-10.4,['#E2C25A','#B08D1C','#C9A227'])+boxS(-30,-29,1,2.4,-11.4,-9.6,['#8E99A4','#5B6670','#6E7F90']));
  g+=part(9,boxS(-28,-17,-5,1,-10.4,-6,['#6E9BC9','#3D6A99','#4E7DB0'])+boxS(-29,-16,-6,0,-6,6,['#6E9BC9','#3D6A99','#4E7DB0'])+boxS(-16,-14,-5,0,-5,5,['#8FB3D9','#4E7DB0','#5D8BBB'])+tYp(-23,0.1,0,S.rpm>5?Math.round(S.rpm)+' rpm':'OFF',2,'#fff'));
  // guard back half
  g+=part(11,polyS(xH(-13,13,10.5),`fill="${GRD}" opacity=".22" stroke="#C47A16" stroke-width=".5"`));
  // pump frame back
  g+=part(10,shell(13,26,5.5,'p',`fill="${C.steel}" ${ES}`));
  // shafts
  const mEnd=ty==='disc'?-5.5:ty==='gear'?-0.6:-1.2,pSt=-mEnd;
  g+=part(7,shell(-14,mEnd,2,'m',`fill="${SHF}" ${ES}`)+Rh(-14,mEnd,-2,2,'m','#9AA4AE')+marks(-14,mEnd,1.9,S.th,'m'));
  g+=part(8,shell(pSt,26,2,'p',`fill="${SHF}" ${ES}`)+Rh(pSt,26,-2,2,'p','#9AA4AE')+marks(pSt,26,1.9,S.thp,'p'));
  // keys
  const hb=ty==='disc'?[-11,-6.5]:ty==='gear'?[-8,-0.6]:[-9,-1.5];
  g+=part(6,R(hb[0]+0.5,hb[1]-0.5,1.5,2.4,'m',`fill="#3A3F45"`)+R(-hb[1]+0.5,-hb[0]-0.5,1.5,2.4,'p',`fill="#3A3F45"`)+(c.key?tYp(hb[0]+1,0.1,-3.4,'LOOSE KEY',1.4,'#B4235A','start'):''));
  if(ty==='jaw'){const sc2=S.e<=0?'#5A3B2A':hotC(lerpC(SPI,'#8B6B3E',1-S.e));
    g+=part(1,shell(-9,-1.5,5.5,'m',`fill="${C.steel}" ${ES}`)+Rhm(-9,-1.5,2,5.5,'m',HUB));
    g+=part(2,shell(1.5,9,5.5,'p',`fill="${C.steel}" ${ES}`)+Rhm(1.5,9,2,5.5,'p',HUB));
    const gap=S.e<=0?0:0.5;
    g+=part(4,Rh(-1.5,1.5-gap,3,5.5,'m',HUB)+Rh(-1.5+gap,1.5,-5.5,-3,'p',HUB));
    if(S.e>0)g+=part(3,R(1.5-gap,1.5,3,5.5,'b',`fill="${sc2}" ${ES}`,-1.5,1.5)+R(-1.5,-1.5+gap,-5.5,-3,'b',`fill="${sc2}" ${ES}`,-1.5,1.5)+Rm(-1.5,1.5,2.2,3,'b',`fill="${sc2}" ${ES}`,-1.5,1.5));
    else g+=part(3,polyS([[1.4,0,5.6],[2,0,6.4],[1.1,0,6.8]],`fill="#E0533A"`)+tYp(-2,0.1,8,'SPIDER GONE: METAL ON METAL',1.5,'#B4235A'));
    g+=part(5,R(-5.4,-4.6,5.5,6.4,'m',`fill="#5B6670" ${ES}`));}
  if(ty==='gear'){const gc=c.dry?'#D9D4C6':lerpC(GRS,'#6B4E22',1-S.e);
    g+=part(1,shell(-8,-0.6,4.3,'m',`fill="${C.steel}" ${ES}`)+Rhm(-8,-0.6,2,4.3,'m',HUB));
    g+=part(2,shell(0.6,8,4.3,'p',`fill="${C.steel}" ${ES}`)+Rhm(0.6,8,2,4.3,'p',HUB));
    g+=part(5,Rm(-7.4,-0.3,4.3,5.0,'m',`fill="${gc}"`)+Rm(0.3,7.4,4.3,5.0,'p',`fill="${gc}"`)+Rm(-0.6,0.6,2.2,6.6,'b',`fill="${gc}"`,-0.6,0.6)+Rm(-8,-7.4,4.3,5,'m',`fill="#2A2D30" ${ES}`)+Rm(7.4,8,4.3,5,'p',`fill="#2A2D30" ${ES}`));
    let teeth='';const wt=1-S.e;for(const [m,a,b] of [['m',-4,-0.6],['p',0.6,4]]){teeth+=Rhm(a,b,4.3,4.9-0.25*wt,m,'#8E99A4');for(let x=a+0.35;x<b;x+=0.7)teeth+=ln([[x,0,4.3],[x,0,4.9]],m,`stroke="#4A525A" stroke-width=".35"`)+ln([[x,0,-4.3],[x,0,-4.9]],m,`stroke="#4A525A" stroke-width=".35"`);}
    g+=part(3,teeth+shell(-8,-0.15,6.6,'m',`fill="${C.steelL}" ${ES}`)+shell(0.15,8,6.6,'p',`fill="${C.steelL}" ${ES}`)+Rhm(-8,-0.15,5.0,6.6,'m',HUB)+Rhm(0.15,8,5.0,6.6,'p',HUB));
    g+=part(4,Rhm(-1.6,-0.15,6.6,9,'m',HUB)+Rhm(0.15,1.6,6.6,9,'p',HUB)+Rm(-1.6,1.6,7.5,8.1,'b',`fill="#5B6670" ${ES}`,-1.6,1.6));
    if(c.dry&&S.rpm>5&&S.T>150)g+=tYp(0,0.1,10.6,'DRY TEETH',1.5,'#B4235A');}
  if(ty==='disc'){const B=(x0,x1,z0,z1,col)=>Rhm(x0,x1,z0,z1,'b',col,-5.5,5.5);
    g+=part(1,shell(-11,-6.5,4.5,'m',`fill="${C.steel}" ${ES}`)+shell(-6.5,-5.5,7.5,'m',`fill="${C.steelL}" ${ES}`)+Rhm(-11,-6.5,2,4.5,'m',HUB)+Rhm(-6.5,-5.5,2,7.5,'m',HUB));
    g+=part(2,shell(6.5,11,4.5,'p',`fill="${C.steel}" ${ES}`)+shell(5.5,6.5,7.5,'p',`fill="${C.steelL}" ${ES}`)+Rhm(6.5,11,2,4.5,'p',HUB)+Rhm(5.5,6.5,2,7.5,'p',HUB));
    g+=part(4,polyS(xH(-3.9,3.9,3.8).map(mode('b',-5.5,5.5)),`fill="${C.steelL}" ${ES}`)+B(-4.9,-3.9,3,7.5,HUB)+B(3.9,4.9,3,7.5,HUB)+B(-3.9,3.9,2.8,3.8,DSC));
    const dc=S.broken?'#B4235A':lerpC(DSC,'#8E99A4',1-S.e);let dk='';
    for(const [a,b] of [[-5.5,-4.9],[4.9,5.5]]){dk+=B(a,b,3,7.5,dc);for(let x=a+0.15;x<b;x+=0.15)dk+=ln([[x,0,3],[x,0,7.5]],'b',`stroke="#5B6670" stroke-width=".25"`,-5.5,5.5)+ln([[x,0,-3],[x,0,-7.5]],'b',`stroke="#5B6670" stroke-width=".25"`,-5.5,5.5);}
    if(S.broken)dk+=ln([[-5.4,0,5],[-5.0,0,5.6],[-5.3,0,6.2]],'b',`stroke="#fff" stroke-width=".6" fill="none"`,-5.5,5.5)+tYp(0,0.1,10.4,'DISC PACK BROKEN: NO DRIVE',1.5,'#B4235A');
    g+=part(3,dk);
    g+=part(5,Rh(-6.5,-3.9,6.2,6.8,'b','#5B6670',-5.5,5.5)+Rh(3.9,6.5,-6.8,-6.2,'b','#5B6670',-5.5,5.5)+Rh(-6.5,-3.9,-6.8,-6.2,'b','#5B6670',-5.5,5.5)+Rh(3.9,6.5,6.2,6.8,'b','#5B6670',-5.5,5.5));}
  // pump frame section
  g+=part(10,Rhm(13,26,4.4,5.5,'p',HUB)+Rhm(13,14.4,2.2,4.4,'p',HUB)+Rm(15,18,2,2.4,'p',`fill="#C8D0D7" ${ES}`)+Rm(15,18,3.6,4.4,'p',`fill="#C8D0D7" ${ES}`)+polyS([[16.5,0,3],[16.5,0,-3]].map(Tp).map(p=>p),`fill="none"`)+(()=>{let s='';for(const z of [3,-3]){const q=Tp([16.5,0,z]);s+=polyS(arc(a=>[q[0]+0.55*Math.cos(a),0,q[2]+0.55*Math.sin(a)],0,360,12),`fill="#5B6670"`);}return s;})());
  const fl=S.F;if(fl>40&&S.rpm>5){const q=Tp([16.5,0,5.5]);const L=Math.min(8,fl/60);const dir=S.offR>=0?1:-1;g+=`<path d="${path3([[q[0],0,q[2]+0.5+(dir>0?L:0)],[q[0],0,q[2]+0.5+(dir>0?0:L)]])}" stroke="#B4235A" stroke-width="1.6" marker-end=""/>`+tYp(q[0]+1,0.1,q[2]+1.5+L,Math.round(fl)+' lbf',1.6,'#B4235A','start');}
  // guard front edge
  g+=part(11,`<path d="${path3(arc(a=>[-13,-10.5*Math.sin(a),10.5*Math.cos(a)],0,180,22))}" fill="none" stroke="#C47A16" stroke-width=".8"/><path d="${path3(arc(a=>[13,-10.5*Math.sin(a),10.5*Math.cos(a)],0,180,22))}" fill="none" stroke="#C47A16" stroke-width=".8"/>`);
  g+=tYp(2,0.1,-10.6,'exaggerated ~150×',1.4,'currentColor');
  $('dyn').innerHTML=g;}
function ui(c){const n=[];let cls='ok';const ty=S.ty;
  $('offV').textContent=(c.off>0?'+':'')+c.off+' mils '+(c.off>0?'(pump high)':c.off<0?'(pump low)':'');$('angV').textContent=(c.ang>0?'+':'')+c.ang.toFixed(1)+' mil/in';$('tqV').textContent=c.tq+'% of rated';
  const grade=S.sev<=0.5?'excellent':S.sev<=1?'acceptable':'out of tolerance';
  $('roA').textContent=`${r0(S.offR)} mils · ${(Math.abs(S.angR)<0.05?0:S.angR).toFixed(1)} mil/in`;$('roF').textContent=Math.round(S.F)+' lbf · '+Math.round(S.life*100)+'% life';
  $('roV').textContent=S.v.toFixed(2)+' · '+S.v2.toFixed(2)+' in/s';
  $('roE').textContent=ty==='disc'?(S.broken?'broken':Math.round(S.e*100)+'%')+' · '+S.ap.toFixed(1)+' mil/in':Math.round(S.e*100)+'% · '+Math.round(S.T)+' °F';
  if(S.broken){cls='warn';n.push('A disc pack has cracked through: the coupling no longer drives and the pump is coasting to a stop. Disc couplings are not fail-safe. Find out why: the angle per pack was over its limit or it was overloaded.');}
  else if(ty==='jaw'&&S.e<=0){cls='warn';n.push('Spider destroyed: the jaws now drive metal-to-metal. It still runs (jaw couplings are fail-safe) but it knocks, vibrates and loads the bearings. Replace the spider and fix the alignment.');}
  if(S.run||S.rpm>5){
    if(S.sev>1){cls='warn';n.push(`Running alignment is ${grade} for ${S.n} rpm (limit ±${S.oa.toFixed(1)} mils, ±${S.aa.toFixed(2)} mil/in). The coupling copes, but it pushes ${Math.round(S.F)} lbf into the pump bearing, cutting its life to about ${Math.round(S.life*100)}%, and the 2× vibration is ${S.v2.toFixed(2)} in/s.`);}
    if(c.hot&&S.w>0.3){const cold=c.off;if(Math.abs(S.offR)>S.oa&&Math.abs(cold)<=S.oa){cls='warn';n.push(`Thermal growth: aligned at ${cold} mils cold, the hot pump has grown to ${S.offR.toFixed(0)} mils. Set it about 10 mils low cold so it grows into line.`);}
      else if(Math.abs(S.offR)<=S.oa/2&&cold<-5)n.push(`Good thermal allowance: set ${cold} mils low cold, it grows to ${r0(S.offR)} mils running.`);}
    if(ty==='jaw'&&S.e>0&&S.e<0.5){cls='warn';n.push(`Spider at ${Math.round(S.e*100)}%: hardening and cracking. Rubber dust under the coupling.`);}
    if(ty==='jaw'&&c.tq>110){cls='warn';n.push('Overloaded: the spider is past its torque rating and heating up.');}
    if(ty==='gear'&&c.dry){cls='warn';n.push(`No grease: the teeth slide dry, the coupling is at ${Math.round(S.T)} °F and wearing fast (${Math.round(S.e*100)}%). As they wear they lock up and the bearing load rises.`);}
    else if(ty==='gear'&&S.e<0.3){cls='warn';n.push('Worn teeth are locking up: the coupling acts almost rigid and loads the bearings.');}
    if(ty==='disc'&&S.ap>4.5&&!S.broken){cls='warn';n.push(`Angle per disc pack is ${S.ap.toFixed(1)} mil/in, over its fatigue limit: the discs flex too far every revolution and will crack (${Math.round(S.e*100)}% left).`);}
    if(ty==='disc'&&S.e<0.5&&S.ap<=4.5&&!S.broken){cls='warn';n.push('Tired disc packs: inspect for cracked laminations.');}
    if(c.key){cls='warn';n.push('Loose key: the hub rocks on the shaft, knocking at start-up and wearing the keyway. 1× vibration is up.');}
    if(!n.length)n.push(`Running ${grade}: ${r0(S.offR)} mils and ${S.angR.toFixed(1)} mil/in at ${S.n} rpm. Extra pump bearing load ${Math.round(S.F)} lbf, 2× vibration ${S.v2.toFixed(2)} in/s.`);}
  else if(!n.length)n.push('Stopped. Set the misalignment, then press Start motor. The coupling\'s own rating (right of the chart) is far bigger than what the bearings can live with.');
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
legend();btns();
requestAnimationFrame(frame);
select(1,false);
})();
