#!/usr/bin/env python3
"""Add a built plant-equipment page to the app and the local plan doc.
usage: addpage.py spec.json
spec: {key,id,title,desc,sim,sec,src,terms:[[t,d],...],rel:[...keys],paths:{name:[desc or null]},plan_row:"text for planned table match", notes:"built-table notes"}
"""
import json,sys,subprocess,re
sp=json.load(open(sys.argv[1]))
A='/home/claude/app/'
k=sp['key'];mk='m'+k
t=json.load(open(A+'mtabs.json'))
t=[x for x in t if x['key']!=k]+[dict(key=k,id=sp['id'],num=k,title=sp['title'],desc=sp['desc'],sim=sp['sim'],sec=sp['sec'],src=sp['src'])]
t.sort(key=lambda x:x['key']);json.dump(t,open(A+'mtabs.json','w'),indent=1)
m=json.load(open(A+'mterms.json'))
for a,b in sp.get('terms',[]): m=[x for x in m if x[0]!=a]+[[a,b,[mk]]]
json.dump(m,open(A+'mterms.json','w'),ensure_ascii=False,indent=1)
r=json.load(open(A+'rel.json'))
for b in sp.get('rel',[]):
  r.setdefault(mk,[]);r.setdefault(b,[])
  if b not in r[mk]:r[mk].append(b)
  if mk not in r[b]:r[b].append(mk)
json.dump(r,open(A+'rel.json','w'),indent=1)
p=json.load(open(A+'paths.json'))
for name,desc in sp.get('paths',{}).items():
  hit=[x for x in p if x[0]==name]
  if hit:
    if mk not in hit[0][2]:hit[0][2].append(mk)
  else:p.append([name,desc or '',[mk]])
json.dump(p,open(A+'paths.json','w'),ensure_ascii=False,indent=1)
print(subprocess.run(['python3','build.py'],cwd=A,capture_output=True,text=True).stdout.strip()[-80:])
# plan doc
pd='/home/claude/plant-equipment-plan.md';s=open(pd).read()
s2=re.sub(r'^(\| %s \|[^\n]*\| )planned \|$'%k,r'\1done |',s,flags=re.M)
if s2==s:print('WARN plan row not found')
if ('| %s | %s | https'%(k,sp['plan_title'])) not in s2:
  s2=s2.rstrip('\n')+'\n| %s | %s | https://claude.ai/artifact/%s |\n'%(k,sp['plan_title'],sp['id'])
dd='/home/claude/pe-details-25-48.md';d=open(dd).read()
if ('| %s |'%k) not in d:open(dd,'w').write(d.rstrip('\n')+'\n| %s | %s | https://claude.ai/artifact/%s | %s |\n'%(k,sp['plan_title'],sp['id'],sp['notes']))
open(pd,'w').write(s2);print('plan ok')
