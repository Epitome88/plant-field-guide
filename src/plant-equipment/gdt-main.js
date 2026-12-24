const G=5.6;
//@COMMON
initSvg(null);
CO={L:-56,R:68,top:-34,bot:42,gap:10.5};
const LEN=[4.004,4.009,3.991,4.012,3.988,4.0105],HOLE=[0.5005,0.5012,0.5018,0.4997,0.5023,0.5009],FLAT=[0.0008,0.0015,0.0019,0.0024,0.0031],POS=[[0.003,0.002],[0.004,0.003],[0.005,0.003],[0.0042,0.0045],[0.006,0.004],[0.0045,0.0036]];
const S={p:null,call:{},done:false,score:0,n:0,msg:'',ph:0,num:0};
const r4=v=>v.toFixed(4).replace(/^0/,''),r3=v=>v.toFixed(3).replace(/^0/,'');
function feats(){const p=S.p,pos=2*Math.hypot(p.dx,p.dy),bonus=Math.max(0,Math.min(0.002,p.h-0.5)),allow=0.010+bonus;
  return [
  ['len','Overall length 4.000 ±.010',`Caliper: ${p.len.toFixed(4)}`,Math.abs(p.len-4)<=0.010+1e-9,`${p.len.toFixed(4)} is ${Math.abs(p.len-4)<=0.010+1e-9?'inside':'outside'} 3.990–4.010.`],
  ['hole','Hole Ø.502/.500',`Bore gauge: Ø${r4(p.h)}`,p.h>=0.5-1e-9&&p.h<=0.502+1e-9,p.h<0.5?`Ø${r4(p.h)} is under the .500 low limit: a .500 pin won't go.`:p.h>0.502?`Ø${r4(p.h)} is over the .502 high limit.`:`Ø${r4(p.h)} is within .500–.502.`],
  ['flat','Top face ⏥ .002',`Indicator sweep, top face leveled to the plate first: ${r4(p.f)} total`,p.f<=0.002+1e-9,`${r4(p.f)} ${p.f<=0.002?'is within':'is over'} .002.`],
  ['pos','Hole ⌖ Ø.010 Ⓜ | A | B | C',`CMM: ${r4(p.dx)} off in X, ${r4(p.dy)} off in Y from basic`,pos<=allow+1e-9,`Position = 2 × √(${r4(p.dx)}² + ${r4(p.dy)}²) = Ø${r4(pos)}. Bonus = ${r4(p.h)} − .500 = ${r4(bonus)}${p.h>0.502?' (capped at the .002 size range)':p.h<0.5?' (none: hole under MMC)':''}, so allowed = Ø${r4(allow)}: ${pos<=allow+1e-9?'good':'reject'}${pos>0.010&&pos<=allow+1e-9?' (good only because of the bonus)':''}.`]];}
