const G=3.1;
//@COMMON
initSvg(null);
CO={L:-54,R:54,top:-76,bot:24,gap:10.5};
const MAT=[['Aluminum 6061',250,'#C8D0D7'],['Brass 360',200,'#DCC06A'],['Mild steel 1018',90,'#8E99A4'],['Cast iron',70,'#5B6670'],['Tool steel (annealed)',50,'#7E8893'],['Stainless 304',40,'#B9C1C9']];
const DR=[[0.125,'1/8'],[0.25,'1/4'],[0.375,'3/8'],[0.5,'1/2'],[0.625,'5/8'],[0.75,'3/4'],[1,'1']];
const RPM=[210,300,450,620,850,1250,1650,2400,3300];
const TAPS=[['#10-24','#25 (0.1495)'],['1/4-20','#7 (0.201)'],['1/4-28','#3 (0.213)'],['5/16-18','F (0.257)'],['3/8-16','5/16 (0.3125)'],['3/8-24','Q (0.332)'],['7/16-14','U (0.368)'],['1/2-13','27/64 (0.422)'],['5/8-11','17/32 (0.531)'],['3/4-10','21/32 (0.656)'],['M6 × 1','5.0 mm'],['M8 × 1.25','6.8 mm'],['M10 × 1.5','8.5 mm'],['M12 × 1.75','10.2 mm']];
const DRILLS=['#36 (0.1065)','#29 (0.136)','#25 (0.1495)','#7 (0.201)','#3 (0.213)','1/4 (0.250)','F (0.257)','17/64 (0.266)','5/16 (0.3125)','21/64 (0.328)','Q (0.332)','11/32 (0.344)','U (0.368)','3/8 (0.375)','25/64 (0.391)','27/64 (0.422)','7/16 (0.438)','1/2 (0.500)','17/32 (0.531)','9/16 (0.563)','5/8 (0.625)','21/32 (0.656)','11/16 (0.688)','5.0 mm','5.5 mm','6.8 mm','7.0 mm','8.0 mm','8.5 mm','9.0 mm','10.2 mm','10.5 mm'];
const S={md:'spd',m:null,d:null,t:null,done:false,res:null,score:0,n:0,msg:'',ph:0,dz:0,run:false};
$('rpm').innerHTML=RPM.map(r=>`<option value="${r}">${r} rpm</option>`).join('');$('rpm').value='850';
$('td').innerHTML=DRILLS.map(d=>`<option>${d}</option>`).join('');
const dia=x=>x.includes('mm')?parseFloat(x)/25.4:parseFloat(x.match(/\(([\d.]+)\)/)[1]);
const calc=()=>S.m[1]*3.82/S.d[0];
function best(){const c=calc();const ok=RPM.filter(r=>r<=c*1.02);return ok.length?ok[ok.length-1]:RPM[0];}
PARTS=[
{n:1,name:'Base and column',c:'#2F9E5B',a:()=>[-1,-3,8],does:'Heavy cast base, bolted down, with the round column carrying the table and head.',fails:'Not bolted down: it tips when you swing the table with a heavy vise.',tip:'Bolt it to the floor.',spec:'—'},
{n:2,name:'Head, pulleys and belt',c:'#24804A',a:()=>[0,-1,17.4],does:'Step pulleys on the motor and spindle; moving the belt changes the spindle speed.',fails:'Belt left loose: it slips and the drill stalls in the cut.',tip:'Lock out the machine before opening the guard to move the belt.',spec:()=>$('rpm').value+' rpm selected.'},
{n:3,name:'Belt guard',c:'#C8362A',a:()=>[0,-3.4,18.8],does:'Covers the belt and pulleys.',fails:'Run open: fingers and sleeves in the pinch point.',tip:'Never run it with the guard open.',spec:'—'},
{n:4,name:'Quill and feed handles',c:'#5B6670',a:()=>[3,1.8,13.4],does:'Turning the handles feeds the quill and spindle down; a depth stop limits travel.',fails:'Forcing the feed on breakthrough: the drill grabs.',tip:'Ease off as the point breaks through.',spec:'Quill travel 4 in.'},
{n:5,name:'Chuck and drill bit',c:'#A3ADB7',a:()=>[0.3,2.9,10.4-S.dz],does:()=>S.d?`${S.d[1]} in HSS twist drill, 118° point.`:'Holds the drill.',fails:'Dull or wrongly ground drill cuts oversize and squeals.',tip:'Take the chuck key out every time.',spec:()=>S.d?'Ø '+S.d[1]+' in':'—'},
{n:6,name:'Drill press vise',c:'#3D6A99',a:()=>[3,4,6.6],does:'Holds the work square and keeps it from spinning.',fails:'Work held by hand spins when the drill grabs.',tip:'Clamp the vise to the table for big drills.',spec:'—'},
{n:7,name:'Workpiece',c:()=>S.m?S.m[2]:'#8E99A4',a:()=>[0,3,7.4],does:()=>S.m?S.m[0]+'.':'The part.',fails:()=>S.m&&S.m[0].startsWith('Stain')?'Work-hardens if the drill rubs instead of cutting.':'Burr on the exit side.',tip:'Center punch, then pilot for big holes.',spec:()=>S.m?S.m[1]+' SFM (HSS).':'—'},
{n:8,name:'Chips',c:()=>S.res?S.res.c:'#C9A227',a:()=>[1.4,3.6,7.6],does:'The best gauge of the cut: shape and color.',fails:'Blue or black: too fast or too little coolant. Powder: too slow a feed, dull drill.',tip:'In steel, straw-colored or silver curls are right.',spec:()=>S.res?S.res.chip:'—'},
{n:9,name:'Table',c:'#24804A',a:()=>[-2,5,5.4],does:'Adjusts up and down the column; has slots for clamping.',fails:'Drilling into the table: line it up over the center hole or use a sacrificial block.',tip:'Lock the table before drilling.',spec:'—'}
];
wireUI();legend();
seg('data-md',v=>{S.md=v;$('cSpd').hidden=v!=='spd';$('cTap').hidden=v!=='tap';next();});
$('rpm').addEventListener('change',()=>{coDue=true;showDetail();});
function next(){S.done=false;S.res=null;S.msg='';S.dz=0;S.run=false;
  if(S.md==='spd'){S.m=MAT[Math.floor(Math.random()*MAT.length)];S.d=DR[Math.floor(Math.random()*DR.length)];$('job').innerHTML=`<b>Job:</b> drill a ${S.d[1]} in hole through ${S.m[0]} with an HSS drill. Set the belt.`;}
  else{S.t=TAPS[Math.floor(Math.random()*TAPS.length)];S.m=MAT[2];S.d=[0.4,'tap drill'];$('job').innerHTML=`<b>Job:</b> tap a ${S.t[0]} thread in a mild steel bracket. Pick the tap drill.`;}
  coDue=true;select(S.md==='spd'?2:5,false);}
