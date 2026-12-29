/* Snow Rush · 30.00 s. The story clock is expressed in seconds at 60p. */
(()=>{
  "use strict";
  const {W,H,c,output,begin,flat,dot,line,path,star,paint,type,phrase,grad,rad,logo,speed,drift,rays,wipe,powder,burst,snowbank,navy,blue,white,yellow,green,cyan,mix,clamp,hash,random,TAU,PI,s,span,ease,out,pop}=Ink;
  const {drawCourse,scenery,lineOfMoney,coin,actor}=Cine;
  const params=new URLSearchParams(location.search);
  const image=src=>{const im=new Image();im.src=src;return im};
  const mark=image('mark.svg'),phone=image('phone.png'),desk=image('computer.png');
  const ready=Promise.all([Cine.ready(),document.fonts.ready,...[mark,phone,desk].map(v=>v.decode())]);
  const cuts=[0,.7,2.2,3.7,5.2,8.2,9.7,10.83,12.58,15.70,18.70,20.20,21.70,24.62,25.64,30].map(t=>Math.round(t*60));
  let choice=Number(params.get('open')||0);
  const backdrop=(t,dark=false)=>{
    flat(0,0,1920,1080,dark?rad(970,441,1280,'#146cb0','#032349'):grad([0,0],[0,1080],'#249ae5','#c1f9ff'));
    rays(t,1014,449,dark?.057:.099);drift(t,.46,1.4);
  };
  function titlePair(t){
    if(t>1.509)return;
    const y=395+Math.sin(t*3.44)*8,exit=ease(t,1.095,1.293),drop=ease(t,.527,.824);
    const shift=out(t,0,.275);
    paint(454-182*(1-shift)-558*exit,y+48*(1-shift),.81+.19*shift,-.115,()=>{
      c.transform(1,0,-.161,1,0,0);
      type('回',-2-56*drop,0,162,white);
      type('头',179-56*drop,0,162,white);
      paint(-189-291*drop,drop*191,1+drop*.4,-1.8*drop,()=>type('别',0,0,162,yellow),1-drop);
      for(let i=0;i<3;i++){
        const px=257-58*drop+i*18;
        line([px,-36],[px+54,-36],i?white:yellow,11);
      }
    },(1-exit)*shift);
  }
  function opener(t){
    const v=span(t,0,.7),j=span(t,.7,2.2);
    const d=19+20*t;
    if(choice===1){
      drawCourse({t,d,skin:4,x:0,lean:.29,eye:[1.34,.82+1.37*v,-3.73-2.51*j],target:[-1.067,1.282,.17],fov:51+3*v,stormGap:30-12*t,roll:.063-.071*v,yaw:.238});
      if(t<2)phrase('雪崩来了！',t,0,1.745,469,336,131,'雪崩');
      speed(t,.29);
    }else if(choice===2){
      drawCourse({t,d,skin:3,x:0,lean:-.216,eye:[-1.6,2.11,4.648+.38*v],target:[1.12,1.54,0],fov:55,roll:-.086+.088*v,props:(d,t)=>lineOfMoney(25,4,12,0,t,d)});
      phrase('追上它',t,.019,1.701,415,427,131,'它');
      coin(2.37*t,1511-216*t,737-t*121,131+1041*ease(t,1.149,2.174));
      speed(t,.31);
    }else{
      if(t<.7){
        const u=out(t,-.04,.89);
        drawCourse({t,d,skin:0,lean:-.41+.29*v,eye:[-1.027-.356*v,.441+1.397*u,2.41+2.364*u],
          target:[-1.106-.291*u,.691+.788*u,-.319],fov:53+6*v,roll:-.098+.066*v,
          props:(d,t)=>lineOfMoney(26,5,10,0,t,d)});
        speed(t,.26+.28*v,986,510);
      }else{
        drawCourse({t,d,skin:0,lean:.242+.126*Math.sin(t*4.1),eye:[1.192-.984*j,2.105-.821*j,-6.914+2.95*ease(t,.64,2.37)],
          target:[1.77-.89*j,1.686+.089*j,.124],fov:50+5*j,stormGap:23-21.1*j,roll:.014-.072*j,yaw:.14,pose:false,flare:.24+.51*j});
        speed(t,.113+.34*j,1183,408);
      }
      titlePair(t);
      if(t>1.212)phrase('快滑！',t,1.224,2.084,428,482,171,'快',-.137);
    }
    drift(t,.897,3.044);powder(t,2.2,.445,968,1109);
  }
  function pickup(t){
    const a=t-2.2,u=span(t,2.2,3.7);
    if(t<3.7){
      const d=15.7+21*a;
      drawCourse({t,d,skin:0,lean:-.279+.59*u,eye:[.98-1.141*u,3.23+1.108*u,4.751+1.724*u],target:[-.659,1.779,-4.2],fov:64-5*u,
        props:(d,t)=>{lineOfMoney(22,5,5,.24,t,d);scenery('peng',49,1.64*(1-.48*u),.119,t,1.784);scenery('rock',32,6,0,t);scenery('log',55,-5.86,0,t)},
        roll:.063*Math.cos(a*2.7)});
      speed(t,.198+.191*u);
      phrase('前面那只…',t,2.243,3.458,476,315,103,'那只',-.084);
    }else{
      const v=span(t,3.7,5.2);
      drawCourse({t,d:47.2+23.421*(t-3.7),skin:0,ride:1,h:.417*Math.sin(v*PI),lean:.24,
        eye:[-3.737+2.215*v,1.067+1.122*v,-4.424-.286*v],target:[1.193,1.49,.12],fov:48+1.7*v,roll:-.023-.052*v,pose:true,power:true});
      phrase('带我飞！',t,3.714,4.931,412,398,146,'飞',-.1);
      speed(t,.296);burst(t,3.672,1140,798,.736);
    }
    powder(t,2.2,.445,968,1109);powder(t,3.70,.31,988,1039);
    if(t>4.831)coinTurn(t);
  }
  function coinTurn(t){
    const u=span(t,4.812,5.524);
    if(t<5.2){
      const v=span(t,4.812,5.2);
      coin(-2.91+v*2.91,1704-755*v,741-204*v,14+1650*Math.pow(v,3),.11);
    }else{
      const v=span(t,5.2,5.524);
      coin(v*PI*.493,949-1285*v,537-268*v,1664*(1-v)**2+.1,.11+v);
    }
  }
  function carousel(t){
    const a=t-5.2,rides=t>=8.2;
    const tt=rides?t-8.2:a;
    const palette=rides?['#194578','#177d9d']:['#0c68ad','#0b467d'];
    flat(0,0,1920,1080,grad([0,100],[1620,882],palette[1],palette[0]));
    rays(t,1174,555,.065);
    // Snowboard-shaped ribbons follow the same down-right diagonal as the descent.
    for(let i=0;i<12;i++){
      const x=((i*386+124*t)%2897)-290;
      path([[x,-12],[x+29,-12],[x-415,1090],[x-433,1090]],'#fff1');
    }
    const cx=1225,cy=529;
    const ids=rides?[2,3,5]:[4,5,10,3],len=ids.length;
    const index=tt/(rides?.5:.75),f0=Math.floor(index);
    const k=Math.min(len-1,f0+ease(index%1,.639,1));
    let focus=ids[Math.round(k)];
    const badge=rides?['','#45ddec','#62b7f2','#ffc85e','#ff6c4b','#29debf'][focus]:['','','','#ffc369','#74e8fa','#ffbd50','#ed9bb7','#ed9bb7','#60ded9','#66dfef','#ef9dbb'][focus];
    paint(cx,cy,1,.074,()=>{
      dot(0,0,446,'#082d55');dot(0,0,431,white);dot(0,0,413,badge);
      c.save();c.beginPath();c.arc(0,0,410,0,TAU);c.clip();rays(t*3,0,0,.139);c.restore();
    });
    const order=ids.map((id,j)=>[j,id]).sort((a,b)=>Math.abs(b[0]-k)-Math.abs(a[0]-k));
    for(let [j,id] of order){
      const q=j-k,w=Math.abs(q);if(w>.84)continue;
      const f=clamp(1-w,0,1),x=cx+q*408,y=cy+Math.sin(t*4.19+j)*18+w*121;
      const zoom=.419+f*.619;
      c.save();c.globalAlpha=1-s(w,.192,.819);
      paint(x,y+zoom*365,zoom,0,()=>{
        c.scale(1,.143);dot(0,0,293,'#122e515a');
      });
      const angle=PI-.363+q*.86+.241*Math.sin(t*2.163);
      actor(id,t,angle,x,y,rides?(id===3?276:676):709,-.042+q*.19,rides,zoom);
      c.restore();
    }
    drift(t,.667);
    // Two stable characters carry through a roll of the other two.
    const change=span(t,8.047,8.316);
    paint(476,450,1,-.067,()=>{
      c.transform(1,0,-.091,1,0,0);
      const v=out(t,5.207,5.567);
      const walk=ease(t,9.402,9.63);
      c.translate(-562*(1-v+walk),0);
      type('换个',-152,0,136,white,navy);
      c.save();c.beginPath();c.rect(-6,-96,355,201);c.clip();
      type('主角',146,-223*ease(change,0,1),135,yellow,navy);
      type('坐骑',146,223*(1-ease(change,0,1)),135,yellow,navy);
      c.restore();
      const max=rides?3:4;
      for(let i=0;i<max;i++){
        const x=(i-(max-1)/2)*54;
        c.fillStyle=i===Math.round(k)?yellow:'#84c8f5';
        c.beginPath();c.roundRect(x-17,127,35,12,6);c.fill();
      }
    });
    const selected=rides?Rush.rides[focus].name:Guests.data[focus-3][1];
    paint(cx,924,.904+pop(index%1,0,.281)*.096,-.065,()=>{
      c.transform(1,0,-.11,1,0,0);
      c.fillStyle=navy;c.beginPath();c.roundRect(-215,-52,430,104,33);c.fill();
      type(selected,0,-2,54,white,null,800,false);
    });
    if(t<5.54)coinTurn(t);if(t>=8.2)burst(t,8.189,1241,651,.783);
    wipe(t,9.7,.318,false,green);
  }
  function lenses(t){
    const a=t-9.7,u=span(t,9.7,12.58),first=t>=10.83,d=33.62+a*21.285;
    const shift=ease(t,10.501,10.852);
    const cam=[.333-.657*u,4.284-shift*2.157,6.089-shift*5.611];
    drawCourse({t,d,x:0,first,skin:3,lean:-.068*Math.sin(t*3.3),eye:first?[0,1.744,.088]:cam,target:first?[.9,-.84,-13.1]:[.61,1.601,-3-6*shift],fov:first?75:57+15*shift,roll:.013*Math.sin(t*4.931),
      props:(d,t)=>{lineOfMoney(42,5.4,8,0,t,d);scenery('rock',68,-5.92,0,t);scenery('log',80,5.85,0,t);scenery('ramp',95,0,0,t,1.284);scenery('gate',136,0,0,t)}});
    const firstTime=ease(t,10.54,11.069),fade=out(t,9.736,10.011)*(1-ease(t,12.098,12.394));
    paint(459,272,fade,-.058,()=>{
      c.transform(1,0,-.118,1,0,0);
      type('第',-199,0,118,white);type('人称',132,0,118,white);
      line([-127,0],[-15,0],navy,32);line([-127,-4],[-15,-4],yellow,17);
      for(const j of [-1,1]){
        const i=ease(t,10.515,10.908);
        const finish=s(t,10.86,11.143);
        const x=-71+715*i+174*j*i;
        const dy=40*j+714*i+318*finish;
        const roll=(1.612+j*.21)*i;
        const half=56+72*Math.sin(PI*i)+148*finish;
        paint(x,dy,1,roll,()=>{
          line([-half,0],[half,0],navy,32-17*i);
          line([-half,-3],[half,-3],yellow,16-7*i);
        },1-finish);
      }
    });
    speed(t,.111+.217*u+.334*shift*(1-firstTime));
    if(t>=10.665&&t<=10.998){
      const a=1-Math.min(1,Math.abs(t-10.83)/.164);
      c.save();c.globalAlpha=a*.74;flat(0,0,1920,1080,rad(958,574,964,'#47dcff08','#176eb1d9'));c.restore();
    }
    wipe(t,9.7,.318,false,green);
    powder(t,12.58,.236,988,976);
  }

  function rotation(t){
    const a=t-12.58,q=span(t,12.58,15.7),spin=ease(q,.079,.901),rise=4*q*(1-q);
    const d=95.07+40.336*q,arc=mix(1.13,-.641,s(q,0,1));
    const tilt=1.05*Math.sin(q*PI);
    drawCourse({t,d,skin:3,h:6.15*rise+1.19*(1-q),spin:TAU*spin,lean:.11,eye:[Math.sin(arc)*5.91,2.342-3.35*rise,-Math.cos(arc)*6.44],
      target:[1.536,1.511,.018],fov:50-7*rise,roll:-.079+.128*q,follow:.901,season:0,
      props:()=>{scenery('ramp',95,0,0,t);scenery('log',111,0,0,t)}});
    const g=out(t,12.702,13.021)*(1-ease(t,15.438,15.72));
    const ang=TAU*spin;
    paint(513,483,g,-.066,()=>{
      const r=237;
      c.fillStyle='#063366b8';c.beginPath();c.arc(0,0,r+27,0,TAU);c.fill();
      c.lineWidth=16;c.strokeStyle='#c0eeff5e';c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
      c.strokeStyle=spin>.99?green:yellow;c.beginPath();c.arc(0,0,r,-PI/2-ang,-PI/2);c.stroke();
      for(let i=0;i<30;i++){
        const a=TAU*i/30;line([204*Math.sin(a),204*Math.cos(a)],[212*Math.sin(a),212*Math.cos(a)],'#ffffff9e',3.3);
      }
      paint(-r*Math.sin(ang),-r*Math.cos(ang),1,-ang,()=>{dot(0,0,20,white);star(0,0,14,navy)});
      const num=Math.round(spin*360);
      c.save();c.transform(1,0,-.09,1,0,0);
      type(num+'°',6,-22,125,white,null,900,false);type('后空翻',0,78,57,spin>.99?green:yellow,null,800,false);
      c.restore();
    });
    if(q>.709)speed(t,(q-.709)*2.401);
    drift(t,.734,.62);powder(t,12.58,.236,988,976);powder(t,15.7,.447,1080,1001);
  }
  function boost(t){
    const u=span(t,15.70,18.7),d=135.45+80.71*u;
    const path=ss=>3.585*Math.sin((ss-135.45)*.0713);
    const z=out(t,15.74,16.761);
    drawCourse({t,d,skin:3,x:path(d),lean:.617*Math.cos((d-135.45)*.0713),power:true,
      eye:[-3.162+3.834*z,1.103+2.873*z,2.664+3.555*z],target:[-2.21+1.94*u,1.335,-2.577*z],fov:58+11*u,
      roll:-.054*Math.cos(u*TAU),path,props:(d,t)=>{
        scenery('gate',156.8,path(156.8),0,t);
        scenery('gate',202.73,path(202.73),0,t);scenery('rock',149,-6,0,t);scenery('rock',171,6.6,0,t);
        scenery('log',197,4.73,0,t);scenery('log',234,-5.19,0,t);
        for(let i=0;i<14;i++){const p=138+5.37*i;if(p>d+2.41)scenery('coin',p,path(p),1.339,t,.902)}
      }});
    burst(t,15.698,1106,809,.965);
    speed(t,.441+.242*z,998,448);
    phrase('落地',t,15.732,16.717,353,333,142,'',-.086);
    phrase('再加速！',t,16.704,18.39,496,352,141,'加速',-.117);
    powder(t,15.7,.447,1080,1001);wipe(t,18.7,.32,true,yellow);
  }
  function tour(t){
    const first=t<20.2,u=first?span(t,18.7,20.2):span(t,20.2,21.7);
    const d=(first?929.42:1843.11)+u*41.644;
    drawCourse({t,d,skin:first?5:4,ride:first?4:5,lean:.182*Math.cos(t*6.31),power:true,
      h:first?.113*u:.986+1.018*Math.sin(u*PI),season:first?962:1821,
      eye:first?[4.113-1.833*u,1.871+.89*u,-4.821-u]:[-2.849+1.872*u,2.334-.798*u,-5.509-.383*u],
      target:first?[1.149,1.4,.1]:[1.849,1.789,.244],roll:first?.088-.085*u:-.04-.041*u,
      fov:first?51:56,props:(d,t)=>{lineOfMoney(d+8,6,3,0,t,d);}});
    speed(t,first?.344:.251);drift(t,.825,2.73);
    if(first)phrase('从晚霞',t,18.762,19.996,381,325,134,'晚霞',-.113);
    else phrase('追到极光',t,20.205,21.5,441,338,129,'极光',-.072);
    wipe(t,18.7,.32,true,yellow);wipe(t,20.2,.243,false,'#fe8474');
    powder(t,21.7,.517,1482,1009);
  }
  function devices(t){
    const d=t-21.7,ex=ease(t,24.16,24.69);
    backdrop(t,true);snowbank(t,888,'#6fd2fa',72);snowbank(t,942,'#d3f2ff',71);snowbank(t,1025,white,68);
    const a=pop(d,0,.584);
    paint(852-179*(1-a),594+340*(1-a)+410*ex,a*(1-ex*.49),0,()=>{
      c.save();c.scale(1,.117);dot(0,3300,607,'#1351843d');c.restore();
      path([[-81,250],[81,250],[117,397],[-117,397]],grad([0,319],[0,406],'#3a618a','#779cc1'));
      c.fillStyle='#e8f6ff';c.beginPath();c.roundRect(-190,377,380,24,10);c.fill();
      c.fillStyle='#102641';c.strokeStyle='#99d4f6';c.lineWidth=5;
      c.beginPath();c.roundRect(-626,-354,1252,736,34);c.fill();c.stroke();
      c.save();c.beginPath();c.roundRect(-603,-330,1206,677,14);c.clip();c.drawImage(desk,-603,-330,1206,677);c.restore();
      dot(0,363,5,cyan);
    });
    const b=pop(d,.249,.769);
    paint(1542+476*(1-b)+281*ex,602+21*Math.cos(t*3)-84*ex,b*(1-.32*ex),.104+.459*(1-b),()=>{
      c.fillStyle='#041c38';c.strokeStyle='#bbecff';c.lineWidth=6;
      c.beginPath();c.roundRect(-193,-412,386,824,58);c.fill();c.stroke();
      c.save();c.beginPath();c.roundRect(-178,-395,356,790,45);c.clip();c.drawImage(phone,-178,-395,356,790);c.restore();
      c.fillStyle='#031c37';c.beginPath();c.roundRect(-53,-378,106,24,16);c.fill();
    });
    phrase('手机电脑都能滑',t,21.836,24.162,883,133,94,'都能滑',-.026);
    powder(t,21.7,.517,1482,1009);
    if(d>=2.42)coin(PI*2*ease(d,2.44,2.961),960+501*(1-out(d,2.387,2.879)),540,13+1832*ease(d,2.375,2.92));
  }
  function close(t){
    const dt=t-24.62;const hold=Math.min(t,28.617);
    backdrop(hold);
    snowbank(hold,740,'#bbecff',76);snowbank(hold,821,white,66);
    if(t<25.64){
      const u=ease(t,24.676,25.246);
      coin(TAU*u,960,540-261*Math.sin(u*PI),1932-1602*u,-.235*Math.sin(u*PI));
      const v=span(t,25.369,25.64);
      if(v>0)star(960,540,160+2497*v*v,white,v*.116,5);
    }else{
      const a=pop(t,25.64,26.43),b=out(t,26.268,27.36);
      const locked=out(t,27.515,28.515);
      c.save();
      c.globalAlpha=1-s(t,25.64,25.939);flat(0,0,1920,1080,white);c.restore();
    const py=hold;
      if(t<27.62){
        const q=out(t,25.64,26.286),r=ease(t,27.121,27.63);
        const u=Math.sin((t-25.64)*3.981);
        paint(316-691*r,870,.994,.02,()=>{c.scale(1,.128);dot(0,0,247,'#5fa1c5aa')},q);
        actor(0,py,PI-.626+u*.158,333-720*(1-q)-691*r,579+33*u,622,-.086,false,.938);
        actor(5,py,PI+.426,1564+612*(1-q)+647*r,571+58*u,513,.114,true,.876);
      }
      const z=s(t,27.12,27.743);
      const w=(1006+333*z)*a;
      if(a>0)logo(mark,966,493+17*(1-a)-33*z,w,.105*(a-1));
      burst(t,25.66,943,477,1.163);
      const k=pop(t,27.399,27.99);
      if(k>0)paint(960,801,k,0,()=>{
        line([-497,0],[-328,0],navy,7);line([329,0],[497,0],navy,7);
        star(-299,0,17,navy);star(299,0,17,navy);
        type('现在就开滑',0,0,87,navy,null,900,false);
      });
      if(t>27.489)burst(t,27.489,960,558,.992);
      for(let i=0;i<7;i++){
        const x=[276,1430,553,1566,1205,348,1710][i],y=[530,202,170,691,747,395,422][i];
        star(x,y,(12+13*Math.sin(py*4+i*6.277))*k,white,.4);
      }
    }
  }
  function draw(frame,index){
    let t=frame/60;
    begin();
    if(t<2.2)opener(t);
    else if(t<5.2)pickup(t);
    else if(t<9.70)carousel(t);
    else if(t<12.58)lenses(t);
    else if(t<15.7)rotation(t);
    else if(t<18.7)boost(t);
    else if(t<21.7)tour(t);
    else if(t<24.62)devices(t);
    else close(t);
    if(t<24.3&&t>2.522&&t<5.05)logo(mark,218,111,304);
    if(t<2.2)logo(mark,220,118,312);
  }
  window.cinetic={canvas:output,frames:1800,fps:60,cuts,ready,draw,opening(i){choice=i}};
  const button=document.querySelector('#watch');
  if(params.get('cinetic')==='render'){button.hidden=true}
  else ready.then(()=>{
    draw(0,0);
    const track=new Audio('mix.m4a');let job=0;
    button.onclick=()=>{
      cancelAnimationFrame(job);track.currentTime=0;track.play().catch(()=>{});
      const now=performance.now();button.hidden=true;
      const loop=ms=>{
        const t=track.paused?(ms-now)*.001:track.currentTime;
        draw(Math.min(1799,t*60),Math.floor(t*60));
        if(t<29.98)job=requestAnimationFrame(loop);else {button.textContent='重播';button.hidden=false}
      };loop(now);
    }
  });
})();
