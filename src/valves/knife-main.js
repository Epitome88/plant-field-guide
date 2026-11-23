const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x,y,z);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cut([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24)));
const vCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,14).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,14)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,12).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,12)));
const BR=C.brass,BRD='#8F7518',BLK='#1B1D1F',MUD='#6B5A45';
const RB=11,BW=12.5,BH=42,ZC=-12.2,TRAV=23.8,TURNS=13,SL=40;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=(p,p1,sl)=>lerpC(sl?'#C9C2B2':'#BBD5EE',sl?'#6E5B3E':'#245E9E',p1>0?p/p1:0);
const svg=$('rig');
const BOLT=[112.5,157.5,202.5,247.5].map(a=>[16.5*Math.cos(a*D),16.5*Math.sin(a*D)]);
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern>
<marker id="ahw" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#fff"/></marker></defs>`;
st+=poly([[-40,-30,-24],[40,-30,-24],[40,10,-24],[-40,10,-24]],`fill="currentColor" opacity=".035"`);
let s12=poly(xH(-26,-9,13),`fill="${C.steel}" ${ES}`);for(const b of BOLT)s12+=poly(xCyl(-11,-9,b[0],b[1],1.7),`fill="${C.steelD}" ${ES}`);s12+=poly(xH(-9,-5,20),`fill="${C.steel}" ${ES}`);
st+=part(12,s12);
st+=part(1,poly(xH(-5,5,18),`fill="${C.steel}" ${ES}`)+box(-6,6,-15,0,18,27,[C.steelL,C.steel,'#B9C1C9']));
st+=part(6,box(-1.5,1.5,-17,-14,27,62,[C.steelL,C.steel,'#B9C1C9'])+box(-3,3,-17,0,62,65,[C.steelL,C.steel,'#B9C1C9']));
let s12b=poly(xH(5,9,20),`fill="${C.steel}" ${ES}`);for(const b of BOLT)s12b+=poly(xCyl(9,11,b[0],b[1],1.7),`fill="${C.steelD}" ${ES}`);s12b+=poly(xH(9,26,13),`fill="${C.steel}" ${ES}`);
st+=part(12,s12b);
st+=`<g id="dyn"></g><g id="co"></g>`;
svg.innerHTML=st;

const S={tv:13,ph:0,fl:'slurry',stt:'metal',dr:'ok',hb:0,flushed:false,dirty:true,msg:'',msgT:0,flushAnim:0,stuck:false};
const SEAT={metal:['Machined ring on the body. Line pressure pushes the blade sideways onto it.','Eroded by slurry; leaks if pressure comes from the wrong side.','Check the arrow or "seat side" marking against the real pressure direction.','Integral metal seat; unidirectional.'],
 res:['Elastomer ring that the blade squeezes into; seals in both directions.','Cut by sharp solids; hardens with heat.','Pick the elastomer for the fluid and temperature.','EPDM, NBR or natural rubber; often replaceable.']};
