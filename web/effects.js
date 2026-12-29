/* Snow spray, sparks, wind, avalanche and two continuous carved tracks. */
const Powder=((A,R)=>{
  "use strict";
  const {T,V,Batch,group,white,red,gold,rgb}=A;
  const {clamp,random,center,surface,height}=R;
  function spriteMat(){
    return new T.ShaderMaterial({
      uniforms:{px:{value:600}},transparent:true,depthWrite:false,
      vertexShader:[
        'attribute float size;attribute vec4 rgba;varying vec4 tint;uniform float px;',
        'void main(){vec4 p=modelViewMatrix*vec4(position,1.);tint=rgba;',
        'gl_PointSize=clamp(size*px/max(.2,-p.z),.001,px*.053);gl_Position=projectionMatrix*p;}'
      ].join('\n'),
      fragmentShader:'varying vec4 tint;void main(){float a=1.-smoothstep(.31,.50,length(gl_PointCoord-.5));gl_FragColor=vec4(tint.rgb,tint.a*a);}'
    });
  }
  class Dots {
    constructor(g,n){
      this.n=n;this.xyz=new Float32Array(3*n);this.sizes=new Float32Array(n);this.colors=new Float32Array(n*4);
      const m=new T.BufferGeometry();
      for(let [name,data,size] of [['position',this.xyz,3],['size',this.sizes,1],['rgba',this.colors,4]])m.setAttribute(name,new T.BufferAttribute(data,size).setUsage(T.DynamicDrawUsage));
      this.points=new T.Points(m,spriteMat());this.points.renderOrder=6;this.points.frustumCulled=false;g.add(this.points);
    }
    dirty(){
      for(let a of Object.values(this.points.geometry.attributes))a.needsUpdate=true;
    }
  }
  class Snowfall extends Dots{
    constructor(cam){
      super(cam,224);const r=random(7155);
      this.motes=Array.from({length:this.n},()=>[r(),r(),r(),r(),r(),r()]);
    }
    draw(t,cam,play,speed,storm,px,shelter=0,tier=2){
      this.points.material.uniforms.px.value=px;
      const f=Math.tan(cam.fov*Math.PI/360),n=play?Math.floor(([62,94,126,154][tier]+storm*68)*(1-.934*shelter)):88;
      this.points.geometry.setDrawRange(0,n);
      for(let i=0;i<n;i++){
        const [a,b,c,d,e,g]=this.motes[i];
        const k=play?(c+1-(speed*.042)%1)%1:c,z=.59+11*k;
        const x=((a+1.1+.115*Math.sin(t*.63+e*6)+.031*t)%1-.5)*2.24;
        const y=1.08-2.16*((b+t*(.034+.034*e))%1);
        let scale=play?(1.19-.91*k):1;
        this.xyz.set([x*f*z*cam.aspect*scale,y*f*z*scale,-z],3*i);
        this.colors.set([1,1,1,(.34+.64*g)*(play?.88:.8)],i*4);
        this.sizes[i]=(play?.012:.008)*(.25+d)*Math.sqrt(z)*(1+storm*.5);
      }
      this.dirty();
    }
  }
  class FX extends Dots{
    constructor(g){
      super(g,530);this.pool=Array.from({length:this.n},()=>({life:0}));this.head=0;this.dust=0;
    }
    clear(){this.pool.forEach(p=>p.life=0)}
    add(x,y,z,dx,dy,dz,r,c,duration=.55,gravity=7.4){
      const p=this.pool[this.head];this.head=(this.head+1)%this.n;
      Object.assign(p,{x,y,z,dx,dy,dz,r,c:rgb(c),duration,life:duration,gravity});
    }
    burst(x,y,z,n,palette,amount=1){
      for(let i=0;i<n;i++){
        const r=Math.random;
        this.add(x,y+.21,z,(r()-.5)*11*amount,r()*6*amount,(r()-.5)*6,.041+r()*.204,palette[i%palette.length],.33+r()*.49,9.81);
      }
    }
    draw(game,dt,px,x,y,z){
      const r=Math.random,boost=game.boost>0;
      this.dust+=dt*(118+Math.abs(game.lean)*93+(boost?92:0));
      for(;this.dust>=1;this.dust--){
        if(game.death)continue;
        const sign=r()>.5?1:-1;
        const fire=game.power>0&&(game.mount===5||game.mount===4);
        if(game.onGround||boost){
          const c=boost?(r()<.43?'#fffad6':['#fafbff','#ffcd31','#ff6234','#19d8ff'][game.flame]):r()<.82?'#ffffff':'#caeeff';
          this.add(x+sign*(.21+r()*.144),y+.097+(game.mount?.13:0),z+r()*.535+.262,sign*r()*2.1-game.vx*.21,.662+r()*2.64,r()*1.51,.035+r()*(fire?.263:.137),c,.187+r()*(fire?.47:.31));
        }
      }
      let n=0;
      for(const p of this.pool){
        if(p.life<=0)continue;
        p.life-=dt;
        const k=Math.max(p.life/p.duration,0);
        p.x+=p.dx*dt;p.y+=p.dy*dt;p.z+=p.dz*dt;p.dy-=p.gravity*dt;
        this.xyz.set([p.x,p.y,p.z],3*n);this.sizes[n]=p.r*(.43+.57*k);
        this.colors.set([...p.c,Math.min(k*1.6,1)],4*n);n++;
      }
      this.points.material.uniforms.px.value=px;
      this.points.visible=n>0;this.points.geometry.setDrawRange(0,n);this.dirty();
    }
  }
  class Trails {
    constructor(g){
      this.last=-10;this.q=[];this.p=new Float32Array(96*12);
      const m=new T.BufferGeometry();
      const idx=[];for(let k=0;k<95;k++)for(let j=0;j<2;j++){
        const a=k*4+2*j;idx.push(a,a+1,a+4,a+1,a+4,a+5);
      }
      m.setIndex(idx);m.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));
      this.mesh=new T.Mesh(m,new T.MeshBasicMaterial({color:'#6496ce',transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-4,polygonOffsetFactor:-2}));
      g.add(this.mesh);this.mesh.frustumCulled=false;m.setDrawRange(0,0);
    }
    reset(){this.q.length=0;this.last=-10;this.mesh.visible=false;this.mesh.geometry.setDrawRange(0,0)}
    tick(sim){
      if(!sim.onGround){this.last=-10;return}
      if(sim.s-this.last<.31)return;
      if(this.last<0)this.reset();
      this.last=sim.s;let x=center(sim.s)+sim.x;
      const k=sim.mount?.46:.252,w=sim.mount?.14:.083;
      this.q.push([x,sim.s,k,w]);if(this.q.length>96)this.q.shift();
      let i=0;
      for(const [cx,s,a,b] of this.q){
        for(const dx of [-a-b,-a+b,a-b,a+b]){
          this.p[i++]=cx+dx;this.p[i++]=surface(s,cx+dx-center(s))+.045;this.p[i++]=-s;
        }
      }
      this.mesh.geometry.attributes.position.needsUpdate=true;
      this.mesh.visible=this.q.length>1;this.mesh.geometry.setDrawRange(0,Math.max(0,(this.q.length-1)*12));
    }
  }
  class Storm{
    constructor(g){
      this.cloud=group(g,'Avalanche');
      const r=random(5318);this.rolls=[];
      for(let i=0;i<4;i++){
        const b=new Batch();
        for(let j=0;j<29;j++){
          const x=(r()-.5)*49,w=1.5+r()*4.1,y=r()*6.1+.811;
          b.oval(x,y,r()*5.6+3.48-Math.abs(x)*.331,w,w*(.92+r()*.364),w*1.194,j%4?'#effaff':'#c1dbf2',0,0,0,10);
        }
        for(let j=0;j<91;j++){
          const x=(r()-.5)*42,sz=.047+r()*.44;
          b.oval(x,r()*12,2.16-Math.abs(x)*.28+5*r(),sz,sz*.84,sz*1.24,j%3?white:'#c0e4ff',0,0,0,6);
        }
        this.rolls.push(b.bake(this.cloud,'Powder cloud'));
      }
    }
    draw(sim,t,deathT,rear){
      this.cloud.visible=sim.mode==='chase'&&rear;
      if(!this.cloud.visible)return;
      const s=sim.s-sim.gap+Math.min(deathT*11,9.8)-4.34;
      this.cloud.position.set(center(s)+sim.x*.36,height(s)-1,-s);
      this.cloud.scale.set(1.17,1.13,1);
      this.rolls.forEach((m,i)=>{
        m.position.y=Math.sin(t*3+i*1.51)*1.26;
        m.position.x=Math.sin(t*2.2+i*2.54)*1.12;
        m.position.z=Math.cos(t*2+i*1.54)*.78;
        m.scale.y=.985+.108*Math.cos(t*3.67+i);
      });
    }
  }
  return {Snowfall,FX,Trails,Storm};
})(Forms,Rush);
