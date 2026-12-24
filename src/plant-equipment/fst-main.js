const G=3.6;
//@COMMON
initSvg(null);
CO={L:-62,R:62,top:-40,bot:32,gap:10};
const SZ=[['1/4-20',0.25,0.0318,'in'],['5/16-18',0.3125,0.0524,'in'],['3/8-16',0.375,0.0775,'in'],['1/2-13',0.5,0.1419,'in'],['5/8-11',0.625,0.226,'in'],['3/4-10',0.75,0.334,'in'],['M10 × 1.5',0.394,0.0899,'mm'],['M12 × 1.75',0.472,0.1307,'mm'],['M16 × 2',0.63,0.2433,'mm']];
const PROOF={'2':55000,'5':85000,'8':120000,'8.8':84100,'10.9':120400};
const tq=(s,gr,K)=>Math.round(K*s[1]*0.75*PROOF[gr]*s[2]/12);
const FIT={jic:['JIC 37° flare','a cone-shaped nose that seats inside a flared end, and no O-ring','no'],orfs:['ORFS','a flat face with an O-ring sitting in a groove','no'],npt:['NPT / NPTF','tapered threads with old sealant on them','paste'],orb:['SAE O-ring boss','straight threads with an O-ring at the base, going into a machined port','no']};
const DS=[[-4,'1/4'],[-6,'3/8'],[-8,'1/2'],[-10,'5/8'],[-12,'3/4'],[-16,'1']];
const S={md:'bolt',b:null,h:null,done:false,score:0,n:0,msg:'',ph:0,wr:0};
PARTS=[
{n:1,name:'Hex bolt and head markings',c:'#A3ADB7',a:()=>[-4,0,3.4],does:()=>S.b?`${S.b.s[0]} ${S.b.s[3]==='mm'?'property class '+S.b.g:'Grade '+S.b.g} bolt. The marks on the head tell you the strength.`:'Clamps the joint by stretching like a stiff spring.',fails:'Wrong grade, reused stretched bolts, too little preload so the joint slips and the bolt fatigues.',tip:'Radial lines plus 2 = SAE grade (3 lines = Grade 5). Metric heads are stamped with the class.',spec:()=>S.b?'Proof load '+Math.round(PROOF[S.b.g]/1000)+' ksi.':'—'},
{n:2,name:'Hardened washer',c:'#C8D0D7',a:()=>[-2.6,1.4,2.3],does:'Spreads the load and gives the nut a smooth, hard face to turn on, so torque turns into preload consistently.',fails:'Soft washers cup and let the bolt lose preload.',tip:'Use hardened (through-hardened) washers with Grade 8 and 10.9.',spec:'—'},
{n:3,name:'Bracket and base plate',c:'#6E7F90',a:()=>[-7,3,1],does:'The joint being clamped.',fails:'Paint or rust in the joint relaxes and the bolts lose preload.',tip:'Clean, flat, bare faces clamp best.',spec:'—'},
{n:4,name:'Torque wrench',c:'#3D6A99',a:()=>[-1,-2.4,4.2],does:'Clicks or reads when the set torque is reached.',fails:'Out of calibration; stored set high; used as a breaker bar.',tip:'Pull smoothly on the handle grip; stop at the click. Set it back to the lowest mark after use.',spec:'Calibrate at least yearly; ±4% accuracy.'},
{n:5,name:'Thread pitch gauge',c:'#C9A227',a:()=>[-9,-2.4,0.6],does:'Leaves that match threads per inch or metric pitch.',fails:'Reading a fine thread as coarse: the nut cross-threads.',tip:'Hold it to the light: no light between the teeth means a match.',spec:()=>S.b?S.b.s[0]:'—'},
{n:6,name:'Manifold block and port',c:'#8E99A4',a:()=>[6,-2,3],does:'Machined block with ports for valves and hoses.',fails:'Port threads damaged by forcing a tapered fitting into a straight port.',tip:'Know the port type before you buy the fitting.',spec:'—'},
{n:7,name:()=>S.h?FIT[S.h.t][0]+' fitting':'Fitting',c:'#C9A227',a:()=>[8.6,1,2.6],does:()=>S.h?'Seals on '+({jic:'the 37° metal cone',orfs:'the O-ring in its flat face',npt:'the tapered threads',orb:'the O-ring in the port chamfer'})[S.h.t]+'.':'Joins the hose to the port.',fails:'Wrong type mated (JIC to a 45° SAE flare looks right and leaks).',tip:'Thread gauge and seat angle gauge settle what it is.',spec:()=>S.h?'Dash '+S.h.d[0]:'—'},
{n:8,name:'O-ring',c:'#C8362A',a:()=>[9.4,1,3.4],does:'Elastomer seal in a groove or chamfer.',fails:'Cut on threads during assembly; wrong material for the fluid.',tip:'Lube it with system oil; push it past threads with a cone or tape over the threads.',spec:'Nitrile for mineral oil; Viton for heat and some fluids.'},
{n:9,name:'Hose and layline',c:'#2A3036',a:()=>[12,4,2.2],does:'Reinforced hose. The printed layline gives type, size and rated pressure.',fails:'Twisted, kinked, rubbed through, past its bend radius.',tip:'Keep the layline straight; never feel for leaks with your hand.',spec:()=>S.h?S.h.d[1]+' in ID. SAE 100R2 at this size: '+({4:'5,000',6:'4,000',8:'3,500',10:'2,750',12:'2,250',16:'2,000'})[-S.h.d[0]]+' psi in the SAE table. Some hoses are rated higher: read the layline.':'—'}
];
wireUI();legend();
seg('data-md',v=>{S.md=v;$('cBolt').hidden=v!=='bolt';$('cHose').hidden=v!=='hose';next();});
function next(){S.done=false;S.msg='';S.wr=0;
  if(S.md==='bolt'){const met=Math.random()<0.3,s=met?SZ[6+Math.floor(Math.random()*3)]:SZ[Math.floor(Math.random()*6)],g=met?(Math.random()<0.5?'8.8':'10.9'):['2','5','8','5','8'][Math.floor(Math.random()*5)],oil=Math.random()<0.4;S.b={s,g,oil};
    $('job').innerHTML=`<b>Job:</b> refit the bolts on a motor bracket. Thread gauge says ${s[0]}. The threads ${oil?'are oiled (light machine oil on threads and under the head)':'are clean and dry'}. Read the head, set the grade and the torque. No spec on the drawing: use 75% of proof load.`;$('tq').value='';}
  else{const t=['jic','orfs','npt','orb'][Math.floor(Math.random()*4)],d=DS[Math.floor(Math.random()*DS.length)];S.h={t,d};
    $('job').innerHTML=`<b>Job:</b> a hose end is leaking at the manifold. The old fitting has ${FIT[t][1]}. The hose is ${d[1]} in inside diameter. Pick the replacement fitting, its dash size, and any sealant.`;}
  $('roL1').textContent=S.md==='bolt'?'Size':'Hose ID';$('roL2').textContent=S.md==='bolt'?'Threads':'Dash';coDue=true;select(S.md==='bolt'?1:7,false);}
