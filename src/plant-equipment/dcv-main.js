const G=3.0;
//@COMMON
const PRS='#E0533A',TNK='#3E86C9',TRP='#E8B04A',OIL0='#F2D27A';
initSvg([[-26,-8,-17],[20,-8,-17],[20,8,-17],[-26,8,-17]]);
CO={L:-95,R:77,top:-62,bot:62,gap:15};
const AC=12.57,AN=9.42,PS=2000,QP=10,STR=24;
const S={cmd:0,sp:0,spT:0,x:6,v:0,PA:800,PB:0,ce:'closed',lh:'cb',t:0,tr:{X:[],A:[],B:[],M:[]},trT:0,chat:0,pump:''};
const cfg=()=>({wt:+$('wt').value,fc:+$('fc').value,ps:$('ps').checked,sw:$('sw').checked,st:$('st').checked,cb:$('cb').checked});
PARTS=[
{n:1,name:'Valve body',c:'#A3ADB7',a:()=>[-8,0,10.8],does:'Cast or steel body with the spool bore and the P, T, A and B passages, bolted to a subplate.',fails:'—',tip:'Most industrial valves use the ISO 4401 (D03/D05) mounting pattern.',spec:'D05, 3,000 psi.'},
{n:2,name:'Spool',c:'#C8D0D7',a:()=>[-8+S.sp*1.5,0,8],does:'Ground steel spool whose lands open and close the paths between ports.',fails:'Worn: leaks across the lands. Varnished: sticks.',tip:'Clean oil is what keeps spools working.',spec:'Clearance about 0.0005 in.'},
{n:3,name:'Solenoid A',c:'#C9A227',a:()=>[-18,0,9],does:'Pushes the spool to connect P→A (raise).',fails:'Burned coil from too much voltage, heat or moisture. AC coils also burn out on low voltage or a stuck spool.',tip:'Check resistance and voltage; use the manual override pin to test the valve.',spec:'24 VDC wet-pin.'},
{n:4,name:'Solenoid B',c:'#C9A227',a:()=>[2,0,9],does:'Pushes the spool to connect P→B (lower).',fails:'—',tip:'—',spec:'—'},
{n:5,name:'Centring springs',c:'#5B6670',a:()=>[-14,0,7.4],does:'Return the spool to centre when both solenoids are off.',fails:'Broken spring: spool doesn\'t centre.',tip:'—',spec:'—'},
{n:6,name:'Meter-out flow control',c:'#5D8BBB',a:()=>[3.2,0,-1.6],does:'Needle restriction on the cap line with a free-flow check: controls lowering speed.',fails:'Wide open: nothing controls a falling load.',tip:'Lock the setting once adjusted.',spec:'—'},
{n:7,name:()=>({none:'(no load-holding valve)',poc:'Pilot-operated check valve',cb:'Counterbalance valve'})[S.lh],c:'#2F9E5B',a:()=>[6.4,0,-12],does:()=>({none:'Without one, only the spool lands hold the load.',poc:'Leak-tight check; the B-line pilot opens it for lowering.',cb:'Pilot-assisted relief set above the load pressure: holds it and meters it down smoothly.'})[S.lh],fails:'Dirt on the seat: drift. Wrong setting: chatter or drops.',tip:'Mount it directly on the cylinder port.',spec:()=>S.lh==='cb'?'Set 1.3× load pressure, 3:1 pilot.':'4:1 pilot.'},
{n:8,name:'Cylinder barrel',c:'#A3ADB7',a:()=>[12.4,0,-8],does:'Honed tube the piston runs in; end caps held by tie rods or welds.',fails:'Scored bore from dirt.',tip:'—',spec:'4 in bore, 24 in stroke.'},
{n:9,name:'Piston and seals',c:'#5B6670',a:()=>[10,0,pz()],does:'Separates cap and rod ends; seals and wear bands.',fails:'Seal bypass: drift and slow, hot.',tip:'Bypass test: bottom out, open the other port, look for flow.',spec:'—'},
{n:10,name:'Rod, rod seal and wiper',c:'#D3D9DE',a:()=>[10,0,4.6],does:'Chrome rod; the gland seals it and wipes dirt off on retraction.',fails:'Pitted or bent rod cuts the seals: weeping oil.',tip:'—',spec:'2 in rod.'},
{n:11,name:'Pressure gauges',c:'#F4F1EA',a:()=>[6.2,0,-6],does:'Show cap-end and rod-end pressure: the quickest way to diagnose a cylinder circuit.',fails:'—',tip:'Fit test points (minimess) on both ports.',spec:'0–5,000 psi.'},
{n:12,name:'Load',c:'#8E99A4',a:()=>[10,-3,rt()+2],does:'Weight being lifted: pushes oil out of the cap end when lowering.',fails:'—',tip:'Never work under a hydraulically held load.',spec:'—'},
{n:13,name:'Supply and tank lines',c:PRS,a:()=>[-20,0,2.4],does:'Pressure and return lines from the power unit.',fails:'—',tip:'—',spec:'10 gpm at 2,000 psi.'}];
const pz=()=>-12.6+S.x/STR*13.5;const rt=()=>pz()+17;
wireUI();legend();
seg('data-ce',v=>{S.ce=v;});seg('data-lh',v=>{S.lh=v;legend();showDetail();});
$('bA').addEventListener('click',()=>{S.cmd=1;S.spT=S.t;});$('bB').addEventListener('click',()=>{S.cmd=-1;S.spT=S.t;});$('bO').addEventListener('click',()=>{S.cmd=0;S.spT=S.t;});
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;const W=c.wt;
  // spool position
  let tgt=S.cmd;if(S.cmd===1&&c.cb)tgt=0;
  if(c.st){if(S.t-S.spT>1.5)S.sp+=(tgt*(tgt===0?0:1)-S.sp)*Math.min(1,dt*3);if(tgt===0&&Math.abs(S.sp)<0.3&&Math.abs(S.sp)>0.05){}/* stays slightly off */}
  else S.sp+=(tgt-S.sp)*Math.min(1,dt*15);
  if(c.st&&tgt===0&&S.t-S.spT>1.5)S.sp=S.sp*0.0+Math.sign(S.sp||0)*0.15;
  const vp=QP*231/AC/60,vr=QP*231/AN/60,vfc=(c.fc/100)*15*231/AC/60;const pl=W/AC;
  let v=0,PA=pl,PB=0,pump='',chat=false,run=false;
  const m=Math.abs(S.sp)>0.6?Math.sign(S.sp):0;
  if(m===1){if(pl+40>PS){v=0;PA=PS;PB=0;pump='stalled: over relief';}else if(S.x>=STR){v=0;PA=PS;pump='end of stroke: over relief';}else{v=vp*(c.ps?0.85:1);PA=pl+40;PB=40;pump='to cap end';}}
  else if(m===-1){
    if(S.x<=0){v=0;PB=PS;PA=pl;pump='end of stroke: over relief';}
    else if(S.lh==='cb'){const set=1.3*pl+150;v=Math.min(vr,vfc);PA=set;PB=Math.max(150,(set-pl)*AC/AN/3+50);if(vfc<vr)PB=Math.min(PS,PB+(PS-PB)*(1-vfc/vr));pump='to rod end';}
    else{if(vfc>vr&&W>0){v=vfc;PB=0;PA=pl;pump='rod end starving';run=true;if(S.lh==='poc'){chat=true;v=vfc*(0.4+0.6*Math.abs(Math.sin(S.t*9)));}}else{v=vfc;PB=PS;PA=pl+PS*AN/AC;pump='over relief (meter-out)';}}
    v=-v;}
  else{// centre
    let d=0;const hold=S.lh!=='none';
    if(S.ce==='float'&&!hold)d=W>0?vfc:0;else if(!hold)d=(c.sw?0.12:0.004)*W/10000;
    if(c.ps&&(S.ce==='float'||c.sw))d+=0.035*W/10000;if(c.st&&Math.abs(S.sp)>0.1&&!hold)d+=0.15*W/10000;
    const lk=c.ps&&W>0&&!(S.ce==='float'||c.sw);v=-d;PA=lk?W/(AC-AN):pl;PB=lk?PA:c.ps?Math.min(PS*1.4,pl*AC/AN*0.3):0;S.lk=lk;pump=S.ce==='tandem'?'unloaded to tank (tandem)':S.ce==='float'?'blocked (float)':'over relief (closed centre)';}
  S.x=Math.max(0,Math.min(STR,S.x+v*dt));S.v=v;S.PA=PA;S.PB=PB;S.pump=pump;S.chat=chat;S.run=run;S.m=m;
  if(S.t-S.trT>0.15){S.trT=S.t;for(const [k,val] of [['X',S.x],['A',PA],['B',PB],['M',m]]){S.tr[k].push(val);if(S.tr[k].length>140)S.tr[k].shift();}}}
