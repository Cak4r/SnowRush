"""Build a local Android package using JDK 17 and Android SDK Build Tools 35, without Gradle."""
import os, subprocess as sp, secrets, shutil, sys, zipfile
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
src=root/'android'
out=root/'build/android'
private=root/'build/private'
sdk=Path(os.environ.get('ANDROID_HOME',r'D:\Android\Sdk'))
tools=sdk/'build-tools/35.0.0'
jar=sdk/'platforms/android-35/android.jar'
dest=root/'release/SnowRush-Android.apk'
for d in ('res/drawable-nodpi','assets','classes','dex'): (out/d).mkdir(parents=True,exist_ok=True)
private.mkdir(exist_ok=True)
shutil.copy('web/icon192.png',out/'res/drawable-nodpi/icon.png')
shutil.copy('release/SnowRush.html',out/'assets/index.html')
def run(*args):sp.run(list(map(str,args)),check=True)
run(tools/'aapt2.exe','compile','--dir',out/'res','-o',out/'res.zip')
run(tools/'aapt2.exe','link','-o',out/'res.apk','-I',jar,'--manifest',src/'AndroidManifest.xml','-A',out/'assets',out/'res.zip')
run('javac','-source','8','-target','8','-encoding','UTF-8','-classpath',jar,'-d',out/'classes',src/'SlopeActivity.java')
run('java','-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--release','--lib',jar,'--min-api','26','--output',out/'dex',*list((out/'classes').rglob('*.class')))
with zipfile.ZipFile(out/'res.apk','a',zipfile.ZIP_DEFLATED,compresslevel=9) as z:z.write(out/'dex/classes.dex','classes.dex')
run(tools/'zipalign.exe','-f','-p','4',out/'res.apk',out/'unsigned.apk')
ks=private/'snowrush.p12'
pw=private/'password.txt'
if not ks.exists():
    pw.write_text(secrets.token_urlsafe(22),encoding='ascii')
    run('keytool','-genkeypair','-alias','snowrush','-keystore',ks,'-storepass:file',pw,'-keyalg','RSA','-keysize','3072','-validity','10000','-dname','CN=Snow Rush Local,O=Icefield Studio')
tool=['java','-jar',tools/'lib/apksigner.jar']
run(*tool,'sign','--ks',ks,'--ks-key-alias','snowrush','--ks-pass','file:'+str(pw),'--v4-signing-enabled','false','--out',dest,out/'unsigned.apk')
run(*tool,'verify','--verbose',dest)
run(tools/'aapt.exe','dump','permissions',dest)
with zipfile.ZipFile(dest) as z:assert z.read('assets/index.html')==(root/'release/SnowRush.html').read_bytes()
print('Built',dest,dest.stat().st_size,'bytes')
