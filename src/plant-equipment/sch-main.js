const G=3.0;
//@COMMON
initSvg(null);
CO={L:-54,R:66,top:-58,bot:33,gap:12};
const FAULTS={F1:'Control fuse FU1 blown',F2:'STOP contact block loose (open)',F3:'Guard switch LS1 out of adjustment',F4:'M coil burned open',F5:'Overload tripped',F6:'M seal-in auxiliary contact not closing'};
const S={f:'F1',fixed:false,start:false,stop:false,guard:true,M:false,CR:false,run:false,lr:false,lg:false,probe:'X1',reads:0,log:[],marks:{},wrong:0,job:0,t:0,pos:0};
const NODES=['X1','1','2','8','3','4','5','6','7','X2'];
PARTS=[
{n:1,name:'Enclosure backplate',c:'#DCE0E4',a:()=>[-9.4,-1,13],does:'Mounting plate for the control components. Wires run in duct between devices.',fails:'—',tip:'The wiring diagram on the door shows where each device sits.',spec:'—'},
{n:2,name:'Control transformer (CPT)',c:'#5B6670',a:()=>[-7.5,0.2,12.6],does:'Steps 480 V down to 120 V control power: X1 hot, X2 common (grounded).',fails:'Overloaded by too many coils; primary fuses blow.',tip:'Check X1 to X2 first: no control power, nothing works.',spec:'480/120 V, 150 VA.'},
{n:3,name:'Control fuse FU1',c:'#E0533A',a:()=>[-4.5,0.4,12.2],does:'Protects the control wiring. X1 in, wire 1 out.',fails:'Blows on a shorted coil or a grounded wire.',tip:'Measure each side of the fuse to X2. Find the short before replacing it.',spec:'2 A, time delay.'},
{n:4,name:'Control relay CR1',c:'#E2C25A',a:()=>[-1.2,0.3,12.2],does:'Energised by the guard switch; its NO contact (line 1) is the start permissive.',fails:'Coil or contacts fail; LED shows coil state.',tip:'Coil on line 5, contact on line 1: that is what the cross-reference "1" under the coil tells you.',spec:'120 VAC coil, 2 NO / 2 NC.'},
{n:5,name:'Motor contactor M',c:'#4E7DB0',a:()=>[2.5,0.6,9.5],does:'Coil on line 1. Main poles start the motor; auxiliary contacts seal in (line 2) and switch the lights (lines 3, 4).',fails:'Coil burns open; aux block falls off or wears out.',tip:'Push the armature window? Never, on a live panel. Watch it pull in instead.',spec:'NEMA size 1.'},
{n:6,name:'Overload relay OL',c:'#C9A227',a:()=>[2.5,0.6,6],does:'Senses motor current. Its NC contact (95-96) is in series with the M coil on the X2 side.',fails:'Trips on overload, single phasing or the wrong setting.',tip:'A tripped OL leaves wire 4 floating: the meter reads 120 V through the coil.',spec:'Class 10, 18–25 A.'},
{n:7,name:'Terminal strip',c:'#C8D0D7',a:()=>[-2,0.4,1.5],does:'Field wires land here, each terminal numbered to match the wire number.',fails:'Loose screws, wrong landing, broken ferrules.',tip:'The terminal number is the wire number: that is where you put the probe.',spec:'—'},
{n:8,name:'Wire markers',c:'#F4F4F2',a:()=>[-6,0.4,4.2],does:'Sleeves on both ends of every wire printed with its wire number.',fails:'Missing or wrong markers after a repair.',tip:'Replace a marker every time you replace a wire.',spec:'—'},
{n:9,name:'Operator station',c:'#8E99A4',a:()=>[10,2.5,10],does:'STOP (NC, red), START (NO, green), RUN (green) and STOPPED (red) lights.',fails:'Contact blocks loosen from the operator and stop switching.',tip:'Lights tell you a lot before you open the panel.',spec:'22 mm, 120 V LEDs.'},
{n:10,name:'Guard limit switch LS1',c:'#C9A227',a:()=>[14,0.4,4],does:'Held closed by the guard; feeds the CR1 coil (line 5).',fails:'Out of adjustment: guard shut but switch open.',tip:'Drawn held-closed on the schematic because the guard holds it closed in normal running.',spec:'—'},
{n:11,name:'Motor',c:'#5D8BBB',a:()=>[11,-3,2.8],does:'The load, fed through the M poles and the OL heaters.',fails:'—',tip:'—',spec:'10 hp, 460 V.'},
{n:12,name:'Multimeter',c:'#E2C25A',a:()=>[-3,3.8,2.2],does:'Black lead on X2, red lead on the wire number you pick.',fails:'Wrong function, wrong range, or a meter not rated for the panel.',tip:'High-impedance meters read voltage through intact loads: know what that means.',spec:'CAT III 600 V.'}
];
wireUI();legend();
// ---------- circuit ----------
function solve(){const f=S.fixed?'':S.f;
  for(let it=0;it<6;it++){
    const E=[['X1','1','c',f!=='F1'],['1','2','c',!S.stop&&f!=='F2'],['2','8','c',S.CR],['8','3','c',S.start],['8','3','c',S.M&&f!=='F6'],['3','4','L',f!=='F4','M'],['4','X2','c',f!=='F5'],
      ['2','5','c',S.M],['5','X2','L',true,'LG'],['1','6','c',!S.M],['6','X2','L',true,'LR'],['1','7','c',S.guard&&f!=='F3'],['7','X2','L',true,'CR']];
    const reach=(start)=>{const R=new Set([start]);let ch=true;while(ch){ch=false;for(const e of E)if(e[2]==='c'&&e[3]){if(R.has(e[0])&&!R.has(e[1])){R.add(e[1]);ch=true;}if(R.has(e[1])&&!R.has(e[0])){R.add(e[0]);ch=true;}}}return R;};
    const H=reach('X1'),N=reach('X2');const en={};
    for(const e of E)if(e[2]==='L')en[e[4]]=e[3]&&((H.has(e[0])&&N.has(e[1]))||(H.has(e[1])&&N.has(e[0])));
    S.M=en.M;S.CR=en.CR;S.lg=en.LG;S.lr=en.LR;
    const V={};for(const n of NODES){if(H.has(n))V[n]=120;else if(N.has(n))V[n]=0;else{let v=0;for(const e of E)if(e[2]==='L'&&e[3]){if(e[0]===n&&H.has(e[1]))v=118;if(e[1]===n&&H.has(e[0]))v=118;}V[n]=v;}}
    S.V=V;}
  S.run=S.M;}
