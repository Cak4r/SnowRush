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
    ['#0b847f','#73d1b3','#fff2b1','#bfe6cb','#efffdf','#fffbce','#fff49e'],
    ['#8871c2','#ffbcce','#fff7ba','#f6dbe3','#ffe9eb','#ffccb2','#fffdb2'],
    ['#130e39','#873555','#ff9731','#665071','#9883b3','#fc9243','#ffbf53'],
    ['#3f6ab9','#ffa5b1','#fff3cf','#ebd8de','#ffdaca','#ffb498','#fff7ac']
  ].map(p=>p.map(v3));
  const env={
    ...shaders,high:{value:new V()},mid:{value:new V()},low:{value:new V()},
    disc:{value:new V()},sunDir:{value:new V(.396,.238,-1).normalize()},
    night:{value:0},clock:{value:0},snowColor:{value:new V(1,1,1)}
  };
  function atmosphere(distance,time,menu=false,route=0){
    const i=R.zone(distance,route),next=(i+1)%palettes.length;
    const u=smooth(clamp((distance%850-695)/155,0,1));
    const vals=['high','mid','low','fogColor','tint','warm','disc'];
    vals.forEach((k,j)=>env[k].value.copy(palettes[i][j]).lerp(palettes[next][j],u));
    env.night.value=(i===2?1-u:i===1?u:0);
    env.clock.value=time;env.glintTime.value=time;
    if(menu)env.shelter.value=0;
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
      'float fog=clamp(.553-position.y*.0081,.031,.829);',
      'col=mix(color*tint,fogColor,fog);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}'
    ].join('\n'),
    fragmentShader:'varying vec3 col;void main(){gl_FragColor=vec4(col,1.);}'
  });
  // Radial glacial ridges. The snowline curves into gullies instead of tracing identical peaks.
  function peaks(b,r,px,pz,h,rad,layer){
    const n=layer===2?16:24,rows=[],dx=(r()-.5)*rad*.52,dz=(r()-.5)*rad*.39;
    const phase=r()*7,step=[0,.081,.157,.231,.31,.398,.519,.703,1],base=-56;
    const spokes=Array.from({length:n},(_,i)=>{
      const a=2*PI*i/n+(r()-.5)*.066;
      return {a,width:.78+.26*r()+.119*Math.sin(5*a+phase),ridge:r(),snow:.344+.115*Math.sin(a*5)+.137*r()};
    });
    for(let j=0;j<step.length;j++){
      const t=step[j];
      rows.push(spokes.map(({a,width,ridge})=>{
        const k=t*(.72+t*.43)*width*(.924+.107*r());
        const lip=(ridge-.51+.217*Math.cos(phase+a*5))*.146*Math.sin(PI*Math.sqrt(t));
        return [px+dx*(1-t)+rad*k*Math.cos(a+lip),mix(h,base,t)+(h-base)*lip,pz+dz*(1-t)+rad*k*Math.sin(a+lip)];
      }));
    }
    const lit=new V(-.77,.37,.529).normalize();
    const baseCol=layer===2?['#3974a6','#669ec1']:['#477eb0','#85b6d9'];
    const shadow=layer===2?'#85b7e0':'#73a6d6';
    function face(p,q,s,cap){
      const normal=new V(...q).sub(new V(...p)).cross(new V(...s).sub(new V(...p))).normalize();
      if(normal.y<0)normal.negate();
      const k=clamp(.251+normal.dot(lit)*.97+r()*.079,0,1);
      const col=cap?v3(shadow).lerp(v3('#fffae7'),k):v3(baseCol[0]).lerp(v3(baseCol[1]),k);
      col.lerp(v3('#cde7f5'),layer===0?.29:layer===1?.082:.183);b.face(p,q,s,col.toArray());
    }
    for(let j=1;j<step.length;j++)for(let k=0;k<n;k++){
      const u=(k+1)%n,p=rows[j-1],q=rows[j];
      const a=spokes[k],s=spokes[u],y=step[j];
      const cap=layer===2?.174:a.snow,glaze=layer===2?.102:s.snow;
      if(j!==1)face(p[k],q[k],p[u],y<cap);
      face(q[k],q[u],p[u],y<glaze);
    }
  }
  function buildSky(scene){
    const g=group(scene,'High country');
    const sky=new T.Mesh(new T.SphereGeometry(445,32,16),skyShader);sky.renderOrder=-99;g.add(sky);
    const b=new Batch(),r=random(508);
    for(let k=0;k<3;k++){
      const n=[22,17,20][k];
      for(let i=0;i<n;i++){
        const a=(i+(.5-k*.26)+r()*.33)*PI*2/n,rad=[244,164,122][k];
        const h=k===2?4+r()*13:k===1?(i===0?44:22+32*r()):47+r()*54;
        peaks(b,r,Math.sin(a)*rad,-Math.cos(a)*rad,h,(k===2?49:82)+r()*42,k);
      }
    }
    // Distant, blue tree line and lower cloud banks give depth to the valley.
    for(let i=0;i<660;i++){
      const a=i*.009519978,radius=71+19*r(),h=3.746+5.62*r(),x=Math.sin(a)*radius,z=-Math.cos(a)*radius;
      const y=-14.53+Math.sin(7*a)*3.87+Math.cos(11*a)*1.37,d=h*.243;
      const c=r()>.47?'#286996':'#4285ab';
      b.face([x-Math.cos(a)*d,y,z-Math.sin(a)*d],[x,y+h,z],[x+Math.cos(a)*d,y,z+Math.sin(a)*d],c);
      b.face([x-Math.cos(a)*1.26*d,y-h*.52,z-Math.sin(a)*1.26*d],[x,y+h*.46,z],[x+Math.cos(a)*1.26*d,y-h*.52,z+Math.sin(a)*1.26*d],c);
    }
    for(let i=0;i<27;i++){
      const a=(i-.6)*PI*2/27,h=42+81*r(),x=Math.sin(a)*234,z=-Math.cos(a)*234;
      for(let j=0;j<6;j++){
        const w=10+25*r();
        b.oval(x+42*(r()-.5),h+r()*9,z+12*r(),w,3.23+r()*9,18,'#f5fcff',0,-a,0,14);
      }
    }
    const m=b.bake(g,'Alpine cirque');m.material=distantMat;m.renderOrder=-90;m.position.y=-5.17;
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
      'uniform vec4 pass0,pass1;uniform float detail,clock;',
      'float grain(vec2 uv){vec3 t=fract(vec3(uv.xyx)*vec3(.1031,.11369,.13787));t+=dot(t,t.yxz+19.19);return fract((t.x+t.y)*t.z);}',
      'float shadow(vec2 p,vec4 arch){float x=abs(p.x-arch.y);float u=p.y-arch.x;',
      'return (1.-smoothstep(5.3,8.6,x))*smoothstep(-6.1,.6,u)*(1.-smoothstep(arch.z-1.1,arch.z+4.2,u))*arch.w;}',
      'void main(){vec2 p=coords;float x=abs(p.x);float vis=1.-smoothstep(11.,47.,depth);',
      'float comb=abs(fract(p.x*4.47+p.y*.034+sin(p.y*.18)*.069)-.5);',
      'float cut=abs(fract(.177*(x+sin(p.y*.183))) - .5);',
      'float trail=(1.-smoothstep(.032,.136,comb))*.024+(1.-smoothstep(.004,.026,cut))*.027;',
      'float edge=smoothstep(8.6,11.,x+.38*sin(p.y*1.2));',
      'float flake=fract(52.982*fract(.06711056*gl_FragCoord.x+.00583715*gl_FragCoord.y));',
      'vec3 c=tintSnow*(1.-(trail+.023*flake)*vis)-vec3(.122,.076,.041)*edge;',
      'if(detail>.5&&depth<47.){vec2 cell=p*6.57;float v=grain(floor(cell));',
      ' float dust=step(.956,v)*(1.-smoothstep(.05,.33,length(fract(cell)-.5)));',
      ' float fine=grain(floor(p*57.))-.46;',
      ' c+=vis*(dust*(.09+.11*sin(clock*2.81+v*317.))+.029*fine);}',
      'float a=shadow(p,pass0),b=shadow(p,pass1),indigo=max(a,b);',
      'if(indigo>.001){vec4 arch=a>b?pass0:pass1;vec2 q=vec2(p.x-arch.y,p.y-arch.x);float u=abs(q.x);',
      ' float bank=smoothstep(1.1,4.8,u);',
      ' float glow=(1.-smoothstep(.06,1.9,abs(u-4.26)))*(.6+.4*sin(q.y*1.48));',
      ' float frost=.5+.5*sin(2.573*q.x+q.y*.65+.951*sin(q.y*1.19));',
      ' float line=1.-smoothstep(.00,.125,abs(frost-.219));',
      ' vec3 pool=c*mix(vec3(.544,.784,.971),vec3(.208,.462,.869),bank);',
      ' pool+=vec3(.14,.51,.57)*glow+vec3(.26,.61,.74)*(.046*line+.097*frost);',
      ' if(detail>.5){vec2 uv=q*vec2(2.54,1.42);uv+=.813*sin(uv.yx*.96+clock*.37);',
      ' float l=abs(.69*sin(uv.y+uv.x*1.31)+.48*cos(uv.x-uv.y*.4));',
      ' pool+=vec3(.14,.26,.32)*(1.-smoothstep(.0,.168,l))*(.216+.27*bank);}',
      ' float torch=1.-smoothstep(.04,1.8,length(vec2(u-4.33,mod(q.y+2.,11.28)-7.104)));',
      ' pool+=vec3(.44,.217,.016)*torch;c=mix(c,pool,indigo);}',
      'float f=1.-exp(-pow(max(0.,depth-9.)*haze,1.36));',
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
    pine(x,z,h,sample,angle){
      const co=Math.cos(angle),si=Math.sin(angle),base=this.p.length/3;
      // Project a tiered fir over the curved snow instead of a floating flat quad.
      const widths=[.024,.03,.182,.143,.11,.162,.088,.121,.049,.077,.009];
      for(let j=0;j<widths.length;j++){
        const f=j/(widths.length-1),reach=h*.91*f;
        for(let k=-2;k<=2;k++){
          const a=widths[j]*h*k*.63,px=x+reach*co+a*si,pz=z+reach*si-a*co;
          this.p.push(px,sample(px,pz)+.043,pz);this.uv.push((Math.abs(k)===2?0:.201)*(1-f*.48),0);
          if(j&&k>-2){const u=base+j*5+k+2;this.i.push(u-6,u-5,u-1,u-1,u-5,u)}
        }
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
  function chunk(i,light=false,route=0,tier=1){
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
    const locale=R.zone(i*32+16,route);
    for(let dir of [-1,1]){
      const hasLodge=hash(i*318+90+dir)<(locale===0?.371:locale===1?.26:locale===2||locale===6?.103:.047);
      if(typeof Vista!=='undefined')Batch.build(true,()=>Vista.grove(b,sh,sample,locale,i,dir,tier));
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
        const s=i*32+16,[x,y,z]=near(s,21.8),size=6.4+2.8*rng();
        const floor=y+Math.max(0,.26+Math.sin(s*.083+x)*.31);
        Batch.build(tier<2,()=>cabin(b,x,floor,z,size,i%3?red:'#174765'));
        b.box(x,floor-1.732,z,size*1.2,3.733,size*1.08,'#6986a7');
        for(let k=-2;k<=2;k++)b.oval(x+k*.241*size,floor-.481,z+size*.521,.247*size,.122*size,.21*size,'#dcefff',.079,0,.14,8);
        sh.disk(x+2,z-1.1,6.4,4.2,.21,sample,-.16);
      }
      const rows=[5,8,12,16][tier];
      for(let j=0;j<rows;j++){
        const s=32*i+(j+rng())*32/rows,off=12+rng()*(j%3===0?4.3:31);
        if(hasLodge&&Math.abs(off-21)<7&&Math.abs(s-(32*i+16))<8)continue;
        const [x,y,z]=near(s,off);
        let h=4+rng()*6.45+Math.max(0,off-20)*.39;
        if(off>23)h+=5;
        if(j%7===1)rock(b,x,y-.49,z,1.22+1.41*rng(),j+Math.abs(i));
        else {
          const themed=typeof Summit!=='undefined'&&Batch.build(true,()=>Summit.biome(b,locale,x,y,z,h,i*255+23*j+dir,tier));
          if(!themed)pine(b,x,y-.561,z,h,141*j+198*i+dir,
            off>[12,14.6,19,24][tier]?2:tier>=2&&off<15&&j%2===0?false:true);
          if(off<24){
            sh.disk(x+h*.04,z-h*.022,h*.32,h*.21,.24,sample,-.36,true);
            if(tier>=1&&!themed)sh.pine(x,z,h,sample,-.526);
          }
        }
      }
      if((i%4+4)%4===2){
        const p=32*i+6,[x,y,z]=near(p,12.79);
        for(let k=0;k<7;k++){
          const s=p+k*3.88,[x1,y1,z1]=near(s,12.48);
          b.rod([x1,y1-.18,z1],[x1,y1+1.34,z1],.101,'#7b4841',.101,6);
          b.oval(x1,y1+1.36,z1,.171,.108,.157,'#fbffff',0,0,0,7);
          if(k){
            const [x2,y2,z2]=near(s-3.88,12.48);
            for(let v of [.424,1.061])b.rod([x1,y1+v,z1],[x2,y2+v,z2],.086,'#bf7146',.085,6);
            b.rod([x1,y1+1.136,z1],[x2,y2+1.136,z2],.062,'#f4faff',.062,6);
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
    sync(s,t,low,rear=false,route=0,tier=low?0:2){
      const i=Math.floor(s/32),count=[3,4,6,8][tier];
      if(route!==this.route||this.tier!==tier){this.s=null;this.count=0;this.route=route;this.tier=tier}
      if(this.s!==i||this.count!==count||rear&&!this.wasRear){
        this.wasRear=rear;
        if(this.count!==count){for(let g of this.chunks.values())drop(g);this.chunks.clear()}
        this.s=i;this.count=count;
        for(let [k,g] of this.chunks)if(k<i-3||k>i+count){drop(g);this.chunks.delete(k)}
        for(let k=i-(rear?3:1);k<=i+count;k++)if(!this.chunks.has(k)){const g=chunk(k,low||k<i-1,route,k<i-1?0:tier);this.chunks.set(k,g);this.root.add(g)}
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
        if(!this.cars.length){
          const gondola=Batch.build(true,()=>P.gondola());
          for(let k=0;k<4;k++){const g=k?gondola.clone(true):gondola;this.cars.push(g);this.root.add(g)}
        }
      }
      this.cars.forEach((car,k)=>{
        const dir=k%2?1:-1,ix=((k*25+t*3.9)%100-50)*dir;
        car.visible=tier>0||Math.abs(ix)<36;
        car.position.set(this.cx+ix,this.base-2.23+ix*.05,this.cz+ix*.45+dir*1.32);
        car.rotation.y=-.36;car.rotation.z=.034*Math.cos(k+t*1.72);
      });
    }
  }
  return {buildSky,atmosphere,Shadows,shadow,Slopes,env,drop,groundMat};
})(Forms,Rush,Props);
