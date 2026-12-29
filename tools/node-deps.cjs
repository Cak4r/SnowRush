// Use project dependencies on a fresh clone. Explicit paths and the optional
// desktop runtime work on machines that run the tools without npm.
const path=require('node:path');
const os=require('node:os');
module.exports=function dependency(name){
  if(name==='playwright'&&process.env.NODE_LIB)return require(process.env.NODE_LIB);
  if(process.env.NODE_LIB_ROOT)return require(path.join(process.env.NODE_LIB_ROOT,name));
  let found;
  try{found=require.resolve(name)}catch{}
  if(found)return require(found);
  const runtime=path.join(os.homedir(),'.cache','codex-runtimes','codex-primary-runtime','dependencies','node','node_modules',name);
  if(require('node:fs').existsSync(runtime))return require(runtime);
  throw Error('Install '+name+' in the project with npm install before running these tools.');
};
