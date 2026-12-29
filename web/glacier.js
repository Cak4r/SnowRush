/* A continuous vaulted glacier follows the same centreline and slope as the skis.
   Templates are built once per quality level. Only the pooled copy is warped on placement. */
const Glacier=((A,R)=>{
  'use strict';
  const {T,V,PI,Batch:B,group,rgb,shaders}=A;
  const {mix,clamp,smooth,hash,random,center,surface}=R;
  const sin=Math.sin,cos=Math.cos,abs=Math.abs,sides=[-1,1],len=31;
  const colors=(a,b,k)=>rgb(a).map((v,i)=>mix(v,rgb(b)[i],clamp(k,0,1)));
  const cold=['#2861ba','#2e91d2','#37d7eb','#c4ffff','#f9ffff'];
  const deep=['#243c82','#3d67c8','#77a9fc','#d5e4ff','#ffffff'];
  const pink=['#4b4e9e','#7863cc','#ee8eca','#ffe1ec','#fffeff'];
  const facets=new T.ShaderMaterial({
    uniforms:shaders,side:T.DoubleSide,vertexColors:true,
    vertexShader:[
      'varying vec3 ice, N, ray, pos; varying float depth;',
      'void main(){vec4 v=modelViewMatrix*vec4(position,1.);depth=-v.z;',
      'pos=position;ice=color;N=mat3(modelMatrix)*normal;ray=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;',
      'gl_Position=projectionMatrix*v;}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 ice,N,ray,pos; varying float depth;',
      'uniform vec3 fogColor,tint,sun;uniform float haze,detail,glintTime;uniform vec4 carve;',
      'void main(){',
      // At a steep jump angle only cut away the material between the eye and rider.
      'float ds=(pos.z-carve.z)*carve.w; if(ds>0.16&&carve.x>0. && abs(pos.x-carve.y)<carve.x+ds*.27)discard;',
      'vec3 n=normalize(N),v=normalize(ray);if(dot(n,v)<0.) n=-n;',
      'float edge=pow(1.-clamp(dot(n,v),0.,1.),3.5);float lit=smoothstep(-.66,.92,dot(n,sun));',
      'float iceMask=smoothstep(.06,.34,ice.b-ice.r);',
      'vec3 col=ice*(.80+.25*lit+.052*n.y);',
      'float shine=pow(max(0.,dot(n,normalize(v+sun))),48.);',
      'float a=smoothstep(0.,3.,-pos.z)*(1.-smoothstep(28.,31.,-pos.z));',
      'vec3 cool=mix(vec3(.9,.97,1.),vec3(.37,.83,1.),a);',
      'col+=cool*(edge*(.08+iceMask*.23)+shine*(.12+.5*iceMask));',
      'float lamp=step(.91,ice.r)*(1.-smoothstep(.35,.73,ice.b));',
      'col*=mix(vec3(1.),tint,(1.-lamp)*(.72-.54*a));',
      'col+=lamp*vec3(.25,.12,.015);',
      'if(detail>.5&&iceMask>.06&&depth<46.){',
      ' float y=pos.y+.16*sin(pos.z*.93+pos.x*1.87)+.047*sin(pos.x*5.+pos.z*2.2);',
      ' float veins=pow(.5+.5*sin(y*9.8-pos.z*.74+pos.x*1.58),18.);',
      ' float sky=.5+.5*sin(3.78*pos.x+1.11*pos.z+.6*sin(pos.z*4.5)-y*2.3+glintTime*.73);',
      ' col+=iceMask*vec3(.25,.82,1.)*(veins*.076+.066*sky*sky*sky)*(1.-smoothstep(22.,46.,depth));',
      '}',
      'float f=1.-exp(-pow(max(0.,depth-8.)*haze,1.35));',
      'gl_FragColor=vec4(mix(col,fogColor,f),1.);}'
    ].join('\n')
  });
  // The tunnel material has a per-instance clipping plane. Shared shader parameters remain live.
  function vaultMaterial(){
    const m=facets.clone();
    m.uniforms={...shaders,carve:{value:new T.Vector4(0,0,0,1)}};
    return m;
  }
  function facet(b,p,q,r,a,c,d){
    const n=new V(...q).sub(new V(...p)).cross(new V(...r).sub(new V(...p))).normalize().toArray();
    const i=b.pt(p,n,a);b.pt(q,n,c||a);b.pt(r,n,d||a);b.i.push(i,i+1,i+2);
  }
  function strip(b,a,d,flip=false){
    for(let i=1;i<a.length;i++){
      const p=a[i-1],q=a[i],r=d[i-1],s=d[i];
      if(flip!==(i%2===0)){
        facet(b,p[0],q[0],r[0],p[1],q[1],r[1]);
        facet(b,q[0],s[0],r[0],q[1],s[1],r[1]);
      }else{
        facet(b,p[0],q[0],s[0],p[1],q[1],s[1]);
        facet(b,p[0],s[0],r[0],p[1],s[1],r[1]);
      }
    }
  }
  // Asymmetric, bevel-cut quartz. Separate colours on adjacent crystal faces give a hard glint.
  function crystal(b,x,y,z,w,h,lean=0,tilt=0,palette=cold,key=0){
    const n=6,phase=hash(key*17+14)*PI,tip=[x+w*.235+lean,y+h,z+tilt+.08*w];
    const sections=[[-.09,.74],[.14,1],[.67,.89],[.818,.707]];
    if(h<0)sections.splice(1,2,[.175,1],[.59,.54]);
    const rings=sections.map(([f,r],j)=>Array.from({length:n},(_,i)=>{
      const a=phase+i*PI/3,ratio=f+(j>1?(hash(i+key*9)-.5)*.159:0);
      return [x+r*w*cos(a)+lean*ratio,y+ratio*h,z+w*.87*r*sin(a)+tilt*ratio];
    }));
    for(let i=0;i<n;i++){
      let v=(i+1)%n;
      const k=.12+.78*hash(key*17+i),c=palette;
      for(let j=1;j<rings.length;j++){
        const m=rings[j-1],u=rings[j],c0=colors(c[j-1],c[j],k),c1=colors(c[j],c[j+1],k);
        facet(b,m[i],m[v],u[i],c0,c0,c1);
        facet(b,m[v],u[v],u[i],c0,colors(c[j],c[j+1],k*.77),c1);
        if(i===2&&j===2){
          const edge=(p,q,t)=>p.map((e,a)=>mix(e,q[a],t));
          facet(b,edge(m[i],m[v],.07),edge(u[i],u[v],.17),edge(u[i],u[v],.09),c[2],c[4],c[4]);
        }
      }
      facet(b,rings[3][i],rings[3][v],tip,i%2?c[2]:c[3],c[3],c[4]);
    }
  }
  function spray(b,x,y,z,scale,sign=1,pal=cold,seed=0,tier=2){
    const rnd=random(11171+seed);
    for(let j=0;j<(tier===0?3:5);j++){
      const k=[0,-1,1,2,-2][j],h=(2.33-.604*abs(k))*(.84+.34*rnd());
      crystal(b,x+sign*k*.335*scale,y,z+scale*(rnd()*.48+(j>2?.18:0)),(.391-.059*abs(k))*scale,
        h*scale,sign*scale*(.192+.485*k),scale*(rnd()-.34),j===1?deep:pal,seed*11+j);
    }
  }
  function lantern(b,x,y,z,s=1){
    const bronze='#974435',dark='#453957',cream='#ffff9d';
    b.rod([x,y-.37*s,z],[x,y+.21*s,z],.214*s,'#ffab2f',s*.25,8,true);
    b.rod([x,y-.271*s,z],[x,y+.174*s,z],s*.231,cream,s*.265,8);
    for(let k=0;k<4;k++){
      const u=s*cos(k*PI*.5+.57),v=s*sin(k*PI*.5+.57);
      b.rod([x+u*.218,y-.375*s,z+v*.218],[x+u*.258,y+.227*s,z+v*.258],.03*s,bronze,.029*s,5);
    }
    for(const j of [-.382,.231])
      b.rod([x,y+j*s,z],[x,y+(j+.059)*s,z],.324*s,dark,.328*s,8,true);
    b.rod([x,y+.275*s,z],[x,y+.462*s,z],.367*s,'#e54f38',.108*s,8,true);
    b.oval(x,y+.486*s,z,.099*s,.11*s,.099*s,'#ffbd44',0,0,0,8);
  }
  function icicles(){
    const b=new B();
    for(const [i,[x,h,w,z]] of [[-1.1,1.85,.27,.37],[-.68,2.19,.32,-.08],[-.23,3.43,.464,.041],[.386,2.65,.38,.27],[.912,1.76,.34,.41],[.67,2.36,.16,-.33],[-.938,2.71,.116,.53],[.157,2.04,.193,.642]].entries()){
      crystal(b,x,5.03,z,w,-h,.08*sin(3*i),.049,cold,7573+i);
    }
    const mesh=b.bake(null,'Glacial teeth');
    mesh.material=vaultMaterial();return mesh;
  }
  function sculpt(tier){
    const b=new B(),rng=random(257),lights=[];
    const n=[16,22,28,36][tier],slices=[14,21,28,35][tier];
    // Continuous cross-sections, including the sides below the snow. Both skins share their portal vertices.
    function profile(i,d,out,seed){
      const j=clamp(i,0,n),theta=PI*j/n,k=sin(theta),l=cos(theta),a=hash(seed*23+i*161+71);
      const edge=cos(d*.53+theta*2.35)*sin(theta*6.741+d*.17);
      const x=l*(4.942+.16*edge+.257*(a-.48)+out*(1.794+.519*sin(d+2*theta)+a*.632));
      const y=i<0||i>n?(abs(i-j)===1?.682:-1.129):
        1.972+3.444*Math.pow(k,.889)+.18*edge+.363*(a-.41)+out*(1.219+1.549*k+1.591*(hash(seed*666+i*47)-.31)+edge*.67);
      return [x,y,-d];
    }
    let inside,outside;
    for(let m=0;m<=slices;m++){
      const d=m*len/slices,next=[],over=[];
      for(let i=-2;i<=n+2;i++){
        const edge=m===0||m===slices;
        const disp=edge?(hash(i+13*m+28)-.4)*1.218:(rng()-.5)*.718;
        const v=profile(i,d,0,m),w=profile(i,d,1,m);
        v[2]+=disp;w[2]+=disp*(edge?2.072:1.437);
        const frost=smooth(clamp((w[1]-3.29)/3.58,0,1));
        const blue=colors('#255192','#5794c3',rng());
        const c=colors(blue,colors('#c5e8ff','#fffdf8',.21+rng()*.878),frost);
        over.push([w,c]);
        const ca=colors('#143467','#1b68ae',rng());
        const u=.091+.244*rng()+.287*cos(v[1]*2.32-m*.756)+.47*Number(edge);
        const ci=colors(ca,'#50daef',u);
        next.push([v,colors(ci,'#3895cd',.273*clamp((1.2-v[1])*.96,0,1))]);
      }
      if(m){strip(b,inside,next,m%2===0);strip(b,outside,over,m%2!==0)}
      if(!m||m===slices){
        const sign=m? -1:1;
        let rim=next;
        for(const [k,offset,dz,base,highlight] of [
          [1,.136,.97,'#4799ce','#8bf4fc'],[2,.215,1.067,'#8edff7','#f1ffff'],
          [3,.327,1.47,'#275498','#38abc4'],[4,.751,1.273,'#263962','#446ca7'],
          [5,.916,1.005,'#6c9dd2','#daeaff']]){
          const ring=next.map(([p],i)=>{
            const [q]=over[i],v=mix(offset,offset*.844,hash(i*141+9*k));
            const a=p.map((x,j)=>mix(x,q[j],v));
            a[2]+=sign*(dz+hash(k*15+i*973)*.63+.28*sin(i*1.02));
            let col=colors(base,highlight,rng());
            if(k>3&&p[1]<3.3)col=colors('#285181','#799fc5',rng());
            return [a,col];
          });
          strip(b,rim,ring,k%2===0);rim=ring;
        }
        strip(b,rim,over);
        // A rolled snow sheet links the cornices; its dark underside sits on the stone lip.
        let last=null;
        for(const [depth,drop,amount,color] of [[.81,-.9,.66,'#306091'],[1.462,-.59,.814,'#85b3db'],[1.991,-.335,.893,'#b4dcf3'],[2.072,-.081,.949,'#e1f6ff'],[1.825,.239,.975,'#fcfeff'],[1.078,.524,1.031,'#fffefa'],[-.17,.452,1.02,'#eef9ff'],[-1.31,-.732,.907,'#c4e9ff']]){
          const ridge=over.map(([q],j)=>{
            const [p]=next[j],prev=over[Math.max(0,j-1)][0],after=over[Math.min(n+4,j+1)][0];
            const y=q[1]*.44+.28*(prev[1]+after[1]),fade=smooth(clamp((y-1.5)*.27,0,1));
            const at=mix(q[2],(prev[2]+after[2])*.5,.66);
            return [[mix(p[0],q[0],amount),y+drop-.23-.32*cos(j*1.28),at+sign*(depth+.157*sin(j*2.23))],colors('#30659b',color,fade)];
          });
          if(last)strip(b,last,ridge);last=ridge;
        }
        for(let i=0;i<=n;i++){
          const a=PI*i/n,[p]=next[i+2],[q]=over[i+2];
          if(sin(a)>.234&&i%3===0){
            const x=mix(p[0],q[0],.908),y=mix(p[1],q[1],.913),z=q[2]+sign*.687;
            const w=1.18+rng()*.716;
            b.oval(x,y,z,w,.383+rng()*.246,1.29,'#e9f8ff',0,.12,-cos(a)*.53,10+tier*2);
          }
          if(sin(a)>.21&&(rng()>.24||sin(a)<.72)){
            const size=.241+rng()*.358+(1-sin(a))*.963;
            crystal(b,p[0],p[1]+.17,p[2]+.48*sign,.086+size*.127,-size,.027,.063*sign,cold,i+22);
            if(i%3===0)crystal(b,p[0]-.257,p[1]+.129,p[2]+.526*sign,.086,-size*.72,0,.015,cold,i+4);
          }
        }
        for(const s of sides){
          const at=d*-1+sign*1.476;
          for(let k=0;k<3;k++){
            const x=s*(6.29+.567*k),h=3.84-1.163*k,z=at-sign*(.614*k+.213);
            b.oval(x,h*.526,z,1.182+k*.28,h*.921,2.231,'#4d81bc',.126,s*.24,s*.344,9);
            b.oval(x-.428*s,h*1.25,z,1.749,.625,2.071,'#edfaff',.14,0,-s*.38,12);
          }
          for(let j=0;j<6;j++){
            const x=s*(5.511+rng()*1.985),y=rng()*.38,z=at+sign*(rng()-.319)*3.76;
            const u=.716+rng()*.973;
            b.oval(x,y,z,u,u*.889,u*.954,'#568acd',-.161,.161,s*.13,8);
            b.oval(x,y+.43*u,z,u*1.08,u*.683,u*1.04,'#e4f6ff',0,.077,s*.16,9);
          }
          // Taller crystals only at the shoulders of the arch. Keep the racing line clear.
          spray(b,6.233*s,1.098,at+sign*1.392,s<0?1.423:1.228,s,cold,195+s,tier);
          spray(b,5.181*s,-.066,at+sign*2.517,.731,s,deep,255+s,tier);
          if(tier>0)spray(b,s*5.482,4.011,at-.09*sign,.889,s,deep,256+s,tier);
          const x=s*4.364,z=at+sign*1.336;
          b.rod([x,-.282,z],[x,2.129,z],.124,'#653848',.099,8,true);
          b.rod([x,.474,z],[x,.794,z],.135,'#f79231',.129,8,true);
          b.rod([x,.79,z],[x,.912,z],.133,'#fff6cc',.131,8,true);
          lantern(b,x,2.243,z,1.122);lights.push([x,2.268,z,1.794,0]);
          b.oval(x,.096,z,.479,.254,.502,'#f5ffff',0,0,0,10);
          if(!m||tier>0)for(let j=0;j<3;j++)
            lights.push([s*(5.32+rng()*1.47),.879+rng()*2.91,z+sign*.48,.493+rng()*.431,1]);
        }
      }
      inside=next;outside=over;
    }
    for(const s of sides){
      for(let j=0;j<9;j++){
        const d=j*3.76+1.166+rng();
        const w=.42+.74*rng();
        b.oval(s*5.049,.088,-d,.673*w,.746*w,2.37,'#7bccf0',.02,0,.03,9+tier*2);
        if(j%2!==0||tier>=2){
          const z=-d+.189;
          spray(b,s*4.886,-.127,z,.409+.429*rng(),s,j%3===0?deep:cold,42*j+s,tier);
          lights.push([s*4.207,1.241,z,.966,1]);
        }
        if(j%3===1){
          const x=s*4.602,z=-d;
          b.rod([x,1.06,z],[x,2.96,z],.096,'#0c4991');
          lantern(b,x,2.004,z,.728);
          lights.push([x,2.008,z,1.618,0]);
        }
      }
      for(let j=0;j<14+tier*6;j++){
        const d=rng()*len,dx=rng(),px=s*(2.55+1.865*dx),y=5.42-dx*1.838;
        crystal(b,px,y+.358,-d,.134+rng()*.224,-.543-rng()*.931,s*.155,.055,cold,j+12);
      }
    }
    return {geometry:b.geom(),lights};
  }
  const templates=new Map();
  function make(tier=1){
    if(!templates.has(tier))templates.set(tier,B.build(tier<2,()=>sculpt(tier)));
    const {geometry,lights}=templates.get(tier),root=group(null,'Frostbell pass');
    const shell=new T.Mesh(geometry.clone(),vaultMaterial());
    shell.name='Ice arch and snow cornice';root.add(shell);
    const field=new B();
    for(const [i,[x,y,z,r,type]] of lights.entries()){
      const off=field.p.length/3;
      for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]])field.pt([x,y,z],[a,b,r],[type,hash(i),1]);
      field.i.push(off,off+1,off+2,off,off+2,off+3);
    }
    const mat=new T.ShaderMaterial({
      uniforms:shaders,vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:[
        'varying vec2 xy; varying float kind,fade;uniform float glintTime;',
        'void main(){vec4 p=modelViewMatrix*vec4(position,1.);xy=normal.xy;kind=color.x;',
        'float k=sin(glintTime*(1.3+2.*color.y)+23.12*color.y);float q=.48+.52*k;',
        'p.z+=.47;p.xy+=normal.xy*normal.z*mix(.94+.06*k,.43+.48*q,kind);',
        'fade=smoothstep(.9,3.,-p.z)*(1.-smoothstep(52.,100.,-p.z))*mix(.9,.06+.94*q*q,kind);',
        'gl_Position=projectionMatrix*p;}'
      ].join('\n'),
      fragmentShader:[
        'varying vec2 xy;varying float kind,fade;void main(){',
        'float f=dot(xy,xy),sp=1.-smoothstep(.0,.062,abs(xy.x*xy.y));',
        'float point=(.36*sp*sp+exp(-f*43.))*(1.-smoothstep(.035,.915,f));',
        'vec3 c=mix(vec3(1.,.407,.084),vec3(.56,.944,1.),kind);',
        'gl_FragColor=vec4(c,fade*mix(.517*exp(-6.5*f)+.49*exp(-23.*f),point,kind));}'
      ].join('\n')
    });
    const stars=new T.Mesh(field.geom(),mat);stars.name='Ice glints';root.add(stars);
    root.bend=(o)=>{
      const cx=center(o.s)+o.x,y0=surface(o.s,o.x);
      // Sample at quarter-metre intervals only when acquired from the pool.
      const x=[],y=[],roll=[];
      for(let i=-40;i<=164;i++){
        const d=o.s+.25*i;
        x[i+40]=center(d)+o.x-cx;y[i+40]=surface(d,o.x)-y0;roll[i+40]=.019*sin(d*.034);
      }
      for(const [g,p] of [[shell.geometry,geometry.attributes.position.array],[stars.geometry,field.p]]){
        const dst=g.attributes.position;
        for(let i=0;i<dst.count;i++){
          const a=i*3,k=clamp(40-p[a+2]*4,0,203.999),j=Math.floor(k),u=k-j;
          dst.setXYZ(i,p[a]+mix(x[j],x[j+1],u),p[a+1]+mix(y[j],y[j+1],u)+p[a]*roll[j],p[a+2]);
        }
        dst.needsUpdate=true;g.computeBoundingSphere();
      }
      root.at=o;root.base=cx;
    };
    root.place=(o,sim,rear)=>{
      if(root.at!==o)root.bend(o);
      const dx=sim.x-o.x,side=abs(dx),h=sim.h;
      const caught=side>3.94&&side<8.145;
      const carve=shell.material.uniforms.carve.value;
      carve.set(h>2.05||sim.rocket?3.87:caught?2.481:0,center(sim.s)+sim.x-root.base,o.s-sim.s,rear?-1:1);
      stars.visible=(tier>0||abs(o.s-sim.s)<31)&&!caught;
    };
    return root;
  }
  return {make,icicles,spray,crystal,lantern,cold,deep,pink};
})(typeof Forms==='undefined'?require('./forms.js'):Forms,typeof Rush==='undefined'?require('./sim.js'):Rush);
if(typeof module!=='undefined')module.exports=Glacier;
