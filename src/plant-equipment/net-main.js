const G=2.9;
//@COMMON
initSvg(null);
CO={L:-90,R:90,top:-54,bot:54,gap:14};
const SIMR=100;// sim ms per real second
const S={tp:'star',sw:'mg',bd:19200,t:0,last:0,nextPkt:0,pk:[],hmiPk:[],flt:false,fltT:0,mbPhase:0,mbErr:0,mbCnt:0,val:152.4,anim:0};
const cfg=()=>({rpi:+$('rpi').value,nm:+$('nm').value,cb:$('cb').checked,dip:$('dip').checked,nt:$('nt').checked,ws:$('ws').checked,lap:$('lap').checked,fw:$('fw').checked});
const N={plc:[-7.5,0],sw:[-2.2,0],rio:[8.5,0],vfd:[4,5.8],hmi:[-0.5,-6.6],gw:[-7.3,5.5],fw:[-12,-3.5],lap:[-2.2,3.2]};
PARTS=[
{n:1,name:'PLC with Ethernet module',c:'#3A4048',a:()=>[-7.5,1,4.4],does:'Owns the I/O connections (scanner) and serves data to the HMI.',fails:'Comm module overloaded by too many connections, fast RPIs or storms.',tip:'The module web page or diagnostics show connection counts, packets per second and CPU load.',spec:'128 connections, 10,000 packets/s.'},
{n:2,name:'Managed switch',c:'#2F9E5B',a:()=>[-2.2,0.6,1.4],does:'Forwards traffic; IGMP snooping limits multicast; port diagnostics; ring supervisor.',fails:'Replaced with an office switch: multicast floods every port.',tip:'Port counters (CRC errors, discards) find bad cables fast.',spec:'8-port managed, DLR/MRP.'},
{n:3,name:'Remote I/O adapter',c:'#8E6FC1',a:()=>[8.5,1,4.2],does:'Field I/O rack connected over Ethernet.',fails:'Connection timeout: I/O goes to its fault state.',tip:'Its status LED shows connection OK (green), timed out (flashing red) or no IP.',spec:'Two-port, DLR capable.'},
{n:4,name:'VFD',c:'#4E7DB0',a:()=>[4,6.5,3.6],does:'Drive controlled over EtherNet/IP: run, speed reference, status.',fails:'Comm loss action set wrong: keeps running at last speed.',tip:'Set the drive\'s comm loss action (stop, hold, preset speed) deliberately.',spec:'—'},
{n:5,name:'HMI',c:'#3E86C9',a:()=>[-0.5,-6,3.6],does:'Reads and writes PLC tags (explicit messages).',fails:'Duplicate IP; flooded by multicast with unmanaged switches.',tip:'Give every device a static IP from a documented address list.',spec:'192.168.1.20'},
{n:6,name:'Modbus gateway',c:'#C9A227',a:()=>[-7.3,6,2.2],does:'Polls the RS-485 meters (Modbus RTU master) and serves the values to the PLC over Ethernet.',fails:'Poll list too long for the baud rate; wrong register map.',tip:'Most gateways show per-slave error counters.',spec:'19,200 baud, 8-E-1.'},
{n:7,name:'RS-485 daisy chain',c:'#8E6FC1',a:()=>[-2,9.2,0.4],does:'Shielded twisted pair running from device to device.',fails:'Star wiring, long stubs, reversed A/B, missing terminator.',tip:'Daisy chain only; keep stubs under a foot.',spec:'Belden 3105A.'},
{n:8,name:'Power meters',c:'#6E9BC9',a:()=>[4,10,2.2],does:'Modbus slaves at addresses 1, 2, 3…',fails:'Duplicate address; wrong baud/parity.',tip:'Set address, baud and parity on the front panel before wiring.',spec:'Floats in holding registers 3000+.'},
{n:9,name:'120 Ω terminator',c:'#E2C25A',a:()=>[6.4,9.4,0.6],does:'Matches the cable impedance at the far end so signals don\'t reflect.',fails:'Missing: reflections, CRC errors, retries.',tip:'One at each end of the bus, nowhere else.',spec:'120 Ω, ¼ W.'},
{n:10,name:'Firewall / DMZ',c:'#E0533A',a:()=>[-12,-3.5,1.8],does:'Separates the control network from the plant network; only allowed traffic passes.',fails:'Bypassed with a "temporary" cable or dual-homed PC.',tip:'Remote access goes through the DMZ, never straight into the control network.',spec:'Industrial firewall, deny by default.'},
{n:11,name:'Ring return cable',c:'#2F9E5B',a:()=>[3,-2.6,0.4],does:'Closes the line into a ring so a single break doesn\'t lose devices.',fails:'Two breaks still isolate a section.',tip:'A ring fault alarm means you have no redundancy left; fix it promptly.',spec:'DLR.'},
{n:12,name:'Laptop',c:'#B4235A',a:()=>[-2.2,3.4,0.6],does:'A contractor\'s or engineer\'s laptop plugged into a spare switch port.',fails:'Infected or misconfigured: broadcast storms, scans, duplicate IPs.',tip:'Disable unused ports; use a dedicated, managed engineering laptop.',spec:'—'}
];
wireUI();legend();
seg('data-tp',v=>{S.tp=v;});seg('data-sw',v=>{S.sw=v;});seg('data-bd',v=>{S.bd=+v;});
function flt32(v,swap){const b=new ArrayBuffer(4),dv=new DataView(b);dv.setFloat32(0,v);let w1=dv.getUint16(0),w2=dv.getUint16(2);if(swap){dv.setUint16(0,w2);dv.setUint16(2,w1);}return {w1,w2,dec:dv.getFloat32(0)};}
// ---------- model ----------
function step(dt){const c=cfg();const sdt=dt*SIMR;S.anim+=dt;
  const n=Math.max(1,Math.round(sdt));for(let i=0;i<n;i++)tick(sdt/n,c);}
