const G=3.2;
//@COMMON
const STM='#F3E3E3',CND='#7FB2DD',BRS='#C9A227';
initSvg([[-24,-8,-14],[26,-8,-14],[26,8,-14],[-24,8,-14]]);
CO={L:-86,R:90,top:-78,bot:38,gap:15};
const S={ty:'ib',h:0.2,open:false,air:0,boost:0,t:0,tdT:0,tdOpen:0,D:0,loss:0,us:0,tr:{D:[],H:[],U:[]},trT:0,ham:0,lvlB:0,bk:0};
const cfg=()=>({ps:+$('ps').value,ld:+$('ld').value,bp:+$('bp').value,fo:$('fo').checked,fc:$('fc').checked,st:$('st').checked,vo:$('vo').checked});
const TSAT=[[0,212],[5,227],[15,250],[30,274],[50,298],[75,320],[100,338],[125,353],[150,366]];
const tsat=p=>{p=Math.max(0,p);for(let i=1;i<TSAT.length;i++)if(p<=TSAT[i][0]){const a=TSAT[i-1],b=TSAT[i];return a[1]+(b[1]-a[1])*(p-a[0])/(b[0]-a[0]);}return 366;};
const INT={ib:['Inverted bucket','Upside-down cup: steam inside floats it and shuts the valve; condensate lets it sink and opens the valve.','Loses its water prime on superheat or pressure drops and then blows steam.','Fit an inlet check valve where pressure fluctuates.'],
  ft:['Float','Ball float rises with the condensate level and opens the valve in proportion: continuous discharge.','Water hammer crushes the float; freezes if not drained.','Best for heat exchangers with changing loads.'],
  td:['Disc','Flat disc: fast condensate flow under it lifts it; flash steam above it slams it shut.','Wears and blows if back pressure is over ~80% of inlet or the disc and seat are worn.','A healthy TD trap clicks a few times a minute.'],
  ts:['Thermostatic element','Liquid-filled capsule or bimetal expands with heat and closes; opens when condensate cools a few degrees below steam temperature.','Backs condensate up; capsule ruptured by water hammer.','Ideal for tracing and as an air vent.']};
