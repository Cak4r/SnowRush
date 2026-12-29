// Real touch events in a fresh browser profile. Drive the simulation clock independently of machine speed.
const {chromium}=require('../tools/node-deps.cjs')('playwright'),assert=require('node:assert/strict');
const path=require('node:path'),url=require('node:url'),fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
 let results=[];
 try{
  for(const [width,height] of [[390,844],[844,390],[360,740],[1024,768]]){
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,isMobile:true,hasTouch:true,offline:true});
    let errors=[];p.on('pageerror',e=>errors.push(e.message));
    const act=async(a,v)=>p.locator('button[data-do="'+a+'"]'+(v===undefined?'':'[data-value="'+v+'"]')+':visible').first().tap({timeout:7000});
    const state=()=>p.evaluate(()=>QA.state()),frame=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)QA.stepFrame(50)},n);
    await p.goto(url.pathToFileURL(path.resolve('build/qa.html')).href+'#manual');
    await act('free');await act('start');await frame(2);
    assert(await p.locator('body').evaluate(b=>b.classList.contains('tap-steer')));
    assert(!(await p.locator('#stick').isVisible()));
    assert(await p.locator('#tapIntro').isVisible());
    assert.equal(await p.locator('#splitSteer').count(),0);
    const tap=async (x,y=.52)=>p.touchscreen.tap(x*width,y*height);
    await tap(.24);await frame(7);const left=await state();
    assert(left.x<-.85&&left.x> -2.6);assert(left.h===0&&!left.pressed);
    await tap(.78);await frame(8);const right=await state();
    assert(right.x-left.x>.93&&right.h===0&&!right.pressed);
    await tap(.87,.657);await frame(7);assert((await state()).x>.84);
    await p.screenshot({path:'checks/halves-'+width+'.png'});
    const input=await p.context().newCDPSession(p);
    const send=(type,points=[])=>input.send('Input.dispatchTouchEvent',{type,touchPoints:points});
    const L={x:.18*width,y:.56*height,id:2},R={x:.81*width,y:.56*height,id:3};
    await send('touchStart',[L]);await frame(11);let hold=await state();assert(hold.active===-1&&hold.x< -2.8);
    await p.screenshot({path:'checks/halves-hold-'+width+'.png'});
    await send('touchStart',[L,R]);await frame(3);assert.equal((await state()).active,1);
    await send('touchEnd');await frame(5);
    const rect=await p.locator('#jump').boundingBox(),J={id:5,x:rect.x+.5*rect.width,y:rect.y+.5*rect.height};
    await send('touchStart',[R,J]);await frame(6);
    let two=await state();assert(two.h>.38&&two.pressed&&two.active===1);
    await send('touchCancel');await frame(4);
    const up=await state();assert(!up.active&&!up.pressed);
    await frame(26);assert(!await p.locator('#tapIntro').isVisible());
    await send('touchStart',[L]);await frame(4);assert((await state()).active===-1);
    assert(!await p.locator('#tapIntro').isVisible());
    await p.screenshot({path:'checks/clean-halves-'+width+'.png'});await send('touchEnd');await frame(4);
    await act('camera');assert.equal((await state()).active,0);
    await p.locator('#skill').tap();assert.equal((await state()).active,0);
    await act('pause');const paused=await state();await frame(2);assert.equal((await state()).d,paused.d);
    await act('settings');await act('steering','drag');await act('back');await act('resume');await frame(1);
    assert(await p.locator('#stick').isVisible());assert(!await p.locator('#tapIntro').isVisible());
    await send('touchStart',[L]);assert.equal((await state()).active,0);
    await send('touchMove',[{...L,x:L.x+48}]);await frame(3);assert((await state()).active>.6);
    await send('touchEnd');await p.reload();assert.equal((await state()).profile.steering,'drag');
    assert.deepEqual(errors,[]);results.push({width,height,left:left.x,right:right.x,longLeft:hold.x,twoFingerHeight:two.h});
    console.log('PASS tap, hold, multitouch, cancel, reserved controls, drag, persisted setting',width);
    await p.close();
  }
  fs.writeFileSync('checks/tap-verified.json',JSON.stringify(results,null,2));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
