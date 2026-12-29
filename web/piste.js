/* Physical route signs, multi-level shortcuts and special weather pieces. */
const Summit=((A,R)=>{
  const {T,Batch:B,group,white,navy,mint,snow,gold,red,star,PI}=A;
  const {hash,pitch,heading,center,surface}=R;
  const sides=[-1,1],ice='#82e5ff';
  function sign(o){
    const g=group(null,'Piste marker'),b=new B();
    b.rod([0,-.37,0],[0,4.33,0],.128,navy);
    b.rod([0,1.29,0],[0,2.19,0],.151,gold);
    b.box(0,3.731,0,4.23,1.972,.291,navy,0,0,0,.129);
    b.box(0,4.783,0,4.263,.202,.443,snow,0,0,0,.097);
    for(const side of sides){
      b.oval(side*1.846,4.879,.045,.442,.151,.269,'#f6ffff',0,0,side*.027,10);
      b.rod([1.464*side,2.719,.089],[1.539*side,2.323,.124],.099,'#bbecfe',.008,6);
    }
    b.oval(0,.075,0,.692,.264,.601,'#dcf2ff',0,0,0,9);
    b.bake(g,'Pole');
    const canvas=document.createElement('canvas');canvas.width=384;canvas.height=172;
    const ctx=canvas.getContext('2d'),map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const plaque=new T.Mesh(new T.PlaneGeometry(4,1.78),new T.MeshBasicMaterial({map}));
    plaque.position.set(0,3.731,.155);g.add(plaque);
    g.mark=obj=>{
      const post=obj.k==='post',ride=obj.arg==='ride';
      const paint=ctx.createLinearGradient(0,0,0,172);
      paint.addColorStop(0,post?'#2e6981':ride?'#fff094':'#fa7547');
      paint.addColorStop(1,post?'#102c50':ride?'#ffad1f':'#b22d20');
      ctx.fillStyle=paint;ctx.fillRect(0,0,384,172);ctx.lineWidth=5;ctx.strokeStyle=ride?'#fff6d4':'#fff2d1';
      ctx.beginPath();if(ctx.roundRect)ctx.roundRect(8,8,368,156,14);else ctx.rect(8,8,368,156);ctx.stroke();
      for(const x of [29,355]){
        ctx.beginPath();ctx.arc(x,85,8,0,2*PI);ctx.fillStyle=ride?'#7a5024':'#6d382f';ctx.fill();
        ctx.beginPath();ctx.arc(x-1,82,4,0,2*PI);ctx.fillStyle='#fffdeb';ctx.fill();
      }
      ctx.fillStyle=ride?'#102c50':'#fff7e0';ctx.textBaseline='middle';ctx.textAlign='center';
      ctx.font='900 '+(post?83:69)+'px "Microsoft YaHei UI",sans-serif';
      const label=post?obj.arg+' m':ride?R.rides[obj.info].short:({hut:'暖屋',garage:'车库',ice:'薄冰',ramp:'飞跃',cave:'低洞'}[obj.arg]||'雪道');
      ctx.fillText(label,192,92,303);
      map.needsUpdate=true;
    };
    return g;
  }
  function lodge(kind){
    const b=new B(),g=group(null,'Waystation'),trim=kind===1?'#e74731':'#fdae28';
    for(let d of sides){
      b.box(3.415*d,1.818,0,1.01,4.541,4.796,'#733c31');
      for(let j=0;j<8;j++)b.box(3.432*d,.218+j*.483,0,1.124,.158,4.865,'#a85a36');
      b.box(3.323*d,1.98,2.443,.766,3.863,.156,'#532f37');
      for(let j=0;j<3;j++)b.box(3.319*d,1.041+j*.94,2.581,.573,.746,.157,'#ffd159');
      b.box(2.079*d,4.794,0,4.776,.551,5.384,trim,0,0,-d*.342);
      b.box(2.079*d,5.086,0,4.926,.232,5.544,snow,0,0,-d*.342);
      b.rod([d*2.744,0,2.331],[d*2.744,3.752,2.331],.082,ice);
      b.rod([d*2.74,0,-2.214],[d*2.74,3.861,-2.214],.07,ice);
      for(let j=0;j<4;j++)b.oval(d*(.289+j*.603),3.517,2.447,.103,.124,.118,j%2?'#fffdda':'#ffe538',0,0,0,8);
      b.face([0,5.611,d*2.411],[-3.91,4.126,d*2.411],[3.939,4.126,d*2.411],'#803c30');
    }
    b.box(0,3.931,0,7.157,.701,4.914,'#703328');
    b.box(0,4.23,2.581,3.741,1.118,.24,trim,0,0,0,.118);
    if(kind===1){
      b.box(.114,4.187,2.727,1.28,.33,.106,white);
      b.box(-.47,4.402,2.732,.53,.339,.096,white,0,0,.188);
      b.box(-.76,3.972,2.745,.948,.096,.137,navy);
      b.box(.483,3.988,2.744,.779,.178,.13,navy);
      b.box(-.202,4.571,2.777,.081,.272,.091,navy,0,0,-.417);
    }else for(let q=-1;q<=1;q++)star(b,q*.817,4.28,2.771,.369,'#fffbc7');
    b.box(2.71,5.224,-.592,.771,2.101,.838,'#783e32');
    b.box(2.71,6.278,-.592,.87,.21,.966,snow);
    for(const s of sides){
      for(let k=0;k<5;k++){
        const x=s*(k+.51)*.818,y=5.653-.347*Math.abs(x);
        b.oval(x,y+.159,2.65,.727,.217,.449,'#fcfeff',0,0,-s*.318,10);
        if(k>1)b.rod([x,y+.046,2.731],[x,y-.538+.116*(k%2),2.718],.077,'#a8edff',.008,6);
      }
      b.box(3.366*s,.216,2.463,1.198,.664,.386,navy,0,0,0,.071);
      b.oval(3.572*s,.152,2.718,.746,.381,.658,snow,0,0,0,10);
      b.box(3.37*s,1.86,2.684,.093,2.706,.057,'#8f4d33');
      if(typeof Glacier!=='undefined')Glacier.lantern(b,s*2.622,3.107,2.873,.82);
      for(let j=0;j<7;j++)b.oval((3.046+.746*(j%2))*s,.691+j*.406,2.54,.108,.105,.091,'#e29554',0,0,0,7);
    }
    b.bake(g,'Arch');return g;
  }
  function special(o,tier=1){
    const {k,arg}=o,b=new B();
    if(k==='sign'||k==='post')return sign(o);
    if(k==='hut')return lodge(arg);
    if(k==='cave')return Glacier.make(tier);
    if(k==='icicle')return Glacier.icicles();
    if(k==='cloud'){
      for(let j=0;j<14;j++){
        const a=TAU(j/14);
        b.oval(2.429*Math.sin(a),-.461-.173*hash(j),3.644*Math.cos(a),1.011,.654,1.479,j%2?snow:white,0,0,0,9);
      }
      b.oval(0,-.33,0,3.309,.465,4.415,white,0,0,0,16);
      b.ring(0,.106,0,1.448,.086,'#ffcb37',PI/2);
    }else if(k==='ice'){
      const start=b.pt([0,.146,0],[0,1,0],'#348dc2');
      const n=31,edges=[];
      for(let j=0;j<n;j++){
        const a=j*PI*2/n,c=Math.cos(a),s=Math.sin(a),r=.93+.112*hash(617+j);
        const x=3.538*Math.sign(c)*Math.pow(Math.abs(c),.684)*r,z=4.069*Math.sign(s)*Math.pow(Math.abs(s),.729)*r;
        const i=b.pt([x,.114,z],[.06*c,1,.06*s],j%2?'#7eeee7':'#4abbee');
        b.i.push(start,i,j===n-1?start+1:i+1);edges.push([x,.102,z]);
      }
      for(let j=0;j<n;j++){
        const p=edges[j],q=edges[(j+1)%n];b.rod(p,q,.083,'#befbff',.071,5,true);
        if(j%3===0)b.oval(...p,.208,.146,.27,white,0,.294,0,7);
        if(j%4===1){
          const a=[p[0]*.72,.142,p[2]*.781],v=[p[0]*.312,.153,p[2]*.42];
          b.rod(p,a,.044,'#e2ffff',.021,5,true);b.rod(a,v,.027,'#d4fbff',.011,5,true);
          b.rod(a,[a[0]-.334,.147,a[2]+.36],.019,white,.006,4,true);
        }
      }
      for(let j=0;j<24;j++){
        const x=hash(j+178)*4.98-2.49,z=hash(j+201)*5.85-2.92;
        b.oval(x,.161,z,.168+.19*hash(j+94),.014,.044,j%2?'#79dff5':'#c6fbff',0,.461,0,6);
      }
    }else if(k==='ball'){
      b.oval(0,1.157,0,1.133,1.136,1.115,'#edfaff',0,0,0,18);
      b.ring(0,1.155,.964,.522,.079,'#38c7fa');
      for(let j=0;j<3;j++)b.box(.703-j*.09,1.67-j*.441,.866,.42,.18,.16,'#8ed8ff',0,.387,-.3);
      star(b,0,1.154,1.176,.312,gold);
    }else if(k==='chest'){
      b.box(0,0,0,1.162,.756,.85,'#b65b2d',0,0,0,.103);
      b.box(0,.259,0,1.196,.311,.873,gold,0,0,0,.071);
      for(const d of sides){
        b.box(d*.358,0,0,.092,.85,.939,'#ffe275');
        for(let j=0;j<3;j++)b.oval(d*(.717+.173*j),.161+.158*j,.041,.431,.131,.172,'#fffdf2',0,0,d*.562,12);
      }
      b.box(0,0,.49,.243,.313,.151,gold);
    }else return null;
    return b.bake(null,k);
  }
  const TAU=x=>2*PI*x;
  function placeTunnel(root,o,sim,rear){
    root.place(o,sim,rear);
  }
  function biome(b,m,x,y,z,h,key,tier=1){
    if(m===3){
      for(let j=0;j<(tier<2?3:4);j++){
        const a=x+(j-1)*.563,lean=(j-1)*.794,dy=h*(.703+hash(key+j*313)*.378);
        const base=[a,y-.391,z+.127*j];
        b.rod(base,[a+lean,y+dy,base[2]],.137,j%2?'#47a980':'#177467',.069,7);
        for(let k=0;k<5;k++){
          const u=.141+.164*k,px=a+lean*u,py=y+dy*u,pz=base[2],d=k%2?1:-1;
          b.rod([px,py,pz],[px+.008,py+.087,pz],.149,'#8acc86',.146,6);
          if(k<1)continue;
          const l=.862+.644*hash(key*21+k*91);
          b.rod([px,py,pz],[px+d*l,py+l*.469,pz-.286],.042,'#2b866d',.024,6);
          for(let v=0;v<(tier?4:2);v++){
            const e=px+d*l*(.31+v*.21),q=py+l*(.168+.098*v),s=v%2?1:-1;
            b.face([e,q,pz],[e+d*.423,q+s*.347,pz-.416],[e+d*l*.846,q+s*.46,pz-.337],v%2?'#58bf86':'#2c9167',[e+d*.463,q+s*.169,pz-.419]);
          }
          if(k===3)b.oval(px+d*l*.561,py+l*.356,pz-.141,l*.512,.127,.224,snow,0,.116,d*.364,7);
        }
      }return true;
    }
    if(m===4){
      const high=h*.85,lean=hash(key*59)-.562;
      b.rod([x,y-.85,z],[x+lean,y+high*.437,z+.18],.321,'#6b3943',.213,7);
      for(let j=0;j<(tier?6:4);j++){
        const a=j*2.31,u=x+Math.sin(a)*h*.195,v=y+high*(.61+.311*hash(key*5+j)),f=z+h*.164*Math.cos(a);
        const q=[x+lean+(u-x)*.743,v-h*.21,.46*f+.54*z];
        b.rod([x+lean,y+high*.422,z+.18],q,.171,'#5b3446',.124,7);
        b.rod(q,[u,v,f],.121,'#773945',.069,6);
        const r=.138*h;
        for(let k=0;k<(tier>1?4:2);k++){
          const s=k*2.136+.83*j,l=u+.652*r*Math.cos(s),w=f+.529*r*Math.sin(s),m=v+.199*r*k;
          b.oval(l,m,w,r,r*.826,r*.932,['#ef759b','#ff96ad','#ffbfcb','#ffdae0'][k],0,0,.084,9);
          if(k===1||k===3)b.oval(l,m+r*.598,w,r*.926,r*.379,r*.874,'#fff1ed',0,0,.077,9);
        }
        if(tier>=2&&j%2===0)for(let k=0;k<7;k++)
          b.oval(u+r*(hash(key+k)*2-1),v-r*.629+.624*r*hash(k+key*7),f+r*.635,.172,.153,.13,'#ffe6de',0,0,0,6);
        if(j===3&&key%3===0){
          b.rod([u,v,f],[u,v-r-1.18,f],.025,navy);
          b.oval(u,v-r-1.339,f,.331,.421,.331,'#ff4b31');
          b.ring(u,v-r-1.339,f,.335,.026,gold,PI/2);
        }
      }return true;
    }
    if(m===5&&key%3!==0){
      const w=h*.436;
      b.box(x,y+h*.356,z,w,h*.946,w*.918,key%2?'#493267':'#333062');
      b.rod([x,y+h*.796,z],[x,y+h*1.259,z],h*.411,'#633b78',.064,4,true);
      b.box(x,y+h*.79,z,w*1.229,h*.044,w*1.164,'#bcb5df');
      b.oval(x,y+h*1.233,z,.23,.279,.23,gold,0,0,0,8);
      for(let j=0;j<4;j++)for(let d of sides){
        const cy=y+h*(.117+j*.169),lit=hash(key*109+8*j+d)>.179;
        b.box(x+d*h*.084,cy,z+w*.471,h*.069,h*.103,.153,lit?'#ffc644':'#322043');
        if(tier)b.box(x+d*h*.084,cy,z+w*.487,h*.074,h*.017,.194,'#803c53');
        b.box(x+d*w*.511,cy,z,h*.015,h*.102,h*.074,'#ffbd2c');
      }
      b.box(x,y+h*.037,z,.46*h,.141*h,.462*h,'#6c5383');
      return true;
    }
    if(m===2&&key%3===0&&typeof Glacier!=='undefined'){
      Glacier.spray(b,x,y-.327,z,Math.min(h*.319,4.15),key%2?1:-1,key%2?Glacier.deep:Glacier.cold,key,tier);
      b.oval(x,y,z,h*.183,h*.126,h*.141,'#dfefff',0,0,.153,9);
      return true;
    }
    return false;
  }
  return {special,placeTunnel,biome};
})(Forms,Rush);
