const G=5.2;
//@COMMON
initSvg(null);
CO={L:-62,R:62,top:-46,bot:30,gap:10.5};
const RC=Math.cos(-35*D),RS=Math.sin(-35*D);const sw=p=>[p[0]*RC-p[1]*RS,p[0]*RS+p[1]*RC,p[2]];
const pS=(pts,at)=>polyS(pts.map(sw),at);const bS=(x0,x1,y0,y1,z0,z1,c)=>pS([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],`fill="${c[0]}" ${ES}`)+pS([[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[x1,y0,z0]],`fill="${c[1]}" ${ES}`)+pS([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],`fill="${c[2]}" ${ES}`);
const p3=pts=>path3(pts.map(sw));
const S={mode:'vt',w:null,found:{},pos:0,score:0,n:0,msg:'',done:false,ph:0,pre:null,heat:0};
const IN=0.5; // 1 unit = 2 in along the weld; plate z scaled
PARTS=[
{n:1,name:'Flange plate',c:'#8E99A4',a:()=>sw([-5,4,0.8]),does:'1/2 in plate (A36 or A572 Gr 50).',fails:'—',tip:'Thickness drives undercut limits and preheat.',spec:()=>S.mode==='pre'&&S.pre?S.pre.t+' in':'1/2 in.'},
{n:2,name:'Web plate',c:'#A3ADB7',a:()=>sw([-5,0,4]),does:'The other member of the T-joint.',fails:'—',tip:'—',spec:'—'},
{n:3,name:'Fillet weld',c:'#C9CED4',a:()=>sw([0,0.8,1.6]),does:'Specified 5/16 in fillet, 12 in long, statically loaded.',fails:'Cracks, undercut, porosity, undersize, unfilled craters, overlap.',tip:'Inspect after it cools; some cracks show up hours later.',spec:'5/16 in fillet.'},
{n:4,name:'Fillet weld gauge',c:'#C9A227',a:()=>sw([S.pos,1.6,2.2]),does:'Checks the leg size (and convexity or concavity) against the drawing.',fails:'Reading the throat side on a convex weld.',tip:'Check at several places, especially near the ends.',spec:'1/8–1 in set.'},
{n:5,name:'Undercut gauge',c:'#5B6670',a:()=>sw([3,2.4,1.2]),does:'A pointed depth gauge that reads the depth of undercut at the toe.',fails:'—',tip:'Measure the deepest spot and how long the undercut runs.',spec:'Reads to 1/64 in.'},
{n:6,name:'Temperature-indicating crayon',c:'#E08A2A',a:()=>sw([-7,3.8,1.4]),does:'Melts at its rated temperature: proves the preheat on the steel.',fails:'Marked on the torch side only, or right in the flame.',tip:'Check 3 in from the joint on the side away from the torch, or at the thickness if thicker.',spec:'50–450 °F sticks.'},
{n:7,name:'Preheat torch',c:'#C8362A',a:()=>sw([-7,-3,3]),does:'Rosebud torch spreading heat along the joint.',fails:'Too concentrated: local overheating.',tip:'Heat a band at least 3 in (or the thickness) each side.',spec:'—'}
];
wireUI();legend();
// ---------- VT cases ----------
const CASES=[
{k:'ok',leg:[0.3125,0.34,0.32],uc:[0,0],por:0,crack:false,crater:false,overlap:false},
{k:'uc1',leg:[0.33,0.32,0.31],uc:[1/64,6],por:0,crack:false,crater:false,overlap:false},
{k:'uc2',leg:[0.33,0.32,0.31],uc:[1/16,3.5],por:0,crack:false,crater:false,overlap:false},
{k:'uc3',leg:[0.32,0.33,0.31],uc:[1/16,1.5],por:0,crack:false,crater:false,overlap:false},
{k:'small',leg:[0.25,0.22,0.3125],uc:[0,0],por:0,crack:false,crater:false,overlap:false},
{k:'small2',leg:[0.25,0.3125,0.32],uc:[0,0],por:0,crack:false,crater:false,overlap:false,shortU:true},
{k:'crack',leg:[0.32,0.33,0.32],uc:[0,0],por:0,crack:true,crater:false,overlap:false},
{k:'crater',leg:[0.32,0.33,0.32],uc:[0,0],por:0,crack:false,crater:true,overlap:false},
{k:'por',leg:[0.32,0.33,0.32],uc:[0,0],por:0.5,crack:false,crater:false,overlap:false},
{k:'por2',leg:[0.32,0.33,0.32],uc:[0,0],por:0.19,crack:false,crater:false,overlap:false},
{k:'ovl',leg:[0.34,0.36,0.35],uc:[0,0],por:0,crack:false,crater:false,overlap:true}];
const frac=v=>{const s=Math.round(v*64);let n=s,d=64;while(n%2===0&&d>1){n/=2;d/=2;}return d===1?n+'':n+'/'+d;};
function verdict(w){const r=[];if(w.crack)r.push('a crack: no cracks are allowed');if(w.crater)r.push('an unfilled crater: craters must be filled to the full cross-section');if(w.overlap)r.push('overlap at the toe: rolled-over metal not fused');
  if(w.uc[0]>1/16+1e-6||(w.uc[0]>1/32+1e-6&&w.uc[1]>2))r.push(`undercut ${frac(w.uc[0])} in deep over ${w.uc[1]} in: on plate under 1 in, over 1/32 in is allowed only for a total of 2 in in any 12 in, and never over 1/16 in`);
  if(w.por>3/8)r.push(`porosity: ${w.por.toFixed(2)} in of piping pores in one inch; the limit is 3/8 in in any inch`);
  const mn=Math.min(...w.leg);if(mn<0.3125-1/8-1e-6)r.push(`undersize: ${frac(mn)} in legs on a 5/16 in fillet; the allowed underrun is 1/8 in, for no more than 10 % of the length`);
  else if(mn<0.3125-1/64&&!w.shortU)r.push(`undersize: ${frac(mn)} in legs run more than 10 % of the length (about 4 in of the 12)`);
  return r;}
function newVT(){S.w=CASES[Math.floor(Math.random()*CASES.length)];S.found={};S.done=false;S.msg='';$('vtlog').innerHTML='';coDue=true;}
const vlog=m=>{$('vtlog').insertAdjacentHTML('beforeend',`<li>${m}</li>`);};
const CK={
look:()=>{const w=S.w,f=[];if(w.crack)f.push('a fine line along the face near the start');if(w.crater)f.push('a sunken, unfilled crater at the stop end');if(w.overlap)f.push('metal rolled over the toe on the flange side');if(w.por)f.push(`pores open at the surface clustered in one inch (diameters total about ${w.por.toFixed(2)} in)`);if(w.uc[0]>0)f.push('a groove along the top toe on the web');return 'Visual: '+(f.length?f.join('; '):'uniform ripples, toes blended, no surface defects')+'.';},
leg:()=>{S.pos=[-4,0,4][Object.keys(S.found).filter(k=>k.startsWith('leg')).length%3];const i=[-4,0,4].indexOf(S.pos);S.found['leg'+i]=1;const v=S.w.leg[i];return `Fillet gauge at ${['3 in','6 in','9 in'][i]}: ${frac(v)} in leg${v<0.3125-1/64?(S.w.shortU&&i===0?' (low for about an inch at the start only)':' (undersize here; it runs this way for about a third of the weld)'):''}.`;},
uc:()=>S.w.uc[0]>0?`Undercut gauge: ${frac(S.w.uc[0])} in deep at the worst spot, running ${S.w.uc[1]} in in total along the web toe.`:'Undercut gauge: no measurable undercut.',
pt:()=>S.w.crack?'Dye penetrant on the line: it bleeds out as a sharp red line. It\'s a crack.':'Dye penetrant: no linear indications.'};
document.querySelectorAll('[data-ck]').forEach(b=>b.addEventListener('click',()=>{if(S.mode!=='vt'||!S.w)return;vlog(CK[b.dataset.ck]());S.found[b.dataset.ck]=1;coDue=true;}));
$('bAcc').addEventListener('click',()=>judge(true));$('bRej').addEventListener('click',()=>judge(false));$('bNew').addEventListener('click',()=>{if(S.mode==='vt')newVT();else newPre();});
function judge(acc){if(S.done)return;const r=verdict(S.w);if(Object.keys(S.found).length<2){S.msg='Inspect it first: at least a visual and one gauge.';return;}S.done=true;S.n++;const ok=acc===(r.length===0);if(ok)S.score++;
  S.msg=(ok?'✔ ':'✘ ')+(r.length?'Reject: '+r.join('; ')+'.':'Accept: everything is within the limits.')+(S.w.k==='uc3'?' (1/16 in undercut is allowed here because it runs only 1.5 in.)':S.w.k==='small2'?' (A short undersize within 1/8 in over less than 10 % of the length is allowed.)':S.w.k==='por2'?' (0.19 in of pores in an inch is inside 3/8 in.)':S.w.k==='uc1'?' (1/64 in undercut is inside 1/32 in.)':'');}
// ---------- preheat ----------
const STEELS=['A36','A572 Gr 50'];const THK=[0.375,1,1.75,3];
function reqPre(p){const A=[32,150,225,300],B=[32,50,150,225];const i=p.t<=0.75?0:p.t<=1.5?1:p.t<=2.5?2:3;return (p.lowH?B:A)[i];}
function newPre(){const st=STEELS[Math.floor(Math.random()*2)];S.pre={steel:st,t:THK[Math.floor(Math.random()*4)],lowH:st!=='A36'||Math.random()<0.4,cold:Math.random()<0.25};S.done=false;S.msg='';S.heat=0;$('pIn').value='';coDue=true;}
$('bPre').addEventListener('click',()=>{if(S.done)return;const v=parseFloat($('pIn').value);if(isNaN(v))return;const p=S.pre;let r=reqPre(p);if(p.cold&&r<70)r=70;S.done=true;S.n++;S.heat=v;
  const ok=v>=r&&v<=r+150;if(ok)S.score++;S.msg=(ok?'✔ ':'✘ ')+`Minimum preheat is ${r===32?'none above 32 °F':r+' °F'}${p.cold&&reqPre(p)<70?' (the steel is below 32 °F, so it must be warmed to at least 70 °F)':''}: ${p.t} in ${p.steel}, ${p.lowH?'low-hydrogen process (Category B)':'E6010, not low-hydrogen (Category A)'}.${v>r+150?' You went far above it: that wastes time and can hurt toughness on some steels.':''}`;});
seg('data-md',v=>{S.mode=v;$('cVT').hidden=v!=='vt';$('cPre').hidden=v!=='pre';S.msg='';S.done=false;if(v==='vt')newVT();else newPre();});
window.__vv=k=>{S.w=CASES.find(c=>c.k===k);S.found={};S.done=false;S.msg='';};window.__vp=p=>{S.pre=p;S.done=false;};
function step(dt){S.ph+=dt;}
// ---------- drawing ----------
function draw(){let g='';const T=0.9,W=0.4;
  g+=part(1,bS(-8,8,-4,5,0,T,S.mode==='pre'&&S.heat>0?['#B98C6A','#7E8893','#8E99A4']:['#A3ADB7','#7E8893','#8E99A4']));
  if(S.mode==='pre'&&S.pre){const hz=Math.min(1,S.heat/300);g+=pS([[-8,0,T+0.01],[8,0,T+0.01],[8,3,T+0.01],[-8,3,T+0.01]],`fill="${lerpC('#A3ADB7','#E08A2A',hz)}" opacity=".7"`);}
  g+=part(2,bS(-8,8,-W/2,W/2,T,T+5,['#C8D0D7','#8E99A4','#A3ADB7']));
  // weld
  let wd='';const w=S.mode==='vt'?S.w:null;const L=1.0;
  const segLeg=x=>{if(!w)return L;const i=x<-2.7?0:x<2.7?1:2;return Math.max(0.5,w.leg[i]/0.3125)*L;};
  for(let x=-6;x<6;x+=0.5){const l1=segLeg(x),l2=segLeg(x+0.5);const y=W/2;wd+=pS([[x,y+l1,T],[x+0.5,y+l2,T],[x+0.5,y,T+l2],[x,y,T+l1]],`fill="#C9CED4" stroke="#8E99A4" stroke-width=".3"`);}
  if(w){if(w.crater)wd+=pS(circ(0,0,0.35,10).map(p=>[5.7+p[0],W/2+0.5,T+0.5+p[2]*0.5]),`fill="#5B6670"`);
    if(w.crack)wd+=`<path d="${p3([[-5.5,W/2+0.5,T+0.5],[-4.2,W/2+0.52,T+0.48],[-3.6,W/2+0.47,T+0.53]])}" stroke="#2A3036" stroke-width="1" fill="none"/>`;
    if(w.por)for(let k=0;k<(w.por>0.3?7:3);k++)wd+=pS(circ(0,0,0.09,8).map(p=>[1+k*0.18+p[0],W/2+0.45+p[2]*0.4,T+0.45+p[2]*0.4]),`fill="#1A1F24"`);
    if(w.uc[0]>0)wd+=`<path d="${p3([[-w.uc[1]/2,W/2+0.01,T+L+0.06],[w.uc[1]/2,W/2+0.01,T+L+0.06]])}" stroke="#C8362A" stroke-width="${w.uc[0]>1/32?2:1}"/>`;
    if(w.overlap)wd+=pS([[-6,W/2+L,T],[6,W/2+L,T],[6,W/2+L+0.35,T+0.08],[-6,W/2+L+0.35,T+0.08]],`fill="#B9BEC4" ${ES}`);}
  g+=part(3,wd);
  // tools
  if(S.mode==='vt'){g+=part(4,S.found.leg0||S.found.leg1||S.found.leg2?bS(S.pos-0.6,S.pos+0.6,W/2+0.05,W/2+1.6,T+0.05,T+0.2,['#E2C25A','#B08D1C','#C9A227'])+pS([[S.pos-0.6,W/2+0.05,T+0.2],[S.pos+0.6,W/2+0.05,T+0.2],[S.pos+0.6,W/2+0.05,T+1.6],[S.pos-0.6,W/2+0.05,T+1.6]],`fill="#E2C25A" ${ES}`):'');
    g+=part(5,S.found.uc?bS(2.5,3.3,2,2.8,T,T+0.4,['#8E99A4','#5B6670','#6E7F90'])+`<path d="${p3([[2.9,2,T+0.3],[2.9,W/2+0.1,T+L+0.06]])}" stroke="#2A3036" stroke-width=".8"/>`:'');g+=part(6,'')+part(7,'');}
  else{g+=part(4,'')+part(5,'');const hot=S.heat>0;g+=part(7,`<path d="${p3([[-7,-3,4],[-6,-1,2.4],[-5,0.6,1.3]])}" stroke="#5B6670" stroke-width="2" fill="none"/>`+(hot?pS(circ(0,0,0.5,10).map(p=>[-5+p[0],1+p[2]*0.5,T+0.4+p[2]*0.4]),`fill="#E08A2A" opacity=".6"`):''));
    g+=part(6,`<path d="${p3([[-7,3.8,T],[-7.5,4.6,T+1.4]])}" stroke="#E08A2A" stroke-width="3"/>`+(S.done?`<path d="${p3([[-7.2,3.2,T+0.01],[-6.2,3.2,T+0.01]])}" stroke="${S.msg[0]==='✔'?'#2F9E5B':'#E08A2A'}" stroke-width="2"/>`:''));}
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const nar=$('chart').clientWidth<520,W=nar?320:560;$('chart').setAttribute('viewBox',nar?'0 0 320 280':'0 0 560 200');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;
  if(S.mode==='vt'){g+=`<text x="10" y="16" font-weight="700">Acceptance (simplified from AWS D1.1, statically loaded, plate under 1 in)</text>`;
    const rows=[['Cracks','None'],['Craters','Filled to full cross-section'],['Undercut','≤ 1/32 in; 1/16 in allowed for 2 in total in any 12 in'],['Porosity (fillets)','Piping pores ≥ 1/32 in: ≤ 3/8 in total in any 1 in, ≤ 3/4 in in 12 in'],['Undersize (5/16 in fillet)','Up to 1/8 in under, for ≤ 10 % of the length'],['Profile','No overlap; convexity within limits']];
    rows.forEach(([a,b],i)=>{const y=40+i*(nar?36:24);g+=`<text x="10" y="${y}" font-weight="700">${a}</text><text x="${nar?10:190}" y="${y+(nar?13:0)}">${b}</text>`;});}
  else if(S.pre){g+=`<text x="10" y="16" font-weight="700">Minimum preheat, °F (simplified from AWS D1.1 prequalified)</text>`;
    const cols=['≤ 3/4','3/4–1½','1½–2½','> 2½'],A=['none',150,225,300],B=['none',50,150,225];const x0=nar?90:200,cw=nar?56:80;
    cols.forEach((c,i)=>g+=`<text x="${x0+i*cw}" y="40" opacity=".7">${c} in</text>`);
    [['Cat. A: E6010 (not low-H)',A,!S.pre.lowH],['Cat. B: low-hydrogen',B,S.pre.lowH]].forEach(([l,a,on],j)=>{const y=62+j*24;g+=`<text x="10" y="${y}" font-weight="${on?700:400}">${nar?l.split(':')[0]:l}</text>`;
      a.forEach((v,i)=>{const hit=on&&S.done&&((S.pre.t<=0.75&&i===0)||(S.pre.t>0.75&&S.pre.t<=1.5&&i===1)||(S.pre.t>1.5&&S.pre.t<=2.5&&i===2)||(S.pre.t>2.5&&i===3));g+=(hit?`<rect x="${x0+i*cw-4}" y="${y-13}" width="${cw-8}" height="18" rx="3" fill="#2F9E5B" opacity=".25"/>`:'')+`<text x="${x0+i*cw}" y="${y}">${v}</text>`;});});
    g+=`<text x="10" y="${nar?130:122}">Job: ${S.pre.t} in ${S.pre.steel}, ${S.pre.lowH?'E7018 / FCAW / GMAW (low-hydrogen)':'E6010 root (not low-hydrogen)'}${S.pre.cold?', steel at 25 °F':''}.</text>`;
    g+=`<text x="10" y="${nar?150:142}" opacity=".75">Below 32 °F steel: warm to at least 70 °F. Check 3 in from the joint, away from the torch.</text>`;}
  $('chart').innerHTML=g+'</g>';}
function ui(){$('roM').textContent=S.mode==='vt'?'Visual':'Preheat';$('roC').textContent=S.mode==='vt'?Object.keys(S.found).length:S.pre?S.pre.t+' in':'—';$('roR').textContent=S.done?(S.msg[0]==='✔'?'Right':'Wrong'):'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✘'||S.msg.startsWith('Inspect')?'warn':'ok';}else n.push(S.mode==='vt'?'Inspect the weld with your eyes and the gauges, then accept or reject it.':'Set the minimum preheat for this joint and process.');setStatus(n,cls);}
newVT();
startLoop(step,draw,chart,ui,1);
select(3,false);
})();
