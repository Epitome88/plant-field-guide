const G=3.4;
//@COMMON
initSvg(null);
CO={L:-64,R:66,top:-50,bot:30,gap:10.5};
const TYPES={fil:'Fillet',sq:'Square groove',v:'V-groove',bev:'Bevel groove'};
const SIZES=['1/4','5/16','3/8','1/2'];
const S={mode:'build',w:{t:'fil',side:'arrow',size:'5/16',int:false,field:false,cont:'none',ang:60,ro:'1/8'},q:null,score:0,n:0,msg:'',ph:0};
PARTS=[
{n:1,name:'Member 1',c:'#A3ADB7',a:()=>S.w.t==='fil'||S.w.t==='bev'?[-6,0,5]:[-6,-3,0.6],does:'One of the parts being joined.',fails:'—',tip:'On a bevel groove, the arrow points at the member that gets beveled (the arrow has a break toward it).',spec:'3/8 in plate.'},
{n:2,name:'Member 2',c:'#8E99A4',a:()=>S.w.t==='fil'||S.w.t==='bev'?[6,4,0.6]:[6,3,0.6],does:'The other part.',fails:'—',tip:'—',spec:'—'},
{n:3,name:'Arrow-side weld',c:'#E08A2A',a:()=>wPos(1),does:'Symbol below the reference line: weld on the side the arrow touches.',fails:'Welding the wrong side is the classic misread.',tip:'Below the line = arrow side. Remember: "below = beneath the arrow".',spec:'—'},
{n:4,name:'Other-side weld',c:'#3E86C9',a:()=>wPos(-1),does:'Symbol above the reference line: weld on the opposite side from the arrow.',fails:'—',tip:'Above the line = other side.',spec:'—'},
{n:5,name:'Arrow (leader)',c:'#2A3036',a:()=>arrowTip(),does:'Points to the joint and defines the arrow side.',fails:'—',tip:'Follow it to the exact joint: drawings often have several joints close together.',spec:'—'},
{n:6,name:'Groove preparation',c:'#C9A227',a:()=>[0,0.5,0.62],does:'The bevel or square edge that lets the weld reach full depth.',fails:'Wrong angle or root opening: lack of fusion or burn-through.',tip:'Groove angle and root opening go inside or beside the symbol.',spec:()=>S.w.t==='v'?`${S.w.ang}° included, ${S.w.ro} in root opening.`:S.w.t==='bev'?`${S.w.ang/2}° bevel, ${S.w.ro} in root opening.`:'—'}
];
wireUI();legend();
const isT=()=>S.w.t==='fil'||S.w.t==='bev';
function wPos(s){return isT()?[0,s*0.6,1.2]:[0,0,s>0?0.75:-0.15];}
function arrowTip(){return isT()?[3,0.5,1.0]:[3,0,0.65];}
function sides(w){return w.side==='both'?[1,-1]:[w.side==='arrow'?1:-1];}
function segs(w){return w.int?[[-7,-5],[-1,1],[5,7]]:[[-8,8]];}
// ---------- drawing ----------
function draw(){let g='';const w=S.mode==='quiz'&&!S.q.done?null:S.w;const ss=w?sides(w):[];const ghost=ss.includes(-1);
  g+=polyS([[-10,-7,0],[10,-7,0],[10,7,0],[-10,7,0]],`fill="currentColor" opacity=".04"`);
  if(isT()){
    g+=part(2,boxS(-8,8,-5,5,0,0.6,['#A3ADB7','#7E8893','#8E99A4']));
    if(w)ss.filter(s=>s<0).forEach(s=>g+=weld(w,s));
    const bev=S.w.t==='bev';const op=ghost?'opacity=".5"':'';
    let st=boxS(-8,8,-0.3,0.3,bev?0.9:0.6,5,['#C8D0D7','#A3ADB7','#B9C1C9']);if(bev)st+=polyS([[-8,0.3,0.9],[8,0.3,0.9],[8,-0.3,0.6],[-8,-0.3,0.6]],`fill="#C9A227" ${ES}`);
    g+=part(1,`<g ${op}>${st}</g>`)+part(6,'');
    if(w)ss.filter(s=>s>0).forEach(s=>g+=weld(w,s));}
  else{const v=S.w.t==='v';const op=ghost?'opacity=".5"':'';
    if(w)ss.filter(s=>s<0).forEach(s=>g+=weld(w,s));
    const plate=(sg)=>{const y0=sg*0.06,ye=sg*5;const pr=v?[[y0,0],[ye,0],[ye,0.6],[sg*0.55,0.6],[y0,0.12]]:[[y0,0],[ye,0],[ye,0.6],[y0,0.6]];
      let s='';const L=-8,R=8;s+=polyS(pr.map(([y,z])=>[R,y,z]),`fill="#B9C1C9" ${ES}`);for(let i=0;i<pr.length;i++){const a=pr[i],b=pr[(i+1)%pr.length];s+=polyS([[L,a[0],a[1]],[R,a[0],a[1]],[R,b[0],b[1]],[L,b[0],b[1]]],`fill="${i===3&&v?'#C9A227':'#A3ADB7'}" ${ES}`);}return s;};
    g+=part(2,`<g ${op}>${plate(1)}</g>`)+part(1,`<g ${op}>${plate(-1)}</g>`)+part(6,'');
    if(w)ss.filter(s=>s>0).forEach(s=>g+=weld(w,s));}
  const tp=arrowTip(),tl=[tp[0]+5,tp[1]+5,tp[2]+5];g+=part(5,`<path d="${path3([tl,tp])}" stroke="#2A3036" stroke-width="1.2"/>`+polyS([tp,[tp[0]+0.9,tp[1]+0.5,tp[2]+0.9],[tp[0]+0.5,tp[1]+0.9,tp[2]+0.9]],`fill="#2A3036"`)+`<path d="${path3([tl,[tl[0]+6,tl[1]-6,tl[2]]])}" stroke="#2A3036" stroke-width="1.2"/>`+(w&&w.field?`<path d="${path3([tl,[tl[0],tl[1],tl[2]+2.4],[tl[0]+1.2,tl[1]-1.2,tl[2]+2],[tl[0],tl[1],tl[2]+1.6]])}" fill="#C8362A" stroke="#2A3036" stroke-width=".8"/>`:''));
  $('dyn').innerHTML=g;}
