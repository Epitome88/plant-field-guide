const G=3.6;
//@COMMON
initSvg(null);
CO={L:-66,R:72,top:-62,bot:36,gap:11.5};
const Ac=3.1416,Ar=2.835,STROKE=8;
const FL={P1:'Piston seal leaking (bypass)',P2:'Flow control fitted backwards (meter-in)',P3:'Exhaust muffler plugged',P4:'Filter element clogged',P5:'Extended reed switch slipped',P6:'Water in the air: valve sticking'};
const S={f:'P1',fixed:false,auto:true,vt:'dbl',P:80,F:90,ke:0.55,kr:0.55,s:0,v:0,cmd:true,spool:true,shiftT:0,Pc:0,Pr:0,Ps:80,state:'ext',dwell:0,wait:0,cyc:0,cycStart:0,lastCyc:null,pwr:true,job:0,log:[],wrong:0,checks:0,H:[],hT:0,t:0,ph:0};
PARTS=[
{n:1,name:'Filter-regulator-lubricator (FRL)',c:'#8E99A4',a:()=>[-12,0.6,7],does:'Filters water and dirt, sets the pressure, adds oil mist if used.',fails:'Bowl full of water; element clogged; regulator drifting.',tip:'A gauge that drops when the cylinder moves means a restriction upstream.',spec:'1/2 in ports, 40 µm element.'},
{n:2,name:'Regulator gauge',c:'#F4F4F2',a:()=>[-12,1.2,9.4],does:'Shows outlet pressure, static and while flowing.',fails:'—',tip:'Watch it during a stroke, not just at rest.',spec:'0–160 psi.'},
{n:3,name:'Filter bowl and drain',c:'#B9D3EA',a:()=>[-12.2,0.6,4.6],does:'Collects condensed water and dirt.',fails:'Drain stuck: water carries downstream.',tip:'Auto drains fail too: look at the bowl.',spec:'—'},
{n:4,name:'5/2 solenoid valve',c:'#3A4048',a:()=>[-5,-1,7.6],does:'Switches supply to port A (extend) or B (retract) and exhausts the other.',fails:'Sticking spool from water or varnish; burned coil.',tip:'Manual override buttons let you shift it by hand for testing, with the area clear.',spec:'24 VDC solenoids, Cv 1.0.'},
{n:5,name:'Solenoids',c:'#E2C25A',a:()=>[-7.2,-1,7.6],does:'Shift the valve on PLC outputs. Single: spring returns it. Double: it stays.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Exhaust mufflers',c:'#5B6670',a:()=>[-4,0.4,6.2],does:'Quiet the exhaust air.',fails:'Plugged with oil and dirt: the exhausting side can\'t empty, so the cylinder slows.',tip:'Feel the exhaust: weak and long means plugged.',spec:'Sintered bronze.'},
{n:7,name:'Flow controls',c:'#C9A227',a:()=>[0.4,0.9,4.4],does:'Needle plus check: throttle air leaving the cylinder (meter-out).',fails:'Fitted backwards becomes meter-in: jerky motion.',tip:'On this one the arrow shows free flow, so it should point into the cylinder. Some makers mark the controlled flow instead: check the data sheet.',spec:'Right-angle banjo type.'},
{n:8,name:'Cylinder barrel (cutaway)',c:'#C8D0D7',a:()=>[4,0,4.6],does:'2 in bore × 8 in stroke, double acting, with air cushions.',fails:'Scored barrel, worn seals.',tip:'—',spec:'ISO 15552 profile.'},
{n:9,name:'Piston and seals',c:'#3E86C9',a:()=>[0,0,3],does:'Separates the two chambers; carries a magnet for the reed switches.',fails:'Worn seals let air bypass: slow, weak, and constant exhaust hiss when held.',tip:'Hold it at the end of stroke and listen at the other port\'s exhaust.',spec:'—'},
{n:10,name:'Piston rod and gate',c:'#E8E8E8',a:()=>[10,0,3],does:'Pushes the gate against the load.',fails:'Bent rod, worn rod seal (leak at the gland).',tip:'—',spec:'5/8 in rod.'},
{n:11,name:'Reed switches',c:'#2F9E5B',a:()=>[7.2,1.2,4.4],does:'Sense the piston magnet at each end and signal the PLC.',fails:'Slipped along the slot; damaged cable.',tip:'LED lit = switch made. Set it a little inside the end so it makes reliably.',spec:'24 VDC, LED.'},
{n:12,name:'PLC outputs and inputs',c:'#5B6670',a:()=>[-11,-5,4],does:'Drives the solenoids and waits for the reed switches.',fails:'—',tip:'If an output is on and nothing moves, check air before electrics.',spec:'—'}
];
wireUI();legend();
seg('data-vt',v=>{S.vt=v;});
['p','ld','fe','fr'].forEach(id=>$(id).addEventListener('input',()=>{S.P=+$('p').value;S.F=+$('ld').value;S.ke=+$('fe').value/100;S.kr=+$('fr').value/100;$('pO').textContent=S.P+' psi';$('ldO').textContent=S.F+' lb';$('feO').textContent=$('fe').value+' %';$('frO').textContent=$('fr').value+' %';}));
$('bAuto').addEventListener('click',()=>{S.auto=!S.auto;$('bAuto').setAttribute('aria-pressed',S.auto);});
$('bPwr').addEventListener('click',()=>{S.pwr=false;S.auto=false;$('bAuto').setAttribute('aria-pressed','false');addLog(S.vt==='sgl'?'Power lost: the single-solenoid valve springs back and the cylinder retracts on its own. Know which way it goes.':'Power lost: the double-solenoid valve stays where it was and the cylinder holds that direction.');setTimeout(()=>{S.pwr=true;addLog('Power restored. Turn Auto cycle back on.');},3500);});
const addLog=m=>{S.log.push(m);if(S.log.length>7)S.log.shift();};
const CALL={P1:'"Gate cylinder on line 2 is slow and sometimes won\'t push the gate all the way."',P2:'"The gate jumps and chatters when it opens. Turning the speed knob barely helps."',P3:'"Gate opens really slowly, even with the speed knob wide open."',P4:'"Gate stalls halfway sometimes, especially when the line is busy."',P5:'"Gate opens fine, then the machine just stops and waits."',P6:'"Gate sometimes doesn\'t move for a second, then goes."'};
function newJob(force){const ks=Object.keys(FL);let f=force;if(!f)do{f=ks[Math.floor(Math.random()*ks.length)];}while(f===S.f&&S.job>0);Object.assign(S,{f,fixed:false,s:0,v:0,state:'ext',dwell:0,wait:0,wrong:0,checks:0,lastCyc:null,cycStart:S.t,H:[]});S.job++;S.auto=true;$('bAuto').setAttribute('aria-pressed','true');S.log=['Call: '+CALL[f]];$('dg').value='';}
window.__pj=f=>newJob(f);
$('bNew').addEventListener('click',()=>newJob());
const F_=k=>!S.fixed&&S.f===k;
const CK={gauge:()=>`Regulator gauge: ${S.P} psi at rest, ${F_('P4')?Math.round(S.P*0.55):S.P-3} psi while the cylinder strokes.`,
 hiss:()=>F_('P1')?'Held at full extend: a steady hiss from the B exhaust muffler. Air is getting past the piston.':'Held at the end of stroke: silent.',
 bowl:()=>F_('P6')?'Filter bowl full to the top with water; the auto drain is stuck. Water is going downstream.':F_('P4')?'Bowl dry, but the element dP indicator is in the red.':'Bowl dry, element dP indicator green, pressure set right.',
 reed:()=>F_('P5')?'Retracted LED lights at the end. Extended LED never lights, even with the piston all the way out: the switch has slid back along the slot.':'Both LEDs light at their ends of stroke.',
 fc:()=>F_('P2')?'The extend-side flow control\'s arrow points away from the cylinder: it\'s metering in, not out.':'Both arrows point into the cylinder: meter-out, correct.',
 exh:()=>F_('P3')?'Extend exhaust is weak and lasts the whole stroke; the muffler is caked with oily dirt.':'Exhaust puffs are crisp at each stroke.'};
