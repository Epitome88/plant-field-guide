const G=2.2;
//@COMMON
const AIRD='#D7E7F4',WAT='#3E86C9',COLD='#7FA9CC';
initSvg([[-34,-10,-11],[34,-10,-11],[34,8,-11],[-34,8,-11]]);
CO={L:-86,R:86,top:-58,bot:58,gap:15};
const S={dr:'ref',dn:'zl',t:0,ph:0,fl:[0.2,0.2],recW:0.1,sepW:0.1,tower:0,swT:0,wet:[0.2,0.6],water:0};
const cfg=()=>({use:+$('use').value,lk:+$('lk').value,out:+$('out').value,cnd:$('cnd').checked,sw:$('sw').checked,stk:$('stk').checked});
const dev=()=>S.dr==='ref'?[['Air-to-air heat exchanger','Pre-cools the hot incoming air with the cold outgoing air (and re-warms the outgoing air so pipes don\'t sweat).','Fouled with oil and scale: less pre-cooling, higher dew point.','—'],['Evaporator','Refrigerant boils in the coil and chills the air to about 35–38 °F so the water condenses.','Too cold: freezes up. Too warm: dew point rises.','Check the refrigerant suction pressure gauge.'],['Moisture separator and drain','Catches the condensed water before the air is re-warmed.','Drain stuck: water carries straight through.','—'],['Refrigeration unit','Compressor and condenser that cool the evaporator.','Dirty condenser or hot room: dew point climbs.','Keep 3 ft clearance and the fins clean.']]:
  S.dr==='des'?[['Desiccant tower A','Activated alumina beads adsorb water vapour to a −40 °F dew point.','Oil from a failed pre-filter coats the beads.','Replace desiccant every 3–5 years.'],['Desiccant tower B','While one tower dries, the other is depressurised and purged with dry air to regenerate.','Not switching: the online bed saturates and the dew point climbs.','Listen for the switch every few minutes.'],['Purge valve and muffler','Vents the purge air carrying the removed water.','Muffler clogged with dust: slow depressurisation.','Purge is 15% of rated flow whether you need it or not; dew-point demand control saves most of it.'],['Switching valves','Direct air to one tower and purge to the other.','Leaking valves let wet air past.','—']]:
  [['Dryer bypass','No dryer: saturated air goes straight to the plant.','Water everywhere downstream.','—'],['(no dryer)','—','—','—'],['(no dryer)','—','—','—'],['(no dryer)','—','—','—']];
