/* Piste furniture, mountain villages, lift towers and pickup objects. */
const Props = ((A,R)=>{
  "use strict";
  const {T,V,PI,Batch,paint,group,star,white,navy,ink,snow,mint,red,gold}=A;
  const {random,hash,mix}=R;
  const side=[-1,1], tau=PI*2;
  function pine(b,x,y,z,h,seed=6,plain=false){
    const r=random(seed*83+667),n=plain===2?6:plain?8:Batch.lite?12:19;
    const layers=plain?3:4,high=seed%2?'#25787c':'#21838a',low=seed%2?'#145064':'#17546a';
    b.rod([x,y-.144*h,z],[x,y+.53*h,z],.038*h,'#88574d',.018*h,6,true);
    // Eased snow caps bulge over the edge of darker branches.
    for(let j=0;j<layers;j++){
      const phase=r()*PI, t=j/(layers-1),y0=y+(.176+.523*t)*h,rad=h*(.226-.104*t)*(.96+.089*r()),dy=(j===layers-1?.32:.421)*h;
      const rows=plain===2?[
        [1,0,high,.21],[.921,.132,low,.29],[.89,.147,'#d8eaff',.55],[.016,1,'#fff9ff',.54]
      ]:plain?[
        [.17,-.049,low,-.54],[1,0,high,.18],[.902,.134,low,.27],[.91,.15,'#bedcf4',.38],[.834,.234,'#f4faff',.47],[.027,1,'#fff9ff',.64]
      ]:[
        [.104,-.082,low,-.81],[.847,-.058,low,-.5],[.99,-.013,high,.19],[.982,.056,high,.45],
        [.746,.234,low,.46],[.872,.109,'#9ec5e3',-.43],[.925,.157,'#d1e8fb',.048],
        [.902,.229,'#e8f8ff',.59],[.581,.485,'#edf9ff',.65],[.233,.849,'#f4faff',.49],[.102,.97,'#fffef3',.68],[.002,1,'#fffef3',.97]
      ];
      const stations=[];
      for(let i=0;i<n;i++){
        const u=2*PI*i/n,base=Math.sin(5*u+phase)+.48*Math.sin(3*u+.91*phase)+.31*Math.sin(8*u-phase);
        stations.push([Math.cos(u),Math.sin(u),base,1+base*.032+.023*r()]);
      }
      let off=b.p.length/3;
      for(let k=0;k<rows.length;k++){
        let [w,d,c,f]=rows[k];let nr=Math.sqrt(Math.max(0,1-f*f));
        for(let a=0;a<n;a++){
          const [u,v,fleck,stretch]=stations[a],radial=w*stretch;
          const drop=(.088*fleck-.018)*Math.min(1,w*w+.064);
          b.pt([x+u*radial*rad,y0+(d-drop)*dy,z+v*radial*rad],[u*nr,f,v*nr],c);
          if(k>0){
            const m=off+(k-1)*n+a,l=off+(k-1)*n+(a+1)%n;
            b.i.push(m,m+n,l,l,m+n,l+n);
          }
        }
      }
    }
    if(!plain){
      const rad=h*.193;
      for(let i=-1;i<=1;i++){
        b.oval(x+i*rad*.44,y+.038*h,z+.056*h*i,.109*h,.061*h,.112*h,i?'#daeaf9':snow,0,0,0,8);
      }
    }
  }
  function rock(b,x,y,z,size,id){
    for(const [c,...p] of Stones[id%Stones.length]){
      let v=p.map(([i,j,k])=>[x+i*size,y+j*size,z+k*size]);
      b.face(v[0],v[1],v[2],c,v[3]);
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
    }
    b.box(0,4.912,0,4.44,.758,.671,'#066276',0,0,0,.152);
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