$('bNew').addEventListener('click',next);
$('bGo').addEventListener('click',()=>{if(S.done||S.run)return;S.n++;let ok;
  if(S.md==='spd'){const r=+$('rpm').value,c=calc(),b=best(),q=r/c;ok=r===b||(q>=0.65&&q<=1.15);
    const st=S.m[0].startsWith('Stain');S.res=q>1.3&&r!==b?{k:'fast',c:'#3D6A99',chip:st?'Short, dark, smoking; drill squeals':'Blue-black chips, smoke'}:q<0.5&&r!==b?{k:'slow',c:'#8E99A4',chip:st?'Dust and flakes: the drill is rubbing':'Small broken chips; slow going'}:{k:'ok',c:S.m[0].includes('steel')||st?'#C9A227':'#C8D0D7',chip:S.m[0].startsWith('Cast')?'Dry, broken granular chips (normal for cast iron)':'Even curls, straw or bright'};
    S.msg=(ok?'✔ ':'✘ ')+`${S.m[1]} SFM × 3.82 ÷ ${S.d[0]} in = ${Math.round(c)} rpm, so the ${b} rpm step${c<RPM[0]?' (the slowest; feed steadily)':c>RPM[RPM.length-1]?' (the fastest you have)':''}. `+(S.res.k==='fast'?`${r} rpm is ${q.toFixed(1)}× too fast: the corners of the drill burn and it goes dull in seconds.`:S.res.k==='slow'?`${r} rpm is far too slow: it rubs${S.m[0].startsWith('Stain')?' and the stainless work-hardens':''} and takes forever.`:ok?'Chips look right.':`${r} rpm is close but off the best step.`);}
  else{const v=$('td').value;ok=v===S.t[1];S.res={k:ok?'ok':'bad',c:'#C9A227',chip:'—'};
    const dmm=S.t[0].startsWith('M')?S.t[0]:null;S.msg=(ok?'✔ ':'✘ ')+`${S.t[0]} takes ${S.t[1]}`+(dmm?` (${dmm.split(' × ').map(x=>x.replace('M','')).join(' − ')} mm)`:'')+(ok?'. ':`, not ${v}. `)+(ok?'Use tapping fluid and break the chip every half turn.':(dia(v)<dia(S.t[1])?'Smaller leaves too much metal: the tap binds and snaps.':'Larger leaves shallow threads that strip.'));}
  if(ok)S.score++;S.done=true;S.run=true;S.dz=0;coDue=true;});
