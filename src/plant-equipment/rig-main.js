const G=4.0;
//@COMMON
initSvg(null);
CO={L:-70,R:72,top:-64,bot:42,gap:11.5};
const JOBS=[
{n:'Pump skid P-210',W:6800,a:4,c:0.67,d:1.2,note:'CG is 8 in toward the motor end.'},
{n:'Gearbox from the conveyor drive',W:3400,a:1.5,c:0,d:0.8,note:'Lugs only 3 ft apart.'},
{n:'Heat exchanger tube bundle',W:5600,a:6,c:-1.2,d:0.5,note:'Long and light at one end: CG 14 in toward the tubesheet end (the left).'},
{n:'Fan and motor skid',W:8800,a:3.5,c:1.0,d:1.5,note:'Heavy motor end: CG 12 in toward the motor.'},
{n:'125 hp motor',W:2100,a:1.2,c:0.3,d:0.9,note:'Two lifting eyes on top.'}];
const S={j:0,rg:'br',hc:'v',L:6,dL:0,sl:5300,sh:6500,lifted:0,up:false,log:[],res:null,done:false,tries:0,t:0};
PARTS=[
{n:1,name:'Crane hook and block',c:'#E2C25A',a:()=>hookP(1.4),does:'Carries the total load. Safety latch closes the throat.',fails:'Tip-loading, latch missing or bent, throat opening stretched.',tip:'Centre the hook over the CG before taking the weight.',spec:'Crane rated 10,000 lb at this radius.'},
{n:2,name:'Master link / top shackle',c:'#C9A227',a:()=>hookP(-0.4),does:'Gathers the sling legs onto the hook.',fails:'—',tip:'Each leg must sit in the bowl of the hook or master link, not on the tip.',spec:'—'},
{n:3,name:'Sling leg 1 (pump end)',c:'#3E86C9',a:()=>legMid(0),does:'Carries its share of the load along its own line.',fails:'Cuts on sharp edges, overload, heat damage.',tip:'Leg tension = share × length ÷ height.',spec:'Tagged with vertical, choker and basket ratings.'},
{n:4,name:'Sling leg 2 (motor end)',c:'#3E86C9',a:()=>legMid(1),does:'The leg nearer the CG carries more.',fails:'—',tip:'Shortening this leg levels a load whose CG is toward this end.',spec:'—'},
{n:5,name:'Shackles on the lugs',c:'#C9A227',a:()=>lugP(0),does:'Join the sling eyes to the lifting lugs.',fails:'Undersized; pin not seated; side loaded.',tip:'The smallest rated component sets the limit.',spec:'Screw-pin anchor shackles.'},
{n:6,name:'Lifting lugs',c:'#8E99A4',a:()=>lugP(1),does:'Designed attachment points on the skid.',fails:'Side loading or pulling at an angle they weren\'t designed for.',tip:'Use only marked lifting points.',spec:'—'},
{n:7,name:'The load',c:'#4E7DB0',a:()=>bodyP(),does:'Skid with the equipment on it.',fails:'Loose parts that can fall; unknown weight.',tip:'Weigh it or take it from the nameplate or drawing, then add rigging.',spec:'—'},
{n:8,name:'Center of gravity',c:'#2A3036',a:()=>cgP(),does:'Where the weight acts. The hanging load turns until this is under the hook.',fails:'Assumed centred when it isn\'t.',tip:'Motor end of a pump skid is usually the heavy end.',spec:'—'},
{n:9,name:'Spreader bar',c:'#E08A2A',a:()=>S.rg==='sb'?barP():hookP(-3),does:'Holds the lower legs vertical so they pull straight up on the lugs.',fails:'Bar rating exceeded; top legs too flat.',tip:'Great for wide loads and lugs that can\'t take side load.',spec:'As long as the lug spacing, 150 lb, rated 10,000 lb.'},
{n:10,name:'Tag line',c:'#C9A227',a:()=>tagP(),does:'Lets a person control swing from a safe distance.',fails:'—',tip:'Never wrap it around your hand; never stand under the load.',spec:'—'}
];
// ---------- statics ----------
const J=()=>JOBS[S.j];
const rot=(p,th)=>[p[0]*Math.cos(th)-p[1]*Math.sin(th),p[0]*Math.sin(th)+p[1]*Math.cos(th)];
function solve(){const j=J();const a=j.a,sb=S.rg==='sb';const Lb=a;const top=sb?[[-Lb,2.2],[Lb,2.2]]:[[-a,0],[a,0]];const L1=S.L,L2=S.L+S.dL;
  const cg=[j.c,-j.d];
  const hookAt=th=>{const P1=rot(top[0],th),P2=rot(top[1],th);const dx=P2[0]-P1[0],dy=P2[1]-P1[1],D=Math.hypot(dx,dy);if(D>L1+L2-1e-6)return null;
    const A=(L1*L1-L2*L2+D*D)/(2*D),h=Math.sqrt(Math.max(0,L1*L1-A*A));const mx=P1[0]+A*dx/D,my=P1[1]+A*dy/D;const H1=[mx-h*dy/D,my+h*dx/D],H2=[mx+h*dy/D,my-h*dx/D];return H1[1]>H2[1]?H1:H2;};
  const f=th=>{const H=hookAt(th);if(!H)return NaN;const C=rot(sb?[j.c,2.2-j.d]:cg,th);return H[0]-C[0];};
  let lo=-1.2,hi=1.2,flo=f(lo),fhi=f(hi);let th=0;
  if(isNaN(flo)||isNaN(fhi)||flo*fhi>0){th=0;}else{for(let i=0;i<60;i++){const m=(lo+hi)/2,fm=f(m);if(fm*flo>0){lo=m;flo=fm;}else hi=m;}th=(lo+hi)/2;}
  const H=hookAt(th);if(!H)return {bad:'Slings too short to reach the hook.'};
  const P1=rot(top[0],th),P2=rot(top[1],th);const u1=[P1[0]-H[0],P1[1]-H[1]],u2=[P2[0]-H[0],P2[1]-H[1]];const n1=Math.hypot(...u1),n2=Math.hypot(...u2);u1[0]/=n1;u1[1]/=n1;u2[0]/=n2;u2[1]/=n2;
  const Wt=j.W+(sb?150:0);const det=u1[0]*u2[1]-u1[1]*u2[0];const T1=(0*u2[1]-(-Wt)*u2[0])/det,T2=(u1[0]*(-Wt)-u1[1]*0)/det;
  const ang1=Math.asin(Math.abs(u1[1]))*180/Math.PI,ang2=Math.asin(Math.abs(u2[1]))*180/Math.PI;
  let D1=null,D2=null;if(sb){const C=rot(cg,th);const x1=rot([-a,0],th)[0],x2=rot([a,0],th)[0];D2=j.W*(C[0]-x1)/(x2-x1);D1=j.W-D2;}
  return {th,H,P1,P2,T1,T2,ang1,ang2,D1,D2,top,cg,sb};}
