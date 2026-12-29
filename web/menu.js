/* Live cover scene and the equipment turntable. */
const Cover=((A,P,C,L,R)=>{
  "use strict";
  const {T,V,PI,Batch,group,white,red,gold}=A;
  const {random,mix,smooth,clamp}=R;
  function snowY(x,z){
    let back=Math.max(0,-z-2);
    return x*.053-.082*back-.00041*back*back+Math.max(0,Math.abs(x)-5)*.165+
      Math.sin(.7*x+z*.32)*.35*clamp(back*.22,0,1);
  }
  function plateau(root){
    const b=new Batch(),sh=new L.Shadows(),r=random(2279);
    for(let i=-16;i<16;i++)for(let k=-19;k<3;k++){
      const x=i*2.6,z=k*2.6;
      const v=(u,w)=>[u,snowY(u,w),w];
      const c=.75+.025*r()-.058*Math.sin(x*.54+z*.37);
      b.face(v(x,z),v(x,z+2.6),v(x+2.6,z+2.6),[c,.822+(c-.75)*.45,.959],v(x+2.6,z));
    }
    for(let k=0;k<48;k++){
      const x=(r()-.5)*74,z=-20-r()*28;
      P.pine(b,x,snowY(x,z)-1,z,r()*7+6.2,k,true);
    }
    for(let [x,z,h] of [[-6.92,-4.12,5.32],[-8.31,-8.1,8.6],[-4.89,-6.13,3.1],[-12,-5.1,9.4],[-15.5,-17.1,9.2],[-16.3,-12.8,6.5],[-1.79,-13.7,4.66],[-1.09,-14.81,3.56],[.446,-13.7,2.87],[1.13,-17.1,4.72],[2.01,-16.3,6.31],[6.7,-7.5,5.67],[7.47,-5.92,8.61],[5.22,-4.23,5.05],[4.12,-3.22,2.61],[9.67,-6.49,9.5],[13.28,-18.5,9.8],[11.42,-16.1,7.1]]){
      P.pine(b,x,snowY(x,z)-.19,z,h,Math.round(x*11));
      sh.disk(x+h*.267,z-h*.131,h*.566,h*.19,.269,snowY,-.42);
    }
    P.cabin(b,-7.94,snowY(-7.94,-14.1)-.371,-14.1,3.097,'#d53d24');
    P.cabin(b,5.61,snowY(5.61,-13.89)-.243,-13.89,3.587,'#e7492c');
    for(let i=0;i<6;i++){
      let x=4.13+i*.62,z=-1.778-i*1.52,y=snowY(x,z);
      b.rod([x,y-.11,z],[x,y+.772,z],.069,'#81493a',.066,7);
      if(i){
        let xp=x-.62,zp=z+1.52,yp=snowY(xp,zp);
        for(let a of [.24,.619])b.rod([x,y+a,z],[xp,yp+a,zp],.065,'#bd6331',.062,6);
        b.rod([x,y+.668,z],[xp,yp+.668,zp],.043,'#fffafa');
      }
    }
    P.flag(b,-.983,snowY(-.983,-5.98),-5.98,-1,1,.774);
    P.flag(b,2.78,snowY(2.78,-7.79),-7.79,1,1,.929);
    for(let i=0;i<220;i++){
      let x=r()*15-7.5,z=r()*12-8.5,y=snowY(x,z),sz=.009+r()*.096;
      b.face([x,y+.019,z],[x+sz*.5,y+.012,z+sz*.243],[x+sz*2,y+.018,z-.059],r()>.4?'#accaeb':white);
    }
    b.bake(root,'First light');sh.bake(root);
    const wire=new Batch();
    for(let d of [0,.138])wire.rod([-26,.941+d,-11.1],[26,10.501+d,-11.1],.029,'#2f506a',.029,6);
    wire.rod([-6,-1,-11.1],[-6,4.687,-11.1],.121,'#48617d');
    wire.box(-6,4.633,-11.1,1.729,.187,.748,'#273e5b');
    wire.bake(root,'Summit lift');
    const cars=[0,1,2].map(i=>{const car=P.gondola();car.scale.setScalar(.765);root.add(car);return car});
    return cars;
  }
  function spray(){
    const b=new Batch(),r=random(38616);
    for(let j=0;j<268;j++){
      const d=r(),x=.286+2.798*d,z=-.199-r()*.712-d*.583;
      const y=.06+r()*r()*(.093+d*1.214);
      const sz=(.008+r()*.066)*(.521+d);
      b.oval(x,y,z,sz*1.19,sz,sz,r()>.18?'#f9ffff':'#bce4fb',0,0,d,5);
    }
    for(let i=0;i<56;i++){
      const x=.423+r()*2.051,z=-.324-r()*.677,y=r()*.169;
      const sz=.055+r()*.222;
      b.oval(x,y,z,sz*1.854,sz,sz,r()>.3?white:'#d7f5ff',0,-.62,r()*.38,8);
    }
    return b.bake(null,'Carved snow');
  }
  class Diorama{
    constructor(scene){
      this.root=group(scene,'Photo finish');
      this.cars=plateau(this.root);this.subject=group(this.root,'Hero');
      this.riders=[0,1,2].map(i=>A.skier(i));
      this.riders.forEach(m=>this.subject.add(m));
      this.buddy=C.make(5);this.root.add(this.buddy);
      this.puff=spray();this.subject.add(this.puff);
      this.shadow=L.shadow(1.09,1.54,.56);this.subject.add(this.shadow);
      this.petShadow=L.shadow(.676,.464,.303);this.root.add(this.petShadow);
      this.turntable=group(scene,'Turntable');
      this.platform=new Batch().rod([0,-.276,0],[0,.015,0],1.821,'#60c4ef',1.882,48)
        .rod([0,-.142,0],[0,.052,0],1.829,'#effaff',1.904,48).bake(this.turntable,'Ice floe');
      this.disc=L.shadow(1.231,1.21,.382);this.disc.position.y=.039;this.turntable.add(this.disc);
      this.items=[A.skier(0),...[1,2,3,4,5].map(C.make),A.skier(0),A.skier(1),A.skier(2)];
      this.items.forEach(m=>this.turntable.add(m));
    }
    show(camera,t,aspect,skin,focus,pointer,turn=0){
      this.root.visible=true;this.turntable.visible=focus>=0;
      const portrait=aspect<.88;const short=aspect<1.19;
      if(!this.riders[skin]){
        this.riders[skin]=Guests.skier(skin);this.subject.add(this.riders[skin]);
      }
      camera.fov=46;camera.near=.049;camera.far=500;
      const d=portrait?Math.max(7.83,3.79/aspect):short?5.6:4.89, span=2*d*Math.tan(PI*camera.fov/360);
      camera.position.set(pointer.x*.146,(portrait?1.31:1.471)+pointer.y*.046,d);
      camera.rotation.order='YXZ';camera.rotation.set(portrait?.037:.008,-pointer.x*.027,0);
      camera.updateProjectionMatrix();
      const base=portrait?.039:short?.193:.17;
      this.subject.position.set(span*aspect*base,0,0);
      this.subject.position.y=snowY(this.subject.position.x,0);
      this.subject.rotation.z=.052;
      this.riders.forEach((r,i)=>{
        r.visible=i===skin;
        if(!r.visible)return;
        r.rotation.set(.049,skin>2?(portrait?2.764:2.591):portrait?2.564:2.444,-.071,'YXZ');
        Guests.move(r,t,0,0,true);
      });
      this.shadow.rotation.set(-.008,-.586,.017);
      this.shadow.position.set(.129,0,-.104);
      this.puff.rotation.y=.053*Math.sin(t*2);
      this.puff.scale.y=.994+.074*Math.cos(t*2.146);
      const x=this.subject.position.x+(portrait?1.059:1.478);
      this.buddy.position.set(x,snowY(x,-.667)+(portrait?.43:.531)+Math.sin(t*2.753)*.113,-.663);
      this.buddy.scale.setScalar(portrait?.535:.682);
      this.buddy.rotation.set(-.096,2.757,.14*Math.sin(t*1.6)-.093);
      C.animate(this.buddy,t,1,0,true);
      this.petShadow.position.set(x,snowY(x,-.242)+.021,-.242);
      this.cars.forEach((car,i)=>{
        const u=((t*.428+i*10.4+23.5)%31.2)-15.6;
        car.position.set(u,.941+9.56*((u+26)/52)-1.74,-11.1);
        car.rotation.set(.009,-.35,.049*Math.cos(t+i));
      });
      if(focus>=0){
        this.subject.visible=this.buddy.visible=this.petShadow.visible=false;
        if(!this.items[focus]){
          this.items[focus]=focus>=17?C.make(Almanac.mountAt(focus)):Guests.skier(focus-6,false,true);
          this.turntable.add(this.items[focus]);
        }
        this.items.forEach((m,i)=>{
          m.visible=focus===i;
          if(m.visible){
            m.rotation.set(0,(i>=6?2.906:2.79)+turn+.112*Math.sin(.83*t),0);
            m.position.set(0,.064,i===18?1.053:0);
            if(i===22){m.rotation.x=-.96;m.rotation.y=3.14+turn+.081*Math.sin(t);m.position.y=1.39}
            if([3,23,24].includes(i)){m.position.y=.658+.104*Math.sin(4*t);m.rotation.x=-.124}
            m.scale.setScalar(m.guest?2.476/m.guest.H:i>=17?[1.012,.678,1.083,.835,1.25,.794,.681,.871,1.34,1.061,1.35][i-17]:[.815,1.186,.837,.611,.94,.91,.815,.91,.815][i]);
            if(i===0||Almanac.mountAt(i)<0)Guests.move(m,t,0,0,false);else C.animate(m,t,0,0,true);
          }
        });
        this.turntable.position.set(0,portrait?1.256:(innerHeight<570?1.204:1.117),.12);
        this.turntable.scale.setScalar(portrait?Math.min(.915,aspect*1.437):(innerHeight<570?.552:.619));
      }else{
        this.subject.visible=this.buddy.visible=this.petShadow.visible=true;
      }
    }
    hide(){this.root.visible=false;this.turntable.visible=false}
  }
  return {Diorama};
})(Forms,Props,Crew,Alps,Rush);
