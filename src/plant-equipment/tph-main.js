const G=2.6;
//@COMMON
initSvg(null);
CO={L:-58,R:66,top:-54,bot:36,gap:11};
const FL={P1:'Primary fuse blown (lost phase)',P2:'Open neutral (floating)',P3:'Wrong tap: secondary too high',P4:'Loose connection on phase B',P5:'Utility voltage low',OK:'Nothing wrong'};
const S={cf:'wye',tap:0,prim:480,L:12,u:0.2,f:'OK',fixed:false,job:0,log:[],wrong:0,t:0,R:{}};
PARTS=[
{n:1,name:'Laminated core',c:'#6E7F90',a:()=>[-5,0,9.8],does:'Three legs and two yokes of thin silicon-steel sheets carry the magnetic flux.',fails:'Loose laminations hum; overvoltage overfluxes and heats it.',tip:'A louder hum than usual can mean high voltage or a loose core clamp.',spec:'Grain-oriented steel, 0.3 mm.'},
{n:2,name:'Primary coil (480 V, delta)',c:'#B06A1A',a:()=>[-5,1.4,7.6],does:'Outer coil on each leg, connected in delta across the 480 V lines.',fails:'Turn-to-turn shorts from heat or surges.',tip:'Primary current is about 0.43 × secondary current for 480 → 208.',spec:'75 kVA, 90 A.'},
{n:3,name:'Secondary coil (208Y/120)',c:'#C97A22',a:()=>[1.2,0,3.2],does:'Inner coil on each leg; the three are joined at X0 to form the wye and the neutral.',fails:'—',tip:'Cut open on the middle leg to show the coil layers.',spec:'208 A per phase.'},
{n:4,name:'Tap links',c:'#E2C25A',a:()=>[5,2.2,5],does:'Select primary turns in 2.5 % steps to trim the secondary voltage.',fails:'Set differently on one phase: unbalanced secondary.',tip:'Set all three the same, de-energised.',spec:'±2 × 2.5 %.'},
{n:5,name:'H1–H3 terminals and primary fuses',c:'#3A4048',a:()=>[0,0,12.6],does:'480 V feed from the upstream breaker or fused switch.',fails:'One fuse blown: single phasing of everything downstream.',tip:'Check all three line voltages at the primary before blaming the transformer.',spec:'—'},
{n:6,name:'X0–X3 secondary terminals',c:'#C8D0D7',a:()=>[0,2.6,0.8],does:'X1, X2, X3 phases and X0 neutral to the panelboard.',fails:'Loose lugs heat up and drop voltage on that phase.',tip:'IR-scan connections under load once a year.',spec:'—'},
{n:7,name:'Main bonding jumper / system bond',c:'#2F9E5B',a:()=>[-3.6,2.6,0.6],does:'Bonds X0 to the enclosure and grounding electrode: a separately derived system.',fails:'Missing: no ground-fault return; doubled: neutral current on ground.',tip:'Bond X0 to ground in one place only.',spec:'—'},
{n:8,name:'Enclosure',c:'#C8CDD2',a:()=>[-7.5,-3,5],does:'Ventilated steel enclosure.',fails:'Blocked vents overheat the coils.',tip:'Keep clearances and vacuum the dust out during shutdowns.',spec:'—'},
{n:9,name:'Panelboard and neutral bar',c:'#8E99A4',a:()=>[13,0,9],does:'Breakers for each circuit, the neutral bar and the ground bar.',fails:'Open neutral connection here floats every 120 V circuit.',tip:'Neutral and ground bars are separate in a sub-panel.',spec:'225 A, 42 circuits.'},
{n:10,name:'120 V lighting loads',c:'#E2C25A',a:()=>[13,0,13],does:'One bank on each phase. Brightness follows voltage.',fails:'Burn out early on high voltage.',tip:'—',spec:'—'},
{n:11,name:'Three-phase motor',c:'#5D8BBB',a:()=>[17,2,1.4],does:'15 kW load connected line to line; no neutral.',fails:'Single phasing: hums, overheats, trips.',tip:'Voltage unbalance over 1 % adds motor heating fast: derate per NEMA MG 1.',spec:'—'}
];
wireUI();legend();
// complex
const Cx=(r,i)=>({r,i:i||0}),cadd=(a,b)=>Cx(a.r+b.r,a.i+b.i),csub=(a,b)=>Cx(a.r-b.r,a.i-b.i),csc=(a,k)=>Cx(a.r*k,a.i*k),cmag=a=>Math.hypot(a.r,a.i),cpol=(m,d)=>Cx(m*Math.cos(d*Math.PI/180),m*Math.sin(d*Math.PI/180));
function solveLin(A,b){const n=b.length;A=A.map(r=>r.slice());b=b.slice();for(let i=0;i<n;i++){let p=i;for(let k=i+1;k<n;k++)if(Math.abs(A[k][i])>Math.abs(A[p][i]))p=k;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];for(let k=i+1;k<n;k++){const f=A[k][i]/A[i][i];for(let j=i;j<n;j++)A[k][j]-=f*A[i][j];b[k]=csub(b[k],csc(b[i],f));}}
  const x=new Array(n);for(let i=n-1;i>=0;i--){let s=b[i];for(let j=i+1;j<n;j++)s=csub(s,csc(x[j],A[i][j]));x[i]=csc(s,1/A[i][i]);}return x;}
