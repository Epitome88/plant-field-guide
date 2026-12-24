const G=3.4;
//@COMMON
initSvg(null);
CO={L:-64,R:64,top:-68,bot:32,gap:10.5};
const TIPS=['000','00','0','1','2','3','4','5'];
const OXR=[[0.125,'000',[20,25],[20,30]],[0.25,'0',[25,35],[18,26]],[0.5,'1',[30,40],[14,20]],[1,'2',[35,45],[11,16]],[2,'3',[40,50],[8,12]],[4,'5',[45,55],[5,8]]];const OXY={};OXR.forEach(r=>OXY[r[0]]=r.slice(1));
const PLR=[[0.125,[30,45],[60,120]],[0.25,[45,65],[35,70]],[0.5,[65,85],[20,40]],[1,[85,105],[8,16]]];const PLA={};PLR.forEach(r=>PLA[r[0]]=r.slice(1));
const MATS=[['Carbon steel',[0.125,0.25,0.5,1,2,4],3],['Stainless 304',[0.125,0.25,0.5],1],['Aluminum 5052',[0.125,0.25,0.5],1]];
const fr=t=>({0.125:'1/8',0.25:'1/4',0.5:'1/2',1:'1',2:'2',4:'4'})[t];
const S={pr:'oxy',job:null,run:false,x:-9,res:null,score:0,n:0,msg:'',ph:0,sp:[]};
const ox=()=>S.pr==='oxy',M2=(a,b)=>()=>ox()?tx(a):tx(b);
PARTS=[
{n:1,name:M2('Oxygen cylinder','Plasma power unit'),c:M2('#2F9E5B','#3D6A99'),a:()=>ox()?[-13,-7,8]:[-12,6,3.6],does:M2('Supplies pure oxygen at up to about 2200 psig for the preheat flame and the cutting jet.','Inverter power supply: makes the pilot arc, then a steady DC cutting current at the amps you set.'),fails:M2('Oil or grease on the valve or regulator can ignite in pure oxygen. A broken-off valve makes it a missile.','Overheats on a long duty cycle; trips when the air pressure is low.'),tip:M2('Open the valve slowly and all the way so it back-seats. Cap it whenever it moves.','Check the duty cycle on the nameplate for long cuts.'),spec:M2('Full: about 2200 psig. Store 20 ft from fuel gas, or behind a 5 ft wall rated ½ hour.',()=>$('amp').value+' A set.')},
{n:2,name:M2('Acetylene cylinder','Air filter and regulator'),c:M2('#C8362A','#C9CED4'),a:()=>ox()?[-13,-3.2,7.2]:[-15,6.2,2.4],does:M2('Acetylene dissolved in acetone in a porous filler. Hottest fuel flame in oxygen.','Cleans and dries shop air and sets the pressure the torch needs for the arc and cooling.'),fails:M2('Laid on its side, acetone gets into the regulator. Above 15 psig in the hose acetylene can decompose and explode.','Water or oil in the air kills consumables in minutes and makes the arc sputter.'),tip:M2('Open no more than 1½ turns, and leave the key on the valve so it can be shut fast.','Drain the bowl daily; add a desiccant dryer if the shop air is wet.'),spec:M2('Withdraw no more than 1/10 of contents per hour, or 1/15 for continuous use (some guides still allow 1/7).','90–120 psig supply, clean and dry.')},
{n:3,name:M2('Regulators','Work clamp'),c:M2('#C9A227','#2A3036'),a:()=>ox()?[-11.6,-5,10.6]:[-8,5.2,0.1],does:M2('Drop cylinder pressure to working pressure; two gauges show cylinder and delivery pressure.','Completes the circuit: cutting current flows from the arc through the plate back to the unit.'),fails:M2('Opening the cylinder with the adjusting screw tight slams the seat and can ignite it.','Clamped on rust, paint or a loose scrap: the arc wanders or won\'t transfer.'),tip:M2('Back the adjusting screw out before opening the cylinder; stand to the side of the gauge face.','Clamp on clean bare metal, close to the cut.'),spec:M2(()=>'Acetylene '+$('ac').value+' psig, oxygen '+$('o2').value+' psig.','—')},
{n:4,name:M2('Flashback arrestors','Consumables'),c:M2('#E2C25A','#C9A227'),a:()=>ox()?[-10.4,-5,9.4]:[S.x,0,thk()+0.6],does:M2('Stop a flame running back up the hose into the regulator and cylinder, and check reverse flow.','Electrode, swirl ring, nozzle and shield: they shape and squeeze the arc.'),fails:M2('Missing, or not tested after a flashback.','A pitted electrode or oval nozzle orifice gives a wide, bevelled kerf and more dross.'),tip:M2('Fit them at the regulators; check valves at the torch are not a substitute.','Change electrode and nozzle together; power off first.'),spec:M2('One per gas.','Electrode pit over about 1/16 in deep: replace.')},
{n:5,name:'Twin hose',c:'#5FBF85',a:()=>[-5,-5.5,3],does:'Green carries oxygen, red carries fuel. Fuel fittings have left-hand threads and a notched nut.',fails:'Burned or cut hose; taped repairs.',tip:'Leak-test with soapy water; replace damaged lengths, don\'t tape them.',spec:'Grade T hose for propane and other fuels; grade R for acetylene only.'},
{n:6,name:()=>S.pr==='oxy'?'Cutting torch':'Plasma torch',c:()=>S.pr==='oxy'?'#8E99A4':'#3D6A99',a:()=>[S.x-2.6,-3.2,4.8],does:()=>S.pr==='oxy'?'Preheat flames around a center orifice heat the steel to kindling temperature; the cutting lever adds a jet of oxygen that burns it away.':'A pilot arc then a transferred arc through a constricted nozzle, with air swirling around it, melts the metal and blows it out.',fails:()=>S.pr==='oxy'?'Dirty or damaged tip: crooked flame, flashback, poor cut.':'Worn electrode or nozzle: wandering arc, bevel, dross. Wet air shortens consumable life.',tip:()=>S.pr==='oxy'?'Preheat cones about 1/16–1/8 in above the steel.':'Keep the standoff the cut chart gives; drag only with a drag shield.',spec:()=>S.pr==='oxy'?'Tip '+$('tip').value+'.':$('amp').value+' A.'},
{n:7,name:'Steel plate and kerf',c:'#A3ADB7',a:()=>[6,3,0.6],does:()=>S.job?`${fr(S.job.t)} in ${S.job.m}. The kerf is the slot the cut leaves.`:'The work.',fails:'Too fast: the bottom doesn\'t separate. Too slow: slag welds to the bottom edge.',tip:'Read the drag lines on the cut face: near-vertical is right.',spec:()=>S.job?fr(S.job.t)+' in thick.':'—'},
{n:8,name:'Slat cutting table',c:'#5B6670',a:()=>[8,-5,-0.6],does:'Steel slats hold the work and let slag and sparks fall through to a pan.',fails:'Cutting on concrete makes it spall; cutting over combustibles starts fires.',tip:'Keep a fire extinguisher at hand and the area swept.',spec:'—'},
{n:9,name:'Spark stream',c:'#E08A2A',a:()=>[S.x,0,-1.4],does:()=>ox()?'Molten oxide blown out of the bottom of the kerf.':'Molten metal blown out of the bottom of the kerf by the arc and gas.',fails:'Sparks that trail back behind the torch mean you are going too fast.',tip:'Sparks should leave straight down out of the bottom.',spec:'Sparks travel 35 ft or more.'}
];
wireUI();legend();
$('tip').innerHTML=TIPS.map(t=>`<option>${t}</option>`).join('');$('tip').value='1';
const bind=(id,u)=>{const e=$(id),f=()=>{$(id+'v').textContent=e.value+' '+u;coDue=true;};e.addEventListener('input',f);f();};
bind('o2','psig');bind('ac','psig');bind('amp','A');bind('spd','in/min');
seg('data-pr',v=>{S.pr=v;$('cOxy').hidden=v!=='oxy';$('cPla').hidden=v!=='pla';S.res=null;S.msg='';S.x=-9;legend();coDue=true;showDetail();});
function newJob(){let r=Math.random()*5,m=MATS[0];for(const x of MATS){if(r<x[2]){m=x;break;}r-=x[2];}
  S.job={m:m[0],t:m[1][Math.floor(Math.random()*m[1].length)]};S.res=null;S.msg='';S.x=-9;S.run=false;$('job').innerHTML=`<b>Job:</b> cut a ${fr(S.job.t)} in ${S.job.m} plate in two. Pick the process, set it from the chart and cut.`;coDue=true;}
