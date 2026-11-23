const G=2.3;
//@COMMON
const BLT='#2A2D30',MAT='#8B6B3E',ROL='#A3ADB7';
initSvg([[-28,-10,-13],[26,-10,-13],[26,8,-13],[-28,8,-13]]);
CO={L:-86,R:86,top:-54,bot:54,gap:14};
const S={run:false,v:0,trk:0,cb:0,trip:'',t:0,ph:0,tr:[],trT:0,slipT:0,Th:80,cord:false};
const cfg=()=>({tph:+$('tph').value,tw:+$('tw').value,oc:$('oc').checked,im:$('im').checked,nc:$('nc').checked,wt:$('wt').checked,si:$('si').checked});
const XT=-22,XH=18,ZC=4,ZR=-3.4,VN=400;
PARTS=[
{n:1,name:'Belt',c:BLT,a:()=>[2,S.trk*0.3-2.8,ZC+1.4],does:'Fabric-ply or steel-cord rubber belt carrying the material.',fails:'Edge damage from mistracking; cover wear; splice failure.',tip:'Inspect the splice every shutdown.',spec:'36 in, 3-ply, 400 fpm.'},
{n:2,name:'Head (drive) pulley',c:ROL,a:()=>[XH+1.4,0,ZC+1.6],does:'Driven pulley with rubber lagging that grips the belt.',fails:'Worn lagging: slip.',tip:'Ceramic lagging grips best when wet.',spec:'24 in, lagged.'},
{n:3,name:'Gearmotor drive',c:'#4E7DB0',a:()=>[XH,-8,ZC+2],does:'Motor and reducer turning the head pulley.',fails:'Overload on start-up with a full belt.',tip:'Soft starts and VFDs reduce belt and splice stress at start.',spec:'40 hp.'},
{n:4,name:'Tail pulley',c:ROL,a:()=>[XT-1.6,0,ZC-1],does:'Return end; often a wing pulley to shed material.',fails:'Material packed on it steers the belt.',tip:'—',spec:'—'},
{n:5,name:'Troughing idlers',c:ROL,a:()=>[-4,4.4,ZC+0.6],does:'Three-roll sets that shape the belt into a trough.',fails:'Seized rolls wear the belt and can start fires.',tip:'Impact idlers under the loading point.',spec:'35° trough, 4 ft spacing.'},
{n:6,name:'Return idlers',c:ROL,a:()=>[-10,4,ZR-0.8],does:'Flat rolls supporting the empty return belt.',fails:'Carryback build-up steers the belt.',tip:'Use rubber-disc or self-cleaning return idlers in sticky material.',spec:'—'},
{n:7,name:'Gravity take-up',c:'#5B6670',a:()=>[8,0,-10],does:'A counterweight hanging on a take-up pulley keeps the slack side tight automatically.',fails:'Too light: drive slips. Too heavy: overloads the splice and bearings. Weight on the ground: no tension.',tip:'Check it hasn\'t bottomed out or hit its stops.',spec:'—'},
{n:8,name:'Loading chute and skirtboards',c:'#8E99A4',a:()=>[-16,-3,ZC+6],does:'Places material on the belt and contains it until it settles.',fails:'Off-centre loading pushes the belt sideways; worn skirt rubber spills.',tip:'Centre the load and match its speed to the belt.',spec:'—'},
{n:9,name:'Belt cleaner (scraper)',c:'#E0B43A',a:()=>[XH+0.4,0,ZC-2.8],does:'Blades scrape carryback off the belt at the head pulley.',fails:'Missing or worn: sticky material builds up on return idlers.',tip:'Tension the cleaner to the maker\'s setting.',spec:'—'},
{n:10,name:'Training idler',c:'#2F9E5B',a:()=>[-8,0,ZC+2],does:'Pivoting idler that steers a wandering belt back towards centre.',fails:'Seized pivot does nothing.',tip:'Fix the cause first; training idlers are a last resort.',spec:'—'},
{n:11,name:'Pull-cord switch',c:'#F2C230',a:()=>[-2,6,ZC+4.6],does:'A cord along the conveyor that stops it when pulled from anywhere.',fails:'Slack cord or seized switch: no e-stop.',tip:'Test them on a schedule.',spec:'Latching.'},
{n:12,name:'Misalignment switches',c:'#E0533A',a:()=>[4,-5,ZC+2],does:'Rollers either side of the belt edge; trip the drive if the belt runs off.',fails:'—',tip:'—',spec:'Trip at 4 in.'},
{n:13,name:'Zero-speed switch',c:'#5D8BBB',a:()=>[XT,-3,ZC],does:'Senses the tail pulley turning; trips the drive if the belt slows (slip or break).',fails:'—',tip:'—',spec:'Trip below 80% after 3 s.'},
{n:14,name:'Discharge chute',c:'#8E99A4',a:()=>[XH+4,0,ZC-6],does:'Catches the material thrown off the head pulley.',fails:'Plugged chute: material backs up onto the belt.',tip:'Plug switches in the chute.',spec:'—'}];
wireUI();legend();
$('bRun').addEventListener('click',()=>{if(S.trip)return;S.run=!S.run;$('bRun').textContent=S.run?'Stop conveyor':'Start conveyor';});
$('bCord').addEventListener('click',()=>{S.cord=true;S.trip='cord';S.run=false;$('bRun').textContent='Start conveyor';});
$('bRst').addEventListener('click',()=>{S.trip='';S.cord=false;S.slipT=0;if(Math.abs(S.trk)>3.5)S.trk*=0.5;});
// ---------- model ----------
function calc(c){const r={};const Wm=c.tph*33.3/VN;r.Wm=Wm;r.Te=400+3.5*c.tph+(c.si?150:0)+(S.cb>0.5?120:0);
  const mu=c.wt?0.15:0.35;r.R=Math.exp(mu*3.67);r.T2=c.tw/2;r.cap=r.T2*(r.R-1);r.hp=r.Te*VN/33000/0.9;
  r.sag=(10+Wm)*4/(8*(r.T2+r.Te/2))*100;return r;}