function tick(h,c){S.t+=h;const t=S.t;
  const storm=c.lap&&!c.fw;S.storm=storm;
  const pps=3*2*1000/c.rpi+50+20;S.pps=pps+(storm?50000:0)+(c.lap&&c.fw?200:0);
  S.load=Math.min(100,S.pps/10000*100);
  const pathOK=!c.cb||S.tp==='ring';
  if(t>=S.nextPkt){S.nextPkt=t+c.rpi;let ok=pathOK;if(S.load>=100&&Math.random()<(storm?0.85:0.5))ok=false;if(c.dip&&Math.random()<0.2)ok=false;if(ok){S.last=t;S.pk.push(t);}}
  if(t>=(S.nextH||0)){S.nextH=t+40;let ok=!c.dip||Math.random()>0.5;if(storm&&Math.random()<0.8)ok=false;if(ok)S.hmiPk.push(t);}
  S.pk=S.pk.filter(x=>t-x<420);S.hmiPk=S.hmiPk.filter(x=>t-x<420);
  S.to=Math.max(100,4*c.rpi);S.gap=t-S.last;S.flt=S.gap>S.to;
  // modbus
  const per=((8+9)*11/S.bd*1000)+2*3.5*11/S.bd*1000+5;S.err=c.nt?Math.min(0.6,0.15+0.02*c.nm):0.002;S.cyc=c.nm*per*(1+S.err)+c.nm*S.err*100;
  if(t>=(S.nextM||0)){S.nextM=t+S.cyc/Math.max(1,c.nm);S.mbCnt++;if(Math.random()<S.err)S.mbErr++;S.val=152.4+Math.sin(t/3000)*3;}
  }
