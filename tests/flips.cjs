// Real key and touch input. Only the clock and a fresh practice profile are controlled.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require('../tools/node-deps.cjs')('playwright');

async function run(browser,touch,mount){
  const viewport=touch?{width:390,height:844}:{width:1280,height:720};
  const p=await browser.newPage({viewport,hasTouch:touch,isMobile:touch,offline:true});
  const errors=[];
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.addInitScript(m=>localStorage.setItem('snowrush-v1',JSON.stringify({
      mode:'free',practiceRide:m,route:0,sound:false,music:false,assist:true
    })),mount);
    await p.goto(pathToFileURL(path.resolve('build/qa.html')).href+'#manual');
    const start=p.locator('button[data-do="start"]:visible').first();
    if(touch)await start.tap();else await start.click();
    const steps=n=>p.evaluate(n=>{
      QA.steps(n);
      const g=QA.game;
      return {held:g.held,angle:g.angle*180/Math.PI,ground:g.onGround,flips:g.flips,hits:g.hits,
        jump:document.querySelector('#jump span').textContent,visible:!document.querySelector('#air').hidden,
        landing:document.querySelector('#landing').textContent,prone:g.prone,canFlip:g.canFlip};
    },n);
    await p.evaluate(()=>{
      const g=QA.game;
      for(let i=0;i<800&&g.onGround;i++)g.tick(0);
      if(g.launchKind!=='ramp'||Math.abs(g.s-96)>1)throw Error('first ramp missed');
      QA.steps(0);
    });
    const cdp=touch&&await p.context().newCDPSession(p);
    const send=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    const point=async(sel,id)=>{
      const box=await p.locator(sel).boundingBox();
      return {id,x:box.x+box.width/2,y:box.y+box.height/2};
    };
    const jump=touch&&await point('#jump',1);
    const down=()=>touch?send('touchStart',jump):p.keyboard.down('Space');
    const up=()=>touch?send('touchEnd'):p.keyboard.up('Space');
    await down();
    const initial=await steps(126);
    assert(initial.held);
    if(mount===2){
      assert(!initial.canFlip&&!initial.visible&&initial.angle===0);
      assert.equal(initial.jump,'跳跃');
      await up();
      await p.evaluate(()=>{
        // The dive boost breaks the first rock. The next one is at 239 m.
        for(let i=0;i<650&&!QA.game.prone&&QA.game.s<242;i++)QA.game.tick(0);
      });
      const fallen=await steps(0);assert(fallen.prone&&fallen.canFlip);
      await down();const roll=await steps(95);
      assert(roll.angle>240&&roll.visible);assert.equal(roll.jump,'翻转');
      await up();
    }else{
      assert(initial.canFlip&&initial.visible);
      if(touch)await send('touchStart',jump,await point('#skill',2));
      else await p.keyboard.press('e');
      assert(await p.evaluate(()=>QA.game.power>0));
      const near=await steps(81);
      assert(near.angle>700&&near.angle<720&&near.held);
      if(!touch){
        await p.keyboard.down('w');await p.keyboard.up('Space');
        assert((await steps(0)).held);
      }
      const beyond=await steps(19);
      assert(beyond.held&&beyond.angle>770&&beyond.visible);
      const green=await steps(81);
      assert(green.angle>1060&&green.angle<1080);assert.equal(green.landing,'可松手');
      await p.screenshot({path:'checks/flip-'+(touch?'touch':'keys')+'.png',animations:'disabled'});
      if(touch)await up();else await p.keyboard.up('w');
      const aligned=await steps(36);
      assert(!aligned.held&&Math.abs(aligned.angle-1080)<.1);
      assert.equal(aligned.landing,'可落地');
      const finish=await steps(103);
      assert(finish.ground&&finish.flips===3&&!finish.hits);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',touch?'touch':'keyboard',mount===2?'upright → prone':'held through 720 → release → triple');
  }finally{await p.close()}
}

(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,
    args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
  try{
    for(const touch of [false,true])for(const mount of [9,2])await run(browser,touch,mount);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
