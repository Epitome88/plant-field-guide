const G=2.6;
//@COMMON
initSvg(null);
CO={L:-70,R:70,top:-52,bot:36,gap:11};
const AS=[
{k:'bfp',name:'Boiler feed pump P-101 bearings',pat:'random',lam:0.4,fail:45000,dt:16,plan:6000,pm:6000,insp:60,pf:90,lead:30,tech:'vibration route',mean:0,sd:0},
{k:'fan',name:'Shop exhaust fan EF-3',pat:'random',lam:0.25,fail:900,dt:0,plan:500,pm:400,insp:60,pf:30,lead:7,tech:'walk-by check',mean:0,sd:0},
{k:'flt',name:'Compressor C-1 intake filter',pat:'wear',lam:0,fail:18000,dt:8,plan:250,pm:250,insp:15,pf:30,lead:5,tech:'ΔP gauge reading',mean:183,sd:20}];
const OPTS={rtf:[['—',0]],pm:[['every 3 months',91],['every 4 months',122],['every 6 months',183],['every 12 months',365]],cbm:[['weekly',7],['monthly',30],['quarterly',91]]};
const S={plan:[{s:'rtf',i:0},{s:'rtf',i:0},{s:'rtf',i:0}],res:null,best:null,sel:0,ph:0,tl:null};
PARTS=[
{n:1,name:'Boiler feed pump P-101',c:'#3D6A99',a:()=>[-9,0,6],does:'Feeds the boiler. If it stops, the boiler trips on low water and the plant loses steam.',fails:'Bearing failures happen at random, with about 3 months of warning on vibration.',tip:'High consequence + warning = condition monitoring.',spec:'Failure ~$45,000 and 16 h down; planned repair ~$6,000.'},
{n:2,name:'Vibration route point',c:'#F2C230',a:()=>[-5.6,1.7,4.6],does:'Where the route measures the pump bearings (page 59).',fails:'Missed routes mean missed warnings.',tip:'Inspect at about half the P-F interval.',spec:'$60 per reading.'},
{n:3,name:'Shop exhaust fan EF-3',c:'#8E99A4',a:()=>[1,0,6.2],does:'Ventilates the maintenance shop. A second fan covers if it stops.',fails:'Motor or belt failure; cheap and quick to replace, no production loss.',tip:'Cheap, safe, no production impact: let it run to failure, with a spare on the shelf.',spec:'Failure ~$900.'},
{n:4,name:'Fan motor and belt',c:'#5A86B8',a:()=>[2.2,1.6,3.6],does:'Drives the fan.',fails:'Bearing or belt wear.',tip:'—',spec:'—'},
{n:5,name:'Air compressor C-1',c:'#2F6E9E',a:()=>[10,0,5],does:'Supplies plant air (page 10).',fails:'Ingesting dirt through a collapsed intake filter ruins the air end.',tip:'—',spec:'Air end damage ~$18,000.'},
{n:6,name:'Intake filter and ΔP gauge',c:'#E2C25A',a:()=>[10,-2.6,8.4],does:'Filters intake air. Its pressure drop rises steadily as it loads.',fails:'Wears out with age at about 6 months; collapses if left.',tip:'Predictable wear-out and cheap: replace on time, or on ΔP.',spec:'Element $250.'},
{n:7,name:'Maintenance terminal (CMMS)',c:'#2A3036',a:()=>[-4,7,3],does:'Holds the work orders, PM schedules and routes, and the history.',fails:'Work orders closed with no detail.',tip:'Every finding becomes a work order.',spec:'—'},
{n:8,name:'Storeroom spares',c:'#C9A227',a:()=>[5,7,3.4],does:'Critical spares ready for planned and emergency work.',fails:'No spare: a planned job becomes an emergency.',tip:'Stock spares by criticality and lead time.',spec:'—'}
];
wireUI();legend();
function build(){$('strat').innerHTML=AS.map((a,i)=>`<div class="srow"><b>${a.name}</b><select data-s="${i}" aria-label="Strategy for ${a.name}"><option value="rtf">Run to failure</option><option value="pm">Time-based PM</option><option value="cbm">Condition-based (${a.tech})</option></select><select data-i="${i}" aria-label="Interval for ${a.name}"></select></div>`).join('');
  AS.forEach((a,i)=>{$('strat').querySelector(`[data-s="${i}"]`).addEventListener('change',e=>{S.plan[i]={s:e.target.value,i:e.target.value==='pm'?1:e.target.value==='cbm'?1:0};S.sel=i;fillI(i);S.res=null;coDue=true;});fillI(i);});}