PARTS=[
{n:1,name:'Receiver',c:'#A3ADB7',a:()=>[-30,-2,3],does:'Stores air, damps pulsation and lets water drop out.',fails:'Fills with water if not drained.',tip:'A wet receiver ahead of the dryer cools the air and takes some load off it.',spec:'240 gal.'},
{n:2,name:'Receiver drain',c:WAT,a:()=>[-30,0,-11],does:()=>({man:'Manual valve: only drains when someone opens it.',tim:'Solenoid opens for a few seconds every few minutes.',zl:'Opens only when its float or level sensor sees water: no air lost.'})[S.dn],fails:'Stuck shut: water to the dryer. Stuck open: a big leak.',tip:'Test drains on every round.',spec:'—'},
...[3,4,5,6].map((n,i)=>({n,name:()=>dev()[i][0],c:()=>S.dr==='ref'?['#B9C1C9',COLD,WAT,'#5D7E9E'][i]:S.dr==='des'?['#E8D9A8','#E8D9A8','#5B6670','#8E99A4'][i]:'#C8D0D7',a:()=>(S.dr==='ref'?[[-18.5,0,2],[-12.2,0,2],[-12.2,0,-6],[-18,-7,-6]]:S.dr==='des'?[[-18,0,3],[-12,0,3],[-15,0,-10.4],[-15,0,6.6]]:[[-15,0,6.5],[-15,0,6.5],[-15,0,6.5],[-15,0,6.5]])[i],does:()=>dev()[i][1],fails:()=>dev()[i][2],tip:()=>dev()[i][3],spec:'—'})),
{n:7,name:'Particulate filter',c:'#E8D9A8',a:()=>[-4.8,0,-2],does:'Catches dust, rust and desiccant fines down to about 1 µm.',fails:'Loaded element: pressure drop.',tip:'Change on differential pressure, not just the calendar.',spec:'1 µm.'},
{n:8,name:'Coalescing filter',c:'#E8D9A8',a:()=>[0,0,-2],does:'Catches oil and water aerosols down to 0.01 µm; they run down the element and drain away.',fails:'Flooded by liquid water if upstream drains fail.',tip:'Install after a particulate filter.',spec:'0.01 µm, 0.01 ppm oil.'},
{n:9,name:'Differential pressure gauges',c:'#F4F1EA',a:()=>[0,0,5.2],does:'Show the pressure drop across each filter.',fails:'—',tip:'Red zone ≈ change the element.',spec:'—'},
{n:10,name:'Main header',c:'#8E99A4',a:()=>[6,0,8.8],does:'Distributes air; sloped towards the drip leg.',fails:'Undersized: pressure drop at the far end.',tip:'Loop headers feed tools from both directions.',spec:'2 in aluminium.'},
{n:11,name:'Outdoor pipe run',c:COLD,a:()=>[15,0,9],does:'Section of header that runs outside between buildings.',fails:'If it\'s colder than the dew point, water condenses; below freezing it ices up.',tip:'Use a desiccant dryer or heat trace for outdoor runs.',spec:'—'},
{n:12,name:'Drop leg (top take-off)',c:'#8E99A4',a:()=>[25,0,10.2],does:'Takes air from the top of the header so water in the bottom of the pipe runs past.',fails:'Taken off the bottom: every drop of water goes to the tool.',tip:'Gooseneck over the top.',spec:'—'},
{n:13,name:'FRL at the tool',c:'#5D8BBB',a:()=>[28,0,-3],does:'Filter, regulator and lubricator: cleans the air, sets the tool pressure and adds oil mist if needed.',fails:'Bowls full of water; regulator set too high (artificial demand).',tip:'Set the lowest pressure the tool works at.',spec:'—'},
{n:14,name:'Drip leg and drain',c:WAT,a:()=>[31.5,0,-6],does:'Low-point trap at the end of the header.',fails:'Never drained: water reaches the end-of-line tools.',tip:'Every low point needs one.',spec:'—'},
{n:15,name:'Leaks',c:'#B4235A',a:()=>[20,0,8],does:'Holes, worn couplers and loose fittings that bleed air 24 hours a day.',fails:'Typically 20–30% of all the air made.',tip:'Tag and fix them; repair the tag list monthly.',spec:'1/16 in ≈ 6.5 scfm at 100 psi.'}];
wireUI();legend();
seg('data-dr',v=>{S.dr=v;legend();coDue=true;showDetail();});
seg('data-dn',v=>{S.dn=v;});
$('bFlt').addEventListener('click',()=>{S.fl=[0.05,0.05];});
// ---------- model ----------
function calc(c){const r={};r.leak=c.lk*6.5;r.purge=S.dr==='des'?15:0;r.drain=S.dn==='tim'?3:0;r.tools=c.use;
  r.total=r.tools+r.leak+r.purge+r.drain;r.cap=150;r.load=r.total/r.cap;
  const dpD=S.dr==='ref'?3:S.dr==='des'?5:0;const q=r.total/150;const dpF=S.fl.map(f=>(1+9*f)*q*q*1.6);r.dpF=dpF;r.dpD=dpD;r.dpH=6*Math.pow(r.total/150,2);
  r.Psup=r.load>1?100-(r.load-1)*120:100;r.Ptool=r.Psup-dpD-dpF[0]-dpF[1]-r.dpH;
  let pdp=95;if(S.dr==='ref')pdp=38+18*Math.max(0,(r.total-r.purge)/120-0.8)/0.2+(c.cnd?25:0);
  if(S.dr==='des')pdp=c.sw?-40+Math.max(0,S.wet[S.tower]-0.6)/0.4*130:-40+(r.total>140?20:0);
  r.pdp=pdp;r.cond=c.out<pdp;r.ice=r.cond&&c.out<32;
  r.carry=(c.stk&&S.dn!=='man')||(S.dn==='man'&&S.recW>0.6)||(c.stk&&S.dr==='ref');
  r.wasteCfm=r.leak+r.purge+r.drain;r.cost=r.wasteCfm*0.185*8000*0.12;r.costLeak=r.leak*0.185*8000*0.12;return r;}
