const sc=pts=>pts.map(p=>p.map(v=>v*G));
const tYp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const tXp=(x,y,z,t,sz,fill,anc)=>{const q=P(x*G,y*G,z*G);return `<text x="0" y="0" font-family="IBM Plex Mono, monospace" font-size="${sz}" font-weight="700" fill="${fill}" text-anchor="${anc||'middle'}" transform="matrix(${K},-0.5,0,1,${r1(q[0])},${r1(q[1])})">${t}</text>`;};
const path3=pts=>sc(pts).map((p,i)=>{const q=P(...p);return (i?'L':'M')+r1(q[0])+','+r1(q[1]);}).join('');
const polyS=(pts,at)=>poly(sc(pts),at),cutS=pts=>cut(sc(pts));
const Y0=pts=>pts.map(p=>[p[0],0,p[1]]);
const rY=(x0,x1,z0,z1,at)=>polyS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]],at);
const rYm=(x0,x1,z0,z1,at)=>rY(x0,x1,z0,z1,at)+rY(x0,x1,-z1,-z0,at);
const cutY=(x0,x1,z0,z1)=>cutS([[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]]);
const cutYm=(x0,x1,z0,z1)=>cutY(x0,x1,z0,z1)+cutY(x0,x1,-z1,-z0);
const boxS=(x0,x1,y0,y1,z0,z1,c)=>box(x0*G,x1*G,y0*G,y1*G,z0*G,z1*G,c);
const xH=(x0,x1,r,cz)=>hull(arc(a=>[x0,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22).concat(arc(a=>[x1,-r*Math.sin(a),(cz||0)+r*Math.cos(a)],0,180,22)));
const zH=(cx,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z0],180,360,22).concat(arc(a=>[cx+r*Math.cos(a),r*Math.sin(a),z1],180,360,22)));
const xCyl=(x0,x1,yc,zc,r)=>hull(arc(a=>[x0,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,20).concat(arc(a=>[x1,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,20)));
const zCyl=(cx,cy,r,z0,z1)=>hull(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z0],0,360,22).concat(arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z1],0,360,22)));
const yCyl=(cx,cz,r,y0,y1)=>hull(arc(a=>[cx+r*Math.cos(a),y0,cz+r*Math.sin(a)],0,360,20).concat(arc(a=>[cx+r*Math.cos(a),y1,cz+r*Math.sin(a)],0,360,20)));
const xEnd=(x,yc,zc,r)=>arc(a=>[x,yc+r*Math.cos(a),zc+r*Math.sin(a)],0,360,20);
const zEnd=(cx,cy,z,r)=>arc(a=>[cx+r*Math.cos(a),cy+r*Math.sin(a),z],0,360,22);
const circ=(cx,cz,r,n)=>arc(a=>[cx+r*Math.cos(a),0,cz+r*Math.sin(a)],0,360,n||14);
const pipe=(pts,col,w)=>`<path d="${path3(pts)}" fill="none" stroke="#2a2f35" stroke-width="${(w||2.4)+0.9}" stroke-linejoin="round" stroke-linecap="round"/><path d="${path3(pts)}" fill="none" stroke="${col}" stroke-width="${w||2.4}" stroke-linejoin="round" stroke-linecap="round"/>`;
const flow=(pts,col,w,ph)=>`<path d="${path3(pts)}" fill="none" stroke="${col}" stroke-width="${w||1}" stroke-dasharray="2 3" stroke-dashoffset="${-(ph||0)}" opacity=".85"/>`;
const $=id=>document.getElementById(id);
const lerpC=(a,b,t)=>{t=Math.max(0,Math.min(1,t));const h=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const A=h(a),B=h(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
const STEEL3=['#C8D0D7','#A3ADB7','#B9C1C9'],DARK3=['#8E99A4','#5B6670','#6E7F90'],BLUE3=['#6E9BC9','#3D6A99','#4E7DB0'],GREEN3=['#5FBF85','#24804A','#2F9E5B'],YEL3=['#E2C25A','#B08D1C','#C9A227'],RED3=['#E87A62','#B4235A','#C8566F'];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const svg=$('rig');
function initSvg(plate){let st=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="3" height="3" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="rgba(30,35,40,.42)" stroke-width=".9"/></pattern></defs>`;
  if(plate)st+=polyS(plate,`fill="currentColor" opacity=".04"`);st+=`<g id="dyn"></g><g id="co"></g>`;svg.innerHTML=st;}
const leg=$('legend');const tx=v=>typeof v==='function'?v():v;const nm=p=>tx(p.name);let sel=1,PARTS=[],coDue=true,CO={L:-80,R:80,top:-60,bot:60,gap:17};
function legend(){leg.innerHTML=PARTS.map(p=>`<li><button type="button" data-p="${p.n}" aria-pressed="${p.n===sel}"><span class="chip">${p.n}</span><span>${nm(p)}</span><span class="sw" style="background:${tx(p.c)};border:1px solid rgba(0,0,0,.2)"></span></button></li>`).join('');}
const PA=p=>P(...p.a().map(v=>v*G));
function callouts(){const colX={L:CO.L,R:CO.R};let co='';const top=CO.top,bot=CO.bot;
  const all=PARTS.map(p=>({p,A:PA(p)})).sort((u,v)=>u.A[0]-v.A[0]);const half=Math.floor(all.length/2);
  all.forEach((o,i)=>o.side=i<half?'L':'R');
  for(const side of ['L','R']){const list=all.filter(o=>o.side===side).sort((u,v)=>u.A[1]-v.A[1]);
    let prev=-1e9;list.forEach(o=>{o.y=Math.max(o.A[1],prev+CO.gap,top);prev=o.y;});
    const over=list.length?list[list.length-1].y-bot:0;if(over>0)list.forEach(o=>o.y-=over);
    if(list.length>1&&list[0].y<top){const n=list.length;list.forEach((o,i)=>o.y=top+i*((bot-top)/(n-1)));}
    {const bx0=colX[side],X=(p,q,r,t)=>{const d=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);return d(p,q,r)*d(p,q,t)<0&&d(r,t,p)*d(r,t,q)<0;};
      for(let it=0;it<12;it++){let sw=false;for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const A=list[i],B=list[j];if(X([bx0,A.y],A.A,[bx0,B.y],B.A)){const t=A.y;A.y=B.y;B.y=t;sw=true;}}if(!sw)break;}}
    for(const o of list){const bx=colX[side],by=o.y,ax=o.A[0],ay=o.A[1],dx=ax-bx,dy=ay-by,L=Math.hypot(dx,dy)||1;
      co+=`<g class="callout" data-p="${o.p.n}" tabindex="0" role="button" aria-label="Part ${o.p.n}: ${nm(o.p)}"><line class="lead" x1="${r1(bx+dx/L*7)}" y1="${r1(by+dy/L*7)}" x2="${r1(ax)}" y2="${r1(ay)}"/><circle class="dot" cx="${r1(ax)}" cy="${r1(ay)}" r="1.3"/><circle cx="${bx}" cy="${r1(by)}" r="9" fill="transparent"/><circle class="bub" cx="${bx}" cy="${r1(by)}" r="6.9"/><text x="${bx}" y="${r1(by+2.5)}" text-anchor="middle" style="font-size:7px">${o.p.n}</text></g>`;}}
  $('co').innerHTML=co;reSel();}
function reSel(){svg.querySelectorAll('.part,.callout').forEach(g=>g.classList.toggle('sel',svg.classList.contains('focus')&&+g.dataset.p===sel));}
function showDetail(){const p=PARTS[sel-1];if(!p)return;$('dNum').textContent=`Part ${sel} of ${PARTS.length}`;$('dName').textContent=nm(p);$('dDoes').textContent=tx(p.does);$('dFails').textContent=tx(p.fails);$('dTip').textContent=tx(p.tip);$('dSpec').textContent=tx(p.spec);}
function select(n,dim=true){sel=Math.max(1,Math.min(n,PARTS.length));svg.classList.toggle('focus',dim);reSel();leg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===sel?'true':'false'));showDetail();}
function wireUI(){svg.addEventListener('click',e=>{const g=e.target.closest('.callout,.part');if(g)select(+g.dataset.p);else{svg.classList.remove('focus');svg.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));}});
  svg.addEventListener('keydown',e=>{const g=e.target.closest('.callout');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();select(+g.dataset.p);}});
  leg.addEventListener('click',e=>{const b=e.target.closest('button');if(b)select(+b.dataset.p);});
  document.querySelectorAll('.ref').forEach(b=>b.addEventListener('click',()=>{select(+b.dataset.p);$('detail').scrollIntoView({behavior:RM?'auto':'smooth',block:'nearest'});}));
  $('prev').addEventListener('click',()=>select(sel>1?sel-1:PARTS.length));
  $('next').addEventListener('click',()=>select(sel<PARTS.length?sel+1:1));}
function seg(attr,fn){document.querySelectorAll(`[${attr}]`).forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll(`[${attr}]`).forEach(o=>o.setAttribute('aria-pressed',o===b?'true':'false'));fn(b.getAttribute(attr));}));}
function setStatus(n,cls){$('status').className='status '+cls;$('status').textContent=n.join(' ');}
function trend(g,arr,x0,x1,y0,y1,vmin,vmax,col,w){if(arr.length<2)return g;const N=arr.length;let d='';arr.forEach((v,i)=>{const X=x0+i/(N-1)*(x1-x0),Y=y1-(Math.max(vmin,Math.min(vmax,v))-vmin)/(vmax-vmin)*(y1-y0);d+=(i?'L':'M')+X.toFixed(1)+','+Y.toFixed(1);});return g+`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w||2}"/>`;}
function startLoop(step,draw,chart,ui,substeps){let last=performance.now(),uiT=0,chT=0;
  function frame(ts){let dt=Math.max(0,Math.min(0.05,(ts-last)/1000));last=ts;const n=substeps||4;for(let k=0;k<n;k++)step(dt/n);draw();if(coDue){coDue=false;callouts();}
    if(ts-chT>200){chT=ts;chart();}if(ts-uiT>250){uiT=ts;ui();}requestAnimationFrame(frame);}
  requestAnimationFrame(frame);}
