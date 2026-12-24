const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x,y,z);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="600" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>pts.map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>poly([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const cutY=(x0,x1,z0,z1)=>cut([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const vH=(r,z0,z1)=>hull(arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,28).concat(arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,28)));
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,24)));
const MX=pts=>pts.map(p=>[-p[0],p[1]]),MZ=pts=>pts.map(p=>[p[0],-p[1]]);
const BR=C.brass,BRD='#8F7518',PTFE='#EDE9DC',BLK='#1B1D1F',GRIP='#B23A3A';
const R=18,LV=40;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const pc=(p,p1)=>lerpC('#BBD5EE','#245E9E',p1>0?p/p1:0);
const svg=$('rig');
// ---------- static back layer ----------
let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern>
<pattern id="hatchB" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(80,60,10,.35)" stroke-width=".8"/></pattern></defs>`;
st+=poly([[-62,-34,-34],[62,-34,-34],[62,14,-34],[-62,14,-34]],`fill="currentColor" opacity=".035"`);
st+=part(3,poly(xH(-54,-49,20),`fill="${C.steel}" ${ES}`)+poly(xH(49,54,20),`fill="${C.steel}" ${ES}`));
st+=part(2,poly(xH(-49,-22,13),`fill="${C.steel}" ${ES}`)+poly(xH(-22,-18,30),`fill="${C.steelD}" ${ES}`));
st+=part(1,poly(xH(-18,30,26),`fill="${C.steel}" ${ES}`)+poly(xH(30,49,13),`fill="${C.steel}" ${ES}`));
for(const a of [40,90,140]){const r=a*D;st+=part(2,poly(arc(t=>[-18,-27*Math.sin(r)+1.3*Math.cos(t),27*Math.cos(r)+1.3*Math.sin(t)],0,360,10),`fill="${C.steelD}" ${ES}`)+poly(arc(t=>[-16.5,-27*Math.sin(r)+1.6*Math.cos(t),27*Math.cos(r)+1.6*Math.sin(t)],0,360,6),`fill="#5B6670" ${ES}`));}
st+=part(1,poly(vH(9,26,38),`fill="${C.steel}" ${ES}`));
st+=part(9,box(-14,14,-14,0,38,42,[C.steelL,C.steel,'#B9C1C9']));
st+=part(11,box(9,13,-13,-9,42,46,[C.steelL,C.steel,'#B9C1C9']));
const OUT=[[-54,-20],[-49,-20],[-49,-13],[-32,-13],[-29,-22],[-22,-22],[-22,-30],[-18,-30],[-18,-26],[-10,-28],[10,-28],[24,-25],[30,-20],[32,-13],[49,-13],[49,-20],[54,-20],[54,20],[49,20],[49,13],[32,13],[30,20],[24,25],[9,28],[9,38],[14,38],[14,42],[-14,42],[-14,38],[-9,38],[-9,28],[-18,26],[-18,30],[-22,30],[-22,22],[-29,22],[-32,13],[-49,13],[-49,20],[-54,20]];
st+=part(1,cut(Y0(OUT)));
const ECT=[[-49,9],[-49,13],[-32,13],[-29,22],[-22,22],[-22,30],[-20,30],[-20,9]];
st+=part(2,cut(Y0(ECT))+cut(Y0(MZ(ECT)))+rY(-20.5,-19.5,20.6,30,`fill="${BLK}"`)+rY(-20.5,-19.5,-30,-20.6,`fill="${BLK}"`));
st+=part(3,cutY(-54,-49,9,20)+cutY(-54,-49,-20,-9)+cutY(49,54,9,20)+cutY(49,54,-20,-9));
st+=`<g id="dyn"></g>`;
st+=`<g id="co"></g>`;
svg.innerHTML=st;

