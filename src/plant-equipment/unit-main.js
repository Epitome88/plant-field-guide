const G=2.5;
//@COMMON
initSvg(null);
CO={L:-60,R:74,top:-42,bot:30,gap:10.5};
const FL={A:'Suction strainer plugging',B:'Steam trap failed closed',C:'TT-101 drifted low',D:'FV-101 low instrument air',E:'Starter fuse blown (single phasing)',F:'LT-101 impulse line plugged'};
const CALL={A:'"Flow on FIC-101 is jumping all over and dropping. I think the flowmeter is bad."',B:'"Outlet temperature won\'t come up and E-101 is banging. Can you check TT-101?"',C:'"Lab says this morning\'s product came out hot, but the screen says 160 all day."',D:'"FIC-101 is wide open and we\'re only making about 140 gpm. P-101 must be worn out."',E:'"P-101 tripped. I reset it twice and it tripped again."',F:'"Screen looks normal but P-101 sounds rough. Can you take a look?"'};
const S={f:'A',fixed:false,t:0,job:0,checks:new Set(),wrong:0,log:[],off:0,
  L:60,clog:0,Q:200,Ps:10,Pd:75,cav:0,n:1,run:true,heat:0,amps:[22,22,22],trips:0,
  fic:55,x:55,tic:60,tv:60,Ta:160,Tm:160,Tread:160,hammer:0,ph:0,H:{q:[],qs:[],t:[],l:[],fo:[],to:[]},alarms:[],resetT:0};