function step(dt){S.ph+=dt;if(S.run){S.dz=Math.min(1.6,S.dz+dt*(RM?10:0.9));if(S.dz>=1.6)S.run=false;coDue=true;}}
function draw(){let g='';
  g+=part(1,boxS(-4,4,-5,5,0,1,GREEN3)+poly(sc(zCyl(0,-3.2,0.8,1,17)),`fill="#2F9E5B" ${ES}`));
  g+=part(9,poly(sc(zCyl(0,3,3.2,5.2,5.8)),`fill="#24804A" ${ES}`)+poly(sc(zEnd(0,3,5.8,3.2)),`fill="#5FBF85" ${ES}`)+boxS(-0.6,0.6,-3,0.4,5.2,5.8,GREEN3));
  g+=part(6,boxS(-2.2,2.2,1.6,4.6,5.8,6.6,BLUE3)+boxS(-2.2,2.2,1.6,2.1,6.6,8,BLUE3)+boxS(-2.2,2.2,4.1,4.6,6.6,8,BLUE3));
  const mc=S.m?S.m[2]:'#8E99A4';g+=part(7,boxS(-1.6,1.6,2.1,4.1,6.6,7.6,[lerpC(mc,'#ffffff',0.25),lerpC(mc,'#000000',0.25),mc]));
  g+=part(2,boxS(-2.4,2.4,-4.4,3.8,15,17.6,GREEN3));
  g+=part(3,boxS(-2.6,2.6,-4.6,3.6,17.6,19.4,['#E87A62','#B4235A','#C8362A']));
  const dz=S.dz;g+=part(4,poly(sc(zCyl(0,2.9,0.7,12.6-dz,15)),`fill="#A3ADB7" ${ES}`)+[0,120,240].map(a=>`<path d="${path3([[2.4,0,14],[2.4+2.2*Math.cos(a*D),2.2*Math.sin(a*D),14+0.6*Math.sin(a*D)]])}" stroke="#5B6670" stroke-width="1.2"/>`).join('')+poly(sc(xCyl(2.2,2.6,0,14,0.4)),`fill="#5B6670" ${ES}`));
  const dr=S.d?Math.max(0.12,S.d[0]*0.6):0.25;g+=part(5,poly(sc(zCyl(0,2.9,0.9,11.2-dz,12.6-dz)),`fill="#8E99A4" ${ES}`)+pipe([[0,2.9,11.2-dz],[0,2.9,7.9-dz]],'#A3ADB7',Math.max(1.4,dr*5)));
  let ch='';if(S.res&&S.md==='spd'){const c=S.res.c,n=S.res.k==='slow'?10:6;for(let i=0;i<n;i++){const a=i*1.1+S.ph*(S.run?4:0),r=0.8+0.25*i;ch+=S.res.k==='slow'?polyS([[0.6+r*Math.cos(a),3.2+r*Math.sin(a)*0.5,7.62],[0.8+r*Math.cos(a),3.2+r*Math.sin(a)*0.5,7.62],[0.7+r*Math.cos(a),3.35+r*Math.sin(a)*0.5,7.62]],`fill="${c}"`):`<path d="${path3(arc(t=>[0.4+r*0.6*Math.cos(t+a),2.6+r*0.6*Math.sin(t+a),7.62+0.3*t],0,300,10))}" stroke="${c}" stroke-width="1.1" fill="none"/>`;}}
  g+=part(8,ch);
  $('dyn').innerHTML=g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 300':'0 0 560 200');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;
  if(S.md==='spd'){g+=`<text x="10" y="16" font-weight="700">Cutting speed, HSS drill (SFM)</text>`;
    MAT.forEach((m,i)=>{const y=34+i*16,on=S.m===m;g+=(on?`<rect x="6" y="${y-12}" width="230" height="16" rx="3" fill="#2F9E5B" opacity=".2"/>`:'')+`<text x="10" y="${y}">${m[0]}</text><text x="190" y="${y}">${m[1]}</text>`;});
    const x=nar?10:270,y=nar?150:34;g+=`<text x="${x}" y="${y}" font-weight="700">RPM = SFM × 3.82 ÷ D</text>`;
    if(S.done){const c=calc();g+=`<text x="${x}" y="${y+18}">${S.m[1]} × 3.82 ÷ ${S.d[0]} = ${Math.round(c)} rpm</text><text x="${x}" y="${y+36}">Nearest step at or below: ${best()} rpm</text>`;}
    else g+=`<text x="${x}" y="${y+18}" opacity=".75">Work it out, then pick the belt step.</text>`;
    g+=`<text x="${x}" y="${y+60}" opacity=".75">Belt steps: ${RPM.slice(0,5).join(', ')},</text><text x="${x}" y="${y+74}" opacity=".75">${RPM.slice(5).join(', ')} rpm</text>`;}
  else{g+=`<text x="10" y="16" font-weight="700">Tap drills (about 75% thread)</text>`;const cols=nar?1:2,per=Math.ceil(TAPS.length/cols);
    if(!S.done)g+=`<text x="10" y="34" opacity=".75">Metric: tap drill = diameter − pitch. Inch: about D − 1/TPI, then the nearest drill.</text>`;
    else TAPS.forEach((t,i)=>{const c=Math.floor(i/per),r=i%per,x=10+c*270,y=36+r*(nar?17:22),on=t===S.t;g+=(on?`<rect x="${x-4}" y="${y-12}" width="240" height="16" rx="3" fill="#2F9E5B" opacity=".2"/>`:'')+`<text x="${x}" y="${y}">${t[0]}</text><text x="${x+100}" y="${y}">${t[1]}</text>`;});}
  $('chart').innerHTML=g+'</g>';}
function ui(){$('ro1').textContent=S.m?S.m[0].split(' ')[0]:'—';$('ro2').textContent=S.md==='spd'?$('rpm').value+' rpm':(S.t?S.t[0]:'—');$('ro3').textContent=S.res&&S.md==='spd'?({fast:'Burned',slow:'Rubbing',ok:'Good'})[S.res.k]:S.done?(S.msg[0]==='✔'?'Right':'Wrong'):'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✔'?'ok':'warn';}else n.push(S.md==='spd'?'Work out the RPM, pick the belt step, then drill.':'Pick the tap drill for the thread, then drill.');setStatus(n,cls);}
next();
startLoop(step,draw,chart,ui,2);
})();
