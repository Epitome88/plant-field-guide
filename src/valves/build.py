import sys
name,title=sys.argv[1],sys.argv[2]
g=open('vg/gate.html').read();b=open('vg/gate-body.html').read()
head=g[:g.find(b[:200])].replace('<title>Gate Valve</title>',f'<title>{title}</title>')
h=open('helpers_tc.js').read()
open(f'vg/{name}.html','w').write(head+open(f'vg/{name}-body.html').read()+'<script>(function(){\n'+h+'\n'+open(f'vg/{name}-main.js').read()+'\n</script>\n</body>\n</html>\n')