PARTS=[
{n:1,name:'Feed tank T-100',c:'#A3ADB7',a:()=>[-14,0,8],does:'Holds the feed for P-101. Level is held at 60 % by a makeup valve on LT-101.',fails:'Runs low if the level control is fooled, starving the pump.',tip:'Check the sight glass against the transmitter on every walk-down.',spec:'5,000 gal.'},
{n:2,name:'LT-101 level transmitter',c:'#3E86C9',a:()=>[-10.4,0.4,2.2],does:'DP level transmitter on the tank bottom tap.',fails:'Plugged impulse line freezes the reading.',tip:'A dead-flat trend is a warning sign: real levels always wiggle.',spec:'0–100 %, 4–20 mA.'},
{n:3,name:'LG-101 sight glass',c:'#8FB7DA',a:()=>[-11,1.6,6],does:'Independent local level indication.',fails:'Dirty glass; isolation valves left shut.',tip:'Blow it down to be sure it isn\'t stuck.',spec:'—'},
{n:4,name:'Suction strainer and dPI',c:'#C9A227',a:()=>[-7.6,0,1.8],does:'Basket strainer protecting the pump, with a differential gauge.',fails:'Plugs with debris: suction pressure falls and the pump cavitates.',tip:'Note the clean dP after each cleaning so you know what "high" means.',spec:'Clean dP ~1.5 psi at 200 gpm.'},
{n:5,name:'P-101 pump and gauges',c:'#4E7DB0',a:()=>[-3.6,0,1.6],does:'Centrifugal pump with suction (PI-101) and discharge (PI-102) gauges.',fails:'Cavitation, wear; blamed for problems elsewhere.',tip:'Discharge pressure up with flow down means something downstream is restricting it, not a worn pump.',spec:'200 gpm at ~65 psi rise.'},
{n:6,name:'Motor M-101 and starter',c:'#5B6670',a:()=>[0.4,0,1.6],does:'20 hp motor on a combination starter with fuses and an overload.',fails:'Single phasing from a blown fuse: high current, overload trips.',tip:'Measure all three phases before resetting an overload twice.',spec:'460 V, 24 A FLA.'},
{n:7,name:'FT-101 magnetic flowmeter',c:'#2F9E5B',a:()=>[2.4,0,6.6],does:'Measures flow for FIC-101.',fails:'Usually fine: noisy readings often mean the process is noisy.',tip:'Check its diagnostics before replacing it.',spec:'0–300 gpm.'},
{n:8,name:'FV-101 control valve',c:'#C9A227',a:()=>[6,0,7.8],does:'Throttles flow on the FIC-101 output, with a positioner and air set.',fails:'Low supply air limits travel; output and stem disagree.',tip:'Compare controller output with the stem indicator.',spec:'Air-to-open, 35 psi supply.'},
{n:9,name:'E-101 heat exchanger',c:'#B9C1C9',a:()=>[13,0,7.2],does:'Steam on the shell side heats the process water in the tubes.',fails:'Floods with condensate if the trap fails closed: duty drops, water hammer.',tip:'Banging plus a wide-open steam valve means condensate isn\'t leaving.',spec:'70 → 160 °F at 200 gpm.'},
{n:10,name:'TV-101 steam valve',c:'#D9DCDF',a:()=>[13,-3,10],does:'Throttles steam on the TIC-101 output.',fails:'—',tip:'—',spec:'Air-to-open.'},
{n:11,name:'ST-101 steam trap',c:'#8FB7DA',a:()=>[13.6,0,2.4],does:'F&T trap draining condensate from the shell.',fails:'Failed closed: cold outlet, no discharge sound.',tip:'Test with temperature and ultrasound, not by looking.',spec:'—'},
{n:12,name:'TT-101 temperature transmitter',c:'#E08A2A',a:()=>[18.6,0,7.6],does:'RTD and transmitter on the outlet for TIC-101.',fails:'Drift or a damaged sensor: the loop controls to the wrong temperature.',tip:'A loop with a bad measurement looks perfect on the screen.',spec:'0–250 °F.'},
{n:13,name:'TI-101 local thermometer',c:'#B4235A',a:()=>[20.4,0,7.6],does:'Bimetal dial thermometer in its own thermowell.',fails:'—',tip:'The independent check for TT-101.',spec:'—'},
{n:14,name:'PLC / HMI panel',c:'#3A4048',a:()=>[3,-6,5],does:'Runs FIC-101, TIC-101, level control, alarms and the pump interlocks.',fails:'—',tip:'Look at outputs, not just PVs.',spec:'—'}
];
wireUI();legend();
const ks=Object.keys(FL);
function newJob(force){let f=force;if(!f)do{f=ks[Math.floor(Math.random()*ks.length)];}while(f===S.f&&S.job>0);
  Object.assign(S,{f,fixed:false,t:0,checks:new Set(),wrong:0,off:0,L:60,clog:0,n:1,run:true,heat:0,trips:0,fic:55,tic:60,Ta:160,Tm:160,Tread:160,hammer:0,alarms:[],resetT:0,H:{q:[],qs:[],t:[],l:[],fo:[],to:[]}});
  if(f==='E'){S.heat=0.7;}if(f==='F'){S.L=24;}if(f==='C'){S.Ta=S.Tm=186;S.tic=S.tv=90;}
  S.job++;S.log=['Call from the operator: '+CALL[f]];$('dg').value='';$('call').textContent='Operator: '+CALL[f];}
$('bNew').addEventListener('click',newJob);
const addLog=m=>{S.log.push(m);if(S.log.length>9)S.log.shift();};
const F=k=>!S.fixed&&S.f===k;
// --------- model ---------
function hydraulics(){const sp=S.n;let lo=0,hi=400;let Ps=0,dps=0;
  const Pstat=-6+S.L*0.27,vort=Math.max(0,(14-S.L)/10);const xe=S.x/100;
  for(let i=0;i<40;i++){const Q=(lo+hi)/2;dps=1.5*(Q/200)**2/Math.max(0.05,1-S.clog)**2;Ps=Pstat-dps;
    const npsha=(Ps+14.7-0.95)*2.31,cav=Math.max(vort,Math.min(1,(13-npsha)/8));
    const rise=Math.max(0,(sp*sp*82-0.00042*Q*Q)*(1-0.6*cav));const Pd=Ps+rise;
    const dpv=Pd-25-0.0004*Q*Q;const Qv=xe>0.01&&dpv>0?Math.min(1,xe)*63*Math.sqrt(dpv):0;
    if(Qv>Q)lo=Q;else hi=Q;}
  const Q=(lo+hi)/2;const npsha=(Ps+14.7-0.95)*2.31;
  S.cav=Math.min(1,Math.max(vort,(13-npsha)/8));S.Q=Q;S.Ps=Ps;S.Pd=Ps+Math.max(0,(sp*sp*82-0.00042*Q*Q)*(1-0.6*S.cav));S.dpStr=dps;}
