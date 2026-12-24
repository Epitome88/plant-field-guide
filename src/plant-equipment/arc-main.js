const G=2.5;
//@COMMON
initSvg(null);
CO={L:-68,R:54,top:-50,bot:40,gap:11};
const S={dv:'cb',ibf:30,wd:18,job:0,task:'T1',done:false,wrong:0,log:[],arc:0,t:0,used:new Set()};
const TASKS={T1:'Test for absence of voltage inside bucket 3B, before lockout work on the motor.',T2:'Production won\'t shut down. Tighten a loose, hot load lug in bucket 3B while it runs.',T3:'Operate the bucket 3B disconnect handle, door closed and latched, equipment in normal condition.',T4:'Infrared scan of bucket 3B through its IR window.',T5:'Troubleshoot bucket 3B\'s 120 V control circuit live, door open.'};
PARTS=[
{n:1,name:'MCC structure',c:'#C8CDD2',a:()=>[-2,0,13.6],does:'Vertical sections of plug-in starter buckets fed from horizontal and vertical bus.',fails:'Loose bus joints and bucket stabs overheat and can start an arc.',tip:'Most arc flashes start with a dropped tool, a bad stab or a failed test.',spec:'480 V, 65 kA bracing.'},
{n:2,name:'Bucket 3B (door open)',c:'#5B6670',a:()=>[2,0.2,7.4],does:'Combination starter: disconnect, contactor, overload, CPT.',fails:'—',tip:'With the door open, line-side parts are exposed even with the disconnect off.',spec:'Size 2 starter.'},
{n:3,name:'Door and arc flash label',c:'#E08A2A',a:()=>[0,3,8],does:'The label states incident energy, working distance, arc flash boundary, shock boundaries and voltage.',fails:'Out of date after system changes.',tip:'Read the date and study reference before trusting it.',spec:'ANSI Z535.4.'},
{n:4,name:'Vertical bus and barrier',c:'#B87333',a:()=>[5,0.05,10],does:'Feeds the buckets in the section; behind an insulating barrier with stab openings.',fails:'Barriers missing or broken leave bus exposed.',tip:'Never reach past the bucket into the bus compartment.',spec:'—'},
{n:5,name:'Main breaker section',c:'#3A4048',a:()=>[-8,0.05,9],does:'Upstream protection: its clearing time sets the arc flash energy for every bucket.',fails:'Short-time delay settings that make arcs last.',tip:'The device upstream of the work, not the one you work on, clears the arc.',spec:'1600 A, LSI trip unit.'},
{n:6,name:'Maintenance mode switch',c:'#3E86C9',a:()=>[-7,0.05,5],does:'Temporarily sets a low instantaneous pickup so arcs clear in a few cycles.',fails:'Forgotten on (nuisance trips) or never used.',tip:'Turn it on, confirm the blue light, do the work, turn it off.',spec:'—'},
{n:7,name:'IR window',c:'#9FD3B0',a:()=>[3,0.05,3.4],does:'Lets thermography be done with the door closed.',fails:'—',tip:'An engineering control that removes the need to open the door for scans.',spec:'—'},
{n:8,name:'Arc flash boundary',c:'#E08A2A',a:()=>[2+Math.min(12,arcR()),0.2+0,0],does:'Where incident energy falls to 1.2 cal/cm²; arc-rated PPE is needed inside.',fails:'—',tip:'Mark it with tape or barriers before opening the door.',spec:'From the label.'},
{n:9,name:'Limited approach boundary',c:'#E2C25A',a:()=>[2,7,0],does:'3 ft 6 in at 480 V. Unqualified people stay out unless escorted.',fails:'—',tip:'—',spec:'—'},
{n:10,name:'Restricted approach boundary',c:'#C8362A',a:()=>[2,2,0],does:'1 ft at 480 V. Crossing it needs shock protection: rubber gloves, insulated tools.',fails:'—',tip:'—',spec:'—'},
{n:11,name:'Working distance',c:'#2A3036',a:()=>[2,S.wd/6,7.5],does:'Distance from the arc to the worker\'s face and chest used for the label: 18 in for MCCs and panels.',fails:'—',tip:'Longer reach tools and remote operators increase it and cut the energy.',spec:'18 in typical at 480 V.'}
];
const iarc=()=>0.6*S.ibf;
function clr(){const I=iarc();if(S.dv==='mm')return I>=4?0.04:0.4;if(S.dv==='fu')return I>=15?0.01:Math.min(2,0.01*Math.pow(15/I,4));return I>=20?0.05:0.4;}
function E(ibf,dv,wd){const I=0.6*ibf;let t;if(dv==='mm')t=I>=4?0.04:0.4;else if(dv==='fu')t=I>=15?0.01:Math.min(2,0.01*Math.pow(15/I,4));else t=I>=20?0.05:0.4;return 5.12e5*0.48*ibf*t/Math.pow(wd*25.4,2);}
const Ecur=()=>E(S.ibf,S.dv,S.wd);
const afb=()=>Math.sqrt(5.12e5*0.48*S.ibf*clr()/1.2)/25.4;
const arcR=()=>afb()/6;
wireUI();legend();
seg('data-dv',v=>{S.dv=v;S.used.add(v);});
['ibf','wd'].forEach(id=>$(id).addEventListener('input',()=>{S.ibf=+$('ibf').value;S.wd=+$('wd').value;$('ibfO').textContent=S.ibf+' kA';$('wdO').textContent=S.wd+' in';}));
function newJob(force){const ks=Object.keys(TASKS);let t=force;if(!t)do{t=ks[Math.floor(Math.random()*ks.length)];}while(t===S.task&&S.job>0);
  S.task=t;S.done=false;S.wrong=0;S.used=new Set();S.job++;S.dv='cb';document.querySelectorAll('[data-dv]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.dv==='cb'));
  S.ibf=[14,22,28,31,38,45,55][Math.floor(Math.random()*7)];$('ibf').value=S.ibf;$('ibfO').textContent=S.ibf+' kA';S.wd=18;$('wd').value=18;$('wdO').textContent='18 in';$('dg').value='';
  S.log=['Task: '+TASKS[t]];}
window.__aj=(t,i)=>{newJob(t);if(i){S.ibf=i;$('ibf').value=i;}};
$('bNew').addEventListener('click',()=>newJob());
$('bArc').addEventListener('click',()=>{S.arc=1;const e=Ecur();addLog(`What-if: an arc in bucket 3B. ${(iarc()).toFixed(0)} kA arcing, cleared in ${(clr()*1000).toFixed(0)} ms; ${e.toFixed(1)} cal/cm² at ${S.wd} in. Burns possible out to ${afb().toFixed(0)} in.`);});
const addLog=m=>{S.log.push(m);if(S.log.length>7)S.log.shift();};
const need=()=>{const e=Ecur();if(e>40)return 'deen';if(e<=1.2)return 'low';return e<=4?'1':e<=8?'2':e<=25?'3':'4';};
const RAT={1:4,2:8,3:25,4:40};
const catOf=e=>e>40?'over 40: no live work':(e<=4?4:e<=8?8:e<=25?25:40)+' cal/cm²';
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.done)return;const t=S.task,e=Ecur();let ok=false,why='';
  if(t==='T2'){ok=d==='deen';why=ok?'Right: production pressure is not a justification for energised work. Schedule the shutdown, lock out, then tighten it.':'Repair work like tightening a lug is not a justified energised task. It must be de-energised and locked out, whatever PPE you\'d wear.';}
  else if(t==='T3'||t==='T4'){ok=d==='none';why=ok?`Right: ${t==='T3'?'normal operation of a properly installed and maintained, closed and latched bucket':'scanning through an IR window with the door closed'} isn't likely to cause an arc, so no arc flash PPE is required beyond normal work clothing (NFPA 70E 130.5).`:`Over-dressing isn't dangerous, but ${t==='T3'?'normal operation with the door closed, equipment maintained,':'a scan through an IR window'} doesn't need arc flash PPE. If the equipment showed signs of failure (noise, heat, smell), it would.`;}
  else{const n=need();if(n==='deen'){ok=d==='deen';why=ok?`Right: ${e.toFixed(1)} cal/cm² is above 40. Reduce it first (maintenance mode, fuses) or de-energise.`:`${e.toFixed(1)} cal/cm² is above the highest PPE rating in this list (40). Reduce the energy or de-energise.`;}
    else if(n==='low'){ok=d==='1';const hb=`${e.toFixed(2)} cal/cm² is the energy at ${S.wd} in, but the arc flash boundary is still ${afb().toFixed(0)} in from the arc. Your hands and arms go inside it.`;why=ok?`Right: ${hb} Wear arc-rated clothing, gloves and face protection.`:d==='none'?`${hb} You need arc-rated PPE with the door open.`:'At this energy, the 4 cal/cm² PPE is enough for this task.';}
    else{ok=d===n;const dn=+d;why=ok?`Right: ${RAT[n]} cal/cm² PPE is rated above the ${e.toFixed(1)} cal/cm² on the label.`:dn&&dn>+n?`${RAT[d]} cal/cm² PPE protects you, but ${RAT[n]} cal/cm² is enough for ${e.toFixed(1)}: heavier PPE means more heat stress and less dexterity.`:d==='none'||d==='deen'?(d==='deen'?`De-energising is always valid, but this task (${t==='T1'?'testing for absence of voltage':'live troubleshooting'}) is a justified energised task at ${e.toFixed(1)} cal/cm² with ${RAT[n]} cal/cm² PPE.`:`The door is open: ${e.toFixed(1)} cal/cm² needs PPE rated ${RAT[n]} cal/cm² or more.`):`Not enough: ${e.toFixed(1)} cal/cm² needs PPE rated ${RAT[n]} cal/cm² or more.`;
      if(d==='deen')ok=true;}
    if(ok&&S.dv!=='cb')why+=' Lowering the energy with '+(S.dv==='mm'?'the maintenance mode switch':'current-limiting fuses')+' first was good practice.';}
  if(ok){S.done=true;addLog('✔ '+why);}else{S.wrong++;addLog('✘ '+why);}});
