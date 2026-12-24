const G=3.2;
//@COMMON
initSvg(null);
CO={L:-64,R:68,top:-52,bot:40,gap:11};
const SC={sludge:'H₂S from sludge in the bottom',n2:'Oxygen-deficient after a nitrogen purge',solvent:'Solvent vapour pooled near the bottom',clean:'Clean tank (watch your own setup)'};
const LIM={o2:[19.5,23.5],lel:10,h2s:10,co:35};
const S={sc:'sludge',gas:[],iso:{in:false,n2:false,mx:false},bump:false,lv:0,fan:false,fanT:0,intk:'clean',att:false,res:false,reads:[],in:false,inT:0,ev:null,alarm:false,res2:null,job:0,log:[],H:[],hT:0,t:0,ph:0,mist:0};
PARTS=[
{n:1,name:'Tank shell (half-section)',c:'#C8CDD2',a:()=>[-3.4,0,10],does:'10 ft diameter process tank, cut away to show the air inside.',fails:'—',tip:'The colours inside are what your meter can\'t show you until you test at each height.',spec:'—'},
{n:2,name:'Top manway',c:'#8E99A4',a:()=>[1.6,0,12.6],does:'24 in entry point; the only way in or out.',fails:'—',tip:'Rescue through a top manway means a tripod and winch.',spec:'24 in.'},
{n:3,name:'Sludge',c:'#7A5E35',a:()=>[0,0,0.4],does:'Residue in the bottom that keeps giving off gas when disturbed.',fails:'—',tip:'Stirring sludge during cleaning releases H₂S: monitor continuously.',spec:'—'},
{n:4,name:'Inlet line and spectacle blind',c:'#3E86C9',a:()=>[-5.4,0,9],does:'Product feed. A spectacle blind turned to the solid side positively isolates it.',fails:'Relying on a closed valve: someone opens it, or it passes.',tip:'Blind or disconnect every line, as close to the tank as possible.',spec:'4 in, class 150 spectacle blind.'},
{n:5,name:'Nitrogen line, valve and blind',c:'#6E9BC9',a:()=>[5.6,0,11],does:'Used to inert the tank. Must be blinded before entry.',fails:'A closed valve that passes slowly displaces oxygen during the job.',tip:'Nitrogen is odourless and gives no warning: people collapse without noticing.',spec:'1 in.'},
{n:6,name:'Mixer and lockout',c:'#5B6670',a:()=>[0,0,14],does:'Agitator on the roof; its blades are inside the space.',fails:'Started by someone who didn\'t know you were inside.',tip:'Lock out at the disconnect and try-start.',spec:'15 hp.'},
{n:7,name:'Ventilation blower and duct',c:'#E2C25A',a:()=>[8,4,1.4],does:'Blows clean air into the space through the manway.',fails:'Intake in dirty air pumps contaminants in.',tip:'Use an explosion-proof (or air-driven) blower, grounded, if flammables are possible.',spec:'2,000 cfm.'},
{n:8,name:'Blower intake hose',c:'#C9A227',a:()=>[S.intk==='truck'?-8:12,6,0.6],does:'Where the blower draws its air from.',fails:'Beside an engine: carbon monoxide.',tip:'Upwind, away from vents, engines and process releases.',spec:'—'},
{n:9,name:'Vacuum truck',c:'#5D8BBB',a:()=>[-10,6,3],does:'Removes the sludge; its engine runs during the job.',fails:'Exhaust drawn into the space.',tip:'—',spec:'—'},
{n:10,name:'Four-gas monitor and probe',c:'#E08A2A',a:()=>[3.4,5.2,1.2],does:'Reads O₂, LEL, H₂S and CO; the probe hose samples at any height.',fails:'Not bump tested: a dead sensor reads zero.',tip:'Allow 1–2 s per foot of hose for the sample to arrive.',spec:'Pump-drawn, 20 ft hose.'},
{n:11,name:'Tripod and retrieval winch',c:'#C8362A',a:()=>[1.6,0,17],does:'Lets the attendant pull the entrant out without going in.',fails:'—',tip:'Entrant wears a full-body harness clipped to the winch line.',spec:'—'},
{n:12,name:'Permit board and attendant station',c:'#F4F4F2',a:()=>[-4,6,2.6],does:'Posted permit, entry log, and the attendant who stays outside.',fails:'—',tip:'The attendant never enters. Their job is to get help and get people out.',spec:'—'}
];
wireUI();legend();
const L=(o2,lel,h2s,co)=>({o2,lel,h2s,co});
function newJob(force){const ks=Object.keys(SC);let sc=force;if(!sc)do{sc=ks[Math.floor(Math.random()*ks.length)];}while(sc===S.sc&&S.job>0);S.sc=sc;
  S.gas={sludge:[L(20.9,0,3,0),L(20.9,0,14,0),L(20.8,4,70,0)],n2:[L(16.5,0,0,0),L(15.6,0,0,0),L(15,0,0,0)],solvent:[L(20.8,2,0,0),L(20.7,10,0,0),L(20.6,38,0,0)],clean:[L(20.9,0,0,0),L(20.9,0,0,0),L(20.9,0,0,0)]}[sc].map(o=>({...o}));
  Object.assign(S,{iso:{in:false,n2:false,mx:false},bump:false,fan:false,fanT:0,att:false,res:false,reads:[],in:false,inT:0,ev:null,alarm:false,res2:null,H:[],mist:0});
  ['iIn','iN2','iMx','bFan','pAtt','pRes'].forEach(i=>$(i).setAttribute('aria-pressed','false'));$('bFan').textContent='Blower on';$('intk').value=Math.random()<0.5?'truck':'clean';S.intk=$('intk').value;
  S.jt=0;S.job++;S.log=['Job: replace the mixer seal inside tank T-4. The tank was emptied and the vac truck is removing the sludge. Prepare the entry.'];}