PARTS=[
{n:1,name:'Granite surface plate',c:'#2A3036',a:()=>[-1,4,-0.4],does:'A flat reference surface: the measuring zero for heights and flatness.',fails:'Dirt or burrs under the part tilt every reading.',tip:'Wipe the plate and the part; cover it when not in use.',spec:'Grade A: flat within about 0.0002 in over 24 in.'},
{n:2,name:'Datum A (bottom face)',c:'#3D6A99',a:()=>[2,3,0.05],does:'Primary datum: the part sits on it, touching at three high points.',fails:'A burr on A rocks the part.',tip:'A is usually the mounting face.',spec:'—'},
{n:3,name:'Datum B (left side)',c:'#6E9BC9',a:()=>[4,1.4,0.9],does:'Secondary datum: two points, square to A.',fails:'—',tip:'Push the part against an angle plate for B.',spec:'—'},
{n:4,name:'Datum C (back face)',c:'#4E7DB0',a:()=>[1.2,3,1.2],does:'Tertiary datum: one point; locks the last direction.',fails:'—',tip:'X is measured from B, Y from C.',spec:'—'},
{n:5,name:'Bored hole',c:'#C9A227',a:()=>[2.5-(S.p?S.p.dx*80:0),2-(S.p?S.p.dy*80:0),1.8],does:'Ø.500–.502 hole located at basic 1.500 from B and 1.000 from C.',fails:'Bored undersize, or off position so the mating bolt won\'t line up.',tip:'Measure size with a bore gauge, location with a CMM or height gauge and pin.',spec:()=>S.p?'Ø'+r4(S.p.h):'—'},
{n:6,name:'Top face',c:'#C8D0D7',a:()=>[3,1,1.81],does:'Controlled for flatness .002.',fails:'Warped by clamping or heat while machining.',tip:'Flatness needs no datum: it\'s the surface compared to itself.',spec:()=>S.p?'Flatness '+r4(S.p.f):'—'},
{n:7,name:'Height gauge and indicator',c:'#8E99A4',a:()=>[6.4,-1.6,4.6],does:'Sweeps the top face for flatness and measures heights from the plate.',fails:'Indicator not zeroed on a gauge block.',tip:'For flatness, level the top face on three jacks first, then read the total swing. With the part flat on the plate you are checking parallelism.',spec:'Resolution .0001.'},
{n:8,name:'Gauge pin',c:'#E2C25A',a:()=>[2.5,2,3.4],does:'Go/no-go pin: a .500 pin must enter, .5021 must not.',fails:'Forced in: damages the pin and the hole.',tip:'Pins should slide in under their own weight.',spec:'Class ZZ pins.'}
];
wireUI();legend();
function next(){const R=a=>a[Math.floor(Math.random()*a.length)];const d=R(POS);S.p={len:R(LEN),h:R(HOLE),f:R(FLAT),dx:d[0],dy:d[1]};S.call={};S.done=false;S.msg='';S.num++;
  $('job').innerHTML='<b>Inspect:</b> bracket block, rev C. The measurements are below. Mark each feature good or reject, then sign off.';
  $('feat').innerHTML=feats().map(f=>`<div class="fr" data-f="${f[0]}"><div><b>${f[1]}</b><small>${f[2]}</small></div><div class="seg" role="group" aria-label="${f[1]}"><button type="button" data-c="1" aria-pressed="false">Good</button><button type="button" data-c="0" aria-pressed="false">Reject</button></div></div>`).join('');
  $('feat').querySelectorAll('.fr').forEach(r=>r.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{if(S.done)return;S.call[r.dataset.f]=b.dataset.c==='1';r.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));})));coDue=true;}
$('bNew').addEventListener('click',next);
$('bSub').addEventListener('click',()=>{if(S.done)return;const F=feats();if(Object.keys(S.call).length<F.length){S.msg=`Make a call on every feature first (${Object.keys(S.call).length} of ${F.length}).`;return;}
  S.done=true;S.n++;let wrong=[];F.forEach(f=>{const ok=S.call[f[0]]===f[3];if(!ok)wrong.push(f);const r=$('feat').querySelector(`[data-f="${f[0]}"]`);r.className='fr '+(ok?'good':'bad');r.querySelector('small').textContent+=' → '+f[4];});
  const allOk=!wrong.length;if(allOk)S.score++;const partGood=F.every(f=>f[3]);
  S.msg=(allOk?'✔ ':'✘ ')+(allOk?'Every call right. ':`${wrong.length} call${wrong.length>1?'s':''} wrong (see the red rows). `)+`The part is ${partGood?'GOOD: ship it':'a REJECT: tag it and send it to the MRB (material review) bin'}.`;coDue=true;});
