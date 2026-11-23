const G=2.9;
//@COMMON
initSvg(null);
CO={L:-66,R:66,top:-50,bot:34,gap:11};
const F1=1780/60,VP=6*F1,BPFO=3.08*F1,ZA=4;
const PT={MOB:{x:-10.4,r:3.0,pump:false,cpl:false},MIB:{x:-3.6,r:3.0,pump:false,cpl:true},PIB:{x:0.9,r:1.9,pump:true,cpl:true},POB:{x:5.1,r:1.9,pump:true,cpl:false}};
const FAULTS=['ok','unb','mis','loose','brg','cav'];
const S={pt:'PIB',dr:'H',fault:'unb',reads:[],cur:null,score:0,n:0,done:false,msg:'',rot:0,seed:1};
PARTS=[
{n:1,name:'Induction motor',c:'#3D6A99',a:()=>[-7,0,7],does:'Drives the pump at 1780 rpm (29.7 Hz).',fails:'Unbalance, bearing wear, electrical faults at 2× line frequency (120 Hz).',tip:'Electrical vibration disappears the instant power is cut; mechanical coasts down.',spec:'50 hp, 1780 rpm.'},
{n:2,name:'Motor bearings (MOB, MIB)',c:'#5A86B8',a:()=>[-3.6,0,7],does:'Outboard (fan end) and inboard (drive end) measurement points.',fails:'Bearing wear; misalignment shows axially at the inboard bearing.',tip:'Measure on the end bell over the bearing, not on the fan cover.',spec:'H, V and A at each.'},
{n:3,name:'Flexible coupling',c:'#E08A2A',a:()=>[-1.2,0,5.3],does:'Transmits torque and takes up small misalignment.',fails:'Misalignment shows as high 1x and 2x, strongest axially near the coupling.',tip:'Laser align to the shop tolerance (page 09).',spec:'—'},
{n:4,name:'Pump bearing frame (PIB, POB)',c:'#8E99A4',a:()=>[3,0,5.9],does:'Holds the pump bearings. PIB is the coupling end, POB the impeller end.',fails:'Bearing defects, looseness at the frame foot, oil problems.',tip:'The 6311 here: BPFO = 91.4 Hz.',spec:'6311 bearings.'},
{n:5,name:'Pump casing and impeller',c:'#A3ADB7',a:()=>[7.8,0,7.6],does:'Six-vane impeller: vane pass = 6 × 29.7 = 178 Hz.',fails:'Cavitation, recirculation, impeller unbalance from wear or buildup.',tip:'Check whether the vibration changes with flow.',spec:'6 vanes.'},
{n:6,name:'Baseplate and hold-down bolts',c:'#5B6670',a:()=>[-11,3.4,0.6],does:'Ties motor and pump together on a rigid, grouted base.',fails:'Loose bolts, cracked grout, soft foot: looseness harmonics.',tip:'Check foot bolts with the machine running using the phase or a stethoscope.',spec:'—'},
{n:7,name:'Accelerometer',c:'#F2C230',a:()=>{const p=sPos();return p;},does:'Measures vibration at the selected point and direction; the collector integrates it to velocity.',fails:'Loose magnet, measuring on paint or a guard.',tip:'Same spot, same direction, every time.',spec:'100 mV/g.'},
{n:8,name:'Data collector',c:'#2A3036',a:()=>[2.5,7,2.4],does:'Records spectra and waveforms on a route and uploads them for trending.',fails:'Wrong route point selected.',tip:'Check the point name before pressing collect.',spec:'Fmax 600 Hz, 1 Hz resolution here.'}
];
function sPos(){const p=PT[S.pt],ax=p.x+(S.pt==='MOB'?-0.4:0);return S.dr==='H'?[ax,p.r+0.35,ZA]:S.dr==='V'?[ax,0,ZA+p.r+0.35]:[S.pt==='MOB'?-11.75:S.pt==='MIB'?-3.0:S.pt==='PIB'?0.2:5.8,S.pt==='MOB'?0:1.2,ZA+(S.pt==='MOB'?0:1.0)];}
wireUI();legend();
let rnd=1;const R=()=>{rnd=(rnd*16807)%2147483647;return rnd/2147483647;};
function peaks(pt,dr){const p=PT[pt],rad=dr!=='A',k=[];const f=S.fault;let a1=rad?(dr==='H'?0.7:0.55):0.35;a1*=p.pump?1:0.8;
  const add=(fr,a)=>{if(a>0.005)k.push([fr,a]);};
  let e1=0,e2=0;
  if(f==='unb'){e1=rad?(dr==='H'?5.4:3.9):0.7;e1*=p.pump?1:0.45;}
  if(f==='mis'){if(!rad){e1=p.cpl?3.1:1.4;e2=p.cpl?4.0:1.7;}else{e1=p.cpl?1.6:0.8;e2=p.cpl?2.3:1.0;}}
  add(F1,Math.hypot(a1,e1));add(2*F1,0.18+e2);
  if(f==='loose'){const s=p.pump?(dr==='V'?1:dr==='H'?0.5:0.25):0.15;for(let h=2;h<=10;h++)add(h*F1,s*(2.4-h*0.18));[0.5,1.5,2.5,3.5].forEach(h=>add(h*F1,s*0.55));add(F1,s*2.6);}
  if(f==='brg'){const s=pt==='PIB'?(rad?1:0.4):pt==='POB'?0.4:0.08;[1.15,0.85,0.65,0.5,0.38].forEach((a,i)=>add((i+1)*BPFO,s*a));[1,2].forEach(i=>{add(i*BPFO-F1,s*0.25);add(i*BPFO+F1,s*0.25);});}
  add(VP,(p.pump?(rad?0.3:0.15):0.08)+(f==='cav'&&p.pump?1.4:0));
  return k;}
