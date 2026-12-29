// Deterministic framing check for both cameras. Warps use the actual course collision coordinates.
const run=require('./snap.cjs'),fs=require('fs'),assert=require('node:assert/strict');
const args=process.argv.slice(2),mobile=args.includes('phone'),wide=args.includes('wide');
const scene=args.find(a=>['auto','low','balanced','high','ultra'].includes(a))||'high';
const area=args.find(a=>a.startsWith('map')),route=+(area||'map0').slice(3);
const dir='art-'+scene+(mobile?'-m':wide?'-w':'')+'-'+route;fs.mkdirSync('checks/'+dir,{recursive:true});
run({path:'build/qa.html',size:mobile?[390,844]:wide?[1170,540]:[1440,810],mobile:mobile||wide,dpr:mobile?2:1,args:'#manual'},async(p,snap)=>{
  const take=async n=>{await p.evaluate(()=>QA.snap());await p.waitForTimeout(80);await snap(dir+'/'+n)};
  const act=async(a,k)=>p.locator('button[data-do="'+a+'"]'+(k==null?'':'[data-value="'+k+'"]')+':visible').first().click();
  const jump=async(d,x=0)=>p.evaluate(([s,x])=>QA.skip(s,x),[d,x]);
  const ui=async()=>p.evaluate(()=>QA.stepFrame(0));
  await act('settings');await act('quality',scene);await ui();
  await p.waitForTimeout(285);await take('settings');await act('back');
  await act('routes');await act('route',route);await p.waitForTimeout(1600);
  await take('home');
  await act('crew');await act('model',4);await act('choose');
  await p.evaluate(()=>QA.steps(480));await p.waitForTimeout(310);
  assert.equal(await p.evaluate(()=>QA.view.canvas.dataset.mode),'webgl');
  const ds=args.includes('tour')?[41,78,111,151,187,211,248,275,307,442,473,537,634,724]:args.includes('quick')?[246,257,269,281,297]:[214,234,246,254,258,263,267,271,277,281,285,289,294,299,306,320];
  for(let d of ds){await jump(d);await take('d'+d)}
  if(!args.includes('tour')){
    await act('pause');await act('restart');await act('camera');
    await p.evaluate(()=>QA.steps(156));
    for(let d of [244,260,268,274,282,291,299]){await jump(d);await take('f'+d)}
    await act('pause');await act('restart');await act('camera');await p.evaluate(()=>QA.steps(146));
    await p.keyboard.down('r');await jump(281);await take('rear');await p.keyboard.up('r');
    for(let x of [-4,3,5,8]){await jump(276,x);await take('x'+x)}
  }
  if(!args.includes('tour'))assert.equal(await p.evaluate(()=>!!QA.view.props.tunnel),true);
  console.log('PASS',scene,route,JSON.stringify((await p.evaluate(()=>{const q=QA.state();return {draw:q.draw,memory:q.memory,view:q.view}}))));
}).catch(e=>{console.error(e);process.exit(1)})
