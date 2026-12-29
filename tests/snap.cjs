const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const {chromium}=require('../tools/node-deps.cjs')('playwright');
const run=async(setup={},test)=>{
  const args=process.env.SNOW_GPU==='1'?['--enable-gpu','--use-angle=d3d11']:['--enable-unsafe-swiftshader','--use-angle=swiftshader'];
  const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:[...args,'--ignore-gpu-blocklist','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required','--allow-file-access-from-files']});
  try{
    let errors=[];
    const size=setup.size||[1366,768];
    let p=await browser.newPage({viewport:{width:size[0],height:size[1]},isMobile:!!setup.mobile,hasTouch:!!setup.mobile,deviceScaleFactor:setup.dpr||1});
    p.on('pageerror',err=>{console.error(err);errors.push(err.message)});
    p.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(m.type()!=='warning'||m.text().startsWith('THREE.WebGL'))console.log(m.type(),m.text().slice(0,1600))});
    await p.goto(pathToFileURL(path.resolve(setup.path||'web/index.html')).href+(setup.args||''),{waitUntil:'load'});
    const snap=async(n)=>{await p.screenshot({path:'checks/'+n+'.png',fullPage:false,timeout:30000})};
    await test(p,snap,browser);
    if(errors.length)throw Error('Browser errors: '+errors.length);
  }finally{await browser.close()}
};
module.exports=run;
if(require.main===module)run({path:process.argv[2]||'web/index.html',size:process.argv.slice(4,6).length?[+process.argv[4],+process.argv[5]]:undefined},async(p,snap)=>{await p.waitForTimeout(700);await snap(process.argv[3]||'cover')}).catch(e=>{console.error(e);process.exit(1)});
