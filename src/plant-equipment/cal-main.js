const G=3.7;
//@COMMON
//@PROC
initSvg(null);
CO={L:-66,R:66,top:-72,bot:34,gap:11};
const PTS=[0,25,50,75,100];
const S={hp:true,lp:true,eq:false,vent:false,cal:false,meter:false,man:false,P:62,Pt:62,mode:'ok',trim:false,af:[],al:[],run:null,q:[],qt:0,ph:0,dev:[]};
const exp_=p=>4+16*p/100;
function mA(p){let e=S.dev[PTS.indexOf(Math.round(p))]||0;if(!S.trim){if(S.mode==='zero')e+=0.12;if(S.mode==='span')e-=0.0011*p;}else e*=0.3;return exp_(p)+e;}
const outNow=()=>mA(S.P);
PARTS=[
{n:1,name:'DP sensor module',c:'#C8D0D7',a:()=>[1.8,0,8.3],does:'Measures the difference between the high and low side pressures with a capacitance or silicon sensor.',fails:'Overrange from one-sided pressure shifts the zero; drift over time.',tip:'Sensor trim corrects its reading against a reference.',spec:'Range 0–100 inH₂O; ±0.065 % reference accuracy typical.'},
{n:2,name:'Electronics housing and display',c:'#5A86B8',a:()=>[2.6,0,11.6],does:'Converts the reading to 4–20 mA and HART. The display shows mA or engineering units.',fails:'Water in the terminal side; loose loop wiring.',tip:'Keep the covers tight in hazardous areas.',spec:'4–20 mA, HART.'},
{n:3,name:'High-side block valve (H)',c:()=>S.hp?'#2F9E5B':'#C8362A',a:()=>[-1.5,1.9,6.9],does:'Isolates the high-pressure impulse line.',fails:'Leaking or left open while the low side is vented: one-sided pressure.',tip:'First to close, first to open.',spec:'—'},
{n:4,name:'Equalizing valve (E)',c:()=>S.eq?'#2F9E5B':'#C8362A',a:()=>[0,1.9,6.9],does:'Connects the high and low sides so the sensor sees zero differential.',fails:'Opened with both blocks open: process flows through the manifold.',tip:'Never open it with both blocks open. Close it before you apply test pressure.',spec:'—'},
{n:5,name:'Low-side block valve (L)',c:()=>S.lp?'#2F9E5B':'#C8362A',a:()=>[1.5,1.9,6.9],does:'Isolates the low-pressure impulse line.',fails:'Opened before the equalizer is closed.',tip:'Last to close, last to open.',spec:'—'},
{n:6,name:'Impulse lines and orifice taps',c:'#3E86C9',a:()=>[-1.5,-4,8.6],does:'Carry the pressure from each side of the orifice plate to the manifold.',fails:'Plugged, leaking, or gas trapped in a liquid line (page i10).',tip:'Blow down only with the transmitter isolated.',spec:'1/2 in tube.'},
{n:7,name:'Hand pump and pressure calibrator',c:'#E2C25A',a:()=>[6.5,4,1.6],does:'Generates and measures the test pressure: the reference.',fails:'Out of cert, or not accurate enough for the tolerance.',tip:'4:1 accuracy ratio; check the cert date.',spec:'±0.025 % of reading.'},
{n:8,name:'Milliamp meter and HART communicator',c:'#E08A2A',a:()=>[-6,3,2.6],does:'Reads the loop current and talks to the transmitter for trims.',fails:'Meter in the wrong jack opens the loop.',tip:'Use the test terminals so the loop never opens.',spec:'±0.01 mA.'},
{n:9,name:'Test and vent ports',c:'#8E99A4',a:()=>[-2.2,0,6.3],does:'Connect the calibrator and vent the sensor to atmosphere.',fails:'Venting hot or toxic fluid at face height.',tip:'Point vents away and down.',spec:'1/4 NPT.'},
{n:10,name:'Process pipe and orifice flange',c:'#A3ADB7',a:()=>[-4,-5.5,13.8],does:'The flow element creates the differential pressure the transmitter reads.',fails:'Worn orifice edge reads low.',tip:'—',spec:'—'}
];
wireUI();legend();
function onReset(){const r=Math.random();Object.assign(S,{hp:true,lp:true,eq:false,vent:false,cal:false,meter:false,man:false,P:62,Pt:62,mode:r<0.4?'ok':r<0.7?'zero':'span',trim:false,af:[],al:[],run:null,q:[],qt:0,dev:PTS.map(()=>Math.round((Math.random()-0.5)*0.03*1000)/1000)});coDue=true;}
window.__cj=m=>{procReset();S.mode=m;};
const seq=a=>{S.q=S.q.concat(a);};
function runPts(arr){S.run={arr,i:0,t:0};}
const fm=v=>v.toFixed(2);
const errPct=(v,p)=>(v-exp_(p))/16*100;
const judgeTxt=()=>{const e=S.af.map((v,i)=>v-exp_(PTS[i]));return 'Errors (mA): '+e.map(x=>(x>=0?'+':'')+x.toFixed(3)).join(', ');};
const PROC_DONE='FT-210 is back in service. The as-found data goes into the calibration history: if this transmitter keeps drifting the same way, the interval can be shortened or the cause found.';
procInit([
{t:'Before you touch it',ctx:'FT-210 measures feed flow into FIC-210, the flow controller on heater H-100\'s feed. Its signal also goes to a low-flow trip.',opts:[
  {t:'Ask the operator to put FIC-210 in manual, and have the low-flow trip bypassed under the plant\'s procedure',ok:true,why:'Once isolated, the transmitter reads zero flow. In auto the controller would drive the valve wide open, and the trip would shut the heater down.'},
  {t:'Just start: it\'s only ten minutes',why:'The moment you equalize, the DCS sees zero flow: the controller opens the valve fully and the low-flow trip shuts down the heater.'},
  {t:'Put the DCS input in simulation yourself from the engineering station',why:'The process belongs to operations. Changes to the control system go through the operator and the bypass procedure.'}],
  go:()=>{S.man=true;},rec:'Operator placed FIC-210 in manual; low-flow trip bypassed under permit.'},
{t:'Isolate the transmitter',ctx:'The three-valve manifold has H (high-side block), E (equalizer) and L (low-side block). H and L are open, E is closed.',opts:[
  {t:'Close H, open E, close L, then vent through the test ports',ok:true,why:'The sensor never sees pressure on one side only, and the process never flows through the manifold.'},
  {t:'Close L and H, then vent, with E still closed',why:'Pressure is trapped on each side of the sensor. Vent one side first and the full static pressure sits on the other: overrange and a shifted zero. Open E before you close the second block.'},
  {t:'Open E first, then close H and L',why:'With both blocks open, E connects the two orifice taps: process flows through the manifold, and the impulse lines can drain or flash.'}],
  go:()=>{seq([[()=>S.hp=false,0.7],[()=>S.eq=true,0.7],[()=>S.lp=false,0.7],[()=>{S.vent=true;S.Pt=0;},0.5]]);},wait:()=>S.q.length>0,waitT:'Operating the manifold…',rec:'Isolated: H closed, E opened, L closed; vented.'},
{t:'Connect the test equipment',ctx:'The transmitter reads 0 inH₂O with both sides vented.',opts:[
  {t:'Close E, calibrator hose to the high-side test port, low side left vented; meter on the test terminals and the HART communicator on the loop',ok:true,why:'E must be closed: if it is open, the pressure goes to both sides and out of the low side vent. Pressure on the high side with the low side at atmosphere is a true differential, and the test terminals read the loop current without opening it.'},
  {t:'Calibrator hose to the low-side test port',why:'Pressure on the low side is negative differential: the output goes below 4 mA.'},
  {t:'Use shop air through a regulator and read the regulator gauge',why:'A shop gauge is good to 1–2 %: it can\'t check a ±0.25 % tolerance. The reference needs to be about four times better (4:1).'}],
  go:()=>{S.eq=false;S.cal=true;S.meter=true;coDue=true;},rec:'Equalizer closed for the test. Calibrator (cert in date, ±0.025 %) on the high-side port, low side vented; meter on the test terminals; HART communicator connected.'},
{t:'As-found',ctx:'Tolerance is ±0.25 % of span: ±0.04 mA.',opts:[
  {t:'Apply 0, 25, 50, 75 and 100 % and record the output at each point before adjusting anything',ok:true,why:'That\'s the as-found: what the plant was really getting. It goes in the record whatever you do next.'},
  {t:'Check zero only: if it reads 4.00 mA, it\'s good',why:'Zero can be perfect while the span is off: 100 % could still read wrong.'},
  {t:'Trim the zero first so the readings come out clean, then record',why:'Then the record shows no error, nobody knows how wrong it was, and drift trends are lost.'}],
  go:()=>{S.af=[];runPts('af');},wait:()=>!!S.run,waitT:'Running the five points…',rec:()=>'As-found (mA): '+S.af.map(fm).join(', ')+'.'},
{t:'Judge the as-found',ctx:()=>`Expected 4, 8, 12, 16 and 20 mA. ${judgeTxt()}. The limit is ±0.04 mA.`,opts:()=>{const m=S.mode,e=S.af.map((v,i)=>v-exp_(PTS[i]));const w=`Look again. ${judgeTxt()}.`;return [
  {t:'Every point is inside ±0.04 mA: it passes as found',ok:m==='ok',why:m==='ok'?'The largest error is '+Math.max(...e.map(Math.abs)).toFixed(3)+' mA, inside 0.04.':w+' At least one is outside ±0.04 mA.'},
  {t:'Zero shift: every point is off by about the same amount',ok:m==='zero',why:m==='zero'?'About +0.12 mA at every point: the whole curve is shifted up. A zero (lower) trim will fix it.':w},
  {t:'Span error: the error grows with pressure',ok:m==='span',why:m==='span'?'Near zero at 0 %, about −0.11 mA at 100 %: the slope is wrong. An upper sensor trim will fix it.':w}];},
  rec:()=>({ok:'Result: passed as found.',zero:'Result: failed as found, zero shift about +0.12 mA (+0.75 %).',span:'Result: failed as found, span error about −0.11 mA at 100 % (−0.69 %).'})[S.mode]},
{t:'Adjust?',ctx:()=>S.mode==='ok'?'It passed.':'It failed. You have the calibrator on the high side and the communicator connected.',opts:()=>S.mode==='ok'?[
  {t:'Leave it alone: it\'s within tolerance',ok:true,why:'Adjusting an instrument that passed adds risk and erases the drift you\'d want to see next time.'},
  {t:'Trim it anyway to get it perfect',why:'Every adjustment is a chance to make a mistake, and it hides the drift trend. If it passes, leave it.'},
  {t:'Re-range LRV and URV slightly to center it',why:'Re-ranging changes what 4 and 20 mA mean. The DCS range no longer matches.'}]:[
  {t:'Sensor trim with the communicator: lower trim at 0 inH₂O, upper trim at 100 inH₂O, the calibrator as the reference',ok:true,why:'Sensor trim makes the transmitter read pressure correctly. The range (0–100) stays the same as the DCS.'},
  {t:'Re-range LRV and URV until the output matches',why:'That hides a sensor error by changing what 4 and 20 mA mean: the transmitter now disagrees with the DCS range.'},
  {t:'Output (D/A) trim until the meter reads right',why:'The communicator\'s PV is wrong too, so the error is in the sensor, not the mA circuit. Output trim would leave the PV wrong.'}],
  go:()=>{if(S.mode!=='ok')S.trim=true;},rec:()=>S.mode==='ok'?'No adjustment made.':'Sensor trim performed (lower at 0, upper at 100 inH₂O).'},
{t:'As-left',ctx:'',opts:[
  {t:'Run the five points again and record the as-left',ok:true,why:'Proof that it\'s right as it goes back into service.'},
  {t:'Skip it: the trim fixed it',why:'A trim done at the wrong pressure or with a leak in the hose looks fine until you check. No as-left, no proof.'},
  {t:'Check 50 % only',why:'One point can\'t show zero or span.'}],
  go:()=>{S.al=[];runPts('al');},wait:()=>!!S.run,waitT:'Running the five points…',rec:()=>'As-left (mA): '+S.al.map(fm).join(', ')+'.'},
{t:'Return to service',ctx:'Calibrator and meter are off, vents closed. Now the manifold: H, E and L are all closed.',opts:[
  {t:'Open E, open H, close E, open L',ok:true,why:'E is open, so H pressurizes both sides equally. Then E closes and L opens: no one-sided pressure, no flow through the manifold.'},
  {t:'Leave E closed, open H, then open L',why:'With E and L closed, opening H puts full static pressure on one side of the sensor.'},
  {t:'Open E, H and L, then close E',why:'With both blocks open and E open, process flows through the manifold from tap to tap.'}],
  go:()=>{S.cal=false;S.meter=false;S.vent=false;coDue=true;seq([[()=>S.eq=true,0.7],[()=>S.hp=true,0.7],[()=>S.eq=false,0.7],[()=>{S.lp=true;S.Pt=62;},0.7]]);},wait:()=>S.q.length>0,waitT:'Operating the manifold…',rec:'Returned to service: E opened, H opened, E closed, L opened; no leaks at the test ports.'},
{t:'Hand it back',ctx:()=>`FT-210 reads ${fm(outNow())} mA, about 62 % DP.`,opts:[
  {t:'Compare with the DCS reading, then tell the operator it\'s back; they return FIC-210 to auto and remove the trip bypass',ok:true,why:'Operations control the process and close the bypass, so they know the trip is live again.'},
  {t:'Put FIC-210 back in auto yourself',why:'Control moves belong to the operator, who knows what the process is doing right now.'},
  {t:'Leave it in manual: operations will notice',why:'A loop left in manual and a trip left bypassed are two of the most common causes of incidents after maintenance.'}],
  go:()=>{S.man=false;},rec:'DCS agrees with the field reading. Operator returned FIC-210 to auto and removed the trip bypass.'},
{t:'Close out',ctx:'',opts:[
  {t:'Record as-found and as-left at every point, calibrator ID and cert date, what was adjusted, and put a calibration sticker on',ok:true,why:'As-found data shows drift over time; the calibrator ID makes the work traceable.'},
  {t:'Record as-left only, since that\'s how it is now',why:'Without as-found nobody can see drift, decide the interval or assess what the process saw.'},
  {t:'Write "Calibrated, OK"',why:'No numbers, no traceability.'}],
  rec:'Calibration sticker fitted; record filed with calibrator ID and cert date.'}
]);
function onStep(){coDue=true;}
// ---------- sim ----------
function step(dt){S.ph+=dt;
  if(S.q.length){S.qt+=dt;if(S.qt>=S.q[0][1]){S.q[0][0]();S.q.shift();S.qt=0;}}
  if(S.run){const r=S.run;r.t+=dt;S.Pt=PTS[r.i];if(r.t>1.3&&Math.abs(S.P-S.Pt)<0.3){S[r.arr].push(Math.round(mA(PTS[r.i])*1000)/1000);r.i++;r.t=0;if(r.i>=PTS.length){S.run=null;S.Pt=0;}}}
  const tgt=S.hp&&S.lp&&!S.eq?62+Math.sin(S.ph*1.3)*0.8:S.cal?S.Pt:0;S.P+=(tgt-S.P)*Math.min(1,dt*3);
}
// ---------- drawing ----------
const VC=o=>o?['#5FBF85','#24804A','#2F9E5B']:['#E87A62','#B4235A','#C8362A'];
function valve(n,x,open){const c=VC(open)[2];return part(n,polyS(yCyl(x,6.7,0.17,0.9,1.9),`fill="#A3ADB7" ${ES}`)+(open?polyS(yCyl(x,6.7,0.16,1.9,2.6),`fill="${c}" ${ES}`)+polyS(xCyl(x-0.75,x+0.75,2.6,6.7,0.16),`fill="${c}" ${ES}`):polyS(xCyl(x-0.75,x+0.75,1.9,6.7,0.16),`fill="${c}" ${ES}`)));}
function draw(){let g='';const lc='#3E86C9';
  g+=polyS([[-9,-7,0],[9,-7,0],[9,7,0],[-9,7,0]],`fill="currentColor" opacity=".05"`);
  // process pipe and orifice flanges
  g+=part(10,polyS(xCyl(-6,-0.5,-5.5,12.6,1.2),`fill="#A3ADB7" ${ES}`)+polyS(xCyl(-0.5,0.5,-5.5,12.6,2.1),`fill="#8E99A4" ${ES}`)+polyS(xEnd(0.5,-5.5,12.6,2.1),`fill="#B9C1C9" ${ES}`)+polyS(xCyl(0.5,6,-5.5,12.6,1.2),`fill="#A3ADB7" ${ES}`)+polyS(xEnd(6,-5.5,12.6,1.2),`fill="#C8D0D7" ${ES}`)+`<path d="${path3([[-1.7,-5.5,13.2],[1.7,-5.5,13.2]])}" stroke="#3E86C9" stroke-width="1.2" stroke-dasharray="2 2"/>`);
  g+=part(6,pipe([[-0.35,-4.4,11.4],[-1.5,-4,10.4],[-1.5,-4,6.7],[-1.5,-0.9,6.7]],S.hp?lc:'#A3ADB7',1.8)+pipe([[0.35,-4.4,11.4],[1.5,-4,10.4],[1.5,-4,6.7],[1.5,-0.9,6.7]],S.lp?lc:'#A3ADB7',1.8)+tYp(-2.2,-4,9.2,'H',0.9,'currentColor')+tYp(2.2,-4,9.2,'L',0.9,'currentColor'));
  g+=polyS(zCyl(0,0,0.4,0,6),`fill="#7E8893" ${ES}`)+polyS(zEnd(0,0,6,0.4),`fill="#A3ADB7" ${ES}`)+boxS(-0.8,0.8,-0.8,0.8,0,0.3,['#5B6670','#3A4048','#4A5058']);
  g+=part(9,polyS(xCyl(-2.7,-2.2,0,6.3,0.28),`fill="#8E99A4" ${ES}`)+polyS(xCyl(2.2,2.7,0,6.3,0.28),`fill="#8E99A4" ${ES}`)+polyS(xEnd(2.7,0,6.3,0.28),`fill="${S.vent?'#2A3036':'#B9C1C9'}" ${ES}`));
  g+=boxS(-2.2,2.2,-0.9,0.9,6,7.4,['#C8D0D7','#A3ADB7','#B9C1C9'])+tYp(-1.5,0.92,7.05,'H',0.6,'#2A3036')+tYp(0,0.92,7.05,'E',0.6,'#2A3036')+tYp(1.5,0.92,7.05,'L',0.6,'#2A3036');
  g+=valve(3,-1.5,S.hp)+valve(4,0,S.eq)+valve(5,1.5,S.lp);
  g+=part(1,boxS(-1.8,1.8,-1.1,1.1,7.4,9.2,['#C8D0D7','#A3ADB7','#B9C1C9'])+boxS(-0.5,0.5,-0.5,0.5,9.2,9.6,['#A3ADB7','#7E8893','#8E99A4']));
  const o=outNow();
  g+=part(2,polyS(xCyl(-2.6,2.6,0,11,1.5),`fill="#5A86B8" ${ES}`)+polyS(xEnd(2.6,0,11,1.5),`fill="#7FA6D0" ${ES}`)+polyS([[2.62,-0.9,10.4],[2.62,0.9,10.4],[2.62,0.9,11.6],[2.62,-0.9,11.6]],`fill="#C9E4C4" ${ES}`)+tXp(2.63,0,10.75,fm(o),0.75,'#1A2A1A')+tYp(-1.6,1.25,8.0,'FT-210',0.55,'#2A3036'));
  if(S.cal)g+=part(7,pipe([[5.5,4.5,1.5],[4.2,3,1.2],[-3.6,1.5,2],[-3.6,0.6,6.3],[-2.7,0,6.3]],'#E2C25A',0.9)+boxS(5,8.2,3,5.6,0,1.5,['#3A4048','#2A3036','#3A4048'])+polyS([[5.4,5.62,0.3],[7.8,5.62,0.3],[7.8,5.62,1.2],[5.4,5.62,1.2]],`fill="#C9E4C4" ${ES}`)+tYp(6.6,5.62,0.55,S.P.toFixed(2),0.65,'#1A2A1A')+polyS(zCyl(4,5.2,0.45,0,2.8),`fill="#C9A227" ${ES}`)+polyS(zEnd(4,5.2,2.8,0.45),`fill="#E2C25A" ${ES}`));
  else g+=part(7,'');
  if(S.meter)g+=part(8,`<path d="${path3([[-6,3,2.4],[-4.5,1.5,6],[-2.62,0.4,11.4]])}" fill="none" stroke="#C8362A" stroke-width=".7"/><path d="${path3([[-5.6,3,2.4],[-4.2,1.3,5.6],[-2.62,-0.4,10.6]])}" fill="none" stroke="#2A3036" stroke-width=".7"/>`+boxS(-7.2,-5,2,4,0,2.6,['#E08A2A','#B06A1A','#C97A22'])+polyS([[-7,4.02,1.2],[-5.2,4.02,1.2],[-5.2,4.02,2.2],[-7,4.02,2.2]],`fill="#C9E4C4" ${ES}`)+tYp(-6.1,4.02,1.45,fm(o),0.65,'#1A2A1A'));
  else g+=part(8,'');
  $('dyn').innerHTML=g;}