function weld(w,s){const L=({'1/4':0.25,'5/16':0.3125,'3/8':0.375,'1/2':0.5})[w.size]*2.4,col=s>0?'#E08A2A':'#3E86C9',cv=w.cont==='convex'?0.25:w.cont==='flat'?-0.02:0.08;let o='';
  segs(w).forEach(([a,b])=>{if(isT()){const y=s*0.3;const pts=[[a,y+s*L,0.6],[b,y+s*L,0.6],[b,y+s*(L/2+cv),0.6+L/2+cv],[b,y,0.6+L],[a,y,0.6+L],[a,y+s*(L/2+cv),0.6+L/2+cv]];o+=polyS(pts,`fill="${col}" ${ES}`)+polyS([[b,y+s*L,0.6],[b,y,0.6+L],[b,y,0.6],[b,y,0.6]],`fill="${col}" ${ES}`);}
    else{const z=s>0?0.6:0,h=s>0?0.12+cv:-0.12-cv,wd=S.w.t==='v'?0.62:0.25;const zz=s>0?z:0;o+=polyS([[a,-wd,zz],[b,-wd,zz],[b,0,zz+h],[a,0,zz+h]],`fill="${col}" ${ES}`)+polyS([[a,0,zz+h],[b,0,zz+h],[b,wd,zz],[a,wd,zz]],`fill="${col}" ${ES}`);}});
  return part(s>0?3:4,o);}
