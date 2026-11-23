// ---------- whole-plant scenario engine (shared by scenario pages) ----------
// page defines: VARS [{k,name,unit,lo,hi,sp,norm,col,noise,tau}], FAULTS {k:{name,call,tgt:{var:val|fn(t)},alarms:[...]}},
// CHECKS {k:{label,txt:()=>string}}, REPAIRS [[value,label,whyIfWrong]], OFFSPEC(v)=>bool, onFix(k)
const SN={f:null,fixed:false,t:0,job:0,checks:new Set(),wrong:0,log:[],off:0,v:{},H:{},ph:0,score:0};
const scF=k=>!SN.fixed&&SN.f===k;
function scInit(){VARS.forEach(o=>{SN.v[o.k]=o.norm;SN.H[o.k]=[];});
  $('checks').innerHTML=Object.entries(CHECKS).map(([k,c])=>`<button class="btn" type="button" data-c="${k}">${c.label}</button>`).join('');
  $('dg').innerHTML='<option value="">— choose —</option>'+REPAIRS.map(r=>`<option value="${r[0]}">${r[1]}</option>`).join('');
  $('checks').querySelectorAll('[data-c]').forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.c;SN.checks.add(c);scLog('▸ '+CHECKS[c].txt());}));
  $('bNew').addEventListener('click',()=>scNew());
  $('bFix').addEventListener('click',()=>{const d=$('dg').value;if(!d||SN.fixed)return;const r=REPAIRS.find(x=>x[0]===d);
    if(d===SN.f){SN.fixed=true;SN.score++;{const B=document.body.dataset;B.fix=(+(B.fix||0))+1;B.fixc=(+(B.fixc||0))+(SN.wrong===0?1:0);}scLog(`✔ Fixed: ${FAULTS[d].name}. ${SN.checks.size} checks, ${SN.wrong} wrong repair${SN.wrong===1?'':'s'}. Watch the trends settle.`);if(typeof onFix==='function')onFix(d);}
    else{SN.wrong++;scLog('✘ '+(r[2]||`Did "${r[1]}": no change. That wasn't it.`));}});
  scNew();}
function scNew(force){const ks=Object.keys(FAULTS);let f=force;if(!f)do{f=ks[Math.floor(Math.random()*ks.length)];}while(f===SN.f&&SN.job>0);
  Object.assign(SN,{f,fixed:false,t:0,checks:new Set(),wrong:0,off:0});VARS.forEach(o=>{SN.H[o.k]=[];SN.v[o.k]=o.norm;});SN.job++;
  SN.log=['Call: '+FAULTS[f].call];$('dg').value='';$('call').textContent=FAULTS[f].call;if(typeof onNew==='function')onNew(f);coDue=true;}
window.__sc=f=>scNew(f);
const scLog=m=>{SN.log.push(m);if(SN.log.length>10)SN.log.shift();};
function scTarget(o){const fl=!SN.fixed&&FAULTS[SN.f].tgt[o.k];const v=fl!=null&&fl!==false?fl:o.norm;return typeof v==='function'?v(SN.t):v;}
let scHt=0;
function scStep(dt){SN.t+=dt;SN.ph+=dt;VARS.forEach(o=>{const tg=scTarget(o);SN.v[o.k]+=(tg-SN.v[o.k])*Math.min(1,dt/(o.tau||4));});
  if(OFFSPEC(SN.v))SN.off+=dt;scHt+=dt;if(scHt>0.5){scHt=0;const qt=(!SN.fixed&&FAULTS[SN.f].quiet)||[];VARS.forEach(o=>{const a=SN.H[o.k];a.push(SN.v[o.k]+(qt.includes(o.k)?0:(Math.random()-0.5)*(o.noise||0)));if(a.length>120)a.shift();});}}
