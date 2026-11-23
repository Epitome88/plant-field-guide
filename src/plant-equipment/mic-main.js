const G=3.4;
//@COMMON
initSvg(null);
CO={L:-60,R:64,top:-48,bot:38,gap:11};
const LO=2.1655,HI=2.1660;
const S={md:'read',v:0.3624,vern:true,score:0,n:0,ans:null,cond:'good',T:140,zero:0.0002,zeroChecked:false,adj:false,meas:{},log:[],decided:false,pos:'A0',t:0,spin:0};
PARTS=[
{n:1,name:'C-frame',c:'#C8D0D7',a:()=>[-1,0,6.4],does:'Rigid frame holding anvil and spindle in line.',fails:'Dropped frames spring and read wrong.',tip:'Hold it by the insulated pads so hand heat doesn\'t grow the frame.',spec:'2–3 in range.'},
{n:2,name:'Anvil',c:'#A3ADB7',a:()=>[-1.4,0,2.4],does:'Fixed measuring face.',fails:'Worn or dirty faces.',tip:'Wipe both faces before every measurement.',spec:'Carbide faces.'},
{n:3,name:'Spindle',c:'#E8E8E8',a:()=>[2.6,0,2.4],does:'Moving measuring face, driven by a 40 tpi screw: one turn = 0.025 in.',fails:'—',tip:'—',spec:'—'},
{n:4,name:'Sleeve (barrel)',c:'#DCE0E4',a:()=>[5.4,0.5,2.6],does:'Fixed scale: numbers every 0.100, lines every 0.025, vernier lines on top.',fails:'—',tip:'Turn the sleeve with the spanner to set zero.',spec:'—'},
{n:5,name:'Thimble',c:'#B9C1C9',a:()=>[7.6,0.7,2.6],does:'Rotating scale of 25 divisions, 0.001 each.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Ratchet stop',c:'#8E99A4',a:()=>[9.4,0,2.4],does:'Slips at a set torque so every reading uses the same pressure.',fails:'—',tip:'Always close the last bit with the ratchet.',spec:'—'},
{n:7,name:'Spindle lock',c:'#3A4048',a:()=>[3.6,0.4,3.4],does:'Locks the spindle to hold a reading.',fails:'Left locked while turning the thimble: damages the screw.',tip:'—',spec:'—'},
{n:8,name:'Pump shaft bearing seat',c:'#8E99A4',a:()=>[0,3.8,1.8],does:'Seat for the inboard bearing: 2.1655 / 2.1660 in.',fails:'Worn undersize by a creeping inner ring; fretted; tapered; oval.',tip:'Three positions, two angles.',spec:'⌀ 2.1655 / 2.1660 in.'},
{n:9,name:'Positions A, B, C',c:'#E2C25A',a:()=>[1.2,4.6,2.4],does:'Measurement stations along the seat.',fails:'—',tip:'—',spec:'—'},
{n:10,name:'Shaft thermometer',c:'#E08A2A',a:()=>[-4,2.6,2.4],does:'Shows shaft temperature; just out of a running pump it\'s hot.',fails:'—',tip:'Measure at about 68 °F, the reference temperature.',spec:'—'},
{n:11,name:'2-inch setting standard',c:'#C9A227',a:()=>[6,-3,0.6],does:'Known-length rod for checking and setting zero.',fails:'—',tip:'Keep it in its box; hold it by the grips.',spec:'2.0000 in.'}
];
wireUI();legend();
seg('data-md',v=>{S.md=v;setMode();newOne();});
function setMode(){const r=S.md==='read';$('cRead').hidden=!r;['cShaft','cMeas','cDec'].forEach(i=>$(i).hidden=r);}
const addLog=m=>{S.log.push(m);if(S.log.length>6)S.log.shift();};
function newOne(){if(S.md==='read'){S.v=Math.round(Math.random()*9999)/10000;if(!S.vern)S.v=Math.round(S.v*1000)/1000;S.ans=null;$('ans').value='';S.log=['Read the micrometer and type the full reading, including the 2.'];}
  else{const ks=['good','under','taper','oval','over'];S.cond=ks[Math.floor(Math.random()*ks.length)];S.T=Math.random()<0.6?140:70;S.zero=[-0.0003,-0.0002,0.0002,0.0003,0.0004][Math.floor(Math.random()*5)];S.zeroChecked=false;S.adj=false;S.meas={};S.decided=false;$('dg').value='';
    S.log=[`Pump P-210 inboard bearing seat. Spec ⌀ 2.1655 / 2.1660. The shaft ${S.T>100?'just came out of the pump, still warm':'has been on the bench overnight'}.`];S.v=0;}}