function caps(){const mult={v:1,c:0.75,b:2}[S.hc];return {sling:S.sl*mult,sh:S.sh,crane:10000};}
wireUI();legend();
seg('data-rg',v=>{S.rg=v;S.up=false;});seg('data-hc',v=>{S.hc=v;});
['L','dL'].forEach(id=>$(id).addEventListener('input',()=>{S.L=+$('L').value;S.dL=+$('dL').value;$('LO').textContent=S.L+' ft';$('dLO').textContent=(S.dL>0?'+':S.dL<0?'':'±')+S.dL+' ft';S.up=false;}));
$('sl').addEventListener('change',()=>{S.sl=+$('sl').value;});$('sh').addEventListener('change',()=>{S.sh=+$('sh').value;});
function newJob(i){S.j=i!=null?i:(S.j+1+Math.floor(Math.random()*(JOBS.length-1)))%JOBS.length;S.up=false;S.lifted=0;S.done=false;S.tries=0;const j=J();S.log=[`Job: ${j.n}, ${j.W.toLocaleString()} lb. Lugs ${(2*j.a).toFixed(0)} ft apart. ${j.note} Crane: 10,000 lb at this radius.`];}
window.__rj=i=>newJob(i);
$('bNew').addEventListener('click',()=>newJob());
const addLog=m=>{S.log.push(m);if(S.log.length>7)S.log.shift();};
$('bLift').addEventListener('click',()=>{const R=solve();S.tries++;if(R.bad){addLog('✘ '+R.bad);return;}const C=caps();const j=J();const prob=[];
  const legs=[R.T1,R.T2];legs.forEach((T,i)=>{if(T>C.sling)prob.push(`leg ${i+1} sling at ${T.toFixed(0)} lb > ${C.sling.toFixed(0)} lb (${{v:'vertical',c:'choker',b:'basket'}[S.hc]} rating)`);});
  const shl=R.sb?[R.D1,R.D2]:legs;shl.forEach((T,i)=>{if(T>C.sh)prob.push(`lug ${i+1} shackle at ${T.toFixed(0)} lb > ${C.sh} lb`);});
  if(Math.min(R.ang1,R.ang2)<30)prob.push(`sling angle ${Math.min(R.ang1,R.ang2).toFixed(0)}° is under 30°`);
  const tot=j.W+(R.sb?150:0)+120;if(tot>C.crane)prob.push(`total ${tot.toLocaleString()} lb over the crane's 10,000 lb`);
  const tilt=Math.abs(R.th*180/Math.PI);
  if(prob.length){addLog('✘ Lift stopped: '+prob.join('; ')+'.');S.up=false;return;}
  S.up=true;if(tilt>3){addLog(`⚠ Load came up tilted ${tilt.toFixed(1)}° toward the ${R.th<0?'right (motor)':'left'} end. Set it down and adjust the leg lengths or the hook position.`);return;}
  S.done=true;addLog(`✔ Clean lift: legs ${R.T1.toFixed(0)} / ${R.T2.toFixed(0)} lb at ${R.ang1.toFixed(0)}° / ${R.ang2.toFixed(0)}°, tilt ${tilt.toFixed(1)}°. ${S.tries===1?'First try.':S.tries+' tries.'}`);});
