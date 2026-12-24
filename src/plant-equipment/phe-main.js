const G=2.6;
//@COMMON
const HOT='#E0533A',CLD='#3E86C9',GSK='#2A2D30',PLT='#C8D0D7';
initSvg([[-24,-10,-13],[24,-10,-13],[24,6,-13],[-24,6,-13]]);
CO={L:-86,R:86,top:-58,bot:58,gap:15};
const S={rf:0.00005,t:0,r:null};
const cfg=()=>({qh:+$('qh').value,qc:+$('qc').value,np:+$('np').value,ad:+$('ad').value,fl:$('fl').checked,gk:$('gk').checked,ph:$('ph').checked});
const THI=180,TCI=60;
const tcol=t=>t<120?lerpC(CLD,'#E8D9A8',(t-60)/60):lerpC('#E8D9A8',HOT,(t-120)/60);
const pk=()=>{const c=cfg();return {L:c.np*0.5*(1+c.ad/100),x0:-12};};
PARTS=[
{n:1,name:'Frame plate (fixed)',c:'#4E7DB0',a:()=>[-13,-3,11],does:'Heavy fixed end plate carrying all four nozzles.',fails:'—',tip:'Pipe to the frame plate so the pack can be opened without breaking connections.',spec:'Painted carbon steel.'},
{n:2,name:'Pressure plate (movable)',c:'#4E7DB0',a:()=>{const p=pk();return [p.x0+p.L+1,-3,11];},does:'Slides on the bars and is pulled towards the frame by the bolts to compress the pack.',fails:'Cocked (not parallel): uneven gasket load, leaks.',tip:'Measure dimension A at all four corners.',spec:'—'},
{n:3,name:'Plates',c:PLT,a:()=>{const p=pk();return [p.x0+p.L*0.55,0,2];},does:'0.5 mm pressed stainless plates with chevron corrugations; hot on one side, cold on the other.',fails:'Cracks from over-tightening or pressure spikes; pinholes from corrosion.',tip:'Keep the plates in order: each is rotated 180° from its neighbour.',spec:'316 SS, 5 ft² each.'},
{n:4,name:'Gaskets',c:GSK,a:()=>{const p=pk();return [p.x0+1.2,0,9.9];},does:'Seal each plate and decide which port feeds each gap.',fails:'Harden with age and heat; leak when loose.',tip:'Double gasket at the ports with a vented telltale gap.',spec:'EPDM, clip-in.'},
{n:5,name:'Carrying bar',c:'#8E99A4',a:()=>[6,-2,12.4],does:'Top bar the plates and pressure plate hang from.',fails:'Dirty or dry: plates jam when opening.',tip:'Keep it clean and lightly greased.',spec:'—'},
{n:6,name:'Guide bar',c:'#8E99A4',a:()=>[6,-2,-10.4],does:'Bottom bar that keeps the plates in line.',fails:'—',tip:'—',spec:'—'},
{n:7,name:'Tightening bolts',c:'#5B6670',a:()=>{const p=pk();return [p.x0+p.L+3,-7,10.4];},does:'Pull the pressure plate in to the nameplate dimension A.',fails:'Tightened unevenly: the pack goes out of square.',tip:'Tighten in a cross pattern in small steps.',spec:'—'},
{n:8,name:'Hot nozzles',c:HOT,a:()=>[-19,-3,9.8],does:'Hot in at the top, out at the bottom.',fails:'—',tip:'—',spec:'—'},
{n:9,name:'Cold nozzles',c:CLD,a:()=>[-19,3,-6],does:'Cold in at the bottom, out at the top: counterflow.',fails:'Connected co-current by mistake: far less duty.',tip:'—',spec:'—'},
{n:10,name:'Leak telltales',c:'#3E86C9',a:()=>{const p=pk();return [p.x0+p.L*0.3,0,-9.2];},does:'Drain holes between the double port gaskets: a port gasket leak drips here instead of mixing.',fails:'—',tip:'A drip at a telltale = change that port gasket.',spec:'—'},
{n:11,name:'Support column',c:'#4E7DB0',a:()=>[20.5,-2,0],does:'Holds the far end of the bars.',fails:'—',tip:'—',spec:'—'},
{n:12,name:'Thermometers',c:'#F4F1EA',a:()=>[-21.8,0,12],does:'Inlet and outlet temperatures of both streams.',fails:'—',tip:'A rising approach-temperature trend at the same flows means fouling.',spec:'—'}];
wireUI();legend();
['np','ad'].forEach(id=>$(id).addEventListener('input',()=>{coDue=true;}));
$('bClean').addEventListener('click',()=>{S.rf=0.00005;});
// ---------- model ----------
function solve(c){const ch=(c.np-1)/2;const Ch=c.qh*500,Cc=c.qc*500;
  const vh=c.qh/ch/3,vc=c.qc/ch/3;const hh=1800*Math.pow(Math.max(0.05,vh),0.7),hc=1800*Math.pow(Math.max(0.05,vc),0.7);
  const U=1/(1/hh+1/hc+S.rf+0.0001);const A=(c.np-2)*5;const Cmin=Math.min(Ch,Cc),Cmax=Math.max(Ch,Cc),Cr=Cmin/Cmax,NTU=U*A/Cmin;
  const eps=Math.abs(1-Cr)<1e-3?NTU/(1+NTU):(1-Math.exp(-NTU*(1-Cr)))/(1-Cr*Math.exp(-NTU*(1-Cr)));
  let Q=eps*Cmin*(THI-TCI);const tho=THI-Q/Ch,tco=TCI+Q/Cc;
  const tf=c.ad<0?1+(-c.ad)*0.05:1,ff=1+S.rf*400;const dph=1.6*Math.pow(vh,1.8)*tf*ff,dpc=1.6*Math.pow(vc,1.8)*tf*ff;
  return {Q,tho,tco,U,A,dph,dpc,ch,eps,NTU,app:Math.min(THI-tco,tho-TCI)};}