function model(){const f=S.fixed?'OK':S.f;const prim=f==='P5'?S.prim-34:S.prim;const tap=S.tap-(f==='P3'?5:0);const Vn=120*(prim/480)/(1+tap/100);
  const lp=[S.L/3*(1+S.u),S.L/3,S.L/3*(1-S.u)].map(p=>Math.max(0.001,p));const Rl=lp.map(p=>120*120/(p*1000));const Rm=120*120/5000;
  let E;
  if(S.cf==='hl'){const Vh=120*(prim/480)/(1+S.tap/100);const Va=cpol(Vh,0),Vb=cpol(Vh*Math.sqrt(3),-90),Vc=cpol(Vh,180);const V=[Va,Vb,Vc];
    const avg=csc(cadd(cadd(Va,Vb),Vc),1/3);const I=V.map((v,k)=>cadd(k===1?Cx(0):csc(v,1/Rl[k]),csc(csub(v,avg),1/Rm)));
    const In=cadd(csc(Va,1/Rl[0]),csc(Vc,1/Rl[2]));return {V,Vn:Cx(0),I,In,prim,E:V};}
  E=[cpol(Vn,0),cpol(Vn,-120),cpol(Vn,120)];if(f==='P1')E=[cpol(Vn,0),cpol(Vn/2,180),cpol(Vn/2,180)];
  const Zs=[0.02,f==='P4'?0.38:0.02,0.02],Zn=f==='P2'?1e7:0.02;
  const A=[],b=[];for(let x=0;x<3;x++){const row=[0,0,0,0];for(let y=0;y<3;y++)row[y]=(x===y?1/Zs[x]+1/Rl[x]+2/(3*Rm):-1/(3*Rm));row[3]=-1/Rl[x];A.push(row);b.push(csc(E[x],1/Zs[x]));}
  A.push([-1/Rl[0],-1/Rl[1],-1/Rl[2],1/Rl[0]+1/Rl[1]+1/Rl[2]+1/Zn]);b.push(Cx(0));
  const X=solveLin(A,b);const V=X.slice(0,3),N=X[3];const I=V.map((v,k)=>csc(csub(E[k],v),1/Zs[k]));const In=csc(N,1/Zn);
  return {V:V.map(v=>csub(v,N)),Vabs:V,Vn:N,I,In,prim,E};}
seg('data-cf',v=>{S.cf=v;});seg('data-tp',v=>{S.tap=+v;});
['prim','ld','ub'].forEach(id=>$(id).addEventListener('input',()=>{S.prim=+$('prim').value;S.L=+$('ld').value;S.u=+$('ub').value/100;$('primO').textContent=S.prim+' V';$('ldO').textContent=S.L+' kW';$('ubO').textContent=$('ub').value+' %';}));
const CALL={P1:'"Motors on panel LP-2 are humming and tripping, and half the lights are dim."',P2:'"Lights on LP-2 are weird: some really bright, some dim. Two PCs died this morning."',P3:'"We keep replacing lamps on LP-2. They don\'t last."',P4:'"The phase B breakers on LP-2 feel hot, and stuff on B keeps resetting."',P5:'"Everything on LP-2 seems a bit dim and the motor runs warm."',OK:'"Can you check LP-2? Probably nothing, the lights flickered once yesterday."'};
function newJob(force){const ks=Object.keys(FL);let f=force;if(!f)do{f=ks[Math.floor(Math.random()*ks.length)];}while(f===S.f&&S.job>0);S.f=f;S.fixed=false;S.wrong=0;S.job++;
  S.cf='wye';document.querySelectorAll('[data-cf]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.cf==='wye'));S.tap=0;document.querySelectorAll('[data-tp]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tp==='0'));
  S.prim=480;$('prim').value=480;$('primO').textContent='480 V';$('dg').value='';S.log=['Call: '+CALL[f]+' Use the readings (and the load sliders) to find out why.'];}
