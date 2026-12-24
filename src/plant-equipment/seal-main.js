const G=2.4,sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const rYm=(x0,x1,z0,z1,at)=>rY(x0,x1,z0,z1,at)+rY(x0,x1,-z1,-z0,at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const cutYm=(x0,x1,z0,z1)=>cutY(x0,x1,z0,z1)+cutY(x0,x1,-z1,-z0);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r)=>hull(arc(a=>[x0,-r*Math.sin(a),r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),r*Math.cos(a)],0,180,22)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,24).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,24)));
const circ=(cx,cz,r,n)=>arc(a=>[cx+r*Math.cos(a),0,cz+r*Math.sin(a)],0,360,n||14);
const pipe=(pts,col,w)=>`<path d="${path3(pts)}" fill="none" stroke="#2a2f35" stroke-width="${(w||2.4)+0.9}" stroke-linejoin="round"/><path d="${path3(pts)}" fill="none" stroke="${col}" stroke-width="${w||2.4}" stroke-linejoin="round"/>`;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const STL='#7E8893',PK='#3B3F44',SIC='#6B7178',SEAT='#F1EEE6',ORG='#E0533A',BRZ='#B08D57',FLW='#BFE0F5',BARR='#E8C860';
const PROD={cold:'#9CC3E6',hot:'#E9A38F',slurry:'#A08660',voc:'#C7B5E6'};
const TSV={cold:70,hot:280,slurry:90,voc:100};
const SVN={cold:'cold water',hot:'hot water',slurry:'abrasive slurry',voc:'flammable solvent'};
const PCH={11:60,23:50,32:65,53:50};
const TS=[[14.7,212],[25,240],[40,267],[50,281],[65,298],[90,320],[115,338],[150,358]];
const tsat=psig=>{const p=psig+14.7;for(let i=1;i<TS.length;i++)if(p<=TS[i][0]){const a=TS[i-1],b=TS[i];return a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0]);}return 358;};

const svg=$('rig');
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
st+=polyS([[-30,-12,-12],[26,-12,-12],[26,8,-12],[-30,8,-12]],`fill="currentColor" opacity=".04"`);
st+=`<g id="dyn"></g><g id="co"></g>`;svg.innerHTML=st;