$('bDown').addEventListener('click',()=>{S.up=false;});
newJob(0);
// ---------- geometry for drawing ----------
let GEO=null;
function place(){const R=solve();if(R.bad){GEO=null;return;}const j=J();const th=R.th;
  const body=[[-j.a-0.6,-0.25],[j.a+0.6,-0.25],[j.a+0.6,-2*j.d-0.3],[-j.a-0.6,-2*j.d-0.3]].map(p=>rot(p,th));
  const zmin=Math.min(...body.map(p=>p[1]));const lift=S.lifted;const Zh=-zmin+lift+0.1;
  const W=p=>[p[0]-R.H[0],p[1]-R.H[1]+0]; // relative to hook
  const toW=p=>[p[0]-R.H[0],0,p[1]-R.H[1]+Zh+R.H[1]-0];
  // simpler: world = rotated point shifted so hook at (0,Zh+R.H[1]-?)
  const hz=Zh+(R.H[1]-zmin)-(-zmin)-0;
  const sh=[-R.H[0],Zh-zmin+zmin]; // x shift, z shift
  const X=p=>[p[0]-R.H[0],0,p[1]-zmin+lift+0.1];
  GEO={R,th,X,j,body};}
const hookP=dz=>{if(!GEO)return [0,0,10];const h=GEO.X(GEO.R.H);return [h[0],0,h[2]+dz];};
const legMid=i=>{if(!GEO)return [0,0,5];const h=GEO.X(GEO.R.H),p=GEO.X(i?GEO.R.P2:GEO.R.P1);return [(h[0]+p[0])/2,0,(h[2]+p[2])/2];};
const lugP=i=>{if(!GEO)return [0,0,2];return GEO.X(rot([i?GEO.j.a:-GEO.j.a,0],GEO.th));};
const bodyP=()=>{if(!GEO)return [0,0,1];return GEO.X(rot([-GEO.j.a*0.5,-GEO.j.d],GEO.th)).map((v,i)=>i===1?1.2:v);};
const cgP=()=>{if(!GEO)return [0,0,1];const p=GEO.X(rot([GEO.j.c,-GEO.j.d],GEO.th));return [p[0],1.21,p[2]];};
const barP=()=>{if(!GEO)return [0,0,4];return GEO.X(rot([0,2.2],GEO.th));};
const tagP=()=>{if(!GEO)return [0,0,1];const p=GEO.X(rot([-GEO.j.a-0.6,-GEO.j.d],GEO.th));return [p[0]-2,2,0.6];};
function step(dt){S.t+=dt;S.lifted+=((S.up?1.5:0)-S.lifted)*Math.min(1,dt*2);place();}
// rotated prism in x-z plane, y from -w..w
function prism(pts,w,cols){const F=pts.map(p=>[p[0],w,p[2]]),B=pts.map(p=>[p[0],-w,p[2]]);let s='';
  // sides: for each edge, face; draw back to front by mean x+y+z
  const faces=[];for(let i=0;i<pts.length;i++){const k=(i+1)%pts.length;const q=[B[i],B[k],F[k],F[i]];const ex=pts[k][0]-pts[i][0],ez=pts[k][2]-pts[i][2];const nx=ez,nz=-ex;faces.push({q,v:nx+nz,c:nz>Math.abs(nx)?cols[0]:cols[1]});}
  faces.filter(f=>f.v>0).forEach(f=>s+=polyS(f.q,`fill="${f.c}" ${ES}`));s+=polyS(F,`fill="${cols[2]}" ${ES}`);return s;}