$('bNew').addEventListener('click',next);
$('bChk').addEventListener('click',()=>{if(S.done)return;let ok,m;
  if(S.md==='bolt'){const v=parseFloat($('tq').value);if(isNaN(v)){S.msg='Enter a torque in lb-ft.';return;}const b=S.b,gr=$('gr').value,K=b.oil?0.15:0.2,want=tq(b.s,b.g,K),dry=tq(b.s,b.g,0.2);const p=[];
    if(gr!==b.g)p.push(`the head says ${b.s[3]==='mm'?b.g:'Grade '+b.g} (${b.s[3]==='mm'?'stamped '+b.g:b.g==='2'?'plain head':b.g==='5'?'3 radial lines':'6 radial lines'}), not ${gr.includes('.')?gr:'Grade '+gr}`);
    if(Math.abs(v-want)>want*0.1)p.push(b.oil&&Math.abs(v-dry)<=dry*0.1?`${v} lb-ft is the dry value; oiled threads need about 25% less (${want} lb-ft) or the bolt over-stretches`:`${v} lb-ft is ${v>want?'too high':'too low'}; ${b.oil?'oiled':'dry'} target is about ${want} lb-ft`);
    ok=!p.length;m=ok?`Right: ${b.s[0]} ${b.s[3]==='mm'?'class '+b.g:'Grade '+b.g}, ${b.oil?'oiled (K ≈ 0.15)':'dry (K ≈ 0.20)'}: about ${want} lb-ft. Tighten in a cross pattern in steps.`:'Not right: '+p.join('; ')+'.';if(ok)S.wr=1;}
  else{const h=S.h,p=[];if($('ft').value!==h.t)p.push(`${FIT[h.t][1].replace(/^a |^tapered|^straight/,x=>x)} means ${FIT[h.t][0]}`);
    if(+$('ds').value!==h.d[0])p.push(`${h.d[1]} in is ${h.d[0]} (sixteenths: ${h.d[1]} = ${-h.d[0]}/16)`);
    const sl=$('sl').value;if(h.t==='npt'&&sl!=='paste')p.push(sl==='tape'?'tape works on NPT, but pipe paste is preferred in hydraulics: tape shreds can jam valves':'NPT seals on its threads and needs sealant');
    if(h.t!=='npt'&&sl!=='no')p.push(`${FIT[h.t][0]} seals on ${h.t==='jic'?'the metal cone':'the O-ring'}, not the threads: sealant there causes leaks and contamination`);
    ok=!p.length;m=ok?`Right: ${FIT[h.t][0]}, dash ${h.d[0]}, ${h.t==='npt'?'pipe paste with the first 2 threads clean':'no sealant'}.${h.t==='orfs'||h.t==='orb'?' Lube the new O-ring with system oil.':''}${h.t==='jic'?' Tighten to the flats-from-wrench-resistance value, not until it stops.':''}`:'Not right: '+p.join('; ')+'.';}
  S.done=true;S.n++;if(ok)S.score++;S.msg=(ok?'✔ ':'✘ ')+m;coDue=true;});
