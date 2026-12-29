const run=require('./snap.cjs'),assert=require('node:assert/strict');
const mobile=process.argv[2]==='touch',pre=mobile?'touch-':'pc-';
run({path:'build/qa.html',size:mobile?[390,844]:[1200,720],mobile,args:'#manual'},async(p,snap)=>{
  const state=()=>p.evaluate(()=>QA.state());
  const show=async n=>{await p.evaluate(()=>QA.snap());await p.waitForTimeout(260);await snap(pre+n)};
  const act=async a=>p.locator('button[data-do="'+a+'"]:visible').first().click({timeout:6000});
  const sk=(n,d=0)=>p.evaluate(([n,d])=>QA.steps(n,d),[n,d]);
  const keys=async k=>p.keyboard.press(k);
  const setSize=async(w,h)=>{await p.setViewportSize({width:w,height:h});await p.waitForTimeout(280)};
  let initial=await state();console.log('START',JSON.stringify(initial));assert.equal(initial.touch,mobile);
  await show('start');
  await act('guide');await show('guide');await act('back');await act('settings');await show('settings');
  await act('back');await act('crew');await show('crew');
  await act('prev');await act('prev');assert.equal((await state()).focus,27);
  await p.locator('button[data-value="5"][data-do="model"]').click();await show('mint');assert.equal((await state()).focus,5);
  await act('riders');await act('next');await show('capybara');await act('choose');
  assert.equal((await state()).profile.skin,1);await act('crew');
  await p.locator('button[data-value="5"][data-do="model"]').click();await act('choose');
  assert.equal((await state()).mount,5);await sk(148);await show('boost');
  await act('camera');await show('fp-dragon');
  await act('pause');await show('pause');await act('guide');await act('back');assert.equal((await state()).popup,'pause');
  await act('settle');await show("finish");await act('home');await act('chase');await act('camera');
  await act('crew');await act('riders');await act('prev');await act('choose');
  assert.equal((await state()).profile.skin,0);await act('start');assert.equal((await state()).mount,0);
  await sk(105);await show('run');
  await sk(263);await show('penguin');assert.equal((await state()).mount,1);
  if(mobile){
    const cd=await p.context().newCDPSession(p);
    let pos=await p.evaluate(()=>{
      const el=document.getElementById('jump').getBoundingClientRect();
      return [{x:el.left+el.width*.5,y:el.top+el.height*.5,id:3},{x:innerWidth*.19,y:innerHeight*.51,id:4}];
    });
    const dispatch=(type,t)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:t});
    await dispatch('touchStart',pos);
    let st=await state();console.log('multi',JSON.stringify(st));assert.ok(st.pressed&&st.active<-.6);
    await p.evaluate(()=>{for(let i=0;i<14;i++)QA.game.tick(-1)});
    await show('multi');await dispatch('touchEnd',[]);await p.waitForTimeout(120);st=await state();assert.ok(!st.pressed&&!st.active);
    await setSize(844,390);await p.evaluate(()=>{if(QA.state().popup)window.snowBack()});
    await show('landscape');await act('pause');await show('pausewide');await act('home');await show('startwide');await act('crew');await show('crewwide');
    await act('back');await act('start');await sk(120);await show('runwide');
  }else{
    await keys('c');await show('fp');await keys('c');
    await p.keyboard.down('Space');await sk(99);await show('flip');await sk(105);await p.keyboard.up('Space');
    assert.ok((await state()).flips>0);await show('land');await keys('e');assert.ok((await state()).energy<100);
    await sk(162);await show('skill');
    await keys('Escape');await act('restart');
    await sk(20000);assert.ok((await state()).dead);await p.evaluate(()=>{for(let i=0;i<10;i++)QA.stepFrame(100)});
    await show('rescue');assert.equal((await state()).popup,'rescue');
    await act('cashout');await show('gameover');assert.equal((await state()).popup,'end');
    await act('home');await act('stats');await show('record');await act('back');
    await act('free');await act('start');
    for(let d of [463,940,1830,2610]){await p.evaluate(d=>QA.skip(d),d);await show('zone'+d)}
    await act('pause');await act('settle');await act('home');await p.reload();assert.ok((await state()).profile.best>100);
  }
  console.log('OK',JSON.stringify(await state()))
}).catch(e=>{console.error(e);process.exit(1)})
