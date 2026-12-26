/* LIT: light, material and shadow layer for the isometric drawings.
   It wraps the four shared drawing helpers (hull, poly, cut, box) and pipe. It adds shading on top of each part:
   it does not move a point, change a fill colour, or touch labels, callouts or the simulation. */
const LIT=(()=>{
const K=0.8660254,P=p=>[(p[0]-p[1])*K,(p[0]+p[1])*0.5-p[2]],r2=n=>Math.round(n*100)/100;
const nrm=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);},dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const V=nrm([1,1,1]),L=nrm([-0.62,0.42,1.0]),H=nrm([0,1,2].map(i=>V[i]+L[i]));   // viewer, key light, half vector
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
// material: [ambient+diffuse contrast, specular, exponent, reflection]
const MAT={cast:[.66,.34,14,.13],steel:[.62,.50,26,.34],brass:[.60,.55,22,.36],paint:[.66,.60,34,.10],dark:[.50,.42,14,.12],light:[.42,.22,12,.05],bore:[.95,.16,10,.10],fluid:[.60,.26,16,.10]};
function lum(n,m){const [d,s,e,r]=MAT[m],nl=dot(n,L),nh=Math.max(0,dot(n,H));
  let v=d*(0.62*Math.max(0,nl)+0.20*(0.5+0.5*n[2])-0.36)+s*Math.pow(nh,e*2);
  const k=2*dot(n,V),rz=k*n[2]-V[2],rx=k*n[0]-V[0];                       // reflected sky, dark horizon band, floor
  v+=r*(0.55*ss(0.05,0.55,rz)-0.75*ss(-0.45,-0.05,rz)*(1-ss(0.0,0.3,rz))+0.25*ss(0.55,0.9,-rx)-0.12);
  return Math.max(-0.62,Math.min(0.80,v));}
const stop=(o,v)=>`<stop offset="${r2(o)}" stop-color="${v>0?'#fff':'#0b1016'}" stop-opacity="${r2(Math.abs(v))}"/>`;
// ---- gradient store: stops per axis+material are fixed, geometry is a small child gradient ----
const GRAIN='data:image/png;base64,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';
const NS='http://www.w3.org/2000/svg';let defs=null,pool=new Map(),free=[],boot=true;
const FIX={ftop:[[0,0,1,1],[[0,.30],[.5,.10],[1,-.05]]],fx:[[0,0,.35,1],[[0,-.02],[1,-.27]]],fy:[[0,0,.35,1],[[0,.15],[.45,.02],[1,-.17]]],cut:[[0,0,1,1],[[0,.26],[.35,.06],[.55,.16],[1,-.07]]],flat:[[0,0,.6,1],[[0,.13],[1,-.13]]],pool:[[0,0,.25,1],[[0,-.26],[.3,-.05],[.8,.10],[1,.03]]]};
let _vb=0,low=false;const vb=()=>{if(!_vb){const e=document.getElementById('rig'),v=e&&e.getAttribute('viewBox');_vb=v?+v.split(/[ ,]+/)[2]:200;}return _vb;};
function store(){if(defs)return defs;const s=document.createElementNS(NS,'svg');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.setAttribute('id','litdefs');s.setAttribute('style','position:absolute;width:0;height:0');
  defs=document.createElementNS(NS,'defs');let h='';
  for(const k in FIX){const [g,st]=FIX[k];h+=`<linearGradient id="lit-${k}" x1="${g[0]}" y1="${g[1]}" x2="${g[2]}" y2="${g[3]}">${st.map(q=>stop(...q)).join('')}</linearGradient>`;}
  h+=`<radialGradient id="lit-ball" cx=".5" cy=".5" r=".5" fx=".34" fy=".28"><stop offset="0" stop-color="#fff" stop-opacity=".85"/><stop offset=".28" stop-color="#fff" stop-opacity=".22"/><stop offset=".62" stop-color="#0b1016" stop-opacity=".10"/><stop offset="1" stop-color="#0b1016" stop-opacity=".58"/></radialGradient>`;
  const gz=vb()*.055;h+=`<pattern id="lit-grain" patternUnits="userSpaceOnUse" width="${r2(gz)}" height="${r2(gz)}"><image href="${GRAIN}" width="${r2(gz)}" height="${r2(gz)}" preserveAspectRatio="none"/></pattern>`;
  defs.innerHTML=h;s.appendChild(defs);document.body.appendChild(s);return defs;}
