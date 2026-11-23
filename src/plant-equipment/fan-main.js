const G=3.2;
//@COMMON
initSvg(null);
CO={L:-90,R:90,top:-54,bot:54,gap:14.5};
const QD=14000,QR=20000,PS0=4.0,R0=4.0,RE=6.4,W=2.6,RW=3.4;
const S={cm:'dmp',ang:0,Q:11200,Ps:2.6,bhp:8,eta:0.8,n:1,th:1,v:1,vib:0.08,t:0};
const cfg=()=>({fw:+$('fw').value/100,sr:+$('sr').value/100,bu:$('bu').checked,bw:$('bw').checked,el:$('el').checked,bs:$('bs').checked,lk:$('lk').checked});
PARTS=[
{n:1,name:'Scroll housing',c:'#6E9BC9',a:()=>[-5.6,-1.3,-3.6],does:'Spiral casing that widens around the wheel, converting velocity into static pressure.',fails:'Air leaks at seams and the shaft seal; build-up in the scroll; cracked welds from vibration.',tip:'The rotation arrow is on the housing. Check it on every new motor or rewiring.',spec:'Arrangement 9 (belt drive), clockwise rotation.'},
{n:2,name:'Wheel (backward-inclined)',c:'#C8D0D7',a:()=>[2.3,0,-1.7],does:'Flat blades leaning back against rotation; efficient, with a non-overloading power curve.',fails:'Dirt builds up on the blade backs and causes unbalance; erosion; cracked blades.',tip:'Clean and re-balance together: removing build-up unevenly can make vibration worse.',spec:'36 in, 10 blades, 1,200 rpm.'},
{n:3,name:'Inlet cone',c:'#A3ADB7',a:()=>[0,1.2,2.6],does:'Guides air smoothly into the wheel eye. Drawn ghosted: it\'s on the half cut away.',fails:'Gap or overlap with the wheel wrong: recirculation and lost efficiency.',tip:'Set the cone-to-wheel overlap to the maker\'s dimension after any wheel work.',spec:'Spun steel.'},
{n:4,name:'Inlet vanes',c:'#E2C25A',a:()=>[1.5,1.0,1.3],does:'Radial vanes in the inlet that turn to pre-swirl the air, reducing the work the wheel does.',fails:'Linkage wear and sticking; ice; vanes out of sync.',tip:'Check that all vanes move together, and that 0% on the actuator means fully closed.',spec:'8 vanes, 0–90°.'},
{n:5,name:'Cutoff',c:'#5B6670',a:()=>[0.5,0,4.1],does:'Tongue where the scroll meets the outlet; separates outgoing air from air going round again.',fails:'Too close to the wheel: blade-pass noise. Worn: recirculation.',tip:'Blade-pass frequency = blades × rpm ÷ 60 (200 Hz here).',spec:'—'},
{n:6,name:'Outlet duct',c:'#A3ADB7',a:()=>[11.4,-1.3,6.6],does:'Carries air to the system: coils, filters, ducts and diffusers.',fails:'Elbow too close to the outlet: system effect, lost pressure.',tip:'Measure static pressure before and after each component to find the restriction.',spec:'24 × 36 in.'},
{n:7,name:'Opposed-blade damper',c:'#E2C25A',a:()=>[8.2,0,5.2],does:'Adjacent blades rotate in opposite directions, giving a fairly linear flow response for control.',fails:'Blades stuck by corrosion; linkage slipped so the blades don\'t match the indicator.',tip:'Look at the blades, not just the actuator indicator.',spec:'3 blades.'},
{n:8,name:'Damper actuator and linkage',c:'#3A4048',a:()=>[8,-1.3,7.6],does:'Electric or pneumatic actuator driving the blades through a crank arm and jackshaft.',fails:'Setscrew slips on the jackshaft: the actuator moves but the blades don\'t.',tip:'Scribe a mark across the crank and shaft so slipping is easy to see.',spec:'4–20 mA modulating.'},
{n:9,name:'Shaft, hub and bearings',c:'#7E8893',a:()=>[0,-1.2,0],does:'Shaft runs in two pillow-block bearings behind the housing; the wheel hub is keyed and set-screwed to it.',fails:'Loose hub setscrews; bearings running hot or noisy (page 07).',tip:'Lock the wheel against windmilling before working near it.',spec:'2-7/16 in shaft.'},
{n:10,name:'Belt drive',c:'#3A4048',a:()=>[-13,-5.5,-2.0],does:'V-belts from the motor sheave to the fan sheave set the fan speed.',fails:'Slipping belts lose speed and therefore flow, pressure and power by the fan laws.',tip:'Measure fan rpm with a strobe or tach and compare it to the design.',spec:'3 × B-section belts.'},
{n:11,name:'Motor',c:'#4E7DB0',a:()=>[-13,-1,-3.5],does:'Drives the fan; often on a VFD.',fails:'Overloaded on forward-curved fans when system resistance drops.',tip:'Read amps, then compare them to the fan curve power and nameplate.',spec:'20 hp, 1,780 rpm.'},
{n:12,name:'Vibration sensor',c:'#E08A2A',a:()=>[-13,-0.4,-1.7],does:'Accelerometer reading velocity (in/s) for trending and alarms.',fails:'Loose mount reads low.',tip:'Rising 1× vibration on a fan usually means build-up or a loose wheel.',spec:'Alarm 0.3 in/s, trip 0.5 in/s.'}
];
wireUI();legend();
seg('data-cm',v=>{S.cm=v;});
// fan model
function fanPs(Q,n,c){if(n<=0)return 0;const bw=c.bw;const Qm=(bw?12000:QR)*n;const x=Q/Qm;let p=n*n*PS0*(bw?0.4:1)*(1+0.25*x-1.25*x*x);if(c.bu)p*=0.93;if(c.el)p*=0.82;return p;}
function eta(Q,n,c){const x=Q/(QR*Math.max(0.05,n));let e=0.82*Math.max(0.3,1-Math.pow((x-0.62)/0.75,2));if(c.bw)e*=0.45;if(c.bu)e*=0.94;if(c.el)e*=0.92;return e;}
const sys=(Q,c)=>c.sr*2.0*Math.pow(Q/QD,2);
function wideOpen(n,c){let lo=0,hi=QR*1.2*n;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(fanPs(m,n,c)>sys(m,c))lo=m;else hi=m;}return lo;}
function solve(c,cm,fw){const nmax=c.bs?0.88:1;const Qt=fw*QD;let r={};
  if(cm==='vfd'){const Qw=wideOpen(nmax,c);if(Qw<=Qt)return {Q:Qw,n:nmax,Ps:sys(Qw,c),th:1,v:1,bhp:Qw*sys(Qw,c)/(6356*eta(Qw,nmax,c))/0.96,cap:true};
    let lo=0.15,hi=nmax;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(fanPs(Qt,m,c)<sys(Qt,c))lo=m;else hi=m;}const n=hi;return {Q:Qt,n,Ps:sys(Qt,c),th:1,v:1,bhp:Qt*sys(Qt,c)/(6356*eta(Qt,n,c))/0.96};}
  if(cm==='viv'){if(c.lk){const Q=wideOpen(nmax,c);return {Q,n:nmax,Ps:sys(Q,c),th:1,v:1,bhp:Q*sys(Q,c)/(6356*eta(Q,nmax,c)),broken:true};}
    const Qw=wideOpen(nmax,c);if(Qw<=Qt)return {Q:Qw,n:nmax,Ps:sys(Qw,c),th:1,v:1,bhp:Qw*sys(Qw,c)/(6356*eta(Qw,nmax,c)),cap:true};
    let lo=0,hi=1;for(let i=0;i<40;i++){const m=(lo+hi)/2;const ne=nmax*(0.45+0.55*m);if(fanPs(Qt,ne,c)<sys(Qt,c))lo=m;else hi=m;}const v=hi,ne=nmax*(0.45+0.55*v);
    const pv=solve(c,'vfd',fw).bhp,pd=solve(c,'dmp',fw).bhp;return {Q:Qt,n:nmax,ne,Ps:sys(Qt,c),th:1,v,bhp:pv+0.45*(pd-pv)};}
  // damper
  if(c.lk){const Q=wideOpen(nmax,c);return {Q,n:nmax,Ps:sys(Q,c),th:1,v:1,bhp:Q*sys(Q,c)/(6356*eta(Q,nmax,c)),broken:true};}
  const Qw=wideOpen(nmax,c);if(Qw<=Qt)return {Q:Qw,n:nmax,Ps:sys(Qw,c),th:1,v:1,bhp:Qw*sys(Qw,c)/(6356*eta(Qw,nmax,c)),cap:true};
  const Pf=fanPs(Qt,nmax,c),dP=Math.max(0,Pf-sys(Qt,c));const th=1/Math.sqrt(1+dP/(0.5*sys(Qt,c)));return {Q:Qt,n:nmax,Ps:Pf,dP,th,v:1,bhp:Qt*Pf/(6356*eta(Qt,nmax,c))};}