const zbOf=tv=>ZC+tv/TURNS*TRAV;
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',a:()=>[5,0,-16],does:'Short wafer body with the bore, the seat and a slot for the blade; the packing box is cast on top. No bonnet.',fails:'Solids pack into the bottom pocket; erosion around the seat.',tip:'Wafer bodies are thin: support heavy actuators and don\'t let the pipe hang on the valve.',spec:'CF8M or ductile iron; bonnetless.'},
{n:2,name:'Blade (knife)',c:'#C9A227',a:()=>S.zb<6?[0.7,-4,S.zb+4]:[0.7,0,30.5],does:'Stainless plate with a bevelled, sharpened bottom edge that cuts through solids as it closes.',fails:'Scored, bent by forcing it shut on packed solids, or eroded when throttled.',tip:'A scored blade ruins new packing: polish or replace the blade first.',spec:'316 stainless; hardened or chrome-plated for abrasive service.'},
{n:3,name:'Seat',c:'#8F7518',a:()=>[2.2,0,-10],does:()=>SEAT[S.stt][0],fails:()=>SEAT[S.stt][1],tip:()=>SEAT[S.stt][2],spec:()=>SEAT[S.stt][3]},
{n:4,name:'Packing',c:'#1B1D1F',a:()=>[-3.5,0,22],does:'Square braided rings that seal around the flat blade.',fails:'Wears and leaks: the most common knife gate problem.',tip:'Adjust little and often, while cycling the valve.',spec:'PTFE, synthetic fibre or graphite braid; 3–5 rings.'},
{n:5,name:'Gland follower',c:'#A3ADB7',a:()=>[6.5,0,28],does:'Presses the packing down; adjusted with nuts on studs.',fails:'Cocked by uneven tightening, so one side leaks.',tip:'Keep the gap equal on both sides as you tighten.',spec:'—'},
{n:6,name:'Yoke',c:'#A3ADB7',a:()=>[1.5,-15.5,46],does:'Posts and top plate that carry the yoke nut above the packing.',fails:'Bent by forcing the handwheel.',tip:'On many designs the yoke unbolts to give room for repacking.',spec:'Steel posts or a cast yoke.'},
{n:7,name:'Stem (rising)',c:'#C9A227',a:()=>[1.5,0,S.zb+BH+14],does:'Threaded stem that rises and falls with the blade, showing its position.',fails:'Threads worn, bent or full of dirt.',tip:'Fit a stem cover in dirty areas and keep the threads greased.',spec:'Stainless, acme thread.'},
{n:8,name:'Yoke nut',c:'#8F7518',a:()=>[2.2,0,63.5],does:'Bronze nut turned by the handwheel; drives the stem up and down.',fails:'Worn threads give backlash.',tip:'Grease it through the fitting on the yoke plate.',spec:'Bronze.'},
{n:9,name:'Handwheel',c:'#3A4148',a:()=>[10.4,-6,67.4],does:'Fixed to the yoke nut: it turns but doesn\'t rise.',fails:'Forced shut to "make sure", which bends the blade.',tip:'If it won\'t close, open it a little and flush. Don\'t use a wheel key.',spec:'Counter-clockwise opens.'},
{n:10,name:'Flush port',c:'#7E8893',a:()=>[0,0,-19.5],does:'Tapped holes in the bottom of the body for flushing water, plugged when not used.',fails:'Blocked with solids; plugs seized.',tip:'Flush with the valve slightly open just before closing in slurry.',spec:'1/2–1 in NPT.'},
{n:11,name:'Blade clevis',c:'#8F7518',a:()=>[2,0,S.zb+BH+1.5],does:'Pins the stem to the top of the blade.',fails:'Worn pin gives lost motion; a sheared pin leaves the blade behind.',tip:'Stem moves but the flow doesn\'t change? Check the clevis pin.',spec:'Stainless pin and clevis.'},
{n:12,name:'Mating flanges and bolting',c:'#7E8893',a:()=>[-9,0,18],does:'The pipe flanges each side; through-bolts clamp the wafer body.',fails:'Uneven bolting distorts the body and seat.',tip:'Check the valve\'s flange drilling (ASME, AWWA, metric) before ordering bolts.',spec:'—'},
{n:13,name:'Flow path',c:'#3E86C9',a:()=>[18,0,-5],does:'With the blade fully out, a clear, nearly full-bore path.',fails:'Throttling erodes the seat and blade and makes the blade chatter.',tip:'Run it fully open or fully closed.',spec:'K about 0.2 fully open.'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;const tx=v=>typeof v==='function'?v():v;
function callouts(){const colX={L:-80,R:92};let co='';const top=-98,bot=34;
  const all=PARTS.map(p=>({p,A:P(...p.a())})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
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
function select(n,dim=true){sel=n;svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));showDetail();}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
const segBind=(attr,key)=>document.querySelectorAll(`[data-${attr}]`).forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll(`[data-${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S[key]=b.dataset[attr];S.dirty=true;if(key==='fl'&&S.fl==='water'){S.hb=0;}showDetail();}));
segBind('fl','fl');segBind('st','stt');segBind('dr','dr');
$('close').addEventListener('click',()=>{$('turns').value=0;});
$('open').addEventListener('click',()=>{$('turns').value=13;});
$('flush').addEventListener('click',()=>{S.msgT=performance.now();S.flushAnim=performance.now();
  if(S.fl==='water'){S.msg='Flushed: nothing has settled in clean water.';S.flushed=true;return;}
  if(S.zb>-9.6){S.hb=0;S.flushed=true;S.stuck=false;S.msg='Flushed with the blade part open: the settled solids have been washed out of the seat area. Close it now.';}
  else{S.hb*=0.5;S.msg='Flushing against a closed blade only clears part of it. Open the valve a turn or two, flush, then close.';}});

// ---------- model ----------
const G2=2*32.174,AP=0.2006,AIN=28.3,SF=0.15,WR=6.5;
const cfg=()=>({turns:+$('turns').value,p1:+$('p1').value,pack:$('pack').checked,seat:$('seat').checked,fl:S.fl,st:S.stt,dr:S.dr});
const segFrac=h=>{h=Math.max(0,Math.min(2*RB,h));const R=RB;if(h<=0)return 0;const A=R*R*Math.acos((R-h)/R)-(R-h)*Math.sqrt(Math.max(0,2*R*h-h*h));return A/(Math.PI*R*R);};
function hyd(zb,c){const a=segFrac(zb+RB);const KL=(c.p1/0.433)*G2/100-0.2;
  let leakK=0;
  if(a<=1e-4){let q=0;if(c.st==='metal')q+=c.dr==='rev'?3:0.15;if(c.seat)q+=1.5;q*=Math.sqrt(c.p1/60);return {a:0,Q:q,v:0,dPv:c.p1,K:Infinity,leak:q};}
  const Cc=0.62+0.38*a*a*a,K=Math.pow(1/(Cc*a)-1,2)+0.2,v=Math.sqrt(c.p1/0.433*G2/(KL+K)),Q=v*AP*448.8,dPv=K*v*v/G2*0.433;return {a,Q,v,dPv,K,vj:v/(Cc*a),leak:0};}
function thrust(zb,c,h,closing){const mu=c.st==='metal'?0.25:0.35,load=h.a>0?h.dPv:c.p1,cover=1-h.a;
  let F=mu*load*AIN*cover+(c.pack?250:700);
  if(closing&&zb<-10.4)F+=c.st==='metal'?600:1500;if(closing&&S.stuck)F+=4500;return F;}
let last=performance.now(),uiT=0,coT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.tv;const rate=RM?100:3.5;let tgt=c.turns;
  const minTv=S.hb>0?(-RB+S.hb-ZC)/TRAV*TURNS:0;
  if(tgt<minTv){tgt=minTv;S.stuck=c.turns<minTv-0.05;}else S.stuck=false;
  S.tv+=Math.max(-rate*dt,Math.min(rate*dt,tgt-S.tv));S.closing=S.tv<prev-1e-4||S.stuck;
  const zbPrev=zbOf(prev);S.zb=zbOf(S.tv);
  if(c.fl==='slurry'){if(S.zb>3)S.flushed=false;
    if(!S.flushed&&zbPrev>-8&&S.zb<=-8&&S.hb<0.1){S.hb=2.6;}}
  if(S.msg&&ts-S.msgT>8000)S.msg='';
  S.h=hyd(S.zb,c);draw(c,dt);
  if(ts-coT>120&&(Math.abs(S.tv-prev)>1e-4||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const h=S.h,p1=c.p1,sl=c.fl==='slurry',rev=c.dr==='rev';
  const pUp=p1,pDn=h.a>0?Math.max(0,p1-h.dPv):0,pL=rev?pDn:pUp,pR=rev?pUp:pDn;
  const zb=S.zb,zt=zb+BH,bx=rev&&c.st==='metal'?-0.6:0;
  let g='';
  g+=part(13,poly(xH(-26,-0.8,RB),`fill="${pc(pL,p1,sl)}"`)+poly(xH(0.8,26,RB),`fill="${pc(pR,p1,sl)}"`));
  // blade back face (visible through bore)
  const bot=y=>zb+(BW-Math.sqrt(Math.max(0,BW*BW-y*y)));
  const X0=0.7+bx,clip=(lo,hi)=>{const L=[],R=[];for(let k=0;k<=24;k++){const y=-BW*k/24,a=lo(y),b=hi(y);if(b>a+0.05){L.push([X0,y,a]);R.push([X0,y,b]);}}return L.length>1?L.concat(R.reverse()):null;};
  const pa=clip(y=>bot(y),y=>Math.min(zt,Math.abs(y)<RB?Math.sqrt(RB*RB-y*y):-99)),pb=clip(y=>Math.max(29,bot(y)),y=>zt);
  let bl='';for(const pp of [pa,pb])if(pp)bl+=poly(pp,`fill="${BR}" ${ES}`);
  g+=part(2,bl);
  // solids buildup
  if(S.hb>0.05){const zh=-RB+S.hb,w=Math.sqrt(Math.max(0,RB*RB-zh*zh));g+=part(13,poly([[-5,0,zh],[5,0,zh],[5,-w,zh],[-5,-w,zh]],`fill="#8A7759" ${ES}`)+rY(-5,5,-RB-1.3,zh,`fill="${MUD}"`));}
  // particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,h.v*0.12))%1;
  let f='';const dir=rev?-1:1;
  if(h.Q>1&&h.a>0){const n=30,zTop=Math.min(RB-1,zb-0.5);for(let k=0;k<n;k++){let u=(S.ph+k/n+((k*37)%11)/110)%1;if(dir<0)u=1-u;const x=-26+52*u,fr=(((k*53)%15))/14,zz=-RB+1+fr*(RB*2-2);const z=Math.abs(x)<6?Math.min(zz,-RB+1+fr*Math.max(0.5,zTop+RB-1)):zz;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${sl?1:0.85}" fill="${sl?'#E9DFC9':'#fff'}" opacity=".85"/>`;}}
  if(h.a===0&&h.leak>0.2&&!RM){for(let k=0;k<6;k++){const u=((performance.now()/900)+k/6)%1,x=dir*(1+u*14),z=-RB+1.5+u;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".7" fill="#fff" opacity=".9"/>`;}}
  if(performance.now()-S.flushAnim<1800&&!RM){for(let k=0;k<10;k++){const u=((performance.now()/300)+k/10)%1,x=((k%5)-2)*1.6,z=-RB-1+u*6;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".9" fill="#CFE6FA"/>`;}}
  g+=part(13,f);
  // cut: pipes/flanges
  let pf='';for(const s of [-1,1]){const xa=s<0?[-26,-9]:[9,26],xf=s<0?[-9,-5]:[5,9];pf+=cutY(xa[0],xa[1],RB,13)+cutY(xa[0],xa[1],-13,-RB)+cutY(xf[0],xf[1],RB,20)+cutY(xf[0],xf[1],-20,-RB)+rY(s<0?-5.3:5,s<0?-5:5.3,RB,17,`fill="${BLK}"`)+rY(s<0?-5.3:5,s<0?-5:5.3,-17,-RB,`fill="${BLK}"`);}
  g+=part(12,pf);
  // cut: body (with blade slot and bottom pocket)
  const TOP=[[-5,RB],[-0.8,RB],[-0.8,18],[-3.5,18],[-3.5,25.5],[-6,25.5],[-6,18],[-5,18]],TOPR=TOP.map(p=>[-p[0],p[1]]);
  const BOT=[[-5,-18],[-1.2,-18],[-1.2,-12.6],[-0.8,-12.6],[-0.8,-RB],[-5,-RB]],BOTR=BOT.map(p=>[-p[0],p[1]]);
  g+=part(1,cut(Y0(TOP))+cut(Y0(TOPR))+cut(Y0(BOT))+cut(Y0(BOTR))+rY(-0.8,0.8,-12.9,-RB,`fill="${S.hb>0.05?MUD:pc(p1*0.5,p1,sl)}"`));
  g+=part(10,rY(-1.2,1.2,-18,-12.9,`fill="${C.steelD}" ${ES}`)+rY(-2.4,2.4,-20.4,-18,`fill="${C.steelD}" ${ES}`));
  // seat
  let sv='';if(c.st==='metal'){sv+=rY(0.75,2.2,RB-1.4,RB,`fill="${BRD}" ${ES}`)+rY(0.75,2.2,-RB,-RB+1.4,`fill="${BRD}" ${ES}`);}
  else{for(const s of [-1,1])sv+=rY(s<0?-2:0.75,s<0?-0.75:2,RB-1.3,RB,`fill="${BLK}"`)+rY(s<0?-2:0.75,s<0?-0.75:2,-RB,-RB+1.3,`fill="${BLK}"`);}
  if(c.seat)sv+=`<path d="${path3([[1.2,0,-RB+0.2],[1.9,0,-RB+1.1],[1.2,0,-RB+1.3]])}" fill="none" stroke="#B4235A" stroke-width=".6"/>`;
  g+=part(3,sv);
  // blade cut strip
  const BL=[[-0.7+bx,zb+1.6],[0.7+bx,zb],[0.7+bx,zt],[-0.7+bx,zt]];
  g+=part(2,poly(Y0(BL),`fill="${BR}" ${ES}`)+poly(Y0(BL),`fill="url(#hatchB)"`));
  // packing & gland
  g+=part(4,rY(-3.5,-0.8,18.3,25.5,`fill="${BLK}"`)+rY(0.8,3.5,18.3,25.5,`fill="${BLK}"`));
  const GL=[[0.8,25.5],[3.5,25.5],[3.5,27],[6.5,27],[6.5,29],[0.8,29]];
  g+=part(5,poly(Y0(GL),`fill="${C.steelL}" ${ES}`)+poly(Y0(GL.map(p=>[-p[0],p[1]])),`fill="${C.steelL}" ${ES}`)+rY(-5.6,-4.8,24,31.5,`fill="#5B6670" ${ES}`)+rY(4.8,5.6,24,31.5,`fill="#5B6670" ${ES}`)+rY(-6.2,-4.2,29,30.6,`fill="#5B6670" ${ES}`)+rY(4.2,6.2,29,30.6,`fill="#5B6670" ${ES}`));
  if(c.pack&&!RM){let lk='';for(let k=0;k<3;k++){const u=((performance.now()/1100)+k/3)%1;const q=P(1.2,0,29-u*9);lk+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(0.9*(1-u*0.4)).toFixed(2)}" fill="${sl?'#9C8A6A':'#6FA7DA'}"/>`;}g+=part(4,lk);}
  // clevis, stem
  g+=part(11,rY(-2,2,zt,zt+3,`fill="${BRD}" ${ES}`)+`<circle cx="${r1(P(0,0,zt+1.5)[0])}" cy="${r1(P(0,0,zt+1.5)[1])}" r="0.8" fill="#2a2f35"/>`);
  let sh=rY(-1.5,1.5,zt+3,zt+3+SL,`fill="${BR}" ${ES}`);for(let z=Math.max(zt+8,30);z<zt+3+SL-1;z+=1.3)sh+=`<path d="${path3([[-1.5,0,z],[1.5,0,z+0.6]])}" stroke="#7a6014" stroke-width=".35"/>`;
  sh+=rY(-1.9,1.9,zt+3+SL,zt+4+SL,`fill="${BRD}" ${ES}`);
  g+=part(7,sh);
  // yoke plate cut + nut
  g+=part(6,cutY(-3,-2.2,62,65)+cutY(2.2,3,62,65));
  g+=part(8,rY(-2.2,-1.5,61,66.5,`fill="${BRD}" ${ES}`)+rY(1.5,2.2,61,66.5,`fill="${BRD}" ${ES}`));
  // handwheel
  const zr=67.4,Rw=12,ang=S.tv*2*Math.PI;const ring=r=>arc(a=>[r*Math.cos(a),r*Math.sin(a),zr],0,360,40);
  let w=`<path d="${path3(ring(Rw))}Z" fill="none" stroke="#2a2f35" stroke-width="3.2"/><path d="${path3(ring(Rw))}Z" fill="none" stroke="#5B6670" stroke-width="2"/>`;
  for(let k=0;k<3;k++){const a=ang+k*2*Math.PI/3;w+=`<path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#2a2f35" stroke-width="2"/><path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#5B6670" stroke-width="1.1"/>`;}
  w+=poly(hull(arc(a=>[3.2*Math.cos(a),3.2*Math.sin(a),zr-0.8],0,360,14).concat(arc(a=>[3.2*Math.cos(a),3.2*Math.sin(a),zr+0.8],0,360,14))),`fill="#5B6670" ${ES}`);
  g+=part(9,w);
  // stem above wheel (redraw so it shows through hub)
  if(zt+3+SL>zr+0.8){g+=part(7,poly(hull(arc(a=>[1.5*Math.cos(a),1.5*Math.sin(a),zr+0.8],0,360,12).concat(arc(a=>[1.5*Math.cos(a),1.5*Math.sin(a),zt+4+SL],0,360,12))),`fill="${BR}" ${ES}`)+poly(arc(a=>[1.9*Math.cos(a),1.9*Math.sin(a),zt+4+SL],0,360,12),`fill="${BRD}" ${ES}`));}
  const ax=rev?[-14,-22]:[-22,-14];
  g+=`<path d="${path3([[ax[0],0,-6.5],[ax[1],0,-6.5]])}" stroke="#fff" stroke-width="1.4" marker-end="url(#ahw)"/>`+tYp(-18,0.1,-4.3,'FLOW',2.1,'#fff');
  g+=tYp(17,0.1,-15,'6"  KGV  '+(c.st==='metal'?'MS':'RS'),2.1,'#2a2f35');
  $('dyn').innerHTML=g;
}
function ui(c){
  const h=S.h,F=thrust(S.zb,c,h,true),Fo=thrust(S.zb,c,h,false),rim=Math.max(4,(S.closing?F:Fo)*SF/WR);
  $('turnsV').textContent=c.turns.toFixed(1)+' turns';$('p1V').textContent=c.p1+' psig';
  $('roL').textContent=(S.tv/TURNS*6.5).toFixed(1)+' in · '+(h.a*100).toFixed(0)+' %';
  $('roF').textContent=h.Q.toFixed(h.Q<10?1:0)+' gpm · '+(h.a>0?h.dPv.toFixed(h.dPv<10?1:0):c.p1)+' psi';
  $('roV').textContent=h.a>0?(h.vj).toFixed(1)+' ft/s':'—';
  $('roR').textContent=(S.closing?F:Fo).toFixed(0)+' lbf · '+rim.toFixed(0)+' lbf';
  const n=[];let cls='ok';
  if(S.msg)n.push(S.msg);
  if(S.stuck){cls='warn';n.push(`The blade has hit solids packed in the bottom of the body and stopped ${((S.hb)/RB*3).toFixed(1)} in short. Forcing it bends the blade. Open it a turn or two and flush the seat area.`);}
  if(h.a===0){n.push(`Closed: ${c.p1} psi held.`);
    if(c.st==='metal'&&c.dr==='rev'){cls='warn';n.push(`Pressure is on the seat side: it pushes the blade away from the metal seat, which passes about ${h.leak.toFixed(1)} gpm. Turn the valve round to match the arrow, or use a bidirectional resilient-seated valve.`);}
    else if(c.st==='metal')n.push(`Pressure holds the blade on the metal seat. A small leak (about ${h.leak.toFixed(2)} gpm here) is normal and allowed for metal-seated knife gates.`);
    else n.push('The blade is squeezed into the resilient seat: tight shutoff in either direction.');
    if(c.seat){cls='warn';n.push('The damaged seat adds to the leak.');}}
  else{n.push(`${(h.a*100).toFixed(0)} % open: ${h.Q.toFixed(0)} gpm, ${h.dPv.toFixed(h.dPv<10?1:0)} psi across the valve.`);
    if(h.a<0.85&&h.a>0){cls='warn';n.push(`Throttling: about ${h.vj.toFixed(0)} ft/s jets under the blade${c.fl==='slurry'?' with solids in it':''}. The blade chatters and the seat erodes. Use a V-port knife gate to throttle.`);}
    if(c.fl==='slurry'&&S.zb>3&&!S.flushed)n.push('Solids are settling in the bottom of the body. Flush before closing.');}
  if(c.pack){cls='warn';n.push('Packing leaking along the blade.');}
  if(rim>80){cls='warn';n.push(`About ${rim.toFixed(0)} lbf on the rim: fit a bevel gear or cylinder for this duty.`);}
  if(/Flushing against/.test(S.msg))cls='warn';
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
requestAnimationFrame(frame);
select(1,false);
})();
