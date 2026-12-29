/* Distant alpine diorama, atmosphere, pistes, shadows and cable lines. */
const Alps=((A,R,P)=>{
  "use strict";
  const {T,V,PI,Batch,group,shaders,rgb,white,red,gold,navy}=A;
  const {random,hash,center,heading,height,pitch,surface,mix,clamp,smooth}=R;
  const {pine,cabin,flag,rock}=P;
  const v3=c=>new V(...rgb(c));
  const palettes=[
    ['#208ce1','#6bcdff','#fff4d6','#c3e4fa','#ffffff','#ffffff','#fffacf'],
    ['#5749ae','#f09aa1','#ffe196','#ffc9c9','#ffcfcb','#ffae7d','#fff27c'],
    ['#101949','#244393','#29d7c8','#577fae','#72a4de','#98b8ff','#dcfbff'],
    ['#3f6ab9','#ffadae','#ffeec2','#ebd8de','#ffd1c2','#ffa073','#fff7ac']
  ].map(p=>p.map(v3));
  const env={
    ...shaders,high:{value:new V()},mid:{value:new V()},low:{value:new V()},
    disc:{value:new V()},sunDir:{value:new V(.37,.301,-1).normalize()},
    night:{value:0},clock:{value:0},snowColor:{value:new V(1,1,1)}
  };
  function atmosphere(distance,time,menu=false){
    const i=Math.floor(distance/850)%4;
    const u=smooth(clamp((distance%850-695)/155,0,1));
    const vals=['high','mid','low','fogColor','tint','warm','disc'];
    vals.forEach((k,j)=>env[k].value.copy(palettes[i][j]).lerp(palettes[(i+1)%4][j],u));
    env.night.value=(i===2?1-u:i===1?u:0);
    env.clock.value=time;
    env.haze.value=menu?.019:.0076;
  }
  const skyShader=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:env,
    vertexShader:'varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:[
      'varying vec3 dir;uniform vec3 low,mid,high,disc,sunDir;uniform float clock,night;',
      'float rand(vec2 p){return fract(sin(dot(p,vec2(142.321,86.131)))*4563.217);}',
      'void main(){vec3 d=normalize(dir);float h=clamp(d.y+.03,0.,1.);',
      'vec3 c=mix(low,mid,smoothstep(-.10,.235,h));c=mix(c,high,smoothstep(.15,.61,h));',
      'float sun=distance(d,sunDir);c+=disc*(.26*exp(-sun*6.8)+.28*exp(-sun*19.));',
      'c=mix(c,disc,1.-smoothstep(.054,.057,sun));',
      'if(night>.001){vec2 p=d.xy*127.;float s=rand(floor(p));',
      'c+=night*step(.978,s)*smoothstep(.14,.02,length(fract(p)-.5))*s;',
      'float band=.136+.039*sin(d.x*6.7+clock*.4)+.048*sin(d.x*12.+clock*.6);',
      'float a=max(0.,d.y-band);c+=night*vec3(.064,.59,.37)*smoothstep(band-.036,band+.076,d.y)*exp(-a*5.)*(.86+.14*sin(d.x*118.+clock*3.));}',
      'gl_FragColor=vec4(c,1.);}'
    ].join('\n')
  });
  const distantMat=new T.ShaderMaterial({
    vertexColors:true,side:T.DoubleSide,uniforms:env,
    vertexShader:[
      'varying vec3 col;uniform vec3 fogColor,tint,warm;void main(){',
      'float fog=clamp(.12+(.06-position.y/200.)*.52,0.,.82);',
      'col=mix(color*tint,fogColor,fog);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
    ].join('\n'),
    fragmentShader:'varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}'
  });
  function peaks(b,r,px,pz,h,rad,layer){
    const n=10,rows=[],cnt=5,dx=(r()-.5)*rad*.38,dz=(r()-.5)*rad*.32;
    const top=[px+dx,h,pz+dz],base=-54,rim=[];
    for(let k=0;k<n;k++)rim.push(.72+.43*r());
    const step=[0,.205,.37,.658,1];
    for(let j=1;j<cnt;j++){
      let row=[];
      for(let k=0;k<n;k++){
        const a=k*PI*2/n+(r()-.5)*.19;
        const t=step[j],frac=t*(.81+.158*r()+t*.14),w=rad*frac*rim[k];
        const y=mix(h,base,t)+((k%2)*.97+r()-.87)*h*.148;
        row.push([px+Math.cos(a)*w+dx*(1-t),y,pz+Math.sin(a)*w+dz*(1-t)]);
      }
      rows.push(row);
    }
    const lit=new V(-.65,.65,.25).normalize();
    function face(p,q,s,ice){
      const norm=new V(...q).sub(new V(...p)).cross(new V(...s).sub(new V(...p))).normalize();
      if(norm.y<0)norm.negate();
      const t=clamp((norm.dot(lit)+.25)*.975+r()*.108,0,1);
      const colors=ice?['#79afe2','#fffdf2']:layer===2?['#305f90','#8fb6d6']:['#5789c4','#acdaee'];
      let color=v3(colors[0]).lerp(v3(colors[1]),t);
      if(layer===0)color.lerp(v3('#cce7fa'),.38);
      b.face(p,q,s,color.toArray());
    }
    for(let k=0;k<n;k++){
      const u=(k+1)%n;
      face(top,rows[0][k],rows[0][u],layer!==2);
      for(let j=0;j<3;j++){
        const p=rows[j],q=rows[j+1];const ice=layer!==2&&(j===0||j===1&&r()<.235);
        face(p[k],q[k],p[u],ice);
        face(q[k],q[u],p[u],ice&&r()>.39);
      }
    }
  }
  function buildSky(scene){
    const g=group(scene,'High country');
    const sky=new T.Mesh(new T.SphereGeometry(445,32,16),skyShader);sky.renderOrder=-99;g.add(sky);
    const b=new Batch(),r=random(508);
    for(let k=0;k<3;k++){
      const n=[33,19,23][k];
      for(let i=0;i<n;i++){
        const a=(i+(.5-k*.26)+r()*.33)*PI*2/n,rad=[244,164,122][k];
        const h=k===2?6+r()*15:k===1?(i===0?52:22+39*r()):50+r()*52;
        peaks(b,r,Math.sin(a)*rad,-Math.cos(a)*rad,h,(k===2?44:78)+r()*42,k);
      }
    }
    for(let i=0;i<15;i++){
      const a=(i-.6)*PI*2/15,h=58+80*r(),x=Math.sin(a)*275,z=-Math.cos(a)*275;
      for(let j=0;j<6;j++){
        const w=9+27*r();
        b.oval(x+38*(r()-.5),h+r()*10,z+12*r(),w,1.9+r()*5,18,'#ecf9ff',0,-a,0,10);
      }
    }
    const m=b.bake(g,'Alpine cirque');m.material=distantMat;m.renderOrder=-90;
    return g;
  }
  // A strip interpolates both edges at the same absolute distances as the simulation.
  const groundMat=new T.ShaderMaterial({
    side:T.DoubleSide,vertexColors:true,uniforms:env,
    vertexShader:[
      'varying vec3 tintSnow;varying float depth;varying vec2 coords;uniform vec3 tint;',
      'void main(){vec4 p=modelViewMatrix*vec4(position,1.);depth=max(0.,-p.z);coords=uv;',
      'tintSnow=color*tint;gl_Position=projectionMatrix*p;}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 tintSnow;varying float depth;varying vec2 coords;uniform vec3 fogColor;uniform float haze;',
      'void main(){vec2 p=coords; float x=abs(p.x);float near=1.-smoothstep(10.,47.,depth);',
      'float trail=(1.-smoothstep(.024,.084,abs(fract(p.x*1.088+p.y*.012)-.5)))*.023;',
      'float ice=smoothstep(9.1,10.6,x);float edge=(1.-smoothstep(.0,.17,abs(x-10.05)))*.19;',
      'float flake=fract(52.982*fract(.06711056*gl_FragCoord.x+.00583715*gl_FragCoord.y));',
      'vec3 c=tintSnow*(1.-(trail+.025*flake)*near)-vec3(.084,.041,.015)*ice;',
      'c-=vec3(.44,.21,.025)*edge; float f=1.-exp(-pow(max(0.,depth-9.)*haze,1.36));',
      'gl_FragColor=vec4(mix(c,fogColor,f),1.);}'
    ].join('\n')
  });
  const shadeMat=new T.ShaderMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false,uniforms:env,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-3,
    vertexShader:[
      'varying float alpha;uniform float haze;void main(){vec4 p=modelViewMatrix*vec4(position,1.);',
      'alpha=uv.x*exp(-max(0.,-p.z-6.)*haze*1.39);gl_Position=projectionMatrix*p;}'
    ].join('\n'),
    fragmentShader:'varying float alpha;void main(){gl_FragColor=vec4(.145,.38,.74,alpha);}'
  });
  class Shadows{
    constructor(){this.p=[];this.uv=[];this.i=[]}
    disk(x,z,w,d,opacity,sample,angle=0,soft=false){
      let off=this.p.length/3;
      const dot=(u,v,alpha)=>{
        const px=x+u*w*Math.cos(angle)-v*d*Math.sin(angle),pz=z+v*d*Math.cos(angle)+u*w*Math.sin(angle);
        this.p.push(px,sample(px,pz)+.036,pz);this.uv.push(alpha,1);
      };
      dot(0,0,opacity);const n=soft?20:10;
      for(let j=0;j<n;j++){
        let a=j*PI*2/n;dot(Math.cos(a),Math.sin(a),soft?0:opacity*.75);
        this.i.push(off,off+1+j,off+1+(j+1)%n);
      }
    }
    bake(g){
      const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(this.p,3));m.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2));m.setIndex(this.i);
      const mesh=new T.Mesh(m,shadeMat);mesh.name='Soft shadows';if(g)g.add(mesh);return mesh;
    }
  }
  function shadow(w,d,opacity=.43){
    const a=new Shadows();a.disk(0,0,w,d,opacity,()=>0,0,true);return a.bake();
  }
  function chunk(i,light=false){
    const g=group(null,'Snow terrace '+i);
    const positions=[],colors=[],tex=[],ids=[],rng=random(i*1463+998);
    const xs=[-78,-57,-40,-31,-23,-19,-16,-14,-12,-10,-8,-6,-4,-2,0,2,4,6,8,10,12,14,16,19,23,31,40,57,78];
    const ns=xs.length;
    for(let j=0;j<=16;j++){
      const s=i*32+j*2;
      for(let k=0;k<ns;k++){
        const x=xs[k];
        let y=surface(s,x);
        const edge=clamp((Math.abs(x)-9)/16,0,1);
        y+=edge*(.58*Math.cos(s*.083+x)+.54*Math.sin(x*.23-s*.15));
        positions.push(center(s)+x,y,-s);
        const n=.03*Math.sin(x*.572+s*.146)+.018*Math.sin(s*.232)+.012*Math.cos(.87*x);
        const light=.36+clamp(.42*Math.sin(s*.069+x*.13)+.25*Math.cos(x*.6+s*.16),-.26,.52);
        colors.push(.844+n+.096*light-.058*edge,.923+n*.58+light*.064-.031*edge,1-.014*edge);
        tex.push(x,s);
        const a=j*ns+k;
        if(k<ns-1&&j<16)ids.push(a,a+1,a+ns,a+1,a+1+ns,a+ns);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.setIndex(ids);
    g.add(new T.Mesh(geo,groundMat));
    const b=new Batch(),sh=new Shadows(),sample=(x,z)=>surface(-z,x-center(-z));
    for(let dir of [-1,1]){
      const hasLodge=hash(i*318+90+dir)<.24;
      const near=(s,x)=>[center(s)+dir*x,surface(s,dir*x),-s];
      for(let j=0;j<2;j++){
        const s=32*i+j*16+1;
        const [x,y,z]=near(s,10.7);
        if((i+j)%2===0)flag(b,x,y-.065,z,dir,dir===1,.87);
        else{
          b.rod([x,y-.24,z],[x,y+1.28,z],.047,dir===1?red:'#0498b9',.052,6);
          b.rod([x,y+.66,z],[x,y+.963,z],.055,white,.055,6);
        }
      }
      if(hasLodge){
        const s=i*32+16,[x,y,z]=near(s,21.8);cabin(b,x,y-1.06,z,6.4+2.8*rng(),i%3?red:'#174765');
        sh.disk(x+2,z-1.1,6.4,4.2,.21,sample,-.16);
      }
      const rows=light?7:12;
      for(let j=0;j<rows;j++){
        const s=32*i+(j+rng())*32/rows,off=12+rng()*(j%3===0?4.3:31);
        if(hasLodge&&Math.abs(off-21)<7&&Math.abs(s-(32*i+16))<8)continue;
        const [x,y,z]=near(s,off);
        let h=4+rng()*6.45+Math.max(0,off-20)*.39;
        if(off>23)h+=5;
        if(j%7===1)rock(b,x,y-.49,z,1.22+1.41*rng(),j+Math.abs(i));
        else {
          pine(b,x,y-1.019,z,h,141*j+198*i+dir,light?2:(off>18?2:off>14||j%4!==0));
          if(off<21)sh.disk(x+h*.266,z-h*.102,h*.464,h*.156,.24,sample,-.36);
        }
      }
      if((i%4+4)%4===2){
        const p=32*i+6,[x,y,z]=near(p,12.79);
        for(let k=0;k<7;k++){
          const s=p+k*3.88,[x1,y1,z1]=near(s,12.48);
          b.rod([x1,y1-.18,z1],[x1,y1+1.34,z1],.101,'#7b4841',.101,6);
          if(k){
            const [x2,y2,z2]=near(s-3.88,12.48);
            for(let v of [.424,1.061])b.rod([x1,y1+v,z1],[x2,y2+v,z2],.086,'#bf7146',.085,6);
          }
        }
      }
    }
    b.bake(g,'Powder forest');sh.bake(g);return g;
  }
  function drop(g){
    g.parent?.remove(g);g.traverse(o=>{if(o.geometry)o.geometry.dispose()});
  }
  class Slopes {
    constructor(root){this.root=root;this.chunks=new Map();this.s=null;this.cars=[]}
    sync(s,t,low,rear=false){
      const i=Math.floor(s/32),count=low?4:6;
      if(this.s!==i||this.count!==count||rear&&!this.wasRear){
        this.wasRear=rear;
        if(this.count!==count){for(let g of this.chunks.values())drop(g);this.chunks.clear()}
        this.s=i;this.count=count;
        for(let [k,g] of this.chunks)if(k<i-3||k>i+count){drop(g);this.chunks.delete(k)}
        for(let k=i-(rear?3:1);k<=i+count;k++)if(!this.chunks.has(k)){const g=chunk(k,low||k<i-1);this.chunks.set(k,g);this.root.add(g)}
      }
      if(!rear)this.wasRear=false;
      for(let [k,g] of this.chunks)g.visible=rear?k<=i+1:k>=i-1;
      const n=Math.floor((s+26)/288);
      if(this.lift!==n){
        this.lift=n;
        if(this.wire)drop(this.wire);
        const at=n*288+94,base=height(at)+12.43;
        this.cx=center(at);this.cz=-at;this.base=base;
        const b=new Batch();
        for(const k of [-1,1]){
          b.rod([this.cx+k*19,base-15,-at+.45*k*19],[this.cx+k*19,base+k*.982,-at+.45*k*19],.228,'#406087',.196);
          b.box(this.cx+19*k,base+k*.982,-at+.45*k*19,1.9,.388,4.1,'#335484');
          b.rod([this.cx-56,base-2.8,-at-25.2+k*1.32],[this.cx+56,base+2.8,-at+25.2+k*1.32],.048,'#2c486b',.048,6);
        }
        this.wire=b.bake(this.root,'Sky tram');
        if(!this.cars.length)for(let k=0;k<4;k++){let g=P.gondola();this.cars.push(g);this.root.add(g)}
      }
      this.cars.forEach((car,k)=>{
        const dir=k%2?1:-1,ix=((k*25+t*3.9)%100-50)*dir;
        car.position.set(this.cx+ix,this.base-2.23+ix*.05,this.cz+ix*.45+dir*1.32);
        car.rotation.y=-.36;car.rotation.z=.034*Math.cos(k+t*1.72);
      });
    }
  }
  return {buildSky,atmosphere,Shadows,shadow,Slopes,env,drop,groundMat};
})(Forms,Rush,Props);