// ---------- chart ----------
function chart(){const c=cfg();let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor">`;
  const x0=90,x1=300,t1=S.t,t0=t1-400;const X=t=>x0+(t-t0)/400*(x1-x0);
  g+=`<text x="10" y="12" opacity=".8">packets, last 400 ms</text>`;
  [['remote I/O',S.pk,'#2F9E5B',40],['HMI reads',S.hmiPk,'#3E86C9',80]].forEach(([lab,arr,col,y])=>{g+=`<text x="${x0-6}" y="${y+4}" text-anchor="end">${lab}</text><line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="currentColor" opacity=".15"/>`;arr.forEach(p=>{if(p>=t0)g+=`<line x1="${X(p)}" y1="${y-8}" x2="${X(p)}" y2="${y+8}" stroke="${col}" stroke-width="1.6"/>`;});});
  // gap / timeout
  const gw=Math.min(400,S.gap);g+=`<rect x="${X(t1-gw)}" y="104" width="${X(t1)-X(t1-gw)}" height="10" fill="${S.flt?'#E0533A':'#E2C25A'}" opacity=".7"/><line x1="${X(t1-S.to)}" y1="98" x2="${X(t1-S.to)}" y2="120" stroke="#B4235A" stroke-dasharray="2 2"/><text x="${x0-6}" y="113" text-anchor="end">since last</text><text x="${x0}" y="132">timeout ${Math.round(S.to)} ms (4 × RPI, min 100) · gap ${Math.round(S.gap)} ms</text>`;
  // load bars
  g+=`<text x="10" y="160">PLC comm load</text><rect x="${x0}" y="151" width="${(x1-x0)*S.load/100}" height="12" fill="${S.load>80?'#E0533A':'#2F9E5B'}"/><rect x="${x0}" y="151" width="${x1-x0}" height="12" fill="none" stroke="currentColor" opacity=".4"/><text x="${x1+4}" y="161">${Math.round(S.load)}%</text>`;
  const hmiFlood=c.rpi&&S.sw==='un'?3*1000/c.rpi:0;g+=`<text x="10" y="186">multicast at HMI</text><rect x="${x0}" y="177" width="${Math.min(1,hmiFlood/3000)*(x1-x0)}" height="12" fill="${hmiFlood>1500?'#E0533A':'#8E6FC1'}"/><rect x="${x0}" y="177" width="${x1-x0}" height="12" fill="none" stroke="currentColor" opacity=".4"/><text x="${x1+4}" y="187">${Math.round(hmiFlood)}/s</text>`;
  // Modbus frame
  const mx=330;const f=flt32(S.val,false);const fs=flt32(S.val,c.ws);
  g+=`<text x="${mx}" y="12" opacity=".8">Modbus RTU read, meter 1 (kW)</text>`;
  const cells=[['01','addr'],['03','func'],['0B','start hi'],['B8','start lo'],['00','qty hi'],['02','qty lo'],['CRC','']];cells.forEach((cc,i)=>{g+=`<rect x="${mx+i*30}" y="22" width="28" height="18" fill="none" stroke="currentColor" opacity=".5"/><text x="${mx+i*30+14}" y="35" text-anchor="middle">${cc[0]}</text>`;});
  g+=`<text x="${mx}" y="52" opacity=".7">request: slave 1, 2 registers at 3000</text>`;
  const r1=(c.ws?f.w2:f.w1).toString(16).toUpperCase().padStart(4,'0'),r2=(c.ws?f.w1:f.w2).toString(16).toUpperCase().padStart(4,'0');
  [['01',''],['03',''],['04','bytes'],[r1,'reg 3000'],[r2,'reg 3001'],['CRC','']].forEach((cc,i)=>{g+=`<rect x="${mx+i*36}" y="62" width="34" height="18" fill="${i===3||i===4?'#E2C25A':'none'}" fill-opacity=".25" stroke="currentColor" opacity=".7"/><text x="${mx+i*36+17}" y="75" text-anchor="middle">${cc[0]}</text>`;});
  g+=`<text x="${mx}" y="92" opacity=".7">response from the meter</text>`;
  g+=`<text x="${mx}" y="116">decoded high word first: <tspan font-weight="700">${f.dec.toFixed(1)} kW</tspan></text>`;
  g+=`<text x="${mx}" y="132" ${c.ws?'fill="#B4235A"':''}>PLC reads (${c.ws?'words swapped':'as configured'}): <tspan font-weight="700">${Math.abs(fs.dec)>1e6||Math.abs(fs.dec)<1e-3?fs.dec.toExponential(2):fs.dec.toFixed(1)}</tspan></text>`;
  g+=`<text x="${mx}" y="160">poll cycle ${Math.round(S.cyc)} ms for ${c.nm} meter${c.nm>1?'s':''} at ${S.bd}</text><text x="${mx}" y="176">errors ${(S.err*100).toFixed(1)}% · retry +100 ms</text>`;
  $('chart').innerHTML=g+'</g>';}