function draw(){if(!GEO){$('dyn').innerHTML='';return;}let g='';const {R,th,X,j}=GEO;const C=caps();
  g+=polyS([[-14,-4,0],[14,-4,0],[14,5,0],[-14,5,0]],`fill="currentColor" opacity=".06"`);
  // load: skid base, pump, motor
  const P=(x,z)=>X(rot([x,z],th));
  const box=(x0,x1,z0,z1)=>[P(x0,z0),P(x1,z0),P(x1,z1),P(x0,z1)];
  g+=part(7,prism(box(-j.a-0.6,j.a+0.6,-2*j.d-0.3,-2*j.d+0.1),1.3,['#8E99A4','#5B6670','#6E7F90'])+prism(box(-j.a-0.3,(j.c>=0?0.1:-0.4)*j.a,-2*j.d+0.1,-0.4),0.9,['#6E9BC9','#3D6A99','#4E7DB0'])+prism(box((j.c>=0?0.15:-0.35)*j.a,j.a+0.3,-2*j.d+0.1,-0.3),1.0,['#5D8BBB','#2E5C88','#3D6A99']));
  // CG
  const cg=X(rot([j.c,-j.d],th));g+=part(8,polyS(circ(cg[0],cg[2],0.35,16).map(p=>[p[0],1.32,p[2]]),`fill="#F4F4F2" stroke="#2A3036" stroke-width=".6"`)+polyS([[cg[0],1.33,cg[2]],[cg[0],1.33,cg[2]+0.35],[cg[0]+0.35,1.33,cg[2]]],`fill="#2A3036"`)+polyS([[cg[0],1.33,cg[2]],[cg[0],1.33,cg[2]-0.35],[cg[0]-0.35,1.33,cg[2]]],`fill="#2A3036"`));
  // lugs + shackles
  const lug=[P(-j.a,0),P(j.a,0)];
  g+=part(6,lug.map(p=>boxS(p[0]-0.15,p[0]+0.15,-0.3,0.3,p[2]-0.5,p[2],['#A3ADB7','#5B6670','#8E99A4'])).join(''));
  const util=(T,cap)=>T>cap?'#C8362A':T>0.8*cap?'#E2C25A':'#2F9E5B';
  const shL=R.sb?[R.D1,R.D2]:[R.T1,R.T2];
  g+=part(5,lug.map((p,i)=>polyS(circ(p[0],p[2]+0.25,0.28,12).map(q=>[q[0],0.32,q[2]]),`fill="none" stroke="${util(shL[i],C.sh)}" stroke-width="1.6"`)).join(''));
  const H=X(R.H);
  // spreader
  if(R.sb){const b1=X(R.P1),b2=X(R.P2);g+=part(9,`<path d="${path3([b1,b2])}" stroke="#E08A2A" stroke-width="5" stroke-linecap="round"/>`+`<path d="${path3([b1,lug[0]])}" stroke="${util(R.D1,C.sling)}" stroke-width="1.8"/><path d="${path3([b2,lug[1]])}" stroke="${util(R.D2,C.sling)}" stroke-width="1.8"/>`);}
  else g+=part(9,'');
  const t1=R.sb?X(R.P1):lug[0],t2=R.sb?X(R.P2):lug[1];
  g+=part(3,`<path d="${path3([H,t1])}" stroke="${util(R.T1,C.sling)}" stroke-width="2.4"/>`+tYp((H[0]+t1[0])/2-1.2,0,(H[2]+t1[2])/2,R.T1.toFixed(0)+' lb',2.2,util(R.T1,C.sling),'end'));
  g+=part(4,`<path d="${path3([H,t2])}" stroke="${util(R.T2,C.sling)}" stroke-width="2.4"/>`+tYp((H[0]+t2[0])/2+1.2,0,(H[2]+t2[2])/2,R.T2.toFixed(0)+' lb',2.2,util(R.T2,C.sling),'start'));
  // angle label
  g+=tYp(t1[0]+1.6,0,t1[2]+0.5,R.ang1.toFixed(0)+'°',2,'#2A3036');
  g+=part(2,polyS(circ(H[0],H[2]+0.3,0.35,12).map(q=>[q[0],0,q[2]]),`fill="none" stroke="#C9A227" stroke-width="1.6"`));
  g+=part(1,`<path d="${path3([[H[0],0,H[2]+0.6],[H[0],0,H[2]+1.2]])}" stroke="#5B6670" stroke-width="2"/>`+boxS(H[0]-0.8,H[0]+0.8,-0.6,0.6,H[2]+1.2,H[2]+2.8,['#E2C25A','#B08D1C','#C9A227'])+`<path d="${path3([[H[0],0,H[2]+2.8],[H[0],0,H[2]+6]])}" stroke="#5B6670" stroke-width="1.2" stroke-dasharray="2 1"/>`);
  // plumb line from hook
  g+=`<path d="${path3([[H[0],0,H[2]],[H[0],0,0.05]])}" stroke="#8E99A4" stroke-width=".6" stroke-dasharray="3 3"/>`;
  const tg=tagP();const end=X(rot([-j.a-0.6,-j.d],th));g+=part(10,`<path d="${path3([end,[end[0]-2,2.5,end[2]*0.5],[tg[0],tg[1],0.1]])}" fill="none" stroke="#C9A227" stroke-width="1"/>`);
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const R=solve();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=260,y0=20,y1=170;const lx=a=>x0+(a-15)/(90-15)*(x1-x0),ly=f=>y1-(Math.min(4,f)-1)/3*(y1-y0);
  g+=`<text x="${x0}" y="12" font-weight="700">Load factor vs sling angle</text><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#A3ADB7"/>`;
  g+=`<rect x="${x0}" y="${y0}" width="${lx(30)-x0}" height="${y1-y0}" fill="#C8362A" opacity=".1"/><text x="${x0+4}" y="${y1-6}" font-size="7.5" fill="#C8362A">&lt; 30°</text>`;
  let d='';for(let a=15;a<=90;a++)d+=(d?'L':'M')+lx(a).toFixed(1)+','+ly(1/Math.sin(a*Math.PI/180)).toFixed(1);g+=`<path d="${d}" fill="none" stroke="#2A5F8F" stroke-width="2"/>`;
  [30,45,60,90].forEach(a=>g+=`<text x="${lx(a)}" y="${y1+11}" text-anchor="middle" font-size="7.5">${a}°</text>`);[1,2,3,4].forEach(f=>g+=`<text x="${x0-4}" y="${ly(f)+3}" text-anchor="end" font-size="7.5">${f}×</text>`);
  if(!R.bad){[[R.ang1,'1'],[R.ang2,'2']].forEach(([a,l])=>{if(a>=15)g+=`<circle cx="${lx(a)}" cy="${ly(1/Math.sin(a*Math.PI/180))}" r="4" fill="#C8362A"/><text x="${lx(a)+6}" y="${ly(1/Math.sin(a*Math.PI/180))-4}" font-size="8">${l}</text>`;});}
  // utilisation bars
  const C=caps();const bx=300;g+=`<text x="${bx}" y="12" font-weight="700">Capacity used</text>`;
  if(!R.bad){const rows=[['Sling leg 1',R.T1,C.sling],['Sling leg 2',R.T2,C.sling],['Shackle 1',R.sb?R.D1:R.T1,C.sh],['Shackle 2',R.sb?R.D2:R.T2,C.sh],['Crane',J().W+(R.sb?150:0)+120,C.crane]];
    rows.forEach((r,i)=>{const y=26+i*26,u=r[1]/r[2];g+=`<text x="${bx}" y="${y+8}" font-size="8.5">${r[0]}</text><rect x="${bx+86}" y="${y}" width="150" height="11" fill="#ECEEF0" stroke="#A3ADB7"/><rect x="${bx+86}" y="${y}" width="${Math.min(150,150*u)}" height="11" fill="${u>1?'#C8362A':u>0.8?'#E2C25A':'#2F9E5B'}"/><text x="${bx+240}" y="${y+9}" font-size="8">${(u*100).toFixed(0)}%</text><text x="${bx+86}" y="${y+21}" font-size="7" opacity=".7">${r[1].toFixed(0)} / ${r[2].toFixed(0)} lb</text>`;});
    g+=`<text x="${bx}" y="164" font-size="8.5">Tilt ${Math.abs(R.th*180/Math.PI).toFixed(1)}° · hitch ${{v:'vertical',c:'choker ×0.75',b:'basket ×2'}[S.hc]}</text>`;}
  else g+=`<text x="${bx}" y="40" fill="#C8362A">${R.bad}</text>`;
  g+=`<text x="8" y="200" font-weight="700">Lift log</text>`;let yy=214;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-7).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- ui ----------
