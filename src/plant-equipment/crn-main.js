const G=2.35;
//@COMMON
initSvg(null);
CO={L:-64,R:66,top:-74,bot:30,gap:10.5};
const S={md:'crane',f:null,res:{},score:0,n:0,msg:'',ph:0,hz:6,done:false,load:null,lift:0};
const BX=-5,RZ=15,AX=16/12;
const CKS=[['limit','Test the upper limit (no load)'],['hook','Look at the hook and latch'],['throat','Gauge the hook throat'],['rope','Run out the rope and look'],['pend','Try every pendant button'],['brake','Lift 2 in and hold'],['tag','Read the load tag']];
const FAULTS=['none','none','limit','latch','throat','rope','pend','brake','tag'];
PARTS=[
{n:1,name:'Runway and columns',c:'#5B6670',a:()=>[8,-6,RZ-1],does:'Rails the bridge wheels run on, carried by the building columns.',fails:'Misaligned rails make the bridge skew and wear wheel flanges.',tip:'Bridge bumpers and end stops at each end.',spec:'—'},
{n:2,name:'Bridge girder',c:'#E2C25A',a:()=>[BX,-3,RZ+0.8],does:'Spans the bay and carries the trolley. Rated capacity is marked on both sides.',fails:'Overloaded: the girder deflects and the rating is no longer trusted.',tip:'Read the capacity on the bridge before every unusual lift.',spec:'Rated 5 ton (10,000 lb).'},
{n:3,name:'Trolley and hoist',c:'#C9A227',a:()=>[BX,1.6,RZ+0.4],does:'Runs across the bridge; the hoist drum winds the wire rope.',fails:'Two-blocking: the hook block hits the drum and parts the rope if the upper limit fails.',tip:'Test the upper limit slowly, once a shift, with no load.',spec:'Hoist speed 20 ft/min.'},
{n:4,name:'Wire rope',c:'#8E99A4',a:()=>[BX,0,(RZ+S.hz)/2],does:'Reeved through the hook block sheaves, so each part carries a share of the load.',fails:'Broken wires, kinks, birdcaging, crushing on the drum.',tip:'Look hardest at the drum end and around the sheaves.',spec:'Remove: 12 broken wires in one lay or 4 in one strand.'},
{n:5,name:'Hook and latch',c:'#E2C25A',a:()=>[BX+0.6,0,S.hz-0.6],does:'Forged hook with a safety latch that keeps slings from jumping out.',fails:'Throat opened from overload, twisted, latch missing.',tip:'Punch two marks across the throat when new and measure between them.',spec:'Remove: throat opened over 5% (max 1/4 in), or any visible bend or twist.'},
{n:6,name:'Pendant',c:'#3D6A99',a:()=>[BX-1.4,2.4,4.2],does:'Push-button station: up, down, east, west, north, south and a red stop.',fails:'Sticking buttons, damaged cord, missing direction labels.',tip:'Press stop first if anything feels wrong.',spec:'Stop button kills main power.'},
{n:7,name:'Load',c:'#3D6A99',a:()=>[BX+1,1.6,1.8+S.lift],does:()=>S.md==='crane'&&S.done?'The lift for this shift.':'The load being lifted.',fails:'Unknown weight; center of gravity off the hook line.',tip:'Know the weight before you lift; lift 2 in and check.',spec:()=>S.f?'Tag: '+(S.f==='tag'?'11,200':'7,400')+' lb.':'—'},
{n:8,name:'Forklift',c:'#C9A227',a:()=>[12,1.6,3.5],does:'Counterbalanced truck: the weight behind the front axle balances the load on the forks.',fails:'Tips forward when the load moment beats the counterweight.',tip:'Read the data plate; it changes with attachments.',spec:()=>'Plate: '+(+$('fk').value).toLocaleString()+' lb at 24 in.'},
{n:9,name:'Forks and load center',c:'#C8362A',a:()=>[S.load?7.9-S.load.lc/12:6,1.6,1.2],does:'Load center: fork face to the load\'s center of gravity.',fails:'A long load puts the center past 24 in and capacity drops.',tip:'Push the load back against the carriage; center it between the forks.',spec:()=>S.load?'Load center '+S.load.lc+' in.':'24 in standard.'},
{n:10,name:'Front axle (tipping point)',c:'#2A3036',a:()=>[8.8,4.3,0.8],does:'The truck tips forward about the front axle.',fails:'—',tip:'A in the capacity formula: axle center to fork face, here 16 in.',spec:'A = 16 in.'}
];
wireUI();legend();
$('ckBtns').innerHTML=CKS.map(c=>`<button class="btn" type="button" data-ck="${c[0]}">${c[1]}</button>`).join('');
seg('data-md',v=>{S.md=v;$('cCrane').hidden=v!=='crane';$('cFork').hidden=v!=='fork';next();});
function next(){S.msg='';S.done=false;S.res={};S.lift=0;$('log').innerHTML='';
  if(S.md==='crane'){S.f=FAULTS[Math.floor(Math.random()*FAULTS.length)];$('job').innerHTML='<b>Start of shift:</b> do the pre-shift check on the 5 ton bay crane before the first lift, then decide.';}
  else{const w=Math.round((1800+Math.random()*5600)/100)*100,len=[36,42,48,60,72,84,96][Math.floor(Math.random()*7)];S.load={w,len,lc:len/2};
    $('job').innerHTML=`<b>Load:</b> a crate ${w.toLocaleString()} lb, ${len} in long, weight evenly spread, pushed back against the carriage. Pick a truck and decide.`;}
  $('roL1').textContent=S.md==='crane'?'Checks':'Load center';$('roL2').textContent=S.md==='crane'?'Load':'Capacity here';coDue=true;select(S.md==='crane'?5:9,false);}