// ---------- chart ----------
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 280 360':'0 0 560 190');const ox=nar?-290:0,oy=nar?170:0;
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="10" fill="currentColor"><text x="10" y="16" font-weight="700">FT-210  0–100 inH₂O = 4–20 mA</text>`;
  g+=`<text x="10" y="38" opacity=".7">%</text><text x="60" y="38" opacity=".7">exp</text><text x="120" y="38" opacity=".7">found</text><text x="200" y="38" opacity=".7">left</text>`;
  PTS.forEach((p,i)=>{const y=60+i*24,f=S.af[i],l=S.al[i];const cell=(x,v)=>{if(v==null)return `<text x="${x}" y="${y}" opacity=".4">—</text>`;const ok=Math.abs(v-exp_(p))<=0.04;return `<rect x="${x-4}" y="${y-13}" width="66" height="18" rx="3" fill="${ok?'#2F9E5B':'#C8362A'}" opacity=".18"/><text x="${x}" y="${y}">${v.toFixed(3)}</text>`;};
    g+=`<text x="10" y="${y}" font-weight="700">${p}</text><text x="60" y="${y}">${fm(exp_(p))}</text>`+cell(120,f)+cell(200,l);});
  const x0=310,x1=545,y0=30,y1=170,Y=e=>(y0+y1)/2-e/1.2*(y1-y0)/2,Xp=p=>x0+p/100*(x1-x0);
  g+=`<g transform="translate(${ox},${oy})"><text x="${x0}" y="16" font-weight="700">Error, % of span</text><rect x="${x0}" y="${Y(0.25)}" width="${x1-x0}" height="${Y(-0.25)-Y(0.25)}" fill="#2F9E5B" opacity=".14"/><line x1="${x0}" y1="${Y(0)}" x2="${x1}" y2="${Y(0)}" stroke="currentColor" opacity=".4"/>`;
  [1,0.5,-0.5,-1].forEach(e=>g+=`<text x="${x0-4}" y="${Y(e)+3}" text-anchor="end" font-size="8" opacity=".6">${e>0?'+':''}${e}</text>`);
  g+=`<text x="${x1}" y="${Y(0.25)-3}" text-anchor="end" font-size="8" fill="#2F9E5B">±0.25</text>`;
  [['af','#C8362A'],['al','#2F9E5B']].forEach(([k,c])=>{const a=S[k];if(a.length>1)g+=`<path d="${a.map((v,i)=>(i?'L':'M')+Xp(PTS[i]).toFixed(1)+','+Y(Math.max(-1.2,Math.min(1.2,errPct(v,PTS[i])))).toFixed(1)).join('')}" fill="none" stroke="${c}" stroke-width="1.6"/>`;a.forEach((v,i)=>g+=`<circle cx="${Xp(PTS[i]).toFixed(1)}" cy="${Y(Math.max(-1.2,Math.min(1.2,errPct(v,PTS[i])))).toFixed(1)}" r="3" fill="${c}"/>`);});
  g+=`<text x="${x0}" y="${y1+16}" font-size="9" fill="#C8362A">● as-found</text><text x="${x0+90}" y="${y1+16}" font-size="9" fill="#2F9E5B">● as-left</text>`;
  $('chart').innerHTML=g+'</g></g>';}
function ui(){$('roStep').textContent=PR.done?'Done':(PR.i+1)+' / '+PR.steps.length;$('roMis').textContent=PR.mist;$('roP').textContent=S.P.toFixed(1)+' inH₂O';$('roA').textContent=fm(outNow())+' mA';procWait();
  const n=[];let cls='ok';if(PR.done)n.push('Done. Start over for another transmitter: the as-found changes each run.');else if(S.run)n.push(`Applying ${S.Pt} inH₂O…`);else n.push(PR.ok?'Read the result, then go to the next step.':'Choose what you would do next.');
  if(S.man&&!PR.done)n.push('FIC-210 in manual.');if(PR.mist>0&&!PR.done){cls='warn';n.push(`${PR.mist} mistake${PR.mist>1?'s':''} so far.`);}setStatus(n,cls);}
startLoop(step,draw,chart,ui,2);
select(4,false);
})();
