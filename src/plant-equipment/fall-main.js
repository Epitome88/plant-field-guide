const G=2.55;
//@COMMON
initSvg(null);
CO={L:-64,R:66,top:-74,bot:30,gap:10.5};
const S={md:'lad',H:16,load:250,C:12,chk:null,score:0,n:0,msg:'',ph:0};
const val=id=>+$(id).value;
const LX=-9,WY=-1;
function ladGeom(){const b=val('bd'),H=S.H,Lw=Math.hypot(H,b),nom=val('ll'),reach=nom-3,ext=Math.min(reach,Math.max(Lw+3,nom/2+1.5)),u=[0,-b/Lw,H/Lw];return {b,H,Lw,reach,ext,u,above:ext-Lw,ang:Math.atan2(H,b)/D,ratio:Lw/b};}
function fallCalc(){const A=val('an'),srl=$('cn').value==='srl';
  if(srl){if(A<5)return {A,srl,bad:'An SRL anchored below the D-ring isn\'t rated for that unless it\'s a leading-edge type: the line drags over the edge and locks late.',ff:5-A,need:null};
    return {A,srl,ff:0,dec:3.5,str:1,dr:5,sf:2,need:6.5};}
  const ff=6+5-A,need=6+3.5+1+5+2-A;return {A,srl,ff,dec:3.5,str:1,dr:5,sf:2,need,bad:ff>6?`Free fall would be ${ff} ft: over the 6 ft limit. A shock pack rated for 6 ft can tear out or let the arrest force go over 1,800 lb.`:null};}
