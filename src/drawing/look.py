#!/usr/bin/env python3
"""Add the realistic drawing look to built pages: shading, soft shadows, bolt holes, motor ribs, weld beads.

usage: python3 look.py PAGES_DIR [id ...]     (changes the pages in place, for example: python3 look.py ../../pages m01 v03)

The app build (src/app/build.py) calls apply_dir() by itself. A page that already has the look, or that
has no main drawing (v20), is left as it is. The look only draws on top of the page's own shapes:
text, part numbers, controls and simulations do not change.

  lit.js     the shading layer. It wraps the drawing helpers poly, hull, cut, box and pipe.
  lit.css    the backdrop, and the light edge on dark markings in dark mode
  detail.py  shapes for single pages, by page id: flange faces (FL), motor ribs (RB), text swaps (D)

If you change drawing code that detail.py swaps, the build stops and names the page and the text.
"""
import re,sys,pathlib
H=pathlib.Path(__file__).resolve().parent
sys.path.insert(0,str(H))
from detail import D,FL,RB
ENG=(H/'lit.js').read_text(encoding='utf-8');CSS=(H/'lit.css').read_text(encoding='utf-8')
MARK='LIT.wrapPoly('
def look(i,s):
    """Return page i (its HTML text s) with the look added."""
    if MARK in s or 'id="rig"' not in s: return s
    def sub1(a,b):
        nonlocal s
        n=s.count(a)
        if n!=1: raise SystemExit(f'{i}: expected this text once, found it {n} times: {a[:80]!r}')
        s=s.replace(a,b)
    POLY="const poly=(a,at)=>`<polygon points=\"${toS(a)}\" ${at||''}/>`;"
    sub1(POLY,POLY.replace('const poly=','const poly0=')+'\nconst poly=LIT.wrapPoly(poly0);')
    sub1('function hull(p3){','const hull=LIT.wrapHull(hull0);\nfunction hull0(p3){')
    s,n=re.subn(r'^const cut=(a=>poly\(a,`fill="\$\{C\.cut\}"`\).*);$',r'const cut=LIT.wrapCut(null,poly0);',s,flags=re.M)
    if n!=1: raise SystemExit(f'{i}: the helper "cut" was not found once')
    BOX='function box(x0,x1,y0,y1,z0,z1,cols){'
    if BOX in s: sub1(BOX,'const box=LIT.wrapBox(box0);\n'+BOX.replace('box(','box0(',1))
    s=re.sub(r'^const pipe=(\(pts,col,w\)=>.*);$',r'const pipe=LIT.wrapPipe(\1);',s,flags=re.M)
    # softer edge lines
    s=s.replace('''const ES='stroke="#2a2f35" stroke-width=".5" stroke-linejoin="round"';''','''const ES='stroke="#1b2127" stroke-opacity=".55" stroke-width=".5" stroke-linejoin="round"';''')
    s=s.replace('stroke="rgba(30,35,40,.42)" stroke-width=".9"','stroke="rgba(30,35,40,.30)" stroke-width=".7"')
    for a,b in D.get(i,[]): sub1(a,b)
    sub1('</head>','<style>'+CSS+'</style>\n</head>')
    k=s.rindex('<script>(function(){') if '<script>(function(){' in s else s.rindex('<script>')
    extra=(('LIT.flanges=['+','.join(FL[i])+'];') if i in FL else '')+(('LIT.ribs=['+','.join(RB[i])+'];') if i in RB else '')
    return s[:k]+'<script>'+ENG+extra+'</script>\n'+s[k:]
def apply_dir(d,ids=None):
    """Add the look to the pages in folder d. Returns how many pages changed."""
    d=pathlib.Path(d);n=0
    for i in ids or [p.stem for p in sorted(d.glob('*.html'))]:
        f=d/f'{i}.html';a=f.read_text(encoding='utf-8');b=look(i,a)
        if b!=a: f.write_text(b,encoding='utf-8');n+=1
    return n
if __name__=='__main__':
    if len(sys.argv)<2: raise SystemExit(__doc__)
    print(apply_dir(sys.argv[1],sys.argv[2:]),'pages changed')