function floor(fr,pt){const p=PT[pt];let n=0.012;if(S.fault==='cav'&&p.pump&&fr>90)n+=0.085*(0.6+0.4*Math.sin(fr/37));if(S.fault==='brg'&&pt==='PIB'&&fr>380)n+=0.02;return n;}
function measure(){rnd=S.seed+S.pt.charCodeAt(1)*7+S.dr.charCodeAt(0)*13;const pk=peaks(S.pt,S.dr);const spec=[];let e=0;
  for(let fr=0;fr<=600;fr++){let a=floor(fr,S.pt)*(0.5+R());e+=a*a;for(const [fp,ap] of pk)a+=ap*Math.exp(-((fr-fp)**2)/(2*1.1*1.1));spec.push(a);}
  pk.forEach(([,a])=>e+=a*a);const ov=Math.sqrt(e);
  const wave=[];for(let i=0;i<400;i++){const t=i/400*0.2;let v=0;for(const [fp,ap] of pk)v+=ap*1.414*Math.sin(2*Math.PI*fp*t+fp);
    if(S.fault==='brg'&&PT[S.pt].pump){const s=S.pt==='PIB'?1:0.4,tt=t%(1/BPFO);v+=s*6*Math.exp(-tt*350)*Math.sin(2*Math.PI*700*tt);}
    if(S.fault==='cav'&&PT[S.pt].pump)v+=(R()-0.5)*3.2;else v+=(R()-0.5)*0.15;
    if(S.fault==='loose'&&PT[S.pt].pump&&S.dr==='V')v=Math.max(v,-2.2);wave.push(v);}
  S.cur={pt:S.pt,dr:S.dr,ov,spec,wave};const i=S.reads.findIndex(r=>r.pt===S.pt&&r.dr===S.dr);const rec={pt:S.pt,dr:S.dr,ov};if(i>=0)S.reads[i]=rec;else S.reads.push(rec);}
const zone=v=>v<=1.4?'A':v<=2.8?'B':v<=4.5?'C':'D';
const ZC={A:'#2F9E5B',B:'#8DB33A',C:'#E0A100',D:'#C8362A'};
const DX={ok:['No significant fault','Everything is low: a small 1x and vane pass, all in zone A. Record it as the baseline and keep the route interval.'],
  unb:['Unbalance','High 1x radially, horizontal higher than vertical, low axial, almost nothing else: classic unbalance, worst at the pump. Clean or balance the impeller; check for wear or buildup.'],
  mis:['Misalignment','High 1x and 2x, strongest axially at the coupling-end bearings (MIB and PIB). Laser-align the pump and motor (page 09) and check for soft foot first.'],
  loose:['Mechanical looseness','A string of harmonics of 1x with half-order peaks between, strongest vertically at the pump, and a clipped waveform. Check the pump frame foot bolts, soft foot and grout.'],
  brg:['Rolling bearing defect (outer race)','Non-synchronous peaks at 91.4 Hz (BPFO) and harmonics with running-speed sidebands at PIB, impacts in the waveform, but the overall is still only zone B. Plan the bearing change (page 55) before it gets worse.'],
  cav:['Cavitation','A raised, noisy floor across the spectrum at the pump, high vane pass and a random waveform. Check suction pressure, NPSH available and strainers (pages 01 and 27).']};
