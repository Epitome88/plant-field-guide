const G=4.2;
//@COMMON
initSvg(null);
CO={L:-62,R:62,top:-40,bot:26,gap:10};
const PR={
smaw:{name:'Stick (SMAW) E7018 1/8 in',gas:false,slag:true,wire:false,pc:0.045,s:[['I','Amperage','A',80,190,135,[115,150]],['arc','Arc length','in',0.04,0.22,0.1,[0.06,0.13]],['ts','Travel speed','in/min',2.5,14,5.5,[4.5,7]],['wa','Work angle','°',20,70,45,[38,52]],['ta','Travel angle (+ drag)','°',-20,40,10,[5,20]]]},
sc:{name:'MIG short-circuit, 0.035 in ER70S-6, 75/25',gas:true,slag:false,wire:0.000962,eff:0.95,pc:0.034,s:[['wfs','Wire feed speed','in/min',150,480,300,[260,420]],['V','Voltage','V',15,24,19,[18,21]],['ts','Travel speed','in/min',5,22,11,[8,13]],['wa','Work angle','°',20,70,45,[38,52]],['ta','Travel angle (+ push)','°',-20,40,10,[5,15]],['ct','Tip-to-work','in',0.2,1.0,0.45,[0.3,0.55]],['gas','Gas flow','cfh',5,60,30,[25,40]]]},
spray:{name:'MIG spray, 0.045 in ER70S-6, 90/10',gas:true,slag:false,wire:0.00159,eff:0.95,pc:0.06,s:[['wfs','Wire feed speed','in/min',220,600,400,[330,480]],['V','Voltage','V',22,34,28,[26.5,30]],['ts','Travel speed','in/min',8,28,15,[12,19]],['wa','Work angle','°',20,70,45,[38,52]],['ta','Travel angle (+ push)','°',-20,40,10,[5,15]],['ct','Tip-to-work','in',0.4,1.2,0.75,[0.6,0.85]],['gas','Gas flow','cfh',5,70,40,[35,50]]]},
fcaw:{name:'Flux-core E71T-1C, 0.045 in, CO₂',gas:true,slag:true,wire:0.00159,eff:0.85,pc:0.05,s:[['wfs','Wire feed speed','in/min',180,520,350,[300,450]],['V','Voltage','V',20,32,25,[24,27]],['ts','Travel speed','in/min',6,22,13,[10,16]],['wa','Work angle','°',20,70,45,[38,52]],['ta','Travel angle (+ drag)','°',-20,40,10,[5,20]],['ct','Tip-to-work','in',0.4,1.3,0.85,[0.7,1.0]],['gas','Gas flow','cfh',5,70,40,[35,45]]]},
gtaw:{name:'TIG, DCEN, 3/32 in tungsten, argon',gas:true,slag:false,wire:false,pc:0.04,s:[['I','Amperage','A',60,220,150,[130,175]],['arc','Arc length','in',0.04,0.25,0.1,[0.06,0.14]],['ts','Travel speed','in/min',1,10,3,[2,4.5]],['wa','Work angle','°',20,70,45,[38,52]],['ta','Torch angle (+ push)','°',-20,40,15,[10,25]],['gas','Gas flow','cfh',5,40,20,[15,25]]]}};
const S={pr:'sc',v:{},xt:-9,run:false,done:false,res:null,job:null,score:0,n:0,ph:0,wind:false,oven:true};
const JOBS=[{leg:0.25,txt:'1/4 in fillet, 2F, shop, clean plate'},{leg:0.3125,txt:'5/16 in fillet, 2F, shop, clean plate'},{leg:0.3125,txt:'5/16 in fillet, 2F, outdoors on a pipe rack: 10 mph breeze',wind:true},{leg:0.25,txt:'1/4 in fillet, 2F, stick rods left out on the bench overnight',wet:true},{leg:0.25,txt:'1/4 in fillet, 2F, outdoors in a breeze',wind:true}];
PARTS=[
{n:1,name:'Base plate (flange)',c:'#8E99A4',a:()=>[-6,4,1.2],does:'3/8 in A36 plate: one leg of the T-joint.',fails:'Mill scale, rust, paint and oil cause porosity.',tip:'Grind to bright metal along the joint.',spec:'3/8 in A36.'},
{n:2,name:'Stem plate (web)',c:'#A3ADB7',a:()=>[-6,0.6,4],does:'The other leg. Its edge sits tight on the base.',fails:'A gap at the root needs a bigger fillet to make up for it.',tip:'Fit tight; tack every few inches.',spec:'3/8 in A36.'},
{n:3,name:'Weld bead',c:'#C9CED4',a:()=>[Math.max(-8,S.xt-3),1.3,1.6],does:'Filler and base metal fused together, solidified in ripples.',fails:'Undercut, overlap, porosity, lack of fusion, wrong size.',tip:'Read the ripples: even, slightly pointed ripples mean a steady hand.',spec:()=>S.job?`Required: ${frac(S.job.leg)} in legs.`:'—'},
{n:4,name:'Weld pool and arc',c:'#F2C230',a:()=>[S.xt,1.1,1.8],does:'The molten metal under the arc. It must wet into both plates.',fails:'Too cold: sits on top (lack of fusion). Too hot: undercuts the toes.',tip:'Watch the leading edge of the pool, not the arc.',spec:'—'},
{n:5,name:()=>({smaw:'Electrode holder and rod',gtaw:'TIG torch, tungsten and filler rod'})[S.pr]||'Gun: contact tip, nozzle and wire',c:'#5B6670',a:()=>torchTip(4),does:()=>S.pr==='smaw'?'The coated electrode melts to make the weld; the coating makes gas and slag.':S.pr==='gtaw'?'A non-melting tungsten makes the arc; filler is added by hand.':'Wire feeds through the contact tip, which carries the current.',fails:'Worn tips, spatter-filled nozzles, wrong stickout.',tip:'Keep the nozzle clean and the stickout steady.',spec:()=>PR[S.pr].name},
{n:6,name:()=>PR[S.pr].gas?'Shielding gas':'Flux gas shield',c:'#8FB7DA',a:()=>torchTip(1.4),does:'Keeps oxygen and nitrogen in the air away from the molten metal.',fails:'Wind, low or turbulent flow, long stickout: porosity.',tip:'Screens outdoors; FCAW-S or stick handle wind better.',spec:()=>PR[S.pr].gas?'25–50 cfh (wire), 15–25 (TIG).':'From the flux coating.'},
{n:7,name:'Slag',c:'#5A4A3A',a:()=>[Math.max(-8,S.xt-5),1.5,1.9],does:'Flux residue that protects and shapes the cooling bead (stick, flux-core).',fails:'Left between passes it becomes an inclusion.',tip:'Chip and wire-brush before the next pass.',spec:'—'},
{n:8,name:'Heat-affected zone',c:'#B9A88A',a:()=>[-2,3,1.21],does:'Base metal heated enough to change its structure, but not melted.',fails:'Too fast cooling on thick plate makes it hard and crack-prone.',tip:'Heat input and preheat control it (page 68).',spec:'—'},
{n:9,name:'Work clamp and power source',c:'#3D6A99',a:()=>[8,-4,2.4],does:'Completes the circuit. DCEP for stick, MIG and flux-core; DCEN for TIG on steel.',fails:'Loose or far-away clamps cause arc wander and heating in the wrong places.',tip:'Clamp on clean metal close to the joint.',spec:'—'}
];
const frac=v=>{const s=Math.round(v*16);return s%2?s+'/16':s%4?(s/2)+'/8':s%8?(s/4)+'/4':(s/8)+'/2';};
PARTS.forEach(p=>{const f=p.a;p.a=()=>{const v=f(),c=Math.cos(-35*D),s_=Math.sin(-35*D);return [v[0]*c-v[1]*s_,v[0]*s_+v[1]*c,v[2]];};});
wireUI();legend();
function sliders(){const p=PR[S.pr];$('sliders').innerHTML=p.s.map(([k,l,u,lo,hi,d])=>`<label style="display:grid;grid-template-columns:minmax(5.5em,9.5em) minmax(0,1fr) 5.3em;gap:6px;align-items:center;width:100%">${l}<input type="range" style="min-width:0;width:100%" min="${lo}" max="${hi}" step="${(hi-lo)/100}" value="${S.v[k]??d}" data-k="${k}"><b id="v_${k}"></b></label>`).join('')+`<label><input type="checkbox" id="cWind" ${S.wind?'checked':''}> Windscreen up</label>${S.pr==='smaw'?`<label><input type="checkbox" id="cOven" ${S.oven?'checked':''}> Rods from the holding oven</label>`:''}`;
  $('sliders').querySelectorAll('input[type=range]').forEach(r=>{S.v[r.dataset.k]=+r.value;r.addEventListener('input',()=>{S.v[r.dataset.k]=+r.value;lbl();});});lbl();
  $('cWind').addEventListener('change',e=>S.wind=e.target.checked);if($('cOven'))$('cOven').addEventListener('change',e=>S.oven=e.target.checked);}