$('bNew').addEventListener('click',next);$('fk').addEventListener('change',()=>{coDue=true;showDetail();});
const CK={
limit:f=>f==='limit'?'Upper limit: the hook keeps rising past where it should stop. You hit STOP with the block a foot from the drum.':'Upper limit: the hoist stops on its own with the block about 2 ft below the drum.',
hook:f=>f==='latch'?'Hook: no cracks or twist, but the latch spring is broken and the latch hangs open.':'Hook: no cracks or twist; the latch snaps shut.',
throat:f=>f==='throat'?'Throat: 2 3/4 in between the punch marks. New, it was 2 1/2 in: opened 10%.':'Throat: 2 9/16 in between the punch marks. New, it was 2 1/2 in: opened 2½%.',
rope:f=>f==='rope'?'Rope: 13 broken wires in one lay near the drum end, and a flattened spot.':'Rope: 2 broken wires in one lay, no kinks or crushing, lubricated.',
pend:f=>f==='pend'?'Pendant: the UP button sticks in; the hoist keeps running for a second after you let go.':'Pendant: every button labeled and springs back; stop kills power.',
brake:f=>f==='brake'?'Brake: with a test load 2 in up, it creeps down about an inch after you let go.':'Brake: holds the test load dead still.',
tag:f=>f==='tag'?'Load tag: 11,200 lb. The crane is rated 5 ton (10,000 lb).':'Load tag: 7,400 lb. The crane is rated 5 ton (10,000 lb).'};
document.querySelectorAll('[data-ck]').forEach(b=>b.addEventListener('click',()=>{if(S.md!=='crane'||S.done)return;const k=b.dataset.ck;if(S.res[k])return;S.res[k]=1;$('log').insertAdjacentHTML('beforeend',`<li>${CK[k](S.f)}</li>`);if(k==='brake')S.lift=0.2;if(k==='limit')S.hz=RZ-3;else S.hz=6;coDue=true;}));
const WHY={limit:'the upper limit switch failed: next time the hook block hits the drum and parts the rope',latch:'the hook latch is broken: slings can jump off the hook',throat:'the hook throat has opened 10% (1/4 in): over the 5% limit, a sign it was overloaded',rope:'13 broken wires in one lay is over the 12-wire limit, and the rope is crushed',pend:'a sticking UP button can drive the load where you don\'t want it',brake:'a brake that lets the load creep can\'t be trusted to hold',tag:'the load is 11,200 lb on a 10,000 lb crane'};
function decide(go){if(S.md!=='crane'||S.done)return;const n=Object.keys(S.res).length;if(n<CKS.length){S.msg=`Finish the checklist first: ${n} of ${CKS.length} done.`;return;}
  S.done=true;S.n++;const bad=S.f!=='none',ok=go!==bad;if(ok)S.score++;
  S.msg=(ok?'✔ ':'✘ ')+(bad?(go?'Don\'t use it: ':'Right to tag it out: ')+WHY[S.f]+(S.f==='tag'?'. The crane itself is fine: refuse this lift and get a bigger crane or a lighter load.':'. Lock and tag the disconnect and report it.'):(go?'Right: everything is inside the limits. Two broken wires and a throat opened 2½% are fine.':'Nothing here is over a limit (2 broken wires and 2½% throat opening are acceptable). Tagging it out stops production for nothing.'));
  if(go&&!bad)S.lift=1.5;coDue=true;}