function step(dt){const c=cfg();S.t+=dt;S.r=solve(c);if(c.fl)S.rf=Math.min(0.003,S.rf+dt*0.00003);}
// ---------- chart ----------
function chart(){const c=cfg(),r=S.r;if(!r)return;let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=50,x1=440,y0=14,y1=150,Y=t=>y1-(t-50)/140*(y1-y0);
  for(const t of [60,100,140,180])g+=`<line x1="${x0}" y1="${Y(t)}" x2="${x1}" y2="${Y(t)}" stroke="currentColor" opacity=".07"/><text x="${x0-4}" y="${Y(t)+3}" text-anchor="end">${t}</text>`;
  // counterflow: hot from top(x1) down to bottom(x0)? plot position bottom->top on x
  const ex=(a,b,f)=>a+(b-a)*f;let dh='',dc='';for(let i=0;i<=20;i++){const f=i/20,X=x0+f*(x1-x0);const th=ex(r.tho,THI,f),tc=ex(TCI,r.tco,f);dh+=(i?'L':'M')+X.toFixed(1)+','+Y(th).toFixed(1);dc+=(i?'L':'M')+X.toFixed(1)+','+Y(tc).toFixed(1);}
  g+=`<path d="${dh}" fill="none" stroke="${HOT}" stroke-width="2.4"/><path d="${dc}" fill="none" stroke="${CLD}" stroke-width="2.4"/>`;
  g+=`<text x="${x1+4}" y="${Y(THI)+3}" fill="${HOT}">hot in ${THI}</text><text x="${x0-4}" y="${Y(r.tho)-5}" fill="${HOT}" text-anchor="start">hot out ${Math.round(r.tho)}</text><text x="${x1+4}" y="${Y(r.tco)+12}" fill="${CLD}">cold out ${Math.round(r.tco)}</text><text x="${x0+4}" y="${Y(TCI)+12}" fill="${CLD}">cold in ${TCI}</text>`;
  g+=`<text x="${(x0+x1)/2}" y="${y1+13}" text-anchor="middle" opacity=".7">bottom of plate → top</text>`;
  // A gauge
  const ax0=60,ax1=500,ay=200,AX=v=>ax0+(v+8)/16*(ax1-ax0);
  g+=`<text x="${ax0}" y="${ay-16}">tightening dimension A</text><rect x="${AX(-8)}" y="${ay-6}" width="${AX(-4)-AX(-8)}" height="12" fill="#B4235A" opacity=".35"/><rect x="${AX(-4)}" y="${ay-6}" width="${AX(2)-AX(-4)}" height="12" fill="#2F9E5B" opacity=".35"/><rect x="${AX(2)}" y="${ay-6}" width="${AX(8)-AX(2)}" height="12" fill="#C9A227" opacity=".35"/>`;
  g+=`<text x="${AX(-6)}" y="${ay+20}" text-anchor="middle">too tight</text><text x="${AX(-1)}" y="${ay+20}" text-anchor="middle">nameplate</text><text x="${AX(5)}" y="${ay+20}" text-anchor="middle">too loose</text><path d="M${AX(c.ad)},${ay-8} l-5,-8 h10 Z" fill="currentColor"/>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg(),r=S.r;if(!r)return;let g='';const p=pk(),x0=p.x0,L=p.L,xe=x0+L;const n=c.np-1,w=L/n;
  // column, bars
  g+=part(11,boxS(20,22,-4,0,-12.6,12.4,BLUE3));
  g+=part(5,boxS(-15,21,-3,-1,11.6,12.6,DARK3));g+=part(6,boxS(-15,21,-3,-1,-10.6,-9.8,DARK3));
  // bolts (behind)
  g+=part(7,pipe([[-16,-7,10.4],[xe+4,-7,10.4]],'#8E99A4',1)+pipe([[-16,-7,-8.4],[xe+4,-7,-8.4]],'#8E99A4',1)+boxS(xe+2,xe+3.2,-7.7,-6.3,9.7,11.1,DARK3)+boxS(xe+2,xe+3.2,-7.7,-6.3,-9.1,-7.7,DARK3));
  // frame plate
  g+=part(1,boxS(-15,-12,-8,0,-11.6,11.6,BLUE3)+cutY(-15,-12,-11.6,11.6)+rY(-15,-12,7.9,9.7,`fill="${tcol(THI)}"`)+rY(-15,-12,-7.7,-5.9,`fill="${tcol(r.tho)}"`));
  // channels
  for(let i=0;i<n;i++){const xa=x0+i*w,xb=xa+w,hot=i%2===0;let s='';
    for(let k=0;k<6;k++){const za=-8+k*3,zb=za+3,f=(k+0.5)/6;const t=hot?r.tho+(THI-r.tho)*f:TCI+(r.tco-TCI)*f;s+=rY(xa,xb,za,zb,`fill="${tcol(t)}"`);}
    if(!hot&&c.ph&&i===Math.floor(n/2)+1)s+=polyS(circ(xa+w/2,3,0.35,8),`fill="${HOT}"`);
    g+=part(3,s);
    g+=part(4,hot?rY(xa,xb,10,10.4,`fill="${GSK}"`)+rY(xa,xb,-8.4,-8,`fill="${GSK}"`):rY(xa,xb,7.6,7.9,`fill="${GSK}"`)+rY(xa,xb,9.7,10.4,`fill="${GSK}"`)+rY(xa,xb,-8.4,-7.7,`fill="${GSK}"`)+rY(xa,xb,-5.9,-5.6,`fill="${GSK}"`));}
  // port tunnels (hot ports in section)
  g+=part(3,rY(x0,xe,7.9,9.7,`fill="${tcol(THI)}" opacity=".85"`)+rY(x0,xe,-7.7,-5.9,`fill="${tcol(r.tho)}" opacity=".85"`));
  // plate lines
  const crush=c.ad<-4;let pl='';for(let i=0;i<=n;i++){const x=x0+i*w;pl+=`<path d="${path3(crush?[[x,0,-8.4],[x+0.12,0,-3],[x-0.12,0,2],[x+0.12,0,7],[x,0,10.4]]:[[x,0,-8.4],[x,0,10.4]])}" stroke="#7E8893" stroke-width=".5" fill="none"/>`;}g+=part(3,pl);
  // pressure plate
  g+=part(2,boxS(xe,xe+2.4,-8,0,-11.6,11.6,BLUE3)+cutY(xe,xe+2.4,-11.6,11.6));
  // nozzles
  g+=part(8,polyS(xCyl(-21,-15,-3,8.8,1.2),`fill="${tcol(THI)}" ${ES}`)+polyS(xEnd(-21,-3,8.8,1.2),`fill="${tcol(THI)}" ${ES}`)+polyS(xCyl(-21,-15,-3,-6.8,1.2),`fill="${tcol(r.tho)}" ${ES}`)+polyS(xEnd(-21,-3,-6.8,1.2),`fill="${tcol(r.tho)}" ${ES}`));
  const cc=c.ph?lerpC(tcol(r.tco),HOT,0.25):tcol(r.tco);
  g+=part(9,polyS(xCyl(-21,-15,3,-6.8,1.2),`fill="${tcol(TCI)}" ${ES}`)+polyS(xEnd(-21,3,-6.8,1.2),`fill="${tcol(TCI)}" ${ES}`)+polyS(xCyl(-21,-15,3,8.8,1.2),`fill="${cc}" ${ES}`)+polyS(xEnd(-21,3,8.8,1.2),`fill="${cc}" ${ES}`));
  // thermometers
  const tm=(x,y,z,t)=>polyS(arc(a=>[x,y+1*Math.cos(a),z+1*Math.sin(a)],0,360,14),`fill="#F4F1EA" ${ES}`)+tXp(x,y,z-0.4,Math.round(t)+'°',1.2,'#2a2f35');
  g+=part(12,tm(-21.8,-3,11,THI)+tm(-21.8,-3,-4.4,r.tho)+tm(-21.8,3,-4.4,TCI)+tm(-21.8,3,11,r.tco));
  // leaks
  const ext=c.gk||c.ad>2;if(ext){const rate=(c.gk?1:0)+(c.ad>2?(c.ad-2)/3:0);let s='';for(let k=0;k<Math.min(5,1+Math.floor(rate*2));k++){const ph=(S.t*1.3+k*0.37)%1;const x=x0+L*(0.2+0.15*k);s+=polyS(circ(x,-8.6-ph*3,0.3,6),`fill="${k%2?HOT:CLD}"`);}g+=part(10,s);}
  g+=part(10,polyS(circ(x0+L*0.3,-9.2,0.25,6),`fill="#5B6670"`));
  if(crush)g+=tYp(x0+L/2,0.1,13.4,'PLATES CRUSHED',1.5,'#B4235A');
  $('dyn').innerHTML=g;}
function ui(){const c=cfg(),r=S.r;if(!r)return;$('qhV').textContent=c.qh+' gpm';$('qcV').textContent=c.qc+' gpm';$('npV').textContent=c.np+' plates ('+r.ch+' channels each side)';$('adV').textContent=(c.ad>0?'+':'')+c.ad+'%';
  $('roH').textContent=THI+' → '+Math.round(r.tho)+' °F';$('roC').textContent=TCI+' → '+Math.round(r.tco)+' °F';$('roQ').textContent=(r.Q/1e6).toFixed(2)+' MBtu/h · '+Math.round(r.app)+' °F';$('roP').textContent=r.dph.toFixed(1)+' · '+r.dpc.toFixed(1)+' psi';
  const n=[];let cls='ok';
  if(c.ad<-4){cls='warn';n.push('Over-tightened beyond the nameplate dimension: the corrugations are crushing, plates can crack and the gaps are narrower (higher pressure drop).');}
  if(c.ad>2){cls='warn';n.push('Pack not tight enough: gaskets aren\'t compressed and it\'s weeping at the edges. Tighten evenly to the nameplate dimension.');}
  if(c.gk){cls='warn';n.push('Old, hard gaskets are leaking at the edges and telltales. Re-gasket the plates; tightening harder only cracks plates.');}
  if(c.ph){cls='warn';n.push('Pinhole in a plate: hot water is getting into the cold stream (higher-pressure side leaks into the lower). Pressure test each side, find the plate with dye penetrant and replace it.');}
  if(c.fl&&S.rf>0.0005){cls='warn';n.push(`Fouling: U is down to ${Math.round(r.U)} and pressure drop is up. Clean in place or open the pack.`);}
  if(r.dph>15||r.dpc>15){cls='warn';n.push('Pressure drop over 15 psi: too much flow per channel. Add plates.');}
  if(!n.length)n.push(`Duty ${(r.Q/1e6).toFixed(2)} MBtu/h with ${c.np} plates (${r.A} ft²). U = ${Math.round(r.U)}, approach ${Math.round(r.app)} °F: much closer than a shell-and-tube could manage.`);
  setStatus(n,cls);}
startLoop(step,draw,chart,ui,1);
select(1,false);
})();
