/* Small, batched scenes along the route. Coordinates are in metres and align with the piste. */
const Vista=((A,R)=>{
  const {Batch:B,PI,star,white,navy,red,gold,mint,snow}=A;
  const {center,surface,random,hash}=R;
  const sides=[-1,1],sin=Math.sin,cos=Math.cos;
  const frost='#edfaff',cedar='#833e3a',wine='#993247',amber='#ffcc58',cypress='#16576c';
  function balloon(b,x,y,z,size,c,night=false){
    const a=new B(),n=22,rows=[[1.55,.41],[1.92,.59],[2.01,.62],[2.98,1.36],[4.49,2.269],[5.21,2.46],[6.01,2.48],[6.44,2.36],[7.21,1.97],[7.84,1.207],[8.17,.49],[8.21,.06]];
    for(let j=0;j<n;j++){
      const angle=j*PI*2/n;
      const col=j%2?c:night?'#fb8d42':'#fff2ce';
      for(let i=0;i<rows.length;i++){
        const [h,r]=rows[i],slope=(rows[Math.min(i+1,rows.length-1)][1]-rows[Math.max(i-1,0)][1])/
            (rows[Math.min(i+1,rows.length-1)][0]-rows[Math.max(i-1,0)][0]);
        const norm=1/Math.sqrt(1+slope*slope);
        for(let k=0;k<3;k++){
          const u=angle+PI*k/n,rad=r*(k===1?1:.986),tint=i===2||i===5||i===6||i===10?gold:col;
          const q=a.pt([rad*cos(u),h,rad*sin(u)],[norm*cos(u),-slope*norm,norm*sin(u)],tint);
          if(k&&i)a.i.push(q-4,q-1,q-3,q-3,q-1,q);
        }
      }
    }
    a.box(0,.37,0,.986,.71,.98,cedar);
    a.box(0,.67,0,1.085,.173,1.08,'#f4a045');
    for(const d of sides)for(const s of sides)a.rod([.481*d,.609,.48*s],[.431*d,1.899,.46*s],.031,navy);
    a.rod([0,1.483,0],[0,1.771,0],.442,navy,.534,12);
    a.oval(0,1.378,0,.155,.31,.163,'#fff7a0');
    // Preserve the painted panels and merge into the forest draw call.
    const offset=b.p.length/3;
    for(let i=0;i<a.p.length;i+=3){
      b.p.push(x+a.p[i]*size,y+a.p[i+1]*size,z+a.p[i+2]*size);
      b.n.push(a.n[i],a.n[i+1],a.n[i+2]);b.c.push(a.c[i],a.c[i+1],a.c[i+2]);
    }
    for(const i of a.i)b.i.push(i+offset);
  }
  function watch(b,x,y,z,sz){
    const u=sz;
    for(const d of sides)for(const s of sides){
      b.rod([x+d*1.355*u,y-1,z+s*u],[x+d*.966*u,y+u*5.19,z+s*.933*u],u*.137,cedar,u*.098,7);
      b.rod([x+d*1.253*u,y+u*.54,z+s*u],[x-d*1.102*u,y+u*2.6,z+s*u],u*.072,'#c17947');
      b.rod([x+d*1.136*u,y+u*2.59,z+s*u],[x-d*1.047*u,y+u*4.921,z+s*u],u*.081,'#aa623e');
    }
    b.box(x,y+5.1*u,z,3.465*u,.336*u,3.22*u,cedar);
    b.box(x,y+5.657*u,z,2.644*u,1.14*u,2.26*u,wine);
    b.box(x,y+5.821*u,z,2.667*u,.517*u,2.284*u,'#ffd35b');
    for(let i=-2;i<=2;i++)b.box(x+i*.564*u,y+5.823*u,z+u*1.157,u*.107,u*.72,.056*u,cedar);
    for(const [e,col] of [[0,red],[.144,snow]])b.rod([x,y+u*(6.1+e),z],[x,y+u*(7.39+e),z],u*2.434,col,u*.24,4,true);
    b.rod([x,y+u*7.16,z],[x,y+9.188*u,z],.061*u,navy);
    b.face([x,y+u*9.23,z],[x+2.02*u,y+8.72*u,z],[x,y+8.35*u,z],red);
  }
  function igloo(b,x,y,z,u){
    b.oval(x,y,z,3.742*u,3.339*u,3.14*u,'#b3e3ff',0,0,0,16);
    for(let k=0;k<4;k++){
      const t=k*.605+.25,r=Math.sqrt(1-(t/3.34)**2);
      b.rod([x,y+t*u,z],[x,y+(t+.054)*u,z],3.79*r*u,'#ebffff',3.775*r*u,16);
    }
    b.oval(x,y,z+u*2.867,1.564*u,1.862*u,1.238*u,'#79ccef',0,0,0,16);
    b.oval(x,y,z+u*3.314,1.232*u,1.635*u,.921*u,'#102d71',0,0,0,16);
    b.oval(x,y,z+u*3.526,.94*u,1.364*u,.79*u,'#ffd458',0,0,0,16);
    b.oval(x,y+2.96*u,z,1.994*u,.497*u,1.947*u,'#f5ffff');
  }
  function pavilion(b,x,y,z,h,light=false){
    const level=light?3:2,roof=light?'#463666':'#206679';
    for(let k=0;k<level;k++){
      const w=h*(1.135-.163*k),cy=y+h*.722*k;
      b.box(x,cy+h*.304,z,.997*w,.745*h,.94*w,'#ae3544');
      b.box(x,cy+h*.455,z,w*1.059,.294*h,w*.975,light?'#ffb636':'#fff3a8');
      for(let p=-2;p<=2;p++)b.box(x+p*.208*w,cy+h*.386,z+w*.497,.045*w,.527*h,.076*w,cedar);
      for(const d of sides)for(const s of sides){
        b.rod([x+s*.492*w,cy,z+d*.45*w],[x+s*.492*w,cy+h*.681,z+d*.45*w],w*.04,'#de3e41');
        b.oval(x+s*.612*w,cy+h*.51,z+d*.491*w,.063*w,.088*w,.063*w,'#ff603b',0,0,0,8);
        const e=[x+d*.853*w,cy+h*.809,z+s*.739*w];
        b.face([x,cy+h*1.047,z],[x+d*.833*w,cy+h*.632,z],e,roof);
        b.face([x,cy+h*1.047,z],e,[x,cy+h*.662,z+s*.768*w],roof);
        b.rod(e,[x,cy+h*.662,z+s*.768*w],.036*h,frost);
        b.rod(e,[x+d*.833*w,cy+h*.632,z],.038*h,snow);
        b.oval(...e,.045*h,.064*h,.045*h,gold,0,0,0,8);
      }
    }
    b.rod([x,y+h*level*.736,z],[x,y+h*(level*.736+.803),z],h*.067,gold,.02*h);
  }
  function clock(b,x,y,z,h){
    b.box(x,y+h*.319,z,h*.375,h*.842,h*.416,'#362a5b');
    for(let j=0;j<4;j++)for(const s of sides){
      b.box(x+s*h*.086,y+h*(.1+.112*j),z+h*.213,h*.042,h*.068,.11,'#ffc142');
      b.box(x+s*h*.19,y+h*(.1+.112*j),z,h*.018,h*.076,h*.05,'#ffee96');
    }
    b.box(x,y+.728*h,z,h*.439,h*.063,h*.488,'#905487');
    b.rod([x,y+.75*h,z],[x,y+1.187*h,z],.389*h,'#544384',.011*h,4,true);
    b.rod([x,y+.608*h,z+.206*h],[x,y+.608*h,z+.229*h],.11*h,'#ffe989',.11*h,18);
    b.ring(x,y+.608*h,z+.228*h,.118*h,.01*h,'#ffc544');
    b.rod([x,y+.608*h,z+.236*h],[x-.064*h,y+.652*h,z+.236*h],.01*h,navy);
    b.rod([x,y+.608*h,z+.236*h],[x+.011*h,y+.688*h,z+.236*h],.01*h,navy);
    b.oval(x,y+1.186*h,z,.022*h,.034*h,.022*h,amber);
  }
  function grove(b,sh,sample,m,i,dir,tier){
    const rng=random(i*7123+dir*116+42231),length=32;
    const at=(s,x)=>[center(s)+dir*x,surface(s,x*dir),-s];
    const along=i*length+12.5+7*rng(),near=11.103+1.237*rng(),rate=(i*dir+32)%4;
    // The same sight lines are open on every level. Additional foliage never enters the piste.
    const place=(i+dir*3+23)%5;
    if(place===2||tier>1&&place===0){
      const [x,y,z]=at(along,17.1+3.277*rng());
      if(m===1)watch(b,x,y-.56,z,1.1+rng()*.45);
      if(m===2)igloo(b,x,y-.511,z,1.352);
      if(m===3||m===4)pavilion(b,x,y-.979,z,5.433+rng()*1.37);
      if(m===5)clock(b,x,y-.41,z,13.6+rng()*7.2);
      if(m===6){
        const sky=y+9.24+4.8*rng();
        b.rod([x,sky-6.89,z],[x,sky,z],1.31,'#8caad2',5.26,8,true);
        b.oval(x,sky,z,5.76,1.67,4.523,'#fbfaff');
        Props.pine(b,x,sky+1.15,z,6.642,i,true);
        for(const d of sides)b.oval(x+4.33*d,sky-.75,z,2.79,1.34,2.94,'#e7f7ff');
      }
      if(m===0||m===1||m===2||m===5)sh.disk(x+2.41,z-1.275,5.167,3.6,.29,sample,.42,true);
    }
    if((m===0||m===6||m===5)&&((i+dir*2+98)%9===3||m===6&&dir===1&&i%4===0)){
      const [x,y,z]=at(along,19.5+7*rng());
      balloon(b,x,y+11+5.7*rng(),z,m===6?2.46:1.99,dir===1?'#f44646':'#0caccd',m===5);
    }
    if((m===1||m===2||m===6)&&rate!==0){
      // Rock spires on the outside of the trail, with wind-loaded snow shelves.
      const [x,y,z]=at(along+3,30+5*rng());
      for(let j=0;j<3;j++){
        const dx=x+2.2*dir*j,dz=z-4.91*j,h=9+rng()*13,w=4+1.956*rng();
        b.rod([dx,y-6,dz],[dx+dir,y+h,dz],w*1.531,m===1?'#9c6869':m===2?'#62aeef':'#a38cab',w*.57,7,true);
        b.oval(dx+dir,y+h,dz,w*.781,w*.319,w*.789,'#e0f5ff',.042,0,.153,10);
      }
    }
    const bits=[2,4,7,10][tier];
    for(let j=0;j<bits;j++){
      const [x,y,z]=at(i*32+(j+.731*rng())*32/bits,near+rng()*2.99);
      const r=.43+.864*rng();
      b.oval(x,y-.174,z,1.281*r,.521*r,2.064*r,'#d7ecfa',-.084,0,-.12*dir,7);
      if(tier>0){
        b.oval(x+.237*dir,y+.027,z,1.26*r,.417*r,1.747*r,'#f9fdff',-.078,0,-.13*dir,8);
        sh.disk(x+.14,z+.087,r*1.49,r*2.76,.24,sample,0,true);
      }
      if(j%3===0&&tier>0){
        const col=m===4?'#d75c8e':m===1?'#bc512e':m===5?'#725394':cypress;
        for(let k=-2;k<=2;k++){
          const size=r*(.943+.573*rng()),sx=x+.377*k,tx=x+.649*k,top=y+size*(1-.123*absN(k));
          b.rod([sx,y-.12,z],[tx,top,z-.265],.179*r,col,.041*r,5,true);
          b.oval(tx,top-.066,z-.231,.247*r,.129*r,.322*r,snow,0,.276*k,k*-.237,6);
          if(tier>1)b.oval(tx+.164,top-.235,z-.061,.096,.106,.093,m===3?'#ffd23e':'#ec4a3d',0,0,0,6);
        }
      }
    }
    if(tier>0&&rate%2===0){
      const [x,y,z]=at(along+5.2,11.842);
      if(m===2){
        Glacier.spray(b,x,y,z,.9+1.18*rng(),dir,Glacier.cold,i*6+dir,tier);
      }else if(m===3||m===4||m===5){
        b.rod([x,y-.332,z],[x,y+3.662,z],.142,cedar,.095);
        b.rod([x+dir*.284,y+3.487,z],[x-dir*.914,y+3.487,z],.093,cedar);
        b.rod([x+dir*.321,y+3.577,z],[x-dir*.983,y+3.588,z],.053,frost);
        b.rod([x-dir*.691,y+3.481,z],[x-dir*.691,y+3.069,z],.027,navy);
        b.oval(x-dir*.691,y+2.67,z,.424,.566,.394,m===4?'#ef5d6c':'#fd7635',0,0,0,12);
        for(let j=-1;j<=1;j++)b.rod([x-dir*.691,y+2.68+j*.381,z],[x-dir*.691,y+2.75+j*.381,z],j?.298:.422,amber);
        b.rod([x-dir*.691,y+2.162,z],[x-dir*.691,y+1.648,z],.036,red,.096);
      }else{
        b.rod([x,y-.287,z],[x,y+2.245,z],.094,cedar);
        Glacier.lantern(b,x,y+2.327,z,.874);
        b.oval(x,y+.011,z,.355,.253,.439,snow);
      }
    }
  }
  const absN=Math.abs;
  return {grove,balloon,pavilion};
})(Forms,Rush);