function step(dt){S.ph+=dt;}
function draw(){let g='';const p=S.p;
  g+=part(1,boxS(-2.5,8.5,-3.6,5,-0.8,0,['#4A4F55','#2A3036','#3A3F45']));
  // block 4 x 3 x 1.8 at x0..4, y0..3
  const W=4,Dp=3,H=1.8,bad=k=>S.done&&!feats().find(f=>f[0]===k)[3];
  g+=polyS([[0,0,0],[W,0,0],[W,0,H],[0,0,H]],`fill="#8E99A4" ${ES}`)+polyS([[0,0,0],[0,Dp,0],[0,Dp,H],[0,0,H]],`fill="#A3ADB7" ${ES}`);
  g+=part(2,`<path d="${path3([[0,Dp+0.03,0.02],[W+0.03,Dp+0.03,0.02],[W+0.03,0,0.02]])}" stroke="#3D6A99" stroke-width="3.2" fill="none"/>`);
  g+=part(3,polyS([[W,0,0],[W,Dp,0],[W,Dp,H],[W,0,H]],`fill="#6E9BC9" ${ES}`));
  g+=part(4,polyS([[0,Dp,0],[W,Dp,0],[W,Dp,H],[0,Dp,H]],`fill="#4E7DB0" ${ES}`));
  g+=part(6,polyS([[0,0,H],[W,0,H],[W,Dp,H],[0,Dp,H]],`fill="${bad('flat')?'#E87A62':'#C8D0D7'}" ${ES}`));
  const hx=W-1.5-(p?p.dx*80:0),hy=Dp-2-(p?p.dy*80:0),hr=0.25*(p?p.h/0.5:1)*1.6;
  g+=part(5,polyS(zEnd(hx,hy+1,H+0.005,hr),`fill="${bad('pos')||bad('hole')?'#C8362A':'#2A3036'}" ${ES}`)+`<path d="${path3([[2.5,2,H+0.01],[2.5,2,H+0.01]])}"/>`+`<path d="${path3([[2.3,2,H+0.01],[2.7,2,H+0.01]])}" stroke="#2F9E5B" stroke-width=".8"/><path d="${path3([[2.5,1.8,H+0.01],[2.5,2.2,H+0.01]])}" stroke="#2F9E5B" stroke-width=".8"/>`);
  g+=part(8,poly(sc(zCyl(hx,hy+1,hr*0.85,H,H+1.8)),`fill="#E2C25A" ${ES}`)+polyS(zEnd(hx,hy+1,H+1.8,hr*0.85),`fill="#F2E3A0" ${ES}`));
  // height gauge
  g+=part(7,boxS(5.4,7.4,-3,-1.2,0,0.6,DARK3)+boxS(6.2,6.6,-2.4,-2,0.6,4.6,['#C8D0D7','#8E99A4','#A3ADB7'])+boxS(5.2,6.4,-2.5,-1.9,3.4,3.8,DARK3)+`<path d="${path3([[5.2,-2.2,3.6],[3.4,-0.2,3.6],[3,0.6,H+0.1]])}" stroke="#5B6670" stroke-width="1" fill="none"/>`+poly(sc(xEnd(5.19,-2.2,4.4,0.6)),`fill="#F2F0EA" ${ES}`));
  $('dyn').innerHTML=g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 400':'0 0 560 250');
  const k=nar?50:48,x0=nar?40:60,y0=nar?60:50;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;
  g+=`<text x="10" y="16" font-weight="700">Top view (third angle), inches</text>`;
  g+=`<rect x="${x0}" y="${y0}" width="${4*k}" height="${3*k}" fill="none" stroke="currentColor" stroke-width="1.6"/>`;
  const cx=x0+1.5*k,cy=y0+3*k-1*k;g+=`<circle cx="${cx}" cy="${cy}" r="${0.25*k}" fill="none" stroke="currentColor" stroke-width="1.6"/><line x1="${cx-0.4*k}" y1="${cy}" x2="${cx+0.4*k}" y2="${cy}" stroke="currentColor" stroke-dasharray="6 2 1 2" opacity=".7"/><line x1="${cx}" y1="${cy-0.4*k}" x2="${cx}" y2="${cy+0.4*k}" stroke="currentColor" stroke-dasharray="6 2 1 2" opacity=".7"/>`;
  // dims
  g+=`<line x1="${x0}" y1="${y0-14}" x2="${x0+4*k}" y2="${y0-14}" stroke="currentColor" opacity=".6"/><text x="${x0+2*k}" y="${y0-18}" text-anchor="middle">4.000 ±.010</text>`;
  g+=`<line x1="${x0}" y1="${y0+3*k+14}" x2="${cx}" y2="${y0+3*k+14}" stroke="currentColor" opacity=".6"/><rect x="${x0+0.75*k-18}" y="${y0+3*k+18}" width="36" height="13" fill="none" stroke="currentColor"/><text x="${x0+0.75*k}" y="${y0+3*k+28}" text-anchor="middle">1.500</text>`;
  g+=`<line x1="${x0+4*k+12}" y1="${y0+3*k}" x2="${x0+4*k+12}" y2="${cy}" stroke="currentColor" opacity=".6"/><rect x="${x0+4*k+16}" y="${(y0+3*k+cy)/2-8}" width="36" height="13" fill="none" stroke="currentColor"/><text x="${x0+4*k+34}" y="${(y0+3*k+cy)/2+2}" text-anchor="middle">1.000</text>`;
  g+=`<text x="${x0-6}" y="${y0+1.5*k}" text-anchor="end" font-weight="700" fill="#6E9BC9">B</text><text x="${x0+2*k}" y="${y0+3*k+44}" text-anchor="middle" font-weight="700" fill="#4E7DB0">C</text><text x="${x0+4*k+6}" y="${y0+10}" font-weight="700" fill="#3D6A99">A = bottom</text>`;
  // FCF
  const fx=nar?20:x0+4*k+70,fy=nar?y0+3*k+60:y0+40;g+=`<text x="${fx}" y="${fy-8}">Ø.502/.500</text><rect x="${fx}" y="${fy}" width="196" height="18" fill="none" stroke="currentColor"/>`;
  [[0,'⌖'],[24,'Ø.010 Ⓜ'],[100,'A'],[132,'B'],[164,'C']].forEach(([dx,t],i)=>{g+=(i?`<line x1="${fx+dx}" y1="${fy}" x2="${fx+dx}" y2="${fy+18}" stroke="currentColor"/>`:'')+`<text x="${fx+dx+(i?(i===1?36:16):12)}" y="${fy+13}" text-anchor="middle" font-size="11">${t}</text>`;});
  g+=`<rect x="${fx}" y="${fy+30}" width="80" height="18" fill="none" stroke="currentColor"/><line x1="${fx+24}" y1="${fy+30}" x2="${fx+24}" y2="${fy+48}" stroke="currentColor"/><text x="${fx+12}" y="${fy+43}" text-anchor="middle" font-size="11">⏥</text><text x="${fx+52}" y="${fy+43}" text-anchor="middle">.002</text><text x="${fx+88}" y="${fy+43}">top face</text>`;
  if(S.done){const pos=2*Math.hypot(S.p.dx,S.p.dy),bonus=Math.max(0,Math.min(0.002,S.p.h-0.5)),ok=pos<=0.010+bonus+1e-9;g+=`<text x="${fx}" y="${fy+72}" font-weight="700">Position check</text><text x="${fx}" y="${fy+88}">2 × √(${r4(S.p.dx)}² + ${r4(S.p.dy)}²) = Ø${r4(pos)}</text><text x="${fx}" y="${fy+102}">Bonus ${r4(bonus)} → allowed Ø${r4(0.010+bonus)}</text><text x="${fx}" y="${fy+118}" font-weight="700" fill="${ok?'#2F9E5B':'#C8362A'}">${ok?'Within position':'Out of position'}</text>`;}
  $('chart').innerHTML=g+'</g>';}
function ui(){$('ro1').textContent='#'+S.num;$('ro2').textContent=Object.keys(S.call).length+' / 4';$('ro3').textContent=S.done?(S.msg[0]==='✔'?'All right':'Missed'):'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✘'||S.msg.startsWith('Make')?'warn':'ok';}else n.push('Compare each measurement with the print, call it good or reject, then sign off.');setStatus(n,cls);}
next();
startLoop(step,draw,chart,ui,1);
})();
