const C={steel:'#A3ADB7',steelL:'#C8D0D7',steelD:'#7E8893',cut:'#BCC3CA',interior:'#262D34',sense:'#F07C1B',plus:'#F2C230',minus:'#D64545',mgo:'#F2F0EA',cer:'#E8E1D3',brass:'#C9A227',brassL:'#DCC06A'};
const D=Math.PI/180,K=0.8660254;
const P=(x,y,z)=>[(x-y)*K,(x+y)*0.5-z];
const r1=n=>Math.round(n*10)/10;
const toS=a=>a.map(p=>{const q=p.length===3?P(p[0],p[1],p[2]):p;return r1(q[0])+','+r1(q[1]);}).join(' ');
const ES='stroke="#2a2f35" stroke-width=".5" stroke-linejoin="round"';
const poly=(a,at)=>`<polygon points="${toS(a)}" ${at||''}/>`;
const arc=(fn,a0,a1,n)=>{const o=[];for(let i=0;i<=n;i++)o.push(fn((a0+(a1-a0)*i/n)*D));return o;};
function hull(p3){
  const p=p3.map(q=>q.length===3?P(q[0],q[1],q[2]):q).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);
  const lo=[],up=[];
  for(const q of p){while(lo.length>=2&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0)lo.pop();lo.push(q);}
  for(let i=p.length-1;i>=0;i--){const q=p[i];while(up.length>=2&&cr(up[up.length-2],up[up.length-1],q)<=0)up.pop();up.push(q);}
  lo.pop();up.pop();return lo.concat(up);
}
const cut=a=>poly(a,`fill="${C.cut}"`)+poly(a,`fill="url(#hatch)" ${ES}`);
const rectY=(x0,x1,z0,z1)=>[[x0,0,z0],[x1,0,z0],[x1,0,z1],[x0,0,z1]];
const gY=inner=>`<g transform="matrix(${K},0.5,0,-1,0,0)">${inner}</g>`;
const gZ=(z0,inner)=>`<g transform="matrix(${K},0.5,${-K},0.5,0,${-z0})">${inner}</g>`;
const tY=(x,z,txt,at)=>{const q=P(x,0,z);return `<text transform="matrix(${K},0.5,0,1,${r1(q[0])},${r1(q[1])})" ${at||''}>${txt}</text>`;};
const part=(n,inner)=>`<g class="part" data-p="${n}">${inner}</g>`;
function vHalf(r,z0,z1,extra){
  const a0=arc(a=>[r*Math.cos(a),r*Math.sin(a),z0],180,360,28),a1=arc(a=>[r*Math.cos(a),r*Math.sin(a),z1],180,360,28);
  return {sil:hull(a0.concat(a1,extra||[])),top:a1,cut:rectY(-r,r,z0,z1)};
}
function xFull(x0,x1,cy,cz,r){
  const c=x=>arc(a=>[x,cy+r*Math.cos(a),cz+r*Math.sin(a)],0,360,24);
  return {sil:hull(c(x0).concat(c(x1))),cap:c(x1)};
}
function box(x0,x1,y0,y1,z0,z1,cols){
  return poly([[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]],`fill="${cols[0]}" ${ES}`)+poly([[x1,y0,z1],[x1,y1,z1],[x1,y1,z0],[x1,y0,z0]],`fill="${cols[1]}" ${ES}`)+poly([[x0,y1,z0],[x1,y1,z0],[x1,y1,z1],[x0,y1,z1]],`fill="${cols[2]}" ${ES}`);
}

