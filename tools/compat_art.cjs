// Optional low-power visuals. Pre-render our own game meshes so a failed GPU is never required to start the rescue view.
const fs=require('node:fs'),path=require('node:path'),url=require('node:url');
const {chromium}=require('../tools/node-deps.cjs')('playwright');
(async()=>{
  const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});
  try{
    const p=await browser.newPage({viewport:{width:512,height:512}});
    p.on('pageerror',err=>console.error(err));
    await p.goto(url.pathToFileURL(path.resolve('tests/outfits.html')).href);
    for(const f of ['rocks.js','props.js','glacier.js','vista.js','piste.js','alpine.js'])await p.addScriptTag({path:path.resolve('web/'+f)});
    await p.waitForFunction(()=>Guests.data.every(([name],i)=>Cast[name].every(([pic],j)=>!pic||!Guests.load(i)[j][1].uniforms.tex.value.isDataTexture)));
    const output=await p.evaluate(()=>{
      const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
      renderer.setClearColor(0x000000,0);renderer.setSize(576,576);
      const c=document.createElement('canvas'),ctx=c.getContext('2d',{willReadFrequently:true});c.width=c.height=576;
      const scene=new THREE.Scene(),out={};
      Alps.atmosphere(0,0);Alps.env.haze.value=0;
      function bake(id,g,yaw,tilt,max){
        scene.clear();scene.add(g);g.rotation.y=yaw;
        g.updateMatrixWorld(true);
        const bounds=new THREE.Box3().setFromObject(g),w=bounds.getSize(new THREE.Vector3()),at=bounds.getCenter(new THREE.Vector3()),half=id==='portal'?10.91:1.13*Math.max(w.x,w.y,w.z)/2;
        if(id==='portal')at.set(0,4.04,0);
        const cam=new THREE.OrthographicCamera(-half,half,half,-half,.01,id==='portal'?17:90);
        cam.position.set(at.x,at.y+13*Math.sin(tilt),at.z+13*Math.cos(tilt));cam.lookAt(at);
        renderer.render(scene,cam);ctx.clearRect(0,0,576,576);ctx.drawImage(renderer.domElement,0,0);
        const a=ctx.getImageData(0,0,576,576).data;
        let l=576,t=576,r=0,b=0;
        for(let y=0;y<576;y++)for(let x=0;x<576;x++)if(a[(y*576+x)*4+3]>7){
          l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
        }
        if(r<=l||b<=t)throw new Error('No pixels for '+id);
        l=Math.max(0,l-1);t=Math.max(0,t-1);r=Math.min(576,r+2);b=Math.min(576,b+2);
        const o=document.createElement('canvas'),scale=Math.min(1,max/Math.max(r-l,b-t));
        o.width=Math.round((r-l)*scale);o.height=Math.round((b-t)*scale);
        const k=o.getContext('2d');k.imageSmoothingQuality='high';k.drawImage(c,l,t,r-l,b-t,0,0,o.width,o.height);
        out[id]=[+((r-l)*2*half/576).toFixed(4),+((b-t)*2*half/576).toFixed(4),o.toDataURL('image/webp',.888)];
      }
      for(let i=0;i<Guests.count;i++){
        const g=Guests.skier(i),m=Guests.skier(i,true);
        Guests.move(g,1.3,0,0,true);bake('f'+i,g,Math.PI-.49,.074,416);
        Guests.move(g,1.3,0,0,false);bake('b'+i,g,-.068,.265,248);
        Guests.move(m,1.3,0,0,false);bake('m'+i,m,-.055,.225,207);
      }
      for(let i=1;i<Rush.rides.length;i++){
        let g=Crew.make(i);Crew.animate(g,1.18,.72,0,true);bake('pet'+i,g,Math.PI-.305,.178,346);
        Crew.animate(g,1.18,.52,0,false);bake('back'+i,g,-.074,.29,270);
      }
      for(let k of ['tree','rock','log','coin','ramp','gate'])bake(k,Props.make(k,1),0,k==='ramp'?.175:.098,k==='tree'?307:225);
      const lodge=new Forms.Batch();Props.cabin(lodge,0,0,0,4.5);bake('house',lodge.bake(null,'Lodge'),.54,.066,314);
      bake('portal',Glacier.make(1),0,.016,544);
      bake('teeth',Glacier.icicles(),0,0,262);
      for(const i of [1,2])bake('hut'+i,Summit.special({k:'hut',arg:i}),0,.03,389);
      for(const i of [2,3,4,5]){
        const set=new Forms.Batch();Summit.biome(set,i,0,0,0,8,i===5?7:6,1);
        bake('biome'+i,set.bake(null,'Trees'),0,.01,252);
      }
      return out;
    });
    fs.writeFileSync('web/compat_art.js','/* A compact emergency view baked from the skiing assets. See CREDITS.md. */\nconst SoftArt='+JSON.stringify(output)+';\n');
    console.log('Frames',Object.keys(output).length,'bytes',fs.statSync('web/compat_art.js').size);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)})
