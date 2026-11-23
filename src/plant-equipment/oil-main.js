const G=3.2;
//@COMMON
initSvg(null);
CO={L:-62,R:62,top:-52,bot:32,gap:11};
const CASES=['ok','water','dirt','wear','mix','ox'];
const BASE={visc:221,water:120,iso:[17,15,12],fe:18,si:6,pq:12,an:0.4};
const CASE={ok:{},water:{water:2400,visc:214,iso:[18,16,13],fe:25,pq:15,an:0.5},dirt:{si:38,iso:[22,20,17],fe:46,pq:28,water:200},wear:{fe:165,pq:120,iso:[20,18,15]},mix:{visc:132},ox:{an:2.1,visc:264,fe:30}};
const S={c:'water',sm:'valve',rep:null,prev:[],score:0,n:0,done:false,msg:'',ph:0,T:150,bottle:false};
PARTS=[
{n:1,name:'Gear reducer housing',c:'#5B6670',a:()=>[-6,-4,8],does:'Holds the gears and bearings and the oil sump.',fails:'Leaking seals and gaskets; cracked from overload.',tip:'Keep it clean outside: dirt round a seal ends up inside.',spec:'ISO VG 220 EP gear oil, 12 L.'},
{n:2,name:'Input pinion',c:'#C8D0D7',a:()=>[-2.6,0,7.6],does:'Small high-speed gear driven by the motor.',fails:'Pitting and scuffing from overload or thin oil.',tip:'—',spec:'—'},
{n:3,name:'Output gear',c:'#A3ADB7',a:()=>[2.6,0,7.2],does:'Large gear that dips into the oil and splashes it onto the mesh and bearings.',fails:'Wear makes iron; dirt makes it faster.',tip:'The oil level must cover the bottom of the gear teeth.',spec:'—'},
{n:4,name:'Oil sump',c:()=>oilCol(),a:()=>[-4.5,0,1.6],does:'The oil that lubricates and cools.',fails:()=>({ok:'—',water:'Milky from emulsified water.',dirt:'Gritty with silica.',wear:'Full of iron; looks normal.',mix:'Thin: the wrong grade was topped up.',ox:'Dark, sour-smelling and thick from heat.'})[S.c],tip:'Look at the sight glass on every route.',spec:'Level at the sight-glass center.'},
{n:5,name:'Sight glass',c:()=>oilCol(),a:()=>[6.5,-1.0,3.5],does:'Shows the level and the look of the oil.',fails:'Dirty glass hides a problem.',tip:'Milky = water; dark = oxidation; foamy = air or wrong oil.',spec:'—'},
{n:6,name:'Desiccant breather',c:()=>S.c==='water'?'#E87AA8':'#3E86C9',a:()=>[-4,-1,9.6],does:'Lets the housing breathe as it heats and cools, but dries and filters the air coming in.',fails:()=>S.c==='water'?'Saturated: pink. It is no longer drying the air.':S.c==='dirt'?'Missing: the fill cap is a plain open vent.':'Fine.',tip:'Change it when the color turns.',spec:'3 µm filter + silica gel.'},
{n:7,name:'Sample valve and bottle',c:'#E2C25A',a:()=>[6.9,-1.0,4.6],does:'Takes oil from the live, mixed zone of the sump.',fails:'Not flushed before sampling.',tip:'Flush, then fill three-quarters and cap.',spec:'Push-button valve with pitot tube.'},
{n:8,name:'Magnetic drain plug',c:'#8E99A4',a:()=>[6.6,-1.0,1.1],does:'Drains the sump; its magnet collects iron particles.',fails:'Sampling here picks up sediment and settled water.',tip:'Inspect the magnet at every oil change: fine paste is normal, chunks are not.',spec:'—'},
{n:9,name:'Top-up container',c:()=>S.c==='mix'?'#C8362A':'#C9A227',a:()=>[-7.5,5.5,2.4],does:'Sealed, labeled transfer container for top-ups.',fails:()=>S.c==='mix'?'This one is labeled VG 100 hydraulic oil: someone grabbed the wrong can.':'—',tip:'Match the color tag on the machine.',spec:'Tag: G220.'},
{n:10,name:'Thermometer',c:'#E08A2A',a:()=>[1,-1.6,9.4],does:'Shows the sump temperature.',fails:()=>S.c==='ox'?'Running hot: the cooling fins are packed with dust.':'—',tip:'Oil life halves for every 10 °C (18 °F) above about 60 °C.',spec:'Normal about 150 °F.'}
];
function oilCol(){return {ok:'#C98A1B',water:'#D9C7A0',dirt:'#9C7A3A',wear:'#B57E25',mix:'#D9A53A',ox:'#4A2E0E'}[S.c];}
wireUI();legend();
function vals(c,noise){const v=Object.assign({},BASE,CASE[c]);v.iso=v.iso.slice();if(noise){v.visc*=1+(Math.random()-0.5)*0.02;v.water*=0.9+Math.random()*0.2;v.fe*=0.9+Math.random()*0.2;}return v;}
function take(){const v=vals(S.c,true);if(S.sm==='drain'){v.fe*=2.2;v.pq*=3;v.si*=1.6;v.water=Math.max(v.water,v.water*1.5+700);v.iso=v.iso.map(x=>x+3);}
  if(S.sm==='top'){v.fe*=0.6;v.pq*=0.4;v.si*=0.7;v.iso=v.iso.map(x=>x-2);if(S.c==='water')v.water*=0.35;}
  S.rep=v;S.bottle=true;S.repSm=S.sm;}
