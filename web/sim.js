/* Snow Rush – deterministic fixed-step skiing simulation. +s downhill, x relative to piste centre. */
const Rush = (() => {
  "use strict";
  const TAU = 2 * Math.PI, STEP = 1 / 100, LIMIT = 9.5;
  const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
  const damp = (v,to,k,dt)=>to+(v-to)*Math.exp(-k*dt);
  const mix = (a,b,t)=>a+(b-a)*t;
  const smooth = t=>t*t*(3-2*t);
  function random(seed) {
    return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  }
  function hash(n) {
    n = Math.imul(n^(n>>>16),0x7feb352d);
    n = Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296;
  }
  const rides=[
    {name:'双板滑雪',short:'双板',skill:'疾驰',ability:'蹬杖加速，短暂撞开前方障碍。',tip:'灵活转弯，起跳后按住可以后空翻。',shield:0,color:'#10cceb',lift:0},
    {name:'浪花企鹅',short:'企鹅',skill:'磁力滑行',ability:'吸引附近的雪币，加速穿过障碍。',tip:'小巧灵活，平时也有更大的拾取范围。',shield:1,color:'#20ccdf',lift:.7},
    {name:'毛球雪怪',short:'雪怪',skill:'雪崩拳',ability:'一拳扫清前方 55 米内的障碍。',tip:'厚实的皮毛可以替你挡下两次碰撞。',shield:2,color:'#65a1f6',lift:1.42},
    {name:'赤羽山鹰',short:'山鹰',skill:'乘风',ability:'展翅腾空，越过长段雪道。',tip:'跳得更高，落得更慢，适合连续翻转。',shield:1,color:'#e98947',lift:.78},
    {name:'极光雪摩托',short:'摩托',skill:'涡轮增压',ability:'开启涡轮，长时间高速冲破路障。',tip:'动力强劲，平地巡航速度更快。',shield:1,color:'#ff5546',lift:.8},
    {name:'噗噗龙',short:'小龙',skill:'喷火冲刺',ability:'喷出星火向前俯冲，沿路吸取雪币。',tip:'爱打喷嚏的薄荷小飞龙，跳得高，还能驾驭火焰。',shield:1,color:'#12bd93',lift:1.12}
  ];
  const zones=['晴空雪谷','蜜桃晚霞','极光冰原','破晓山巅'];
  function center(s){return 6*Math.sin(s*.012)+3.7*Math.sin(s*.026+1.4)+9*Math.sin(s*.005-1)}
  function heading(s){return .072*Math.cos(s*.012)+.0962*Math.cos(s*.026+1.4)+.045*Math.cos(s*.005-1)}
  function height(s){return -.118*s+1.86*Math.sin(.035*s)+.56*Math.sin(.083*s+1.2)+3.2*Math.sin(.014*s-1)}
  function pitch(s){return -.118+.0651*Math.cos(.035*s)+.04648*Math.cos(.083*s+1.2)+.0448*Math.cos(.014*s-1)}
  function surface(s,x){
    const b=Math.max(0,Math.abs(x)-8.5);
    return height(s)+x*.019*Math.sin(s*.034)+Math.min(b*b*.041,b*.27)*(1+.37*Math.cos(.06*s+x*.07));
  }
  function zone(s){return Math.floor(Math.max(0,s)/850)%zones.length}
  const shape = {
    rock:[1.32,1.45], tree:[1.04,4.6], log:[2.58,.91], ramp:[2.25,1.13], ride:[1.95,3.2],coin:[1.25,2.2],gate:[2.75,3.5]
  };
  class Game {
    constructor({seed=93773,mode='chase',mount=0,emit=()=>{}}={}) {
      this.seed=seed; this.mode=mode; this.emit=emit; this.rand=random(seed);
      this.s=0;this.x=0;this.t=0;this.speed=13;this.vx=0;this.h=0;this.vy=0;this.angle=0;
      this.air=0;this.onGround=true;this.spin=false;this.held=false;this.buffer=0;this.lean=0;
      this.invul=0;this.boost=0;this.power=0;this.magnet=0;this.crash=0;this.energy=48;
      this.gap=54;this.streak=0;this.flips=0;this.coins=0;this.bonus=0;this.bestCombo=0;
      this.hits=0;this.gates=0;this.ever=0;this.travel=0;this.taken=0;
      this.mount=mode==='free'?clamp(mount|0,0,5):0;this.guard=rides[this.mount].shield;
      this.death=false;this.id=1;this.objects=[];this.next=210;this.row=0;this.lane=0;
      this.tutorial();this.fill();
    }
    get score(){return Math.floor(this.s)+this.bonus}
    get safe(){return this.invul>0||this.power>0}
    add(k,s,x,arg=0,alt=0){
      const obj={id:this.id++,k,s,x,arg,alt,w:shape[k][0],height:shape[k][1],used:false};
      this.objects.push(obj);return obj;
    }
    line(s,x,end,n=6){for(let j=0;j<n;++j)this.add('coin',s+j*4.25,mix(x,end,smooth(j/(n-1))))}
    tutorial(){
      this.line(14,0,0,6);this.add('ride',49,0,this.mode==='free'&&this.mount?this.mount:1);
      this.line(63,0,0,5);this.add('rock',73,-6);this.add('tree',79,6.2);
      this.add('ramp',95,0);
      for(let j=0;j<7;j++){let t=(j+1)/8;this.add('coin',95+35*t,0,0,3.4*4*t*(1-t))}
      this.add('log',114,0);this.add('rock',140,5.6);
      this.line(139,0,-5.4,6);this.add('rock',168,0);this.add('gate',179,-5.4);
      this.line(183,-5.4,-3.8,5);
    }
    fill(){
      const r=this.rand;
      while(this.next<this.s+295){
        const n=this.row++,s=this.next,hard=clamp(s/2600,0,1),old=this.lane;
        let dest=clamp(old+Math.floor(r()*3)-1,-1,1);
        if(n%4===1&&dest===old)dest=old===0?(r()>.5?1:-1):0;
        this.lane=dest;
        const x=dest*5.75,step=42+8*r()-hard*12;
        this.next=s+step;
        const obj=n%5, bonus=n%7;
        if(obj===0)this.add('ride',s,x,1+((1+Math.floor(n/5))%5));
        else if(bonus===2)this.add('gate',s,x);
        else if(bonus===4||bonus===0){
          this.add('ramp',s,x);
          this.add('log',s+14,x);
          for(let j=1;j<7;j++)this.add('coin',s+j*4.7,x,0,3.25*Math.sin(Math.PI*j/8));
          this.next+=16;
        } else if(obj===3)this.add('log',s,x);
        const side=[-1,0,1].filter(a=>a!==dest);
        if(r()<.5)side.reverse();
        const count=1+(r()<.46+hard*.47?1:0);
        for(let j=0;j<count;j++){
          const q=r();this.add(q<.59?'rock':q<.90?'tree':'log',s+r()*4,side[j]*5.75+(r()-.5)*1.3);
        }
        if(bonus!==4&&bonus!==0||obj===0)this.line(s+6,x,x,3);
        const L=this.next-16;
        this.line(L, x,x,3);
      }
      this.objects=this.objects.filter(o=>o.s>this.s-28);
    }
    jump(hold=true){
      if(this.death)return;
      this.held=hold;
      if(this.crash>0){this.crash=Math.max(.02,this.crash-.26);return}
      if(this.onGround)this.takeOff(false);else this.buffer=.115;
    }
    release(){this.held=false}
    takeOff(ramp){
      this.onGround=false;
      this.vy=(ramp?11.45:8.7)+(this.mount===3?1.25:this.mount===5?.9:0);
      this.h=ramp?1.05:.045;this.air=0;this.angle=0;this.spin=false;this.buffer=0;
      this.emit(ramp?'ramp':'jump');
    }
    skill(){
      if(this.death||this.crash>0||this.energy<100)return false;
      this.energy=0; this.power=[2.35,3.2,2.4,4.4,5.5,4.2][this.mount];this.boost=this.power;
      if(this.mount===1||this.mount===5)this.magnet=this.power+1.8;
      if(this.mount===3||this.mount===5){
        if(this.onGround)this.takeOff(false);
        this.vy=Math.max(9,this.vy);
      }
      if(this.mount===2)for(const o of this.objects)
        if(!o.used&&o.s>=this.s&&o.s<this.s+55&&['log','tree','rock'].includes(o.k)){
          o.used=true;this.emit('smash',o);this.bonus+=35;
        }
      this.emit('skill',this.mount);return true;
    }
    charge(n){
      const old=this.energy;this.energy=Math.min(100,this.energy+n);
      if(this.energy===100&&old<100)this.emit('ready');
    }
    changeMount(m,manual=false){
      this.mount=m;this.guard=rides[m].shield;
      if(!manual){
        ++this.taken;this.ever|=1<<m;this.invul=.86;this.bonus+=70;
        this.charge(18);this.boost=Math.max(this.boost,1.25);
      }
      this.emit('ride',m);
    }
    hurt(kind){
      if(this.safe||this.crash>0)return;
      this.streak=0; ++this.hits;
      if(this.guard>0){
        if(--this.guard===0)this.mount=0;
        this.invul=1.85;this.speed*=.82;this.gap-=3.8;this.emit('guard',this.guard);return;
      }
      this.crash=1.13;this.invul=2.35;this.speed=Math.max(4,this.speed*.23);this.gap-=7;
      this.held=false;this.vx*=.4;this.boost=0;this.emit('crash',kind);
    }
    land(){
      this.onGround=true;this.h=0;this.vy=0;
      const turns=Math.round(this.angle/TAU),error=Math.abs(this.angle-turns*TAU);
      if(error>.92&&this.angle>.85)this.hurt('flip');
      else if(turns>0){
        const clean=error<.39;
        this.flips+=turns;this.streak+=turns;this.bestCombo=Math.max(this.bestCombo,this.streak);
        this.charge(14*turns); this.gap+=clean?7:3;
        this.bonus+=(clean?180:110)*turns*Math.min(5,this.streak);
        this.boost=Math.max(this.boost,clean?2.1:1.14);this.emit('flip',{turns,clean});
      }else this.emit('land');
      this.angle=0;this.spin=false;this.air=0;
      if(this.buffer>0&&this.crash<=0)this.takeOff(false);
    }
    interact(o,ds,dx){
      if(o.k==='coin'){
        const mag=this.magnet>0?11.6:this.mount===1?3.05:1.52;
        if(Math.abs(ds)<(this.magnet>0?6:1.8)&&dx<mag&&(Math.abs(this.h-o.alt)<2.3||this.magnet>0)){
          o.used=true;this.coins++;this.bonus+=10;this.charge(3.25);this.emit('coin',o);
        }return;
      }
      if(dx>o.w+.25)return;
      if(o.k==='ramp'){
        if(ds<.48&&ds>-.36&&this.onGround&&this.crash<=0){o.used=true;this.takeOff(true)}
        return;
      }
      if(Math.abs(ds)>(o.k==='ride'?2:1.05)||this.h>o.height)return;
      if(o.k==='ride'){
        o.used=true;
        if(this.mode==='free'&&this.mount!==0){this.charge(20);this.bonus+=50;this.emit('refill')}
        else this.changeMount(o.arg);
      }else if(o.k==='gate'){
        o.used=true;this.gates++;this.boost=Math.max(1.9,this.boost);this.charge(15);
        this.gap+=3;this.bonus+=85;this.emit('gate');
      }else{
        o.used=true;
        if(this.power>0){this.bonus+=35;this.emit('smash',o)}
        else this.hurt(o.k);
      }
    }
    tick(input,dt=STEP){
      if(this.death)return;
      const oldZone=zone(this.s),r=rides[this.mount];
      this.t+=dt;
      for(const k of ['invul','crash','boost','power','magnet','buffer'])if(this[k]>0)this[k]=Math.max(0,this[k]-dt);
      const hard=1-Math.exp(-this.s/1150), cruise=16.7+11.7*hard;
      const slope=pitch(this.s);
      const thrust=this.power>0?(this.mount===4?13.5:10):this.boost>0?5.4:0;
      const goal=cruise+thrust+(this.mount===4?2.3:0)-13*(slope+.118);
      this.speed=damp(this.speed,this.crash>0?5:goal,thrust?2.55:1.48,dt);
      const steer=clamp(input||0,-1,1)*(this.crash>0?.18:1);
      this.lean=damp(this.lean,steer,10,dt);
      this.vx=damp(this.vx,steer*(11+hard*3.6+(this.mount===1?1.3:0)),this.onGround?12:8,dt);
      this.x+=this.vx*dt;
      if(Math.abs(this.x)>LIMIT){this.x=clamp(this.x,-LIMIT,LIMIT);this.vx=0}
      const advance=this.speed*dt;
      this.s+=advance;
      if(!this.onGround){
        this.air+=dt;
        if(this.power>0&&(this.mount===3||this.mount===5)){
          this.vy+=((this.mount===3?6.5:3.65)-this.h)*dt*15-this.vy*dt*6;
        }else this.vy-=dt*(this.mount===3?10.2:13.25);
        this.h+=this.vy*dt;
        const delay=this.air>.16;
        if(this.held&&delay)this.spin=true;
        if(this.spin){
          let rate=TAU/1.03;
          const left=(this.vy+Math.sqrt(Math.max(0,this.vy*this.vy+26.5*this.h)))/13.25;
          const fraction=this.angle/TAU,whole=Math.floor(fraction);
          if(this.held){
            const atEnd=whole>0&&fraction-whole<.02;
            if(atEnd&&left<.94&&this.power<=0){this.angle=whole*TAU;rate=0}
          }else{
            const near=Math.round(fraction)*TAU;
            rate=0;if(Math.abs(near-this.angle)<.78)this.angle=damp(this.angle,near,14,dt);
          }
          this.angle+=rate*dt;
        }
        if(this.h<=0)this.land();
      }
      const far=this.s+7;
      for(const o of this.objects)if(!o.used&&o.s<far&&o.s>this.s-4)this.interact(o,o.s-this.s,Math.abs(o.x-this.x));
      if(this.next<this.s+245)this.fill();
      if(this.power===0)this.charge(dt*2.45);
      if(this.mode==='chase'){
        this.gap=clamp(this.gap+advance-(cruise+.33+hard*1.27+Math.max(0,this.t-125)*.008)*dt,0,72);
        if(this.gap<=0){this.death=true;this.emit('end')}
      }else this.gap=72;
      if(zone(this.s)!==oldZone)this.emit('zone',zone(this.s));
    }
  }
  return {Game,rides,zones,zone,STEP,TAU,LIMIT,damp,clamp,mix,smooth,random,hash,height,pitch,surface,center,heading};
})();
if(typeof module!=='undefined')module.exports=Rush;
