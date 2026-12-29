/* A lost or blank drawing surface must never advance the course.
   The simulation and the renderer deliberately have separate lifetimes. */
class SnowDisplay{
  constructor(controller){
    this.ctrl=controller;this.surface=null;this.blocked=false;this.timer=0;
    this.nextCheck=0;this.lastFault=-Infinity;this.token=0;this.misses=0;
    this.root=document.getElementById('displayRepair');
    this.options=document.getElementById('repairOptions');
    this.head=document.getElementById('repairTitle');this.note=document.getElementById('repairNote');
    document.getElementById('retry3d').onclick=()=>this.retry(false);
    document.getElementById('retry2d').onclick=()=>this.retry(true);
    this.loss=e=>{
      if(e.currentTarget!==this.surface?.canvas)return;
      e.preventDefault();
      this.interrupt('context');
    };
    this.restore=e=>{
      if(!this.blocked||!this.awaitNative||e.currentTarget!==this.surface?.canvas)return;
      // Three has restored the context. Render the *paused* run as well, then sample it.
      try{
        this.surface.resize();this.ctrl.draw(this.surface,0);
        if(this.surface.healthy())this.finish(this.surface);
      }catch(e){this.log('restore',e)}
    };
  }
  log(kind,e){
    console.warn('[Snow Rush] '+kind, e?.message||'');
  }
  release(){
    const prev=this.surface;this.surface=null;
    if(!prev)return;
    const c=prev.canvas;
    c.removeEventListener('webglcontextlost',this.loss);
    c.removeEventListener('webglcontextrestored',this.restore);
    c.removeEventListener('contextlost',this.loss);
    c.removeEventListener('contextrestored',this.restore);
    try{prev.dispose()}catch(e){this.log('release',e)}
    c.width=c.height=1;
  }
  activate(stage){
    this.surface=stage;
    const c=stage.canvas;
    c.dataset.mode=stage.software?'compat':'webgl';
    c.addEventListener(stage.software?'contextlost':'webglcontextlost',this.loss);
    c.addEventListener(stage.software?'contextrestored':'webglcontextrestored',this.restore);
    this.misses=0;this.nextCheck=performance.now()+2400;
    this.ctrl.set(stage);
  }
  boot(quality){
    try{
      const stage=new SnowView(document.getElementById('game'),quality);
      this.activate(stage);
      this.ctrl.draw(stage,0);
      if(!stage.healthy())throw Error('No pixels on first frame');
    }catch(e){
      this.log('initial 3D',e);
      this.interrupt('unavailable');
    }
  }
  usable(){
    if(this.blocked||!this.surface)return false;
    try{
      if(this.surface.lost()){this.interrupt('context');return false}
    }catch(e){this.log('context check',e);this.interrupt('draw');return false}
    return true;
  }
  draw(dt=0,forceCheck=false){
    if(!this.usable())return;
    try{
      const v=this.surface;
      this.ctrl.draw(v,dt);
      if(v.lost()){this.interrupt('context');return}
      const now=performance.now();
      if(forceCheck||now>=this.nextCheck){
        if(v.healthy()){this.misses=0;this.nextCheck=now+3200}
        else{
          // Ignore one transitional frame during a resize. Hold the world still until verified.
          this.nextCheck=now;
          if(++this.misses>=2||forceCheck)this.interrupt('blank');
        }
      }
    }catch(e){this.log('draw',e);this.interrupt('draw')}
  }
  interrupt(reason){
    if(this.blocked)return;
    const now=performance.now();
    const repeated=now-this.lastFault<60000;
    const explicit=reason==='switch';
    this.requestedQuality=explicit?this.ctrl.quality():'low';
    if(!explicit)this.lastFault=now;
    this.blocked=true;this.awaitNative=reason==='context'&&!repeated;
    const id=++this.token;
    const frozen=this.ctrl.hold();
    this.root.hidden=false;this.options.hidden=true;
    this.head.textContent=explicit?'正在切换画面':'正在恢复雪道';
    this.note.textContent=frozen?'本局已暂停，距离和雪币都会保留。':'角色和设置都会保留。';
    const soft=this.surface?.software;
    const wantCompat=explicit?!soft:(reason==='unavailable'||repeated||!!soft);
    this.timer=setTimeout(()=>{if(this.blocked&&this.token===id)this.retry(wantCompat)},this.awaitNative?820:20);
  }
  async retry(compat){
    clearTimeout(this.timer);const id=++this.token;
    this.awaitNative=false;this.blocked=true;this.options.hidden=true;
    this.head.textContent=compat?'正在开启兼容画面':'正在重新绘制雪道';
    this.release();
    let stage;
    try{
      if(compat)await SnowCompat.prepare();
      if(id!==this.token)return;
      const before=document.getElementById('game');
      const c=document.createElement('canvas');c.id='game';c.setAttribute('aria-label',before.getAttribute('aria-label'));
      c.width=c.height=1;
      stage=compat?new SnowCompat(c):new SnowView(c,this.requestedQuality||'low');
      if(this.ctrl.inPlay())stage.start();
      this.ctrl.draw(stage,0);
      if(!stage.healthy())throw Error('No usable drawing surface');
      before.replaceWith(c);
      this.activate(stage);
      this.finish(stage);
    }catch(e){
      this.log(compat?'compat':'new 3D',e);
      try{stage?.dispose()}catch{}
      if(id!==this.token)return;
      if(!compat){this.retry(true);return}
      this.head.textContent='画面暂时无法显示';
      this.note.textContent=this.ctrl.inPlay()?'本局仍然暂停。重试画面即可原地继续。':'请重试，或用新版 Edge / Chrome 打开游戏。';
      this.options.hidden=false;
    }
  }
  finish(stage){
    this.token++;clearTimeout(this.timer);this.awaitNative=false;
    this.blocked=false;this.misses=0;this.nextCheck=performance.now()+2100;
    this.root.hidden=true;this.ctrl.ready(stage);
  }
}