const AX=[[1,0,0],[0,1,0],[0,0,1]];
function tmpl(k,m,inw){const id=`lit-s${k}${m}${inw?'i':''}`;if(pool.has(id))return id;store();
  const d=nrm([...P(AX[k]),0]),q=[-d[1],d[0]],i=(k+1)%3,j=(k+2)%3,st=[];
  for(let a=0;a<360;a+=6){const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),n=[0,0,0];n[i]=c;n[j]=s;if(!inw&&dot(n,V)<0)continue;
    if(inw){if(n[1]>1e-9)continue;const t=k===0?n[2]:n[0];st.push([k===0?0.5-t/2:0.5+t/2,Math.min(m==='bore'?.12:.30,lum(n.map(v=>-v),m))-0.10*Math.pow(Math.abs(t),6)]);}   // back half of a bore, seen from the cut plane
    else{const p=P(n);st.push([p[0]*q[0]+p[1]*q[1],lum(n,m)]);}}
  st.sort((a,b)=>a[0]-b[0]);if(!inw){const w=st[st.length-1][0];st.forEach(p=>p[0]=0.5+p[0]/w/2);}
  const g=document.createElementNS(NS,'linearGradient');g.setAttribute('id',id);g.innerHTML=st.map(p=>stop(p[0],p[1])).join('');defs.appendChild(g);pool.set(id,g);return id;}
let seq=0;
function grad(t,g){const v=g.map(r2),key=t+'|'+v.join();let e=pool.get(key);if(e){if(!boot){pool.delete(key);pool.set(key,e);}return e.id;}
  store();let el;if(!boot&&free.length>260){const old=free.shift();for(const [k,x] of pool)if(x===old){pool.delete(k);break;}el=old;}
  else{el=document.createElementNS(NS,'linearGradient');el.setAttribute('id','lit-g'+(seq++));el.setAttribute('gradientUnits','userSpaceOnUse');defs.appendChild(el);}
  if(!boot)free.push(el);
  el.setAttribute('href','#'+t);['x1','y1','x2','y2'].forEach((n,i)=>el.setAttribute(n,v[i]));pool.set(key,el);return el.id;}
// ---- material from the fill colour ----
const mc=new Map();
function mat(at){const m=/fill="(#[0-9a-fA-F]{6})"/.exec(at||'');if(!m)return /fill="url\(#(water|fluid)\)"/.test(at||'')?{metal:false,h:210,s:.6,l:.5,ext:'paint',solid:false}:null;let r=mc.get(m[1]);if(r)return r;
  const [R,G,B]=[1,3,5].map(i=>parseInt(m[1].substr(i,2),16)/255),mx=Math.max(R,G,B),mn=Math.min(R,G,B),d=mx-mn,l=(mx+mn)/2,s=mx?d/mx:0;
  let h=0;if(d)h=mx===R?((G-B)/d+6)%6:mx===G?(B-R)/d+2:(R-G)/d+4;h*=60;
  const metal=s<(l<0.55?0.22:0.125)&&l>0.33&&l<0.86;
  r={metal,h,s,l,ext:l<0.33?'dark':metal?'steel':l>0.86?'light':h>36&&h<54&&s>0.4?'brass':'paint'};
  r.solid=metal||r.ext==='brass';mc.set(m[1],r);if(mc.size>4000)mc.clear();return r;}
