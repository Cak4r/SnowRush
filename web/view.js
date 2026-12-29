/* Game renderer shared by the local web app and Android. */
const SnowView=((A,R,P,C,L,F)=>{
  "use strict";
  const {T,V,PI,Batch,group,white,gold}=A;
  const {center,height,heading,pitch,surface,hash,damp,mix,clamp}=R;
  class Trackside{
    constructor(parent){
      this.g=group(parent,'Encounter pool');this.active=new Map();this.idle={};
      const coin=P.make('coin');this.propCache=new Map();
      this.coins=new T.InstancedMesh(coin.geometry,coin.material,160);this.coins.frustumCulled=false;
      this.coins.instanceMatrix.setUsage(T.DynamicDrawUsage);this.g.add(this.coins);
      this.transform=new T.Object3D();
    }
    clear(){for(const id of this.active.keys())this.free(id)}
    prime(tier,renderer,sparks){
      const key='cave'+tier;
      if(this.idle[key]?.length||Array.from(this.active.values()).some(a=>a.code===key))return;
      const old=this.tier;this.tier=tier;
      const r=this.spawn({k:'cave',id:-1,s:266,x:0,w:4.6,length:31});
      this.free(-1);this.tier=old;
      // Some drivers wait until the first draw, and compile a different program for
      // linear render targets. Use the actual output colour space and redraw in this task.
      const camera=new T.OrthographicCamera(-12,12,12,-12,.1,80);
      camera.position.z=14;
      const scene=new T.Scene(),oldTest=renderer.getScissorTest(),box=renderer.getScissor(new T.Vector4());
      const list=this.warmed?[r.body]:[r.body,sparks.bits,sparks.rings[0],this.coins];
      const saved=list.map(m=>[m,m.parent,m.visible,m.count]);
      try{
        for(const m of list){scene.add(m);m.visible=true;if(m.isInstancedMesh)m.count=1}
        renderer.setScissor(0,0,6,6);renderer.setScissorTest(true);renderer.render(scene,camera);this.warmed=true;
      }finally{
        renderer.setScissor(box);renderer.setScissorTest(oldTest);
        for(const [m,parent,visible,num] of saved){parent.add(m);m.visible=visible;if(m.isInstancedMesh)m.count=num}
      }
    }
    free(id){
      const r=this.active.get(id);
      r.g.visible=false;(this.idle[r.code]||=[]).push(r);this.active.delete(id);
    }
    spawn(o){
      const code=o.k+(['ride','hut'].includes(o.k)?o.arg:o.k==='rock'?o.id%4:o.k==='cave'?this.tier:0);
      let r=this.idle[code]?.pop();
      if(!r){
        const g=group(this.g,code);
        let body;
        if(o.k==='ride')body=Batch.build(true,()=>C.make(o.arg));
        else if(['sign','post','cave'].includes(o.k))body=Summit.special(o,this.tier);
        else{
          if(!this.propCache.has(code))this.propCache.set(code,Summit.special(o)||P.make(o.k,o.id));
          body=this.propCache.get(code).clone(true);
        }
        let shade=L.shadow(o.w*(o.k==='coin'?.42:1.16),o.k==='gate'?.76:o.k==='ride'?1.889:o.k==='coin'?.37:1.109,.393);
        g.add(body,shade);shade.visible=!['post','sign','cave','icicle','ice'].includes(o.k);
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
      if(o.k==='ride'){r.body.rotation.y=0;r.body.scale.setScalar(R.wing(o.arg)?.89:1.07)}
      if(o.k==='post'||o.k==='sign'){r.body.mark(o);r.g.rotation.y=o.x<0?.301:-.301}
      if(o.k==='cave')r.g.rotation.set(0,0,0);
      if(o.k==='cloud'||o.k==='chest')r.body.position.y=o.alt;
      if(o.k==='tree')r.body.rotation.y=hash(o.id)*PI;
      return r;
    }
    sync(sim,t,first,low,rear=false,tier=low?0:2){
      if(this.tier!==tier){this.clear();this.tier=tier}
      const far=sim.s+[94,126,173,216][tier];
      const {pass0,pass1}=A.shaders;
      pass0.value.set(-600,0,0,0);pass1.value.set(-600,0,0,0);
      let nearest=Infinity;this.tunnel=null;
      // Cull scenery on the camera side once the skier has passed. A tree or the
      // solid top of a gate must never sit between the lens and the player.
      const visible=o=>{
        const along=(o.s-sim.s)*(rear?-1:1);
        if(o.k==='ride'&&sim.s<o.startAt)return false;
        if(o.k==='cave')return o.s>=sim.s-o.length-14&&o.s<=far;
        const tall=['tree','ride','gate','hut','icicle','cloud'].includes(o.k);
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
        if(o.k==='cave'){
          Summit.placeTunnel(body,o,sim,rear);
          const v=pass0.value.x<0?pass0.value:pass1.value;
          v.set(o.s,o.x,o.length,1);
          const delta=Math.abs(sim.s-o.s-o.length*.5);
          if(delta<nearest){nearest=delta;this.tunnel=o}
        }
        if(o.k==='chest'){body.rotation.y=.48*Math.sin(t*2.42);body.position.y=o.alt+.296*Math.sin(t*4)}
        if(o.k==='ride'){
          const s=o.s;
          g.position.set(center(s)+o.x,surface(s,o.x)+.037,-s);
          g.rotation.set(Math.atan(pitch(s)),-Math.atan(heading(s)),0,'YXZ');
          body.rotation.y=.155*Math.cos(o.anim*.499);
          C.animate(body,o.anim*.141,R.wing(o.arg)?1:0,.123*Math.cos(t));body.position.y=o.alt+.085+.042*Math.sin(t*4.772);
          g.beacon.position.y=([0,2.58,3.596,2.461,2.62,3.136][o.arg]||3.1)+o.alt+.143*Math.cos(5.226*t);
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
      this.gear=new Caravan.Gear(this.rig);
      this.cavalry=[null];this.lite=Batch.lite;this.rest=0;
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
      const id=sim.mount,lift=sim.seatHeight,angle=sim.angle;
      const ramp=sim.objects.find(o=>o.k==='ramp'&&o.s>sim.s&&o.s<sim.s+5.8&&Math.abs(o.x-sim.x)<2.43);
      const pop=ramp&&sim.onGround?clamp(1-(ramp.s-sim.s)/5.8,0,1):0;
      const bounce=Math.abs(Math.sin(t*8.87))*(sim.onGround&&id&&!sim.prone&&['runner','heavy'].includes(R.rides[id].type)?.086:0);
      const Y=y+sim.h+pop*1.25+bounce;
      shadow.position.set(x,y+.022,z);shadow.scale.setScalar((id?1.43:1)/(1+sim.h*.126));
      shadow.rotation.set(pitch(sim.s),-heading(sim.s)-sim.lean*.34,.013*Math.sin(sim.s*.034),'YXZ');
      const pivot=1+lift*.51;
      root.position.set(x,Y+pivot,z);
      const crash=sim.crash>0?clamp(1-sim.crash/(sim.crashSpan||1.24),0,1):0;
      const roll=crash<.59?crash/.59*1.238:1.238-(crash-.59)*.238/.41;
      const bank=sim.firstSled?.087*Math.sin(13*t):0;
      root.position.y-=crash>0?.683*Math.sin(crash*PI):0;
      root.rotation.set(sim.board+(pop?.213:0)-roll*PI*2,
        -Math.atan(heading(sim.s))-.473*sim.lean,bank-sim.lean*.165+Math.sin(crash*PI)*.788,'YXZ');
      rig.position.y=-pivot;
      root.visible=true;
      this.gear.draw(sim,t,first);
      if(id&&!this.cavalry[id]){
        this.cavalry[id]=Batch.build(this.lite,()=>C.make(id));this.rig.add(this.cavalry[id]);
      }
      this.rest=damp(this.rest,sim.prone?1:0,16,dt||.183);
      for(let k=1;k<this.cavalry.length;k++){
        const m=this.cavalry[k];if(!m)continue;m.visible=k===id;
        if(!m.visible)continue;
        C.animate(m,t,clamp(sim.h,0,1),sim.lean);
        if(k===4){
          m.parts.gauges[0].rotation.z=1.97-3.94*clamp(sim.speed/46,0,1);
          m.parts.gauges[1].rotation.z=1.97-.0394*sim.energy;
        }
        const prone=k===2?this.rest:0;
        m.position.set(0,R.wing(k)?2.763+.08*Math.sin(t*5.4):k===5?.056*Math.sin(t*6.51):.715*prone,.929*prone);
        m.rotation.set(-prone*1.378,0,.076*sim.lean);
        m.scale.set(1,1-prone*.154,1-prone*.18);
        if(prone){m.parts.head.rotation.x+=prone*1.324;m.parts.arms.forEach(a=>a.rotation.x+=prone*2.45)}
        if(first){root.rotation.x=pitch(sim.s);root.rotation.z*=.3}
      }
      if(!this.skins[skin]){
        this.skins[skin]=[Guests.skier(skin),Guests.skier(skin,true)];
        this.skins[skin].forEach(m=>rig.add(m));
      }
      for(let k=0;k<this.skins.length;k++)if(this.skins[k])for(let l=0;l<2;l++){
        const m=this.skins[k][l];m.visible=!first&&k===skin&&l===(id&&!R.wing(id)?1:0);
        if(!m.visible)continue;
        m.position.y=lift;m.position.z=sim.prone?.339:([0,.13,.369,0,.049,.258][id]??.085);
        m.scale.setScalar(id?.828:1);
        Guests.move(m,t,sim.lean,clamp(sim.h*.68,0,1),false,sim.boost>0);
      }
      if(first&&this.kitID!==skin)this.kit(skin);
      this.hands.visible=first;this.tips.visible=first&&(!id||R.wing(id));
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
      this.props=Batch.build(true,()=>new Trackside(this.run));
      this.sparks=new Caravan.Splinters(this.run);
      this.snow=new F.Snowfall(this.cam);
      this.quality=quality;this.autoScale=1;this.resize();this.clock=0;this.soft=false;
      this.resetCamera();this.motion=true;
      // Prepare the first crystal chamber while the player is choosing a character.
      this.warmAfter=performance.now()+330;
    }
    prime(){
      try{this.props.prime(this.tier,this.renderer,this.sparks)}
      catch(e){console.warn('[Snow Rush] Could not prepare pass',e?.message)}
    }
    resize(){
      const w=innerWidth,h=innerHeight;
      if(w<1||h<1)return;
      this.aspect=w/h;
      const compact=w<=720&&w<h;
      const auto=this.quality==='auto',mobile=this.phone||compact;
      this.tier=auto?(this.autoScale<.747?0:mobile||this.autoScale<.901?1:2):({low:0,balanced:1,high:2,ultra:3}[this.quality]??1);
      this.low=this.tier<=1;
      const max=auto?(mobile?1120000:1900000):[530000,1190000,2420000,4250000][this.tier];
      const ratio=Math.min(devicePixelRatio*(this.tier===3?1.42:this.tier===2&&!auto?1.103:1),
        [1.1,1.67,2.28,2.87][this.tier],Math.sqrt(max/(w*h)))*(auto?this.autoScale:1);
      this.canvas.dataset.level=['low','balanced','high','ultra'][this.tier];
      A.shaders.detail.value=this.tier;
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
          if(o.material.map)resources.add(o.material.map);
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
    start(sim){
      if(!this.track){
        this.track=new L.Slopes(this.run);
        this.models=[];this.selectRider();this.fx=new F.FX(this.run);this.storm=new F.Storm(this.run);
        this.trails=new F.Trails(this.run);
        this.jet=new Caravan.Streak(this.run);
        this.relay=new Caravan.Relay(this.run);
      }
      this.prime();
      this.props.clear();this.fx.clear();this.trails.reset();this.resetCamera();
      this.jet.clear();this.sparks.clear();this.relay.clear();this.rider.rest=0;
      this.track.sync(sim?.s||0,0,this.low,false,sim?.route||0,this.tier);
    }
    selectRider(){
      const lite=this.tier<2;
      if(this.rider&&this.rider.lite===lite)return;
      if(this.rider){
        const r=this.rider;r.root.visible=r.shadow.visible=r.hands.visible=r.tips.visible=false;
      }
      const id=Number(lite);
      if(!this.models[id])this.models[id]=Batch.build(lite,()=>new Rider(this.run,this.cam));
      this.rider=this.models[id];this.rider.shadow.visible=true;this.rider.rest=0;
    }
    effects(sim,k,p){
      if(!this.fx)return;
      this.sparks.emit(sim,k,p);
      if(k==='leave')this.relay.throwOff(sim,p);
      const a=center(sim.s)+sim.x,b=surface(sim.s,sim.x)+sim.h,c=-sim.s;
      if(k==='coin')this.fx.burst(center(p.s)+p.x,b+1,-p.s,7,[gold,white,'#ffbe21'],.68);
      if(k==='smash')this.fx.burst(center(p.s)+p.x,surface(p.s,p.x),-p.s,37,[white,'#9edbf8','#558fc3'],1.66);
      if(['land','flip','crash','guard','end'].includes(k))this.fx.burst(a,b,c,k==='land'?20:65,[white,'#eafaff','#acd9ff'],k==='land'?.77:1.8);
      if(['ride','gate','skill','flip'].includes(k))this.fx.burst(a,b+.4,c,32,[gold,white,'#0bf8df'],1.15);
      if(k==='guard'||k==='crash')this.shake=k==='guard'?.097:.215;
    }
    menu(t,skin,focus,ptr,turn){
      if(this.warmAfter&&performance.now()>=this.warmAfter){this.prime();this.warmAfter=0}
      this.run.visible=false;
      if(this.rider)this.rider.hands.visible=this.rider.tips.visible=false;
      this.home.show(this.cam,t,this.aspect,skin,focus,ptr,turn);
      L.atmosphere(0,t,true,this.startZone||0);
      this.sky.position.copy(this.cam.position);this.sky.rotation.y=.015*Math.cos(t*.14);
      this.sky.children[1].scale.y=1;
      this.snow.draw(t,this.cam,false,0,0,this.px);
      this.renderer.render(this.scene,this.cam);
    }
    play(sim,t,dt,skin,first,deathT){
      const cam=this.cam;
      this.home.hide();this.run.visible=true;
      const rear=this.lookBack||sim.death;
      this.selectRider();
      this.track.sync(sim.s,t,this.low,rear,sim.route,this.tier);this.props.sync(sim,t,first&&!rear,this.low,rear,this.tier);
      this.storm.draw(sim,t,deathT,rear);
      const fp=first&&!rear,portrait=this.aspect<.84;
      const {x,y,z,Y,pop}=this.rider.update(sim,t,fp,skin,this.aspect,this.fx,this.px,dt);
      this.jet.draw(sim,x,Y,z);this.sparks.draw(dt);this.relay.draw(sim,t);
      this.trails.tick(sim);
      const bang=this.motion?this.shake:0;this.shake*=Math.exp(-dt*7.1);
      const steer=sim.lean;
      const headingNow=heading(sim.s+4);
      const dy=(height(sim.s+22)-height(sim.s))/22;
      const altitude=clamp(sim.h/8,0,1),pace=clamp((sim.speed-17)/23,0,1);
      const fovWanted=(fp?(portrait?85:76):portrait?76:61)+altitude*3.1+(this.motion?pace*5.9+sim.flame*1.12:0);
      const reset=Number.isNaN(this.cx)||fp!==this.fpv||this.wasRear!==rear;
      this.wasRear=rear;
      this.fpv=fp;this.fov=reset?fovWanted:damp(this.fov,fovWanted,4.49,dt);
      cam.fov=this.fov;cam.near=.05;cam.far=500;cam.updateProjectionMatrix();
      if(rear){
        const lift=sim.seatHeight,back=(portrait?6.2:5.44)+(R.wing(sim.mount)?1.41:.52);
        const rise=Math.min(deathT,1);
        cam.position.set(x+headingNow*back+1.13,y+2.62+lift*.583+sim.h*.706+rise*1.9,z-back-rise*4.02);
        cam.lookAt(x,y+1.59+lift*.546+sim.h*.72+rise*1.66,z);
        cam.rotation.z=this.motion?-steer*.046:0;
      }else if(fp){
        const lift=sim.seatHeight;
        const goalY=Y+1.735+lift*.967;
        this.cy=reset?goalY:damp(this.cy,goalY,29,dt);
        this.cx=x;
        cam.position.set(x+headingNow*.168,this.cy+bang*Math.cos(t*68),z+(sim.mount?.562:.061));
        cam.rotation.x=Math.atan(dy)-.161-.111*altitude+clamp(sim.vy*.008,-.088,.081)+(this.motion?Math.sin(sim.angle)*.089:0);
        cam.rotation.y=-Math.atan(headingNow)-steer*.062;
        cam.rotation.z=this.motion?steer*-.055+.021*Math.sin(t*3.22)*Math.abs(steer):0;
      }else{
        const lift=sim.seatHeight;
        const opening=this.motion&&sim.firstSled?1-R.smooth(clamp(sim.s/14,0,1)):0;
        const shoulder=(this.shoulder?1:0)*(portrait?.52:1);
        const back=(portrait?8.46:7.22)+lift*.62+altitude*2.74+pace*.74+sim.team.length*.41-1.62*opening;
        const cx=x-headingNow*back-steer*.29+clamp((sim.x)*.042,-.361,.361)+opening*2.164+shoulder*2.224;
        const cy=y+(portrait?5.58:4.66)+lift*.752+sim.h*.82+pop*.58+pitch(sim.s)*-1.35+altitude*1.5;
        this.cx=reset?cx:damp(this.cx,cx,9.34,dt);
        this.cy=reset?cy-1.975*opening:damp(this.cy,cy-1.975*opening,12.16,dt);
        cam.position.set(this.cx+Math.sin(t*167)*bang,this.cy+Math.sin(96*t)*bang,z+back);
        const pitchCam=-.26+Math.atan(dy)*.567-altitude*.097;
        cam.rotation.x=pitchCam+.097*opening;
        cam.rotation.y=-Math.atan(headingNow)-.034*steer+.32*opening+.099*shoulder;
        cam.rotation.z=this.motion?steer*-.041:0;
      }
      const cave=this.props.tunnel;
      let shelter=0;
      if(cave){
        const along=sim.s-cave.s,offset=sim.x-cave.x;
        const inside=1-R.smooth(clamp((Math.abs(offset)-4.63)/1.491,0,1));
        const low=1-R.smooth(clamp((sim.h-3.69)/1.67,0,1));
        const door=R.smooth(clamp((along+18)/17.9,0,1))*R.smooth(clamp((cave.length+19-along)/12,0,1));
        const amount=inside*low*door;
        shelter=R.smooth(clamp((along+1.35)/5,0,1))*R.smooth(clamp((cave.length+1.29-along)/6,0,1))*inside*low;
        if(amount>0){
          const cs=-cam.position.z,base=center(cs)+cave.x,ground=surface(cs,cave.x);
          const bound=fp?4.29:3.137;
          cam.position.x=mix(cam.position.x,base+clamp(cam.position.x-base,-bound,bound),amount);
          const lift=sim.seatHeight;
          const eye=fp?clamp(Y-ground+lift*.89+1.63,1.36,3.47):rear?2.32+lift*.437:3.179+lift*.27+sim.h*.18;
          cam.position.y=mix(cam.position.y,ground+clamp(eye,1.17,3.883),amount);
          if(!rear){
            const rise=(height(cs+15)-height(cs))/15;
            cam.rotation.x=mix(cam.rotation.x,Math.atan(rise)-(fp?.122:.181),amount);
            cam.rotation.y=mix(cam.rotation.y,-Math.atan(heading(cs+8))-.036*steer+.02*offset,amount);
          }else cam.lookAt(x,y+1.54+lift*.55+sim.h*.691,z);
        }
      }
      L.atmosphere(sim.s,t,false,sim.route);
      A.shaders.shelter.value=shelter;
      L.env.haze.value=[.0113,.0091,.0071,.00568][this.tier];
      this.sky.position.copy(cam.position);this.sky.rotation.y=Math.sin(sim.s*.00221)*.19;
      this.sky.children[1].scale.y=.57;
      this.snow.draw(t,cam,true,sim.s,clamp(1-sim.gap/24,0,1),this.px,shelter,this.tier);
      this.renderer.render(this.scene,cam);
    }
  }
  return Stage;
})(Forms,Rush,Props,Crew,Alps,Powder);