newJob();
function step(dt){S.t+=dt;if(S.arc>0)S.arc=Math.max(0,S.arc-dt*0.8);}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const e=Ecur();const danger=e>40;
  // label
  g+=`<rect x="8" y="8" width="230" height="168" rx="6" fill="#FFFFFF" stroke="#2A3036" stroke-width="1.5"/><rect x="8" y="8" width="230" height="30" rx="6" fill="${danger?'#C8362A':'#E08A2A'}"/><text x="123" y="28" text-anchor="middle" font-size="14" font-weight="700" fill="${danger?'#FFFFFF':'#15202B'}">${danger?'⚠ DANGER':'⚠ WARNING'}</text>`;
  const L=(y,a,b,big)=>`<text x="16" y="${y}" fill="#15202B" font-size="${big?10:8.5}">${a}</text><text x="230" y="${y}" text-anchor="end" fill="#15202B" font-size="${big?12:8.5}" font-weight="700">${b}</text>`;
  g+=`<text x="123" y="52" text-anchor="middle" fill="#15202B" font-size="9" font-weight="700">Arc flash and shock hazard</text>`;
  g+=L(72,'Incident energy',e.toFixed(1)+' cal/cm²',true)+L(88,'at working distance',S.wd+' in')+L(104,'Arc flash boundary',afb().toFixed(0)+' in')+L(120,'Min. PPE arc rating',catOf(e))+L(136,'Shock hazard','480 VAC')+L(150,'Limited / restricted','3 ft 6 in / 1 ft')+L(166,'Equipment','MCC-1 bucket 3B');
  // E vs Ibf
  const x0=280,x1=548,y0=18,y1=170;const lx=i=>x0+(i-5)/60*(x1-x0),ly=v=>y1-(Math.log10(Math.max(0.1,v))+1)/(Math.log10(60)+1)*(y1-y0);
  g+=`<text x="${x0}" y="12" font-weight="700">Incident energy vs available fault current</text><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#A3ADB7"/>`;
  [[1.2,'1.2'],[4,'Cat 1'],[8,'Cat 2'],[25,'Cat 3'],[40,'Cat 4']].forEach(([v,l])=>{g+=`<line x1="${x0}" y1="${ly(v)}" x2="${x1}" y2="${ly(v)}" stroke="#A3ADB7" stroke-dasharray="3 2"/><text x="${x1-2}" y="${ly(v)-2}" text-anchor="end" font-size="7.5" opacity=".75">${l}</text>`;});
  [10,20,30,40,50,60].forEach(i=>g+=`<text x="${lx(i)}" y="${y1+11}" text-anchor="middle" font-size="7.5">${i}kA</text>`);
  [['cb','#2A5F8F'],['mm','#3E86C9'],['fu','#2F9E5B']].forEach(([dv,c])=>{let d='';for(let i=5;i<=65;i+=0.5)d+=(d?'L':'M')+lx(i).toFixed(1)+','+ly(E(i,dv,S.wd)).toFixed(1);g+=`<path d="${d}" fill="none" stroke="${c}" stroke-width="${S.dv===dv?2.4:1}" opacity="${S.dv===dv?1:0.5}"/>`;});
  g+=`<circle cx="${lx(S.ibf)}" cy="${ly(e)}" r="4.5" fill="#C8362A" stroke="#fff"/>`;
  g+=`<text x="${x0}" y="${y1+24}" font-size="7.5"><tspan fill="#2A5F8F">━ main breaker</tspan>  <tspan fill="#3E86C9">━ maintenance mode</tspan>  <tspan fill="#2F9E5B">━ CL fuses</tspan></text>`;
  g+=`<text x="8" y="204" font-weight="700">Job and log</text>`;let yy=218;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-7).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const ring=(cx,r,z,col,w,dash)=>{const pts=[];for(let a=0;a<=180;a+=6){const t=a*Math.PI/180;pts.push([cx+r*Math.cos(t),Math.max(0,r*Math.sin(t)),z]);}return `<path d="${path3(pts)}" fill="none" stroke="${col}" stroke-width="${w}" ${dash?'stroke-dasharray="4 3"':''}/>`;};
