/* Screens, input, save data, and fixed-step loop. */
(()=>{
  "use strict";
  const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s));
  const text=(id,v)=>{v=String(v);if($(id).textContent!==v)$(id).textContent=v};
  const visible=(id,yes=true)=>$(id).hidden=!yes;
  const {icon}=Icons,{clamp,damp,rides,zones,zone,TAU,STEP}=Rush;
  const storageKey='snowrush-v1',blank=()=>({
    best:0,freeBest:0,bestScore:0,coins:0,flips:0,mounts:0,runs:0,combo:0,
    mode:'chase',practiceRide:0,skin:0,sound:true,first:false,quality:'auto',inputs:'auto',motion:!matchMedia('(prefers-reduced-motion: reduce)').matches
  });
  let profile=blank(),local=true;
  try{Object.assign(profile,JSON.parse(localStorage.getItem(storageKey)||'{}'))}catch{local=false}
  Almanac.upgrade(profile);
  if(!rides[profile.practiceRide])profile.practiceRide=0;
  if(!Number.isInteger(profile.skin)||profile.skin<0||profile.skin>=Guests.count)profile.skin=0;
  const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(profile))}catch{local=false}};
  const audio=new SnowAudio();audio.on=profile.sound;
  let view,sim,display,screen='menu',popup='',returnTo='',paused=false,pointsSaved=false,prevBest=0;
  let displayNote='',resizePending=false;
  let time=0,ago=0,last=0,carry=0,deathT=0,playTime=0,toastTimer=0,callUntil=0,callPriority=0,first=profile.first,stable=0,stamp=0;
  let focus=-1,turn=0,touch=false,autoTouch=matchMedia('(pointer:coarse)').matches;
  let pointer={x:0,y:0},look={x:0,y:0};
  const keys=new Set();
  const jumpKeys=['Space','KeyW','ArrowUp'];
  function releaseJump(){
    if(held.jump<0&&!jumpKeys.some(k=>keys.has(k)))sim?.release();
  }
  const held={steer:-1,jump:-1,drag:-1,look:-1,x:0,axis:0};
  const fingers=new Map();
  let tapAxis=0,tapTime=0;
  const splitSteering=()=>touch&&profile.steering!=='drag';
  const skins=[
    ['阿驰','赤焰滑雪服','身披金黄长围巾，背包里装满了刚烤好的栗子。'],
    ['柚子队长','橘子水豚','头顶的橘子无论翻几圈都不会掉。'],
    ['星夜阿驰','极光滑雪服','用沿途收集的雪币解锁紫色极光套装。'],
    ...Guests.data.map(a=>a.slice(1,4))
  ];
  const companionCount=()=>rides.filter(r=>r.id&&(profile.mounts&(1<<r.id))).length;
  const stats=[
    ['flag','初越雪谷','追逐中滑过 500 米',()=>profile.best>=500],
    ['flip','空中花式','累计完成 10 次后空翻',()=>profile.flips>=10],
    ['shield','结伴出发','与任意 5 种伙伴同游',()=>companionCount()>=5],
    ['shield','全员集合','与全部 '+(rides.length-1)+' 种伙伴同游',()=>companionCount()===rides.length-1],
    ['mountain','极光猎手','追逐中到达 1,700 米',()=>profile.best>=1700]
  ];
  function toast(message,ms=1650){
    clearTimeout(toastTimer);$('toast').classList.remove('engine-notice');text('toast',message);visible('toast');
    toastTimer=setTimeout(()=>visible('toast',false),ms);
  }
  function select(action,on){all('[data-do="'+action+'"]').forEach(n=>{n.classList.toggle('active',on);n.setAttribute('aria-pressed',String(on))})}
  function configure(){
    SeasonUI.home(profile);
    touch=profile.inputs==='auto'?autoTouch:profile.inputs==='touch';
    document.body.classList.toggle('mobile',touch);
    document.body.classList.toggle('tap-steer',splitSteering());
    if(view){view.motion=profile.motion;view.shoulder=!!profile.shoulder;view.startZone=profile.route}
    text('wallet',profile.coins.toLocaleString());text('bank',profile.coins.toLocaleString());
    text('record',Math.floor(profile.mode==='chase'?profile.best:profile.freeBest).toLocaleString());
    all('.sound').forEach(b=>{b.innerHTML=icon(profile.sound?'sound':'mute');b.setAttribute('aria-label',profile.sound?'关闭音效':'打开音效')});
    all('.view-label').forEach(el=>el.textContent=first?'第一人称':'第三人称');text('viewTag',first?'1':'3');
    select('chase',profile.mode==='chase');select('free',profile.mode==='free');
    const canFull=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled||document.documentElement.webkitRequestFullscreen);
    all('.full').forEach(el=>el.hidden=!canFull);
  }
  function resetHands(){
    held.dive=-1;
    fingers.clear();tapAxis=tapTime=0;
    $('tapIntro').hidden=true;
    keys.clear();held.steer=held.jump=held.drag=held.look=-1;held.axis=0;
    if(view)view.lookBack=false;
    $('thumb').style.transform='translate(-50%,-50%)';$('jump').classList.remove('pressed');
    sim?.release();if(sim)sim.diveHeld=false;
  }
  function to(name){
    screen=name;
    visible('lobby',name==='menu');visible('hud',name==='run'||name==='finish');
    visible('garage',name==='garage');
    $('vignette').className=name==='menu'?'cover-vignette':'';
    visible('toast',false);resetHands();document.activeElement?.blur?.();
    configure();
  }
  function countRide(id){if(id>0)sim.ever|=1<<id}
  function credit(){
    if(!sim||pointsSaved)return;
    pointsSaved=true;
    prevBest=Almanac.settle(profile,sim).record;
    save();
  }
  function start(){
    if(!display.usable())return;
    if(screen==='run')credit();
    closePopup();displayNote='';audio.init();music(true);
    const seed=(Date.now()&0xffffff)^0x51a567;
    const starter=profile.starters>0&&profile.mode==='chase';
    sim=new Rush.Game({seed,mode:profile.mode,mount:profile.practiceRide,route:profile.route,
      cap:Almanac.caps[Almanac.rank(profile)],skill:profile.skill,starter,scarf:profile.scarf,wings:profile.wings,
      suit:Almanac.activeSet(profile),assist:profile.assist,emit:signal});
    if(starter){--profile.starters;save()}
    SeasonUI.start(profile,sim);
    countRide(sim.mount);
    pointsSaved=false;paused=false;playTime=0;carry=0;deathT=0;callUntil=0;focus=-1;
    to('run');visible('air',false);visible('callout',false);visible('prompt',false);
    visible('practice',sim.mode==='free');visible('avalanche',sim.mode==='chase');
    visible('fade',false);$('fade').style.opacity='0';
    $('keytips').classList.remove('faint');last=performance.now();ago=0;stable=0;
    refreshHUD();
    try{view.start(sim)}catch(e){display.log('start',e);display.interrupt('draw');return}
    display.draw(0,true);
    if(sim.mode==='free'&&sim.mount)announce(rides[sim.mount].name,'自由练习 · 可在暂停菜单切换接力',2,1);
  }
  function home(){
    credit();sim=null;paused=false;focus=-1;closePopup();audio.tick(null,false);music(false);
    displayNote='';to('menu');display.draw();
  }
  function pause(){
    if(screen!=='run'||popup)return;
    paused=true;resetHands();audio.tick(null,false);music(false);panel('pause');
  }
  function resume(){
    if(screen!=='run'||!display.usable())return;
    display.draw(0,true);if(display.blocked)return;
    displayNote='';
    paused=false;closePopup();resetHands();carry=0;last=performance.now();audio.init();music(true);
  }
  function cycleView(){
    first=!first;profile.first=first;save();configure();
    if(screen==='run'){display.draw();if(!paused)announce(first?'第一人称':'第三人称','',.86,1)}
    else toast((first?'第一人称':'第三人称')+'出发');
    if(popup==='pause')panel('pause');
  }
  function announce(title,hint='',length=1.27,priority=1){
    if(playTime<callUntil&&priority<callPriority)return;
    text('shout',title);text('detail',hint);visible('detail',!!hint);
    visible('callout',true);callUntil=playTime+length;callPriority=priority;
  }
  function signal(k,p){
    if(k!=='points')view.effects(sim,k,p);audio.play(k,p);SeasonUI.on(profile,sim,k,p);
    switch(k){
      case 'ready':announce('技能就绪',touch?'点闪电释放技能':'按 E 释放技能',1.17,1);break;
      case 'ride':announce(rides[p].name,Rush.wing(p)?'点按振翅，脱离后可翻转':p===2?'站立时只能跳，趴滑后可翻转':rides[p].skill+' · 抵挡 '+rides[p].shield+' 次碰撞',1.27,3);break;
      case 'passenger':announce(rides[p].short+(Rush.wing(p)?'领航':'上车'),'队伍中有 '+sim.team.length+' 位同行伙伴',1.35,3);break;
      case 'lostSeat':announce('乘客离队','保住了'+rides[sim.mount].short+'，还可以接人',1.23,4);break;
      case 'prone':announce('雪怪趴滑','现在可以翻转、接小伙伴',1.229,4);break;
      case 'descent':announce('准备落地','看准下方坡面',1.04,3);break;
      case 'breakCloud':announce('穿过云层','',1.12,3);break;
      case 'dive':announce('俯冲点火',sim.spin&&sim.held?'看准角度松手':'留意下方坡面',1.04,2);break;
      case 'roof':announce('屋檐起飞','',1.12,3);break;
      case 'heater':announce('暖炉加速','',1.12,3);break;
      case 'cloud':announce('云上起跳','',1.14,3);break;
      case 'stomp':announce('踩石借力','',1.02,3);break;
      case 'freeze':announce('被冻住了！',touch?'连点跳跃破冰':'连按空格破冰',1.94,5);break;
      case 'thaw':callUntil=0;announce('破冰！','',.78,4);break;
      case 'ball':announce('滚雪球！','蓝焰期间可以直接冲过障碍',1.567,4);break;
      case 'line':announce('收齐一串','',.669,1);break;
      case 'chest':announce('星翼宝箱','+12 枚雪币',1.11,3);break;
      case 'rescue':announce('救援升空','本局继续',1.55,6);break;
      case 'up':callUntil=0;break;
      case 'refill':announce(p?'能量 +'+p:'能量已满','',.75);break;
      case 'gate':announce('穿门加速','');break;
      case 'flip':announce((p.clean?'完美落地！':'平稳落地')+(p.turns>1?' ×'+p.turns:''),sim.streak+' 连翻 · 加速',1.35,3);break;
      case 'skill':announce(rides[p].skill,'',1.14,3);break;
      case 'guard':announce(rides[p.id].short+'护住了你',p.left?'还能抵挡一次':'切回双板滑行',1.22,4);break;
      case 'crash':announce(p==='flip'||p==='hard'?'落地摔倒！':'撞到了！',touch?'连点跳跃，快速起身':'连按空格，快速起身',1.35,5);break;
      case 'zone':announce(zones[p],'已滑过 '+Math.floor(sim.s)+' 米',2.05,4);break;
      case 'end':
        to('finish');audio.tick(null,false);music(false);visible('callout',false);visible('air',false);visible('prompt',false);
        break;
    }
  }
  function refreshHUD(){
    const s=sim;
    text('distance',Math.floor(s.s).toLocaleString());text('coins',s.coins);text('speed',Math.round(s.speed*3.6));
    text('gap',Math.ceil(s.gap));$('needle').style.left=(s.gap/72*100)+'%';$('avalanche').classList.toggle('hot',s.gap<19);
    $('warning').style.opacity=String(clamp((28-s.gap)/25,0,1)*.854);
    $('rushfx').style.opacity=profile.motion&&s.boost?String(.52*clamp(s.boost*3,0,1)):0;
    text('skillName',rides[s.mount].skill);
    text('rideName',rides[s.mount].name);
    if($('armor').dataset.shields!==String(s.guard)){
      $('armor').innerHTML=icon('shield').repeat(s.guard);$('armor').dataset.shields=String(s.guard)
    }
    $('skill').style.setProperty('--fill',s.energy+'%');$('energy').style.width=s.energy+'%';
    $('skill').parentElement.classList.toggle('ready',s.energy>=100);
    $('skill').setAttribute('aria-label',rides[s.mount].skill+' '+Math.floor(s.energy)+'%');
    visible('callout',!s.death&&playTime<callUntil);
    visible('air',!s.onGround&&s.angle>.03&&!s.death);
    if(!s.onGround){
      const degrees=Math.round(s.angle/TAU*360);
      text('degrees',degrees+'°');$('dot').style.transform='rotate(-'+degrees+'deg)';
      $('air').classList.toggle('safe',s.canLand);
      text('landing',s.canLand?(s.held?'可松手':'可落地'):(s.held?'继续转':'再按翻转'));
    }
    $('keytips').classList.toggle('faint',playTime>9.2);
    let prompt='';
    if(view.lookBack)prompt='松开回到前方';
    else if(!s.death&&s.crash<=0){
      if(s.s<37&&s.mount===0)prompt=touch?(splitSteering()?'':'左手滑动，右手按跳跃'):'沿着雪币滑行，接上前方的坐骑';
      else if(s.s>=78&&s.s<104&&s.canFlip)prompt=touch?'长按跳跃连翻，绿圈时松手':'长按空格连翻，绿圈时松手';
      else if(s.s>=130&&s.s<159)prompt=touch?'穿过绿色门可以加速':'按 A 左转，穿过绿色加速门';
      else if(s.gap<14&&s.energy>=100)prompt=touch?'雪崩逼近！点闪电加速':'雪崩逼近！按 E 加速';
      else if(s.gap<13&&s.onGround&&s.canFlip)prompt=touch?'雪崩逼近！长按跳跃翻转加速':'雪崩逼近！长按空格翻转加速';
    }
    text('prompt',prompt);visible('prompt',!!prompt&&s.t>2.72&&!s.ice);
    SeasonUI.draw(profile,s);
    const guide=splitSteering()&&s.t<3&&!s.death&&!s.revives&&!view.lookBack;
    $('tapIntro').hidden=!guide;
    if(guide)$('tapIntro').style.opacity=String(clamp((3-s.t)/.39,0,1));
  }
  function switcher(key,opts){
    return '<div class="switch">'+opts.map(([v,n])=>'<button data-do="'+key+'" data-value="'+v+'" aria-pressed="'+(String(profile[key])===String(v))+'" class="'+(String(profile[key])===String(v)?'active':'')+'">'+n+'</button>').join('')+'</div>';
  }
  function bind(label,act,glyph,isMain=false){
    return '<button class="'+(isMain?'primary':'frost')+'" data-do="'+act+'">'+(glyph?icon(glyph):'')+label+'</button>';
  }
  const pair=(a,b)=>'<div class="pair">'+a+b+'</div>';
  const row=(name,info,ic='')=>'<div class="row"><span class="left">'+(ic?icon(ic):'')+name+'</span>'+info+'</div>';
  const results=values=>'<div class="results">'+values.map(([k,v])=>'<div><b class="num">'+v+'</b><span>'+k+'</span></div>').join('')+'</div>';
  const toggle=(name,key,ic)=>row(name,switcher(key,[[true,'开'],[false,'关']]),ic);
  function panel(k){
    if(!popup)returnTo='';
    else if(popup!==k&&popup==='pause')returnTo='pause';
    popup=k;visible('veil');visible('toast',false);
    const c=$('content'),s=sim;
    const switchDisplay='<button class="display-button" data-do="display">'+icon('restart')+(view?.software?'重试 3D':'兼容画面')+'</button>';
    let title='',html='';
    if(k==='pause'){
      title=s.mode==='free'?'练习暂停':'滑行暂停';
      html=results([['距离',Math.floor(s.s)+' m'],['雪币',icon('coin')+s.coins],['后空翻',s.flips]])+
        (displayNote?'<div class="repair-ok">'+displayNote+'</div>':'')+
        row(switchDisplay,'<button class="small-link" data-do="camera">'+(first?'第一人称':'第三人称')+icon('camera')+'</button>')+
        '<div class="pair trio">'+bind('换主角','hotSwap','crew')+bind('挑战','tasks','flag')+bind('设置','settings','settings')+'</div>'+
        (s.mode==='free'?row('伙伴接力','<button class="display-button" data-do="lock">'+(s.lockMount?'固定当前坐骑':'自由换乘')+'</button>'):'')+
        bind('继续滑行','resume','play',true)+pair(bind('重新开始','restart','restart'),bind(s.mode==='free'?'结束练习':'返回首页',s.mode==='free'?'settle':'home',s.mode==='free'?'flag':'home'));
      html+=bind('玩法指南','guide','help')+SeasonUI.splits(s);
    }else if(k==='tasks'){
      title='雪季挑战';html=SeasonUI.taskPanel(profile,screen==='run'?s:null)+bind('返回','back','prev',true);
    }else if(k==='routes'){
      title='选择出发地';html=SeasonUI.routesPanel(profile);
    }else if(k==='shop'){
      title='雪具屋';html=SeasonUI.shopPanel(profile)+bind('回到雪道','back','prev',true);
    }else if(k==='rescue'){
      title='雪崩追上来了';html='<div class="big"><div class="finalnum">'+Math.floor(s.s).toLocaleString()+' <em>m</em></div><b>救援火箭 × '+profile.rockets+'</b></div>'+
        '<p class="note">使用一枚火箭飞出雪浪，保留本局得分和进度。每局限用一次。</p>'+
        bind('使用火箭继续','revive','bolt',true)+bind('结束本局并结算','cashout','flag');
    }else if(k==='hotSwap'){
      title='更换主角';
      html='<div class="swapset">'+skins.map(([n],i)=>'<button data-do="swap" data-value="'+i+'" class="'+(i===profile.skin?'current':'')+'" '+(i===2&&profile.earned<150?'disabled':'')+'><img alt="" src="'+Portraits[i+6]+'"><span>'+(i===2&&profile.earned<150?icon('lock')+'150':n)+'</span></button>').join('')+'</div><p class="note">换人后从原位置继续，保留当前坐骑与得分。</p>'+bind('返回','back','prev',true);
    }else if(k==='credits'){
      title='角色与制作';
      html='<div class="sources">'+Guests.credits.map(([n,author,slug,license])=>'<div><b>'+n+'</b><br><span>'+author+'　·　'+(license||'CC BY 4.0')+'</span><code>sketchfab.com/3d-models/'+slug+'</code></div>').join('')+'</div><div class="hint">以上角色的作者享有各自作品的权利。游戏中调整了网格、姿态、尺寸、着色及装备。小战士使用重新绘制的配色。<br>CC BY 4.0 许可<br>creativecommons.org/licenses/by/4.0/<br>Free Standard 许可<br>sketchfab.com/licenses</div><p class="note">3D 引擎使用 Three.js r160 · MIT</p>'+bind('返回','back','prev',true);
    }else if(k==='settings'){
      title='滑行设置';
      html=toggle('游戏音效','sound','sound')+toggle('滑行音乐','music','sound')+toggle('镜头动效','motion','camera')+toggle('落地辅助','assist','flip')+
        row('第三人称',switcher('shoulder',[[false,'正后方'],[true,'斜后方']]),'camera')+
        '<div class="divider"></div><h3>操作方式</h3>'+switcher('inputs',[['auto','自动'],['keys','键盘'],['touch','触屏']])+
        (touch?row('触屏转向',switcher('steering',[['tap','左右点按'],['drag','滑动']])):'')+
        row(view?.software?'兼容画面':'画质',switchDisplay)+(view?.software?'':switcher('quality',[['auto','自动'],['low','流畅'],['balanced','均衡'],['high','精细'],['ultra','极致']])+
          '<p class="note quality-tip">'+({auto:'自动根据屏幕和帧率调整分辨率与场景细节。',low:'减少远景和飞雪，适合低功耗游玩。',balanced:'兼顾清晰度与帧率，保留冰壁反光。',high:'更清晰的雪纹、更密的树林和更远的山景。',ultra:'最高分辨率、晶洞细节与远景。适合高性能设备。'}[profile.quality]||'')+'</p>')+
        '<p class="note">按住跳跃会持续翻转。落地辅助只在松手后帮你把接近整圈的动作收稳，翻过头仍会摔倒。关闭镜头动效可减少摇晃。</p><button class="about" data-do="credits">角色来源与许可 '+icon('next')+'</button>'+bind('完成','back','check',true);
    }else if(k==='guide'){
      title='玩法指南';
      let cmds=touch?[['转向',splitSteering()?'点左侧向左，点右侧向右':'左半屏左右滑动'],['跳跃 / 后空翻','轻点 / 长按跳跃'],['释放技能','点亮后按闪电'],['视角 / 暂停','右上角相机 / 暂停']]:
        [['转向','<kbd>A</kbd><kbd>D</kbd> 或 <kbd>←</kbd><kbd>→</kbd>'],['跳跃 / 后空翻','轻按 / 长按 <kbd>空格</kbd>'],['释放技能','<kbd>E</kbd> 或 <kbd>Shift</kbd>'],['视角 / 暂停','<kbd>C</kbd> / <kbd>Esc</kbd>']];
      html=cmds.map(([k,v])=>row(k,'<span>'+v+'</span>')).join('')+
        (splitSteering()?'<p class="note">短点微调，长按持续转向，松开回正。转向时可以用另一根手指按跳跃。</p>':'')+
        '<div class="hint"><b>雪崩追逐</b>　自动下坡，躲避树、岩石和倒木。顶端雪崩距离归零就结束。按住'+(touch?'距离条':' R ')+'回头看。摔倒时连按跳跃加快起身。</div>'+
        '<div class="hint"><b>后空翻</b>　按住跳跃持续连翻，角度环变绿时松手。落地辅助仅在松手后帮你收稳，差得太远仍会摔倒。站立雪怪只能跳，首撞趴滑后可翻。带飞时点按振翅，脱离后可翻。</div>'+
        '<div class="hint"><b>追赶与同乘</b>　企鹅常见，雪怪只在部分冰洞前和谷地出现。趴滑雪怪能接企鹅。沿币串穿过红门换摩托。暖屋只补给。乘客先替车挡下撞击，不影响摩托空翻。</div>'+
        '<div class="hint"><b>技巧</b>　收齐币串、穿门、稳稳翻满一圈都能点火。尾焰消失就要避障。空中'+(touch?'按俯冲':'按 S')+'加快下降，带飞时可提前脱离。双板每圈基础分 50，再乘当前倍率。</div>'+
        '<p class="note">自由练习没有雪崩，可从「选坐骑」直接试骑。<br>暂停时可以换人。'+(touch?'':'按 Q 可在途中直接换人。')+'<br>画面异常可暂停后切换兼容画面。'+(touch?'':'快捷键 F8。')+'</p>'+bind('知道了','back','check',true);
    }else if(k==='stats'){
      title='我的雪季';
      html=results([['追逐最佳',profile.best+' m'],['练习最佳',profile.freeBest+' m'],['最高分',profile.bestScore]])+
        '<h3>里程碑</h3>'+stats.map(([ic,name,tip,get])=>'<div class="achievement '+(get()?'got':'')+'"><i>'+icon(ic)+'</i><div><b>'+name+'</b><small>'+tip+'</small></div><small>'+(get()?'已达成':'进行中')+'</small></div>').join('')+
        '<p class="note">同行伙伴 '+companionCount()+' / '+(rides.length-1)+'　·　雪币余额 '+profile.coins+'<br>累计 '+profile.runs+' 次滑行 · '+profile.flips+' 次后空翻 · '+profile.earned+' 枚雪币<br>'+(local?'纪录保存在当前设备。':'当前浏览器无法长期保存纪录。')+'</p>'+bind('返回','back','prev',true);
    }else if(k==='end'){
      const free=s.mode==='free',pb=Math.floor(s.s)>prevBest;
      title=free?'自由练习结束':'雪崩追上你了';
      html='<div class="big"><div class="finalnum">'+Math.floor(s.s).toLocaleString()+' <em>m</em></div><b>'+(pb?'刷新个人最佳！':(free?'练习':'追逐')+'最佳　'+prevBest+' m')+'</b></div>'+
        results([['得分',s.score.toLocaleString()],['雪币',icon('coin')+s.coins],['后空翻',s.flips]])+
        SeasonUI.summary(s)+'<p class="note">'+(profile.earned>=150&&profile.earned-s.coins<150?'已解锁「星夜阿驰」，在角色页换装！':s.flips?'最高连续 '+s.bestCombo+' 圈 · 穿过 '+s.gates+' 道加速门':'下次试试长按跳跃，后空翻成功就能加速。')+'</p>'+
        bind('再来一局','restart','restart',true)+pair(bind('换主角','riders','crew'),bind('返回首页','home','home'));
    }
    $('dialog').dataset.panel=k;text('heading',title);c.innerHTML=html;$('dialog').scrollTop=0;
    if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
  }
  function closePopup(){popup='';returnTo='';visible('veil',false)}
  function back(){
    if(popup){
      if(popup==='pause'){resume();return}
      if(popup==='rescue'){credit();panel('end');return}
      if(popup==='credits'){panel('settings');return}
      if(popup==='end'){home();return}
      if(returnTo==='pause'){returnTo='';panel('pause');return}
      closePopup();
    }else if(screen==='garage')home();
    else if(screen==='run')pause();
    else if(screen==='finish'&&deathT>1)home();
  }
  function crew(which){
    if(screen==='finish')home();
    closePopup();to('garage');setModel(which==='riders'?6+profile.skin:Almanac.slot(profile.practiceRide||1));
  }
  function setModel(i){
    focus=i;turn=0;const mount=Almanac.mountAt(i),gear=mount>=0;
    if(!gear&&i>=9&&!view.software)Guests.load(i-9);
    const r=rides[mount],skin=skins[i-6],chosen=gear?profile.practiceRide===mount&&profile.mode==='free':profile.skin===focus-6;
    const ok=i!==8||profile.earned>=150;
    select('riders',!gear);select('mounts',gear);
    text('modelName',gear?r.name:skin[0]);
    text('powerName',gear?r.skill:skin[1]);text('powerInfo',gear?r.ability:skin[2]);
    text('special',gear?r.tip:ok?'可在追逐与练习中使用':'累计 '+profile.earned+' / 150 枚雪币');
    $('dots').innerHTML=Array.from({length:gear?rides.length:skins.length},(_,j)=>{
      const k=gear?Almanac.slot(j):j+6;
      const label=gear?rides[j].name:skins[j][0];
      return '<button class="'+(k===i?'active':'')+'" data-do="model" data-value="'+k+'" aria-label="'+label+'" aria-pressed="'+(k===i)+'" title="'+label+'"><img alt="" src="'+Portraits[k]+'">'+(k===8&&profile.earned<150?icon('lock'):'')+'</button>';
    }).join('');
    $('dots').classList.toggle('people',!gear);$('dots').classList.toggle('animals',gear);
    const active=$('dots').querySelector('.active');if(active)$('dots').scrollLeft=active.offsetLeft-$('dots').clientWidth/2+active.offsetWidth/2;
    $('choose').disabled=!ok;
    $('choose').innerHTML=gear?icon('play')+'用它自由练习':ok?icon('check')+(chosen?'已选择 · 返回':'选择角色'):icon('lock')+'收集 150 枚雪币解锁';
  }
  function browse(dir){const id=Almanac.mountAt(focus);setModel(id>=0?Almanac.slot((id+dir+rides.length)%rides.length):6+((focus-6+dir+skins.length)%skins.length))}
  function choose(){
    if(Almanac.mountAt(focus)>=0){
      profile.practiceRide=Almanac.mountAt(focus);profile.mode='free';save();start();
    }else if(focus!==8||profile.earned>=150){
      profile.skin=focus-6;save();home();toast('已选择 '+skins[profile.skin][0]);
    }
  }
  function doSkill(){
    if(!sim||paused||screen!=='run')return;
    if(!sim.skill()&&sim.energy<100)announce('正在蓄能',Math.floor(sim.energy)+'% · 收集雪币充能',.79,1);
  }
  function music(run){
    const track=$('music');track.volume=.235;
    if(profile.music&&run&&!document.hidden)track.play().catch(()=>{});
    else track.pause();
  }
  function showPurchase(item){
    const money=$('dialog').querySelector('.purse span');
    if(!money)return;
    const from=profile.coins+item.price,to=profile.coins,t0=performance.now();
    const counter=ms=>{
      if(!money.isConnected)return;
      const t=clamp((ms-t0)/461,0,1);
      money.innerHTML=icon('coin')+Math.round(to+(from-to)*(1-t)**3).toLocaleString();
      if(t<1)requestAnimationFrame(counter);
    };
    requestAnimationFrame(counter);
    const btn=$('dialog').querySelector('[data-value="'+item.key+'"]');
    if(!btn||!btn.animate)return;
    btn.animate([{transform:'scale(.94)'},{transform:'scale(1.083)'},{transform:'scale(1)'}],{duration:412,easing:'ease-out'});
    const a=money.getBoundingClientRect(),b=btn.getBoundingClientRect();
    if(!profile.motion)return;
    for(let i=0;i<6;i++){
      const token=document.createElement('i');token.className='flying-token';token.innerHTML=icon('coin');
      document.body.append(token);
      const start='translate('+a.x+'px,'+a.y+'px)';
      const mid='translate('+((a.x+b.x)*.5+12*i)+'px,'+((a.y+b.y)*.5-63+i*5)+'px)';
      const end='translate('+(b.x+.5*b.width)+'px,'+(b.y+.5*b.height)+'px)';
      const anim=token.animate([{transform:start,opacity:0},{transform:mid,opacity:1},{transform:end+' scale(.36)',opacity:.7}],{duration:410,delay:i*36,easing:'ease-in-out'});
      anim.onfinish=()=>token.remove();anim.oncancel=()=>token.remove();
    }
  }
  function reEquip(){
    if(sim){sim.suit=Almanac.activeSet(profile);sim.assist=profile.assist}
  }
  function action(act,val){
    audio.init();if(act!=='sound')audio.play('click');
    switch(act){
      case 'routes':case 'tasks':case 'shop':panel(act);break;
      case 'route':profile.route=+val;save();configure();closePopup();toast('从'+Almanac.routes[profile.route].name+'出发');break;
      case 'trade':{
        const old=$('dialog').scrollTop,item=Almanac.shop.find(m=>m.key===val);
        const ok=Almanac.trade(profile,val);if(!ok)break;
        save();configure();panel('shop');$('dialog').scrollTop=old;audio.play(ok==='buy'?'line':'ready');
        if(ok==='buy')showPurchase(item);
        toast(item.name+(ok==='buy'?item.group==='item'?'已备好':'已购入并装备':profile.skill===val||profile[val]?'已装备':'已卸下'),1200);break;
      }
      case 'lock':sim.lockMount=!sim.lockMount;panel('pause');break;
      case 'cashout':credit();panel('end');break;
      case 'revive':
        if(popup==='rescue'&&profile.rockets>0&&sim.revive()){
          --profile.rockets;save();closePopup();deathT=0;paused=false;to('run');
          last=performance.now();carry=0;refreshHUD();music(true);display.draw(0,true);
        }break;
      case 'music':case 'assist':case 'shoulder':profile[act]=val==='true';reEquip();configure();save();panel('settings');if(!profile.music)music(false);break;
      case 'free':case 'chase':profile.mode=act;save();configure();break;
      case 'start':case 'restart':start();break;
      case 'home':home();break;
      case 'settle':credit();paused=false;closePopup();to('finish');deathT=2;panel('end');break;
      case 'guide':case 'settings':case 'stats':case 'credits':case 'hotSwap':panel(act);break;
      case 'swap':
        if(Number(val)===2&&profile.earned<150)break;
        profile.skin=+val;reEquip();save();display.draw();
        back();toast('已换成 '+skins[profile.skin][0]);break;
      case 'back':back();break;
      case 'pause':pause();break;
      case 'resume':resume();break;
      case 'sound':profile.sound=val?val==='true':!profile.sound;audio.volume(profile.sound);audio.play('click');save();configure();if(popup==='settings')panel('settings');break;
      case 'motion':profile.motion=val==='true';save();configure();panel('settings');break;
      case 'quality':case 'inputs':case 'steering':
        {const y=$('dialog').scrollTop;
        profile[act]=val;save();configure();resetHands();panel('settings');$('dialog').scrollTop=y;
        if(act==='quality'){view.quality=val;view.autoScale=1;resizePending=true;stable=ago=0}break;}
      case 'display':display.interrupt('switch');break;
      case 'camera':cycleView();break;
      case 'full':fullScreen();break;
      case 'crew':case 'riders':case 'mounts':crew(act);break;
      case 'model':setModel(Number(val));break;
      case 'prev':browse(-1);break;
      case 'next':browse(1);break;
      case 'choose':choose();break;
    }
  }
  function fullScreen(){
    try{
      const el=document.documentElement,on=document.fullscreenElement||document.webkitFullscreenElement;
      const req=on?(document.exitFullscreen||document.webkitExitFullscreen).call(document):(el.requestFullscreen||el.webkitRequestFullscreen).call(el);
      if(req?.catch)req.catch(()=>toast('当前浏览器无法进入全屏'));
    }catch{toast('当前浏览器无法进入全屏')}
  }


  function keyboard(e){
    if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(display.blocked){e.preventDefault();return}
    if(e.code==='F8'){e.preventDefault();if(!e.repeat)display.interrupt('switch');return}
    const k=e.code,enter=k==='Enter'||k==='NumpadEnter',jump=jumpKeys.includes(k);
    if(k==='Tab'&&popup){
      const items=[...$('dialog').querySelectorAll('button:not(:disabled)')];let i=items.indexOf(document.activeElement);
      if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===items.length-1){
        items[e.shiftKey?items.length-1:0].focus();e.preventDefault();
      }
      return;
    }
    if(k==='Escape'||k==='KeyP'){
      if(!e.repeat)back();e.preventDefault();return;
    }
    if((enter||k==='Space')&&document.activeElement?.tagName==='BUTTON'&&(popup||screen!=='run')&&document.activeElement.matches(':focus-visible'))return;
    if(['Space','KeyA','KeyD','KeyE','KeyW','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp','KeyC','KeyF','KeyM'].includes(k)||enter)e.preventDefault();
    if(e.repeat)return;
    if(k==='KeyM'){action('sound');return}
    if(k==='KeyF'){fullScreen();return}
    if(popup){
      if(enter){
        if(popup==='pause')resume();else if(popup==='end')start();else back();
      }
      return;
    }
    if(k==='KeyC'&&(screen==='run'||screen==='menu')){cycleView();return}
    if(k==='KeyQ'&&screen==='run'){
      profile.skin=(profile.skin+1)%skins.length;
      if(profile.skin===2&&profile.earned<150)profile.skin=3;
      reEquip();save();announce(skins[profile.skin][0],'已切换主角',1.1,4);return;
    }
    if(screen==='garage'){
      if(k==='ArrowLeft'||k==='KeyA')browse(-1);
      if(k==='ArrowRight'||k==='KeyD')browse(1);
      if(enter||k==='Space')choose();return;
    }
    if(screen==='menu'&&(enter||k==='Space')){start();return}
    if(screen!=='run'||paused)return;
    if(k==='KeyR'){view.lookBack=true;return}
    if(k==='KeyS'||k==='ArrowDown'){e.preventDefault();sim.diveHeld=true;return}
    if(k==='KeyE'||k==='ShiftLeft'||k==='ShiftRight')doSkill();
    else if(jump)sim.jump();keys.add(k);
  }
  function axis(x){
    const span=$('thumb').offsetWidth*.724;
    held.axis=clamp((x-held.x)/Math.max(25,span),-1,1);
    $('thumb').style.transform='translate(calc(-50% + '+held.axis*span+'px),-50%)';
  }
  function setSide(id,side){
    // A very fast tap may begin and end between two rendered frames. Give it a
    // short simulation-time impulse. A fresh opposite tap always overrides it.
    fingers.delete(id);fingers.set(id,side);
    held.axis=tapAxis=side;tapTime=.142;
  }
  function endSide(e){
    if(!fingers.delete(e.pointerId))return;
    if(fingers.size){
      held.axis=tapAxis=Array.from(fingers.values()).at(-1);
      tapTime=0;
    }else{
      held.axis=0;
      if(e.type!=='pointerup')tapTime=0;
    }
  }
  function pointerDown(e){
    if(display.blocked)return;
    const target=e.target.closest('button');
    if(profile.inputs==='auto'&&!autoTouch&&e.pointerType==='touch'){autoTouch=true;configure()}
    if(popup&&!$('dialog').contains(e.target))return;
    if(target?.dataset.do)return;
    if(screen==='garage'&&e.target.id==='turntable'){
      held.drag=e.pointerId;held.x=e.clientX;e.target.setPointerCapture(e.pointerId);return;
    }
    if(screen!=='run'||popup||paused)return;
    if(e.pointerType==='mouse'&&e.button!==0)return;
    audio.init();
    if(e.target.closest('#avalanche')){
      held.look=e.pointerId;e.target.setPointerCapture(e.pointerId);view.lookBack=true;return;
    }
    if(target?.id==='skill'){e.preventDefault();doSkill();return}
    if(target?.id==='dive'){
      held.dive=e.pointerId;sim.diveHeld=true;e.target.setPointerCapture(e.pointerId);return;
    }
    if(target?.id==='jump'||!target&&touch&&!splitSteering()&&e.clientX>innerWidth*.56&&e.clientY>innerHeight*.32){
      if(held.jump<0){
        held.jump=e.pointerId;e.target.setPointerCapture(e.pointerId);sim.jump();
        $('jump').classList.add('pressed');
      }
    }else if(splitSteering()&&!target){
      e.preventDefault();e.target.setPointerCapture(e.pointerId);
      setSide(e.pointerId,e.clientX<innerWidth/2?-1:1);
    }else if(held.steer<0&&(!touch||e.clientX<innerWidth*.56)){
      held.steer=e.pointerId;e.target.setPointerCapture(e.pointerId);
      const rect=document.querySelector('.pad').getBoundingClientRect();
      held.x=e.target.closest('.pad')?rect.x+rect.width/2:e.clientX;
      axis(e.clientX);
    }
  }
  function pointerMove(e){
    if(e.pointerType==='mouse'){pointer.x=2*e.clientX/innerWidth-1;pointer.y=2*e.clientY/innerHeight-1}
    if(e.pointerId===held.steer)axis(e.clientX);
    if(fingers.has(e.pointerId)){
      const offset=e.clientX-innerWidth/2;
      if(Math.abs(offset)>12&&Math.sign(offset)!==fingers.get(e.pointerId))setSide(e.pointerId,Math.sign(offset));
    }
    if(e.pointerId===held.drag){
      turn+=(e.clientX-held.x)*.013;held.x=e.clientX;
    }
  }
  function pointerUp(e){
    endSide(e);
    if(e.pointerId===held.dive){held.dive=-1;if(sim)sim.diveHeld=false}
    if(e.pointerId===held.look){held.look=-1;view.lookBack=false}
    if(e.pointerId===held.jump){held.jump=-1;releaseJump();$('jump').classList.remove('pressed')}
    if(e.pointerId===held.steer){held.steer=-1;axis(held.x)}
    if(e.pointerId===held.drag)held.drag=-1;
  }
  function attach(){
    document.addEventListener('click',e=>{
      if(display.blocked)return;
      let b=e.target.closest('button[data-do]');
      if(b&&!b.disabled&&(!popup||$('dialog').contains(b))){
        const {do:act,value}=b.dataset;b.blur();action(act,value);
      }else if(e.target===$('veil')&&popup!=='end')back();
    });
    document.addEventListener('contextmenu',e=>e.preventDefault());
    document.addEventListener('keydown',keyboard);
    document.addEventListener('keyup',e=>{
      if((e.code==='KeyS'||e.code==='ArrowDown')&&sim)sim.diveHeld=false;
      if(e.code==='KeyR'&&view)view.lookBack=false;
      keys.delete(e.code);if(jumpKeys.includes(e.code))releaseJump();
    });
    document.addEventListener('pointerdown',pointerDown,{passive:false});
    document.addEventListener('pointermove',pointerMove);
    for(const k of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(k,pointerUp);
    window.addEventListener('blur',()=>{resetHands();pause()});
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){resetHands();pause();music(false);audio.ctx?.suspend?.().catch(()=>{})}
      else {last=performance.now();if(!paused&&profile.sound)audio.ctx?.resume?.().catch(()=>{})}
    });
    window.addEventListener('pagehide',()=>{credit()});
    window.addEventListener('pageshow',e=>{if(e.persisted&&pointsSaved)home()});
    window.addEventListener('resize',()=>{resizePending=true;resetHands()});
    window.addEventListener('orientationchange',()=>{resetHands();pause()});
    window.snowBack=()=>{if(display.blocked)return true;if(popup||screen!=='menu'){back();return true}return false};
    window.snowPause=pause;
  }
  function adapt(dt){
    if(view.software||view.quality!=='auto'||dt<=0||dt>1.8)return;
    ago+=dt;stable++;
    if(ago>=(stable<15?.89:2.4)){
      const fps=stable/ago;let next=view.autoScale;
      if(fps<15&&next>.58)next=.58;
      else if(fps<34&&next>.59)next=Math.max(.58,next-.149);
      if(fps>57&&next<.98)next=Math.min(1,next+.048);
      if(next!==view.autoScale){view.autoScale=next;resizePending=true}
      stable=0;ago=0;
    }
  }
  function frame(ms){
    requestAnimationFrame(frame);
    const raw=(ms-last)/1000;last=ms;
    if(document.hidden||!innerWidth||!innerHeight||!display.usable())return;
    if(resizePending){
      resizePending=false;
      try{view.resize();if(paused||popup==='settings')view.prime?.()}catch(e){display.log('resize',e);display.interrupt('draw');return}
      display.draw(0,true);return;
    }
    if(display.misses){display.draw(0,true);return}
    const dt=clamp(raw,0,.117);
    if(paused||popup==='end'||popup==='rescue')return;
    time+=dt;
    if(screen==='menu'||screen==='garage'){
      if(raw>.105&&raw<1.8)view.soft=true;
      if(stamp&&ms-stamp<(1000/30-.5))return;
      stamp=ms;
      look.x=damp(look.x,profile.motion?pointer.x:0,4,dt*1.5);look.y=damp(look.y,profile.motion?pointer.y:0,4,dt*1.5);
      display.draw();
    }else if(screen==='run'){
      adapt(raw);
      carry+=dt;
      const dir=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'));
      while(carry+1e-9>=STEP&&screen==='run'){
        playTime+=STEP;sim.tick(dir||held.axis||(tapTime>0?tapAxis:0));carry-=STEP;
        if(tapTime>0){
          tapTime=Math.max(0,tapTime-STEP);
        }
      }
      refreshHUD();audio.tick(sim,screen==='run');
      display.draw(dt);
    }else if(screen==='finish'){
      deathT+=dt;display.draw(dt);
      if(deathT>.94){
        if(profile.rockets>0&&!sim.revives)panel('rescue');
        else{credit();panel('end')}
      }
    }
  }
  function init(){
    Icons.fill();
    display=new SnowDisplay({
      quality(){return profile.quality},
      set(v){view=v;view.motion=profile.motion;view.shoulder=profile.shoulder;view.startZone=profile.route},
      inPlay:()=>!!sim,
      draw(v,dt){
        if(sim)v.play(sim,time,dt,profile.skin,first,deathT);
        else v.menu(time,profile.skin,focus,look,turn);
      },
      hold(){
        resetHands();pause();audio.tick(null,false);carry=0;
        return screen==='run';
      },
      ready(v){
        last=performance.now();ago=stable=carry=0;resizePending=false;
        const note=v.software?'已启用兼容画面，可随时重试 3D':'3D 画面已恢复';
        if(screen==='run')displayNote=note+'，进度已保留';
        if(popup==='pause'||popup==='settings')panel(popup);
        if(popup!=='pause'){
          toast(note,2350);
          if(screen==='menu'&&!popup)$('toast').classList.add('engine-notice');
        }
      }
    });
    attach();to('menu');display.boot(profile.quality);visible('loading',false);last=performance.now();
    if(!local)toast('临时模式 · 关闭页面后纪录可能丢失',4000);
    /* TEST_HOOK */
    requestAnimationFrame(frame);
    if(location.protocol==='https:'&&'serviceWorker' in navigator&&document.querySelector('link[rel="manifest"]'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
  init();
})();
