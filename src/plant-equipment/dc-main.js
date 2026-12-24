const G=2.6;
//@COMMON
initSvg(null);
CO={L:-64,R:70,top:-56,bot:40,gap:11};
const FL={D1:'Broken bag',D2:'Diaphragm valve failed (one row not cleaned)',D3:'Pulse air pressure too low',D4:'Hopper plugged (airlock stopped)',D5:'Bags blinded by moisture',D6:'Fan belts slipping'};
const ROWS=6,QD=4800;
const S={f:'D1',fixed:false,cm:'dem',load:0.5,dmp:1,cake:[0.5,0.5,0.5,0.5,0.5,0.5],Q:4800,dP:4,clean:false,row:0,pt:0,fire:-1,fireT:0,hop:0.2,em:2,job:0,log:[],wrong:0,checks:0,H:[],hT:0,t:0,ph:0,spd:1};
PARTS=[
{n:1,name:'Dirty-air inlet and duct',c:'#B89A6A',a:()=>[-6.4,0,8],does:'Brings dusty air from the hoods into the collector.',fails:'Low velocity lets dust settle and plug it.',tip:'Keep duct velocity above about 3,500 fpm for most dusts.',spec:'14 in duct.'},
{n:2,name:'Hoods',c:'#8E99A4',a:()=>[-13,1,4.6],does:'Capture dust at the grinders and transfer points.',fails:'Too little airflow: dust escapes into the room.',tip:'A smoke tube at the hood shows whether it is capturing.',spec:'Two hoods, 2,400 cfm each.'},
{n:3,name:'Filter bags and cages',c:'#D9CDB4',a:()=>[0.6,0,8],does:'Felt bags on wire cages: air goes outside-in, dust cakes on the outside.',fails:'Torn by abrasion or a cage wire; blinded by moisture or oil.',tip:'A dust streak on the clean side points to the broken bag.',spec:'36 bags, 6 rows, polyester felt.'},
{n:4,name:'Tubesheet',c:'#8E99A4',a:()=>[3.6,0,12.6],does:'Steel plate the bags hang from; separates dirty side from clean side.',fails:'—',tip:'—',spec:'—'},
{n:5,name:'Blowpipes',c:'#5B6670',a:()=>[-1.3,1.6,13.2],does:'One per row, with holes over each bag mouth to shoot the pulse down the bag.',fails:'Loose or turned pipe misses the bags.',tip:'—',spec:'—'},
{n:6,name:'Diaphragm valves and header',c:'#C9A227',a:()=>[0,4,13.6],does:'Fire a 0.1 s pulse of 90 psi air into each blowpipe in turn.',fails:'Torn diaphragm or dead solenoid: a row never cleans.',tip:'Listen: every row should crack in sequence.',spec:'1.5 in valves, 90 psi header.'},
{n:7,name:'Clean-air plenum',c:'#DCEBF7',a:()=>[0,-2,13.4],does:'Collects filtered air above the tubesheet.',fails:'—',tip:'Inspect here for dust: there should be none.',spec:'—'},
{n:8,name:'Hopper',c:'#A3ADB7',a:()=>[0,0,2.8],does:'Collects the cake knocked off the bags.',fails:'Bridges or fills if the airlock stops.',tip:'A level probe or a knock with a hammer tells you if it\'s full.',spec:'—'},
{n:9,name:'Rotary airlock',c:'#5B6670',a:()=>[0,1,0.6],does:'Discharges dust while sealing against air leaking in.',fails:'Jammed rotor, broken chain or shear pin.',tip:'Rotation sensor alarms catch most stoppages.',spec:'8 in, 20 rpm.'},
{n:10,name:'Differential pressure gauge',c:'#F4F4F2',a:()=>[4.4,1.6,9],does:'Reads pressure drop across the bags in inches of water.',fails:'Plugged sensing lines read wrong.',tip:'Trend it: it tells you the bags\' health.',spec:'0–10 in WC.'},
{n:11,name:'Exhaust fan and belt drive',c:'#4E7DB0',a:()=>[8,0,8],does:'Moves the air through the whole system.',fails:'Slipping belts slow the fan: everything else looks like a bag problem.',tip:'Check fan rpm against nameplate.',spec:'25 hp, 4,800 cfm at about 7 in WC.'},
{n:12,name:'Stack and broken-bag detector',c:'#3A4048',a:()=>[11,0,15],does:'Triboelectric probe in the stack reads dust in the exhaust.',fails:'—',tip:'Small spikes after each pulse are normal; a steady high reading is a leak.',spec:'—'}
];
wireUI();legend();
seg('data-cm',v=>{S.cm=v;});
['ld','dm'].forEach(id=>$(id).addEventListener('input',()=>{S.load=+$('ld').value/100;S.dmp=+$('dm').value/100;$('ldO').textContent=$('ld').value+' %';$('dmO').textContent=$('dm').value+' %';}));
const addLog=m=>{S.log.push(m);if(S.log.length>7)S.log.shift();};
const CALL={D1:'"Stack monitor alarm keeps going off, and there\'s a haze around the stack."',D2:'"dP on the dust collector creeps up a bit higher every week."',D3:'"Dust collector is cleaning all the time and the hoods are weak."',D4:'"Hoods getting weak, dP climbing, and somebody heard a bang in the hopper."',D5:'"After that rainy week, the dust collector dP went up and won\'t come down."',D6:'"Hoods are weak, but the dP gauge looks low, not high."'};
function newJob(force){const ks=Object.keys(FL);let f=force;if(!f)do{f=ks[Math.floor(Math.random()*ks.length)];}while(f===S.f&&S.job>0);Object.assign(S,{f,fixed:false,wrong:0,checks:0,H:[],hop:0.2,cake:Array(ROWS).fill(0.6),clean:false});if(f==='D2')S.cake[3]=4;if(f==='D4')S.hop=0.8;if(f==='D5')S.cake=Array(ROWS).fill(1);S.job++;S.log=['Call: '+CALL[f]];$('dg').value='';}
window.__dj=f=>newJob(f);
$('bNew').addEventListener('click',()=>newJob());
const F_=k=>!S.fixed&&S.f===k;
function system(){const spd=F_('D6')?0.8:1;S.spd=spd;const Rcloth=F_('D5')?0.0011:0.00035,Rc=0.00042;const cakeAvg=S.cake.reduce((a,b)=>a+b)/ROWS;
  let areaF=1-(F_('D4')?Math.max(0,S.hop-0.75)*1.2:0);areaF=Math.max(0.4,areaF);
  const dPf=Q=>(Rcloth+Rc*cakeAvg)*Q/areaF*(F_('D1')?0.72:1);
  const fan=Q=>12*spd*spd*(1-Math.pow(Q/(7600*spd),2));const sys=Q=>(4/QD/QD*Q*Q)/Math.max(0.15,S.dmp*S.dmp)+dPf(Q)+1.2;
  let lo=0,hi=7600*spd;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(fan(m)>sys(m))lo=m;else hi=m;}const Q=(lo+hi)/2;return {Q,dP:dPf(Q),fan,sys,dPf};}
