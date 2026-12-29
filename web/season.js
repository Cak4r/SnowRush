/* Season book and on-course feedback. Timers use the simulation clock so pause freezes the HUD. */
const SeasonUI=(()=>{
  const $=s=>document.getElementById(s);
  const {rides,routes,slot,activeSet,caps,rank,ranks,tasks,shop}=Almanac;
  const {icon}=Icons;
  const set=(id,v)=>{v=String(v);if($(id).textContent!==v)$(id).textContent=v};
  const pic=(m)=>'<img src="'+Portraits[slot(m)]+'" alt="'+rides[m].short+'">';
  const money=n=>icon('coin')+Math.floor(n).toLocaleString();
  const badge=t=>'<b class="minor">'+t+'</b>';
  const bar=(n,max)=>'<div class="meter"><i style="width:'+Math.min(100,n/Math.max(1,max)*100)+'%"></i></div>';
  const visit=(k,val,label)=>'<button class="row-link" data-do="'+k+'" data-value="'+val+'">'+label+icon('next')+'</button>';
  function home(p){
    set('startRoute',routes[p.route].name);set('seasonStars','★ '+p.stars);
    $('camp').style.setProperty('--map',routes[p.route].color);
  }
  function line(p,goals){
    return '<div class="pursuits">'+goals.map(m=>'<div class="quest '+(m.done?'gold':'')+'"><i>'+icon(m.done?'check':'flag')+'</i><div><b>'+m.title+'</b>'+
      '<span>'+(m.done?'已达成':m.key==='flipTotal'?'累计圈数':'最好进度')+'　'+m.value+' / '+m.goal+'</span>'+bar(m.value,m.goal)+'</div><strong>★</strong></div>').join('')+'</div>';
  }
  function taskPanel(p,g){
    const r=rank(p),goal=tasks(p,g);
    const stars=Array.from({length:3},(_,i)=>'<span class="'+(i<p.stars%3||r===7?'earned':'')+'">★</span>').join('');
    return '<div class="badgecase"><div>'+stars+'</div><strong>'+ranks[r]+'</strong><small>积分倍率上限 ×'+caps[r]+'　　累计 '+p.stars+' 星</small></div>'+
      (goal.length?line(p,goal)+'<p class="note">集齐本组 3 颗星，结算时升为「'+ranks[r+1]+'」，倍率上限提升至 ×'+caps[r+1]+'。</p>':'<div class="hint">已完成全部 21 项挑战。保持连贯动作，冲击 ×16！</div>')+
      (g?'<p class="note">本局结算后保存进度。单局目标取最好成绩。</p>':'');
  }
  function routesPanel(p){
    return '<div class="trail-list">'+routes.map((m,i)=>'<button class="route'+(i===p.route?' chosen':'')+'" data-do="route" data-value="'+i+'" style="--map:'+m.color+'"><div class="pins">'+pic(m.large)+pic(m.fly)+'</div><div><b>'+m.name+(i===p.route?'　出发地':'')+'</b><span>'+m.desc+'</span></div><i>'+icon(i===p.route?'check':'next')+'</i></button>').join('')+
      '</div><p class="note">从所选雪道出发，每 850 米切换下一片区域。头像是沿途可追上的伙伴。</p>';
  }
  function shopPanel(p){
    const star=p.earned>=150,parts=Number(star)+Number(p.owned.includes('scarf'))+Number(p.owned.includes('wings'));
    let page='<div class="purse"><span>'+money(p.coins)+'</span><small>仅使用游戏雪币</small></div>';
    for(const group of ['skill','item','set']){
      const title={skill:'专长 · 每次装备一项',item:'补给 · 每次使用一份',set:'星夜套装 · '+parts+' / 3 件'}[group];
      page+='<h3>'+title+'</h3>';
      if(group==='set')page+='<div class="hint">'+(activeSet(p)?'套装已生效，雪摩托滞空更久。':'选用星夜阿驰，同时佩戴长巾与机翼，延长雪摩托滞空时间。')+'<br>星夜阿驰　'+(star?'已解锁':'累计 '+p.earned+' / 150 枚雪币解锁')+'</div>';
      for(const m of shop.filter(m=>m.group===group)){
        const owned=p.owned.includes(m.key),on=group==='skill'?p.skill===m.key:p[m.key];
        const forbid=m.key==='headstart'&&p.starters>0;
        const badge=group==='item'?' ×'+(m.key==='rocket'?p.rockets:p.starters):'';
        const label=owned?on?'✓ 已装备':'装备':forbid?'已备好':money(m.price);
        page+='<div class="gear-item"><div><b>'+m.name+badge+'</b><span>'+m.desc+'</span></div><button data-do="trade" data-value="'+m.key+'" class="'+(on?'wear':owned?'own':'')+'" '+(forbid||!owned&&p.coins<m.price?'disabled':'')+'>'+label+'</button></div>';
      }
    }
    return page+'<p class="note">购买专长后自动装备，点击已装备可卸下。雪币不够时可在练习中积攒。</p>';
  }
  function splits(g){
    if(!g.splits.length)return '<p class="note">滑过第一个 500 米路牌即可查看分段均速。</p>';
    return '<details class="laps"><summary>最近分段　'+lapLabel(g.splits.at(-1))+'</summary>'+
      g.splits.slice(-8).reverse().map(v=>'<div><span>'+String(v.at-500)+'–'+v.at+' m</span><b>'+v.seconds.toFixed(1)+' 秒</b><b>'+v.speed.toFixed(1)+' m/s</b></div>').join('')+'</details>';
  }
  const lapLabel=v=>v.at+' m　'+v.seconds.toFixed(1)+' 秒　'+v.speed.toFixed(1)+' m/s';
  function summary(g){
    const b=g.banked;if(!b)return '';
    const next=b.goals.find(m=>!m.done);
    return '<div class="season-report"><strong>'+ranks[b.after]+'　★ +'+b.stars+'</strong><span>本局最高倍率 ×'+(g.maxMult||1)+'　击碎 '+(g.stats.rocks||0)+' 块岩石</span></div>'+
      (next?'<p class="note">下次试试　'+next.title+'　'+next.value+' / '+next.goal+'</p>':b.after>b.before?'<div class="hint">完成本组挑战，倍率上限升至 ×'+caps[b.after]+'！</div>':'')+splits(g);
  }
  let payAt=0,lastPayload=null,payout=0,stripAt=-1,priority=0,taskText='',roster='',lastTick=0,notified=new Set();
  function strip(g,message,len=1.68,level=2){
    if(stripAt>g.t&&level<priority)return;
    set('eventStrip',message);stripAt=g.t+len;priority=level;
    $('eventStrip').hidden=false;
  }
  function start(p,g){
    payAt=-10;lastPayload=null;stripAt=-1;priority=0;taskText='';roster='!';lastTick=-1;
    notified=new Set(tasks(p,null).filter(m=>m.done).map(m=>m.id));
    $('fieldInfo').hidden=$('eventStrip').hidden=true;
    const next=tasks(p,g).find(m=>!m.done);
    if(next)strip(g,'★ '+next.title+'　'+next.value+'/'+next.goal,2.66,1);
    else strip(g,ranks[rank(p)]+' · 倍率上限 ×'+g.cap,2.1);
  }
  function on(p,g,k,a){
    switch(k){
      case 'points':
        payAt=g.t;lastPayload=a;payout=0;
        set('playName',a.label);set('playValue','+'+a.base+' ×'+a.multi);
        $('pointLabel').hidden=false;break;
      case 'split':strip(g,lapLabel(a),2.91,5);break;
      case 'coin':
        $('coins').animate?.([{transform:'scale(1.4)',color:'#ffe569'},{transform:'scale(1)'}],{duration:218});break;
      case 'leave':if(a.why==='hit')strip(g,rides[a.id].short+' 离队',1.34,3);break;
      case 'insured':strip(g,'保分徽章生效 · 剩 '+a+' 次',1.83,4);break;
      case 'flight':case 'ride':case 'passenger':roster='!';break;
    }
  }
  function draw(p,g){
    set('runScore',g.score.toLocaleString());set('multiplier','×'+g.mult);
    $('chain').firstElementChild.style.transform='scaleX('+Math.min(1,g.comboLife/7.4)+')';
    const alive=!g.death;
    if(lastPayload&&g.t-payAt>.576&&!payout){payout=1;set('playValue','+'+lastPayload.total.toLocaleString())}
    $('pointLabel').hidden=!alive||!lastPayload||g.t-payAt>1.34;
    const key=g.mount+'-'+g.team.join('.')+g.prone;
    if(key!==roster){
      roster=key;
      $('crewRow').innerHTML=(g.mount?pic(g.mount):'')+g.team.map(m=>'<span>+</span>'+pic(m)).join('');
      $('crewRow').hidden=!g.mount;
    }
    const state=g.firstSled?'救援雪橇':g.prone?'雪怪 · 趴滑':g.ice?'冰封中':g.ball?'滚雪球':g.rocket?'救援升空':rides[g.mount].name;
    set('rideName',state);
    const indicator=g.flame||g.flight||g.ice||g.crash;
    $('flameBar').hidden=!indicator||!alive;
    if(indicator){
      const v=g.crash?g.crash/g.crashSpan:g.ice?g.ice/2.19:g.flame?g.boost/g.fuel:g.flightRatio;
      const label=g.crash?'起身':g.ice?'破冰':g.flame?['','黄焰','炽焰','蓝焰'][g.flame]+' '+g.boost.toFixed(1)+'s':'带飞 '+g.flight.toFixed(1)+'s';
      set('flameLabel',label);
      $('flameBar').style.setProperty('--glow',g.crash?'#ff9e6c':['#b4f2ff','#ffdb35','#ff8355','#3be9ff'][g.flame]);
      $('flameBar').querySelector('b').style.transform='scaleX('+clamp01(v)+')';
    }
    $('iceVignette').hidden=!g.ice;
    $('dive').hidden=!alive||(g.h<2.35&&!g.flight)||g.rocket>0;
    const cue=g.ice?'连点破冰':g.crash?'连点起身':g.flight?'振翅':g.canFlip&&g.h>1?'翻转':'跳跃';
    const hint=g.ice||g.crash||g.flight?cue:g.firstSled?'跳离雪橇':g.canFlip?'跳跃 · 长按连翻':'跳跃 · 趴滑后可翻';
    const jump=$('jump'),label=jump.querySelector('span');
    if(label.textContent!==cue)label.textContent=cue;
    if(jump.getAttribute('aria-label')!==hint)jump.setAttribute('aria-label',hint);
    set('jumpTip',hint);
    if(g.t>lastTick+.18&&alive){
      lastTick=g.t;
      const completed=tasks(p,g).find(m=>m.done&&!notified.has(m.id));
      if(completed&&!(stripAt>g.t&&priority>3)){
        notified.add(completed.id);strip(g,'★ 达成 · '+completed.title,2.33,4);
      }
    }
    $('eventStrip').hidden=!alive||stripAt<g.t;
    let field='';
    if(g.ice)field='冰封 · 连点破冰';
    else if(g.firstSled)field='救援站出发';
    else if(g.cave)field='低洞 · 注意冰锥';
    else if(g.ball>0)field='雪球 · '+g.ball.toFixed(1)+' 秒';
    else if(g.flight)field='飞行高度 '+Math.round(g.h)+' m　'+g.flight.toFixed(1)+' 秒';
    else if(g.mount===2&&!g.prone)field='站立雪怪 · 趴滑后可翻';
    else if(g.suit&&g.mount===4)field='星夜之翼';
    if(field!==taskText){taskText=field;set('fieldInfo',field)}
    $('fieldInfo').hidden=!alive||!field;
  }
  function clamp01(v){return Math.min(1,Math.max(0,v||0))}
  return {home,start,on,draw,taskPanel,shopPanel,routesPanel,summary,splits};
})();