function step(dt){S.t+=dt;S.ph+=dt*8;
  // developing faults
  if(F('A'))S.clog=Math.min(0.93,0.66+S.t*0.004);else S.clog=Math.max(0,S.clog-dt);
  // level: makeup controlled on LT reading
  const Lread=F('F')?60:S.L+0.6*Math.sin(S.t*0.7)+0.3*Math.sin(S.t*2.1);const makeup=Math.max(0,Math.min(400,S.Q+(60-Lread)*20));
  if(F('F'))S.L=Math.max(4,S.L-dt*0.6);else S.L+=(makeup-S.Q)*dt*0.004;S.L=Math.max(2,Math.min(98,S.L));S.Lread=Lread;
  // motor
  if(S.run){S.n+=((F('E')?(S.trips?0:0.93):1)-S.n)*dt*2;}else S.n=Math.max(0,S.n-dt*0.6);
  const load=S.run?S.Q/200:0;const sp=F('E');
  S.amps=S.run?(sp?(S.trips?[0.3,125,123]:[0.3,38*load+6,36*load+6]):[22*load+3,22.4*load+3,21.8*load+3]):[0,0,0];
  if(S.run){S.heat+=dt*(Math.max(...S.amps)/24>1.15?0.05*(Math.max(...S.amps)/24-1):-0.02);S.heat=Math.max(0,S.heat);if(S.heat>1){S.run=false;S.trips++;S.resetT=4;addLog('P-101 tripped on overload.');}}
  else if(S.resetT>0){S.resetT-=dt;if(S.resetT<=0&&S.trips<3){S.run=true;S.heat=0.55;addLog('Operator reset P-101 and restarted it.');}}
  hydraulics();
  // flow measurement
  const Qm=Math.max(0,S.Q+(S.cav>0.05?(Math.random()-0.5)*90*S.cav:(Math.random()-0.5)*1.5));S.Qm=S.Qm==null?Qm:S.Qm+(Qm-S.Qm)*Math.min(1,dt*6);
  // FIC PI (reverse not needed: air-to-open, flow low -> open)
  const ef=200-S.Qm;S.fic=Math.max(0,Math.min(100,S.fic+dt*ef*0.12));
  const cap=F('D')?32:100;S.x+= (Math.min(S.fic,cap)-S.x)*Math.min(1,dt*3);
  // exchanger
  const flooded=F('B');const dmax=flooded?2.6e6:1.25e7;const duty=Math.min(S.tv/100*1.25e7,dmax);
  const Qw=Math.max(5,S.Q);const Tss=70+duty/(Qw*500*0.97);S.Ta+=(Math.min(320,Tss)-S.Ta)*Math.min(1,dt/6);
  S.Tm+=(S.Ta-S.Tm)*Math.min(1,dt/2.5);S.Tread=S.Tm-(F('C')?26:0);
  S.hammer=flooded&&S.tv>70?(Math.sin(S.t*2.3)>0.93?1:Math.max(0,S.hammer-dt*3)):0;
  // TIC PI
  const et=160-S.Tread;S.tic=Math.max(0,Math.min(100,S.tic+dt*et*0.35));S.tv+=(S.tic-S.tv)*Math.min(1,dt*2);
  // off-spec: actual temperature outside 150–170 or flow < 180
  if(!S.fixed&&(Math.abs(S.Ta-160)>10||S.Q<180))S.off+=dt;
  // alarms
  const act=new Set();if(S.Qm<170)act.add('FIC-101 LOW FLOW');if(S.fic>95)act.add('FIC-101 OUTPUT HIGH');if(S.Tread<150)act.add('TIC-101 LOW TEMP');if(S.Tread>170)act.add('TIC-101 HIGH TEMP');if(S.tic>95)act.add('TIC-101 OUTPUT HIGH');if(S.Lread<25)act.add('LT-101 LOW LEVEL');if(!S.run)act.add('P-101 OVERLOAD TRIP');
  S.alarms=S.alarms.filter(a=>act.has(a.m));act.forEach(m=>addAlarm(m));
  // history (every 0.5 s)
  S.hT=(S.hT||0)+dt;if(S.hT>0.5){S.hT=0;const h=S.H,push=(a,v)=>{a.push(v);if(a.length>120)a.shift();};push(h.q,S.Qm);push(h.t,S.Tread);push(h.l,S.Lread);push(h.fo,S.fic);push(h.to,S.tic);}}