const opOf=at=>{const m=/(?:^|\s)opacity="([^"]+)"/.exec(at||'');return m?m[0]:'';};
const pts=a=>a.map(p=>{const q=p.length===3?P(p):p;return r2(q[0])+','+r2(q[1]);}).join(' ');
const over=(a,f,at)=>`<polygon points="${pts(a)}" fill="${f}"${opOf(at)} pointer-events="none"/>`;
// ---- hull: find out that the points are two circles, and keep that with the outline ----
function circ(q,i,j){if(q.length<7)return null;const n=q.length,A=q[0],B=q[Math.floor(n/3)],C=q[Math.floor(2*n/3)];
  const ax=A[i],ay=A[j],bx=B[i],by=B[j],cx=C[i],cy=C[j],d=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));if(Math.abs(d)<1e-9)return null;
  const a2=ax*ax+ay*ay,b2=bx*bx+by*by,c2=cx*cx+cy*cy,x=(a2*(by-cy)+b2*(cy-ay)+c2*(ay-by))/d,y=(a2*(cx-bx)+b2*(ax-cx)+c2*(bx-ax))/d,r=Math.hypot(ax-x,ay-y);
  return q.every(p=>Math.abs(Math.hypot(p[i]-x,p[j]-y)-r)<r*0.02+1e-6)?{x,y,r}:null;}
function tag(out,lit){if(!lit)return out;Object.defineProperty(out,'lit',{value:lit});
  Object.defineProperty(out,'map',{value:function(f){const r=Array.prototype.map.call(this,f);try{const o=f([0,0],0,this),u=f([1,0],0,this),k=u[0]-o[0];if(o.length===2&&k>0&&Math.abs(o[0])<1e-9)tag(r,{...lit,sc:lit.sc*k});}catch(e){}return r;}});return out;}
function find(p3){if(p3.length<14||p3[0].length!==3)return null;
  for(let k=0;k<3;k++){const g=new Map();for(const p of p3){const v=r2(p[k]*10);if(!g.has(v))g.set(v,[]);g.get(v).push(p);}
    const big=[...g.values()].filter(x=>x.length>=7);if(big.length!==2||g.size>4)continue;const i=(k+1)%3,j=(k+2)%3,A=circ(big[0],i,j),B=circ(big[1],i,j);if(!A||!B)continue;
    big[0]=dense(big[0],A,i,j);big[1]=dense(big[1],B,i,j);const mx=big[0][0][k]>big[1][0][k]?0:1,R=Math.max(A.r,B.r),C=A.r>=B.r?A:B,c=[0,0,0];c[k]=big[0][0][k];c[i]=C.x;c[j]=C.y;
    return {k,c,r:R,lo:Math.min(big[0][0][k],big[1][0][k]),hi:Math.max(big[0][0][k],big[1][0][k]),cap:big[mx],a:big[0],b:big[1],i,j,sc:1};}
  return null;}
// A circle that was drawn with few sides gets more sides, on the same centre, radius and sweep.
function dense(q,c,i,j){const n=q.length,A=q.map(p=>Math.atan2(p[j]-c.y,p[i]-c.x));let s=0;const st=[0];for(let t=1;t<n;t++){let d=A[t]-A[t-1];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;st.push(d);s+=d;}
  const turn=Math.abs(s),want=Math.ceil(turn/(2*Math.PI)*48),m=Math.ceil(want/(n-1));if(m<2||turn<2.5)return q;const o=[];
  for(let t=0;t<n-1;t++)for(let u=0;u<m;u++){const a=A[t]+st[t+1]*u/m,p=q[t].slice();if(u){p[i]=c.x+c.r*Math.cos(a);p[j]=c.y+c.r*Math.sin(a);}o.push(p);}
  o.push(q[n-1]);return o;}
