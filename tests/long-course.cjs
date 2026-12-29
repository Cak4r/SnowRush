// Real renderer and simulation. Exercise streams of chunks, camera turns, costumes, a deliberately blocked lens, and a display rebuild at 3166 m.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('../tools/node-deps.cjs')('playwright');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
  try{
    const p=await browser.newPage({viewport:{width:565,height:745},deviceScaleFactor:1,offline:true});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('[Snow Rush]'))errors.push(m.text().slice(0,150))});
    await p.goto(pathToFileURL(path.resolve('build/qa.html')).href+'#manual');
    await p.locator('button[data-do=free]').click();await p.locator('button[data-do=start]').click();
    await p.evaluate(()=>{QA.game.rand=Rush.random(8319);window.samples=0;window.brokenFrames=0;window.collisions=0;window.safety=0;});
    let distance=0,j=0,peak=0,rows=[];
    while(distance<6300&&j<240){
      const item=await p.evaluate(j=>{
        const g=QA.game;let noPixels=0;
        for(let i=0;i<25;i++){
          const tick=j*25+i;
          if(tick%63===12)g.jump();
          if(tick%63===29)g.release();
          if(tick%38===7)g.skill();
          if(tick%189===55)QA.toggle();
          const wantLeft=tick%85>=20&&tick%85<26,wantRight=tick%85>=56&&tick%85<63;
          if(wantLeft||wantRight||tick%85===26||tick%85===63){
            for(const [b,k] of [[wantLeft,'KeyA'],[wantRight,'KeyD']])document.dispatchEvent(new KeyboardEvent(b?'keydown':'keyup',{code:k}));
          }
          QA.view.lookBack=tick%121>=102;
          QA.stepFrame(105);
          const v=QA.view;
          if(!v.healthy())noPixels++;
          if(!Number.isFinite(v.cam.position.y)||v.track.chunks.size>10||v.props.coins.count>160)throw Error('resource bound');
        }
        window.samples+=25;window.brokenFrames+=noPixels;
        return {distance:Math.floor(g.s),time:+g.t.toFixed(1),shields:g.guard,coins:g.coins,flips:g.flips,hits:g.hits,frames:window.samples,bad:window.brokenFrames,geometry:QA.view.renderer.info.memory.geometries,tex:QA.view.renderer.info.memory.textures,mode:document.getElementById('game').dataset.mode,paused:QA.state().popup};
      },j++);
      assert.equal(item.mode,'webgl');assert.equal(item.paused,'');assert.equal(item.bad,0);
      if(j%15===1)console.log('sampling',JSON.stringify(item));
      if(distance<=3166&&item.distance>3166)await p.screenshot({path:'checks/long-cross.png'});
      distance=item.distance;peak=Math.max(peak,item.geometry);
      rows.push(item);if(j%13===0)await p.keyboard.press('q');
    }
    assert.ok(distance>6300&&peak<460);
    console.log('continuous',distance,j*25,'rendered frames, peak geometry',peak);
    await p.locator('button[data-do="pause"]').click();await p.locator('button[data-do="restart"]').click();
    for(const rear of [false,true]){
      const r=await p.evaluate(rear=>{
        QA.skip(3166);const g=QA.game;
        g.objects.length=0;
        const k=rear?1:-1;
        g.add('tree',g.s+7*k,0);g.add('gate',g.s+5.72*k,0);g.add('ride',g.s+4*k,0,3);
        g.add('log',g.s-22*k,0);QA.view.lookBack=rear;
        QA.view.props.clear();QA.snap();
        return [...QA.view.props.active.values()].map(v=>v.o.k);
      },rear);
      assert.ok(!r.includes('tree')&&!r.includes('gate')&&!r.includes('ride'));
      await p.screenshot({path:'checks/clear-lens-'+(rear?'rear':'front')+'.png'});
    }
    assert.deepEqual(errors,[]);
    fs.writeFileSync('checks/long-course.json',JSON.stringify({frames:j*25,peak,rows,errors},null,2));
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
