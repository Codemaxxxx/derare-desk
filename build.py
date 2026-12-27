"""Build Derare Desk.
   python3 build.py        -> index.html (the web app for GitHub Pages)
   python3 build.py claude -> dist/claude.html (the same app as a Claude artifact)
The app source lives in src/. src/web/runtime.js connects the web version to Supabase."""
import json, os, re, subprocess, sys
here = os.path.dirname(os.path.abspath(__file__)); src = os.path.join(here, 'src')
os.chdir(src)
subprocess.run([sys.executable, 'mkhome.py'], check=True)
subprocess.run([sys.executable, 'build.py', 'home'], check=True, capture_output=True)
html = open(os.path.join(src, 'out-home', 'index.html'), encoding='utf-8').read()
os.chdir(here)
if len(sys.argv) > 1 and sys.argv[1] == 'claude':
    os.makedirs('dist', exist_ok=True); open('dist/claude.html', 'w', encoding='utf-8').write(html); print('dist/claude.html', len(html)); sys.exit()

def must(old, new, s, count=1):
    assert s.count(old) == count, (s.count(old), old[:60]); return s.replace(old, new)
h = html
h = re.sub(r'<meta name="claude:viewport-fit-sides"[^>]*>\s*', '', h)
# No zooming in or out: the app is laid out for the screen, and iOS would zoom into small text fields
h = must('content="width=device-width, initial-scale=1, viewport-fit=cover"', 'content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"', h)
h = re.sub(r'<script type="application/json" id="claude-artifacts-manifest">.*?</script>\s*', '', h, flags=re.S)
# Files: served by the service worker from storage, relative to the app's folder
h = must("('/_blob/'+r.id)", "('_blob/'+r.id)", h)
h = must("('/_blob/'+id)", "('_blob/'+id)", h)
# The login can take longer than the artifact's 10 s connection wait
h = must("render();toast('Could not reach your account. Saving in this browser for now.')}},10000)", "render();toast('Could not reach your account. Saving in this browser for now.')}},864e5)", h)
head = '''<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#121516">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Derare Desk">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="192x192" href="icons/icon-192.png">
<style>
/* Home-screen app: the page starts under the iPhone status bar, so keep everything below it */
:root{padding-top:env(safe-area-inset-top,0px)}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);z-index:40;background:color-mix(in srgb,var(--bg) 82%,transparent);-webkit-backdrop-filter:blur(24px) saturate(160%);backdrop-filter:blur(24px) saturate(160%);pointer-events:none}
body.rfull::before{display:none}
body.wp::before{background:rgba(14,16,17,.6)}
@media (pointer:coarse){input,select,textarea{font-size:16px!important}}
html{overscroll-behavior:none}
</style>
<script src="vendor/supabase.js"></script>
<script src="config.js"></script>
<script>''' + open('src/web/runtime.js', encoding='utf-8').read() + '''</script>
'''
h = must('</head>', head + '</head>', h)
open('index.html', 'w', encoding='utf-8').write(h); print('index.html', len(h))