function draw(){let g='';const open=S.task!=='T3'&&S.task!=='T4';const e=Ecur();
  g+=polyS([[-14,-2,0],[18,-2,0],[18,14,0],[-14,14,0]],`fill="currentColor" opacity=".05"`);
  // floor boundaries
  g+=part(9,ring(2,7,0.01,'#E2C25A',1.6,true)+tYp(2,7.1,0.2,'LIMITED 3ft6',0.7,'#9C7C17'));
  g+=part(10,ring(2,2,0.01,'#C8362A',1.6,true));
  const R=Math.min(13,arcR());g+=part(8,ring(2,R,0.02,'#E08A2A',2.4,false)+tYp(2+R*0.7,R*0.72+0.3,0.2,'AFB '+afb().toFixed(0)+' in',0.8,'#E08A2A'));
  // main section
  g+=boxS(-10,-6,-2,0,0,14,['#C8CDD2','#8E99A4','#DCE0E4']);
  g+=part(5,boxS(-9.4,-6.6,0,0.4,7.4,11,['#5B6670','#2A3036','#3A4048'])+tYp(-8,0.42,10.4,'MAIN',0.9,'#C8D0D7'));
  g+=part(6,boxS(-7.6,-6.8,0,0.3,4.4,5.4,['#8E99A4','#5B6670','#6E7F90'])+polyS(circ(-7.2,5.0,0.25,10).map(p=>[p[0],0.32,p[2]]),`fill="${S.dv==='mm'?'#3E86C9':'#2A3036'}"`)+tYp(-7.2,0.32,4.5,'MAINT',0.45,'#2A3036'));
  // MCC sections
  g+=part(1,boxS(-6,8,-2,0,0,14,['#C8CDD2','#8E99A4','#DCE0E4'])+[[-5.6,-0.4],[0,4]].map(([a,b])=>[0,1,2,3].map(r=>(a===0&&r===2)?'':polyS([[a,0.01,1+r*3.2],[b,0.01,1+r*3.2],[b,0.01,3.8+r*3.2],[a,0.01,3.8+r*3.2]],`fill="#B9C1C9" stroke="#7E8893" stroke-width=".4"`)).join('')).join(''));
  g+=part(4,polyS([[4.4,0.02,0.8],[7.6,0.02,0.8],[7.6,0.02,13.4],[4.4,0.02,13.4]],`fill="#E8E2C8" opacity=".55" stroke="#7E8893" stroke-width=".4"`)+[4.9,5.9,6.9].map(x=>polyS([[x,0.03,1],[x+0.4,0.03,1],[x+0.4,0.03,13.2],[x,0.03,13.2]],`fill="#B87333" opacity=".75"`)).join(''));
  g+=part(7,polyS(circ(2,2.4,0.5,14).map(p=>[p[0],0.02,p[2]]),`fill="#9FD3B0" stroke="#2a2f35" stroke-width=".4"`));
  // bucket 3B
  if(open){g+=part(2,polyS([[0,0.02,7.4],[4,0.02,7.4],[4,0.02,10.2],[0,0.02,10.2]],`fill="#2A3036"`)+boxS(0.4,1.6,-1.2,-0.2,7.8,9.8,['#5B6670','#2A3036','#3A4048'])+boxS(2,3.6,-1.2,-0.2,7.8,9.4,['#6E9BC9','#3D6A99','#4E7DB0']));
    g+=part(3,polyS([[0,0,7.4],[0,4,7.4],[0,4,10.2],[0,0,10.2]],`fill="#C8CDD2" stroke="#7E8893" stroke-width=".5"`)+polyS([[0,1.4,8],[0,3.2,8],[0,3.2,9.8],[0,1.4,9.8]],`fill="${e>40?'#C8362A':'#E08A2A'}"`));}
  else{g+=part(2,polyS([[0,0.02,7.4],[4,0.02,7.4],[4,0.02,10.2],[0,0.02,10.2]],`fill="#B9C1C9" stroke="#7E8893" stroke-width=".4"`)+boxS(3,3.6,0,0.6,8.4,9.2,['#3A4048','#2A3036','#3A4048']));
    g+=part(3,polyS([[0.6,0.03,8],[2.2,0.03,8],[2.2,0.03,9.8],[0.6,0.03,9.8]],`fill="${e>40?'#C8362A':'#E08A2A'}"`));}
  // working distance
  g+=part(11,`<path d="${path3([[2,0,7.2],[2,S.wd/6,7.2]])}" stroke="#2A3036" stroke-width="1" marker-end="none"/>`+polyS(circ(0,0,0.2,8).map(p=>[2+p[0],S.wd/6,7.2+p[2]]),`fill="#2A3036"`)+tYp(2.6,S.wd/12,6.4,S.wd+' in',0.6,'#2A3036'));
  if(S.arc>0&&!RM){const r=Math.min(6,0.8+Math.sqrt(e)*0.7)*(1.2-S.arc*0.5);g+=polyS(circ(0,0,r,20).map(p=>[2+p[0],0.6+r*0.3,8.8+p[2]]),`fill="#FFE07A" opacity="${S.arc}"`)+polyS(circ(0,0,r*0.55,16).map(p=>[2+p[0],0.6+r*0.3,8.8+p[2]]),`fill="#FFFFFF" opacity="${S.arc}"`);}
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const e=Ecur();$('roE').textContent=e.toFixed(1)+' cal/cm²';$('roB').textContent=afb().toFixed(0)+' in';$('roT').textContent=(clr()*1000).toFixed(0)+' ms';$('roJ').textContent='#'+S.job+(S.done?' · done':' · open');
  const n=[];let cls=S.wrong?'warn':'ok';
  if(S.done)n.push('Done. Press New job for another task, or explore: find a fault current where the main breaker gives a higher energy than a larger one does.');
  else n.push('Task: '+TASKS[S.task]+' Read the label, consider lowering the energy, then make your call.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(3,false);
})();