// ---------- parts ----------
const leverDir=()=>S.psi;
const PARTS=[
{n:1,name:'Body',c:'#A3ADB7',side:'R',a:()=>[26,0,-21],does:'Pressure-retaining shell around the ball and seats. In a two-piece valve the ball and seats go in from one end before the end connector is fitted.',fails:'Cracks when water trapped in the cavity freezes; corrosion at the body joint.',tip:'A closed ball valve traps liquid around the ball. Drain the cavity on idle valves that can freeze.',spec:'WCB, CF8M, forged A105; Class 150–2500.'},
{n:2,name:'End connector and body joint',c:'#7E8893',side:'L',a:()=>[-20,0,-25],does:'Bolts or screws into the body, holds the upstream seat in its pocket and carries one end of the valve.',fails:'Body joint gasket leaks after heat cycles or uneven bolt torque.',tip:'Two-piece valves come out of the line to be rebuilt; three-piece valves swing out between their ends.',spec:'Graphite or spiral-wound gasket.'},
{n:3,name:'Flanged ends',c:'#A3ADB7',side:'L',a:()=>[-54,0,16],does:'Connect to the pipe.',fails:'Misaligned piping strains the body, which can raise torque and cause leaks.',tip:'Support the pipe and any actuator; the valve shouldn\'t carry the piping.',spec:'ASME B16.5 RF; face-to-face to ASME B16.10.'},
{n:4,name:'Ball',c:'#C9A227',side:'R',a:()=>[S.xc+9,0,-13],does:'Polished sphere with a bore through it. Turning it 90° opens or closes the valve.',fails:'Scored by weld slag or debris; hard coating chipped on metal-seated balls.',tip:'Flush new lines before the first closure: slag trapped between ball and seat ruins both.',spec:'316 SS, chrome or nickel plated; carbide coated for metal seats.'},
{n:5,name:'Seat rings',c:'#EDE9DC',side:'L',a:()=>[-15.5,0,S.rb+3],does:'Soft rings in pockets on each side of the ball. Preload and line pressure press them onto the ball to seal.',fails:'Cut by debris, eroded by throttling, cold-flowed, or swollen by the wrong fluid.',tip:'Check that the seat material suits the fluid and temperature, not just the pressure.',spec:'PTFE, RPTFE, PEEK; metal on severe service.'},
{n:6,name:'Stem (blowout-proof) and thrust washer',c:'#C9A227',side:'R',a:()=>[3,0,46],does:'Turns the ball through a tang in its slot. The shoulder sits inside the body under a thrust washer, so pressure can\'t push the stem out.',fails:'Tang or slot wears so the lever moves before the ball does; twisted by an oversized actuator.',tip:'Never remove the stem nut or gland under pressure. On older valves without a blowout-proof stem, the stem can shoot out.',spec:'17-4 PH or 316; anti-static spring between stem and ball.'},
{n:7,name:'Stem seals',c:'#1B1D1F',side:'L',a:()=>[-6,0,34],does:'Packing rings or O-rings that seal around the stem.',fails:'Weep as they wear or after many cycles.',tip:'A small snug on the stem nut or gland often stops a weep; plan a repack.',spec:'PTFE V-rings, graphite (fire safe), FKM O-rings.'},
{n:8,name:'Gland and stem nut',c:'#C9A227',side:'R',a:()=>[8.5,0,43.5],does:'Compresses the stem seals; the stem nut also holds the lever on.',fails:'A loose nut lets the lever slip on the flats; overtightening raises torque.',tip:'Use a lock tab or second nut on valves that vibrate.',spec:'—'},
{n:9,name:'Mounting pad',c:'#A3ADB7',side:'L',a:()=>[-11,-7,42],does:'Flat pad with a standard bolt pattern for a gearbox or actuator.',fails:'Bracket bolts loosen; actuator and stem out of line.',tip:'Pads are sized F05, F07, F10 and so on. Order the actuator to match the pad and the stem drive.',spec:'ISO 5211.'},
{n:10,name:'Lever',c:GRIP,side:()=>S.psi>48?'L':'R',a:()=>{const r=S.psi*D;return [33*Math.cos(r),33*Math.sin(r),48.5];},does:'Turns the stem a quarter turn. Along the pipe means open; across the pipe means closed.',fails:'Fitted 90° off after a repair so it reads backwards; bent by cheater bars.',tip:'If the lever and the flow disagree, read the flats or slot on the stem top.',spec:'Gear operators are common from about 6 in or on high-pressure valves.'},
{n:11,name:'Travel stop',c:'#A3ADB7',side:'R',a:()=>[13,-11,45],does:'Stops the lever at fully open and fully closed.',fails:'A bent or worn stop lets the ball over-travel or stop short, and it leaks.',tip:'On actuated valves, set the actuator stops so the ball lands square.',spec:'—'},
{n:12,name:'Body cavity',c:'#7FA9D6',side:'R',a:()=>[13.5,0,-14],does:'Space around the ball between the two seats. When the valve is closed it\'s sealed off.',fails:'Trapped liquid expands when heated or freezes and cracks the body.',tip:'Lock out and depressurise the line first. Then set the valve half open so the cavity drains before you take it apart.',spec:'Cavity relief needed with double-piston seats.'},
{n:13,name:'Trunnion, bearings, seat springs',c:'#8F7518',side:'R',show:()=>S.ds==='trun',a:()=>[3.5,0,-23],does:'Trunnion design only: the ball is held top and bottom in bearings, and springs push the seats onto the ball.',fails:'Bearing wear raises torque; springs weaken or seats stick in their pockets.',tip:'Seat sealant fittings are for emergency sealing, not routine greasing.',spec:'Common from about 6 in up, and at Class 600 and above.'},
{n:14,name:'Body bleed',c:'#7E8893',side:'R',a:()=>[12,0,-31],does:'Drain or bleed on the body cavity, used to drain the valve and for the double block and bleed test.',fails:'Plugged with debris, so it looks as if the seats are holding when they aren\'t.',tip:'Open slowly and point it at a safe drain.',spec:'1/2 in NPT plug or needle valve.'},
{n:15,name:'Flow path (bore)',c:'#3E86C9',side:'R',a:()=>[40,0,0],does:'Straight through when open: almost no restriction on a full-port valve.',fails:'When part open, jets past the edge of the bore erode the seats.',tip:'Don\'t use a standard ball valve to throttle.',spec:'K ≈ 0.05 full port; 0.5–1 reduced port.'}
];
const leg=$('legend');
leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="false"><span class="chip">${p.n}</span><span>${p.name}</span><span class="sw" style="background:${p.c};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');
let sel=1;
const sideOf=p=>typeof p.side==='function'?p.side():p.side;
function callouts(){const colX={L:-80,R:92};let co='';const top=-64,bot=58;
  for(const side of ['L','R']){
    const list=PARTS.filter(p=>sideOf(p)===side&&(!p.show||p.show())).map(p=>({p,A:P(...p.a())})).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+17,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${o.p.name}"><line class="lead" x1="${r1(bx+dx/L*7.5)}" y1="${r1(by+dy/L*7.5)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="10" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="7.4"/><text x="${bx}" y="${r1(by+2.6)}" text-anchor="middle" style="font-size:7.4px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function select(n,dim=true){sel=n;const p=PARTS[n-1];
  if(n===13&&dim&&S.ds!=='trun'){setDs('trun');}
  svg.classList.toggle('focus',dim);reSel();
  leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===n?'true':'false'));
  $('dNum').textContent=`Part ${n} of ${PARTS.length}`;$('dName').textContent=p.name;$('dDoes').textContent=p.does;$('dFails').textContent=p.fails;$('dTip').textContent=p.tip;$('dSpec').textContent=p.spec;}
svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}));
$('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
$('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));
function setDs(v){document.querySelectorAll('[data-ds]').forEach(o=>o.setAttribute('aria-pressed',o.dataset.ds===v?'true':'false'));S.ds=v;S.dirty=true;}
document.querySelectorAll('[data-ds]').forEach(b=>b.addEventListener('click',()=>setDs(b.dataset.ds)));
document.querySelectorAll('[data-pt]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-pt]').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));S.dirty=true;}));
$('close').addEventListener('click',()=>{$('ang').value=0;});
$('open').addEventListener('click',()=>{$('ang').value=90;});

// ---------- model ----------
const G2=2*32.174,AP=0.0884,LEVER_IN=14;
const cfg=()=>({ang:+$('ang').value,p1:+$('p1').value,ds:document.querySelector('[data-ds][aria-pressed="true"]').dataset.ds,full:document.querySelector('[data-pt][aria-pressed="true"]').dataset.pt==='full',bleed:$('bleed').checked,seat:$('seat').checked,lever:$('lever').checked,pack:$('pack').checked});
const lens=d=>d>=2?0:(2*Math.acos(d/2)-(d/2)*Math.sqrt(4-d*d))/Math.PI;
function hyd(open,c,full){full=full??c.full;const crack=full?12:22,b2=full?1:0.5625;
  const x=Math.max(0,Math.min(1,(open-crack)/(90-crack)));const a=lens(2*(1-x));
  const KL=(c.p1/0.433)*G2/100-0.05;
  if(a<=1e-4)return {a:0,A:0,Q:0,dPv:c.p1,v:0,K:Infinity,x};
  const Cc=0.62+0.38*a*a*a,K=Math.pow(1/(Cc*a*b2)-1,2)+0.05;
  const v=Math.sqrt(c.p1/0.433*G2/(KL+K)),Q=v*AP*448.8,dPv=K*v*v/G2*0.433;return {a,A:a*b2,Q,dPv,v,K,x};}
