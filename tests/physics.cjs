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
  if(wing(m)){let f=game({mount:m});f.jump();advance(f,242);assert(f.h>4&&f.flight>0);advance(f,380);assert(!f.flight&&f.mount===0);continue}
  let g=game({mount:m});g.jump();g.release();advance(g,242);assert.equal(g.h,0);assert.equal(g.flips,0);assert.equal(g.hits,0);
  g=game({mount:m});g.jump();
  for(let n=0;n<265&&!g.onGround;n++)g.tick(0);
  assert.ok(g.flips>=1&&g.onGround);assert.ok(g.boost>0);assert.equal(g.hits,0)
 }
 let g=game();g.jump();advance(g,64);g.release();advance(g,99);assert.ok(g.crash>0);const c=g.crash;g.jump();assert(g.crash<c);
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
