/* The same meshes, shaders, environment and camera rigs as the game, staged for a cinema camera. */
const Cine=(()=>{
  const T=THREE,{c,W,H,mix,clamp,s,span,ease,out,PI,TAU,hash,white,paint}=Ink,{group,Batch,V}=Forms;
  const {center,surface,heading,pitch,height}=Rush;
  const gl=document.createElement('canvas');
  let renderer=new T.WebGLRenderer({canvas:gl,preserveDrawingBuffer:true,powerPreference:'high-performance',antialias:true,alpha:true});
  renderer.setSize(W,H,false);renderer.setClearColor(0,0);
  let scene=new T.Scene(),cam=new T.PerspectiveCamera(51,16/9,.04,500);
  cam.rotation.order='YXZ';scene.add(cam);
  const sky=Alps.buildSky(scene);
  const run=group(scene,'Piste');
  const slopes=new Alps.Slopes(run),storm=new Powder.Storm(run);
  const cast=group(run,'Action');
  const convoy=group(cast,'Riding together'),crewSeats=new Caravan.Gear(convoy);
  const ice=Glacier.make(2),bridge={s:54,x:0,length:31};
  ice.bend(bridge);ice.position.set(center(bridge.s),surface(bridge.s,0),-bridge.s);run.add(ice);
  for(const [s,x] of [[64,2.67],[76,-2.82]]){
    const teeth=Glacier.icicles();
    teeth.position.set(center(s)-center(bridge.s)+x,surface(s,x)-surface(bridge.s,0),bridge.s-s);ice.add(teeth);
  }
  const people=Array.from({length:Guests.count},(_,i)=>Guests.skier(i));
  const mounted=Array.from({length:Guests.count},(_,i)=>Guests.skier(i,true));
  const rides=[null,...[1,2,3,4,5].map(Crew.make)];
  const shadow=Alps.shadow(1.27,1.8,.644);run.add(shadow);
  const flash=[0,1,2].map(()=>Alps.shadow(.53,.37,.48));
  const artistCache=[...people,...mounted,...rides.slice(1)];
  const gloves=Crew.pov(3);cam.add(gloves);
  const tips=new Batch();for(let i of [-1,1])Forms.ski(tips,.27*i,'#1bc8da','#ffcc09',-.394);
  const feet=tips.bake(cam,'Boot view',0,-1.082,0);
  const kit=group(scene,'Studio');
  const identity=group(scene,'Studio models');
  const artCam=new T.PerspectiveCamera(31,16/9,.025,100);
  const worldProps=group(run,'Props');
  const pool={};let slots={};
  const snow=new Powder.Snowfall(cam);
  const dust=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:'#f5fdff'}),156);
  dust.frustumCulled=false;const q=new T.Object3D();run.add(dust);
  const railA=new Float32Array(42*12),rail=new T.BufferGeometry(),railI=[];
  for(let k=0;k<41;k++)for(let j=0;j<2;j++){const a=k*4+j*2;railI.push(a,a+1,a+4,a+4,a+1,a+5)}
  rail.setAttribute('position',new T.BufferAttribute(railA,3).setUsage(T.DynamicDrawUsage));rail.setIndex(railI);
  const tracks=new T.Mesh(rail,new T.MeshBasicMaterial({color:'#6693c3',transparent:true,opacity:.392,side:T.DoubleSide,depthWrite:false}));
  run.add(tracks);tracks.frustumCulled=false;
  function ready(){
    return Promise.all(artistCache.flatMap(g=>g.guest?g.guest.parts.map(([,m])=>new Promise((res,rej)=>{
      if(m.uniforms.tex.value.image?.height>1||!m.uniforms.tex.value.isDataTexture){res();return}
      res();
    })):[])).then(()=>new Promise((res,rej)=>{
      let remaining=150;
      const check=()=>{
        let all=true;
        for(let j=0;j<Guests.data.length;j++){
          const pieces=Cast[Guests.data[j][0]];
          Guests.load(j).forEach(([,m],k)=>{if(pieces[k][0]&&m.uniforms.tex.value.isDataTexture)all=false});
        }
        if(all)res();else if(remaining-->0)setTimeout(check,40);else rej(Error('Some guest textures did not decode.'));
      };check();
    }));
  }
  function clear(){
    convoy.visible=ice.visible=false;Forms.shaders.pass0.value.set(-600,0,0,0);Forms.shaders.shelter.value=0;
    for(const o of artistCache)o.removeFromParent();
    for(const a of Object.values(pool))for(const m of a)m.visible=false;
    gloves.visible=feet.visible=false;
    worldProps.visible=true;slots={};
    scene.background=null;cam.visible=true;
    kit.visible=identity.visible=false;run.visible=sky.visible=true;
    snow.points.visible=true;
  }
  function take(key,init){
    const i=slots[key]||0;slots[key]=i+1;
    const a=pool[key]||(pool[key]=[]);
    if(!a[i]){a[i]=init();worldProps.add(a[i])}
    a[i].visible=true;return a[i];
  }
  function scenery(type,at,x=0,up=0,t=0,dim=1){
    let m=take(type,()=>type==='peng'?Crew.make(1):Props.make(type,1));
    m.position.set(center(at)+x,surface(at,x)+up,-at);
    if(type==='ramp'&&!m.userData.closed){
      const b=new Batch();b.box(0,.536,.028,4.701,1.421,.119,'#2673a6');
      b.box(0,1.177,.028,4.704,.094,.14,'#effeff');b.bake(m,'Back support');m.userData.closed=true;
    }
    m.rotation.set(pitch(at),-heading(at),0,'YXZ');m.scale.setScalar(dim);
    if(type==='coin'){m.rotation.set(.06,PI-t*3.58-at*.03,.051)}
    if(type==='peng'){m.rotation.y+=.33*Math.sin(t*4.2);Crew.animate(m,t,0,0,false)}
    return m;
  }
  function lineOfMoney(start,step,n,x,t,s0,h=1.13){
    for(let i=0;i<n;i++){const p=start+i*step;if(p>s0+1.88)scenery('coin',p,x,h+.194*Math.sin(t*4.37+i*.439),t,.862)}
  }
  function rider(skin,ride,t,steer,air,hero=false,first=false,fast=false){
    const m=(ride?mounted:people)[skin];
    const l=Rush.rides[ride].lift;
    if(!first){
      cast.add(m);m.position.set(0,l+(ride===3?.18:0),[0,.111,.414,.123,.257,.265][ride]);
      m.scale.setScalar(ride?.853:1);m.rotation.set(0,0,0);Guests.move(m,t,steer,air,hero,fast);
    }
    if(ride){
      const f=rides[ride];cast.add(f);f.scale.setScalar(1);f.position.set(0,ride===3?.23+.124*Math.sin(t*5):0,0);
      f.rotation.set(0,0,.082*steer);
      Crew.animate(f,t,air,steer,false);
    }
  }
  function carve(t,dist,x,y,steer,alt,ride,fast,alpha,path){
    let k=0;
    const w=ride?.441:.249;
    for(let i=0;i<42;i++){
      const d=dist-.432*i,ox=path?path(d):x-(steer*1.734)*Math.sin(i*.044);
      for(const dx of [-w-.08,-w+.08,w-.08,w+.08]){
        railA[k++]=center(d)+ox+dx;railA[k++]=surface(d,ox+dx)+.05;railA[k++]=-d;
      }
    }
    rail.attributes.position.needsUpdate=true;
    tracks.material.opacity=.39*alpha;tracks.visible=alpha>.002;
    const scale=alpha*(fast?1.43:1.088);
    dust.visible=scale>.01;
    let j=0;
    if(dust.visible)for(let i=0;i<149;i++){
      const f=(hash(237*i)+t*(1.66+hash(i*97)*1.332))%1,sign=i%2?1:-1;
      const d=dist-(.48+f*(fast?9.2:6.66));
      const cx=x+sign*w+sign*(.31+hash(87*i)*2.251)*f-steer*f*2.66;
      const dy=(.19+hash(i*983)**2*1.958)*Math.sin(f*PI);
      q.position.set(center(d)+cx,surface(d,cx)+.128+dy*scale,-d);
      const size=scale*(.029+.107*hash(i*38)**3)*(1-.71*f)*s(cam.position.distanceTo(q.position),1.35,3.164);
      if(size<.001)continue;
      q.scale.set(size*.87,size,size*1.21);q.updateMatrix();dust.setMatrixAt(j++,q.matrix);
    }
    dust.count=j;dust.instanceMatrix.needsUpdate=true;
  }
  function drawCourse(o){
    const {t=0,d=12,x=0,h=0,skin=0,ride=0,lean=0,power=false,pose=false,
      tilt=0,yaw=0,spin=0,bank=0,stormGap=0,eye=[2,2,-6],target=[0,1.5,0],fov=48,
      first=false,season=0,props=null,path=null,flare=0,roll=0}=o;
    clear();cast.visible=true;
    const front=eye[2]<0;
    slopes.sync(d,t,false,front);
    for(let [i,g] of slopes.chunks)g.visible=i>=Math.floor(d/32)-(front?3:1)&&i<=Math.floor(d/32)+(front?1:5);
    storm.draw({mode:'chase',gap:stormGap,s:d,x},t,0,stormGap>0);
    const cx=center(d)+x,cy=surface(d,x),z=-d,hy=cy+h;
    const lift=Rush.rides[ride].lift;
    const pivot=1.22+lift*.47;
    cast.position.set(cx,hy+pivot,z);
    cast.rotation.set(pitch(d)+spin+tilt,-heading(d)+yaw-lean*.192,bank-lean*.151,'YXZ');
    rider(skin,ride,t,lean,clamp(h*.758,0,1),pose,first,power);
    if(ride===4){
      convoy.visible=true;convoy.position.y=0;
      crewSeats.draw({mount:4,team:[2,1],seatHeight:lift,s:d,lean},t,false);
    }
    if(o.glacier){
      ice.visible=true;Forms.shaders.pass0.value.set(bridge.s,0,bridge.length,1);
      Forms.shaders.shelter.value=clamp((d-53)/5,0,1)*clamp((88-d)/6,0,1);
    }
    for(const child of cast.children)child.position.y-=pivot;
    shadow.visible=true;shadow.position.set(cx,cy+.017,z);shadow.scale.setScalar((ride?1.122:.893)/(1+h*.179));
    shadow.rotation.set(pitch(d),-heading(d)-lean*.263,.018*Math.sin(.034*d),'YXZ');
    if(props)props(d,t);
    cam.aspect=16/9;cam.near=.051;cam.far=500;cam.fov=fov;
    cam.updateProjectionMatrix();
    cam.position.set(cx+eye[0],cy+eye[1]+h*(o.follow??.875),z+eye[2]);
    carve(t,d,x,cy,lean,h,ride,power,clamp(1-h*1.61,0,1),path);
    cam.lookAt(cx+target[0],hy+target[1],z+target[2]);cam.rotation.z+=roll;
    if(first){
      gloves.visible=feet.visible=true;
      gloves.position.set(0,-.081+.023*Math.sin(8*t),-.346);
      gloves.rotation.set(0,0,lean*-.084);feet.rotation.y=lean*-.311;feet.rotation.x=.066;
    }
    Alps.atmosphere(season,t);Alps.env.haze.value=.00846;
    sky.position.copy(cam.position);sky.rotation.y=.079*Math.cos(t*.35);sky.children[1].scale.y=.748;
    snow.draw(t,cam,true,d,flare,H);
    renderer.render(scene,cam);
    c.drawImage(gl,0,0,1920,1080);
  }
  function actor(i,t,a,x,y,heightPx,rotate=0,isRide=false,scale=1){
    clear();run.visible=sky.visible=false;snow.points.visible=false;
    identity.visible=true;
    const obj=isRide?rides[i]:people[i];identity.add(obj);
    if(isRide)Crew.animate(obj,t,.6,.16,true);else Guests.move(obj,t,0,.03,false);
    const sizeF=isRide?[0,1.675,2.581,1.681,1.683,2.231][i]:[3.031,2.55,3.031,...Guests.data.map(w=>w[6]+.17)][i];
    obj.rotation.set(.036,a,rotate,'YXZ');obj.position.set(0,0,0);obj.scale.setScalar(1);
    const f=artCam.fov*PI/360;
    artCam.position.set(0,sizeF*.668,sizeF*1080/(2*heightPx*Math.tan(f)));
    artCam.lookAt(0,sizeF*.5,0);artCam.updateProjectionMatrix();
    Alps.atmosphere(0,t);Alps.env.haze.value=0;
    renderer.render(scene,artCam);
    paint(x,y,scale,0,()=>c.drawImage(gl,-960,-540,1920,1080));
  }
  function coin(t,x,y,r,rot=0){
    paint(x,y,r/150,rot,()=>{
      const {dot,line,star,yellow,grad,navy}=Ink;
      const sx=Math.cos(t);
      const edge=33*Math.sin(t);
      for(let i=0;i<=7;i++){
        c.save();c.translate(edge*(i-3.5)/7,0);c.scale(.142+.86*Math.abs(sx),1);
        dot(0,0,149,i===7?'#ff9d13':i%2?'#d5710b':'#ed8f14');
        c.restore();
      }
      c.translate(edge*.5,0);c.scale(.142+.86*Math.abs(sx),1);
      dot(0,0,138,grad([0,-139],[0,139],'#fff692','#ffca0d'));dot(0,0,116,'#ffa90c');dot(0,6,109,yellow);
      star(0,3,99,'#fa8d16',0,5);star(0,-8,93,'#fff3a2',0,5);
    });
  }
  return {ready,drawCourse,actor,scenery,lineOfMoney,coin,renderer,cam,scene};
})();