function fillI(i){const p=S.plan[i],el=$('strat').querySelector(`[data-i="${i}"]`);el.innerHTML=OPTS[p.s].map((o,j)=>`<option value="${j}" ${j===p.i?'selected':''}>${o[0]}</option>`).join('');el.disabled=p.s==='rtf';el.onchange=e=>{S.plan[i].i=+e.target.value;S.sel=i;S.res=null;};$('strat').querySelector(`[data-s="${i}"]`).value=p.s;}
// one simulated year for one asset
function year(a,p,rng,tl){const iv=OPTS[p.s][p.i][1];let c=0,f=0,pl=0,pm=0,ins=0,dt=0;
  if(p.s==='cbm'){ins=Math.floor(365/iv);c+=ins*a.insp;}
  const det=()=>p.s==='cbm'&&rng()<Math.min(1,(a.pf-a.lead)/iv);
  if(a.pat==='random'){let t=-Math.log(rng())/a.lam*365;const fails=[];while(t<365){fails.push(t);t+=-Math.log(rng())/a.lam*365;}
    if(p.s==='pm'){for(let x=iv;x<365;x+=iv){pm++;c+=a.pm;tl&&tl.push(['pm',x]);if(rng()<0.05){const y=x+rng()*30;if(y<365)fails.push(y);}}}
    fails.sort((u,v)=>u-v).forEach(x=>{if(det()){pl++;c+=a.plan;tl&&tl.push(['plan',x-a.pf*0.4]);}else{f++;c+=a.fail;dt+=a.dt;tl&&tl.push(['fail',x]);}});}
  else{let age=p.s==='pm'?rng()*iv:rng()*a.mean*0.8,t=0;while(t<365){const L=a.mean+a.sd*(rng()+rng()+rng()-1.5)*1.4;let rem=Math.max(1,L-age);
      if(p.s==='pm'){const toPM=iv-(age%iv);if(toPM<rem){t+=toPM;if(t<365){pm++;c+=a.pm;tl&&tl.push(['pm',t]);}age=0;continue;}}
      if(p.s==='cbm'&&det()){t+=Math.max(0,rem-a.pf*0.5);if(t<365){pl++;c+=a.plan;tl&&tl.push(['plan',t]);}age=0;continue;}
      t+=rem;if(t<365){f++;c+=a.fail;dt+=a.dt;tl&&tl.push(['fail',t]);}age=0;}}
  if(tl&&p.s==='cbm')for(let x=iv;x<365;x+=iv)tl.push(['ins',x]);
  return {c,f,pl,pm,ins,dt};}