PARTS=[
{n:1,name:'Extension ladder',c:'#E2C25A',a:()=>{const g=ladGeom(),t=Math.min(g.reach,g.Lw)*0.55;return [LX-0.75,WY+g.b+g.u[1]*t,g.u[2]*t];},does:'Two sections that slide and lock with rung locks. Fiberglass rails don\'t conduct.',fails:'Bent rails, cracked fiberglass, missing feet, worn rung locks.',tip:'Inspect before each use and tag out a damaged ladder.',spec:()=>$('ll').value+' ft nominal, reaches about '+(val('ll')-3)+' ft.'},
{n:2,name:'Feet and base',c:'#5B6670',a:()=>[LX-1.5,WY+val('bd'),0.2],does:'Swivel shoes with rubber pads, or spurs for soft ground.',fails:'Feet kick out on a slick floor when set too shallow.',tip:'Have someone foot the ladder until the top is tied.',spec:()=>val('bd')+' ft out.'},
{n:3,name:'Top and tie-off',c:'#3D6A99',a:()=>[LX-0.75,WY,S.H+0.6],does:'The ladder extends 3 ft past the roof edge so you have something to hold stepping off; a strap ties it to the structure.',fails:'Too short: you climb onto the top rungs. Untied: it slides sideways.',tip:'Tie off the top before working from it.',spec:'3 ft above the landing.'},
{n:4,name:'Duty rating label',c:'#C8362A',a:()=>[LX-1.6,WY+val('bd')*0.75,S.H*0.22],does:'Shows the type and the most the ladder may carry: you, clothes, tools and materials.',fails:'A 200 lb ladder under a 260 lb worker with a toolbag.',tip:'Weigh yourself with your gear once; remember the number.',spec:()=>$('dr').selectedOptions[0].text+'.'},
{n:5,name:'Overhead beam anchor',c:'#3D6A99',a:()=>[7,2,S.C+7],does:'Beam clamp on structural steel, rated as an anchorage connector.',fails:'Clamped on a beam that wasn\'t checked; on pipe, conduit or handrail.',tip:'Overhead and directly above the work keeps free fall short and stops swing.',spec:'5,000 lb per person, or designed by a qualified person (safety factor 2).'},
{n:6,name:()=>$('cn').value==='srl'?'Self-retracting lifeline':'Shock-absorbing lanyard',c:'#C8362A',a:()=>{const A=val('an');return [7.4,A===7?3:A===5?-1:5.4,S.C+(A===0?2.4:5.6)];},does:()=>$('cn').value==='srl'?'A spring drum that pays out and reels in, and locks within inches when you fall, like a seat belt.':'6 ft of webbing with a tear-out pack that limits arrest force to 900 lb average while it opens up to 3.5 ft.',fails:()=>$('cn').value==='srl'?'Anchored below the D-ring or run over a sharp edge (unless leading-edge rated).':'Too long for the clearance below; deployed pack not taken out of service.',tip:'Inspect before each use: webbing cuts, burns, deployed indicators, gate action.',spec:()=>$('cn').value==='srl'?'Class 1: arrest distance up to 42 in (older Class A: 24 in). Use the maker\'s chart.':'6 ft; deceleration ≤ 3.5 ft; free fall ≤ 6 ft.'},
{n:7,name:'Harness D-ring',c:'#F2C230',a:()=>[7,4.4,S.C+5],does:'Dorsal D-ring between the shoulder blades. The fall load goes through the leg and chest straps.',fails:'Loose leg straps; D-ring too low on the back.',tip:'Chest strap mid-chest; flat hand under the leg straps.',spec:'About 5 ft above the feet.'},
{n:8,name:'Guardrail',c:'#2F9E5B',a:()=>[11.8,2,S.C+3.4],does:'Passive protection: top rail, midrail and toeboard on open sides.',fails:'Missing on the side you\'re working, or removed to land material and not put back.',tip:'Where the guardrail is open, tie off.',spec:'Top rail 42 in ±3; midrail at about 21 in; 200 lb load; toeboard 3½ in.'},
{n:9,name:'Platform deck and open edge',c:'#A3ADB7',a:()=>[3,6,S.C],does:()=>`Work surface ${S.C} ft above the floor, open on the front edge.`,fails:'Holes and open edges without covers or rails.',tip:'Covers over holes must take twice the load and be marked HOLE or COVER.',spec:()=>S.C+' ft to the level below.'},
{n:10,name:'Level below',c:'#7E8893',a:()=>[9,8,0],does:'Whatever you\'d hit: floor, equipment, a lower platform.',fails:'Clearance worked out to the floor, with a tank or handrail in the way.',tip:'Measure to the highest obstruction under the edge.',spec:()=>S.C+' ft below the deck.'}
];
wireUI();legend();
const bind=(id,u)=>{const e=$(id),f=()=>{if($(id+'v'))$(id+'v').textContent=e.value+' '+u;S.chk=null;S.msg='';coDue=true;showDetail();};e.addEventListener('input',f);e.addEventListener('change',f);f();};
bind('bd','ft');['ll','dr','an','cn'].forEach(i=>bind(i,''));
seg('data-md',v=>{S.md=v;$('cLad').hidden=v!=='lad';$('cFall').hidden=v!=='fall';newJob();});
function newJob(){S.chk=null;S.msg='';if(S.md==='lad'){S.H=[12,14,16,18,20,24][Math.floor(Math.random()*6)];const w=170+Math.round(Math.random()*9)*10,t=20+Math.round(Math.random()*4)*10;S.load=w+t;S.w=w;S.t=t;
  $('job').innerHTML=`<b>Job:</b> get onto a roof ${S.H} ft up. You weigh ${w} lb with your clothes and boots, and you're carrying ${t} lb of tools.`;}
  else{S.C=[8,10,12,16,20][Math.floor(Math.random()*5)];$('job').innerHTML=`<b>Job:</b> work at the open edge of a platform ${S.C} ft above the floor. Rig fall arrest that will stop you before you hit it.`;}
  $('roL1').textContent=S.md==='lad'?'Angle':'Free fall';$('roL2').textContent=S.md==='lad'?'Above landing':'Clearance needed';coDue=true;select(S.md==='lad'?1:6,false);}
