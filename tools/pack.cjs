// Convert the embedded colour maps to local GPU-friendly textures and produce one data script.
const sharp=require('../tools/node-deps.cjs')('sharp');
const fs=require('node:fs');
const dir='build/baked/',keys=['stella','model','redpanda','chick','panda','sheep','bunny1','bunny2'];
(async()=>{
  const out={};
  for(const key of keys){
    const pieces=JSON.parse(fs.readFileSync(dir+key+'.json','utf8'));
    for(const piece of pieces){
      if(!piece[0])continue;
      if(/^stella_[47]\.pic/.test(piece[0]))piece[5]='highlight';
      const px=/stella_[235]|redpanda/.test(piece[0])?1024:768;
      const data=await sharp(dir+piece[0]).resize({width:px,height:px,fit:'inside',withoutEnlargement:true}).webp({quality:93,alphaQuality:98,effort:5}).toBuffer();
      piece[0]='data:image/webp;base64,'+data.toString('base64');
    }
    out[key]=pieces;
    console.log(key,Math.round(JSON.stringify(pieces).length/1024)+' KiB');
  }
  fs.writeFileSync('web/cast.js','/* Ski-ready appearances only. See credits in game. */\nconst Cast='+JSON.stringify(out)+';\n')
})().catch(e=>{console.error(e);process.exit(1)});