function step(dt){S.t+=dt;solve();if(S.run&&!RM)S.pos+=dt*3;}
function newJob(force){const ks=Object.keys(FAULTS);let f=force;if(!f)do{f=ks[Math.floor(Math.random()*ks.length)];}while(f===S.f&&S.job>0);
  Object.assign(S,{f,fixed:false,start:false,stop:false,guard:true,M:false,CR:false,reads:0,marks:{},wrong:0,probe:'X1'});S.job++;
  S.log=['Operator: "'+{F1:'Nothing. No lights, nothing.',F2:'Red light is on but it won\'t start.',F3:'Red light is on but it won\'t start. Guard is shut, I checked.',F4:'Red light is on but it won\'t start.',F5:'It was running fine, then it stopped. Won\'t restart.',F6:'It runs while I hold START, then quits when I let go.'}[f]+'"'];
  $('dg').value='';syncBtns();}
window.__sj=f=>newJob(f);
const addLog=m=>{S.log.push(m);if(S.log.length>9)S.log.shift();};
function measure(n){S.probe=n;solve();const v=S.V[n];S.reads++;S.marks[n]=v;addLog(`Wire ${n} to X2: ${v>100?v.toFixed(0)+' V':'0 V'}${S.start?' (START held)':''}${S.stop?' (STOP held)':''}${!S.guard?' (guard open)':''}`);syncBtns();}
function syncBtns(){$('bStart').setAttribute('aria-pressed',S.start);$('bStop').setAttribute('aria-pressed',S.stop);$('bGuard').setAttribute('aria-pressed',S.guard);$('bGuard').textContent=S.guard?'Guard closed':'Guard open';
  $('mp').innerHTML=NODES.filter(n=>n!=='X2').map(n=>`<button class="btn" type="button" data-n="${n}" aria-pressed="${S.probe===n}" style="padding:5px 9px">${n}</button>`).join('');}