document.querySelectorAll('[data-ck]').forEach(b=>b.addEventListener('click',()=>{S.checks++;addLog('▸ '+CK[b.dataset.ck]());}));
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.fixed)return;if(d===S.f){S.fixed=true;addLog(`✔ Fixed: ${FL[d]}. ${S.checks} checks, ${S.wrong} wrong. Watch a few cycles.`);}
  else{S.wrong++;addLog(d==='X'?'✘ New cylinder fitted: '+(S.f==='P1'?'that fixed it, but a seal kit would have done.':'no change.'):`✘ Not "${FL[d]}". Use the checks.`);if(d==='X'&&S.f==='P1'){S.fixed=true;}}});
newJob();
function step(dt){S.t+=dt;S.ph+=dt;
  // PLC sequence
  const extSw=S.s>=STROKE-0.2&&!F_('P5'),retSw=S.s<=0.2;
  if(S.auto&&S.pwr){if(S.state==='ext'){S.cmd=true;if(extSw){S.dwell+=dt;if(S.dwell>0.6){S.state='ret';S.dwell=0;}}else if(S.s>=STROKE-0.05){S.wait+=dt;}}
    else{S.cmd=false;if(retSw){S.dwell+=dt;if(S.dwell>0.6){S.state='ext';S.dwell=0;S.wait=0;S.lastCyc=S.t-S.cycStart;S.cycStart=S.t;}}}}
  // valve spool
  let want=S.cmd;if(!S.pwr)want=S.vt==='sgl'?false:S.spool;
  if(want!==S.spool){S.shiftT+=dt;const lag=F_('P6')?0.25+0.9*Math.abs(Math.sin(S.t*1.7)):0.03;if(S.shiftT>=lag){S.spool=want;S.shiftT=0;}}else S.shiftT=0;
  // dynamics
  const ext=S.spool;const flowing=Math.abs(S.v)>0.2;
  S.Ps=S.P-(F_('P4')&&flowing?S.P*0.6:flowing?3:0);
  const Fl=S.F+15;// friction
  let v=0,Pc=0,Pr=0;
  if(ext){Pc=S.Ps;let force=Pc*Ac;if(F_('P1'))force*=0.62;
    const Pb=Math.max(0,(force-Fl)/Ar);Pr=Math.min(Pc,Pb);
    if(force<=Fl){v=0;Pr=0;}else{let k=S.ke*3.0;if(F_('P3'))k=Math.min(k,0.45);if(F_('P2')){v=Math.min(18,S.ke*2.4*Math.sqrt(Math.max(0,Pc-Fl/Ac))*0.9+4);v*=Math.max(0,0.15+1.7*Math.max(0,Math.sin(S.ph*9)+0.3*Math.sin(S.ph*23)));Pr=2;}else v=Math.min(18,k*Math.sqrt(Pb));if(F_('P1'))v*=0.6;}
    if(S.s>=STROKE){v=0;Pr=F_('P1')?S.Ps*0.35:0;Pc=S.Ps;}}
  else{Pr=S.Ps;let force=Pr*Ar+S.F*0.6;if(F_('P1'))force*=0.75;const Pb=Math.max(0,(force-15)/Ac);Pc=Math.min(Pr,Pb);let k=S.kr*3.0;v=-Math.min(18,k*Math.sqrt(Pb));if(F_('P1'))v*=0.7;if(S.s<=0){v=0;Pc=0;}}
  S.v=v;S.s=Math.max(0,Math.min(STROKE,S.s+v*dt));S.Pc=Pc;S.Pr=Pr;
  S.hT+=dt;if(S.hT>0.08){S.hT=0;S.H.push([S.s,S.Pc,S.Pr,S.spool?1:0,extSw?1:0,retSw?1:0]);if(S.H.length>150)S.H.shift();}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const H=S.H;
  const x0=64,x1=550;const lane=(y0,y1,idx,max,col,lbl)=>{let s=`<text x="${x0-4}" y="${(y0+y1)/2+3}" text-anchor="end" font-size="8">${lbl}</text><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#A3ADB7" stroke-width=".5"/>`;if(H.length>1){let d='';H.forEach((h,i)=>{const X=x0+i/149*(x1-x0),Y=y1-Math.min(1,h[idx]/max)*(y1-y0);d+=(i?'L':'M')+X.toFixed(1)+','+Y.toFixed(1);});s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="1.8"/>`;}return s;};
  g+=`<text x="${x0}" y="10" font-weight="700">Last 12 s</text>`;
  g+=lane(16,70,0,STROKE,'#2A3036','Position');
  g+=lane(78,132,1,110,'#3E86C9','Cap psi')+(()=>{let d='';H.forEach((h,i)=>{const X=x0+i/149*(x1-x0),Y=132-Math.min(1,h[2]/110)*54;d+=(i?'L':'M')+X.toFixed(1)+','+Y.toFixed(1);});return H.length>1?`<path d="${d}" fill="none" stroke="#E08A2A" stroke-width="1.4"/><text x="${x1-2}" y="88" text-anchor="end" font-size="7.5"><tspan fill="#3E86C9">cap</tspan> <tspan fill="#E08A2A">rod</tspan></text>`:'';})();
  const dig=(y,idx,lbl,col)=>{let s=`<text x="${x0-4}" y="${y+7}" text-anchor="end" font-size="8">${lbl}</text>`;H.forEach((h,i)=>{if(h[idx])s+=`<rect x="${x0+i/149*(x1-x0)}" y="${y}" width="${(x1-x0)/149+0.3}" height="9" fill="${col}"/>`;});return s+`<rect x="${x0}" y="${y}" width="${x1-x0}" height="9" fill="none" stroke="#A3ADB7" stroke-width=".5"/>`;};
  g+=dig(140,3,'Valve EXT','#E2C25A')+dig(152,4,'EXT sw','#2F9E5B')+dig(164,5,'RET sw','#2F9E5B');
  if(S.auto&&S.state==='ext'&&S.s>=STROKE-0.05&&S.wait>1.5)g+=`<text x="${x0}" y="188" fill="#C8362A" font-weight="700">PLC: waiting for EXTENDED switch (${S.wait.toFixed(0)} s)</text>`;
  g+=`<text x="8" y="206" font-weight="700">Log</text>`;let yy=220;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-7).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const pc=p=>lerpC('#B9D3EA','#2E6DB0',p/110);
function draw(){let g='';const ext=S.spool;const s=S.s;
  g+=polyS([[-15,-6,0],[16,-6,0],[16,4,0],[-15,4,0]],`fill="currentColor" opacity=".05"`);
  // PLC
  g+=part(12,boxS(-13,-9,-6,-4.8,0,5,['#6E7F90','#3A4048','#5B6670'])+[['EXT',S.spool],['EXT sw',S.s>=STROKE-0.2&&!F_('P5')],['RET sw',S.s<=0.2]].map(([l,on],i)=>polyS(circ(-12.2+i*1.2,3.8,0.3,10).map(p=>[p[0],-4.78,p[2]]),`fill="${on?(i?'#5FBF85':'#E2C25A'):'#2A3036'}"`)+tYp(-12.2+i*1.2,-4.77,2.9,l,0.4,'#C8D0D7')).join(''));
  // FRL
  g+=part(1,boxS(-12.8,-11.2,-0.6,0.6,6.2,8.4,['#8E99A4','#5B6670','#6E7F90'])+boxS(-12.6,-11.4,-0.4,0.4,8.4,9,['#6E7F90','#3A4048','#5B6670']));
  g+=part(2,polyS(circ(-12,9.6,0.55,16).map(p=>[p[0],0.62,p[2]]),`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".5"`)+tYp(-12,0.63,9.4,String(Math.round(S.Ps)),0.55,'#2A3036'));
  g+=part(3,polyS(zCyl(-12,0,0.7,3.6,6.2),`fill="#DCEBF7" opacity=".85" ${ES}`)+polyS([[-12.7,0.71,3.7],[-11.3,0.71,3.7],[-11.3,0.71,3.7+(F_('P6')?2.3:0.3)],[-12.7,0.71,3.7+(F_('P6')?2.3:0.3)]],`fill="#6E9BC9" opacity=".7"`));
  g+=pipe([[-12,0,10],[-12,0,11],[-5,-1,11],[-5,-1,8.6]],'#5B6670',1.4);
  // valve
  g+=part(4,boxS(-6.6,-3.4,-1.8,-0.2,7,8.4,['#5B6670','#2A3036','#3A4048'])+boxS(-6.4,-3.6,-1.8,-0.2,6.6,7,['#8E99A4','#5B6670','#6E7F90'])+tYp(-5,-0.18,7.5,ext?'A ◂':'▸ B',0.6,'#E2C25A'));
  g+=part(5,boxS(-7.8,-6.6,-1.6,-0.4,7.1,8.3,[ext&&S.pwr?'#E2C25A':'#8E99A4','#9C7C17','#C9A227'])+(S.vt==='dbl'?boxS(-3.4,-2.2,-1.6,-0.4,7.1,8.3,[!ext&&S.pwr?'#E2C25A':'#8E99A4','#9C7C17','#C9A227']):boxS(-3.4,-2.6,-1.4,-0.6,7.3,8.1,['#C8D0D7','#8E99A4','#A3ADB7'])));
  const exhOn=Math.abs(S.v)>0.3||(F_('P1')&&S.s>=STROKE-0.05);
  g+=part(6,[-5.6,-4.4].map((x,i)=>polyS(zCyl(x,-0.6,0.3,5.6,6.6),`fill="${F_('P3')&&i===1?'#3A3020':'#5B6670'}" ${ES}`)+(exhOn&&((ext&&i===1)||(!ext&&i===0))&&!RM&&Math.sin(S.t*30)>0?tYp(x,-0.2,5.2,'~~',0.8,'#8FB7DA'):'')).join(''));
  // hoses to flow controls
  g+=`<path d="${path3([[-5.6,-0.2,7.2],[-5.6,1.4,7.2],[0.4,1.4,5],[0.4,1.4,4.4]])}" fill="none" stroke="${pc(S.Pc)}" stroke-width="2.2"/><path d="${path3([[-4.4,-0.2,7.6],[-4.4,2,7.6],[7.6,2,5],[7.6,1.4,4.4]])}" fill="none" stroke="${pc(S.Pr)}" stroke-width="2.2"/>`;
  g+=part(7,[0.4,7.6].map((x,i)=>boxS(x-0.4,x+0.4,0.9,1.7,3.8,4.6,['#E2C25A','#9C7C17','#C9A227'])+tYp(x,1.72,4,(i===0&&F_('P2'))?'←':'→',0.7,'#2A3036')).join(''));
  // cylinder: back half + cut chambers
  g+=part(8,polyS(xH(0,8.6,1.2,3),`fill="#C8D0D7" ${ES}`)+polyS(xEnd(0,0,3,1.25),`fill="#8E99A4" ${ES}`).replace('','')+rY(-0.3,0,1.8,4.2,`fill="#8E99A4" ${ES}`)+rY(8.6,8.9,1.8,4.2,`fill="#8E99A4" ${ES}`));
  const px=0.3+s*(8-0.6)/STROKE;
  g+=rY(0,px,1.9,4.1,`fill="${pc(S.Pc)}" opacity=".8"`)+rY(px+0.6,8.6,1.9,4.1,`fill="${pc(S.Pr)}" opacity=".8"`);
  g+=part(9,rY(px,px+0.6,1.85,4.15,`fill="#3E86C9" stroke="#2a2f35" stroke-width=".4"`)+rY(px+0.05,px+0.15,1.85,4.15,`fill="${F_('P1')?'#C8362A':'#2A3036'}"`)+rY(px+0.45,px+0.55,1.85,4.15,`fill="${F_('P1')?'#C8362A':'#2A3036'}"`));
  // wall lines (cut)
  g+=rY(0,8.6,1.7,1.9,`fill="#A3ADB7" stroke="#2a2f35" stroke-width=".3"`)+rY(0,8.6,4.1,4.3,`fill="#A3ADB7" stroke="#2a2f35" stroke-width=".3"`);
  // rod + gate
  g+=part(10,polyS(xCyl(px+0.6,px+0.6+9.2,0,3,0.32),`fill="#E8E8E8" ${ES}`)+boxS(px+9.6,px+10.4,-1.6,1.6,1,5,['#C9A227','#9C7C17','#B08D1C'])+tYp(px+10,1.62,2.6,S.F+' lb',0.7,'#2A3036'));
  // reed switches
  g+=part(11,[[0.8,S.s<=0.2],[F_('P5')?6.2:7.6,S.s>=STROKE-0.2&&!F_('P5')]].map(([x,on])=>boxS(x-0.4,x+0.4,-0.2,0.2,4.3,4.7,['#3A4048','#2A3036','#3A4048'])+polyS(circ(x,4.9,0.14,8).map(p=>[p[0],0,p[2]]),`fill="${on?'#5FBF85':'#24442F'}"`)).join(''));
  g+=boxS(14,15,-2,2,0,5.6,['#A3ADB7','#5B6670','#8E99A4']);
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){$('roC').textContent=S.lastCyc?S.lastCyc.toFixed(1)+' s':'—';$('roP').textContent=Math.round(S.Pc)+' / '+Math.round(S.Pr)+' psi';$('roF').textContent=Math.round(S.Ps*Ac)+' lb';$('roJ').textContent='#'+S.job+(S.fixed?' · fixed':' · open');
  const n=[];let cls=S.wrong?'warn':'ok';
  if(S.fixed)n.push(`Fixed: ${FL[S.f]}. Press New job for another, or try a single-solenoid valve and a power loss.`);
  else if(S.auto&&S.state==='ext'&&S.s>=STROKE-0.05&&S.wait>1.5){cls='warn';n.push('The machine is waiting. Why?');}
  else n.push('Watch a few cycles and the trend, then use the checks.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,4);
select(9,false);
})();
