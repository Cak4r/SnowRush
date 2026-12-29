// End-to-end graphics settings and tunnel visibility on an actual rig in a fresh browser profile.
const run=require('./snap.cjs'),fs=require('node:fs'),assert=require('node:assert/strict');
const touch=process.argv.includes('touch'),wide=process.argv.includes('wide'),isTouch=touch||wide;
const out='quality-'+(wide?'wide':touch?'touch':'desktop');
fs.mkdirSync('checks/'+out,{recursive:true});
run({path:'build/qa.html',args:'#manual',size:wide?[844,390]:touch?[390,844]:[1280,720],dpr:isTouch?2:1,mobile:isTouch},async(p,snap)=>{
  const report=[];
  p.setDefaultTimeout(14000);
  const click=async(id,v)=>{
    const b=p.locator('button[data-do="'+id+'"]'+(v==null?'':'[data-value="'+v+'"]')+':visible').first();
    if(isTouch)await b.tap();else await b.click();
  };
  const state=()=>p.evaluate(()=>QA.state());
  const aim=async d=>p.evaluate(d=>{
    const g=QA.game;
    for(let i=0;i<130&&g.s<d;i++){
      QA.steps(Math.min(90,Math.ceil((d-g.s)*100/(g.speed+5))));
    }
    if(g.s<d)throw Error('stalled at '+g.s);
  },d);
  const shot=async name=>{await p.evaluate(()=>QA.snap());await p.waitForTimeout(85);await snap(out+'/'+name)};
  const readable=async()=>p.evaluate(()=>{
    const rect=id=>document.getElementById(id).getBoundingClientRect();
    const gaps=[];
    for(const [a,b] of [['rideBar','crewRow'],['crewRow','flameBar'],['distance','rideBar']]){
      const p=rect(a),q=rect(b);
      if(p.height&&q.height)gaps.push(+((q.top-p.bottom).toFixed(1)));
    }
    return {gaps,guide:!document.getElementById('tapIntro').hidden,mode:QA.view.canvas.dataset.mode,level:QA.view.canvas.dataset.level};
  });
  // Select a reproducible valley with a large companion followed by an airborne catch.
  await p.evaluate(()=>{Date.now=()=>0x51a567^13107});
  await click('crew');await click('model',4);await click('choose');
  await aim(13);assert.equal((await readable()).guide,isTouch);await shot('start');
  await aim(110);assert.equal((await readable()).guide,false);
  await aim(135);if(isTouch)await p.locator('#skill').tap();else await p.keyboard.press('e');
  await aim(252);await shot('approach');
  await aim(271);
  const a=await state();
  assert.equal(a.mount,4);assert.equal(a.d>271,true);
  const freeze=()=>p.evaluate(()=>{const g=QA.game;return [g.t,g.s,g.x,g.coins,g.score,g.mount,g.team.join(),g.stats.huts,g.gap,g.speed,g.h,g.cave?.until]});
  const at=await freeze();assert.equal(at.at(-1),297);
  for(const quality of ['low','balanced','high','ultra','auto']){
    await click('pause');await click('settings');await click('quality',quality);
    await p.evaluate(()=>QA.stepFrame(16));
    if(quality==='ultra'){await p.waitForTimeout(290);await shot('settings')}
    await click('back');await click('resume');await shot(quality);
    const ui=await readable();
    assert.equal(ui.mode,'webgl');assert.equal(ui.guide,false);
    if(quality!=='auto')assert.equal(ui.level,quality);
    assert(ui.gaps.every(v=>v>0),JSON.stringify(ui));
    assert.deepEqual(await freeze(),at);
    const r=await state();assert.equal(r.profile.quality,quality);
    const metrics=await p.evaluate(()=>{QA.snap();const v=QA.view,g=QA.game;
      const c=[...v.props.active.values()].find(o=>o.o.k==='cave').body;
      return {width:v.canvas.width,height:v.canvas.height,scene:v.renderer.info.render.triangles,arch:c.children[0].geometry.index.count/3,
        eye:v.cam.position.y-Rush.surface(-v.cam.position.z,g.x),shelter:Forms.shaders.shelter.value,
        render:v.renderer.info.render.calls,check:v.healthy(),resources:v.renderer.info.memory.geometries};
    });
    assert(metrics.eye>1&&metrics.eye<4.05&&metrics.shelter>.85&&metrics.check,JSON.stringify(metrics));
    report.push({quality,...metrics});console.log('PASS',out,quality,metrics.width,metrics.height,'triangles',metrics.scene,metrics.arch);
  }
  for(let i=1;i<4;i++){
    assert(report[i].scene>report[i-1].scene);
    assert(report[i].arch>report[i-1].arch);
    assert(report[i].height>=report[i-1].height);
  }
  await click('camera');await shot('helmet');await click('camera');
  await p.keyboard.down('r');await shot('backward');await p.keyboard.up('r');
  await aim(304);await shot('exit');
  await aim(336);await p.keyboard.down('s');await aim(394);await p.keyboard.up('s');
  const team=await freeze();assert.equal(team[6],'1,2,3');
  assert((await readable()).gaps.every(v=>v>0));
  await shot('convoy');
  await click('pause');await click('settings');await click('quality','balanced');await p.evaluate(()=>QA.stepFrame(0));
  await click('display');await p.waitForFunction(()=>QA.view.software&&document.getElementById('displayRepair').hidden,null,{polling:80});
  assert.deepEqual(await freeze(),team);
  await click('display');await p.waitForFunction(()=>!QA.view.software&&document.getElementById('displayRepair').hidden,null,{polling:80});
  assert.equal((await readable()).level,'balanced');
  assert.deepEqual(await freeze(),team);
  await click('back');await click('resume');await p.reload();
  assert.equal((await state()).profile.quality,'balanced');
  assert.equal((await readable()).level,'balanced');
  fs.writeFileSync('checks/'+out+'/results.json',JSON.stringify(report,null,2));
  console.log('PASS',out,'same run and passengers across quality, fallback, reload');
}).catch(e=>{console.error(e);process.exit(1)})