function newMachine(){let f;do{f=FAULTS[Math.floor(Math.random()*FAULTS.length)];}while(f===S.fault&&Math.random()<0.7);S.fault=f;S.seed=Math.floor(Math.random()*1e6)+1;S.reads=[];S.cur=null;S.done=false;S.msg='';$('dg').value='';coDue=true;}
window.__vb=f=>{S.fault=f;S.reads=[];S.cur=null;S.done=false;};
seg('data-pt',v=>{S.pt=v;coDue=true;});seg('data-dr',v=>{S.dr=v;coDue=true;});
$('bMeas').addEventListener('click',()=>{measure();});
$('bNew').addEventListener('click',newMachine);
$('bDx').addEventListener('click',()=>{const v=$('dg').value;if(!v||S.done)return;if(S.reads.length<3){S.msg='Take at least three readings first, including the pump bearings in more than one direction.';return;}
  S.n++;S.done=true;if(v===S.fault){S.score++;S.msg='✔ '+DX[S.fault][0]+'. '+DX[S.fault][1];}else S.msg='✘ It was '+DX[S.fault][0].toLowerCase()+', not '+DX[v][0].toLowerCase()+'. '+DX[S.fault][1];});
function step(dt){S.rot+=dt*F1*0.05;}
// ---------- drawing ----------
const BL=['#5A86B8','#2A4D73','#3D6A99'];
function draw(){let g='';
  g+=polyS([[-13,-5,0],[13,-5,0],[13,9,0],[-13,9,0]],`fill="currentColor" opacity=".05"`);
  g+=part(6,boxS(-12.4,11.6,-3.4,3.4,0,0.7,['#7E8893','#4A5058','#5B6670'])+[-11.4,-4,1.6,9].map(x=>polyS(zCyl(x,3.0,0.28,0.7,1.1),`fill="#3A4048" ${ES}`)).join(''));
  // motor
  let m=boxS(-11,-4,-2.6,2.6,0.7,1.4,['#4A5058','#3A4048','#4A5058'])+polyS(xCyl(-11.8,-11,0,ZA,2.6),`fill="#2A4D73" ${ES}`)+polyS(xEnd(-11,0,ZA,2.6),`fill="#3D6A99" ${ES}`)+polyS(xCyl(-11,-3.2,0,ZA,3),`fill="#3D6A99" ${ES}`);
  for(let k=0;k<7;k++){const a=(200+k*22)*D;m+=`<path d="${path3([[-10.8,3*Math.cos(a),ZA+3*Math.sin(a)],[-3.4,3*Math.cos(a),ZA+3*Math.sin(a)]])}" stroke="#2A4D73" stroke-width=".5"/>`;}
  m+=polyS(xEnd(-3.2,0,ZA,3),`fill="#5A86B8" ${ES}`)+boxS(-8,-5.6,-1.2,1.2,ZA+2.8,ZA+4.2,BL);
  g+=part(1,m);
  g+=part(2,polyS(xEnd(-3.19,0,ZA,1.1),`fill="#7FA6D0" ${ES}`)+tYp(-10.4,3.05,ZA-1.4,'MOB',0.75,'#FFFFFF')+tYp(-4.6,3.05,ZA-1.4,'MIB',0.75,'#FFFFFF'));
  g+=polyS(xCyl(-3.2,-2,0,ZA,0.5),`fill="#C8D0D7" ${ES}`);
  let c=polyS(xCyl(-2,-0.4,0,ZA,1.3),`fill="#E08A2A" ${ES}`)+polyS(xEnd(-0.4,0,ZA,1.3),`fill="#F0A64E" ${ES}`);
  for(let k=0;k<4;k++){const a=S.rot*2*Math.PI+k*Math.PI/2;c+=`<path d="${path3([[-2,1.3*Math.cos(a),ZA+1.3*Math.sin(a)],[-0.4,1.3*Math.cos(a),ZA+1.3*Math.sin(a)]])}" stroke="#8A4A10" stroke-width=".6" opacity="${Math.sin(a)>-0.3?1:0}"/>`;}
  g+=part(3,c);
  let pb=boxS(1.2,4.8,-1.1,1.1,0.7,ZA-1.4,['#8E99A4','#5B6670','#6E7F90'])+polyS(xCyl(-0.4,6,0,ZA,1.6),`fill="#8E99A4" ${ES}`)+polyS(xCyl(0.4,1.4,0,ZA,1.9),`fill="#A3ADB7" ${ES}`)+polyS(xEnd(1.4,0,ZA,1.9),`fill="#B9C1C9" ${ES}`)+polyS(xCyl(4.6,5.6,0,ZA,1.9),`fill="#A3ADB7" ${ES}`)+polyS(xEnd(5.6,0,ZA,1.9),`fill="#B9C1C9" ${ES}`)
    +polyS(zCyl(3,0,0.35,ZA+1.5,ZA+2.2),`fill="#E8E8E8" ${ES}`)+tYp(0.9,1.95,ZA-0.6,'PIB',0.7,'#FFFFFF')+tYp(5.1,1.95,ZA-0.6,'POB',0.7,'#FFFFFF');
  g+=part(4,pb);
  let cs=boxS(6.6,9,-1.6,1.6,0.7,1.2,['#7E8893','#4A5058','#5B6670'])+polyS(xCyl(6,9.4,0,ZA,3.4),`fill="#A3ADB7" ${ES}`)+polyS(xEnd(9.4,0,ZA,3.4),`fill="#C8D0D7" ${ES}`)+polyS(xCyl(9.4,10.9,0,ZA,1.3),`fill="#A3ADB7" ${ES}`)+polyS(xCyl(10.9,11.4,0,ZA,2),`fill="#8E99A4" ${ES}`)+polyS(xEnd(11.4,0,ZA,2),`fill="#B9C1C9" ${ES}`)+polyS(xEnd(11.41,0,ZA,1.3),`fill="#2A3036"`)
    +polyS(zCyl(7.7,0,1.2,ZA+3,ZA+5.6),`fill="#A3ADB7" ${ES}`)+polyS(zCyl(7.7,0,1.8,ZA+5.6,ZA+6.1),`fill="#8E99A4" ${ES}`)+polyS(zEnd(7.7,0,ZA+6.1,1.8),`fill="#B9C1C9" ${ES}`)+polyS(zEnd(7.7,0,ZA+6.11,1.2),`fill="#2A3036"`);
  g+=part(5,cs);
  // sensor
  const p=sPos();let s='';const Y=['#F2C230','#B08D1C','#C9A227'];
  if(S.dr==='H')s=polyS(yCyl(p[0],p[2],0.38,p[1]-0.3,p[1]+0.8),`fill="#E2C25A" ${ES}`)+polyS(circ(p[0],p[2],0.38,14).map(q=>[q[0],p[1]+0.8,q[2]]),`fill="#F2C230" ${ES}`);
  else if(S.dr==='V')s=polyS(zCyl(p[0],p[1],0.38,p[2]-0.3,p[2]+0.8),`fill="#E2C25A" ${ES}`)+polyS(zEnd(p[0],p[1],p[2]+0.8,0.38),`fill="#F2C230" ${ES}`);
  else{const dir=S.pt==='MOB'?-1:1;const a=p[0],b=p[0]+dir*1.1;s=polyS(xCyl(Math.min(a,b),Math.max(a,b),p[1],p[2],0.38),`fill="#E2C25A" ${ES}`)+polyS(xEnd(Math.max(a,b),p[1],p[2],0.38),`fill="#F2C230" ${ES}`);}
  s+=`<path d="${path3([p,[p[0]+1,p[1]+2,p[2]+0.6],[2.5,6.2,2.2]])}" fill="none" stroke="#2A3036" stroke-width=".7"/>`;
  const col=boxS(1,4,6,8,0,2.2,['#3A4048','#2A3036','#3A4048'])+polyS([[1.4,8.02,0.5],[3.6,8.02,0.5],[3.6,8.02,1.8],[1.4,8.02,1.8]],`fill="#C9E4C4" ${ES}`)+tYp(2.5,8.02,0.95,S.cur?S.cur.ov.toFixed(1):'--',0.8,'#1A2A1A');
  g+=part(8,col)+part(7,s);
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const nar=$('chart').clientWidth<520,W=nar?300:560;$('chart').setAttribute('viewBox',nar?'0 0 300 470':'0 0 560 330');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="10" fill="currentColor">`;const c=S.cur;
  const x0=34,x1=W-10,y0=24,y1=nar?160:170,X=f=>x0+f/600*(x1-x0);const mx=c?Math.max(1,...c.spec)*1.1:2,Y=v=>y1-v/mx*(y1-y0);
  g+=`<text x="${x0}" y="14" font-weight="700">Spectrum ${c?c.pt+' '+c.dr:''} (mm/s RMS)</text><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="currentColor" opacity=".04"/>`;
  [[F1,'1x','#E08A2A'],[2*F1,'2x','#E08A2A'],[BPFO,'BPFO','#B4235A'],[2*BPFO,'2B','#B4235A'],[VP,'VP','#2F9E5B']].forEach(([f,l,cl])=>g+=`<line x1="${X(f).toFixed(1)}" y1="${y0}" x2="${X(f).toFixed(1)}" y2="${y1}" stroke="${cl}" stroke-width=".8" stroke-dasharray="2 3"/><text x="${X(f).toFixed(1)}" y="${y0+8+(l==='2x'||l==='2B'?9:0)}" text-anchor="middle" font-size="7.5" fill="${cl}">${l}</text>`);
  [0,100,200,300,400,500,600].forEach(f=>g+=`<text x="${X(f)}" y="${y1+11}" text-anchor="middle" font-size="8" opacity=".6">${f}</text>`);
  g+=`<text x="${x1}" y="${y1+22}" text-anchor="end" font-size="8" opacity=".6">Hz</text>`;
  if(c){g+=`<path d="${c.spec.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)).join('')}" fill="none" stroke="#3E86C9" stroke-width="1.2"/><text x="${x0-4}" y="${y0+4}" text-anchor="end" font-size="8" opacity=".6">${(mx).toFixed(1)}</text>`;}
  else g+=`<text x="${(x0+x1)/2}" y="${(y0+y1)/2}" text-anchor="middle" opacity=".5">Choose a point and direction, then Measure</text>`;
  const w0=y1+40,w1=w0+64,wm=(w0+w1)/2;g+=`<text x="${x0}" y="${w0-6}" font-weight="700">Waveform (0.2 s)</text><rect x="${x0}" y="${w0}" width="${x1-x0}" height="${w1-w0}" fill="currentColor" opacity=".04"/>`;
  if(c){const wm_=Math.max(1,...c.wave.map(Math.abs));g+=`<path d="${c.wave.map((v,i)=>(i?'L':'M')+(x0+i/399*(x1-x0)).toFixed(1)+','+(wm-v/wm_*(w1-w0)/2*0.95).toFixed(1)).join('')}" fill="none" stroke="#5A86B8" stroke-width=".8"/>`;}
  const t0=w1+22;g+=`<text x="${x0}" y="${t0}" font-weight="700">Readings (overall mm/s RMS)</text>`;
  const cols=nar?2:4,cw=(x1-x0)/cols;S.reads.forEach((r,i)=>{const cx=x0+(i%cols)*cw,cy=t0+16+Math.floor(i/cols)*18;const z=zone(r.ov);g+=`<rect x="${cx}" y="${cy-11}" width="${cw-6}" height="15" rx="3" fill="${ZC[z]}" opacity=".2"/><text x="${cx+4}" y="${cy}">${r.pt} ${r.dr}</text><text x="${cx+cw-10}" y="${cy}" text-anchor="end">${r.ov.toFixed(2)} ${z}</text>`;});
  $('chart').innerHTML=g+'</g>';}
function ui(){$('roPt').textContent=S.pt+' '+S.dr;$('roO').textContent=S.cur?S.cur.ov.toFixed(2)+' mm/s':'—';const z=S.cur?zone(S.cur.ov):null;$('roZ').textContent=z||'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✘'||S.msg.startsWith('Take')?'warn':'ok';}else if(!S.reads.length)n.push('Walk the route: measure each bearing in H, V and A. The pump bearings and the coupling-end axials tell you the most.');
  else n.push(`${S.reads.length} reading${S.reads.length>1?'s':''} taken. Compare directions and points, read the peaks against the markers, then submit a diagnosis.`);
  if(S.done)n.push('Press Next machine.');setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
newMachine();
select(7,false);
})();