// ---------- chart ----------
function chart(){let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const x0=50,x1=500;
  g=trend(g,S.tr.X,x0,x1,14,74,0,24,'#2F9E5B',2);g+=`<text x="${x0}" y="10" fill="#2F9E5B">position, in (0 = down, 24 = up)</text>`;
  const y0=96,y1=176,PM=4500,Y=p=>y1-Math.min(PM,p)/PM*(y1-y0);g+=`<line x1="${x0}" y1="${Y(3000)}" x2="${x1}" y2="${Y(3000)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1+4}" y="${Y(3000)+3}" fill="#B4235A">3,000 rating</text>`;
  g=trend(g,S.tr.A,x0,x1,y0,y1,0,PM,PRS,2);g=trend(g,S.tr.B,x0,x1,y0,y1,0,PM,'#8E6FC1',2);g+=`<text x="${x0}" y="${y0-4}"><tspan fill="${PRS}">cap (A)</tspan> <tspan fill="#8E6FC1">rod (B)</tspan> psi</text>`;
  let s='';S.tr.M.forEach((m,i)=>{const X=x0+i/139*(x1-x0);if(m)s+=`<rect x="${X.toFixed(1)}" y="186" width="3.3" height="10" fill="${m>0?'#2F9E5B':'#3E86C9'}"/>`;});g+=s+`<text x="${x0}" y="212">valve: <tspan fill="#2F9E5B">raise</tspan> / <tspan fill="#3E86C9">lower</tspan></text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const m=S.m,pc=p=>lerpC(OIL0,PRS,Math.min(1,p/2500));
  // which ports connect
  const conn=m===1?{P:'A',B:'T'}:m===-1?{P:'B',A:'T'}:S.ce==='tandem'?{P:'T'}:S.ce==='float'?{A:'T',B:'T'}:{};
  const colPort={P:PRS,T:TNK,A:pc(S.PA),B:pc(S.PB)};
  // lines from HPU
  g+=part(13,pipe([[-24,0,3],[-8,0,3],[-8,0,6.2]],PRS,1.6)+pipe([[-24,0,1.4],[-12.4,0,1.4],[-12.4,0,6.2]],TNK,1.6)+pipe([[-12.4,0,1.4],[-3.6,0,1.4],[-3.6,0,6.2]],TNK,1.6)+tYp(-24,0.1,4.2,'P FROM HPU',1.2,'currentColor','start')+tYp(-24,0.1,0.2,'T',1.2,'currentColor','start'));
  // valve body
  g+=part(1,boxS(-15.6,-0.4,-3,0,6.2,11,STEEL3)+cutY(-15.6,-0.4,6.2,11));
  // chambers: T1 x -13.4..-11.4, B x -11..-9, P x -9..-7, A x -7..-5, T2 x -4.6..-2.6 (bore z 7.6..9.6)
  const ch=[['T',-13.4,-11.4],['B',-10.8,-9.2],['P',-8.8,-7.2],['A',-6.8,-5.2],['T',-4.6,-3]];
  for(const [p,a,b] of ch)g+=part(1,rY(a,b,7.6,9.6,`fill="${colPort[p]}"`));
  // spool lands
  const so=S.sp*1.5;let sp=rY(-14.6+so,-1.4+so,8.3,8.9,`fill="#C8D0D7" ${ES}`);
  for(const [a,b] of [[-15,-13.6],[-11.3,-10.7],[-9.3,-8.7] ,[-7.3,-6.7],[-5.1,-4.5],[-2.9,-1.5]]){}
  for(const [a,b] of [[-11.6,-10.4],[-7.6,-6.4],[-4.4,-3.2]].map(([a,b])=>[a+so,b+so]))sp+=rY(a,b,7.6,9.6,`fill="#C8D0D7" ${ES}`);
  // open path highlights
  for(const [f,t] of Object.entries(conn)){const xf=ch.find(q=>q[0]===f),xt=ch.find(q=>q[0]===t);if(xf&&xt)sp+=`<path d="${path3([[(xf[1]+xf[2])/2,0,9.2],[(xt[1]+xt[2])/2,0,9.2]])}" stroke="${colPort[f]}" stroke-width="1.6" stroke-dasharray="2 2" opacity=".9"/>`;}
  g+=part(2,sp);
  g+=part(5,`<path d="${path3([[-15.6,0,8.6],[-15,0,9.2],[-14.6,0,8],[-14.2,0,9.2],[-13.8,0,8.6]])}" stroke="#5B6670" stroke-width=".7" fill="none"/>`);
  const coil=(x0,x1,on,dead)=>boxS(x0,x1,-2.8,-0.2,6.6,10.6,dead?['#9A8C7A','#5A4A3A','#6E5E4E']:on?YEL3:DARK3);
  g+=part(3,coil(-20,-15.6,S.cmd===1,c.cb)+tYp(-17.8,-0.15,8.2,c.cb?'DEAD':S.cmd===1?'ON':'A',1.3,'#fff'));
  g+=part(4,coil(-0.4,4,S.cmd===-1,false)+tYp(1.8,-0.15,8.2,S.cmd===-1?'ON':'B',1.3,'#fff'));
  // lines to cylinder
  const aCol=pc(S.PA),bCol=pc(S.PB);
  g+=part(6,pipe([[-6,0,11],[-6,0,12.6],[3.2,0,12.6],[3.2,0,-11.8],[7.6,0,-11.8]],aCol,1.6)+boxS(2.4,4,-0.8,0.8,-3,-0.2,BLUE3)+tYp(3.2,0.85,-1.4,c.fc+'%',1.1,'#fff'));
  g+=part(7,S.lh==='none'?'':boxS(5.4,7.6,-0.9,0.9,-13,-10.6,GREEN3)+tYp(6.5,0.95,-11.8,S.lh==='cb'?'CB':'POC',1.1,'#fff')+pipe([[6.5,-0.9,-10.6],[6.5,-0.9,-9],[13.2,-0.9,-9]],'#8E99A4',0.6));
  g+=pipe([[-10,0,11],[-10,0,14],[13.6,0,14],[13.6,0,3.6],[12.4,0,3.6]],bCol,1.6);
  // gauges
  const gg=(x,z,p)=>polyS(arc(a=>[x+1.2*Math.cos(a),0.2,z+1.2*Math.sin(a)],0,360,16),`fill="#F4F1EA" ${ES}`)+(()=>{const f=Math.min(1,p/5000),a=(225-270*f)*D;return `<path d="${path3([[x,0.3,z],[x+0.95*Math.cos(a),0.3,z+0.95*Math.sin(a)]])}" stroke="${p>3000?'#B4235A':'#2a2f35'}" stroke-width=".8"/>`;})()+tYp(x,0.3,z-1.9,Math.round(p),1.1,p>3000?'#B4235A':'currentColor');
  g+=part(11,gg(5.6,-6.4,S.PA)+gg(15.6,1.6,S.PB));
  // cylinder
  const z0=-14,z1=4,P=pz(),R=2.2;
  g+=part(8,polyS(zH(10,R+0.3,z0,z1),`fill="${C.steel}" ${ES}`)+rY(10-R,10+R,z0,P-0.6,`fill="${pc(S.PA)}"`)+rY(10-R,10+R,P+0.6,z1,`fill="${pc(S.PB)}"`)+cutY(10-R-0.3,10-R,z0,z1)+cutY(10+R,10+R+0.3,z0,z1)+cutY(10-R-0.3,10+R+0.3,z0-0.6,z0)+cutY(10-R-0.3,10-1,z1,z1+0.8)+cutY(10+1,10+R+0.3,z1,z1+0.8));
  g+=part(9,rY(10-R,10+R,P-0.6,P+0.6,`fill="#8E99A4" ${ES}`)+rY(10-R,10-R+0.3,P-0.4,P+0.4,`fill="${c.ps?'#B4235A':'#2A2D30'}"`)+rY(10+R-0.3,10+R,P-0.4,P+0.4,`fill="${c.ps?'#B4235A':'#2A2D30'}"`));
  g+=part(10,rY(9,11,P+0.6,rt(),`fill="#D3D9DE" ${ES}`)+rY(9,9.2,z1,z1+0.8,`fill="#2A2D30"`)+rY(10.8,11,z1,z1+0.8,`fill="#2A2D30"`));
  const w=Math.min(1,c.wt/30000);g+=part(12,boxS(7.2-1.5*w,12.8+1.5*w,-3-1.5*w,1.5*w+0.5,rt(),rt()+2+2*w,DARK3)+tYp(10,1.5*w+0.55,rt()+0.8,Math.round(c.wt/1000)+'k lb',1.3,'#fff'));
  if(S.run)g+=tYp(10,0.1,rt()+5,'LOAD RUNNING AWAY',1.5,'#B4235A');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg();$('wtV').textContent=c.wt.toLocaleString()+' lb ('+Math.round(c.wt/AC)+' psi on the cap end)';$('fcV').textContent=c.fc+'% open';
  $('roX').textContent=S.x.toFixed(1)+' in · '+(S.v>=0?'+':'')+S.v.toFixed(2)+' in/s';$('roA').textContent=Math.round(S.PA)+' psi';$('roB').textContent=Math.round(S.PB)+' psi';$('roP').textContent=S.pump;
  const n=[];let cls='ok';const pl=c.wt/AC;
  if(S.cmd===1&&c.cb){cls='warn';n.push('Solenoid A is dead: the spool doesn\'t shift and nothing moves. Check the coil (open circuit), then use the manual override to prove the valve.');}
  if(c.st&&S.cmd!==0&&S.t-S.spT<1.5)n.push('Spool sticking: it shifts late…');
  if(c.st&&S.cmd===0){cls='warn';n.push('Varnished spool hasn\'t fully centred: it\'s still slightly open, so the cylinder creeps.');}
  if(S.m===1&&pl+40>PS){cls='warn';n.push(`Too heavy: the load needs ${Math.round(pl)} psi on the cap end but the relief is at 2,000. The cylinder stalls and the pump dumps over the relief.`);}
  if(S.m===-1&&S.run){cls='warn';n.push(S.lh==='poc'?'Lowering with a pilot-operated check and the flow control wide open: the load falls faster than the pump fills the rod end, pilot pressure collapses, the check slams shut, then reopens: violent chatter.':'Load running away: the flow control is too far open, so the load falls faster than the pump can fill the rod end. Nothing but that restriction is controlling it. Close the flow control or fit a counterbalance valve.');}
  if(S.m===0&&S.lk){cls='warn';n.push(`The piston seal leaks but both ports are blocked, so the cylinder locks and both gauges climb to load ÷ rod area: ${Math.round(S.PA)} psi${S.PA>3000?', above the 3,000 psi rating of the cylinder and hoses':''}. Never trust oil to hold a load: block it.`);}
  else if(S.PA>3000||S.PB>3000){cls='warn';n.push(`Pressure intensification: ${Math.round(Math.max(S.PA,S.PB))} psi, above the 3,000 psi rating of the cylinder and hoses. The restriction holds oil in the cap end, so the cap end carries the load pressure plus the pump\'s push from the rod side.`);}
  if(S.m===0){const d=-S.v;
    if(d>0.05&&S.ce==='float'&&S.lh==='none'){cls='warn';n.push('Float centre with no holding valve: A is open to tank, so the load just drops.');}
    else if(d>0.003){cls='warn';n.push(`Drifting down ${(d*60).toFixed(1)} in/min in neutral: ${c.ps?'oil is bypassing the piston seal (a holding valve can\'t stop that)':c.sw&&S.lh==='none'?'the worn spool leaks across its lands; a pilot-operated check or counterbalance valve on the cylinder would stop it':'leakage'}.`);}
    else if(!S.lk)n.push(`Holding at ${S.x.toFixed(1)} in with ${Math.round(S.PA)} psi trapped in the cap end${S.lh!=='none'?' behind the '+(S.lh==='cb'?'counterbalance valve':'pilot-operated check'):''}. Pump: ${S.pump}.`);}
  if(S.m===1&&!n.length&&S.x>=STR-0.01)n.push('At the top of the stroke: the cylinder has stopped, so the pump flow is going over the relief at 2,000 psi (heat). Release the valve.');
  if(S.m===1&&!n.length)n.push(`Raising at ${S.v.toFixed(1)} in/s: ${QP} gpm into the cap end; cap pressure ${Math.round(S.PA)} psi = load ÷ bore area.`);
  if(S.m===-1&&!S.run&&!n.length)n.push(S.lh==='cb'?`Lowering smoothly at ${Math.abs(S.v).toFixed(1)} in/s: the counterbalance valve meters cap oil out against its setting, with ${Math.round(S.PB)} psi of pilot pressure in the rod end.`:`Lowering at ${Math.abs(S.v).toFixed(1)} in/s, controlled by the meter-out flow control.`);
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