window.__cj=s=>newJob(s);
$('bNew').addEventListener('click',()=>newJob());
const addLog=m=>{S.log.push(m);if(S.log.length>8)S.log.shift();};
const tog=(id,key,msg)=>$(id).addEventListener('click',()=>{if(S.iso[key])return;S.iso[key]=true;$(id).setAttribute('aria-pressed','true');addLog(msg);});
tog('iIn','in','Inlet spectacle blind swung to the solid side; tagged.');tog('iN2','n2','Nitrogen line blinded at the tank nozzle; tagged.');tog('iMx','mx','Mixer locked out at the disconnect; try-start: nothing.');
$('bBump').addEventListener('click',()=>{S.bump=true;addLog('Bump test passed: all four sensors alarmed on test gas.');});
seg('data-lv',v=>{S.lv=+v;});
$('intk').addEventListener('change',()=>{S.intk=$('intk').value;});
$('bFan').addEventListener('click',()=>{S.fan=!S.fan;$('bFan').setAttribute('aria-pressed',S.fan);$('bFan').textContent=S.fan?'Blower off':'Blower on';if(S.fan)S.fanT=0;addLog(S.fan?`Blower running, intake ${S.intk==='truck'?'beside the vac truck':'upwind in clear air'}.`:'Blower stopped.');});
$('pAtt').addEventListener('click',()=>{S.att=true;$('pAtt').setAttribute('aria-pressed','true');});
$('pRes').addEventListener('click',()=>{S.res=true;$('pRes').setAttribute('aria-pressed','true');});
const fmt=g=>`O₂ ${g.o2.toFixed(1)} % · LEL ${Math.round(g.lel)} % · H₂S ${Math.round(g.h2s)} ppm · CO ${Math.round(g.co)} ppm`;
const okGas=g=>g.o2>=LIM.o2[0]&&g.o2<=LIM.o2[1]&&g.lel<LIM.lel&&g.h2s<LIM.h2s&&g.co<LIM.co;
const disp=g=>S.bump?g:{o2:g.o2,lel:S.sc==='solvent'?0:g.lel,h2s:S.sc==='sludge'?0:g.h2s,co:g.co};
$('bRead').addEventListener('click',()=>{const g=disp(S.gas[S.lv]);S.reads.push({lv:S.lv,t:S.t,g:{...g},vent:S.fan&&S.fanT>15,bump:S.bump});addLog(`${['Top','Middle','Bottom'][S.lv]}: ${fmt(g)}${S.bump?'':' (meter not bump tested)'}${okGas(g)?'':' ⚠ ALARM'}`);});
$('bEnter').addEventListener('click',()=>{if(S.in)return;const why=[];
  if(!S.bump)why.push('the meter hasn\'t been bump tested');
  const recent=[0,1,2].map(lv=>S.reads.filter(r=>r.lv===lv&&S.t-r.t<90).pop());if(recent.some(r=>!r))why.push('you haven\'t tested all three levels recently');else{if(recent.some(r=>!r.vent)&&S.sc!=='clean')why.push('the readings were taken before ventilating');if(recent.some(r=>!okGas(r.g)))why.push('a reading is outside the limits');}
  if(!S.att)why.push('no attendant posted');if(!S.res)why.push('no retrieval system rigged');
  if(why.length){addLog('✘ Entry supervisor won\'t sign: '+why.join('; ')+'.');S.mist++;return;}
  S.in=true;S.inT=0;S.alarm=false;S.ev=null;addLog((S.iso.in&&S.iso.n2&&S.iso.mx?'Permit signed.':'Permit signed in this exercise, but isolation is not complete. A real entry supervisor must refuse.')+' Entrant down the ladder to the mixer at the bottom, wearing a harness and a personal monitor. Attendant at the manway.');});
