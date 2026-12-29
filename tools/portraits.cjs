const fs=require('node:fs'),run=require('../tests/snap.cjs');
run({path:'tests/outfits.html',size:[400,400]},async p=>{
  await p.waitForTimeout(450);
  const imgs=await p.evaluate(()=>{
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
    renderer.setSize(144,144);
    const objs=[Forms.skier(0),...[1,2,3,4,5].map(Crew.make),...[0,1,2].map(i=>Forms.skier(i)),...models];
    for(const k of [0,6,7,8])Forms.pose(objs[k],2.65,0,0,false);
    const centers=[1.701,.816,1.625,.849,.876,1.415,1.72,1.71,1.72,2.27,1.645,1.829,1.36,1.397,1.423,1.684,1.684];
    const radius=[1.382,.825,1.018,.846,1.182,.972,1.194,.941,1.194,.817,1.046,.884,1.306,1.033,1.184,1.081,1.081];
    for(let k=6;k<Rush.rides.length;k++){
      const o=Crew.make(k);Crew.animate(o,.92,.32,0,true);
      objs.push(o);centers.push([1.28,1.08,1.28,1.59,.65,.78,.96,.73,1.09,1.27,.56][k-6]);
      radius.push([1.14,1.62,1.24,1.51,.94,1.73,1.21,.93,.983,1.31,1.069][k-6]);
    }
    return objs.map((o,i)=>{
      const scene=new T.Scene();scene.add(o);o.rotation.set(0,Math.PI-.223,0);
      if(i===22){o.rotation.x=-1.093;o.rotation.y=Math.PI;o.position.y=.641}
      let z=radius[i];let camera=new T.OrthographicCamera(-z,z,z,-z,.02,100);
      const x=[1,2,3,5].includes(i)?-.151:i===9?.037:0;
      camera.position.set(x,centers[i]+.673,9);camera.lookAt(x,centers[i],0);
      renderer.render(scene,camera);return renderer.domElement.toDataURL('image/webp',.91);
    });
  });
  fs.writeFileSync('web/portraits.js','const Portraits='+JSON.stringify(imgs)+';\n');
  console.log('Portrait sheets:',imgs.length);
}).catch(e=>{console.error(e);process.exit(1)})