$('bNew').addEventListener('click',newJob);
$('bCut').addEventListener('click',()=>{if(S.run||!S.job)return;S.x=-9;S.res=evalCut();S.n++;if(S.res.ok)S.score++;S.msg='';S.run=true;coDue=true;});
function evalCut(){const j=S.job,steel=j.m==='Carbon steel',spd=+$('spd').value,r={ok:false,kind:'',why:''};
  if(S.pr==='oxy'){
    if(+$('ac').value>15)return {ok:false,kind:'unsafe',stop:true,why:'Stopped before lighting: acetylene set at '+$('ac').value+' psig. Never above 15 psig: it can decompose explosively in the hose. A bigger tip gives more heat, not more pressure.'};
    if(!steel)return {ok:false,kind:'nocut',why:j.m+' can\'t be oxy-fuel cut: its oxide melts hotter than the metal, so the jet can\'t burn through. You get a melted, gouged mess. Use plasma.'};
    const c=OXY[j.t],ti=TIPS.indexOf($('tip').value)-TIPS.indexOf(c[0]),o2=+$('o2').value;let lo=c[2][0],hi=c[2][1];
    if(ti<=-2)return {ok:false,kind:'fast',why:`Tip ${$('tip').value} is too small for ${fr(j.t)} in: not enough oxygen to cut through, and the bottom never separates. The chart says tip ${c[0]}.`};
    if(ti>=2)return {ok:false,kind:'round',why:`Tip ${$('tip').value} is too big for ${fr(j.t)} in: too much preheat melts and rounds the top edge, and wastes gas. The chart says tip ${c[0]}.`};
    if(ti===-1){lo*=0.8;hi*=0.8;}
    if(o2<c[1][0]-5)return {ok:false,kind:'fast',why:`Cutting oxygen at ${o2} psig is too low: the jet runs out of push near the bottom, leaving slag and an incomplete cut. Chart: ${c[1][0]}–${c[1][1]} psig.`};
    if(o2>c[1][1]+10)return {ok:false,kind:'gouge',why:`Cutting oxygen at ${o2} psig is too high: the jet goes turbulent, widens the kerf and gouges the face. Chart: ${c[1][0]}–${c[1][1]} psig.`};
    if(spd>hi*1.15)return {ok:false,kind:'fast',why:`${spd} in/min is too fast: drag lines sweep back and the bottom doesn't separate. Chart: ${Math.round(lo)}–${Math.round(hi)} in/min.`};
    if(spd<lo*0.8)return {ok:false,kind:'slow',why:`${spd} in/min is too slow: the top edge melts, the face is gouged and slag welds to the bottom. Chart: ${Math.round(lo)}–${Math.round(hi)} in/min.`};
    if(j.t===0.125)return {ok:false,kind:'warp',why:'It cut, but 1/8 in plate warped badly from the preheat and the edge is ragged. On thin sheet plasma is the better pick: faster, narrower, and far less heat.'};
    return {ok:true,kind:'good',why:`Good cut: near-vertical drag lines, slag that knocks off with a tap, square top edge.${ti===1?' (Tip one size big: the top edge is a little rounded and you used extra gas.)':ti===-1?' (Tip one size small: it cut, but slower than the chart.)':''}`};}
  if(!PLA[j.t])return {ok:false,kind:'nocut',why:`${fr(j.t)} in steel is beyond a shop plasma unit: it won't pierce or sever it cleanly. Oxy-fuel is the tool for thick steel.`};
  const c=PLA[j.t],a=+$('amp').value;
  if(a<c[0][0])return {ok:false,kind:'fast',why:`${a} A is too little for ${fr(j.t)} in: the arc can't get through, it lags and the bottom doesn't separate. Chart: ${c[0][0]}–${c[0][1]} A.`};
  const k=a>c[0][1]?Math.min(1.6,a/c[0][1]):1,lo=c[1][0]*k,hi=c[1][1]*k;
  if(spd>hi*1.15)return {ok:false,kind:'pfast',why:`${spd} in/min is too fast: the arc lags, the edge bevels and a small, hard bead of high-speed dross sticks to the bottom. About ${Math.round(lo)}–${Math.round(hi)} in/min at ${a} A.`};
  if(spd<lo*0.8)return {ok:false,kind:'pslow',why:`${spd} in/min is too slow: the kerf widens and heavy, bubbly low-speed dross builds up on the bottom. About ${Math.round(lo)}–${Math.round(hi)} in/min at ${a} A.`};
  if(j.m==='Carbon steel'&&j.t>=0.5&&false)return r;
  return {ok:true,kind:'good',why:`Good cut: narrow kerf, slight bevel, little dross that flicks off.${a>c[0][1]+10?' (Amps above the chart: fine, but consumables wear faster.)':''}${j.m==='Carbon steel'&&j.t===1?' At 1 in this is near the unit\'s limit; oxy-fuel would be cheaper per foot.':''}`};}