function wrapHull(f){return p3=>{const l=find(p3);if(!l)return f(p3);const q=p3.concat(l.a,l.b);return tag(f(q),l);};}
// ---- shadows on the surface below a part ----
let sup=[],occ=[];
function addSup(a){const xs=a.map(p=>p[0]),ys=a.map(p=>p[1]),s={z:a[0][2],x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys),n:a.length};
  if(s.n>4||(s.x1-s.x0)*(s.y1-s.y0)<30)return;if(sup.some(q=>Math.abs(q.z-s.z)<.01&&Math.abs(q.x0-s.x0)<.01&&Math.abs(q.y0-s.y0)<.01))return;sup.push(s);if(sup.length>80)sup.splice(20,1);}
function shadow(x0,x1,y0,y1,z0,h,rnd){let b=null;const cx=(x0+x1)/2,cy=(y0+y1)/2,w=Math.min(x1-x0,y1-y0);
  for(const s of sup){const gap=z0-s.z;if(gap<-0.05||gap>(rnd===undefined?Math.max(.6,h*.12):Math.max(1.2,h*.22))||cx<s.x0||cx>s.x1||cy<s.y0||cy>s.y1)continue;if(!b||s.z>b.z)b=s;}
  if(!b||h<0.6)return '';const gap=z0-b.z;if(gap>0.3&&occ.some(q=>q[5]>b.z+.3&&q[4]<z0&&q[5]<=z0+h*.9&&q[0]<x1&&q[1]>x0&&q[2]<y1&&q[3]>y0))return '';const o=Math.min(h*0.42+gap*0.6,w*0.75+gap),dx=o,dy=-o*0.62;let g='';
  for(const [e,al] of low?[[.8,.10],[0,.16]]:[[1.3,.022],[1.05,.028],[.8,.034],[.55,.04],[.3,.046],[.05,.052],[-.2,.056]]){const m=e*Math.min(3,0.12*w+0.4),X0=x0-m,X1=x1+m,Y0=y0-m,Y1=y1+m,D=dx*(0.92+0.08*e),Q=dy*(0.92+0.08*e);
    const c=v=>[Math.max(b.x0,Math.min(b.x1,v[0])),Math.max(b.y0,Math.min(b.y1,v[1])),b.z];let q;
    if(rnd){q=[];const R=w/2+m;for(let a=0;a<360;a+=20){const u=Math.cos(a*Math.PI/180),v=Math.sin(a*Math.PI/180),t=u*dx+v*dy>0?1:0;q.push([cx+R*u+t*D,cy+R*v+t*Q]);}}
    else q=[[X0,Y1],[X0,Y0],[X0+D,Y0+Q],[X1+D,Y0+Q],[X1+D,Y1+Q],[X1,Y1]];
    g+=`<polygon points="${pts(q.map(c))}" fill="#0b1016" opacity="${al}" pointer-events="none"/>`;}
  return g;}
// ---- poly ----
function round(a){if(!a||a.length<12||a.length>40||a.lit||a[0].length!==3)return a;for(let k=0;k<3;k++)if(a.every(p=>Math.abs(p[k]-a[0][k])<1e-6)){const i=(k+1)%3,j=(k+2)%3,c=circ(a,i,j);return c?dense(a,c,i,j):a;}return a;}
function wrapPoly(f){return (a,at)=>{a=round(a);let base=f(a,at);try{return dress(a,at||'',base);}catch(e){return base;}};}
let FL=[],RB=[];const near=(x,y)=>Math.abs(x-y)<.02;
// Extra detail from the page's table, drawn when the matching part is drawn.
function extra(l,s){let g='';if(l.k===0&&l.cap.every(p=>p[1]<1e-6))for(const f of FL)if(near(f.x,l.hi)&&near(f.r,l.r)&&near(f.cz||0,l.c[2])){f.s=s;g+=flange(f);}
  for(const b of RB)if(b.k===l.k&&near(b.lo,l.lo)&&near(b.hi,l.hi)&&near(b.r,l.r))g+=ribs(b,l,s);return g;}