function step(dt){S.ph+=dt;}
function head(x,y,z,r,g){let h=poly(sc(zCyl(x,y,r,z,z+0.45)),`fill="#8E99A4" ${ES}`)+poly(sc(arc(a=>[x+r*Math.cos(a),y+r*Math.sin(a),z+0.45],0,360,6)),`fill="#C8D0D7" ${ES}`);
  if(g==='5'||g==='8'){const n=g==='5'?3:6;for(let i=0;i<n;i++){const a=(i*(360/n)+(n===3?90:0))*D;h+=`<path d="${path3([[x+r*0.25*Math.cos(a),y+r*0.25*Math.sin(a),z+0.46],[x+r*0.75*Math.cos(a),y+r*0.75*Math.sin(a),z+0.46]])}" stroke="#2A3036" stroke-width="1"/>`;}}
  else if(g)h+=`<g>${tXp(x,y,z+0.46,g,3.4,'#2A3036')}</g>`.replace(/transform="matrix\([^,]+,-0.5,0,1/,m=>m);
  return h;}
function draw(){let g='';const gb=S.b?S.b.g:'5';
  g+=part(3,boxS(-12,-2,-3,5,0,0.8,DARK3)+boxS(-8,-2,-3,1,0.8,2.2,['#8E99A4','#5B6670','#6E7F90']));
  const r=S.b?S.b.s[1]*2.2+0.4:1.2,bx=-4,by=-1;
  g+=part(2,poly(sc(zCyl(bx,by,r*1.3,2.2,2.4)),`fill="#C8D0D7" ${ES}`)+poly(sc(zEnd(bx,by,2.4,r*1.3)),`fill="#DDE3E8" ${ES}`));
  g+=part(1,head(bx,by,2.4,r,gb));
  // torque wrench
  const wa=S.wr?20:0;g+=part(4,`<path d="${path3([[bx,by,3.1],[bx+Math.cos((-60+wa)*D)*7,by+Math.sin((-60+wa)*D)*7,3.3]])}" stroke="#3D6A99" stroke-width="3" stroke-linecap="round"/>`+poly(sc(zCyl(bx,by,r*0.8,2.85,3.3)),`fill="#5B6670" ${ES}`));
  // pitch gauge
  g+=part(5,polyS([[-11,-2.8,0.85],[-7,-2.8,0.85],[-7,-2,0.85],[-11,-2,0.85]],`fill="#C9A227" ${ES}`)+Array.from({length:10},(_,i)=>`<path d="${path3([[-10.8+i*0.4,-2.8,0.86],[-10.6+i*0.4,-3.1,0.86]])}" stroke="#B08D1C" stroke-width=".7"/>`).join(''));
  // manifold
  g+=part(6,boxS(2,9,-5,1,0,5,['#C8D0D7','#8E99A4','#A3ADB7'])+poly(sc(xEnd(9.01,-2,3,1.1)),`fill="#2A3036" ${ES}`));
  const t=S.h?S.h.t:'jic',ds=S.h?(-S.h.d[0])/16:0.5,hr=0.5+ds*0.7;let ft='';
  ft+=poly(sc(xCyl(9,10.2,-2,3,hr*1.15)),`fill="#C9A227" ${ES}`);if(t==='npt')ft+=poly(sc(xCyl(8.6,9,-2,3,hr*1.0)),`fill="#B08D1C" ${ES}`);
  ft+=poly(sc(xCyl(10.2,11,-2,3,hr*1.3)).length?sc(hull(arc(a=>[10.2,-2+hr*1.3*Math.cos(a),3+hr*1.3*Math.sin(a)],0,360,6).concat(arc(a=>[11,-2+hr*1.3*Math.cos(a),3+hr*1.3*Math.sin(a)],0,360,6)))):[],`fill="#DCC06A" ${ES}`);
  if(t==='jic')ft+=poly(sc(hull(xEnd(11,-2,3,hr*0.9).concat(xEnd(11.6,-2,3,hr*0.5)))),`fill="#C9A227" ${ES}`);
  g+=part(7,ft);
  g+=part(8,t==='orfs'||t==='orb'?poly(sc(xEnd(t==='orb'?9.05:10.21,-2,3,hr*1.2)),`fill="none" stroke="#C8362A" stroke-width="1.6"`):'');
  // hose
  g+=part(9,pipe([[11,-2,3],[13,-2,3],[14,1,1.6],[13,5,0.8]],'#2A3036',3.4+ds*2)+`<path d="${path3([[11.4,-2,3+hr*0.9],[13,-2,3+hr*0.9]])}" stroke="#F2C230" stroke-width=".5"/>`);
  $('dyn').innerHTML=g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 330':'0 0 560 210');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;
  if(S.md==='bolt'&&S.b){const b=S.b,met=b.s[3]==='mm',hx=nar?160:480,hy=nar?240:60;
    g+=`<text x="10" y="16" font-weight="700">Torque, lb-ft, DRY (K = 0.20), 75% of proof</text>`;
    const cols=met?['8.8','10.9']:['2','5','8'],rows=met?SZ.slice(6):SZ.slice(0,6);
    cols.forEach((c,i)=>g+=`<text x="${100+i*60}" y="34" opacity=".7">${met?c:'Gr '+c}</text>`);
    rows.forEach((s,j)=>{const y=52+j*17,on=s===b.s;g+=(on?`<rect x="6" y="${y-12}" width="${100+cols.length*60}" height="16" rx="3" fill="#2F9E5B" opacity=".2"/>`:'')+`<text x="10" y="${y}">${s[0]}</text>`;cols.forEach((c,i)=>g+=`<text x="${100+i*60}" y="${y}">${tq(s,c,0.2)}</text>`);});
    g+=`<text x="10" y="${52+rows.length*17+6}" opacity=".75">Oiled threads (K ≈ 0.15): multiply by 0.75.</text>`;
    g+=`<text x="${hx-40}" y="${hy-28}" font-weight="700">This head</text><polygon points="${[0,1,2,3,4,5].map(i=>{const a=(i*60+30)*D;return (hx+30*Math.cos(a)).toFixed(1)+','+(hy+30*Math.sin(a)).toFixed(1);}).join(' ')}" fill="#C8D0D7" stroke="#2a2f35"/>`;
    if(b.g==='5'||b.g==='8'){const n=b.g==='5'?3:6;for(let i=0;i<n;i++){const a=(i*360/n-90)*D;g+=`<line x1="${hx+7*Math.cos(a)}" y1="${hy+7*Math.sin(a)}" x2="${hx+22*Math.cos(a)}" y2="${hy+22*Math.sin(a)}" stroke="#2A3036" stroke-width="2.4"/>`;}}
    else if(met)g+=`<text x="${hx}" y="${hy+5}" text-anchor="middle" font-size="14" font-weight="700" fill="#2A3036">${b.g}</text>`;
    if(nar)g=g;}
  else if(S.h){g+=`<text x="10" y="16" font-weight="700">How each fitting seals</text>`;
    const K=[['jic','JIC 37° flare','Metal cone on a 37° flare','no sealant'],['orfs','ORFS','O-ring in a flat face','no sealant'],['orb','SAE O-ring boss','O-ring in the port chamfer','no sealant'],['npt','NPT / NPTF','Tapered threads wedge','pipe paste']];
    K.forEach((k,i)=>{const y=40+i*(nar?44:30),x=10;g+=`<text x="${x}" y="${y}" font-weight="700">${k[1]}</text><text x="${nar?x:150}" y="${y+(nar?13:0)}">${k[2]}</text><text x="${nar?x:360}" y="${y+(nar?26:0)}" opacity=".8">${k[3]}</text>`;});
    g+=`<text x="10" y="${nar?225:170}" font-weight="700">Dash size = sixteenths of an inch</text><text x="10" y="${nar?242:187}">${DS.map(d=>d[0]+' = '+d[1]+' in').join('  ')}</text>`;
    if(nar)g=g.replace(/(-12 = 3\/4 in)/,'$1');}
  $('chart').innerHTML=g+'</g>';}
function ui(){if(S.md==='bolt'&&S.b){$('ro1').textContent=S.b.s[0].split(/[- ]/)[0];$('ro2').textContent=S.b.oil?'Oiled':'Dry';}else if(S.h){$('ro1').textContent=S.h.d[1]+' in';$('ro2').textContent=S.done?String(S.h.d[0]):'?';}
  $('ro3').textContent=S.done?(S.msg[0]==='✔'?'Right':'Wrong'):'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✔'?'ok':'warn';}else n.push(S.md==='bolt'?'Read the head marking, pick the grade, and enter the torque.':'Identify the fitting, its dash size and the sealant.');setStatus(n,cls);}
next();
startLoop(step,draw,chart,ui,1);
})();
