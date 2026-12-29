"""Release archive allowlists. Exclude the signing key, raw licensed downloads and temporary work."""
from pathlib import Path
import os,zipfile,shutil,json,hashlib
root=Path(__file__).resolve().parents[1]
os.chdir(root);output=Path('release')
lic=Path('web/vendor/LICENSE').read_text(encoding='utf8')
qr=Path('build/modeltools/qrcode-8.2.dist-info/LICENSE')
qrlic=qr.read_text(encoding='utf8') if qr.exists() else Path('LICENSES.txt').read_text(encoding='utf8').split('QR TABLE\n')[-1]
notices='THREE.JS\n'+lic+'\n\nQR TABLE\n'+qrlic
Path('LICENSES.txt').write_bytes(('\n'.join(line.rstrip() for line in notices.rstrip().splitlines())+'\n').encode('utf-8'))
for name in ['CREDITS.md','CHANGELOG.md','BUILD.md','README.md','HANDOFF.md','LICENSES.txt']:shutil.copy(name,output/name)
(output/'docs').mkdir(parents=True,exist_ok=True)
images=['docs/snowrush.png','docs/glacier.png']
for pic in images:shutil.copy(pic,output/pic)
shutil.copy('art/SnowRush.blend',output/'SnowRush.blend')
def writezip(path,files):
    with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for f,n in files:z.write(f,n)
    with zipfile.ZipFile(path) as z:
        assert not z.testzip()
        assert not any(k.lower().endswith(('.glb','.p12','.dat','.sealed')) or 'private/' in k for k in z.namelist())
        print(path,len(z.namelist()),path.stat().st_size)
base=['SnowRush.html','SnowRush-Phone.exe','SnowRush-Android.apk','README.md','LICENSES.txt','CREDITS.md','CHANGELOG.md','BUILD.md']
writezip(output/'SnowRush-Play.zip',[(output/n,n)for n in base+['HANDOFF.md']+images])
files=[]
for p in (Path('web'),Path('tools'),Path('android'),Path('tests'),Path('art')):
    for f in sorted(p.rglob('*')):
        if f.is_file() and f.suffix not in ['.pyc','.blend1'] and f.name not in ['render.cjs'] and '__pycache__' not in f.parts:
            files.append((f,f.as_posix()))
for f in ['README.md','CREDITS.md','LICENSES.txt','BUILD.md','CHANGELOG.md','HANDOFF.md','package.json','.gitignore','.gitattributes','AGENTS.md']+images:
    if Path(f).is_file():files.append((Path(f),f))
writezip(output/'SnowRush-Source.zip',files)
with zipfile.ZipFile(output/'SnowRush-Android.apk') as z:
    assert z.read('assets/index.html')==(output/'SnowRush.html').read_bytes()
    assert 'android.permission.INTERNET'.encode('utf-16le') not in z.read('AndroidManifest.xml')
with zipfile.ZipFile(output/'SnowRush-Web.zip') as z:
    assert not z.testzip()
    for f in Path('web').rglob('*'):
        if f.is_file():assert z.read(f.relative_to('web').as_posix())==f.read_bytes()
assert (output/'SnowRush.html').read_bytes() in (output/'SnowRush-Phone.exe').read_bytes()
s=(output/'SnowRush.html').read_text(encoding='utf8')
assert 'window.QA=' not in s and 'script src=' not in s
print('identical game confirmed in APK, QR launcher and single HTML')