const S={run:false,md:'pack',sv:'cold',pl:11,Tf:70,dmg:'',flT:0,fl:false,t:0,th:0,lvl:50,drops:0,leak:0,ppm:0,hp:0,life:0,Pch:0,Pb:0,dphase:0};
const cfg=()=>({g:+$('gl').value/100,lf:$('lf').checked,sw:$('sw').checked,plg:$('plg').checked,spr:$('spr').checked,bar:$('bar').checked,mis:$('mis').checked,dry:$('dry').checked});
const xfOf=g=>-1.0-1.6*g;
// ---------- parts ----------
const flushA={11:[-20,0,14],23:[-14,0,12],32:[11,0,14],53:[-3.5,0,13]};
const devA={11:[-16,0,15.4],23:[-10.5,0,19],32:[7.5,0,15.4],53:[-1.6,0,24]};
const PACK=[
{n:1,name:'Shaft sleeve',c:'#C8D0D7',a:()=>[4.5,0,2.4],does:'Replaceable wear surface over the shaft where the packing rubs.',fails:'Grooved by over-tight or burned packing or grit; a grooved sleeve leaks however tight the gland.',tip:'Replace the sleeve at a repack if you can catch a fingernail in the groove.',spec:'Hardened or coated stainless.'},
{n:2,name:'Stuffing box',c:'#A3ADB7',a:()=>[-8,0,7.5],does:'The bore that holds the packing rings around the sleeve.',fails:'Worn or out-of-round bore lets rings extrude.',tip:'Measure the box bore and sleeve to get the right cross-section.',spec:'5 rings + lantern ring here.'},
{n:3,name:'Packing rings',c:PK,a:()=>[-14,0,3.7],does:'Braided rings that swell against the sleeve when squeezed and seal with a controlled leak.',fails:'Burn and harden if over-tightened or run dry; extrude if worn.',tip:'Stagger the joints 90°; seat each ring on its own.',spec:'PTFE-graphite, carbon or aramid braid.'},
{n:4,name:'Lantern ring',c:BRZ,a:()=>{const g=cfg().g,xf=xfOf(g),w=(xf+15.5)/6;return [-15.5+2.5*w,0,4.6];},does:'Spacer with holes that lines up with the flush port to feed water to the packing.',fails:'Out of line with the port: the flush goes nowhere.',tip:'Measure its position before you pull the old packing.',spec:'Bronze or PTFE.'},
{n:5,name:'Gland follower',c:'#A3ADB7',a:()=>{const xf=xfOf(cfg().g);return [xf+2.4,0,7];},does:'Pushes on the rings when the nuts are tightened.',fails:'Cocked follower squeezes one side and wears the sleeve.',tip:'Tighten nuts evenly, a flat at a time; keep the follower square.',spec:'Split glands make repacking easier.'},
{n:6,name:'Gland studs and nuts',c:'#5B6670',a:()=>{const xf=xfOf(cfg().g);return [xf+4,0,-8.7];},does:'Set how hard the follower presses on the packing.',fails:'Run out of thread: time to repack.',tip:'Mark the nuts so you can count the flats you have turned.',spec:'—'},
{n:7,name:'Lantern ring flush',c:FLW,a:()=>[11,0,13],does:'Clean water injected through the lantern ring to cool the packing and keep grit out.',fails:'Too much pressure washes clean water into the product; too little lets slurry in.',tip:'Set it 10–15 psi above the stuffing box pressure.',spec:'Plan 32 equivalent for packing.'},
{n:8,name:'Leak-off drain',c:'#8E99A4',a:()=>[2,-2,-10],does:'Catches the packing leakage and pipes it away.',fails:'Blocked drain floods the bearing frame.',tip:'Count the drops here when you adjust.',spec:'20–60 drops/min.'},
{n:9,name:'Throat bushing',c:'#A3ADB7',a:()=>[-16.2,0,-4],does:'Close-clearance ring between the impeller side and the box: limits what enters it.',fails:'Worn bushing lets solids and full pressure into the packing.',tip:'—',spec:'—'},
{n:10,name:'Impeller and casing',c:BRZ,a:()=>[-25,0,7],does:'The pump end that pressurises the box.',fails:'—',tip:'The box sees roughly suction pressure plus a bit, depending on the back vanes.',spec:'—'},
{n:11,name:'Shaft',c:STL,a:()=>[18,0,1.8],does:'Carries the impeller; the sleeve protects it.',fails:'Bent shaft or runout pumps the packing out.',tip:'Runout over 0.002 in shortens packing life.',spec:'—'},
{n:12,name:'Bearing frame',c:'#A3ADB7',a:()=>[12.5,0,4.5],does:'Holds the shaft steady at the seal.',fails:'Worn bearings let the shaft whip.',tip:'Keep packing leakage out of the bearing oil.',spec:'—'}];
const MECH=[
{n:1,name:'Shaft sleeve',c:'#C8D0D7',a:()=>[-15.6,0,-2.4],does:'Carries the rotating parts of the seal; part of the cartridge.',fails:'Fretting under the O-ring.',tip:'Cartridge seals come preset on their own sleeve.',spec:'—'},
{n:2,name:'Seal chamber',c:'#A3ADB7',a:()=>[-12,0,-7.5],does:'Large-bore chamber that surrounds the seal with liquid.',fails:'Vapour or air trapped at the top runs the faces dry.',tip:'Vent it before start.',spec:'ASME B73.1 big-bore chamber.'},
{n:3,name:'Rotating face',c:SIC,a:()=>[-7,0,4],does:'Lapped face that turns with the shaft.',fails:'Heat checks and chips from dry running or flashing.',tip:'Read the wear track: even and full width is healthy.',spec:'Silicon carbide or carbon.'},
{n:4,name:'Stationary seat',c:SEAT,a:()=>[-5.2,0,-3.6],does:'The still face in the gland that the rotating face runs against.',fails:'Cracks from thermal shock.',tip:'Never touch lapped faces with bare fingers.',spec:'Silicon carbide, tungsten carbide or ceramic.'},
{n:5,name:'Springs',c:'#C9A227',a:()=>[-10.5,0,3.4],does:'Keep the faces closed when the pump is stopped and as they wear.',fails:'Clogged with solids or crystals: the face can\'t follow and the seal opens.',tip:'Use Plan 32 or a quench where solids or crystals are present.',spec:'Multiple small springs or one wave spring.'},
{n:6,name:'Secondary seals (O-rings)',c:ORG,a:()=>[-4.9,0,4.6],does:'Seal the faces to the sleeve and gland while letting the rotating face slide.',fails:'Swell, harden or burn; hang up when dirty.',tip:'Choose the elastomer for the liquid and temperature.',spec:'FKM, EPDM or FFKM.'},
{n:7,name:'Gland plate',c:'#A3ADB7',a:()=>[-3,0,-8.5],does:'Holds the stationary seat and carries the flush, vent and drain ports.',fails:'Uneven bolting distorts the seat.',tip:'Tighten the gland before removing the cartridge setting clips.',spec:'—'},
{n:8,name:()=>({11:'Plan 11 recirculation line',23:'Plan 23 circulation loop',32:'Plan 32 injection line',53:'Plan 53A barrier lines'})[S.pl],c:()=>S.pl===32?FLW:S.pl===53?BARR:PROD[S.sv],a:()=>flushA[S.pl],
 does:()=>({11:'Takes liquid from the pump discharge to the seal faces.',23:'A pumping ring on the seal circulates chamber liquid through a cooler and back to the faces.',32:'Brings clean liquid from outside into the chamber.',53:'Circulates barrier liquid between the two seals.'})[S.pl],
 fails:()=>({11:'Plugs with solids; carries heat and grit to the faces.',23:'Air locks if not vented; cooler fouls.',32:'Loss of supply lets product into the chamber; dilutes the product.',53:'Circulation stops if the lines sag, have high spots or don\'t slope up all the way to the reservoir, or are too long.'})[S.pl],
 tip:'Check the temperature at both ends of the line with a thermometer, not your hand: it can be hot enough to burn. A change from normal means the flow has slowed or stopped.',spec:'API 682 piping plan.'},
{n:9,name:()=>({11:'Orifice',23:'Seal cooler',32:'Flow control and indicator',53:'Barrier reservoir'})[S.pl],c:'#5D6E80',a:()=>devA[S.pl],
 does:()=>({11:'Limits the recirculation flow.',23:'Cools the chamber liquid so it can\'t boil at the faces.',32:'Sets the clean-flush flow.',53:'Holds barrier liquid under nitrogen pressure above the chamber pressure, with level and pressure alarms.'})[S.pl],
 fails:()=>({11:'Plugs: no flush, faces overheat.',23:'Fouled tubes stop the cooling.',32:'Left closed after maintenance.',53:'Losing the nitrogen lets product leak into the barrier.'})[S.pl],
 tip:()=>S.pl===53?'Falling level = barrier liquid leaking out through either seal. Rising level = barrier pressure lost and product leaking in.':'Check it on every round.',spec:()=>S.pl===53?'Barrier 25 psi over chamber.':'—'},
{n:10,name:'Throat bushing',c:'#A3ADB7',a:()=>[-16.2,0,-4],does:'Restricts flow between the impeller and the chamber so the flush can keep the chamber clean.',fails:'Worn: flush gets lost to the pump.',tip:'—',spec:'—'},
{n:11,name:()=>S.pl===53?'Outboard seal':'Atmospheric side',c:()=>S.pl===53?SIC:'#8E99A4',a:()=>S.pl===53?[1,0,3.8]:[-1.5,0,-3.2],does:()=>S.pl===53?'Second seal that holds the barrier liquid in; the product never reaches the atmosphere.':'Where seal leakage shows up.',fails:()=>S.pl===53?'Leaks barrier liquid: reservoir level falls.':'—',tip:'A drip here is your first sign of trouble.',spec:'—'},
{n:12,name:'Impeller and casing',c:BRZ,a:()=>[-25,0,7],does:'The pump end that pressurises the chamber.',fails:'—',tip:'—',spec:'—'},
{n:13,name:'Bearing frame',c:'#A3ADB7',a:()=>[12.5,0,4.5],does:'Holds the shaft steady at the seal faces.',fails:'Worn bearings and misalignment open the faces.',tip:'Most seal failures start with the bearings or alignment.',spec:'—'}];
let PARTS=PACK;
const leg=$('legend');const tx=v=>typeof v==='function'?v():v;const nm=p=>tx(p.name);let sel=1;
function legend(){leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${tx(p.c)};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');}
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:-78,R:84};let co='';const top=-67,bot=45;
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
function select(n,dim=true){sel=Math.min(n,PARTS.length);svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===sel?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
let coDue=true;
function relayout(){PARTS=S.md==='pack'?PACK:MECH;legend();coDue=true;select(Math.min(sel,PARTS.length),svg.classList.contains('focus'));}
const segs=(attr,fn)=>document.querySelectorAll(`[${attr}]`).forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll(`[${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));fn(b.getAttribute(attr));}));
segs('data-md',v=>{S.md=v;S.dmg='';S.flT=0;document.querySelector('.g-pack').hidden=v!=='pack';document.querySelector('.g-mech').hidden=v!=='mech';$('roTl').textContent=v==='pack'?'Packing temperature':'Seal face temperature';relayout();btnTxt();});
segs('data-sv',v=>{S.sv=v;legend();});
segs('data-pl',v=>{S.pl=+v;S.lvl=50;relayout();});
$('gl').addEventListener('input',()=>{coDue=true;});
function btnTxt(){$('bRun').textContent=S.dmg?(S.md==='pack'?'Repack and start':'Fit new seal and start'):(S.run?'Stop pump':'Start pump');}
$('bRun').addEventListener('click',()=>{if(S.dmg){S.dmg='';S.flT=0;S.Tf=TSV[S.sv];S.lvl=50;S.run=true;if($('sw').checked&&S.md==='pack')$('sw').checked=false;}else S.run=!S.run;btnTxt();});

// ---------- model ----------
function packSteady(c,g,run){const T0=TSV[S.sv];const burned=S.dmg==='burn';
  let drops=1200*Math.pow(1-g,4)*(c.sw?3:1)*(c.mis?1.8:1)*(burned?5:1)+(c.sw?8:0)+(burned?40:0);
  if(!run)drops*=0.25;if(run&&c.dry)drops=0;
  let heat=run?260*Math.pow(g,2.5)*(c.mis?1.3:1)/(1+drops/40):0;if(c.lf)heat*=0.6;
  let base=c.lf?Math.min(T0,(T0+70)/2+20):T0;let T=base+heat;if(run&&c.dry)T=T0+600;
  let life=6/(1+Math.max(0,(T-150)/40));if(S.sv==='slurry')life/=c.lf?1.5:8;if(c.mis)life/=2;
  return {drops,T,life,hp:run?0.3+4*g*g:0};}
function mechSteady(c,pl,run){const T0=TSV[S.sv];const water=S.sv!=='voc';const plug=c.plg&&pl!==53;const barLost=pl===53&&c.bar;
  let Tb=pl===11?T0+10:pl===23?(T0>150?140:T0+5):pl===32?85:(barLost?T0+10:0.5*T0+50);
  if(plug&&run)Tb=T0+140;
  const heat=run?25*(c.mis?1.6:1):0;let T=Tb+heat;
  const Pch=PCH[pl],Pb=pl===53?(c.bar?0:Pch+25):0;
  const Tsat=tsat(pl===53&&!barLost?Pb:Pch);
  const flash=run&&water&&(pl!==53||barLost)&&T>Tsat;
  if(run&&c.dry)T=T0+500;
  let life=36;if(S.sv==='slurry'&&(pl===11||pl===23||plug))life=4;else if(S.sv==='slurry')life=24;
  if(flash)life=0.5;if(c.mis)life/=3;if(c.spr)life=Math.min(life,2);if(plug&&!flash)life=Math.min(life,3);
  return {T,Tsat,flash,life,Pch,Pb,hp:run?(pl===53?0.5:0.25):0};}
function step(dt,c){S.t+=dt;const run=S.run;
  S.th+=run?dt*6:0;
  if(S.md==='pack'){const r=packSteady(c,c.g,run);S.drops=r.drops;S.hp=r.hp;S.life=S.dmg?0:r.life;S.Pch=S.sv==='hot'?30:15;S.Pb=c.lf?S.Pch+15:0;
    S.Tf+=(r.T-S.Tf)*Math.min(1,dt*(c.dry&&run?0.35:0.6));if(S.Tf>280&&!S.dmg){S.dmg='burn';btnTxt();}
    S.ppm=S.sv==='voc'?(run?2000+S.drops*150:500):0;}
  else{const r=mechSteady(c,S.pl,run);S.Pch=r.Pch;S.Pb=r.Pb;S.hp=r.hp;S.tsat=r.Tsat;S.fl=r.flash&&!S.dmg;
    let tgt=r.T+(S.fl?80:0);S.Tf+=(tgt-S.Tf)*Math.min(1,dt*(c.dry&&run?0.3:0.6));
    if(S.fl)S.flT+=dt;else S.flT=Math.max(0,S.flT-dt*0.5);
    if((S.Tf>400||S.flT>6)&&!S.dmg&&run){S.dmg='faces';S.cause=c.dry?'dry':S.flT>0.5?'flash':'heat';btnTxt();}
    let leak=run?0.5:0.1;if(c.spr)leak=40;if(c.mis&&run)leak=Math.max(leak,(Math.sin(S.t*3)>0.3?30:4));if(S.fl)leak=Math.max(leak,25);if(S.dmg)leak=600;
    const barLost=S.pl===53&&c.bar;
    if(S.pl===53&&!barLost){S.ppm=0;S.leak=c.dry&&run?0.5:0.5+(S.dmg?100:0);}else{S.leak=leak;S.ppm=S.sv==='voc'?(S.pl===53?300+leak*20:20+leak*40):0;}
    if(S.pl===53){if(barLost&&run)S.lvl=Math.min(95,S.lvl+dt*3);}
    S.life=S.dmg?0:r.life;}
}
// ---------- chart ----------
function chart(c){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  if(S.md==='pack'){const x0=50,x1=490,y0=16,y1=196,X=v=>x0+v*(x1-x0),YD=d=>y1-Math.min(d,150)/150*(y1-y0),YT=t=>y1-(Math.min(Math.max(t,50),350)-50)/300*(y1-y0);
    g+=`<rect x="${x0}" y="${YD(60)}" width="${x1-x0}" height="${YD(20)-YD(60)}" fill="#2F9E5B" opacity=".12"/><text x="${x0+4}" y="${YD(60)+10}" fill="#2F9E5B">20–60 drops/min</text>`;
    for(let v=0;v<=1.001;v+=0.25)g+=`<line x1="${X(v)}" y1="${y0}" x2="${X(v)}" y2="${y1}" stroke="currentColor" opacity=".07"/><text x="${X(v)}" y="${y1+12}" text-anchor="middle">${Math.round(v*100)}%</text>`;
    for(let d=0;d<=150;d+=50)g+=`<text x="${x0-4}" y="${YD(d)+3}" text-anchor="end" fill="#3E86C9">${d}</text>`;
    for(let t=50;t<=350;t+=100)g+=`<text x="${x1+4}" y="${YT(t)+3}" fill="#E0533A">${t}°</text>`;
    g+=`<line x1="${x0}" y1="${YT(280)}" x2="${x1}" y2="${YT(280)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1-4}" y="${YT(280)-4}" text-anchor="end" fill="#B4235A">packing burns</text>`;
    let dd='',dt='';for(let v=0;v<=1.001;v+=0.02){const r=packSteady(c,v,true);dd+=(v?'L':'M')+X(v).toFixed(1)+','+YD(r.drops).toFixed(1);dt+=(v?'L':'M')+X(v).toFixed(1)+','+YT(r.T).toFixed(1);}
    g+=`<path d="${dd}" fill="none" stroke="#3E86C9" stroke-width="2"/><path d="${dt}" fill="none" stroke="#E0533A" stroke-width="2"/>`;
    g+=`<line x1="${X(c.g)}" y1="${y0}" x2="${X(c.g)}" y2="${y1}" stroke="currentColor" opacity=".5"/><circle cx="${X(c.g)}" cy="${YD(S.drops)}" r="4.5" fill="#3E86C9" stroke="#fff" stroke-width="1.5"/><circle cx="${X(c.g)}" cy="${YT(S.Tf)}" r="4.5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/>`;
    g+=`<text x="${x0-4}" y="${y0-4}" text-anchor="end" fill="#3E86C9">drops/min</text><text x="${x1+4}" y="${y0-4}" fill="#E0533A">°F</text><text x="${(x0+x1)/2}" y="${y1+26}" text-anchor="middle" opacity=".7">gland tightness</text>`;}
  else{const pls=[11,23,32,53],x0=60,x1=520,y0=16,y1=170,Y=t=>y1-(Math.min(Math.max(t,50),450)-50)/400*(y1-y0),w=(x1-x0)/4;
    for(let t=50;t<=450;t+=100)g+=`<line x1="${x0}" y1="${Y(t)}" x2="${x1}" y2="${Y(t)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${Y(t)+3}" text-anchor="end">${t}°F</text>`;
    pls.forEach((pl,i)=>{const r=mechSteady(c,pl,true),cx=x0+w*i+w/2,cur=pl===S.pl;const T=r.T+(r.flash?80:0);
      g+=`<rect x="${cx-22}" y="${Y(T)}" width="44" height="${y1-Y(T)}" fill="${r.flash||T>400?'#E0533A':'#C9A227'}" opacity="${cur?1:.45}" ${cur?'stroke="currentColor" stroke-width="1.5"':''}/>`;
      if(S.sv!=='voc'&&!(pl===53&&!c.bar))g+=`<line x1="${cx-30}" y1="${Y(r.Tsat)}" x2="${cx+30}" y2="${Y(r.Tsat)}" stroke="#3E86C9" stroke-width="2"/>`;
      g+=`<text x="${cx}" y="${y1+13}" text-anchor="middle" font-weight="${cur?700:400}">Plan ${pl===53?'53A':pl}</text><text x="${cx}" y="${y1+26}" text-anchor="middle" opacity=".8">life ${r.life>=12?(r.life/12).toFixed(r.life%12?1:0)+' yr':r.life>=1?Math.round(r.life)+' mo':Math.round(r.life*4)+' wk'}</text>`;});
    g+=`<text x="${x0}" y="${y0-4}" fill="#C9A227">face temperature</text>${S.sv!=='voc'?`<text x="${x0+130}" y="${y0-4}" fill="#3E86C9">— boiling point at the faces</text>`:''}<text x="${x1}" y="${y1+40}" text-anchor="end" opacity=".7">${SVN[S.sv]}, current faults</text>`;}
  $('chart').innerHTML=g+'</g>';}