function step(dt){const c=cfg();const sdt=dt*2;S.t+=sdt;const r=calc(c);S.r=r;
  const on=S.run&&!S.trip;const slip=on&&r.Te>r.cap;const vt=on?(slip?VN*Math.max(0.2,r.cap/r.Te):VN):0;S.v+=Math.max(-sdt*300,Math.min(sdt*300,vt-S.v));
  if(slip&&S.v<0.8*VN){S.slipT+=sdt;if(S.slipT>3){S.trip='zss';S.run=false;$('bRun').textContent='Start conveyor';}}else S.slipT=0;
  const mv=S.v/VN;
  if(c.nc&&mv>0.1)S.cb=Math.min(1,S.cb+sdt*0.02*(c.tph/350));else if(!c.nc)S.cb=Math.max(0,S.cb-sdt*0.05);
  const push=(c.oc?1.4:0)*(c.tph/350)+(c.im?1.1:0)+S.cb*0.9;const tr=0.25;S.trk+=mv*(push-tr*S.trk)*sdt*0.4;
  if(Math.abs(S.trk)>4&&!S.trip){S.trip='bms';S.run=false;$('bRun').textContent='Start conveyor';}
  S.Th+=((c.si&&mv>0.1?320:85)-S.Th)*Math.min(1,sdt*0.05);
  if(!RM)S.ph+=sdt*mv;
  if(S.t-S.trT>0.4){S.trT=S.t;S.tr.push(S.trk);if(S.tr.length>140)S.tr.shift();}}
