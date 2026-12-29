const sharp=require('../tools/node-deps.cjs')('sharp');
(async()=>{for(const n of process.argv.slice(2))await sharp('checks/'+n+'.png').resize({width:750,height:840,fit:'inside',withoutEnlargement:true}).png().toFile('checks/'+n+'-sm.png')})()