window.__tj=f=>newJob(f);
$('bNew').addEventListener('click',()=>newJob());
const addLog=m=>{S.log.push(m);if(S.log.length>7)S.log.shift();};
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.fixed)return;if(d===S.f){S.fixed=true;addLog(`✔ Right: ${FL[d]}.${d!=='OK'?' Fixed, readings back to normal.':''} ${S.wrong?S.wrong+' wrong call'+(S.wrong>1?'s':'')+'.':'First try.'}`);}else{S.wrong++;addLog(`✘ Not "${FL[d]}". Look at which readings are off, and whether they change with load.`);}});
newJob();
function step(dt){S.t+=dt;S.R=model();}
// ---------- chart ----------
function chart(){const R=S.R;if(!R.V)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const cx=110,cy=118,k=0.62;const P=v=>[cx+v.r*k,cy-v.i*k];const col=['#2A3036','#C8362A','#3E86C9'];
  g+=`<circle cx="${cx}" cy="${cy}" r="${120*k}" fill="none" stroke="#A3ADB7" stroke-dasharray="3 3"/><text x="${cx+120*k+3}" y="${cy+3}" font-size="7.5" opacity=".7">120 V</text>`;
  const n=R.Vn&&S.cf==='wye'?P(R.Vn):[cx,cy];
  // absolute tips relative to X0 (source neutral)
  const tips=(S.cf==='wye'?R.Vabs:R.V).map(P);
  g+=`<path d="M${tips[0]} L${tips[1]} L${tips[2]} Z" fill="none" stroke="#8E99A4" stroke-dasharray="4 2"/>`;
  tips.forEach((t,i)=>{g+=`<line x1="${n[0]}" y1="${n[1]}" x2="${t[0]}" y2="${t[1]}" stroke="${col[i]}" stroke-width="2.4"/><circle cx="${t[0]}" cy="${t[1]}" r="3" fill="${col[i]}"/><text x="${t[0]+(t[0]>cx?5:-12)}" y="${t[1]+(t[1]>cy?10:-4)}" font-weight="700" fill="${col[i]}">${'ABC'[i]}</text>`;});
  if(S.cf==='wye'&&cmag(R.Vn)>3)g+=`<circle cx="${cx}" cy="${cy}" r="2.5" fill="#8E99A4"/><circle cx="${n[0]}" cy="${n[1]}" r="3.5" fill="#E2C25A" stroke="#2a2f35"/><text x="${n[0]+5}" y="${n[1]+12}" font-size="8">N (shifted)</text>`;else g+=`<circle cx="${n[0]}" cy="${n[1]}" r="3" fill="#E8E8E8" stroke="#2a2f35"/><text x="${n[0]+5}" y="${n[1]+12}" font-size="8">N</text>`;
  // currents small
  R.I.forEach((I,i)=>{const t=[cx+I.r*0.35,cy-I.i*0.35];g+=`<line x1="${cx}" y1="${cy}" x2="${t[0]}" y2="${t[1]}" stroke="${col[i]}" stroke-width="1" stroke-dasharray="2 2"/>`;});
  g+=`<text x="10" y="14" font-weight="700">Phasors</text><text x="10" y="26" font-size="7.5" opacity=".7">solid: voltage to neutral · dashed: current</text>`;
  // table
  const tx=250;const VLN=R.V.map(cmag),VLL=[cmag(csub(R.V[0],R.V[1])),cmag(csub(R.V[1],R.V[2])),cmag(csub(R.V[2],R.V[0]))];const avg=VLL.reduce((a,b)=>a+b)/3;const ub=Math.max(...VLL.map(v=>Math.abs(v-avg)))/avg*100;
  const row=(y,l,v,bad)=>`<text x="${tx}" y="${y}">${l}</text><text x="${tx+170}" y="${y}" text-anchor="end" font-weight="700" fill="${bad?'#C8362A':'currentColor'}">${v}</text>`;
  g+=`<text x="${tx}" y="14" font-weight="700">Readings</text>`;
  g+=row(30,'Primary L-L',R.prim.toFixed(0)+' V',Math.abs(R.prim-480)>24);
  ['A-N','B-N','C-N'].forEach((l,i)=>g+=row(44+i*13,l,VLN[i].toFixed(1)+' V',S.cf==='wye'?Math.abs(VLN[i]-120)>6:(i!==1&&Math.abs(VLN[i]-120)>6)));
  ['A-B','B-C','C-A'].forEach((l,i)=>g+=row(86+i*13,l,VLL[i].toFixed(1)+' V',Math.abs(VLL[i]-(S.cf==='wye'?208:240))>10));
  g+=row(128,'Unbalance (L-L)',ub.toFixed(1)+' %',ub>2);
  ['Ia','Ib','Ic','In'].forEach((l,i)=>g+=row(146+i*13,l,cmag(i<3?R.I[i]:R.In).toFixed(0)+' A',false));
  if(S.cf==='hl')g+=`<text x="${tx}" y="206" font-size="8" fill="#E08A2A">B-N is the high leg (${VLN[1].toFixed(0)} V): never a 120 V load.</text>`;
  g+=`<text x="440" y="14" font-weight="700">Lamps</text>`;[0,1,2].forEach(i=>{const br=Math.max(0,Math.min(1.6,(VLN[i]/120)**3.4));g+=`<circle cx="${460+i*34}" cy="38" r="11" fill="${lerpC('#3A3020','#FFE680',Math.min(1,br))}" stroke="${br>1.25?'#C8362A':'#2a2f35'}" stroke-width="${br>1.25?2:0.6}"/><text x="${460+i*34}" y="62" text-anchor="middle">${'ABC'[i]}</text>`;});
  g+=`<text x="10" y="222" font-weight="700">Log</text>`;let yy=236;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-6).forEach(l=>{g+=`<text x="10" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const R=S.R;if(!R.V)return;const f=S.fixed?'OK':S.f;const VLN=R.V.map(cmag);
  g+=polyS([[-9,-4,0],[19,-4,0],[19,4,0],[-9,4,0]],`fill="currentColor" opacity=".05"`);
  g+=part(8,boxS(-8,8,-3.6,-3,0,13,['#C8CDD2','#8E99A4','#DCE0E4'])+boxS(-8,8,-3,3,0,0.4,['#A3ADB7','#6E7F90','#8E99A4']));
  // core
  const lam=['#8E99A4','#5B6670','#6E7F90'];
  let core=boxS(-6.6,6.6,-0.8,0.8,0.6,1.8,lam)+boxS(-6.6,6.6,-0.8,0.8,9.2,10.4,lam);
  // coils on outer legs
  const coil=(x)=>polyS(zCyl(x,0,2.1,2.2,8.6),`fill="#B06A1A" ${ES}`)+polyS(zEnd(x,0,8.6,2.1),`fill="#C97A22" ${ES}`)+polyS(zEnd(x,0,8.6,1.4),`fill="#7A4A12"`)+polyS(zEnd(x,0,8.6,0.9),`fill="#5B6670"`);
  g+=part(1,core+[-5,0,5].map(x=>boxS(x-0.8,x+0.8,-0.8,0.8,1.8,9.2,lam)).join(''));
  g+=part(2,coil(-5)+coil(5));
  // middle coil cut on y=0
  g+=part(3,polyS(zH(0,2.1,2.2,8.6),`fill="#B06A1A" ${ES}`)+boxS(-0.8,0.8,-0.8,0,1.8,9.2,lam)+rY(-2.1,-1.5,2.2,8.6,`fill="#C97A22" stroke="#7A4A12" stroke-width=".3"`)+rY(1.5,2.1,2.2,8.6,`fill="#C97A22" stroke="#7A4A12" stroke-width=".3"`)+rY(-1.4,-0.9,2.4,8.4,`fill="#D99A4A" stroke="#7A4A12" stroke-width=".3"`)+rY(0.9,1.4,2.4,8.4,`fill="#D99A4A" stroke="#7A4A12" stroke-width=".3"`)+rY(-0.8,0.8,1.8,9.2,`fill="#6E7F90" stroke="#3A4048" stroke-width=".3"`));
  g+=part(4,[-5,0,5].map(x=>boxS(x+1.2,x+1.9,1.6,2.3,4.6,5.6,['#E2C25A','#9C7C17','#C9A227'])+tYp(x+1.55,2.32,4.9,(S.tap>0?'+':'')+S.tap,0.55,'#2A3036')).join(''));
  // primary terminals & fuses
  g+=part(5,[-5,0,5].map((x,i)=>`<path d="${path3([[x,0,10.4],[x,0,12]])}" stroke="${['#2A3036','#C8362A','#3E86C9'][i]}" stroke-width="1.4"/>`+boxS(x-0.4,x+0.4,-0.4,0.4,12,13.4,[f==='P1'&&i===2?'#E0533A':'#E8E8E8','#A3ADB7','#DCE0E4'])+tYp(x,0.42,11.4,'H'+(i+1),0.6,'#2A3036')).join(''));
  // secondary bus to panel
  const cols=['#2A3036',(S.cf==='hl'?'#E08A2A':'#C8362A'),'#3E86C9','#E8E8E8'];
  g+=part(6,[0,1,2,3].map(i=>{const y=1.2+i*0.6;return `<path d="${path3([[-4+i*2.2,y,0.9],[11,y,0.9],[11,0.2,2]])}" fill="none" stroke="${cols[i]}" stroke-width="1.5"/>`+boxS(-4.4+i*2.2,-3.6+i*2.2,y-0.3,y+0.3,0.4,1.2,[f==='P4'&&i===1?lerpC('#C8D0D7','#E0533A',0.5+0.5*Math.sin(S.t*3)):'#C8D0D7','#8E99A4','#B9C1C9'])+tYp(-4+i*2.2,y+0.32,0.5,i<3?'X'+(i+1):'X0',0.5,'#2A3036');}).join(''));
  g+=part(7,`<path d="${path3([[2.6,3,0.8],[-3.6,3,0.4],[-3.6,-3,0.4]])}" fill="none" stroke="#2F9E5B" stroke-width="1.2"/>`);
  // panelboard
  g+=part(9,boxS(11,15,-1,0,1.4,11,['#A3ADB7','#5B6670','#8E99A4'])+[0,1,2,3,4,5].map(k=>boxS(11.6+(k%2)*1.8,12.8+(k%2)*1.8,0,0.3,3+Math.floor(k/2)*2,4.4+Math.floor(k/2)*2,[k%3===1&&f==='P4'?'#E87A62':'#3A4048','#2A3036','#3A4048'])).join('')+boxS(12.4,13.6,0,0.3,9,9.6,[f==='P2'?'#E0533A':'#E8E8E8','#A3ADB7','#DCE0E4'])+tYp(13,0.32,8.4,'N',0.7,'#2A3036'));
  // lamps
  g+=part(10,[0,1,2].map(i=>{const br=Math.max(0,Math.min(1.5,(VLN[i]/120)**3.4));return polyS(circ(11.8+i*1.3,12.6,0.55,14).map(p=>[p[0],0.1,p[2]]),`fill="${lerpC('#3A3020','#FFE680',Math.min(1,br))}" stroke="${br>1.25?'#C8362A':'#2a2f35'}" stroke-width=".5"`)+tYp(11.8+i*1.3,0.1,11.6,'ABC'[i],0.55,'#2A3036');}).join(''));
  // motor
  const mv=Math.min(VLN[0],VLN[1],VLN[2])/120;
  g+=part(11,polyS(xCyl(15.6,18.6,2,1.4,1.2),`fill="${mv<0.8?'#8A6B6B':'#5D8BBB'}" ${ES}`)+polyS(xEnd(18.6,2,1.4,1.2),`fill="#3D6A99" ${ES}`)+(mv<0.8?tYp(17,3.22,3,'HUMMING',0.7,'#C8362A'):'')+`<path d="${path3([[15,0,2],[16,2,1.4]])}" stroke="#2A3036" stroke-width="1"/>`);
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const R=S.R;if(!R.V)return;const VLN=R.V.map(cmag),VLL=[cmag(csub(R.V[0],R.V[1])),cmag(csub(R.V[1],R.V[2])),cmag(csub(R.V[2],R.V[0]))];
  $('roN').textContent=VLN.map(v=>v.toFixed(0)).join(' / ');$('roL').textContent=VLL.map(v=>v.toFixed(0)).join(' / ');$('roI').textContent=cmag(R.In).toFixed(0)+' A';$('roJ').textContent='#'+S.job+(S.fixed?' · solved':' · open');
  const n=[];let cls=S.wrong?'warn':'ok';
  if(S.fixed)n.push(`Solved: ${FL[S.f]}. Press New job for another, or explore: try the high-leg delta, or slide the unbalance with the neutral open.`);
  else n.push(S.cf==='hl'?'Exploring the high-leg delta. The exercise uses the 208Y/120 secondary: switch back to diagnose.':'Compare L-N and L-L readings with 120 and 208 V. Move the load and unbalance sliders: does anything change with load?');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(3,false);
})();
