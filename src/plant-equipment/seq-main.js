const G=3.1;
//@COMMON
initSvg(null);
CO={L:-90,R:90,top:-54,bot:54,gap:14};
const STEPS=['IDLE','FILL','MIX','DRAIN','COUNT'];
const S={step:0,L:5,hold:false,tt:'ton',fill:{acc:0,dn:false},mix:{acc:0,dn:false},tof:{acc:0,dn:false,en:false},cnt:0,cntDN:false,stT:0,t:0,ang:0,flt:'',spill:false,lotDone:false};
const cfg=()=>({mt:+$('mt').value,bp:+$('bp').value,fv:$('fv').checked,fh:$('fh').checked,fo:$('fo').checked,hh:$('hh').checked});
PARTS=[
{n:1,name:'Mix tank',c:'#A3ADB7',a:()=>[-4.6,0,2.4],does:'Holds the batch while it\'s filled, mixed and drained.',fails:'Overfilled if the level controls fail.',tip:'Know where the overflow goes before you test level switches.',spec:'500 gal, dished heads.'},
{n:2,name:'Inlet valve XV-1',c:'#2F9E5B',a:()=>[-2,0,10.6],does:'Opens during the FILL step.',fails:'Stuck shut (air off, solenoid failed): the fill never finishes.',tip:'Limit switches on the valve (ZSO/ZSC) let the program check it actually moved.',spec:'2 in air-operated ball valve, fail-closed.'},
{n:3,name:'Outlet valve XV-2',c:'#2F9E5B',a:()=>[0.8,0,-3.3],does:'Opens during DRAIN and for the run-on afterwards.',fails:'Leaking: the level falls during mixing.',tip:'Look for a slowly falling level in a hold step.',spec:'2 in air-operated ball valve.'},
{n:4,name:'High-level switch LSH',c:'#C9A227',a:()=>[4.6,0,6.2],does:'Ends the FILL step at 80%.',fails:'Coated or stuck: never trips, and the tank overfills unless something else stops it.',tip:'Test level switches by raising the level, not just by pushing the test button.',spec:'Vibrating fork.'},
{n:5,name:'High-high switch LSHH',c:'#B4235A',a:()=>[4.6,0,8],does:'Independent switch at 95% that closes the inlet valve directly.',fails:'Wired only into the same PLC logic: not truly independent.',tip:'Critical high-high trips belong in a separate safety system.',spec:'Vibrating fork, hard-wired.'},
{n:7,name:'Agitator motor and gearbox',c:'#4E7DB0',a:()=>[0,0,12.4],does:'Turns the impeller during MIX.',fails:'Runs with the tank empty (bearing damage); interlock missing.',tip:'Interlock the agitator to a minimum level.',spec:'5 hp, 90 rpm output.'},
{n:8,name:'Shaft and impeller',c:'#7E8893',a:()=>[1.4,0,2.2],does:'Pitched-blade impeller mixes the batch.',fails:'Loose coupling; worn blades.',tip:'—',spec:'Pitched-blade turbine.'},
{n:6,name:'Low-level switch LSL',c:'#C9A227',a:()=>[4.6,0,0.6],does:'Ends the DRAIN step at 5%.',fails:'Fails dry: drain step ends early, leaving liquid behind.',tip:'A short run-on (TOF) after LSL clears the bottom outlet and line.',spec:'Vibrating fork.'},
{n:9,name:'Drain pump P-1',c:'#3E86C9',a:()=>[6,0,-4.6],does:'Pumps the batch out during DRAIN.',fails:'Runs dry if it keeps going after the tank is empty.',tip:'Use the run-on time carefully: just long enough to clear the line.',spec:'Centrifugal, 100 gpm.'},
{n:10,name:'PLC cabinet',c:'#3A4048',a:()=>[-12,0,5],does:'Runs the sequence: step number, transitions, timers and counters.',fails:'Program logic errors; forced bits left on.',tip:'Online, watch the step number and the transition rung for the current step.',spec:'—'},
{n:11,name:'HMI',c:'#3E86C9',a:()=>[-12,0.6,9.6],does:'Shows the step, timer and batch count; Start, Hold and Abort buttons.',fails:'Shows "running" while the sequence is stuck.',tip:'Show the operator why a step is waiting, not just that it is.',spec:'10 in touch panel.'}
];
PARTS.sort((a,b)=>a.n-b.n);
wireUI();legend();
seg('data-tt',v=>{S.tt=v;});
$('bStart').addEventListener('click',()=>{if(S.step===0){S.step=1;S.stT=S.t;S.flt='';S.lotDone=false;S.cnt=0;S.cntDN=false;}});
$('bHold').addEventListener('click',()=>{S.hold=!S.hold;$('bHold').textContent=S.hold?'Restart':'Hold';});
$('bAbort').addEventListener('click',()=>{S.step=0;S.hold=false;S.flt='';S.mix.acc=0;S.fill.acc=0;S.tof.acc=0;S.cnt=0;S.cntDN=false;S.spill=false;S.L=5;S.lotDone=false;$('bHold').textContent='Hold';});
// ---------- model (10 ms scans) ----------
function step(dt){const c=cfg();const n=Math.max(1,Math.round(dt/0.01));for(let i=0;i<n;i++)scan(dt/n,c);if(!RM&&S.agi)S.ang+=dt*6;}
function scan(h,c){S.t+=h;
  const LSH=!c.fh&&S.L>=80,LSHH=S.L>=95,LSL=S.L<=5;
  // outputs per step
  let xv1=S.step===1&&!S.hold&&!S.flt,agi=S.step===2&&!S.hold,xv2=(S.step===3&&!S.hold)||S.tof.dn;
  if(c.hh&&LSHH)xv1=false;
  const xv1Act=xv1&&!c.fv;S.xv1=xv1;S.xv1a=xv1Act;S.agi=agi;S.xv2=xv2;
  S.L+=((xv1Act?7:0)-(xv2?9:0))*h;if(S.L>100){S.L=100;S.spill=true;}S.L=Math.max(0,S.L);
  // fill fault timer (TON enabled in step 1)
  if(S.step===1&&!S.hold){S.fill.acc=Math.min(25,S.fill.acc+h);}else S.fill.acc=0;S.fill.dn=S.fill.acc>=25;
  if(S.fill.dn&&!S.flt)S.flt='fill';
  // mix timer
  const mixEn=S.step===2&&!S.hold;
  if(S.tt==='ton'){if(mixEn)S.mix.acc=Math.min(c.mt,S.mix.acc+h);else S.mix.acc=0;}
  else{if(mixEn)S.mix.acc=Math.min(c.mt,S.mix.acc+h);if(S.step!==2&&S.step!==0&&S.step!==1)S.mix.acc=S.mix.acc;}
  S.mix.en=mixEn;S.mix.dn=S.mix.acc>=c.mt;
  // drain run-on TOF: input = step3 && !LSL
  const tofIn=S.step===3&&!LSL;S.tof.en=tofIn;if(tofIn){S.tof.acc=0;S.tof.dn=true;}else if(S.tof.dn){S.tof.acc+=h;if(S.tof.acc>=3){S.tof.dn=false;}}
  // transitions
  if(!S.hold&&!S.flt){
    if(S.step===1&&(LSH||(c.hh&&LSHH&&false))){S.step=2;S.stT=S.t;}
    else if(S.step===2&&S.mix.dn){S.step=3;S.stT=S.t;if(S.tt==='rto'){/* RES at step change */}}
    else if(S.step===3&&LSL&&!S.tof.dn){S.step=4;S.stT=S.t;S.os=false;}
    else if(S.step===4){
      if(c.fo){S.cnt+=1;}else if(!S.os){S.cnt+=1;S.os=true;}
      if(S.t-S.stT>=0.6){S.cntDN=S.cnt>=c.bp;S.mix.acc=0;if(S.cntDN){S.step=0;S.lotDone=true;}else{S.step=1;S.stT=S.t;}}}}
  S.LSH=LSH;S.LSHH=LSHH;S.LSL=LSL;}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  // SFC
  const sx=80,sw=110,sh=26;const trans=['Start','LSH (80%)','Mix timer DN','LSL + run-on done'];
  STEPS.forEach((nm,i)=>{const y=12+i*56;const act=S.step===i;const col=act?(S.flt&&i===1?'#E0533A':S.hold?'#E2C25A':'#2F9E5B'):'none';
    g+=`<rect x="${sx-sw/2}" y="${y}" width="${sw}" height="${sh}" fill="${col}" fill-opacity="${act?0.85:0}" stroke="currentColor" stroke-width="${i===0?3:1.5}"/><text x="${sx}" y="${y+17}" text-anchor="middle" font-weight="700" ${act?'fill="#fff"':''}>${i} ${nm}</text>`;
    if(i<4){g+=`<line x1="${sx}" y1="${y+sh}" x2="${sx}" y2="${y+56}" stroke="currentColor" stroke-width="1.5"/><line x1="${sx-14}" y1="${y+sh+15}" x2="${sx+14}" y2="${y+sh+15}" stroke="currentColor" stroke-width="3"/><text x="${sx+20}" y="${y+sh+18}">${trans[i]}</text>`;}});
  g+=`<path d="M${sx+sw/2} ${12+4*56+13} H${sx+sw/2+14} V${12+56+13} H${sx+sw/2}" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 2"/><text x="${sx+sw/2+18}" y="${12+4*56+10}" opacity=".7">count &lt; preset → FILL</text><text x="${sx+sw/2+18}" y="${12+4*56+22}" opacity=".7">count DN → IDLE</text>`;
  // instruction blocks
  const blk=(x,y,title,rows,state)=>{let s=`<rect x="${x}" y="${y}" width="150" height="${20+rows.length*12}" fill="none" stroke="currentColor" stroke-width="1.2"/><text x="${x+6}" y="${y+11}" font-weight="700">${title}</text>`;rows.forEach((r,i)=>{s+=`<text x="${x+6}" y="${y+24+i*12}">${r}</text>`;});const bits=state;bits.forEach((b,i)=>{s+=`<rect x="${x+156}" y="${y+2+i*14}" width="34" height="12" fill="${b[1]?(b[0]==='TT'?'#E2C25A':'#2F9E5B'):'none'}" stroke="currentColor" stroke-width=".8"/><text x="${x+173}" y="${y+11+i*14}" text-anchor="middle">${b[0]}</text>`;});return s;};
  g+=blk(330,8,'TON Fill_Fault',['PRE 25.0 s','ACC '+S.fill.acc.toFixed(1)+' s'],[['EN',S.step===1&&!S.hold],['TT',S.step===1&&!S.hold&&!S.fill.dn],['DN',S.fill.dn]]);
  g+=blk(330,62,(S.tt==='ton'?'TON':'RTO')+' Mix_Time',['PRE '+c.mt.toFixed(1)+' s','ACC '+S.mix.acc.toFixed(1)+' s'],[['EN',S.mix.en],['TT',S.mix.en&&!S.mix.dn],['DN',S.mix.dn]]);
  g+=blk(330,116,'TOF Drain_RunOn',['PRE 3.0 s','ACC '+S.tof.acc.toFixed(1)+' s'],[['EN',S.tof.en],['TT',!S.tof.en&&S.tof.dn],['DN',S.tof.dn]]);
  g+=blk(330,170,c.fo?'ADD Batch (no ONS!)':'CTU Batch_Count',['PRE '+c.bp,'ACC '+S.cnt],[['DN',S.cnt>=c.bp]]);
  g+=`<text x="330" y="236">level ${Math.round(S.L)}% · LSH ${S.LSH?1:0} · LSHH ${S.LSHH?1:0} · LSL ${S.LSL?1:0}</text>`;
  g+=`<text x="330" y="250">XV-1 cmd ${S.xv1?1:0}${S.xv1&&!S.xv1a?' (valve not moving)':''} · agitator ${S.agi?1:0} · XV-2 ${S.xv2?1:0}</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const t=S.t;const R=4.5,Z0=0,Z1=9;
  g+=polyS([[-15,-6,-6],[10,-6,-6],[10,4,-6],[-15,4,-6]],`fill="currentColor" opacity=".05"`);
  // legs
  [[-3.4,-2.4],[3.4,-2.4]].forEach(([x,y])=>{g+=boxS(x-0.25,x+0.25,y-0.25,y+0.25,-6,-1,['#8E99A4','#5B6670','#6E7F90']);});
  // tank back half + bottom head
  g+=part(1,polyS(zH(0,R,Z0,Z1),`fill="#B9C1C9" ${ES}`)+poly(hull(sc(arc(a=>[R*Math.cos(a),R*Math.sin(a),Z0],180,360,24).concat([[0,0,Z0-1.4]]))),`fill="#A3ADB7" ${ES}`)+poly(hull(sc(arc(a=>[R*Math.cos(a),R*Math.sin(a),Z1],180,360,24).concat([[0,0,Z1+1.2]]))),`fill="#C8D0D7" ${ES}`));
  // liquid on cut plane
  const lz=Z0-1+S.L/100*(Z1-Z0+1);const liq=S.spill?'#3E86C9':'#5D9BD5';
  if(S.L>0.5)g+=polyS([[-R+0.2,0,Z0-0.8],[R-0.2,0,Z0-0.8],[R-0.2,0,Math.max(Z0-0.8,lz)],[-R+0.2,0,Math.max(Z0-0.8,lz)]],`fill="${liq}" opacity=".85"`)+polyS(arc(a=>[(R-0.2)*Math.cos(a),(R-0.2)*Math.sin(a),lz],180,360,24),`fill="${liq}" opacity=".45"`);
  if(S.agi&&!RM)for(let k=0;k<6;k++){const a=t*3+k;g+=polyS(circ(2.4*Math.cos(a),Math.max(Z0,lz-2)+Math.sin(a*1.3),0.18,6),`fill="#E3EEF8" opacity=".8"`);}
  // shell cut walls
  g+=part(1,cutS([[-R-0.2,0,Z0],[-R,0,Z0],[-R,0,Z1],[-R-0.2,0,Z1]])+cutS([[R,0,Z0],[R+0.2,0,Z0],[R+0.2,0,Z1],[R,0,Z1]]));
  // agitator
  g+=part(7,boxS(-1,1,-1,1,Z1+1.2,Z1+2.4,['#6E9BC9','#3D6A99','#4E7DB0'])+polyS(zCyl(0,0,0.9,Z1+2.4,Z1+4.4),`fill="${S.agi?'#5D8BBB':'#4E7DB0'}" ${ES}`)+polyS(zEnd(0,0,Z1+4.4,0.9),`fill="#6E9BC9" ${ES}`));
  g+=part(8,polyS([[-0.12,0,Z1+1.2],[0.12,0,Z1+1.2],[0.12,0,Z0+1.4],[-0.12,0,Z0+1.4]],`fill="#7E8893"`)+(()=>{let d='';for(let k=0;k<3;k++){const a=S.ang+k*2.09;const ca=Math.cos(a),sa=Math.sin(a);if(sa>0.2)continue;d+=polyS([[0,0,Z0+1.6],[1.8*ca,1.8*sa,Z0+1.3],[1.8*ca,1.8*sa,Z0+2.0],[0,0,Z0+2.1]],`fill="#8E99A4" ${ES}`);}return d;})());
  // inlet with valve
  g+=pipe([[-6,0,Z1+1.6],[-2,0,Z1+1.6],[-2,0,Z1+0.6]],'#7E8893',1.2);
  g+=part(2,boxS(-3.6,-2.6,-0.5,0.5,Z1+1.1,Z1+2.1,[S.xv1a?'#2F9E5B':(S.xv1?'#E2C25A':'#8E99A4'),'#24804A','#2F9E5B'])+boxS(-3.4,-2.8,-0.3,0.3,Z1+2.1,Z1+2.9,['#6E7F90','#3A4048','#5B6670'])+(c.fv?tYp(-3.1,0.5,Z1+3.4,'STUCK',0.9,'#B4235A'):''));
  if(S.xv1a&&!RM)for(let k=0;k<5;k++){const tt=((t*2+k/5)%1);g+=polyS(circ(-2,Z1+0.4-tt*(Z1+0.4-lz),0.15,6),`fill="${liq}"`);}
  // level switches (side)
  const sw=(z,lab,on,col)=>pipe([[R,0,z],[R+0.9,0,z]],'#7E8893',0.8)+boxS(R+0.9,R+1.7,-0.4,0.4,z-0.4,z+0.4,[on?col:'#8E99A4','#5B6670','#6E7F90'])+tXp(R+1.72,0,z-0.15,lab,0.8,'#3A4048');
  g+=part(4,sw(6.2,'LSH',S.LSH,'#E2C25A')+(c.fh?tYp(R+2.4,0,6.9,'FAILED',0.8,'#B4235A'):''));g+=part(5,sw(8,'LSHH',S.LSHH,'#E0533A'));g+=part(6,sw(0.6,'LSL',S.LSL,'#E2C25A'));
  // outlet valve, pump
  g+=pipe([[0,0,Z0-1.4],[0,0,-3.3],[6,0,-3.3],[6,0,-4]],'#7E8893',1.2);
  g+=part(3,boxS(0.3,1.3,-0.5,0.5,-3.8,-2.8,[S.xv2?'#2F9E5B':'#8E99A4','#24804A','#2F9E5B'])+boxS(0.5,1.1,-0.3,0.3,-2.8,-2.1,['#6E7F90','#3A4048','#5B6670']));
  g+=part(9,polyS(xCyl(5.2,7,0,-4.6,0.8),`fill="${S.xv2?'#3E86C9':'#6E9BC9'}" ${ES}`)+polyS(xCyl(7,9,0,-4.6,0.6),`fill="#4E7DB0" ${ES}`)+pipe([[5.2,0,-4.6],[3.8,0,-4.6],[3.8,0,-5.8]],'#7E8893',1));
  if(S.spill)g+=tYp(0,0,Z1+5.2,'OVERFILL / SPILL',1.4,'#B4235A');
  // PLC & HMI
  g+=part(10,boxS(-14,-10,-1.5,0,-6,7,['#5B6670','#2A3036','#3A4048'])+tYp(-12,0,2,'PLC',1.2,'#E3E6E9'));
  const hcol=S.flt?'#E87A62':S.hold?'#F2D46A':'#9FD3B0';
  g+=part(11,polyS([[-13.6,0.02,7.6],[-10.4,0.02,7.6],[-10.4,0.02,11.2],[-13.6,0.02,11.2]],`fill="#2A3036" ${ES}`)+polyS([[-13.4,0.04,7.8],[-10.6,0.04,7.8],[-10.6,0.04,11],[-13.4,0.04,11]],`fill="${hcol}"`)+tYp(-12,0.05,10.2,'STEP '+S.step+' '+STEPS[S.step],0.8,'#1E2A22')+tYp(-12,0.05,9.2,'MIX '+S.mix.acc.toFixed(0)+'/'+c.mt+' s',0.8,'#1E2A22')+tYp(-12,0.05,8.2,'BATCH '+S.cnt+'/'+c.bp,0.8,'#1E2A22'));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('mtV').textContent=c.mt+' s';$('bpV').textContent=c.bp;
  $('roS').textContent=S.step+' '+STEPS[S.step]+(S.hold?' (HELD)':'')+(S.flt?' FAULT':'');$('roL').textContent=Math.round(S.L)+'%';$('roT').textContent=S.mix.acc.toFixed(1)+' / '+c.mt+' s ('+S.tt.toUpperCase()+')';$('roC').textContent=S.cnt+' / '+c.bp;
  const ns=[];let cls='ok';
  if(S.flt==='fill'){cls='warn';ns.push(`Fill fault timer done: 25 s in FILL without reaching LSH. ${c.fv?'XV-1 is commanded open but isn\'t moving (air or solenoid).':c.fh&&c.hh?'The high-level switch failed; the independent high-high closed the valve at 95%, so the tank didn\'t overflow.':''} The sequence is held in alarm: fix it, then Abort.`);}
  if(S.spill){cls='warn';ns.push('Overfilled: the high-level switch failed and nothing independent closed the valve. That\'s why a hard-wired high-high (or SIS) is needed.');}
  if(S.hold){ns.push(S.step===2?(S.tt==='ton'?`Held during MIX: the TON rung went false and its ACC reset to 0. When you restart, mixing starts over (${c.mt} s). Use an RTO to keep the time.`:`Held during MIX: the RTO keeps its ${S.mix.acc.toFixed(1)} s and carries on when you restart.`):'Held: outputs in their safe state.');}
  if(c.fo&&S.cnt>c.bp*2){cls='warn';ns.push(`Batch count ${S.cnt}: the ADD runs every 10 ms scan while in COUNT, so it added about 60 instead of 1. Put a one-shot (ONS) in front of it, or use a CTU.`);}
  if(S.lotDone&&!ns.length)ns.push(`Lot complete: ${S.cnt} batches. The counter DN bit ended the sequence. Start lot resets the counter for the next one.`);
  if(!ns.length){const w={0:'Idle. Press Start lot.',1:`FILL: XV-1 open, waiting for LSH (level ${Math.round(S.L)}%). Fault timer ${S.fill.acc.toFixed(0)}/25 s.`,2:`MIX: agitator running; ${S.tt.toUpperCase()} ${S.mix.acc.toFixed(1)} of ${c.mt} s.`,3:`DRAIN: XV-2 and pump on until LSL, then the TOF keeps them on ${S.tof.dn&&!S.tof.en?(3-S.tof.acc).toFixed(1):'3'} s more to clear the line.`,4:'COUNT: the counter adds one batch on the rising edge.'};ns.push(w[S.step]);}
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,1);
select(1,false);
})();
