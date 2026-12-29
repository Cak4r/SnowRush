const run=require('./snap.cjs');
run({path:'tests/outfits.html',size:[1280,640]},async(p,snap)=>{
  await p.waitForTimeout(500);await p.evaluate(()=>grid([0,1,2,3,4,5,6,7],320));await snap('guests');
  await p.evaluate(()=>grid([0,1,2,3,4,5,6,7],320,4,0));await snap('backs');
  await p.evaluate(()=>grid([0,1,2,3,4,5,6],320,4,Math.PI-.3,false));await snap('friends');
  await p.setViewportSize({width:1400,height:700});
  await p.evaluate(()=>grid([1,1],700,2,[Math.PI,Math.PI/2]));await snap('warrior');
  await p.evaluate(()=>grid([0,0],700,2,[Math.PI,Math.PI/2]));await snap('fox');
}).catch(e=>{console.error(e);process.exit(1)})
