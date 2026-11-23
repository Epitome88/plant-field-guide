const G=2.9;
//@COMMON
initSvg(null);
CO={L:-62,R:62,top:-58,bot:26,gap:10.5};
const R=a=>a[Math.floor(Math.random()*a.length)];
const fmt=(v,d)=>Number(v.toFixed(d)).toLocaleString(undefined,{maximumFractionDigits:d});
const GEN={
tank:()=>{const D=R([4,6,8,10,12]),H=R([3,5,7.5,9,11]);const a=0.7854*D*D*H*7.48;return {k:'tank',p:1,q:`A vertical tank is ${D} ft across. The level gauge reads ${H} ft. How many gallons are in it?`,u:'gal',a,tol:0.02,f:'V = 0.7854 × D² × H × 7.48',w:[`0.7854 × ${D}² = ${fmt(0.7854*D*D,2)} ft²`,`× ${H} ft = ${fmt(0.7854*D*D*H,1)} ft³`,`× 7.48 = ${fmt(a,0)} gal`],L:H/12};},
belt:()=>{const d1=R([4,5,6,7,8]),d2=R([6,8,9,10,12,14]),n=R([1750,1150,3500]);const a=n*d1/d2;return {k:'belt',d1,d2,p:2,q:`A ${n} rpm motor has a ${d1} in pulley driving a ${d2} in pulley on the fan. How fast does the fan turn?`,u:'rpm',a,tol:0.02,f:'RPM₂ = RPM₁ × D₁ ÷ D₂',w:[`${n} × ${d1} = ${fmt(n*d1,0)}`,`÷ ${d2} = ${fmt(a,0)} rpm`,d2>d1?'Bigger driven pulley, slower fan: makes sense.':'Smaller driven pulley, faster fan: check the motor load (power goes with speed cubed).']};},
off:()=>{const o=R([8,10,12,14.5,18,22,26]),ang=R([45,45,45,60,30]),m={45:1.414,60:1.155,30:2}[ang];const a=o*m;return {k:'off',p:3,q:`A pipe has to jog over ${o} in using two ${ang}° elbows. What is the travel (center to center along the angled piece)?`,u:'in',a,tol:0.01,f:`Travel = offset × ${m} (${ang}°)`,w:[`${ang}° multiplier = 1 ÷ sin ${ang}° = ${m}`,`${o} × ${m} = ${fmt(a,2)} in`,'Then subtract the fitting take-outs to get the cut length.'],A:ang};},
cyl:()=>{const b=R([1.5,2,2.5,3.25,4,5]),P=R([500,1000,1500,2000,2500]);const a=P*0.7854*b*b;return {k:'cyl',p:4,q:`A hydraulic cylinder has a ${b} in bore. The gauge reads ${P.toLocaleString()} psi on the cap end. How hard does it push?`,u:'lb',a,tol:0.02,f:'F = P × 0.7854 × bore²',w:[`0.7854 × ${b}² = ${fmt(0.7854*b*b,3)} in²`,`× ${P.toLocaleString()} psi = ${fmt(a,0)} lb`,'Pulling, use the bore area minus the rod area.']};},
bc:()=>{const n=R([4,6,8,12]),D=R([4.75,6,7.5,9.5,11.75]);const a=D*Math.sin(Math.PI/n);return {k:'bc',p:5,q:`A flange has ${n} bolt holes equally spaced on a ${D} in bolt circle. What is the center-to-center distance between two neighboring holes?`,u:'in',a,tol:0.01,f:'chord = BC × sin(180° ÷ n)',w:[`180° ÷ ${n} = ${fmt(180/n,1)}°`,`sin ${fmt(180/n,1)}° = ${fmt(Math.sin(Math.PI/n),4)}`,`× ${D} = ${fmt(a,3)} in`],n};},
conv:()=>{const t=R(['frac','mm','temp','psi']);
  if(t==='frac'){const d=R([8,16,32,64]),nn=R([1,3,5,7,9,11,13,15,17,19,21,23,25,27,29,31].filter(x=>x<d));const a=nn/d;return {k:'conv',p:6,q:`Convert ${nn}/${d} in to a decimal.`,u:'in',a,tol:0,abs:0.0006,f:'decimal = top ÷ bottom',w:[`${nn} ÷ ${d} = ${a.toFixed(4)} in`]};}
  if(t==='mm'){const v=R([6,10,12,16,20,25,30,45]);const a=v/25.4;return {k:'conv',p:6,q:`A metric shaft is ${v} mm. What is that in inches?`,u:'in',a,tol:0,abs:0.002,f:'in = mm ÷ 25.4',w:[`${v} ÷ 25.4 = ${a.toFixed(3)} in`]};}
  if(t==='temp'){const v=R([150,180,212,250,300,350]);const a=(v-32)/1.8;return {k:'conv',p:6,q:`A bearing reads ${v} °F. What is that in °C?`,u:'°C',a,tol:0,abs:1,f:'°C = (°F − 32) ÷ 1.8',w:[`${v} − 32 = ${v-32}`,`÷ 1.8 = ${fmt(a,1)} °C`]};}
  const v=R([10,25,43.3,60,100]);const a=v*2.31;return {k:'conv',p:1,q:`A gauge at the bottom of a water tank reads ${v} psi. How deep is the water above it?`,u:'ft',a,tol:0.02,f:'ft of water = psi × 2.31',w:[`${v} × 2.31 = ${fmt(a,1)} ft`]};}};
