const G=3.0;
//@COMMON
initSvg(null);
CO={L:-92,R:92,top:-74,bot:28,gap:13};
const S={run:true,spd:1,bkA:true,bkB:true,ht:true,svC:false,dvC:false,dr:false,vt:false,lk:{},P:85,lvl:1,T:180,vPow:false,vVolt:false,t:0,tr:[],trT:0,msg:[],msgT:0,work:null};
const cfg=()=>({fl:$('fl').checked,fp:$('fp').checked,fc:$('fc').checked});
PARTS=[
{n:1,name:'MCC bucket "P-101"',c:'#8E99A4',a:()=>[-9.5,-6,10.5],does:'Motor control center starter for the pump: breaker, contactor and overload. The handle is the energy-isolating device.',fails:'Labels wrong or swapped after a change; handle linkage broken so it reads OFF while the breaker is ON.',tip:'Always verify at the equipment: try-start and test for absence of voltage.',spec:'480 V, size 2 starter.'},
{n:2,name:'Lighting panel LP-2 (space heater)',c:'#B9C1C9',a:()=>[-3.7,-8,8.8],does:'The motor\'s anti-condensation space heater is fed separately at 120 V and stays on when the motor is off.',fails:'Forgotten: live 120 V leads in the motor terminal box.',tip:'Look for heater leads (H1, H2) and a separate nameplate in the terminal box.',spec:'Breaker 14, 120 V, 200 W heater.'},
{n:3,name:'Local start/stop station',c:'#C8362A',a:()=>[9,-3.5,4.8],does:'Pushbuttons near the motor for normal operation and the try-start.',fails:'Used as an isolation point. A stop button is a control, not isolation.',tip:'After the try-start, put the selector back to Off or Stop.',spec:'Stop (mushroom) and start.'},
{n:4,name:'Motor and terminal box',c:'#4E7DB0',a:()=>[7.7,0,5.6],does:'Drives the pump. The terminal box holds the power leads and heater leads.',fails:'Voltage present from a second source; motor turned by backflow acts as a generator.',tip:'Test every lead to ground and to each other with a rated meter, live-dead-live.',spec:'25 hp, 480 V.'},
{n:5,name:'Pump casing',c:'#6E9BC9',a:()=>[-0.9,-2,3.5],does:'Holds hot water under pressure. This is what gets opened for the seal change.',fails:'Opened while pressurised or full of 180 °F water: scalding spray.',tip:'Crack the flange bolts furthest from you first, so any spray goes away from you.',spec:'Rated 150 psig.'},
{n:6,name:'Suction valve V-1',c:'#C9A227',a:()=>[-9,0,6],does:'Isolates the pump from the tank head.',fails:'Passing (worn seat): liquid keeps coming even when it\'s closed.',tip:'If the drain keeps running, the valve is passing: add a second block valve or a blind.',spec:'6 in gate valve with chain lock.'},
{n:7,name:'Discharge check valve',c:'#7E8893',a:()=>[0.3,-1.4,6.6],does:'Stops backflow when the pump stops.',fails:'Leaks back: header pressure gets into the casing and spins the pump backwards.',tip:'A check valve is never an isolation point.',spec:'Swing check.'},
{n:8,name:'Discharge valve V-2',c:'#C9A227',a:()=>[2.6,0,8.6],does:'Isolates the pump from the live discharge header.',fails:'Left open, relying on the check valve.',tip:'Lock it closed; the header stays at 85 psig.',spec:'4 in gate valve.'},
{n:9,name:'Casing drain V-3',c:'#3E86C9',a:()=>[0.6,-1,0.4],does:'Drains the casing to the floor drain and confirms isolation.',fails:'Opened before the block valves: you drain the tank.',tip:'Watch it: a steady stream after the casing empties means a passing valve.',spec:'3/4 in ball valve.'},
{n:10,name:'Casing vent V-4',c:'#3E86C9',a:()=>[-0.6,0,5.9],does:'Lets air in so the casing drains, and releases trapped pressure.',fails:'Left shut: casing drains slowly or holds pressure.',tip:'Open the vent slowly and stand to the side.',spec:'1/2 in needle valve.'},
{n:11,name:'Pressure gauge',c:'#F2F0EA',a:()=>[-1.4,0,5.4],does:'Shows casing/discharge pressure.',fails:'Isolated or broken: reads zero when it isn\'t.',tip:'Confirm zero by opening the vent and drain, not just by the gauge.',spec:'0–160 psig.'},
{n:12,name:'Locks and tags',c:'#D2342A',a:()=>[-7.2,-6,10.3],does:'Personal lock and danger tag on each isolation point.',fails:'Tag without a lock; someone else\'s lock; key left in the lock.',tip:'One worker, one lock, one key. Use a lockbox for group work.',spec:'Keyed-different safety padlocks.'},
{n:13,name:'Coupling guard',c:'#E2C25A',a:()=>[4.8,-1.2,4.3],does:'Covers the rotating coupling.',fails:'Removed while the shaft can still turn.',tip:'Wait for the shaft to stop, and lock out before removing the guard.',spec:'Yellow mesh guard.'}
];
wireUI();legend();
const say=(m,w)=>{S.msg=[m];S.msgW=!!w;S.msgT=7;};
const powered=()=>cfg().fl?S.bkB:S.bkA;
$('aStop').addEventListener('click',()=>{if(!S.run)return say('Pump already stopped.');S.run=false;say('Pump stopped with the normal stop. The shaft coasts for a few seconds.');});
$('aBk').addEventListener('click',()=>{if(!S.bkA)return say('Already open.');if(S.lk.A)return;const wasRun=S.run;S.bkA=false;if(!cfg().fl&&S.run){S.run=false;}say(wasRun&&!cfg().fl?'Breaker opened under load: the normal stop should come first, to avoid arcing in the bucket.':'Breaker "P-101" opened. The handle shows OFF.',wasRun&&!cfg().fl);});
$('aBk2').addEventListener('click',()=>{if(!S.bkB)return say('Already open.');if(cfg().fl&&S.run)S.run=false;S.bkB=false;say(cfg().fl?'Breaker P-102 opened: this is the one that actually feeds the motor.':'Breaker P-102 opened. That\'s the pump next door, which is now stopped too. Check with operations before you open other people\'s equipment.',!cfg().fl);});
$('aHt').addEventListener('click',()=>{if(!S.ht)return say('Already open.');S.ht=false;say('Heater breaker LP-2/14 opened.');});
$('aSv').addEventListener('click',()=>{if(S.svC)return say('Already closed.');S.svC=true;say('Suction valve V-1 closed (handwheel turned to the stop).');});
$('aDv').addEventListener('click',()=>{if(S.dvC)return say('Already closed.');S.dvC=true;say(S.run?'Discharge valve closed with the pump running: it\'s now dead-headed and heating up. Stop the pump first.':'Discharge valve V-2 closed.',S.run);});
$('aLk').addEventListener('click',()=>{const c=cfg();let n=0;const add=(k,cond)=>{if(cond&&!S.lk[k]){S.lk[k]=true;n++;}};add('A',!S.bkA);add('B',!S.bkB);add('H',!S.ht);add('S',S.svC);add('D',S.dvC);
  say(n?`${n} lock${n>1?'s':''} and tag${n>1?'s':''} applied to the isolated points.`:'Nothing isolated yet to lock.');});
