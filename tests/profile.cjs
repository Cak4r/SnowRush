const run=require('./snap.cjs');
run({path:'build/qa.html',size:[920,518],mobile:true},async(p,snap)=>{
  const events=[];
  let stat=()=>p.evaluate(()=>{
    let r=QA.view.renderer,g=QA.game,agg={},fr=new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(QA.view.cam.projectionMatrix,QA.view.cam.matrixWorldInverse));
    QA.view.scene.traverseVisible(o=>{
      if(o.geometry&&(!o.frustumCulled||fr.intersectsObject(o))){
        let k=o.name==='Powder forest'?'trees':o.parent?.name?.startsWith('Snow terrace')?'terrain':o.isInstancedMesh?'coins':o.parent?.name||o.name;
        let n=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
        agg[k]=(agg[k]||0)+n;
      }
    });
    return {frame:r.info.render.frame,tri:r.info.render.triangles,calls:r.info.render.calls,px:QA.view.px,scale:QA.view.autoScale,low:QA.view.low,t:g?.t,d:g?.s,spent:performance.now(),top:Object.entries(agg).sort((a,b)=>b[1]-a[1]).slice(0,6)};
  });
  events.push(await stat());
  await p.locator('[data-do=start]').click();events.push(await stat());
  for(let k=0;k<3;k++){await p.waitForTimeout(1750);events.push(await stat())}
  await p.keyboard.press('Escape');console.log(JSON.stringify(events));
}).catch(e=>{console.error(e);process.exit(1)})