let seed=7;const rng=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
function evalPlan(i,p,N){let c=0,f=0,dt=0,pl=0,pm=0;seed=1234+i*99;for(let k=0;k<N;k++){const r=year(AS[i],p,rng,null);c+=r.c;f+=r.f;dt+=r.dt;pl+=r.pl;pm+=r.pm;}return {c:c/N,f:f/N,dt:dt/N,pl:pl/N,pm:pm/N};}
function bestFor(i){let b=null;for(const s of ['rtf','pm','cbm'])OPTS[s].forEach((o,j)=>{const r=evalPlan(i,{s,i:j},500);if(!b||r.c<b.r.c)b={p:{s,i:j},r};});return b;}
function run(){S.res=AS.map((a,i)=>evalPlan(i,S.plan[i],500));if(!S.best)S.best=AS.map((a,i)=>bestFor(i));seed=Math.floor(Math.random()*1e6)+1;S.tl=AS.map((a,i)=>{const t=[];year(a,S.plan[i],rng,t);return t;});}
$('bRun').addEventListener('click',run);
$('bBest').addEventListener('click',()=>{if(!S.best)S.best=AS.map((a,i)=>bestFor(i));S.plan=S.best.map(b=>Object.assign({},b.p));AS.forEach((a,i)=>fillI(i));run();});
window.__pf=(arr)=>{S.plan=arr.map(x=>({s:x[0],i:x[1]}));AS.forEach((a,i)=>fillI(i));run();};
function step(dt){S.ph+=dt;}
// ---------- drawing ----------
const BL=['#5A86B8','#2A4D73','#3D6A99'];
function draw(){let g='';
  g+=polyS([[-15,-6,0],[15,-6,0],[15,10,0],[-15,10,0]],`fill="currentColor" opacity=".05"`);
  // boiler feed pump
  g+=part(1,boxS(-14,-4,-2.4,2.4,0,0.6,['#7E8893','#4A5058','#5B6670'])+polyS(xCyl(-13.5,-8.5,0,3.2,2.4),`fill="#3D6A99" ${ES}`)+polyS(xEnd(-8.5,0,3.2,2.4),`fill="#5A86B8" ${ES}`)+polyS(xCyl(-8.5,-7.5,0,3.2,0.9),`fill="#E08A2A" ${ES}`)+polyS(xCyl(-7.5,-4.5,0,3.2,1.6),`fill="#8E99A4" ${ES}`)+polyS(xEnd(-4.5,0,3.2,1.6),`fill="#B9C1C9" ${ES}`)+polyS(zCyl(-5.6,0,0.8,4.6,7),`fill="#A3ADB7" ${ES}`)+tYp(-11,2.45,2.2,'P-101',0.9,'#FFFFFF'));
  g+=part(2,polyS(zCyl(-5.6,1.3,0.3,4.2,4.9),`fill="#F2C230" ${ES}`)+(S.plan[0].s==='cbm'?polyS(circ(-5.6,5.6,0.55,12).map(p=>[p[0],1.3,p[2]]),`fill="none" stroke="#5A86B8" stroke-width=".8"`):''));
  // exhaust fan on curb
  g+=part(3,boxS(-1.5,3.5,-2.5,2.5,0,2,['#A3ADB7','#7E8893','#8E99A4'])+polyS(zCyl(1,0,2.2,2,4.2),`fill="#8E99A4" ${ES}`)+polyS(zEnd(1,0,4.2,2.2),`fill="#B9C1C9" ${ES}`)+polyS(zCyl(1,0,1.6,4.2,6.2),`fill="#C8D0D7" ${ES}`)+polyS(zEnd(1,0,6.2,1.6),`fill="#5B6670" ${ES}`)+[0,1,2,3].map(k=>{const a=S.ph*3+k*Math.PI/2;return `<path d="${path3([[1,0,6.21],[1+1.4*Math.cos(a),1.4*Math.sin(a),6.21]])}" stroke="#2A3036" stroke-width="1.1"/>`;}).join(''));
  g+=part(4,polyS(zCyl(2.6,1.6,0.7,4.2,5.6),`fill="#5A86B8" ${ES}`)+polyS(zEnd(2.6,1.6,5.6,0.7),`fill="#7FA6D0" ${ES}`));
  // compressor
  g+=part(5,boxS(6,14,-2.6,2.6,0,6,['#3D7CB0','#1F4E78','#2F6E9E'])+polyS([[7,2.62,1],[10,2.62,1],[10,2.62,3.6],[7,2.62,3.6]],`fill="#1A2A36" ${ES}`)+tYp(8.5,2.62,4.4,'C-1',0.9,'#FFFFFF'));
  g+=part(6,polyS(zCyl(10,-1.2,1.1,6,8.6),`fill="#E2C25A" ${ES}`)+polyS(zEnd(10,-1.2,8.6,1.1),`fill="#C9A227" ${ES}`)+polyS(circ(12,7.4,0.6,14).map(p=>[p[0],-1.2,p[2]]),`fill="#F6F3E8" ${ES}`)+`<path d="${path3([[12,-1.19,7.4],[12.4,-1.19,7.7]])}" stroke="#C8362A" stroke-width=".7"/>`);
  // CMMS terminal
  g+=part(7,boxS(-6,-2,6,8,0,2.2,['#5B6670','#3A4048','#4A5058'])+boxS(-5.4,-2.6,7.2,7.6,2.2,5,['#2A3036','#1A1F24','#2A3036'])+polyS([[-5.2,7.62,2.5],[-2.8,7.62,2.5],[-2.8,7.62,4.7],[-5.2,7.62,4.7]],`fill="#E8F0F8" ${ES}`)+[0,1,2,3].map(k=>`<path d="${path3([[-5,7.63,4.4-k*0.5],[-3.2,7.63,4.4-k*0.5]])}" stroke="#3E86C9" stroke-width=".6"/>`).join(''));
  // storeroom shelf
  let sh='';[0,1.6,3.2].forEach(z=>sh+=boxS(3,8,6.4,8.4,z,z+0.2,['#8E99A4','#5B6670','#6E7F90']));sh+=boxS(3,3.2,6.4,8.4,0,3.4,['#5B6670','#3A4048','#4A5058'])+boxS(7.8,8,6.4,8.4,0,3.4,['#5B6670','#3A4048','#4A5058']);
  sh+=boxS(3.6,5,6.8,8,0.2,1.2,['#C9A227','#8A6A10','#B08D1C'])+boxS(5.6,7.2,6.8,8,1.8,2.6,['#C8D0D7','#A3ADB7','#B9C1C9'])+boxS(3.6,4.6,6.8,8,1.8,2.8,['#E2C25A','#B08D1C','#C9A227']);
  g+=part(8,sh);
  $('dyn').innerHTML=g;}