// ---------- drawing ----------
function draw(){const c=cfg();let g='';const t=S.anim;
  g+=polyS([[-19,-9,0],[12,-9,0],[12,12,0],[-19,12,0]],`fill="currentColor" opacity=".05"`);
  // cables
  const z=0.12;const cab=(pts,col,w,dash)=>`<path d="${path3(pts.map(p=>[p[0],p[1],z]))}" fill="none" stroke="#2a2f35" stroke-width="${w+1}" ${dash||''}/><path d="${path3(pts.map(p=>[p[0],p[1],z]))}" fill="none" stroke="${col}" stroke-width="${w}" ${dash||''}/>`;
  const dots=(pts,rate,col)=>{if(RM)return '';let s='';const L=[];let tot=0;for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);L.push(d);tot+=d;}const n=Math.min(6,Math.max(1,Math.round(rate)));for(let k=0;k<n;k++){let u=((t*0.6+k/n)%1)*tot;let i=0;while(i<L.length-1&&u>L[i]){u-=L[i];i++;}const f=u/L[i];const x=pts[i][0]+(pts[i+1][0]-pts[i][0])*f,y=pts[i][1]+(pts[i+1][1]-pts[i][1])*f;s+=polyS(circ(0,0,0.22,6).map(p=>[x+p[0],y+p[2],z+0.1]),`fill="${col}"`);}return s;};
  const ET='#2F9E5B';
  const pr=[N.sw,[N.sw[0]+3,0],[N.rio[0]-1.5,0]];
  g+=cab([N.plc,N.sw],ET,1.6)+dots([N.plc,N.sw],4,'#E2C25A');
  if(c.cb)g+=cab([N.sw,[2.5,0]],ET,1.6)+cab([[3.5,0],[N.rio[0]-1.5,0]],ET,1.6)+tYp(3,0.6,0.8,'✂',1.6,'#B4235A');else g+=cab([N.sw,[N.rio[0]-1.5,0]],ET,1.6)+dots([N.sw,[N.rio[0]-1.5,0]],S.flt?0:4,'#E2C25A');
  if(S.tp==='ring')g+=part(11,cab([[N.rio[0],-1],[N.rio[0],-2.6],[N.sw[0],-2.6],[N.sw[0],-0.6]],ET,1.6,'stroke-dasharray="4 2"')+(c.cb?dots([[N.rio[0],-1],[N.rio[0],-2.6],[N.sw[0],-2.6],[N.sw[0],-0.6]],4,'#E2C25A'):'')+cab([[N.rio[0],1],[N.rio[0],5.8],[N.vfd[0]+1,5.8]],ET,1.6));
  else g+=part(11,'')+cab([N.sw,[N.sw[0],5.8],[N.vfd[0]-1,5.8]],ET,1.6)+dots([N.sw,[N.sw[0],5.8],[N.vfd[0]-1,5.8]],3,'#E2C25A');
  g+=cab([N.sw,[N.sw[0],-6],[N.hmi[0],-6]],ET,1.6)+dots([N.sw,[N.sw[0],-6],[N.hmi[0],-6]],c.dip?1:3,c.dip?'#E0533A':'#E2C25A');
  g+=cab([N.sw,[N.sw[0]-0.6,0.4],[N.sw[0]-0.6,5.5],[N.gw[0]+0.8,5.5]],ET,1.6);
  g+=cab([N.plc,[N.fw[0]+1,0],[N.fw[0]+1,-3.5]],'#3E86C9',1.6)+cab([[N.fw[0]-1,-3.5],[-16,-6]],'#3E86C9',1.6);
  // RS-485 chain
  const mxs=[];for(let k=0;k<Math.min(3,c.nm);k++)mxs.push(-3.5+k*4.2);
  g+=part(7,cab([[N.gw[0],6.2],[N.gw[0],9.3],...mxs.map(x=>[x,9.3])],'#8E6FC1',1.2)+dots([[N.gw[0],9.3],...mxs.map(x=>[x,9.3])],2,c.nt?'#E0533A':'#E2C25A'));
  // nodes
  g+=part(10,boxS(-13,-11,-4.2,-2.8,0,1.6,['#E87A62','#A82820','#D2342A'])+tYp(-12,-2.8,0.6,c.fw?'FW':'BYPASSED',0.8,'#fff'));
  g+=polyS(circ(0,0,2.4,18).map(p=>[-17+p[0],-6.5+p[2]*0.6,0.2]),`fill="#B9D3EC" opacity=".8" ${ES}`)+tYp(-17,-6.5,0.4,'PLANT NETWORK',0.8,'#3A4048');
  g+=part(1,boxS(-9,-6,-1,1,0,5,['#B9C1C9','#8E99A4','#C8CDD2'])+boxS(-8.6,-6.4,0.6,1.1,2.6,4.4,['#3A4048','#2A3036','#3A4048'])+polyS(circ(-7.8,3.6,0.12,8).map(p=>[p[0],1.12,p[2]]),`fill="${S.flt?'#E0533A':'#2F9E5B'}"`)+tYp(-7.5,1.12,2.9,'PLC',0.9,'#E3E6E9'));
  g+=part(2,boxS(-3.2,-1.2,-0.6,0.6,0,1.2,['#2A3036','#1A1F24','#2A3036'])+(()=>{let s='';for(let k=0;k<6;k++){const on=Math.sin(t*20+k*1.7)>-0.3;s+=polyS(circ(-3+k*0.32,0.8,0.08,6).map(p=>[p[0],0.62,p[2]]),`fill="${on?(S.storm?'#E2C25A':'#2F9E5B'):'#1A1F24'}"`);}return s;})()+tYp(-2.2,0.62,0.3,S.sw==='mg'?'MANAGED':'UNMANAGED',0.6,'#C8D0D7'));
  g+=part(3,boxS(7,10,-1,1,0,4,['#B9C1C9','#8E99A4','#C8CDD2'])+boxS(7.4,9.6,0.9,1.1,1,3.6,['#6E5A9C','#5E4691','#7759A8'])+polyS(circ(7.7,3.2,0.14,8).map(p=>[p[0],1.12,p[2]]),`fill="${S.flt?(Math.sin(t*8)>0?'#E0533A':'#1A1F24'):'#2F9E5B'}"`)+(S.flt?tYp(8.5,1.12,4.6,'I/O FAULT',0.9,'#B4235A'):''));
  g+=part(4,boxS(3,5,5,6.5,0,3.5,['#6E9BC9','#3D6A99','#4E7DB0'])+polyS([[3.4,6.52,2.4],[4.6,6.52,2.4],[4.6,6.52,3],[3.4,6.52,3]],`fill="#9FD3B0"`));
  g+=part(5,boxS(-1,0,-7,-6.2,0,2,['#8E99A4','#5B6670','#6E7F90'])+boxS(-2,1,-7.2,-6.8,2,4,['#2A3036','#1A1F24','#2A3036'])+polyS([[-1.8,-6.78,2.2],[0.8,-6.78,2.2],[0.8,-6.78,3.8],[-1.8,-6.78,3.8]],`fill="${c.dip?(Math.sin(t*5)>0?'#E87A62':'#8E99A4'):(S.sw==='un'&&c.rpi<5?'#C8CDD2':'#D9DCDF')}"`)+(c.dip?tYp(-0.5,-6.76,3.0,'IP CONFLICT',0.6,'#B4235A'):''));
  g+=part(6,boxS(-8,-6.6,5,6,0,2,['#DCC06A','#9C7C17','#C9A227'])+tYp(-7.3,6,1,'GW',0.8,'#3A4048'));
  g+=part(8,mxs.map((x,k)=>boxS(x-0.8,x+0.8,9.5,10.4,0,2,['#8EB3D9','#3D6A99','#6E9BC9'])+polyS([[x-0.6,10.42,1.1],[x+0.6,10.42,1.1],[x+0.6,10.42,1.7],[x-0.6,10.42,1.7]],`fill="#1E2A22"`)+tYp(x,10.43,1.25,k===0?(c.ws?'??':S.val.toFixed(0)):'kW',0.6,'#7CFF9E')).join('')+(c.nm>3?tYp(10,9.6,0.6,'+'+(c.nm-3)+' more',0.8,'#5B6670'):''));
  const lastX=mxs[mxs.length-1];g+=part(9,c.nt?tYp(lastX+1.6,9.3,0.6,'NO TERM',0.7,'#B4235A'):`<path d="${path3([[lastX+0.9,9.3,z],[lastX+1.1,9.1,z],[lastX+1.3,9.5,z],[lastX+1.5,9.1,z],[lastX+1.7,9.5,z],[lastX+1.9,9.3,z]])}" fill="none" stroke="#C9A227" stroke-width="1.2"/>`);
  if(c.lap)g+=part(12,boxS(-3.4,-1,2.6,3.8,0,0.2,['#3A4048','#2A3036','#2A3036'])+polyS([[-3.4,2.6,0.2],[-1,2.6,0.2],[-1,2.6,1.6],[-3.4,2.6,1.6]],`fill="${S.storm?'#E87A62':'#8E99A4'}" ${ES}`)+cab([[N.sw[0],0.6],[N.sw[0],2.6]],ET,1.2)+(S.storm?tYp(-2.2,2.6,2.2,'BROADCAST STORM',0.8,'#B4235A'):''));else g+=part(12,'');
  $('dyn').innerHTML=g;}
