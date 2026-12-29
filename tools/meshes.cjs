// Export moving parts as unquantized meshes so their rest pivots survive the trip to Blender.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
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
const set=[A.skier(0),A.skier(1),A.skier(2),...Array.from({length:16},(_,i)=>C.make(i+1))];
set.slice(0,3).forEach((g,i)=>A.pose(g,2+i,.14));
set.slice(3).forEach(g=>C.animate(g,.2));
// The browser-only props are local scripts. Load only these named project modules, without a DOM.
const kit=vm.createContext({Forms:A,Rush:require('../web/sim.js'),Glacier:require('../web/glacier.js')});
for(const file of ['rocks','props','piste','vista'])
  vm.runInContext(fs.readFileSync(path.join(__dirname,'../web',file+'.js'),'utf8'),kit,{filename:file+'.js'});
const {Props:P,Summit:S,Vista:V}=vm.runInContext('({Props,Summit,Vista})',kit);
const pass=kit.Glacier.make(3);
pass.children[1].visible=false; // Real-time billboard glints have no physical mesh.
for(const [x,s] of [[1.47,11],[-1.82,24]]){
  const ice=kit.Glacier.icicles();ice.position.set(x,0,-s);pass.add(ice);
}
set.push(pass);
function painted(name,draw){
  const b=new A.Batch();draw(b);return b.bake(null,name);
}
set.push(painted('Valley chalet',b=>P.cabin(b,0,0,0,6.42)),P.gondola(),S.special({k:'hut',arg:1}),
  S.special({k:'hut',arg:2}),painted('Pavilion',b=>V.pavilion(b,0,0,0,4.16)),
  ...['tree','rock','log','gate','ramp'].map(k=>P.make(k,1)),
  ...['chest','cloud','ball','ice'].map(k=>S.special({k})),
  painted('Highland balloon',b=>V.balloon(b,0,0,0,1,'#f44646')));
for(const [i,name] of [[2,'Aurora crystal'],[3,'Bamboo'],[4,'Spring blossom'],[5,'Lantern tower']])
  set.push(painted(name,b=>S.biome(b,i,0,0,0,8.1,i===5?7:6,3)));
fs.mkdirSync('build',{recursive:true});
fs.writeFileSync('build/meshdata.json',JSON.stringify(set.map(dump)));
console.log('Collections:',set.length);
