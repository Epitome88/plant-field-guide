const G=3.0;
//@COMMON
initSvg(null);
CO={L:-90,R:90,top:-54,bot:54,gap:14};
const S={pF:0,pR:0,pS:0,hF:false,hR:false,est:false,ol:false,bits:{M_FWD:0,M_REV:0,Run_Lt:0,Flt_Lt:0},kF:0,kR:0,brk:false,t:0,pos:0,ev:null,lastRungs:null};
const cfg=()=>({hold:$('hold').checked,ns:$('ns').checked,ni:$('ni').checked,dc:$('dc').checked,no:$('no').checked,bw:$('bw').checked,mi:$('mi').checked});
PARTS=[
{n:1,name:'Operator station',c:'#C8CDD2',a:()=>[-12,0,6.6],does:'Pushbutton enclosure at the conveyor with start forward, start reverse, stop and E-stop.',fails:'Contacts wear or fill with dust; legend plates swapped.',tip:'Most 22 mm buttons take stackable contact blocks: green NO, red NC.',spec:'NEMA 4X, 22 mm operators.'},
{n:2,name:'START FWD',c:'#2F9E5B',a:()=>[-13.2,0.3,4.8],does:'Momentary NO pushbutton; input Start_FWD is ON only while pressed.',fails:'Stuck contact: starts the conveyor on its own.',tip:'Flush or guarded start buttons stop accidental starts.',spec:'Green, flush, 1 NO.'},
{n:3,name:'START REV',c:'#2F9E5B',a:()=>[-11.2,0.3,4.8],does:'Momentary NO pushbutton for reverse.',fails:'—',tip:'Many plants make reverse a hold-to-run (jog) only.',spec:'Green, flush, 1 NO.'},
{n:4,name:'STOP',c:'#C8362A',a:()=>[-13.2,0.3,2.6],does:'Momentary NC pushbutton; input Stop_OK is ON until pressed.',fails:'Wired NO: a broken wire makes it silently useless.',tip:'Stop buttons are always wired normally closed.',spec:'Red, extended head, 1 NC.'},
{n:5,name:'E-stop and safety relay',c:'#D2342A',a:()=>[-11.2,0.3,2.4],does:'Latching mushroom head. A safety relay drops contactor power directly and gives the PLC a status input.',fails:'Bypassed or wired only to the PLC.',tip:'Reset is a deliberate separate action; releasing the E-stop must not restart anything.',spec:'Twist-to-release, 2 NC, safety relay PL d.'},
{n:6,name:'PLC',c:'#3A4048',a:()=>[-4.6,0.6,5.6],does:'Reads the buttons and overload and solves the ladder program to drive the contactor coils.',fails:'Program errors (seal-in, interlock, duplicate coils) or forced bits.',tip:'Watch the I/O LEDs and the ladder online together.',spec:'Compact PLC, 16 DI / 12 DO.'},
{n:7,name:'FWD contactor',c:'#4E7DB0',a:()=>[2,0.6,5.4],does:'Connects L1-L2-L3 to the motor in order.',fails:'Welded contacts; coil failed.',tip:'A pulled-in contactor shows its armature flag.',spec:'IEC AC-3, 25 A.'},
{n:8,name:'REV contactor',c:'#4E7DB0',a:()=>[5,0.6,5.4],does:'Connects with two phases swapped to reverse the motor.',fails:'If it closes while FWD is closed: phase-to-phase short.',tip:'Reversing pairs come pre-wired with a mechanical interlock.',spec:'IEC AC-3, 25 A.'},
{n:9,name:'Mechanical interlock',c:'#E2C25A',a:()=>[3.5,0.6,6.8],does:'A lever between the contactors that physically stops both closing at once.',fails:'Left off when one contactor is replaced.',tip:'Use it AND the electrical interlocks (NC aux contacts and PLC logic).',spec:'Clip-on interlock.'},
{n:10,name:'Overload relay',c:'#C9A227',a:()=>[3.5,0.6,2.0],does:'Trips on motor overcurrent; its NC aux contact feeds the PLC input OL_OK.',fails:'Reset left on auto: motor restarts on its own.',tip:'Keep overloads on manual reset.',spec:'Class 10, manual reset.'},
{n:11,name:'Motor and conveyor',c:'#5D8BBB',a:()=>[14,0,1.4],does:'Gearmotor drives the belt forward or reverse.',fails:'Reversing at full speed: big current and torque shock.',tip:'Add a stop delay before reversing.',spec:'2 hp gearmotor.'},
{n:12,name:'Stack lights',c:'#2F9E5B',a:()=>[-7.6,0,9.2],does:'Green: running. Red: fault (E-stop or overload).',fails:'—',tip:'Lights driven by status bits help operators and techs see what the PLC sees.',spec:'24 VDC LED.'}
];
wireUI();legend();
const press=(k,h)=>{if(cfg().hold&&h){S[h]=!S[h];}else S[k]=0.6;};
$('pF').addEventListener('click',()=>press('pF','hF'));$('pR').addEventListener('click',()=>press('pR','hR'));$('pS').addEventListener('click',()=>{S.pS=0.6;});
$('pE').addEventListener('click',()=>{S.est=!S.est;$('pE').textContent=S.est?'Release E-stop':'E-stop';});
$('pOL').addEventListener('click',()=>{S.ol=true;});
$('pRst').addEventListener('click',()=>{Object.assign(S,{pF:0,pR:0,pS:0,hF:false,hR:false,est:false,ol:false,brk:false,kF:0,kR:0});S.bits={M_FWD:0,M_REV:0,Run_Lt:0,Flt_Lt:0};$('pE').textContent='E-stop';});
// ---------- logic ----------
function inputs(c){const sp=S.pS>0;return {Start_FWD:(S.pF>0||S.hF)?1:0,Start_REV:(S.pR>0||S.hR)?1:0,Stop_PB:c.bw?0:(c.no?(sp?1:0):(sp?0:1)),EStop_OK:S.est?0:1,OL_OK:S.ol?0:1,Auto_Mode:0};}
function rungs(c){const stopC={t:c.no?'XIO':'XIC',tag:'Stop_PB'};const seal=(o,s)=>c.ns?[{t:'XIC',tag:s}]:[{t:'BR',br:[[{t:'XIC',tag:s}],[{t:'XIC',tag:o}]]}];
  const R=[{c:'Forward',e:[...seal('M_FWD','Start_FWD'),stopC,{t:'XIC',tag:'EStop_OK'},{t:'XIC',tag:'OL_OK'},...(c.ni?[]:[{t:'XIO',tag:'M_REV'}])],o:'M_FWD'},
    {c:'Reverse',e:[...seal('M_REV','Start_REV'),stopC,{t:'XIC',tag:'EStop_OK'},{t:'XIC',tag:'OL_OK'},...(c.ni?[]:[{t:'XIO',tag:'M_FWD'}])],o:'M_REV'},
    {c:'Run light',e:[{t:'BR',br:[[{t:'XIC',tag:'M_FWD'}],[{t:'XIC',tag:'M_REV'}]]}],o:'Run_Lt'},
    {c:'Fault light',e:[{t:'BR',br:[[{t:'XIO',tag:'EStop_OK'}],[{t:'XIO',tag:'OL_OK'}]]}],o:'Flt_Lt'}];
  if(c.dc)R.push({c:'Auto mode (copied rung, wrong coil!)',e:[{t:'XIC',tag:'Auto_Mode'}],o:'M_FWD'});return R;}