$('mp').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)measure(b.dataset.n);});
$('bStart').addEventListener('click',()=>{S.start=!S.start;if(S.start)S.stop=false;syncBtns();});
$('bStop').addEventListener('click',()=>{S.stop=!S.stop;if(S.stop)S.start=false;syncBtns();});
$('bGuard').addEventListener('click',()=>{S.guard=!S.guard;syncBtns();});
$('bOhm').addEventListener('click',()=>{const f=S.fixed?'':S.f;S.reads++;addLog(`Locked out, M coil A1–A2: ${f==='F4'?'OL (open)':'38 Ω'}.`);});
$('bOL').addEventListener('click',()=>{const f=S.fixed?'':S.f;addLog(`Overload relay: ${f==='F5'?'trip flag OUT (tripped). Motor amps before trip unknown: check the load before reset.':'trip flag in, dial at 21 A.'}`);});
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.fixed)return;
  if(d===S.f){S.fixed=true;addLog(`Repaired: ${FAULTS[d]}. ${S.reads} readings, ${S.wrong} wrong. Press START to test.`);}
  else{S.wrong++;addLog(d==='X'?'Replaced the START button: no change.':`"${FAULTS[d]}": not it. Look at your readings again.`);}});
$('chart').addEventListener('click',e=>{const t=e.target.closest('[data-w]');if(t)measure(t.dataset.w);});
newJob();
// ---------- schematic ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const L=34,R=520,ys=[38,74,110,146,182];const lw='currentColor';
  g+=`<text x="${R}" y="16" text-anchor="middle" font-weight="700">X2</text><line x1="${L}" y1="22" x2="${L}" y2="196" stroke="${lw}" stroke-width="2"/><line x1="${R}" y1="20" x2="${R}" y2="196" stroke="${lw}" stroke-width="2"/>`;
  ys.forEach((y,i)=>g+=`<text x="8" y="${y+3}" opacity=".6">${i+1}</text>`);
  const wire=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${lw}" stroke-width="1.4"/>`;
  const no=(x,y,tag,nc)=>`<line x1="${x}" y1="${y-8}" x2="${x}" y2="${y+8}" stroke="${lw}" stroke-width="1.6"/><line x1="${x+10}" y1="${y-8}" x2="${x+10}" y2="${y+8}" stroke="${lw}" stroke-width="1.6"/>${nc?`<line x1="${x-3}" y1="${y+9}" x2="${x+13}" y2="${y-9}" stroke="${lw}" stroke-width="1.3"/>`:''}<text x="${x+5}" y="${y-12}" text-anchor="middle" font-size="8">${tag}</text>`;
  const pb=(x,y,tag,nc)=>`<circle cx="${x}" cy="${y}" r="2" fill="none" stroke="${lw}"/><circle cx="${x+18}" cy="${y}" r="2" fill="none" stroke="${lw}"/><line x1="${x-1}" y1="${nc?y+4:y-6}" x2="${x+19}" y2="${nc?y+4:y-6}" stroke="${lw}" stroke-width="1.6"/><line x1="${x+9}" y1="${nc?y+4:y-6}" x2="${x+9}" y2="${y-14}" stroke="${lw}" stroke-width="1.2"/><text x="${x+9}" y="${y+16}" text-anchor="middle" font-size="8">${tag}</text>`;
  const coil=(x,y,tag,xref)=>`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${lw}" stroke-width="1.6"/><text x="${x}" y="${y+3}" text-anchor="middle" font-size="8.5" font-weight="700">${tag}</text>${xref?`<text x="${x}" y="${y+22}" text-anchor="middle" font-size="7.5" opacity=".75">${xref}</text>`:''}`;
  const lamp=(x,y,c)=>`<circle cx="${x}" cy="${y}" r="10" fill="none" stroke="${lw}" stroke-width="1.6"/><line x1="${x-7}" y1="${y-7}" x2="${x+7}" y2="${y+7}" stroke="${lw}"/><line x1="${x-7}" y1="${y+7}" x2="${x+7}" y2="${y-7}" stroke="${lw}"/><text x="${x+14}" y="${y-8}" font-size="8">${c}</text>`;
  const wn=(x,y,n)=>{const m=S.marks[n];const sel=S.probe===n;return `<g data-w="${n}" style="cursor:pointer"><rect x="${x-9}" y="${y-17}" width="18" height="13" rx="3" fill="${sel?'#E2C25A':'transparent'}" stroke="${sel?'#9C7C17':'#8E99A4'}" stroke-width=".8"/><text x="${x}" y="${y-7}" text-anchor="middle" font-size="8.5" font-weight="700">${n}</text>${m!=null?`<text x="${x}" y="${y+12}" text-anchor="middle" font-size="7.5" fill="${m>100?'#C8362A':'#5B6670'}">${m>100?'120V':'0V'}</text>`:''}</g>`;};
  const y1=ys[0],y2=ys[1],y3=ys[2],y4=ys[3],y5=ys[4];
  // line 1: X1-FU1-1-STOP-2-CR1-8-START-3-M-4-OL-X2
  g+=wire(L,y1,52,y1)+`<rect x="52" y="${y1-4}" width="20" height="8" fill="none" stroke="${lw}" stroke-width="1.4"/><text x="62" y="${y1-8}" text-anchor="middle" font-size="8">FU1</text>`+wire(72,y1,104,y1)+wn(88,y1,'1')+pb(104,y1,'STOP',true)+wire(122,y1,170,y1)+wn(146,y1,'2')+no(170,y1,'CR1')+wire(180,y1,224,y1)+wn(202,y1,'8')+pb(224,y1,'START',false)+wire(242,y1,330,y1)+wn(286,y1,'3')+coil(340,y1,'M','2,3,<tspan text-decoration="underline">4</tspan>')+wire(350,y1,410,y1)+wn(380,y1,'4')+`<path d="M410 ${y1} q5 -8 10 0 q5 8 10 0" fill="none" stroke="${lw}" stroke-width="1.6"/><text x="420" y="${y1-12}" text-anchor="middle" font-size="8">OL</text>`+wire(430,y1,R,y1)+wn(L,21,'X1');
  // line 2: seal-in 8-M-3
  g+=wire(198,y1,198,y2)+wire(198,y2,236,y2)+no(236,y2,'M')+wire(246,y2,282,y2)+wire(282,y2,282,y1);
  // line 3: 2 - M - 5 - LT G
  g+=wire(140,y1,140,y3)+wire(140,y3,236,y3)+no(236,y3,'M')+wire(246,y3,330,y3)+wn(286,y3,'5')+lamp(340,y3,'RUN (G)')+wire(350,y3,R,y3);
  // line 4: 1 - M NC - 6 - LT R
  g+=wire(84,y1,84,y4)+wire(84,y4,236,y4)+no(236,y4,'M',true)+wire(246,y4,330,y4)+wn(286,y4,'6')+lamp(340,y4,'STOPPED (R)')+wire(350,y4,R,y4);
  // line 5: 1 - LS1 - 7 - CR1 coil
  g+=wire(84,y4,84,y5)+wire(84,y5,170,y5)+`<circle cx="170" cy="${y5}" r="2" fill="none" stroke="${lw}"/><line x1="170" y1="${y5}" x2="190" y2="${y5-9}" stroke="${lw}" stroke-width="1.6"/><circle cx="192" cy="${y5}" r="2" fill="none" stroke="${lw}"/><path d="M178 ${y5+4} l4 6 l4 -6" fill="none" stroke="${lw}"/><text x="181" y="${y5+20}" text-anchor="middle" font-size="8">LS1 (held)</text>`+wire(194,y5,330,y5)+wn(262,y5,'7')+coil(340,y5,'CR1','1')+wire(350,y5,R,y5);
  // power section note
  g+=`<text x="30" y="216" font-size="8" opacity=".75">Cross-reference: under M, "2,3,4" = its contacts are on lines 2 and 3 (NO) and line 4 (NC, underlined).</text><text x="30" y="227" font-size="8" opacity=".75">Under CR1, "1" = its contact is on line 1.</text>`;
  // status lamps
  g+=`<text x="356" y="${y3+16}" font-size="8" fill="${S.lg?'#2F9E5B':'#8E99A4'}">${S.lg?'● lit':'○ off'}</text><text x="356" y="${y4+16}" font-size="8" fill="${S.lr?'#C8362A':'#8E99A4'}">${S.lr?'● lit':'○ off'}</text>`;
  // log
  g+=`<text x="8" y="246" font-weight="700">Readings and notes</text>`;let yy=260;
  S.log.slice(-7).forEach(m=>{g+=`<text x="8" y="${yy}" font-size="8.6">${m.replace(/&/g,'&amp;').replace(/</g,'&lt;').slice(0,104)}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const f=S.fixed?'':S.f;const V=S.V||{};const hot=n=>V[n]>100?'#C8362A':'#B9C1C9';
  g+=polyS([[-12,-2,0],[17,-2,0],[17,6,0],[-12,6,0]],`fill="currentColor" opacity=".05"`);
  g+=part(1,boxS(-10,6,-1.6,-1,0,14,['#DCE0E4','#A3ADB7','#E8EBEE']));
  // wire duct
  g+=boxS(-9.6,5.6,-1,-0.4,3.6,4.4,['#B9C1C9','#8E99A4','#C8CDD2'])+boxS(-9.6,5.6,-1,-0.4,10.4,11,['#B9C1C9','#8E99A4','#C8CDD2']);
  g+=part(2,boxS(-9,-6,-1,0.4,11.4,13.6,['#6E7F90','#3A4048','#5B6670'])+tYp(-7.5,0.42,12.2,'CPT',1,'#C8D0D7'));
  g+=part(3,boxS(-5,-4,-1,0.6,11.4,13.2,[f==='F1'&&!S.fixed?'#8E99A4':'#E8E8E8','#A3ADB7','#DCE0E4'])+polyS([[-4.8,0.62,12],[-4.2,0.62,12],[-4.2,0.62,12.6],[-4.8,0.62,12.6]],`fill="${f==='F1'?'#2A3036':'#E0533A'}"`));
  g+=part(4,boxS(-2,-0.4,-1,0.4,11.4,13.2,['#E2C25A','#B08D1C','#C9A227'])+polyS(circ(-1.2,12.8,0.15,6).map(p=>[p[0],0.42,p[2]]),`fill="${S.CR?'#E0533A':'#5B6670'}"`)+tYp(-1.2,0.42,11.8,'CR1',0.8,'#3A4048'));
  g+=part(5,boxS(1,4,-1,0.6,7.6,11,['#6E9BC9','#3D6A99','#4E7DB0'])+polyS([[2,0.62,9],[3,0.62,9],[3,0.62,10],[2,0.62,10]],`fill="${S.M?'#2F9E5B':'#2A3036'}"`)+tYp(2.5,0.62,8.2,'M',1.2,'#FFFFFF')+boxS(4,4.6,-1,0.4,8,10.6,[f==='F6'?'#9AA3AC':'#C8D0D7','#8E99A4','#A3ADB7']));
  g+=part(6,boxS(1,4,-1,0.6,5.4,7.6,['#DCC06A','#9C7C17','#C9A227'])+boxS(1.6,2.2,0.6,f==='F5'?1.3:0.75,6.8,7.2,[f==='F5'?'#E0533A':'#3A4048','#2A3036','#3A4048'])+tYp(3,0.62,5.8,'OL',0.9,'#3A4048'));
  // terminal strip
  g+=part(7,(()=>{let s='';['X1','1','2','3','4','5','6','7','8','X2'].forEach((n,i)=>{const x=-8.6+i*1.4;s+=boxS(x,x+1.2,-1,0.4,0.6,2,[S.probe===n?'#E2C25A':'#DCE2E6','#A3ADB7','#C8D0D7'])+tYp(x+0.6,0.42,1,n,0.7,'#2A3036');});return s;})());
  // internal wires (hot shown red)
  const wireP=(pts,n)=>`<path d="${path3(pts)}" fill="none" stroke="${hot(n)}" stroke-width=".9"/>`;
  g+=part(8,wireP([[-7.5,-0.5,11.4],[-7.5,-0.5,4.4],[-8,-0.5,2]],'X1')+wireP([[-4.5,-0.5,11.4],[-4.5,-0.5,4.4],[-6.6,-0.5,2]],'1')+wireP([[-1.2,-0.5,11.4],[-1.2,-0.5,4.4],[-5.2,-0.5,2]],'2')+wireP([[2.4,-0.5,7.6],[2.4,-0.5,4.4],[-3.8,-0.5,2]],'3')+wireP([[3.2,-0.5,5.4],[3.2,-0.5,4.4],[-2.4,-0.5,2]],'4')+polyS([[-6.3,0.42,4.6],[-5.7,0.42,4.6],[-5.7,0.42,5.2],[-6.3,0.42,5.2]],`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".3"`));
  // field cables
  g+=`<path d="${path3([[-6,0.2,0.6],[-6,4,0.1],[9,4,0.1],[9.6,2,0.2]])}" fill="none" stroke="#3A4048" stroke-width="1.2"/><path d="${path3([[-1,0.2,0.6],[-1,3,0.1],[14,3,0.1],[14,0.6,0.4]])}" fill="none" stroke="#3A4048" stroke-width="1.2"/><path d="${path3([[2.5,0.2,5.4],[2.5,1,0.2],[9,1,0.2],[9,-3,0.4]])}" fill="none" stroke="#2A3036" stroke-width="1.6"/>`;
  // operator station
  g+=part(9,boxS(9,11,1,2.5,6,12,['#8E99A4','#5B6670','#6E7F90'])+polyS(circ(9.6,10.8,0.4,12).map(p=>[p[0],2.52,p[2]]),`fill="${S.stop?'#8E2020':'#C8362A'}"`)+polyS(circ(10.4,10.8,0.4,12).map(p=>[p[0],2.52,p[2]]),`fill="${S.start?'#1E6B3A':'#2F9E5B'}"`)+polyS(circ(9.6,8.4,0.38,12).map(p=>[p[0],2.52,p[2]]),`fill="${S.lr?'#FF5A44':'#5A2A26'}"`)+polyS(circ(10.4,8.4,0.38,12).map(p=>[p[0],2.52,p[2]]),`fill="${S.lg?'#5FEA8E':'#24442F'}"`)+tYp(10,2.53,7.2,'STOPPED RUN',0.45,'#F4F4F2')+tYp(10,2.53,9.7,'STOP START',0.45,'#F4F4F2'));
  // guard and LS1
  g+=polyS([[12,-1,0.2],[16,-1,0.2],[16,-1,4.6],[12,-1,4.6]],`fill="#E2C25A" opacity="${S.guard?0.45:0.15}" stroke="#9C7C17" stroke-width=".7"`);
  g+=part(10,boxS(13.6,14.4,0,0.8,3,4.6,[f==='F3'?'#E0533A':'#C9A227','#9C7C17','#B08D1C'])+boxS(13.8,14.2,-0.9,0,3.6,4,[S.guard?'#3A4048':'#8E99A4','#2A3036','#3A4048']));
  // motor
  g+=part(11,polyS(xCyl(9,13,-3,1.6,1.4),`fill="${S.run?'#6E9BC9':'#5D8BBB'}" ${ES}`)+polyS(xEnd(13,-3,1.6,1.4),`fill="#3D6A99" ${ES}`)+(S.run?tYp(11,-1.58,3.4,'RUNNING',0.9,'#2F9E5B'):'')+(S.run&&!RM?`<path d="${path3([[13.05,-3+Math.cos(S.pos)*0.9,1.6+Math.sin(S.pos)*0.9],[13.05,-3-Math.cos(S.pos)*0.9,1.6-Math.sin(S.pos)*0.9]])}" stroke="#C8D0D7" stroke-width="1"/>`:''));
  // meter
  const idx=['X1','1','2','3','4','5','6','7','8','X2'].indexOf(S.probe),px=-8+idx*1.4;
  g+=part(12,boxS(-4,-2,3,4.6,0,2.8,['#E2C25A','#B08D1C','#C9A227'])+polyS([[-3.8,4.62,1.5],[-2.2,4.62,1.5],[-2.2,4.62,2.5],[-3.8,4.62,2.5]],`fill="#9FD3B0"`)+tYp(-3,4.63,1.75,(V[S.probe]>100?'120':'0')+'V',0.65,'#1E2A22')+`<path d="${path3([[-3.4,3,0.6],[(-3.4+px)/2,2,0.3],[px,0.42,1.4]])}" fill="none" stroke="#C8362A" stroke-width=".7"/><path d="${path3([[-2.6,3,0.6],[1,2,0.3],[4.6,0.42,1.4]])}" fill="none" stroke="#2A3036" stroke-width=".7"/>`);
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const V=S.V||{};$('roV').textContent=`${S.probe}→X2 ${V[S.probe]>100?'120 V':'0 V'}`;$('roM').textContent=S.run?'Running':'Stopped';$('roR').textContent=S.reads+(S.wrong?' · '+S.wrong+' wrong':'');$('roJ').textContent='#'+S.job+(S.fixed?' · fixed':' · open');
  const n=[];let cls='ok';
  if(S.fixed&&S.run)n.push(`Fixed: ${FAULTS[S.f]}. ${S.reads<=5&&!S.wrong?'Nice: you followed the voltage straight to it.':'Tip: start in the middle of the dead rung and halve it each time.'} Release START: it should keep running. Press New job for another fault.`);
  else if(S.fixed)n.push('Repaired. Hold START to test.');
  else{cls=S.wrong?'warn':'ok';n.push(S.reads?'Find where the voltage changes from 120 V to 0 V along the rung. The fault is between those two wire numbers.':'Read the lights first, then hold START and tap wire numbers on the schematic to measure each one to X2.');}
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(5,false);
})();
