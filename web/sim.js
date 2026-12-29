/* Snow Rush • fixed 100 Hz downhill simulation. s is distance down the course, x the lateral offset.
   Objects have independent world positions. A rider and the animals travelling with it are separate. */
const Rush = ((Book)=>{
  'use strict';
  const TAU=Math.PI*2,STEP=.01,LIMIT=9.5,LEG=850;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const damp=(v,to,k,dt)=>to+(v-to)*Math.exp(-k*dt);
  const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
  function random(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
  function hash(n){n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return ((n^(n>>>16))>>>0)/4294967296}
  const {rides,routes}=Book,zones=routes.map(r=>r.name);
  function zone(s,route=0){return (Math.floor(Math.max(0,s)/LEG)+route)%routes.length}
  function center(s){return 6*Math.sin(s*.012)+3.7*Math.sin(s*.026+1.4)+9*Math.sin(s*.005-1)}
  function heading(s){return .072*Math.cos(s*.012)+.0962*Math.cos(s*.026+1.4)+.045*Math.cos(s*.005-1)}
  // Each terrace has a rounded lip and a flatter runout. Different take-off points give different air time.
  function height(s){
    const k=Math.max(0,(s-312)/425);
    return -.127*s+2.17*Math.sin(.035*s)+.571*Math.sin(.083*s+1.2)+3.27*Math.sin(.014*s-1)
      -12.4*(Math.floor(k)+smooth(Math.min(1,(k%1)*425/41)));
  }
  function pitch(s){return (height(s+.2)-height(s-.2))/.4}
  function surface(s,x){
    const b=Math.max(0,Math.abs(x)-8.5);
    return height(s)+x*.019*Math.sin(s*.034)+Math.min(b*b*.041,b*.27)*(1+.37*Math.cos(.06*s+x*.07));
  }
  const shapes={
    rock:[1.36,1.49],tree:[1.07,4.68],log:[2.57,.95],ramp:[2.26,1.18],ride:[1.73,2.59],coin:[1.25,2.1],gate:[2.76,3.8],
    hut:[3.69,5.6],cave:[4.6,5.75],icicle:[1.42,4.2],cloud:[3.28,4.6],ice:[3.15,.3],ball:[1.69,2.2],chest:[1.47,1.92],sign:[0,0],post:[0,0]
  };
  const dangerous=new Set(['log','tree','rock']);
  const small=id=>[1,10,14,16].includes(id);
  const wing=id=>rides[id].type==='wing';
  const vehicle=id=>rides[id].type==='sled';
  const teamSlot=id=>wing(id)?'lead':small(id)?'small':'big';
  const teamLimit=(id,prone)=>id===2&&!prone?0:rides[id].seats;
  // Encounter weights are independent of decoration, frame rate, screen size and game mode.
  // All spacing uses planned intercepts including a garage, not the animal's starting point.
  const distribution=Object.freeze({gap:130,yetiRest:1160,garageLegs:3,garagePity:6,garageChance:.24,firstGarage:.20,
    openingChance:.86,approachChance:.73,airChance:.59,runoutChance:.81,exitChance:.71});
  class Encounters{
    constructor(seed){this.seed=seed;this.last=-10000;this.yeti=-10000;this.garage=-20;this.lastWing=-10000;this.tally=0}
    plan(i,m,side,ridge,valley){
      const rate=distribution,start=i*LEG,z=m.id;
      const pick=random((this.seed^0x91662b)+Math.imul(i+1,0x9e3779b1));
      const spots=[],run=(p)=>pick()<p,shift=()=>pick()*2-1;
      const lane=()=>run(.33)?0:run(.5)?side:-side;
      const small=(local=.65)=>m.small!==1&&run(local)?m.small:1;
      const first=!i,chill=z===0||z===1||z===2||z===6,late=Math.min(1,i/4);
      const garage=i-this.garage>=rate.garageLegs&&
        (i-(this.garage<0?-1:this.garage)>=rate.garagePity||run(first?rate.firstGarage:rate.garageChance));
      const add=(s,x,id,h=0)=>{
        if(start+s-this.last<rate.gap+6)return;
        if(id===2&&start+s-this.yeti<rate.yetiRest)id=small();
        if(wing(id)&&start+s-this.lastWing<490)id=small();
        if(id===2)this.yeti=start+s;
        if(id===4)this.garage=i;
        if(wing(id))this.lastWing=start+s;
        this.last=start+s;
        spots.push({s,x,id,h:wing(id)?h:0});
      };
      // One guaranteed opening companion. No paired hand-off immediately behind it.
      if(first||run(rate.openingChance-.12*late))add(first?51:68+shift()*9,first?0:lane(),first?m.small:small());
      // A large animal can be chased before a low passage, never a row of free shields.
      if(run(rate.approachChance-.11*late)){
        const id=z===0?(run(.62)?2:1):z===2?(run(.26)?7:run(.48)?2:1):z===6&&run(.24)?2:run(.61)?m.large:small();
        add(220+shift()*5,first&&run(.47)?0:lane(),id);
      }
      // The high line after the kicker offers a flying catch. A red garage replaces this opportunity.
      if(garage)add(495,valley,4);
      else if(run(z===6?.91:rate.airChance-.06*late))add(397+shift()*8,ridge,run(.79)?m.fly:small(),5.14);
      const end=garage?634+shift()*2:568+shift()*11;
      if(garage||run(rate.runoutChance-.1*late)){
        let id=small(.76);
        if(chill&&run(.31))id=2;
        else if(z===0&&run(.183))id=5;
        else if(z===3&&run(.458))id=run(.5)?8:9;
        else if((z===1||z===4||z===5)&&run(.314))id=m.large;
        add(end,garage?valley:lane(),id);
      }
      // Keep a long empty run from turning into a whole empty section.
      if(spots.length<3||run(rate.exitChance-.17*late)){
        const r=pick(),id=z===6&&r<.55?3:z===1&&r<.32?6:z===2&&r<.135?7:
          z===3&&r<.22?8:z===5&&r<.29?13:z===4&&r<.19?12:small(.58);
        add(783+shift()*5,wing(id)?ridge:lane(),id,5.56);
      }
      this.tally+=spots.length;
      return spots;
    }
  }
  const noop=()=>{};
  class Game{
    constructor({seed=93773,mode='chase',mount=0,emit=noop,route=0,cap=2,skill='',suit=false,assist=true,starter=false,scarf=false,wings=false}={}){
      this.seed=seed;this.mode=mode;this.emit=emit;this.rand=random(seed);
      this.encounters=new Encounters(seed);
      this.route=routes[route]?route:0;this.cap=clamp(cap|0,2,16);this.perk=skill;this.suit=suit;this.assist=assist;
      this.scarf=scarf;this.wings=wings;
      this.s=0;this.x=0;this.t=0;this.speed=mode==='chase'?14.4:15;this.vx=0;this.h=0;this.vy=0;this.angle=0;
      this.air=0;this.onGround=true;this.spin=false;this.held=false;this.buffer=0;this.lean=0;this.diveHeld=false;
      this.invul=0;this.boost=0;this.flame=0;this.fuel=0;this.power=0;this.magnet=0;this.crash=0;this.energy=48;
      this.gap=54;this.streak=0;this.flips=0;this.coins=0;this.bonus=0;this.bestCombo=0;this.hits=0;this.gates=0;this.ever=0;this.taken=0;
      this.mount=mode==='free'&&rides[mount]?mount:0;this.guard=rides[this.mount].shield;this.lockMount=!!this.mount&&mode==='free';
      this.prone=false;this.team=[];this.flight=0;this.flightSpan=0;this.flightBoost=0;this.wake=0;
      this.ice=0;this.breakTaps=0;this.ball=0;this.firstSled=mode==='chase';this.rocket=0;this.revives=0;
      this.crashSpan=0;this.cave=null;this.passage=null;this.bestLine=0;this.dived=false;this.airPeak=0;this.crossing=0;
      this.landingSpeed=0;this.launchKind='';this.diveTimer=0;this.align=0;this.landingTilt=0;this.rotationSpeed=0;
      this.golden=skill==='shield'?3:0;this.mult=1;this.comboLife=0;this.nextMark=500;this.splitStart=0;this.splits=[];
      this.stats={};this.death=false;this.id=1;this.objects=[];this.forecast=[];this.band=0;this.series=1;this.next=0;
      if(this.mount){this.ever|=1<<this.mount;if(wing(this.mount))this.liftOff(false)}
      this.fill();
      if(starter&&mode==='chase'){this.boost=this.fuel=3.1;this.flame=2}
    }
    get score(){return Math.floor(this.s)+this.bonus}
    get safe(){return this.invul>0||this.boost>0||this.ball>0||this.rocket>0}
    get region(){return zone(this.s,this.route)}
    get seatHeight(){return this.firstSled?.42:this.prone?.68:rides[this.mount].lift}
    get board(){return this.onGround?Math.atan(pitch(this.s)):this.landingTilt+this.angle}
    get badAngle(){const v=this.angle+(this.onGround?0:this.landingTilt-Math.atan(pitch(this.s)));return Math.abs(v-TAU*Math.round(v/TAU))}
    get canLand(){return this.badAngle<=this.tolerance}
    get canFlip(){return !this.firstSled&&!wing(this.mount)&&(this.mount!==2||this.prone)}
    get assisting(){return this.assist&&!this.held}
    get tolerance(){return this.assisting?.91:.66}
    get flightRatio(){return this.flightSpan?this.flight/this.flightSpan:0}
    count(key,n=1){this.stats[key]=(this.stats[key]||0)+n}
    award(label,base,chain=true){
      const multi=this.mult,total=base*multi;
      this.bonus+=total;
      if(chain){this.mult=Math.min(this.cap,this.mult+1);this.comboLife=7.4}
      this.maxMult=Math.max(this.maxMult||1,this.mult);
      const event={label,base,multi,total,id:(this.eventNo=(this.eventNo||0)+1)};
      this.lastScore=event;this.emit('points',event);return event;
    }
    ignite(level,seconds){
      if(this.crash||this.ice||this.death)return;
      const before=this.flame;
      this.flame=Math.max(level,this.flame);
      this.boost=Math.max(this.boost,seconds);
      this.fuel=this.boost;
      if(before!==this.flame)this.emit('fire',this.flame);
    }
    extinguish(){this.boost=this.power=this.flame=this.fuel=this.magnet=0}
    charge(n){
      const old=this.energy;this.energy=Math.min(100,this.energy+n);
      if(this.energy===100&&old<100)this.emit('ready');
    }
    add(k,s,x,arg=0,alt=0){
      const [w,h]=shapes[k],o={id:this.id++,k,s,x,arg,alt,w,height:h,used:false};
      if(k==='ride'){
        const flight=wing(arg),slot=rides[arg].type;
        const pace=arg===1?.248:({glide:.297,heavy:.354,runner:.42,sled:.438,wing:.372})[slot];
        const lead=Math.min(95,Math.max(0,s-this.s));
        o.startAt=s-lead;o.base=x;o.plan=s;o.s-=pace*lead;o.pace=pace;
        o.anim=hash(o.id*71)*3.74;o.entrySpeed=0;
        if(flight){o.alt=alt||2.56;o.high=o.alt;o.height=2.8}
      }
      this.objects.push(o);return o;
    }
    line(s,x,end,n=6,step=4.2,arc=0,up=0){
      const id=this.series++,run={id,count:n,got:0,done:false};
      for(let j=0;j<n;++j){
        const u=j/(n-1),coin=this.add('coin',s+j*step,mix(x,end,smooth(u)),0,up+arc*4*u*(1-u));
        coin.line=run;coin.order=j;
      }
    }
    sign(s,x,kind,info=''){this.add('sign',s,x<0?-10.36:10.36,kind).info=info}
    partner(s,x,id,alt=0){
      this.add('ride',s,x,id,alt);if(s>68)this.sign(s-56,x,'ride',id);
    }
    // An 850 m leg has seven decision points; the gap lanes and wildlife vary with seed and theme.
    course(i){
      const start=i*LEG,r=this.rand,m=routes[zone(start,this.route)],z=m.id,offset=this.objects.length;
      const lane=()=>r()>.5?5.68:-5.68,side=lane(),other=-side;
      const tutorial=!i&&this.mode==='free';
      const ridgeLane=tutorial?0:[0,other,0,side][Math.floor(r()*4)];
      const valleyLane=[0,side,other,side,other][Math.floor(r()*5)];
      const encounters=this.encounters.plan(i,m,side,ridgeLane,valleyLane);
      const garage=encounters.some(o=>o.id===4);
      const at=(k,s,x,arg=0,h=0)=>this.add(k,start+s,x,arg,h);
      const line=(s,x,end,n,step,a,h)=>this.line(start+s,x,end,n,step,a,h);
      const warn=(s,x,k)=>this.sign(start+s,x,k);
      if(!i&&this.firstSled){at('rock',15,0);at('rock',15,6.6);at('rock',15,-6.6)}
      if(i){at('gate',9,0);at('tree',16,side)}
      line(18,0,0,6,3.9);
      for(const spot of encounters)if(spot.id!==4)this.partner(start+spot.s,spot.x,spot.id,spot.h);
      at('rock',71,i?0:5.93);at('tree',77,i&&side<0?5.87:-5.87);
      at('ramp',96,0);at('log',113,0);
      line(99,0,0,8,5.27,3.79,.7);at('rock',156,0);
      line(141,0,-5.6,6);at('gate',177,-5.6);at('tree',162,5.84);
      if(z===1){at('ice',186,0);warn(158,1,'ice')}
      if(z===2){at('ball',164,5.04);at('ball',186,0)}
      at('rock',239,i?other:0);
      line(223,side,side,5);
      const routeX=i?side:0;
      const topLine=i?0:5.75;
      at('ramp',227,topLine,2);
      line(231,topLine,routeX,7,5.41,3.381,3.12);
      warn(251,routeX,'cave');
      const tunnel=at('cave',266,routeX);tunnel.length=31;
      at('icicle',277,routeX+1.47);at('icicle',290,routeX-1.82);
      at('rock',284,routeX+2.58);
      line(269,routeX-.66,routeX-.75,6,4.38);
      at('ramp',301,routeX+(routeX===0?5.7:-5.7),2);
      at('ramp',317,routeX,1);line(321,routeX,routeX,8,6.13,6.1,1.5);
      at('cloud',368,ridgeLane,0,5.1);at('cloud',405,side,0,6.6);
      line(372,ridgeLane,ridgeLane,5,4.3,1.28,5.56);
      line(419,side,side,6,4.4,1.37,7.67);at('chest',449,side,0,7.7);
      const obstacle=r()>.55?'rock':'log';
      at(obstacle,405+r()*11,0);at('log',446,other);at('gate',459,valleyLane);
      if(!tutorial){
        line(414,0,valleyLane,7,4.8);
        if(valleyLane!==0)at(r()<.42?'tree':'rock',451+r()*11,0);
        if(r()<.53)at('ramp',373,other,2);
      }
      const hx=valleyLane;
      warn(443,hx,garage?'garage':'hut');at('hut',495,hx,garage?1:2);
      line(478,hx,hx,5,3.9);line(505,hx,hx,5);
      const avoid=hx===side?other:side;
      at('log',548,avoid);at('rock',573,avoid);at('rock',618,hx);
      if(!tutorial&&hx!==0){
        at('rock',525+r()*5,0);
        at(r()<.67?'log':'tree',566+r()*3,0);
        line(554,hx,avoid,6,4.64);
      }
      if(z===1)at('ice',579,hx);
      if(z===2)at('ball',574,hx);
      if(z===5)at('chest',578,side,0,1);
      if(z===6)at('cloud',592,side,0,4.7);
      const exitLane=lane();
      if(!tutorial){
        const lean=r()<.42;
        if(lean)at('tree',649+r()*6,0);
        line(623,hx,exitLane,7,4.192);
        if(r()<.61)at('gate',714,exitLane);
        if(r()<.61)at('rock',702+r()*9,0);
        if(r()<.55)at('log',789+r()*5,0);
      }
      at('hut',659,exitLane,2);warn(629,exitLane,'hut');
      at('ramp',687,-exitLane);at('rock',698,0);at('tree',703,exitLane);
      line(667,exitLane,.27,6);line(694,-exitLane,-exitLane,7,4.77,3.84);
      at('ramp',733,0,1);warn(707,0,'ramp');at('rock',753,0);
      if(z===6)at('cloud',781,0,0,6);
      else if(z===1||z===2)at(z===1?'ice':'ball',775,-side);
      at('chest',770,0,0,7.93);
      line(782,0,side,6,4.2);at('gate',817,side);at('log',810,other);
      // A choice unique to each biome, plus a changing line through the final stretch.
      if(z===1)at('ice',482,side);
      if(z===2)at('ball',401,side);
      if(z===3&&!garage&&side!==hx)at('hut',460,side,2);
      if(z===4){at('cloud',547,side,0,4.5);at('chest',546,side,0,5.6)}
      if(z===5){at('cave',348,other).length=31;at('icicle',361,other);at('icicle',372,other+1.04)}
      if(z===6){at('cloud',142,0,0,4.95);at('cloud',557,other,0,6)}
      if(i>0){
        const flip=r()<.5?-1:1,shift=(r()-.5)*11;
        for(let j=offset;j<this.objects.length;j++){
          const a=this.objects[j],u=(a.plan||a.s)-start;
          a.x*=flip;
          if(a.k==='ride')a.base=a.x;
          if(u>481&&u<714){
            a.s+=shift;
            if(a.k==='ride'){a.plan+=shift;a.startAt+=shift}
          }
        }
      }
      const hard=Math.min(1,(i+1)*.24);
      if(i>0){
        // Draw an off-centre coin line before a tree. Either follow it or spend energy to pass.
        const cross=lane(),bend=115+Math.floor(r()*26);
        line(bend-36,0,cross,7,4.68);
        at('tree',bend,0);
        if(i>1)at('rock',bend+11,-cross);
        if(i>1){
          const next=706+r()*14;
          line(next-32,0,exitLane,6,5.07);at('tree',next,0);
        }
      }
      for(const n of [195,308,355,390,470,543,617,721,796,833]){
        if(r()>.55+hard*.421)continue;
        let x=lane();
        if(n===308||n===390)x=routeX? -routeX:other;
        if(n===470||n===543||n===617)x=side;
        if(n===796)x=-side;
        if(i&&this.objects.slice(offset).some(a=>Math.abs((a.plan||a.s)-(start+n))<9&&Math.abs(x-a.x)<2.81&&['ride','gate','ramp','hut'].includes(a.k)))x=-x;
        at(r()>.572?'rock':'tree',n+r()*3,x);
      }
      for(let v=(Math.floor(start/500)+1)*500;v<=start+LEG;v+=500)this.add('post',v,-10.3,v);
    }
    fill(){
      // Keep only the next few seconds of play in the per-frame collision pass.
      const active=this.objects;this.objects=this.forecast;
      while(this.next<this.s+322){this.course(this.band++);this.next=this.band*LEG}
      this.forecast=[];
      for(const o of this.objects)if(o.s<this.s+270)active.push(o);else this.forecast.push(o);
      this.objects=active;
      this.objects=this.objects.filter(o=>o.s>this.s-(o.k==='cave'?46:29));
    }
    advanceWildlife(o,dt){
      if(this.s<o.startAt)return;
      if(!o.entrySpeed)o.entrySpeed=clamp((this.speed+17+12*(1-Math.exp(-this.s/950)))*.5,15,35)*o.pace;
      o.anim+=dt*(o.entrySpeed*.79);
      const runSpeed=o.entrySpeed*(1+Math.sin(o.anim*.271)*.064);
      o.s+=runSpeed*dt;
      o.x=o.base+.37*Math.sin(o.anim*.499);
      if(wing(o.arg))o.alt=o.high+.457*Math.sin(o.anim*.391);
      else if(rides[o.arg].type==='runner'||rides[o.arg].type==='heavy')o.alt=.13*Math.abs(Math.sin(o.anim*1.74));
      if(o.s>o.plan+52)o.used=true;
    }
    resetRotation(){
      this.spin=false;this.angle=0;this.rotationSpeed=0;this.align=0;
    }
    liftOff(bonus=true){
      this.onGround=false;this.h=Math.max(.07,this.h);this.vy=Math.max(this.vy,6.3);
      this.flightSpan=4.65+(this.perk==='soar'&&this.mount===3?2:0);
      this.flight=this.flightSpan;this.flightBoost=0;this.flightScored=false;
      this.resetRotation();this.held=false;this.air=0;this.airPeak=this.h;
      this.landingTilt=-.114;this.dived=false;this.diveTimer=0;
      if(bonus)this.ignite(3,2.163);
    }
    leaveFlight(){
      if(!wing(this.mount))return;
      const from=this.mount;
      this.flight=this.flightBoost=0;this.mount=0;this.guard=0;
      this.vy=Math.min(-2,this.vy);this.held=false;this.resetRotation();this.dived=false;
      this.emit('leave',{id:from,why:'flight'});this.emit('descent',from);
    }
    addSeat(id){
      const key=teamSlot(id);
      if(id===this.mount||vehicle(id)||!teamLimit(this.mount,this.prone))return false;
      if(this.mount===7&&key==='lead'||!vehicle(this.mount)&&key!=='small')return false;
      const previous=this.team.findIndex(p=>teamSlot(p)===key);
      if(previous>=0){
        const old=this.team.splice(previous,1)[0];
        this.emit('leave',{id:old,why:'relay'});
      }
      this.team.push(id);this.count('passengers');this.stats.maxTeam=Math.max(this.team.length,this.stats.maxTeam||0);
      this.award(this.team.length===3?'全队到齐':previous>=0?'乘客接力':'伙伴上车',this.team.length===3?1000:previous>=0?200:500);
      this.emit('passenger',id);return true;
    }
    changeMount(id,manual=false){
      if(!rides[id])return false;
      let old=this.mount,had=this.team.slice();
      if(!manual){
        const boarded=this.addSeat(id);
        if(!boarded&&this.lockMount&&old&&id!==old){
          // A passing animal can grant energy without joining this team.
          const before=this.energy;
          this.award('沿途补给',50,false);this.charge(20);
          this.emit('refill',Math.round(this.energy)-Math.round(before));return true;
        }
        ++this.taken;this.ever|=1<<id;this.charge(18);
        if(id===1)this.count('penguins');
        if(id===2)this.count('yetis');
        if(boarded)return true;
        if(id===6)this.count('wolf');
      }
      if(this.firstSled)this.endStart(false);
      this.mount=id;this.guard=rides[id].shield;this.prone=false;
      this.flight=this.flightBoost=0;
      if(old!==id)this.team=[];
      if(wing(id))this.liftOff(!manual);
      else if(!this.canFlip)this.resetRotation();
      if(!manual){
        const preserve=vehicle(id)&&old&&old!==id&&!vehicle(old);
        const carried=preserve?[old,...had]:old!==id?had:[];
        if(old&&!preserve)this.emit('leave',{id:old,why:'relay'});
        if(old===id&&id===2)this.team=[];
        this.count('rides');
        this.award(old===id?'接力换乘':vehicle(id)?'雪橇出发':old?(this.onGround?'雪道换乘':'空中接力'):'接上伙伴',
          old===id?200:vehicle(id)?400:old?200:100);
        this.emit('ride',id);
        for(const other of carried)if(!this.addSeat(other))this.emit('leave',{id:other,why:'relay'});
        this.wake=.96;this.invul=Math.max(this.invul,.23);
      }
      return true;
    }
    endStart(struck){
      if(!this.firstSled)return;
      this.firstSled=false;this.emit('launch',struck);
      if(struck){this.invul=.462;this.wake=1.05;this.award('破雪出发',100)}
    }
    jump(hold=true){
      if(this.death)return;
      if(this.ice>0){
        this.breakTaps++;this.ice=Math.max(0,this.ice-.354);
        this.emit('crack',this.breakTaps);
        if(this.ice===0||this.breakTaps>=4)this.thaw(true);
        return;
      }
      if(this.crash>0){this.crash=Math.max(.012,this.crash-.281);this.emit('struggle');return}
      if(this.flight>0){this.flightBoost=.67;this.vy=Math.max(6.96,this.vy);this.emit('flap');return}
      this.held=hold;
      if(this.onGround){this.endStart(false);this.takeOff(false)}
      else if(this.vy<0&&this.h<.64)this.buffer=.103;
    }
    release(){this.held=false}
    takeOff(ramp=false,power=0,lift=0,kind=''){
      this.onGround=false;this.launchKind=kind||(ramp?'ramp':'jump');
      const k=ramp?12.25:6.84;
      this.vy=(power||k)+(this.mount===1?.67:this.mount===5?1.033:this.mount===9?1.15:0)+
        clamp(pitch(this.s)*this.speed,-4.1,.41);
      this.h=Math.max(lift||0,this.h,ramp?1.17:.042);
      this.air=0;this.resetRotation();this.buffer=0;this.airPeak=this.h;
      this.diveTimer=0;this.dived=false;this.landingTilt=Math.atan(pitch(this.s));
      this.emit(ramp?'ramp':'jump');
    }
    skill(){
      if(this.death||this.crash>0||this.ice>0||this.energy<100)return false;
      if(this.firstSled)this.endStart(false);
      this.energy=0;this.power=rides[this.mount].seconds;this.ignite(3,this.power);
      const id=this.mount;
      if([1,5,13,14].includes(id))this.magnet=this.power+1.65;
      if(wing(id)){
        this.flight=Math.min(9.6,this.flight+this.power);this.flightSpan=Math.max(this.flightSpan,this.flight);
        this.flightBoost=1.4;
      }else if([5,8,9,10,16].includes(id)){
        if(this.onGround)this.takeOff(false,13.85,0,'power');
        this.vy=Math.max(this.vy,10.1);
      }
      if(id===2||id===15)for(const o of this.objects)
        if(!o.used&&o.s>=this.s&&o.s<this.s+55&&dangerous.has(o.k))this.destroy(o);
      this.emit('skill',id);return true;
    }
    destroy(o,reward=true){
      o.used=true;
      if(o.k==='rock')this.count('rocks');
      this.emit('smash',o);
      if(reward)this.award(o.k==='rock'?'击碎岩石':o.k==='log'?'劈断倒木':o.k==='icicle'?'击碎冰锥':'冲破障碍',o.k==='rock'?120:80,false);
    }
    hurt(kind,forced=false){
      if(this.death||this.crash>0||this.invul>0&&!forced)return 'skip';
      if(this.safe&&!forced)return 'skip';
      if(this.firstSled&&!forced){this.endStart(true);return 'sled'}
      this.hits++;this.streak=0;this.wake=0;
      if(this.team.length){
        const id=this.team.pop();this.invul=.87;this.speed*=.927;this.gap-=1.87;
        this.emit('leave',{id,why:'hit'});this.emit('lostSeat',id);return 'passenger';
      }
      if(this.guard>0){
        const id=this.mount;--this.guard;
        this.invul=1.01;this.speed*=.796;this.gap-=3.72;
        if(id===2&&this.guard){
          this.prone=true;this.emit('prone');return 'prone';
        }
        if(this.guard===0){
          this.mount=0;this.prone=false;this.flight=0;this.flightBoost=0;this.emit('leave',{id,why:'hit'});
        }
        this.emit('guard',{id,left:this.guard});return 'guard';
      }
      this.crashSpan=kind==='flip'||kind==='hard'?1.42:1.24;this.crash=this.crashSpan;
      this.invul=2.14;this.speed=Math.max(4,this.speed*.214);this.gap-=5.2;
      this.held=false;this.vx*=.41;this.extinguish();this.count('falls');
      if(this.golden>0){--this.golden;this.comboLife=7.4;this.emit('insured',this.golden)}
      else{this.mult=1;this.comboLife=0}
      this.emit('crash',kind);return 'crash';
    }
    thaw(active){
      this.ice=0;this.invul=.83;this.emit('thaw',active);
      if(active){this.ignite(1,1.29);this.award('破冰反击',150)}
    }
    revive(){
      if(!this.death||this.revives||this.mode!=='chase')return false;
      this.revives++;this.death=false;this.gap=36;this.crash=this.ice=0;
      this.mount=0;this.team=[];this.guard=0;this.prone=false;this.flight=0;this.ball=0;
      this.firstSled=false;this.rocket=2.35;this.invul=3.72;this.speed=24;
      this.h=0;this.held=false;this.takeOff(false,13.62,0,'rocket');this.ignite(3,2.68);
      this.emit('rescue');return true;
    }
    land(on='snow'){
      if(!this.canFlip)this.resetRotation();
      const turns=Math.round(this.angle/TAU),error=this.badAngle;
      const hardHit=this.vy-this.speed*pitch(this.s);
      this.landingSpeed=-hardHit;this.onGround=true;this.h=0;this.vy=0;
      const bad=error>this.tolerance&&this.angle>.57;
      const hard=hardHit< -20.75&&!turns&&Math.abs(pitch(this.s))<.091&&this.launchKind!=='rocket';
      if(bad||hard){
        this.extinguish();this.hurt(bad?'flip':'hard',true);
      }else if(turns>0){
        const clean=error<.37;
        this.flips+=turns;this.streak+=turns;this.bestCombo=Math.max(this.bestCombo,this.streak);
        this.stats.maxAirTurns=Math.max(turns,this.stats.maxAirTurns||0);
        this.charge(12*turns);this.gap+=clean?5:2.4;
        const base=vehicle(this.mount)?1000:this.mount===2?800:50;
        this.award(vehicle(this.mount)?'雪橇空翻':this.mount===2?'雪怪空翻':turns===1?'后空翻':turns+' 圈连翻',base*turns);
        this.ignite(Math.min(turns,3),.58+turns*.327+(clean?.174:0));
        this.emit('flip',{turns,clean});
      }else this.emit('land',this.landingSpeed);
      this.resetRotation();this.air=0;this.landingTilt=0;
      if(this.buffer>0&&this.crash<=0&&on==='snow')this.takeOff(false);
      return !bad&&!hard;
    }
    collect(o){
      o.used=true;this.coins++;this.charge(3.14);this.emit('coin',o);
      const l=o.line;
      if(l&&!l.done&&++l.got===l.count){
        l.done=true;this.count('lines');this.award('整串收集',50);this.ignite(1,.78);this.emit('line',o);
      }
    }
    interact(o,ds,dx){
      if(o.used||this.death)return;
      const id=this.mount;
      if(o.k==='coin'){
        const mag=this.magnet>0?12:id===1?2.86:1.52;
        if(Math.abs(ds)<(this.magnet>0?6:1.75)&&dx<mag&&(Math.abs(this.h-o.alt)<2.2||this.magnet>0))this.collect(o);
        return;
      }
      if(o.k==='sign'||o.k==='post')return;
      if(dx>o.w+.22)return;
      if(o.k==='ramp'){
        if(ds<.51&&ds>-.52&&this.onGround&&this.crash<=0&&!this.ice){
          o.used=true;this.takeOff(true,o.arg===1?16.44:o.arg===2?14.1:12.25);
        }return;
      }
      if(o.k==='cloud'){
        if(Math.abs(ds)<4.6&&this.h>o.alt-.85&&this.h<o.alt+.44&&this.vy<=0&&!this.onGround&&!this.flight){
          o.used=true;const wasClean=this.land('cloud');
          if(wasClean){this.award('云上弹跳',400);this.count('clouds');this.takeOff(false,11.47,o.alt,'cloud');this.emit('cloud')}
        }return;
      }
      if(o.k==='cave'){
        if(Math.abs(ds)<1.62){
          o.used=true;
          if(this.h>=4.97){this.award('翻越冰洞',420);this.takeOff(true,11.6,9.17,'ridge');this.emit('roof')}
          else this.cave={until:o.s+o.length,x:o.x,hits:this.hits,roof:4.52};
        }return;
      }
      if(o.k==='icicle'){
        if(Math.abs(ds)<1.06&&this.cave&&this.h+this.seatHeight>1.36&&this.h<5.05){
          o.used=true;
          if(this.boost>0)this.destroy(o);
          else {this.hurt('icicle');this.vy=Math.min(this.vy,-4.32)}
        }return;
      }
      if(o.k==='ride'){
        if(Math.abs(ds)>2.13||this.crash>0||this.ice>0)return;
        const flying=wing(o.arg);
        if(flying?(this.h+this.seatHeight<o.alt-2.68||this.h>o.alt+1.96):this.h>1.88+o.alt)return;
        o.used=true;this.changeMount(o.arg);return;
      }
      if(Math.abs(ds)>1.16)return;
      if(o.k==='chest'){
        if(Math.abs(this.h-o.alt)<2.64){
          o.used=true;this.coins+=12;this.charge(22);this.award('星翼宝箱',800);this.emit('chest',o);
        }return;
      }
      if(o.k==='hut'){
        if(this.h>6.2)return;
        o.used=true;
        if(this.h>3.12&&this.vy<4){
          if(this.angle>.6&&!this.land('roof'))return;
          this.count('roof');this.award('屋顶起跳',400);this.takeOff(true,13.28,5.52,'roof');this.emit('roof');
        }else if(this.h<2.42&&dx<2.731&&!this.crash&&!this.ice){
          this.count('huts');if(id===8)this.count('pandaHut');
          this.award('穿过木屋',200);this.emit('hut',o.arg);
          if(o.arg===1)this.changeMount(4);
          else if(this.perk==='cabin'){this.ignite(2,3.01);this.emit('heater')}
          else {this.coins+=6;this.charge(19)}
        }else if(this.boost>0)this.destroy(o);
        else this.hurt('eave');
        return;
      }
      if(this.h>o.height)return;
      if(o.k==='gate'){
        o.used=true;this.gates++;this.ignite(1,1.83);this.charge(15);this.gap+=2.26;
        this.award('穿门加速',85);this.emit('gate');
      }else if(o.k==='ice'){
        if(this.h<.26){o.used=true;
          if(this.safe){this.award('踏碎冰面',200);this.emit('thaw',false)}
          else{this.ice=2.19;this.breakTaps=0;this.speed*=.32;this.emit('freeze')}
        }
      }else if(o.k==='ball'){
        o.used=true;this.ball=4.32;this.ignite(3,4.32);this.count('snowballs');this.award('滚雪球',300);this.emit('ball');
      }else if(dangerous.has(o.k)){
        if(this.firstSled){this.endStart(true);this.destroy(o,false)}
        else if(this.boost>0||this.ball>0||this.rocket>0)this.destroy(o);
        else if(o.k==='rock'&&!this.onGround&&this.h>.87&&this.vy< -1.48&&this.canLand){
          this.destroy(o,false);this.land('rock');this.count('stomp');this.award('踩石跳',200);this.takeOff(false,7.92,1.43,'stomp');this.emit('stomp');
        }else{
          const outcome=this.hurt(o.k);
          if(outcome==='skip')return;
          if(outcome!=='crash')this.destroy(o,false);else o.used=true;
        }
      }
    }
    rotation(dt){
      // A held jump owns the rotation. Never forecast a landing or discard
      // angular travel at a turn boundary, including during a powered glide.
      if(this.canFlip&&this.held&&this.air>.134&&!this.crash){
        const brisk=this.mount===1&&this.perk==='spin'?1.24:1;
        const whole=Math.floor(this.angle/TAU);
        this.spin=true;
        this.rotationSpeed=TAU*(vehicle(this.mount)?.825:this.mount===2?.93:1.012)*brisk*(this.team.some(wing)?1.094:1);
        this.angle+=dt*this.rotationSpeed;
        if(Math.floor(this.angle/TAU)>whole){this.emit('rotation',whole+1);this.align=.058}
      }else if(this.spin&&!this.held){
        const nearest=Math.round(this.angle/TAU)*TAU;
        if(this.assisting&&Math.abs(nearest-this.angle)<=this.tolerance){
          this.rotationSpeed=0;
          this.angle=damp(this.angle,nearest,17,dt);
          if(Math.abs(nearest-this.angle)<.0001)this.angle=nearest;
        }else{
          this.rotationSpeed*=Math.exp(-dt*33);
          this.angle+=this.rotationSpeed*dt;
        }
      }
      const toward=Math.atan(pitch(this.s+this.speed*.088))+
        clamp(this.vy*.017,-.176,.195)*clamp(this.h/1.93,0,1);
      this.landingTilt=damp(this.landingTilt,toward,this.held?7.5:13,dt);
    }
    airMotion(dt,dy){
      this.air+=dt;
      if(this.flight>0){
        this.flight=Math.max(0,this.flight-dt*(this.diveHeld?4:1));
        const target=(this.perk==='soar'&&this.mount===3?10.46:8.28)+(this.flightBoost>0?2.32:0);
        this.vy+=((this.cave?1.04:target)-this.h)*14.8*dt-this.vy*dt*6.47;
        this.h=Math.max(.1,this.h+this.vy*dt-dy*.21);
        this.landingTilt=clamp(.017*this.vy,-.22,.12);
        if(this.h>7.87&&!this.flightScored){this.flightScored=true;this.award('飞越云线',800);this.emit('breakCloud')}
        if(this.flight<=0)this.leaveFlight();
        return;
      }
      const soaring=this.power>0&&this.mount===5;
      if(soaring||this.rocket>0){
        const desired=this.rocket>0?8.17:3.98;
        this.vy+=((desired-this.h)*13.62-5.2*this.vy)*dt;
      }else{
        let gravity=this.mount===9?10.32:this.mount===1?12.96:this.mount===4&&this.suit?10.41:13.85;
        if(this.diveHeld)gravity+=11.5;
        if(this.held&&this.air<.154&&this.launchKind==='jump')this.vy+=17.9*dt;
        this.vy-=gravity*dt;
      }
      this.h+=this.vy*dt-dy;this.airPeak=Math.max(this.airPeak,this.h);
      if(this.cave){
        const maxH=Math.max(1,this.cave.roof-1.62-this.seatHeight);
        if(this.h>maxH){
          this.h=maxH;
          if(this.vy>2.5){if(!this.safe)this.hurt('icicle');else this.emit('skim')}
          this.vy=Math.min(-3,this.vy);
        }
      }
      if(!this.dived&&this.airPeak>6.42&&this.vy< -8.3&&this.h>0){
        this.diveTimer+=dt;
        if(this.diveTimer>=(this.diveHeld?.078:.151)){
          this.dived=true;this.count('dive');this.ignite(this.airPeak>8.6?2:1,1.51);
          this.award('俯冲点火',200);this.emit('dive');
        }
      }
      this.rotation(dt);
      if(this.h<=0)this.land();
    }
    // Below the roof each entrance forks into a central passage and an outside path.
    // Only constrain sideways travel at the rock itself, without locking steering to a track.
    followWall(){
      const wall=this.passage;
      if(!wall)return;
      const d=this.s-wall.s;
      if(d>wall.length+3.1){this.passage=null;return}
      if(this.h>5.16||this.rocket)return;
      const dx=this.x-wall.x;
      const inTube=wall.outside===0;
      const bound=smooth(clamp((d+12.84)/10.334,0,1));
      const allowed=mix(5.679,inTube?3.315:8.921,bound);
      if(inTube?Math.abs(dx)<=allowed:dx*wall.outside>=allowed)return;
      this.x=wall.x+allowed*(inTube?Math.sign(dx):wall.outside);
      this.vx=0;
    }
    tick(input,dt=STEP){
      if(this.death)return;
      const oldZone=this.region,crashed=this.crash>0,frozen=this.ice>0;
      const y0=surface(this.s,this.x);this.t+=dt;
      for(const k of ['invul','crash','boost','power','magnet','buffer','wake','ice','rocket','ball','flightBoost','comboLife','align'])
        if(this[k]>0)this[k]=Math.max(0,this[k]-dt);
      if(!this.boost&&this.flame){this.flame=0;this.emit('coast')}
      if(!this.comboLife&&this.mult>1){--this.mult;this.comboLife=this.mult>1?3.27:0}
      if(crashed&&!this.crash)this.emit('up');
      if(frozen&&!this.ice)this.thaw(false);
      const hard=1-Math.exp(-this.s/1070),cruise=17.45+11.3*hard;
      const slope=pitch(this.s),ride=rides[this.mount];
      const thrust=[0,5.31,9.31,13.675][this.flame]+(this.wake?2.21:0);
      const legs=this.mount===6&&this.perk==='sprint'?4:this.prone?2.4:0;
      const goal=cruise+thrust+legs+ride.speed-12.6*(slope+.127);
      this.speed=clamp(damp(this.speed,this.crash||this.ice?4.7:goal,thrust?2.86:1.61,dt),3.9,51);
      const steer=clamp(input||0,-1,1)*(this.ice?.028:this.crash?.14:1);
      this.lean=damp(this.lean,steer,10.8,dt);
      this.vx=damp(this.vx,steer*(11.3+hard*3.7+(this.mount===1?1.57:0)),this.onGround?13.2:8.4,dt);
      this.x+=this.vx*dt;
      this.followWall();
      if(Math.abs(this.x)>LIMIT){this.x=clamp(this.x,-LIMIT,LIMIT);this.vx=0}
      const advance=this.speed*dt;this.s+=advance;this.stats.km=Math.floor(this.s);
      if(this.firstSled&&this.s>=27)this.endStart(false);
      if(this.cave&&(this.s>=this.cave.until||Math.abs(this.cave.x-this.x)>4.89)){
        if(this.hits===this.cave.hits&&this.s>=this.cave.until){
          this.count('safeCaves');this.award('无伤出洞',300);this.emit('exitCave');
        }
        this.cave=null;
      }
      if(!this.onGround)this.airMotion(dt,surface(this.s,this.x)-y0);
      if(this.s>=this.nextMark){
        const passed=this.t-(this.s-this.nextMark)/this.speed;
        const seconds=passed-this.splitStart;
        const split={no:this.nextMark/500,at:this.nextMark,seconds,speed:500/seconds};
        this.splits.push(split);if(this.splits.length>40)this.splits.shift();
        this.splitStart=passed;this.nextMark+=500;this.emit('split',split);
      }
      for(const o of this.objects){
        if(o.used)continue;
        if(o.k==='ride')this.advanceWildlife(o,dt);
        const ds=o.s-this.s;
        if(o.k==='cave'&&ds<=12.84&&ds>0&&!this.passage){
          const dx=this.x-o.x,d=Math.sign(dx);
          const outside=Math.abs(dx)>=5.679&&Math.abs(o.x+d*8.921)<LIMIT?d:0;
          this.passage={s:o.s,x:o.x,length:o.length,outside};
        }
        if(ds<7&&ds> -5)this.interact(o,ds,Math.abs(o.x-this.x));
      }
      if(this.next<this.s+262||this.s-this.crossing>36){this.fill();this.crossing=this.s}
      if(!this.power)this.charge(dt*1.97);
      if(this.mode==='chase'){
        const hunter=cruise+1.93+hard*3.72+Math.max(0,this.t-75)*.026;
        this.gap=clamp(this.gap+advance-hunter*dt,0,72);
        if(!this.gap){this.death=true;this.emit('end')}
      }else this.gap=72;
      if(this.region!==oldZone)this.emit('zone',this.region);
    }
  }
  return {Game,Encounters,distribution,rides,routes,zones,zone,wing,vehicle,teamSlot,teamLimit,STEP,TAU,LEG,LIMIT,damp,clamp,mix,smooth,random,hash,height,pitch,surface,center,heading};
})(typeof Almanac==='undefined'?require('./almanac.js'):Almanac);
if(typeof module!=='undefined')module.exports=Rush;
