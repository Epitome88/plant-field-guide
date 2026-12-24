const G=3.0;
//@COMMON
const BLT='#2A2D30',TGT='#E0533A',SLK='#3E86C9',SHV='#8E99A4';
initSvg([[-26,-12,-12],[20,-12,-12],[20,6,-12],[-26,6,-12]]);
CO={L:-86,R:86,top:-58,bot:58,gap:15};
const S={run:false,ty:'belt',rpm:0,ph:0,t:0,Tb:80,glaze:0,el:0,start:0,trT:0,tr:{A:[],B:[]},jump:0};
const cfg=()=>({tn:+$('tn').value,ld:+$('ld').value,ms:+$('ms').value,gr:$('gr').checked,dry:$('dry').checked,old:$('old').checked});
const R1=2.5,R2=6,C2=[8,2];
const bl=()=>S.ty==='belt';
PARTS=[
{n:1,name:'Motor on slide base',c:'#4E7DB0',a:()=>[S.c1[0],-7,S.c1[1]+3.6],does:'Drives the small sheave; slides on its base to set tension.',fails:'Bearing failure from over-tensioned belts.',tip:'Mount the sheave as close to the motor bearing as possible.',spec:'10 hp, 1,750 rpm.'},
{n:2,name:()=>bl()?'Driver sheave':'Drive sprocket',c:SHV,a:()=>[S.c1[0],1,S.c1[1]+R1],does:()=>bl()?'5 in two-groove sheave on the motor shaft.':'15-tooth sprocket on the motor shaft.',fails:()=>bl()?'Grooves wear dished: belts bottom out and slip.':'Teeth hook as the chain stretches.',tip:'Use a groove gauge or sprocket tooth gauge.',spec:'—'},
{n:3,name:()=>bl()?'Driven sheave':'Driven sprocket',c:SHV,a:()=>[C2[0]+R2*0.7,1,C2[1]+R2*0.7],does:()=>bl()?'12 in sheave: 2.4:1 speed reduction.':'36-tooth sprocket: 2.4:1.',fails:'—',tip:'Bushing (QD or taper-lock) bolts torqued to spec.',spec:'—'},
{n:4,name:()=>bl()?'V-belts (matched set)':'Roller chain',c:BLT,a:()=>[0,0.6,S.mid?S.mid[1]:0],does:()=>bl()?'Wedge into the grooves; friction on the groove sides transmits the power.':'Rollers engage the sprocket teeth; no slip.',fails:()=>bl()?'Slip and glaze when loose; crack from heat; turn over when misaligned.':'Pins and bushings wear: the chain gets longer.',tip:()=>bl()?'Replace as a matched set.':'Measure stretch over 12 pitches with a gauge.',spec:()=>bl()?'2 × BX-section (cogged).':'#60 (¾ in pitch).'},
{n:5,name:'Tight side',c:TGT,a:()=>S.tt||[0,0,0],does:'Carries the pulling tension T1.',fails:'—',tip:'—',spec:'—'},
{n:6,name:'Slack side',c:SLK,a:()=>S.st||[0,0,0],does:'Returns at lower tension T2; it sags.',fails:'Too slack: flapping, whipping, jumping.',tip:()=>bl()?'—':'Aim for about 2% sag of the span.',spec:'—'},
{n:7,name:()=>bl()?'Adjusting screw':'Idler tensioner',c:'#5B6670',a:()=>bl()?[S.c1[0]-6,-4,-9.2]:[0,1,S.idz],does:()=>bl()?'Moves the motor on the slide base to set tension.':'Spring-loaded idler on the slack side takes up wear.',fails:'—',tip:'Lock the motor bolts after adjusting.',spec:'—'},
{n:8,name:'Pillow block bearings',c:'#A3ADB7',a:()=>[C2[0],-5,C2[1]-1.4],does:'Support the driven shaft; carry the belt or chain pull (T1 + T2).',fails:'Over-tension shortens their life dramatically.',tip:'—',spec:'—'},
{n:9,name:'Guard',c:'#F2A33A',a:()=>[-2,4,9],does:'Keeps people out of the nip points.',fails:'Missing or open: amputations.',tip:'Mesh guards let you see the drive without removing them.',spec:'OSHA 1910.219.'},
{n:10,name:()=>bl()?'Tension gauge':'Chain oiler',c:()=>bl()?'#C9A227':'#D9A43A',a:()=>bl()?[S.mid[0],2.4,S.mid[1]+2]:[-2,1,-6],does:()=>bl()?'Pushes the span in by the specified deflection and reads the force.':'Drips oil into the chain joints on the slack side.',fails:()=>bl()?'—':'Empty or blocked: dry chain, rapid wear.',tip:()=>bl()?'Deflection = 1/64 in per inch of span.':'Oil the inside of the slack strand where the plates overlap.',spec:'—'}];
wireUI();
seg('data-ty',v=>{S.ty=v;document.querySelectorAll('.g-belt').forEach(e=>e.hidden=v!=='belt');document.querySelectorAll('.g-chain').forEach(e=>e.hidden=v!=='chain');$('roSl').textContent=v==='belt'?'Belt slip · output':'Chain sag · output';$('roHl').textContent=v==='belt'?'Belt temperature':'Chain stretch';S.el=$('old').checked?2.5:0.2;legend();coDue=true;showDetail();});
$('old').addEventListener('change',()=>{S.el=$('old').checked?2.5:0.2;});
$('bRun').addEventListener('click',()=>{S.run=!S.run;if(S.run)S.start=1.5;$('bRun').textContent=S.run?'Stop motor':'Start motor';});
// ---------- model ----------
function calc(c){const r={};const T0=c.tn;const Te=(c.ld/100)*144*(S.start>0&&S.run?2.5:1)*(S.rpm>50?1:0);r.Te=Te;
  if(bl()){let Rr=5*(c.gr?0.6:1)*(S.glaze>0.5?0.7:1);r.Rr=Rr;const Tmax=2*T0*(Rr-1)/(Rr+1);r.Tmax=Tmax;
    r.slip=Te<=Tmax?1+0.5*Te/Math.max(1,Tmax):Math.min(100,1+40*(Te/Tmax-1));r.T1=T0+Math.min(Te,Tmax)/2;r.T2=Math.max(0,T0-Math.min(Te,Tmax)/2);r.out=1750/2.4*(1-r.slip/100);}
  else{const sag=Math.max(0.4,2*Math.sqrt(200/T0)*(1+S.el/2));r.sag=sag;r.T1=T0*0.3+Te*R1/R1;r.T2=T0*0.3;r.out=1750/2.4;r.slip=0;r.jump=S.el>2.8&&sag>4&&Te>60;}
  r.shaft=r.T1+r.T2;r.blife=Math.min(100,Math.pow(400/Math.max(100,r.shaft),3)*100);return r;}
