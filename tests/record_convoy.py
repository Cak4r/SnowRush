"""Stock controls only. Start at the landscape Sunny Valley home on SnowPixel."""
from snowpixel import ready, sh, adb
from pathlib import Path
import json
import subprocess
import time

out = Path('build/demo3')
out.mkdir(exist_ok=True, parents=True)
ready()
assert any('studio.icefield.snowrush/.SlopeActivity' in line and 'topResumedActivity' in line
           for line in sh('dumpsys', 'activity', 'activities').splitlines())
# Show the five graphics options, set Auto, then choose the vehicle and use its skill.
# The run is unseeded, with the ordinary random encounters from the installed APK.
steps = [(1.34,1106,45),(2.56,481,448,480,89,396),(3.96,588,285),(5.19,321,287),
         (6.48,584,464),(7.78,353,451),(9.06,500,382),(10.45,586,503),
         (17.22,82,453),(26.91,1038,42),(30.16,1038,42),(36.84,1088,452,1088,452,1160)]
dest = '/data/local/tmp/snow-icepass.mp4'
t = time.monotonic()
proc = subprocess.Popen(['adb', '-s', 'emulator-5572', 'shell', 'screenrecord',
                         '--time-limit', '43', '--bit-rate', '10000000', dest])
with (out / 'play.jsonl').open('w', encoding='utf-8') as f:
    for i, (when, x, y, *drag) in enumerate(steps):
        time.sleep(max(0, t + when - time.monotonic()))
        event = dict(clock='controller_monotonic_seconds', capture_launch=t, session_id='play',
                     sequence=i+1, action='swipe' if drag else 'tap', x=x, y=y, swipe_end_duration=drag, viewport=[1170, 540],
                     coordinate_space='android_display_px', event_timestamp=None,
                     dispatch_started=time.monotonic(), status='failed')
        try:
            if drag:
                sh('input', 'swipe', x, y, *drag)
            else:
                sh('input', 'tap', x, y)
            event['status'] = 'success'
        finally:
            event['dispatch_finished'] = time.monotonic()
            f.write(json.dumps(event)+'\n')
            f.flush()
assert proc.wait(timeout=55) == 0
print(adb('pull', dest, str(out / 'play.mp4')))
sh('input', 'keyevent', 'BACK')
