// Injected only in build/qa.html.
    window.QA={
      state(){return {screen,popup,profile:JSON.parse(JSON.stringify(profile)),first,focus,touch,
        guard:sim?.guard,pressed:sim?.held,active:held.axis,h:sim?.h,x:sim?.x,t:sim?.t,d:sim?.s,coins:sim?.coins,
        mount:sim?.mount,flips:sim?.flips,gap:sim?.gap,energy:sim?.energy,boost:sim?.boost,dead:sim?.death,
        draw:view.renderer?.info.render,memory:view.renderer?.info.memory,view:[view.px,view.aspect]}},
      steps(n,dir=0){
        if(screen!=='run'||paused)return;
        for(let i=0;i<n&&screen==='run';i++){sim.tick(dir);playTime+=STEP}
        time+=n*STEP;
        refreshHUD();view.resetCamera?.();view.play(sim,time,0,profile.skin,first,deathT);
      },
      skip(to,x=0){
        if(!sim)return;
        sim.s=to;sim.x=x;sim.h=sim.vy=sim.angle=sim.crash=0;sim.onGround=true;
        sim.firstSled=to<14&&sim.mode==='chase';sim.nextMark=500*(1+Math.floor(to/500));sim.cave=null;
        sim.fill();view.props?.clear();
        view.resetCamera?.();refreshHUD();view.play(sim,time,0,profile.skin,first,0);
      },
      full(){sim.charge(100)},
      snap(){if(sim){view.resetCamera?.();view.play(sim,time,0,profile.skin,first,0)}else view.menu(time,profile.skin,focus,look,turn)},
      toggle(){cycleView()},
      stepFrame(ms=16){frame(last+ms)},get game(){return sim},
      get view(){return view},get frame(){return frame},
      setTime(t){time=t;this.snap()}
    };
    if(location.hash==='#manual'){window.requestAnimationFrame=()=>0;return}