function boreEnd(at,z0,z1,x1){let g='';for(const f of FL)if(f.bore&&f.s&&Math.abs(f.x*f.s-x1)<.05&&z0<(f.cz||0)*f.s&&z1>(f.cz||0)*f.s){const q=[];for(let i=0;i<=30;i++){const t=i*6*Math.PI/180;q.push([f.x*f.s,-f.bore*f.s*Math.sin(t),((f.cz||0)+f.bore*Math.cos(t))*f.s]);}
  g+=`<polygon points="${pts(q)}" fill="${/fill="([^"]+)"/.exec(at)[1]}"${opOf(at)} stroke="#1b2127" stroke-opacity=".6" stroke-width=".6"/>`+over(q,'url(#lit-pool)',at);}return g;}
function dress(a,at,base){store();
  if(a.length<3)return base;
  const three=a[0].length===3;let k=-1;
  if(three){for(let q=0;q<3;q++)if(a.every(p=>Math.abs(p[q]-a[0][q])<1e-6)){k=q;break;}
    if(k===2&&/currentColor/.test(at)||k===2&&mat(at))addSup(a);}
  const m=mat(at);if(!m||/\sid="|stroke-dasharray|data-nolit/.test(' '+at))return base;
  if(a.lit){const l=a.lit,s=l.sc,c=P(l.c).map(v=>v*s),d=nrm([...P(AX[l.k]),0]),q=[-d[1],d[0]];
    let w=0;for(let t=0;t<360;t+=6){const n=[0,0,0];n[l.i]=Math.cos(t*Math.PI/180);n[l.j]=Math.sin(t*Math.PI/180);const p=P(n);w=Math.max(w,p[0]*q[0]+p[1]*q[1]);}w*=l.r*s;
    const big=l.r*s>vb()*.03,id=grad(tmpl(l.k,m.ext==='steel'&&big?'cast':m.ext),[c[0]-q[0]*w,c[1]-q[1]*w,c[0]+q[0]*w,c[1]+q[1]*w]);
    let pre='';const full=l.cap.length>2&&Math.hypot(l.cap[0][l.i]-l.cap[Math.floor(l.cap.length/2)][l.i],l.cap[0][l.j]-l.cap[Math.floor(l.cap.length/2)][l.j])>1.9*l.r&&Math.hypot(l.cap[0][l.i]-l.cap[l.cap.length-1][l.i],l.cap[0][l.j]-l.cap[l.cap.length-1][l.j])<l.r;
    if(full&&!opOf(at)){const C=l.c,R=l.r;if(l.k===2)pre=shadow((C[0]-R)*s,(C[0]+R)*s,(C[1]-R)*s,(C[1]+R)*s,l.lo*s,(l.hi-l.lo)*s,true);
      else if(l.k===0)pre=shadow(l.lo*s,l.hi*s,(C[1]-R*.8)*s,(C[1]+R*.8)*s,(C[2]-R)*s,2*R*s,false);else pre=shadow((C[0]-R*.8)*s,(C[0]+R*.8)*s,l.lo*s,l.hi*s,(C[2]-R)*s,2*R*s,false);}
    const cp=l.cap.map(p=>P(p).map(v=>v*s)),cf=['fx','fy','ftop'][l.k];
    return pre+base+over(a,`url(#${id})`,at)+(big&&!low&&m.metal&&!opOf(at)?over(a,'url(#lit-grain)',at):'')+f0(cp,m,at)+over(cp,`url(#lit-${cf})`,at)+`<polyline points="${pts(cp)}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width=".7"${opOf(at)} pointer-events="none"/>`+extra(l,s);}
  // curved strip on top of a housing: same light as the cylinder it belongs to
  if(three&&k<0&&!opOf(at)){const l=find(a);if(l&&l.k===0){const d=nrm([...P(AX[0]),0]),q=[-d[1],d[0]],c=P(l.c);let w=0;for(let t=0;t<360;t+=6){const p=P([0,Math.cos(t*Math.PI/180),Math.sin(t*Math.PI/180)]);w=Math.max(w,p[0]*q[0]+p[1]*q[1]);}w*=l.r;const big=l.r>vb()*.03;
    const id=grad(tmpl(0,m.ext==='steel'&&big?'cast':m.ext),[c[0]-q[0]*w,c[1]-q[1]*w,c[0]+q[0]*w,c[1]+q[1]*w]);return base+over(a,`url(#${id})`,at)+(big&&!low&&m.metal?over(a,'url(#lit-grain)',at):'');}}
  if(!three||k<0)return base+(m.l<0.9?over(a,'url(#lit-flat)',at):'');
  if(k===0&&FL.length&&a.length>=12&&a.every(p=>p[1]<1e-6)){const c=circ(a,1,2);if(c)for(const f of FL)if(near(f.x,a[0][0])&&near(f.r,c.r)&&near(f.cz||0,c.y)){f.s=f.s||1;return base+over(a,'url(#lit-fx)',at)+flange(f);}}
  if(k!==1)return base+(m.l>0.9&&m.s<0.1?'':over(a,`url(#lit-${k===2?'ftop':'fx'})`,at));
  // y-facing: the section plane, or the front of a box
  const xs=a.map(p=>p[0]),zs=a.map(p=>p[2]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),w=x1-x0,h=z1-z0,sect=Math.abs(a[0][1])<1e-6;
  const be=sect&&!m.metal&&FL.length?boreEnd(at,z0,z1,x1):'';if(be)base+=be;
  if(a.length>=12&&Math.abs(w-h)<w*0.02&&circ(a,0,2)){return base+(m.l>0.86?'':over(a,m.metal&&sect&&w<9?'url(#lit-ball)':'url(#lit-flat)',at));}
  if(!sect||a.length!==4)return base+(m.l>0.92?'':over(a,sect&&!m.solid?'url(#lit-pool)':'url(#lit-fy)',at));
  let ax=w>=h?0:2;const cx=(x0+x1)/2,cz=(z0+z1)/2;if(Math.abs(cx)<w*.06&&Math.abs(cz)>h*.2)ax=2;else if(Math.abs(cz)<h*.06&&Math.abs(cx)>w*.2)ax=0;
  const t=ax===0?h:w,ln=ax===0?w:h,tc=ax===0?cz:cx,solid=m.solid||m.ext==='dark'&&t<ln*.3;
  if(solid&&Math.abs(tc)>t*.15&&ln<t*3)return base+over(a,'url(#lit-cut)',at);          // cut ring or plate
  if(m.l>0.92&&m.s<0.1)return base;
  const inw=!solid,A=ax===0?P([x0,0,z1]):P([x0,0,z0]);let g;
  if(ax===2){const B=P([x1,0,z0]);g=[A[0],0,B[0],0];}
  else{const d=nrm([...P(AX[0]),0]),q=[-d[1],d[0]],hh=h*q[1];g=[A[0],A[1],A[0]+q[0]*hh,A[1]+q[1]*hh];}
  let id;if(inw)id=grad(tmpl(ax,m.ext==='dark'||m.metal?'bore':'fluid',true),g);else id=grad(tmpl(ax,m.ext,'f'),g);
  return base+over(a,`url(#${id})`,at);}
const f0=(cp,m,at)=>opOf(at)?'':`<polygon points="${pts(cp)}" fill="${/fill="(#[0-9a-fA-F]{6})"/.exec(at)[1]}" pointer-events="none"/>`;
// ---- cut face: milled sheen with a bright broken edge ----
function wrapCut(f,poly0){return a=>{const s=pts(a);return poly0(a,'fill="#C6CCD2"')+`<polygon points="${s}" fill="url(#lit-cut)" stroke="#fff" stroke-opacity=".75" stroke-width="1.5" stroke-linejoin="round" pointer-events="none"/>`+poly0(a,'fill="url(#hatch)" stroke="#232a31" stroke-opacity=".6" stroke-width=".5" stroke-linejoin="round"');};}
// ---- box: shadow, faces, then light on the near edges ----
function wrapBox(f){return (x0,x1,y0,y1,z0,z1,c)=>{let g=f(x0,x1,y0,y1,z0,z1,c);const s=Math.min(x1-x0,y1-y0,z1-z0);
  const sh=mat(`fill="${c[0]}"`)?shadow(x0,x1,y0,y1,z0,z1-z0):'';if(s<=0)return g;const ok=[x0,x1,y0,y1,z0,z1];if(!occ.some(q=>q.every((v,i)=>Math.abs(v-ok[i])<.01))){occ.push(ok);if(occ.length>120)occ.splice(0,30);}
  const ln=(p,o)=>`<polyline points="${pts(p)}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width=".9" stroke-linejoin="round" pointer-events="none"/>`;
  return sh+g+ln([[x0,y1,z1],[x1,y1,z1],[x1,y0,z1]],.6)+ln([[x1,y1,z1],[x1,y1,z0]],.38);};}
function wrapPipe(f){return (p,col,w,...r)=>{const s=f(p,col,w,...r),d=/ d="([^"]+)"/.exec(s);if(!d||typeof w==='object')return s;const u=+w||2.4;
  return s+`<path d="${d[1]}" fill="none" stroke="#0b1016" stroke-opacity=".28" stroke-width="${r2(u*.42)}" stroke-linejoin="round" stroke-linecap="round" transform="translate(${r2(u*.07)},${r2(u*.09)})" pointer-events="none"/><path d="${d[1]}" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="${r2(u*.28)}" stroke-linejoin="round" stroke-linecap="round" transform="translate(${r2(-u*.05)},${r2(-u*.07)})" pointer-events="none"/>`;};}