const S={pr:null,tries:0,done:false,streak:0,score:0,n:0,msg:'',ph:0};
PARTS=[
{n:1,name:'Storage tank and level',c:'#6E9BC9',a:()=>[-8,-4,6],does:'Vertical cylindrical tank with a level gauge.',fails:'Volume worked out with the diameter in feet and the level in inches.',tip:'Gallons = ft³ × 7.48. Water weighs 8.34 lb/gal.',spec:'—'},
{n:2,name:'Belt drive',c:'#C9A227',a:()=>[3,-6,5],does:'Motor pulley drives the fan pulley through a V-belt.',fails:'Ratio upside down: fan overspeeds and overloads the motor.',tip:'Bigger driven pulley, slower driven shaft.',spec:'—'},
{n:3,name:'Pipe offset',c:'#8E99A4',a:()=>[0,6,1.8],does:'Two elbows jog the pipe over an obstruction.',fails:'Cutting the travel without subtracting the fitting take-outs.',tip:'45° multiplier 1.414.',spec:'—'},
{n:4,name:'Hydraulic cylinder and gauge',c:'#3D6A99',a:()=>[9,3.4,2],does:'Pushes with pressure × piston area.',fails:'Using the rod-side area for push force.',tip:'Area = 0.7854 × bore².',spec:'—'},
{n:5,name:'Flange bolt circle',c:'#5B6670',a:()=>[11.2,-1,3],does:'Bolt holes equally spaced on a circle.',fails:'Laying out holes by angle by eye.',tip:'Chord = BC × sin(180° ÷ n).',spec:'—'},
{n:6,name:'Rule, calipers and calculator',c:'#2F9E5B',a:()=>[-9,5,0.4],does:'Measure, convert and check.',fails:'Fractions read wrong off a tape.',tip:'Write units on every number.',spec:'1 in = 25.4 mm.'}];
wireUI();legend();
function next(){const t=$('ty').value;const k=t==='any'?R(Object.keys(GEN)):t;S.pr=GEN[k]();S.tries=0;S.done=false;S.msg='';$('job').innerHTML=S.pr.q;$('unit').textContent=S.pr.u;$('ans').value='';coDue=true;select(S.pr.p,true);}
$('bNew').addEventListener('click',next);$('ty').addEventListener('change',next);
function check(){if(S.done)return;const v=parseFloat($('ans').value.replace(/,/g,''));if(isNaN(v)){S.msg='Enter a number.';return;}const p=S.pr;S.tries++;
  const ok=p.abs!=null?Math.abs(v-p.a)<=p.abs:Math.abs(v-p.a)<=p.a*p.tol;
  if(ok){S.done=true;S.n++;if(S.tries===1){S.score++;S.streak++;}else S.streak=0;S.msg='✔ '+(S.tries===1?'Right first time: ':'Right: ')+fmt(p.a,p.u==='in'?3:p.u==='°C'||p.u==='ft'?1:0)+' '+p.u+'.';}
  else{const r=v/p.a;S.msg='✘ Not quite. '+(Math.abs(r-4)<0.3||Math.abs(r-0.25)<0.03?'Off by about 4×: radius used for diameter?':Math.abs(r-12)<1||Math.abs(r-1/12)<0.008?'Off by about 12×: inches and feet mixed?':p.k==='belt'&&Math.abs(r-Math.pow(p.d2/p.d1,2))<0.05?'Ratio upside down: the bigger driven pulley turns slower.':'Try again, or press Show me.');if(S.tries>=3){S.done=true;S.n++;S.streak=0;S.msg+=' The answer is '+fmt(p.a,3)+' '+p.u+'.';}}
  coDue=true;}
