// Export moving parts as unquantized meshes so their rest pivots survive the trip to Blender.
const fs=require('node:fs');
const A=require('../web/forms.js'), C=require('../web/rides.js');
function dump(g){
  const b={name:g.name,p:g.position.toArray(),q:g.quaternion.toArray(),s:g.scale.toArray(),children:g.children.filter(m=>m.visible).map(dump)};
  if(g.geometry){
    const a=g.geometry.attributes;
    for(const k of ['position','normal','color'])b[k]=Array.from(a[k].array,v=>Math.round(v*100000)/100000);
    b.indices=Array.from(g.geometry.index.array);
  }
  return b;
}
const set=[A.skier(0),A.skier(1),A.skier(2),...[1,2,3,4,5].map(C.make)];
set.slice(0,3).forEach((g,i)=>A.pose(g,2+i,.14));
set.slice(3).forEach(g=>C.animate(g,.2));
fs.mkdirSync('build',{recursive:true});
fs.writeFileSync('build/meshdata.json',JSON.stringify(set.map(dump)));
