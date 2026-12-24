const G=5.4;
//@COMMON
const STL=['#C8D0D7','#8E99A4','#A3ADB7'],BOLT0='#8E99A4';
initSvg(null);
CO={L:-88,R:88,top:-54,bot:54,gap:14.5};
const NB=8,RB=3.9,FY=35,TGT=16.7;
const STAR=[0,4,2,6,1,5,3,7],CIRC=[0,1,2,3,4,5,6,7];
const KS={moly:0.12,dry:0.2,rust:0.3},SCT={moly:0.08,dry:0.18,rust:0.3};
const GK={sw:{y:10000,m:3,A:9.4,t0:0.175,dc:0.045,crush:30000,name:'spiral-wound'},sh:{y:4000,m:2,A:14.3,t0:0.0625,dc:0.012,crush:15000,name:'fibre sheet'}};
const S={F:new Array(NB).fill(0),seat:new Array(NB).fill(0),yl:new Array(NB).fill(false),crushed:false,q:[],qT:0,act:-1,pt:'star',lb:'moly',gk:'sw',t:0,relaxN:0,leak:[],sig:[],gap:[],passes:0,lastPass:''};
const cfg=()=>({tq:+$('tq').value,pr:+$('pr').value,hot:$('hot').checked,old:$('old').checked,scr:$('scr').checked,mis:$('mis').checked});
const rnd=()=>Math.random()*2-1;
PARTS=[
{n:1,name:'Pipe and butt welds',c:STL[1],a:()=>[-5.5,-1.6,2.1],does:'4 in schedule 80 pipe, butt-welded to the flange hubs.',fails:'Pipe pulled into place puts bending load on the joint, so one side of the gasket unloads.',tip:'Bolts should drop into the holes with the pipe hanging free. If you need a come-along, fix the supports.',spec:'NPS 4, 4.5 in OD.'},
{n:2,name:'Weld-neck flange (A)',c:'#A3ADB7',a:()=>[-0.6,-2,4.6],does:'Forged flange with a tapered hub that spreads bending stress into the pipe.',fails:'Flange rotation under bolt load if it\'s overtorqued or the wrong class.',tip:'Check the class and material stamped on the rim (e.g. A105 300#).',spec:'ASME B16.5 class 300, A105.'},
{n:3,name:'Weld-neck flange (B)',c:'#A3ADB7',a:()=>[1.9,-2.6,4.4],does:'The mating flange.',fails:'Out of parallel: uneven gasket compression.',tip:'Gap readings at 4 points should agree within about 0.030 in.',spec:'Same class and face as A.'},
{n:4,name:'Raised face and finish',c:'#C8D0D7',a:()=>[0.05,0,2.7],does:'A 1/16 in raised face concentrates bolt load on the gasket. Its spiral serrated finish bites into the gasket.',fails:'Radial scratches or dents make a leak path straight across the face. Paint or rust on the face.',tip:'Spiral-wound needs 125–250 µin; check with a finish comparator.',spec:'Raised face (RF), 125–250 µin Ra.'},
{n:5,name:'Gasket',c:'#3E86C9',a:()=>[0.3,0,3.3],does:'Fills the irregularities between the faces. Spiral-wound: steel and graphite windings with a centring ring and inner ring.',fails:'Not seated (low or uneven load), crushed (overload), relaxed (creep), reused.',tip:'Never reuse a gasket, and don\'t stick it in place with grease.',spec:'Spiral-wound 316/FG, CS outer and 316 inner ring, 0.175 in.'},
{n:6,name:'Stud bolts',c:BOLT0,a:()=>[1.9,0,3.9+0.3],does:'Fully threaded B7 studs stretch like springs and hold the joint closed.',fails:'Yielded by over-torque (permanently stretched), corroded, wrong grade.',tip:'Two threads showing past each nut. Replace yielded studs; don\'t reuse them.',spec:'3/4 in-10 UNC A193 B7, 8 per flange.'},
{n:7,name:'Heavy hex nuts',c:'#5B6670',a:()=>[2.6,0,4.5],does:'A194 2H nuts, turned against hardened washers.',fails:'Galled threads: the torque goes into friction, not preload.',tip:'Lubricate the threads and the nut face.',spec:'A194 2H, 1-1/4 in across flats.'},
{n:8,name:'Hardened washers',c:'#DCC06A',a:()=>[1.6,0,-4.5],does:'Through-hardened washers give a consistent friction surface so torque turns into preload.',fails:'Missing: the nut digs into the flange and K scatters.',tip:'Use F436 through-hardened, not soft washers.',spec:'ASTM F436.'},
{n:9,name:'Torque wrench',c:'#E08A2A',a:()=>[3.85,0,6.6],does:'Applies a set torque. Preload follows T = K × F × D.',fails:'Out of calibration; used with the wrong lubricant torque table.',tip:'Use a calibrated wrench and the torque table for the lube you are actually using.',spec:'Calibrated ±4%.'},
{n:10,name:'Bolt hole',c:'#262D34',a:()=>[-0.6,0,-3.3],does:'Holes are 1/8 in larger than the stud for clearance.',fails:'Studs binding in holes: misalignment.',tip:'A bolt that won\'t drop in tells you the pipe is strained.',spec:'7/8 in holes on a 7.88 in bolt circle.'}
];
wireUI();legend();
seg('data-pt',v=>{S.pt=v;});seg('data-lb',v=>{S.lb=v;});seg('data-gk',v=>{S.gk=v;newJoint();});
function newJoint(){S.F.fill(0);S.seat.fill(0);S.yl.fill(false);S.crushed=false;S.q=[];S.act=-1;S.passes=0;S.relaxN=0;S.lastPass='';}
function queue(p,order){order.forEach(i=>S.q.push({i,p}));S.lastPass=(p<1?Math.round(p*100)+'% ':'100% ')+(order===CIRC?'circular':(S.pt==='star'?'star':'circular'));}
$('bP1').addEventListener('click',()=>queue(0.3,S.pt==='star'?STAR:CIRC));
$('bP2').addEventListener('click',()=>queue(0.7,S.pt==='star'?STAR:CIRC));
$('bP3').addEventListener('click',()=>queue(1,S.pt==='star'?STAR:CIRC));
$('bChk').addEventListener('click',()=>queue(1,CIRC));
$('bNew').addEventListener('click',newJoint);
$('bRelax').addEventListener('click',()=>{const c=cfg();const g=S.gk==='sh';const f=(g?0.78:0.95)*(c.hot?(g?0.85:0.93):1);for(let i=0;i<NB;i++)S.F[i]*=f*(S.yl[i]?0.9:1);S.relaxN++;S.relaxMsg=4;});
function Ft(T){return T*12/(KS[S.lb]*0.75)/1000;}
function tighten(i,p){const c=cfg();const want=Ft(p*c.tq)*(1+SCT[S.lb]*rnd()*0.8);if(want<=S.F[i])return;
  let nf=want;if(nf>FY*0.95){S.yl[i]=true;nf=FY*0.95+Math.random()*0.8;}
  const d=nf-S.F[i];S.F[i]=nf;const cc=[0,0.14,0.06,0.03,0.02],k=S.gk==='sw'?1:0.8;
  for(let j=0;j<NB;j++){if(j===i)continue;const dd=Math.min((j-i+NB)%NB,(i-j+NB)%NB);S.F[j]=Math.max(0,S.F[j]-d*cc[dd]*k);}}