function step(dt){S.ph+=dt;if(S.run){if(S.res.stop){S.run=false;S.msg=(S.res.ok?'✔ ':'✘ ')+S.res.why;coDue=true;return;}S.x+=dt*(RM?40:9);coDue=true;
  if(S.res.kind==='nocut'||S.res.kind==='fast'||S.res.kind==='pfast')S.x=Math.min(S.x,9);if(S.x>=9){S.x=9;S.run=false;S.msg=(S.res.ok?'✔ ':'✘ ')+S.res.why;coDue=true;}}}
const thk=()=>S.job?0.35+Math.min(4,S.job.t)*0.32:0.5;
function draw(){let g='';const T=thk();
  // table
  let tb='';for(let x=-9;x<=9;x+=3)tb+=boxS(x-0.15,x+0.15,-6,6,-1.4,0,DARK3);tb+=boxS(-9.6,9.6,-6,-5.6,-1.8,-1.4,DARK3)+boxS(-9.6,9.6,5.6,6,-1.8,-1.4,DARK3);g+=part(8,tb);
  // plate with kerf
  const steelC=S.job&&S.job.m.startsWith('Alum')?['#D6DBE0','#AEB6BE','#C3CAD1']:S.job&&S.job.m.startsWith('Stain')?['#C9D3DA','#9DA9B3','#B4BFC8']:['#A3ADB7','#7E8893','#8E99A4'];
  const kx=Math.max(-9,S.x),kw=0.22;
  let pl=boxS(-8,8,-5,5,0,T,steelC);
  if(S.res&&S.x>-8){const hot=S.run?'#E08A2A':'#2A3036';pl+=polyS([[-8,-kw,T+0.01],[Math.min(8,kx),-kw,T+0.01],[Math.min(8,kx),kw,T+0.01],[-8,kw,T+0.01]],`fill="#1A1F24"`);
    if(S.run)pl+=polyS([[kx-1.4,-kw-0.3,T+0.02],[kx,-kw-0.3,T+0.02],[kx,kw+0.3,T+0.02],[kx-1.4,kw+0.3,T+0.02]],`fill="${hot}" opacity=".7"`);
    if(S.res.kind==='round'||S.res.kind==='slow'||S.res.kind==='pslow'||S.res.kind==='nocut'||S.res.kind==='gouge')pl+=`<path d="${path3([[-8,kw+0.15,T+0.02],[Math.min(8,kx),kw+0.15,T+0.02]])}" stroke="#C9CED4" stroke-width="1.6" stroke-dasharray="1.5 1"/>`;
    if(!S.run&&(S.res.kind==='slow'||S.res.kind==='pslow'||S.res.kind==='pfast'||S.res.kind==='fast'))for(let x=-7.5;x<Math.min(8,kx);x+=1.1)pl+=polyS(circ(0,0,0.28,8).map(p=>[x+p[0],5.02,0.05+p[2]*0.35]),`fill="#5B4A3A" ${ES}`);}
  g+=part(7,pl);
  // cart and cylinders / plasma unit
  const oxy=S.pr==='oxy';
  if(oxy){g+=boxS(-14.6,-11.2,-8.8,-1.6,-0.6,0,DARK3);
    g+=part(1,poly(sc(zCyl(-13,-7,1.3,0,9.2)),`fill="#2F9E5B" ${ES}`)+poly(sc(zEnd(-13,-7,9.2,1.3)),`fill="#5FBF85" ${ES}`)+boxS(-13.3,-12.7,-7.3,-6.7,9.2,10.2,DARK3));
    g+=part(2,poly(sc(zCyl(-13,-3.2,1.4,0,8.2)),`fill="#C8362A" ${ES}`)+poly(sc(zEnd(-13,-3.2,8.2,1.4)),`fill="#E87A62" ${ES}`)+boxS(-13.3,-12.7,-3.5,-2.9,8.2,9.2,DARK3));
    g+=part(3,boxS(-12.4,-11.4,-7.4,-6.6,9.7,10.9,YEL3)+boxS(-12.4,-11.4,-3.6,-2.8,8.7,9.9,YEL3)+poly(sc(xEnd(-11.35,-7,10.3,0.45)),`fill="#F2F0EA" ${ES}`)+poly(sc(xEnd(-11.35,-3.2,9.3,0.45)),`fill="#F2F0EA" ${ES}`));
    g+=part(4,boxS(-11.4,-10.2,-7.2,-6.8,9.9,10.3,YEL3)+boxS(-11.4,-10.2,-3.4,-3,8.9,9.3,YEL3));
    const hx=S.x-4.2;g+=part(5,pipe([[-10.2,-7,10.1],[-9.4,-7,1],[-7,-6.4,0.2],[hx-1.5,-5.6,2.4],[hx,-5,6.6]],'#2F9E5B',1.3)+pipe([[-10.2,-3.2,9.1],[-9.6,-3.6,1],[-7.2,-6,0.4],[hx-1.6,-5.2,2.2],[hx,-5,6.6]],'#C8362A',1.3));}
  else{g+=part(1,boxS(-14,-10,4,8,0,4.2,BLUE3)+boxS(-13.6,-10.4,7.98,8.02,1.4,3.6,['#2A3036','#2A3036','#2A3036']));
    g+=part(2,poly(sc(zCyl(-15,6.2,0.6,1.2,3.2)),`fill="#C9CED4" ${ES}`)+pipe([[-15,6.2,3.2],[-15,6.2,3.8],[-14,6.2,3.8]],'#5B6670',.8));
    g+=part(3,pipe([[-10,6.6,0.8],[-9,6.2,0.2],[-8,5.4,0.2]],'#2A3036',1)+boxS(-8.3,-7.5,4.8,5.3,-0.1,0.4,DARK3));
    g+=part(5,pipe([[-10,5,2.4],[-9,3,0.4],[-6,-5.5,0.4],[S.x-5.2,-6,3.2],[S.x-4.2,-5,6.6]],'#3D6A99',1.4));}
  // torch
  const tx=S.x,tz=T+0.5;let to='';
  if(oxy){to+=pipe([[tx-4.2,-5,6.6],[tx-1.2,-1.2,tz+2.6]],'#8E99A4',3)+pipe([[tx-3.6,-4.4,6.4],[tx-2.2,-2.4,5.4]],'#5B6670',1.2)+pipe([[tx-1.2,-1.2,tz+2.6],[tx-0.2,-0.2,tz+1.2]],'#C9A227',1.8)+pipe([[tx-0.2,-0.2,tz+1.2],[tx,0,tz]],'#B08D1C',1.4);
    const lit=S.res&&!S.res.stop;if(lit)to+=`<path d="${path3([[tx,0,tz],[tx,0,T+0.05]])}" stroke="#6E9BC9" stroke-width="2"/>`;}
  else{to+=pipe([[tx-4.2,-5,6.6],[tx-0.5,-0.5,tz+2]],'#2A3036',3);
    if(S.run)to+=`<path d="${path3([[tx,0,tz],[tx,0,T+0.05]])}" stroke="#BFE3FF" stroke-width="1.8"/>`;}
  g+=part(6,to);if(!oxy)g+=part(4,pipe([[tx-0.5,-0.5,tz+2],[tx,0,tz]],'#C9A227',1.8));

  // sparks
  let sp='';if(S.run&&S.res.kind!=='nocut'){const back=S.res.kind==='fast'||S.res.kind==='pfast'?1.6:0.2;for(let i=0;i<9;i++){const a=(S.ph*7+i*0.7)%1;sp+=`<path d="${path3([[tx-back*a,0,-a*3.2],[tx-back*a-0.2*back,0.05*(i-4),-a*3.2-0.6]])}" stroke="#F2C230" stroke-width=".8" opacity="${1-a}"/>`;}}
  g+=part(9,sp);
  $('dyn').innerHTML=g;}