// ---------- symbol ----------
function symbol(w,x0,y0){let g='';const L=200,xm=x0+100;g+=`<line x1="${x0}" y1="${y0}" x2="${x0+L}" y2="${y0}" stroke="currentColor" stroke-width="2"/><line x1="${x0}" y1="${y0}" x2="${x0-40}" y2="${y0+44}" stroke="currentColor" stroke-width="2"/><path d="M${x0-40},${y0+44} l4,-14 l8,6 z" fill="currentColor"/>`;
  g+=`<path d="M${x0+L},${y0} l18,-14 M${x0+L},${y0} l18,14" stroke="currentColor" stroke-width="2" fill="none"/>`;
  if(w.field)g+=`<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y0-30}" stroke="currentColor" stroke-width="2"/><path d="M${x0},${y0-30} l18,6 l-18,6 z" fill="currentColor"/>`;
  sides(w).forEach(s=>{const d=s>0?1:-1;// below for arrow side
    const sym=w.t==='fil'?`M${xm},${y0} l0,${16*d} l16,${-16*d}`:w.t==='sq'?`M${xm},${y0} l0,${16*d} M${xm+8},${y0} l0,${16*d}`:w.t==='v'?`M${xm-12},${y0+16*d} l12,${-16*d} l12,${16*d}`:`M${xm},${y0} l0,${16*d} M${xm},${y0} l14,${16*d}`;
    g+=`<path d="${sym}" stroke="currentColor" stroke-width="2" fill="none"/>`;
    const ty=y0+(d>0?30:-22);g+=`<text x="${xm-16}" y="${y0+(d>0?14:-5)}" text-anchor="end" font-size="13">${w.size}${w.t!=='fil'?'':''}</text>`;
    if(w.int)g+=`<text x="${xm+26}" y="${y0+(d>0?14:-5)}" font-size="13">2-6</text>`;
    if(w.t==='v'||w.t==='bev')g+=`<text x="${xm+(w.t==='v'?0:7)}" y="${y0+(d>0?38:-26)}" text-anchor="middle" font-size="11">${w.t==='v'?w.ang:w.ang/2}°</text><text x="${xm+(w.t==='v'?0:7)}" y="${y0+(d>0?28:-14)}" text-anchor="middle" font-size="10">${w.ro}</text>`;
    if(w.cont!=='none'){const cy=y0+(d>0?48:-40);g+=w.cont==='flat'?`<line x1="${xm-8}" y1="${cy}" x2="${xm+20}" y2="${cy}" stroke="currentColor" stroke-width="2"/>`:`<path d="M${xm-8},${cy} q14,${8*d} 28,0" stroke="currentColor" stroke-width="2" fill="none"/>`;}
  });
  return g;}
function describe(w){const side=w.side==='both'?'both sides':w.side==='arrow'?'the arrow side':'the other side';let t=`${w.size} in ${TYPES[w.t].toLowerCase()} weld on ${side}`;
  if(w.t==='v')t+=`, ${w.ang}° groove angle, ${w.ro} in root opening`;if(w.t==='bev')t+=`, ${w.ang/2}° bevel, ${w.ro} in root opening`;
  t+=w.int?', intermittent: 2 in long welds at 6 in pitch':', continuous';if(w.cont!=='none')t+=`, ${w.cont} contour`;if(w.field)t+=', made in the field';return t;}
function randW(){const t=Object.keys(TYPES)[Math.floor(Math.random()*4)];return {t,side:['arrow','other','both'][Math.floor(Math.random()*3)],size:SIZES[Math.floor(Math.random()*4)],int:t==='fil'&&Math.random()<0.4,field:Math.random()<0.3,cont:['none','flat','convex'][Math.floor(Math.random()*3)],ang:Math.random()<0.5?60:45,ro:Math.random()<0.5?'1/8':'0'};}
function newQ(){const w=randW();const opts=[w];const vary=[x=>({...x,side:x.side==='arrow'?'other':'arrow'}),x=>({...x,t:x.t==='fil'?'bev':'fil'}),x=>({...x,int:!x.int}),x=>({...x,field:!x.field}),x=>({...x,size:SIZES[(SIZES.indexOf(x.size)+1)%4]})];
  vary.sort(()=>Math.random()-0.5);for(const f of vary){if(opts.length>=4)break;const c=f(w);if(!opts.some(o=>describe(o)===describe(c)))opts.push(c);}
  S.q={w,opts:opts.sort(()=>Math.random()-0.5),done:false};S.w=w;S.msg='';renderQ();coDue=true;}