function ui(){const R=solve();const C=caps();if(R.bad){$('roA').textContent='—';$('roT').textContent='—';$('roTl').textContent='—';}else{$('roA').textContent=R.ang1.toFixed(0)+'° / '+R.ang2.toFixed(0)+'°';$('roT').textContent=R.T1.toFixed(0)+' / '+R.T2.toFixed(0)+' lb';$('roTl').textContent=Math.abs(R.th*180/Math.PI).toFixed(1)+'°';}
  $('roJ').textContent=J().n.split(' ').slice(0,2).join(' ')+(S.done?' ✔':'');
  const n=[];let cls='ok';if(R.bad){cls='warn';n.push(R.bad);}else{const over=Math.max(R.T1,R.T2)>C.sling||Math.max(...(R.sb?[R.D1,R.D2]:[R.T1,R.T2]))>C.sh;if(over||Math.min(R.ang1,R.ang2)<30)cls='warn';
    n.push(S.done?'Clean lift. Press New job for a different load.':over?'A sling or shackle is over its rating: longer slings, a bigger sling, the right hitch, or a spreader bar.':Math.min(R.ang1,R.ang2)<30?'Sling angle under 30°: lengthen the slings or use a spreader bar.':Math.abs(R.th)>0.05?'It will hang tilted: shorten the leg at the heavy end.':'Looks good on paper. Lift it.');}
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(8,false);
})();