const CK={dp:()=>`Bag dP ${S.dP.toFixed(1)} in WC (normal 3–5); airflow about ${Math.round(S.Q/100)*100} cfm (design 4,800). ${S.H.length>20?'Trend over the last minute is on the chart.':''}`,
 air:()=>`Pulse header: ${F_('D3')?'52':'90'} psi (needs about 90).`,
 lis:()=>F_('D2')?'Crack… crack… crack… (silence)… crack… crack. Row 4 never fires.':'Six sharp cracks in sequence, every row.',
 hop:()=>F_('D4')?'Airlock is stopped: the shear pin is broken. Hopper is full; dust is up around the bottoms of the bags.':'Airlock turning, hopper discharging normally.',
 clean:()=>F_('D1')?'Clean side: a dust streak and a dusty ring around one bag mouth in row 2. That bag is torn.':'Clean side of the tubesheet is clean.',
 bag:()=>F_('D5')?'Cake is damp and pasty, packed into the felt. It won\'t pulse off.':F_('D1')?'This one\'s fine, but you\'re pulling bags blind: check the clean side first.':'Cake is dry and powdery and falls off when you tap the bag.',
 fan:()=>F_('D6')?'Fan at 1,420 rpm (nameplate 1,780). Belts glazed and loose.':'Fan at 1,780 rpm; belts tight.'};