function edge(x0,y0,w,h){let g=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#A3ADB7" stroke="#2a2f35" stroke-width=".6"/>`;if(!S.res||S.res.stop||S.run)return g+`<text x="${x0+w/2}" y="${y0+h/2+4}" text-anchor="middle" opacity=".7">cut face appears here</text>`;
  const k=S.res.kind,lag={good:4,fast:26,pfast:18,slow:0,pslow:0,round:4,gouge:6,warp:4,nocut:0}[k]||0;
  for(let x=x0+8+lag;x<x0+w-6;x+=7){g+=`<path d="M${x},${y0+2}Q${x},${y0+h*0.6} ${x-lag},${y0+h-2}" fill="none" stroke="#5B6670" stroke-width=".8"/>`;}
  if(k==='round')g+=`<path d="M${x0},${y0}Q${x0+w/2},${y0+10} ${x0+w},${y0}" fill="#C9CED4" stroke="#2a2f35" stroke-width=".6"/>`;
  if(k==='slow'||k==='pslow'||k==='nocut')for(let x=x0+6;x<x0+w-4;x+=12)g+=`<ellipse cx="${x}" cy="${y0+h+3}" rx="6" ry="4" fill="#5B4A3A"/>`;
  if(k==='pfast')for(let x=x0+6;x<x0+w-4;x+=9)g+=`<ellipse cx="${x}" cy="${y0+h+1.5}" rx="3" ry="2" fill="#2A3036"/>`;
  if(k==='fast')g+=`<rect x="${x0}" y="${y0+h-10}" width="${w}" height="10" fill="#7E8893"/><text x="${x0+w/2}" y="${y0+h-2}" text-anchor="middle" font-size="8" fill="#fff">not severed</text>`;
  if(k==='gouge'||k==='slow')for(let x=x0+15;x<x0+w;x+=34)g+=`<path d="M${x},${y0+h*0.3}q4,8 0,16" fill="none" stroke="#2A3036" stroke-width="2"/>`;
  return g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 300':'0 0 560 200');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;const t=S.job&&S.job.t;
  if(S.pr==='oxy'){g+=`<text x="10" y="16" font-weight="700">Oxy-acetylene, carbon steel (typical)</text><text x="10" y="32" opacity=".7">in</text><text x="58" y="32" opacity=".7">tip</text><text x="98" y="32" opacity=".7">O₂ psig</text><text x="162" y="32" opacity=".7">in/min</text>`;
    OXR.forEach((r,i)=>{const y=48+i*15,on=r[0]===t;g+=(on?`<rect x="6" y="${y-11}" width="215" height="15" rx="3" fill="#2F9E5B" opacity=".22"/>`:'')+`<text x="10" y="${y}">${fr(r[0])}</text><text x="58" y="${y}">${r[1]}</text><text x="98" y="${y}">${r[2][0]}–${r[2][1]}</text><text x="162" y="${y}">${r[3][0]}–${r[3][1]}</text>`;});
    g+=`<text x="10" y="${48+6*15+4}" opacity=".75">Acetylene 3–10 psig; never above 15.</text>`;}
  else{g+=`<text x="10" y="16" font-weight="700">Air plasma, shop unit (typical)</text><text x="10" y="32" opacity=".7">in</text><text x="58" y="32" opacity=".7">amps</text><text x="140" y="32" opacity=".7">in/min</text>`;
    PLR.forEach((r,i)=>{const y=48+i*15,on=r[0]===t;g+=(on?`<rect x="6" y="${y-11}" width="215" height="15" rx="3" fill="#2F9E5B" opacity=".22"/>`:'')+`<text x="10" y="${y}">${fr(r[0])}</text><text x="58" y="${y}">${r[1][0]}–${r[1][1]} A</text><text x="140" y="${y}">${r[2][0]}–${r[2][1]}</text>`;});
    g+=`<text x="10" y="${48+4*15+4}" opacity=".75">Over 1 in steel: use oxy-fuel.</text>`;}
  const ex=nar?20:250,ey=nar?170:40;g+=`<text x="${ex}" y="${ey-8}" font-weight="700">Cut face (side view)</text>`+edge(ex,ey,nar?280:290,70)+'</g>';$('chart').innerHTML=g;}
function ui(){$('roJ').textContent=S.job?fr(S.job.t)+' in '+S.job.m.split(' ')[0].toLowerCase():'—';$('roP').textContent=S.run?'Cutting…':S.res?(S.res.stop?'Stopped':'Done'):'—';
  $('roE').textContent=S.run||!S.res?'—':S.res.ok?'Good':({fast:'Not through',pfast:'Bevel, hard dross',slow:'Gouged, slag',pslow:'Heavy dross',round:'Rounded top',gouge:'Gouged',warp:'Warped',nocut:'No cut',unsafe:'Unsafe'}[S.res.kind]);$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✘'?'warn':'ok';}else if(S.run)n.push('Cutting…');else n.push('Choose oxy-fuel or plasma, set it from the chart for this job, then press Cut.');setStatus(n,cls);}
newJob();
startLoop(step,draw,chart,ui,2);
select(6,false);
})();