function addAlarm(m){if(!S.alarms.find(a=>a.m===m)){S.alarms.unshift({m,t:S.t});if(S.alarms.length>7)S.alarms.pop();}}
// --------- checks ---------
const CK={
 hmi:()=>`HMI: FIC-101 PV ${S.Qm.toFixed(0)} gpm, SP 200, output ${S.fic.toFixed(0)} %. TIC-101 PV ${S.Tread.toFixed(0)} °F, SP 160, output ${S.tic.toFixed(0)} %. LT-101 ${S.Lread.toFixed(0)} %${S.trips?`. P-101 tripped ${S.trips}×`:''}.`,
 pg:()=>`PI-101 suction ${S.Ps.toFixed(1)} psig (normal ~10), PI-102 discharge ${S.Pd.toFixed(0)} psig (normal ~75)${S.cav>0.1?'; suction needle bouncing':''}.`,
 str:()=>`Strainer dPI: ${S.dpStr.toFixed(1)} psi (clean ~1.5).`,
 lis:()=>!S.run&&S.n<0.1?'P-101 is stopped.':S.cav>0.1?'Crackling, gravel-in-the-casing noise: cavitation.':F('E')?'Loud 120 Hz electrical hum from the motor.':'Smooth, normal pump noise.',
 amp:()=>S.run?`Clamp meter: L1 ${S.amps[0].toFixed(1)} A, L2 ${S.amps[1].toFixed(1)} A, L3 ${S.amps[2].toFixed(1)} A (FLA 24 A).`:'Motor stopped: 0 A on all phases. Overload relay tripped.',
 fv:()=>`FV-101 stem indicator ${S.x.toFixed(0)} % with the controller asking for ${S.fic.toFixed(0)} %. Supply gauge ${F('D')?'14':'35'} psi (should be 35).`,
 ft:()=>`FT-101 diagnostics: coil OK, electrodes OK, empty pipe no${S.cav>0.1?', "process noise high"':''}. Verification passed.`,
 ti:()=>`TI-101 local: ${S.Tm.toFixed(0)} °F. TT-101 shows ${S.Tread.toFixed(0)} °F.`,
 trap:()=>F('B')?'ST-101: inlet 120 °F and outlet cold, silent on ultrasound. Shell is flooding.':`ST-101: inlet ${S.tv>5?'hot':'warm'}, modulating discharge on ultrasound. Working.`,
 lg:()=>`LG-101 sight glass: ${S.L.toFixed(0)} %. LT-101 shows ${S.Lread.toFixed(0)} %.`};
document.querySelectorAll('#checks [data-c]').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.c;S.checks.add(c);addLog('▸ '+CK[c]());}));
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.fixed)return;
  if(d===S.f){S.fixed=true;S.clog=0;S.run=true;{const B=document.body.dataset;B.fix=(+(B.fix||0))+1;B.fixc=(+(B.fixc||0))+(S.wrong===0?1:0);}S.heat=0;S.trips=0;S.alarms=[];if(d==='F')S.L=S.L;addLog(`✔ Fixed: ${FL[d]}. ${S.checks.size} checks, ${S.wrong} wrong repair${S.wrong===1?'':'s'}. Watch the unit settle.`);}
  else{S.wrong++;const why={X1:'New flowmeter installed: same readings. The meter was fine.',X2:'Pump swapped (8 hours of downtime): no change.',X3:'Loops retuned: the problem is still there, now with different-looking trends.'}[d]||`Did "${$('dg').selectedOptions[0].text}": no change.`;addLog('✘ '+why);}});
