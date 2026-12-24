const G=2.9;
//@COMMON
initSvg(null);
CO={L:-60,R:66,top:-50,bot:38,gap:11};
const COND={good:'Clean and dry',damp:'Moisture in the winding',dirty:'Contaminated (oil and carbon dust)',ground:'Ground fault on one phase'};
const S={cond:'good',gp:1,T:25,tv:500,cn:'all',lock:false,lift:false,run:false,tt:0,R:null,R1:null,R10:null,R30:null,hist:[],mist:0,log:[],disch:0,job:0,state:'idle',done:false,ph:0};
PARTS=[
{n:1,name:'Motor frame',c:'#5D8BBB',a:()=>[-3,2.8,4],does:'TEFC frame, bonded to ground; the earth side of the test.',fails:'—',tip:'Clamp the earth lead to bare metal, not paint.',spec:'50 hp, 460 V, class F insulation.'},
{n:2,name:'Terminal box',c:'#8E99A4',a:()=>[0.6,1.2,7.2],does:'Where the motor leads T1, T2, T3 meet the supply cable.',fails:'Moisture gets in through a bad gasket or open conduit.',tip:'Lift the supply cable here so you test only the motor.',spec:'—'},
{n:3,name:'Motor leads T1, T2, T3',c:'#2A3036',a:()=>[0,0.6,7.8],does:'Connect to the three phase windings.',fails:'Cracked lead insulation can be the "winding fault".',tip:'Tie all three together for the test. With only three leads the phases are joined inside the motor, so T1, T2 and T3 all read the same winding. You can test phases apart only when both ends of each phase are brought out.',spec:'—'},
{n:4,name:'Frame ground lug',c:'#2F9E5B',a:()=>[1.8,0.9,6.4],does:'Grounding conductor and the tester earth connection.',fails:'—',tip:'—',spec:'—'},
{n:5,name:'Stator winding (cutaway)',c:'#C97A22',a:()=>[6,0.8,3.4],does:'Copper coils lying in slots in the steel core.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Ground-wall insulation',c:'#5FBF85',a:()=>[6,-0.6,2.2],does:'Slot liner, wire enamel and varnish separating copper from the grounded steel.',fails:'Absorbs moisture, collects conductive dirt, cracks with heat and vibration.',tip:'Many winding failures end as a breakdown here. Across all motors, bearings fail more often than windings.',spec:'Class F: 155 °C.'},
{n:7,name:'Insulation tester',c:'#E2C25A',a:()=>[9.5,4.6,3],does:'Generates a regulated DC test voltage and measures leakage as megohms.',fails:'Flat batteries, wrong voltage selected.',tip:'Most testers refuse to test if they see voltage on the leads: one more reason to verify dead.',spec:'250–5000 V, up to 1 TΩ.'},
{n:8,name:'Line lead (red)',c:'#C8362A',a:()=>[5,4,5],does:'Carries the test voltage to the motor leads.',fails:'—',tip:'Keep it off the floor and away from people during the test.',spec:'—'},
{n:9,name:'Earth lead (black)',c:'#2A3036',a:()=>[7,4,1],does:'Returns to the tester from the frame.',fails:'—',tip:'—',spec:'—'},
{n:10,name:'Guard terminal',c:'#3E86C9',a:()=>[10.2,4.52,1.3],does:'A third terminal that bypasses surface leakage so it isn\'t counted.',fails:'—',tip:'Use it when testing across dirty bushings or cables to separate surface leakage from bulk insulation.',spec:'—'},
{n:11,name:'VFD and motor cable',c:'#5B6670',a:()=>[-11,-0.8,6],does:'Drives the motor in service.',fails:'Damaged by test voltage if left connected.',tip:'Lift the leads at the motor box before testing.',spec:'—'},
{n:12,name:'Disconnect with lock',c:'#C8362A',a:()=>[-10.2,0.2,4],does:'Isolates the drive and motor.',fails:'—',tip:'Lock, tag and verify before testing.',spec:'—'},
{n:13,name:'Winding thermometer',c:'#E08A2A',a:()=>[-5,2.6,5.6],does:'Records the winding temperature for correction to 40 °C.',fails:'—',tip:'Use the stator RTD if fitted.',spec:'—'}
];
wireUI();legend();
const PROF={good:[6000,3.2],damp:[9,1.25],dirty:[14,1.15],ground:[0.08,1.0],dried:[2400,2.6],driedDirty:[26,1.3],cleaned:[3800,2.9]};
function newJob(force){const ks=Object.keys(COND);S.cond=force||ks[Math.floor(Math.random()*ks.length)];S.gp=1+Math.floor(Math.random()*3);S.T=Math.round(10+Math.random()*30);
  Object.assign(S,{lock:false,lift:false,run:false,tt:0,R:null,R1:null,R10:null,R30:null,hist:[],mist:0,disch:0,state:'idle',done:false,prof:S.cond});S.job++;
  S.log=[{good:'Motor P-210 has been sitting idle for a month. Test it before restart.',damp:'Motor P-210 sat through a week of rain with the conduit seal missing. Test it before restart.',dirty:'Motor P-210 lives next to the hydraulic press and tripped on start. Test it.',ground:'Motor P-210 tripped the drive on ground fault. Test it.'}[S.cond]];
  ['bLock','bLift'].forEach(i=>$(i).setAttribute('aria-pressed','false'));}
