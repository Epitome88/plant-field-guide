const $=id=>document.getElementById(id);
// attributes: fn [onoff,throttle,check,relief,reduce,switch], fl [clean,gas,slurry,corr,san], sz [small,med,large], pr [low,med,high], pi [shutoff,lowdp,fast,cost,compact]
const IDS={"01": "8iE1LYHbXcVxaAbyMLy49k", "02": "9CS3gJy3JHk1RFXfVkZeRQ", "03": "JRbyYRv3wdJzxLtocKWYD8", "04": "4Cb3iiKj3hX7VxVJTWgYMW", "05": "81J59Spp9mweAJghpUxrca", "06": "7JPWWRm7izKaPhmEVF3zsD", "07": "6ESwaHns5SBBnM3J9tCvfr", "08": "ArnAEgaQJPHC3qqgeATrNM", "09": "G9pbUGLwTK1YqY8B7oi9BL", "10": "6jirVTRgC8rsUaN4EqVrD1", "11": "Wg6NTCnHX9JsX4rsMK8ge3", "12": "BbgS9oFvxUr1SVoLMnxaTb", "13": "URZkXa6QYJyTEeRFvZTWcu", "14": "JUa9H6ZbzvcQFuDi4AJjUy", "15": "5KqGqdjwjdNTiBeW4YAzaW", "16": "LvA7X1eo7BiRdctZuwW32R", "17": "8Ahp1x4EGcmvtDksyyqjYX", "18": "XWY69xp7aCxQC9ek8C5QjD", "19": "2YKZv6mu7dNXk6hnfSpnq5", "20": "PUWCMosGBxXDLhJHtvxKnQ"};
const V=[
{pg:'01',n:'Gate valve',fn:[3,0,0,0,0,0],fl:[3,3,1,1,0],sz:[2,3,3],pr:[3,3,3],pi:[2,3,0,2,0],pro:'Full bore, very low pressure drop; rated to the highest pressures.',con:'Slow, tall, not for throttling; can bind or pressure-lock.'},
{pg:'02',n:'Globe valve',fn:[2,3,0,0,0,0],fl:[3,3,0,2,0],sz:[3,3,1],pr:[3,3,3],pi:[3,0,1,1,1],pro:'Good throttling and tight shutoff; easy seat repair.',con:'High pressure drop; heavy and costly in large sizes.'},
{pg:'03',n:'Ball valve',fn:[3,1,0,0,0,1],fl:[3,3,1,2,1],sz:[3,3,2],pr:[3,3,3],pi:[3,3,3,2,2],pro:'Quarter-turn, bubble-tight, full port available; trunnion for high pressure.',con:'Poor for throttling (seat damage); cavity can trap fluid.'},
{pg:'04',n:'Butterfly valve',fn:[3,2,0,0,0,0],fl:[3,2,1,2,1],sz:[1,3,3],pr:[3,2,1],pi:[2,2,3,3,3],pro:'Light, compact, cheap in large sizes; high-performance types throttle well.',con:'Disc sits in the flow; flow torque; concentric types limited in pressure.'},
{pg:'05',n:'Plug valve',fn:[3,1,0,0,0,1],fl:[3,3,2,2,0],sz:[2,3,2],pr:[3,3,2],pi:[3,3,3,1,2],pro:'Quarter-turn, tolerant of dirty fluids; multiport versions.',con:'High torque; lubricated types need regular sealant injection.'},
{pg:'06',n:'Knife gate valve',fn:[3,1,0,0,0,0],fl:[1,0,3,1,0],sz:[1,3,3],pr:[3,1,0],pi:[1,3,1,2,3],pro:'Cuts through slurry and solids; thin, cheap in large sizes.',con:'Low pressure only; packing leaks; not for clean tight-shutoff service.'},
{pg:'07',n:'Needle valve',fn:[2,3,0,0,0,0],fl:[3,3,0,2,0],sz:[3,0,0],pr:[3,3,3],pi:[3,0,0,2,3],pro:'Fine flow control and isolation on instrument lines; very high pressure.',con:'Small sizes only; easy to damage by over-tightening.'},
{pg:'08',n:'Diaphragm valve',fn:[3,2,0,0,0,0],fl:[3,1,2,3,3],sz:[3,2,0],pr:[3,1,0],pi:[3,2,2,2,2],pro:'Fluid never touches the bonnet; cleanable, lined bodies for corrosives.',con:'Pressure and temperature limited by the diaphragm.'},
{pg:'09',n:'Pinch valve',fn:[3,2,0,0,0,0],fl:[2,0,3,3,1],sz:[2,3,1],pr:[3,0,0],pi:[2,3,2,3,2],pro:'Only the sleeve is wetted: ideal for abrasive slurries and powders.',con:'Low pressure; sleeve wear; vacuum can collapse the sleeve.'},
{pg:'10',n:'Swing check valve',fn:[0,0,3,0,0,0],fl:[3,2,1,1,0],sz:[1,3,3],pr:[3,3,3],pi:[1,3,0,3,1],pro:'Low pressure drop; simple and cheap.',con:'Can slam on fast flow reversal; needs straight pipe and minimum velocity.'},
{pg:'11',n:'Lift / piston check',fn:[0,0,3,0,0,0],fl:[3,3,0,1,0],sz:[3,2,0],pr:[3,3,3],pi:[3,0,0,2,2],pro:'Short travel, tight closure; good for steam and high pressure.',con:'High pressure drop; guides foul in dirty service.'},
{pg:'12',n:'Dual-plate check',fn:[0,0,3,0,0,0],fl:[3,2,0,1,0],sz:[1,3,3],pr:[3,3,2],pi:[2,2,0,3,3],pro:'Spring-assisted, non-slam, short and light.',con:'Plates sit in the flow; sensitive to upstream disturbances.'},
{pg:'13',n:'Pressure safety valve',fn:[0,0,0,3,0,0],fl:[3,3,0,1,0],sz:[3,3,2],pr:[3,3,3],pi:[3,0,3,1,1],pro:'Code-certified last line of overpressure protection.',con:'Must be sized, installed and tested to code; not a control device.'},
{pg:'14',n:'Pressure regulator',fn:[0,1,0,0,3,0],fl:[3,3,0,1,0],sz:[3,2,1],pr:[3,2,1],pi:[1,1,2,2,2],pro:'Self-powered pressure control with no instrumentation.',con:'Droop with flow; not a shutoff or relief device.'},
{pg:'15',n:'Solenoid valve',fn:[2,0,0,0,0,2],fl:[3,3,0,1,1],sz:[3,1,0],pr:[3,2,1],pi:[2,1,3,3,3],pro:'Fast, cheap electric on/off for small lines.',con:'Small sizes; pilot types need a minimum differential and clean fluid.'},
{pg:'16',n:'Three-way valve',fn:[0,2,0,0,0,3],fl:[3,2,0,1,0],sz:[3,3,1],pr:[3,2,1],pi:[1,1,1,1,1],pro:'Mixes or diverts with one valve and one actuator; constant pump flow.',con:'Can\'t shut off all ports; mixing/diverting bodies are not interchangeable.'}
];
const FN=['onoff','throttle','check','relief','reduce','switch'],FL=['clean','gas','slurry','corr','san'];
const FNL={onoff:'isolation',throttle:'throttling',check:'stopping backflow',relief:'overpressure relief',reduce:'pressure reduction',switch:'switching/mixing'};
const FLL={clean:'clean liquids',gas:'gas and steam',slurry:'slurry and solids',corr:'corrosive fluids',san:'sanitary service'};
const SZL=['small lines','2–12 in','large lines'],PRL=['low pressure','medium pressure','high pressure'],PIL=['tight shutoff','low pressure drop','fast operation','low cost','compact size'];
const sel={fn:'onoff',fl:'clean',sz:1,pr:0,pi:0,cl:0};
document.querySelectorAll('[data-k]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;sel[k]=isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v;document.querySelectorAll(`[data-k="${k}"]`).forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));if(k==='cl')pt();else rank();}));
function rank(){
  const fi=FN.indexOf(sel.fn),li=FL.indexOf(sel.fl);
  const L=V.filter(v=>v.fn[fi]>0).map(v=>{const f=v.fn[fi],fl=v.fl[li],sz=v.sz[sel.sz],pr=v.pr[sel.pr],pi=v.pi[sel.pi];
    let sc=f*3+fl*2.5+sz*1.5+pr*1.5+pi*1.5;if(fl===0)sc-=8;if(sz===0)sc-=6;if(pr===0)sc-=6;
    const good=[],bad=[];
    (f>=3?good:f===1?bad:[]).push(f>=3?`made for ${FNL[sel.fn]}`:`only fair for ${FNL[sel.fn]}`);
    (fl>=3?good:fl<=1?bad:[]).push(fl>=3?`suits ${FLL[sel.fl]}`:fl===0?`not for ${FLL[sel.fl]}`:`marginal for ${FLL[sel.fl]}`);
    if(sz===0)bad.push(`not made for ${SZL[sel.sz]}`);else if(sz>=3)good.push(`common in ${SZL[sel.sz]}`);
    if(pr===0)bad.push(`not for ${PRL[sel.pr]}`);else if(pr>=3&&sel.pr>0)good.push(`handles ${PRL[sel.pr]}`);
    if(pi>=3)good.push(`strong on ${PIL[sel.pi]}`);else if(pi===0)bad.push(`weak on ${PIL[sel.pi]}`);
    return {v,sc,good,bad};}).sort((a,b)=>b.sc-a.sc);
  const mx=L.length?Math.max(...L.map(o=>o.sc)):1;
  $('rank').innerHTML=L.slice(0,6).map((o,i)=>`<li><div class="top"><a class="pg" href="https://claude.ai/artifact/${IDS[o.v.pg]}" target="_blank" rel="noopener">p.${o.v.pg}</a><b class="nm">${i+1}. ${o.v.n}</b></div><div class="bar" aria-hidden="true"><i style="width:${Math.max(4,o.sc/mx*100).toFixed(0)}%"></i></div>${o.good.length?`<div class="pro">✓ ${o.good.join(' · ')}</div>`:''}${o.bad.length?`<div class="con">✗ ${o.bad.join(' · ')}</div>`:''}<div>${o.v.pro} <span style="opacity:.75">${o.v.con}</span></div></li>`).join('');
  const notes={check:'Check valves are automatic: they need flow to open and reverse flow (or springs) to close. Match the type to how fast the flow reverses.',relief:'Overpressure protection must meet the pressure vessel code (ASME VIII / XIII); a rupture disc can be used alone or under the PSV.',reduce:'For large or precise pressure control, a control valve with a positioner (Instrument guide) may suit better than a self-operated regulator.',throttle:'For automatic control, the same body types are used as control valves with positioners (Instrument guide).',switch:'For on/off switching between two lines, an L-port or T-port ball valve is common; three-way globes are for mixing and diverting control.',onoff:'For double block and bleed, consider a trunnion ball valve or two valves with a bleed between them. To isolate a permit-required confined space, one valve is not enough: OSHA double block and bleed means two in-line valves closed and locked or tagged, with the bleed between them open and locked or tagged.'};
  $('selnote').textContent=notes[sel.fn]||'';}
function cmp(){const dot=v=>v>=3?'●':v>=2?'◐':'○';
  const cols=[['On/off',v=>Math.max(v.fn[0],v.fn[5])],['Throttle',v=>v.fn[1]],['Shutoff',v=>v.pi[0]],['Low ΔP',v=>v.pi[1]],['Fast',v=>v.pi[2]],['Slurry',v=>v.fl[2]],['Large',v=>v.sz[2]],['High P',v=>v.pr[2]],['Cost',v=>v.pi[3]]];
  $('cmpT').innerHTML=`<thead><tr><th>Valve</th><th>Page</th>${cols.map(c=>`<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${V.map(v=>`<tr><td>${v.n}</td><td class="c">${v.pg}</td>${cols.map(c=>`<td class="c dots">${dot(c[1](v))}</td>`).join('')}</tr>`).join('')}</tbody>`;}
// ASME B16.5 Group 1.1, psig
const PT={T:[-20,100,200,300,400,500,600,650,700,750,800],c:[[285,285,260,230,200,170,140,125,110,95,80],[740,740,680,655,635,605,570,550,530,505,410],[1480,1480,1360,1310,1265,1205,1135,1100,1060,1015,825]]};
const ptAt=(ci,t)=>{const T=PT.T,v=PT.c[ci];if(t<=100)return v[0];for(let i=1;i<T.length;i++)if(t<=T[i]){const f=(t-T[i-1])/(T[i]-T[i-1]);return v[i-1]+(v[i]-v[i-1])*f;}return v[v.length-1];};
$('tmp').addEventListener('input',pt);
function pt(){const t=+$('tmp').value,ci=sel.cl,p=ptAt(ci,t);$('tmpV').textContent=t+' °F ('+Math.round((t-32)/1.8)+' °C)';
  $('ptOut').textContent=`${p.toFixed(0)} psig (${(p*0.06895).toFixed(1)} bar) for Class ${[150,300,600][ci]}`;
  const x0=50,x1=500,y0=12,y1=170,X=t=>x0+(t+20)/820*(x1-x0),Y=p=>y1-p/1600*(y1-y0);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  for(let tt=0;tt<=800;tt+=200)g+=`<line x1="${X(tt)}" y1="${y0}" x2="${X(tt)}" y2="${y1}" stroke="currentColor" opacity=".08"/><text x="${X(tt)}" y="${y1+12}" text-anchor="middle">${tt} °F</text>`;
  for(let pp=0;pp<=1600;pp+=400)g+=`<text x="${x0-4}" y="${Y(pp)+3}" text-anchor="end">${pp}</text>`;
  const cols=['#3E86C9','#C9A227','#B4235A'];
  for(let k=0;k<3;k++){g+=`<path d="${PT.T.map((tt,i)=>(i?'L':'M')+X(tt).toFixed(1)+','+Y(PT.c[k][i]).toFixed(1)).join('')}" fill="none" stroke="${cols[k]}" stroke-width="${k===ci?2.6:1.2}" opacity="${k===ci?1:.5}"/><text x="${X(800)+4}" y="${Y(PT.c[k][10])+3}" fill="${cols[k]}">${[150,300,600][k]}</text>`;}
  g+=`<circle cx="${X(t)}" cy="${Y(p)}" r="5" fill="#E0533A" stroke="#fff" stroke-width="1.5"/><text x="${x0}" y="${y0-2}">psig</text></g>`;$('ptChart').innerHTML=g;}
cmp();rank();pt();
})();
