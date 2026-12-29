// Simulate GPU faults at the reported pose; run against both the QA build and the untouched single-file release.
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('../tools/node-deps.cjs')('playwright');
const log=[];
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
 try{
 for(const scenario of (process.argv.length>2?process.argv.slice(2):['lost','native','exception','blank','direct','no3d','touch','garage','paused'])){
   const actual=['direct','no3d','touch','garage','paused'].includes(scenario);
   const mobile=scenario==='touch';
   const ctx=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:565,height:745},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,offline:true});
   const p=await ctx.newPage(),errors=[];
   p.setDefaultTimeout(9500);
   p.on('pageerror',e=>{errors.push(e.message);console.error('exception:',e.message.slice(0,320))});
   p.on('console',m=>{if(m.type()==='error'&&scenario!=='no3d')errors.push(m.text().slice(0,120));if(m.type()==='warning'&&m.text().startsWith('[Snow'))console.log('event',m.text().slice(0,85))});
   if(scenario==='no3d')await p.addInitScript(()=>{
     const old=HTMLCanvasElement.prototype.getContext;
     HTMLCanvasElement.prototype.getContext=function(k,...o){if(k.includes('webgl'))return null;return old.call(this,k,...o)};
   });
   await p.goto(pathToFileURL(path.resolve(actual?'release/SnowRush.html':'build/qa.html')).href+(actual?'':'#manual'));
   const shot=async name=>{await p.waitForTimeout(380);await p.screenshot({path:'checks/rescue-'+name+'.png'})};
   const act=async a=>{let b=p.locator('button[data-do="'+a+'"]:visible').first();if(mobile)await b.tap();else await b.click()};
   const waitFor=async(fn,arg)=>p.waitForFunction(fn,arg,{polling:50,timeout:9500});
   const mode=async m=>waitFor(m=>document.querySelector('#game').dataset.mode===m&&document.querySelector('#displayRepair').hidden,m);
   const pending=()=>waitFor(()=>!document.querySelector('#displayRepair').hidden);
   const status=()=>p.evaluate(()=>{const a=window.QA?.game;return{mode:document.querySelector('#game').dataset.mode,dialog:document.querySelector('#veil').hidden?'':document.querySelector('#heading').innerText,d:document.querySelector('#distance').innerText,coins:document.querySelector('#coins').innerText,values:a?[a.s,a.t,a.score,a.coins,a.flips,a.x,a.crash,a.gap,a.energy,a.mount,a.guard]:null}});
   const lose=async()=>p.evaluate(()=>{
     const can=document.querySelector('#game'),gl=can.getContext('webgl2')||can.getContext('webgl');
     if(!gl)throw Error('no WebGL handle');
     window.was=can;window.lose=gl.getExtension('WEBGL_lose_context');window.lose.loseContext();
   });
   console.log('begin',scenario);
   if(scenario==='no3d'){
     await mode('compat');await shot('no3d-home');
     await act('riders');await act('model');await p.locator('#dots [data-value="9"]').click();await shot('no3d-garage');await act('choose');
     await act('start');await waitFor(()=>Number(document.querySelector('#distance').textContent)>3);
     await shot('no3d-slope');await act('camera');await shot('no3d-fp');await act('pause');
     await act('display');await mode('compat');await act('resume');await act('pause');
     await act('home');assert.equal((await status()).mode,'compat');
   }else if(scenario==='garage'){
     await mode('webgl');await act('riders');await p.locator('#dots [data-value="9"]').click();
     await lose();await pending();await mode('webgl');assert.equal(await p.locator('#modelName').textContent(),'Stella');
     await act('choose');await act('start');await waitFor(()=>Number(document.querySelector('#distance').textContent)>2);
   }else{
     await mode('webgl');await act('start');
     if(actual)await waitFor(()=>Number(document.querySelector('#distance').textContent)>6);
     else await p.evaluate(()=>{
       QA.skip(3166);const g=QA.game;g.coins=323;g.gap=47;g.charge(100);g.hurt('rock');g.speed=19/3.6;QA.stepFrame(0);QA.snap();
     });
     if(scenario==='lost')await shot('baseline');
     if(scenario==='paused'){await act('pause');await act('settings')}
     if(scenario==='blank')await p.evaluate(()=>{
       const gl=QA.view.renderer.getContext();
       QA.view.renderer.render=()=>{gl.clearColor(1,1,1,1);gl.clear(gl.COLOR_BUFFER_BIT)};
       window.dispatchEvent(new Event('resize'));QA.stepFrame(0);
     });
     else if(scenario==='exception')await p.evaluate(()=>{
       QA.view.renderer.render=()=>{throw Error('injected drawing error')};QA.stepFrame(0);
     });
     else{
       await lose();await pending();
       if(scenario==='native'){
         await p.evaluate(()=>window.lose.restoreContext());
       }else if(scenario==='lost'){
         await p.keyboard.press('Escape');await p.keyboard.press('Enter');await p.keyboard.press('Space');await p.evaluate(()=>{for(let i=0;i<11;i++)QA.stepFrame(90)});
         await shot('interrupt');
       }
     }
     await mode('webgl');
     let before=await status();console.log('restored',scenario,before.d,before.dialog);
     if(!actual){
       assert.equal(before.d.replace(/\D/g,''),'3166');assert.equal(before.coins,'323');
       if(scenario==='native')assert.equal(await p.evaluate(()=>window.was===document.querySelector('#game')),true);
     }
     if(scenario==='paused'){assert.equal(before.dialog,'滑行设置');await act('back')}
     else assert.equal(before.dialog,'滑行暂停');
     if(scenario==='lost'||scenario==='direct')await shot(scenario+'-paused');
     if(scenario==='lost'){
       assert.equal(await p.evaluate(()=>window.was!==document.querySelector('#game')),true);
       await act('resume');await shot('new3d');
       await lose();await mode('compat');
       assert.deepEqual((await status()).values,before.values);
       await shot('safe-pause');await act('resume');await shot('safe3d');
       await p.keyboard.press('F8');await mode('webgl');assert.deepEqual((await status()).values,before.values);
     }
     await act('resume');
     if(actual){
       await waitFor(d=>Number(document.querySelector('#distance').textContent)>Number(d)+3,before.d);
       await shot(scenario+'-resumed');
       await act('pause');await act('display');await mode('compat');
       const snap=await status();await p.waitForTimeout(430);assert.equal((await status()).d,snap.d);await act('resume');
       await waitFor(d=>Number(document.querySelector('#distance').textContent)>Number(d)+3,snap.d);await act('pause');
       await act('display');await mode('webgl');await act('resume');
       if(mobile)await p.locator('#jump').tap();else await p.keyboard.press('Space');
     }else{
       await p.evaluate(()=>QA.steps(70));assert((await status()).values[0]>3166);
     }
   }
   assert.deepEqual(errors,[]);const data=await status();log.push({scenario,status:'pass',data});
   fs.writeFileSync('checks/renderer-'+scenario+'.json',JSON.stringify(data,null,2));
   console.log('PASS',scenario,data.mode,data.d);await ctx.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
