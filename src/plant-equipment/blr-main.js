const G=2.2;
//@COMMON
const WAT='#7FB2DD',STM='#F3E3E3',GAS='#C9846A',FLM='#FFB347';
initSvg([[-28,-12,-14],[24,-12,-14],[24,8,-14],[-28,8,-14]]);
CO={L:-86,R:86,top:-62,bot:62,gap:14};
const S={on:false,P:95,L:55,f:0,feed:false,lock:'',dry:false,tds:2500,t:0,ph:0,lwStuck:0,tr:{P:[],L:[],F:[]},trT:0,bd:0,prevP:95,swell:0};
const cfg=()=>({dem:+$('dem').value,o2:+$('o2').value,sb:+$('sb').value,fp:$('fp').checked,lw:$('lw').checked,sc:$('sc').checked});
PARTS=[
{n:1,name:'Burner and blower',c:'#5B6670',a:()=>[-22,0,1],does:'Mixes fuel with fan air and fires into the furnace; modulates from low to high fire.',fails:'Air/fuel linkage slips: CO or wasted heat.',tip:'Check O₂ and CO at low, mid and high fire.',spec:'Gas, 12.5 MMBtu/h, 4:1 turndown.'},
{n:2,name:'Furnace (first pass)',c:FLM,a:()=>[-6,0,-3],does:'Large corrugated tube where the flame burns; radiant heat transfer.',fails:'Overheats and bulges if scaled or low on water.',tip:'Inspect for bulges at every internal inspection.',spec:'—'},
{n:3,name:'Wetback turnaround',c:'#A3ADB7',a:()=>[15.2,0,-2],does:'Water-cooled chamber where the gases turn into the second pass.',fails:'Refractory dryback types crack their rear wall.',tip:'—',spec:'—'},
{n:4,name:'Second-pass tubes',c:GAS,a:()=>[2,0,2.5],does:'Gases flow forward through these tubes.',fails:'Soot inside, scale outside; leaking tube ends.',tip:'Brush the tubes if stack temperature climbs.',spec:'2½ in tubes.'},
{n:5,name:'Third-pass tubes',c:'#B9A08F',a:()=>[8,0,5.5],does:'Last pass back to the rear and the stack.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Smoke boxes and doors',c:'#8E99A4',a:()=>[-17.5,0,7],does:'Hinged front and rear doors that turn the gas and give access to the tubes.',fails:'Leaking door gaskets: gas leaks, poor efficiency.',tip:'—',spec:'—'},
{n:7,name:'Stack',c:'#8E99A4',a:()=>[17.5,0,15],does:'Takes flue gas away; the stack thermometer is the efficiency check.',fails:'Downdraft; condensation at low fire.',tip:'Stack temp about 100 °F above steam temperature is good.',spec:'—'},
{n:8,name:'Shell and water',c:WAT,a:()=>[-8,0,-8],does:'Pressure vessel full of water surrounding the tubes.',fails:'Scale and sludge on the bottom.',tip:'—',spec:'ASME Section I, 150 psi design.'},
{n:9,name:'Steam space and main steam valve',c:STM,a:()=>[-4,0,11],does:'Steam collects above the water and leaves for the plant.',fails:'Opening it fast on a cold header: water hammer.',tip:'Crack it open slowly and warm the header.',spec:'—'},
{n:10,name:'Gauge glass',c:'#DDEBF6',a:()=>[-18.5,2,7],does:'Shows the real water level.',fails:'Plugged connections show a false level.',tip:'Blow it down daily; the level should return quickly.',spec:'—'},
{n:11,name:'Low-water cutoff',c:'#2F9E5B',a:()=>[-18.5,-4,9],does:'Float chamber that shuts off the burner on low water; also starts the feed pump.',fails:'Float jammed by sludge: no protection against a dry fire.',tip:'Blow down daily and watch the burner shut off.',spec:'Plus manual-reset auxiliary cutoff.'},
{n:12,name:'Pressure controls and gauge',c:'#F4F1EA',a:()=>[-9,0,12],does:'Operating control modulates the burner; a high-limit switch locks it out.',fails:'—',tip:'Siphon loop protects them from live steam.',spec:'Set 100 psi; high limit 130.'},
{n:13,name:'Safety valve',c:'#C9A227',a:()=>[6,0,12.6],does:'Opens at 150 psi to protect the shell.',fails:'Never plug, gag or adjust it.',tip:'Must be able to relieve the full output of the burner.',spec:'ASME stamped. A boiler with more than 500 ft² of heating surface needs two or more.'},
{n:14,name:'Feedwater pump and check valve',c:'#4E7DB0',a:()=>[-22,4,-11],does:'Pumps treated water into the boiler when the level falls.',fails:'Pump fails or cavitates on hot feed: level falls.',tip:'Feed from a deaerator at 220 °F or more.',spec:'—'},
{n:15,name:'Bottom blowdown',c:'#5B6670',a:()=>[11,0,-11],does:'Quick-opening valves drain sludge from the bottom.',fails:'—',tip:'Open quick-opening valve first, slow valve last; never leave unattended.',spec:'—'},
{n:16,name:'Surface blowdown',c:'#5B6670',a:()=>[2,0,7.6],does:'Continuously skims water just below the surface to control TDS.',fails:'Too little: foaming and carryover. Too much: wasted heat and chemicals.',tip:'Recover the heat with a flash tank and heat exchanger.',spec:'—'}];
wireUI();legend();
$('bRun').addEventListener('click',()=>{if(S.dry){S.dry=false;S.lock='';S.L=55;S.Lm=55;S.swell=0;S.P=60;S.on=false;}else S.on=!S.on;btn();});
$('bBD').addEventListener('click',()=>{S.bd=3;});
$('bLW').addEventListener('click',()=>{S.lwBD=2;if(S.lwStuck>0)S.lwStuck=Math.max(0,S.lwStuck-0.6);});
$('bRst').addEventListener('click',()=>{if(S.L>30&&!S.dry){S.lock='';}});
function btn(){$('bRun').textContent=S.dry?'Repair and refill':S.on?'Stop burner':'Start burner';}
// ---------- model ----------
function step(dt){const c=cfg();const sdt=dt*2;S.t+=sdt;
  if(c.lw)S.lwStuck=Math.min(1,S.lwStuck+sdt*0.05);else S.lwStuck=Math.max(0,S.lwStuck-sdt*0.2);
  const lwOK=S.lwStuck<0.5;
  if(S.L<25&&lwOK&&!S.lock)S.lock='lw';if(S.L<18&&lwOK)S.lock='lw2';
  if(S.P>130)S.lock=S.lock||'hp';
  const firing=S.on&&!S.lock&&!S.dry;
  const tgt=firing?Math.max(0.25,Math.min(1,0.5+(100-S.P)*0.08+(c.dem/10000-0.5))):0;S.f+=(tgt-S.f)*Math.min(1,sdt*0.8);if(!firing)S.f=Math.max(0,S.f-sdt*2);
  const Tst=380+120*S.f+(c.sc?90:0)+Math.max(0,c.o2-3)*6;S.Tst=S.f>0.01?Tst:S.Tst?S.Tst+(150-S.Tst)*sdt*0.05:150;
  let eff=0.84-(Tst-430)*0.00025-Math.max(0,c.o2-3)*0.006-(c.o2<1.2?0.03:0);S.eff=eff;
  const Qin=S.f*12.5e6,steam=Qin*eff/1000;S.steam=steam;
  S.CO=c.o2<1.5?(1.5-c.o2)*900+40:c.o2<2?60:15;
  // pressure
  const sv=S.P>150?(S.P-150)*1500:0;S.sv=sv>0;
  const dem=c.dem*Math.min(1,S.P/40);S.demA=dem;const dP=(steam-dem-sv)*0.0012*sdt;S.P=Math.max(0,S.P+dP);
  // level: feed control
  if(S.L<45)S.feed=true;if(S.L>60)S.feed=false;const feed=(S.feed&&!c.fp)?14000:0;S.feedOn=feed>0;
  const bdLoss=(S.bd>0?20000:0)+steam*c.sb/100;if(S.bd>0)S.bd-=dt;
  S.swell+=(-dP/Math.max(sdt,1e-6)*1.2-S.swell)*Math.min(1,sdt*1.5);
  S.Lm=(S.Lm??S.L)+(feed-steam-bdLoss)*0.00045*sdt;S.Lm=Math.max(0,Math.min(100,S.Lm));S.L=Math.max(0,Math.min(100,S.Lm+S.swell));
  if(S.L<8&&firing){S.dry=true;btn();}
  // TDS
  const eq=100/Math.max(0.005,c.sb/100)+(S.bd>0?0:0);S.tds+=(Math.min(9000,eq)-S.tds)*Math.min(1,sdt*0.02);if(S.bd>0)S.tds-=sdt*200;
  if(!RM)S.ph+=dt;
  if(S.t-S.trT>0.5){S.trT=S.t;for(const [k,v] of [['P',S.P],['L',S.L],['F',S.f]]){S.tr[k].push(v);if(S.tr[k].length>120)S.tr[k].shift();}}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const x0=50,x1=500;
  const p0=14,p1=84;g=trend(g,S.tr.P,x0,x1,p0,p1,60,160,'#B4235A',2);for(const [v,l] of [[100,'set 100'],[150,'safety 150']])g+=`<line x1="${x0}" y1="${p1-(v-60)/100*(p1-p0)}" x2="${x1}" y2="${p1-(v-60)/100*(p1-p0)}" stroke="currentColor" opacity=".25" stroke-dasharray="3 3"/><text x="${x1+4}" y="${p1-(v-60)/100*(p1-p0)+3}">${l}</text>`;
  g+=`<text x="${x0}" y="${p0-3}" fill="#B4235A">steam pressure, psig</text>`;
  const l0=104,l1=170;g=trend(g,S.tr.L,x0,x1,l0,l1,0,100,'#3E86C9',2);for(const [v,l,col] of [[25,'LWCO 25%','#B4235A'],[45,'pump on','#2F9E5B'],[60,'pump off','#2F9E5B']])g+=`<line x1="${x0}" y1="${l1-v/100*(l1-l0)}" x2="${x1}" y2="${l1-v/100*(l1-l0)}" stroke="${col}" opacity=".5" stroke-dasharray="3 3"/><text x="${x1+4}" y="${l1-v/100*(l1-l0)+3}" fill="${col}">${l}</text>`;
  g+=`<text x="${x0}" y="${l0-3}" fill="#3E86C9">gauge glass level, %</text>`;
  const f0=190,f1=232;g=trend(g,S.tr.F,x0,x1,f0,f1,0,1,'#E08A2A',2);g+=`<text x="${x0}" y="${f0-3}" fill="#E08A2A">firing rate</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const ph=S.ph;const lz=5.6+S.L/100*3.2;const wz=Math.min(8.4,lz);
  g+=boxS(-16,16,-6,4,-13.5,-12.2,STEEL3)+boxS(-12,-9,-6,0,-12.2,-8.6,STEEL3)+boxS(9,12,-6,0,-12.2,-8.6,STEEL3);
  // stack back
  // shell back
  g+=part(8,polyS(xH(-16,16,9),`fill="${C.steel}" ${ES}`));
  // water & steam in section
  g+=part(8,rY(-16,16,-8.6,wz,`fill="${lerpC(WAT,'#B9A36E',Math.max(0,(S.tds-3500)/5000))}"`));
  g+=part(9,rY(-16,16,wz,8.6,`fill="${STM}"`));
  if(S.tds>3500&&S.f>0.1)g+=part(9,rY(-16,16,wz,wz+0.6,`fill="#FFFFFF" opacity=".8"`));
  // boiling bubbles
  if(S.f>0.05)for(let k=0;k<10;k++){const x=-14+k*3,p=(S.t*0.8+k*0.17)%1;g+=polyS(circ(x,-6+p*(wz+6),0.25,6),`fill="#FFFFFF" opacity="${0.4+0.4*S.f}"`);}
  // furnace
  const scl=c.sc?0.35:0;
  g+=part(2,rY(-16,14,-6.3,0.3,`fill="#E7DCD3"`)+(S.f>0.02?polyS([[-16,0,-3],[-16+4,0,-5.4],[-16+4+18*S.f,0,-3.4],[-16+4+22*S.f,0,-3],[-16+4+18*S.f,0,-2.6],[-12,0,-0.6]],`fill="${c.o2<1.5?'#E8A23A':FLM}" opacity="${0.6+0.3*Math.sin(S.t*20)}"`):'')+cutY(-16,14,-6.6,-6.3)+cutY(-16,14,0.3,0.6)+(scl?rY(-16,14,-6.6-scl,-6.6,`fill="#8B6B3E"`)+rY(-16,14,0.6,0.6+scl,`fill="#8B6B3E"`):''));
  // wetback
  g+=part(3,rY(14,15.6,-6.6,3.6,`fill="${GAS}" opacity="${S.f>0.02?0.9:0.3}"`)+cutY(15.6,16,-7,4)+cutY(13.6,14,0.6,1.4));
  // tubes
  for(const [z,pn,col] of [[1.8,4,GAS],[2.9,4,GAS],[4.6,5,'#B9A08F'],[5.7,5,'#B9A08F']]){g+=part(pn,rY(-16,14,z-0.35,z+0.35,`fill="${S.f>0.02?col:'#D9D2CC'}"`)+rY(-16,14,z+0.35,z+0.45,`fill="#7E8893"`)+rY(-16,14,z-0.45,z-0.35,`fill="#7E8893"`)+(scl?rY(-16,14,z+0.45,z+0.45+scl*0.6,`fill="#8B6B3E"`):''));}
  if(S.f>0.02)g+=flow([[-15,0,-3],[13,0,-3],[15,0,0],[13,0,2.3],[-15,0,2.3],[-17.5,0,3.6],[-15,0,5.2],[13,0,5.2],[16.4,0,8.6]],'#fff',0.8,ph*10*S.f);
  // shell section
  g+=part(8,cutY(-16,16,8.6,9.2)+cutY(-16,16,-9.2,-8.6));
  // tubesheets
  g+=part(8,cutY(-16.6,-16,-9.2,9.2)+cutY(16,16.6,-9.2,0.6));
  // front smokebox + rear box
  g+=part(6,boxS(-19,-16.6,-6,0,1.2,8,DARK3)+rY(-19,-16.6,1.2,8,`fill="${S.f>0.02?GAS:'#D9D2CC'}" opacity=".7"`)+boxS(16.6,19,-6,0,4,9.2,DARK3)+rY(16.6,19,4,9.2,`fill="${S.f>0.02?'#B9A08F':'#D9D2CC'}" opacity=".7"`));
  // stack
  g+=part(7,polyS(zCyl(17.8,-3,1.6,9.2,19),`fill="#8E99A4" ${ES}`)+polyS(zEnd(17.8,-3,19,1.6),`fill="#5B6670" ${ES}`)+tYp(17.8,-1.3,14,Math.round(S.Tst||150)+'°F',1.3,'#fff')+(S.CO>200&&S.f>0.05?`<path d="${path3([[17.8,-3,19.5],[18.6,-3,21],[17.6,-3,22.6]])}" stroke="#5B5B5B" stroke-width="3" fill="none" opacity=".6"/>`:''));
  // burner
  g+=part(1,boxS(-25,-19,-4,4,-6,1.4,DARK3)+polyS(xCyl(-26,-25,0,-1,2.6),`fill="#5B6670" ${ES}`)+polyS(xEnd(-26,0,-1,2.6),`fill="#7E8893" ${ES}`)+(()=>{let s='';if(S.f>0.02)for(let k=0;k<4;k++){const a=S.t*20+k*1.57;s+=`<path d="${path3([[-26.05,0,-1],[-26.05,2.2*Math.cos(a),-1+2.2*Math.sin(a)]])}" stroke="#C8D0D7" stroke-width="1"/>`;}return s;})()+tYp(-22,4.05,-2,S.lock?'LOCKOUT':S.f>0.02?Math.round(S.f*100)+'%':'OFF',1.4,S.lock?'#FFD24A':'#fff'));
  // steam valve and gauge, safety
  g+=part(9,pipe([[-4,0,9.2],[-4,0,13.6],[-4,-6,13.6]],STM,1.6)+boxS(-4.8,-3.2,-0.8,0.8,10.6,12,DARK3)+tYp(-4,-6,14.6,'TO PLANT',1.2,'currentColor'));
  g+=part(12,pipe([[-9,0,9.2],[-9,0,11]],'#8E99A4',0.9)+polyS(arc(a=>[-9+1.3*Math.cos(a),0.2,12.4+1.3*Math.sin(a)],0,360,18),`fill="#F4F1EA" ${ES}`)+(()=>{const f=Math.min(1,S.P/200),a=(225-270*f)*D;return `<path d="${path3([[-9,0.3,12.4],[-9+1*Math.cos(a),0.3,12.4+1*Math.sin(a)]])}" stroke="#B4235A" stroke-width=".8"/>`;})()+tYp(-9,0.3,10.4,Math.round(S.P)+' psi',1.1,'#2a2f35'));
  g+=part(13,pipe([[6,0,9.2],[6,0,10.4]],'#8E99A4',1)+boxS(5.2,6.8,-0.8,0.8,10.4,12.6,YEL3)+(S.sv?`<path d="${path3([[6,0,12.8],[5.4,0,14.6],[6.4,0,16.4]])}" stroke="#FFFFFF" stroke-width="2.4" fill="none"/>`:''));
  // gauge glass & LWCO
  g+=part(10,pipe([[-16.6,2,4.4],[-18.5,2,4.4]],'#8E99A4',0.8)+pipe([[-16.6,2,9.4],[-18.5,2,9.4]],'#8E99A4',0.8)+polyS(zCyl(-18.5,2,0.5,4.4,9.4),`fill="#F3F7FB" stroke="#5B6670" stroke-width=".4"`)+polyS(zCyl(-18.5,2,0.45,4.4,Math.max(4.4,lz)),`fill="${WAT}"`));
  g+=part(11,pipe([[-16.6,-4,4],[-18.5,-4,4]],'#8E99A4',0.8)+pipe([[-16.6,-4,9.4],[-18.5,-4,9.4]],'#8E99A4',0.8)+polyS(zCyl(-18.5,-4,1.1,4,9.4),`fill="${S.lwStuck>0.5?'#8B6B3E':'#2F9E5B'}" ${ES}`)+pipe([[-18.5,-4,4],[-18.5,-4,2.6]],'#5B6670',0.8)+(S.lwBD>0?(S.lwBD-=0.016,`<path d="${path3([[-18.5,-4,2.4],[-18,-4,0.6]])}" stroke="#7FB2DD" stroke-width="1.6"/>`):''));
  // feed pump
  g+=part(14,boxS(-25,-20,2,6,-12.2,-9.6,BLUE3)+pipe([[-20,4,-10.8],[-14,4,-10.8],[-14,0,-10.8],[-14,0,-9.2]],S.feedOn?WAT:'#D5DADF',1.2)+boxS(-15,-13,3.2,4.8,-11.6,-10,DARK3)+tYp(-22.5,6.05,-11,S.feedOn?'ON':'OFF',1.2,'#fff'));
  // blowdowns
  g+=part(15,pipe([[11,0,-9.2],[11,0,-11.6],[14,0,-11.6]],S.bd>0?WAT:'#8E99A4',1)+boxS(11.6,12.8,-0.6,0.6,-12.2,-11,DARK3));
  g+=part(16,pipe([[2,0,wz-0.4],[2,0,7.6],[2,-6,7.6]],c.sb>0?WAT:'#8E99A4',0.8));
  if(S.dry)g+=tYp(-16,0.1,-15.6,'DRY FIRE: TUBES OVERHEATED',2,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg();$('demV').textContent=c.dem.toLocaleString()+' lb/h';$('o2V').textContent=c.o2.toFixed(1)+'% O₂';$('sbV').textContent=c.sb+'% of steam';
  $('roP').textContent=Math.round(S.P)+' psig';$('roL').textContent=Math.round(S.L)+'%';$('roE').textContent=Math.round(S.Tst||150)+' °F · '+(S.f>0.02?Math.round(S.eff*100)+'%':'—');$('roC').textContent=(S.f>0.02?Math.round(S.CO):0)+' ppm · '+Math.round(S.tds)+' ppm';
  const n=[];let cls='ok';
  if(S.dry){cls='warn';n.push('DRY FIRE. The level fell below the tubes with the burner firing and the low-water cutoff didn\'t stop it. Tubes and furnace are overheated and may be distorted; the boiler must be inspected before use. Do NOT add feedwater to a hot dry boiler.');}
  else if(S.lock==='lw'||S.lock==='lw2'){cls='warn';n.push(`Low-water cutoff tripped the burner at ${Math.round(S.L)}%. ${c.fp?'The feedwater pump has failed: fix it, restore the level, then reset.':'Restore the level, then reset.'}`);}
  else if(S.lock==='hp'){cls='warn';n.push('High-pressure limit tripped the burner.');}
  if(!S.dry&&S.lwStuck>0.5){cls='warn';n.push('The low-water cutoff float is jammed with sludge: it won\'t trip on low water. Blow it down now (and daily).');}
  if(S.on&&!S.lock&&!S.dry){
    if(c.fp&&S.L<45){cls='warn';n.push('Feedwater pump failed: the level is falling.');}
    if(c.dem>S.steam+500&&S.f>0.95){cls='warn';n.push('Demand is more than the boiler can make at high fire: pressure is falling.');}
    if(c.o2<1.5){cls='warn';n.push(`Too little air: ${Math.round(S.CO)} ppm CO and soot. Dangerous; increase air.`);}
    if(c.o2>5)n.push(`Lots of excess air (${c.o2}% O₂): heat is going up the stack. Efficiency ${Math.round(S.eff*100)}%.`);
    if(c.sc){cls='warn';n.push(`Scale on the water side: stack temperature ${Math.round(S.Tst)} °F, efficiency down, and the furnace metal runs much hotter. Check the water treatment.`);}
    if(S.tds>3500){cls='warn';n.push(`TDS ${Math.round(S.tds)} ppm: the water is foaming and carrying over into the steam. Increase surface blowdown.`);}
    if(c.sb>7)n.push('Heavy blowdown: TDS is low, but you\'re dumping hot treated water and fuel.');
    if(Math.abs(S.swell)>3)n.push(`Level ${S.swell>0?'swell':'shrink'}: a quick pressure change is making the water ${S.swell>0?'flash and rise':'collapse'}.`);
    if(S.sv)n.push('Safety valve lifting.');
    if(!n.length)n.push(`Firing at ${Math.round(S.f*100)}%, ${Math.round(S.steam).toLocaleString()} lb/h at ${Math.round(S.P)} psig; efficiency ${Math.round(S.eff*100)}%, level steady with the feed pump cycling.`);}
  else if(!S.on&&!n.length)n.push('Burner off. Start the burner, then vary the steam demand.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
