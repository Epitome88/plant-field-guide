const G=2.9;
//@COMMON
initSvg(null);
CO={L:-84,R:96,top:-68,bot:30,gap:13.5};
const QW=3000,FHP=30;
const S={fm:'vfd',spd:0.8,ang:0,CWT:84,HWT:94,lvl:0.75,vib:0.08,trip:false,gbT:120,bio:0,t:0,trC:[],trT:0};
const cfg=()=>({wb:+$('wb').value,ld:+$('ld').value/100,cy:+$('cy').value,sc:$('sc').checked,pn:$('pn').checked,de:$('de').checked,go:$('go').checked,mv:$('mv').checked,wt:$('wt').checked});
PARTS=[
{n:1,name:'Cold water basin',c:'#3E86C9',a:()=>[-5,0,0.9],does:'Collects cold water for the pump suction; holds enough volume to ride through changes.',fails:'Sludge and debris build up; ice in winter; low level starves the pump.',tip:'Keep suction strainers clean and the basin drained, cleaned and disinfected at least once a year (CDC). OSHA advises twice a year.',spec:'Concrete basin, 18 in operating depth.'},
{n:2,name:'Makeup float valve',c:'#C9A227',a:()=>[6.2,0,2.6],does:'Adds city or raw water to replace evaporation, blowdown and drift.',fails:'Stuck shut: level falls. Stuck open: basin overflows down the drain.',tip:'A makeup water meter is the cheapest way to spot a problem.',spec:'2 in mechanical float valve.'},
{n:3,name:'Air inlet louvers',c:'#8E99A4',a:()=>[-8,-3,3.2],does:'Let air in low on the sides while keeping water splashing out and sunlight off the basin.',fails:'Ice forms on them in freezing weather; algae where the sun reaches.',tip:'In winter, ice on louvers means the fan is moving too much air for the load.',spec:'PVC louvers.'},
{n:4,name:'Rain zone',c:'#9FC7E8',a:()=>[-3,0,3.4],does:'Open space under the fill where water falls as drops and air enters.',fails:'—',tip:'Air entering here should be at outdoor conditions; watch for recirculated plume.',spec:'—'},
{n:5,name:'Fill scale / biofilm',c:'#F2F0EA',a:()=>[3,0,6.6],does:'Deposits that build up on the fill surfaces.',fails:'Scale from high cycles; biofilm without biocide. Both block passages and add weight (fill can collapse).',tip:'Look at the fill from below with a flashlight; white crust or slime means a treatment problem.',spec:'—'},
{n:6,name:'Film fill',c:'#C8D0D7',a:()=>[-5,0,6.4],does:'Corrugated PVC sheets that spread water into thin films for maximum contact with air.',fails:'Scaled, fouled or sagging fill cuts performance badly.',tip:'Approach rising over months at the same wet bulb and load is the fouled-fill signature.',spec:'4 ft deep cross-corrugated PVC.'},
{n:7,name:'Spray nozzles and headers',c:'#E0533A',a:()=>[-3.5,0,8.7],does:'Distribute hot water evenly over the fill.',fails:'Plugged nozzles leave dry spots, and air takes the easy path through them.',tip:'Look down through the eliminators with the fan locked out and water on: you\'re looking for even spray cones.',spec:'Low-pressure square spray nozzles.'},
{n:8,name:'Drift eliminators',c:'#6E9BC9',a:()=>[-5.5,0,10],does:'Chevron blades that catch droplets carried by the air.',fails:'Missing or broken sections: water and treatment chemicals (and Legionella) blow off the tower.',tip:'Drift should be below 0.005% of flow with good eliminators.',spec:'Cellular PVC, 0.001% drift.'},
{n:9,name:'Fan stack',c:'#8E99A4',a:()=>[-4,-1,13.4],does:'Velocity-recovery cylinder that improves fan efficiency and throws the plume up.',fails:'Corrosion; tip clearance too big.',tip:'Keep blade tip clearance per the maker (about 1/2 in to 1 in).',spec:'14 ft diameter.'},
{n:10,name:'Fan',c:'#5B6670',a:()=>[2,0,12.2],does:'Multi-blade axial fan that pulls air up through the tower (induced draft).',fails:'Uneven blade pitch, cracked hubs, ice build-up: vibration.',tip:'Set all blades to the same pitch with a protractor; check after any work.',spec:'8 blades, adjustable pitch.'},
{n:11,name:'Gearbox',c:'#4E7DB0',a:()=>[0.6,0,11.6],does:'Right-angle reducer under the fan; the motor drives it through a long driveshaft.',fails:'Low oil: bearing and gear failure, high vibration.',tip:'The oil level gauge and fill line are usually piped to outside the stack so you can check them safely.',spec:'Ratio about 10:1.'},
{n:12,name:'Motor and driveshaft',c:'#4E7DB0',a:()=>[7.4,-1,11.6],does:'Motor outside the airstream drives the gearbox through a composite driveshaft.',fails:'Shaft misalignment; coupling failure.',tip:'A VFD often needs a minimum speed to keep the gearbox splash-lubricated.',spec:'30 hp, VFD.'},
{n:13,name:'Vibration switch',c:'#E08A2A',a:()=>[1.6,-1,11.2],does:'Trips the fan on high vibration.',fails:'Bypassed after nuisance trips.',tip:'Never bypass it: a thrown blade can go through the stack.',spec:'Trip 0.5 in/s.'},
{n:14,name:'Pump, load and blowdown',c:'#3E86C9',a:()=>[11.4,-1,1.4],does:'Pumps cold water to the condenser or heat exchanger and back as hot water. Blowdown bleeds off concentrated water.',fails:'Blowdown valve stuck: cycles too high (scale) or too low (water wasted).',tip:'Conductivity controller opens blowdown at a set point.',spec:'3,000 gpm.'}
];
wireUI();legend();
seg('data-fm',v=>{S.fm=v;});
$('bRst').addEventListener('click',()=>{if(S.vib<0.45)S.trip=false;});
function approach(wb,range,air,c){const a=Math.max(0.12,air);let ap=7*Math.pow(Math.max(1,range)/10,0.4)*Math.pow(a,-0.75)*(1+(78-wb)*0.018);if(c.sc)ap*=1.7;if(c.pn)ap*=1.3;if(S.bio>0.5)ap*=1+0.5*(S.bio-0.5);return ap;}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;
  const range=10*c.ld;
  let tgt={off:0,half:0.5,full:1}[S.fm];
  if(S.fm==='vfd'){let lo=0.2,hi=1;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(c.wb+approach(c.wb,range,m,c)>85)lo=m;else hi=m;}tgt=hi;if(c.wb+approach(c.wb,range,0.2,c)<85)tgt=0.2;}
  if(S.trip)tgt=0;S.spd+=(tgt-S.spd)*Math.min(1,dt*0.8);
  const ap=approach(c.wb,range,S.spd+0.12*(1-S.spd),c);const cw=c.wb+ap;S.CWT+=(cw-S.CWT)*Math.min(1,dt*0.6);S.HWT=S.CWT+range;S.ap=S.CWT-c.wb;S.range=range;
  // water balance
  S.E=0.001*QW*range*(S.spd>0.05?1:0.8);S.D=QW*(c.de?0.002:0.00001);S.B=Math.max(0,S.E/(c.cy-1)-S.D);S.M=c.mv?0:S.E+S.B+S.D;
  S.lvl=Math.max(0,Math.min(0.8,S.lvl+((S.M)-(S.E+S.B+S.D))/2000*dt+(c.mv?0:(0.75-S.lvl)*dt*0.5)));
  // vibration
  if(c.go)S.gbT=Math.min(260,S.gbT+dt*9*Math.max(0.3,S.spd));else S.gbT+=(110+40*S.spd-S.gbT)*dt*0.1;
  const vt=(0.06+(c.go?Math.max(0,(S.gbT-150)/110)*0.6:0)+(S.ice?0.15:0))*(0.5+0.5*S.spd);S.vib+=(vt-S.vib)*Math.min(1,dt*1.5);if(S.vib>0.5)S.trip=true;
  S.bio=c.wt?Math.min(1,S.bio+dt*0.03):Math.max(0,S.bio-dt*0.05);
  S.ice=c.wb<34&&S.CWT<42&&S.spd>0.3;
  if(!RM)S.ang+=dt*S.spd*9;
  if(S.t-S.trT>0.12){S.trT=S.t;S.trC.push(S.CWT);if(S.trC.length>200)S.trC.shift();}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=300,y0=16,y1=200,wmin=20,wmax=85,tmin=30,tmax=120;const X=w=>x0+(w-wmin)/(wmax-wmin)*(x1-x0),Y=t=>y1-(Math.max(tmin,Math.min(tmax,t))-tmin)/(tmax-tmin)*(y1-y0);
  for(const t of [40,60,80,100,120])g+=`<line x1="${x0}" y1="${Y(t)}" x2="${x1}" y2="${Y(t)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(t)+3}" text-anchor="end">${t}</text>`;
  for(const w of [20,40,60,80])g+=`<text x="${X(w)}" y="${y1+12}" text-anchor="middle">${w}</text>`;g+=`<text x="${(x0+x1)/2}" y="${y1+24}" text-anchor="middle" opacity=".7">wet bulb, °F</text><text x="${x0}" y="10" opacity=".8">cold water, °F</text>`;
  let dw='';for(let w=wmin;w<=wmax;w+=5)dw+=(w===wmin?'M':'L')+X(w)+','+Y(w);g+=`<path d="${dw}" stroke="currentColor" stroke-dasharray="2 3" opacity=".5" fill="none"/><text x="${X(80)}" y="${Y(80)+12}" opacity=".6">wet bulb</text>`;
  [['full',1,'#3E86C9'],['half',0.5,'#8E6FC1'],['off',0,'#B4235A']].forEach(([n,s,col],i)=>{let d='';for(let w=wmin;w<=wmax;w+=2){d+=(w===wmin?'M':'L')+X(w).toFixed(1)+','+Y(w+approach(w,S.range||9,s+0.12*(1-s),c)).toFixed(1);}g+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="1.6"/><text x="${x0+4}" y="${y0+8+i*11}" fill="${col}">fan ${n}</text>`;});
  g+=`<line x1="${x0}" y1="${Y(85)}" x2="${x1}" y2="${Y(85)}" stroke="#2F9E5B" stroke-dasharray="4 3"/><text x="${x1}" y="${Y(85)-3}" text-anchor="end" fill="#2F9E5B">setpoint 85</text>`;
  g+=`<circle cx="${X(c.wb)}" cy="${Y(S.CWT)}" r="5" fill="#E08A2A" stroke="#fff" stroke-width="1.5"/>`;
  // water balance bar
  const bx=370,bw=50,by0=30,by1=200;const tot=Math.max(S.E+S.B+S.D,1);const sc=v=>v/80*(by1-by0);let yy=by1;
  g+=`<text x="${bx-20}" y="16" opacity=".8">water use, gpm</text>`;
  [['evaporation',S.E,'#9FC7E8'],['blowdown',S.B,'#C9A227'],['drift',S.D,'#E0533A']].forEach(([n,v,col])=>{const h=Math.min(by1-by0,sc(v));yy-=h;g+=`<rect x="${bx}" y="${yy}" width="${bw}" height="${h}" fill="${col}"/>`+(h>8?`<text x="${bx+bw+6}" y="${yy+h/2+3}">${n} ${v.toFixed(1)}</text>`:`<text x="${bx+bw+6}" y="${yy+3}">${n} ${v.toFixed(1)}</text>`);});
  g+=`<rect x="${bx}" y="${by0}" width="${bw}" height="${by1-by0}" fill="none" stroke="currentColor" opacity=".3"/><text x="${bx}" y="${by1+14}">makeup ${S.M.toFixed(1)} gpm${c.mv?' (STUCK)':''}</text><text x="${bx}" y="${by1+28}">${c.cy} cycles · ${Math.round(S.M*60*24).toLocaleString()} gal/day</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const t=S.t;const X0=-8,X1=8,YB=-6,ZT=11;const hot='#E0533A',cold='#3E86C9';
  // ground
  g+=polyS([[-10,-8,0],[15,-8,0],[15,3,0],[-10,3,0]],`fill="currentColor" opacity=".05"`);
  // casing back & left walls (interior)
  g+=polyS([[X0,YB,0],[X1,YB,0],[X1,YB,ZT],[X0,YB,ZT]],`fill="#C8CDD2" ${ES}`)+polyS([[X0,YB,4.6],[X0,0,4.6],[X0,0,ZT],[X0,YB,ZT]],`fill="#B9C1C9" ${ES}`);
  // louvers left wall
  g+=part(3,polyS([[X0,YB,1.8],[X0,0,1.8],[X0,0,4.6],[X0,YB,4.6]],`fill="#E3E6E9" opacity=".7" ${ES}`)+(()=>{let d='';for(let z=2.1;z<4.6;z+=0.5)d+=`<path d="${path3([[X0,YB,z],[X0,0,z+0.25]])}" stroke="${S.ice?'#E8EEF3':'#8E99A4'}" stroke-width="${S.ice?2.2:1}"/>`;return d;})()+(S.ice?tYp(X0,-3,1.2,'ICE',1.3,'#3E86C9'):''));
  // basin
  const lz=0.2+1.6*S.lvl;
  g+=part(1,boxS(X0,X1,YB,0,-0.3,0,['#A3ADB7','#7E8893','#8E99A4'])+polyS([[X0,0,0],[X1,0,0],[X1,0,lz],[X0,0,lz]],`fill="${S.bio>0.5?lerpC(cold,'#5FA35A',S.bio-0.4):cold}" opacity=".8"`)+polyS([[X0,YB,lz],[X1,YB,lz],[X1,0,lz],[X0,0,lz]],`fill="${cold}" opacity=".35"`)+cutS([[X0-0.3,0,-0.3],[X0,0,-0.3],[X0,0,2],[X0-0.3,0,2]])+(S.lvl<0.25?tYp(0,0,0.6,'LOW LEVEL',1.3,'#B4235A'):''));
  // makeup valve
  g+=part(2,pipe([[9,-1,2.4],[6.4,-1,2.4]],'#7E8893',0.8)+boxS(6,6.8,-1.4,-0.6,2,2.8,[c.mv?'#B4235A':'#C9A227','#9C7C17','#B08D1C'])+`<path d="${path3([[6.2,-1,2],[5.4,-1,lz+0.1]])}" stroke="#5B6670" stroke-width=".8"/>`+polyS(circ(0,0,0.35,10).map(p=>[5.4+p[0],-1,lz+0.1+p[2]*0.6]),`fill="#E2C25A" ${ES}`)+(S.M>0.5&&!RM?flow([[9,-1,2.4],[6.4,-1,2.4]],'#fff',0.6,t*30):''));
  // rain zone drops
  if(!RM){let d='';for(let k=0;k<40;k++){const x=X0+0.5+(k*37%150)/10,yy=-0.2-(k*13%55)/10;const zz=4.6-((t*3+k*0.37)%1)*(4.6-lz);d+=`<path d="${path3([[x,yy,zz],[x,yy,zz-0.25]])}" stroke="${lerpC(cold,'#9FC7E8',0.4)}" stroke-width=".8"/>`;}g+=part(4,d);}
  // fill
  const scale=c.sc,bioC=S.bio>0.5;
  g+=part(6,polyS([[X0,0,4.6],[X1,0,4.6],[X1,0,8],[X0,0,8]],`fill="${bioC?'#B9D3B0':'#DCE2E6'}" ${ES}`)+polyS([[X0,YB,8],[X1,YB,8],[X1,0,8],[X0,0,8]],`fill="#C8D0D7" ${ES}`)+(()=>{let d='';for(let x=X0+0.3;x<X1;x+=0.5)d+=`<path d="${path3([[x,0,4.6],[x+0.25,0,5.45],[x,0,6.3],[x+0.25,0,7.15],[x,0,8]])}" fill="none" stroke="#8E99A4" stroke-width=".55"/>`;return d;})());
  if(scale||bioC)g+=part(5,(()=>{let d='';for(let k=0;k<26;k++){const x=X0+0.6+(k*53%146)/10,z=4.8+(k*29%31)/10;d+=polyS(circ(x,z,0.22,6),`fill="${scale?'#F2F0EA':'#5FA35A'}" opacity=".9"`);}return d;})()+tYp(3,0,4.0,scale?'SCALE':'BIOFILM',1.2,scale?'#7E8893':'#3E7A39'));else g+=part(5,'');
  // distribution
  g+=part(7,pipe([[X0+0.5,-3,8.7],[X1-0.2,-3,8.7]],hot,1.4)+[-6,-3.5,-1,1.5,4,6.5].map((x,i)=>{const plug=c.pn&&(i===1||i===4);return polyS([[x-0.25,-3,8.5],[x+0.25,-3,8.5],[x+0.15,-3,8.2],[x-0.15,-3,8.2]],`fill="#5B6670"`)+(plug?tYp(x,-3,7.4,'×',1.6,'#B4235A'):polyS([[x,-3,8.2],[x-1.2,-1.2,8.0],[x+1.2,-1.2,8.0]],`fill="#9FC7E8" opacity=".5"`));}).join('')+pipe([[X1+1.4,-3,1],[X1+1.4,-3,8.7],[X1-0.2,-3,8.7]],hot,1.4));
  // eliminators
  g+=part(8,c.de?tYp(0,0,10,'NO ELIMINATORS',1.2,'#B4235A'):polyS([[X0,YB,9.6],[X1,YB,9.6],[X1,0,9.6],[X0,0,9.6]],`fill="#8EB3D9" opacity=".6" ${ES}`)+(()=>{let d='';for(let x=X0+0.3;x<X1;x+=0.6)d+=`<path d="${path3([[x,0,9.6],[x+0.3,0,10],[x,0,10.4]])}" fill="none" stroke="#3D6A99" stroke-width=".7"/>`;return d;})());
  // air flow arrows
  if(!RM&&S.spd>0.05){let d='';for(let k=0;k<5;k++){const x=X0+1.6+k*3;d+=flow([[X0-2,-3,3.2],[x,-3,3.6],[x,-3,10.6]],'#fff',0.9,t*20*S.spd);}g+=d;}
  // fan deck + stack
  g+=polyS([[X0,YB,ZT+0.35],[X1,YB,ZT+0.35],[X1,0,ZT+0.35],[X0,0,ZT+0.35]],`fill="#A3ADB7" opacity=".28" stroke="#5B6670" stroke-width=".4"`)+cutS([[X0,0,ZT],[X1,0,ZT],[X1,0,ZT+0.35],[X0,0,ZT+0.35]]);
  g+=part(9,polyS(zH(0,4.2,ZT+0.35,ZT+3.6),`fill="#8E99A4" ${ES}`)+cutS([[-4.2,0,ZT+0.35],[-3.9,0,ZT+0.35],[-3.9,0,ZT+3.6],[-4.2,0,ZT+3.6]])+cutS([[3.9,0,ZT+0.35],[4.2,0,ZT+0.35],[4.2,0,ZT+3.6],[3.9,0,ZT+3.6]]));
  // gearbox + fan
  g+=part(11,boxS(-0.6,0.6,-0.8,0.4,ZT+0.35,ZT+1.2,[c.go&&S.gbT>170?'#E08A2A':'#6E9BC9','#3D6A99','#4E7DB0']));
  g+=part(10,(()=>{let d='';for(let k=0;k<8;k++){const a=S.ang+k*Math.PI/4;const ca=Math.cos(a),sa=Math.sin(a);if(sa>0.15)continue;const p=[[0.4*ca,0.4*sa,ZT+1.5],[3.8*ca-0.3*sa,3.8*sa+0.3*ca,ZT+1.5],[3.8*ca+0.3*sa,3.8*sa-0.3*ca,ZT+1.55],[0.4*ca,0.4*sa,ZT+1.55]];d+=polyS(p,`fill="#5B6670" ${ES}`);}return d+polyS(zEnd(0,0,ZT+1.55,0.5),`fill="#3A4048"`);})()+(S.trip?tYp(0,0,ZT+4.2,'FAN TRIPPED',1.4,'#B4235A'):''));
  // vib switch
  g+=part(13,boxS(1,1.6,-1.4,-0.8,ZT+0.35,ZT+0.9,[S.trip?'#B4235A':'#E08A2A','#B06A1A','#C97A22']));
  // motor & shaft
  g+=part(12,polyS(xCyl(0.6,6.6,-0.2,ZT+0.8,0.18),`fill="#7E8893" ${ES}`)+polyS(xCyl(6.6,9.2,-0.2,ZT+1.0,0.8),`fill="#4E7DB0" ${ES}`)+polyS(xEnd(9.2,-0.2,ZT+1.0,0.8),`fill="#6E9BC9" ${ES}`));
  // plume / drift
  if(!RM&&S.spd>0.05){for(let k=0;k<6;k++){const tt=((t*0.5*S.spd+k/6)%1);g+=polyS(circ((k%3-1)*1.2+tt*2,ZT+4+tt*5,0.8+tt*2,10).map(p=>[p[0],-2,p[2]]),`fill="#F2F0EA" opacity="${(0.55-tt*0.5)*(c.wb<50?1.4:0.7)}"`);}
    if(c.de)for(let k=0;k<12;k++){const tt=((t*0.9+k/12)%1);g+=polyS(circ(-3+(k*7%60)/10+tt*3,ZT+3.6+tt*4,0.12,6).map(p=>[p[0],-1.5,p[2]]),`fill="${cold}"`);}}
  // pump loop
  g+=part(14,pipe([[X1,-3,0.9],[11,-3,0.9]],cold,1.4)+boxS(10.6,12.2,-4,-2,0,1.8,['#6E9BC9','#3D6A99','#4E7DB0'])+pipe([[11.4,-3,1.8],[11.4,-3,4.5],[13,-3,4.5]],cold,1.4)+boxS(12.6,14.4,-4.2,-1.8,3.6,6.6,['#DCC06A','#9C7C17','#C9A227'])+tXp(14.45,-3,5,'LOAD',1.2,'#3A4048')+pipe([[13.5,-3,6.6],[13.5,-3,7.4],[X1+1.4,-3,7.4]],hot,1.4)+pipe([[11.4,-3,3],[12.6,-1,3],[12.6,-1,0.2]],'#C9A227',0.6)+tYp(12.8,-1,-0.6,'BLOWDOWN',0.9,'#9C7C17'));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('wbV').textContent=c.wb+' °F';$('ldV').textContent=Math.round(c.ld*100)+'% ('+(c.ld*15).toFixed(1)+' MBtu/h, '+Math.round(c.ld*1250)+' tons)';$('cyV').textContent=c.cy+' ×';
  $('roT').textContent=S.HWT.toFixed(1)+' / '+S.CWT.toFixed(1)+' °F';$('roR').textContent=(S.range||0).toFixed(1)+' · '+(S.ap||0).toFixed(1)+' °F';$('roF').textContent=Math.round(S.spd*100)+'% · '+(FHP*Math.pow(S.spd,3)).toFixed(1)+' hp';$('roM').textContent=S.M.toFixed(1)+' gpm · '+Math.round(S.lvl/0.8*100)+'%';
  const ns=[];let cls='ok';
  if(S.trip){cls='warn';ns.push(`Fan tripped on vibration (${S.vib.toFixed(2)} in/s)${c.go?': the gearbox ran low on oil and its bearings are failing. Check oil before resetting.':'.'} Without the fan, cold water climbs to ${S.CWT.toFixed(0)} °F.`);}
  if(c.sc||c.pn){cls='warn';ns.push(`Approach ${S.ap.toFixed(1)} °F at ${c.wb} °F wet bulb: ${c.sc?'scaled fill has lost surface and airflow':''}${c.sc&&c.pn?'; ':''}${c.pn?'plugged nozzles leave dry patches the air short-circuits through':''}. The fan works harder for the same water temperature.`);}
  if(c.go&&!S.trip){cls='warn';ns.push(`Gearbox low on oil: gearbox ${Math.round(S.gbT)} °F and vibration ${S.vib.toFixed(2)} in/s, rising toward the 0.5 in/s trip.`);}
  if(c.de){cls='warn';ns.push(`Drift eliminators missing: ${S.D.toFixed(1)} gpm of water droplets with treatment chemicals (and any Legionella) blowing off the tower.`);}
  if(c.mv){cls='warn';ns.push(`Makeup valve stuck shut: the basin is losing ${(S.E+S.B+S.D).toFixed(0)} gpm. ${S.lvl<0.25?'Level is low: the pump will start to vortex and cavitate.':''}`);}
  if(c.cy>=7&&!c.wt)ns.push(`${c.cy} cycles saves water, but minerals are ${c.cy}× concentrated: scale risk unless the treatment program allows it.`);
  if(c.wt){cls='warn';ns.push(S.bio>0.5?'Water treatment off: biofilm is growing on the fill and in the basin, cutting performance and raising Legionella risk.':'Water treatment off: biofilm will start to grow.');}
  if(S.ice){cls='warn';ns.push('Ice on the louvers: freezing wet bulb and the fan moving too much air. Slow the fan or reverse it to de-ice, and keep water flowing.');}
  if(!ns.length)ns.push(`Cold water ${S.CWT.toFixed(1)} °F: ${S.ap.toFixed(1)} °F above the ${c.wb} °F wet bulb, ${S.range.toFixed(1)} °F range. ${S.fm==='vfd'?`VFD holds 85 °F at ${Math.round(S.spd*100)}% speed, using ${(FHP*Math.pow(S.spd,3)).toFixed(1)} hp instead of ${FHP}.`:''}`);
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,2);
select(6,false);
})();