PARTS=[
{n:1,name:'Steam main',c:STM,a:()=>[-19,0,11.6],does:'Carries steam to the users; sloped so condensate runs to the drip pockets.',fails:'Condensate backing up into it turns into slugs: water hammer.',tip:'Slope mains at least 1 in per 20 ft with the flow.',spec:'6 in, 100 psig.'},
{n:2,name:'Drip pocket',c:CND,a:()=>[-14,0,2],does:'Full-size pocket that catches condensate running along the main.',fails:'Too small: water skips over it at high velocity.',tip:'At least 28 in deep below the main.',spec:'—'},
{n:3,name:'Blowdown valve',c:'#5B6670',a:()=>[-14,0,-8.6],does:'Drains dirt and scale from the bottom of the pocket.',fails:'—',tip:'Blow down during warm-up.',spec:'—'},
{n:4,name:'Inlet isolation valve',c:'#8E99A4',a:()=>[-11,0,-0.2],does:'Isolates the trap for maintenance.',fails:'—',tip:'Lock out both valves before opening the trap.',spec:'—'},
{n:5,name:'Y-strainer',c:'#A3ADB7',a:()=>[-6.6,0,-4.8],does:'Screen that keeps scale and debris out of the trap\'s small orifice.',fails:'Clogged: the trap can\'t pass the load and condensate backs up.',tip:'Blow it down through its own valve regularly.',spec:'20 mesh.'},
{n:6,name:'Trap body',c:'#A3ADB7',a:()=>[S.ty==='ft'?3.4:2.4,0,S.ty==='td'?0.6:-7],does:'Pressure-rated casing holding the working parts.',fails:'Frozen and split if left full of water outdoors.',tip:'Mark each trap with a tag number for the survey.',spec:'Cast or forged steel.'},
{n:7,name:()=>INT[S.ty][0],c:BRS,a:()=>S.ty==='ib'?[-1.4,0,S.bk-1]:S.ty==='ft'?[S.fx,0,S.fz]:S.ty==='td'?[0,0,-0.6]:[0,0,0],does:()=>INT[S.ty][1],fails:()=>INT[S.ty][2],tip:()=>INT[S.ty][3],spec:'—'},
{n:8,name:'Valve and seat',c:'#5B6670',a:()=>S.ty==='ib'?[0.5,0,0.2]:S.ty==='ft'?[2.6,0,-8.4]:S.ty==='td'?[1.2,0,-1.6]:[0,0,-2.6],does:'Small hardened orifice that the mechanism opens and closes.',fails:'Wire-drawn by steam cutting: leaks and blows.',tip:'Rebuild kits replace the valve and seat together.',spec:'3/16 in orifice.'},
{n:9,name:()=>({ib:'Bucket vent hole',ft:'Thermostatic air vent',td:'Control chamber and cap',ts:'Air venting'})[S.ty],c:'#2F9E5B',a:()=>S.ty==='ib'?[0,0,S.bk+3.5]:S.ty==='ft'?[-2.4,0,-1.2]:S.ty==='td'?[0,0,0.6]:[0,0,1.6],
 does:()=>({ib:'Tiny hole in the top of the bucket that bleeds air (slowly) and a little steam.',ft:'Separate thermostatic element that dumps air fast on start-up.',td:'Flash steam trapped above the disc holds it shut until it condenses.',ts:'Cold air keeps the element open, so it vents air well.'})[S.ty],
 fails:()=>({ib:'Air binding: on start-up air fills the bucket and holds it shut.',ft:'Ruptured vent element: blows steam.',td:'Rain or cold wind cools the cap and makes it cycle too fast; use an insulating cap.',ts:'—'})[S.ty],tip:'—',spec:'—'},
{n:10,name:'Test valve',c:'#8E99A4',a:()=>[7,0,-4.6],does:'Lets you see what the trap is discharging.',fails:'—',tip:'Lazy flash = condensate. A sharp, clear jet = live steam.',spec:'—'},
{n:11,name:'Check valve',c:'#8E99A4',a:()=>[10.4,0,-0.6],does:'Stops condensate in the return flowing back into the trap.',fails:'Stuck open: back-flooding when the main is shut down.',tip:'—',spec:'—'},
{n:12,name:'Outlet isolation valve',c:'#8E99A4',a:()=>[14,0,-0.6],does:'Isolates the trap from the return line.',fails:'Left shut after maintenance: the trap can\'t discharge.',tip:'—',spec:'—'},
{n:13,name:'Condensate return',c:CND,a:()=>[22,0,4.6],does:'Carries condensate (and flash steam) back to the boiler house.',fails:'High back pressure from undersized lines or blowing traps.',tip:'Returned condensate saves water, chemicals and fuel.',spec:'—'},
{n:14,name:'Ultrasonic tester',c:'#2F9E5B',a:()=>[8.5,3.9,5],does:'Listens to the trap: cycling, continuous flow or silence.',fails:'—',tip:'Listen just downstream of the trap outlet.',spec:'—'}];
wireUI();legend();
seg('data-ty',v=>{S.ty=v;S.open=false;S.tdOpen=0;legend();coDue=true;showDetail();});
$('bStart').addEventListener('click',()=>{S.boost=15;S.air=1;S.h=0.15;});
// ---------- model ----------
function step(dt){const c=cfg();const sdt=dt*2;S.t+=sdt;
  const dp=c.ps-c.bp;let C=100*Math.sqrt(Math.max(0,dp))*(c.st?0.25:1);if(c.vo)C=0;
  const L=c.ld*(S.boost>0?3:1);if(S.boost>0)S.boost-=sdt;
  const ventR={ib:0.03,ft:0.6,td:0.12,ts:1}[S.ty];if(S.air>0)S.air=Math.max(0,S.air-ventR*sdt*(c.vo?0:1));
  let f=0;const ty=S.ty,h=S.h;
  if(c.fc||S.air>0.05)f=0;
  else if(c.fo)f=1;
  else if(ty==='ft')f=Math.max(0,Math.min(1,(h-0.15)/0.25));
  else if(ty==='ib'){if(h>0.35)S.open=true;if(h<0.12)S.open=false;f=S.open?1:0;}
  else if(ty==='td'){if(c.bp>0.8*c.ps){f=1;}else{if(S.tdOpen>0){S.tdOpen-=sdt;f=1;}else{S.tdT+=sdt;if(h>0.22&&S.tdT>2){S.tdOpen=1.2;S.tdT=0;}}}}
  else if(ty==='ts')f=Math.max(0,Math.min(1,(h-0.5)/0.2));
  if(S.air>0.05&&ty==='ft'&&!c.fc)f=Math.max(0,Math.min(1,(h-0.15)/0.25));
  S.f=f;const Dl=f*C;
  S.h=Math.max(0,Math.min(1.35,S.h+(L-Dl)/3600/8*sdt*4));
  // steam loss
  const Pa=c.ps+14.7,napier=51.43*0.0276*Pa*0.7;
  let loss=0;if(c.fo&&C>0)loss=napier*(S.h<0.1?1:0.5);else if(ty==='td'&&c.bp>0.8*c.ps&&C>0)loss=napier*0.4;else if(f>0&&S.h<0.05&&C>0)loss=napier*0.3*f;
  if(ty==='ib'&&!c.fc&&!c.vo)loss+=3;
  S.loss=loss;S.D=Dl;S.C=C;S.L=L;
  S.us=Math.min(100,(f>0?30+40*f:3)+(loss>20?40:0)+Math.random()*4);
  if(S.h>1.02){S.ham+=sdt;}else S.ham=Math.max(0,S.ham-sdt);
  // bucket animation
  const bt=ty==='ib'?(S.open?-6.5:-5):0;S.bk+=(bt-S.bk)*Math.min(1,dt*6);
  if(S.t-S.trT>0.5){S.trT=S.t;for(const [k,v] of [['D',Dl],['H',S.h],['U',S.us]]){S.tr[k].push(v);if(S.tr[k].length>120)S.tr[k].shift();}}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const x0=50,x1=520;
  const y0=14,y1=96,DM=Math.max(800,S.C||0);g=trend(g,S.tr.D,x0,x1,y0,y1,0,DM,'#3E86C9',2);
  g+=`<text x="${x0-4}" y="${y0+4}" text-anchor="end">${Math.round(DM)}</text><text x="${x0-4}" y="${y1}" text-anchor="end">0</text><text x="${x0}" y="${y0-4}" fill="#3E86C9">trap discharge, lb/h (load ${Math.round(S.L||0)})</text>`;
  const u0=112,u1=160;g=trend(g,S.tr.U,x0,x1,u0,u1,0,100,'#8E6FC1',1.4);g+=`<text x="${x0}" y="${u0-3}" fill="#8E6FC1">ultrasound</text>`;
  const l0=176,l1=214;g+=`<line x1="${x0}" y1="${l1-(1/1.35)*(l1-l0)}" x2="${x1}" y2="${l1-(1/1.35)*(l1-l0)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1+4}" y="${l1-(1/1.35)*(l1-l0)+3}" fill="#B4235A">main</text>`;
  g=trend(g,S.tr.H,x0,x1,l0,l1,0,1.35,'#7FB2DD',2);g+=`<text x="${x0}" y="${l0-3}" fill="#3D7FB5">drip leg level</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const ts=tsat(c.ps);const lvl=S.h;const flashOn=S.D>5||S.loss>0;
  // main (section)
  g+=part(1,polyS(xH(-22,6,2.2,11),`fill="${C.steel}" ${ES}`)+rY(-22,6,8.8,13.2,`fill="${STM}"`)+rY(-22,6,8.8,8.8+(lvl>1?(lvl-1)*8:0.25),`fill="${CND}"`)+cutY(-22,6,13.2,13.6)+cutY(-22,-14.9,8.4,8.8)+cutY(-13.1,6,8.4,8.8)+flow([[-22,0,11.6],[6,0,11.6]],'#C9A0A0',1,S.t*6));
  if(S.ham>0.3&&Math.sin(S.t*7)>0.5)g+=tYp(-4,0.1,15.4,'BANG! WATER HAMMER',2,'#B4235A')+rY(-4,6,8.8,12.6,`fill="${CND}"`);
  // drip pocket
  const pz0=-7,pz1=8.8,wl=pz0+Math.min(1,lvl)*(pz1-pz0);
  g+=part(2,rY(-14.9,-13.1,pz0,pz1,`fill="${STM}"`)+rY(-14.9,-13.1,pz0,wl,`fill="${CND}"`)+cutY(-15.3,-14.9,pz0-0.4,8.8)+cutY(-13.1,-12.7,pz0-0.4,-1.2)+cutY(-13.1,-12.7,0.2,8.8)+cutY(-15.3,-12.7,pz0-0.8,pz0-0.4));
  g+=part(3,pipe([[-14,0,pz0-0.8],[-14,0,-9.6]],'#5B6670',1.2)+boxS(-14.6,-13.4,-0.6,0.6,-9.6,-8.6,DARK3));
  // line to trap
  const inC=lvl>0.25?CND:STM;
  g+=part(4,pipe([[-12.7,0,-0.5],[-9.6,0,-0.5]],inC,1.6)+boxS(-11.6,-10.2,-0.8,0.8,-1.4,0.4,DARK3)+boxS(-11.2,-10.6,-0.3,0.3,0.4,1.4,DARK3));
  g+=part(5,pipe([[-9.6,0,-0.5],[-4.2,0,-0.5]],inC,1.6)+polyS([[-8.6,0,-0.5],[-7.4,0,-0.5],[-5.6,0,-3.6],[-6.8,0,-3.6]],`fill="#A3ADB7" ${ES}`)+polyS([[-8.2,0,-0.9],[-7.6,0,-0.9],[-6.2,0,-3.2],[-6.8,0,-3.2]],`fill="${c.st?'#6B5B3E':'#D6DCE1'}" ${ES}`)+pipe([[-6.2,0,-3.6],[-6.2,0,-4.6]],'#5B6670',1));
  // trap body by type
  const ty=S.ty,o=S.f>0.05;
  if(ty==='ib'){const bz=S.bk;
    g+=part(6,polyS(zH(0,3.2,-10,0.6),`fill="${C.steel}" ${ES}`)+rY(-3.2,3.2,-10,0.6,`fill="${STM}"`)+rY(-3.2,3.2,-10,-10+Math.min(1,lvl/0.5)*9.4,`fill="${CND}"`)+cutY(-3.6,-3.2,-10.4,1)+cutY(3.2,3.6,-10.4,1)+cutY(-3.6,3.6,-10.8,-10.4)+cutY(-3.6,3.6,0.6,1)+rY(-4.2,-3.6,-1,0,`fill="${inC}"`)+rY(-0.3,0.3,-10,-6,`fill="${inC}"`));
    g+=part(7,rY(-2.4,-2.1,bz-2.6,bz+2.6,`fill="${BRS}" ${ES}`)+rY(2.1,2.4,bz-2.6,bz+2.6,`fill="${BRS}" ${ES}`)+rY(-2.4,2.4,bz+2.6,bz+2.9,`fill="${BRS}" ${ES}`)+(S.open?'':rY(-2.1,2.1,bz-0.6,bz+2.6,`fill="#FFFFFF" opacity=".7"`)));
    g+=part(9,polyS(circ(0,bz+2.75,0.15,6),`fill="#2F9E5B"`)+(S.air>0.05?tYp(0,0.1,bz,'AIR',1.2,'#5B6670'):''));
    g+=part(8,`<path d="${path3([[0,0,bz+2.9],[1.4,0,-0.4],[2.6,0,-1]])}" stroke="#5B6670" stroke-width=".8" fill="none"/>`+rY(0.2,0.8,-0.2+(o?-0.5:0),0.4,`fill="#3A3F45"`)+rY(-0.3,1.3,0.6,1,`fill="#5B6670"`));
    g+=part(6,pipe([[0.5,0,1],[0.5,0,1.8],[4.4,0,1.8],[4.4,0,-0.5]],o?CND:'#D6DCE1',1.4));}
  else if(ty==='ft'){const fz=-8+Math.min(1,lvl/0.5)*5,fx=-0.6;S.fx=fx;S.fz=fz;
    g+=part(6,boxS(-3.6,3.6,-4,0,-9.6,0.4,STEEL3)+cutY(-3.6,3.6,-9.6,0.4)+rY(-3.2,3.2,-9.2,0,`fill="${STM}"`)+rY(-3.2,3.2,-9.2,-9.2+Math.min(1,lvl/0.5)*8,`fill="${CND}"`)+rY(-4.2,-3.2,-1,0,`fill="${inC}"`));
    g+=part(7,polyS(circ(fx,fz,1.6,20),`fill="${BRS}" ${ES}`)+`<path d="${path3([[fx+1.4,0,fz],[2.6,0,-6.8]])}" stroke="#5B6670" stroke-width="1"/>`);
    g+=part(8,rY(2.2,3.0,-9.2,-8.6+(o?0.4*S.f:0),`fill="#3A3F45"`)+pipe([[2.6,0,-9.6],[2.6,0,-10.4],[4.6,0,-10.4],[4.6,0,-0.5]],o?CND:'#D6DCE1',1.4));
    g+=part(9,rY(-2.8,-2,-1.8,-0.4,`fill="${S.air>0.05?'#5FBF85':'#2F9E5B'}" ${ES}`)+(S.air>0.05?tYp(-2.4,0.1,0.8,'AIR OUT',1.1,'#24804A'):''));}
  else if(ty==='td'){const lift=o?0.35:0;
    g+=part(6,boxS(-2.4,2.4,-2.4,0,-2.6,1.4,STEEL3)+cutY(-2.4,2.4,-2.6,1.4)+rY(-3.4,-0.4,-1.2,-0.4,`fill="${inC}"`)+rY(-0.4,0.4,-1.2,-0.8+lift,`fill="${inC}"`)+rY(0.8,3.4,-1.2,-0.4,`fill="${o?CND:'#D6DCE1'}"`)+rY(-1.8,1.8,-0.4+lift+0.25,0.8,`fill="${o?STM:'#FFFFFF'}"`));
    g+=part(7,rY(-1.8,1.8,-0.4+lift,-0.15+lift,`fill="${BRS}" ${ES}`));
    g+=part(8,rY(-0.8,-0.4,-0.8,-0.4,`fill="#3A3F45"`)+rY(0.4,0.8,-0.8,-0.4,`fill="#3A3F45"`));
    g+=part(9,cutY(-2.2,2.2,0.8,1.4));
    g+=pipe([[3.4,0,-0.8],[4.4,0,-0.8],[4.4,0,-0.5]],o?CND:'#D6DCE1',1.4)+pipe([[-4.2,0,-0.5],[-3.4,0,-0.8]],inC,1.4);}
  else{const ex=Math.max(0,1-S.f)*0.5;
    g+=part(6,boxS(-2.6,2.6,-2.6,0,-4,2.4,STEEL3)+cutY(-2.6,2.6,-4,2.4)+rY(-2.2,2.2,-3,2,`fill="${STM}"`)+rY(-2.2,2.2,-3,-3+Math.min(1,lvl)*5,`fill="${lerpC(CND,'#5A8CC0',0.3)}"`)+rY(-3.4,-2.2,-1,0,`fill="${inC}"`));
    g+=part(7,(()=>{let s='';for(let k=0;k<5;k++)s+=rY(-1.6+(k%2)*0.2,1.6-(k%2)*0.2,0+k*0.35-ex,0.3+k*0.35-ex,`fill="${BRS}" ${ES}`);return s;})()+rY(-0.2,0.2,-2.6-ex+0.5*0,0,`fill="#5B6670"`));
    g+=part(8,rY(-0.6,0.6,-3,-2.7,`fill="#3A3F45"`));g+=part(9,'');
    g+=pipe([[0,0,-3],[0,0,-4.6],[4.4,0,-4.6],[4.4,0,-0.5]],o?CND:'#D6DCE1',1.4);}
  // downstream
  const outC=S.loss>15?'#FFFFFF':o?CND:'#D6DCE1';
  g+=part(10,pipe([[4.4,0,-0.5],[9.4,0,-0.5]],outC,1.6)+pipe([[7,0,-0.5],[7,0,-3.4]],'#8E99A4',1)+boxS(6.4,7.6,-0.6,0.6,-4.4,-3.4,DARK3));
  g+=part(11,boxS(9.4,11.4,-0.9,0.9,-1.4,0.4,DARK3)+tYp(10.4,0.95,-0.4,'→',1.6,'#fff'));
  g+=part(12,pipe([[11.4,0,-0.5],[16,0,-0.5]],outC,1.6)+boxS(13.2,14.8,-0.8,0.8,-1.4,0.4,c.vo?RED3:DARK3)+boxS(13.7,14.3,-0.3,0.3,0.4,1.4,DARK3));
  g+=part(13,pipe([[16,0,-0.5],[18,0,-0.5],[18,0,3.6],[24,0,3.6]],outC,1.8)+(o||S.loss>0?flow([[16,0,-0.5],[18,0,-0.5],[18,0,3.6],[24,0,3.6]],'#fff',0.8,S.t*8):'')+tYp(24,0.1,5,'TO RETURN',1.2,'currentColor','end'));
  if(S.loss>15)for(let k=0;k<3;k++){const p=(S.t*1.8+k/3)%1;g+=`<path d="${path3([[19+p*4,0,4.6],[19.5+p*4,0,5.6+p]])}" stroke="#FFFFFF" stroke-width="1.6" opacity="${1-p}"/>`;}
  // tester
  g+=part(14,boxS(7.6,9.4,3,4.8,3,5,GREEN3)+pipe([[8.5,3.9,3],[8.5,0.6,-0.1]],'#2a2f35',0.6)+tYp(8.5,4.9,3.6,Math.round(S.us)+'',1.4,'#fff'));
  g+=tYp(-22,0.1,-12.6,`${c.ps} psig · ${Math.round(ts)} °F`,1.6,'currentColor','start');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg();const ts=tsat(c.ps);
  $('psV').textContent=c.ps+' psig ('+Math.round(ts)+' °F)';$('ldV').textContent=c.ld+' lb/h';$('bpV').textContent=c.bp+' psig';
  const tin=S.h>0.6?ts-35*Math.min(1,(S.h-0.6)/0.5):ts,tout=S.loss>15?tsat(c.bp)+8:S.f>0.05?tsat(c.bp):Math.max(90,tsat(c.bp)-60);
  $('roL').textContent=Math.round(Math.min(1,S.h)*100)+'%'+(S.h>1?' + in main':'');$('roT').textContent=Math.round(tin)+' · '+Math.round(tout)+' °F';
  $('roU').textContent=S.loss>15?'continuous roar':S.f>0.05?'flowing':S.us<8?'silent':'quiet';
  const cost=S.loss*8760*10/1000;$('roC').textContent=Math.round(S.loss)+' lb/h · $'+Math.round(cost).toLocaleString();
  const n=[];let cls='ok';
  if(S.air>0.05){cls='warn';n.push(S.ty==='ib'?`Air binding: the bucket is full of air from start-up and holds the valve shut; it can only bleed through the tiny vent hole (${Math.round(S.air*100)}% left). Condensate is backing up.`:`Venting air from start-up (${Math.round(S.air*100)}%).`);}
  if(S.boost>0)n.push('Start-up: cold pipe is condensing steam three times as fast as normal.');
  if(c.fo){cls='warn';n.push(`Failed open: live steam is blowing through the trap into the return, about ${Math.round(S.loss)} lb/h or $${Math.round(cost).toLocaleString()} a year. Outlet hot, ultrasound roaring. The return line and receiver will be full of steam.`);}
  if(c.fc){cls='warn';n.push('Failed closed: nothing passes. Inlet temperature drops below saturation as condensate backs up; outlet goes cold and silent.');}
  if(c.vo){cls='warn';n.push('Outlet isolation valve shut: the trap can\'t discharge. Open it after maintenance!');}
  if(c.st&&!c.fc&&!c.vo){cls='warn';n.push(`Strainer clogged: trap capacity is down to ${Math.round(S.C)} lb/h against a ${Math.round(S.L)} lb/h load.`);}
  if(!c.fc&&!c.vo&&S.C<S.L&&!c.st&&c.bp<c.ps){cls='warn';n.push(`Undersized for this load: capacity at ${c.ps-c.bp} psi difference is only ${Math.round(S.C)} lb/h.`);}
  if(S.ty==='td'&&c.bp>0.8*c.ps&&!c.fc){cls='warn';n.push('Back pressure is over 80% of inlet pressure: the disc can\'t snap shut, so the TD trap blows steam.');}
  if(S.ty==='ts'&&!c.fc&&S.h>0.5)n.push('Thermostatic trap holds condensate back until it cools below steam temperature, so the drip leg runs half full. Fine for tracing, wrong for a main drip.');
  if(S.h>1){cls='warn';n.push('Condensate has backed up into the steam main: slugs are forming and slamming into fittings (water hammer). Danger of a ruptured pipe.');}
  if(!n.length)n.push(`Working: ${({ib:'bucket cycling open and shut',ft:'float modulating to match the load',td:'disc snapping open a few times a minute',ts:'element modulating'})[S.ty]}. Inlet at ${Math.round(tin)} °F (saturation), outlet lower, discharging ${Math.round(S.L)} lb/h on average.`);
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
