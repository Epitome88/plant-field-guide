const G=2.6;
//@COMMON
const STG='#B9C1C9',BRZ='#C9984A',OIL='#D9A43A';
initSvg([[-26,-10,-12],[18,-10,-12],[18,6,-12],[-26,6,-12]]);
CO={L:-86,R:86,top:-58,bot:58,gap:15};
const S={run:false,ty:'hel',rpm:0,th:0,T:75,t:0,trT:0,tr:[],brk:false,leak:0,ld:0};
const cfg=()=>({ld:+$('ld').value,sh:$('sh').checked,lo:$('lo').checked,hi:$('hi').checked,wo:$('wo').checked,br:$('br').checked,pt:$('pt').checked});
const GEO={hel:{g:[[-11.5,0,1.33,17,1],[-4.17,0,6,77,2],[-4.17,0,1.8,19,2],[4.73,0,7.1,75,3]]},wrm:{}};
const HP=25,NIN=1750;
PARTS=[
{n:1,name:'Housing',c:'#A3ADB7',a:()=>[-15,0,8.4],does:'Cast iron case holding the bearings in line and the oil bath; fins shed heat.',fails:'Cracked foot from a soft foot or shock.',tip:'Keep the fins clean; most heat leaves through the housing.',spec:'—'},
{n:2,name:()=>S.ty==='hel'?'Input pinion':'Worm',c:STG,a:()=>S.ty==='hel'?[-11.5,0,1.6]:[-6,0,6.6],does:()=>S.ty==='hel'?'Small 17-tooth helical pinion on the high-speed input shaft.':'Two-start steel worm on the input shaft; each turn advances the wheel two teeth.',fails:'Wears fastest because it meshes most often.',tip:'—',spec:()=>S.ty==='hel'?'17 teeth.':'2 starts.'},
{n:3,name:()=>S.ty==='hel'?'First-stage gear':'Worm wheel',c:()=>S.ty==='hel'?STG:BRZ,a:()=>S.ty==='hel'?[-4.17,0,-5.6]:[0,0,-6],does:()=>S.ty==='hel'?'77-tooth gear: first reduction of 4.53:1.':'40-tooth bronze wheel; the worm slides across its teeth.',fails:()=>S.ty==='hel'?'Pitting from overload or poor oil.':'Bronze wears quickly with the wrong oil or overload; look for bronze in the oil.',tip:'—',spec:()=>S.ty==='hel'?'77 teeth.':'Phosphor bronze, 40 teeth.'},
{n:4,name:()=>S.ty==='hel'?'Second-stage pinion':'Worm thrust bearings',c:()=>S.ty==='hel'?STG:'#5B6670',a:()=>S.ty==='hel'?[-4.17,0,1.8]:[-12.6,0,6],does:()=>S.ty==='hel'?'19-tooth pinion on the intermediate shaft.':'Tapered roller bearings carrying the worm\'s large axial thrust.',fails:'—',tip:'—',spec:'—'},
{n:5,name:()=>S.ty==='hel'?'Output gear':'Output shaft',c:STG,a:()=>S.ty==='hel'?[10.6,0,-3]:[0,0,0],does:()=>S.ty==='hel'?'75-tooth gear on the output shaft: second reduction 3.95:1.':'Carries the wheel; slow, high torque.',fails:'—',tip:'—',spec:()=>S.ty==='hel'?'75 teeth.':'—'},
{n:6,name:'Bearings',c:'#5B6670',a:()=>S.ty==='hel'?[4.73,0,0.9]:[12.6,0,6],does:'Support each shaft and take gear separating and thrust forces.',fails:'Wear lets the shafts move and the mesh deteriorates.',tip:'Bearing wear shows as rising 1× and bearing frequencies; mesh changes follow.',spec:'Tapered roller.'},
{n:7,name:'Oil bath',c:OIL,a:()=>[-12,0,-7.6],does:'Gears dip in it and splash oil to the mesh and bearings.',fails:'Low: starved mesh. High: churning heat, leaks. Wrong grade: wear or heat.',tip:'Level plug position depends on the mounting position.',spec:()=>S.ty==='hel'?'ISO VG 220 EP.':'ISO VG 460 compounded / PAG.'},
{n:8,name:'Breather',c:'#5B6670',a:()=>[-2,0,10.6],does:'Lets air out as the oil heats and in as it cools.',fails:'Plugged: pressure builds and pushes oil past the seals.',tip:'Use a desiccant breather in wet areas.',spec:'—'},
{n:9,name:'Sight glass / level plug',c:'#F4F1EA',a:()=>[14.4,-3,-4.4],does:'Shows the oil level.',fails:'—',tip:'Check level stopped and cold.',spec:'—'},
{n:10,name:'Magnetic drain plug',c:'#3A3F45',a:()=>[-8,0,-10.4],does:'Collects wear particles; tells you about gear and bearing health.',fails:'—',tip:'Flakes or chips = investigate now.',spec:'—'},
{n:11,name:'Shaft seals',c:'#2A2D30',a:()=>S.ty==='hel'?[-11.5,1.2,-1.4]:[14.4,0,6],does:'Lip seals keep the oil in and dirt out.',fails:'Leak when the breather plugs or the shaft is grooved.',tip:'Use a speedi-sleeve over a grooved shaft.',spec:'—'},
{n:12,name:'Motor',c:'#4E7DB0',a:()=>S.ty==='hel'?[-11.5,-10,6]:[-22,-3,9],does:'25 hp, 1,750 rpm C-face motor.',fails:'Overloads with a jammed or overloaded drive.',tip:'—',spec:'—'}];
wireUI();legend();
seg('data-ty',v=>{S.ty=v;S.brk=false;legend();coDue=true;showDetail();});
$('bRun').addEventListener('click',()=>{S.run=!S.run;$('bRun').textContent=S.run?'Stop motor':'Start motor';});
// ---------- model ----------
function calc(c){const r={};const hel=S.ty==='hel';r.ratio=hel?(77/17)*(75/19):20;r.nout=S.rpm/r.ratio;
  let eff=hel?0.985*0.985:0.86;if(c.wo)eff*=hel?0.985:0.92;if(c.lo)eff*=hel?0.97:0.9;if(!hel&&S.T<90)eff*=0.85;if(c.pt)eff*=hel?0.99:0.97;r.eff=eff;
  const Tr=HP*5252/(NIN/r.ratio)*(hel?0.97:0.86);r.Tr=Tr;let L=c.ld/100;if(c.sh)L*=1+0.9*Math.max(0,Math.sin(S.t*2.3)*Math.sin(S.t*0.7))**4*3;r.L=L;
  r.T=L*Tr*(S.rpm>10?1:0);r.pout=r.T*r.nout/5252;r.churn=(c.hi?1.2:0.3)*(S.rpm/NIN);r.pin=r.pout/eff+r.churn;r.loss=r.pin-r.pout;r.sf=1.5/Math.max(0.01,c.ld/100*(c.sh?1.6:1));
  return r;}