function step(dt){const c=cfg();S.t+=dt;S.rpm+=Math.max(-dt*2500,Math.min(dt*2500,(S.run?1750:0)-S.rpm));if(S.start>0)S.start-=dt;
  const r=calc(c);S.r=r;
  if(bl()){const loss=S.rpm>50?(r.slip/100)*10+c.ms*0.5+(c.gr?0.3:0):0;S.Tb+=(80+loss*30-S.Tb)*Math.min(1,dt*0.2);if(S.Tb>190)S.glaze=Math.min(1,S.glaze+dt*0.1);}
  else{if(S.rpm>50)S.el=Math.min(4,S.el+dt*(c.dry?0.03:0.002)*(1+c.ms));if(r.jump)S.jump=0.5;if(S.jump>0)S.jump-=dt;}
  if(!RM)S.ph+=dt*S.rpm/1750*(1-r.slip/100);
  if(S.t-S.trT>0.4){S.trT=S.t;S.tr.A.push(bl()?r.slip:S.el);S.tr.B.push(bl()?S.Tb:(r.sag||0));if(S.tr.A.length>120){S.tr.A.shift();S.tr.B.shift();}}}
// ---------- chart ----------
function chart(){const c=cfg(),r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  if(bl()){const x0=50,x1=320,y0=14,y1=180,X=t=>x0+t/500*(x1-x0),Y=f=>y1-Math.min(400,f)/400*(y1-y0);
    g+=`<rect x="${X(150)}" y="${y0}" width="${X(300)-X(150)}" height="${y1-y0}" fill="#2F9E5B" opacity=".12"/><text x="${X(225)}" y="${y0+10}" text-anchor="middle" fill="#2F9E5B">recommended</text>`;
    let d='';for(let t=0;t<=500;t+=10){const R=r.Rr,tm=2*t*(R-1)/(R+1);d+=(t?'L':'M')+X(t).toFixed(1)+','+Y(tm).toFixed(1);}g+=`<path d="${d}" fill="none" stroke="#3E86C9" stroke-width="2"/><text x="${X(460)}" y="${Y(2*460*(r.Rr-1)/(r.Rr+1))-4}" text-anchor="end" fill="#3E86C9">slip limit</text>`;
    g+=`<line x1="${x0}" y1="${Y(144*c.ld/100)}" x2="${x1}" y2="${Y(144*c.ld/100)}" stroke="#C9A227" stroke-dasharray="3 3"/><text x="${x1}" y="${Y(144*c.ld/100)-3}" text-anchor="end" fill="#9C7C17">running pull</text><line x1="${x0}" y1="${Y(360*c.ld/100)}" x2="${x1}" y2="${Y(360*c.ld/100)}" stroke="#E08A2A" stroke-dasharray="1 3"/><text x="${x1}" y="${Y(360*c.ld/100)-3}" text-anchor="end" fill="#B06A1A">start-up pull</text>`;
    g+=`<circle cx="${X(c.tn)}" cy="${Y(r.Te)}" r="5" fill="${r.slip>3?'#E0533A':'#2F9E5B'}" stroke="#fff" stroke-width="1.5"/>`;
    for(const t of [0,100,200,300,400,500])g+=`<text x="${X(t)}" y="${y1+12}" text-anchor="middle">${t}</text>`;g+=`<text x="${(x0+x1)/2}" y="${y1+26}" text-anchor="middle" opacity=".7">installed tension, lbf</text><text x="${x0}" y="${y0-4}">effective pull, lbf</text>`;
    const tx0=360,tx1=545;g=trend(g,S.tr.A,tx0,tx1,20,90,0,20,'#E0533A',2);g+=`<text x="${tx0}" y="14" fill="#E0533A">slip, % (0–20)</text>`;g=trend(g,S.tr.B,tx0,tx1,120,180,60,240,'#E08A2A',2);g+=`<text x="${tx0}" y="114" fill="#B06A1A">belt temperature (60–240 °F)</text>`;}
  else{const x0=50,x1=520;g=trend(g,S.tr.A,x0,x1,14,100,0,4,'#B4235A',2);const Y=v=>100-v/4*86;g+=`<line x1="${x0}" y1="${Y(3)}" x2="${x1}" y2="${Y(3)}" stroke="#B4235A" stroke-dasharray="3 3"/><text x="${x1+4}" y="${Y(3)+3}" fill="#B4235A">3% replace</text><text x="${x0}" y="10" fill="#B4235A">chain stretch, %</text>`;
    g=trend(g,S.tr.B,x0,x1,130,200,0,10,'#3E86C9',2);const Y2=v=>200-v/10*70;g+=`<line x1="${x0}" y1="${Y2(2)}" x2="${x1}" y2="${Y2(2)}" stroke="#2F9E5B" stroke-dasharray="3 3"/><text x="${x1+4}" y="${Y2(2)+3}" fill="#2F9E5B">2% target</text><text x="${x0}" y="126" fill="#3E86C9">slack side sag, % of span</text>`;}
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function loop(c1,r1,c2,r2,n){const dx=c2[0]-c1[0],dz=c2[1]-c1[1],d=Math.hypot(dx,dz),ph=Math.atan2(dz,dx),al=Math.asin((r2-r1)/d);
  const au=ph+Math.PI/2+al,ad=ph-Math.PI/2-al;const P=(c,r,a)=>[c[0]+r*Math.cos(a),c[1]+r*Math.sin(a)];
  const up=[P(c1,r1,au),P(c2,r2,au)],dn=[P(c2,r2,ad),P(c1,r1,ad)];
  const arc2=[];for(let a=au;a>=ad-0.001;a-=(au-ad)/n)arc2.push(P(c2,r2,a));const arc1=[];const a1s=ad+2*Math.PI,a1e=au;for(let a=ad+0.0;a>=au-2*Math.PI;a-=(2*Math.PI-(au-ad))/n)arc1.push(P(c1,r1,a));
  return {up,dn,arc1,arc2};}
function draw(){const c=cfg(),r=S.r;if(!r)return;let g='';const belt=bl();
  const cx1=-10-(c.tn-200)/200*0.6;S.c1=[cx1,-3];const c1=S.c1,ms=c.ms;const off=ms*1.2;
  // base & bearings
  g+=boxS(-22,16,-10,4,-12,-10.6,STEEL3);
  g+=part(8,boxS(C2[0]-1.6,C2[0]+1.6,-7,-4,-10.6,C2[1]-1.2,STEEL3)+polyS(yCyl(C2[0],C2[1],0.7,-8,2),`fill="#7E8893" ${ES}`));
  // motor (behind) on slide base
  g+=part(1,boxS(c1[0]-5,c1[0]+5,-14,-3,-10.6,-9.6,DARK3)+polyS(yCyl(c1[0],c1[1],3.2,-14,-4),`fill="#4E7DB0" ${ES}`)+polyS(arc(a=>[c1[0]+3.2*Math.cos(a),-4,c1[1]+3.2*Math.sin(a)],0,360,24),`fill="#6E9BC9" ${ES}`)+polyS(yCyl(c1[0],c1[1],0.6,-4,0),`fill="#7E8893" ${ES}`));
  g+=part(7,belt?pipe([[c1[0]-8,-4,-9.8],[c1[0]-5,-4,-9.8]],'#5B6670',0.9)+boxS(c1[0]-8.8,c1[0]-8,-4.6,-3.4,-10.6,-9,DARK3):'');
  // sheaves / sprockets
  const disk=(cx,cz,rr,y,th,teeth)=>{if(belt){return polyS(yCyl(cx,cz,rr,y-0.4,y+1.6),`fill="${c.gr?'#B9C1C9':SHV}" ${ES}`)+polyS(arc(a=>[cx+rr*Math.cos(a),y+1.6,cz+rr*Math.sin(a)],0,360,30),`fill="#A3ADB7" ${ES}`)+polyS(arc(a=>[cx+rr*0.35*Math.cos(a),y+1.62,cz+rr*0.35*Math.sin(a)],0,360,16),`fill="#7E8893"`)+`<path d="${path3([[cx,y+1.63,cz],[cx+rr*0.9*Math.cos(th),y+1.63,cz+rr*0.9*Math.sin(th)]])}" stroke="#5B6670" stroke-width=".8"/>`;}
    const pts=[];const Z=teeth,h=0.35;for(let i=0;i<Z;i++){const a0=th+i*2*Math.PI/Z;for(const [da,rad] of [[0,rr-h],[0.2,rr+h*(1+(S.el>2?0.3:0))],[0.4,rr+h],[0.6,rr-h]]){const a=a0+da*2*Math.PI/Z;pts.push([cx+rad*Math.cos(a),y+0.6,cz+rad*Math.sin(a)]);}}
    return polyS(pts.map(p=>[p[0],y,p[2]]),`fill="#7E8893"`)+polyS(pts,`fill="${SHV}" stroke="#5B6670" stroke-width=".3"`)+polyS(arc(a=>[cx+rr*0.3*Math.cos(a),y+0.62,cz+rr*0.3*Math.sin(a)],0,360,14),`fill="#5B6670"`);};
  const th1=-S.ph*2*Math.PI*1.2,th2=th1/2.4;
  g+=part(2,disk(c1[0],c1[1],R1,0,th1,15));
  // belt / chain path
  const L=loop(c1,R1,C2,R2,14);const sagA=belt?Math.max(0,(1-r.T2/150))*1.6+(S.glaze?0.4:0):r.sag*0.25;
  const dn=L.dn,mid=[(dn[0][0]+dn[1][0])/2,(dn[0][1]+dn[1][1])/2-sagA];S.mid=mid;S.tt=[(L.up[0][0]+L.up[1][0])/2,0.8,(L.up[0][1]+L.up[1][1])/2];S.st=[mid[0],0.8,mid[1]];
  const yb=0.6;const P3=p=>[p[0],yb,p[1]];const Pm=(p,f)=>[p[0],yb+off*f,p[1]];
  const upPts=[P3(L.up[0]),[L.up[1][0],yb+off,L.up[1][1]]],dnPts=[[dn[0][0],yb+off,dn[0][1]],Pm(mid,0.5),P3(dn[1])];
  const wr=belt?1.6:1.1;
  g+=part(3,disk(C2[0],C2[1],R2,off,th2,36));
  const strand=(pts,col,w,dash)=>`<path d="${path3(pts)}" fill="none" stroke="${belt?BLT:'#5B6670'}" stroke-width="${w+0.8}" stroke-linecap="round"/><path d="${path3(pts)}" fill="none" stroke="${col}" stroke-width="${w*0.7}" ${dash?`stroke-dasharray="${dash}" stroke-dashoffset="${-S.ph*30}"`:''} opacity=".9"/>`;
  const dash=belt?'1 6':'0.8 1.6';
  g+=part(4,strand(L.arc2.map(p=>[p[0],yb+off,p[1]]),belt?'#5B6670':'#C8D0D7',wr*G,dash)+strand(L.arc1.map(P3),belt?'#5B6670':'#C8D0D7',wr*G,dash));
  g+=part(5,strand(upPts,TGT,wr*G,dash));g+=part(6,strand(dnPts,SLK,wr*G,dash));
  if(!belt){S.idz=mid[1]-1.6;g+=part(7,polyS(arc(a=>[mid[0]+1.1*Math.cos(a),yb+0.6,S.idz-0.2+1.1*Math.sin(a)],0,360,14),`fill="#8E99A4" ${ES}`)+pipe([[mid[0],yb,S.idz],[mid[0]-2,-3,-8]],'#5B6670',0.8));
    g+=part(10,boxS(-3,-1,0,2,-6.6,-4.6,c.dry?['#E8D8B0','#9C8A60','#B9A47A']:YEL3)+(c.dry?'':polyS(circ(-2,-7.2-((S.t*1.4)%1)*1.4,0.2,6).map(p=>[p[0],1,p[2]]),`fill="#D9A43A"`)));}
  else g+=part(10,boxS(mid[0]-0.4,mid[0]+0.4,1.6,3.2,mid[1]+0.2,mid[1]+2.6,YEL3));
  if(S.glaze>0.5)g+=tYp(mid[0],1.5,mid[1]-2,'GLAZED',1.4,'#B4235A');
  if(belt&&r.slip>5&&S.rpm>50)g+=tYp(c1[0],1.8,c1[1]+R1+1.6,'SQUEAL',1.6,'#B4235A');
  if(!belt&&S.jump>0)g+=tYp(C2[0],1,C2[1]+R2+1.6,'JUMPED A TOOTH',1.6,'#B4235A');
  // guard
  g+=part(9,polyS([[-16,-1,-8],[16,-1,-8],[16,-1,9],[-16,-1,9]],`fill="#F2A33A" opacity=".08" stroke="#C47A16" stroke-width=".4"`)+polyS([[-16,-1,9],[16,-1,9],[16,4,9],[-16,4,9]],`fill="#F2A33A" opacity=".12" stroke="#C47A16" stroke-width=".4"`));
  $('dyn').innerHTML=g;}
function ui(){const c=cfg(),r=S.r;if(!r)return;$('tnV').textContent=c.tn+' lbf';$('ldV').textContent=c.ld+'% ('+Math.round(144*c.ld/100)+' lbf pull)';$('msV').textContent=c.ms.toFixed(1)+'°';
  const on=S.rpm>50;
  if(bl()){$('roS').textContent=(on?r.slip.toFixed(1):'0')+'% · '+(on?Math.round(r.out):0)+' rpm';$('roH').textContent=Math.round(S.Tb)+' °F';}
  else{$('roS').textContent=r.sag.toFixed(1)+'% · '+(on?Math.round(r.out):0)+' rpm';$('roH').textContent=S.el.toFixed(2)+'%';}
  $('roT').textContent=Math.round(r.T1)+' · '+Math.round(r.T2)+' lbf';$('roB').textContent=Math.round(r.shaft)+' lbf · '+Math.round(r.blife)+'%';
  const n=[];let cls='ok';
  if(on){
    if(bl()){
      if(r.slip>5){cls='warn';n.push(`Slipping ${r.slip.toFixed(0)}%${S.start>0?' on start-up':''}: the belts need ${Math.round(r.Te)} lbf of pull but at ${c.tn} lbf installed tension they can only carry ${Math.round(r.Tmax)} before slipping. Heat glazes them, which makes slip worse.`);}
      if(S.glaze>0.5){cls='warn';n.push('Belts glazed: shiny, hard sides with less grip. Replace the set and re-tension.');}
      if(c.tn>320){cls='warn';n.push(`Over-tensioned: ${Math.round(r.shaft)} lbf on the shafts. Motor and driven bearing life drops to about ${Math.round(r.blife)}% and shafts can fatigue.`);}
      if(c.gr){cls='warn';n.push('Worn grooves: the belts ride low and lose their wedge, so they grip much less at the same tension.');}
      if(c.ms>0.5){cls='warn';n.push(`Misaligned ${c.ms.toFixed(1)}°: belts wear on one side, run hot and may turn over.`);}
      if(!n.length)n.push(`Running at ${Math.round(r.out)} rpm with ${r.slip.toFixed(1)}% creep. Tight side ${Math.round(r.T1)} lbf, slack ${Math.round(r.T2)} lbf; ${Math.round(r.shaft)} lbf on the bearings.`);}
    else{
      if(c.dry){cls='warn';n.push(`No lubrication: pins and bushings are wearing fast: ${S.el.toFixed(2)}% stretched.`);}
      if(S.el>=3){cls='warn';n.push('Chain stretched past 3%: it rides up the sprocket teeth'+(r.jump?' and is jumping teeth under load':'')+'. Replace the chain and check the sprockets for hooked teeth.');}
      if(r.sag>4){cls='warn';n.push(`Slack side sag ${r.sag.toFixed(1)}%: too loose; it whips and slaps.`);}
      if(r.sag<1){cls='warn';n.push('Chain too tight: no sag, high bearing loads and fast wear.');}
      if(c.ms>0.3){cls='warn';n.push('Sprockets misaligned: side wear on the link plates and teeth.');}
      if(!n.length)n.push(`Running at ${Math.round(r.out)} rpm with no slip. Sag ${r.sag.toFixed(1)}%, stretch ${S.el.toFixed(2)}%.`);}}
  else n.push('Stopped. Set the tension, then start the motor (watch the start-up surge).');
  setStatus(n,cls);}
legend();
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