// Flange face at x=f.x, back half (y<0): raised face, bolt holes or nuts that straddle the centreline, open bore.
// f: x, r (outside), rf, bc (bolt circle), h (hole), all radii in drawing units; n holes; cz centre height; bore; nut.
function mono(p){p=p.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),h=q=>{const o=[];for(const v of q){while(o.length>1&&cr(o[o.length-2],o[o.length-1],v)<=0)o.pop();o.push(v);}o.pop();return o;};return h(p).concat(h(p.reverse()));}
function flange(f){const s=f.s||1,x=f.x,z=f.cz||0,H=(X,R,cy,cz,a0,a1,n,o)=>{const q=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n+(o||0))*Math.PI/180;q.push([X*s,(cy-R*Math.sin(a))*s,(z+cz+R*Math.cos(a))*s]);}return q;};
  const pg=(q,at)=>`<polygon points="${pts(q)}" ${at}/>`;let g='';
  if(f.rf)g+=pg(H(x,f.rf,0,0,0,180,40),'fill="#C3CAD1" stroke="#1b2127" stroke-opacity=".45" stroke-width=".5"')+pg(H(x,f.rf,0,0,0,180,40),'fill="url(#lit-fx)"')
    +[.95,.9,.85,.8].map(k=>`<polyline points="${pts(H(x,f.rf*k,0,0,0,180,30))}" fill="none" stroke="#1b2127" stroke-opacity=".15" stroke-width=".5"/>`).join('');
  for(let i=f.n-1;i>=0;i--){const a=(i+.5)*360/f.n;if(a>180)continue;const t=a*Math.PI/180,cy=-f.bc*Math.sin(t),cz=f.bc*Math.cos(t),h=f.h;
    if(f.nut){const w=h*1.6,X=x+h*1.6,o=mono(H(x,w,cy,cz,0,360,6,30).concat(H(X,w,cy,cz,0,360,6,30)).map(P));
      g+=pg(o,'fill="#7E8893" stroke="#1b2127" stroke-opacity=".6" stroke-width=".5"')+pg(o,'fill="url(#lit-fy)"')+pg(H(X,w,cy,cz,0,360,6,30),'fill="#A3ADB7" stroke="#fff" stroke-opacity=".5" stroke-width=".5"');
      const e=mono(H(X,h*.85,cy,cz,0,360,14).concat(H(X+h*.9,h*.85,cy,cz,0,360,14)).map(P));g+=pg(e,'fill="#6B7580" stroke="#1b2127" stroke-opacity=".5" stroke-width=".4"')+pg(H(X+h*.9,h*.85,cy,cz,0,360,14),'fill="#B4BCC4"');}
    else g+=pg(H(x,h,cy,cz,0,360,20),'fill="#20262C" stroke="#fff" stroke-opacity=".55" stroke-width=".6"')+pg(H(x,h*.8,cy+h*.1,cz-h*.12,0,360,20),'fill="#0c1014" opacity=".55"');}
  if(f.bore)g+=pg(H(x,f.bore,0,0,0,180,40),'fill="#262D34" stroke="#1b2127" stroke-opacity=".6" stroke-width=".6"');
  return g;}
