"""Cinetic Studio 3.1 film driver. Draw the WebGL layers and Canvas type, one frame at a time."""
import sys, os, base64, json, time, argparse
from pathlib import Path
import cv2, numpy as np
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse,unquote
root=Path(__file__).resolve().parents[1]
os.chdir(root)
work=root/'build/promo-v2'
work.mkdir(parents=True,exist_ok=True)
scripts=Path(os.getenv('CINETIC_SCRIPTS',str(Path.home()/'.codex/skills/cinetic-studio/scripts')))
sys.path.insert(0,str(scripts))
import stage as st
def route_files(route):
    u=urlparse(route.request.url)
    file=(root/unquote(u.path).lstrip('/')).resolve()
    if u.hostname=='film.local' and file.is_file() and file.is_relative_to(root) and file.relative_to(root).parts[0] in ('web','promo'):
        route.fulfill(path=file)
    else:route.abort()
def prepare():
    mark=(root/'web/logo.svg').read_text(encoding='utf-8')
    (root/'promo/mark.svg').write_text(mark.replace('<svg ','<svg width="2416" height="864" '),encoding='utf-8')
class Picture:
    def __init__(self,width,software=False,lossless=False):
        self.pw=sync_playwright().start()
        self.browser=self.pw.chromium.launch(channel="chrome",headless=True,args=['--enable-gpu','--disable-gpu-watchdog','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--mute-audio','--disable-background-networking','--use-angle='+('swiftshader' if software else 'd3d11')])
        self.ctx=self.browser.new_context(viewport={'width':width,'height':width*9//16},device_scale_factor=1,service_workers='block')
        self.ctx.route('**/*',route_files)
        self.pg=self.ctx.new_page();self.errors=[]
        self.pg.on('pageerror',lambda e:self.errors.append(str(e)))
        self.pg.on('console',lambda m:self.errors.append(m.text[:1280]) if m.type=='error' else None)
        self.pg.goto('https://film.local/promo/index.html?cinetic=render&w='+str(width),wait_until='load')
        if self.errors:raise RuntimeError(self.errors)
        self.pg.evaluate('() => window.cinetic.ready')
        self.cuts=self.pg.evaluate('() => window.cinetic.cuts')
        self.lossless=lossless
        print('ready',self.pg.evaluate('()=>{const p=Cine.renderer.getContext();let e=p.getExtension("WEBGL_debug_renderer_info");return e?p.getParameter(e.UNMASKED_RENDERER_WEBGL):"WebGL"}'),flush=True)
        self.started=time.monotonic();self.n=0
    def sample(self,f):
        self.n+=1
        if self.n%60==0:print('frame',round(f,2),'elapsed',round(time.monotonic()-self.started,1),'s',flush=True)
        b=self.pg.evaluate('([f,lossless])=>{const s=window.cinetic;s.draw(f,Math.floor(f));return s.canvas.toDataURL(lossless?"image/png":"image/jpeg",.978).split(",")[1]}',[float(f),self.lossless])
        if self.errors:raise RuntimeError(self.errors)
        a=np.frombuffer(base64.b64decode(b),np.uint8)
        return cv2.cvtColor(cv2.imdecode(a,cv2.IMREAD_COLOR),cv2.COLOR_BGR2RGB)
    def close(self):
        self.browser.close();self.pw.stop()
def story(p,filename,fps,width,low=0,hi=None,cache=False):
    def scene(t,frame):return p.sample(t*60)
    files=list(Path('promo').glob('*.js'))+list(Path('web').glob('*.js'))+list(Path('promo').glob('*.png'))+[Path('promo/index.html'),Path('promo/mark.svg'),Path(__file__)]
    print('render',filename,low,hi,flush=True)
    def exposure(t):
        # Three subframes only on fast mechanical moves. Hold the lockup perfectly sharp.
        if any(abs(t-k)<.127 for k in [.70,2.20,3.70,5.20,5.89,6.648,7.391,8.2,8.633,9.142,9.7,10.83,12.58,15.7,18.7,20.20,21.7,24.62,25.64,27.53]):return 3
        return 2 if 13.13<t<14.988 or 24.76<t<25.38 else 1
    st.render(scene,filename,30,width=width,height=width*9//16,fps=fps,start=low,stop=hi,threads=3,crf=15 if width>1024 else 17,
        cuts=[round(v*fps/60) for v in p.cuts],
        samples=exposure if width>=1500 else 1,shutter=.42,cache=work/'parts' if cache else None,chunk=120,inputs=files,revision='Snow Rush · ice pass 2 · '+str(width))
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--width',type=int,default=960)
    parser.add_argument('--fps',type=int,default=60)
    parser.add_argument('--frames',type=float,nargs='+')
    parser.add_argument('--openings',action='store_true');parser.add_argument('--software',action='store_true')
    parser.add_argument('--movie');parser.add_argument('--png',action='store_true')
    parser.add_argument('--start',type=int,default=0);parser.add_argument('--stop',type=int);parser.add_argument('--cache',action='store_true')
    opt=parser.parse_args();prepare();p=Picture(opt.width,opt.software,opt.png)
    try:
        if opt.frames:
            for choice in (range(3) if opt.openings else range(1)):
                p.pg.evaluate('i=>window.cinetic.opening(i)',choice)
                for f in opt.frames:
                    pic=p.sample(f)
                    fn=work/('f%d_%04d.png'%(choice,f))
                    cv2.imwrite(str(fn),cv2.cvtColor(pic,cv2.COLOR_RGB2BGR))
            print('stills ready',p.n)
        if opt.movie:story(p,Path(opt.movie),opt.fps,opt.width,opt.start,opt.stop,opt.cache)
    finally:p.close()