$('bGo').addEventListener('click',()=>decide(true));$('bTag').addEventListener('click',()=>decide(false));
const cap=R=>Math.min(R,Math.floor(R*(24+16)/(S.load.lc+16)/10)*10);
function fork(lift){if(S.md!=='fork'||S.done)return;const R=+$('fk').value,c=cap(R),fits=S.load.w<=c;S.done=true;S.n++;const ok=lift===fits;if(ok)S.score++;
  const best=[3000,5000,8000].find(r=>S.load.w<=cap(r));
  S.msg=(ok?'✔ ':'✘ ')+(S.load.lc<=24?`At a ${S.load.lc} in load center (inside 24 in) this truck carries its full ${R.toLocaleString()} lb.`:`At a ${S.load.lc} in load center this truck carries about ${R.toLocaleString()} × 40 ÷ ${S.load.lc+16} = ${c.toLocaleString()} lb.`)+` The crate is ${S.load.w.toLocaleString()} lb, so it ${fits?'can be lifted':'would tip the truck forward'}.`+(best&&best!==R?` The ${best.toLocaleString()} lb truck is the right size.`:!best?' None of these trucks can take it: use the crane or a bigger truck.':'');
  if(lift&&fits)S.lift=0.8;coDue=true;}
$('bLift').addEventListener('click',()=>fork(true));$('bNo').addEventListener('click',()=>fork(false));
function step(dt){S.ph+=dt;}
function draw(){let g='';
  g+=polyS([[-14,-8,0],[16,-8,0],[16,10,0],[-14,10,0]],`fill="#C9CED4" opacity=".5" ${ES}`);
  // runway
  let rw='';for(const y of [-6,6]){rw+=boxS(-13,13,y-0.4,y+0.4,RZ-1.2,RZ,DARK3);for(const x of [-12,12])rw+=boxS(x-0.4,x+0.4,y-0.4,y+0.4,0,RZ-1.2,DARK3);}
  g+=part(1,rw);
  g+=part(2,boxS(BX-0.6,BX+0.6,-6.6,6.6,RZ,RZ+1.4,YEL3)+boxS(BX+0.6,BX+1.8,-6.6,-6,RZ-0.4,RZ+0.6,DARK3)+boxS(BX+0.6,BX+1.8,6,6.6,RZ-0.4,RZ+0.6,DARK3));
  g+=part(3,boxS(BX-1.4,BX+1.4,-1.2,1.8,RZ+1.4,RZ+2.6,YEL3)+poly(sc(xCyl(BX-1.2,BX+1.2,0,RZ+0.6,0.7)),`fill="#8E99A4" ${ES}`));
  const hz=S.hz+S.lift;g+=part(4,`<path d="${path3([[BX-0.3,0,RZ+0.4],[BX-0.3,0,hz+0.9]])}" stroke="#5B6670" stroke-width="1"/><path d="${path3([[BX+0.3,0,RZ+0.4],[BX+0.3,0,hz+0.9]])}" stroke="#5B6670" stroke-width="1"/>`);
  const bad=S.md==='crane'&&S.done&&S.f!=='none';
  g+=part(5,boxS(BX-0.6,BX+0.6,-0.4,0.4,hz,hz+1.2,bad?RED3:YEL3)+`<path d="${path3([[BX,0,hz],[BX,0,hz-0.6],[BX+0.5,0,hz-1.1],[BX+0.9,0,hz-0.6]])}" stroke="#2A3036" stroke-width="1.8" fill="none"/>`);
  g+=part(6,`<path d="${path3([[BX-1.2,1.6,RZ+1.4],[BX-1.4,2.4,4.6]])}" stroke="#2A3036" stroke-width=".7"/>`+boxS(BX-1.7,BX-1.1,2.1,2.7,3.4,4.6,BLUE3));
  // slings and load
  const lz=S.lift>0&&S.md==='crane'?S.lift:0;
  g+=part(7,boxS(BX-1.6,BX+2.4,-1.6,1.6,lz,lz+0.4,DARK3)+boxS(BX-1.4,BX+2.2,-1.4,1.4,lz+0.4,lz+2.6,BLUE3)+`<path d="${path3([[BX-1.2,-1.2,lz+2.6],[BX,0,hz-1.1],[BX+2,1.2,lz+2.6]])}" stroke="#2F9E5B" stroke-width="1" fill="none"/>`);
  // forklift (forks point -x)
  const FX=7.2,Y0=-0.5,ld=S.load,fl=S.md==='fork'?S.lift:0;let fk='';
  fk+=boxS(FX+0.9,FX+1.3,Y0+0.3,Y0+0.8,0.2,7.6,DARK3)+boxS(FX+0.9,FX+1.3,Y0+3.4,Y0+3.9,0.2,7.6,DARK3)+boxS(FX+0.7,FX+0.95,Y0+0.6,Y0+3.6,0.2,2.6,DARK3);
  fk+=boxS(FX+1.3,FX+6.4,Y0,Y0+4.2,0.8,3.6,YEL3)+boxS(FX+5.2,FX+6.6,Y0+0.1,Y0+4.1,0.8,4.4,DARK3)+boxS(FX+2.6,FX+4.6,Y0+0.4,Y0+3.8,3.6,3.9,DARK3);
  for(const [x,y] of [[FX+1.9,Y0+4.6],[FX+5.4,Y0+4.6]])fk+=poly(sc(yCyl(x,0.8,0.8,y-0.4,y)),`fill="#2A3036" ${ES}`);
  for(const y of [Y0+0.4,Y0+3.8])fk+=`<path d="${path3([[FX+2.6,y,3.9],[FX+2.6,y,7.4],[FX+4.6,y,7.4],[FX+4.6,y,3.9]])}" stroke="#2A3036" stroke-width=".8" fill="none"/>`;
  
  const p10=part(10,`<path d="${path3([[FX+1.6,Y0-0.6,0.8],[FX+1.6,Y0+4.8,0.8]])}" stroke="#2A3036" stroke-width="1.2" stroke-dasharray="2 1.5"/>`);
  let fo='';for(const y of [Y0+1,Y0+3.2])fo+=boxS(FX-2.8,FX+0.7,y-0.25,y+0.25,0.2+fl,0.45+fl,DARK3);
  if(ld){const L=ld.len/12,over=S.done&&S.msg[0]&&S.load.w>cap(+$('fk').value);fo+=boxS(FX+0.7-L,FX+0.7,Y0+0.4,Y0+3.8,0.45+fl,2.4+fl,over?RED3:BLUE3);
    const cx=FX+0.7-ld.lc/12;fo+=`<path d="${path3([[cx,Y0+2.1,0.45+fl],[cx,Y0+2.1,2.4+fl+0.8]])}" stroke="#C8362A" stroke-width="1.4"/>`+poly(sc(zEnd(cx,Y0+2.1,2.4+fl+0.8,0.25)),`fill="#C8362A"`);}
  g+=part(9,fo)+part(8,fk)+p10;
  $('dyn').innerHTML=g;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 300':'0 0 560 200');
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9.5" fill="currentColor">`;
  if(S.md==='crane'){g+=`<text x="10" y="16" font-weight="700">Pre-shift checklist</text>`;
    CKS.forEach((c,i)=>{const y=36+i*(nar?36:22),d=S.res[c[0]],bad=S.done&&S.f!=='none'&&((S.f==='latch'&&c[0]==='hook')||S.f===c[0]);g+=`<text x="10" y="${y}" font-weight="700" fill="${bad?'#C8362A':'currentColor'}">${d?'✓':'○'} ${c[1]}</text>`;
      const lim={limit:'must stop on its own',hook:'latch closes; no cracks, twist',throat:'over 5% (max 1/4 in): remove',rope:'12 in a lay or 4 in a strand: remove',pend:'labeled; springs back; stop works',brake:'no drift',tag:'load ≤ rated 10,000 lb'}[c[0]];g+=`<text x="${nar?24:260}" y="${y+(nar?13:0)}" opacity=".75">${lim}</text>`;});}
  else if(S.load){const k=nar?2:2.4,x0=nar?40:60,y0=nar?150:150,R=+$('fk').value,lc=S.load.lc;const ff=x0+S.load.len*k;
    g+=`<text x="10" y="16" font-weight="700">Side view: moments about the front axle</text>`;
    g+=`<rect x="${x0}" y="${y0-50}" width="${S.load.len*k}" height="40" fill="#3D6A99" opacity=".75"/><rect x="${x0-6}" y="${y0-8}" width="${S.load.len*k+6+4}" height="4" fill="#5B6670"/>`;
    g+=`<line x1="${ff}" y1="${y0-90}" x2="${ff}" y2="${y0}" stroke="#5B6670" stroke-width="3"/><rect x="${ff+4}" y="${y0-50}" width="${nar?120:160}" height="40" fill="#C9A227" opacity=".85"/><circle cx="${ff+16*k}" cy="${y0+6}" r="9" fill="#2A3036"/><circle cx="${ff+(nar?100:130)}" cy="${y0+6}" r="9" fill="#2A3036"/>`;
    g+=`<line x1="${ff-lc*k}" y1="${y0-60}" x2="${ff-lc*k}" y2="${y0-2}" stroke="#C8362A" stroke-width="2"/><text x="${ff-lc*k}" y="${y0-64}" text-anchor="middle" fill="#C8362A">CG</text>`;
    g+=`<text x="${(ff+ff-lc*k)/2}" y="${y0+24}" text-anchor="middle">${lc} in</text><text x="${ff+8*k}" y="${y0+24}" text-anchor="middle">A=16</text>`;
    const c=cap(R);g+=`<text x="${nar?10:x0}" y="${nar?220:190}">${lc<=24?'Inside 24 in: full rating':`${R.toLocaleString()} × (24+16) ÷ (${lc}+16)`} = <tspan font-weight="700">${c.toLocaleString()} lb</tspan> at ${lc} in; load ${S.load.w.toLocaleString()} lb</text>`;}
  $('chart').innerHTML=g+'</g>';}
function ui(){if(S.md==='crane'){$('ro1').textContent=Object.keys(S.res).length+' / '+CKS.length;$('ro2').textContent=S.res.tag?(S.f==='tag'?'11,200 lb':'7,400 lb'):'—';}
  else if(S.load){$('ro1').textContent=S.load.lc+' in';$('ro2').textContent=cap(+$('fk').value).toLocaleString()+' lb';}
  $('ro3').textContent=S.done?(S.msg[0]==='✔'?'Right':'Wrong'):'—';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.msg){n.push(S.msg);cls=S.msg[0]==='✔'?'ok':'warn';}else n.push(S.md==='crane'?'Work through every check, then decide: use it or tag it out.':'Pick a truck, work out its capacity at this load center, then lift or refuse.');setStatus(n,cls);}
next();
startLoop(step,draw,chart,ui,1);
})();
