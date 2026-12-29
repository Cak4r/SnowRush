"""Package the game into one file; no server, CDN or install required on a desktop."""
import base64,json,sys,html,re,hashlib,zipfile,shutil
from pathlib import Path
root=Path(__file__).resolve().parents[1]
web=root/'web'
release=root/'release'
build=root/'build'
release.mkdir(exist_ok=True)
build.mkdir(exist_ok=True)
def read(p):return p.read_text(encoding='utf-8')
def write(p,s):
    p.parent.mkdir(exist_ok=True,parents=True)
    p.write_text(s,encoding='utf-8')
def data(filename):
    kind='image/svg+xml' if filename.endswith('.svg') else 'audio/mpeg' if filename.endswith('.mp3') else 'image/png'
    return 'data:'+kind+';base64,'+base64.b64encode((web/filename).read_bytes()).decode('ascii')
def bundle(test=False):
    page=read(web/'index.html')
    page=re.sub(r'\s*<link rel="(?:apple-touch-icon|manifest)".*?>','',page)
    page=page.replace('href="icon.png"','href="'+data('icon192.png')+'"')
    page=page.replace('src="logo.svg"','src="'+data('logo.svg')+'"')
    page=page.replace('<link rel="stylesheet" href="ice.css">','<style>\n'+read(web/'ice.css')+'\n</style>')
    page=page.replace('<link rel="stylesheet" href="season.css">','<style>\n'+read(web/'season.css')+'\n</style>')
    page=page.replace('src="powder.mp3"','src="'+data('powder.mp3')+'"')
    def inline(match):
        file=match[1]
        js=read(web/file)
        if file=='vendor/three.min.js':
            js='/*\n'+read(web/'vendor/LICENSE')+'*/\n!'+js[js.index('/**'):]
        if file=='game.js' and test:
            hook=read(root/'tests/hook.js')
            js=js.replace('/* TEST_HOOK */',hook)
        return '<script>\n'+js.replace('</script>','<\\/script>')+'\n</script>'
    return re.sub('<script src="([^"]+)"></script>',inline,page)
if __name__=='__main__':
    out=bundle();assert 'script src=' not in out and 'TEST_HOOK */' in out
    write(release/'SnowRush.html',out.replace('/* TEST_HOOK */',''))
    if '--qa' in sys.argv:
        (root/'checks').mkdir(exist_ok=True)
        write(build/'qa.html',bundle(True))
    if '--zip' in sys.argv:
        with zipfile.ZipFile(release/'SnowRush-Web.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
            for p in web.rglob('*'):
                if p.is_file():z.write(p,p.relative_to(web).as_posix())
    print('HTML',len(out.encode('utf-8')),'bytes')
