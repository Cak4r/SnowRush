/* Runtime clothing, bindings, and poses for the licensed visiting skiers. */
const Guests=((A,R)=>{
  "use strict";
  const {T,Batch,group,shaders,white,navy,gold,red,star,mint,PI}=A;
  const data=[
    ['stella','Stella','沙丘探险家','来自沙漠的耳廓狐，第一次踏上雪山。','#1ac4da','#ffc748',3.01,.249],
    ['model','小战士','水晶骑士','带上水晶剑和勇气，披风也跟着起飞。','#6959cb','#ffcb58',2.56,.231],
    ['redpanda','枫糖','卫衣小熊猫','穿着最喜欢的连帽衫去追风。','#ff5843','#ffcb54',2.57,.249],
    ['chick','啾啾','远足小鸡','把午餐装进挎包，系紧蓝色遮阳帽。','#398ee2','#ffe245',2.234,.254],
    ['panda','盼盼','团子熊猫','喜欢用小短腿在雪地上画两条平行线。','#19c498','#ffcb58',2.21,.251],
    ['sheep','绵绵','云朵小羊','一团棉花糖，连着翻几个跟头。','#e17394','#48dacf',2.27,.291],
    ['bunny1','拿铁','蓝格围巾兔','闻到山下木屋里的热可可香味了吗？','#287ab6','#fbc249',2.78,.198],
    ['bunny2','莓莓','粉格围巾兔','耳朵向后，瞄准雪道上最闪的那枚雪币。','#ed658f','#61dde3',2.78,.198]
  ];
  const credits=[
    ['Stella','oomuro','stella-cc905dc8465c45e1a16eeb20cd89a526','Free Standard'],
    ['Cute Little Warrior','Sardar Shovon','cute-little-warrior-950f2b31d1474dafa06cae54c3efd05f'],
    ['Cute 3D Red Panda Cartoon Character','Mrxxx','cute-3d-red-panda-cartoon-character-b3a4c7a973564b3799c42f6d79ecfb56'],
    ['Cute Chick','iclartworks','cute-chick-623cc9c755b0417f920037866065efcb'],
    ['Cute and Chibi Panda - Pan Pan','Nezuko_Kawaii','cute-and-chibi-panda-pan-pan-45c51a82a85048cfb1940a8b961f1bbb'],
    ['Chibi Cute Sheep','skijerec','chibi-cute-sheep-dab019b610134bcc92bdf5b2432ccdc7'],
    ['Cute Bunny','Minimoku','cute-bunny-7d30845d69c4474ebeddd177df6b7f02']
  ];
  const bin=s=>{let v=atob(s),a=new Uint8Array(v.length);for(let i=0;i<a.length;i++)a[i]=v.charCodeAt(i);return a};
  const raw=new Map();const whiteMap=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  whiteMap.needsUpdate=true;
  const maps=new Map(),loader=new T.TextureLoader();
  function shader(map,alpha,part,H,unlit,knight){
    return new T.ShaderMaterial({
      side:T.DoubleSide,vertexColors:true,transparent:alpha<1||!!map&&unlit===2,depthWrite:alpha>=1,
      uniforms:{...shaders,tex:{value:map||whiteMap},opacity:{value:alpha},ht:{value:H},tail:{value:part},unlit:{value:unlit?1:0},pose:{value:new T.Vector4(0,0,0,0)},sway:{value:0}},
      vertexShader:[
        'varying vec3 col;varying vec3 n;varying vec3 viewDir;varying vec2 coord;varying float dist;varying vec3 point;uniform float ht,tail,sway;uniform vec4 pose;',
        'void main(){vec3 p=position;point=p;float f=p.y/ht;float a=smoothstep(.11,.96,f);',
        'p.z-=pose.x*ht*(.72*a+.31*sin(min(f*3.53,3.14159)));',
        'p.x-=.2*pose.y*ht*a; p.y-=pose.z*ht*(.77*a+.18*sin(3.14159*f));',
        'p.x+=tail*sway*smoothstep(.23,.65,p.z);',
        'float c=cos(pose.w*a),s=sin(pose.w*a);p.xz=mat2(c,-s,s,c)*p.xz;',
        'vec4 w=modelMatrix*vec4(p,1.);col=color;n=normalize(mat3(modelMatrix)*normal);viewDir=cameraPosition-w.xyz;',
        'vec4 pc=viewMatrix*w;dist=-pc.z;coord=uv;gl_Position=projectionMatrix*pc;}'
      ].join('\n'),
      fragmentShader:[
        'varying vec3 col;varying vec3 n;varying vec3 viewDir;varying vec2 coord;varying float dist;',
        'uniform vec3 tint,sun,warm;uniform sampler2D tex;uniform float opacity,unlit,shelter;',
        knight?Enamel:'',
        'void main(){vec4 t=texture2D(tex,coord);',
        unlit===2?'t=vec4(1.,1.,1.,t.r);':'',
        'if(t.a<.092)discard;vec3 c=col*t.rgb;',
        knight?'c=inkKnight(point)*col.b;':'',
        'vec3 N=normalize(n),eye=normalize(viewDir); if(!gl_FrontFacing && dot(N,eye)<0.) N=-N;',
        'float up=.5+.5*N.y;float lit=smoothstep(-.35,.82,dot(N,sun));',
        'vec3 diff=mix(vec3(.56,.63,.79),vec3(.91,.96,1.),up)+lit*.238*vec3(1.,.79,.53)*warm;',
        'float rim=pow(clamp(1.-dot(N,eye),0.,1.),3.8);',
        'float spec=pow(max(0.,dot(N,normalize(eye+sun))),29.)*.073;',
        'vec3 rgb=c*mix(diff,vec3(1.02),unlit*.68)+vec3(spec*(1.-.82*unlit))+rim*(.067+.104*lit);',
        'rgb=mix(rgb,rgb*vec3(.744,.897,1.)+rim*vec3(.1,.27,.36),shelter);',
        'rgb-=max(vec3(0.),rgb-.89)*.39;gl_FragColor=vec4(min(vec3(1.),rgb*mix(vec3(1.),tint,.61)),t.a*opacity);}'
      ].join('\n')
    });
  }
  function load(i){
    if(raw.has(i))return raw.get(i);
    const [name,,,,,,H]=data[i],parts=[];
    for(const [file,alpha,part,verts,tris,mask] of Cast[name]){
      const buf=bin(verts).buffer,a=new Int16Array(buf),b=new Int8Array(buf),c=new Uint8Array(buf);
      const n=b.length/16,pos=new Float32Array(n*3),uv=new Float32Array(n*2),norm=new Int8Array(n*3),col=new Uint8Array(n*3);
      for(let i=0;i<n;i++){
        for(let j=0;j<3;j++){
          pos[3*i+j]=a[i*8+j]/8192;
          norm[3*i+j]=b[i*16+10+j];col[3*i+j]=c[i*16+13+j];
        }
        uv[2*i]=a[i*8+3]/8192;uv[2*i+1]=a[i*8+4]/8192;
      }
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));
      g.setAttribute('normal',new T.BufferAttribute(norm,3,true));g.setAttribute('color',new T.BufferAttribute(col,3,true));
      g.setIndex(new T.BufferAttribute(new Uint16Array(bin(tris).buffer),1));g.computeBoundingSphere();
      let map=null;
      if(file){
        map=maps.get(file);if(!map){
          map=loader.load(file,loaded=>{
            for(const target of loaded.userData.waiting)target.value=loaded;
            loaded.userData.waiting.length=0;
          });
          map.userData.waiting=[];map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=3;maps.set(file,map);
        }
      }
      const needsMap=map&&!map.image;
      const m=shader(needsMap?null:map,alpha,part,H,name==='stella'?(mask==='highlight'?2:1):0,name==='model');
      if(needsMap)map.userData.waiting.push(m.uniforms.tex);
      parts.push([g,m]);
    }
    raw.set(i,parts);return parts;
  }
  function make(i,riding=false,display=false){
    const [name,title,,,base,tip,H,x]=data[i];
    const g=group(null,title),body=group(g,'Guest',0,display?.012:riding?.03:.22,0);
    if(name==='model')body.position.y-=.065;
    const parts=load(i);
    for(const [geo,mat] of parts){
      const mesh=new T.Mesh(geo,mat);mesh.name=name;body.add(mesh);
    }
    if(!riding&&!display){
      const b=new Batch();
      for(let dir of [-1,1])A.ski(b,x*dir,base,tip);
      b.bake(g,'Skis');
    }
    g.guest={i,body,parts,riding,display,H};
    return g;
  }
  function pose(g,t,lean,air,hero,fast){
    const {i,body,parts,riding,display,H}=g.guest;
    const back=hero?.114:(riding?.091:.083)+(fast?.077:0);
    const tuck=display?0:(.039+.043*Math.abs(lean)+.044*air+(riding?.052:0));
    const pulse=display?Math.cos(t*2.21)*.009:Math.cos(t*4.57)*.013;
    for(const [,m] of parts){
      m.uniforms.pose.value.set(display?0:back+pulse,display?0:(hero?-.347:lean),tuck+pulse,(display?.024*Math.sin(t*1.534):-.083*lean));
      m.uniforms.sway.value=.111*Math.sin(t*3);
    }
    body.rotation.z=display?.016*Math.cos(t*2.358):hero?-.093:-lean*.098;
  }
  const skier=(i,riding=false,display=false)=>i<3?A.skier(i,riding):make(i-3,riding,display);
  function move(m,...args){if(m.guest)pose(m,...args);else A.pose(m,...args)}
  const count=data.length+3;
  return {data,credits,make,pose,load,skier,move,count};
})(Forms,Rush);
