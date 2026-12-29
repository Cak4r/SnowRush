// Integration checks for 2.0 gameplay and store. Test economy is seeded in a disposable profile only.
const fs=require('node:fs'),path=require('node:path'),url=require('node:url'),assert=require('node:assert/strict');
const {chromium}=require('../tools/node-deps.cjs')('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
 const mobile=process.argv.includes('touch'),out='checks/'+(mobile?'touch-season':'tour');
 fs.mkdirSync(out,{recursive:true});
 const errors=[];
 try{
  const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},deviceScaleFactor:1,hasTouch:mobile,isMobile:mobile,offline:true});
  p.setDefaultTimeout(15000);p.on('pageerror',err=>errors.push(err.message));
  p.on('console',m=>{if(m.type()==='error'||m.text().includes('[Snow Rush]'))errors.push(m.text().slice(0,120))});
  await p.addInitScript(()=>{if(!localStorage.getItem('snowrush-v1'))localStorage.setItem('snowrush-v1',JSON.stringify({coins:622,skin:3,best:3166,flips:6,combo:4,mode:'chase',sound:false}))});
  await p.goto(url.pathToFileURL(path.resolve('build/qa.html')).href+'#manual');
  const act=async(k,v)=>{
    const b=p.locator('button[data-do="'+k+'"]'+(v===undefined?'':'[data-value="'+v+'"]')+':visible').first();
    if(mobile)await b.tap();else await b.click();
  };
  const shot=async n=>{await p.evaluate(()=>QA.snap());await p.waitForTimeout(349);await p.screenshot({path:out+'/'+n+'.png'})};
  const go=async d=>p.evaluate(d=>{
    let g=QA.game;
    for(let i=0;g.s<d&&!g.death&&i<220;i++){
      const last=g.s;QA.steps(Math.min(131,Math.ceil((d-g.s)*100/(g.speed+4))));
      if(last===g.s)throw Error('unable to advance');
    }
    return {d:g.s,m:g.mount,team:g.team,score:g.score,c:g.coins,flight:g.flight};
  },d);
  const state=()=>p.evaluate(()=>QA.state());
  assert.equal((await state()).profile.earned,622);await act('shop');
  await act('trade','spin');await act('trade','shield');await act('trade','scarf');await act('trade','wings');await act('trade','headstart');
  await p.waitForTimeout(920);await shot('paid');
  const paid=(await state()).profile;assert.equal(paid.coins,190);assert.equal(paid.earned,622);assert.equal(paid.starters,1);
  assert.equal(paid.skill,'shield');assert(paid.scarf&&paid.wings);
  await act('trade','shield');assert.equal((await state()).profile.skill,'');assert.equal((await state()).profile.coins,190);
  await act('back');await act('riders');await act('model',8);await act('choose');
  await act('settings');await act('shoulder','true');await act('assist','false');await act('assist','true');await act('back');
  await p.evaluate(()=>{Date.now=()=>0x51a567^65139});
  await act('routes');await act('route',2);await act('start');assert.equal((await state()).profile.starters,0);
  assert(await p.evaluate(()=>QA.game.suit));assert(await p.evaluate(()=>QA.game.flame===2));
  await go(199);await shot('ball');await go(224);await shot('sleigh');await go(329);await shot('high');
  await go(495);await shot('garage');await go(531);await shot('duo');let full=await go(607);
  assert.equal(full.m,4);assert.deepEqual(full.team,[1]);
  await shot('convoy');await act('camera');await shot('steer');await act('camera');
  await p.keyboard.down('r');await shot('front');await p.keyboard.up('r');
  await act('pause');await act('tasks');await shot('tasks');await act('back');await act('resume');assert.equal((await state()).d,full.d);
  await p.evaluate(()=>{QA.game.gap=.05;QA.game.speed=4;QA.steps(5);for(let j=0;j<11;j++)QA.stepFrame(100)});
  assert.equal((await state()).popup,'rescue');await shot('rescue');
  const coins=(await state()).coins;await act('revive');assert.equal((await state()).profile.rockets,1);assert.equal(coins,(await state()).coins);
  await p.evaluate(()=>{QA.steps(70);QA.game.gap=.05;QA.game.speed=4;QA.steps(4);for(let j=0;j<11;j++)QA.stepFrame(100)});
  assert.equal((await state()).popup,'end');await shot('end');
  const total=(await state()).profile.coins;await act('home');await p.reload();
  assert.equal((await state()).profile.coins,total);assert.equal((await state()).profile.rockets,1);assert.equal((await state()).profile.best,3166);
  await act('settings');await act('music','false');await act('back');
  for(const i of [0,1,2,3,4,5,6]){
    await act('routes');await act('route',i);await act('start');await go(i===1?188:84);
    assert.equal(await p.evaluate(()=>QA.game.region),i);await shot('route'+i);
    if(i===1){assert((await p.evaluate(()=>QA.game.ice))>0);
      for(let j=0;j<4;j++){if(mobile)await p.locator('#jump').tap();else await p.keyboard.press('Space')}
      assert.equal(await p.evaluate(()=>QA.game.ice),0);await go(211);await shot('thaw');
    }
    await act('pause');await act('home');
  }
  await act('settings');await act('music','true');await act('back');await act('start');
  await p.waitForTimeout(450);const music=await p.evaluate(()=>[document.querySelector('#music').currentTime,document.querySelector('#music').duration]);assert(music[0]>0&&music[1]>57);
  await act('pause');assert(await p.evaluate(()=>document.querySelector('#music').paused));
  assert(!errors.length,errors.join(' / '));
  const r={mobile,early:paid.skill,convoy:full,music,settings:(await state()).profile,errors};
  fs.writeFileSync(out+'/report.json',JSON.stringify(r,null,2));console.log('PASS',JSON.stringify({mobile,total,full,music}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
