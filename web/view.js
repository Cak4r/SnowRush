/* Game renderer shared by the local web app and Android. */
const SnowView=((A,R,P,C,L,F)=>{
  "use strict";
  const {T,V,PI,Batch,group,white,gold}=A;
  const {center,height,heading,pitch,surface,hash,damp,mix,clamp}=R;
  class Trackside{
    constructor(parent){
      this.g=group(parent,'Encounter pool');this.active=new Map();this.idle={};
      const coin=P.make('coin');
      this.coins=new T.InstancedMesh(coin.geometry,coin.material,160);this.coins.frustumCulled=false;
      this.coins.instanceMatrix.setUsage(T.DynamicDrawUsage);this.g.add(this.coins);
      this.transform=new T.Object3D();
    }
    clear(){for(const id of this.active.keys())this.free(id)}
    free(id){
      const r=this.active.get(id);
      r.g.visible=false;(this.idle[r.code]||=[]).push(r);this.active.delete(id);
    }
    spawn(o){
      const code=o.k+(o.k==='ride'?o.arg:o.k==='rock'?o.id%4:0);
      let r=this.idle[code]?.pop();
      if(!r){
        const g=group(this.g,code),body=o.k==='ride'?Batch.build(true,()=>C.make(o.arg)):P.make(o.k,o.id);
        let shade=L.shadow(o.w*(o.k==='coin'?.42:1.16),o.k==='gate'?.76:o.k==='ride'?1.889:o.k==='coin'?.37:1.109,.393);
        g.add(body,shade);
        if(o.k==='ride'){
          let b=new Batch();
          for(let s of [-1,1]){
            b.box(s*.235,0,0,.661,.208,.209,'#fff5b3',0,0,s*.542,.059);
            b.box(s*.235,-.195,0,.672,.175,.206,gold,0,0,s*.542,.06);
          }
          const marker=b.bake(g,'Ride beacon',0,3.14,0);g.beacon=marker;
          const ring=new Batch();ring.ring(0,.194,0,1.714,.063,'#fff469',PI/2,0,0,32);ring.ring(0,.151,0,1.824,.044,'#00dab9',PI/2,0,0,32);
          ring.bake(g,'Rescue ring');
        }
        r={g,body,shade,code};
      }
      r.g.visible=true;r.o=o;this.active.set(o.id,r);
      const s=o.s;r.g.position.set(center(s)+o.x,surface(s,o.x)+.018,-s);
      r.g.rotation.set(pitch(s),-Math.atan(heading(s)),.019*Math.sin(s*.034),'YXZ');
      if(o.k==='ride'){r.body.rotation.y=PI-.41;r.body.scale.setScalar(o.arg===3?.82:1.17)}
      if(o.k==='tree')r.body.rotation.y=hash(o.id)*PI;
      return r;
    }
    sync(sim,t,first,low,rear=false){
      const far=sim.s+(low?116:165);
      // Cull scenery on the camera side once the skier has passed. A tree or the
      // solid top of a gate must never sit between the lens and the player.
      const visible=o=>{
        const along=(o.s-sim.s)*(rear?-1:1);
        const tall=o.k==='tree'||o.k==='ride'||o.k==='gate';
        const margin=tall?1.05:first?.45:4;
        return along>=-margin&&o.s>=sim.s-18&&o.s<=far&&(!o.used||o.k==='ramp'||o.k==='gate');
      };
      for(const [id,r] of this.active){
        if(!visible(r.o))this.free(id);
      }
      let index=0;
      for(const o of sim.objects){
        if(!visible(o))continue;
        if(o.k==='coin'){
          if((o.s-sim.s)*(rear?-1:1)<-1.1)continue;
          const obj=this.transform;
          obj.position.set(center(o.s)+o.x,surface(o.s,o.x)+1.052+o.alt+.098*Math.sin(o.id*.723+t*3.6),-o.s);
          obj.rotation.set(.046,t*2.63+o.id*.163,.079);
          obj.updateMatrix();this.coins.setMatrixAt(index++,obj.matrix);continue;
        }
        const {g,body}=this.active.get(o.id)||this.spawn(o);
        if(o.k==='ride'){
          C.animate(body,t,0,0,true);body.position.y=.125+.056*Math.sin(t*4.772);
          g.beacon.position.y=[0,2.58,3.596,2.461,2.62,3.136][o.arg]+.143*Math.cos(5.226*t);
          g.beacon.rotation.y=.26*Math.sin(t*3.45);
        }
      }
      this.coins.count=index;this.coins.visible=index>0;this.coins.instanceMatrix.needsUpdate=true;
    }
  }
  class Rider{
    constructor(parent,cam){
      this.root=group(parent,'Rider');
      this.shadow=L.shadow(.96,1.74,.624);parent.add(this.shadow);
      this.rig=group(this.root,'Balance');
      this.cavalry=[null,...[1,2,3,4,5].map(C.make)];
      this.cavalry.slice(1).forEach(m=>this.rig.add(m));
      this.skins=[0,1,2].map(i=>[A.skier(i),A.skier(i,true)]);
      for(const p of this.skins)for(const g of p)this.rig.add(g);
      this.cam=cam;this.kits=new Map();this.kit(0);
    }
    kit(skin){
      if(this.hands){this.hands.visible=this.tips.visible=false}
      if(!this.kits.has(skin)){
        const hands=C.pov(skin),tips=group(this.cam,'Ski tips'),b=new Batch();
        this.cam.add(hands);
        const colors=skin>=3?Guests.data[skin-3].slice(4,6):[['#ff463d',gold],['#169d9b','#ff9f25'],['#8962f4','#1ed9bc']][skin];
        for(let i of [-1,1])A.ski(b,.267*i,colors[0],colors[1],-.4);b.bake(tips);
        this.kits.set(skin,{hands,tips});hands.visible=tips.visible=false;
      }
      this.kitID=skin;Object.assign(this,this.kits.get(skin));
    }
    update(sim,t,first,skin,aspect,fx,px,dt){
      const {root,rig,shadow}=this;
      const x=center(sim.s)+sim.x,y=surface(sim.s,sim.x),z=-sim.s;
      const id=sim.mount,lift=R.rides[id].lift,angle=sim.angle;
      const ramp=sim.objects.find(o=>o.k==='ramp'&&o.s>sim.s&&o.s<sim.s+5.8&&Math.abs(o.x-sim.x)<2.43);
      const pop=ramp&&sim.onGround?clamp(1-(ramp.s-sim.s)/5.8,0,1):0;
      const Y=y+sim.h+pop*1.25;
      shadow.position.set(x,y+.022,z);shadow.scale.setScalar((id?1.43:1)/(1+sim.h*.126));
      shadow.rotation.set(pitch(sim.s),-heading(sim.s)-sim.lean*.34,.013*Math.sin(sim.s*.034),'YXZ');
      const pivot=1+lift*.51;
      root.position.set(x,Y+pivot,z);
      const crash=sim.crash>0?(1.15-sim.crash)/1.15:0;
      root.rotation.set(pitch(sim.s)*(sim.onGround?1:.4)+angle+Math.sin(sim.air*5)*.136+(pop?.213:0)-crash*PI*2,
        -Math.atan(heading(sim.s))-.473*sim.lean,sim.lean*-.165+crash*4*PI,'YXZ');
      rig.position.y=-pivot;
      root.visible=true;
      for(let k=1;k<this.cavalry.length;k++){
        const m=this.cavalry[k];m.visible=k===id;
        if(!m.visible)continue;
        C.animate(m,t,clamp(sim.h,0,1),sim.lean);
        m.position.y=k===3?.257+.10*Math.sin(t*5.4):k===5?.056*Math.sin(t*6.51):0;
        m.rotation.z=.076*sim.lean;m.rotation.y=0;
        if(first){root.rotation.x=pitch(sim.s);root.rotation.z*=.3}
      }
      if(!this.skins[skin]){
        this.skins[skin]=[Guests.skier(skin),Guests.skier(skin,true)];
        this.skins[skin].forEach(m=>rig.add(m));
      }
      for(let k=0;k<this.skins.length;k++)if(this.skins[k])for(let l=0;l<2;l++){
        const m=this.skins[k][l];m.visible=!first&&k===skin&&l===(id?1:0);
        if(!m.visible)continue;
        m.position.y=lift+(id===3?.19:0);m.position.z=[0,.13,.469,.126,.279,.258][id];
        m.scale.setScalar(id?.84:1);
        Guests.move(m,t,sim.lean,clamp(sim.h*.68,0,1),false,sim.boost>0);
      }
      if(first&&this.kitID!==skin)this.kit(skin);
      this.hands.visible=first;this.tips.visible=first&&!id;
      this.hands.rotation.z=sim.lean*-.047+.012*Math.sin(t*5);
      const k=clamp(aspect*.813,.524,1);
      this.hands.scale.set(k,1,1);
      this.hands.position.set(0,-.117+.018*Math.cos(t*5),-.317+Math.abs(sim.lean)*.034);
      this.tips.position.set(0,-1.147,.034);
      this.tips.rotation.set(.042+Math.sin(sim.air*3)*.105,sim.lean*-.268,-sim.lean*.056);
      fx.draw(sim,dt,px,x,Y,z);
      return {x,y,z,Y,pop};
    }
  }
  class Stage{
    constructor(canvas,quality){
      const isPhone=matchMedia('(pointer: coarse)').matches;
      const compact=innerWidth<=720&&innerWidth<innerHeight;
      const low=quality==='low'||quality==='auto'&&(isPhone||compact);
      this.canvas=canvas;this.sample=new Uint8Array(4);
      this.renderer=new T.WebGLRenderer({canvas,antialias:!low,alpha:false,powerPreference:low?'low-power':'default',stencil:false});
      this.phone=isPhone;this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(58,1,.08,490);
      this.cam.rotation.order='YXZ';this.scene.add(this.cam);
      this.sky=Batch.build(true,()=>L.buildSky(this.scene));
      this.home=Batch.build(quality==='low',()=>new Cover.Diorama(this.scene));
      this.run=group(this.scene,'Downhill');this.run.visible=false;
      this.snow=new F.Snowfall(this.cam);
      this.quality=quality;this.autoScale=1;this.resize();this.clock=0;this.soft=false;
      this.resetCamera();this.motion=true;
    }
    resize(){
      const w=innerWidth,h=innerHeight;
      if(w<1||h<1)return;
      this.aspect=w/h;
      const compact=w<=720&&w<h;
      this.low=this.quality==='low'||this.quality==='auto'&&(this.autoScale<.86||this.phone||compact);
      const max=this.quality==='high'?2400000:this.quality==='low'?471000:this.phone||compact?955000:1640000;
      const ratio=Math.min(devicePixelRatio,this.phone?2:1.68,Math.sqrt(max/(w*h)))*(this.quality==='auto'?this.autoScale:1);
      const width=Math.max(1,Math.round(w*ratio));
      this.px=Math.max(1,Math.round(h*ratio));
      // Keep CSS dimensions independent. One allocation even when DPR and layout change together.
      if(this.canvas.width!==width||this.canvas.height!==this.px)this.renderer.setSize(width,this.px,false);
      this.cam.aspect=this.aspect;this.cam.updateProjectionMatrix();
    }
    lost(){
      const gl=this.renderer.getContext();
      return gl.isContextLost()||gl.drawingBufferWidth===0||gl.drawingBufferHeight===0;
    }
    healthy(){
      // Called in the same task as render, before the browser discards the back buffer.
      const gl=this.renderer.getContext();
      if(this.lost())return false;
      const status=gl.getError();
      if(status===gl.OUT_OF_MEMORY||status===gl.INVALID_FRAMEBUFFER_OPERATION||status===gl.CONTEXT_LOST_WEBGL)return false;
      for(const [x,y] of [[.28,.85],[.83,.68],[.5,.48],[.19,.42]]){
        const p=this.sample;p.fill(0);
        gl.readPixels(Math.floor(gl.drawingBufferWidth*x),Math.floor(gl.drawingBufferHeight*y),1,1,gl.RGBA,gl.UNSIGNED_BYTE,p);
        if(p[3]>0&&Math.max(p[0],p[1],p[2])>3&&Math.min(p[0],p[1],p[2])<252)return true;
      }
      return false;
    }
    dispose(){
      const resources=new Set();
      this.scene.traverse(o=>{
        if(o.isInstancedMesh)resources.add(o);
        if(o.geometry)resources.add(o.geometry);
        if(o.material){
          resources.add(o.material);
          const map=o.material.uniforms?.tex?.value;
          if(map?.isTexture)resources.add(map);
        }
      });
      for(const item of resources)item.dispose();
      this.renderer.dispose();
      if(!this.lost())this.renderer.forceContextLoss();
    }
    resetCamera(){
      this.cx=NaN;this.cy=NaN;this.roll=0;this.shake=0;this.boom=0;this.fpv=false;this.fov=62;
    }
    start(){
      if(!this.track){
        this.track=new L.Slopes(this.run);this.props=Batch.build(true,()=>new Trackside(this.run));
        this.rider=Batch.build(this.low||this.soft,()=>new Rider(this.run,this.cam));this.fx=new F.FX(this.run);this.storm=new F.Storm(this.run);
        this.trails=new F.Trails(this.run);
      }
      this.props.clear();this.fx.clear();this.trails.reset();this.resetCamera();
      this.track.sync(0,0,this.low);
    }
    effects(sim,k,p){
      if(!this.fx)return;
      const a=center(sim.s)+sim.x,b=surface(sim.s,sim.x)+sim.h,c=-sim.s;
      if(k==='coin')this.fx.burst(center(p.s)+p.x,b+1,-p.s,7,[gold,white,'#ffbe21'],.68);
      if(k==='smash')this.fx.burst(center(p.s)+p.x,surface(p.s,p.x),-p.s,37,[white,'#9edbf8','#558fc3'],1.66);
      if(['land','flip','crash','guard','end'].includes(k))this.fx.burst(a,b,c,k==='land'?20:65,[white,'#eafaff','#acd9ff'],k==='land'?.77:1.8);
      if(['ride','gate','skill','flip'].includes(k))this.fx.burst(a,b+.4,c,32,[gold,white,'#0bf8df'],1.15);
      if(k==='guard'||k==='crash')this.shake=k==='guard'?.097:.215;
    }
    menu(t,skin,focus,ptr,turn){
      this.run.visible=false;
      if(this.rider)this.rider.hands.visible=this.rider.tips.visible=false;
      this.home.show(this.cam,t,this.aspect,skin,focus,ptr,turn);
      L.atmosphere(0,t,true);
      this.sky.position.copy(this.cam.position);this.sky.rotation.y=.015*Math.cos(t*.14);
      this.sky.children[1].scale.y=1;
      this.snow.draw(t,this.cam,false,0,0,this.px);
      this.renderer.render(this.scene,this.cam);
    }
    play(sim,t,dt,skin,first,deathT){
      const cam=this.cam;
      this.home.hide();this.run.visible=true;
      const rear=this.lookBack||sim.death;
      this.track.sync(sim.s,t,this.low,rear);this.props.sync(sim,t,first&&!rear,this.low,rear);
      this.storm.draw(sim,t,deathT,rear);
      const fp=first&&!rear,portrait=this.aspect<.84;
      const {x,y,z,Y,pop}=this.rider.update(sim,t,fp,skin,this.aspect,this.fx,this.px,dt);
      this.trails.tick(sim);
      const bang=this.motion?this.shake:0;this.shake*=Math.exp(-dt*7.1);
      const steer=sim.lean;
      const headingNow=heading(sim.s+4);
      const dy=(height(sim.s+22)-height(sim.s))/22;
      const fovWanted=(fp?(portrait?85:76):portrait?75:60)+(this.motion&&sim.boost>0?6.2:0);
      const reset=Number.isNaN(this.cx)||fp!==this.fpv||this.wasRear!==rear;
      this.wasRear=rear;
      this.fpv=fp;this.fov=reset?fovWanted:damp(this.fov,fovWanted,4.49,dt);
      cam.fov=this.fov;cam.near=.05;cam.far=500;cam.updateProjectionMatrix();
      if(rear){
        const lift=R.rides[sim.mount].lift,back=portrait?5.88:5.13;
        const rise=Math.min(deathT,1);
        cam.position.set(x+headingNow*back+1.13,y+2.62+lift*.583+sim.h*.706+rise*1.9,z-back-rise*4.02);
        cam.lookAt(x,y+1.59+lift*.546+sim.h*.72+rise*1.66,z);
        cam.rotation.z=this.motion?-steer*.046:0;
      }else if(fp){
        const lift=R.rides[sim.mount].lift;
        const goalY=Y+1.735+lift*.967;
        this.cy=reset?goalY:damp(this.cy,goalY,29,dt);
        this.cx=x;
        cam.position.set(x+headingNow*.168,this.cy+bang*Math.cos(t*68),z+(sim.mount?.562:.061));
        cam.rotation.x=dy-.161+clamp(sim.vy*.008,-.088,.081)+(this.motion?Math.sin(sim.angle)*.094:0);
        cam.rotation.y=-Math.atan(headingNow)-steer*.062;
        cam.rotation.z=this.motion?steer*-.055+.021*Math.sin(t*3.22)*Math.abs(steer):0;
      }else{
        const lift=R.rides[sim.mount].lift;
        const back=(portrait?7.92:6.28)+lift*.639+(sim.boost>0?.25:0);
        const cx=x-headingNow*back-steer*.347;
        const cy=y+(portrait?4.93:4.19)+lift*.715+sim.h*.622+pop*.58+pitch(sim.s)*-1.46;
        this.cx=reset?cx:damp(this.cx,cx,9.34,dt);
        this.cy=reset?cy:damp(this.cy,cy,12.16,dt);
        cam.position.set(this.cx+Math.sin(t*167)*bang,this.cy+Math.sin(96*t)*bang,z+back);
        const pitchCam=-.26+dy*.46-(sim.h*.014);
        cam.rotation.x=pitchCam;
        cam.rotation.y=-Math.atan(headingNow)-.034*steer;
        cam.rotation.z=this.motion?steer*-.041:0;
      }
      L.atmosphere(sim.s,t);
      if(this.low)L.env.haze.value=.0107;
      this.sky.position.copy(cam.position);this.sky.rotation.y=Math.sin(sim.s*.00221)*.19;
      this.sky.children[1].scale.y=.57;
      this.snow.draw(t,cam,true,sim.s,clamp(1-sim.gap/24,0,1),this.px);
      this.renderer.render(this.scene,cam);
    }
  }
  return Stage;
})(Forms,Rush,Props,Crew,Alps,Powder);