$('bChk').addEventListener('click',check);$('ans').addEventListener('keydown',e=>{if(e.key==='Enter')check();});
$('bShow').addEventListener('click',()=>{if(!S.done){S.done=true;S.n++;S.streak=0;S.msg='Worked solution below. The answer is '+fmt(S.pr.a,3)+' '+S.pr.u+'.';coDue=true;}});
function step(dt){S.ph+=dt;}
const hl=n=>S.pr&&S.pr.p===n;
function draw(){let g='';g+=polyS([[-14,-9,0],[14,-9,0],[14,8,0],[-14,8,0]],`fill="#C9CED4" opacity=".5" ${ES}`);
  // tank
  const L=S.pr&&S.pr.k==='tank'?Math.min(1,S.pr.L)*9:5;g+=part(1,poly(sc(zCyl(-8,-4,3.4,0,10)),`fill="${hl(1)?'#5FBF85':'#C8D0D7'}" opacity=".55" ${ES}`)+poly(sc(zCyl(-8,-4,3.35,0,L)),`fill="#6E9BC9" opacity=".8"`)+poly(sc(zEnd(-8,-4,L,3.35)),`fill="#9EC2E6" opacity=".9" ${ES}`)+poly(sc(zEnd(-8,-4,10,3.4)),`fill="none" ${ES}`)+`<path d="${path3([[-4.4,-4,0.4],[-4.4,-4,9.6]])}" stroke="#2A3036" stroke-width=".8"/>`);
  // belt drive: motor and fan on a base
  let bd=boxS(-1,8,-8.5,-5.5,0,0.6,DARK3)+poly(sc(yCyl(1.5,2.4,1.5,-8.3,-5.6)),`fill="#3D6A99" ${ES}`)+poly(sc(yCyl(6.2,4.2,1.9,-8.3,-5.6)),`fill="#8E99A4" ${ES}`);
  const ps=S.pr&&S.pr.k==='belt'?S.pr:null;const r1=ps?0.35+0.1*ps.d1:0.9,r2=ps?0.35+0.1*ps.d2:1.3;
  bd+=poly(sc(yCyl(1.5,2.4,r1,-5.3,-5)),`fill="${hl(2)?'#5FBF85':'#C9A227'}" ${ES}`)+poly(sc(yCyl(6.2,4.2,r2,-5.3,-5)),`fill="${hl(2)?'#5FBF85':'#C9A227'}" ${ES}`)+`<path d="${path3([[1.5,-5,2.4+r1],[6.2,-5,4.2+r2]])}" stroke="#2A3036" stroke-width="1"/><path d="${path3([[1.5,-5,2.4-r1],[6.2,-5,4.2-r2]])}" stroke="#2A3036" stroke-width="1"/>`;
  g+=part(2,bd);
  // pipe offset
  const A=S.pr&&S.pr.A?S.pr.A:45,o=2.2,run=o/Math.tan(A*D);g+=part(3,pipe([[-6,6,1.2],[-1,6,1.2],[-1+run,6,1.2+o],[5,6,1.2+o]],hl(3)?'#5FBF85':'#A3ADB7',3.2));
  // cylinder
  g+=part(4,poly(sc(xCyl(7,11,3.4,2,0.9)),`fill="${hl(4)?'#5FBF85':'#4E7DB0'}" ${ES}`)+poly(sc(xCyl(4.6,7,3.4,2,0.3)),`fill="#C8D0D7" ${ES}`)+poly(sc(zCyl(10.4,3.4,0.5,2.9,3.4)),`fill="#F2F0EA" ${ES}`)+boxS(11,11.6,2.4,4.4,0,3,DARK3));
  // flange with bolt circle
  const n=S.pr&&S.pr.n?S.pr.n:8;let fl=poly(sc(xCyl(10.6,11.2,-1,3,2.2)),`fill="${hl(5)?'#5FBF85':'#8E99A4'}" ${ES}`)+poly(sc(xEnd(11.21,-1,3,2.2)),`fill="${hl(5)?'#9FE0B6':'#B9C1C9'}" ${ES}`)+poly(sc(xEnd(11.22,-1,3,0.8)),`fill="#2A3036"`);
  for(let i=0;i<n;i++){const a=(i*360/n+180/n)*D;fl+=poly(sc(xEnd(11.23,-1+1.55*Math.cos(a),3+1.55*Math.sin(a),0.18)),`fill="#2A3036"`);}
  g+=part(5,fl);
  g+=part(6,boxS(-10,-7.8,4.4,5.6,0,0.3,GREEN3)+boxS(-7.2,-4.4,4.8,5.2,0,0.15,['#C8D0D7','#8E99A4','#A3ADB7']));
  $('dyn').innerHTML=g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 220':'0 0 560 190');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="${nar?9.5:11}" fill="currentColor">`;if(S.pr){g+=`<text x="10" y="20" font-weight="700">${S.pr.f}</text>`;
    if(S.done)S.pr.w.forEach((l,i)=>g+=`<text x="10" y="${48+i*22}">${i+1}. ${l}</text>`);else g+=`<text x="10" y="48" opacity=".7">Estimate first, then calculate. The worked solution shows after you answer.</text>`;}
  $('chart').innerHTML=g+'</g>';}
function ui(){$('ro1').textContent=S.pr?$('ty').querySelector(`option[value="${S.pr.k}"]`).textContent:'—';$('ro2').textContent=S.tries;$('ro3').textContent=S.streak;$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✔'||S.msg.startsWith('Worked')?'ok':'warn';}else n.push('Work out the answer and enter it. Three tries, then the answer is shown.');setStatus(n,cls);}
next();
startLoop(step,draw,chart,ui,1);
})();
