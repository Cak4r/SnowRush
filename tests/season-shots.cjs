const fs=require('fs'),path=require('path'),url=require('url');
const {chromium}=require('../tools/node-deps.cjs')('playwright');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--ignore-gpu-blocklist','--use-angle=d3d11']});
 const args=process.argv.slice(2),mobile=args.includes('phone'),sw=args.includes('compat');
 const out='checks/season'+(mobile?'-m':'')+(sw?'-safe':'');fs.mkdirSync(out,{recursive:true});
 const errors=[];
 try{
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,offline:true});
 p.setDefaultTimeout(10500);
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message,e.stack?.slice(0,420))});
 p.on('console',m=>{if(m.type()==='error'||m.type()==='warning'&&m.text().includes('Snow Rush'))console.log(m.text().slice(0,270))});
 if(sw)await p.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return k.includes('webgl')?null:get.call(this,k,...a)}});
 await p.goto(url.pathToFileURL(path.resolve('build/qa.html')).href+'#manual');
 await p.waitForFunction(()=>document.getElementById('game').dataset.mode,undefined,{polling:100});
 // This course survives the initial 550 m without input. Other seeds can end sooner.
 await p.evaluate(()=>{Date.now=()=>0x51a567^21941});
 const a=async(k,v)=>p.locator('button[data-do="'+k+'"]'+(v!==undefined?'[data-value="'+v+'"]':'')+':visible').first().click();
 const step=async n=>p.evaluate(n=>QA.steps(n),n);
 const snap=async (name,slow=false)=>{await p.evaluate(()=>{if(QA.game)QA.view.play(QA.game,QA.game.t,0,QA.state().profile.skin,QA.state().first,0);else QA.snap()});await p.waitForTimeout(slow?320:115);await p.screenshot({path:out+'/'+name+'.png'});};
 const travel=async d=>p.evaluate(d=>{const g=QA.game;for(let n=0;g.s<d&&!g.death&&n<200;n++){
    const s=g.s;QA.steps(Math.min(44,Math.floor((d-g.s)*100/(g.speed+2))+1));
    if(g.s===s)throw Error('stalled '+JSON.stringify([d,s,QA.state().popup,document.getElementById('displayRepair').hidden]));
  }},d);
 await snap('home',true);
 for(let k of ['routes','tasks','shop','guide','settings']){await a(k);await snap(k,true);await a('back')}
 await a('crew');await snap('crew',true);
 for(let i of [17,18,19,20,21,22,23,24,25,26,27]){await a('model',i);await snap('crew'+i)}
 await a('back');await a('start');await step(11);await snap('launch',true);
 for(const n of [21,38,57,84,108,140,174,210,232,241,257,272,291,320,354,413,480,550]){
   await travel(n);await snap('s'+n);
 }
 await a('pause');await snap('pause',true);await a('home');await a('crew');await a('model',4);await a('choose');await travel(84);await snap('snowmobile');
 await p.evaluate(()=>{let g=QA.game;g.changeMount(2);g.changeMount(3);g.changeMount(1);QA.steps(8)});await snap('packed');
 await a('camera');await snap('fp');await a('camera');await a('pause');await a('settle');await snap('end',true);await a('home');
 await a('chase');await a('start');await p.evaluate(()=>{QA.game.gap=.01;QA.game.speed=5;QA.steps(5);for(let j=0;j<10;j++)QA.stepFrame(100)});
 await snap('rescue',true);await a('revive');await step(74);await snap('rocket');
 await a('pause');await a('home');
 if(mobile){
   await p.setViewportSize({width:844,height:390});await p.waitForTimeout(280);await p.evaluate(()=>QA.stepFrame(60));await snap('wide');
   await a('crew');await snap('widecrew');await a('back');await a('start');await step(275);await snap('widerun');
 }
 console.log('Done',out,errors);
 if(errors.length)process.exitCode=1;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
