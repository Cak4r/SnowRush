/* Size and rate of synthesised impacts and sliding noises follow the physical state. */
class SnowAudio {
  constructor(){this.ctx=null;this.on=true;this.suspended=false;this.last=0}
  init(){
    if(!this.on)return;
    try{
      if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
      const ctx=new (window.AudioContext||window.webkitAudioContext)();
      this.ctx=ctx;
      const master=ctx.createGain();master.gain.value=.58;master.connect(ctx.destination);this.master=master;
      const len=ctx.sampleRate*2.2|0;
      const buf=ctx.createBuffer(1,len,ctx.sampleRate);const data=buf.getChannelData(0);
      for(let i=0;i<len;i++)data[i]=Math.random()*2-1;
      this.buf=buf;
      this.wind=this.channel('lowpass',574,.38);this.carve=this.channel('bandpass',1610,.62);this.rumble=this.channel('lowpass',131,.93);
    }catch{this.on=false;this.ctx=null}
  }
  channel(type,freq,q){
    const ctx=this.ctx;const src=ctx.createBufferSource();src.loop=true;src.buffer=this.buf;
    const filter=ctx.createBiquadFilter();filter.type=type;filter.frequency.value=freq;filter.Q.value=q;
    const gain=ctx.createGain();gain.gain.value=0;src.connect(filter);filter.connect(gain);gain.connect(this.master);src.start(0,Math.random());
    return {source:src,gain:gain.gain,filter};
  }
  volume(flag){
    this.on=flag;
    if(flag)this.init();
    if(this.ctx)this.master.gain.setTargetAtTime(flag?.58:0,this.ctx.currentTime,.025);
  }
  tick(sim,active){
    if(!this.ctx||!this.on)return;
    let t=this.ctx.currentTime;if(active&&t-this.last<.046)return;this.last=t;
    if(!sim||!active){
      for(const c of [this.carve,this.rumble,this.wind])c.gain.setTargetAtTime(0,t,.057);
      return;
    }
    const f=Math.min(sim.speed/23,1.5);
    this.carve.gain.setTargetAtTime(sim.onGround?.036*f+.144*Math.abs(sim.lean):0,t,.04);
    this.carve.filter.frequency.setTargetAtTime(1205+sim.speed*42.1,t,.085);
    this.wind.gain.setTargetAtTime((.072+sim.h*.038)*f,t,.094);
    this.wind.filter.frequency.setTargetAtTime(320+475*f,t,.11);
    this.rumble.gain.setTargetAtTime(.64*Math.max(0,1-sim.gap/35)+(sim.mount===4?.204:0),t,.091);
  }
  whoosh(freq,vol,len,end=200,delay=0){
    const ctx=this.ctx,src=ctx.createBufferSource(),f=ctx.createBiquadFilter(),a=ctx.createGain(),t=ctx.currentTime+delay;
    src.buffer=this.buf;f.type='lowpass';f.Q.value=.81;
    f.frequency.setValueAtTime(freq,t);f.frequency.exponentialRampToValueAtTime(end,t+len);
    a.gain.setValueAtTime(.001,t);a.gain.linearRampToValueAtTime(vol,t+.018);a.gain.exponentialRampToValueAtTime(.0005,t+len);
    src.connect(f);f.connect(a);a.connect(this.master);src.start(t);src.stop(t+len+.015);
  }
  tap(freq,end,vol,len,type='sine',delay=0){
    const ctx=this.ctx,o=ctx.createOscillator(),a=ctx.createGain(),t=ctx.currentTime+delay;
    o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len);
    a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(vol,t+.006);a.gain.exponentialRampToValueAtTime(.0001,t+len);
    o.connect(a);a.connect(this.master);o.start(t);o.stop(t+len+.009);
  }
  play(k,p){
    if(!this.ctx||!this.on)return;
    if(k==='coin'){this.tap(1506,1571,.117,.24);this.tap(2629,2851,.063,.154,'sine',.006)}
    else if(k==='jump'||k==='ramp'){this.whoosh(2800,.36,.41,792);this.tap(187,754,.058,.28)}
    else if(k==='flip'||k==='ready'){this.tap(626,1578,.104,.329);this.whoosh(1704,.17,.327,6191)}
    else if(k==='gate'||k==='skill'||k==='ride'){this.whoosh(580,.57,.96,8900);this.tap(228,1214,.123,.366,'triangle');this.whoosh(2426,.266,.31,960,.1)}
    else if(k==='fire'){this.whoosh(320,.38,.46,2400+1200*p);this.tap(165,479+60*p,.088,.34)}
    else if(k==='line'||k==='chest'){this.tap(1630,2920,.13,.455);this.tap(2800,3069,.07,.298,'sine',.038)}
    else if(k==='flap'||k==='rotation'||k==='leave'){this.whoosh(1417,.239,.324,3689)}
    else if(k==='smash'){
      const wood=p?.k==='log'||p?.k==='hut';
      this.tap(wood?315:117,wood?62:32,.211,.202,'triangle');this.whoosh(wood?812:4105,.446,.411,511);
      this.whoosh(2245,.185,.32,421,.071);
    }
    else if(k==='crack'||k==='thaw'||k==='freeze'){this.whoosh(7021,.286,.341,1099);this.tap(3346,982,.093,.23,'triangle')}
    else if(k==='passenger'||k==='split'||k==='breakCloud'){this.tap(618,2050,.153,.328);this.tap(1044,1847,.082,.277,'sine',.1)}
    else if(k==='rescue'){this.whoosh(316,.94,2.69,3711);this.tap(61,443,.25,1.45,'triangle')}
    else if(k==='prone'||k==='lostSeat'||k==='guard'){this.tap(575,66,.232,.348,'triangle');this.whoosh(2142,.415,.245,351)}
    else if(k==='crash'||k==='end'){
      this.whoosh(4400,.76,.628,166);this.tap(156,33,.337,.411,'triangle');this.whoosh(898,.47,.89,90,.089);
    }
    else if(k==='land'){this.tap(112,56,.202,.22);this.whoosh(2781,.35,.419,602)}
    else if(k==='click')this.tap(527,272,.146,.109,'triangle');
  }
}