// ---------- chart ----------
function chart(){const r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=500,y0=14,y1=110,Y=v=>(y0+y1)/2-Math.max(-6,Math.min(6,v))/6*(y1-y0)/2;
  for(const v of [4,-4])g+=`<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1+4}" y="${Y(v)+3}" fill="#B4235A">switch ${v>0?'+':''}${v} in</text>`;
  g+=`<line x1="${x0}" y1="${Y(0)}" x2="${x1}" y2="${Y(0)}" stroke="currentColor" opacity=".3"/>`;g=trend(g,S.tr,x0,x1,y0,y1,-6,6,'#2A2D30',2);g+=`<text x="${x0}" y="${y0-4}">belt tracking, inches off centre</text>`;
  const bx0=50,bx1=500,W=bx1-bx0,M=Math.max(r.cap,r.Te)*1.15,sc2=v=>v/M*W;
  g+=`<text x="${bx0}" y="138">pull needed vs drive grip (lbf)</text><rect x="${bx0}" y="146" width="${sc2(r.Te)}" height="16" fill="${r.Te>r.cap?'#E0533A':'#E08A2A'}"/><text x="${bx0+sc2(r.Te)+4}" y="158">needed ${Math.round(r.Te)}</text>`;
  g+=`<rect x="${bx0}" y="170" width="${sc2(r.cap)}" height="16" fill="#2F9E5B" opacity=".75"/><text x="${bx0+sc2(r.cap)+4}" y="182">grip ${Math.round(r.cap)} (T2 ${Math.round(r.T2)} × (e^μθ − 1))</text>`;
  g+=`<text x="${bx0}" y="206" opacity=".75">motor ${Math.round(r.hp)} of 40 hp</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg(),r=S.r;if(!r)return;let g='';const mv=S.v/VN;const tk=S.trk*0.25;const ph=S.ph*6;
  // frame
  g+=boxS(XT,XH,-5,-4.4,ZR-1.4,ZC-0.6,STEEL3)+boxS(XT,XH,4.4,5,ZR-1.4,ZC-0.6,STEEL3);
  for(const x of [-18,-6,6,16])g+=boxS(x-0.4,x+0.4,-5,-4.4,-12,ZR-1.4,STEEL3)+boxS(x-0.4,x+0.4,4.4,5,-12,ZR-1.4,STEEL3);
  // return idlers & return belt
  let ri='';for(let x=XT+4;x<XH-2;x+=8)ri+=polyS(yCyl(x,ZR-0.7,0.5,-4.4,4.4),`fill="${S.cb>0.4?'#8B6B3E':ROL}" ${ES}`);g+=part(6,ri);
  g+=part(1,polyS([[XT,-4+tk,ZR],[XH,-4+tk,ZR],[XH,4+tk,ZR],[XT,4+tk,ZR]],`fill="${BLT}" ${ES}`));
  if(S.cb>0.2)g+=part(6,polyS([[XT,-3+tk,ZR-0.05],[XH,-3+tk,ZR-0.05],[XH,3+tk,ZR-0.05],[XT,3+tk,ZR-0.05]],`fill="${MAT}" opacity="${S.cb*0.6}"`));
  // take-up
  const tz=-8-(c.tw/3000)*1.5;g+=part(7,polyS(yCyl(8,ZR-1.6,0.9,-4.4,4.4),`fill="${ROL}" ${ES}`)+`<path d="${path3([[8,-5,ZR-1.6],[8,-5,tz+1.6]])}" stroke="#5B6670" stroke-width="1"/>`+boxS(6.6,9.4,-6.6,-3.4,tz-0.6-1.4*(c.tw/3000),tz+1.6,DARK3)+tYp(8,-3.35,tz+0.4,Math.round(c.tw)+' lb',1.2,'#fff'));
  // tail pulley
  g+=part(4,polyS(yCyl(XT,(ZC+ZR)/2,(ZC-ZR)/2,-4.4,4.4),`fill="${ROL}" ${ES}`)+polyS(arc(a=>[XT+(ZC-ZR)/2*Math.cos(a),4.4,(ZC+ZR)/2+(ZC-ZR)/2*Math.sin(a)],0,360,22),`fill="#B9C1C9" ${ES}`)+`<path d="${path3([[XT,4.42,(ZC+ZR)/2],[XT+3.2*Math.cos(ph*0.9),4.42,(ZC+ZR)/2+3.2*Math.sin(ph*0.9)]])}" stroke="#5B6670" stroke-width=".8"/>`);
  g+=part(13,boxS(XT-1,XT+1,-6.4,-4.8,(ZC+ZR)/2-1,(ZC+ZR)/2+1,S.trip==='zss'?RED3:BLUE3));
  // head pulley + drive
  g+=part(3,boxS(XH-3,XH+3,-12,-6,ZC-5,ZC+3,BLUE3)+polyS(xCyl(XH-8,XH-3,-9,ZC+1,2),`fill="#4E7DB0" ${ES}`)+polyS(yCyl(XH,(ZC+ZR)/2,0.8,-6,-4.4),`fill="#7E8893" ${ES}`)+tYp(XH,-5.95,ZC-1,Math.round(r.hp)+' hp',1.4,'#fff'));
  g+=part(2,polyS(yCyl(XH,(ZC+ZR)/2,(ZC-ZR)/2,-4.4,4.4),`fill="${ROL}" ${ES}`)+polyS(arc(a=>[XH+(ZC-ZR)/2*Math.cos(a),4.4,(ZC+ZR)/2+(ZC-ZR)/2*Math.sin(a)],0,360,22),`fill="#B9C1C9" ${ES}`)+`<path d="${path3([[XH,4.42,(ZC+ZR)/2],[XH+3.2*Math.cos(ph),4.42,(ZC+ZR)/2+3.2*Math.sin(ph)]])}" stroke="#5B6670" stroke-width=".8"/>`+(S.v>5&&r.Te>r.cap?tYp(XH,4.5,ZC+2,'SLIPPING',1.4,'#B4235A'):''));
  g+=part(9,c.nc?'':boxS(XH+1.4,XH+3.2,-4,4,ZR-0.4,ZR+0.6,['#F2D27A','#B08D1C','#E0B43A']));
  g+=part(14,polyS([[XH+3,-5,ZC+1],[XH+7,-5,ZC-3],[XH+7,-5,ZC-9],[XH+5,-5,ZC-9],[XH+5,-5,ZC-4],[XH+3,-5,ZC-1]],`fill="#8E99A4" opacity=".9" ${ES}`));
  // carrying idlers
  let ci='';for(let x=XT+3;x<XH-1;x+=4){const hot=c.si&&Math.abs(x-(-2))<1;const col=hot?lerpC(ROL,'#E0533A',Math.min(1,(S.Th-85)/200)):ROL;
    ci+=polyS(hull(arc(a=>[x,-1.6,ZC-0.5+0.5*Math.sin(a)+0*Math.cos(a)],0,360,10).concat(arc(a=>[x,1.6,ZC-0.5+0.5*Math.sin(a)],0,360,10))),`fill="${col}" ${ES}`)+polyS([[x-0.4,-1.7,ZC-0.6],[x+0.4,-1.7,ZC-0.6],[x+0.4,-4.2,ZC+1.1],[x-0.4,-4.2,ZC+1.1]],`fill="${col}" ${ES}`)+polyS([[x-0.4,1.7,ZC-0.6],[x+0.4,1.7,ZC-0.6],[x+0.4,4.2,ZC+1.1],[x-0.4,4.2,ZC+1.1]],`fill="${col}" ${ES}`);}
  g+=part(5,ci);
  g+=part(10,boxS(-8.6,-7.4,-4.6,4.6,ZC-1.4,ZC-0.9,GREEN3));
  // carrying belt (trough)
  const yb=[-4.6,-1.8,1.8,4.6].map(v=>v+tk),zb=[ZC+1.6,ZC,ZC,ZC+1.6];
  const strip=(i,col)=>polyS([[XT,yb[i],zb[i]],[XH,yb[i],zb[i]],[XH,yb[i+1],zb[i+1]],[XT,yb[i+1],zb[i+1]]],`fill="${col}" ${ES}`);
  g+=part(1,strip(0,'#3A3F45')+strip(1,BLT)+strip(2,'#3A3F45'));
  // material
  if(c.tph>0&&S.v>5){const xs=-16,h=0.3+1.6*(c.tph/700),cy=tk+(c.oc?1.2:0);let mt='';for(let x=xs;x<XH-0.6;x+=1.2){const off=((x-xs+S.ph*12)%1.2);mt+=polyS([[x,cy-2.4,ZC+0.1],[x+1.2,cy-2.4,ZC+0.1],[x+1.2,cy,ZC+h],[x,cy,ZC+h]],`fill="${MAT}"`)+polyS([[x,cy,ZC+h],[x+1.2,cy,ZC+h],[x+1.2,cy+2.4,ZC+0.1],[x,cy+2.4,ZC+0.1]],`fill="#A0805A"`);}g+=part(1,mt);
    if(r.sag>2.5||Math.abs(S.trk)>2.5)for(let k=0;k<4;k++){const p=(S.t*0.8+k/4)%1;g+=polyS(circ(-6+k*5,ZC-p*8,0.35,6).map(q=>[q[0],(S.trk>0?5:-5),q[2]]),`fill="${MAT}"`);}}
  // chute & skirts
  g+=part(8,polyS([[-19,-3.4,ZC+9],[-13,-3.4,ZC+9],[-13,-3.4,ZC+2],[-19,-3.4,ZC+2]],`fill="#8E99A4" opacity=".55" ${ES}`)+polyS([[-19,-3.4,ZC+2],[-8,-3.4,ZC+2],[-8,-3.4,ZC+0.6],[-19,-3.4,ZC+0.6]],`fill="#7E8893" ${ES}`)+polyS([[-19,3.4,ZC+2],[-8,3.4,ZC+2],[-8,3.4,ZC+0.6],[-19,3.4,ZC+0.6]],`fill="#7E8893" opacity=".7" ${ES}`)+(c.tph>0&&S.v>=0?polyS([[-16.5+(c.oc?0:0),-1+(c.oc?1.5:0),ZC+8],[-15.5,-1+(c.oc?1.5:0),ZC+8],[-15.5,1+(c.oc?1.5:0),ZC+2],[-16.5,1+(c.oc?1.5:0),ZC+2]],`fill="${MAT}" opacity=".7"`):''));
  // misalignment switches, pull cord
  for(const x of [4,-10]){const tripped=S.trip==='bms';g+=part(12,boxS(x-0.4,x+0.4,-6,-5.2,ZC-0.6,ZC+2.4,tripped&&S.trk<0?RED3:DARK3)+boxS(x-0.4,x+0.4,5.2,6,ZC-0.6,ZC+2.4,tripped&&S.trk>0?RED3:DARK3));}
  g+=part(11,`<path d="${path3([[XT+2,6,ZC+4.6],[XH-2,6,ZC+4.6+(S.cord?-1:0)]])}" stroke="#F2C230" stroke-width="1.2"/>`+boxS(-2.6,-1.4,5.6,6.6,ZC+3.6,ZC+5.4,S.cord?RED3:YEL3));
  if(S.trip)g+=tYp(XT,0.1,ZC+10,{cord:'PULL CORD TRIPPED',zss:'ZERO SPEED TRIP',bms:'MISALIGNMENT TRIP'}[S.trip],1.8,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg(),r=S.r;if(!r)return;$('tphV').textContent=c.tph+' tph';$('twV').textContent=c.tw+' lb (T2 ≈ '+Math.round(c.tw/2)+' lbf)';
  $('roS').textContent=Math.round(S.v)+' fpm · '+(S.v>5?c.tph:0)+' tph';$('roT').textContent=Math.round(r.Te)+' · '+Math.round(r.cap)+' lbf';$('roM').textContent=Math.round(r.hp)+' hp ('+Math.round(r.hp/40*100)+'%)';$('roK').textContent=(S.trk>0?'+':'')+S.trk.toFixed(1)+' in · '+r.sag.toFixed(1)+'%';
  const n=[];let cls='ok';
  if(S.trip==='cord'){cls='warn';n.push('Pull cord tripped: the conveyor stopped and the switch has latched. Find out why it was pulled, then reset at the switch.');}
  if(S.trip==='zss'){cls='warn';n.push(`Zero-speed switch tripped: the drive pulley was slipping (needs ${Math.round(r.Te)} lbf, can only grip ${Math.round(r.cap)}). ${c.wt?'The wet belt has lost grip.':'Add take-up weight or reduce the load.'}`);}
  if(S.trip==='bms'){cls='warn';n.push(`Belt misalignment switch tripped: the belt ran ${Math.abs(S.trk).toFixed(1)} in to the ${S.trk>0?'near':'far'} side. Fix the cause before restarting.`);}
  if(!S.trip&&S.v>5){
    if(r.Te>r.cap){cls='warn';n.push('Drive pulley slipping: belt slowing, lagging and belt cover heating.');}
    if(Math.abs(S.trk)>1.5){cls='warn';n.push(`Belt tracking ${Math.abs(S.trk).toFixed(1)} in off centre: ${[c.oc&&'off-centre loading',c.im&&'an idler out of square',S.cb>0.3&&'carryback built up on the return idlers'].filter(Boolean).join(', ')||'drifting'}. Edge wear and spillage follow.`);}
    if(c.si){cls='warn';n.push(`Seized idler at ${Math.round(S.Th)} °F: the belt is dragging over a hot, flat-spotted roll. Fire risk in dusty material; replace it.`);}
    if(c.nc&&S.cb>0.2)n.push('No belt cleaner: carryback is dropping off along the return and caking onto the idlers.');
    if(r.sag>2.5){cls='warn';n.push(`Belt sag ${r.sag.toFixed(1)}% between idlers: material spills at the edges. More take-up tension or closer idler spacing.`);}
    if(c.tw>2600)n.push('Heavy counterweight: plenty of grip, but high belt and splice tension and pulley bearing loads.');
    if(r.hp>40){cls='warn';n.push('Motor overloaded.');}
    if(!n.length)n.push(`Carrying ${c.tph} tph at ${VN} fpm. The drive needs ${Math.round(r.Te)} lbf of pull and can grip ${Math.round(r.cap)}; belt tracking centred.`);}
  else if(!S.trip)n.push('Stopped. Start the conveyor.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
