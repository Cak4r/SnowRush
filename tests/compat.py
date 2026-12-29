"""Real bundled HTML exercised in Windows WebKit and Edge; no production test hooks."""
from pathlib import Path
import sys,os,json
base=Path(__file__).resolve().parents[1]
os.environ.setdefault('PLAYWRIGHT_BROWSERS_PATH',str(base/'build/compat'))
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    which=sys.argv[1] if len(sys.argv)>1 else 'webkit'
    if which=='webkit':browser=pw.webkit.launch(headless=True)
    else:browser=pw.chromium.launch(channel='msedge',headless=True,args=['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11'])
    ctx=browser.new_context(viewport={'width':393,'height':852},device_scale_factor=1.5,has_touch=True,is_mobile=True)
    ctx.set_offline(True)
    page=ctx.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)[:320]))
    page.on('console',lambda m:errors.append(m.text[:370]) if m.type=='error' else None)
    prefix='checks/'+which+'-'
    page.goto((base/'release/SnowRush.html').as_uri())
    page.wait_for_timeout(1100)
    print(which, page.locator('#loadingText').inner_text(),errors[:3],flush=True)
    page.screenshot(path=prefix+'home.png')
    if page.locator('#lobby').is_visible():
        page.locator('#lobby [data-do="riders"]').tap()
        page.locator('#dots button[data-value="9"]').tap()
        page.wait_for_timeout(800);page.screenshot(path=prefix+'model.png')
        page.locator('#choose').tap();page.locator('#lobby [data-do="start"]').tap()
        page.wait_for_function('Number(document.getElementById("distance").textContent)>3',timeout=25000)
        page.locator('#jump').tap()
        page.locator('#hud [data-do="camera"]').tap()
        assert page.locator('#viewTag').inner_text()=='1'
        page.wait_for_timeout(850);page.screenshot(path=prefix+'go.png')
        page.locator('[data-do=pause]').tap();page.wait_for_timeout(450)
        print(which,page.locator('#distance').inner_text(),page.locator('#heading').inner_text(),errors[:3])
        assert page.locator('#dialog').is_visible()
        page.locator('[data-do=home]').tap()
        print('PASS',which)
    else:print(which,'No runtime')
    browser.close()