// ---------- ui ----------
function ui(){const c=cfg();$('rpiV').textContent=c.rpi+' ms';$('nmV').textContent=c.nm;
  $('roIO').textContent=S.flt?'FAULTED (timeout)':(c.cb&&S.tp==='ring'?'OK (ring fault)':'OK');$('roL').textContent=Math.round(S.pps).toLocaleString()+' · '+Math.round(S.load)+'%';$('roM').textContent=Math.round(S.cyc)+' ms · '+(S.err*100).toFixed(1)+'%';
  const fs=flt32(S.val,c.ws);$('roV').textContent=c.ws?(Math.abs(fs.dec)>1e6||Math.abs(fs.dec)<1e-3?fs.dec.toExponential(2):fs.dec.toFixed(1)):S.val.toFixed(1)+' kW';
  const ns=[];let cls='ok';
  if(c.cb){if(S.tp==='ring')ns.push('Cable cut, but the ring supervisor unblocked its standby port within milliseconds: the remote I/O never missed a packet. Ring fault alarm: no redundancy left until it\'s repaired.');else{cls='warn';ns.push(`Cable cut in a star: no packets for over ${Math.round(S.to)} ms, so the connection timed out. The remote I/O has gone to its fault state (outputs off) and the PLC shows an I/O fault.`);}}
  if(S.storm){cls='warn';ns.push('Infected laptop on a flat network: about 50,000 broadcast packets a second swamp the PLC\'s comm module, and I/O connections and the HMI start dropping. Locked switch ports would have kept it out. A firewall alone does not stop a laptop that is plugged in behind it.');}
  else if(c.lap)ns.push('Laptop plugged in, but the locked switch port keeps its traffic off the control network. Still: unknown laptops don\'t belong on control networks.');
  if(c.dip){cls='warn';ns.push('Duplicate IP: the HMI and PLC both claim 192.168.1.10, so switches and devices keep relearning which port it\'s on. Connections drop at random and the HMI freezes.');}
  if(S.load>80&&!S.storm){cls='warn';ns.push(`RPI ${c.rpi} ms is pushing the comm module to ${Math.round(S.load)}%: packets are being dropped. Use the slowest RPI the process allows.`);}
  if(S.sw==='un'&&c.rpi<10){cls='warn';ns.push(`Unmanaged switch: multicast input data (${Math.round(3000/c.rpi)} packets/s) floods every port, including the HMI's. Use managed switches with IGMP snooping.`);}
  if(c.nt){cls='warn';ns.push(`RS-485 terminator missing: signal reflections cause ${(S.err*100).toFixed(0)}% CRC errors; each retry adds a timeout, stretching the poll cycle to ${Math.round(S.cyc)} ms.`);}
  if(c.ws){cls='warn';ns.push(`Word order swapped: the meter sends ${S.val.toFixed(1)} kW high word first, but the PLC is set for low word first, so it decodes the same bits as nonsense. Check the vendor's register map and byte/word order setting.`);}
  if(S.cyc>1000)ns.push(`Modbus poll cycle ${Math.round(S.cyc)} ms: ${c.nm} meters at ${S.bd} baud. Raise the baud rate, read only what you need, or split the chain.`);
  if(!ns.length)ns.push(`Remote I/O updating every ${c.rpi} ms (timeout ${Math.round(S.to)} ms); ${c.nm} Modbus meter${c.nm>1?'s':''} polled every ${Math.round(S.cyc)} ms.`);
  setStatus(ns,cls);}
startLoop(step,draw,chart,ui,1);
select(2,false);
})();