$('bNew').addEventListener('click',newJob);
$('bChk').addEventListener('click',()=>{S.n++;let ok,m;
  if(S.md==='lad'){const g=ladGeom(),p=[];if(g.ratio<3.75)p.push(`too shallow: ${g.b} ft out is ${g.ratio.toFixed(1)} to 1, the feet can kick out (want about ${(g.Lw/4).toFixed(1)} ft for 4 to 1)`);
    if(g.ratio>4.35)p.push(`too steep: ${g.b} ft out is ${g.ratio.toFixed(1)} to 1, it can tip back as you climb (want about ${(g.Lw/4).toFixed(1)} ft)`);
    if(g.above<2.9)p.push(g.above<0?`the ${$('ll').value} ft ladder doesn't reach the roof edge (it reaches ${g.reach} ft along the rails, you need ${g.Lw.toFixed(1)} ft plus 3)`:`only ${g.above.toFixed(1)} ft above the landing; you need 3 ft, so go up a size`);
    if(val('dr')<S.load)p.push(`a ${$('dr').value} lb rating is under your ${S.load} lb with tools; you need ${S.load>300?'Type IAA (375 lb)':S.load>250?'Type IA (300 lb)':S.load>225?'Type I (250 lb)':'Type II (225 lb)'}`);
    ok=!p.length;m=ok?`Good setup: ${g.ratio.toFixed(1)} to 1 (${g.ang.toFixed(0)}°), ${g.above.toFixed(1)} ft above the roof edge, rated ${$('dr').value} lb for your ${S.load} lb. Tie the top off before you work.`+(g.above>6?' (A shorter ladder would do and is easier to carry.)':''):'Not safe: '+p.join('; ')+'.';}
  else{const f=fallCalc();if(f.bad){ok=false;m='Not safe: '+f.bad;}else if(f.need>S.C){ok=false;m=`Not safe: this system needs about ${f.need.toFixed(1)} ft below the deck and you have ${S.C} ft. You'd hit the floor before it stops you. ${f.srl?'':'Try an SRL on the overhead anchor.'}`;}
    else{ok=true;m=`Works: about ${f.need.toFixed(1)} ft needed and ${S.C} ft available, free fall ${f.ff} ft.${!f.srl&&f.A===5?' An overhead anchor would shorten the fall and stop swing.':''}${f.srl?' Remember the rescue plan.':''}`;}}
  if(ok)S.score++;S.chk={ok};S.msg=(ok?'✔ ':'✘ ')+m;coDue=true;});
