const G=2.6;
//@COMMON
const N2='#9FB7CE',OIL='#E8B04A',PRS='#E0533A',TNK='#3E86C9';
initSvg([[-22,-8,-16],[22,-8,-16],[22,8,-16],[-22,8,-16]]);
CO={L:-86,R:86,top:-60,bot:60,gap:15};
const V0=2.5,P1=1500,P2=2500,QP=5,PATM=14.7;
const S={run:false,ty:'bl',P:0,Voil:0,p0:1350,load:false,t:0,cyT:0,cx:0,cv:0,tr:{P:[],V:[]},trT:0,cyc:0,cycT:[],chk:0,slam:0};
const cfg=()=>({p0:+$('p0').value,cy:+$('cy').value,rb:$('rb').checked,dv:$('dv').checked,iso:$('iso').checked});
PARTS=[
{n:1,name:'Shell',c:'#A3ADB7',a:()=>[0,-3,9],does:'Seamless forged pressure vessel.',fails:'—',tip:'Never weld or drill an accumulator shell.',spec:'2.5 gal, 3,000 psi.'},
{n:2,name:()=>S.ty==='bl'?'Bladder':'Piston and seals',c:()=>S.ty==='bl'?'#2A2D30':'#8E99A4',a:()=>S.ty==='bl'?[-1.6,0,9-S.gl*0.6]:[0,0,S.pz],does:()=>S.ty==='bl'?'Rubber bag holding the nitrogen; it squeezes as oil comes in.':'Free piston separating gas from oil.',fails:()=>S.ty==='bl'?'Ruptures from fatigue or crushing: oil gets into the gas side, storage is lost.':'Seal leak lets gas into the oil (or oil above the piston).',tip:'—',spec:()=>S.ty==='bl'?'NBR bladder.':'—'},
{n:3,name:'Nitrogen charge',c:N2,a:()=>[1.6,0,7],does:'Compressed gas spring that stores the energy.',fails:'Leaks slowly through the gas valve or bladder.',tip:'Dry nitrogen only.',spec:()=>Math.round(S.p0)+' psi precharge.'},
{n:4,name:'Gas valve and charging gauge',c:'#C9A227',a:()=>[0,0,12.8],does:'Schrader-type valve to fill and check the precharge.',fails:'—',tip:'Check precharge with the oil side at zero pressure.',spec:'—'},
{n:5,name:()=>S.ty==='bl'?'Poppet (anti-extrusion) valve':'Oil end cap',c:'#5B6670',a:()=>[0,0,-10.4],does:()=>S.ty==='bl'?'Spring poppet that closes when the bladder expands fully, so the bladder can\'t be pushed out of the port.':'Oil port end.',fails:'Bladder hammering on it: precharge too high for the minimum pressure.',tip:'—',spec:'—'},
{n:6,name:'Safety block',c:'#8E99A4',a:()=>[0,3,-14.4],does:'Manifold carrying the isolation, relief and dump valves.',fails:'—',tip:'—',spec:'—'},
{n:7,name:'Isolation valve',c:'#5B6670',a:()=>[-2.2,0,-14],does:'Shuts the accumulator off from the system.',fails:'Left closed: the accumulator does nothing.',tip:'—',spec:'—'},
{n:8,name:'Dump valve',c:'#C9A227',a:()=>[2.4,0,-14],does:'Solenoid valve, open when de-energised, that drains the accumulator to tank when the machine stops.',fails:'Stuck shut: the machine stays pressurised after shutdown.',tip:'Always confirm zero on the gauge.',spec:'Normally open.'},
{n:9,name:'Relief valve',c:'#E0533A',a:()=>[4.6,0,-13],does:'Protects the accumulator from over-pressure.',fails:'—',tip:'—',spec:'3,000 psi.'},
{n:10,name:'Pump and unloading valve',c:'#4E7DB0',a:()=>[-16,-2,-6],does:'Small pump fills the accumulator; the unloading valve dumps the pump to tank at low pressure once it reaches 2,500 psi.',fails:'—',tip:'A check valve stops the accumulator back-feeding the pump.',spec:'5 gpm.'},
{n:11,name:'Cylinder (intermittent load)',c:'#A3ADB7',a:()=>[14,-1,-7],does:'Needs a burst of flow for 3 s, then rests for 9 s.',fails:'—',tip:'—',spec:'—'},
{n:12,name:'System pressure gauge',c:'#F4F1EA',a:()=>[-8,0,-8],does:'Shows the pressure swinging between cut-in and cut-out.',fails:'—',tip:'—',spec:'—'}];
wireUI();legend();
seg('data-ty',v=>{S.ty=v;legend();showDetail();});
$('bRun').addEventListener('click',()=>{S.run=!S.run;$('bRun').textContent=S.run?'Stop pump':'Start pump';});
$('bChk').addEventListener('click',()=>{S.chk=5;});
$('p0').addEventListener('input',()=>{S.p0=+$('p0').value;});
// ---------- model ----------
function gasVol(P,p0){if(p0<=0)return 0;return P<=p0?V0:V0*Math.pow((p0+PATM)/(P+PATM),1/1.2);}
function step(dt){const c=cfg();const sdt=dt;S.t+=sdt;
  if(c.rb)S.p0=Math.max(0,S.p0-sdt*60);
  // cylinder demand: 3 s on, 6 s off
  const ph=S.t%12,on=ph<3&&c.cy>0;const Qd=on?c.cy:0;
  if(S.run){if(S.P<P1)S.load=true;if(S.P>=P2)S.load=false;}else S.load=false;
  const Qp=S.load?QP:0;
  const accOn=!c.iso;
  // accumulator oil volume
  const dump=!S.run&&!c.dv;
  let net=Qp-Qd-0.3;if(dump)net-=8;
  if(accOn&&S.p0>0){if(S.Voil>0.0005||(S.P>=S.p0-1&&net>0)){S.Voil=Math.max(0,Math.min(V0*0.98,S.Voil+net/60*sdt));const Vg=V0-S.Voil;S.P=(S.p0+PATM)*Math.pow(V0/Vg,1.2)-PATM;}
    else{S.Voil=0;S.P=Math.max(0,Math.min(S.p0,S.P+net*800*sdt));}}
  else{S.Voil=0;S.P=Math.max(0,Math.min(2800,S.P+net*900*sdt));}
  if(on&&S.P<800){S.P=Math.max(S.P,Qp>0?800:S.P);}
  // cylinder speed fraction
  const avail=(S.P>800?Math.min(c.cy,Qp+(accOn&&S.Voil>0.01&&S.p0>0?99:0)):Math.min(c.cy,Qp));S.cv=on&&c.cy>0?avail/c.cy:0;
  if(on)S.cx=Math.min(1,S.cx+sdt/3*S.cv);else S.cx=Math.max(0,S.cx-sdt/2);
  if(S.load&&!S.lastLoad){S.cycT.push(S.t);}S.lastLoad=S.load;S.cycT=S.cycT.filter(x=>S.t-x<60);
  if(S.chk>0)S.chk-=dt;
  S.slam=(S.run&&S.p0>P1&&!c.iso&&S.Voil<0.05&&S.ty==='bl')?1:0;
  S.gl=gasVol(S.P,S.p0)/V0;S.pz=-9.6+19*(S.Voil/V0);
  if(S.t-S.trT>0.2){S.trT=S.t;S.tr.P.push(S.P);S.tr.V.push(S.Voil);if(S.tr.P.length>150){S.tr.P.shift();S.tr.V.shift();}}}
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;const x0=50,x1=490;
  const y0=14,y1=130,Y=p=>y1-Math.min(3000,Math.max(0,p))/3000*(y1-y0);
  for(const [p,l,col] of [[P1,'pump on 1,500','#2F9E5B'],[P2,'pump off 2,500','#C9A227'],[S.p0,'precharge '+Math.round(S.p0),'#5D7E9E']])g+=`<line x1="${x0}" y1="${Y(p)}" x2="${x1}" y2="${Y(p)}" stroke="${col}" stroke-dasharray="3 3"/><text x="${x1+4}" y="${Y(p)+3}" fill="${col}">${l}</text>`;
  g=trend(g,S.tr.P,x0,x1,y0,y1,0,3000,PRS,2);g+=`<text x="${x0}" y="${y0-4}" fill="${PRS}">system pressure, psi</text>`;
  g=trend(g,S.tr.V,x0,x1,154,214,0,1.5,'#B06A1A',2);g+=`<text x="${x0}" y="150" fill="#B06A1A">oil stored, gal</text><text x="${x0-4}" y="214" text-anchor="end">0</text><text x="${x0-4}" y="158" text-anchor="end">1.5</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const pc=lerpC(OIL,PRS,Math.min(1,S.P/2800));
  const R=3.2,z0=-10,z1=10;
  g+=part(1,polyS(zH(0,R+0.4,z0,z1),`fill="${C.steel}" ${ES}`)+polyS(arc(a=>[(R+0.4)*Math.cos(a),0,z1+(R+0.4)*0.6*Math.sin(a)],0,180,16).concat(arc(a=>[(R+0.4)*Math.cos(a),0,z0-(R+0.4)*0.6*Math.sin(a)],180,0,16)),`fill="none"`));
  // contents
  g+=part(1,rY(-R,R,z0,z1,`fill="${S.Voil>0.01||S.p0<=0?pc:'#F4F1EA'}"`));
  if(S.ty==='bl'){const f=S.p0>0?S.gl:0;const top=z1-0.2,bot=top-(z1-z0-0.4)*Math.max(0.03,f);const w=R-0.3;
    const pts=[[-0.6,top+0.3],[-w*0.9,top-0.6],[-w,(top+bot)/2],[-w*0.7,bot+0.6],[0,bot],[w*0.7,bot+0.6],[w,(top+bot)/2],[w*0.9,top-0.6],[0.6,top+0.3]];
    if(f>0)g+=part(3,polyS(Y0(pts),`fill="${N2}"`))+part(2,`<path d="${path3(Y0(pts))}" fill="none" stroke="#2A2D30" stroke-width="1.6"/>`);
    else g+=part(2,`<path d="${path3([[-1,0,9.6],[-0.4,0,6],[0.6,0,7.4],[0.2,0,9.6]])}" fill="#2A2D30" stroke="#2A2D30"/>`)+part(3,'');
    if(c.rb&&f>0)g+=part(2,polyS(circ(0.8,(top+bot)/2,0.4,8),`fill="${OIL}"`));
    g+=part(5,rY(-0.9,0.9,z0-0.4+S.slam*0.2,z0+0.4+S.slam*0.2,`fill="#5B6670" ${ES}`)+(S.slam?tYp(0,0.1,z0+1.4,'SLAM',1.3,'#B4235A'):''));}
  else{const pz=Math.min(z1-1,S.pz+1);g+=part(3,rY(-R,R,pz+0.8,z1,`fill="${N2}"`))+part(2,rY(-R,R,pz-0.4,pz+0.8,`fill="#8E99A4" ${ES}`)+rY(-R,-R+0.3,pz-0.2,pz+0.6,`fill="#2A2D30"`)+rY(R-0.3,R,pz-0.2,pz+0.6,`fill="#2A2D30"`))+part(5,cutY(-R-0.4,R+0.4,z0-0.6,z0));}
  g+=part(1,cutY(-R-0.4,-R,z0,z1)+cutY(R,R+0.4,z0,z1)+cutY(-R-0.4,-1,z1,z1+0.6)+cutY(1,R+0.4,z1,z1+0.6));
  // gas valve & gauge
  const gr=S.chk>0?S.p0:null;g+=part(4,boxS(-0.6,0.6,-0.6,0.6,z1+0.6,z1+2,YEL3)+polyS(arc(a=>[1.6*Math.cos(a)+0,0.6,z1+3.4+1.2*Math.sin(a)],0,360,16),`fill="#F4F1EA" ${ES}`)+tYp(0,0.7,z1+3.1,gr!=null?Math.round(gr)+' psi':'N₂',1.2,'#2a2f35'));
  // safety block
  g+=part(6,boxS(-3.6,6,-2,2,-15.6,-12.4,DARK3)+pipe([[0,0,z0-0.4],[0,0,-12.4]],pc,1.6));
  g+=part(7,boxS(-3,-1.4,2,2.8,-14.6,-13.2,c.iso?RED3:GREEN3));
  g+=part(8,boxS(1.6,3.2,2,2.8,-14.6,-13.2,(!S.run&&!c.dv)?GREEN3:YEL3)+(!S.run&&!c.dv&&S.P>50?pipe([[2.4,2.8,-13.9],[2.4,6,-13.9]],TNK,1):''));
  g+=part(9,boxS(4,5.4,-0.7,0.7,-12.4,-10.6,RED3));
  // pump and lines
  g+=part(10,boxS(-20,-13,-4,0,-12,-6,BLUE3)+tYp(-16.5,0.05,-9,S.run?(S.load?'LOADED':'UNLOADED'):'OFF',1.3,'#fff')+pipe([[-13,-2,-8],[-6,0,-8],[-6,0,-14],[-3.6,0,-14]],S.load?PRS:'#D5DADF',1.6)+(S.load?flow([[-13,-2,-8],[-6,0,-8],[-6,0,-14]],'#fff',0.8,S.t*10):''));
  g+=part(12,polyS(arc(a=>[-8+1.3*Math.cos(a),0.2,-6.2+1.3*Math.sin(a)],0,360,16),`fill="#F4F1EA" ${ES}`)+(()=>{const f=Math.min(1,S.P/3000),a=(225-270*f)*D;return `<path d="${path3([[-8,0.3,-6.2],[-8+1*Math.cos(a),0.3,-6.2+1*Math.sin(a)]])}" stroke="#B4235A" stroke-width=".8"/>`;})()+tYp(-8,0.3,-8.3,Math.round(S.P)+' psi',1.2,'currentColor'));
  // cylinder
  const cx=S.cx;g+=part(11,pipe([[6,0,-14],[10,0,-14],[10,0,-8]],pc,1.6)+polyS(xCyl(10,18,0,-6.6,1.6),`fill="#A3ADB7" ${ES}`)+polyS(xEnd(18,0,-6.6,1.6),`fill="#C8D0D7" ${ES}`)+polyS(xCyl(18,18+6*cx+0.4,0,-6.6,0.6),`fill="#D3D9DE" ${ES}`)+boxS(18.4+6*cx,19.6+6*cx,-1.6,1.6,-8.4,-4.8,DARK3));
  if(!S.run&&!c.dv&&false){}
  $('dyn').innerHTML=g;}
function ui(){const c=cfg();$('p0V').textContent=Math.round(S.p0)+' psi'+(c.rb?' (leaking)':'');$('cyV').textContent=c.cy+' gpm for 3 s every 12 s';
  $('roP').textContent=Math.round(S.P)+' psi';$('roV').textContent=S.Voil.toFixed(2)+' · '+(S.p0>0?(V0*S.gl).toFixed(2):'0')+' gal';
  const cpm=S.cycT.length;$('roU').textContent=S.run?(S.load?'loaded':'unloaded')+' · '+cpm+' starts/min':'off';$('roC').textContent=S.cx>0.01||S.cv>0?Math.round(S.cv*100)+'% of full':'resting';
  const n=[];let cls='ok';
  if(S.chk>0)n.push(`Precharge check (oil side drained): gas gauge reads ${Math.round(S.p0)} psi. ${S.p0<1200?'Low: recharge to about 1,350 psi (90% of 1,500 minimum).':S.p0>1500?'Above the minimum working pressure: the accumulator will hardly store anything.':'Correct.'}`);
  if(S.run){
    if(c.iso){cls='warn';n.push('Isolation valve closed: the accumulator is cut off, so during each stroke pressure collapses and the cylinder crawls at pump flow only.');}
    if(S.p0<=1&&!c.iso){cls='warn';n.push(`No precharge: ${c.rb?'the bladder has ruptured and the gas has gone':'nothing to push the oil out'}. The accumulator is just a pipe; pressure swings instantly and the pump short-cycles (${cpm} starts a minute).`);}
    else if(S.p0>P1&&!c.iso){cls='warn';n.push(`Precharge (${Math.round(S.p0)} psi) is above the 1,500 psi minimum: oil only goes in above ${Math.round(S.p0)} psi, so very little is stored and the cylinder slows.${S.ty==='bl'?' The bladder also hits the poppet valve at the bottom of each cycle.':''}`);}
    else if(S.p0<P2/4&&S.p0>0&&!c.iso){cls='warn';n.push(`Precharge below a quarter of maximum pressure: the bladder is compressed more than 4:1 at the top and is crushed against the top of the shell. It will fail early.`);}
    if(c.rb&&S.p0>0){cls='warn';n.push(`Gas leaking: precharge down to ${Math.round(S.p0)} psi and falling.`);}
    if(S.cv>0&&S.cv<0.9){cls='warn';n.push(`Cylinder slowed to ${Math.round(S.cv*100)}%: not enough stored oil for the stroke.`);}
    if(!n.length)n.push(`Working: the 5 gpm pump tops up the accumulator between strokes and the accumulator supplies the ${c.cy} gpm burst. Pressure swings between about ${Math.round(Math.min(...S.tr.P.slice(-45)))} and ${Math.round(Math.max(...S.tr.P.slice(-45)))} psi.`);}
  else{if(S.P>100){cls='warn';n.push(c.dv?`Pump stopped but the dump valve is stuck shut: ${Math.round(S.P)} psi is still stored. The machine can move and fittings will spray if loosened. Bleed it manually and confirm zero before working.`:`Pump stopped: the dump valve is draining the accumulator (${Math.round(S.P)} psi).`);}
    else if(!n.length)n.push('Stopped and at zero pressure. Start the pump.');}
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(1,false);
})();