function step(dt){const c=cfg();S.t+=dt;const r=calc(c);S.r=r;
  if(!RM)S.ph+=dt*r.total*0.08;
  S.fl=S.fl.map((f,i)=>Math.min(1,f+dt*0.018*(i?0.6:1)*r.total/100));
  const wIn=r.total/100*dt*0.02;
  if(S.dn==='man'||c.stk)S.recW=Math.min(1,S.recW+wIn);else S.recW=Math.max(0.05,S.recW-dt*0.05);
  S.sepW=c.stk?Math.min(1,S.sepW+wIn*2):Math.max(0.05,S.sepW-dt*0.1);
  if(S.dr==='des'){S.swT+=dt;S.wet[S.tower]=Math.min(1.2,S.wet[S.tower]+dt*0.05*r.total/100);S.wet[1-S.tower]=Math.max(0.05,S.wet[1-S.tower]-dt*(c.sw?0:0.03));if(!c.sw&&S.swT>10){S.swT=0;S.tower=1-S.tower;}}
  S.water=r.cond||r.carry?Math.min(1,S.water+dt*0.08):Math.max(0,S.water-dt*0.03);}
// ---------- chart ----------
function chart(){const c=cfg(),r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=520,W=x1-x0,sc2=v=>v/180*W;let x=x0;
  g+=`<text x="${x0}" y="16" font-weight="700">Where the compressed air goes (scfm)</text>`;
  for(const [v,col,l] of [[r.tools,'#3E86C9','tools'],[r.leak,'#B4235A','leaks'],[r.purge,'#C9A227','purge'],[r.drain,'#8E6FC1','drains']]){if(v<=0)continue;g+=`<rect x="${x}" y="26" width="${sc2(v)}" height="26" fill="${col}" opacity=".85"/>`;if(sc2(v)>34)g+=`<text x="${x+sc2(v)/2}" y="43" text-anchor="middle" fill="#fff">${l} ${Math.round(v)}</text>`;x+=sc2(v);}
  g+=`<line x1="${x0+sc2(150)}" y1="20" x2="${x0+sc2(150)}" y2="58" stroke="currentColor" stroke-width="2"/><text x="${x0+sc2(150)}" y="70" text-anchor="middle">capacity 150</text>`;
  g+=`<text x="${x0}" y="70">waste ${Math.round(r.wasteCfm)} scfm ≈ $${Math.round(r.cost).toLocaleString()} a year</text>`;
  // temperature scale
  const t0=-50,t1=110,y=140,X=t=>x0+(t-t0)/(t1-t0)*W;
  g+=`<text x="${x0}" y="104" font-weight="700">Dew point vs coldest pipe</text><line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="currentColor" stroke-width="1.4"/>`;
  for(let t=-40;t<=100;t+=20)g+=`<line x1="${X(t)}" y1="${y-4}" x2="${X(t)}" y2="${y+4}" stroke="currentColor"/><text x="${X(t)}" y="${y+16}" text-anchor="middle">${t}°F</text>`;
  g+=`<rect x="${X(Math.max(t0,c.out))}" y="${y-14}" width="${Math.max(0,X(Math.min(t1,r.pdp))-X(c.out))}" height="10" fill="#3E86C9" opacity=".35"/>`;
  g+=`<circle cx="${X(Math.min(t1,r.pdp))}" cy="${y}" r="6" fill="#3E86C9" stroke="#fff" stroke-width="1.5"/><text x="${X(Math.min(t1,r.pdp))}" y="${y-20}" text-anchor="middle" fill="#3E86C9">PDP ${Math.round(r.pdp)}°</text>`;
  g+=`<path d="M${X(c.out)},${y+22} l-6,10 h12 Z" fill="${r.ice?'#9BC2E3':'#E08A2A'}"/><text x="${X(c.out)}" y="${y+44}" text-anchor="middle" fill="#B06A1A">outdoor pipe ${c.out}°</text>`;
  if(r.cond)g+=`<text x="${x1}" y="${y+44}" text-anchor="end" fill="#B4235A">${r.ice?'ice forms':'water condenses'}</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg(),r=S.r;if(!r)return;let g='';const flowOn=r.total>0;const ph=S.ph;
  const wetC=w=>lerpC(AIRD,'#7FA9CC',w);
  // floor
  // receiver
  g+=part(1,polyS(zCyl(-30,-2,3.2,-9,4),`fill="#A3ADB7" ${ES}`)+polyS(zEnd(-30,-2,4,3.2),`fill="#C8D0D7" ${ES}`)+tYp(-30,1.15,0,'RECEIVER',1.4,'#fff'));
  const dOpen=S.dn==='tim'?(S.t%6<0.6):S.dn==='zl'?(S.recW>0.2&&!c.stk):false;
  g+=part(2,pipe([[-30,-2,-9],[-30,-2,-10],[-30,0,-10]],'#5B6670',1.2)+boxS(-30.7,-29.3,-0.7,0.7,-10.7,-9.3,S.dn==='zl'?GREEN3:S.dn==='tim'?BLUE3:DARK3)+(dOpen?pipe([[-29.3,0,-10],[-28,0,-10.8]],S.recW>0.15?WAT:'#E3EFF8',0.9):''));
  g+=pipe([[-30,-2,4],[-30,-2,6],[-24,0,6],[-24,0,3],[-22,0,3]],wetC(0.8),1.8)+flow([[-30,-2,6],[-24,0,6],[-24,0,3]],'#fff',0.8,ph*4);
  // dryer
  if(S.dr==='ref'){
    g+=part(6,boxS(-22,-14,-9,-5,-9.5,-2.5,['#9BB4CB','#5D7E9E','#7896B3'])+polyS(arc(a=>[-18+2*Math.cos(a),-5,-6+2*Math.sin(a)],0,360,20),`fill="#5D7E9E" ${ES}`)+(()=>{let s='';for(let k=0;k<3;k++){const a=S.t*8+k*2.09;s+=`<path d="${path3([[-18,-4.95,-6],[-18+1.7*Math.cos(a),-4.95,-6+1.7*Math.sin(a)]])}" stroke="#DDE6EE" stroke-width="1"/>`;}return s;})()+(c.cnd?tYp(-18,-4.9,-3.4,'DIRTY',1.3,'#8B6B3E'):''));
    g+=part(3,boxS(-22,-8,-5,0,-9.5,5,STEEL3)+cutY(-22,-8,4.4,5)+cutY(-22,-21.4,-9.5,5)+cutY(-8.6,-8,-9.5,5)+cutY(-22,-8,-9.5,-8.9)+rY(-21.4,-15.6,-2.6,4.4,`fill="${lerpC('#F2D3C6',AIRD,0.5)}"`)+(()=>{let s='';for(let x=-21;x<-15.8;x+=0.6)s+=`<path d="${path3([[x,0,-2.4],[x,0,4.2]])}" stroke="#A3ADB7" stroke-width=".4"/>`;return s;})());
    g+=part(4,rY(-15.4,-8.6,-2.6,4.4,`fill="${c.cnd?'#B9D3E8':COLD}"`)+(()=>{let s='';for(let z=-2;z<4.2;z+=0.9)s+=`<path d="${path3([[-15,0,z],[-9,0,z]])}" stroke="#3D6A99" stroke-width=".6"/>`;return s;})());
    g+=part(5,rY(-15.4,-8.6,-8.9,-3,`fill="${AIRD}"`)+rY(-15.4,-8.6,-8.9,-8.9+5.6*S.sepW,`fill="${WAT}" opacity=".8"`)+pipe([[-12,0,-9.5],[-12,0,-10.6]],'#5B6670',1)+(S.t%1<0.5&&!c.stk?polyS(circ(-12,-11,0.3,6),`fill="${WAT}"`):''));
    g+=tYp(-15,0.1,5.8,`REFRIGERATED · ${Math.round(r.pdp)}°F PDP`,1.3,'currentColor');}
  else if(S.dr==='des'){
    g+=part(6,pipe([[-22,0,3],[-22,0,6],[-12,0,6],[-12,0,4.6]],wetC(0.8),1.4)+pipe([[-18,0,6],[-18,0,4.6]],wetC(0.8),1.4)+boxS(-16,-14,-1,1,5.2,7,DARK3));
    for(const [i,x] of [[0,-18],[1,-12]]){const on=S.tower===i;const w=Math.min(1,S.wet[i]);const bed='#E8D9A8';
      g+=part(3+i,polyS(zH(x,2.6,-8,4.6),`fill="${C.steel}" ${ES}`)+cutY(x-2.6,x-2.2,-8,4.6)+cutY(x+2.2,x+2.6,-8,4.6)+rY(x-2.2,x+2.2,-7.6,4.2,`fill="${bed}"`)+rY(x-2.2,x+2.2,-7.6,-7.6+11.8*w,`fill="#9FC3E0" opacity=".75"`)+(()=>{let s='';for(let z=-7.2;z<4;z+=0.8)for(let xx=x-1.9;xx<x+2;xx+=0.8)s+=polyS(circ(xx+((z*3)%0.4),z,0.18,6),`fill="#B9A36E"`);return s;})()+tYp(x,0.1,5.4+0.8*i,on?'DRYING':'PURGING',1.2,on?'#24804A':'#B06A1A'));}
    const px=S.tower===0?-12:-18;
    g+=part(5,pipe([[px,0,-8],[px,0,-9.4],[-15,0,-9.4],[-15,0,-10.2]],'#C8D0D7',1.2)+boxS(-16,-14,-1,1,-11.4,-10.2,DARK3)+(c.sw?'':`<path d="${path3([[-15,1,-11],[-14,2,-12],[-15.6,3,-12.6]])}" stroke="#C9D2DA" stroke-width="1.4" fill="none" opacity="${0.4+0.5*Math.abs(Math.sin(S.t*3))}"/>`));
    g+=pipe([[S.tower===0?-18:-12,0,-8],[S.tower===0?-18:-12,0,-9],[-8,0,-9],[-8,0,3]],AIRD,1.4);}
  else{g+=part(3,pipe([[-22,0,3],[-8,0,3]],wetC(0.8),1.8)+tYp(-15,0.1,4.4,'NO DRYER',1.4,'#B4235A'));}
  // filters
  for(const [i,x] of [[0,-4.8],[1,0]]){const f=S.fl[i],el=lerpC('#E8D9A8','#6B5B3E',f);
    g+=part(7+i,boxS(x-1.3,x+1.3,-1.3,1.3,2,4,DARK3)+polyS(zH(x,1.1,-4.6,2),`fill="${C.steel}" ${ES}`)+rY(x-1.1,x+1.1,-4.6,2,`fill="${AIRD}" opacity=".8"`)+rY(x-0.6,x+0.6,-4,1.4,`fill="${el}" ${ES}`)+(S.water>0.3||(S.dr==='none')?rY(x-1.1,x+1.1,-4.6,-4.6+1.6*Math.max(S.water,S.dr==='none'?0.6:0),`fill="${WAT}" opacity=".7"`):'')+pipe([[x,0,-4.6],[x,0,-5.6]],'#5B6670',1));
    const dp=r.dpF[i];g+=part(9,polyS(arc(a=>[x+0.8*Math.cos(a),0,4.9+0.8*Math.sin(a)],0,360,16),`fill="#F4F1EA" ${ES}`)+(()=>{const ff=Math.min(1,dp/15),a=(150-120*ff)*D;return `<path d="${path3([[x,0,4.9],[x+0.65*Math.cos(a),0,4.9+0.65*Math.sin(a)]])}" stroke="${dp>8?'#B4235A':'#2a2f35'}" stroke-width=".7"/>`;})()+tYp(x,0.1,6.2,dp.toFixed(1)+' psi',1.1,dp>8?'#B4235A':'currentColor'));}
  g+=pipe([[-8,0,3],[-6.1,0,3]],AIRD,1.6)+pipe([[-3.5,0,3],[-1.3,0,3]],AIRD,1.6);
  // header with outdoor section
  const hc=r.Ptool<90?'#E8C2C2':AIRD;
  g+=part(10,pipe([[1.3,0,3],[3,0,3],[3,0,8.2],[11,0,8.2]],hc,1.8));
  g+=part(11,polyS([[11,-6,-10],[11,6,-10],[11,6,12],[11,-6,12]],`fill="${COLD}" opacity=".08"`)+polyS([[19,-6,-10],[19,6,-10],[19,6,12],[19,-6,12]],`fill="${COLD}" opacity=".08"`)+pipe([[11,0,8.1],[19,0,7.9]],c.out<40?COLD:hc,1.8)+tYp(15,0.1,10.6,'OUTDOOR '+c.out+'°F',1.3,'currentColor')+(r.cond?(()=>{let s='';for(let k=0;k<5;k++){const x=11.8+k*1.5;s+=polyS(circ(x,7.4-((S.t*0.8+k*0.3)%1)*0.4,0.25,6),`fill="${r.ice?'#FFFFFF':WAT}" ${r.ice?'stroke="#7FA9CC" stroke-width=".4"':''}`);}return s;})():''));
  g+=part(10,pipe([[19,0,7.9],[31.5,0,7.6]],hc,1.8)+flow([[3,0,8.2],[31.5,0,7.6]],'#fff',0.8,ph*4));
  g+=part(12,pipe([[25,0,7.8],[25,0,9.6],[28,0,9.6],[28,0,-1.4]],hc,1.4));
  g+=part(13,boxS(27.2,28.8,-0.8,0.8,-3.6,-1.4,BLUE3)+polyS(zH(28,0.7,-5.6,-3.6),`fill="#DDEBF6" ${ES}`)+(S.water>0.2?rY(27.3,28.7,-5.6,-5.6+1.8*S.water,`fill="${WAT}"`):'')+pipe([[28.8,0,-2.5],[31,2,-6],[31,4,-9]],'#2a2f35',0.9)+tYp(28,0.9,-0.4,Math.round(r.Ptool)+' psi',1.2,r.Ptool<90?'#B4235A':'currentColor'));
  g+=part(14,pipe([[31.5,0,7.6],[31.5,0,-6]],hc,1.6)+pipe([[31.5,0,-6],[31.5,0,-7.2]],'#5B6670',1)+(S.water>0.2&&!c.stk?polyS(circ(31.5,-7.6,0.3,6),`fill="${WAT}"`):''));
  // leaks
  const lp=[[6,8.2],[9,8.2],[14,8],[20,7.9],[22.5,7.8],[25,9.6],[27,7.7],[28.8,-2.5],[29.5,7.6],[31.5,1]];let lks='';
  for(let i=0;i<c.lk;i++){const [x,z]=lp[i];for(let k=0;k<2;k++){const p=(S.t*1.5+k*0.5+i*0.13)%1;lks+=`<path d="${path3([[x,0,z+0.8],[x+0.6*p,0,z+0.8+1.6*p]])}" stroke="#B4235A" stroke-width="${1.4-p}" opacity="${1-p}"/>`;}}
  g+=part(15,lks);
  $('dyn').innerHTML=g;}
function ui(){const c=cfg(),r=S.r;if(!r)return;$('useV').textContent=c.use+' scfm';$('lkV').textContent=c.lk+' ('+Math.round(r.leak)+' scfm)';$('outV').textContent=c.out+' °F';
  $('roD').textContent=Math.round(r.pdp)+' °F';$('roP').textContent=Math.round(r.Ptool)+' psi';$('roL').textContent=Math.round(r.load*100)+'%';$('roW').textContent=Math.round(r.wasteCfm)+' scfm · $'+Math.round(r.cost).toLocaleString();
  const n=[];let cls='ok';
  if(S.dr==='none'){cls='warn';n.push('No dryer: the air leaves saturated at about 95 °F, so it condenses everywhere it cools down: filters flood, pipes rust and tools get washed out.');}
  if(r.ice){cls='warn';n.push(`The outdoor run at ${c.out} °F is below the ${Math.round(r.pdp)} °F dew point and below freezing: ice is forming and can block the line. A refrigerated dryer can't fix this; use a desiccant dryer.`);}
  else if(r.cond){cls='warn';n.push(`The outdoor pipe at ${c.out} °F is colder than the ${Math.round(r.pdp)} °F pressure dew point: water condenses in it and runs to the tools.`);}
  if(c.cnd&&S.dr==='ref'){cls='warn';n.push('Refrigerated dryer struggling with a dirty condenser or hot room: dew point up to '+Math.round(r.pdp)+' °F.');}
  if(S.dr==='des'&&c.sw){cls='warn';n.push(`Towers not switching: the online bed is saturating (${Math.round(Math.min(1,S.wet[S.tower])*100)}%) and the dew point is climbing.`);}
  if(S.dr==='des'&&!c.sw)n.push(`Desiccant dryer at −40 °F PDP, but it vents ${r.purge} scfm of purge air: about $${Math.round(r.purge*0.185*8000*0.12).toLocaleString()} a year.`);
  if(c.stk){cls='warn';n.push('Drains stuck shut: water is building up in the receiver'+(S.dr==='ref'?' and dryer separator':'')+' and carrying through to the filters and plant.');}
  if(S.dn==='man'&&S.recW>0.5){cls='warn';n.push('Nobody has opened the manual receiver drain: it\'s filling with water.');}
  if(S.dn==='tim')n.push('Timer drain: blowing off air every cycle whether there\'s water or not (about 3 scfm).');
  if(Math.max(...r.dpF)>8){cls='warn';n.push(`Filter elements loaded: ${r.dpF.map(d=>d.toFixed(1)).join(' and ')} psi drop. Change them.`);}
  if(r.Ptool<88){cls='warn';n.push(`Only ${Math.round(r.Ptool)} psi at the tool: ${r.load>1?'demand plus waste is more than both compressors can make':'too much pressure drop through the dryer, filters and header'}.`);}
  if(c.lk>0)n.push(`${c.lk} leaks waste ${Math.round(r.leak)} scfm, about $${Math.round(r.costLeak).toLocaleString()} a year.`);
  if(n.length===0)n.push('Clean, dry air: dew point well below the coldest pipe, little waste.');
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(1,false);
})();