let last=performance.now(),uiT=0,chT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;
  for(let k=0;k<4;k++)step(dt/4,c);draw(c);if(coDue){coDue=false;callouts();}
  if(ts-chT>200){chT=ts;chart(c);}if(ts-uiT>250){uiT=ts;ui(c);}requestAnimationFrame(frame);}
// ---------- drawing ----------
const hotC=(base,T)=>T>200?lerpC(base,'#FF5A2A',(T-200)/150):base;
function drips(x,z,rate,col,t){if(rate<=0)return '';if(rate>400)return pipe([[x,0,z],[x+0.3,0,-9.8]],col,1.2);
  const per=Math.max(0.15,60/Math.max(rate,0.5)),n=Math.min(6,Math.ceil(1.1/per)+1);let s='';
  for(let k=0;k<n;k++){const ph=((t/per)+k/n)%1;if(rate<3&&ph>0.25)continue;const zz=z-(z+9.8)*ph*ph;s+=polyS(circ(x,zz,0.35,8),`fill="${col}" stroke="#2a2f35" stroke-width=".3"`);}return s;}
function draw(c){const sv=S.sv,prod=PROD[sv],T0=TSV[sv],run=S.run,dry=c.dry&&run;let g='';
  const pack=S.md==='pack',pl=S.pl,d53=!pack&&pl===53;
  const chEnd=pack?0:-6,glEnd=pack?xfOf(c.g)+3.4:(d53?4:-2);
  // back halves
  g+=part(pack?10:12,poly(sc(xH(-27,-19,10)),`fill="${C.steel}" ${ES}`));
  g+=part(2,poly(sc(xH(-19,chEnd,7.5)),`fill="${C.steel}" ${ES}`));
  g+=part(pack?5:7,poly(sc(xH(pack?xfOf(c.g)+1.4:-6,glEnd,9.5)),`fill="${C.steelL}" ${ES}`));
  g+=part(pack?12:13,poly(sc(xH(8,22,7.5)),`fill="${C.steel}" ${ES}`));
  // pump end
  const liq=dry?'#EEF1F4':prod;
  g+=part(pack?10:12,rY(-27,-19,-9,9,`fill="${liq}"`)+cutYm(-27,-19,9,10)+rY(-24,-23,-8.5,8.5,`fill="${BRZ}" ${ES}`)+rYm(-27,-24,4,8.3,`fill="${BRZ}" opacity=".55" ${ES}`)+rY(-27,-23,-4,4,`fill="${BRZ}" ${ES}`)+cutYm(-19,-17,3.4,10));
  // chamber liquid
  let chCol=dry?'#EEF1F4':(!pack&&pl===32&&!c.plg)?lerpC(prod,FLW,0.8):(!pack&&pl===23&&!c.plg&&sv==='hot')?lerpC(prod,'#9CC3E6',0.6):prod;
  if(pack&&c.lf&&!dry)chCol=lerpC(prod,FLW,0.6);
  g+=part(2,rY(-17,chEnd,-5,5,`fill="${chCol}"`)+cutYm(-17,chEnd,5,7.5));
  g+=part(pack?9:10,cutYm(-17,-15.5,2.7,5));
  // shaft & sleeve
  g+=part(pack?11:1,rY(-27,22,-1.8,1.8,`fill="${STL}" ${ES}`));
  g+=part(1,rY(-17,7,-2.4,2.4,`fill="#C8D0D7" ${ES}`));
  {let mk='';for(let k=0;k<3;k++){const aa=S.th+k*2.09;if(Math.sin(aa)<0.2)continue;const zz=2.2*Math.cos(aa);mk+=`<path d="${path3([[-16.5,0,zz],[6.5,0,zz]])}" stroke="#E9EDF0" stroke-width=".5"/><path d="${path3([[9,0,1.6*Math.cos(aa)],[21,0,1.6*Math.cos(aa)]])}" stroke="#A9B2BB" stroke-width=".5"/>`;}g+=mk;}
  if(pack){const xf=xfOf(c.g),w=(xf+15.5)/6;const burned=S.dmg==='burn';
    if(c.sw||burned)g+=part(1,[0,1,3,4,5].map(i=>rYm(-15.5+i*w+0.3,-15.5+(i+1)*w-0.3,2.15,2.4,`fill="#5B4636"`)).join(''));
    let rings='';for(let i=0;i<6;i++){const a=-15.5+i*w,b=a+w-0.08;if(i===2)continue;const col=burned?'#5A2B1E':hotC(PK,S.Tf);
      rings+=rYm(a,b,2.45,4.95,`fill="${col}" ${ES}`);for(let k=1;k<4;k++)rings+=`<path d="${path3([[a+0.2,0,2.45+k*0.62],[b-0.2,0,2.45+k*0.62]])}" stroke="#6E747A" stroke-width=".35"/><path d="${path3([[a+0.2,0,-2.45-k*0.62],[b-0.2,0,-2.45-k*0.62]])}" stroke="#6E747A" stroke-width=".35"/>`;}
    g+=part(3,rings);const la=-15.5+2*w,lb=la+w-0.08,lx=(la+lb)/2;
    g+=part(4,rYm(la,la+0.5,2.45,4.95,`fill="${BRZ}" ${ES}`)+rYm(lb-0.5,lb,2.45,4.95,`fill="${BRZ}" ${ES}`)+rYm(la+0.5,lb-0.5,3.4,4,`fill="${BRZ}" ${ES}`));
    // follower, ears, studs, nuts
    g+=part(5,cutYm(xf,xf+1.4,2.6,5)+cutYm(xf+1.4,xf+3.4,2.6,9.5));
    g+=part(2,cutYm(-2.2,0,7.5,10.2));
    g+=part(6,rYm(-2.2,xf+5,8.4,9.1,`fill="#8E99A4" ${ES}`)+rYm(xf+3.4,xf+4.6,7.9,9.8,`fill="#5B6670" ${ES}`));
    // flush port & line
    const fc=c.lf?FLW:'#D5DADF';
    g+=part(7,rY(lx-0.45,lx+0.45,5,7.5,`fill="${c.lf?FLW:chCol}"`)+pipe([[lx,0,7.5],[lx,0,13],[15,0,13]],fc)+boxS(7,9,-1,1,12,14,c.lf?['#8FC9E8','#5DA3CF','#77B6DB']:['#C8D0D7','#A3ADB7','#B9C1C9'])+tYp(11,0.1,14.6,c.lf?'SEAL WATER':'FLUSH OFF',1.5,'currentColor'));
    // drain pan + drips
    g+=part(8,boxS(-3,7,-4,2,-11,-9.8,['#C8D0D7','#A3ADB7','#B9C1C9']));
    if(run||S.drops>0)g+=part(8,drips(xf+3.6,-2.6,S.drops,S.sv==='slurry'?prod:(c.lf?FLW:prod),S.t));
    if(sv==='hot'&&run&&S.drops>2)g+=`<path d="${path3([[xf+4,0,-2],[xf+5.5,0,-0.5],[xf+4.5,0,1.5]])}" fill="none" stroke="#C9D2DA" stroke-width="1.6" opacity=".7"/>`;
    if(S.Tf>220&&run)g+=`<path d="${path3([[xf+3.6,0,9.6],[xf+4.6,0,12],[xf+3.4,0,14]])}" fill="none" stroke="#9AA3AB" stroke-width="1.4" opacity=".7"/>`;
  }else{
    const faceC=hotC(SIC,S.Tf),seatC=hotC(SEAT,S.Tf);
    // rotating unit inboard
    g+=part(1,rYm(-14,-12,2.4,4.2,`fill="${STL}" ${ES}`)+rYm(-13.4,-12.6,3.6,4.2,`fill="#2a2f35"`));
    let spr='';for(const sg of [1,-1]){let pts=[];for(let k=0;k<=8;k++)pts.push([-12+k*3/8,0,sg*(k%2?3.9:2.9)]);spr+=`<path d="${path3(pts)}" fill="none" stroke="#C9A227" stroke-width="1"/>`;}
    if(c.spr)spr+=rYm(-12,-9,2.7,4.1,`fill="#8B6B3E" opacity=".75"`);
    g+=part(5,spr);
    g+=part(3,rYm(-9,-8,2.4,4.4,`fill="${STL}" ${ES}`)+rYm(-8,-6,2.6,4.4,`fill="${faceC}" ${ES}`));
    const op=(S.fl||S.dmg)?0.25:0;if(op)g+=rYm(-6.1,-5.9,2.6,4.4,`fill="#fff" opacity=".9"`);
    g+=part(4,rYm(-6+op,-4.5,2.8,4.5,`fill="${seatC}" ${ES}`)+(S.dmg?`<path d="${path3([[-5.9,0,3.2],[-5.3,0,3.8],[-5.7,0,4.3]])}" stroke="#2a2f35" stroke-width=".4" fill="none"/>`:''));
    // gland
    g+=part(7,cutYm(-6,glEnd,4.6,9.5)+cutYm(-4.4,d53?-4:glEnd,2.9,4.6)+(d53?cutYm(2,4,2.9,4.6):''));
    g+=part(6,polyS(circ(-9.4,2.65,0.3,8),`fill="${ORG}"`)+polyS(circ(-9.4,-2.65,0.3,8),`fill="${ORG}"`)+polyS(circ(-4.9,4.75,0.3,8),`fill="${ORG}"`)+polyS(circ(-4.9,-4.75,0.3,8),`fill="${ORG}"`));
    g+=part(2,cutYm(-8.2,-6,7.5,10.2));g+=part(7,rYm(-8.2,glEnd+2,8.4,9.1,`fill="#8E99A4" ${ES}`)+rYm(glEnd,glEnd+1.2,7.9,9.8,`fill="#5B6670" ${ES}`));
    if(d53){const bc=c.bar?lerpC(BARR,prod,Math.min(1,(S.lvl-50)/40)):BARR;
      g+=part(11,rYm(-4,2,2.4,4.6,`fill="${bc}"`)+rYm(-4,-3,2.4,3.8,`fill="${STL}" ${ES}`)+(()=>{let s='';for(const sg of [1,-1]){let pts=[];for(let k=0;k<=6;k++)pts.push([-3+k*2.4/6,0,sg*(k%2?3.6:2.8)]);s+=`<path d="${path3(pts)}" fill="none" stroke="#C9A227" stroke-width=".9"/>`;}return s;})()+rYm(-0.6,0.6,2.6,4.2,`fill="${SIC}" ${ES}`)+rYm(0.6,2,2.8,4.4,`fill="${SEAT}" ${ES}`));
    }
    // flush port
    const fcol=pl===32?FLW:pl===53?BARR:pl===23?(sv==='hot'?lerpC(prod,'#9CC3E6',0.6):prod):prod;
    const flowing=!c.plg||pl===53;const lc=dry?'#EEF1F4':(flowing?fcol:'#D5DADF');
    g+=part(8,rY(-5.9,-5.3,4.6,9.5,`fill="${lc}"`));
    if(pl===11){g+=part(8,pipe([[-23,0,10],[-23,0,14],[-5.6,0,14],[-5.6,0,9.5]],run&&flowing?lc:'#D5DADF'));g+=part(9,rY(-16.3,-15.7,12.6,15.4,`fill="${c.plg?'#B4235A':'#2a2f35'}"`)+tYp(-16,0.1,16.4,'FO',1.5,'currentColor'));g+=tYp(-12,0.1,14.9,'PLAN 11',1.6,'currentColor');}
    if(pl===23){g+=rY(-14.4,-13.6,5,7.5,`fill="${chCol}"`);g+=part(8,pipe([[-14,0,7.5],[-14,0,15]],lc)+pipe([[-7,0,16.5],[-5.6,0,16.5],[-5.6,0,9.5]],lc));
      g+=part(9,boxS(-14,-7,-2,2,15,19,c.plg?['#B9A58B','#8A765C','#9E8A70']:['#9BB4CB','#5D7E9E','#7896B3'])+pipe([[-12,0,19],[-12,0,21.5]],'#5DA3CF',1.4)+pipe([[-9,0,19],[-9,0,21.5]],'#5DA3CF',1.4)+tYp(-10.5,-2.1,16.6,'COOLER',1.5,'#fff'));g+=tYp(-2,0.1,17.5,'PLAN 23',1.6,'currentColor','start');}
    if(pl===32){g+=part(8,pipe([[16,0,14],[-5.6,0,14],[-5.6,0,9.5]],c.plg?'#D5DADF':FLW));g+=part(9,boxS(6.5,8.5,-1,1,13,15.4,c.plg?['#E8A5A5','#B4235A','#C8566F']:['#8FC9E8','#5DA3CF','#77B6DB']));g+=tYp(12,0.1,15.2,'PLAN 32 · CLEAN IN',1.5,'currentColor');}
    if(pl===53){g+=part(8,rY(-3.9,-3.3,4.6,9.5,`fill="${BARR}"`)+rY(0.0,0.6,4.6,9.5,`fill="${BARR}"`)+pipe([[-3.6,0,9.5],[-3.6,0,17]],BARR)+pipe([[0.3,0,9.5],[0.3,0,17]],BARR));
      const lv=S.lvl/100,z0=17,z1=24;
      g+=part(9,polyS(vCyl(-1.6,0,3,z0,z1),`fill="${C.steelL}" ${ES}`)+polyS([[-1.6-2.1,-2.2,z0+1],[-1.6-1.2,-2.85,z0+1],[-1.6-1.2,-2.85,z1-1],[-1.6-2.1,-2.2,z1-1]],`fill="#fff" ${ES}`)+polyS([[-1.6-2.1,-2.2,z0+1],[-1.6-1.2,-2.85,z0+1],[-1.6-1.2,-2.85,z0+1+(z1-z0-2)*lv],[-1.6-2.1,-2.2,z0+1+(z1-z0-2)*lv]],`fill="${c.bar?lerpC(BARR,prod,(S.lvl-50)/40):BARR}"`)+pipe([[-1.6,0,z1],[-1.6,0,z1+1.2]],STL,1)+polyS(arc(a=>[-1.6+1.3*Math.cos(a),-0.5,z1+2.4+1.3*Math.sin(a)],0,360,18),`fill="#F4F1EA" ${ES}`)+(()=>{const f=Math.min(1,S.Pb/120),a=(225-270*f)*D;return `<path d="${path3([[-1.6,-0.5,z1+2.4],[-1.6+1*Math.cos(a),-0.5,z1+2.4+1*Math.sin(a)]])}" stroke="#B4235A" stroke-width=".7"/>`;})()+pipe([[1.4,0,z1-1],[8,0,z1-1]],c.bar?'#D5DADF':'#9AA3AB',1.2)+tYp(8.5,0.1,z1-0.6,c.bar?'N₂ LOST':'N₂',1.6,c.bar?'#B4235A':'currentColor','start')+(S.lvl>70?tYp(2,0.1,z0-1.6,'HIGH LEVEL',1.5,'#B4235A','start'):''));
      g+=tYp(3,0.1,20,'PLAN 53A',1.6,'currentColor','start');}
    // leakage
    if(S.leak>2||S.dmg){const rate=S.dmg?500:S.leak;g+=part(11,drips(d53?4.2:-2.2,-2.9,rate,sv==='voc'&&!d53?prod:(d53?BARR:prod),S.t));}
    if(sv==='voc'&&S.ppm>100){for(let k=0;k<3;k++){const ph=(S.t*0.6+k/3)%1;g+=`<path d="${path3([[glEnd+0.5,0,3+ph*6],[glEnd+1.5+ph*2,0,4+ph*7],[glEnd+0.8,0,5+ph*8]])}" fill="none" stroke="#9A8BB8" stroke-width="${1.2}" opacity="${(1-ph)*0.7}"/>`;}}
    if(S.fl&&run){for(let k=0;k<4;k++){const ph=(S.t*2+k/4)%1;g+=polyS(circ(-6,3.5+ph*1.5,0.25,6),`fill="#fff" opacity="${1-ph}"`);}}
  }
  // bearing frame
  g+=part(pack?12:13,cutYm(8,22,6,7.5)+cutYm(8,9.5,1.9,6)+rY(9.5,22,-6,-4.2,`fill="#D9B44A" opacity=".8"`)+rYm(11,14,4,5.2,`fill="${STL}" ${ES}`)+rYm(11,14,1.8,2.6,`fill="${STL}" ${ES}`)+polyS(circ(12.5,3.3,0.75,12),`fill="#5B6670"`)+polyS(circ(12.5,-3.3,0.75,12),`fill="#5B6670"`));
  if(c.mis)g+=tYp(17,0.1,9,'RUNOUT',1.6,'#B4235A');
  g+=tYp(pack?-4:-10,0.1,-12,Math.round(S.Tf)+'°F',1.8,S.Tf>250?'#B4235A':'currentColor');
  if(S.dmg)g+=tYp(-26,0.1,-14,S.dmg==='burn'?'PACKING BURNED':'SEAL FACES DAMAGED',2.1,'#B4235A','start');
  $('dyn').innerHTML=g;}
