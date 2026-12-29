// Pure model contracts and route replays. These tests cannot read or alter a player's save.
const assert=require('node:assert/strict'),R=require('../web/sim'),A=require('../web/almanac');
const stats=[], make=(opt={})=>new R.Game({mode:'free',...opt});
function run(label,fn){fn();stats.push(label);console.log('PASS',label)}
function drive(g,count,input=0){for(let j=0;j<count&&!g.death;j++)g.tick(input)}
function go(g,d){for(let i=0;g.s<d&&i<50000&&!g.death;i++)g.tick(0);assert(g.s>=d,'stopped at '+g.s)}
function single(m=0,options={}){let g=make({mount:m,...options});g.objects=[];g.forecast=[];g.next=1e6;g.invul=0;return g}
function hit(g,key='rock'){let o=g.add(key,g.s,0);g.interact(o,0,0);return o}
function profile(){return A.upgrade({skin:0,coins:0,flips:0,combo:0,mounts:0,runs:0,best:0,bestScore:0,freeBest:0})}
run('moving encounters and penguin handoff',()=>{
  let g=make({mode:'chase'}),a=g.objects.find(o=>o.k==='ride');let pos=a.s;let gain=a.s-g.s;
  drive(g,150);assert(a.s>pos+5);assert(a.s-g.s<gain);
  go(g,49);assert.equal(g.mount,1);assert.equal(g.lastScore.base,100);
  go(g,74);assert.equal(g.mount,1);assert.equal(g.stats.penguins,1);
  g.changeMount(1);assert.equal(g.lastScore.base,200);assert.equal(g.team.length,0);
  assert.equal(g.stats.penguins,2);
});
run('rock branches: rescue, fire, rider, downhill belly, wipeout, stomp',()=>{
  const launch=make({mode:'chase'});hit(launch);assert(!launch.firstSled&&!launch.crash);
  let g=single();g.ignite(1,.56);hit(g);assert.equal(g.stats.rocks,1);assert(!g.crash);drive(g,57);hit(g);assert(g.crash);
  g=single(1);hit(g);assert.equal(g.mount,0);assert(!g.crash);g.invul=0;hit(g);assert(g.crash);
  g=single(2);hit(g);assert(g.prone&&g.mount===2&&g.guard===1);g.changeMount(1);assert.deepEqual(g.team,[1]);
  g.invul=0;hit(g);assert(g.mount===2&&g.prone&&!g.team.length);g.invul=0;hit(g);assert.equal(g.mount,0);
  g=single();g.takeOff();g.h=1.329;g.vy=-6;hit(g);assert.equal(g.stats.stomp,1);assert.equal(g.lastScore.base,200);assert(g.vy>0);
});
run('passengers, outrider, loss and replacement without a vehicle reset',()=>{
  const g=single(4);for(const m of [1,2,3])g.changeMount(m);
  assert.deepEqual(g.team,[1,2,3]);assert.equal(g.mount,4);assert.equal(g.lastScore.total,g.lastScore.multi*1000);
  g.changeMount(14);assert.deepEqual(g.team,[2,3,14]);assert.equal(g.guard,1);
  g.invul=0;hit(g);assert.equal(g.team.length,2);assert.equal(g.mount,4);assert(!g.crash);
  g.changeMount(1);assert.equal(g.team.length,3);
  const wolf=single(6);wolf.changeMount(1);assert.deepEqual(wolf.team,[1]);
  const deer=single(7);deer.changeMount(2);deer.changeMount(1);assert.deepEqual(deer.team,[2,1]);
});
run('a marked garage and a timed skill plus dive enable different crew sizes',()=>{
  const g=make({route:2,mode:'chase',seed:65139,starter:true,suit:true});go(g,607);
  assert.equal(g.mount,4);assert.deepEqual(g.team,[1]);assert(g.stats.huts);
  const c=make({mode:'free',mount:4,seed:13107});go(c,135);assert(c.skill());
  go(c,336);c.diveHeld=true;go(c,394);c.diveHeld=false;
  assert.deepEqual(c.team,[1,2,3]);assert.equal(c.mount,4);
  go(c,430);assert.deepEqual(c.team,[1,2]);
  const straight=make({mount:4,seed:13107});go(straight,394);assert(straight.team.length<3);
});
run('refill is not a seat or a ride, and a passenger is not the driver',()=>{
  const locked=single(1),energy=locked.energy;
  locked.changeMount(2);assert.equal(locked.mount,1);assert.equal(locked.energy,energy+20);
  assert.equal(locked.stats.yetis,undefined);assert.equal(locked.ever,1<<1);
  assert.equal(locked.taken,0);assert.equal(locked.team.length,0);
  const sled=single(4);sled.changeMount(6);
  assert.deepEqual(sled.team,[6]);assert.equal(sled.stats.wolf,undefined);
  const fresh=single();fresh.changeMount(6);assert.equal(fresh.stats.wolf,1);
});
run('air, dive and score gates',()=>{
  for(let turns=1;turns<=3;turns++){
    const g=single(0,{cap:13});g.takeOff();g.angle=R.TAU*turns;g.mult=3;
    assert.equal(g.score,0);g.land();
    assert.equal(g.flame,turns);assert.equal(g.lastScore.base,turns*50);assert.equal(g.score,turns*150);
  }
  let g=single(2,{cap:13});hit(g);assert(g.prone);g.takeOff();g.angle=R.TAU;g.mult=13;g.land();
  assert.equal(g.lastScore.total,10400);assert.equal(g.lastScore.base,800);
  g=single(4);g.takeOff();g.angle=R.TAU;g.land();assert.equal(g.lastScore.base,1000);
  g=single();g.takeOff(true,15.5);drive(g,199);assert(g.dived&&g.flame>0&&g.h>0);assert.equal(g.lastScore.base,200);
  g.angle=R.TAU*.49;g.land();assert(g.crash>0&&!g.flame);
  g=single();g.takeOff(true,20.2);g.jump();drive(g,310);assert(g.angle>=3*R.TAU);
  g.release();drive(g,72);assert.equal(g.flips,3);
  let x=single(),y=single();y.mult=13;drive(x,50);drive(y,50);assert.equal(x.speed,y.speed);
});
run('one token vs a complete chain and money vs points',()=>{
  let g=single();g.line(0,0,0,3);
  let [a,b,c]=g.objects;g.interact(a,0,0);assert.equal(g.coins,1);assert.equal(g.bonus,0);assert.equal(g.flame,0);
  g.interact(c,0,0);g.interact(b,0,0);g.interact(c,0,0);assert.equal(g.coins,3);assert.equal(g.stats.lines,1);assert.equal(g.flame,1);
});
run('physical slope differences alter hang time',()=>{
  function air(s){let g=single();g.s=s;g.speed=23;g.jump(false);let k=0;while(!g.onGround&&k++<500)g.tick(0);return k}
  assert(air(307)>air(346)+25);
});
run('low arch, high roof, eaves, cave ceiling, cloud',()=>{
  let g=single(2);g.lockMount=false;
  let o=g.add('hut',0,0,1);g.interact(o,0,0);assert.equal(g.mount,4);assert.deepEqual(g.team,[2]);
  g=single();g.h=4.411;g.vy=-6;g.onGround=false;hit(g,'hut');assert(g.stats.roof&&g.vy>0);assert.equal(g.lastScore.base,400);
  g=single();g.h=2.874;hit(g,'hut');assert(g.crash>0);
  g=single();g.cave={x:0,until:33,roof:4.52,hits:0};g.h=1.991;hit(g,'icicle');assert(g.crash>0);
  g=single();g.takeOff();g.h=5;g.vy=-3;g.interact(g.add('cloud',0,0,0,5),0,0);assert(g.vy>3&&g.stats.clouds===1);
});
run('the arch guides riders between the walls, or around the outside',()=>{
  for(const side of [-1,1])for(const bypass of [false,true]){
    const g=make({mount:4});go(g,232);
    while(g.s<301){
      const goal=side*(bypass?9:4.66);
      const dx=goal-g.x-.08*g.vx;
      g.tick(Math.abs(dx)<.26?0:Math.sign(dx));
      if(g.s>=265&&g.s<=297){
        assert(bypass?Math.abs(g.x)>8.8:Math.abs(g.x)<3.33);
        assert.equal(!!g.cave,!bypass);
      }
    }
    assert(!g.passage);
  }
});
run('freeze blocks steering, taps break it, ball keeps jumping',()=>{
  let g=single();hit(g,'ice');assert(g.ice>0);drive(g,24,1);assert(Math.abs(g.x)<.135);
  for(let j=0;j<4;j++)g.jump();assert(!g.ice&&g.flame===1);
  g=single();hit(g,'ball');g.jump();drive(g,12);assert(g.h>0&&g.flame===3);hit(g);assert.equal(g.stats.rocks,1);
});
run('ride-specific upgrades affect their own dimensions',()=>{
  const regular=single(1),fast=single(1,{skill:'spin'});regular.jump();fast.jump();drive(regular,66);drive(fast,66);
  assert(fast.angle>regular.angle);assert.equal(fast.h,regular.h);
  const bird=single(3),soar=single(3,{skill:'soar'});drive(bird,212);drive(soar,212);
  assert(soar.h>bird.h&&soar.flight>bird.flight);drive(bird,311);assert(!bird.flight&&bird.mount===0);
  const a=single(6),b=single(6,{skill:'sprint'});drive(a,110);drive(b,110);assert(b.speed>a.speed);
  const heater=single(0,{skill:'cabin'});heater.interact(heater.add('hut',0,0,2),0,0);assert.equal(heater.flame,2);
  const safe=single(0,{skill:'shield'});safe.mult=2;
  for(let k=1;k<=4;k++){safe.invul=0;safe.crash=0;hit(safe);assert(safe.crash>0);assert.equal(safe.mult,k<=3?2:1)}
});
run('rocket is explicit, one per run and preserves the course',()=>{
  const g=make({mode:'chase'});go(g,120);const coins=g.coins;g.gap=0;g.speed=4;drive(g,1);
  assert(g.death);const d=g.s;assert(g.revive());assert(!g.death&&g.coins===coins&&g.s===d&&g.rocket>0);
  drive(g,159);assert(g.h>4.5&&g.s>d);g.death=true;assert(!g.revive());
});
run('rank, idempotent settlement, spending, outfits and migration',()=>{
  const p=profile(),g=single();g.stats={rocks:5,penguins:3,yetis:1};g.coins=470;g.s=521.92;
  A.settle(p,g);A.settle(p,g);assert.equal(p.stars,3);assert.equal(A.caps[A.rank(p)],4);assert.equal(p.coins,470);
  p.skin=2;A.trade(p,'scarf');A.trade(p,'wings');assert(A.activeSet(p));A.trade(p,'shield');assert.equal(p.earned,470);assert.equal(p.coins,127);
  assert.equal(A.trade(p,'soar'),'buy');assert.equal(p.skill,'soar');assert.equal(A.trade(p,'rocket'),false);
  const money=p.coins;assert.equal(A.trade(p,'shield'),'toggle');assert.equal(p.coins,money);
  const prev={skin:2,coins:364,best:3166};A.upgrade(prev);assert.equal(prev.earned,364);assert.equal(prev.best,3166);
  const lap=single();lap.coins=79;
  assert.equal(A.tasks(p,lap).find(m=>m.key==='coins').done,false);
  lap.collect(lap.add('coin',0,0));assert.equal(A.tasks(p,lap).find(m=>m.key==='coins').done,true);
});
run('earn all 21 stars from an empty season with ordinary steering, jumps and releases',()=>{
  // Replay selectable practice setups and physical control inputs only. No object or stat injection.
  const p=profile();
  function play(route,mount,hold=0,followTunnels=false,aimForHouses=false){
    const g=make({seed:2712,route,mount,cap:A.caps[A.rank(p)]});
    const period=aimForHouses?hold+21:157;
    for(let i=0;i<36000&&g.s<6100;i++){
      if(hold&&i%period===0)g.jump();
      if(hold&&i%period===hold)g.release();
      if(followTunnels&&g.crash&&i%14===0)g.jump();
      const cave=followTunnels&&g.objects.find(o=>o.k==='cave'&&o.s+34>g.s&&o.s-g.s<49);
      const house=aimForHouses&&g.objects.find(o=>o.k==='hut'&&o.s+1>g.s&&o.s-g.s<55);
      const turn=(cave?cave.x:house?house.x:0)-g.x-.08*g.vx;
      g.tick(Math.abs(turn)<.37?0:Math.sign(turn));
    }
    A.settle(p,g);
  }
  function expectRank(n){
    assert.equal(A.rank(p),n,JSON.stringify(A.tasks(p).filter(m=>!m.done)));
    assert.equal(p.stars,n*3);
  }
  function collectCrew(){
    const sled=make({mount:4,seed:13107,cap:A.caps[A.rank(p)]});
    go(sled,135);assert(sled.skill());go(sled,336);sled.diveHeld=true;go(sled,394);A.settle(p,sled);
  }
  play(2,0,0,true);expectRank(1);
  play(6,9,110);collectCrew();expectRank(2);
  play(0,9,6,false,true);expectRank(3);
  play(6,9,110);play(0,9,6,false,true);expectRank(4);
  play(0,0,0,true);collectCrew();expectRank(5);
  function shortRoute(route,mount,seed){
    const g=make({route,mount,seed,cap:A.caps[A.rank(p)]});
    for(let i=0;i<4500&&g.s<810;i++){if((g.crash||g.ice)&&i%14===0)g.jump();g.tick(0)}
    A.settle(p,g);
  }
  shortRoute(1,0,9217);play(2,0,0,true);expectRank(6);
  // Clear three full turns over the first ramp, then deliberately release.
  const high=make({mount:9,seed:93773,cap:A.caps[A.rank(p)]});
  go(high,96);high.jump();go(high,122);assert(high.skill());
  for(let i=0;i<400&&high.angle<3*R.TAU&&!high.onGround;i++)high.tick(0);
  high.release();go(high,222);assert.equal(high.stats.maxAirTurns,3);A.settle(p,high);
  play(6,9,110);shortRoute(3,8,470067);expectRank(7);
  assert.equal(A.caps[A.rank(p)],16);assert.equal(A.tasks(p).length,0);
});
run('split timestamps and bounded streaming across seven regions',()=>{
  const g=make();go(g,6020);assert.equal(g.splits.length,12);
  assert(g.splits.every((m,i)=>m.no===i+1&&Math.abs(m.seconds*m.speed-500)<1e-6));
  assert(g.objects.length<135&&g.forecast.length<260);
  for(let i=0;i<7;i++)assert.equal(R.zone(i*850),i);
});
console.log(stats.length,'season checks passed')
