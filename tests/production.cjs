// Exercise the distributed single file through normal controls only, without the QA hook.
const run=require('./snap.cjs'),assert=require('node:assert/strict'),fs=require('node:fs');
const mobile=process.argv[2]==='touch';
run({path:'release/SnowRush.html',size:mobile?[390,844]:[1280,720],mobile},async(p,snap)=>{
  const prefix=mobile?'release-phone-':'release-pc-';
  const b=(id,value)=>p.locator('[data-do="'+id+'"]'+(value===undefined?'':'[data-value="'+value+'"]')+':visible').first();
  const act=async(id,value)=>b(id,value).click({timeout:20000});
  const read=id=>p.locator('#'+id).textContent();
  const test=async cond=>p.waitForFunction(cond,undefined,{timeout:16000});
  await test(()=>!document.getElementById("lobby").hidden);
  assert.equal(await p.evaluate(()=>typeof window.QA),'undefined');
  const help=await p.locator('script[src]').count();assert.equal(help,0);
  await snap(prefix+'home');
  await act('riders');await test(()=>!document.getElementById("garage").hidden);
  assert.equal(await p.locator('#dots button').count(),11);
  await act('model',9);await p.waitForTimeout(950);await snap(prefix+'stella');await act('choose');
  await p.waitForTimeout(1700);await snap(prefix+'lobby');
  await act('free');if(!mobile)await p.keyboard.press('Enter');else await act('start');
  await test(()=>Number(document.getElementById('distance').textContent)>3);
  await snap(prefix+'go');
  if(mobile){
    await act('camera');await test(()=>document.querySelector('#viewTag').textContent==='1');await act('pause');
  }else{
    await p.keyboard.down('a');await p.waitForTimeout(480);await p.keyboard.up('a');
    await p.keyboard.down('d');await p.waitForTimeout(455);await p.keyboard.up('d');
    await p.keyboard.down('Space');await test(()=>!document.getElementById('air').hidden);
    await test(()=>parseInt(document.getElementById('degrees').textContent)>=325&&document.getElementById('air').classList.contains('safe'));
    await p.keyboard.up('Space');
    await test(()=>!document.getElementById('callout').hidden&&document.getElementById('shout').textContent.includes('落地'));
    await p.keyboard.press('c');
    await test(()=>document.getElementById('viewTag').textContent==='1');
    await p.keyboard.press('Escape');
  }
  await test(()=>document.getElementById('heading').textContent.includes('暂停'));
  const a=await read('distance');await p.waitForTimeout(620);assert.equal(await read('distance'),a);
  await act('hotSwap');await act('swap',4);await act('resume');
  await test(()=>document.getElementById('veil').hidden);await p.waitForTimeout(430);
  await act('pause');await act('settle');await act('home');
  await p.reload();await test(()=>!document.getElementById("lobby").hidden);
  const stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('snowrush-v1')));
  assert.equal(stored.skin,4);assert.equal(stored.first,true);assert(stored.freeBest>=Number(a));
  await act('chase');await act('start');
  if(!mobile){await p.keyboard.down('r');await test(()=>document.getElementById('prompt').textContent.includes('松开'));await p.keyboard.up('r')}
  else{
    const rect=await p.locator('#avalanche').boundingBox(),cd=await p.context().newCDPSession(p);
    await cd.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:8,x:rect.x+rect.width*.5,y:rect.y+rect.height*.5}]});
    await test(()=>document.getElementById('prompt').textContent.includes('松开'));
    await cd.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  }
  await test(()=>!document.getElementById('prompt').textContent.includes('松开'));await act('pause');
  await act('settings');await act('quality','low');await act('motion','false');await act('back');await act('home');
  await act('crew');assert.equal(await p.locator('#dots button').count(),17);
  await act('model',5);await act('choose');await test(()=>document.getElementById('rideName').textContent==='噗噗龙');
  await act('pause');await act('settle');await act('home');
  const final=await p.evaluate(()=>JSON.parse(localStorage.getItem('snowrush-v1')));
  const check={platform:mobile?'touch':'keyboard',offline:true,afterReload:stored,afterAll:final};
  fs.writeFileSync('checks/'+prefix+'report.json',JSON.stringify(check,null,2));
  console.log('PASS',JSON.stringify(check));
}).catch(e=>{console.error(e);process.exit(1)})
