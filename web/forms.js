/* Geometry kit. The primitives are baked together per moving part. All colours in display sRGB. */
const Forms = ((T)=>{
  "use strict";
  const V=T.Vector3,Q=T.Quaternion,E=T.Euler, PI=Math.PI;
  const white='#fffafb',navy='#142645',ink='#122139',snow='#e4f5ff',mint='#11cbb1',red='#ff4937',gold='#ffbc22';
  const shaders={
    fogColor:{value:new T.Vector3(.82,.925,1)}, haze:{value:.0072},
    tint:{value:new T.Vector3(1,1,1)},warm:{value:new T.Vector3(1,.98,.96)},
    sun:{value:new T.Vector3(-.55,.83,.32).normalize()},
    detail:{value:2},glintTime:{value:0},shelter:{value:0},
    pass0:{value:new T.Vector4(-600,0,0,0)},pass1:{value:new T.Vector4(-600,0,0,0)}
  };
  const paint=new T.ShaderMaterial({
    uniforms:shaders,vertexColors:true,side:T.DoubleSide,
    vertexShader:[
      'varying vec3 col;varying vec3 n;varying vec3 viewDir;varying float dist;',
      'void main(){mat4 world=modelMatrix;',
      '#ifdef USE_INSTANCING',
      'world*=instanceMatrix;',
      '#endif',
      'vec4 w=world*vec4(position,1.);col=color;n=normalize(mat3(world)*normal);viewDir=cameraPosition-w.xyz;vec4 p=viewMatrix*w;dist=max(-p.z,0.0);gl_Position=projectionMatrix*p;}'
    ].join('\n'),
    fragmentShader:[
      'varying vec3 col; varying vec3 n; varying vec3 viewDir; varying float dist;',
      'uniform vec3 fogColor, tint, sun, warm; uniform float haze,shelter,detail;',
      'void main(){vec3 N=normalize(n);vec3 eye=normalize(viewDir);if(!gl_FrontFacing && dot(N,eye)<0.)N=-N;',
      'float up=.5+.5*N.y;float lam=dot(N,sun);float lit=smoothstep(-.22,.72,lam);',
      'vec3 sky=mix(vec3(.59,.67,.81),vec3(.817,.91,.991),up);',
      'vec3 diff=sky+.285*lit*vec3(1.,.796,.57)*warm;',
      'float rim=pow(clamp(1.-dot(N,eye),0.,1.),2.98);',
      'float spec=pow(max(0.,dot(N,normalize(eye+sun))),31.)*.102;',
      'float lum=max(col.r,max(col.g,col.b));',
      'vec3 rgb=col*diff+vec3(spec)+rim*((.053+.136*lit)*vec3(.82,.908,1.));',
      'rgb+=vec3(.06,.021,.015)*(1.-abs(lam))*(1.-abs(N.y))*col.r;',
      'rgb-=max(vec3(0.),rgb-.88)*.39;',
      'float glow=step(.945,col.r)*smoothstep(.51,.75,col.g)*(1.-smoothstep(.38,.56,col.b));',
      'vec3 light=mix(clamp(rgb,0.,1.),min(vec3(1.),rgb*tint),(.7+.28*smoothstep(0.,10.,dist))*(1.-.87*glow));',
      'if(detail>.5){float bounce=(1.-up)*(1.-lit)*.15;',
      ' light+=col*bounce*vec3(.32,.66,1.)+vec3(.021,.045,.075)*rim*up;',
      ' light+=vec3(.061,.039,.003)*pow(max(0.,dot(N,normalize(vec3(.77,.01,-.64)))),4.)*max(.1,col.r);}',
      'float zone=shelter*(1.-smoothstep(10.,30.,dist))*(1.-.9*glow);',
      'light=mix(light,light*vec3(.694,.816,.995)+vec3(.09,.35,.39)*rim,zone);',
      'float f=1.-exp(-pow(max(0.,dist-9.)*haze,1.38));gl_FragColor=vec4(mix(light,fogColor,f),1.);}'
    ].join('\n')
  });
  const rgbCache=new Map();
  function rgb(c){
    if(typeof c!=='string')return c;
    if(rgbCache.has(c))return rgbCache.get(c);
    let k=parseInt(c.slice(1),16);
    const col=[(k>>16)/255,((k>>8)&255)/255,(k&255)/255];rgbCache.set(c,col);return col;
  }
  const spheres=new Map(),cones=new Map(),boxes=new Map();
  const vv=new V(),origin=new V(),yAxis=new V(0,1,0);
  function rotation(x=0,y=0,z=0){return x?.isQuaternion?x:new Q().setFromEuler(new E(x,y,z,'YXZ'))}
  function between(a,b){
    const from=new V(...a),to=new V(...b);const d=to.clone().sub(from);
    const len=d.length();return [from.lerp(to,.5),len,new Q().setFromUnitVectors(yAxis,d.normalize())];
  }
  function roundBox(w,h,d,r,n=2){
    let key=[w,h,d,r,n].join('_');if(boxes.has(key))return boxes.get(key);
    const segments=r?2*n+1:1;
    const g=new T.BoxGeometry(w,h,d,segments,segments,segments);
    if(r){
      const half=new V(w/2,h/2,d/2).addScalar(-Math.min(r,w*.499,h*.499,d*.499));
      const a=g.attributes.position,norm=g.attributes.normal;
      const sz=new V(w/2,h/2,d/2),vec=new V(),base=new V();
      for(let i=0;i<a.count;i++){
        vec.fromBufferAttribute(a,i).divide(sz);
        base.copy(vec).set(Math.sign(vec.x)*half.x,Math.sign(vec.y)*half.y,Math.sign(vec.z)*half.z);
        function side(q){return Math.sign(q)*Math.max(0,(Math.abs(q)-1/segments)/(1-1/segments))}
        vec.set(side(vec.x),side(vec.y),side(vec.z)).normalize();
        norm.setXYZ(i,vec.x,vec.y,vec.z);base.addScaledVector(vec,Math.min(r,w*.499,h*.499,d*.499));
        a.setXYZ(i,base.x,base.y,base.z);
      }
    }
    if(boxes.size<225)boxes.set(key,g);return g;
  }
  class Batch{
    static lite=false;
    static build(lite,fn){
      const old=Batch.lite;
      try{Batch.lite=lite;return fn()}finally{Batch.lite=old}
    }
    constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
    prim(g,x,y,z,w,h,d,c,q){
      const p=g.attributes.position,ns=g.attributes.normal;
      const col=rgb(c),off=this.p.length/3;
      for(let j=0;j<p.count;j++){
        vv.fromBufferAttribute(p,j);vv.x*=w;vv.y*=h;vv.z*=d;if(q)vv.applyQuaternion(q);
        this.p.push(x+vv.x,y+vv.y,z+vv.z);
        vv.fromBufferAttribute(ns,j);vv.x/=w;vv.y/=h;vv.z/=d;vv.normalize();if(q)vv.applyQuaternion(q);
        this.n.push(vv.x,vv.y,vv.z);this.c.push(...col);
      }
      if(g.index)for(const id of g.index.array)this.i.push(off+id);
      else for(let j=0;j<p.count;j++)this.i.push(off+j);
      return this;
    }
    pt(p,n,c){this.p.push(...p);this.n.push(...n);this.c.push(...rgb(c));return this.p.length/3-1}
    face(a,b,c,color,d){
      const n=new V().subVectors(new V(...b),new V(...a)).cross(new V().subVectors(new V(...c),new V(...a))).normalize().toArray();
      const off=this.pt(a,n,color);this.pt(b,n,color);this.pt(c,n,color);this.i.push(off,off+1,off+2);
      if(d){this.pt(d,n,color);this.i.push(off,off+2,off+3)}
      return this;
    }
    box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,round=0){
      if(round)this.prim(roundBox(w,h,d,round,Batch.lite?1:2),x,y,z,1,1,1,c,rotation(rx,ry,rz));
      else this.prim(roundBox(1,1,1,0),x,y,z,w,h,d,c,rx||ry||rz?rotation(rx,ry,rz):null);
      return this;
    }
    oval(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,n=14){
      if(Batch.lite)n=Math.max(5,Math.ceil(n*.55));
      if(!spheres.has(n))spheres.set(n,new T.SphereGeometry(1,n,Math.max(5,Math.ceil(n*.68))));
      return this.prim(spheres.get(n),x,y,z,w,h,d,c,rx||ry||rz?rotation(rx,ry,rz):null)
    }
    rod(a,b,r,c,r2=r,n=10,flat=false){
      if(Batch.lite)n=Math.max(5,Math.ceil(n*.63));
      const [v,len,q]=between(a,b),key=[n,(r2/r).toFixed(6),flat].join('|');
      if(!cones.has(key)){
        let g=new T.CylinderGeometry(r2/r,1,1,n,1,false);
        if(flat){g=g.toNonIndexed();g.computeVertexNormals()}
        if(cones.size>512)cones.delete(cones.keys().next().value);
        cones.set(key,g);
      }
      return this.prim(cones.get(key),v.x,v.y,v.z,r,len||.001,r,c,q);
    }
    pill(a,b,r,c,r2=r,n=12){
      this.rod(a,b,r,c,r2,n);this.oval(...a,r,r,r,c,0,0,0,n);this.oval(...b,r2,r2,r2,c,0,0,0,n);return this;
    }
    ring(x,y,z,r,thick,c,rx=0,ry=0,rz=0,n=20){
      if(Batch.lite)n=Math.max(8,Math.ceil(n*.54));
      const k='t'+n+'-'+thick/r;
      if(!spheres.has(k))spheres.set(k,new T.TorusGeometry(1,thick/r,6,n));
      return this.prim(spheres.get(k),x,y,z,r,r,r,c,rotation(rx,ry,rz))
    }
    curve(path,r,c,n=8){
      const spline=new T.CatmullRomCurve3(path.map(p=>new V(...p)));
      const g=new T.TubeGeometry(spline,n,r,6,false);
      this.prim(g,0,0,0,1,1,1,c);
      for(let p of [path[0],path[path.length-1]])this.oval(...p,r,r,r,c,0,0,0,7);
      return this;
    }
    // Loft along Y, including offsets for cheeks, boot toes and swept ears.
    // Each ring is [elevation, radius X, radius Z, offset Z, colour, offset X].
    loft(x,y,z,rings,res=20){
      if(Batch.lite)res=Math.max(10,Math.ceil(res*.53));
      const off=this.p.length/3,rows=rings.map(([h,w,d,dz,c,dx])=>
        Array.from({length:res},(_,i)=>{
          const u=i*2*PI/res;
          return new V(x+(dx||0)+w*Math.sin(u),y+h,z+dz+d*Math.cos(u));
        }));
      for(let j=0;j<rows.length;j++){
        for(let i=0;i<res;i++){
          const right=(i+1)%res,left=(i+res-1)%res;
          const du=rows[j][right].clone().sub(rows[j][left]);
          const dv=rows[Math.min(j+1,rows.length-1)][i].clone().sub(rows[Math.max(j-1,0)][i]);
          const n=du.cross(dv).normalize();
          this.pt(rows[j][i].toArray(),n.toArray(),rings[j][4]);
          if(j+1<rows.length){
            const a=off+j*res+i,b=off+j*res+right;this.i.push(a,b,a+res,b,b+res,a+res);
          }
        }
      }
      return this;
    }
    geom(){
      const g=new T.BufferGeometry();
      for(const [name,a] of [['position',this.p],['color',this.c],['normal',this.n]])g.setAttribute(name,new T.Float32BufferAttribute(a,3));
      g.setIndex(this.i);g.computeBoundingSphere();return g;
    }
    bake(parent,name='part',x=0,y=0,z=0){
      const mesh=new T.Mesh(this.geom(),paint);mesh.position.set(x,y,z);mesh.name=name;parent?.add(mesh);return mesh;
    }
  }
  function group(parent,name,x=0,y=0,z=0){
    const g=new T.Group();g.name=name;g.position.set(x,y,z);if(parent)parent.add(g);return g;
  }
  function star(b,x,y,z,w,c){
    const v=[];
    for(let i=0;i<10;i++){const a=i*.2*PI,r=w*(i%2?.5:1);v.push([x+Math.sin(a)*r,y+Math.cos(a)*r,z])}
    for(let i=0;i<10;i++)b.face([x,y,z-.027],v[i],v[(i+1)%10],c);
  }
  function eyes(b,x,y,z,size=1){
    for(let s of [-1,1]){
      b.oval(s*x,y,z,.066*size,.094*size,.047*size,ink);
      b.oval(s*x-.016*size,y+.035*size,z-.043*size,.021*size,.023*size,.011*size,white);
    }
  }
  function ski(b,x,c,tipColor,gap=0){
    b.box(x,.066,gap,.205,.079,2.1,navy,0,0,0,.038);
    b.box(x,.102,gap,.208,.035,2.08,c,0,0,0,.016);
    b.box(x,.16,gap-1.19,.207,.075,.365,c,.33,0,0,.036);
    b.box(x,.225,gap-1.37,.204,.078,.16,tipColor,.49,0,0,.038);
    b.box(x,.126,gap+.98,.205,.07,.2,tipColor,-.19,0,0,.034);
    for(let i=0;i<3;i++)b.box(x,.124,gap-.76-i*.073,.193,.014,.038,white,0,.16);
    b.box(x,.125,gap+.75,.104,.02,.36,tipColor);
    for(const s of [-1,1]){
      b.box(x+.096*s,.093,gap,.014,.023,1.978,'#b8d9e6');
      b.box(x+.073*s,.133,gap+.713,.011,.009,.481,white);
      b.box(x+.063*s,.14,gap-.422,.035,.032,.135,tipColor);
    }
    for(let i=0;i<3;i++)b.box(x,.136,gap+.579+i*.118,.151,.009,.022,white,0,.14);
    b.box(x,.163,gap+.312,.176,.124,.181,navy,0,0,0,.032);
    b.box(x,.219,gap+.314,.127,.031,.107,'#b7effb',0,0,0,.015);
    b.box(x,.172,gap-.01,.195,.13,.51,ink,0,0,0,.047);
  }
  function visor(b,skin=0){
    // A bent, double-curved ski lens with a painted reflection of the ridgeline.
    function lens(w,h,z,c,f){
      const N=Batch.lite?23:52,M=Batch.lite?8:18;const off=b.p.length/3;
      for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
        const u=2*i/N-1,v=2*j/M-1,corn=Math.pow(1-Math.pow(Math.abs(u),3.4),.39);
        const xx=w*u, yy=.036+h*v*(.41+.59*corn)+.062*Math.exp(-u*u*43)*Math.max(0,-v);
        const zz=z+.228*u*u+.058*v*v;
        const p=[xx,yy,zz],n=new V(u*.95,v*.42,-1).normalize().toArray();
        const color=f?f(u,v):c;b.pt(p,n,color);
        if(i<N&&j<M){const a=off+j*(N+1)+i;b.i.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2)}
      }
    }
    lens(.544,.282,-.645,navy);lens(.517,.248,-.665,'#faffff');lens(.49,.222,-.68,null,(u,v)=>{
      const m=-.22+.085*Math.cos(20*u)+.18*Math.cos(6*u);
      if(v<m)return skin===1?[.16,.18+(v+1)*.22,.43+(v+1)*.25]:[.61+.28*(v+1),.075+.11*(v+1),.16];
      let k=.5+.5*v;let p=skin===1?[.06,.45+.5*k,.9+.1*k]:[1,.23+.59*k,.04+.12*k];
      const sheen=Math.max(0,Math.min(1,(.132-Math.abs(u+v*.139+.509))/.063),Math.min(1,(.052-Math.abs(u+v*.139+.294))/.046));
      p=p.map(v=>v*(1-.65*sheen)+.65*sheen);
      return p;
    });
    for(const s of [-1,1])b.oval(s*.493,.058,-.422,.071,.212,.072,navy,0,0,s*.016);
  }
  function twinkle(parent,x,y,z,r=1,style='cocoa'){
    const b=new Batch(),sides=[-1,1],color=style==='cocoa'?'#6a382c':style==='blue'?'#175378':'#0a706a';
    for(let s of sides){
      const X=s*x,rot=-s*.285;
      b.oval(X,0,z,.088*r,.124*r,.047*r,'#201c30',0,rot,0,20);
      b.oval(X,-.043*r,z-.019*r,.075*r,.074*r,.035*r,color,0,rot,0,16);
      b.oval(X,.009*r,z-.023*r,.079*r,.091*r,.039*r,'#17162b',0,rot,0,16);
      b.oval(X-.023*r,.051*r,z-.057*r,.032*r,.038*r,.014*r,'#ffffff',0,rot,-.22,14);
      b.oval(X+.039*r,-.016*r,z-.056*r,.014*r,.015*r,.01*r,'#fefff5',0,rot,0,8);
      b.oval(X-.01*r,-.076*r,z-.055*r,.035*r,.012*r,.012*r,style==='cocoa'?'#ffb479':'#6af8ec',0,rot,.07,12);
    }
    const m=b.bake(parent,'Sparkling eyes',0,y,0);parent.gaze=m;
    return m;
  }
  function blink(m,t){
    if(!m?.gaze)return;
    const phase=(t+.85)%4.63;
    m.gaze.scale.y=.069+.931*Math.min(1,Math.abs(phase-2.97)*10.3,Math.abs(phase-.07)*14);
  }
  function headGear(g,variant,accent){
    const b=new Batch();
    if(variant===1){
      // A relaxed capybara with soft earmuffs and a mandarin.
      b.loft(0,0,0,[[-.465,.025,.03,0,'#be6538'],[-.43,.358,.387,0,'#c87646'],[-.302,.511,.497,-.017,'#d18143'],[-.117,.586,.539,-.041,'#e59854'],[.103,.558,.505,-.02,'#e8a45e'],[.297,.492,.472,.004,'#e09a50'],[.428,.345,.361,0,'#d78c47'],[.482,.107,.142,0,'#e79d4d'],[.484,.01,.01,0,'#ffcc7b']],32);
      b.oval(0,-.159,-.466,.379,.246,.212,'#ffe1b0',0,0,0,22);
      for(let s of [-1,1]){
        b.oval(.387*s,.392,.056,.146,.171,.136,'#a45f32',0,0,-s*.46,18);
        b.oval(.39*s,.408,-.044,.101,.12,.07,'#6f3a31',0,0,-s*.46,16);
        b.oval(.548*s,-.048,.046,.137,.237,.261,'#127880');
        b.oval(.633*s,-.054,.044,.081,.181,.173,'#0bcdb4');
        b.oval(.699*s,-.055,.055,.036,.099,.112,'#ffce3d');
        for(let j=0;j<11;j++){
          const a=j*.571;
          b.oval(.619*s,-.046+.18*Math.cos(a),.051+.183*Math.sin(a),.072,.073,.073,'#30cfbb',0,0,0,9);
        }
        b.oval(.37*s,-.095,-.468,.079,.047,.025,'#ff956a',0,-s*.61);
        b.curve([[.225*s,.052,-.528],[.302*s,.033,-.509],[.391*s,.074,-.42]],.024,'#36222a');
        b.curve([[.251*s,.164,-.477],[.312*s,.186,-.44],[.36*s,.172,-.393]],.016,'#9e512e');
        b.curve([[.121*s,-.22,-.657],[.062*s,-.241,-.667],[0,-.212,-.674]],.013,'#69312b');
        for(let j=0;j<3;j++)b.oval(s*(.16+j*.04),-.14-.038*(j%2),-.647+j*.019,.012,.012,.009,'#b37b55',0,0,0,7);
      }
      b.oval(0,-.105,-.668,.136,.08,.044,'#4f2b2c');
      b.oval(-.035,-.081,-.711,.035,.012,.006,'#a36b52');
      b.rod([0,-.157,-.681],[0,-.219,-.676],.014,'#6f3d2b');
      b.oval(0,.614,-.04,.231,.19,.226,'#ff8814',0,0,0,24);
      b.oval(-.089,.706,-.206,.054,.017,.023,'#ffe062',.36,0,.47,12);
      b.rod([0,.796,-.04],[-.017,.856,-.037],.018,'#7a4e2c');
      b.oval(.124,.834,-.071,.171,.038,.078,'#39c868',0,.13,.32);
      for(let j=0;j<9;j++){
        const a=2*PI*j/9;
        b.oval(.141*Math.sin(a),.751,-.04+.147*Math.cos(a),.012,.013,.013,'#ffba32',0,0,0,7);
      }
      for(let j=-2;j<=2;j++)b.oval(j*.128,.083,.456-.022*j*j,.056,
        .133,.058,j%2?'#c57843':'#dc9354',.174,0,-j*.083,9);
      b.curve([[0,.807,-.073],[.102,.824,-.128],[.228,.879,-.08]],.007,'#ccf371');
      for(let j=0;j<3;j++)b.oval((j-1)*.076,.313,-.426-Math.abs(j-1)*.014,.021,.056,.014,'#ac6534',-.54,0,-.18,9);
      return b.bake(g,'Yuzu',0,1.771,-.147);
    }
    const hair=variant===0?'#552a28':'#473061',trim=variant===0?'#00baa6':'#d998ff';
    // The face is a sculpted cross-section; the lower rings widen into apple cheeks.
    b.oval(0,.028,.036,.571,.552,.553,hair,0,0,0,26);
    b.loft(0,0,0,[
      [-.483,.006,.007,-.172,'#f2895a'],[-.471,.167,.202,-.171,'#ffaa7f'],
      [-.414,.331,.348,-.143,'#ffc399'],[-.334,.464,.426,-.131,'#ffcca5'],
      [-.219,.527,.451,-.105,'#ffd0a9'],[-.115,.536,.468,-.105,'#ffd9b2'],
      [.022,.521,.472,-.108,'#ffddb4'],[.181,.489,.441,-.087,'#ffc59a'],
      [.327,.312,.31,-.045,'#f39b73'],[.399,.018,.012,0,'#e48d65']
    ],36);
    for(let s of [-1,1]){
      b.oval(s*.319,-.186,-.481,.103,.059,.029,'#ff8779',.152,-s*.64,-s*.13,16);
      for(let j=0;j<2;j++)b.oval(s*(.307+.041*j),-.177,-.516+.027*j,.011,.023,.013,'#ffbe99',0,-s*.57,-.38,10);
      b.curve([[s*.138,.051,-.571],[s*.208,.079,-.545],[s*.281,.057,-.505]],.019,hair);
      b.oval(s*.468,.051,-.294,.104,.181,.128,hair,0,-s*.54,-s*.18,16);
      b.oval(s*.423,.109,-.369,.12,.139,.101,'#6f392a',0,-s*.44,-s*.14,16);
    }
    // Rounded fringe, smile, tongue and a small button nose.
    b.oval(.02,.176,-.466,.287,.12,.121,hair,0,0,-.22,22);
    b.oval(-.26,.132,-.449,.172,.079,.104,hair,-.188,.609,-.486,18);
    b.oval(.269,.169,-.416,.176,.088,.107,hair,.145,-.327,.441,18);
    b.oval(0,-.184,-.57,.053,.038,.037,'#ffab88',0,0,0,16);
    b.oval(0,-.285,-.553,.091,.071,.024,'#632b30',-.31,0,0,20);
    b.oval(0,-.309,-.565,.064,.036,.013,'#ff7678',-.32);
    b.curve([[-.079,-.25,-.572],[0,-.246,-.578],[.076,-.251,-.571]],.012,'#732e32');
    // Shell, cuff, vent inset and padded side discs.
    b.loft(0,0,0,[
      [.035,.532,.457,.055,'#153355'],[.078,.596,.534,.036,'#172f51'],[.157,.627,.559,.024,'#364569'],
      [.303,.641,.564,.016,'#c9dff5'],[.429,.63,.571,.019,'#f5fbff'],[.531,.576,.535,.023,white],
      [.629,.473,.454,.021,white],[.71,.299,.301,.023,white],[.749,.156,.161,.021,white],[.757,.006,.006,.021,white]
    ],36);
    b.rod([0,.148,.009],[0,.328,.009],.64,navy,.643,36);
    b.rod([0,.194,.009],[0,.28,.009],.647,trim,.648,36);
    b.box(0,.236,.658,.289,.185,.062,navy,0,0,0,.03);
    for(let i=-1;i<=1;i++)b.box(.069*i,.235,.691,.037,.098,.014,white,0,0,-.364);
    for(let s of [-1,1]){
      b.oval(s*.571,-.002,.077,.106,.258,.273,navy,0,0,0,20);
      b.oval(s*.637,-.011,.068,.078,.189,.202,trim,0,0,0,18);
      b.oval(s*.685,-.019,.061,.053,.141,.143,'#ffaf27',0,0,0,18);
      b.oval(s*.716,-.013,.058,.027,.12,.118,'#ffce39',0,0,0,18);
      for(let a=0;a<3;a++)b.box(s*.744,-.01,.059,.012,.151,.022,'#fff6e0',a*PI/3);
      for(let j=0;j<2;j++)b.oval(s*(.248+j*.073),.665-.022*j,.178,.021,.018,.074,'#456985',-.39,0,-s*.413,14);
    }
    b.oval(0,.529,.069,.109,.236,.53,accent,-.044);
    // Rear helmet vents and the two curved welts stay readable at skiing distance.
    for(const s of [-1,1]){
      b.curve([[s*.123,.343,.576],[s*.123,.513,.556],[s*.116,.652,.432],[s*.092,.743,.191]],.019,trim,10);
      for(let k=0;k<3;k++){
        const a=s*(.43+.122*k);
        b.oval(.59*Math.sin(a),.418,.559*Math.cos(a)+.009,.028,.062,.017,'#355780',.22,a,.196*s,9);
        b.oval(.645*Math.sin(a+.34*s),.233,.648*Math.cos(a+.34*s)+.007,.023,.047,.017,'#fcffef',0,a+.34*s,-s*.349,8);
      }
      b.rod([s*.731,-.127,.054],[s*.731,.096,.054],.012,'#fff5c2');
    }
    b.oval(0,.467,.584,.118,.114,.026,navy,.169,0,0,16);
    star(b,0,.466,.614,.085,'#ffdf51');
    const head=b.bake(g,'Bunny hood',0,1.796,-.164);
    twinkle(head,.213,-.086,-.535,.966,'cocoa');
    const goggles=new Batch();visor(goggles,variant===2?1:0);
    const lens=goggles.bake(head,'Sunrise goggles',0,.282,-.036);
    lens.scale.set(1.074,.815,.99);lens.rotation.x=.085;
    head.ears=[];
    for(const s of [-1,1]){
      const ears=new Batch();
      ears.loft(0,0,0,[[-.046,.118,.085,0,'#accfe6'],[.1,.152,.103,.021,'#eefaff'],[.267,.149,.1,.062,white],[.388,.115,.082,.13,white],[.455,.073,.059,.178,white],[.486,.008,.009,.192,white]],18);
      ears.oval(0,.255,-.021,.083,.182,.036,variant===0?'#ff9b93':'#d293f8',.302,0,0,18);
      ears.oval(0,.251,.156,.077,.153,.019,variant===0?'#f9c8c0':'#e4c2ff',.308);
      for(let k=0;k<3;k++)ears.oval(.06*(k-1),.105+.008*(k%2),.094,.02,.029,.016,'#9cb7db',.261,0,0,8);
      const ear=ears.bake(head,'Fleece ear',s*.307,.621,-.016);
      ear.scale.set(1.077,1.344,1.024);
      ear.rotation.set(.24,0,-s*.256);head.ears.push(ear);
    }
    return head;
  }
  function skier(variant=0,riding=false){
    const g=group(null,['Niko','Yuzu','Niko Arctic'][variant]), body=group(g,'Torso',0,.91,0);
    const coat=[red,'#168c88','#8861ed'][variant], trim=[gold,'#ff7440',mint][variant];
    const pants='#193658',boot='#263955',b=new Batch();
    const skiG=group(g,'Skis');
    const boards=new Batch();
    for(const s of [-1,1]){
      ski(boards,s*.251,coat,trim);
      let x=.213*s;
      b.pill([x*.8,.94,.024],[x,.652,-.276],.173,pants,.159);
      b.pill([x,.65,-.276],[x*1.1,.327,-.04],.147,'#1a4064',.118);
      b.box(x*1.1,.307,-.08,.273,.243,.459,boot,0,0,0,.086);
      b.box(x*1.1,.212,-.095,.288,.069,.463,'#0c2034',0,0,0,.027);
      b.box(x*1.11,.36,-.174,.276,.083,.09,'#1accd1',.23,0,0,.031);
      b.box(x*1.11,.258,-.284,.274,.066,.045,white,0,0,0,.022);
      b.rod([x,.454,-.137],[x,.515,-.179],.156,trim,.152);
    }
    boards.bake(skiG,'Twin tips');skiG.visible=!riding;
    b.bake(g,'Boots and knees');
    const jacket=new Batch();
    jacket.oval(0,.047,.041,.347,.224,.279,pants);
    jacket.oval(0,.30,0,.416,.452,.355,coat,0,0,0,22);
    jacket.oval(0,.146,0,.428,.193,.349,coat,0,0,0,18);
    jacket.rod([0,.005,0],[0,.092,0],.357,navy,.378,20);
    jacket.box(0,.281,-.345,.044,.475,.023,navy,0,0,0,.01);
    jacket.box(0,.346,-.364,.019,.293,.014,white);
    for(let s of [-1,1]){
      jacket.box(s*.222,.153,-.30,.148,.043,.043,navy,0,-s*.46,s*.41,.02);
      jacket.oval(s*.297,.44,.009,.08,.277,.276,'#17536a',0,0,-s*.093);
    }
    jacket.oval(-.173,.41,-.319,.102,.096,.025,white,0,.37);
    star(jacket,-.174,.413,-.351,.072,coat);
    jacket.box(0,.32,.326,.582,.717,.353,'#123754',-.092,0,0,.136);
    jacket.box(0,.31,.423,.523,.609,.246,'#109691',-.1,0,0,.101);
    jacket.box(0,.23,.538,.435,.271,.119,'#1abdb0',-.1,0,0,.048);
    jacket.box(0,.46,.528,.456,.061,.059,trim,-.1,0,0,.026);
    jacket.box(0,.451,.566,.139,.102,.038,navy,0,0,0,.018);
    star(jacket,0,.229,.608,.095,white);
    // Zipper, webbing, a flask and a stitched two-tone patch on the pack.
    jacket.oval(0,.226,.605,.126,.115,.02,'#005770',0,0,0,16);
    star(jacket,0,.23,.63,.091,'#fff8b2');
    jacket.box(0,.45,.587,.077,.05,.012,gold);
    jacket.curve([[-.265,.317,.456],[-.25,.564,.431],[0,.638,.418],[.25,.564,.431],[.265,.317,.456]],.017,navy,12);
    for(const s of [-1,1]){
      jacket.box(s*.206,.367,.527,.041,.394,.056,'#0b6580',-.17,0,0,.019);
      jacket.box(s*.205,.304,.563,.054,.096,.027,trim,-.166,0,0,.013);
      jacket.box(s*.114,.094,.571,.104,.022,.012,'#68ebce');
      jacket.oval(.302*s,.194,.376,.072,.111,.11,'#006987');
      for(let j=0;j<3;j++)jacket.box(s*(.154-.057*j),.364,.57,.027,.012,.017,'#b4fff2');
    }
    jacket.rod([-.291,.241,.385],[-.291,.422,.385],.071,'#ff8031',.059);
    jacket.rod([-.291,.419,.385],[-.291,.472,.385],.06,'#ffea81');
    jacket.curve([[.249,.357,.475],[.29,.353,.541],[.298,.287,.556]],.011,'#fff2bd');
    jacket.ring(.296,.253,.554,.038,.011,gold);
    jacket.oval(0,.609,.05,.484,.213,.431,coat);
    jacket.oval(0,.647,-.074,.468,.167,.427,trim,.076);
    jacket.oval(0,.58,-.096,.446,.096,.427,trim,-.11);
    jacket.bake(body,'Anorak');
    const scarf=group(body,'Scarf',.334,.653,.161);
    let joint=scarf;scarf.links=[];
    for(let j=0;j<5;j++){
      const flag=new Batch();
      joint=group(joint,'Scarf fold',0,0,j?.277:0);scarf.links.push(joint);
      flag.box(0,0,.149,.235,.058,.326,trim,0,0,0,.027);
      for(const s of [-1,1])flag.box(.096*s,-.001,.146,.016,.063,.292,j===4?white:coat);
      if(j===4){
        for(let k=0;k<2;k++)flag.box(0,0,.069+k*.115,.238,.065,.042,white);
        for(let k=-2;k<=2;k++)flag.box(k*.046,-.009,.363,.027,.035,.158,trim,.109,k*.049);
      }
      flag.bake(joint,'Knitted cuff');
    }
    const head=headGear(body,variant,coat);head.position.y-=.91;
    const arms=[];
    for(let s of [-1,1]){
      const arm=group(body,s===1?'Right arm':'Left arm',s*.329,.463,.026);
      const a=new Batch();
      const ex=.262*s,fx=(riding?.102:.344)*s,fz=riding?-.649:-.405;
      a.pill([0,0,0],[ex,-.22,.003],.17,coat,.139);
      a.pill([ex,-.22,.003],[fx,-.28,fz*.78],.153,coat,.136);
      a.rod([ex,-.22,-.052],[mixN(ex,fx,.44),-.247,fz*.43],.158,white,.149);
      a.rod([fx,-.278,fz*.78],[fx,-.282,fz*.91],.137,trim,.132);
      a.oval(fx,-.274,fz,.138,.15,.173,navy);
      a.oval(fx-s*.103,-.22,fz-.024,.066,.094,.064,'#234b6b',-.267);
      if(!riding){
        a.rod([fx,-.13,fz-.13],[fx+s*.27,-1.04,1.005],.022,'#214368',.015);
        a.rod([fx,-.114,fz-.147],[fx+s*.058,-.455,fz+.231],.041,navy,.036);
        a.rod([fx,-.093,fz-.161],[fx,-.143,fz-.107],.042,trim);
        a.rod([fx+s*.24,-.956,.87],[fx+s*.254,-.985,.915],.094,trim,.08);
      }
      a.bake(arm,'Sleeve and mitten');arms.push(arm);
    }
    const refs={body,head,scarf,arms,skiG};
    g.userData={variant,riding};g.parts=refs;return g;
  }
  const mixN=(a,b,f)=>a+(b-a)*f;
  function pose(g,t,lean=0,air=0,hero=false,fast=false){
    const {body,head,scarf,arms}=g.parts;
    blink(head,t);
    head.ears?.forEach((ear,i)=>{
      ear.rotation.x=(i?-.116:-.29)+.084*Math.sin(t*4+i)+air*.25+(fast?.27:0);
      ear.rotation.z=(i?-1:1)*(.21+Math.sin(t*2.7+i)*.128)-lean*.21;
    });
    const pump=Math.sin(t*4)*.025;
    body.rotation.z=hero?-.24:-lean*.46;
    body.rotation.x=-(hero?.31:.22+Math.abs(lean)*.14+(fast?.19:0))+pump+air*.15;
    body.rotation.y=hero?.011:-lean*.22;
    body.position.y=.919+pump-air*.076;
    head.rotation.set((hero?.058:.199)+air*.11+Math.sin(t*1.6)*.029,hero?.323+Math.sin(t*.8)*.074:-lean*.21,hero?.066:lean*.11);
    scarf.rotation.set(.083*Math.sin(t*7)+.161,hero?.36:.764-.26*lean,.249*Math.cos(t*5));
    scarf.links.forEach((link,i)=>{
      const a=t*(fast?14:8)-i*.839;
      link.rotation.set(.127*Math.cos(a)+.018-.039*air,(i===0?.091:-.064)+.081*Math.sin(a*.7)-lean*.108,.144*Math.sin(a));
    });
    arms[0].rotation.set(hero?.76:-.06+.19*Math.cos(t*3.55),hero?.77:.25,-.19+air*-.91-lean*.26);
    arms[1].rotation.set(hero?.597:-.06-.19*Math.cos(t*3.55),-.22,.14+air*.91-lean*.26);
  }
  return {T,V,PI,Batch,paint,shaders,rgb,group,star,eyes,twinkle,blink,skier,pose,ski,white,navy,ink,snow,mint,red,gold};
})(typeof THREE==='undefined'?require('./vendor/three.min.js'):THREE);
if(typeof module!=='undefined')module.exports=Forms;