window.__mj=(c,T,z)=>{S.md='shaft';setMode();newOne();if(c)S.cond=c;if(T)S.T=T;if(z!=null)S.zero=z;};
$('bNew').addEventListener('click',newOne);
$('vern').addEventListener('change',()=>{S.vern=$('vern').checked;newOne();});
$('bChk').addEventListener('click',()=>{const a=parseFloat($('ans').value);if(isNaN(a))return;const truth=2+S.v;S.n++;const tol=S.vern?0.00005:0.0005;
  if(Math.abs(a-truth)<=tol){S.score++;addLog(`✔ ${truth.toFixed(S.vern?4:3)}. Next one coming up.`);setTimeout(newOne,1400);}
  else{const p=S.v;const parts=`2 + ${(Math.floor(p*10)/10).toFixed(3)} (sleeve number) + ${(Math.floor((p%0.1)/0.025+1e-9)*0.025).toFixed(3)} (sleeve lines) + ${(Math.floor((p%0.025)/0.001+1e-9)*0.001).toFixed(3)} (thimble)${S.vern?' + '+(Math.round((p%0.001)/0.0001)*0.0001).toFixed(4)+' (vernier)':''}`;addLog(`✘ You said ${a}. It's ${truth.toFixed(S.vern?4:3)} = ${parts}.`);setTimeout(newOne,4500);}});
$('ans').addEventListener('keydown',e=>{if(e.key==='Enter')$('bChk').click();});
function trueDia(pos){const at=pos[0],ang=pos.slice(1);let d=2.1658;if(S.cond==='under')d=2.1647;if(S.cond==='over')d=2.1665;
  if(S.cond==='taper')d=2.1659-({A:0,B:0.0004,C:0.0008}[at]);if(S.cond==='oval')d=2.1657+(ang==='0'?0.0003:-0.0005);return d;}
function reading(pos){const d=trueDia(pos)*(1+6.5e-6*(S.T-68))+(S.adj?0:S.zero);return Math.round((d+(Math.random()-0.5)*0.00004)*10000)/10000;}
$('bZero').addEventListener('click',()=>{S.zeroChecked=true;S.v=Math.max(0,S.adj?0:S.zero);addLog(`On the 2.0000 standard it reads ${(2+(S.adj?0:S.zero)).toFixed(4)}: ${S.adj||Math.abs(S.zero)<0.00005?'zero is good.':'off by '+(S.zero>0?'+':'')+S.zero.toFixed(4)+'. Adjust the sleeve.'}`);});
$('bAdj').addEventListener('click',()=>{if(!S.zeroChecked){addLog('Check it on the standard first so you know how far to turn the sleeve.');return;}S.adj=true;S.meas={};addLog('Sleeve turned with the spanner: now reads 2.0000 on the standard. Earlier readings cleared.');});
$('bCool').addEventListener('click',()=>{if(S.T<=72){addLog('Already at room temperature.');return;}S.T=70;S.meas={};addLog('Left on the bench to cool to 70 °F. Earlier readings cleared.');});
document.querySelectorAll('[data-m]').forEach(b=>b.addEventListener('click',()=>{const p=b.dataset.m;S.pos=p;const r=reading(p);S.meas[p]=r;S.v=r-2;addLog(`${p[0]} ${p.slice(1)}°: ${r.toFixed(4)}${S.T>100?' (shaft warm)':''}${!S.adj&&Math.abs(S.zero)>0?'':''}`);}));
$('bDec').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.decided)return;if(Object.keys(S.meas).length<6){addLog('Take all six readings first.');return;}S.decided=true;S.n++;
  const ok=d===S.cond;if(ok)S.score++;const notes=[];if(S.T>100)notes.push('the shaft was warm (+0.001 in)');if(!S.adj&&S.zero)notes.push(`the micrometer zero was off by ${S.zero>0?'+':''}${S.zero.toFixed(4)}`);
  addLog(`${ok?'✔':'✘'} The seat was ${{good:'good',under:'undersize',taper:'tapered',oval:'out of round',over:'oversize'}[S.cond]}.${notes.length?' Note: '+notes.join(' and ')+(ok?'; you got it anyway.':' and that changed your readings.'):' Readings were valid.'} Press New for another shaft.`);});
