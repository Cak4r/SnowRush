// Deterministic spawn and balance audit. No save data, browser hooks or debug powers.
const assert=require('node:assert/strict'),R=require('../web/sim');
const full=process.argv.includes('--full'),routes=full?1600:96,legs=7;
const all=Array(R.rides.length).fill(0),mins={all:Infinity,garage:Infinity,yeti:Infinity};
let inFirst=0;
for(let i=0;i<routes;i++){
  const g=new R.Game({seed:i*17301+159,mode:'chase',route:i%7});
  g.objects=g.objects.concat(g.forecast);
  for(let j=1;j<legs;j++)g.course(j);
  const offers=g.objects.filter(o=>o.k==='ride'||o.k==='hut'&&o.arg===1);
  const markers=g.objects.filter(o=>o.k==='sign'&&o.arg==='garage');
  assert.equal(markers.length,offers.filter(o=>o.k==='hut').length);
  assert.equal(offers.filter(o=>(o.plan||o.s)<110).length,1);
  const counts=new Array(legs).fill(0);
  let last=-Infinity,garage=-Infinity,yeti=-Infinity;
  for(const o of offers.sort((a,b)=>(a.plan||a.s)-(b.plan||b.s))){
    const d=o.plan||o.s,id=o.k==='hut'?4:o.arg,part=Math.floor(d/R.LEG);
    const local=d-part*R.LEG;
    counts[part]++;
    if(id===4){
      assert.equal(o.k,'hut');assert(Math.abs(local-495)<6);
      assert(markers.some(m=>d>m.s&&d-m.s<60&&m.x*o.x>=0));
      mins.garage=Math.min(mins.garage,d-garage);garage=d;
    }
    if(id===2){
      assert([0,1,2,6].includes(R.zone(d,g.route)));
      assert((local>=215&&local<=225)||(local>550&&local<645));
      mins.yeti=Math.min(mins.yeti,d-yeti);yeti=d;
    }
    if(d<850)inFirst++;
    mins.all=Math.min(mins.all,d-last);all[id]++;last=d;
  }
  assert(counts.every(n=>n>=1&&n<=5));
  assert(garage>0,'every seven-region tour should have a garage');
}
const km=routes*legs*.85,total=all.reduce((a,b)=>a+b,0);
assert(mins.all>=R.distribution.gap&&mins.garage>=R.distribution.garageLegs*850-11&&mins.yeti>=R.distribution.yetiRest);
assert(total/km>3&&total/km<5);
assert(all[1]>total*.36&&all[1]>all[2]*5&&all[1]>all[4]*5&&all.every((n,i)=>!i||n>0));
console.log('PASS',JSON.stringify({routes,km,total,perKm:total/km,first:inFirst/routes,mins,all}));
if(full){
  for(const style of ['idle','skill','jump','release']){
    const values=[];let fullTeam=0,notCaught=0;
    for(let i=0;i<220;i++){
      const g=new R.Game({seed:i*731+11,route:0});
      for(let j=0;j<18000&&!g.death;j++){
        if(style!=='idle'&&j%25===0&&g.energy===100&&!g.boost)g.skill();
        if(style==='jump'||style==='release'){
          if(j%153===0)g.jump();
          // Same cadence, but the second player lets go when the dial turns green.
          if(j%153===136||(style==='release'&&g.held&&g.angle>R.TAU*.9&&g.canLand))g.release();
        }
        g.tick(0);
      }
      values.push(Math.floor(g.s));if(g.stats.maxTeam===3)fullTeam++;if(!g.death)notCaught++;
    }
    values.sort((a,b)=>a-b);
    const median=(values[109]+values[110])/2;
    console.log('PASS',style,JSON.stringify({median,firstRegion:values.filter(d=>d>=850).length,fullTeam,notCaught}));
    if(style==='idle'){assert(median>330&&median<800);assert(fullTeam===0)}
    if(style==='release')assert(median>850,'timing releases should clear the opening region');
  }
}
