/* Equipment, team seats, flight harnesses and kinetic feedback in skier coordinates. */
const Caravan=((A,R,C)=>{
  const {Batch:B,T,PI,group,snow,gold,red,mint,navy,white,star}=A;
  const {wing,vehicle,teamSlot,clamp,damp}=R;
  const tones=['','#ffe442','#ff6834','#19dbff'];
  function starter(){
    const b=new B();
    b.box(0,.302,.042,1.371,.297,2.73,'#ff7631',0,0,0,.138);
    b.box(0,.441,.161,1.31,.137,2.28,'#e54f27',0,0,0,.066);
    for(const d of [-1,1]){
      b.box(.546*d,.117,0,.154,.153,2.888,navy,0,0,0,.059);
      b.box(.546*d,.257,-1.517,.16,.157,.474,gold,.616,0,0,.064);
      b.rod([.486*d,.33,-1.346],[d*.499,.826,-1.486],.073,red);
    }
    b.box(0,.638,1.052,1.19,.582,.359,'#0e739a',0,0,0,.103);
    b.box(0,.645,1.248,.395,.128,.038,white);
    b.box(0,.648,1.251,.146,.409,.041,white);
    return b;
  }
  function rocket(){
    const b=new B();
    for(let k of [-1,1]){
      b.rod([k*.44,.735,.384],[k*.44,1.766,.384],.23,'#f33b36',.202,14);
      b.rod([k*.44,1.735,.384],[k*.44,2.171,.384],.223,gold,.029,14);
      b.rod([k*.44,.567,.384],[k*.44,.861,.384],.223,navy,.134);
      b.rod([k*.44,1,.384],[k*.44,1.253,.384],.231,white);
      b.rod([k*.44,.588,.387],[k*.44,-.265,.651],.146,'#34e9fd',.006);
    }
    return b;
  }
  function suit(){
    const b=new B();
    for(let s of [-1,1])for(let i=0;i<4;i++){
      b.oval(s*(1.139-i*.107),.964,.217+i*.181,.782-.086*i,.081,.186,i%2?snow:mint,0,-s*.394,s*.205);
      b.oval(s*(1.842-i*.196),1.107,.539+i*.146,.103,.055,.106,gold);
    }
    return b;
  }
  function glass(g,ice){
    const obj=ice?new T.BoxGeometry(2.612,3.092,2.8):new T.SphereGeometry(1.93,18,13);
    const mesh=new T.Mesh(obj,new T.MeshBasicMaterial({color:ice?'#47ddff':'#effaff',opacity:ice?.357:.636,transparent:true,depthWrite:false}));
    const wire=new T.LineSegments(new T.EdgesGeometry(obj,ice?1:24),new T.LineBasicMaterial({color:'#deffff',transparent:true,opacity:.854,depthWrite:false}));
    mesh.add(wire);g.add(mesh);
    if(!ice){
      const b=new B();for(let j=0;j<26;j++){
        const a=j*.928,k=.08+R.hash(j)*2.86;
        b.oval(1.813*Math.sin(a)*Math.sin(k),1.813*Math.cos(k),1.813*Math.cos(a)*Math.sin(k),.277,.301,.253,j%2?snow:white,0,0,0,7);
      }b.bake(mesh,'Rolling powder');
    }else for(let i=0;i<4;i++){
      const b=new B();const x=i*.54-.852;
      b.curve([[x,-1.35,1.413],[x-.245,-.87,1.413],[x+.137,-.49,1.413],[x-.053,.267,1.413],[x+.142,1.171,1.413]],.037,white,8);
      b.bake(mesh,'Crack');
    }
    return mesh;
  }
  function streamer(g){
    const chain=group(g,'Starfall scarf');let p=chain;
    chain.links=[];
    for(let j=0;j<7;j++){
      const node=group(p,'Woven bend',0,0,j?.247:0);
      const b=new B();b.box(0,0,.124,.206,.033,.27,j===5?white:mint,0,0,0,.013);
      if(j===6)for(let i=0;i<4;i++)b.box(i*.052-.074,0,.316,.023,.027,.123,gold);
      b.bake(node,'Weave');chain.links.push(node);p=node;
    }
    return chain;
  }
  class Gear{
    constructor(rig){
      this.rig=rig;this.members=new Map();
      this.sled=starter().bake(rig,'First patrol');
      this.jet=rocket().bake(rig,'Recovery rockets');
      this.wings=suit().bake(rig,'Silver wings');
      this.scarf=streamer(rig);this.ball=glass(rig,false);this.ice=glass(rig,true);
      this.harness=new B().rod([-.087,1.93,-.064],[-.636,3.149,-.085],.027,navy)
        .rod([.087,1.93,-.064],[.636,3.149,-.085],.027,navy).bake(rig,'Harness');
      const stretcher=new B();
      stretcher.box(0,.619,1.535,1.991,.186,1.224,navy,0,0,0,.082);
      stretcher.box(0,.622,2.166,1.851,.198,.139,'#b32936',0,0,0,.054);
      stretcher.box(0,.602,2.242,.481,.152,.053,'#183654',0,0,0,.026);
      for(let j=-1;j<=1;j++)stretcher.box(j*.117,.602,2.278,.061,.09,.033,gold,0,0,-.48);
      for(let k of [-1,1]){
        stretcher.box(k*.464,.736,1.551,.867,.124,.949,'#34466f',0,0,0,.058);
        stretcher.rod([k*.982,.947,1.229],[k*.982,.947,1.862],.051,'#ff9c39');
        stretcher.box(k*.649,.663,2.249,.31,.079,.056,'#ffb153',0,0,0,.026);
        for(let j=0;j<3;j++)stretcher.box(k*.971,.809,2.161-j*.115,.093,.192,.048,'#fffafa',.29);
        stretcher.box(k*.964,.792,1.529,.154,.357,1.267,red,0,0,0,.066);
        stretcher.box(k*.761,.646,2.092,.266,.121,.229,gold,0,0,0,.053);
      }
      this.deck=stretcher.bake(rig,'Passenger rack');
      this.mounts=group(rig,'Passengers');
    }
    draw(g,t,first){
      const id=g.mount,h=g.seatHeight;
      this.sled.visible=g.firstSled;this.jet.visible=g.rocket>0&&!first;this.wings.visible=g.wings&&id===4;
      this.harness.visible=wing(id)&&!first;this.ball.visible=g.ball>0&&!first;
      this.ball.position.y=1.618+.42*h;this.ball.rotation.x=-g.s/1.853;
      this.ice.visible=g.ice>0&&!first;this.ice.position.y=1.511+.43*h;
      this.ice.rotation.z=.061*Math.sin(g.ice*37);this.ice.scale.y=1+.237*h;
      this.ice.children.forEach((m,i)=>m.visible=i===0||i<=g.breakTaps+1);
      this.deck.visible=vehicle(id)&&g.team.some(i=>!wing(i));
      this.scarf.visible=!!g.scarf&&!first;
      if(this.scarf.visible){
        this.scarf.position.set(.148,1.652+h,.131);
        this.scarf.rotation.set(-.251,.53-g.lean*.372,.282);
        this.scarf.links.forEach((link,i)=>link.rotation.set(.164*Math.sin(14*t-.89*i),.087*Math.cos(t*12-.78*i),.13*Math.sin(5*t-.14*i)));
      }
      for(let m of this.members.values())m.visible=false;
      for(let i=0;i<g.team.length;i++){
        const which=g.team[i],slot=teamSlot(which);
        if(!this.members.has(which)){
          let m=B.build(true,()=>C.make(which));this.mounts.add(m);this.members.set(which,m);
        }
        const m=this.members.get(which),lead=slot==='lead';
        m.visible=!first||lead;
        const size=lead?.54:slot==='big'?.547:.579;
        const two=g.team.filter(a=>!wing(a)).length>=2;
        m.scale.setScalar(size);C.animate(m,t+i,.16,g.lean);
        if(lead)m.position.set(1.251+.23*Math.sin(t*2.81),2.55+.228*Math.sin(t*4.58),-3.382);
        else m.position.set(two?(slot==='big'?-.458:.541):.367,vehicle(id)?.78:h+.184,vehicle(id)?1.63:.891);
        m.rotation.set(.015,-.09+.13*Math.sin(t*2+i),.067*Math.sin(3*t+i));
      }
    }
  }
  // A ribbon follows the actual last 10 metres including the airborne arc.
  class Streak{
    constructor(parent){
      this.path=[];this.meshes=[];
      for(let side of [-1,1])for(let tube of [0,1]){
        const m=new T.BufferGeometry(),p=new Float32Array(48*6),idx=[];
        for(let j=0;j<47;j++){let k=2*j;idx.push(k,k+1,k+2,k+2,k+1,k+3)}
        m.setAttribute('position',new T.BufferAttribute(p,3).setUsage(T.DynamicDrawUsage));m.setIndex(idx);
        const material=new T.MeshBasicMaterial({color:0xffffab,transparent:true,opacity:tube?.98:.66,depthWrite:false,side:T.DoubleSide});
        const strip=new T.Mesh(m,material);strip.frustumCulled=false;strip.visible=false;strip.renderOrder=tube+1;parent.add(strip);
        this.meshes.push({m,p,strip,side,tube});
      }
    }
    clear(){this.path=[];for(const a of this.meshes)a.strip.visible=false}
    draw(g,x,y,z){
      if(!g.flame||g.death){this.clear();return}
      let last=this.path[0];
      if(last&&(Math.abs(z-last.z)>6||last.z>z+6))this.path=[];
      if(!last||Math.abs(z-last.z)>.146)this.path.unshift({x,y:y+(g.mount?.268:.206),z,s:g.s});
      if(this.path.length>48)this.path.pop();
      const len=[0,5.07,7.82,10.34][g.flame];
      for(const {m,p,strip,side,tube} of this.meshes){
        let i=0;const f=g.mount?.445:.249;
        for(const a of this.path){
          if(g.s-a.s>len)break;
          const fade=1-(g.s-a.s)/len;
          const r=(.205+.029*g.flame)*fade*(tube?.41:1),dy=tube?.021:0;
          const xx=a.x+side*(f+.111*Math.cos(.976*a.s)*fade);
          p[i++]=xx-r;p[i++]=a.y+dy-r*.292;p[i++]=a.z+.42;
          p[i++]=xx+r;p[i++]=a.y+dy+r*.534;p[i++]=a.z+.42;
        }
        strip.visible=i>=12;
        if(strip.visible){
          const col=tube?'#fffef2':tones[g.flame];strip.material.color.set(col);m.attributes.position.needsUpdate=true;
          m.setDrawRange(0,(i/6-1)*6);
        }
      }
    }
  }
  class Splinters{
    constructor(parent){
      const geo=new T.BoxGeometry(1,1,1);
      this.bits=new T.InstancedMesh(geo,new T.MeshBasicMaterial(),121);
      this.bits.setColorAt(0,new T.Color(0xffffff));
      this.bits.frustumCulled=false;this.bits.visible=false;this.parts=[];this.obj=new T.Object3D();parent.add(this.bits);
      this.rings=[];
      for(let i=0;i<10;i++){
        const ring=new T.Mesh(new T.RingGeometry(.89,1,24),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}));
        ring.visible=false;this.rings.push(ring);parent.add(ring);
      }
      this.cursor=0;
    }
    clear(){this.parts.length=0;this.bits.visible=false;for(let r of this.rings)r.visible=false}
    emit(g,k,o){
      const rng=Math.random;
      const near=['coin','smash','line'].includes(k),s=near?o.s:g.s,x=(near?o.x:g.x);
      const ax=R.center(s)+x,z=-s,ay=R.surface(s,x)+(near?o.alt||0:g.h);
      if(['coin','line','flip','dive','ride','ball','smash','passenger'].includes(k)){
        const m=this.rings[this.cursor++%this.rings.length];
        m.position.set(ax,ay+(near?1.03:.274),z);m.rotation.x=near?0:PI*.5;
        m.life=0;m.big=k!=='coin';m.visible=true;m.material.color.set(k==='coin'?'#ffd642':k==='dive'?'#ff923b':'#fffbd7');
      }
      if(!['smash','crash','leave','launch','thaw','crack','prone','rescue','roof','skim'].includes(k))return;
      const feather=k==='leave',wood=k==='launch'||k==='roof'||o?.k==='log'||o?.k==='hut',frost=['thaw','crack','skim'].includes(k)||o?.k==='icicle';
      const palette=feather?(o.id===1?['#173456','#eafaff','#132341']:o.id===13?['#6041b8','#ad78e1']:['#a34d2b','#fff0d7','#f46e1e']):wood?['#935132','#fa9942','#583531']:frost?['#6bcde9','#17b9ff','#b4f4ff']:k==='smash'?['#243853','#656c7d','#475574']:['#b7e6ff','#ffffff','#6db8de'];
      const n=k==='crack'?7:feather?17:26;
      for(let j=0;j<n;j++){
        if(this.parts.length===120)this.parts.shift();
        const w=.069+.208*rng(),dur=feather?1.19:.694;
        this.parts.push({x:ax,y:ay+(frost?1.484:.521),z,vx:(rng()-.5)*14,vy:1.26+rng()*6,vz:rng()*7-3,
          color:new T.Color(palette[j%palette.length]),w,l:feather?.392:wood?.57+rng()*.641:w*1.23,
          thin:feather?.02:wood?.107:w,time:dur,dur});
      }
    }
    draw(dt){
      let count=0;const q=this.obj;
      for(const a of this.parts){
        if((a.time-=dt)<=0)continue;
        a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.vy-=dt*15.242;
        q.position.set(a.x,a.y,a.z);q.rotation.set(10*a.time,14*a.time+a.x,8*a.time);
        q.scale.set(a.w,a.thin,a.l).multiplyScalar(Math.min(a.time*5,1));
        q.updateMatrix();this.bits.setMatrixAt(count,q.matrix);this.bits.setColorAt(count,a.color);count++;
      }
      if(count<this.parts.length)this.parts=this.parts.filter(a=>a.time>0);
      this.bits.visible=count>0;this.bits.count=count;this.bits.instanceMatrix.needsUpdate=true;
      if(count)this.bits.instanceColor.needsUpdate=true;
      for(const r of this.rings)if(r.visible){
        r.life+=dt;const a=r.life/(r.big?.49:.31);
        if(a>=1){r.visible=false;continue}
        r.scale.setScalar((.365+1.37*a)*(r.big?1.77:.61));r.material.opacity=(1-a)**1.3;
      }
    }
  }
  // A relay is visible for a few tenths of a second: the old companion
  // carries some inertia before veering off the piste. Never participates in collisions.
  class Relay {
    constructor(parent){this.parent=parent;this.pool=new Map()}
    clear(){for(let m of this.pool.values())m.visible=false}
    throwOff(g,o){
      if(!this.pool.has(o.id)){
        const m=B.build(true,()=>C.make(o.id));
        this.parent.add(m);this.pool.set(o.id,m);
      }
      const m=this.pool.get(o.id);m.visible=true;
      m.userData.t0=g.t;m.userData.s=g.s;m.userData.x=g.x;
      m.userData.y=R.surface(g.s,g.x)+g.h+(.28+Number(o.why==='hit')*.65);
      m.userData.speed=g.speed;m.userData.direction=g.x>3?-1:(g.x< -3?1:g.taken%2?1:-1);
    }
    draw(g,t){
      for(const [id,m] of this.pool){
        if(!m.visible)continue;
        const a=m.userData,u=(g.t-a.t0)/.729;
        if(u>=1){m.visible=false;continue}
        const offset=u*a.speed*(.569-.112*u),x=a.x+a.direction*(.71+u*5.11);
        const y=wing(id)?3.6+u*5.466:Math.sin(PI*u)*(id===1?1.546:.71);
        m.position.set(R.center(a.s+offset)+x,a.y+y,-a.s-offset);
        m.scale.setScalar((1-smoothStep(.64,1,u))*(id===2?.663:.792));
        C.animate(m,t,.9,-a.direction);
        m.rotation.set(wing(id)?.17:.14-u*.65,-a.direction*(.43+.56*u),a.direction*u*(id===1?1.98:.51));
      }
    }
  }
  function smoothStep(a,b,t){return R.smooth(clamp((t-a)/(b-a),0,1))}
  return {Gear,Streak,Splinters,Relay};
})(Forms,Rush,Crew);