// ---------- model ----------
function step(dt){const c=cfg();S.t+=dt;const r=solve(c,S.cm,c.fw);S.r=r;
  const k=Math.min(1,dt*2.5);S.Q+=(r.Q-S.Q)*k;S.Ps+=(r.Ps-S.Ps)*k;S.bhp+=(r.bhp-S.bhp)*k;S.n+=(r.n-S.n)*k;S.th+=(r.th-S.th)*k;S.v+=(r.v-S.v)*k;
  S.eta=S.Q*S.Ps/(6356*Math.max(0.1,S.bhp));
  const vt=(0.07+(c.bu?0.36:0)*S.n*S.n+(c.el?0.09:0)+(c.bw?0.05:0)+(c.bs?0.04:0)+(S.cm==='dmp'&&S.th<0.5?0.05:0))*Math.max(0.3,S.n);S.vib+=(vt-S.vib)*k;
  if(!RM)S.ang+=dt*S.n*(c.bw?-1:1)*5;}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=290,y0=18,y1=196,qmax=20000,pmax=5;const X=q=>x0+q/qmax*(x1-x0),Y=p=>y1-Math.max(0,Math.min(pmax,p))/pmax*(y1-y0);
  for(const p of [0,1,2,3,4,5])g+=`<line x1="${x0}" y1="${Y(p)}" x2="${x1}" y2="${Y(p)}" stroke="currentColor" opacity=".07"/><text x="${x0-3}" y="${Y(p)+3}" text-anchor="end">${p}</text>`;
  for(const q of [0,5000,10000,15000,20000])g+=`<text x="${X(q)}" y="${y1+12}" text-anchor="middle">${q/1000}k</text>`;g+=`<text x="${(x0+x1)/2}" y="${y1+24}" text-anchor="middle" opacity=".7">cfm</text><text x="${x0}" y="10" opacity=".8">static pressure, in WG</text>`;
  const r=S.r||{n:1};const nC=S.cm==='viv'&&r.ne?r.ne:r.n;
  let d1='',d2='',ds='';for(let i=0;i<=60;i++){const q=i/60*qmax;const p1=fanPs(q,c.bs?0.88:1,c),p2=fanPs(q,nC,c);if(p1>0)d1+=(d1?'L':'M')+X(q).toFixed(1)+','+Y(p1).toFixed(1);if(p2>0)d2+=(d2?'L':'M')+X(q).toFixed(1)+','+Y(p2).toFixed(1);ds+=(i?'L':'M')+X(q).toFixed(1)+','+Y(sys(q,c)).toFixed(1);}
  g+=`<path d="${d1}" fill="none" stroke="#3E86C9" stroke-width="1.2" stroke-dasharray="4 3" opacity=".7"/><path d="${d2}" fill="none" stroke="#3E86C9" stroke-width="2.2"/><path d="${ds}" fill="none" stroke="#2F9E5B" stroke-width="2"/>`;
  if(S.cm==='dmp'&&r.dP>0.05){let dd='';for(let i=0;i<=60;i++){const q=i/60*qmax;const k=1/(S.th*S.th)-1;dd+=(i?'L':'M')+X(q).toFixed(1)+','+Y(sys(q,c)*(1+0.5*k)).toFixed(1);}g+=`<path d="${dd}" fill="none" stroke="#C9A227" stroke-width="1.6" stroke-dasharray="3 2"/><text x="${X(S.Q)-6}" y="${Y(S.Ps)-10}" text-anchor="end" fill="#9C7C17">system + damper</text>`;}
  g+=`<circle cx="${X(S.Q)}" cy="${Y(S.Ps)}" r="5" fill="#E08A2A" stroke="#fff" stroke-width="1.5"/>`;
  g+=`<text x="${x1}" y="${y0+6}" text-anchor="end" fill="#3E86C9">fan${S.cm==='vfd'?' at '+Math.round(r.n*1200)+' rpm':S.cm==='viv'?' with vanes '+Math.round(S.v*100)+'%':''}</text><text x="${x1}" y="${y0+18}" text-anchor="end" fill="#2F9E5B">system</text>`;
  // power vs flow for 3 methods
  const px0=340,px1=548,py0=18,py1=196,bmax=25;const PX=f=>px0+(f-0.3)/0.75*(px1-px0),PY=b=>py1-Math.min(bmax,b)/bmax*(py1-py0);
  g+=`<text x="${px0}" y="10" opacity=".8">shaft hp vs airflow wanted</text>`;for(const b of [0,10,20])g+=`<line x1="${px0}" y1="${PY(b)}" x2="${px1}" y2="${PY(b)}" stroke="currentColor" opacity=".07"/><text x="${px0-3}" y="${PY(b)+3}" text-anchor="end">${b}</text>`;
  for(const f of [0.4,0.6,0.8,1.0])g+=`<text x="${PX(f)}" y="${py1+12}" text-anchor="middle">${f*100}%</text>`;
  const cols={dmp:'#C9A227',viv:'#8E6FC1',vfd:'#2F9E5B'},labs={dmp:'damper',viv:'inlet vanes',vfd:'VFD'};
  ['dmp','viv','vfd'].forEach((m,i)=>{let d='';const cc=Object.assign({},c,{lk:false});for(let k=0;k<=28;k++){const f=0.3+k/28*0.75;const s=solve(cc,m,f);d+=(k?'L':'M')+PX(f).toFixed(1)+','+PY(s.bhp).toFixed(1);}g+=`<path d="${d}" fill="none" stroke="${cols[m]}" stroke-width="${m===S.cm?2.4:1.2}" opacity="${m===S.cm?1:0.6}"/><text x="${px0+6}" y="${py0+10+i*12}" fill="${cols[m]}">${labs[m]}</text>`;});
  g+=`<circle cx="${PX(Math.min(1.05,S.Q/QD))}" cy="${PY(S.bhp)}" r="5" fill="#E08A2A" stroke="#fff" stroke-width="1.5"/>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
const XZ=(x,y,z)=>[x,y,z];
const scr=(phi,y,off)=>{const r=R0*(1+0.6*phi/(2*Math.PI))+(off||0);return [r*Math.sin(phi),y,r*Math.cos(phi)];};
function draw(){const c=cfg();let g='';const t=S.t;
  // base & pedestal
  g+=boxS(-16,13,-7,1.5,-7.2,-6.6,['#8E99A4','#5B6670','#6E7F90']);
  g+=boxS(-4,4,-6.6,-2.6,-6.6,-5.5,['#7E8893','#5B6670','#6E7F90']);
  // belt (behind) + motor
  const ms=[-13,-5.6,-3.5],fs=[0,-5.6,0];
  g+=part(10,`<path d="${path3([[ms[0],ms[1],ms[2]+0.8],[fs[0],fs[1],fs[2]+1.6]])}M${path3([[ms[0],ms[1],ms[2]-0.8],[fs[0],fs[1],fs[2]-1.6]]).slice(1)}" stroke="#2a2f35" stroke-width="1.8" fill="none" ${c.bs?'stroke-dasharray="3 1.5"':''}/>`+polyS(circ(0,0,0.85,16).map(p=>[ms[0]+p[0],ms[1],ms[2]+p[2]]),`fill="#5B6670" ${ES}`)+(c.bs?tYp(-7,-5.6,-0.8,'SLIP',1.2,'#B4235A'):''));
  g+=part(11,polyS(yCyl(-13,-3.5,1.7,-5.2,-0.6),`fill="#4E7DB0" ${ES}`)+polyS(arc(a=>[-13+1.7*Math.cos(a),-0.6,-3.5+1.7*Math.sin(a)],0,360,20),`fill="#6E9BC9" ${ES}`)+boxS(-14.4,-11.6,-5,-1,-6.6,-5.2,['#3D6A99','#2A4A70','#33598A']));
  g+=part(12,boxS(-13.3,-12.7,-0.6,-0.2,-2.1,-1.5,['#E08A2A','#B06A1A','#C97A22']));
  // housing back plate (scroll area) at y=-W
  {const pts=[];for(let i=0;i<=72;i++)pts.push(scr(i/72*2*Math.PI,-W));pts.push([13,-W,RE]);pts.push([13,-W,R0]);pts.push([R0*Math.sin(0.12),-W,R0*Math.cos(0.12)]);
   g+=part(1,polyS(pts,`fill="#B8CCE0" ${ES}`));
   // scroll wall surface quads (inner surface), visible lower part
   let wq='';for(let i=0;i<72;i++){const a0=i/72*2*Math.PI,a1=(i+1)/72*2*Math.PI;wq+=polyS([scr(a0,-W),scr(a1,-W),scr(a1,0),scr(a0,0)],`fill="${lerpC('#8EB3D9','#4E7DB0',Math.abs(Math.cos(a0)))}" stroke="#4E7DB0" stroke-width=".2"`);}
   g+=part(1,wq);}
  // duct back & bottom
  g+=part(6,polyS([[0.4,-W,R0],[13,-W,R0],[13,0,R0],[0.4,0,R0]],`fill="#8EB3D9" ${ES}`));
  // shaft hub
  g+=part(9,polyS(yCyl(0,0,0.5,-W-1,-1.6),`fill="#7E8893" ${ES}`)+polyS(arc(a=>[0.9*Math.cos(a),-1.6,0.9*Math.sin(a)],0,360,16),`fill="#5B6670" ${ES}`));
  // wheel back plate
  g+=part(2,polyS(arc(a=>[RW*Math.cos(a),-2.2,RW*Math.sin(a)],0,360,40),`fill="#C8D0D7" ${ES}`));
  // blades
  {const nb=10;let bl='';const dir=c.bw?-1:1;for(let k=0;k<nb;k++){const p0=S.ang+k*2*Math.PI/nb;const p1=p0-0.55;const r0=1.9,r1=RW;
     const A=[r0*Math.sin(p0),-2.2,r0*Math.cos(p0)],B=[r1*Math.sin(p1),-2.2,r1*Math.cos(p1)],B2=[B[0],0,B[2]],A2=[A[0],0,A[2]];
     bl+=polyS([A,B,B2,A2],`fill="#DCE2E6" stroke="#5B6670" stroke-width=".4"`);
     if(c.bu)bl+=`<path d="${path3([[A[0]*1.02,-1.1,A[2]*1.02],[B[0]*1.0,-1.1,B[2]*1.0]])}" stroke="#8A6A3A" stroke-width="2.4" opacity=".85"/>`;
     bl+=`<path d="${path3([A2,B2])}" stroke="#2a2f35" stroke-width="1.6"/>`;}
   g+=part(2,bl);}
  // airflow inside
  if(!RM){let f='';for(let k=0;k<4;k++){const ph=(t*S.n*0.6+k/4)%1;const a=(ph*1.6+0.3)*2*Math.PI*(c.bw?-1:1);f+=polyS(circ(0,0,0.18,6).map(p=>{const q=scr(Math.abs(a)%(2*Math.PI),0,-0.6);return [q[0]+p[0],0,q[2]+p[2]];}),`fill="#3E86C9" opacity=".6"`);}g+=f;
    g+=flow([[0.8,0,(R0+RE)/2],[13,0,(R0+RE)/2]],'#3E86C9',1.2,t*30*S.Q/14000);}
  // scroll wall section at y=0 (cut)
  {let d='';for(let i=0;i<=72;i++){const q=scr(i/72*2*Math.PI,0);d+=(i?'L':'M')+path3([q]).slice(1);}d+='L'+path3([[13,0,RE]]).slice(1);
   g+=part(1,`<path d="${d}" fill="none" stroke="#2a2f35" stroke-width="3.6"/><path d="${d}" fill="none" stroke="${C.cut}" stroke-width="2.4"/>`);
   g+=part(5,`<path d="${path3([scr(0.12,0),[13,0,R0]])}" stroke="#2a2f35" stroke-width="3.6"/><path d="${path3([scr(0.12,0),[13,0,R0]])}" stroke="${C.cut}" stroke-width="2.4"/>`+polyS(circ(R0*Math.sin(0.12),R0*Math.cos(0.12),0.25,8),`fill="#5B6670"`));}
  // damper
  {const xd=8.2;const zs=[R0+0.4,R0+1.2,R0+2.0];const L=0.42;let s='';const a0=(1-S.th)*Math.PI/2*0.95;
   zs.forEach((z,i)=>{const a=(i%2?-1:1)*(Math.PI/2-a0);const dx=L*Math.cos(a),dz=L*Math.sin(a);s+=polyS([[xd-dx,-W,z-dz],[xd+dx,-W,z+dz],[xd+dx,0,z+dz],[xd-dx,0,z-dz]],`fill="#E2C25A" ${ES}`)+`<path d="${path3([[xd-dx,0,z-dz],[xd+dx,0,z+dz]])}" stroke="#2a2f35" stroke-width="2"/>`;});
   g+=part(7,s);
   g+=part(8,boxS(7.6,8.8,-W+0.2,-W+1.4,RE+0.25,RE+1.3,['#5B6670','#2A3036','#3A4048'])+`<path d="${path3([[8.2,-W+0.8,RE+0.25],[8.2,-W+0.8,RE-0.5]])}" stroke="${c.lk?'#B4235A':'#3A4048'}" stroke-width="1.4" ${c.lk?'stroke-dasharray="1.5 1.5"':''}/>`+(c.lk?tYp(9.6,-W,RE+1.8,'LINKAGE OFF',1.1,'#B4235A'):''));}
  // duct top slab
  g+=part(6,boxS(0,13,-W,0,RE,RE+0.25,['#A3ADB7','#7E8893','#8E99A4'])+cutS([[13,0,R0-0.2],[13.2,0,R0-0.2],[13.2,0,RE+0.25],[13,0,RE+0.25]]));
  // inlet (ghost, front)
  {const op=S.cm==='viv'?S.v:1;g+=part(3,polyS(arc(a=>[2.1*Math.cos(a),0.2,2.1*Math.sin(a)],0,360,30),`fill="none" stroke="#5B6670" stroke-width=".8" stroke-dasharray="2 1.5"`)+polyS(arc(a=>[2.7*Math.cos(a),1.6,2.7*Math.sin(a)],0,360,30),`fill="#C8D0D7" fill-opacity=".18" stroke="#5B6670" stroke-width=".8" stroke-dasharray="2 1.5"`));
   if(S.cm==='viv'){let v='';for(let k=0;k<8;k++){const a=k*Math.PI/4;const r0=0.5,r1=2.4;const w=0.55*(1-op);const ca=Math.cos(a),sa=Math.sin(a);
     v+=polyS([[r0*ca-w*sa*0.4,1.0,r0*sa+w*ca*0.4],[r1*ca-w*sa,1.0,r1*sa+w*ca],[r1*ca+w*sa,1.0,r1*sa-w*ca],[r0*ca+w*sa*0.4,1.0,r0*sa-w*ca*0.4]],`fill="#E2C25A" opacity=".75" ${ES}`)+`<path d="${path3([[r0*ca,1.0,r0*sa],[r1*ca,1.0,r1*sa]])}" stroke="#9C7C17" stroke-width=".6"/>`;}
     g+=part(4,v);} else g+=part(4,'');}
  if(c.el)g+=tYp(0,1.8,3.4,'ELBOW AT INLET',1.2,'#B4235A');
  if(c.bw)g+=tYp(0,0,-5,'WRONG ROTATION',1.4,'#B4235A');
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('fwV').textContent=Math.round(c.fw*100)+'% ('+Math.round(c.fw*QD).toLocaleString()+' cfm)';$('srV').textContent=Math.round(c.sr*100)+'% of design';
  $('roQ').textContent=Math.round(S.Q).toLocaleString()+' cfm';$('roP').textContent=S.Ps.toFixed(2)+' in WG';$('roW').textContent=S.bhp.toFixed(1)+' hp · '+Math.round(S.eta*100)+'%';$('roV').textContent=S.vib.toFixed(2)+' in/s';
  const r=S.r||{};const ns=[];let cls='ok';
  if(c.bw){cls='warn';ns.push('Running backwards: a centrifugal fan still blows the right way when reversed, but makes only about 40% of its pressure, so flow collapses. Swap two motor leads.');}
  if(r.broken){cls='warn';ns.push(`Linkage broken: the ${S.cm==='viv'?'vanes':'damper blades'} have gone wide open while the actuator still shows its signal. Flow is ${Math.round(S.Q/QD*100)}% of design and the controller can't change it.`);}
  if(r.cap&&!r.broken){cls='warn';ns.push(`Can't reach ${Math.round(c.fw*100)}%: wide open, the fan only meets the system at ${Math.round(S.Q).toLocaleString()} cfm.${c.bs?' The belts are slipping, so the fan is running slow.':''}${c.el?' The inlet elbow is costing about 18% of pressure.':''}${c.sr>1.2?' System resistance is high: check filters and coils.':''}`);}
  if(c.bu){cls='warn';ns.push(`Build-up on the blade backs: ${S.vib.toFixed(2)} in/s at 1× (alarm 0.3). Clean and re-balance.`);}
  if(!ns.length||(!c.bw&&!r.broken&&!r.cap)){const s={dmp:`Outlet damper ${Math.round(S.th*100)}% open: the fan runs at full speed and the damper burns ${(r.dP||0).toFixed(2)} in WG.`,viv:`Inlet vanes ${Math.round(S.v*100)}% open: pre-swirl reduces the work the wheel does.`,vfd:`VFD at ${Math.round(S.n*1200)} rpm (${Math.round(S.n*60)} Hz): power falls with the cube of speed.`}[S.cm];
    const comp=['dmp','viv','vfd'].map(m=>Math.round(solve(Object.assign({},c,{lk:false}),m,c.fw).bhp*10)/10);
    ns.push(`${s} At ${Math.round(c.fw*100)}% flow: damper ${comp[0]} hp, inlet vanes ${comp[1]} hp, VFD ${comp[2]} hp.`);}
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,2);
select(2,false);
})();
