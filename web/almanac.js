/* All tuning is for Snow Rush's three-dimensional course. No timings depend on frame rate. */
const Almanac=(()=>{
  'use strict';
  const rides=[
    ['双板滑雪','双板','蹬杖疾驰','蹬杖冲出雪雾，短时带焰。','转弯灵活，贴坡起跳。',0,0,0,0,'ski',2.25,'#2dd8ee'],
    ['浪花企鹅','企鹅','磁力滑行','常见的低速伙伴，贴地吸附雪币。','追上第二只会换乘。被撞时黑羽飞散。',1,.68,.72,0,'glide',3.15,'#35cde8'],
    ['毛球雪怪','雪怪','雪崩拳','留意冰洞前和山谷里的雪怪路牌。','站立时只能跳，首撞趴滑后可空翻、接伙伴。',2,1.63,2.16,1,'heavy',2.15,'#84b4ff'],
    ['赤羽山鹰','山鹰','展翼升空','接住你飞过山谷，按技能延长航程。','在上方带飞，脱离时留意下方落点。',1,0,3.2,0,'wing',3.7,'#ff9a52'],
    ['极光雪摩托','摩托','涡轮增压','追逐时穿过红色车库才能换车。','一大一小两席，另可让飞行伙伴在车前领航。',1,.79,4.3,3,'sled',5.1,'#ff6257'],
    ['噗噗龙','小龙','喷火冲刺','喷出星火，低空吸取币串。','踏过跳台可飞得更高，能带一只小伙伴。',1,1.15,2.1,1,'glide',4.1,'#25d3a5'],
    ['霜尾雪狼','雪狼','逐风疾跑','四足奔跑，快速跨越冰面。','背后可以再坐一只企鹅或小熊猫。',1,1.05,3.45,1,'runner',3.8,'#77c2f2'],
    ['铃铛鹿橇','鹿橇','星蹄踏雪','驯鹿牵着雪橇驶过冰原。','前方鹿角标出方向，橇上可载一大一小。',1,.42,3.85,2,'sled',4.3,'#f5ae49'],
    ['竹团大熊猫','大熊猫','竹节弹跳','向上弹起再沿坡俯冲。','厚实的身躯能护住两次，还能带小伙伴。',2,1.23,1.36,1,'heavy',2.55,'#85e293'],
    ['云朵羊驼','羊驼','浮云步','跃向高处，减缓下落。','滞空更久，适合借云台接连续翻转。',1,1.13,1.38,1,'runner',2.75,'#ffb285'],
    ['翡翠滑龟','滑龟','龟壳飞旋','从地面弹射，护壳撞碎路障。','重心低，能被其他伙伴搭载。',1,.68,1.12,0,'glide',3.11,'#5ac99b'],
    ['燕尾纸鸢','纸鸢','借风','沿气流升向高空的币串。','高空接力，靠近时跳起更容易抓住。',1,0,2.38,0,'wing',3.67,'#fb7454'],
    ['丹顶云鹤','云鹤','云桥','飞越屋檐，冲向高处云台。','双腿和长颈能帮你辨认带飞方向。',1,0,3.15,0,'wing',3.72,'#ffeece'],
    ['星眸夜蝠','夜蝠','回声滑翔','穿过夜色，吸附金币。','蓝翼在暗处发亮，离开时洒下紫羽。',1,0,2.74,0,'wing',3.25,'#bba5ff'],
    ['红叶小熊猫','小熊猫','落叶飘','沿雪道卷起一片旋风吸取雪币。','小个子能搭便车，大熊猫则能载人。',1,.79,1.86,0,'glide',3.01,'#ed9450'],
    ['灯芯石灵','石灵','震地','把脚下的岩石震开。','两层石甲，能带一只小伙伴。',2,1.36,1.04,1,'heavy',2.43,'#bdabff'],
    ['弹力拳套','拳套','弹簧拳','张开弹簧，借力高跳。','贴地滑行，适合在低洞里避开冰锥。',1,.66,1.72,0,'glide',2.55,'#ff9746']
  ].map(([name,short,skill,ability,tip,shield,lift,speed,seats,type,seconds,color],id)=>({id,name,short,skill,ability,tip,shield,lift,speed,seats,type,seconds,color}));
  const routes=[
    ['晴空雪谷','雪松和红色缆车之间，练习踏石、接力和穿屋。',1,2,3,'#199fda'],
    ['余晖狼岭','追上奔跑的雪狼。跳过蓝冰，冻住就连点破冰。',1,6,3,'#ed8f59'],
    ['极光冰原','驯鹿牵橇，滚进雪球后借蓝焰越过石群。',1,7,3,'#226bb6'],
    ['云灯竹海','沿竹林追滑龟，大熊猫和羊驼在崖边接力。',10,8,11,'#129b82'],
    ['桃花云渡','沿粉色花树追小熊猫，在瓦檐上方接丹顶云鹤。',14,9,12,'#d87993'],
    ['灯火夜城','循着亮窗进洞。拳套贴地，夜蝠领飞，石灵护航。',16,15,13,'#8a64bd'],
    ['风翼峰','登上云台，在长落差中练习俯冲与空中换乘。',1,5,3,'#486ad2']
  ].map(([name,desc,small,large,fly,color],id)=>({name,desc,small,large,fly,color,id}));
  const ranks=['雪道新手','雪域见习','穿林快手','山谷领滑','飞跃队长','雪峰王牌','巡山大师','雪线传奇'];
  const caps=[2,4,6,8,10,12,13,16];
  const missions=[
    ['penguins',3,'单局接到 3 只企鹅'],['rocks',5,'单局击碎 5 块岩石'],['yetis',1,'接到毛球雪怪'],
    ['flipTotal',10,'累计完成 10 圈后空翻'],['coins',80,'单局收集 80 枚雪币'],['passengers',2,'单局接上 2 名乘客'],
    ['roof',2,'单局借屋顶起跳 2 次'],['stomp',2,'单局踩石起跳 2 次'],['lines',6,'单局收齐 6 串雪币'],
    ['maxAirTurns',2,'一次腾空完成双翻'],['clouds',1,'借云台弹起'],['huts',3,'单局穿过 3 座木屋'],
    ['dive',2,'单局触发 2 次俯冲'],['safeCaves',2,'单局无伤通过 2 个冰洞'],['maxTeam',2,'同时带上 2 名乘客'],
    ['km',1700,'单局滑过 1,700 米'],['wolf',1,'沿途骑上雪狼'],['snowballs',1,'驾驭一颗雪球'],
    ['maxAirTurns',3,'一次腾空完成三翻'],['pandaHut',1,'骑大熊猫穿屋'],['coins',150,'单局收集 150 枚雪币']
  ].map(([key,goal,title],id)=>({id,key,goal,title}));
  const shop=[
    ['spin','回旋靴','skill',64,'骑企鹅时翻转加快 24%，腾空时间不变。'],
    ['soar','高空引航','skill',85,'山鹰飞得更高，基础航程延长 2 秒。'],
    ['sprint','狼爪钉鞋','skill',74,'与雪狼同行时，巡航速度增加 4 米／秒。'],
    ['cabin','暖炉引擎','skill',80,'穿过亮着金灯的屋子额外获得橙红焰。'],
    ['shield','保分徽章','skill',110,'每局前三次摔倒保留倍率，依然失速。'],
    ['scarf','星夜长巾','set',88,'莹蓝长巾在转弯、起跳时随风飘动。'],
    ['wings','星夜机翼','set',145,'为雪摩托装上双翼。集齐三件会延长腾空。'],
    ['rocket','救援火箭','item',44,'被雪崩追上后使用，每局限一次。'],
    ['headstart','起步助推','item',25,'下次雪崩追逐出发时自动使用，起步即带橙红焰。']
  ].map(([key,name,group,price,desc])=>({key,name,group,price,desc}));
  const slot=id=>id<6?id:id+11;
  const mountAt=i=>i>=17?i-11:i<6?i:-1;
  function upgrade(p){
    const base={route:0,earned:p.coins||0,rockets:2,starters:0,stars:0,skill:'',scarf:false,wings:false,
      owned:[],records:{},times:{},music:true,assist:true,shoulder:false,steering:'tap'};
    for(const [k,v] of Object.entries(base))if(p[k]===undefined)p[k]=v;
    if(!routes[p.route])p.route=0;
    if(!Number.isFinite(p.earned))p.earned=p.coins||0;
    p.earned=Math.max(p.coins,p.earned);return p;
  }
  function rank(p){return Math.min(caps.length-1,Math.floor(p.stars/3))}
  function activeSet(p){return p.skin===2&&p.earned>=150&&p.scarf&&p.wings&&p.owned.includes('wings')&&p.owned.includes('scarf')}
  function trade(p,key){
    const item=shop.find(e=>e.key===key);
    if(!item)return false;
    const buy=item.group==='item'||!p.owned.includes(key);
    if(buy){
      if(p.coins<item.price||key==='headstart'&&p.starters>=1)return false;
      p.coins-=item.price;
      if(item.group==='item'){if(key==='rocket')p.rockets++;else p.starters=1;return 'buy'}
      p.owned.push(key);
    }
    if(item.group==='skill')p.skill=p.skill===key?'':key;
    if(item.group==='set')p[key]=!p[key];
    return buy?'buy':'toggle';
  }
  function tasks(p,g){
    const r=rank(p);
    return missions.slice(3*r,3*r+3).map(m=>{
      const best=p.records[m.id]||0;
      let now=0;
      if(g)now=m.key==='flipTotal'?(p.flips||0)+g.flips:m.key==='coins'?g.coins:g.stats[m.key]||0;
      else if(m.key==='flipTotal')now=p.flips||0;
      const value=Math.min(m.goal,Math.max(best,now));
      return {...m,best,now:Math.min(m.goal,now),value,done:value>=m.goal};
    });
  }
  function settle(p,g){
    if(g.banked)return g.banked;
    const goals=tasks(p,g),before=rank(p);
    let stars=0;
    for(let m of goals){
      if(m.best<m.goal&&m.done)stars++;
      p.records[m.id]=m.value;
    }
    if(g.s>=1)p.runs++;
    p.coins+=g.coins;p.earned+=g.coins;p.flips+=g.flips;p.stars=Math.min(missions.length,p.stars+stars);
    p.mounts|=g.ever;p.combo=Math.max(g.bestCombo,p.combo||0);
    const k=g.mode==='free'?'freeBest':'best',record=p[k]||0;p[k]=Math.max(record,Math.floor(g.s));
    if(g.mode==='chase')p.bestScore=Math.max(p.bestScore||0,g.score);
    for(const v of g.splits){
      const k=String(100*g.route+v.no);if(v.no<=32)p.times[k]=Math.min(p.times[k]||Infinity,v.seconds);
    }
    return g.banked={goals,stars,before,after:rank(p),record};
  }
  return {rides,routes,ranks,caps,shop,missions,slot,mountAt,upgrade,rank,activeSet,trade,tasks,settle};
})();
if(typeof module!=='undefined')module.exports=Almanac;
