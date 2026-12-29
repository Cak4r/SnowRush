// Verify the prior release in isolation. No user profile data, no live game.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('../tools/node-deps.cjs')('playwright');
(async()=>{
  const old=fs.readFileSync('build/white/old.html','utf8'),marker=old.match(/requestAnimationFrame\(frame\);\s+if\(location\.protocol/)[0];
  if(!old.includes(marker))throw Error('expected final init');
  const hook=fs.readFileSync('tests/hook.js','utf8').replace(/\r/g,'');
  const test=old.replace(marker,()=>hook+'\n'+marker);
  assert.equal(test.replace(hook+'\n',''),old);
  fs.writeFileSync('build/white/sample.html',test);
  let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
  try{
    const p=await browser.newPage({viewport:{width:565,height:745},deviceScaleFactor:1});
    p.on('pageerror',e=>console.log('EXCEPTION',String(e).slice(0,200)));
    p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.type(),m.text().slice(0,180))});
    await p.goto(pathToFileURL(path.resolve('build/white/sample.html')).href+'#manual');
    const press=async a=>p.locator('button[data-do="'+a+'"]:visible').first().click({timeout:8000});
    const shot=async n=>{await p.waitForTimeout(320);await p.screenshot({path:'checks/white-'+n+'.png'})};
    await press('start');
    console.log('gpu',await p.evaluate(()=>{let g=QA.view.renderer.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return e&&g.getParameter(e.UNMASKED_RENDERER_WEBGL)}));
    let stats=await p.evaluate(()=>{
      const m=[];
      for(let i=0;i<=99;i++){
        QA.skip(i*32+2);
        if(i%15===0||i===99){const o=QA.state();m.push([Math.round(o.d),o.memory.geometries,QA.view.track.chunks.size,QA.view.renderer.getContext().isContextLost()])}
      }
      QA.skip(3166);const g=QA.game;g.coins=323;g.gap=47;g.charge(100);g.hurt('rock');g.speed=19/3.6;
      QA.stepFrame(0);QA.snap();return m;
    });
    console.log('distance, GPU geometries, chunks, context lost',stats);
    await shot('old-3166');
    await p.evaluate(()=>{
      const gl=QA.view.renderer.getContext();
      window.testLoss=gl.getExtension('WEBGL_lose_context');window.testLoss.loseContext();
    });
    await p.waitForFunction(()=>QA.state().popup==='pause',undefined,{polling:100,timeout:6000});
    await shot('old-interrupt');
    await press('resume');await p.evaluate(()=>QA.stepFrame(0));await shot('old-resumed');
    console.log('old resume',await p.evaluate(()=>({d:QA.game.s,ui:QA.state().popup,lost:QA.view.renderer.getContext().isContextLost()})));
    await p.evaluate(()=>{QA.stepFrame(105);QA.stepFrame(105);QA.stepFrame(105)});
    console.log('old +315ms',await p.evaluate(()=>({d:QA.game.s,ui:QA.state().popup,lost:QA.view.renderer.getContext().isContextLost()})));
    await p.evaluate(()=>testLoss.restoreContext());
    await p.waitForTimeout(550);
    await p.evaluate(()=>QA.stepFrame(17));await shot('old-recovered');
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