window.__ij=f=>newJob(f);
$('bNew').addEventListener('click',()=>newJob());
const addLog=m=>{S.log.push(m);if(S.log.length>8)S.log.shift();};
const mistake=m=>{S.mist++;addLog('✘ '+m);};
seg('data-tv',v=>{S.tv=+v;});seg('data-cn',v=>{S.cn=v;});
$('bLock').addEventListener('click',()=>{if(S.lock)return;S.lock=true;$('bLock').setAttribute('aria-pressed','true');addLog('Disconnect locked and tagged. Meter: 0 V on all six combinations, live-dead-live.');});
$('bLift').addEventListener('click',()=>{if(!S.lock){mistake('Lifting leads in a live terminal box. Lock out first.');return;}S.lift=!S.lift;$('bLift').setAttribute('aria-pressed',S.lift);addLog(S.lift?'Supply cable lifted from T1, T2, T3 and the leads separated.':'Supply cable reconnected.');});
function Rtrue(t){const p=PROF[S.prof];let R10=p[0],PI=p[1];
  // T1, T2 and T3 are joined inside the motor: every lead reads the whole winding
  // voltage effect on wet/dirty insulation
  if(R10<100)R10*=S.tv>=1000?0.82:S.tv<=250?1.15:1;
  const RT=R10*Math.pow(2,(40-S.T)/10);const n=Math.log10(PI);let R=RT*Math.pow(Math.max(10,t)/600,n);
  if(!S.lift)R=1/(1/R+1/22);// cable and drive in parallel
  return R;}
$('bTest').addEventListener('click',()=>{if(S.run)return;
  if(!S.lock){mistake('Tester warning: voltage detected on the leads, test inhibited. Never test an energised circuit: lock out and verify dead.');return;}
  if(!S.lift){mistake(`Testing with the VFD still connected: ${S.tv} V DC across the drive output stage can destroy it, and the reading includes the cable and drive.`);S.driveHit=true;}
  if(S.tv===2500)mistake('2500 V on a 460 V motor over-stresses the insulation. IEEE 43 recommends 500 V DC for windings under 1000 V.');
  if(S.tv===250)addLog('Note: 250 V is low for a 460 V motor. Use 500 V DC; the result is still usable.');
  S.run=true;S.tt=0;S.hist=[];S.R1=S.R10=S.R30=null;S.state='testing';addLog(`Testing ${S.cn==='all'?'T1+T2+T3':'T'+S.cn} to ground at ${S.tv} V DC. Winding ${S.T} °C.`);});