// Cooling ribs on a motor frame (x or y axis). Only the ribs that face the viewer are drawn.
function ribs(b,l,s){const c=l.c,k=l.k,L=l.hi-l.lo,x0=l.lo+L*.07,x1=l.hi-L*.09,sz=l.r*s/vb(),n=sz>.04?22:sz>.025?15:10,hw=Math.min(1,Math.max(.45,sz/.05));let g='';
  const at=(X,t,R)=>k===0?[X*s,(c[1]+R*Math.cos(t))*s,(c[2]+R*Math.sin(t))*s]:[(c[0]+R*Math.cos(t))*s,X*s,(c[2]+R*Math.sin(t))*s];
  for(let i=0;i<n;i++){const t=(-45+180*(i+.5)/n)*Math.PI/180;if(b.half&&Math.cos(t)>0)continue;const e=.6/n;
    g+=`<polyline points="${pts([at(x0,t,l.r),at(x1,t,l.r)])}" fill="none" stroke="#0b1016" stroke-opacity=".48" stroke-width="${r2(1.6*hw)}" pointer-events="none"/><polyline points="${pts([at(x0,t+e,l.r*1.01),at(x1,t+e,l.r*1.01)])}" fill="none" stroke="#fff" stroke-opacity=".32" stroke-width="${r2(.9*hw)}" pointer-events="none"/>`;}return g;}
// Round bar or rim along a path (w in screen pixels): outline, body, shade below, light above.
function rod(d,w,col){const st=(c,o,k,dx,dy)=>`<path d="${d}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="${r2(w*k)}" stroke-linecap="round" stroke-linejoin="round" transform="translate(${r2(dx)},${r2(dy)})"/>`,u=vb()/900*w;
  return st('#12171c',.8,1.25,0,0)+st(col,1,1,0,0)+st('#0b1016',.35,.45,u*.1,u*.2)+st('#fff',.65,.26,-u*.08,-u*.2);}
// If the device draws slower than about 25 frames a second for 2 seconds, use less detail (no grain, 2 shadow layers).
if(typeof requestAnimationFrame==='function')requestAnimationFrame(function first(t0){boot=false;let n=0,sum=0,last=t0;
  requestAnimationFrame(function tick(t){const d=t-last;last=t;if(d<400){sum+=d;n++;}if(n>=60){if(sum/n>40){low=true;return;}n=0;sum=0;}requestAnimationFrame(tick);});});
return {set flanges(v){FL=v;},set ribs(v){RB=v;},rod,wrapHull,wrapPoly,wrapCut,wrapBox,wrapPipe,get low(){return low;}};
})();