const scAlarms=()=>SN.fixed?[]:(FAULTS[SN.f].alarms||[]).filter(a=>typeof a==='string'?SN.t>4:a[1]());
const scWrap=(s,n)=>{const out=[];let line='';s.split(' ').forEach(w=>{if((line+' '+w).length>n){out.push(line);line=w;}else line=line?line+' '+w:w;});if(line)out.push(line);return out;};
const scEsc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function scChart(title){const nar=$('chart').clientWidth<520,W=nar?320:560;const nT=VARS.length;
  const tw=nar?W-20:250,th=nar?40:Math.min(52,Math.floor((200-nT*20)/nT)+8),gap=th+20;const hmiH=nar?nT*gap+150:Math.max(nT*gap+12,210);
  let g=`<g font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor"><rect x="0" y="0" width="${W}" height="${hmiH}" rx="6" fill="#D5D8DC" opacity=".55"/>`;
  VARS.forEach((o,i)=>{const x=10,y=18+i*gap;g+=`<text x="${x}" y="${y-4}" font-weight="700" fill="#2A3036">${o.name} (${o.unit}) <tspan font-weight="400">${SN.v[o.k].toFixed(o.dp??0)}</tspan></text><rect x="${x}" y="${y}" width="${tw}" height="${th}" fill="#ECEEF0" stroke="#A3ADB7"/>`;
    if(o.sp!=null){const yy=y+th-(o.sp-o.lo)/(o.hi-o.lo)*th;g+=`<line x1="${x}" y1="${yy.toFixed(1)}" x2="${x+tw}" y2="${yy.toFixed(1)}" stroke="#5B6670" stroke-dasharray="4 3"/>`;}
    g=trend(g,SN.H[o.k],x,x+tw,y,y+th,o.lo,o.hi,o.col,1.8);g+=`<text x="${x+tw-2}" y="${y+9}" text-anchor="end" fill="#5B6670" font-size="8">${o.hi}</text><text x="${x+tw-2}" y="${y+th-3}" text-anchor="end" fill="#5B6670" font-size="8">${o.lo}</text>`;});
  const ax=nar?10:278,ay=nar?18+nT*gap+6:18;const al=scAlarms();
  g+=`<text x="${ax}" y="${ay}" font-weight="700" fill="#2A3036">${title} · Alarms (${al.length})</text>`;
  al.slice(0,6).forEach((a,i)=>{const m=typeof a==='string'?a:a[0];const hi=/TRIP|LOW LOW|HIGH HIGH|FAIL/.test(m);g+=`<rect x="${ax}" y="${ay+6+i*14}" width="10" height="10" fill="${hi?'#C8362A':'#E2C25A'}"/><text x="${ax+16}" y="${ay+15+i*14}" fill="#2A3036">${scEsc(m)}</text>`;});
  if(!al.length)g+=`<text x="${ax}" y="${ay+16}" fill="#5B6670">None</text>`;
  if(typeof hmiExtra==='function')g+=hmiExtra(ax,ay+100,nar);
  g+=`<text x="10" y="${hmiH+18}" font-weight="700">Field log</text>`;let yy=hmiH+32;const lines=[];SN.log.forEach((m,i)=>scWrap(m,nar?52:100).forEach((l,j)=>lines.push([l,j===0&&i>0])));
  lines.slice(-16).forEach(([l,gp],i)=>{if(gp&&i)yy+=3;g+=`<text x="10" y="${yy}" font-size="8.6">${scEsc(l)}</text>`;yy+=11;});
  $('chart').setAttribute('viewBox',`0 0 ${W} ${Math.max(hmiH+60,yy+6)}`);$('chart').innerHTML=g+'</g>';}
function scUi(){const n=[];let cls='ok';if(SN.fixed)n.push('Fixed. Press New shift for another fault.');else n.push('Investigate with the checks, then choose a repair. Wrong repairs cost time and money.');if(SN.wrong){cls='warn';n.push(`${SN.wrong} wrong repair${SN.wrong>1?'s':''}.`);}setStatus(n,cls);}