function sectors(){const c=cfg();const g=GK[S.gk];const hf=c.hot?0.93:1;const mis=[0,0,0,1.6,3.2,1.6,0,0];
  const Ae=23.8,out=[];for(let i=0;i<NB;i++){const Fs=(0.25*S.F[(i+NB-1)%NB]+0.5*S.F[i]+0.25*S.F[(i+1)%NB])*hf-(c.mis?mis[i]:0);
    out.push(Math.max(0,(Fs*1000-c.pr*Ae/NB)/(g.A/NB)));}return out;}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;S.relaxMsg=Math.max(0,(S.relaxMsg||0)-dt);
  if(S.q.length){S.qT+=dt;S.act=S.q[0].i;if(S.qT>0.28){S.qT=0;const o=S.q.shift();tighten(o.i,o.p);if(!S.q.length){S.passes++;S.act=-1;}}}
  const g=GK[S.gk];const sig=sectors();S.sig=sig;
  // seating memory (gasket stress with no pressure)
  const sig0=(()=>{const hf=1;const out=[];for(let i=0;i<NB;i++){const Fs=(0.25*S.F[(i+NB-1)%NB]+0.5*S.F[i]+0.25*S.F[(i+1)%NB]);out.push(Fs*1000/(g.A/NB));}return out;})();
  for(let i=0;i<NB;i++){S.seat[i]=Math.max(S.seat[i],sig0[i]);if(sig0[i]>g.crush)S.crushed=true;}
  const yNeed=g.y*(c.old?2.6:1);S.yNeed=yNeed;
  S.leak=sig.map((s,i)=>c.pr>5&&(S.seat[i]<yNeed||s<g.m*c.pr||(c.scr&&i===0)||S.crushed));
  S.gap=S.seat.map(s=>g.t0-g.dc*Math.min(1,s/(g.y*1.6))-(S.crushed?g.dc*0.6:0));}