function lbl(){PR[S.pr].s.forEach(([k,,u])=>{const v=S.v[k];$('v_'+k).textContent=(k==='arc'||k==='ct'?v.toFixed(2):Math.round(v*10)/10)+' '+u;});}
seg('data-pr',v=>{S.pr=v;S.v={};S.done=false;S.res=null;S.xt=-9;sliders();coDue=true;});
function amps(){const p=PR[S.pr],v=S.v;if(!p.wire)return v.I;const k=S.pr==='sc'?0.42:S.pr==='spray'?0.5:0.5,b=S.pr==='sc'?20:S.pr==='spray'?50:55;return (k*v.wfs+b)*(1-0.25*(v.ct-p.s.find(x=>x[0]==='ct')[5]));}
function volts(){const v=S.v;if(S.pr==='smaw')return 20+v.arc*40;if(S.pr==='gtaw')return 10+v.arc*30;return v.V;}
function compute(){const p=PR[S.pr],v=S.v,j=S.job,I=amps(),V=volts(),ts=v.ts,HI=V*I*60/ts/1000;
  let vol;if(p.wire)vol=v.wfs*p.wire*p.eff/ts;else if(S.pr==='smaw')vol=(0.021*I)/0.283/(ts*60);else vol=(0.0035*I)/0.283/(ts*60);
  const leg=Math.sqrt(2*vol);const pen=p.pc*Math.pow(I/100,1.4)*Math.pow(10/ts,0.3)*(S.pr==='sc'?1:1);
  const W=k=>{const d=p.s.find(x=>x[0]===k);return d?d[6]:null;};const out=(k,f=0)=>{const w=W(k);return w&&(S.v[k]<w[0]-f||S.v[k]>w[1]+f);};
  const D=[];const hiV=S.pr==='smaw'||S.pr==='gtaw'?v.arc>W('arc')[1]+0.02:v.V>W('V')[1]+0.8,loV=S.pr==='smaw'||S.pr==='gtaw'?v.arc<W('arc')[0]-0.01:v.V<W('V')[0]-0.8;
  if(hiV||ts>W('ts')[1]*1.2||v.wa<W('wa')[0]-6)D.push(['undercut','Undercut at the '+(v.wa<W('wa')[0]-6?'top (stem) toe: work angle too flat onto the base':'toes: '+(hiV?'voltage / arc length too high':'travel too fast'))]);
  if(ts<W('ts')[0]*0.8||loV)D.push(['overlap','Overlap / excess convexity: '+(loV?'voltage too low, the bead piles up':'travel too slow, metal rolls over the toe')]);
  const ta=v.ta;const angBad=ta>W('ta')[1]+10||ta<W('ta')[0]-15;
  if(pen<0.045||ts>W('ts')[1]*1.35||(S.pr==='sc'&&HI<16)||angBad)D.push(['lof','Lack of fusion: '+(S.pr==='sc'&&HI<16?'short-circuit transfer is too cold for 3/8 in plate at this heat input (cold lap)':angBad?'travel angle too steep, the arc rides on the pool':'not enough current for the travel speed')]);
  let por=null;if(p.gas){if(v.gas<W('gas')[0]-5)por='too little gas';else if(v.gas>W('gas')[1]+10)por='gas flow so high it\'s turbulent and pulls in air';else if(S.job.wind&&!S.wind)por='the breeze blew the gas away';else if(v.ct!=null&&v.ct>W('ct')[1]+0.2)por='stickout too long for the gas to cover';else if(angBad)por='steep torch angle draws air in';}
  if(S.pr==='smaw'){if(S.job.wet&&!S.oven)por='wet low-hydrogen rods (moisture also adds hydrogen: crack risk)';else if(v.arc>W('arc')[1]+0.04)por='long arc lets air into the arc';}
  if(por)D.push(['por','Porosity: '+por]);
  if(leg<j.leg-1/32)D.push(['under',`Undersized: ${frac(Math.max(1/16,Math.round(leg*16)/16))} in legs for a ${frac(j.leg)} in fillet. ${S.pr==='smaw'?'Slow down, or plan a second pass':'Slow down or add wire'}`]);
  if(leg>j.leg+1/8)D.push(['over',`Oversized: ${frac(Math.round(leg*16)/16)} in legs. More metal, heat and distortion than needed`]);
  if(S.pr==='gtaw'&&leg<j.leg-1/32)D[D.length-1][1]+='. TIG is too slow to fill a fillet this size; use it for roots and thin work';
  if(S.pr==='spray'&&false){}
  return {I,V,ts,HI,leg,pen,D,ok:!D.length};}
