# Page-specific detail. Flange ratios (to outside radius) from the Texas Flange Class 150 and Class 300 tables: raised face, bolt circle, holes, hole radius.
F={'4x150':(.688,.833,8,.0833),'4x300':(.619,.788,8,.088),'6x150':(.773,.864,8,.080),'2x150':(.603,.792,4,.125),'3x300':(.606,.802,8,.107),'8x150':(.787,.870,8,.065)}
def fl(x,r,size,bore=0,cz=0,nut=0,face=1):
    rf,bc,n,h=F[size]
    return '{x:%g,r:%g,rf:%g,bc:%g,n:%d,h:%g,bore:%g,cz:%g,nut:%d}'%(x,r,(r*rf if face else 0),r*bc,n,r*h,bore,cz,nut)
back=lambda x,r,size,cz=0,nut=0: fl(x,r,size,0,cz,nut,0)
FL={
'v01':[back(-36,16,'4x150'),fl(40,16,'4x150',7)],
'v02':[back(-38,15,'4x300'),fl(42,15,'4x300',7)],
'v03':[back(-49,20,'4x300'),fl(54,20,'4x300',9)],
'v05':[back(-38,15,'4x150'),fl(42,15,'4x150',9)],
'v08':[back(-30,14,'2x150'),fl(34,14,'2x150',8)],
'v10':[back(-36,18,'6x150'),fl(40,18,'6x150',10)],
'v11':[back(-38,15,'4x150'),fl(42,15,'4x150',7)],
'v13':[fl(34,14,'4x150',0,2)],
'v16':[back(-17,6.5,'2x150'),fl(20,6.5,'2x150',3.5)],
'v18':[back(-11,6.5,'6x150',-32),fl(14,6.5,'6x150',4,-32)],
'v19':[back(-10,5,'4x150',-19),fl(12,5,'4x150',2.6,-19)],
'i11':[back(-40,58,'4x150'),back(48,58,'4x150',0,1)],
'i12':[back(30,52,'4x150',0,1)],
'i15':[back(48,50,'2x150',0,1)],
'i23':[back(64,22,'2x150',0,1)],
}
rb=lambda k,lo,hi,r,**o:'{k:%d,lo:%g,hi:%g,r:%g%s}'%(k,lo,hi,r,''.join(',%s:%g'%i for i in o.items()))
RB={'m05':[rb(0,31,40,4.2)],'m09':[rb(0,-32,-8,4.6)],'m10':[rb(0,-30,-15,5)],'m11':[rb(0,6,14,2.6)],'m17':[rb(0,-17,-7,3)],'m20':[rb(1,-18,-6,4)],'m21':[rb(1,-14,-4,3.2)],
'm22':[rb(0,10,15,2)],'m23':[rb(0,-10,10,7.6,half=1)],'m31':[rb(0,5.6,10.6,2.1)],'m32':[rb(1,-5.2,-.6,1.7)],'m36':[rb(0,11,13.6,1.1)],'m41':[rb(0,16,18,.9)],'m43':[rb(0,9,13,1.4)],'m45':[rb(0,-6,6,3)],
'm47':[rb(0,8.6,13,1.6)],'m59':[rb(0,-11,-3.2,3)],'m61':[rb(0,-11,-3.2,2.8)],'m62':[rb(0,-13.5,-8.5,2.4)]}
D={}
D['v01']=[
("""w=`<path d="${path3(ring(Rw))}Z" fill="none" stroke="#2a2f35" stroke-width="3.6"/><path d="${path3(ring(Rw))}Z" fill="none" stroke="#5B6670" stroke-width="2.4"/>`;""","""w='';const rim=LIT.rod(path3(ring(Rw))+'Z',5.5,'#66727D');"""),
("""w+=`<path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#2a2f35" stroke-width="2.4"/><path d="${path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]])}" stroke="#5B6670" stroke-width="1.4"/>`;}""","""w+=LIT.rod(path3([[0,0,zr],[Rw*Math.cos(a),Rw*Math.sin(a),zr]]),3.6,'#66727D');}w+=rim;"""),
]
D['m59']=[
("""for(let k=0;k<7;k++){const a=(200+k*22)*D;m+=`<path d="${path3([[-10.8,3*Math.cos(a),ZA+3*Math.sin(a)],[-3.4,3*Math.cos(a),ZA+3*Math.sin(a)]])}" stroke="#2A4D73" stroke-width=".5"/>`;}""",""),
]
D['i01']=[
('const v=vFull(bx,-30,6.5,40,49);bo+=poly(v.sil,`fill="${C.steelD}" ${E}`)+poly(v.top,`fill="${C.steelL}" ${E}`);',
 'const v=vFull(bx,-30,9,40,42);bo+=poly(v.sil,`fill="${C.steelD}" ${E}`)+poly(v.top,`fill="${C.steelL}" ${E}`);const hx=z=>arc(a=>[bx+7.4*Math.cos(a),-30+7.4*Math.sin(a),z],0,360,6),A=hx(42),B=hx(52);for(let q=0;q<6;q++){const a=(q*60+30)*D,l=Math.cos(a)+Math.sin(a);if(l>0.01)bo+=poly0([A[q],A[q+1],B[q+1],B[q]],`fill="${q===0?"#69737E":q===1?"#8E99A4":"#B6BFC7"}" ${E}`);}bo+=poly(B,`fill="${C.steelL}" ${E}`);'),
]
D['v08']=[
("polyS(Y0([[-30,-9],[0,-9],[0,21],[-14,21],[-14,9],[-30,9]])","polyS(Y0([[-34,-9],[0,-9],[0,21],[-14,21],[-14,9],[-34,9]])"),
("polyS(Y0([[30,-9],[0,-9],[0,21],[14,21],[14,9],[30,9]])","polyS(Y0([[34,-9],[0,-9],[0,21],[14,21],[14,9],[34,9]])"),
]
FL['v08']=[back(-30,14,'2x150'),fl(34,14,'2x150',9,0,0,0)]  # flat face: the drawn bore is wider than the raised face would be
FL['m58']=[back(-8,3,'3x300',4),fl(9,3,'3x300',1.4,4)]
FL['i11']=[back(-40,58,'4x150',0,1),back(48,58,'4x150',0,1)]
# Weld face: dark toes, bright crown and curved ripples laid over the page's own bead (size, colour and defects are not changed).
LW=r"""function weldFace(P3,x0,x1,yb,zb,leg,cv,s,st,dim,gr){if(x1-x0<0.3)return'';const pt=(x,t)=>{if(gr)return [x,yb+gr[0]*(1-2*t),zb+gr[1]*4*t*(1-t)];const L=leg(x),b=4*t*(1-t)*cv;return [x,yb+s*(L*(1-t)+b),zb+L*t+b];};let o='';
  const xs=[];for(let i=0;i<=24;i++)xs.push(x0+(x1-x0)*i/24);
  if(cv>0)[[0,.12,'#0b1016',.3],[.12,.28,'#0b1016',.12],[.42,.8,'#ffffff',.16],[.54,.7,'#ffffff',.3],[.9,1,'#0b1016',.26]].forEach(([a,b,c,op])=>{o+=`<path d="${P3(xs.map(x=>pt(x,a)).concat(xs.slice().reverse().map(x=>pt(x,b))))}Z" fill="${c}" opacity="${op}" stroke="none"/>`;});
  let dk='',lt='';for(let x=x0+0.12;x<x1-0.1;x+=st){const c=(d)=>P3([0.02,.18,.34,.5,.66,.82,.98].map(t=>pt(Math.min(x1,x+d+st*1.5*4*t*(1-t)),t)));dk+=c(0);lt+=c(st*0.3);}
  return o+`<path d="${dk}" fill="none" stroke="#1b222a" stroke-width=".7" opacity="${dim||.5}"/><path d="${lt}" fill="none" stroke="#ffffff" stroke-width=".6" opacity="${dim||.5}"/>`;}
"""
D['m66']=[
('function bead(x0,x1,leg,conv,col){',LW+'function bead(x0,x1,leg,conv,col){'),
('for(let x=-8.6;x<xd;x+=0.45){const L=leg*SC;bd+=`<path d="${p3([[x,YB+L*0.95,T+0.02],[x+0.18,YB+L*0.5+conv,T+L*0.5+conv],[x,YB+0.02,T+L*0.95]])}" fill="none" stroke="#8E99A4" stroke-width=".4"/>`;}','bd+=weldFace(p3,-9,xd,YB,T,()=>leg*SC,conv,1,0.36);'),
('YB+leg*SC*0.45+p[2]*0.7,T+leg*SC*0.45+p[2]*0.7]),`fill="#2A3036"`','YB+leg*SC*0.5+conv-p[2]*0.8,T+leg*SC*0.5+conv+p[2]*0.8]),`fill="#10151a" stroke="#ffffff" stroke-width=".5" stroke-opacity=".7"`'),
]
D['m67']=[
('function weld(w,s){',LW+'function weld(w,s){'),
('[b,y,0.6]],`fill="${col}" ${ES}`);}\n','[b,y,0.6]],`fill="${col}" ${ES}`)+weldFace(path3,a,b,y,0.6,()=>L,cv,s,0.42);}\n'),
('[b,wd,zz],[a,wd,zz]],`fill="${col}" ${ES}`);}});','[b,wd,zz],[a,wd,zz]],`fill="${col}" ${ES}`)+weldFace(path3,a,b,0,zz,0,cv,1,0.42,0,[wd,h]);}});'),
]
D['m68']=[
('function draw(){let g=\'\';const T=0.9,W=0.4;',LW+'function draw(){let g=\'\';const T=0.9,W=0.4;'),
('`fill="#C9CED4" stroke="#8E99A4" stroke-width=".3"`);}','`fill="#C9CED4" stroke="#C9CED4" stroke-width=".4"`);}wd+=weldFace(p3,-6,6,W/2,T,segLeg,0.03,1,0.3,.3);'),
('map(p=>[5.7+p[0],W/2+0.5,T+0.5+p[2]*0.5])','map(p=>[5.7+p[0]*.8,W/2+0.53-p[2]*.7,T+0.53+p[2]*.7])'),
('stroke="#2A3036" stroke-width="1" fill="none"/>`;\n    if(w.por)','stroke="#ffffff" stroke-width="2.6" opacity=".55" fill="none"/><path d="${p3([[-5.5,W/2+0.5,T+0.5],[-5.05,W/2+0.57,T+0.46],[-4.7,W/2+0.48,T+0.55],[-4.2,W/2+0.52,T+0.48],[-3.6,W/2+0.47,T+0.53]])}" stroke="#10151a" stroke-width="1.5" fill="none"/>`;\n    if(w.por)'),
('W/2+0.45+p[2]*0.4,T+0.45+p[2]*0.4]),`fill="#1A1F24"`','W/2+0.53-p[2]*0.75,T+0.53+p[2]*0.75]),`fill="#10151a" stroke="#ffffff" stroke-width=".5" stroke-opacity=".7"`'),
('`fill="#B9BEC4" ${ES}`);}\n  g+=part(3,wd);','`fill="#D6DADE" stroke="#2A3036" stroke-width=".8"`);}\n  g+=part(3,wd);'),
]