// ---------- chart ----------
const money=v=>'$'+(v>=10000?Math.round(v/1000)+'k':v>=1000?(v/1000).toFixed(1)+'k':Math.round(v));
function chart(){const nar=$('chart').clientWidth<520,W=nar?300:560;$('chart').setAttribute('viewBox',nar?'0 0 300 470':'0 0 560 300');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;const a=AS[S.sel],p=S.plan[S.sel];
  // P-F curve
  const x0=36,x1=nar?290:270,y0=24,y1=130;g+=`<text x="10" y="14" font-weight="700">P-F curve: ${a.name.split(' ').slice(0,3).join(' ')}</text>`;
  const fx=x1-20,px=fx-(a.pf/120)*(x1-x0-40),X=t=>t;
  g+=`<path d="M${x0},${y0+8} L${px},${y0+10} Q${(px+fx)/2},${y0+18} ${fx},${y1}" fill="none" stroke="#3E86C9" stroke-width="2"/>`;
  g+=`<circle cx="${px}" cy="${y0+10}" r="4" fill="#E0A100"/><text x="${px}" y="${y0+2}" text-anchor="middle" fill="#E0A100" font-weight="700">P</text><circle cx="${fx}" cy="${y1}" r="4" fill="#C8362A"/><text x="${fx+8}" y="${y1}" fill="#C8362A" font-weight="700">F</text>`;
  g+=`<line x1="${px}" y1="${y1+8}" x2="${fx}" y2="${y1+8}" stroke="currentColor" opacity=".5"/><text x="${(px+fx)/2}" y="${y1+20}" text-anchor="middle" font-size="8.5">P-F ≈ ${a.pf} days (${a.tech})</text>`;
  if(p.s==='cbm'){const iv=OPTS.cbm[p.i][1],sc=(fx-px)/a.pf;for(let x=fx;x>x0;x-=iv*sc)g+=`<line x1="${x.toFixed(1)}" y1="${y0+30}" x2="${x.toFixed(1)}" y2="${y1-4}" stroke="#5A86B8" stroke-width="1" stroke-dasharray="2 2"/>`;g+=`<text x="${x0}" y="${y1-2}" font-size="8.5" fill="#5A86B8">inspect ${OPTS.cbm[p.i][0]}</text>`;}
  if(a.pat==='wear')g+=`<text x="${x0}" y="${y0+24}" font-size="8.5" opacity=".7">wears out at ~${Math.round(a.mean/30)} months</text>`;else g+=`<text x="${x0}" y="${y0+24}" font-size="8.5" opacity=".7">fails at random (any age)</text>`;
  g+=`<text x="${x0-4}" y="${y0+12}" text-anchor="end" font-size="8" opacity=".6">good</text><text x="${x0-4}" y="${y1}" text-anchor="end" font-size="8" opacity=".6">failed</text>`;
  // results
  const rx=nar?10:300,ry=nar?170:24;g+=`<text x="${rx}" y="${ry-10}" font-weight="700">Cost per year: yours vs best</text>`;
  AS.forEach((as,i)=>{const y=ry+10+i*44,r=S.res&&S.res[i],b=S.best&&S.best[i];const mx=Math.max(1,...(S.res||[]).map(z=>z.c),...(S.best||[]).map(z=>z.r.c));const bw=nar?150:130;
    g+=`<text x="${rx}" y="${y}" font-size="8.5">${as.name}</text>`;
    if(r){g+=`<rect x="${rx}" y="${y+5}" width="${Math.max(1,r.c/mx*bw).toFixed(1)}" height="10" fill="${b&&r.c<=b.r.c*1.1?'#2F9E5B':'#C8362A'}" opacity=".75"/><text x="${rx+Math.max(1,r.c/mx*bw)+4}" y="${y+14}" font-size="8.5">${money(r.c)}</text>`;}
    if(b)g+=`<rect x="${rx}" y="${y+18}" width="${Math.max(1,b.r.c/mx*bw).toFixed(1)}" height="6" fill="currentColor" opacity=".3"/><text x="${rx+Math.max(1,b.r.c/mx*bw)+4}" y="${y+25}" font-size="8" opacity=".7">best ${money(b.r.c)} · ${b.p.s==='rtf'?'RTF':b.p.s==='pm'?'PM '+OPTS.pm[b.p.i][0].replace('every ','').replace(' months',' mo'):'CBM '+OPTS.cbm[b.p.i][0]}</text>`;});
  // timeline
  const ty=nar?320:178,tx0=nar?10:36,tx1=W-10;g+=`<text x="10" y="${ty-6}" font-weight="700">One sample year</text>`;
  AS.forEach((as,i)=>{const y=ty+10+i*26;g+=`<line x1="${tx0}" y1="${y}" x2="${tx1}" y2="${y}" stroke="currentColor" opacity=".25"/><text x="${tx0}" y="${y-5}" font-size="8" opacity=".75">${as.name.split(' ').slice(0,3).join(' ')}</text>`;
    (S.tl?S.tl[i]:[]).forEach(([k,t])=>{if(t<0||t>365)return;const x=tx0+t/365*(tx1-tx0);g+=k==='ins'?`<circle cx="${x.toFixed(1)}" cy="${y}" r="1.6" fill="#5A86B8"/>`:k==='pm'?`<path d="M${x-4},${y+4} L${x},${y-4} L${x+4},${y+4} Z" fill="#E0A100"/>`:k==='plan'?`<rect x="${x-3.5}" y="${y-3.5}" width="7" height="7" fill="#2F9E5B" transform="rotate(45 ${x} ${y})"/>`:`<path d="M${x-4},${y-4} L${x+4},${y+4} M${x+4},${y-4} L${x-4},${y+4}" stroke="#C8362A" stroke-width="2"/>`;});});
  const ly=ty+10+3*26;g+=`<g font-size="8"><circle cx="${tx0+3}" cy="${ly}" r="2" fill="#5A86B8"/><text x="${tx0+9}" y="${ly+3}">inspection</text><path d="M${tx0+72},${ly+4} L${tx0+76},${ly-4} L${tx0+80},${ly+4} Z" fill="#E0A100"/><text x="${tx0+84}" y="${ly+3}">PM</text><rect x="${tx0+108}" y="${ly-3}" width="6" height="6" fill="#2F9E5B" transform="rotate(45 ${tx0+111} ${ly})"/><text x="${tx0+118}" y="${ly+3}">planned repair</text><path d="M${tx0+196},${ly-3} l6,6 m0,-6 l-6,6" stroke="#C8362A" stroke-width="1.6"/><text x="${tx0+206}" y="${ly+3}">failure</text></g>`;
  $('chart').innerHTML=g+'</g>';}
