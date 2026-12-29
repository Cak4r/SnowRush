const {Game,STEP,TAU,rides,zone,height,center,surface,wing}=require('../web/sim.js'),assert=require('node:assert/strict');
const advance=(g,n,dir=0)=>{for(let i=0;i<n;i++)g.tick(dir)};
const game=(params={})=>new Game({mode:'free',...params});
const check=(label,fn)=>{fn();console.log('OK',label)};
check('pickups, flags, caps',()=>{
 let g=new Game();advance(g,358);assert.equal(g.coins,6);assert.equal(g.mount,1);advance(g,97);
 assert(g.energy<100);assert(!g.skill());advance(g,175);
 assert.equal(g.energy,100);assert(g.skill());assert(!g.skill());assert(g.power>0&&g.magnet>0);
 assert.ok(g.s>=95&&g.h>0);assert.ok(g.gap<=72);advance(g,1000);assert(g.coins>13);
});
check('short jump, one turn, botched landing and recovery',()=>{
 for(let m=0;m<rides.length;m++){
  if(wing(m)){
    const f=game({mount:m});f.jump();advance(f,242);
    assert(f.h>4&&f.flight>0&&!f.canFlip);assert.equal(f.angle,0);assert.equal(f.flips,0);
    advance(f,380);assert(!f.flight&&f.mount===0&&f.canFlip);continue
  }
  let g=game({mount:m});g.jump();g.release();advance(g,242);assert.equal(g.h,0);assert.equal(g.flips,0);assert.equal(g.hits,0);
  g=game({mount:m});g.jump();
  for(let n=0;n<265&&!g.onGround;n++){
    g.tick(0);
    if(g.angle>=TAU)g.release();
  }
  assert.ok(g.onGround);assert.equal(g.hits,0);
  if(m===2){assert(!g.canFlip);assert.equal(g.flips,0);assert.equal(g.boost,0);continue}
  assert.equal(g.flips,1);assert.ok(g.boost>0)
 }
 let g=game();g.jump();advance(g,64);g.release();advance(g,99);assert.ok(g.crash>0);const c=g.crash;g.jump();assert(g.crash<c);
});
check('same 96 m ramp: holding through 720 keeps turning, releasing banks a double',()=>{
 for(const assist of [true,false]){
  for(const release of [true,false]){
   const g=game({mount:9,assist});let peak=0;
   advanceToRamp(g);g.jump();
   for(let n=0;n<360&&!g.onGround;n++){
    g.tick(0);peak=Math.max(peak,g.angle);
    if(release&&g.angle>=2*TAU)g.release();
   }
   assert(g.onGround);
   if(release){assert.equal(g.flips,2);assert.equal(g.hits,0);assert.equal(g.stats.maxAirTurns,2)}
   else{assert(peak>2.2*TAU);assert.equal(g.hits,1);assert.equal(g.flips,0)}
  }
 }
});
function advanceToRamp(g){
 for(let n=0;n<800&&g.onGround;n++)g.tick(0);
 assert.equal(g.launchKind,'ramp');assert(Math.abs(g.s-96)<1);
}
check('powered glide passes 720, 1080, 1440 and 1800 without a pause, with or without assist',()=>{
 const replay=assist=>{
  const rotations=[],trace=[];
  const g=game({mount:5,assist,emit:(k,n)=>{if(k==='rotation')rotations.push(n)}});
  advanceToRamp(g);g.jump();
  let fired=false;
  for(let i=0;i<520;i++){
   if(!fired&&g.s>=124){assert(g.skill());fired=true}
   const before=g.angle;g.tick(0);
   if(before>0)assert(g.angle>before&&g.rotationSpeed>0,'stalled on tick '+i);
   trace.push(g.angle);
  }
  assert(fired);assert.deepEqual(rotations,[1,2,3,4,5]);return trace;
 };
 assert.deepEqual(replay(true),replay(false));
});
check('release assistance is optional and local to an upright landing, holding again resumes',()=>{
 const assisted=game({mount:9}),manual=game({mount:9,assist:false});
 for(const g of [assisted,manual]){
  advanceToRamp(g);g.jump();advance(g,120);
  assert(g.angle>TAU&&g.angle<TAU+.6);assert.equal(g.tolerance,.66);
  g.release();advance(g,25);
 }
 assert(Math.abs(assisted.angle-TAU)<.01);assert(manual.angle>TAU+.5);
 assert.equal(assisted.tolerance,.91);assert.equal(manual.tolerance,.66);
 const last=assisted.angle;assisted.jump();advance(assisted,3);assert(assisted.angle>last+.1);
});
check('upright yeti cancels rotation, prone yeti and passenger-carrying vehicles can flip',()=>{
 const g=game();g.jump();advance(g,60);assert(g.angle>2);
 g.changeMount(2);assert.equal(g.angle,0);assert(!g.canFlip&&!g.spin&&!g.rotationSpeed);
 advance(g,120);assert.equal(g.flips,0);assert(!g.hits&&!g.prone);
 g.hurt('rock');assert(g.prone&&g.canFlip);
 g.jump();advance(g,121);assert(g.angle>TAU);g.release();advance(g,66);
 assert.equal(g.flips,1);assert.equal(g.lastScore.base,800);
 const sled=game({mount:4});for(const m of [1,2,3])sled.changeMount(m);
 sled.jump();advance(sled,128);assert(sled.canFlip&&sled.angle>TAU);
 const bird=game();bird.jump();advance(bird,61);bird.changeMount(3);
 assert(!bird.canFlip&&!bird.spin&&bird.angle===0);
 bird.jump();assert(bird.flightBoost>0);advance(bird,60);assert.equal(bird.angle,0);
 bird.leaveFlight();bird.jump();advance(bird,10);assert(bird.angle>0);
 const start=new Game();assert(!start.canFlip);start.jump();assert(!start.firstSled&&start.canFlip);
});
check('protection, collision, and each special ability',()=>{
 for(let m=0;m<rides.length;m++){
   const g=game({mount:m});g.charge(100);assert(g.skill());assert(!g.skill());assert.equal(g.energy,0);
   let hits=g.hits;g.hurt('tree');assert.equal(g.hits,hits);if(m===3||m===5){advance(g,90);assert(g.h>3)}
   const h=game({mount:m});for(let i=0;i<rides[m].shield;i++){
    h.hurt('log');assert.equal(h.crash,0);h.invul=0;
   }
   assert.equal(h.mount,0);h.hurt('rock');assert(h.crash>0);
 }
 let g=game({mount:2}),o=g.add('tree',15,0);
 g.charge(100);g.skill();assert(o.used);
 g=game({mount:4});g.charge(100);g.skill();advance(g,100);assert(g.speed>25);
});
check('determinism, edge constraint, full free run and seven zones',()=>{
 let g=game({seed:8}),same=game({seed:8});
 const seen=new Set();let max=0;
 for(let i=0;i<35000;i++){
   const dir=Math.sin(i*.012);g.tick(dir);same.tick(dir);
   assert(!g.death&&Number.isFinite(g.s+g.h+g.speed+g.x+g.energy));
   assert(Math.abs(g.x)<=9.5&&g.energy>=0&&g.energy<=100);
   seen.add(zone(g.s));max=Math.max(max,g.objects.length);
 }
 assert.equal(seen.size,7);assert(max<135);assert.equal(same.score,g.score);assert.deepEqual(same.objects,g.objects)
});
check('100 unconstrained chase runs end naturally',()=>{
 const idle=[];for(let n=0;n<100;n++){
   const g=new Game({seed:731*n+11});let ends=0;g.emit=(k)=>{if(k==='end')ends++};advance(g,18000);
   assert(g.death);assert.equal(ends,1);assert.equal(g.gap,0);idle.push(Math.floor(g.s));
 }
 console.log('Idle min, median, max',Math.min(...idle),idle.sort((a,b)=>a-b)[50],Math.max(...idle));
});