setMode();newOne();
function step(dt){S.t+=dt;S.spin+=(S.v-S.spin)*Math.min(1,dt*4);}
// ---------- chart ----------
function scale(x0,y0,v){let g='';const W=300,H=110;const sleeveY=y0+72;const px=v=>x0+20+v*W/0.6;// show 0.6 in window
  const base=Math.max(0,Math.min(0.4,Math.floor(v*10)/10-0.1));const P=u=>x0+20+(u-base)*W/0.6;
  g+=`<rect x="${x0}" y="${sleeveY-64}" width="${P(v)-x0}" height="94" fill="#E8EBEE" stroke="#8E99A4"/>`;
  g+=`<line x1="${x0}" y1="${sleeveY}" x2="${P(v)}" y2="${sleeveY}" stroke="#2A3036" stroke-width="1.4"/>`;
  for(let u=base;u<=v+1e-9;u+=0.025){const x=P(u);const maj=Math.abs(u*10-Math.round(u*10))<1e-6;g+=`<line x1="${x}" y1="${sleeveY}" x2="${x}" y2="${sleeveY+(maj?14:9)}" stroke="#2A3036" stroke-width="1.2"/>`;if(maj)g+=`<text x="${x}" y="${sleeveY+24}" text-anchor="middle" font-size="10" font-weight="700" fill="#2A3036">${Math.round(u*10)%10}</text>`;}
  // vernier on top of sleeve (vertical lines at different heights): draw as short horizontal lines near thimble edge
  const tx=P(v);const t=(v%0.025)/0.001;const f=t-Math.floor(t);
  if(S.vern||S.md==='shaft'){for(let n=0;n<=10;n++){const y=sleeveY-n*5.85;const k=Math.round(f+0.9*n);const al=Math.abs((f+0.9*n)-k)<0.05;g+=`<line x1="${tx-12}" y1="${y}" x2="${tx}" y2="${y}" stroke="${al?'#C9A227':'#2A3036'}" stroke-width="${al?2:0.9}"/>`;if(n<10&&n%2===0||n===10)g+=`<text x="${tx-16}" y="${y+3}" text-anchor="end" font-size="7.5" fill="#5B6670">${n%10}</text>`;}}
  // thimble
  g+=`<rect x="${tx}" y="${sleeveY-70}" width="74" height="112" rx="4" fill="#C8CDD2" stroke="#7E8893"/><path d="M${tx} ${sleeveY-70} v112" stroke="#5B6670" stroke-width="2"/>`;
  for(let k=Math.floor(t)-8;k<=Math.floor(t)+12;k++){const y=sleeveY-(k-t)*6*0.85*(1/0.9)*0.9/0.85*0.85;const yy=sleeveY-(k-t)*6.5;if(yy<sleeveY-68||yy>sleeveY+40)continue;const kk=((k%25)+25)%25;g+=`<line x1="${tx}" y1="${yy}" x2="${tx+(kk%5===0?16:10)}" y2="${yy}" stroke="#2A3036" stroke-width="1"/>`;if(kk%5===0)g+=`<text x="${tx+20}" y="${yy+3}" font-size="8" fill="#2A3036">${kk}</text>`;}
  return g;}
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  g+=`<text x="8" y="14" font-weight="700">${S.md==='read'?'Close-up: read this':'Close-up of the last reading'}</text>`;
  g+=scale(10,24,Math.max(0,Math.min(0.9999,S.spin)));
  g+=`<text x="10" y="162" font-size="8" opacity=".75">2–3 in micrometer: add 2.000. Sleeve numbers 0.100, lines 0.025, thimble 0.001${S.vern||S.md==='shaft'?', vernier 0.0001 (the gold line)':''}.</text>`;
  if(S.md==='shaft'){const tx=400;g+=`<text x="${tx}" y="14" font-weight="700">Readings (in)</text><text x="${tx+56}" y="30">0°</text><text x="${tx+110}" y="30">90°</text>`;
    ['A','B','C'].forEach((p,i)=>{const y=48+i*20;g+=`<text x="${tx}" y="${y}">${p}</text>`;['0','90'].forEach((a,j)=>{const r=S.meas[p+a];g+=`<text x="${tx+40+j*56}" y="${y}" fill="${r==null?'#8E99A4':r<LO||r>HI?'#C8362A':'#2F9E5B'}">${r==null?'—':r.toFixed(4)}</text>`;});});
    g+=`<text x="${tx}" y="118" font-size="8">Spec 2.1655 / 2.1660</text><text x="${tx}" y="130" font-size="8">Shaft ${S.T} °F · zero ${S.adj?'set':S.zeroChecked?'checked, not set':'not checked'}</text>`;}
  g+=`<text x="8" y="184" font-weight="700">Log</text>`;let yy=198;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-10).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const shaft=S.md==='shaft';const open=1.0+0.4*(S.spin%1);
  g+=polyS([[-8,-5,0],[12,-5,0],[12,6,0],[-8,6,0]],`fill="currentColor" opacity=".05"`);
  // standard in box
  g+=part(11,boxS(3,9,-3.6,-2.4,0,0.4,['#3A4048','#2A3036','#3A4048'])+polyS(xCyl(3.6,8.4,-3,0.6,0.3),`fill="#C9A227" ${ES}`)+polyS(xEnd(8.4,-3,0.6,0.3),`fill="#E2C25A" ${ES}`));
  // shaft along y
  g+=part(8,polyS(yCyl(0,2.4,1.1,-6,4),`fill="#A3ADB7" ${ES}`)+polyS(circ(0,2.4,1.1,20).map(p=>[p[0],4.02,p[2]]),`fill="#C8D0D7" stroke="#5B6670" stroke-width=".4"`));
  g+=part(9,['A','B','C'].map((l,i)=>{const y=-1.2+i*1.6;return `<path d="${path3([[1.12*Math.cos(0.6),y,2.4+1.1*Math.sin(0.6)],[1.12,y,2.4]])}" stroke="#E2C25A" stroke-width="1.6"/>`+tYp(1.4,y+0.1,3.6,l,0.9,'#9C7C17');}).join(''));
  g+=part(10,boxS(-4.6,-3.6,2,3,0,3.4,['#E08A2A','#B06A1A','#C97A22'])+tYp(-4.1,3.02,1.6,S.T+'°',0.8,'#FFFFFF')+`<path d="${path3([[-3.6,2.5,3],[-1,2,2.8]])}" stroke="#2A3036" stroke-width=".6"/>`);
  // micrometer around the shaft at position
  const py=shaft?(-1.2+({A:0,B:1,C:2}[S.pos[0]])*1.6):0;
  g+=part(1,`<path d="${path3([[-1.4,py,2.4],[-2.6,py,2.4],[-2.6,py,6.4],[3.6,py,6.4],[3.6,py,2.4]])}" fill="none" stroke="#C8D0D7" stroke-width="7" stroke-linejoin="round"/><path d="${path3([[-1.4,py,2.4],[-2.6,py,2.4],[-2.6,py,6.4],[3.6,py,6.4],[3.6,py,2.4]])}" fill="none" stroke="#7E8893" stroke-width="1"/>`+boxS(-2.4,1.2,py-0.25,py+0.25,5.4,6.2,['#2A3036','#2A3036','#3A4048']));
  g+=part(2,polyS(xCyl(-1.6,-1.1,py,2.4,0.32),`fill="#A3ADB7" ${ES}`));
  g+=part(3,polyS(xCyl(1.1,3.6,py,2.4,0.3),`fill="#E8E8E8" ${ES}`));
  g+=part(7,boxS(3.3,3.9,py+0.2,py+0.6,3,3.6,['#3A4048','#2A3036','#3A4048']));
  g+=part(4,polyS(xCyl(3.6,6.8,py,2.4,0.5),`fill="#DCE0E4" ${ES}`)+[0,1,2,3,4,5,6,7,8].map(i=>`<path d="${path3([[3.9+i*0.32,py+0.5,2.4],[3.9+i*0.32,py+0.5,2.4+(i%4===0?0.32:0.18)]])}" stroke="#2A3036" stroke-width=".5"/>`).join(''));
  g+=part(5,polyS(xCyl(6.6,8.8,py,2.4,0.68),`fill="#B9C1C9" ${ES}`)+[0,1,2,3,4,5].map(i=>{const a=(S.spin*40*Math.PI*2/25)+i*0.5;return `<path d="${path3([[6.6,py+0.68*Math.cos(a),2.4+0.68*Math.sin(a)],[7,py+0.68*Math.cos(a),2.4+0.68*Math.sin(a)]])}" stroke="#2A3036" stroke-width=".5"/>`;}).join(''));
  g+=part(6,polyS(xCyl(8.8,9.8,py,2.4,0.4),`fill="#8E99A4" ${ES}`)+polyS(xEnd(9.8,py,2.4,0.4),`fill="#6E7F90" ${ES}`));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){$('roR').textContent=S.md==='read'?'?':(S.meas[S.pos]!=null?S.meas[S.pos].toFixed(4):'—');$('roT').textContent=S.T+' °F';$('roZ').textContent=S.md==='read'?'—':S.adj?'set':S.zeroChecked?(S.zero>0?'+':'')+S.zero.toFixed(4):'?';$('roS').textContent=S.score+' / '+S.n;
  const n=[];if(S.md==='read')n.push('Read the close-up: sleeve number, sleeve lines, thimble, then the vernier line that lines up (gold). Type the full reading.');
  else n.push(S.decided?'Press New for another shaft.':!S.zeroChecked?'Start by checking the micrometer on the 2-inch standard.':S.T>100?'The shaft is warm. Consider letting it cool before trusting the readings.':Object.keys(S.meas).length<6?'Take all six readings: A, B, C at 0° and 90°.':'Compare the readings with 2.1655 / 2.1660 and decide.');
  setStatus(n,'ok');}
startLoop(step,draw,chart,ui,1);
select(5,false);
})();