function solve(c){const I=inputs(c);const B=S.bits;const val=tag=>tag in I?I[tag]:B[tag];const R=rungs(c);const trace=[];
  const ev=(els,p)=>{const out=[];let q=p;for(const el of els){if(el.t==='BR'){const res=el.br.map(b=>ev(b,q));const o=res.some(r=>r.p);out.push({el,pin:q,res,p:o});q=o;}else{const v=val(el.tag);const pass=el.t==='XIC'?v===1:v===0;const o=q&&pass;out.push({el,pin:q,v,pass,p:o});q=o;}}return {p:q,out};};
  R.forEach(r=>{const res=ev(r.e,true);B[r.o]=res.p?1:0;trace.push({r,res,coil:B[r.o]});});
  S.I=I;return trace;}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;S.pF=Math.max(0,S.pF-dt);S.pR=Math.max(0,S.pR-dt);S.pS=Math.max(0,S.pS-dt);
  S.trace=solve(c);const B=S.bits;const pw=!S.est&&!S.brk;
  let wantF=B.M_FWD&&pw,wantR=B.M_REV&&pw;
  if(wantF&&wantR){if(c.mi){if(S.kF&&!S.kR)wantR=0;else if(S.kR&&!S.kF)wantF=0;else wantR=0;}else{S.brk=true;S.bang=2.5;wantF=wantR=0;}}
  S.kF=wantF?1:0;S.kR=wantR?1:0;if(S.ol){S.kF=S.kR=0;}
  const dir=S.kF?1:S.kR?-1:0;S.dir=dir;if(!RM)S.pos+=dir*dt*2;S.bang=Math.max(0,(S.bang||0)-dt);}