const LIM={visc:[198,242],water:[500,1000],fe:[75,150],si:[15,25],pq:[50,100],an:[1,2]};
function flag(k,v){if(k==='visc')return v<198||v>242?2:0;if(k==='iso')return v[2]>=15||v[0]>=20?2:v[2]>=14||v[0]>=19?1:0;const l=LIM[k];return v>=l[1]?2:v>=l[0]?1:0;}
const DX={ok:['Healthy','Every result is inside its limits and in line with the trend. Keep the interval.'],
  water:['Water ingress','2,000+ ppm water, milky sight glass and a pink, saturated breather. Change the breather, find the source (washdown, condensation), then drain or dehydrate the oil.'],
  dirt:['Dirt ingress','Silicon up from 6 to nearly 40 ppm with a jump in the particle code, and iron rising with it as the dirt wears the gears. The breather is missing. Fit a desiccant breather, seal the fill port and filter the oil with a cart.'],
  wear:['Active wear','Iron up to about 165 ppm and a PQ of 120 with clean, dry oil: large ferrous particles from the gears or bearings. Check the magnetic plug, open the inspection cover, add vibration readings (page 59), and plan a repair.'],
  mix:['Wrong oil added','Viscosity has dropped to about 130 cSt: VG 220 thinned by VG 100. The top-up can is labeled hydraulic oil. Drain and refill with the right oil, and fix the labeling and color tags.'],
  ox:['Oxidized oil','Acid number up to 2.1 and viscosity up to about 264 cSt, dark oil and a sump at 205 °F. Clean the cooling fins, find why it runs hot, and change the oil.']};
function newOne(){let c;do{c=CASES[Math.floor(Math.random()*CASES.length)];}while(c===S.c&&Math.random()<0.7);setCase(c);}
function setCase(c){S.c=c;S.rep=null;S.done=false;S.msg='';S.bottle=false;$('dg').value='';S.T=c==='ox'?205:150;
  S.prev=[0,1,2].map(i=>{const v=vals('ok',true);if(c!=='ok'&&c!=='mix'&&i===2){const f=CASE[c];for(const k in f){if(k==='iso')v.iso=v.iso.map((x,j)=>Math.round((x+f.iso[j])/2));else v[k]=(v[k]+f[k])/2;}}return v;});coDue=true;}
window.__oj=c=>setCase(c);
seg('data-sm',v=>{S.sm=v;});
$('bTake').addEventListener('click',take);$('bNew').addEventListener('click',newOne);
$('bDx').addEventListener('click',()=>{const v=$('dg').value;if(!v||S.done)return;if(!S.rep){S.msg='Take a sample first.';return;}
  S.n++;S.done=true;if(S.repSm!=='valve'){S.msg=`✘ That sample isn't representative: ${S.repSm==='drain'?'a drain sample collects sediment and settled water, so it reads worse than the oil really is':'a cold, stopped sample from the top misses what has settled, so it reads better than the oil really is'}. Resample from the valve, warm and running. It was ${DX[S.c][0].toLowerCase()}. ${DX[S.c][1]}`;return;}
  if(v===S.c){S.score++;S.msg='✔ '+DX[S.c][0]+'. '+DX[S.c][1];}else S.msg=`✘ It was ${DX[S.c][0].toLowerCase()}, not ${DX[v][0].toLowerCase()}. ${DX[S.c][1]}`;});
