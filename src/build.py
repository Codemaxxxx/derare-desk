import sys
name=sys.argv[1]
t=open(name+'.html').read();base=open('base.css').read();core=open('core.js').read();m=open('mark-symbol.txt').read()
ov=''
try: ov=open(name+'-overlay.js').read()
except FileNotFoundError: pass
core=core.replace('/*OVERLAY*/',ov)
out=t.replace('{{BASE}}',base).replace('{{CORE}}',core).replace('<!--MARK-->','<svg aria-hidden="true" style="position:absolute;width:0;height:0;overflow:hidden">'+m+'</svg>')
import os
os.makedirs('out-'+name,exist_ok=True)
open('out-'+name+'/index.html','w').write(out);print(name,len(out))
