/* Piste furniture, mountain villages, lift towers and pickup objects. */
const Props = ((A,R)=>{
  "use strict";
  const {T,V,PI,Batch,paint,group,star,white,navy,ink,snow,mint,red,gold}=A;
  const {random,hash,mix}=R;
  const side=[-1,1], tau=PI*2;
  function pine(b,x,y,z,h,seed=6,plain=false){
    const r=random(seed*83+667),far=plain===2,mid=!!plain;
    const n=far?9:mid?14:Batch.lite?18:22,layers=far?3:mid?4:4+(seed%3===0?1:0);
    const hue=Math.abs(seed)%4,leaf=['#187e77','#21788e','#25908c','#247478'][hue];
    const shade=['#12505c','#1c4765','#0d5967','#1a5366'][hue];
    const lean=(r()-.5)*h*.113,spread=.886+.254*r(),twist=r()*3;
    b.rod([x,y-.19*h,z],[x+.47*lean,y+.608*h,z],.048*h,'#79504a',.022*h,7,true);
    const profile=far?
      [[.13,-.053,shade,-.79],[1,0,leaf,.06],[.873,.145,shade,.28],[.955,.113,'#a8cae1',-.46],
       [.96,.242,'#f1faff',.44],[.559,.532,'#e2f2ff',.582],[.04,1,'#fffbee',.82]]:
      [[.1,-.073,shade,-.83],[.794,-.051,shade,-.53],[1,.015,leaf,.134],[.981,.089,leaf,.38],
       [.716,.33,shade,.53],[.783,.181,'#8fb7d4',-.82],[.953,.183,'#b7d6ee',-.46],
       [.985,.251,'#d5edff',.136],[.895,.364,'#f5fcff',.64],[.617,.491,'#edf9ff',.58],
       [.437,.645,'#e5f3ff',.512],[.241,.883,'#f5fcff',.657],[.121,.97,'#fcffff',.749],[.012,1,'#fffdf2',.98]];
    for(let j=0;j<layers;j++){
      const phase=r()*PI*2,t=j/(layers-1),top=j===layers-1,base=y+(.158+.513*t)*h;
      const rad=h*(.222-.118*t)*spread*(.927+.146*r()),dy=(top?.354:.392)*h;
      const count=far?4:5+(j%2);
      const outline=[];
      for(let k=0;k<n;k++){
        const u=PI*2*k/n+twist;
        const curl=.54*Math.cos(count*u+phase)+.31*Math.sin(u*3+phase*.72)+.156*Math.cos(7*u);
        outline.push([Math.cos(u),Math.sin(u),curl,1+.164*curl+.039*r()]);
      }
      const off=b.p.length/3;
      for(let l=0;l<profile.length;l++){
        const [w,d,c,f]=profile[l],nr=Math.sqrt(1-f*f);
        for(let k=0;k<n;k++){
          const [u,v,curl,stretch]=outline[k];
          const width=w*(1+(stretch-1)*Math.sqrt(w));
          const drop=curl*(.127*w*w+.024*w)+.014*Math.sin(3*phase+u*5)*w;
          const bend=lean*(.12+t*.741+.25*d);
          const col=A.rgb(c),ao=1-(l>4?.058:.104)*(1-curl)*w;
          b.pt([x+bend+u*width*rad,base+(d-drop)*dy,z+v*width*rad+lean*.16*t],
            [u*nr,f,v*nr],[col[0]*ao,col[1]*(.38+.62*ao),col[2]*(.67+.33*ao)]);
          if(l){
            const a=off+(l-1)*n+k,q=off+(l-1)*n+(k+1)%n;
            b.i.push(a,a+n,q,q,a+n,q+n);
          }
        }
      }
      if(!mid&&j<3){
        for(let k=0;k<4;k++){
          const az=phase+PI*.5*k,dx=Math.cos(az),dz=Math.sin(az);
          const p=[x+lean*t+.698*dx*rad,base+.136*dy,z+dz*rad*.74];
          const q=[x+lean*t+dx*rad*1.028,base-.026*dy,z+dz*rad*1.035];
          b.rod(p,q,rad*.145,leaf,rad*.022,6,true);
          b.oval(q[0]-.083*rad*dx,q[1]+.14*rad,q[2]-.083*rad*dz,.156*rad,.086*rad,.14*rad,snow,.115,az,.112,7);
        }
      }
    }
    if(!mid){
      const rad=h*.193;
      for(let i=-1;i<=1;i++)
        b.oval(x+i*rad*.639,y+.023*h,z+.029*h*i,.13*h,.063*h,.123*h,i?'#d9ecff':snow,0,0,0,8);
    }
  }
  function rock(b,x,y,z,size,id){
    for(const [c,...p] of Stones[id%Stones.length]){
      let v=p.map(([i,j,k])=>[x+i*size,y+j*size,z+k*size]);
      b.face(v[0],v[1],v[2],c,v[3]);
    }
    const r=random(35171+id*13);
    for(let k=0;k<5;k++){
      const theta=k*1.257+id,dx=Math.sin(theta),dz=Math.cos(theta);
      const a=.124+.224*r();
      b.oval(x+dx*size*1.129,y+size*.048,z+dz*size*1.038,size*a*1.137,size*a*.741,size*a,
        k%2?'#435980':'#5978a2',.197,theta,-.196,6);
      b.oval(x+dx*size*1.124,y+size*(.068+a*.477),z+dz*size*1.033,size*a,size*a*.376,size*a*.879,
        '#d3e9f9',0,theta,.081,7);
    }
  }
  function cabin(b,x,y,z,h,c='#ca3d2d'){
    const wood='#8a4130',trim='#5d3540';
    function block(a,d,l,w,q,p,col,rx=0,rz=0){b.box(x+a*h,y+d*h,z+l*h,w*h,q*h,p*h,col,rx,0,rz)}
    block(0,.32,0,1.17,.79,1.04,wood);
    for(let i=0;i<7;i++)block(0,.068+i*.093,0,1.19,.032,1.065,'#ac5836');
    block(0,.06,0,1.31,.186,1.16,'#8cabca');
    for(const s of side){
      b.face([x-.617*h,y+.683*h,z+s*.519*h],[x+.617*h,y+.683*h,z+s*.519*h],[x,y+1.122*h,z+s*.519*h],wood);
      block(s*.36,.921,0,.92,.13,1.35,c,0,-s*.574);
      block(s*.36,.995,0,.926,.113,1.37,'#eefaff',0,-s*.574);
      block(s*.523,.373,.548,.067,.737,.069,trim);
      block(s*.314,.433,.548,.308,.29,.054,trim);
      block(s*.314,.433,.583,.241,.216,.024,'#ffcd52');
      block(s*.314,.433,.599,.023,.219,.023,trim);
      block(s*.314,.433,.599,.237,.022,.023,trim);
      block(s*.314,.291,.591,.336,.052,.127,'#fffaff');
      for(let i=-1;i<=1;i++){
        block(s*.599,.413,i*.309,.065,.251,.217,trim);
        block(s*.639,.413,i*.309,.023,.194,.156,'#ffcd52');
      }
    }
    block(0,.353,.555,.231,.467,.081,trim);
    block(0,.327,.606,.173,.387,.038,'#e57937');
    block(0,.824,.54,.172,.164,.057,trim);
    block(0,.824,.581,.11,.108,.023,gold);
    block(.378,1.094,-.227,.149,.489,.187,'#754542');
    block(.378,1.335,-.227,.182,.085,.212,'#f7fbff');
    // Alpine bargeboards, shutters and a little timber balcony.
    for(const s of side){
      block(s*.363,.895,.69,.923,.05,.055,'#65303b',0,-s*.574);
      block(s*.363,.94,.715,.924,.019,.034,'#ffc468',0,-s*.574);
      for(let k=0;k<6;k++){
        const u=.125*k+.054,t=1.134-u*.653;
        block(u*s,t,.657,.048,.091,.189,trim,0,-s*.574);
        b.oval(x+u*h*s,y+(t+.107)*h,z+.662*h,.102*h,.059*h,.088*h,'#eefaff',0,0,-s*.4,7);
        if(k%2===0)b.rod([x+u*h*s,y+(t-.012)*h,z+.7*h],[x+u*h*s,y+(t-.131+.046*hash(k))*h,z+.7*h],.014*h,'#b7eeff',.002*h,5,true);
      }
      for(const dir of side){
        block(s*.314+dir*.166,.435,.615,.053,.279,.04,c);
        block(s*.314+dir*.166,.501,.641,.054,.025,.017,'#f6af64');
      }
      block(s*.313,.322,.638,.29,.037,.107,'#fffbec');
      block(s*.279,.474,.604,.087,.093,.018,'#fff29c');
      block(s*.313,.211,.744,.478,.056,.258,'#8a4541');
      for(let k=-2;k<=2;k++)block(s*.315+k*.098,.269,.836,.023,.108,.03,trim);
      block(s*.319,.333,.83,.519,.022,.049,'#ffeddf');
      for(let k=-1;k<=1;k++)block(s*.625,.274,.308*k,.145,.042,.263,'#d8f0fc');
    }
    block(0,.044,.679,.289,.047,.184,'#c2e3f6');
    b.ring(x,y+.827*h,z+.585*h,.093*h,.021*h,trim,0,0,0,12);
    b.oval(x+.045*h,y+.338*h,z+.635*h,.014*h,.014*h,.015*h,gold,0,0,0,6);
  }
  function gondola(){
    const t=group(null,'Cable car'),b=new Batch();
    b.box(0,-.38,0,2.21,1.176,1.841,'#f34028',0,0,0,.316);
    b.box(0,.332,0,2.174,.984,1.846,'#113960',0,0,0,.217);
    b.box(0,.843,0,2.238,.198,1.94,red,0,0,0,.076);
    b.box(0,.947,0,2.205,.125,1.906,'#fffaff',0,0,0,.058);
    b.box(0,-.876,0,2.041,.22,1.764,'#851a2f',0,0,0,.078);
    b.box(0,-.257,0,2.237,.099,1.862,'#fff6cd',0,0,0,.044);
    for(const s of side){
      b.box(.992*s,.324,0,.109,.893,1.846,red,0,0,0,.048);
      b.box(0,.302,.921*s,.104,.935,.067,red);
      b.box(.511*s,.41,.924,.718,.394,.026,'#216a8c');
      b.box(.595*s,.382,.944,.109,.498,.026,'#64b7df',0,0,-.43);
      b.box(1.072*s,.32,0,.089,.949,.113,red);
      b.rod([.702*s,.945,0],[0,1.53,0],.056,ink);
    }
    b.rod([0,1.514,0],[0,2.248,0],.071,ink);
    b.rod([-.371,2.242,0],[.371,2.242,0],.092,ink);
    for(const s of side){
      b.box(.526*s,.418,.952,.762,.509,.044,'#28668d',0,0,0,.019);
      for(const j of [0,1])b.box((.494+j*.142)*s,.418,.983,j?.05:.087,.476,.027,j?'#85c9e4':'#56aadc',0,0,-.38);
      b.box(s*.98,-.46,.466,.107,.274,.56,'#ae2331',0,0,0,.042);
      b.box(.574*s,-.803,.9,.307,.086,.06,'#ffda50',0,0,0,.026);
      b.rod([s*.856,1.036,.33],[s*.856,1.076,.33],.078,navy);
      b.rod([s*.856,1.062,.33],[s*.856,1.139,.33],.054,'#ffecd6');
    }
    b.oval(0,-.559,.916,.188,.188,.038,'#fff5b8');
    star(b,0,-.557,.965,.156,'#ed4524');
    b.bake(t,'Car');return t;
  }
  function flag(b,x,y,z,sign,style,scale=1){
    const h=2.65*scale,c=style?red:'#029fbb';
    b.rod([x,y-.26,z],[x,y+h,z],.043*scale,'#234a62',.038*scale,6);
    b.rod([x,y+.28*h,z],[x,y+.49*h,z],.049*scale,c,.049*scale,6);
    b.rod([x,y+.12*h,z],[x,y+.28*h,z],.049*scale,white,.049*scale,6);
    b.face([x,y+h,z],[x+sign*.98*scale,y+.909*h,z+.16],[x,y+.8*h,z],c);
    b.face([x+sign*.07*scale,y+.96*h,z+.034],[x+sign*.472*scale,y+.906*h,z+.103],[x+sign*.07*scale,y+.856*h,z+.034],white);
  }
  function coin(){
    const b=new Batch();
    b.rod([0,0,-.095],[0,0,.095],.44,'#fa8d12',.44,16,true);
    for(let s of side){
      b.rod([0,0,s*.091],[0,0,s*.115],.402,'#ffce20',.402,16);
      b.ring(0,0,s*.113,.364,.043,'#fff36b',0,0,0,16);
      star(b,0,0,s*.138,.277,'#ff9614');star(b,0,.034,s*.152,.233,'#fffbb3');
    }
    return b.bake(null,'Star token');
  }
  function ramp(){
    const b=new Batch(),x=2.36,z=5.8,h=1.28;
    for(const s of side){
      b.face([s*x,0,z],[s*x,h,0],[s*x,-.26,0],'#4a91b9',[s*x,-.24,z]);
      b.box(s*x,h*.5,z*.5,.14,.14,6.083,'#f46821',.215);
      b.box(s*(x-.181),h*.5,z*.5,.195,.138,6.083,'#fff6d3',.215);
    }
    b.face([-x,0,z],[x,0,z],[x,h,0],'#12b9c9',[-x,h,0]);
    b.box(0,h-.084,0,4.827,.171,.115,white);
    for(let k=1;k<15;k++){
      const u=k*z/15;
      for(const s of side){
        b.box(s*1.86,h-u*h/z+.031,u,.35,.023,.063,k%3?'#42e9e4':'#eeffff',.217,0,s*.025);
        if(k%2)b.box(s*2.398,(h-u*h/z)*.5-.057,u,.08,(h-u*h/z)*.68,.14,navy);
      }
    }
    for(let i=0;i<3;i++){
      const a=i*1.37+.44;const f=(x,z)=>[x,h-z*(h/z0)+.045,z],z0=z;
      for(let s of side)b.face(f(0,a),f(s*1.356,a+.79),f(s*1.356,a+1.284),i===2?'#e8fbfa':'#ffe44b',f(0,a+.52));
    }
    return b.bake(null,'Kicker');
  }
  function gate(){
    const b=new Batch();
    for(const s of side){
      b.box(s*3.1,2.03,0,.53,4.78,.561,'#168c96',0,0,0,.12);
      b.box(s*3.097,1.529,0,.536,2.893,.567,'#1ce0bc');
      b.box(s*3.103,.441,0,.642,1.094,.656,navy);
      for(let i=0;i<2;i++)b.box(s*3.093,1.65+i*.65,0,.565,.212,.606,white,0,0,-s*.273);
      b.box(s*2.473,4.469,0,2.087,.67,.61,'#028f92',0,0,-s*.53);
      b.rod([3.06*s,3.88,0],[3.06*s,5.649,0],.062,navy);
      b.face([s*3.06,5.579,0],[s*4.303,5.22,.28],[s*3.06,4.872,0],gold);
      for(const j of [1.24,3.098,3.562]){
        b.rod([s*3.103,j,0],[s*3.103,j+.114,0],.402,navy,.397,8);
        b.rod([s*3.103,j+.113,0],[s*3.103,j+.171,0],.392,'#fffdda',.387,8);
      }
      b.oval(s*3.106,.094,.14,.736,.296,.611,'#d6f1fc',0,0,0,9);
      b.oval(s*3.051,5.676,0,.143,.167,.137,'#fff3a6');
      b.oval(s*2.424,4.719,.235,.562,.11,.186,white,0,0,-s*.47,10);
    }
    b.box(0,4.912,0,4.44,.758,.671,'#066276',0,0,0,.152);
    b.box(0,5.316,0,4.529,.173,.702,'#e4fdff',0,0,0,.084);
    for(const s of side)for(let j=0;j<4;j++)b.oval(s*(1.148+j*.239),4.944,.363,.071,.071,.04,j%2?mint:'#fff5ac',0,0,0,8);
    for(let i=-1;i<=1;i++)for(let s of side)b.box(i*1.105+s*.18,4.94,.355,.453,.134,.061,'#ffed6c',0,0,-s*.515);
    return b.bake(null,'Slalom gate');
  }
  function make(k,i=0){
    if(k==='coin')return coin();
    if(k==='ramp')return ramp();
    if(k==='gate')return gate();
    const b=new Batch();
    if(k==='tree')pine(b,0,0,0,5.26,i);
    if(k==='rock')rock(b,0,0,0,1,i);
    if(k==='log'){
      b.rod([-2.618,.397,0],[2.618,.397,0],.502,'#87402b',.456,10,true);
      b.rod([-2.499,.646,0],[2.39,.645,0],.325,snow,.302,9,true);
      for(let j=0;j<10;j++){
        const x=-2.16+.464*j,u=.411+.193*hash(j);
        b.oval(x,.754,.009,u,.224+.19*hash(j+51),.414,white,0,0,.083*Math.sin(j),10);
        b.box(x,.309,.484,.198+.151*hash(j+3),.057,.031,j%2?'#b66439':'#692f35',0,0,.174*Math.cos(j));
      }
      b.rod([.728,.692,0],[1.021,1.209,.253],.145,'#915137',.091,8);
      b.oval(1.012,1.216,.257,.123,.079,.107,snow);
      b.ring(-.54,.418,.48,.113,.024,'#572b35',0,0,0,12);
      b.ring(-.54,.418,.481,.059,.014,'#e08649',0,0,0,12);
      for(const s of side){
        b.rod([s*2.614,.395,0],[s*2.63,.395,0],.357,'#e19b51');
        b.rod([s*2.624,.395,0],[s*2.645,.395,0],.233,'#a65f36');
        b.rod([s*1.701,.403,0],[s*1.983,.456,0],.511,'#f2462a');
        b.rod([s*1.574,.403,0],[s*1.701,.403,0],.512,white);
      }
    }
    return b.bake(null,k);
  }
  return {pine,rock,cabin,flag,gondola,make};
})(Forms,Rush);