function step(dt){S.ph+=dt;}
function draw(){let g='';const H=S.H,C=S.C;
  // floor
  g+=part(10,polyS([[-16,-3,0],[14,-3,0],[14,10,0],[-16,10,0]],`fill="#C9CED4" opacity=".55" ${ES}`)+boxS(7,10,7,9.5,0,1.6,DARK3));
  // wall
  g+=polyS([[-14,WY,0],[-3,WY,0],[-3,WY,H],[-14,WY,H]],`fill="#D9C7A8" ${ES}`)+boxS(-14,-3,WY-4,WY,H,H+0.5,['#8E99A4','#5B6670','#6E7F90']);
  // ladder
  const L=ladGeom(),len=Math.min(L.reach,Math.max(L.Lw+3,0)),bx=WY+L.b;let ld='';
  const pt=(x,t)=>[x,bx+L.u[1]*t,L.u[2]*t];
  ld+=`<path d="${path3([pt(LX-1.5,0),pt(LX-1.5,L.ext)])}" stroke="#B08D1C" stroke-width="2.4"/><path d="${path3([pt(LX,0),pt(LX,L.ext)])}" stroke="#B08D1C" stroke-width="2.4"/>`;
  for(let t=1;t<L.ext;t+=1)ld+=`<path d="${path3([pt(LX-1.5,t),pt(LX,t)])}" stroke="#E2C25A" stroke-width="1"/>`;
  g+=part(1,ld)+part(2,boxS(LX-1.9,LX-1.1,bx-0.4,bx+0.4,0,0.3,DARK3)+boxS(LX-0.4,LX+0.4,bx-0.4,bx+0.4,0,0.3,DARK3));
  g+=part(3,L.above>0?`<path d="${path3([[LX-1.8,WY,H+0.2],[LX-1.5,WY+0.2,H+0.3],[LX,WY+0.2,H+0.3],[LX+0.3,WY,H+0.2]])}" stroke="#3D6A99" stroke-width="1.4" fill="none"/>`:'');
  {const t0=L.Lw*0.2,q=pt(LX-1.5,t0);g+=part(4,boxS(q[0]-0.5,q[0]-0.05,q[1]-0.25,q[1]+0.25,q[2]-0.7,q[2]+0.7,['#E87A62','#B4235A','#C8362A']));}
  // platform
  let pf='';for(const [x,y] of [[2,-2],[12,-2],[2,6],[12,6]])pf+=boxS(x-0.3,x+0.3,y-0.3,y+0.3,0,C,DARK3);g+=pf;
  g+=part(9,boxS(2,12,-2,6,C-0.5,C,['#A3ADB7','#7E8893','#8E99A4'])+`<path d="${path3([[2,6,C+0.02],[12,6,C+0.02]])}" stroke="#F2C230" stroke-width="1.6" stroke-dasharray="3 2"/>`);
  let gr='';for(const [a,b] of [[[2,-2],[12,-2]],[[12,-2],[12,6]]]){for(const z of [3.5,1.75])gr+=`<path d="${path3([[a[0],a[1],C+z],[b[0],b[1],C+z]])}" stroke="#24804A" stroke-width="1.3"/>`;}
  for(const [x,y] of [[2,-2],[7,-2],[12,-2],[12,2],[12,6]])gr+=`<path d="${path3([[x,y,C],[x,y,C+3.5]])}" stroke="#24804A" stroke-width="1.3"/>`;g+=part(8,gr);
  // beam and anchor
  g+=boxS(1,13,1.6,2.4,C+7,C+7.8,BLUE3)+boxS(12.4,13,1.7,2.3,C,C+7,BLUE3);
  const A=val('an');let an='';
  if(A===7)an=boxS(6.6,7.4,1.5,2.5,C+6.6,C+7,['#6E9BC9','#3D6A99','#4E7DB0']);else if(A===5)an=boxS(6.4,7.6,-2.3,-1.7,C+4.6,C+5.2,['#6E9BC9','#3D6A99','#4E7DB0']);else an=boxS(6.6,7.4,5.4,5.9,C,C+0.4,['#6E9BC9','#3D6A99','#4E7DB0']);
  g+=part(5,an);
  // worker (simple figure) and connector
  const wx=7,wy=4.4;let wk=poly(sc(zCyl(wx,wy+0.3,0.75,C,C+5.2)),`fill="#8E99A4" ${ES}`)+poly(sc(zCyl(wx,wy+0.3,0.5,C+5.2,C+6.1)),`fill="#C8D0D7" ${ES}`);
  g+=`<g opacity=".9">${wk}</g>`;g+=part(7,poly(sc(zEnd(wx,wy-0.45,C+5,0.3)),`fill="#F2C230" ${ES}`));
  const srl=$('cn').value==='srl',ap=A===7?[7,2,C+6.6]:A===5?[7,-1.7,C+4.9]:[7,5.6,C+0.4],dr=[wx,wy-0.45,C+5];let cn='';
  if(srl&&A>=5)cn+=boxS(6.7,7.3,1.7,2.3,C+5.8,C+6.6,['#E87A62','#B4235A','#C8566F'])+`<path d="${path3([[7,2,C+5.8],dr])}" stroke="#C8362A" stroke-width=".9"/>`;
  else if(srl)cn+=boxS(6.7,7.3,5,5.6,C+0.4,C+1.2,['#E87A62','#B4235A','#C8566F'])+`<path d="${path3([[7,5.3,C+1.2],dr])}" stroke="#C8362A" stroke-width=".9"/>`;
  else{const m=[(ap[0]+dr[0])/2,(ap[1]+dr[1])/2,Math.min(ap[2],dr[2])-(A===0?1.2:0.6)];cn+=`<path d="${path3([ap,m,dr])}" stroke="#C8362A" stroke-width="1.5" fill="none"/>`+boxS(m[0]-0.25,m[0]+0.25,m[1]-0.2,m[1]+0.2,m[2]-0.2,m[2]+0.5,['#E87A62','#B4235A','#C8566F']);}
  g+=part(6,cn);
  $('dyn').innerHTML=g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 300':'0 0 560 210');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;
  if(S.md==='lad'){const L=ladGeom(),k=Math.min(150/(S.H+4),9),x0=nar?60:80,y0=nar?250:190;const tx=x0+L.b*k,ty=y0-S.H*k;
    g+=`<text x="10" y="16" font-weight="700">Side view</text><line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0-S.H*k-8}" stroke="currentColor" stroke-width="3" opacity=".5"/><line x1="10" y1="${y0}" x2="${nar?300:300}" y2="${y0}" stroke="currentColor" opacity=".4"/>`;
    const ex=x0+(L.b-L.b*(L.ext/L.Lw))*k,ey=y0-S.H*(L.ext/L.Lw)*k;
    g+=`<line x1="${tx}" y1="${y0}" x2="${ex<x0?ex:ex}" y2="${ey}" stroke="#C9A227" stroke-width="3"/>`;
    g+=`<text x="${(x0+tx)/2}" y="${y0+14}" text-anchor="middle">${L.b} ft</text><text x="${x0-6}" y="${y0-S.H*k/2}" text-anchor="end">${S.H} ft</text><text x="${tx+6}" y="${y0-6}">${L.ang.toFixed(0)}°</text>`;
    const rx=nar?10:330,ry=nar?20:40;[['Working length',L.Lw.toFixed(1)+' ft'],['Ratio',L.ratio.toFixed(1)+' to 1 (want 4)'],['Ladder reaches',L.reach+' ft'],['Above the roof',L.above.toFixed(1)+' ft (want 3+)'],['Your load',S.load+' lb'],['Ladder rating',$('dr').value+' lb']].forEach(([a,b],i)=>{if(nar&&i<0)return;g+=`<text x="${nar?150:rx}" y="${(nar?40:ry)+i*(nar?26:18)}" font-weight="700">${a}</text><text x="${nar?150:rx+120}" y="${(nar?40:ry)+i*(nar?26:18)+(nar?11:0)}">${b}</text>`;});}
  else{const f=fallCalc(),k=nar?9:7.5,x0=nar?40:60,top=30,deck=top+(7)*k;
    g+=`<text x="10" y="16" font-weight="700">Clearance below the anchor</text>`;
    g+=`<line x1="${x0-20}" y1="${deck}" x2="${x0+120}" y2="${deck}" stroke="currentColor" stroke-width="2"/><text x="${x0+124}" y="${deck+3}">deck</text>`;
    const fl=deck+S.C*k;g+=`<rect x="${x0-20}" y="${fl}" width="140" height="5" fill="#7E8893"/><text x="${x0+124}" y="${fl+5}">floor (${S.C} ft)</text>`;
    const ay=deck-f.A*k;g+=`<rect x="${x0-6}" y="${ay-4}" width="12" height="4" fill="#3D6A99"/><text x="${x0+12}" y="${ay}">anchor +${f.A} ft</text>`;
    if(!f.bad||f.need){const segs=f.srl?[['SRL arrest',f.dec,'#C8566F'],['Stretch',f.str,'#E2C25A'],['D-ring to feet',f.dr,'#8E99A4'],['Safety',f.sf,'#2F9E5B']]:[['Lanyard (free fall '+f.ff+')',6,'#C8362A'],['Shock pack',f.dec,'#E87A62'],['Stretch',f.str,'#E2C25A'],['D-ring to feet',f.dr,'#8E99A4'],['Safety',f.sf,'#2F9E5B']];
      let y=f.srl?deck-5*k:ay;segs.forEach(([l,v,c])=>{g+=`<rect x="${x0-6}" y="${y}" width="12" height="${v*k}" fill="${c}"/><text x="${nar?x0+12:x0+150}" y="${y+v*k/2+3}">${l}: ${v} ft</text>`;y+=v*k;});
      const need=f.need;g+=`<line x1="${x0-24}" y1="${deck+need*k}" x2="${x0+18}" y2="${deck+need*k}" stroke="${need>S.C?'#C8362A':'#2F9E5B'}" stroke-width="2" stroke-dasharray="4 2"/>`;
      g+=`<text x="${nar?10:340}" y="${nar?290:190}" font-weight="700" fill="${need>S.C?'#C8362A':'#2F9E5B'}">Need ${need.toFixed(1)} ft below the deck; have ${S.C} ft</text>`;}
    if(f.bad)g+=`<text x="${nar?10:340}" y="${nar?275:175}" font-weight="700" fill="#C8362A">${f.srl?'SRL below the D-ring':'Free fall over 6 ft'}</text>`;}
  $('chart').innerHTML=g+'</g>';}
function ui(){if(S.md==='lad'){const L=ladGeom();$('ro1').textContent=L.ang.toFixed(0)+'° ('+L.ratio.toFixed(1)+':1)';$('ro2').textContent=L.above.toFixed(1)+' ft';}
  else{const f=fallCalc();$('ro1').textContent=f.ff+' ft';$('ro2').textContent=f.need==null?'—':f.need.toFixed(1)+' / '+S.C+' ft';}
  $('ro3').textContent=S.chk?(S.chk.ok?'Safe':'Not safe'):'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✘'?'warn':'ok';}else n.push(S.md==='lad'?'Set the feet, pick the ladder and its rating, then check it.':'Pick an anchor and a connector, then check the fall clearance.');setStatus(n,cls);}
newJob();
startLoop(step,draw,chart,ui,1);
})();
