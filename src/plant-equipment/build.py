import sys
name,title=sys.argv[1],sys.argv[2]
g=open('/home/claude/vg/gate.html').read();b=open('/home/claude/vg/gate-body.html').read()
head=g[:g.find(b[:200])].replace('<title>Gate Valve</title>',f'<title>{title}</title>')
h=open('/home/claude/helpers_tc.js').read()
open(f'/home/claude/pe/{name}.html','w').write(head+open(f'/home/claude/pe/{name}-body.html').read()+'<script>(function(){\n'+h+'\n'+open(f'/home/claude/pe/{name}-main.js').read().replace('//@COMMON',open('/home/claude/pe/common.js').read()).replace('//@PROC',open('/home/claude/pe/proc.js').read()).replace('//@SCEN',open('/home/claude/pe/scen.js').read())+'\n</script>\n</body>\n</html>\n')