function torque(h,c){const rm=c.full?2.57:2.07,As=Math.PI*rm*rm,dp=h.a>0?h.dPv:c.p1,pk=c.pack?30:80;
  if(c.ds==='float')return 0.08*dp*As*rm+(c.full?250:175)+pk;
  return 0.12*0.15*dp*As*rm+0.08*dp*As*1.0+150+pk;}
const S={ang:90,psi:0,phi:0,xc:0,rb:9,Pc:150,ph:0,ds:'float',dirty:true,tleak:0};
const ballOpen=(ang,c)=>c.lever?90-ang:ang;
function chart(c){
  const x0=48,x1=540,y0=14,y1=180,X=t=>x0+t/90*(x1-x0);const Qm=hyd(90,c,true).Q*1.08,Y=q=>y1-q/Qm*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let k=0;k<=4;k++){const q=Qm/1.08*k/4;g+=`<line x1="${x0}" y1="${Y(q)}" x2="${x1}" y2="${Y(q)}" stroke="currentColor" opacity=".08"/><text x="${x0-4}" y="${Y(q)+3}" text-anchor="end">${q.toFixed(0)}</text>`;}
  for(let t=0;t<=90;t+=15)g+=`<text x="${X(t)}" y="${y1+12}" text-anchor="middle">${t}°</text>`;
  g+=`<text x="${x1}" y="${y1+24}" text-anchor="end" opacity=".7">ball opening angle</text><text x="${x0}" y="${y0-3}" opacity=".7">gpm</text>`;
  const curve=f=>{let d='';for(let t=0;t<=90;t+=1)d+=(t?'L':'M')+X(t).toFixed(1)+','+Y(hyd(t,c,f).Q).toFixed(1);return d;};
  g+=`<path d="${curve(!c.full)}" fill="none" stroke="#9AA4AE" stroke-width="1.6" stroke-dasharray="5 3"/><path d="${curve(c.full)}" fill="none" stroke="#3E86C9" stroke-width="2.4"/>`;
  const bo=ballOpen(c.ang,c),h=hyd(bo,c);g+=`<circle cx="${X(bo)}" cy="${Y(h.Q)}" r="4.5" fill="#B4235A" stroke="#fff"/>`;
  g+=`<g transform="translate(${x0+12},${y0+12})"><line x1="0" y1="0" x2="16" y2="0" stroke="#3E86C9" stroke-width="2.4"/><text x="20" y="3">${c.full?'full port (this valve)':'reduced port (this valve)'}</text><line x1="0" y1="14" x2="16" y2="14" stroke="#9AA4AE" stroke-width="1.6" stroke-dasharray="5 3"/><text x="20" y="17">${c.full?'reduced port':'full port'}</text></g>`;
  $('chart').innerHTML=g+'</g>';
}
let last=performance.now(),uiT=0,coT=0;const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
function frame(ts){const c=cfg();const dt=Math.max(0,Math.min(0.1,(ts-last)/1000));last=ts;
  const prev=S.ang;const rate=RM?1000:180;S.ang+=Math.max(-rate*dt,Math.min(rate*dt,c.ang-S.ang));
  S.psi=90-S.ang;S.phi=c.lever?S.psi+90:S.psi;S.rb=c.full?9:6.75;
  const bo=ballOpen(S.ang,c),h=hyd(bo,c);S.h=h;
  // cavity pressure
  let tgt=null,ki=0,kd=0,kb=c.bleed?3:0;
  if(h.a>0){S.Pc+=(c.p1-h.dPv/2-S.Pc)*Math.min(1,dt*8);}
  else{if(c.ds==='float'){ki=c.seat?2:0.6;kd=c.seat?2:0;}else{ki=c.seat?2:0;}
    S.Pc+=(ki*(c.p1-S.Pc)-kd*S.Pc-kb*S.Pc)*Math.min(0.4,dt*2);}
  S.Pc=Math.max(0,Math.min(c.p1*1.02,S.Pc));
  S.Qb=c.bleed?(h.a>0?2.4:0.6)*Math.sqrt(S.Pc/100):0;
  const shiftT=(c.ds==='float'&&h.a===0)?1.1*Math.min(1,c.p1/300):0;S.xc+=(shiftT-S.xc)*Math.min(1,dt*6);
  draw(c,dt);
  if(ts-coT>120&&(Math.abs(S.ang-prev)>1e-3||S.dirty)){coT=ts;S.dirty=false;callouts();}
  if(ts-uiT>250){uiT=ts;ui(c);}
  requestAnimationFrame(frame);}