function renderQ(){$('quiz').innerHTML=S.q.opts.map((o,i)=>`<button type="button" class="btn qopt" data-i="${i}" style="text-align:left;white-space:normal;width:100%">${describe(o)}</button>`).join('');
  $('quiz').querySelectorAll('.qopt').forEach(b=>b.addEventListener('click',()=>{if(S.q.done)return;const o=S.q.opts[+b.dataset.i];S.q.done=true;S.n++;const ok=describe(o)===describe(S.q.w);if(ok){S.score++;S.msg='✔ Right. The 3D view shows the weld.';}else S.msg='✘ It reads: '+describe(S.q.w)+'.';b.style.borderColor=ok?'#2F9E5B':'#C8362A';coDue=true;}));}
// ---------- controls ----------
function ctl(){const w=S.w;$('build').innerHTML=`<label>Weld <select id="cT">${Object.entries(TYPES).map(([k,v])=>`<option value="${k}" ${k===w.t?'selected':''}>${v}</option>`).join('')}</select></label>
  <label>Side <select id="cS"><option value="arrow">Arrow side</option><option value="other">Other side</option><option value="both">Both sides</option></select></label>
  <label>Size <select id="cZ">${SIZES.map(s=>`<option ${s===w.size?'selected':''}>${s}</option>`).join('')}</select></label>
  <label>Contour <select id="cC"><option value="none">None</option><option value="flat">Flat</option><option value="convex">Convex</option></select></label>
  <label><input type="checkbox" id="cI" ${w.int?'checked':''}> Intermittent 2-6</label><label><input type="checkbox" id="cF" ${w.field?'checked':''}> Field weld</label>`;
  $('cS').value=w.side;$('cC').value=w.cont;
  const up=()=>{Object.assign(S.w,{t:$('cT').value,side:$('cS').value,size:$('cZ').value,cont:$('cC').value,int:$('cI').checked,field:$('cF').checked});coDue=true;};
  ['cT','cS','cZ','cC','cI','cF'].forEach(i=>$(i).addEventListener('change',up));}
seg('data-md',v=>{S.mode=v;$('build').hidden=v!=='build';$('quizW').hidden=v!=='quiz';if(v==='quiz')newQ();else{S.w={t:'fil',side:'arrow',size:'5/16',int:false,field:false,cont:'none',ang:60,ro:'1/8'};ctl();}coDue=true;});
$('bNext').addEventListener('click',newQ);
window.__yj=w=>{Object.assign(S.w,w);coDue=true;};
function step(dt){S.ph+=dt;}
function chart(){const nar=$('chart').clientWidth<520;$('chart').setAttribute('viewBox',nar?'0 0 320 260':'0 0 560 180');
  let g=`<g font-family="IBM Plex Mono, monospace" fill="currentColor"><text x="10" y="16" font-size="10" font-weight="700">Weld symbol (AWS A2.4)</text>`;
  g+=symbol(S.w,nar?70:80,nar?100:95);
  if(S.mode==='build'||S.q.done){const tx=nar?10:330,ty=nar?170:40;g+=`<text x="${tx}" y="${ty}" font-size="10" font-weight="700">Reads as</text>`;const ws=describe(S.w).split(' ');let l='',y=ty+16;ws.forEach(x=>{if((l+' '+x).length>(nar?48:34)){g+=`<text x="${tx}" y="${y}" font-size="10">${l}</text>`;y+=14;l=x;}else l=l?l+' '+x:x;});g+=`<text x="${tx}" y="${y}" font-size="10">${l}</text>`;}
  $('chart').innerHTML=g+'</g>';}
function ui(){$('roT').textContent=S.mode==='quiz'&&!S.q.done?'?':TYPES[S.w.t];$('roSd').textContent=S.mode==='quiz'&&!S.q.done?'?':S.w.side;$('roZ').textContent=S.mode==='quiz'&&!S.q.done?'?':S.w.size+' in';$('roS').textContent=S.score+' / '+S.n;
  const n=[];let cls='ok';if(S.mode==='build')n.push('Change the symbol and watch the weld appear on the part. Orange = arrow side, blue = other side.');else if(S.msg){n.push(S.msg);cls=S.msg[0]==='✘'?'warn':'ok';}else n.push('Read the symbol and pick what it means. The weld appears on the part after you answer.');setStatus(n,cls);}
ctl();
startLoop(step,draw,chart,ui,1);
select(3,false);
})();