function step(dt){const c=cfg();S.t+=dt;S.rpm+=Math.max(-dt*2500,Math.min(dt*2500,(S.run?NIN:0)-S.rpm));const r=calc(c);S.r=r;
  const Tt=75+r.loss*(S.ty==='hel'?22:35)*(c.wo&&false?1:1);S.T+=(Tt-S.T)*Math.min(1,dt*0.12);
  if(c.br&&S.T>110)S.leak=Math.min(1,S.leak+dt*0.1);else S.leak=Math.max(0,S.leak-dt*0.05);
  if(r.L>2.3&&!S.brk&&S.rpm>100)S.brk=true;
  if(!RM)S.th+=S.rpm/60*2*Math.PI*dt*0.04;
  if(S.t-S.trT>0.5){S.trT=S.t;S.tr.push(S.T);if(S.tr.length>120)S.tr.shift();}}
// ---------- chart ----------
function chart(){const c=cfg(),r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=520,y0=14,y1=120,FM=1100,X=f=>x0+f/FM*(x1-x0),VM=0.4,Y=v=>y1-Math.min(VM,v)/VM*(y1-y0);
  for(let f=0;f<=1000;f+=200)g+=`<text x="${X(f)}" y="${y1+11}" text-anchor="middle" opacity=".7">${f}</text>`;g+=`<text x="${x1}" y="${y1+22}" text-anchor="end" opacity=".7">Hz</text>`;
  const pk=(f,v,col,lab)=>v>0.004?`<line x1="${X(f)}" y1="${y1}" x2="${X(f)}" y2="${Y(v)}" stroke="${col}" stroke-width="2.2"/>${lab?`<text x="${X(f)}" y="${Y(v)-4}" text-anchor="middle" fill="${col}">${lab}</text>`:''}`:'';
  const on=S.rpm>50?S.rpm/NIN:0,ld=0.4+0.6*Math.min(1.5,r.L);const n1=S.rpm/60,n2=n1/(77/17),n3=n2/(75/19);
  if(S.ty==='hel'){const w=c.pt?1:0;const g1=n1*17,g2=n2*19;
    g+=pk(n1,0.03*on,'#3E86C9','1×in')+pk(g2,0.06*on*ld*(1+1.5*w),'#E08A2A','GMF2')+pk(2*g2,0.02*on*(1+2*w),'#E08A2A')+pk(g1,0.08*on*ld*(1+1.2*w),'#E0533A','GMF1')+pk(2*g1,0.025*on*(1+2*w),'#E0533A','2×GMF1');
    if(w)for(let k=1;k<=3;k++){g+=pk(g1-k*n2*4,0.03*on/k,'#B4235A')+pk(g1+k*n2*4,0.03*on/k,'#B4235A')+pk(g2-k*n3*6,0.03*on/k,'#B4235A')+pk(g2+k*n3*6,0.03*on/k,'#B4235A');}
    if(S.brk)for(let k=1;k<=12;k++)g+=pk(n2*k,0.12*on/Math.sqrt(k),'#8E6FC1',k===1?'broken tooth':'');}
  else{const gm=S.rpm/20/60*40;g+=pk(n1,0.03*on,'#3E86C9','1×in')+pk(gm,0.07*on*ld*(c.pt?2:1),'#E0533A','GMF')+pk(2*gm,0.02*on*(c.pt?3:1),'#E0533A')+pk(3*gm,0.01*on*(c.pt?3:1),'#E0533A');if(S.brk)for(let k=1;k<=10;k++)g+=pk(S.rpm/20/60*k*3,0.1*on/Math.sqrt(k),'#8E6FC1',k===1?'damage':'');}
  g+=`<text x="${x0}" y="${y0-4}">vibration spectrum (in/s)</text>`;
  const t0=150,t1=210,YT=t=>t1-(Math.min(240,Math.max(60,t))-60)/180*(t1-t0);g+=`<line x1="${x0}" y1="${YT(S.ty==='hel'?180:200)}" x2="${x1}" y2="${YT(S.ty==='hel'?180:200)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1+4}" y="${YT(S.ty==='hel'?180:200)+3}" fill="#B4235A">max ${S.ty==='hel'?180:200} °F</text>`;
  g=trend(g,S.tr,x0,x1,t0,t1,60,240,'#E08A2A',2);g+=`<text x="${x0}" y="${t0-4}" fill="#B06A1A">oil temperature</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function gearPts(cx,cz,r,Z,ang){const pts=[];const h=Math.min(0.35,r*0.18);for(let i=0;i<Z;i++){const a0=ang+i*2*Math.PI/Z;for(const [da,rr] of [[0,r-h],[0.15,r+h],[0.35,r+h],[0.5,r-h]]){const a=a0+da*2*Math.PI/Z;pts.push([cx+rr*Math.cos(a),0,cz+rr*Math.sin(a)]);}}return pts;}
function draw(){const c=cfg(),r=S.r;if(!r)return;let g='';const hel=S.ty==='hel';const wz=6.2;const oz=c.lo?-9:c.hi?-1.5:-6.2;const oc=lerpC(OIL,'#6B3A12',Math.max(0,(S.T-120)/100));
  // motor behind or beside
  if(hel)g+=part(12,polyS(yCyl(-11.5,1.4,4,-18,-6),`fill="#4E7DB0" ${ES}`)+polyS(arc(a=>[-11.5+4*Math.cos(a),-6,1.4+4*Math.sin(a)],0,360,24),`fill="#6E9BC9" ${ES}`));
  else g+=part(12,polyS(xCyl(-26,-17,0,6,3.4),`fill="#4E7DB0" ${ES}`)+polyS(xEnd(-17,0,6,3.4),`fill="#6E9BC9" ${ES}`)+tYp(-21.5,3.4*0.7,7.4,S.rpm>10?Math.round(S.rpm)+' rpm':'OFF',1.4,'#fff'));
  // housing back + section frame
  g+=part(1,boxS(-17,14,-8,0,-10,10,STEEL3)+rY(-16.4,13.4,-9.4,9.4,`fill="#EEF1F4"`)+rY(-16.4,13.4,-9.4,oz,`fill="${oc}" opacity=".9"`)+cutY(-17,14,-10,-9.4)+cutY(-17,14,9.4,10)+cutY(-17,-16.4,-9.4,9.4)+cutY(13.4,14,-9.4,9.4)+(()=>{let s='';for(let z=-8;z<9;z+=1.5)s+=boxS(14,14.6,-7.5,-0.5,z,z+0.5,STEEL3);return s;})());
  const th=S.th;
  if(hel){const a1=th,a2=-th/(77/17),a3=a2/(-1)*(-1),a4=-a2/(75/19);
    const gs=[[-11.5,0,1.33,17,a1,2],[-4.17,0,6,77,a2+0.02,3],[-4.17,0,1.8,19,a2,4],[4.73,0,7.1,75,a4,5]];
    for(const [x,z,rr,Z,an,pn] of gs){const broken=S.brk&&pn===3;let pts=gearPts(x,z,rr,Z,an);if(broken){pts=pts.map((p,i)=>i<4?[x+(rr-0.4)*Math.cos(an),0,z+(rr-0.4)*Math.sin(an)]:p);}
      g+=part(pn,polyS(pts,`fill="${pn===4||pn===2?'#A3ADB7':STG}" stroke="#5B6670" stroke-width=".3"`)+(c.pt&&(pn===3||pn===5)?(()=>{let s='';for(let k=0;k<6;k++){const a=an+k*1.05;s+=polyS(circ(x+(rr-0.2)*Math.cos(a),z+(rr-0.2)*Math.sin(a),0.15,5),`fill="#5B4636"`);}return s;})():'')+polyS(circ(x,z,0.6,12),`fill="#7E8893" ${ES}`)+`<path d="${path3([[x,0,z],[x+(rr*0.7)*Math.cos(an),0,z+(rr*0.7)*Math.sin(an)]])}" stroke="#7E8893" stroke-width=".6"/>`);}
    g+=part(6,[[-11.5,0],[-4.17,0],[4.73,0]].map(([x,z])=>polyS(circ(x,z,1.05,16),`fill="none" stroke="#5B6670" stroke-width="1.2"`)).join(''));
    g+=part(11,polyS(arc(a=>[-11.5+0.9*Math.cos(a),1,1.4*0+0.9*Math.sin(a)+0],0,360,14),`fill="#2A2D30"`)+polyS(yCyl(-11.5,0,0.6,0,4),`fill="#7E8893" ${ES}`)+polyS(yCyl(4.73,0,1.1,0,5),`fill="#7E8893" ${ES}`)+tYp(4.73,5,-1.8,Math.round(r.nout)+' rpm',1.4,'currentColor'));}
  else{const wa=th;
    g+=part(3,polyS(gearPts(0,-1.2,6.6,40,-th/20),`fill="${BRZ}" stroke="#7A5A2A" stroke-width=".3"`)+polyS(circ(0,-1.2,1.2,12),`fill="#7E8893" ${ES}`)+(c.pt?(()=>{let s='';for(let k=0;k<8;k++){const a=-th/20+k*0.8;s+=polyS(circ(6.3*Math.cos(a),-1.2+6.3*Math.sin(a),0.18,5),`fill="#5B4636"`);}return s;})():''));
    g+=part(5,polyS(yCyl(0,-1.2,1.2,0,5),`fill="#7E8893" ${ES}`)+tYp(0,5,-3.4,Math.round(r.nout)+' rpm',1.4,'currentColor'));
    let wm=rY(-13,13,wz-0.9,wz+0.9,`fill="#8E99A4" ${ES}`)+rY(-10,10,wz-1.6,wz+1.6,`fill="${STG}" ${ES}`);for(let k=-10;k<10;k+=1){const x=k+((wa*0.5)%1);if(x>9.4)continue;wm+=`<path d="${path3([[x,0,wz-1.6],[x+0.6,0,wz+1.6]])}" stroke="#5B6670" stroke-width=".7"/>`;}
    g+=part(2,wm);g+=part(4,rY(-13.4,-11.8,wz-1.4,wz+1.4,`fill="#5B6670" ${ES}`)+rY(11.8,13.4,wz-1.4,wz+1.4,`fill="#5B6670" ${ES}`));
    g+=part(6,polyS(circ(0,-1.2,1.7,14),`fill="none" stroke="#5B6670" stroke-width="1.2"`)+rY(12.6,13.4,wz-1.4,wz+1.4,`fill="#5B6670"`));
    g+=part(11,rY(13.4,14,wz-0.9,wz+0.9,`fill="#2A2D30"`)+pipe([[-17,0,wz],[-14,0,wz]],'#7E8893',2));}
  // splash
  if(S.rpm>100)for(let k=0;k<6;k++){const p=(S.t*1.5+k/6)%1;g+=part(7,polyS(circ(-6+k*3+p*2,oz+p*6,0.22,6),`fill="${oc}"`));}
  // breather, sight, drain
  g+=part(8,boxS(-2.6,-1.4,-0.6,0.6,10,11.4,c.br?RED3:DARK3)+(S.leak>0.2?'':''));
  g+=part(9,polyS(arc(a=>[14.62,-3+1.1*Math.cos(a),-4.4+1.1*Math.sin(a)],0,360,16),`fill="#F4F1EA" ${ES}`)+polyS(arc(a=>[14.63,-3+1*Math.cos(a),-4.4+Math.min(1*Math.sin(a),oz+4.4)],0,360,16),`fill="${oc}"`));
  g+=part(10,boxS(-8.6,-7.4,-0.6,0.6,-10.8,-10,DARK3));
  if(S.leak>0.2)for(let k=0;k<2;k++){const p=(S.t+k/2)%1;g+=polyS(circ(hel?-11.5:14.2,(hel?-1.2:wz)-1-p*6,0.3,6).map(q=>[q[0],hel?2:0,q[2]]),`fill="${oc}"`);}
  if(S.brk)g+=tYp(-16,0.1,12.6,'TOOTH BROKEN',1.8,'#B4235A','start');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg(),r=S.r;if(!r)return;$('ldV').textContent=c.ld+'%';
  $('roO').textContent=Math.round(r.nout)+' rpm · '+Math.round(r.T).toLocaleString()+' lb·ft';$('roE').textContent=r.pin.toFixed(1)+' hp · '+(S.rpm>10?Math.round(r.pout/Math.max(0.01,r.pin)*100):0)+'%';
  $('roT').textContent=Math.round(S.T)+' °F';$('roV').textContent=(S.rpm>10?(0.05+0.1*Math.min(1.5,r.L)+(c.pt?0.12:0)+(S.brk?0.35:0)).toFixed(2):'0.00')+' in/s · '+r.sf.toFixed(2);
  const n=[];let cls='ok';const hel=S.ty==='hel';const tmax=hel?180:200;
  if(S.brk){cls='warn';n.push('A tooth has broken under shock overload: a heavy knock once per revolution of that gear and a comb of harmonics in the spectrum. Stop and replace the gear set; find the cause of the overload (a jam, no shear pin or torque limiter).');}
  if(S.rpm>10){
    if(r.pin>HP*1.15){cls='warn';n.push(`Motor overloaded: ${r.pin.toFixed(1)} hp drawn from a 25 hp motor.`);}
    if(S.T>tmax){cls='warn';n.push(`Oil at ${Math.round(S.T)} °F, over the ${tmax} °F limit: oil is breaking down and the film is thin. ${hel?'':'Worm drives make a lot of heat: check the thermal rating, not just the torque rating.'}`);}
    if(r.sf<1.0){cls='warn';n.push(`Effective service factor ${r.sf.toFixed(2)}: this load is beyond what the reducer was rated for${c.sh?' with shock':''}. Expect pitting and bearing failure.`);}
    if(c.lo){cls='warn';n.push('Oil level low: the gears barely dip, so the mesh and upper bearings run starved: heat, scuffing and wear.');}
    if(c.hi){cls='warn';n.push('Overfilled: the gears churn the oil, wasting power and making heat; oil foams and leaks at the seals.');}
    if(c.wo){cls='warn';n.push(hel?'Oil too thin: the film between the teeth breaks down under load, leading to scuffing and pitting.':'Wrong oil for a worm gear: efficiency drops and the bronze wheel wears fast.');}
    if(S.leak>0.2){cls='warn';n.push('Breather plugged: the hot oil has pressurised the housing and is pushing oil out past the shaft seals.');}
    if(c.pt&&!S.brk){cls='warn';n.push('Worn, pitted teeth: gear mesh frequencies and their harmonics are up, with sidebands spaced at the gear\'s shaft speed (drawn wider apart here so you can see them).');}
    if(!n.length)n.push(`${Math.round(r.nout)} rpm at ${Math.round(r.T).toLocaleString()} lb·ft. ${Math.round(r.pout/r.pin*100)}% efficient: ${r.loss.toFixed(1)} hp becomes heat in the oil${hel?'':' (worm gears slide, so they lose much more than helical gears)'}.`);}
  else n.push('Stopped. Start the motor and set the load.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