$('aVt').addEventListener('click',()=>{if(S.vt)return;S.vt=true;say(S.P>5?`Vent cracked: ${Math.round(S.P)} psig hot water sprays out of the vent. Isolate first, then bleed.`:'Vent V-4 open.',S.P>20);});
$('aDr').addEventListener('click',()=>{if(S.dr)return;S.dr=true;say(!S.svC?'Drain opened with the suction valve open: you\'re draining the tank onto the floor. Close V-1 first.':'Drain V-3 open: casing draining to the floor drain.',!S.svC);});
$('aTry').addEventListener('click',()=>{if(S.run)return say('It\'s running: stop it first.');if(powered()){S.run=true;S.spd=Math.max(S.spd,0.2);S.vPow=false;say(cfg().fl&&!S.bkA?'THE MOTOR STARTED. The breaker labelled P-101 doesn\'t feed this motor (labels swapped). This is exactly why you try-start. Stop it, find the right breaker (P-102), and correct the labels.':'The motor started: it isn\'t isolated. Stop it and open the breaker.',true);}else{S.vPow=true;say('Pressed Start: nothing happened. Isolation verified. Selector returned to Off.');}});
$('aTv').addEventListener('click',()=>{const p=powered(),h=S.ht;S.vVolt=!p&&!h;say(p?'Meter reads 480 V on T1-T2-T3: the motor leads are live!':(h?'Motor leads read 0 V, but H1-H2 read 120 V: the space heater is still live. Open and lock LP-2/14.':'Live-dead-live: 0 V phase to phase and to ground on the motor and heater leads. Verified.'),p||h);});
$('aWork').addEventListener('click',()=>{const c=cfg();const f=[];
  if(S.spd>0.03)f.push('the shaft is still turning');
  if(powered())f.push('the motor can still start'+(c.fl&&!S.bkA?' (the breaker you opened feeds a different pump)':''));
  if(S.ht)f.push('120 V heater leads are live in the terminal box');
  const need=[['A',!S.bkA&&!c.fl],['B',!S.bkB&&c.fl],['H',!S.ht],['S',S.svC],['D',S.dvC]];need.forEach(([k,on])=>{if(on&&!S.lk[k])f.push(`isolation point ${({A:'P-101',B:'P-102',H:'LP-2/14',S:'V-1',D:'V-2'})[k]} isn\'t locked`);});
  if(!S.svC)f.push('the suction valve is open to the tank');if(!S.dvC)f.push('the discharge valve is open to the header'+(c.fc?' and the check valve leaks':''));
  if(S.P>2)f.push(`the casing is at ${Math.round(S.P)} psig`);if(S.lvl>0.15)f.push(`the casing is still ${Math.round(S.lvl*100)}% full of ${Math.round(S.T)} °F water`);
  if(S.inflow>0.01&&S.svC&&S.dvC)f.push(c.fp?'the drain keeps running: V-1 is passing, so you need double block and bleed or a blind':'liquid is still coming in');
  if(!S.vPow)f.push('no try-start was done');if(!S.vVolt)f.push('no test for absence of voltage');
  S.work=f;say(f.length?'NOT SAFE to open the casing: '+f.join('; ')+'.':'SAFE: every source is isolated, locked, released and verified. Open the casing, starting with the flange bolts furthest from you.',f.length>0);});