$('bExit').addEventListener('click',()=>{if(!S.in)return;S.in=false;addLog('Attendant orders everyone out. Entrant climbs out.');});
newJob();
function step(dt){S.t+=dt;S.jt=(S.jt||0)+dt;S.ph+=dt;if(S.fan)S.fanT+=dt;
  const n2leak=!S.iso.n2;const truck=S.fan&&S.intk==='truck';
  S.gas.forEach((g,i)=>{const k=[0.09,0.07,0.05][i];
    if(S.fan){const o2eq=20.9-(n2leak?Math.min(3,0.6+0.018*S.jt):0);g.o2+=(o2eq-g.o2)*k*dt;
      const h2sEq=S.sc==='sludge'?[0.3,1.5,4][i]*(S.in?2.4:1):0;g.h2s+=(h2sEq-g.h2s)*k*dt;
      const lelEq=S.sc==='solvent'?[0,0.5,2][i]:0;g.lel+=(lelEq-g.lel)*k*dt;
      g.co+=((truck?[70,78,74][i]:0)-g.co)*k*dt;}
    else{if(n2leak)g.o2=Math.max(10,g.o2-0.015*dt);if(S.sc==='sludge'&&i===2)g.h2s=Math.min(90,g.h2s+0.4*dt);g.co=Math.max(0,g.co-0.02*g.co*dt);}});
  if(S.in){S.inT+=dt;const g=S.gas[2];
    if(!okGas(g)&&!S.alarm){S.alarm=true;S.in=false;addLog(`🚨 Personal monitor alarm at the bottom: ${fmt(g)}. Attendant orders the entrant out. They get out. ${!S.iso.n2&&g.o2<19.5?'Cause: the nitrogen valve was passing. A closed valve is not isolation.':truck&&g.co>=35?'Cause: the blower was pulling truck exhaust into the tank.':S.sc==='sludge'?'Cause: disturbing the sludge released more H₂S.':''}`);S.res2='alarm';}
    if(!S.iso.mx&&S.inT>9&&!S.ev){S.ev='mx';S.in=false;addLog('⚠ An operator who didn\'t know anyone was inside bumped the mixer on to "check rotation." The entrant was clear of the blades this time. Lock out every energy source.');S.res2='event';}
    if(!S.iso.in&&S.inT>13&&!S.ev){S.ev='in';S.in=false;addLog('⚠ The transfer pump upstream started on a schedule; product poured in through the unblinded inlet. Entrant got out wet and shaken. A closed valve isn\'t isolation: blind it.');S.res2='event';}
    if(S.in&&S.inT>24){S.in=false;S.res2='done';addLog(`✔ Seal replaced, entrant out, permit closed. ${S.mist?S.mist+' false start'+(S.mist>1?'s':'')+' at the permit.':'Clean entry.'}`);}}
  S.hT+=dt;if(S.hT>0.3){S.hT=0;const g=S.gas[2];S.H.push([g.o2,g.lel,g.h2s,g.co,S.in?1:0]);if(S.H.length>150)S.H.shift();}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  g+=`<text x="8" y="14" font-weight="700">Permit checklist</text>`;
  const recentOK=[0,1,2].every(lv=>{const r=S.reads.filter(x=>x.lv===lv&&S.t-x.t<90).pop();return r&&r.vent&&okGas(r.g);});
  const items=[['Inlet blinded',S.iso.in],['Nitrogen blinded',S.iso.n2],['Mixer locked out',S.iso.mx],['Meter bump tested',S.bump],['Ventilating ≥ 15 s',S.fan&&S.fanT>15],['Top, middle, bottom tested and OK',recentOK],['Attendant posted',S.att],['Retrieval rigged',S.res]];
  items.forEach(([t,ok],i)=>g+=`<text x="8" y="${30+i*13}" fill="${ok?'#2F9E5B':'#8E99A4'}">${ok?'✔':'☐'} ${t}</text>`);
  const tx=226;g+=`<text x="${tx}" y="14" font-weight="700">Your readings</text>`;['','O₂ %','LEL %','H₂S','CO'].forEach((h,i)=>g+=`<text x="${tx+52+i*48-48}" y="28" font-size="8">${h}</text>`);
  ['Top','Middle','Bottom'].forEach((l,lv)=>{const r=S.reads.filter(x=>x.lv===lv).pop();const y=44+lv*16;g+=`<text x="${tx}" y="${y}">${l}</text>`;if(r){const v=r.g;[[v.o2.toFixed(1),v.o2<LIM.o2[0]||v.o2>LIM.o2[1]],[Math.round(v.lel),v.lel>=LIM.lel],[Math.round(v.h2s),v.h2s>=LIM.h2s],[Math.round(v.co),v.co>=LIM.co]].forEach(([t,bad],j)=>g+=`<text x="${tx+52+j*48}" y="${y}" fill="${bad?'#C8362A':'#2F9E5B'}" font-weight="700">${t}</text>`);g+=`<text x="${tx+244}" y="${y}" font-size="7" opacity=".7">${Math.round(S.t-r.t)} s ago${r.vent?'':', no vent'}${r.bump?'':', no bump'}</text>`;}else g+=`<text x="${tx+52}" y="${y}" opacity=".5">not tested</text>`;});
  g+=`<text x="${tx}" y="104" font-size="7.5" opacity=".75">Limits: O₂ 19.5–23.5 % · LEL &lt; 10 % · H₂S &lt; 10 ppm · CO &lt; 35 ppm</text>`;
  // entrant monitor trend
  const x0=tx,x1=550,y0=112,y1=170;g+=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#A3ADB7"/><text x="${x0+3}" y="${y0+10}" font-size="7.5">Bottom of the tank: O₂ (blue) and H₂S/CO (red)${S.in?' · entrant inside':''}</text>`;
  if(S.H.length>1){let d1='',d2='';S.H.forEach((h,i)=>{const X=x0+i/149*(x1-x0);d1+=(i?'L':'M')+X.toFixed(1)+','+(y1-(h[0]-12)/10*(y1-y0)).toFixed(1);d2+=(i?'L':'M')+X.toFixed(1)+','+(y1-Math.min(1,Math.max(h[2],h[3])/90)*(y1-y0)).toFixed(1);if(h[4])g+=`<rect x="${X}" y="${y1-3}" width="${(x1-x0)/149+0.3}" height="3" fill="#E2C25A"/>`;});g+=`<path d="${d1}" fill="none" stroke="#3E86C9" stroke-width="1.6"/><path d="${d2}" fill="none" stroke="#C8362A" stroke-width="1.6"/>`;}
  g+=`<line x1="${x0}" y1="${y1-(19.5-12)/10*(y1-y0)}" x2="${x1}" y2="${y1-(19.5-12)/10*(y1-y0)}" stroke="#3E86C9" stroke-dasharray="3 2" opacity=".6"/>`;
  g+=`<text x="8" y="196" font-weight="700">Log</text>`;let yy=210;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-8).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const tint=g=>!okGas(g)?(g.h2s>=10||g.co>=35?'#C87090':g.lel>=10?'#E8CF7A':'#8DB3DA'):'#BFE3CB';
