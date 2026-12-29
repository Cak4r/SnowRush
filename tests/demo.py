"""Scripted inputs against a dedicated Android emulator. No device or host audio is recorded."""
from snowpixel import ready,sh,adb
from pathlib import Path
import time,subprocess,sys,json
out=Path('build/demo')
take=sys.argv[1] if len(sys.argv)>1 else 'take'
assert take.isalnum()
ready()
assert 'studio.icefield.snowrush/.SlopeActivity' in sh('dumpsys','activity','activities')
steps=[
(1.56,160,447),(2.93,585,382),(4.275,637,382),(5.49,842,382),(6.734,481,382),
(8.27,581,507),(10.17,237,375),
(11.72,1079,443,1285),
(14.42,1022,41),(16.03,1022,41),(16.42,1078,442,1300),
(18.22,953,468),(18.98,582,41,1235),
(20.56,1110,38),(21.53,369,296),(22.82,754,175),(23.82,590,351),
(24.63,1083,451,1225),(26.19,582,41,1635),(28.34,1107,48),(29.31,733,413)]
dest='/data/local/tmp/snow-'+take+'.mp4'
t=time.monotonic()
proc=subprocess.Popen(['adb','-s','emulator-5572','shell','screenrecord','--time-limit','32','--bit-rate','10000000',dest])
with (out/(take+'.jsonl')).open('w',encoding='utf-8') as f:
    for i,(when,x,y,*dur) in enumerate(steps):
        time.sleep(max(0,t+when-time.monotonic()))
        event=dict(clock='controller_monotonic_seconds',capture_launch=t,session_id=take,sequence=i+1,action='tap' if not dur else 'stationary press',duration_ms=dur[0] if dur else None,x=x,y=y,coordinate_space='android_display_px',viewport=[1170,540],event_timestamp=None,dispatch_started=time.monotonic(),status='failed')
        try:
            if dur:sh('input','swipe',x,y,x,y,dur[0])
            else:sh('input','tap',x,y)
            event['status']='success'
        finally:
            event['dispatch_finished']=time.monotonic()
            f.write(json.dumps(event)+'\n');f.flush()
assert proc.wait(timeout=18)==0
print(adb('pull',dest,str(out/(take+'.mp4'))))