// ---------- chart (ladder) ----------
function chart(){const c=cfg();if(!S.trace)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="8.5" fill="currentColor">`;
  const L=28,Rr=548,ON='#2F9E5B',OFF='#9AA3AC';let y=46;
  g+=`<line x1="${L}" y1="10" x2="${L}" y2="462" stroke="${ON}" stroke-width="3"/><line x1="${Rr}" y1="10" x2="${Rr}" y2="462" stroke="currentColor" stroke-width="3" opacity=".6"/>`;
  const W=58;
  function drawEls(below,res,x0,yy){let x=x0;let s='';res.out.forEach(o=>{if(o.el.t==='BR'){const bx=x;let maxw=0;o.res.forEach((rb,i)=>{const yb=yy+i*34;const w=rb.out.length*W;maxw=Math.max(maxw,w);if(i>0)s+=`<path d="M${bx} ${yy} V${yb} H${bx+6}" fill="none" stroke="${o.pin?ON:OFF}" stroke-width="2"/>`;s+=drawEls(i>0,rb,bx+(i>0?6:0),yb);});
      o.res.forEach((rb,i)=>{const yb=yy+i*34;const end=bx+(i>0?6:0)+rb.out.length*W;s+=`<path d="M${end} ${yb} H${bx+maxw+12}${i>0?` V${yy}`:''}" fill="none" stroke="${rb.p?ON:OFF}" stroke-width="2"/>`;});x=bx+maxw+12;}
    else{const col=o.pin?ON:OFF;s+=`<line x1="${x}" y1="${yy}" x2="${x+18}" y2="${yy}" stroke="${col}" stroke-width="2"/>`;const cc=o.pass?'#2F9E5B':'#8E99A4';s+=`<line x1="${x+18}" y1="${yy-9}" x2="${x+18}" y2="${yy+9}" stroke="${cc}" stroke-width="2.4"/><line x1="${x+30}" y1="${yy-9}" x2="${x+30}" y2="${yy+9}" stroke="${cc}" stroke-width="2.4"/>`+(o.el.t==='XIO'?`<line x1="${x+16}" y1="${yy+10}" x2="${x+32}" y2="${yy-10}" stroke="${cc}" stroke-width="1.6"/>`:'')+(o.pass?`<rect x="${x+18}" y="${yy-3}" width="12" height="6" fill="${o.pin?ON:'#B9E3C6'}"/>`:'')+`<line x1="${x+30}" y1="${yy}" x2="${x+W}" y2="${yy}" stroke="${o.p?ON:OFF}" stroke-width="2"/><text x="${x+24}" y="${below?yy+19:yy-13}" text-anchor="middle" font-size="7.5">${o.el.tag}</text><text x="${x+24}" y="${below?yy+28:yy+20}" text-anchor="middle" font-size="7" opacity=".7">${o.el.t} =${o.v}</text>`;x+=W;}});
    return s;}
  S.trace.forEach((tr,i)=>{const isDup=i===4;g+=`<text x="${L+6}" y="${y-28}" opacity=".75" ${isDup?'fill="#B4235A"':''}>${i+1}: ${tr.r.c}</text>`;let s=drawEls(null,tr.res,L,y);
    // compute end x
    const endX=(()=>{let x=L;tr.res.out.forEach(o=>{if(o.el.t==='BR'){x+=Math.max(...o.res.map(rb=>rb.out.length*W))+12;}else x+=W;});return x;})();
    s+=`<line x1="${endX}" y1="${y}" x2="${470}" y2="${y}" stroke="${tr.res.p?ON:OFF}" stroke-width="2"/>`;
    const cc=tr.res.p?ON:'#8E99A4';s+=`<path d="M${478} ${y-10} q-8 10 0 20 M${494} ${y-10} q8 10 0 20" fill="none" stroke="${cc}" stroke-width="2.4"/>`+(tr.res.p?`<circle cx="486" cy="${y}" r="5" fill="${ON}"/>`:'')+`<line x1="470" y1="${y}" x2="478" y2="${y}" stroke="${cc}" stroke-width="2"/><line x1="494" y1="${y}" x2="${Rr}" y2="${y}" stroke="currentColor" stroke-width="2" opacity=".4"/><text x="486" y="${y-14}" text-anchor="middle" font-size="7.5" ${isDup?'fill="#B4235A"':''}>${tr.r.o}</text><text x="486" y="${y+22}" text-anchor="middle" font-size="7" opacity=".7">OTE</text>`;
    g+=s;const hasBr=tr.res.out.some(o=>o.el.t==='BR');y+=hasBr?100:60;});
  g+=`<text x="${Rr}" y="12" text-anchor="end" opacity=".7">final bits: M_FWD=${S.bits.M_FWD} M_REV=${S.bits.M_REV}</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const btn=(x,z,col,pressed,r)=>polyS(circ(x,z,r||0.55,16).map(p=>[p[0],0.3+(pressed?-0.15:0),p[2]]),`fill="${col}" ${ES}`);
function draw(){const c=cfg();let g='';const t=S.t;const B=S.bits;
  g+=polyS([[-16,-4,-1],[22,-4,-1],[22,4,-1],[-16,4,-1]],`fill="currentColor" opacity=".05"`);
  // operator station
  g+=part(1,boxS(-14.4,-10,-1.2,0.3,0,6,['#DCE0E4','#A3ADB7','#C8CDD2'])+boxS(-12.6,-12,-0.6,0,-1,0,['#8E99A4','#5B6670','#6E7F90'])+tYp(-12.2,0.3,5.5,'CONVEYOR 1',0.9,'#3A4048'));
  g+=part(2,btn(-13.2,4.4,(S.pF>0||S.hF)?'#1E6B3A':'#2F9E5B',S.pF>0||S.hF)+tYp(-13.2,0.3,3.6,'FWD',0.7,'#3A4048'));
  g+=part(3,btn(-11.2,4.4,(S.pR>0||S.hR)?'#1E6B3A':'#2F9E5B',S.pR>0||S.hR)+tYp(-11.2,0.3,3.6,'REV',0.7,'#3A4048'));
  g+=part(4,btn(-13.2,2.2,S.pS>0?'#7A1A1A':'#C8362A',S.pS>0)+tYp(-13.2,0.3,1.4,'STOP',0.7,'#3A4048')+(c.bw?tYp(-13.2,0.3,0.6,'WIRE BROKEN',0.6,'#B4235A'):''));
  g+=part(5,btn(-11.2,2.0,S.est?'#8E2020':'#D2342A',S.est,0.8)+polyS(circ(-11.2,2.0,0.95,16).map(p=>[p[0],0.29,p[2]]),`fill="#E2C25A" stroke="none" opacity=".9"`).replace(/^/,'')+btn(-11.2,2.0,S.est?'#8E2020':'#D2342A',S.est,0.75));
  // cable to PLC
  g+=pipe([[-10,-0.5,1.5],[-6.6,-0.5,1.5]],'#7E8893',0.5);
  // PLC
  const I=S.I||{};g+=part(6,boxS(-6.6,-2.6,-1.2,0.6,2.5,8,['#5B6670','#2A3036','#3A4048'])+['Start_FWD','Start_REV','Stop_PB','EStop_OK','OL_OK'].map((k,i)=>polyS([[-6.2+i*0.6,0.62,6.8],[-5.8+i*0.6,0.62,6.8],[-5.8+i*0.6,0.62,7.2],[-6.2+i*0.6,0.62,7.2]],`fill="${I[k]?'#2F9E5B':'#1A1F24'}"`)).join('')+['M_FWD','M_REV','Run_Lt','Flt_Lt'].map((k,i)=>polyS([[-6.2+i*0.6,0.62,5.6],[-5.8+i*0.6,0.62,5.6],[-5.8+i*0.6,0.62,6.0],[-6.2+i*0.6,0.62,6.0]],`fill="${B[k]?'#E2C25A':'#1A1F24'}"`)).join('')+tYp(-4.6,0.62,4.6,'PLC',1.2,'#E3E6E9')+tYp(-4.6,0.62,7.5,'IN',0.6,'#C8D0D7')+tYp(-4.6,0.62,6.3,'OUT',0.6,'#C8D0D7'));
  g+=pipe([[-2.6,-0.5,5],[0.6,-0.5,5]],'#E08A2A',0.5);
  // starter panel
  g+=boxS(0.4,7.6,-1.6,-1.2,0,8.4,['#DCE0E4','#A3ADB7','#E3E6E9']);
  const ct=(x,on)=>boxS(x-1.2,x+1.2,-1.2,0.6,3.6,6.6,[on?'#6E9BC9':'#8E99A4',on?'#3D6A99':'#5B6670',on?'#4E7DB0':'#6E7F90'])+polyS([[x-0.4,0.62,4.6],[x+0.4,0.62,4.6],[x+0.4,0.62,5.3],[x-0.4,0.62,5.3]],`fill="${on?'#2F9E5B':'#2A3036'}"`);
  g+=part(7,ct(2,S.kF)+tYp(2,0.62,4.0,'FWD',0.8,'#fff'));g+=part(8,ct(5,S.kR)+tYp(5,0.62,4.0,'REV',0.8,'#fff'));
  g+=part(9,c.mi?boxS(3.2,3.8,-0.8,0.4,6.4,7.0,['#E2C25A','#9C7C17','#C9A227']):tYp(3.5,0.6,7.2,'NO MECH INTERLOCK',0.7,'#B4235A'));
  g+=part(10,boxS(1.4,5.6,-1.2,0.4,1.0,2.8,[S.ol?'#E87A62':'#DCC06A','#9C7C17','#C9A227'])+tYp(3.5,0.42,1.6,S.ol?'TRIPPED':'OL',0.8,S.ol?'#B4235A':'#3A4048'));
  if(S.brk)g+=tYp(4,0.8,8.8,'BREAKER TRIPPED',1.2,'#B4235A');
  if(S.bang>0)g+=polyS(circ(3.5,5.2,1.5+Math.sin(t*30)*0.3,12).map(p=>[p[0],0.8,p[2]]),`fill="#F2C230" opacity=".7"`);
  // motor + conveyor
  g+=pipe([[7.6,-0.5,1],[11,-0.5,1]],'#3A4048',0.6);
  g+=part(11,polyS(xCyl(11,13.6,-0.2,1.0,1.1),`fill="#5D8BBB" ${ES}`)+boxS(13.6,15,-1,0.8,0,2.2,['#6E9BC9','#3D6A99','#4E7DB0'])+boxS(15,22,-1.5,1.5,1.4,2.0,['#3A4048','#2A3036','#3A4048'])+(()=>{let d='';for(let k=0;k<4;k++){const x=15.5+((S.pos*1.2+k*1.8)%7+7)%7;d+=polyS([[x,-0.4,2.02],[x+0.6*(S.dir||1),0,2.02],[x,0.4,2.02]],`fill="${S.dir?'#E2C25A':'#5B6670'}"`);}return d;})()+boxS(17+((S.pos)%4+4)%4,18.4+((S.pos)%4+4)%4,-0.9,0.9,2.0,3.2,['#DCC06A','#9C7C17','#C9A227']));
  // stack lights
  g+=part(12,boxS(-7.8,-7.4,-0.2,0.2,8,8.6,['#8E99A4','#5B6670','#6E7F90'])+polyS(zCyl(-7.6,0,0.5,8.6,9.4),`fill="${B.Run_Lt?'#7CFF9E':'#24603A'}" ${ES}`)+polyS(zCyl(-7.6,0,0.5,9.4,10.2),`fill="${B.Flt_Lt?'#FF7A6A':'#6A1E1E'}" ${ES}`)+polyS(zEnd(-7.6,0,10.2,0.5),`fill="#5B6670"`));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();const I=S.I||{};const B=S.bits;
  $('roI').textContent=[I.Start_FWD,I.Start_REV,I.Stop_PB,I.EStop_OK,I.OL_OK].join(' ');$('roO').textContent=B.M_FWD+' '+B.M_REV+' → '+(S.kF?'FWD closed':S.kR?'REV closed':'both open');$('roM').textContent=S.dir>0?'Forward':S.dir<0?'Reverse':'Stopped';$('roB').textContent=S.brk?'TRIPPED':'OK';
  const ns=[];let cls='ok';const tr=S.trace||[];
  if(S.brk){cls='warn';ns.push('Breaker tripped: both contactors closed together, shorting two phases. The interlock contacts were deleted and there was no mechanical interlock. Reset all after fixing the program.');}
  if(c.dc){const r1=tr[0]&&tr[0].res.p;if(r1&&!B.M_FWD){cls='warn';ns.push('Rung 1 is true, but rung 5 writes M_FWD again (from a false Auto_Mode bit), and the last rung wins, so the output never turns on. Also, rung 2 saw M_FWD = 1 mid-scan, so reverse is blocked too. Search for duplicate OTEs with cross-reference.');}else{cls='warn';ns.push('Duplicate coil on M_FWD: pressing START FWD makes rung 1 true for a moment, but rung 5 writes M_FWD back to 0 every scan, so the conveyor never starts.');}}
  if(c.ns&&(S.pF>0||S.hF||S.pR>0||S.hR))ns.push('No seal-in: the output only stays on while the start button is held.');
  if(c.ns&&!(S.pF>0||S.hF||S.pR>0||S.hR)&&!B.M_FWD&&!B.M_REV)ns.push('Seal-in deleted: press START and the conveyor stops as soon as you let go.');
  if(c.no&&c.bw){cls='warn';ns.push('Stop wired NO with a broken wire: the Stop_PB input reads 0, which the XIO treats as "not pressed". The conveyor runs, and STOP does nothing. With NC wiring the same broken wire would have stopped it (fail-safe).');}
  else if(c.bw){cls='warn';ns.push('Stop wired NC with a broken wire: Stop_PB reads 0, the XIC is false, and the conveyor won\'t start. That\'s fail-safe: fix the wire.');}
  if(S.est){cls='warn';ns.push('E-stop pressed: the safety relay has dropped contactor power and the PLC sees EStop_OK = 0. Releasing it does not restart the conveyor; press START again.');}
  if(S.ol){cls='warn';ns.push('Overload tripped: OL_OK = 0 breaks both rungs and lights the fault lamp.');}
  if(c.ni&&!S.brk&&!c.mi)ns.push('Interlocks deleted and no mechanical interlock: press FWD and REV together (hold mode) and see what happens.');
  if(c.ni&&c.mi&&B.M_FWD&&B.M_REV){cls='warn';ns.push('Both outputs are on, but the mechanical interlock stops the second contactor closing. The program bug is still there.');}
  if(!ns.length)ns.push(S.dir?`Running ${S.dir>0?'forward':'reverse'}: the ${S.dir>0?'M_FWD':'M_REV'} contact in the branch has sealed the rung in. The XIO of the other direction blocks it from starting.`:'Stopped. Press START FWD or START REV and follow the power through the ladder.');
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,1);
select(6,false);
})();