document.querySelectorAll('[data-ck]').forEach(b=>b.addEventListener('click',()=>{S.checks++;addLog('▸ '+CK[b.dataset.ck]());}));
$('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||S.fixed)return;if(d===S.f){S.fixed=true;if(d==='D4')S.hop=0.2;if(d==='D5'||d==='D2')S.cake=S.cake.map(()=>0.6);addLog(`✔ Fixed: ${FL[d]}. ${S.checks} checks, ${S.wrong} wrong.`);}
  else{S.wrong++;addLog(d==='X'?(S.f==='D1'||S.f==='D5'?'✘ All 36 bags replaced: it worked, but one bag (or fixing the moisture source) would have done. Expensive.':'✘ All 36 bags replaced: the problem came back within a day.'):`✘ Not "${FL[d]}". What do the checks say?`);if(d==='X'&&(S.f==='D1'||S.f==='D5')){S.fixed=true;S.cake=S.cake.map(()=>0.3);}}});
newJob();
function step(dt){S.t+=dt;S.ph+=dt;const R=system();S.Q=R.Q;S.dP=R.dP;
  // cake growth
  const grow=0.05*S.load*(S.Q/QD);S.cake=S.cake.map(c=>Math.min(4,c+grow*dt));
  // cleaning
  if(S.cm==='dem'){if(S.dP>5)S.clean=true;if(S.dP<3.5)S.clean=false;}else S.clean=S.cm==='time';
  S.fireT+=dt;S.fire=-1;if(S.clean&&S.fireT>1.2){S.fireT=0;S.row=(S.row+1)%ROWS;const r=S.row;let eff=F_('D3')?0.15:0.7;if(F_('D5'))eff*=0.25;if(F_('D2')&&r===3)eff=0;S.cake[r]=Math.max(F_('D5')?0.9:0.15,S.cake[r]*(1-eff));S.fire=r;S.flash=0.25;S.puff=1;}
  S.flash=Math.max(0,(S.flash||0)-dt);S.puff=Math.max(0,(S.puff||0)-dt*1.5);
  // hopper
  if(F_('D4'))S.hop=Math.min(1.15,S.hop+dt*0.012*S.load);else S.hop=Math.max(0.15,S.hop-dt*0.02);
  // emissions
  S.em=(F_('D1')?32:2)+6*S.puff+(Math.random()-0.5);
  S.hT+=dt;if(S.hT>0.4){S.hT=0;S.H.push([S.dP,S.em,S.Q]);if(S.H.length>150)S.H.shift();}}
