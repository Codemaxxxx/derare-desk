import json
b=open('bento.html').read()
headpart,rest=b.split('</style>',1)
headpart=headpart.replace('family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500','family=Inter+Tight:wght@300..700&family=Gloock&family=Newsreader:opsz,wght@6..72,400')
headpart=headpart.replace('<meta name="claude:viewport-fit-sides" content="cover">','<meta name="claude:viewport-fit-sides" content="cover">\n<script type="application/json" id="claude-artifacts-manifest">{"permissions":["full-access"]}</script>')
headpart=headpart.replace('try{var p=localStorage.getItem("rd-pal");if(p)document.documentElement.dataset.pal=p}catch(e){}','try{var p=localStorage.getItem("rd-pal");if(p)document.documentElement.dataset.pal=p;var t=JSON.parse(localStorage.getItem("rd-theme")||"null");if(t)document.documentElement.dataset.theme=t}catch(e){}')
css=open('desk.css').read()
body=open('home-body.html').read()
open('home.html','w').write(headpart+'\n'+css+body)
files={n:open('live/'+n).read() for n in ['README.txt','derare_live.py','photoshop.jsx','indesign.jsx','illustrator.jsx']}
lay=open('home-layer.js').read().replace('/*LIVEFILES*/{}',json.dumps(files).replace('</','<\\/'))
open('home-overlay.js','w').write(open('bento-overlay.js').read()+'\n'+lay)
