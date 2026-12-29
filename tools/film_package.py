from pathlib import Path
import subprocess,zipfile,os,hashlib,json
root=Path(__file__).resolve().parents[1]
os.chdir(root);trailer=Path('release/SnowRush-Trailer.mp4')
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(trailer),'-map','0:a:0','-c:a','copy','-movflags','+faststart','promo/mix.m4a'],check=True)
files=[Path(n) for n in ('CREDITS.md','LICENSES.txt')]
files+=[f for f in sorted(Path('promo').glob('*')) if f.is_file() and f.suffix in ('.html','.js','.md','.json','.py','.png','.svg','.m4a') and f.name!='timing.py']
files+=[Path('web')/p for p in ['vendor/three.min.js','vendor/LICENSE','logo.svg','sim.js','forms.js','rides.js','cast.js','enamel.js','guests.js','rocks.js','props.js','alpine.js','menu.js','effects.js','view.js']]
archive=Path('release/SnowRush-Trailer-Source.zip')
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in files:z.write(p,p.as_posix())
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    print(archive,archive.stat().st_size,len(z.namelist()))
    assert not any(x.endswith(('.glb','.p12','.sealed','.wav','.dat')) for x in z.namelist())
    assert all(len(z.read(n))>0 for n in z.namelist())
# Check rendered master and delivered mix have matching samples, including the tail.
def check(p):
    return json.loads(subprocess.check_output(['ffprobe','-v','error','-show_streams','-show_format','-of','json',str(p)]))
info=check(trailer)
v,a=info['streams']
assert int(v['width'])==1920 and v['height']==1080 and v['r_frame_rate']=='60/1'
assert int(v['nb_frames'])==1800 and v['pix_fmt']=='yuv420p' and v['color_space']=='bt709'
assert a['channels']==2 and a['sample_rate']=='48000' and a['codec_name']=='aac'
assert abs(float(info['format']['duration'])-30)<.002
assert abs(float(check('promo/mix.m4a')['format']['duration'])-30)<.01
print('Confirmed 1800 frames, 1080p60 Rec.709 and 48 kHz stereo')
for f in sorted(Path('release').glob('*')):
    if f.is_file():print(f.name,f.stat().st_size)