$('bStop').addEventListener('click',()=>{if(!S.run)return;S.run=false;S.disch=1;S.state='disch';addLog(`Stopped at ${fmtT(S.tt)}. Discharging the winding through the tester.`);});
const fmtR=r=>r==null?'—':r>=1000?(r/1000).toFixed(r>=10000?0:1)+' GΩ':r>=10?r.toFixed(0)+' MΩ':r>=1?r.toFixed(1)+' MΩ':(r*1000).toFixed(0)+' kΩ';
const fmtT=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const corr=r=>r*Math.pow(0.5,(40-S.T)/10);
$('bAct').addEventListener('click',()=>{const a=$('act').value;if(!a)return;if(S.R10==null&&S.R1==null){addLog('Run the test before deciding.');return;}
  const c=S.prof,bad=c!=='good'&&c!=='dried'&&c!=='cleaned';
  if(a==='ok'){if(!S.lift||S.R10==null){mistake('Decided without a full, valid 10-minute test on the motor alone.');}
    if(bad)mistake(c==='ground'?'Returned to service: the drive tripped on ground fault at the first start, and the fault burned through. Rewind now, plus downtime.':'Returned to service wet or dirty: it failed to ground within a week.');else{S.done=true;addLog(`✔ Returned to service. IR₁ at 40 °C ${fmtR(corr(S.R1))}, PI ${(S.R10/S.R1).toFixed(1)}. Recorded for trending.`);}}
  else if(a==='dry'){if(c==='damp'){S.prof='dried';addLog('Dried with space heaters and low-voltage current for 12 hours. Retest it.');}else if(c==='dirty'){S.prof='driedDirty';addLog('Dried for 12 hours. Retest it.');}else if(c==='driedDirty'){addLog('Already dried: no change.');}else if(c==='ground'){mistake('Drying doesn\'t fix a ground fault: same reading after 12 hours.');}else mistake('It was already fine: 12 hours lost.');}
  else if(a==='clean'){if(c==='dirty'||c==='driedDirty'){S.prof='cleaned';addLog('Steam-cleaned, dried and revarnished in the shop. Retest it.');}else if(c==='damp'){S.prof='dried';addLog('Cleaned and dried: more work than needed, but it\'s dry now. Retest.');}else if(c==='ground'){mistake('Cleaning doesn\'t fix a ground fault.');}else mistake('It was already clean and dry.');}
  else if(a==='rewind'){if(c==='ground'){S.done=true;addLog(`✔ Sent for rewind. The shop opens the internal connections to find which phase is grounded.`);}else mistake('Rewind wasn\'t needed: an expensive call on a winding that could be '+(c==='good'||c==='dried'||c==='cleaned'?'returned to service.':'dried or cleaned.'));}
  if(a!=='ok'&&a!=='rewind'){S.R1=S.R10=S.R30=null;S.hist=[];}});