function step(dt){S.ph+=dt;}
// ---------- drawing ----------
function gear(cx,cz,r,n,col,rot){const pts=[];for(let i=0;i<n*2;i++){const a=rot+i/(n*2)*Math.PI*2,rr=i%2?r:r*0.88;pts.push([cx+rr*Math.cos(a),0.05,cz+rr*Math.sin(a)]);}
  return polyS(pts,`fill="${col}" ${ES}`)+polyS(circ(cx,cz,r*0.35,16).map(p=>[p[0],0.06,p[2]]),`fill="#7E8893" ${ES}`)+polyS(circ(cx,cz,r*0.16,12).map(p=>[p[0],0.07,p[2]]),`fill="#3A4048" ${ES}`);}
function draw(){let g='';const oc=oilCol(),lvl=S.c==='mix'?3.0:2.8;
  g+=polyS([[-10,-6,0],[9,-6,0],[9,8,0],[-10,8,0]],`fill="currentColor" opacity=".05"`);
  // housing back half
  let h=boxS(-6,6,-4,0,0,8,['#6E7F90','#4A5058','#BCC3CA']);
  h+=polyS([[-5.4,0,0.6],[5.4,0,0.6],[5.4,0,7.4],[-5.4,0,7.4]],`fill="#262D34"`)+cutY(-6,-5.4,0,8)+cutY(5.4,6,0,8)+cutY(-5.4,5.4,0,0.6)+cutY(-5.4,5.4,7.4,8);
  for(let k=0;k<3;k++)h+=boxS(6,6.5,-3.8+k*0.55,-3.55+k*0.55,1,6.8,S.c==='ox'?['#8C7D6A','#6A5D4C','#7A6C5A']:['#8E99A4','#5B6670','#6E7F90']);
  g+=part(1,h);
  const rot=S.ph*1.2;
  g+=part(3,gear(2.4,3.6,3.3,28,'#A3ADB7',-rot*0.4));
  g+=part(2,gear(-2.6,5.4,1.35,12,'#C8D0D7',rot));
  // oil (in front of gears, translucent)
  let o=polyS([[-5.4,0.08,0.6],[5.4,0.08,0.6],[5.4,0.08,lvl],[-5.4,0.08,lvl]],`fill="${oc}" opacity=".82"`);
  if(S.c==='dirt'||S.c==='wear')for(let k=0;k<26;k++){const x=-5+((k*53)%100)/10,z=0.8+((k*29)%18)/10;o+=polyS([[x,0.09,z],[x+0.12,0.09,z],[x+0.12,0.09,z+0.1],[x,0.09,z+0.1]],`fill="${S.c==='wear'?'#3A4048':'#7A5A2A'}"`);}
  if(S.c==='water')for(let k=0;k<14;k++){const x=-5+((k*37)%100)/10,z=0.7+((k*17)%5)/10;o+=polyS(circ(x,z,0.15,8).map(p=>[p[0],0.09,p[2]]),`fill="#EDF3F8" opacity=".8"`);}
  g+=part(4,o);
  // sight glass, sample valve, drain on x=6 face
  g+=part(5,polyS(xEnd(6.52,-1.0,2.8,0.75),`fill="#2A3036" ${ES}`)+polyS(xEnd(6.53,-1.0,2.8,0.6).filter(p=>p[2]<=lvl+0.05).concat([]),`fill="${oc}"`)+polyS(xEnd(6.53,-1.0,2.8,0.6).filter(p=>p[2]>=lvl-0.05),`fill="#DCE6EE"`));
  g+=part(7,polyS(xCyl(6,6.9,-1.0,4.4,0.22),`fill="#E2C25A" ${ES}`)+polyS(xEnd(6.9,-1.0,4.4,0.22),`fill="#B08D1C" ${ES}`)+(S.bottle?polyS(zCyl(7.9,-0.6,0.6,0,2.3),`fill="#F6F3E8" ${ES}`)+polyS(zCyl(7.9,-0.6,0.6,0.1,1.6),`fill="${oc}" opacity=".9"`)+polyS(zEnd(7.9,-0.6,2.3,0.4),`fill="#3E86C9" ${ES}`):''));
  g+=part(8,polyS(xCyl(6,6.6,-1.0,0.8,0.3),`fill="#8E99A4" ${ES}`)+polyS(xEnd(6.6,-1.0,0.8,0.3),`fill="#B9C1C9" ${ES}`));
  // breather
  const bc=S.c==='water'?'#E87AA8':'#3E86C9';
  g+=part(6,S.c==='dirt'?polyS(zCyl(-4,-2,0.5,8,8.6),`fill="#5B6670" ${ES}`)+polyS(zEnd(-4,-2,8.6,0.5),`fill="#1A1F24"`):polyS(zCyl(-4,-2,0.25,8,8.4),`fill="#5B6670" ${ES}`)+polyS(zCyl(-4,-2,0.9,8.4,11),`fill="${bc}" opacity=".9" ${ES}`)+polyS(zEnd(-4,-2,11,0.9),`fill="#C8D0D7" ${ES}`));
  g+=part(10,polyS(zCyl(1,-2,0.2,8,9.6),`fill="#C8D0D7" ${ES}`)+polyS(circ(1,10.2,0.75,16).map(p=>[p[0],-2,p[2]]),`fill="#F6F3E8" ${ES}`)+tYp(1,-2,10,S.T+'°',0.55,'#2A3036'));
  // top-up can
  const lc=S.c==='mix'?'#C8362A':'#C9A227';
  g+=part(9,boxS(-8.6,-6.4,4.4,6.6,0,3.2,['#C8D0D7','#A3ADB7','#B9C1C9'])+polyS([[-8.2,6.62,1.2],[-6.8,6.62,1.2],[-6.8,6.62,2.6],[-8.2,6.62,2.6]],`fill="${lc}" ${ES}`)+tYp(-7.5,6.62,1.7,S.c==='mix'?'H100':'G220',0.6,'#1A1A1A')+polyS(zCyl(-7,5.5,0.3,3.2,3.9),`fill="#3A4048" ${ES}`));
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const nar=$('chart').clientWidth<520,W=nar?320:560;$('chart').setAttribute('viewBox',nar?'0 0 320 300':'0 0 560 250');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="${nar?9:10}" fill="currentColor"><text x="10" y="16" font-weight="700">Lab report: conveyor reducer GR-12 (ISO VG 220)</text>`;
  const cols=nar?[10,96,150,196,246]:[10,150,260,350,440],hd=nar?['Test','Limit','Prev','Prev','This']:['Test','Limit','3 back','Last','This sample'];
  hd.forEach((t,i)=>g+=`<text x="${cols[i]}" y="40" opacity=".7">${t}</text>`);
  const rows=[['Visc 40 °C','visc','198–242',v=>v.toFixed(0)],['Water ppm','water','<500',v=>Math.round(v)],['ISO 4406','iso','17/15/12',v=>v.join('/')],['Fe ppm','fe','<75',v=>Math.round(v)],['Si ppm','si','<15',v=>Math.round(v)],['PQ','pq','<50',v=>Math.round(v)],['AN','an','<1.0',v=>v.toFixed(1)]];
  rows.forEach(([l,k,lim,f],i)=>{const y=62+i*(nar?30:24);g+=`<text x="${cols[0]}" y="${y}" font-weight="700">${l}</text><text x="${cols[1]}" y="${y}" opacity=".7">${lim}</text>`;
    const vs=nar?[S.prev[1],S.prev[2],S.rep]:[S.prev[0],S.prev[2],S.rep];vs.forEach((v,j)=>{const x=cols[2+j];if(!v){g+=`<text x="${x}" y="${y}" opacity=".4">—</text>`;return;}const fl=flag(k,v[k]);
      g+=`<rect x="${x-4}" y="${y-13}" width="${nar?50:80}" height="18" rx="3" fill="${['#2F9E5B','#E0A100','#C8362A'][fl]}" opacity="${fl?.22:.1}"/><text x="${x}" y="${y}">${f(v[k])}</text>`;});});
  if(S.rep&&S.repSm!=='valve')g+=`<text x="10" y="${nar?290:242}" fill="#C8362A" font-size="9">Sample taken from ${S.repSm==='drain'?'the drain plug':'the fill port, cold'}: not the usual point.</text>`;
  $('chart').innerHTML=g+'</g>';}
function ui(){$('roSm').textContent=S.rep?{valve:'Valve',drain:'Drain',top:'Top, cold'}[S.repSm]:'—';$('roT').textContent=S.T+' °F';
  const f=S.rep?['visc','water','iso','fe','si','pq','an'].filter(k=>flag(k,S.rep[k])).length:null;$('roF').textContent=f==null?'—':f;$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✘'||S.msg.startsWith('Take')?'warn':'ok';}else if(!S.rep)n.push('Look over the reducer, then take a sample. Where and how you sample changes the numbers.');else n.push('Compare this sample with its limits and its trend, and with what you can see on the machine. Then diagnose.');
  if(S.done)n.push('Press Next reducer.');setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
newOne();
select(6,false);
})();