// ---------- chart ----------
function chart(){const R=system();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=40,x1=260,y0=20,y1=170;const lx=q=>x0+q/8000*(x1-x0),ly=p=>y1-p/14*(y1-y0);
  g+=`<text x="${x0}" y="12" font-weight="700">Fan and system curves</text><rect x="${x0}" y="${y0}" width="${x1-x0}" height="${y1-y0}" fill="none" stroke="#A3ADB7"/>`;
  let d1='',d2='';for(let q=0;q<=8000;q+=100){const f=R.fan(q);if(f>=0)d1+=(d1?'L':'M')+lx(q).toFixed(1)+','+ly(f).toFixed(1);const s=R.sys(q);if(s<=14)d2+=(d2?'L':'M')+lx(q).toFixed(1)+','+ly(s).toFixed(1);}
  g+=`<path d="${d1}" fill="none" stroke="#2A5F8F" stroke-width="2"/><path d="${d2}" fill="none" stroke="#B89A6A" stroke-width="2"/>`;
  g+=`<line x1="${lx(QD*0.85)}" y1="${y0}" x2="${lx(QD*0.85)}" y2="${y1}" stroke="#C8362A" stroke-dasharray="4 3"/><text x="${lx(QD*0.85)+3}" y="${y0+10}" font-size="7.5" fill="#C8362A">min for capture</text>`;
  g+=`<circle cx="${lx(R.Q)}" cy="${ly(R.fan(R.Q))}" r="4.5" fill="#C8362A" stroke="#fff"/>`;
  [2000,4000,6000,8000].forEach(q=>g+=`<text x="${lx(q)}" y="${y1+11}" text-anchor="middle" font-size="7.5">${q/1000}k</text>`);[0,4,8,12].forEach(p=>g+=`<text x="${x0-4}" y="${ly(p)+3}" text-anchor="end" font-size="7.5">${p}</text>`);
  g+=`<text x="${x0}" y="${y1+24}" font-size="7.5"><tspan fill="#2A5F8F">━ fan</tspan> <tspan fill="#B89A6A">━ system (ducts + bags)</tspan> · in WC vs cfm</text>`;
  // trends
  const tx=300,tw=250;g+=`<text x="${tx}" y="12" font-weight="700">Last minute</text>`;
  const tr=(y0,y1,idx,max,col,lbl,band)=>{let s=`<rect x="${tx}" y="${y0}" width="${tw}" height="${y1-y0}" fill="none" stroke="#A3ADB7"/><text x="${tx+3}" y="${y0+10}" font-size="7.5">${lbl}</text>`;if(band)s+=`<rect x="${tx}" y="${y1-band[1]/max*(y1-y0)}" width="${tw}" height="${(band[1]-band[0])/max*(y1-y0)}" fill="#2F9E5B" opacity=".12"/>`;if(S.H.length>1){let d='';S.H.forEach((h,i)=>{d+=(i?'L':'M')+(tx+i/149*tw).toFixed(1)+','+(y1-Math.min(1,h[idx]/max)*(y1-y0)).toFixed(1);});s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="1.8"/>`;}return s;};
  g+=tr(20,90,0,10,'#2A3036','Bag dP (in WC)',[3,5])+tr(100,170,1,50,'#C8362A','Stack detector (%)');
  g+=`<text x="8" y="206" font-weight="700">Log</text>`;let yy=220;
  const wrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
  const lines=[];S.log.forEach(m=>wrap(m,102).forEach(l=>lines.push(l)));lines.slice(-7).forEach(l=>{g+=`<text x="8" y="${yy}" font-size="8.5">${l.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</text>`;yy+=11;});
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){let g='';const ph=RM?0:S.ph;const qf=S.Q/QD;
  g+=polyS([[-15,-5,0],[14,-5,0],[14,6,0],[-15,6,0]],`fill="currentColor" opacity=".05"`);
  // hoods + duct
  g+=part(2,[-13,-10].map(x=>polyS([[x-1.2,-0.8,5.6],[x+1.2,-0.8,5.6],[x+0.4,-0.3,7],[x-0.4,-0.3,7]],`fill="#A3ADB7" ${ES}`)+polyS([[x-1.2,0.8,5.6],[x+1.2,0.8,5.6],[x+0.4,0.3,7],[x-0.4,0.3,7]],`fill="#C8CDD2" ${ES}`)+boxS(x-1.4,x+1.4,-1,1,0,2.4,['#6E7F90','#3A4048','#5B6670'])+(qf<0.85&&!RM&&Math.sin(ph*3+x)>0?tYp(x,1,4.6,'· · dust',0.7,'#B89A6A'):'')).join(''));
  g+=part(1,pipe([[-13,0,7],[-13,0,8],[-4.2,0,8]],'#A3ADB7',3.2)+pipe([[-10,0,7],[-10,0,8]],'#A3ADB7',3.2)+flow([[-13,0,8],[-4.2,0,8]],'#B89A6A',1.2,ph*20*qf));
  // housing back half and cut
  g+=boxS(-4,4,-3,-2.8,1,14.2,['#C8CDD2','#8E99A4','#DCE0E4']);
  // hopper on cut plane
  g+=part(8,polyS([[-4,0,4],[4,0,4],[0.8,0,1.2],[-0.8,0,1.2]],`fill="#E8EBEE" stroke="#7E8893" stroke-width=".5"`)+(()=>{const h=Math.min(1.1,S.hop);const zt=1.2+h*5.3;const w=zt<4?0.8+(zt-1.2)/2.8*3.2:4;return polyS([[-0.8,0.01,1.2],[0.8,0.01,1.2],[w,0.01,Math.min(zt,4)],[w,0.01,zt],[-w,0.01,zt],[-w,0.01,Math.min(zt,4)]],`fill="#B89A6A" opacity=".85"`);})());
  g+=part(9,polyS(yCyl(0,0.6,0.6,-0.6,0.6),`fill="#5B6670" ${ES}`)+(F_('D4')?'':`<path d="${path3([[0,0.62,0.6],[0.5*Math.cos(ph*3),0.62,0.6+0.5*Math.sin(ph*3)]])}" stroke="#C8D0D7" stroke-width="1.2"/>`));
  // dirty side space
  g+=rY(-4,4,4,12.5,`fill="#F2EBDD" opacity=".7"`);
  // bags
  g+=part(3,Array.from({length:ROWS},(_,r)=>{const x=-3.2+r*1.28;const c=Math.min(1,S.cake[r]/2.5);const torn=F_('D1')&&r===1;const col=lerpC('#E8E2D2','#9A7E52',c);return rY(x-0.36,x+0.36,5.4,12.5,`fill="${col}" stroke="#7E6A48" stroke-width=".4"`)+(torn?polyS([[x-0.1,0.02,8],[x+0.2,0.02,8.4],[x,0.02,8.9]],`fill="#C8362A"`):'')+(S.fire===r||((S.flash||0)>0&&S.row===r)?rY(x-0.4,x+0.4,5.2,5.6,`fill="#B89A6A" opacity=".8"`):'');}).join(''));
  g+=part(4,rY(-4,4,12.5,12.8,`fill="#8E99A4" stroke="#2a2f35" stroke-width=".4"`));
  g+=part(7,rY(-4,4,12.8,14.2,`fill="#DCEBF7" opacity=".85"`)+(F_('D1')?polyS(circ(-1.92,13.2,0.3,10).map(p=>[p[0],0.02,p[2]]),`fill="#B89A6A" opacity=".8"`):''));
  g+=part(5,Array.from({length:ROWS},(_,r)=>{const x=-3.2+r*1.28;return `<path d="${path3([[x,0,13.3],[x,3.6,13.3]])}" stroke="${(S.flash||0)>0&&S.row===r&&S.fire!==-2?'#E2C25A':'#5B6670'}" stroke-width="1.4"/>`;}).join(''));
  g+=part(6,polyS(xCyl(-4,4,3.8,13.9,0.45),`fill="#C9A227" ${ES}`)+Array.from({length:ROWS},(_,r)=>{const x=-3.2+r*1.28;return boxS(x-0.25,x+0.25,3.1,3.5,13.1,13.6,[F_('D2')&&r===3?'#C8362A':'#3A4048','#2A3036','#3A4048']);}).join(''));
  // cut wall edges
  g+=rY(-4.2,-4,1,14.2,`fill="#A3ADB7"`)+rY(4,4.2,4,14.2,`fill="#A3ADB7"`);
  g+=part(10,boxS(4.2,4.8,1.2,2,8.4,9.6,['#C8D0D7','#8E99A4','#A3ADB7'])+polyS(circ(4.5,9,0.38,14).map(p=>[p[0],2.02,p[2]]),`fill="#F4F4F2" stroke="#2a2f35" stroke-width=".4"`)+tYp(4.5,2.03,8.85,S.dP.toFixed(1),0.5,'#2A3036'));
  // fan + stack
  g+=pipe([[4,0,13.4],[8,0,13.4],[8,0,10]],'#A3ADB7',3.2);
  g+=part(11,polyS(yCyl(8,8,1.8,-0.8,0.8),`fill="#4E7DB0" ${ES}`)+polyS(xCyl(5.2,7,-2.6,6.4,0.9),`fill="#5D8BBB" ${ES}`)+`<path d="${path3([[6.2,-2,6.4],[8,-0.8,8]])}" stroke="${F_('D6')?'#C8362A':'#2A3036'}" stroke-width="1.2" ${F_('D6')?'stroke-dasharray="3 2"':''}/>`+(RM?'':`<path d="${path3([[8,0.82,8],[8+1.4*Math.cos(ph*10*S.spd),0.82,8+1.4*Math.sin(ph*10*S.spd)]])}" stroke="#C8D0D7" stroke-width="1.4"/>`));
  g+=part(12,pipe([[9.8,0,8],[11,0,8],[11,0,17]],'#8E99A4',3.6)+boxS(10.6,11.4,0.4,1,12,12.8,['#3A4048','#2A3036','#3A4048'])+(S.em>10?tYp(11,0,17.8,'~ ~ ~',1.2,'#B89A6A'):''));
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){$('roD').textContent=S.dP.toFixed(1)+' in WC';$('roQ').textContent=Math.round(S.Q/50)*50+' cfm';$('roE').textContent=S.em.toFixed(0)+' %';$('roJ').textContent='#'+S.job+(S.fixed?' · fixed':' · open');
  const n=[];let cls=S.wrong?'warn':'ok';if(S.Q<QD*0.85){cls='warn';n.push('Airflow below what the hoods need: dust is escaping at the hoods.');}
  if(S.fixed)n.push(`Fixed: ${FL[S.f]}. Press New job for another, or try cleaning Off and watch dP climb.`);else n.push('Watch the dP trend for a minute, then use the checks.');setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(3,false);
})();