function newJob(){S.job=JOBS[Math.floor(Math.random()*JOBS.length)];S.done=false;S.res=null;S.xt=-9;S.wind=false;S.oven=!S.job.wet;sliders();$('job').textContent='Job: '+S.job.txt;}
window.__wj=(i,pr,vals)=>{S.job=JOBS[i];if(pr){S.pr=pr;document.querySelectorAll('[data-pr]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.pr===pr));}S.v={};sliders();if(vals)Object.assign(S.v,vals);S.done=false;S.res=null;};
$('bRun').addEventListener('click',()=>{S.run=true;S.done=false;S.res=null;S.xt=-9;});
$('bNew').addEventListener('click',newJob);
function step(dt){S.ph+=dt;if(S.run){S.xt+=dt*4.5;coDue=true;if(S.xt>=8){S.xt=8;S.run=false;S.done=true;S.res=compute();S.n++;if(S.res.ok)S.score++;}}}
// ---------- drawing ----------
const SC=3.2,T=0.375*SC,YB=T/2;
function torchDir(){const wa=S.v.wa*D,ta=S.v.ta*D;const dy=Math.cos(wa),dz=Math.sin(wa);const sgn=(S.pr==='smaw'||S.pr==='fcaw')?-1:1;return [Math.sin(ta)*sgn*(-1),dy*Math.cos(ta),dz*Math.cos(ta)];}
function torchTip(d){const dir=torchDir();return [S.xt+dir[0]*d,YB+0.2+dir[1]*d,T+0.2+dir[2]*d];}
const RC=Math.cos(-35*D),RS=Math.sin(-35*D);const sw=p=>[p[0]*RC-p[1]*RS,p[0]*RS+p[1]*RC,p[2]];const pS=(pts,at)=>polyS(pts.map(sw).map(q=>q.map(v=>v)),at);const bS=(x0,x1,y0,y1,z0,z1,c)=>pS([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],`fill="${c[0]}" ${ES}`)+pS([[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[x1,y0,z0]],`fill="${c[1]}" ${ES}`)+pS([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],`fill="${c[2]}" ${ES}`);const pp=(pts,c,w)=>pipe(pts.map(sw),c,w);const p3=pts=>path3(pts.map(sw));
function bead(x0,x1,leg,conv,col){const L=leg*SC;const pts=[[x0,YB+L,T],[x1,YB+L,T],[x1,YB+L*0.5+conv,T+L*0.5+conv],[x1,YB,T+L],[x0,YB,T+L],[x0,YB+L*0.5+conv,T+L*0.5+conv]];return pS(pts,`fill="${col}" ${ES}`);}
function draw(){let g='';const r=S.res,leg=r?r.leg:(S.job?S.job.leg:0.3);
  g+=part(9,bS(6,10,-7,-4,0,3,['#5A86B8','#2A4D73','#3D6A99'])+`<path d="${p3([[8,-4,1.5],[9,-3,0.3],[9,-1.4,0.6]])}" fill="none" stroke="#2A3036" stroke-width="1"/>`+bS(8.4,9.6,-1.6,-1,0.4,1.4,['#C8362A','#8B2219','#A82A20']));
  g+=part(1,bS(-10,10,-3,6,0,T,['#A3ADB7','#7E8893','#8E99A4']));
  // HAZ tint
  const xd=S.done?8:S.xt;if(xd>-9){const hw=Math.min(3,0.6+(r?r.HI:20)/18);g+=part(8,pS([[-9,YB,T+0.01],[xd,YB,T+0.01],[xd,YB+hw,T+0.01],[-9,YB+hw,T+0.01]],`fill="#B9A88A" opacity=".55"`)+pS([[-9,YB+0.01,T],[xd,YB+0.01,T],[xd,YB+0.01,T+hw],[-9,YB+0.01,T+hw]],`fill="#B9A88A" opacity=".55"`));}
  else g+=part(8,'');
  g+=part(2,bS(-10,10,-YB,YB,T,T+4.5,['#C8D0D7','#8E99A4','#A3ADB7']));
  // bead
  let bd='';if(xd>-9){const conv=r&&r.D.some(d=>d[0]==='overlap')?0.35:0.08;bd+=bead(-9,xd,leg,conv,'#C9CED4');for(let x=-8.6;x<xd;x+=0.45){const L=leg*SC;bd+=`<path d="${p3([[x,YB+L*0.95,T+0.02],[x+0.18,YB+L*0.5+conv,T+L*0.5+conv],[x,YB+0.02,T+L*0.95]])}" fill="none" stroke="#8E99A4" stroke-width=".4"/>`;}
    if(r&&r.D.some(d=>d[0]==='por'))for(let k=0;k<12;k++){const x=-8+k*1.35;bd+=pS(circ(0,0,0.12,8).map(p=>[x+p[0],YB+leg*SC*0.45+p[2]*0.7,T+leg*SC*0.45+p[2]*0.7]),`fill="#2A3036"`);}
    if(r&&r.D.some(d=>d[0]==='undercut'))bd+=`<path d="${p3([[-9,YB+0.01,T+leg*SC+0.12],[8,YB+0.01,T+leg*SC+0.12]])}" stroke="#C8362A" stroke-width="1"/>`;}
  g+=part(3,bd);
  g+=part(7,PR[S.pr].slag&&xd>-8?pS([[-9,YB+leg*SC*0.9,T+0.05],[Math.max(-9,xd-1.4),YB+leg*SC*0.9,T+0.05],[Math.max(-9,xd-1.4),YB+0.05,T+leg*SC*0.9],[-9,YB+0.05,T+leg*SC*0.9]],`fill="#5A4A3A" opacity=".85"`):'');
  // pool + arc
  const pl=leg*SC;g+=part(4,S.run?pS(arc(a=>[S.xt+0.7*Math.cos(a),YB+pl*0.45+0.35*Math.sin(a),T+pl*0.45+0.35*Math.sin(a)],0,360,16),`fill="#F2C230" stroke="#E08A2A" stroke-width=".5"`)+pS(circ(0,0,0.9,12).map(p=>{const t=torchTip(0.3);return [t[0]+p[0]*0.5,t[1]+p[2]*0.3,t[2]+p[2]*0.3];}),`fill="#FFF6C8" opacity="${0.6+0.3*Math.sin(S.ph*40)}"`):'');
  // torch
  const dir=torchDir(),tp=torchTip(0.35),A=d=>[tp[0]+dir[0]*d,tp[1]+dir[1]*d,tp[2]+dir[2]*d];let t='';
  if(S.pr==='smaw'){t+=pp([A(0),A(4.5)],'#6E5A40',3.6)+pp([A(4.5),A(7.5)],'#2A3036',8)+pp([A(7.5),A(11)],'#C8362A',5);}
  else if(S.pr==='gtaw'){t+=pp([A(0),A(0.8)],'#B9C1C9',1)+pp([A(0.8),A(2.2)],'#E8D8C0',7)+pp([A(2.2),A(5.5)],'#2A3036',6.5)+pp([A(5.5),A(9)],'#3A4048',5)+pp([[S.xt+2.4,YB+2.2,T+2],[S.xt+0.6,YB+0.8,T+0.8]],'#C8D0D7',0.9);}
  else{t+=pp([A(0),A(0.6)],'#C8D0D7',0.7)+pp([A(0.6),A(1.2)],'#C9A227',3)+pp([A(1.2),A(3.2)],'#8E99A4',7.5)+pp([A(3.2),A(7)],'#3A4048',6)+pp([A(7),A(9),[A(9)[0]-1,A(9)[1]+1.5,A(9)[2]+2.5]],'#2A3036',3.6);}
  g+=part(5,t);
  g+=part(6,S.run?(PR[S.pr].gas?pS([A(0),A(2.2)].map(p=>p).concat([[tp[0]+0.9,tp[1]+0.4,tp[2]-0.2],[tp[0]-0.9,tp[1]+0.4,tp[2]-0.2]]),`fill="#8FB7DA" opacity="${S.job&&S.job.wind&&!S.wind?.15:.35}"`):pS([A(0),[tp[0]+0.6,tp[1]+0.6,tp[2]+1],[tp[0]-0.6,tp[1]+0.6,tp[2]+1]],`fill="#D8D2C4" opacity=".4"`)):'');
  if(S.job&&S.job.wind&&S.wind)g+=bS(-10,10,6.2,6.5,0,7,['#E2C25A','#B08D1C','#C9A227']).replace(/fill="#C9A227"/,'fill="#C9A227" opacity=".5"');
  $('dyn').innerHTML=g;}
// ---------- chart: macro-etch ----------
function chart(){const nar=$('chart').clientWidth<520,W=nar?300:560;$('chart').setAttribute('viewBox',nar?'0 0 300 440':'0 0 560 250');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor"><text x="10" y="14" font-weight="700">Macro-etch cross-section</text>`;const r=S.res;
  const ox=40,oy=nar?200:215,k=nar?190:200,t=0.375*k;
  g+=`<rect x="${ox}" y="${oy-t}" width="${(nar?240:250)}" height="${t}" fill="#8E99A4"/><rect x="${ox}" y="28" width="${t}" height="${oy-t-28}" fill="#A3ADB7"/>`;
  if(r){const L=r.leg*k,p=Math.min(0.25,r.pen)*k,x0=ox+t,y0=oy-t;const conv=r.D.some(d=>d[0]==='overlap')?0.22*L:r.D.some(d=>d[0]==='undercut')?-0.06*L:0.06*L;
    const hz=Math.min(26,6+r.HI/2.5);g+=`<path d="M${x0+L+hz},${y0} Q${x0+L*0.6},${y0+p+hz*0.8} ${x0-p*0.6-hz*0.4},${y0+hz*0.2} L${x0},${y0-L-hz} L${x0},${y0} Z" fill="#B9A88A" opacity=".75"/>`;
    g+=`<path d="M${x0+L},${y0} Q${x0+L*0.5},${y0+p} ${x0-p*0.5},${y0-p*0.2} L${x0},${y0-L} Q${x0+L*0.5+conv},${y0-L*0.5+conv} ${x0+L},${y0} Z" fill="#C9CED4" stroke="#5B6670" stroke-width=".8"/>`;
    r.D.forEach(([d])=>{if(d==='undercut')g+=`<path d="M${x0+L},${y0} q4,4 8,0" fill="#F6F3E8" stroke="#C8362A" stroke-width="1.2"/><path d="M${x0},${y0-L} q-4,-4 0,-8" fill="#F6F3E8" stroke="#C8362A" stroke-width="1.2"/>`;
      if(d==='overlap')g+=`<path d="M${x0+L},${y0} l${0.25*L},-2 l-2,-5" fill="#C9CED4" stroke="#C8362A" stroke-width="1.2"/>`;
      if(d==='lof')g+=`<path d="M${x0+2},${y0-2} L${x0+L*0.55},${y0-1}" stroke="#C8362A" stroke-width="2"/><path d="M${x0+2},${y0-2} L${x0+1},${y0-L*0.55}" stroke="#C8362A" stroke-width="2"/>`;
      if(d==='por')for(let i=0;i<5;i++)g+=`<circle cx="${x0+L*(0.2+0.12*i)}" cy="${y0-L*(0.15+0.1*(i%3))}" r="${2+i%2}" fill="#1A1F24"/>`;});
    g+=`<text x="${x0+L/2}" y="${y0+14+p}" text-anchor="middle" font-size="8.5">leg ${frac(Math.max(1/16,Math.round(r.leg*16)/16))}</text><text x="${x0-6}" y="${y0-L/2}" text-anchor="end" font-size="8.5">leg</text>`;}
  else g+=`<text x="${ox+60}" y="${oy-60}" opacity=".5">Run the bead to section it</text>`;
  const lx=nar?10:310,ly=nar?240:30;g+=`<text x="${lx}" y="${ly}" font-weight="700">Checks${S.job?' · '+frac(S.job.leg)+' in fillet':''}</text>`;
  if(r){const rows=[[`Heat input ${r.HI.toFixed(1)} kJ/in · ${Math.round(r.I)} A · ${r.V.toFixed(1)} V · ${r.ts.toFixed(1)} ipm`,null],[`Penetration ${(r.pen).toFixed(3)} in`,r.pen>=0.045]];
    r.D.forEach(d=>rows.push([d[1],false]));if(r.ok)rows.push(['Sound weld, right size: passes visual and macro',true]);
    let y=ly+18;rows.forEach(([t,ok])=>{const ls=scW(t,nar?44:38);ls.forEach((l,i)=>{g+=`<text x="${lx+(i?14:0)}" y="${y}" fill="${ok===false?'#C8362A':ok?'#2F9E5B':'currentColor'}">${i?'':ok===false?'✘ ':ok?'✔ ':'· '}${esc_(l)}</text>`;y+=12;});y+=3;});}
  $('chart').innerHTML=g+'</g>';}
const scW=(s,n)=>{const o=[];let l='';s.split(' ').forEach(w=>{if((l+' '+w).length>n){o.push(l);l=w;}else l=l?l+' '+w:w;});if(l)o.push(l);return o;};
const esc_=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function ui(){const r=S.res;const I=amps(),V=volts();$('roH').textContent=(V*I*60/S.v.ts/1000).toFixed(1)+' kJ/in';$('roL').textContent=r?frac(Math.max(1/16,Math.round(r.leg*16)/16))+' in':'—';$('roP').textContent=r?r.pen.toFixed(3)+' in':'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.run)n.push('Welding…');else if(r){if(r.ok)n.push('Good weld. New job for another.');else{cls='warn';n.push(r.D.length+' problem'+(r.D.length>1?'s':'')+'. Adjust and run it again.');}}else n.push('Set the process and settings for the job, then run the bead.');setStatus(n,cls);}
newJob();
startLoop(step,draw,chart,ui,1);
select(4,false);
})();
