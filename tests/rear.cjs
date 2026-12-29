const run=require('./snap.cjs');
run({path:'build/qa.html',size:[1076,620],args:'#manual'},async(p,snap)=>{
  await p.locator('[data-do=start]').click();
  await p.evaluate(()=>QA.steps(120));await p.keyboard.down('r');await p.evaluate(()=>QA.snap());
  await p.waitForTimeout(500);await snap('rear-main');
  await p.evaluate(()=>{QA.game.gap=24;QA.snap()});await snap('rear-close');
  await p.keyboard.up('r');
  for(let g of [12,5,1]){
    await p.evaluate(n=>{QA.game.gap=n;QA.stepFrame(0);QA.snap()},g);await p.waitForTimeout(250);await snap('gap'+g);
  }
  await p.evaluate(()=>{QA.game.gap=0;QA.game.hurt('tree');QA.steps(20);});
  for(let n of [1,2,3,4,5,6,7,8,9,10]){
    await p.evaluate(()=>QA.stepFrame(100));
    if(n===3||n===7||n===10){await p.waitForTimeout(650);await snap('crash'+n)}
  }
  console.log(JSON.stringify(await p.evaluate(()=>QA.state())));
}).catch(e=>{console.error(e);process.exit(1)})
