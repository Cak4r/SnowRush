const run=require('./snap.cjs'),fs=require('fs'),assert=require('node:assert/strict');
const mobile=process.argv[2]==='touch', pre=mobile?'g-t-':'g-p-';
run({path:'build/qa.html',size:mobile?[412,892]:[1280,720],mobile,args:'#manual'},async(p,snap)=>{
  const state=()=>p.evaluate(()=>QA.state());
  const paint=async(n,waitMs=260)=>{await p.waitForTimeout(waitMs);await p.evaluate(()=>QA.snap());await p.waitForTimeout(164);await snap(pre+n)};
  const act=async(a,v)=>p.locator('button[data-do="'+a+'"]'+(v===undefined?'':'[data-value="'+v+'"]')+':visible').first().click({timeout:6500});
  const step=async(n=20,d=0)=>p.evaluate(([n,d])=>QA.steps(n,d),[n,d]);
  async function size(w,h){await p.setViewportSize({width:w,height:h});await p.waitForTimeout(200)}
  await paint('start');
  await act('riders');await paint('avatars');
  let report=[];
  for(let i=3;i<11;i++){
    await act('model',i+6);
    if([3,4,6,9].includes(i))await paint('character'+i,320);
    await act('choose');assert.equal((await state()).profile.skin,i);
    await p.evaluate(()=>document.querySelector('#toast').hidden=true);
    if(!mobile||[3,4,5,10].includes(i))await paint('home'+i);
    await act('start');await step(134);
    await paint('run'+i,30);await step(241);
    const a=await state();assert.equal(a.mount,1);
    await act('pause');await act('hotSwap');
    if(i===3)await paint('swap');
    const newID=i===10?0:i+1;
    await act('swap',newID);const b=await state();
    assert.equal(a.mount,b.mount);assert.equal(a.d,b.d);assert.equal(a.coins,b.coins);assert.equal(b.profile.skin,newID);
    await act('resume');await step(20);if(i===5||i===4)await paint('riding'+newID);
    await p.keyboard.press('q');assert.notEqual((await state()).profile.skin,newID);
    await act('pause');await act('home');report.push({id:i,t:a.draw.triangles,b:a.draw.calls});
    await act('riders');
  }
  if(mobile){
    await size(844,390);await act('model',9);await paint('wide');await act('model',11);await paint('wide2');
    await act('choose');await p.evaluate(()=>document.querySelector('#toast').hidden=true);await paint('widehome');
  }else{
    await act('model',9);await act('choose');await act('start');await step(310);await paint('salute');
    await act('camera');await paint('cockpit');await act('pause');await act('settings');await act('credits');await paint('license');
    await act('back');assert.equal((await state()).popup,'settings');await act('back');assert.equal((await state()).popup,'pause');await act('home');
  }
  await p.reload();assert.ok((await state()).profile.skin>=3);
  fs.writeFileSync('checks/'+pre+'results.json',JSON.stringify(report,null,2));console.log('passed',report.length,JSON.stringify(report));
}).catch(e=>{console.error(e);process.exit(1)})