function draw(c,dt){
  const h=S.h,rb=S.rb,xc=S.xc,p1=c.p1,p2=h.a>0?Math.max(0,p1-h.dPv):0,trun=c.ds==='trun';
  const xs=z=>Math.sqrt(Math.max(0,R*R-z*z));
  let g='';
  // cavity
  const cav=arc(t=>[Math.max(-19.5,Math.min(19.5,20.5*Math.cos(t))),20.5*Math.sin(t)],0,360,60);
  let cv=poly(Y0(cav),`fill="${pc(S.Pc,p1)}"`)+rY(-6.5,6.5,18,27.5,`fill="${pc(S.Pc,p1)}"`)+rY(9.3,10.7,-28.5,-19,`fill="${pc(S.Pc,p1)}"`);
  if(trun)cv+=rY(-4.5,4.5,-26,-19,`fill="${pc(S.Pc,p1)}"`)+rY(-21.4,-19.5,rb+0.5,rb+4.5,`fill="${pc(S.Pc,p1)}"`)+rY(-21.4,-19.5,-rb-4.5,-rb-0.5,`fill="${pc(S.Pc,p1)}"`)+rY(19.5,21.4,rb+0.5,rb+4.5,`fill="${pc(S.Pc,p1)}"`)+rY(19.5,21.4,-rb-4.5,-rb-0.5,`fill="${pc(S.Pc,p1)}"`);
  g+=part(12,cv);
  // passages
  g+=part(15,rY(-54,-11,-9,9,`fill="${pc(p1,p1)}"`)+rY(11,54,-9,9,`fill="${pc(p2,p1)}"`));
  if(!c.full){const T=[[-30,9],[-19.6,rb],[-19.6,9]];g+=part(2,cut(Y0(T))+cut(Y0(MZ(T))))+part(1,cut(Y0(MX(T)))+cut(Y0(MX(MZ(T)))));}
  // seats
  const seat=[[-19.5,rb],[-xs(rb),rb],[-xs(rb+2.5),rb+2.5],[-xs(rb+5),rb+5],[-19.5,rb+5]];
  const sAt=`fill="${PTFE}" ${ES}`;
  let sv=poly(Y0(seat),sAt)+poly(Y0(MZ(seat)),sAt)+poly(Y0(MX(seat)),sAt)+poly(Y0(MX(MZ(seat))),sAt);
  if(c.seat){const sx=(trun?-1:1)*(xs(rb+0.8)+0.3);sv+=`<path d="${path3([[sx,0,rb],[sx+(trun?-1.2:1.2),0,rb+1.4],[sx,0,rb+2.4]])}" fill="none" stroke="#B4235A" stroke-width=".7"/>`;}
  g+=part(5,sv);
  if(trun){let sp='';for(const sx of [-1,1])for(const sz of [-1,1]){const zc=sz*(rb+2.5),pts=[];for(let k=0;k<=6;k++)pts.push([sx*(19.6+k*0.3),0,zc+(k%2?1.4:-1.4)]);sp+=`<path d="${path3(pts)}" fill="none" stroke="#5B6670" stroke-width=".6"/>`;}g+=part(13,sp);}
  // ball
  const ball=arc(t=>[xc+R*Math.cos(t),R*Math.sin(t)],0,360,72);
  const sp=Math.abs(Math.sin(S.phi*D)),R1=[],L1=[];
  for(let k=0;k<=24;k++){const z=-rb*0.999+2*rb*0.999*k/24;const w=Math.min(Math.sqrt(Math.max(0,rb*rb-z*z))/Math.max(sp,1e-4),xs(z));R1.push([xc+w,z]);L1.push([xc-w,z]);}
  const bore=R1.concat(L1.reverse());
  let bv=poly(Y0(ball),`fill="${BR}" ${ES}`)+poly(Y0(ball),`fill="url(#hatchB)"`)+rY(xc-3,xc+3,14.5,18.2,`fill="${BRD}" ${ES}`);
  g+=part(4,bv);
  g+=part(15,poly(Y0(bore),`fill="${h.a>0?pc((p1+p2)/2,p1):pc(S.Pc,p1)}" ${ES}`));
  // trunnion
  if(trun)g+=part(13,rY(xc-3.5,xc+3.5,-25.5,-17,`fill="${BR}" ${ES}`)+rY(-4.5,-3.5,-25.5,-20,`fill="${BLK}"`)+rY(3.5,4.5,-25.5,-20,`fill="${BLK}"`));
  // flow particles
  if(!RM)S.ph=(S.ph+dt*Math.min(3,h.v*0.12))%1;
  let f='';if(h.Q>0.5){const n=34,sc=rb/9*Math.sqrt(Math.max(h.a,0.05));for(let k=0;k<n;k++){const u=(S.ph+k/n+((k*37)%11)/110)%1,x=-54+108*u,zb=(((k*53)%15)-7)/7*7.2,z=Math.abs(x)<19?zb*sc:zb;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".85" fill="#fff" opacity=".85"/>`;}}
  // seat leak (floating, closed, damaged seat)
  if(h.a===0&&c.seat&&c.ds==='float'&&!RM){for(let k=0;k<6;k++){const u=((performance.now()/900)+k/6)%1,x=15+u*16,z=rb+0.5-u*2;const q=P(x,0,z);f+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r=".7" fill="#fff" opacity=".9"/>`;}}
  g+=part(15,f);
  // stem, thrust washer, packing, gland
  g+=part(6,rY(-3,3,14.6,54,`fill="${BR}" ${ES}`)+rY(-5.5,5.5,23,26.5,`fill="${BR}" ${ES}`)+rY(-6.5,6.5,26.5,27.5,`fill="${PTFE}" ${ES}`)+`<path d="${path3([[-3,0,44.5],[-3,0,54]])}" stroke="#7a6014" stroke-width=".5"/>`);
  g+=part(7,rY(-6,-3,30.5,38,`fill="${BLK}"`)+rY(3,6,30.5,38,`fill="${BLK}"`));
  const GL=[[3,38],[6,38],[6,42],[8.5,42],[8.5,44.5],[3,44.5]];
  g+=part(8,poly(Y0(GL),`fill="${C.steelL}" ${ES}`)+poly(Y0(MX(GL)),`fill="${C.steelL}" ${ES}`));
  // bleed plug
  let bl=rY(8,12,-33,-28,`fill="${C.steelD}" ${ES}`)+rY(9.3,10.7,-36,-33,`fill="${C.steelD}" ${ES}`)+rY(6.5,13.5,-34.6,-33.8,`fill="#5B6670" ${ES}`);
  if(S.Qb>0.02&&!RM){const n=Math.min(10,3+Math.round(S.Qb*6));for(let k=0;k<n;k++){const u=((performance.now()/(500))+k/n)%1,x=10+((k%3)-1)*u*3,z=-36-u*7;const q=P(x,0,z);bl+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(0.9-u*0.4).toFixed(2)}" fill="#6FA7DA"/>`;}}
  g+=part(14,bl);
  // lever
  const r=S.psi*D,cs=Math.cos(r),sn=Math.sin(r),M=(a,b,z)=>[a*cs-b*sn,a*sn+b*cs,z];
  const outl=[[-4.5,-4.5],[4.5,-4.5],[4.5,-2],[LV,-2],[LV,2],[4.5,2],[4.5,4.5],[-4.5,4.5]];
  const top=outl.map(p=>M(p[0],p[1],49)),bot=outl.map(p=>M(p[0],p[1],47.6));
  let lv=poly(hull(top.concat(bot)),`fill="#5B6670" ${ES}`)+poly(top,`fill="#8A949D" ${ES}`);
  const gr=[[26,-2.6],[LV+0.6,-2.6],[LV+0.6,2.6],[26,2.6]];const gt=gr.map(p=>M(p[0],p[1],49.6)),gb=gr.map(p=>M(p[0],p[1],47));
  lv+=poly(hull(gt.concat(gb)),`fill="#7E2626" ${ES}`)+poly(gt,`fill="${GRIP}" ${ES}`);
  lv+=poly([M(-4.5,-4.5,47.6),M(-4.5,-6.5,47.6),M(-4.5,-6.5,44),M(-4.5,-4.5,44)],`fill="#5B6670" ${ES}`);
  g+=part(10,lv);
  // stem top with flats and nut
  const hex=(z)=>arc(t=>[4*Math.cos(t+r),4*Math.sin(t+r),z],0,360,6);
  g+=part(6,poly(hull(arc(t=>[2.4*Math.cos(t),2.4*Math.sin(t),49],0,360,16).concat(arc(t=>[2.4*Math.cos(t),2.4*Math.sin(t),55],0,360,16))),`fill="${BR}" ${ES}`));
  g+=part(8,poly(hull(hex(49).concat(hex(52))),`fill="${C.steelD}" ${ES}`)+poly(hex(52),`fill="${C.steelL}" ${ES}`));
  {const rr=S.phi*D,a=[2.6*Math.cos(rr),2.6*Math.sin(rr),55.1],b=[-2.6*Math.cos(rr),-2.6*Math.sin(rr),55.1];g+=part(6,poly(arc(t=>[2.4*Math.cos(t),2.4*Math.sin(t),55],0,360,16),`fill="${BR}" ${ES}`)+`<path d="${path3([a,b])}" stroke="#2a2f35" stroke-width=".9"/>`);}
  // stem leak
  if(c.pack&&!RM){for(let k=0;k<3;k++){const u=((performance.now()/1200)+k/3)%1;const q=P(6,0,44-u*8);g+=`<circle cx="${r1(q[0])}" cy="${r1(q[1])}" r="${(0.9*(1-u*0.5)).toFixed(2)}" fill="#6FA7DA"/>`;}}
  // flow arrow
  g+=`<defs><marker id="ah" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="4" markerHeight="4" orient="auto"><path d="M0,0 L6,3 L0,6 Z" fill="#B4235A"/></marker></defs><path d="${path3([[-46,0,30],[-34,0,30]])}" stroke="#B4235A" stroke-width="1.6" marker-end="url(#ah)"/>`+tYp(-40,0.1,32.5,'FLOW',2.4,'#B4235A');
  g+=tYp(36,0.1,-17,'4"  CL300  '+(c.full?'FB':'RB'),2.6,'#2a2f35');
  $('dyn').innerHTML=g;
}
function ui(c){
  const bo=ballOpen(c.ang,c),h=hyd(bo,c),T=torque(h,c),F=T/LEVER_IN;
  $('angV').textContent=c.ang+'° '+(c.ang===0?'(closed)':c.ang===90?'(open)':'');$('p1V').textContent=c.p1+' psig';
  $('roA').textContent=bo.toFixed(0)+'° · '+(h.A*100).toFixed(0)+' %';
  const leakQ=(h.a===0&&c.seat&&c.ds==='float')?1.2*Math.sqrt(c.p1/100):0;
  $('roF').textContent=(h.a>0?h.Q.toFixed(0):leakQ.toFixed(1))+' gpm · '+(h.a>0?h.dPv.toFixed(h.dPv<10?2:0):c.p1)+' psi';
  $('roT').textContent=T.toFixed(0)+' in-lb · '+F.toFixed(0)+' lbf';
  $('roC').textContent=S.Pc.toFixed(0)+' psi · '+(c.bleed?S.Qb.toFixed(2)+' gpm':'bleed shut');
  chart(c);
  const n=[];let cls='ok';
  if(c.lever&&c.ang!==bo){cls='warn';n.push(`The lever says ${c.ang>=60?'open':c.ang<=30?'closed':'part open'}, but the ball is ${bo>=60?'open':bo<=Math.max(12,30)?'closed':'part open'}: the lever is on the flats 90° off. Read the slot on the stem top.`);}
  if(h.a===0){n.push(`Closed: ${c.p1} psi held.`);
    if(c.ds==='float'){n.push('Pressure has pushed the floating ball onto the downstream seat (the shift is exaggerated).');
      if(c.seat){cls='warn';n.push(`The damaged downstream seat passes about ${leakQ.toFixed(1)} gpm.`);}}
    else{n.push('The ball stays put on its trunnions; the spring-loaded upstream seat seals.');if(c.seat&&!c.bleed)n.push('The damaged upstream seat has filled the cavity to line pressure, but the downstream seat still holds. The leak doesn\'t show until you bleed the cavity.');}
    if(c.bleed){if(S.Qb>0.05){if(c.ds==='float')n.push(`The bleed keeps running (${S.Qb.toFixed(2)} gpm): a floating ball's upstream seat isn't a block. This valve can't give double block and bleed.`);else{cls='warn';n.push(`The bleed won't stop (${S.Qb.toFixed(2)} gpm): the upstream seat is leaking. This valve fails the DBB test.`);}}
      else if(c.ds==='trun')n.push('Bleed test passed: the cavity has bled down and stays at zero, so both seats are holding (double block and bleed).');}
    else if(S.Pc>c.p1*0.5&&c.ds==='trun'&&!c.seat)n.push(`Line pressure is trapped in the cavity (${S.Pc.toFixed(0)} psi). Open the bleed to test the seats.`);}
  else{n.push(`${bo.toFixed(0)}° open: ${h.Q.toFixed(0)} gpm, ${h.dPv.toFixed(h.dPv<10?2:0)} psi across the valve.`);
    if(bo<60&&h.dPv>20){cls='warn';n.push('Throttling: the flow jets past the edge of the bore onto the seats. Soft seats erode and the valve won\'t seal when closed.');}
    const sig=(c.p1+14.7-0.34)/Math.max(h.dPv,0.01);if(h.dPv>5&&sig<2){cls='warn';n.push(`Cavitation likely (σ ≈ ${sig.toFixed(2)}).`);}
    if(c.bleed){cls='warn';n.push('Bleed open on an open valve: it sprays at line pressure. Close it.');}}
  if(F>100){cls='warn';n.push(`About ${F.toFixed(0)} lbf on the ${LEVER_IN} in lever: too much by hand. Fit a gear operator or actuator.`);}
  else if(h.a===0&&c.ds==='float'&&c.p1>=300)n.push('Floating ball torque rises steeply with pressure. Try the trunnion design.');
  if(c.pack){cls='warn';n.push('Stem seals weeping.');}
  $('status').className='status '+cls;$('status').textContent=n.join(' ');
}
requestAnimationFrame(frame);
select(1,false);
})();