// ---------- chart ----------
function bcol(i){const f=S.F[i];if(S.yl[i])return '#B4235A';if(f<0.3)return BOLT0;if(f>TGT*1.25)return '#B4235A';if(f>=TGT*0.9)return '#2F9E5B';return '#E2C25A';}
function chart(){const c=cfg();const g=GK[S.gk];let s=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const cx=116,cy=124,r0=30,rs=50;
  s+=`<text x="${cx}" y="14" text-anchor="middle" opacity=".8">bolt preload (kips) · ${S.pt==='star'?'star order':'circular order'}</text>`;
  s+=`<circle cx="${cx}" cy="${cy}" r="${r0+rs*TGT/30}" fill="none" stroke="#2F9E5B" stroke-dasharray="3 3"/><circle cx="${cx}" cy="${cy}" r="${r0+rs*FY/30}" fill="none" stroke="#B4235A" stroke-dasharray="2 4" opacity=".7"/><circle cx="${cx}" cy="${cy}" r="${r0-4}" fill="none" stroke="currentColor" opacity=".2"/>`;
  const ord=S.pt==='star'?STAR:CIRC;
  for(let i=0;i<NB;i++){const a=i*Math.PI/4-Math.PI/2;const ca=Math.cos(a),sa=Math.sin(a);const L=rs*Math.min(1.2,S.F[i]/30);
    s+=`<line x1="${cx+ca*r0}" y1="${cy+sa*r0}" x2="${cx+ca*(r0+L)}" y2="${cy+sa*(r0+L)}" stroke="${bcol(i)}" stroke-width="9"/>`;
    s+=`<circle cx="${cx+ca*(r0-12)}" cy="${cy+sa*(r0-12)}" r="7" fill="${S.act===i?'#E08A2A':'none'}" stroke="currentColor" stroke-width="1"/><text x="${cx+ca*(r0-12)}" y="${cy+sa*(r0-12)+3}" text-anchor="middle" font-weight="700">${i+1}</text>`;
    s+=`<text x="${cx+ca*(r0+rs*1.05+10)}" y="${cy+sa*(r0+rs*1.05+10)+3}" text-anchor="middle">${S.F[i].toFixed(1)}</text>`;}
  s+=`<text x="12" y="226" opacity=".8">order: ${ord.map(i=>i+1).join('-')}</text>`;
  s+=`<text x="12" y="240"><tspan fill="#2F9E5B">target ${TGT}</tspan> · <tspan fill="#B4235A">yield ${FY}</tspan></text>`;
  // sector stress bars
  const x0=250,x1=548,y0=26,y1=200,smax=Math.max(g.crush*1.1,20000);const Y=v=>y1-Math.min(smax,v)/smax*(y1-y0);
  s+=`<text x="${x0}" y="14" opacity=".8">gasket stress by sector (psi)</text>`;
  for(const v of [0,10000,20000,30000])if(v<=smax)s+=`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(v)+3}" text-anchor="end">${v/1000}k</text>`;
  const bw=(x1-x0)/NB;
  for(let i=0;i<NB;i++){const bx=x0+i*bw+6,h=y1-Y(S.sig[i]||0);s+=`<rect x="${bx}" y="${y1-h}" width="${bw-12}" height="${h}" fill="${S.leak[i]?'#E0533A':'#3E86C9'}"/><rect x="${bx}" y="${Y(S.seat[i])}" width="${bw-12}" height="2" fill="currentColor" opacity=".6"/><text x="${bx+(bw-12)/2}" y="${y1+12}" text-anchor="middle">${i+1}</text>`;}
  s+=`<line x1="${x0}" y1="${Y(S.yNeed||g.y)}" x2="${x1}" y2="${Y(S.yNeed||g.y)}" stroke="#2F9E5B" stroke-dasharray="4 3"/><text x="${x1}" y="${Y(S.yNeed||g.y)-3}" text-anchor="end" fill="#2F9E5B">seating y ${Math.round(S.yNeed||g.y)}${c.old?' (used gasket)':''}</text>`;
  if(c.pr>0)s+=`<line x1="${x0}" y1="${Y(g.m*c.pr)}" x2="${x1}" y2="${Y(g.m*c.pr)}" stroke="#E0533A" stroke-dasharray="4 3"/><text x="${x0+2}" y="${Y(g.m*c.pr)-3}" fill="#E0533A">m × P = ${Math.round(g.m*c.pr)}</text>`;
  s+=`<line x1="${x0}" y1="${Y(g.crush)}" x2="${x1}" y2="${Y(g.crush)}" stroke="#B4235A" stroke-dasharray="2 4"/><text x="${x1}" y="${Y(g.crush)-3}" text-anchor="end" fill="#B4235A">crush</text>`;
  s+=`<text x="${x0}" y="${y1+28}" opacity=".75">bar = now (with pressure) · tick = highest at assembly</text>`;
  $('chart').innerHTML=s+'</g>';}