window.__tj=f=>newJob(f);window.__ts=S;newJob();
// --------- HMI chart ---------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  g+=`<rect x="0" y="0" width="560" height="208" rx="6" fill="#D5D8DC" opacity=".55"/>`;
  const box=(x,y,w,h,title,arrs,lo,hi,sp,unit)=>{let s=`<text x="${x}" y="${y-4}" font-weight="700" fill="#2A3036">${title}</text><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#ECEEF0" stroke="#A3ADB7"/>`;
    if(sp!=null){const yy=y+h-(sp-lo)/(hi-lo)*h;s+=`<line x1="${x}" y1="${yy}" x2="${x+w}" y2="${yy}" stroke="#5B6670" stroke-dasharray="4 3"/>`;}
    arrs.forEach(([a,c,l2,h2])=>{s=trend(s,a,x,x+w,y,y+h,l2??lo,h2??hi,c,1.8);});
    s+=`<text x="${x+w-2}" y="${y+10}" text-anchor="end" fill="#5B6670" font-size="8">${hi}${unit}</text><text x="${x+w-2}" y="${y+h-3}" text-anchor="end" fill="#5B6670" font-size="8">${lo}</text>`;return s;};
  g+=box(10,18,250,52,'FIC-101 flow (gpm) · output %',[[S.H.q,'#2A5F8F'],[S.H.fo,'#C9A227',0,100]],0,300,200,'');
  g+=box(10,90,250,52,'TIC-101 outlet (°F) · output %',[[S.H.t,'#B4235A'],[S.H.to,'#C9A227',0,100]],60,220,160,'');
  g+=box(10,162,250,36,'LT-101 level (%)',[[S.H.l,'#3E86C9']],0,100,60,'');
  // faceplates
  const fp=(x,y,tag,pv,u,sp,out)=>`<rect x="${x}" y="${y}" width="128" height="62" rx="4" fill="#ECEEF0" stroke="#A3ADB7"/><text x="${x+6}" y="${y+13}" font-weight="700" fill="#2A3036">${tag}</text><text x="${x+6}" y="${y+30}" font-size="15" font-weight="700" fill="#15202B">${pv}<tspan font-size="9"> ${u}</tspan></text><text x="${x+6}" y="${y+44}" fill="#5B6670">SP ${sp}</text><text x="${x+6}" y="${y+56}" fill="#5B6670">OUT ${out}</text><rect x="${x+108}" y="${y+8}" width="10" height="48" fill="#D5D8DC"/><rect x="${x+108}" y="${y+56-0.48*parseFloat(out)}" width="10" height="${0.48*parseFloat(out)}" fill="#C9A227"/>`;
  g+=fp(278,10,'FIC-101',S.Qm.toFixed(0),'gpm','200',S.fic.toFixed(0)+'%');g+=fp(418,10,'TIC-101',S.Tread.toFixed(0),'°F','160',S.tic.toFixed(0)+'%');
  g+=`<rect x="278" y="80" width="268" height="20" rx="4" fill="#ECEEF0" stroke="#A3ADB7"/><text x="286" y="94" fill="#2A3036">P-101 <tspan font-weight="700" fill="${S.run?'#2F9E5B':'#C8362A'}">${S.run?'RUNNING':'TRIPPED'}</tspan>   LT-101 ${S.Lread.toFixed(0)} %</text>`;
  g+=`<text x="278" y="116" font-weight="700" fill="#2A3036">Alarms (${S.alarms.length})</text>`;
  S.alarms.slice(0,6).forEach((a,i)=>{const hi=/TRIP|LOW LEVEL/.test(a.m);g+=`<rect x="278" y="${121+i*14}" width="10" height="10" fill="${hi?'#C8362A':'#E2C25A'}"/><text x="294" y="${130+i*14}" fill="#2A3036">${a.m}</text>`;});
  if(!S.alarms.length)g+=`<text x="278" y="132" fill="#5B6670">None</text>`;
  // field log
  g+=`<text x="10" y="226" font-weight="700">Field log</text>`;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  let yy=240;const lines=[];S.log.forEach((m,i)=>{wrap(m,100).forEach((l,j)=>lines.push([l,j===0&&i>0]));});
  lines.slice(-14).forEach(([l,gap],i)=>{if(gap&&i)yy+=3;g+=`<text x="10" y="${yy}" font-size="8.6">${esc0(l)}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
const esc0=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
// --------- drawing ---------
const tube=(pts,col,w)=>pipe(pts,col,w||2.2);
function draw(){let g='';const ph=RM?0:S.ph;const water='#3E86C9',hot=lerpC('#3E86C9','#C8566F',(S.Ta-70)/120),steam='#D9DCDF',cond='#8FB7DA';
  const fixedA=S.fixed&&S.f;
  g+=polyS([[-19,-8,0],[22,-8,0],[22,4,0],[-19,4,0]],`fill="currentColor" opacity=".05"`);
  // PLC panel (back)
  g+=part(14,boxS(1,5,-7,-6,0,7,['#5B6670','#2A3036','#3A4048'])+polyS([[1.6,-5.98,4],[4.4,-5.98,4],[4.4,-5.98,6.2],[1.6,-5.98,6.2]],`fill="${S.alarms.length?(Math.sin(S.t*6)>0?'#C8362A':'#E2C25A'):'#5FBF85'}"`)+tYp(3,-5.97,3.2,'HMI',1.4,'#C8D0D7'));
  // steam header from back to TV-101
  g+=tube([[13,-7,10],[13,-3,10]],steam,1.8)+tube([[13,-3,10],[13,-1.6,10],[13,-1.6,8.2],[13,0,8.2]],steam,1.8);
  g+=part(10,boxS(12.4,13.6,-3.6,-2.4,9.4,10.6,['#C8D0D7','#8E99A4','#A3ADB7'])+polyS(zCyl(13,-3,0.7,10.6,11.6),`fill="#D9DCDF" ${ES}`)+tYp(13,-2.38,9.7,(S.tv|0)+'%',0.9,'#2A3036'));
  if(S.tv>5)g+=flow([[13,-7,10],[13,-1.6,10],[13,-1.6,8.2]],'#7E8893',0.8,ph*S.tv/40);
  // tank (back half + liquid section)
  g+=part(1,polyS(zH(-14,3,0,9),`fill="#B9C1C9" ${ES}`)+rY(-17,-11,0,Math.max(0.1,9*S.L/100),`fill="${water}" opacity=".85"`)+cutS([[-17,0,0],[-17,0,9]])+cutS([[-11,0,0],[-11,0,9]])+polyS(zEnd(-14,0,9,3).filter(p=>p[1]<=0.01),`fill="none" stroke="#7E8893" stroke-width=".8"`)+tYp(-14,0.02,4,'T-100',1.4,'#15202B'));
  // sight glass
  g+=part(3,boxS(-11.3,-10.9,1.2,1.6,1,8,['#DCE2E6','#A3ADB7','#E8F1F8'])+polyS([[-11.3,1.62,1],[-10.9,1.62,1],[-10.9,1.62,1+7*S.L/100],[-11.3,1.62,1+7*S.L/100]],`fill="${water}"`)+tube([[-11.1,1.4,1],[-11.1,0.2,1]],'#A3ADB7',0.8)+tube([[-11.1,1.4,8],[-11.1,0.2,8]],'#A3ADB7',0.8));
  // LT-101
  g+=part(2,tube([[-11,0,0.6],[-10.4,0,0.6],[-10.4,0.6,0.6]],F('F')?'#7A4E2A':'#A3ADB7',0.8)+boxS(-10.9,-9.9,0.4,1.2,1.4,2.6,['#6E9BC9','#3D6A99','#4E7DB0'])+tYp(-10.4,1.22,1.9,(S.Lread|0)+'%',0.75,'#FFFFFF'));
  // suction pipe & strainer
  g+=tube([[-11,0,1],[-8.4,0,1]],water)+tube([[-6.8,0,1],[-4.6,0,1]],water);
  g+=part(4,polyS(zCyl(-7.6,0,0.9,0,2.6),`fill="${fixedA==='A'?'#E0533A':'#C9A227'}" ${ES}`)+polyS(zEnd(-7.6,0,2.6,0.9),`fill="#DCC06A" ${ES}`)+polyS(circ(-7.6,3.6,0.55,14).map(p=>[p[0],0.6,p[2]]),`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".5"`)+`<line x1="${P(-7.6*G,0.6*G,3.6*G)[0]}" y1="${P(-7.6*G,0.6*G,3.6*G)[1]}" x2="${P((-7.6+0.45*Math.cos(-2.3+Math.min(2.6,S.dpStr/6)*1.6))*G,0.6*G,(3.6+0.45*Math.sin(-2.3+Math.min(2.6,S.dpStr/6)*1.6))*G)[0]}" y2="${P((-7.6+0.45*Math.cos(-2.3+Math.min(2.6,S.dpStr/6)*1.6))*G,0.6*G,(3.6+0.45*Math.sin(-2.3+Math.min(2.6,S.dpStr/6)*1.6))*G)[1]}" stroke="#C8362A" stroke-width=".7"/>`);
  if(S.Q>5)g+=flow([[-11,0,1],[-4.6,0,1]],'#DCEBF7',0.9,ph*S.Q/100);
  // pump
  g+=part(5,polyS(yCyl(-3.6,1.6,1.5,-0.7,0.7),`fill="${S.cav>0.1?lerpC('#4E7DB0','#B9C1C9',Math.abs(Math.sin(S.t*20))):'#4E7DB0'}" ${ES}`)+boxS(-4.6,-2.6,-0.9,0.9,0,0.4,['#6E7F90','#3A4048','#5B6670'])+polyS(circ(-5,2.4,0.4,12).map(p=>[p[0],0.4,p[2]]),`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".5"`)+polyS(circ(-3.6,4.6,0.4,12).map(p=>[p[0]+0.9,0.4,p[2]]),`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".5"`)+(S.cav>0.1?tYp(-3.6,0.72,3.6,'CAVITATING',0.85,'#C8362A'):''));
  g+=part(6,polyS(xCyl(-2.2,2.8,0,1.6,1.1),`fill="${!S.run?'#8E99A4':F('E')?'#8A6B6B':'#5B6670'}" ${ES}`)+polyS(xEnd(2.8,0,1.6,1.1),`fill="#3A4048" ${ES}`)+boxS(-0.6,0.6,-1.1,-0.4,2.7,3.5,[fixedA==='E'?'#E0533A':'#8E99A4','#5B6670','#6E7F90'])+(!S.run?tYp(0.3,1.12,1.2,'TRIPPED',0.9,'#C8362A'):'')+(S.run&&!RM?polyS(circ(0,0,0.25,6).map(p=>[2.82,0.6*Math.cos(S.ph*S.n+p[0]*3),1.6+0.6*Math.sin(S.ph*S.n+p[0]*3)]),`fill="#C8D0D7"`):''));
  // discharge to FT, FV, exchanger
  const dpath=[[-3.6,0,3.1],[-3.6,0,6.6],[9.4,0,6.6],[9.4,0,7.2]];
  g+=tube(dpath,water);if(S.Q>5)g+=flow(dpath,'#DCEBF7',0.9,ph*S.Q/100);
  g+=part(7,polyS(xCyl(1.6,3.2,0,6.6,0.75),`fill="#2F9E5B" ${ES}`)+boxS(2.1,2.7,-0.4,0.4,7.35,8.1,['#5FBF85','#24804A','#2F9E5B'])+tYp(2.4,0.42,7.5,(S.Qm|0)+'',0.75,'#FFFFFF'));
  g+=part(8,boxS(5.4,6.6,-0.6,0.6,6,7.2,[fixedA==='D'?'#E87A62':'#C9A227','#9C7C17','#B08D1C'])+tube([[6,0,7.2],[6,0,8.2]],'#A3ADB7',0.7)+polyS(zCyl(6,0,0.9,8.2,8.9),`fill="#6E9BC9" ${ES}`)+polyS(zEnd(6,0,8.9,0.9),`fill="#8FB7DA" ${ES}`)+boxS(6.9,7.5,-0.3,0.3,7.6,8.6,['#C8D0D7','#8E99A4','#A3ADB7'])+tYp(6,0.62,6.3,(S.x|0)+'%',0.8,'#15202B'));
  // exchanger
  const shell=F('B')?lerpC(cond,'#9FB6C8',0.3):'#C8D0D7';
  g+=part(9,polyS(xCyl(9.4,17.4,0,7.2,1.6),`fill="${shell}" ${ES}`)+polyS(xEnd(17.4,0,7.2,1.6),`fill="#A3ADB7" ${ES}`)+(F('B')?polyS([[9.6,1.62,5.6],[17.2,1.62,5.6],[17.2,1.62,5.6+1.9],[9.6,1.62,5.6+1.9]],`fill="${cond}" opacity=".7"`):'')+tYp(13.4,1.62,6.8,'E-101',1.2,'#15202B')+(S.hammer>0.2?tYp(13.4,1.62,9.4,'BANG!',1.6,'#C8362A'):''));
  // condensate & trap
  g+=tube([[13.6,0,5.6],[13.6,0,3.2]],cond,1.4)+part(11,boxS(13,14.2,-0.5,0.5,2,3.2,[fixedA==='B'?'#E87A62':'#6E7F90','#3A4048','#5B6670'])+tube([[14.2,0,2.6],[16,0,2.6],[16,0,0.4]],cond,1.2)+(!F('B')&&S.tv>5&&!RM&&Math.sin(S.t*3)>0.3?tYp(16,0.2,0.2,'~',1.2,'#8FB7DA'):''));
  // outlet with TT and TI
  g+=tube([[17.4,0,7.2],[21.4,0,7.2]],hot)+(S.Q>5?flow([[17.4,0,7.2],[21.4,0,7.2]],'#F4E4E8',0.9,ph*S.Q/100):'');
  g+=part(12,tube([[18.6,0,7.9],[18.6,0,8.8]],'#A3ADB7',0.6)+boxS(18.1,19.1,-0.5,0.5,8.8,9.8,[fixedA==='C'?'#E87A62':'#E08A2A','#B06A1A','#C97A22'])+tYp(18.6,0.52,9.1,(S.Tread|0)+'°',0.8,'#FFFFFF'));
  g+=part(13,tube([[20.4,0,7.9],[20.4,0,8.6]],'#A3ADB7',0.6)+polyS(circ(20.4,9.3,0.7,16).map(p=>[p[0],0.01,p[2]]),`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".6"`)+tYp(20.4,0.02,9.1,(S.Tm|0)+'',0.7,'#B4235A'));
  $('dyn').innerHTML=g;}
// --------- ui ---------
function ui(){$('roQ').textContent=S.Qm.toFixed(0)+' gpm';$('roT').textContent=S.Tread.toFixed(0)+' °F';$('roC').textContent=S.checks.size+' of 10'+(S.wrong?' · '+S.wrong+' wrong':'');$('roS').textContent=Math.round(S.off*10)+' min';
  const n=[];let cls='ok';
  if(S.fixed){n.push(`Fixed: ${FL[S.f]}. ${S.checks.size<=4&&!S.wrong?'Efficient: you went straight from the HMI clue to the field check that proves it.':'Next time: compare controller outputs on the HMI first, then pick the one field check that confirms it.'} Press New shift for another fault.`);}
  else{cls=S.wrong?'warn':S.off>30?'warn':'ok';n.push(S.checks.size?'Keep going: find an independent reading that proves the cause, then pick the repair.':'Start at the HMI: compare each controller\'s output with its measurement, then walk the unit.');}
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,4);
select(1,false);
})();