newJob();
function step(dt){S.ph+=dt;if(S.run){S.tt+=dt*20;const R=Rtrue(S.tt);S.R=R;S.hist.push([S.tt,R]);
  if(S.R30==null&&S.tt>=30)S.R30=Rtrue(30);if(S.R1==null&&S.tt>=60){S.R1=Rtrue(60);addLog(`1 minute: ${fmtR(S.R1)} (${fmtR(corr(S.R1))} at 40 °C).`);}
  if(S.tt>=600){S.R10=Rtrue(600);S.run=false;S.disch=1;S.state='disch';addLog(`10 minutes: ${fmtR(S.R10)}. PI = ${(S.R10/S.R1).toFixed(2)}. Discharging.`);}}
  if(S.disch>0){S.disch=Math.max(0,S.disch-dt*0.35);if(S.disch===0){S.state='idle';addLog('Discharged: 0 V on the winding. Safe to handle the leads.');}}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=44,x1=330,y0=14,y1=170;const lx=t=>x0+(Math.log10(Math.max(10,t))-1)/(Math.log10(600)-1)*(x1-x0),ly=r=>y1-(Math.log10(Math.max(0.01,Math.min(100000,r)))+2)/7*(y1-y0);
  g+=`<rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#A3ADB7"/>`;
  [0.01,0.1,1,10,100,1000,10000,100000].forEach(r=>{g+=`<line x1="${x0}" y1="${ly(r)}" x2="${x1}" y2="${ly(r)}" stroke="#A3ADB7" stroke-width=".4"/><text x="${x0-4}" y="${ly(r)+3}" text-anchor="end" font-size="7.5">${r>=1000?r/1000+'G':r>=1?r+'M':r*1000+'k'}</text>`;});
  [10,30,60,120,300,600].forEach(t=>{g+=`<line x1="${lx(t)}" y1="${y0}" x2="${lx(t)}" y2="${y1}" stroke="#A3ADB7" stroke-width=".4" ${t===60||t===600?'stroke-dasharray="3 2" stroke="#5B6670"':''}/><text x="${lx(t)}" y="${y1+11}" text-anchor="middle" font-size="7.5">${t<60?t+'s':t/60+'m'}</text>`;});
  const lim=100*Math.pow(2,(40-S.T)/10);g+=`<line x1="${x0}" y1="${ly(lim)}" x2="${x1}" y2="${ly(lim)}" stroke="#C8362A" stroke-dasharray="5 3"/><text x="${x1-2}" y="${ly(lim)-3}" text-anchor="end" font-size="7.5" fill="#C8362A">100 MΩ at 40 °C (IEEE 43)</text>`;
  if(S.hist.length>1){let d='';S.hist.forEach((h,i)=>{d+=(i?'L':'M')+lx(h[0]).toFixed(1)+','+ly(h[1]).toFixed(1);});g+=`<path d="${d}" fill="none" stroke="#2A5F8F" stroke-width="2"/>`;}
  g+=`<text x="${x0}" y="${y1+24}" font-size="8">Test time (log)</text><text x="6" y="10" font-size="8">MΩ</text>`;
  // results
  const rx=350;g+=`<text x="${rx}" y="20" font-weight="700">Results</text>`;
  const rows=[['Winding temp',S.T+' °C'],['Test voltage',S.tv+' V DC'],['Connection',S.cn==='all'?'T1+T2+T3':'T'+S.cn],['Leads lifted',S.lift?'yes':'NO'],['IR at 30 s',fmtR(S.R30)],['IR₁ (1 min)',fmtR(S.R1)],['IR₁ at 40 °C',S.R1?fmtR(corr(S.R1)):'—'],['IR at 10 min',fmtR(S.R10)],['DAR',S.R1&&S.R30?(S.R1/S.R30).toFixed(2):'—'],['PI',S.R10&&S.R1?(S.R10/S.R1).toFixed(2):'—']];
  rows.forEach((r,i)=>{const warn=(r[0]==='PI'&&S.R10&&S.R10/S.R1<2)||(r[0]==='IR₁ at 40 °C'&&S.R1&&corr(S.R1)<5)||(r[0]==='Leads lifted'&&!S.lift);g+=`<text x="${rx}" y="${36+i*13}">${r[0]}</text><text x="550" y="${36+i*13}" text-anchor="end" font-weight="700" fill="${warn?'#C8362A':'currentColor'}">${r[1]}</text>`;});
  g+=`<text x="8" y="206" font-weight="700">Log</text>`;let yy=220;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-7).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const c=S.prof;const testing=S.run,hv=testing||S.disch>0;
  g+=polyS([[-14,-3,0],[13,-3,0],[13,7,0],[-14,7,0]],`fill="currentColor" opacity=".05"`);
  // VFD + disconnect
  g+=part(11,boxS(-13,-9.6,-2.4,-0.4,0,8.4,['#6E7F90','#3A4048','#5B6670'])+tYp(-11.3,-0.38,7,'VFD',1.1,'#C8D0D7')+(S.lift?`<path d="${path3([[-9.6,-1.4,2],[-5,-1.4,0.2],[-1,-1.4,0.2],[-1,-1.2,6.2],[-0.6,-0.6,6.6]])}" fill="none" stroke="#2A3036" stroke-width="1.6"/>`:`<path d="${path3([[-9.6,-1.4,2],[-5,-1.4,0.2],[-1,-1.4,0.2],[-1,-1.2,6.2],[0,0,7.2]])}" fill="none" stroke="#2A3036" stroke-width="1.6"/>`));
  g+=part(12,boxS(-11,-10,-0.4,0.2,3,5,['#C8362A','#8E2020','#A82828'])+(S.lock?boxS(-10.8,-10.2,0.2,0.6,2.4,3,['#E2C25A','#9C7C17','#C9A227'])+tYp(-10.5,0.62,2,'LOCKED',0.5,'#C8362A'):''));
  // motor
  g+=part(1,polyS(xCyl(-6,6,0,3.4,3),`fill="#5D8BBB" ${ES}`)+boxS(-5,5,-2.4,2.4,0,0.6,['#6E9BC9','#3D6A99','#4E7DB0']));
  for(let k=-5;k<=5;k+=1.2)g+=polyS([[k,3.02,1.6],[k+0.3,3.02,1.6],[k+0.3,3.02,5.2],[k,3.02,5.2]],`fill="#4E7DB0" opacity=".6"`);
  // end face cutaway
  g+=polyS(xEnd(6,0,3.4,3),`fill="#8E99A4" ${ES}`)+polyS(xEnd(6.01,0,3.4,2.6),`fill="#A3ADB7"`)+polyS(xEnd(6.02,0,3.4,1.5),`fill="#3A4048"`);
  const ins=c==='damp'?'#6E9BC9':c==='dirty'||c==='driedDirty'?'#8A6B3A':c==='ground'?'#5FBF85':'#5FBF85';
  g+=part(6,polyS([[6.03,-0.9,0.9],[6.03,0.9,0.9],[6.03,0.9,2.3],[6.03,-0.9,2.3]],`fill="${ins}" stroke="#2a2f35" stroke-width=".4"`)+(c==='damp'?[0,1,2,3].map(i=>polyS(circ(0,0,0.08,6).map(p=>[6.05,-0.6+i*0.4+p[0],1.2+(i%2)*0.6+p[2]]),`fill="#DCEBF7"`)).join(''):''));
  g+=part(5,[[-0.5,1.3],[0.5,1.3],[-0.5,1.9],[0.5,1.9]].map(([y,z])=>polyS([[6.05,y-0.3,z-0.22],[6.05,y+0.3,z-0.22],[6.05,y+0.3,z+0.22],[6.05,y-0.3,z+0.22]],`fill="#C97A22" stroke="#7A4A12" stroke-width=".3"`)).join('')+(c==='ground'?polyS(circ(0,0,0.25,8).map(p=>[6.06,0.75+p[0],1.0+p[2]]),`fill="#1A1F24"`)+(testing&&Math.sin(S.ph*30)>0?polyS(circ(0,0,0.35,8).map(p=>[6.07,0.75+p[0],1.0+p[2]]),`fill="#FFE07A"`):''):''));
  // terminal box
  g+=part(2,boxS(-1,2.2,-1,1.2,6.2,7.4,['#A3ADB7','#5B6670','#8E99A4'])+polyS([[-1,1.2,7.4],[2.2,1.2,7.4],[2.2,2.4,8.6],[-1,2.4,8.6]],`fill="#8E99A4" opacity=".8" stroke="#2a2f35" stroke-width=".4"`));
  g+=part(3,[-0.4,0.4,1.2].map((x,i)=>{const on=hv&&(S.cn==='all'||+S.cn===i+1);return `<path d="${path3([[x,0,7.4],[x,0.4,8.2]])}" stroke="${on?'#C8362A':'#2A3036'}" stroke-width="1.3"/>`+tYp(x,0.42,8.5,'T'+(i+1),0.5,'#2A3036');}).join(''));
  g+=part(4,boxS(1.6,2,0.8,1.2,6.2,6.8,['#5FBF85','#24804A','#2F9E5B']));
  g+=part(13,boxS(-5.4,-4.6,2.6,3,4.8,6,['#E08A2A','#B06A1A','#C97A22'])+tYp(-5,3.02,5.1,S.T+'°',0.65,'#FFFFFF'));
  // tester
  g+=part(7,boxS(8,11,3,4.5,0,4,['#E2C25A','#B08D1C','#C9A227'])+polyS([[8.4,4.52,2.6],[10.6,4.52,2.6],[10.6,4.52,3.6],[8.4,4.52,3.6]],`fill="#9FD3B0" stroke="#2a2f35" stroke-width=".4"`)+tYp(10.4,4.53,2.9,S.run?fmtR(S.R):S.disch>0?'DISCH':'READY',0.7,'#1E2A22','end')+(hv?tYp(9.5,4.53,1.9,'⚡ '+S.tv+' V',0.7,'#C8362A'):''));
  g+=part(10,polyS(circ(10.2,1.3,0.22,8).map(p=>[p[0],4.52,p[2]]),`fill="#3E86C9"`));
  const tgt=S.cn==='all'?[0.4,0.4,8.1]:[[-0.4,0.4,8.1],[0.4,0.4,8.1],[1.2,0.4,8.1]][+S.cn-1];
  g+=part(8,`<path d="${path3([[8.8,4.5,1.3],[6,5,3],[3,3,8],tgt])}" fill="none" stroke="${hv?'#E0533A':'#C8362A'}" stroke-width="1.2"/>`+(S.cn==='all'?`<path d="${path3([[-0.4,0.4,8.1],[1.2,0.4,8.1]])}" stroke="#C8362A" stroke-width="1"/>`:'')+polyS(circ(9,1.3,0.22,8).map(p=>[p[0]-0.2,4.52,p[2]]),`fill="#C8362A"`));
  g+=part(9,`<path d="${path3([[9.6,4.5,1.3],[7,5,0.2],[3,2,0.4],[1.8,1.2,6.4]])}" fill="none" stroke="#2A3036" stroke-width="1.2"/>`+polyS(circ(9.6,1.3,0.22,8).map(p=>[p[0],4.52,p[2]]),`fill="#2A3036"`));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){$('roR').textContent=S.run?fmtR(S.R):S.R10?fmtR(S.R10):S.R1?fmtR(S.R1):'—';$('roT').textContent=fmtT(S.tt);$('roP').textContent=S.R10&&S.R1?(S.R10/S.R1).toFixed(2):'—';$('roW').textContent=S.T+' °C';
  const n=[];let cls=S.mist?'warn':'ok';
  if(S.done)n.push(`Done. The motor was: ${COND[S.cond]}. ${S.mist?S.mist+' mistake'+(S.mist>1?'s':'')+' on the way.':'Clean job.'} Press New motor for another.`);
  else if(S.run)n.push('Testing: watch how the curve rises. Good insulation keeps climbing for the full ten minutes.');
  else if(S.disch>0)n.push('Discharging: keep hands off the leads.');
  else if(!S.lock)n.push('Prepare first: lock out and verify dead, lift the leads from the drive, set 500 V.');
  else n.push(S.R10?'Read IR₁ at 40 °C and the PI against the limits, then decide.':'Start the test.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(6,false);
})();