function ui(){const r=S.res;$('roC').textContent=r?money(r.reduce((s,z)=>s+z.c,0)):'—';$('roB').textContent=S.best?money(S.best.reduce((s,z)=>s+z.r.c,0)):'—';$('roF').textContent=r?r.reduce((s,z)=>s+z.f,0).toFixed(2):'—';$('roD').textContent=r?r.reduce((s,z)=>s+z.dt,0).toFixed(1)+' h':'—';
  const n=[];let cls='ok';if(!r)n.push('Choose a strategy and interval for each machine, then run a year. The P-F curve shows the machine you last changed.');
  else{const tot=r.reduce((s,z)=>s+z.c,0),bt=S.best.reduce((s,z)=>s+z.r.c,0);const ratio=tot/bt;if(ratio<=1.1)n.push(`Within 10 % of the best plan: ${money(tot)} a year against ${money(bt)}.`);else{cls='warn';const worst=r.map((z,i)=>z.c-S.best[i].r.c).reduce((m,v,i,arr)=>v>arr[m]?i:m,0);n.push(`${ratio.toFixed(1)}× the best plan. The biggest gap is ${AS[worst].name}: look at its failure pattern and P-F interval.`);}}
  setStatus(n,cls);}
build();
startLoop(step,draw,chart,ui,1);
select(1,false);
})();