// ---------- drawing ----------
const RO=2.25,RI=1.85,RF=5,RRF=3.1,TF=1.25,HUB=2.35,RH=3.0,DG=3;
function draw(){const c=cfg();const gk=GK[S.gk];let g='';
  const gT=(S.gap[0]||gk.t0)*DG,gB=(S.gap[4]||gk.t0)*DG;const xg0=0.1;
  const dx=z=>gB+(gT-gB)*(z+RF)/(2*RF);
  const B=p=>[xg0+dx(p[2])+p[0],p[1],p[2]];
  const hullB=pts=>hull(sc(pts.map(B)));
  const xHB=(x0,x1,r)=>hullB(arc(a=>[x0,-r*Math.sin(a),r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),r*Math.cos(a)],0,180,22)));
  const hubA=hull(sc(arc(a=>[-TF-HUB,-RO*Math.sin(a),RO*Math.cos(a)],0,180,22).concat(arc(a=>[-TF,-RH*Math.sin(a),RH*Math.cos(a)],0,180,22))));
  const hubB=hullB(arc(a=>[0.1+TF+HUB,-RO*Math.sin(a),RO*Math.cos(a)],0,180,22).concat(arc(a=>[0.1+TF,-RH*Math.sin(a),RH*Math.cos(a)],0,180,22)));
  const yb=i=>-RB*Math.sin(i*Math.PI/4),zb=i=>RB*Math.cos(i*Math.PI/4);
  const hexX=(x0,x1,yc,zc,r)=>arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,6).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,6));
  // A side pipe & hub & flange (back half)
  g+=part(1,polyS(xH(-7,-TF-HUB-0.25,RO),`fill="#A3ADB7" ${ES}`)+polyS(xH(-TF-HUB-0.25,-TF-HUB+0.05,RO+0.12),`fill="#7E8893" ${ES}`));
  g+=part(2,poly(hubA,`fill="#B9C1C9" ${ES}`)+polyS(xH(-TF,0,RF),`fill="#C8D0D7" ${ES}`)+polyS(xH(0,0.1,RRF),`fill="#DDE2E6" ${ES}`));
  // gasket back half
  g+=part(5,poly(hull(sc(arc(a=>[0.1,-3.6*Math.sin(a),3.6*Math.cos(a)],0,180,22).concat(arc(a=>[0.1+gT*0.5+gB*0.5,-3.6*Math.sin(a),3.6*Math.cos(a)],0,180,22)))),`fill="${S.gk==='sw'?'#C9A227':'#7FA8C9'}" ${ES}`));
  // B flange, hub, pipe
  g+=part(3,poly(xHB(0,0.1,RRF),`fill="#DDE2E6" ${ES}`)+poly(xHB(0.1,0.1+TF,RF),`fill="#C8D0D7" ${ES}`)+poly(hubB,`fill="#B9C1C9" ${ES}`));
  g+=part(1,poly(xHB(0.1+TF+HUB-0.05,0.1+TF+HUB+0.25,RO+0.12),`fill="#7E8893" ${ES}`)+poly(xHB(0.1+TF+HUB+0.25,7,RO),`fill="#A3ADB7" ${ES}`));
  // back-half bolts: B-side stud ends and nuts (furthest first)
  for(const i of [2,1,3]){const y=yb(i),z=zb(i);const xf=xg0+dx(z)+0.1+TF;
    g+=part(8,poly(hull(sc(arc(a=>[xf,y+0.7*Math.cos(a),z+0.7*Math.sin(a)],0,360,16).concat(arc(a=>[xf+0.12,y+0.7*Math.cos(a),z+0.7*Math.sin(a)],0,360,16)))),`fill="#DCC06A" ${ES}`));
    g+=part(7,poly(hull(sc(hexX(xf+0.12,xf+0.87,y,z,0.72))),`fill="${S.act===i?'#E08A2A':'#6E7F90'}" ${ES}`));
    g+=part(6,poly(hull(sc(arc(a=>[xf+0.87,y+0.37*Math.cos(a),z+0.37*Math.sin(a)],0,360,14).concat(arc(a=>[xf+1.15,y+0.37*Math.cos(a),z+0.37*Math.sin(a)],0,360,14)))),`fill="${bcol(i)}" ${ES}`));}
  // bore interior
  g+=polyS([[-7,0,-RI],[-TF-HUB,0,-RI],[0.1,0,-RI],[0.1+gB+TF+HUB+0.1,0,-RI],[7.2,0,-RI],[7.2,0,RI],[0.1+gT+TF+HUB+0.1,0,RI],[0.1,0,RI],[-7,0,RI]],`fill="${C.interior}"`);
  // cut sections: A
  const secA=sgn=>[[-7,0,sgn*RI],[-TF-HUB,0,sgn*RI],[-TF-HUB,0,sgn*RO],[-TF,0,sgn*RH],[-TF,0,sgn*RF],[0,0,sgn*RF],[0,0,sgn*RRF],[0.1,0,sgn*RRF],[0.1,0,sgn*RI*1.02]].map(p=>p);
  g+=part(1,cutS([[-7,0,RI],[-TF-HUB-0.25,0,RI],[-TF-HUB-0.25,0,RO],[-7,0,RO]])+cutS([[-7,0,-RI],[-TF-HUB-0.25,0,-RI],[-TF-HUB-0.25,0,-RO],[-7,0,-RO]])
    +polyS([[-TF-HUB-0.3,0,RO],[-TF-HUB+0.1,0,RO],[-TF-HUB-0.1,0,RO+0.25]],`fill="#5B6670"`)+polyS([[-TF-HUB-0.3,0,-RO],[-TF-HUB+0.1,0,-RO],[-TF-HUB-0.1,0,-RO-0.25]],`fill="#5B6670"`));
  g+=part(2,cutS([[-TF-HUB-0.25,0,RI],[0.1,0,RI],[0.1,0,RRF],[0,0,RRF],[0,0,RF],[-TF,0,RF],[-TF,0,RH],[-TF-HUB-0.25,0,RO]])+cutS([[-TF-HUB-0.25,0,-RI],[0.1,0,-RI],[0.1,0,-RRF],[0,0,-RRF],[0,0,-RF],[-TF,0,-RF],[-TF,0,-RH],[-TF-HUB-0.25,0,-RO]]));
  // B section
  const cutB=pts=>cutS(pts.map(B));
  g+=part(3,cutB([[0,0,RI],[TF+HUB+0.25,0,RI],[TF+HUB+0.25,0,RO],[TF+0.1,0,RH],[TF+0.1,0,RF],[0.1,0,RF],[0.1,0,RRF],[0,0,RRF]])+cutB([[0,0,-RI],[TF+HUB+0.25,0,-RI],[TF+HUB+0.25,0,-RO],[TF+0.1,0,-RH],[TF+0.1,0,-RF],[0.1,0,-RF],[0.1,0,-RRF],[0,0,-RRF]]));
  g+=part(1,cutB([[TF+HUB+0.25,0,RI],[7.1,0,RI],[7.1,0,RO],[TF+HUB+0.25,0,RO]])+cutB([[TF+HUB+0.25,0,-RI],[7.1,0,-RI],[7.1,0,-RO],[TF+HUB+0.25,0,-RO]]));
  // raised face highlight (A face line)
  g+=part(4,`<path d="${path3([[0.1,0,RI],[0.1,0,RRF]])}" stroke="${c.scr?'#B4235A':'#F2F0EA'}" stroke-width="1.6"/><path d="${path3([[0.1,0,-RI],[0.1,0,-RRF]])}" stroke="#F2F0EA" stroke-width="1.6"/>`+(c.scr?tYp(-1.4,0,2.55,'SCRATCH',1.8,'#B4235A'):''));
  // gasket in section (top & bottom)
  const gsec=(sgn,gg)=>{if(S.gk==='sw'){return polyS([[0.1,0,sgn*(RI+0.1)],[0.1+gg,0,sgn*(RI+0.1)],[0.1+gg,0,sgn*2.4],[0.1,0,sgn*2.4]],`fill="#C8D0D7" ${ES}`)
      +polyS([[0.1,0,sgn*2.4],[0.1+gg,0,sgn*2.4],[0.1+gg,0,sgn*3.0],[0.1,0,sgn*3.0]],`fill="url(#sw)" ${ES}`)+polyS([[0.1+gg*0.15,0,sgn*3.0],[0.1+gg*0.85,0,sgn*3.0],[0.1+gg*0.85,0,sgn*3.6],[0.1+gg*0.15,0,sgn*3.6]],`fill="#C9A227" ${ES}`);}
    return polyS([[0.1,0,sgn*(RI+0.05)],[0.1+gg,0,sgn*(RI+0.05)],[0.1+gg,0,sgn*3.55],[0.1,0,sgn*3.55]],`fill="${S.crushed?'#5A7FA3':'#7FA8C9'}" ${ES}`);};
  g+=part(5,gsec(1,gT)+gsec(-1,gB));
  // cut bolts: top (0) and bottom (4)
  for(const i of [0,4]){const z=zb(i);const sg=Math.sign(z);const xf=xg0+dx(z)+0.1+TF;const col=bcol(i);
    g+=part(10,polyS([[-TF,0,z-0.44],[xf,0,z-0.44],[xf,0,z+0.44],[-TF,0,z+0.44]],`fill="${C.interior}"`));
    g+=part(6,polyS([[-TF-0.12-0.75-0.28,0,z-0.375],[xf+1.15,0,z-0.375],[xf+1.15,0,z+0.375],[-TF-0.12-0.75-0.28,0,z+0.375]],`fill="${col}" ${ES}`)+(()=>{let t='';for(let x=-2.3;x<xf+1.1;x+=0.2)t+=`<path d="${path3([[x,0,z-0.375],[x+0.1,0,z+0.375]])}" stroke="#2a2f35" stroke-width=".3" opacity=".5"/>`;return t;})());
    g+=part(8,cutS([[-TF-0.12,0,z-0.7],[-TF,0,z-0.7],[-TF,0,z-0.375],[-TF-0.12,0,z-0.375]])+cutS([[-TF-0.12,0,z+0.375],[-TF,0,z+0.375],[-TF,0,z+0.7],[-TF-0.12,0,z+0.7]])+cutS([[xf,0,z-0.7],[xf+0.12,0,z-0.7],[xf+0.12,0,z-0.375],[xf,0,z-0.375]])+cutS([[xf,0,z+0.375],[xf+0.12,0,z+0.375],[xf+0.12,0,z+0.7],[xf,0,z+0.7]]));
    const nut=(x0,x1)=>polyS([[x0,0,z-0.72],[x1,0,z-0.72],[x1,0,z-0.375],[x0,0,z-0.375]],`fill="${S.act===i?'#E08A2A':'#6E7F90'}" ${ES}`)+polyS([[x0,0,z+0.375],[x1,0,z+0.375],[x1,0,z+0.72],[x0,0,z+0.72]],`fill="${S.act===i?'#E08A2A':'#6E7F90'}" ${ES}`);
    g+=part(7,nut(-TF-0.87,-TF-0.12)+nut(xf+0.12,xf+0.87));}
  // torque wrench on active bolt (drawn at top nut position as reference, or on the active visible nut)
  {const i=S.act>=0&&S.act<=4?S.act:0;{const y=yb(i),z=zb(i),xf=xg0+dx(z)+0.1+TF+0.5;
     g+=part(9,poly(hull(sc(arc(a=>[xf+0.4,y+0.55*Math.cos(a),z+0.55*Math.sin(a)],0,360,14).concat(arc(a=>[xf+1.3,y+0.55*Math.cos(a),z+0.55*Math.sin(a)],0,360,14)))),`fill="#7E8893" ${ES}`)+boxS(xf+1.3,xf+1.7,y-0.35,y+0.35,z-0.35,z+4,['#E2C25A','#B08D1C','#E08A2A'])+tXp(xf+1.72,y,z+2.2,'TORQUE',1.4,'#3A4048'));}
}
  // leaks
  if(S.leak.some(x=>x)){const ph=S.t*6;S.leak.forEach((lk,i)=>{if(!lk)return;const th=i*Math.PI/4;let yy=-3.65*Math.sin(th),zz=3.65*Math.cos(th);if(yy>0.01){yy=0;zz=zz>=0?3.65:-3.65;}const xm=0.1+(gT+gB)/4;const sev=Math.min(1,(c.pr/300));
    for(let k=0;k<5;k++){const tt=((ph+k*0.21)%1);const zz2=zz+Math.sign(zz||1)*tt*2.4*sev,yy2=yy-tt*0.6;g+=polyS(circ(0,0,0.16+tt*0.35,8).map(p=>[xm+p[0]+tt*0.6*(k%2?1:-1),yy2,zz2+p[2]]),`fill="#9FC7E8" opacity="${0.85-tt*0.7}"`);}});}
  $('dyn').innerHTML=g;}