function draw(){let g='';const ph=RM?0:S.ph;
  g+=polyS([[-14,-5,0],[14,-5,0],[14,8,0],[-14,8,0]],`fill="currentColor" opacity=".05"`);
  // truck
  g+=part(9,boxS(-13,-7,5,7.4,0.6,4,['#6E9BC9','#3D6A99','#4E7DB0'])+boxS(-7,-5.4,5.2,7.2,0.6,3,['#8E99A4','#5B6670','#6E7F90'])+(!RM&&Math.sin(ph*4)>0?tYp(-13.6,6,4.6,'~ exhaust',0.8,'#8E99A4'):''));
  // tank back half
  g+=part(1,polyS(zH(0,4,0,12),`fill="#C8CDD2" ${ES}`)+rY(-4.2,-4,0,12,`fill="#A3ADB7"`)+rY(4,4.2,0,12,`fill="#A3ADB7"`));
  // gas layers
  [[8,12],[4,8],[0.6,4]].forEach(([z0,z1],i)=>{g+=rY(-4,4,z0,z1,`fill="${tint(S.gas[i])}" opacity=".7"`);});
  g+=part(3,rY(-4,4,0,0.6,`fill="#7A5E35"`));
  // roof
  g+=polyS(zEnd(0,0,12,4.2).filter(p=>p[1]<=0.01),`fill="none" stroke="#7E8893" stroke-width=".8"`)+rY(-4.2,4.2,12,12.3,`fill="#8E99A4"`);
  g+=part(2,polyS(zCyl(1.6,0,0.9,12.3,13),`fill="#8E99A4" ${ES}`)+polyS(zEnd(1.6,0,13,0.9),`fill="#2A3036"`));
  g+=part(6,boxS(-0.8,0.8,-0.8,0.8,12.3,14.2,['#5B6670','#2A3036','#3A4048'])+`<path d="${path3([[0,0,12.3],[0,0,1.6]])}" stroke="#5B6670" stroke-width="1.4"/>`+rY(-1.6,1.6,1.4,1.8,`fill="#5B6670"`)+(S.iso.mx?boxS(0.8,1.2,0.6,1,13,13.6,['#E2C25A','#9C7C17','#C9A227'])+tYp(1,1.02,12.6,'LOCK',0.5,'#C8362A'):''));
  g+=part(4,pipe([[-8,0,9],[-4.2,0,9]],'#3E86C9',2.4)+boxS(-5.6,-5.2,-0.7,0.7,8.3,9.7,[S.iso.in?'#2A3036':'#C8D0D7','#5B6670','#6E7F90'])+(S.iso.in?'':polyS(circ(-5.4,9,0.5,12).map(p=>[p[0],0.72,p[2]]),`fill="none" stroke="#2A3036" stroke-width=".8"`)));
  g+=part(5,pipe([[4.2,0,11],[8,0,11]],'#6E9BC9',1.6)+boxS(5.8,6.4,-0.4,0.4,10.6,11.4,[S.iso.n2?'#2A3036':'#C8D0D7','#5B6670','#6E7F90'])+boxS(6.8,7.4,-0.5,0.5,10.5,11.5,['#C8362A','#8E2020','#A82828'])+(!S.iso.n2&&!RM&&Math.sin(ph*2)>0.6?tYp(3.6,0,10.6,'· N₂',0.6,'#3E86C9'):''));
  // blower + duct + intake
  const ix=S.intk==='truck'?-8:12;
  g+=part(7,boxS(7,9,3,5,0,1.8,['#E2C25A','#B08D1C','#C9A227'])+`<path d="${path3([[7,4,1.4],[3,3,4],[1.6,0.6,13],[1.6,0.2,12.6],[1.6,0,10]])}" fill="none" stroke="#C9A227" stroke-width="2.6"/>`+(S.fan&&!RM?flow([[1.6,0,12.4],[1.6,0,6]],'#9FD3B0',1.4,ph*20):''));
  g+=part(8,`<path d="${path3([[9,4,1],[ix,6,0.4]])}" fill="none" stroke="#C9A227" stroke-width="2"/>`+polyS(circ(ix,0.6,0.4,10).map(p=>[p[0],6,p[2]]),`fill="#2A3036"`));
  // meter + probe hose
  const pz=[10,6,2.2][S.lv];
  g+=part(10,boxS(3,4,4.6,5.4,0,1.6,['#E08A2A','#B06A1A','#C97A22'])+`<path d="${path3([[3.5,4.6,1.4],[2.4,1,12.6],[2.2,0,12.4],[2.2,0,pz]])}" fill="none" stroke="#2A3036" stroke-width=".8"/>`+polyS(circ(2.2,pz,0.18,8),`fill="#E08A2A"`));
  if(S.res)g+=part(11,['#C8362A'].map(()=>`<path d="${path3([[0,-1.4,12.3],[1.6,0,17]])}" stroke="#C8362A" stroke-width="1.4"/><path d="${path3([[3.4,0.6,12.3],[1.6,0,17]])}" stroke="#C8362A" stroke-width="1.4"/><path d="${path3([[1.2,1.6,12.3],[1.6,0,17]])}" stroke="#C8362A" stroke-width="1.4"/><path d="${path3([[1.6,0,17],[1.6,0,S.in?2:12.6]])}" stroke="#2A3036" stroke-width=".6"/>`).join(''));else g+=part(11,'');
  g+=part(12,boxS(-4.6,-3.4,5.6,6,0,3,['#F4F4F2','#A3ADB7','#E8EBEE'])+tYp(-4,6.02,2.2,'PERMIT',0.55,'#C8362A')+(S.att?tYp(-4,6.02,1.4,'ATTENDANT',0.45,'#2F9E5B'):''));
  if(S.in){g+=polyS(circ(1.4,2.4,0.4,12).map(p=>[p[0],0.02,p[2]]),`fill="#E2C25A" stroke="#2a2f35" stroke-width=".4"`)+tYp(1.4,0.03,3.2,'ENTRANT',0.6,'#2A3036');}
  if(S.alarm&&!RM&&Math.sin(ph*12)>0)g+=tYp(0,0,6.4,'ALARM',1.4,'#C8362A');
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const g=disp(S.gas[S.lv]);$('roO').textContent=g.o2.toFixed(1)+' %';$('roL').textContent=Math.round(g.lel)+' %';$('roT').textContent=Math.round(g.h2s)+' / '+Math.round(g.co)+' ppm';$('roJ').textContent='#'+S.job+(S.res2==='done'?' · done':'');
  const n=[];let cls='ok';if(S.res2==='done')n.push(`Done. Hazard this time: ${SC[S.sc]}${!S.iso.n2?' (and an unblinded nitrogen line)':''}. Press New job for another tank.`);
  else if(S.res2==='alarm'||S.res2==='event'){cls='warn';n.push('Fix what caused it, re-test all three levels, and re-issue the permit before going back in.');}
  else if(S.in)n.push('Entrant inside: watch the bottom monitor trend.');
  else n.push('Work through the steps in order: isolate, bump test, test top/middle/bottom, ventilate, re-test, set up, then sign.');setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