$('aReset').addEventListener('click',()=>{Object.assign(S,{run:true,spd:1,bkA:true,bkB:true,ht:true,svC:false,dvC:false,dr:false,vt:false,lk:{},P:85,lvl:1,T:180,vPow:false,vVolt:false,work:null});say('Restored: pump running, all isolation points open.');});
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;S.msgT=Math.max(0,S.msgT-dt);
  if(S.run&&!powered())S.run=false;
  S.spd=S.run?Math.min(1,S.spd+dt*2):Math.max(0,S.spd-dt/5);
  const gS=S.svC?(c.fp?0.15:0):3,gD=S.dvC?0:((c.fc&&!S.run)?1.2:0),gO=(S.dr?2:0)+(S.vt?0.6:0);
  S.inflow=gS+gD;
  if(S.run&&S.spd>0.5){S.P+=(85-S.P)*Math.min(1,dt*3);}
  else{S.P+=((gS*15+gD*85-gO*S.P-(gS+gD)*S.P))*dt*1.5;S.P=Math.max(0,S.P);}
  const out=S.dr?(S.vt?0.35:0.08):0;S.lvl=Math.max(0,Math.min(1,S.lvl-out*dt+(gS+gD)*0.25*dt*(S.lvl<1?1:0)));
  if(S.lvl<0.15&&S.inflow<0.01)S.T+=(85-S.T)*dt*0.05;else if(S.inflow>0.01)S.T+=(180-S.T)*dt*0.2;
  if(S.t-S.trT>0.12){S.trT=S.t;S.tr.push(S.P);if(S.tr.length>200)S.tr.shift();}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;
  const rows=[['Motor power (480 V)',!powered(),(c.fl?S.lk.B:S.lk.A)&&!powered(),S.spd<0.03&&!powered(),S.vPow&&S.vVolt],
    ['Space heater (120 V)',!S.ht,S.lk.H&&!S.ht,!S.ht,S.vVolt],
    ['Suction head (tank)',S.svC&&!(c.fp),S.lk.S&&S.svC,S.svC&&S.inflow<0.01,S.dr&&S.svC&&S.inflow<0.01],
    ['Discharge header',S.dvC,S.lk.D&&S.dvC,S.dvC,S.dr&&S.dvC&&S.inflow<0.01],
    ['Trapped pressure',null,null,S.P<2,S.vt&&S.P<2],
    ['Hot liquid (180 °F)',null,null,S.lvl<0.15,S.dr&&S.lvl<0.15],
    ['Rotation',!S.run,null,S.spd<0.03,S.spd<0.03]];
  const cx=[10,190,262,334,410];const hd=['Energy source','Isolated','Locked','Released','Verified'];
  hd.forEach((h,i)=>g+=`<text x="${cx[i]+(i?28:0)}" y="16" text-anchor="${i?'middle':'start'}" font-weight="700">${h}</text>`);
  rows.forEach((r,j)=>{const y=38+j*24;g+=`<text x="${cx[0]}" y="${y}">${r[0]}</text>`;for(let i=1;i<5;i++){const v=r[i];const col=v===null?'currentColor':(v?'#2F9E5B':'#B4235A');const op=v===null?0.25:1;g+=`<circle cx="${cx[i]+28}" cy="${y-3}" r="8" fill="${v?col:'none'}" stroke="${col}" stroke-width="1.6" opacity="${op}"/>`+(v===null?`<text x="${cx[i]+28}" y="${y}" text-anchor="middle" opacity=".4">–</text>`:(v?`<path d="M${cx[i]+23} ${y-3} l3 3 l6 -6" stroke="#fff" stroke-width="2" fill="none"/>`:''));}});
  // pressure trend
  const x0=470,x1=550,y0=40,y1=190;g+=`<text x="${x0}" y="${y0-14}">casing psig</text>`;for(const v of [0,40,80])g+=`<line x1="${x0}" y1="${y1-v/90*(y1-y0)}" x2="${x1}" y2="${y1-v/90*(y1-y0)}" stroke="currentColor" opacity=".08"/><text x="${x0-3}" y="${y1-v/90*(y1-y0)+3}" text-anchor="end">${v}</text>`;
  g=trend(g,S.tr,x0,x1,y0,y1,0,90,'#E0533A',1.8);
  if(S.work)g+=`<text x="10" y="222" font-weight="700" fill="${S.work.length?'#B4235A':'#2F9E5B'}">${S.work.length?'Last check: NOT SAFE ('+S.work.length+' problem'+(S.work.length>1?'s':'')+')':'Last check: SAFE TO WORK'}</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const tube=(pts,r,col)=>{const p=path3(pts);return `<path d="${p}" fill="none" stroke="#2a2f35" stroke-width="${2*r*G+1}" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="${col}" stroke-width="${2*r*G}" stroke-linejoin="round"/><path d="${p}" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="${r*G*0.4}" transform="translate(0,${-r*G*0.4})"/>`;};
const pc=p=>lerpC('#9FC7E8','#E0533A',p/85);
function lock(x,y,z){return boxS(x-0.35,x+0.35,y-0.15,y+0.15,z-0.5,z,['#E85A50','#A82820','#D2342A'])+`<path d="${path3([[x-0.22,y,z],[x-0.22,y,z+0.35],[x+0.22,y,z+0.35],[x+0.22,y,z]])}" fill="none" stroke="#8E99A4" stroke-width="1"/>`+polyS([[x+0.4,y,z-0.2],[x+1.2,y,z-0.2],[x+1.2,y,z-1.4],[x+0.4,y,z-1.4]],`fill="#E2C25A" ${ES}`)+tYp(x+0.8,y,z-0.95,'!',0.9,'#B4235A');}
function valve(x,y,z,closed,col,stemDir){const hw=closed?'#B4235A':'#2F9E5B';let s=boxS(x-0.7,x+0.7,y-0.7,y+0.7,z-0.7,z+0.7,['#8E99A4','#5B6670','#6E7F90']);
  if(stemDir==='z')s+=boxS(x-0.2,x+0.2,y-0.2,y+0.2,z+0.7,z+2,['#7E8893','#5B6670','#6E7F90'])+polyS(zEnd(x,y,z+2.1,0.9),`fill="none" stroke="${hw}" stroke-width="2.2"`)+`<path d="${path3([[x-0.9,y,z+2.1],[x+0.9,y,z+2.1]])}" stroke="${hw}" stroke-width="1.2"/>`;
  else s+=boxS(x+0.7,x+2,y-0.2,y+0.2,z-0.2,z+0.2,['#7E8893','#5B6670','#6E7F90'])+polyS(xEnd(x+2.1,y,z,0.9),`fill="none" stroke="${hw}" stroke-width="2.2"`);
  return s;}
function draw(){const c=cfg();let g='';const t=S.t;const rot=S.spd>0.01;
  // floor
  g+=polyS([[-19,-10,0],[15,-10,0],[15,4,0],[-19,4,0]],`fill="currentColor" opacity=".05"`);
  // tank (portion)
  g+=polyS(zH(-19,4,0,13),`fill="#A3ADB7" ${ES}`)+polyS(zEnd(-19,0,13,4).filter(p=>p[1]<=0.01),`fill="#B9C1C9" ${ES}`)+tYp(-17,0,9,'TANK',1.4,'#3A4048');
  // MCC
  g+=part(1,boxS(-12,-7,-10,-6,0,13,['#B9C1C9','#8E99A4','#C8CDD2'])+[[9.2,12.2,'P-101',S.bkA],[5.2,8.2,'P-102',S.bkB]].map(([z0,z1,lab,on])=>polyS([[-11.6,-6,z0],[-7.4,-6,z0],[-7.4,-6,z1],[-11.6,-6,z1]],`fill="#DCE0E4" ${ES}`)+tYp(-10.4,-6,z1-0.7,lab,1,'#3A4048')+boxS(-8.6,-8.1,-6,-5.5,on?z0+1.4:z0+0.6,on?z0+2.4:z0+1.6,[on?'#C8362A':'#2F9E5B','#8E2020','#A82828'])+tYp(-8.35,-5.5,z0+0.25,on?'ON':'OFF',0.8,on?'#B4235A':'#2F9E5B')).join(''));
  if(S.lk.A)g+=part(12,lock(-7.6,-5.4,10.6));if(S.lk.B)g+=part(12,lock(-7.6,-5.4,6.6));
  // lighting panel
  g+=part(2,boxS(-5,-2.5,-9,-8,6,10.5,['#C8CDD2','#8E99A4','#DCE0E4'])+tYp(-3.75,-8,10,'LP-2',1,'#3A4048')+boxS(-3.9,-3.5,-8,-7.7,S.ht?8.4:7.8,S.ht?8.9:8.3,[S.ht?'#C8362A':'#2F9E5B','#8E2020','#A82828']));
  if(S.lk.H)g+=part(12,lock(-3.2,-7.6,8.8));
  // heater cable from LP-2 to motor
  g+=pipe([[-3.7,-8,6],[-3.7,-8,0.2],[7.8,-3,0.2],[7.8,-0.8,4.6]],S.ht?'#E2C25A':'#B9C1C9',0.6);
  // suction line & valve V-1
  const pSuc=15,pCas=S.P;
  g+=tube([[-15,0,2.6],[-9.7,0,2.6]],0.75,pc(pSuc));
  g+=part(6,valve(-9,0,2.6,S.svC,'', 'z')+(S.lk.S?lock(-8.2,0.8,4.7):''));
  g+=tube([[-8.3,0,2.6],[-2.2,0,2.6]],0.75,pc(pCas));
  // base
  g+=boxS(-2,11.6,-2.6,2.6,0,0.5,['#8E99A4','#5B6670','#6E7F90']);
  // drain
  g+=part(9,pipe([[-0.2,-0.2,0.9],[-0.2,-0.2,0.3],[-0.2,-1.4,0.3]],'#7E8893',0.8)+boxS(-0.6,0.2,-1.9,-1.1,0.0,0.6,[S.dr?'#2F9E5B':'#3E86C9','#24804A','#2F9E5B'])+`<path d="${path3([[-0.2,-1.5,0.6],[S.dr?-0.2:0.9,S.dr?-2.6:-1.5,0.7]])}" stroke="${S.dr?'#2F9E5B':'#B4235A'}" stroke-width="1.6"/>`+polyS([[-2.2,-4.4,0.02],[-0.4,-4.4,0.02],[-0.4,-2.8,0.02],[-2.2,-2.8,0.02]],`fill="#3A4048" opacity=".6"`));
  if(S.dr&&(S.lvl>0.02||S.inflow>0.01)&&!RM){for(let k=0;k<6;k++){const tt=((t*1.8+k/6)%1);g+=polyS(circ(0,0,0.18,6).map(p=>[-0.2+p[0],-1.9-tt*1.6,0.4-tt*0.35+p[2]]),`fill="#3E86C9" opacity="${0.9-tt*0.5}"`);}if(S.T>130)for(let k=0;k<3;k++){const tt=((t*0.8+k/3)%1);g+=polyS(circ(-1,0.5+tt*2,0.3+tt*0.5,8).map(p=>[p[0],-3.4,p[2]]),`fill="#F2F0EA" opacity="${0.6-tt*0.5}"`);}}
  // pump casing
  g+=part(5,polyS(xCyl(-2.2,-1.4,0,2.9,1.0),`fill="#6E9BC9" ${ES}`)+polyS(xCyl(-1.4,1.2,0,2.9,2.1),`fill="#6E9BC9" ${ES}`)+polyS(xEnd(1.2,0,2.9,2.1),`fill="#8EB3D9" ${ES}`)+tXp(1.25,0,2.4,'P-101',1.1,'#fff'));
  // vent
  g+=part(10,pipe([[-0.6,0,4.9],[-0.6,0,5.6]],'#7E8893',0.6)+boxS(-0.95,-0.25,-0.35,0.35,5.6,6.1,[S.vt?'#2F9E5B':'#3E86C9','#24804A','#2F9E5B']));
  if(S.vt&&S.P>3&&!RM)for(let k=0;k<4;k++){const tt=((t*2+k/4)%1);g+=polyS(circ(-0.6+tt*1.5,6.3+tt*2.2,0.2+tt*0.6,8),`fill="#F2F0EA" opacity="${0.8-tt*0.7}"`);}
  // gauge
  {const ga=-Math.PI*0.75+Math.min(1,S.P/160)*Math.PI*1.5;g+=part(11,pipe([[0.3,0,5.2],[-1.4,0,5.2]],'#7E8893',0.5)+polyS(circ(-1.4,5.9,0.7,18),`fill="#F2F0EA" ${ES}`)+`<path d="${path3([[-1.4,0,5.9],[-1.4+0.55*Math.sin(ga),0,5.9+0.55*Math.cos(ga)]])}" stroke="#B4235A" stroke-width="1"/>`);}
  // discharge
  g+=tube([[0.3,0,4.6],[0.3,0,5.9]],0.6,pc(pCas));
  g+=part(7,boxS(-0.4,1.0,-0.7,0.7,5.9,7.3,['#8E99A4','#5B6670','#6E7F90'])+tYp(0.3,0.7,6.4,'⇧',1.4,c.fc?'#B4235A':'#3A4048'));
  const pMid=S.dvC?(c.fc?pCas:pCas):85;
  g+=tube([[0.3,0,7.3],[0.3,0,7.9]],0.6,pc(S.dvC?pCas:85));
  g+=part(8,valve(0.3,0,8.6,S.dvC,'','x')+(S.lk.D?lock(2.7,0.4,10.1):''));
  g+=tube([[0.3,0,9.3],[0.3,0,11.2],[0.9,0,11.8],[14,0,11.8]],0.6,pc(85))+tube([[-6,0,11.8],[-0.3,0,11.8]],0.6,pc(85))+tYp(10,0,12.6,'HEADER 85 psig',1.1,'#B4235A');
  // bearing frame, guard, motor
  g+=polyS(xCyl(1.2,3.8,0,2.9,0.9),`fill="#5D8BBB" ${ES}`)+boxS(1.8,3.2,-0.8,0.8,0.5,2.0,['#6E9BC9','#3D6A99','#4E7DB0']);
  g+=part(13,boxS(3.8,5.6,-1.2,1.2,1.6,4.2,['#F2D46A','#B08D1C','#E2C25A']));
  g+=part(4,polyS(xCyl(5.6,10.6,0,2.9,2.1),`fill="#4E7DB0" ${ES}`)+polyS(xEnd(10.6,0,2.9,2.1),`fill="#6E9BC9" ${ES}`)+boxS(5.8,10.2,-1.6,1.6,0.5,1.1,['#3D6A99','#2A4A70','#33598A'])+boxS(7,8.6,-0.8,0.8,4.6,5.8,['#6E9BC9','#3D6A99','#4E7DB0'])+(rot?(()=>{let d='';for(let k=0;k<3;k++){const a=S.t*S.spd*20+k*2.1;d+=`<path d="${path3([[10.62,0,2.9],[10.62,1.8*Math.cos(a),2.9+1.8*Math.sin(a)]])}" stroke="#fff" stroke-width="1"/>`;}return d;})():'')+(powered()?tYp(7.8,0.8,6.2,'480 V',0.9,'#B4235A'):'')+(S.ht?tYp(7.8,0.8,6.9,'120 V',0.9,'#9C7C17'):''));
  // local station
  g+=part(3,boxS(8.8,9.2,-3.7,-3.3,0,3,['#8E99A4','#5B6670','#6E7F90'])+boxS(8.5,9.5,-3.9,-3.1,3,4.8,['#C8CDD2','#8E99A4','#DCE0E4'])+polyS(circ(8.8,4.2,0.25,10).map(p=>[p[0],-3.1,p[2]]),`fill="#C8362A"`)+polyS(circ(9.2,3.6,0.22,10).map(p=>[p[0],-3.1,p[2]]),`fill="#2F9E5B"`));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('roM').textContent=(S.run?'Running':(S.spd>0.03?'Coasting':'Stopped'))+(powered()?' · energised':' · isolated');$('roP').textContent=Math.round(S.P)+' psig · '+Math.round(S.lvl*100)+'%';$('roT').textContent=Math.round(S.T)+' °F';$('roL').textContent=Object.keys(S.lk).length+' (A '+(S.lk.A?'✓':'–')+', P-102 '+(S.lk.B?'✓':'–')+', LP '+(S.lk.H?'✓':'–')+', V-1 '+(S.lk.S?'✓':'–')+', V-2 '+(S.lk.D?'✓':'–')+')';
  const ns=[];let cls='ok';if(S.msgT>0){ns.push(...S.msg);if(S.msgW)cls='warn';}
  else{if(S.run)ns.push('Pump running on the 85 psig header. Work through the steps in order: the buttons are numbered.');
    else if(S.dr&&S.inflow>0.01&&S.svC&&S.dvC){cls='warn';ns.push('The drain keeps running after the casing should be empty: something is passing. '+(c.fp?'The suction valve seat leaks.':'')+(c.fc?' The check valve is leaking back.':''));}
    else ns.push('Isolation in progress. When you think it\'s safe, press "Open the casing" to check.');}
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
