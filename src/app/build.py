import json,re,shutil,html,sys,pathlib
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parent.parent/'drawing'))
import look  # the drawing look: src/drawing
B='/home/claude/'
itabs=json.load(open(B+'book/tabs.json'))
vs=open(B+'vbook/index.html').read();i=vs.find('const TABS=')+11;j=vs.find(';\nconst $',i);vtabs=json.loads(vs[i:j])
pages=[]
for t in itabs:
  if t['key']=='glossary':continue
  k='i'+t['key'];shutil.copy(B+'book/pages/%s.html'%t['key'],'pages/%s.html'%k)
  pages.append(dict(k=k,g='i',num=t['num'],title=t['title'],desc=t['desc'],sim=t.get('sim',''),sec=t['sec'],id=t['id']))
for t in vtabs:
  k='v'+t['key'];shutil.copy(B+'vbook/pages/%s.html'%t['key'],'pages/%s.html'%k)
  pages.append(dict(k=k,g='v',num=t['num'],title=t['title'],desc=t['desc'],sim=t.get('sim',''),sec=t['sec'],id=t['id']))
for t in json.load(open('mtabs.json')):
  k='m'+t['key'];shutil.copy(B+'pe/%s.html'%t['src'],'pages/%s.html'%k)
  pages.append(dict(k=k,g='m',num=t['num'],title=t['title'],desc=t['desc'],sim=t.get('sim',''),sec=t['sec'],id=t['id']))
print('drawing look added to',look.apply_dir('pages',[p['k'] for p in pages]),'pages')
def strip(s):
  s=re.sub(r'<script.*?</script>','',s,flags=re.S);s=re.sub(r'<svg.*?</svg>','',s,flags=re.S);s=re.sub(r'<[^>]+>',' ',s);return re.sub(r'\s+',' ',html.unescape(s)).strip()
secs=[];parts=[]
for p in pages:
  s=open('pages/%s.html'%p['k']).read()
  for m in re.finditer(r'<section class="card[^"]*" id="([^"]+)"[^>]*>(.*?)</section>',s,flags=re.S):
    sid,body=m.group(1),m.group(2);h=re.search(r'<h2[^>]*>(.*?)</h2>',body,flags=re.S)
    if not h or sid=='detail':continue
    secs.append([p['k'],sid,strip(h.group(1)),strip(body)[:700]])
  sc=s[s.rfind('<script>'):]
  for m in re.finditer(r"\{n:(\d+),name:'((?:[^'\\]|\\.)*)'(.*?)\}\s*[,\]]",sc,flags=re.S):
    d=re.search(r"does:'((?:[^'\\]|\\.)*)'",m.group(3))
    parts.append([p['k'],int(m.group(1)),m.group(2).replace("\\'","'"),(d.group(1).replace("\\'","'") if d else '')[:220]])
# glossary
g=open(B+'book/pages/glossary.html').read();a=g.find('const G=[')+8;b=g.find('\n].sort',a)+2
import subprocess
G=json.loads(subprocess.run(['node','-e','process.stdout.write(JSON.stringify('+g[a:b]+'))'],capture_output=True,text=True).stdout)
terms=[[t[0],t[1],['i%02d'%n for n in t[2]]] for t in G]
terms+=json.load(open('vterms.json'))+json.load(open('mterms.json'))
terms.sort(key=lambda t:t[0].lower())
data=dict(pages=pages,secs=secs,parts=parts,terms=terms,rel=json.load(open('rel.json')),paths=json.load(open('paths.json')),sym=json.load(open('symptoms.json')),cards=json.load(open('cards.json')),skills=json.load(open('skills.json')),roles=json.load(open('roles.json')),judg={k:v for f in ['judg1.json','judg2.json','judg3.json'] for k,v in json.load(open(f)).items()})
s=open('shell.html').read().replace('__DATA__',json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<\\/'))
open('index.html','w').write(s)
print(len(pages),len(secs),len(parts),len(terms),len(s))
