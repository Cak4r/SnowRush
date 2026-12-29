"""ADB checks on the dedicated SnowPixel AVD only."""
from pathlib import Path
from subprocess import run, PIPE
import sys,time
out=Path("checks")
def adb(*a):
    b=run(['adb','-s','emulator-5572',*map(str,a)],stdout=PIPE,stderr=PIPE,timeout=65,check=True)
    return b.stdout
def sh(*a):return adb('shell',*a).decode(errors='replace').strip()
def shot(name):
    p=out/('android-'+name+'.png')
    data=adb('exec-out','screencap','-p')
    assert data.startswith(b'\x89PNG')
    p.write_bytes(data)
    print(p,len(data),flush=True)
def ready():
    avd=adb('emu','avd','name').decode().splitlines()
    if 'SnowPixel' not in avd:raise RuntimeError('Unexpected emulator')
    for _ in range(60):
        if sh('getprop','sys.boot_completed')=='1':return
        time.sleep(1.65)
    raise RuntimeError('Boot did not finish')
def go(*cmds):
    for cmd in cmds:
        if cmd=='install':
            print(adb('install','-r','release/SnowRush-Android.apk'),flush=True)
        elif cmd=='start':
            print(sh('am','start','-W','-n','studio.icefield.snowrush/.SlopeActivity'),flush=True)
        elif cmd=='quit':sh('am','force-stop','studio.icefield.snowrush')
        elif cmd=='stop':adb('emu','kill')
        elif cmd=='back':sh('input','keyevent','BACK')
        elif cmd=='home':sh('input','keyevent','HOME')
        elif cmd.startswith('tap-'):sh('input','tap',*cmd.split('-')[1:])
        elif cmd.startswith('slide-'):sh('input','swipe',*cmd.split('-')[1:])
        elif cmd.startswith('w-'):time.sleep(float(cmd.split('-')[1]))
        elif cmd.startswith('rot-'):sh('wm','user-rotation','lock',cmd.split('-')[1])
        elif cmd.startswith('snap-'):shot(cmd[5:])
        elif cmd=='info':
            print(sh('getprop','ro.build.version.release'))
            print('\n'.join(x for x in sh('dumpsys','gfxinfo','studio.icefield.snowrush').splitlines() if any(y in x for y in ['Total frames','Janky frames','90th percentile'])))
            print('\n'.join(x for x in sh('dumpsys','activity','activities').splitlines() if 'topResumedActivity' in x))
            log=adb('logcat','-d','-t','1000').decode('utf8',errors='replace')
            print('\n'.join(x for x in log.splitlines() if any(y in x for y in ['CONSOLE','WebGL','FATAL EXCEPTION','EGL_BAD']))[-1400:])
        else:raise ValueError(cmd)
if __name__=='__main__':ready();go(*sys.argv[1:])