const fmtLife=m=>m<=0?'now':m>=12?(m/12).toFixed(m%12?1:0)+' yr':m>=1?Math.round(m)+' mo':Math.max(1,Math.round(m*4.3))+' wk';
function ui(c){const n=[];let cls='ok';const run=S.run,sv=S.sv;
  if(S.md==='pack'){$('glV').textContent=Math.round(c.g*100)+'%';
    $('roL').textContent=S.drops>300?'stream':Math.round(S.drops)+' drops/min';$('roT').textContent=Math.round(S.Tf)+' °F';
    $('roP').textContent=S.Pch+' psi'+(c.lf?' · flush '+S.Pb:'');$('roX').textContent=S.hp.toFixed(1)+' hp · '+fmtLife(S.life);
    if(S.dmg){cls='warn';n.push('Packing burned: the rings have glazed hard and shrunk, so they now leak heavily however tight the gland is, and the sleeve is scored. Repack (and replace the sleeve).');}
    else if(run){
      if(c.dry){cls='warn';n.push(`Running dry: with no liquid in the box the packing is at ${Math.round(S.Tf)} °F and climbing.`);}
      else if(S.drops<5){cls='warn';n.push(`Gland too tight: ${Math.round(S.drops)} drops/min is not enough to cool the rings. Packing at ${Math.round(S.Tf)} °F; it will smoke, glaze and score the sleeve. Back the nuts off.`);}
      else if(S.drops>150){cls='warn';n.push(`Gland too loose: ${S.drops>300?'a steady stream':Math.round(S.drops)+' drops/min'} is wasting product and flooding the drain. Pinch the nuts a flat at a time.`);}
      if(c.sw){cls='warn';n.push('Grooved sleeve: the rings can\'t seal over the groove, so tightening only burns them. Replace the sleeve.');}
      if(sv==='slurry'&&!c.lf){cls='warn';n.push('Slurry is getting into the packing with no flush: grit embeds in the rings and grinds the sleeve (life about '+fmtLife(S.life)+'). Turn on the lantern ring flush.');}
      if(sv==='slurry'&&c.lf)n.push('Lantern ring flush is keeping grit out; some clean water dilutes the product.');
      if(sv==='hot'&&!c.dry)n.push('On hot water the leakage flashes to steam at the gland.');
      if(sv==='voc'){cls='warn';n.push(`Flammable solvent: packing leaks about ${Math.round(S.ppm)} ppm at the gland and a liquid drip. That breaks emission rules and is a fire hazard. Use a mechanical seal (dual, Plan 53A).`);}
      if(c.mis){cls='warn';n.push('Runout from misalignment and a worn bearing pumps the packing and raises leakage.');}
      if(!n.length)n.push(`Packing set well: ${Math.round(S.drops)} drops/min, rings at ${Math.round(S.Tf)} °F, ${S.hp.toFixed(1)} hp lost to friction.`);}
    else n.push('Stopped. Press Start pump.'+(S.drops>0?' A stopped pump still drips a little through packing.':''));}
  else{$('roL').textContent=S.dmg?'spraying':S.leak<1?'vapour only':S.leak.toFixed(0)+' ml/h';$('roT').textContent=Math.round(S.Tf)+' °F';
    $('roP').textContent=S.Pch+' psi'+(S.pl===53?' · '+S.Pb+' psi':'');$('roX').textContent=S.hp.toFixed(2)+' hp · '+fmtLife(S.life);
    const vm=S.tsat-S.Tf;
    if(S.dmg){cls='warn';n.push(S.cause==='heat'?'Seal faces destroyed: with the flush blocked, seal heat built up in stagnant liquid until the faces cracked and the O-rings cooked. Clear the orifice or cooler and check flush flow on every round.':S.cause==='dry'?'Seal faces destroyed: dry running heat-checked and cracked the faces and burned the O-rings. Find out why (venting, priming) before fitting a new seal.':'Seal faces destroyed: liquid boiling at the faces ran them dry until they chipped. Keep the chamber cool (a working Plan 23 cooler) or raise its pressure.');}
    else if(run){
      if(c.dry){cls='warn';n.push(`Started dry: the faces have no liquid film and are at ${Math.round(S.Tf)} °F. They will crack within seconds. Vent and prime before starting.`);}
      else if(S.fl){cls='warn';n.push(`Flashing at the faces: ${Math.round(S.Tf)} °F is above the ${Math.round(S.tsat)} °F boiling point at ${S.Pch} psi. The film turns to steam, the seal pops and spits, and the faces run dry.`);}
      else if(sv!=='voc'&&S.pl!==53&&vm<30){cls='warn';n.push(`Only ${Math.round(vm)} °F vapour margin at the faces; aim for at least 30 °F.`);}
      if(c.plg&&S.pl!==53){cls='warn';n.push(S.pl===23?'Cooler or loop plugged: the faces sit in hot, stagnant liquid.':S.pl===32?'Clean flush lost: product and grit are getting to the faces.':'Orifice plugged: no flush, so seal heat builds up in the chamber.');}
      if(c.spr){cls='warn';n.push('Springs clogged: the rotating face can\'t move forward as it wears, so the faces open and leak steadily.');}
      if(c.mis){cls='warn';n.push('Runout from misalignment and a worn bearing makes the faces open and close: leaks in spurts and chips the edges.');}
      if(sv==='slurry'&&(S.pl===11||S.pl===23)){cls='warn';n.push(`Plan ${S.pl} is feeding slurry to the faces: abrasive wear gives a life of about ${fmtLife(S.life)}. Use Plan 32 clean flush or a dual seal.`);}
      if(sv==='voc'&&S.pl!==53){cls='warn';n.push(`Single seal on a flammable solvent: about ${Math.round(S.ppm)} ppm at the gland. Any face problem means a fire risk. Use a dual seal (Plan 53A).`);}
      if(S.pl===53&&c.bar){cls='warn';n.push(`Barrier pressure lost: product is now leaking past the inner seal into the barrier. Reservoir level ${Math.round(S.lvl)}%${S.lvl>70?' (high-level alarm)':''}.`);}
      if(sv==='hot'&&S.pl===23&&!c.plg&&!S.fl)n.push('Plan 23 cooler keeps the faces well below boiling.');
      if(S.pl===32&&!c.plg&&sv!=='slurry')n.push('Plan 32 works, but you are adding clean water to the product.');
      if(S.pl===53&&!c.bar)n.push(`Barrier at ${S.Pb} psi, ${S.Pb-S.Pch} psi over the chamber: the inner seal leaks clean barrier liquid into the product, never the other way.`);
      if(cls==='ok'&&n.length<=1&&!n.some(x=>x.startsWith('Barrier')))n.unshift(`Seal running well: faces at ${Math.round(S.Tf)} °F${sv!=='voc'&&S.pl!==53?`, ${Math.round(vm)} °F below boiling`:''}, leakage ${S.leak<1?'vapour only':S.leak.toFixed(0)+' ml/h'}.`);}
    else n.push('Stopped. Press Start pump.');}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');}
legend();
requestAnimationFrame(frame);
select(1,false);
})();