// add a spiral-wound hatch pattern
(()=>{const d=svg.querySelector('defs');d.insertAdjacentHTML('beforeend','<pattern id="sw" patternUnits="userSpaceOnUse" width="1.6" height="1.6"><rect width="1.6" height="1.6" fill="#8E99A4"/><rect width=".8" height="1.6" fill="#3A4048"/></pattern>');})();
// ---------- ui ----------
function ui(){const c=cfg();const g=GK[S.gk];$('tqV').textContent=c.tq+' ft·lb → '+Ft(c.tq).toFixed(1)+' kips';$('prV').textContent=c.pr+' psig';
  const mn=Math.min(...S.F),mx=Math.max(...S.F);$('roB').textContent=mn.toFixed(1)+'–'+mx.toFixed(1)+' kips';
  const smin=Math.min(...S.sig);$('roG').textContent=Math.round(smin)+' / '+Math.round(Math.max(g.m*c.pr,0))+' psi';
  $('roP').textContent=Math.round((S.gap[0]||g.t0)*1000)+' / '+Math.round((S.gap[4]||g.t0)*1000)+' mils';
  const nl=S.leak.filter(x=>x).length;$('roL').textContent=c.pr<=5?(mx<0.3?'Open':'Not pressurised'):(nl?'LEAKING ('+nl+' of 8)':'Tight');
  const ns=[];let cls='ok';const rate=c.hot?605:740;
  if(S.q.length)ns.push(`Tightening bolt ${S.act+1}: ${S.lastPass} pass.`);
  if(S.relaxMsg>0)ns.push(S.gk==='sh'?'24 hours later: the fibre sheet gasket has crept and relaxed, and bolt load has dropped about 20%'+(c.hot?' (more when hot)':'')+'.':'24 hours later: spiral-wound gaskets relax only a little (about 5%).');
  if(mx<0.3&&!S.q.length)ns.push(`Joint open with a new ${g.name} gasket. Make it up in passes: 30%, 70%, 100%, then a check pass.`);
  if(S.yl.some(x=>x)){cls='warn';ns.push(`Stud${S.yl.filter(x=>x).length>1?'s':''} ${S.yl.map((y,i)=>y?i+1:0).filter(x=>x).join(', ')} yielded: ${c.tq} ft·lb with ${S.lb==='moly'?'moly (K 0.12)':S.lb} gives ${Ft(c.tq).toFixed(0)} kips, past the B7 yield of ${FY} kips. Replace them.`);}
  if(S.crushed){cls='warn';ns.push(`Gasket crushed: stress went over ${g.crush} psi. ${S.gk==='sh'?'The sheet has extruded and lost its resilience.':'The windings have collapsed.'}`);}
  if(mx>=TGT*0.5&&!S.q.length){const spread=(mx-mn)/Math.max(1,mx);if(spread>0.25){cls='warn';ns.push(`Bolt loads uneven (${mn.toFixed(1)}–${mx.toFixed(1)} kips): the bolts tightened first were unloaded by their neighbours${S.pt==='circ'?', and going round the circle pulls the flange over toward one side':''}. Another circular check pass at 100% evens them out.`);}
    else if(mn<TGT*0.8&&S.lb!=='moly'){cls='warn';ns.push(`Low preload: ${c.tq} ft·lb with ${S.lb==='dry'?'dry threads (K 0.20)':'rusty threads (K about 0.30)'} only makes ${Ft(c.tq).toFixed(1)} kips. Most of the torque is lost to friction.`);}}
  if(c.pr>rate){cls='warn';ns.push(`${c.pr} psig is above the class 300 rating (${rate} psig at ${c.hot?'500':'100'} °F). That's only OK as a hydrotest (up to 1,125 psig).`);}
  if(c.pr>5){if(nl){cls='warn';const why=[];S.leak.forEach((l,i)=>{if(!l)return;if(c.scr&&i===0)why.push('a radial scratch at bolt 1 gives a straight leak path');else if(S.seat[i]<S.yNeed)why.push(`sector ${i+1} was never seated (needs ${Math.round(S.yNeed)} psi)`);else if(S.crushed)why.push('the gasket is crushed');else why.push(`sector ${i+1} unloaded below m × P`);});
      ns.push(`Leaking at ${c.pr} psig: ${[...new Set(why)].slice(0,3).join('; ')}.`+(c.old?' A used gasket has already taken its set and won\'t reseat.':'')+(c.mis?' Misalignment pulls the joint open near bolt 5.':''));}
    else ns.push(`Tight at ${c.pr} psig: lowest gasket stress ${Math.round(smin)} psi, above the ${Math.round(g.m*c.pr)} psi needed (m ${g.m} × P).`);}
  if(c.mis&&mx>0.3&&!nl)ns.push('Misaligned pipe: the bolts are bending the pipe into line, so less load reaches the gasket near bolt 5.');
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,2);
select(5,false);
})();
