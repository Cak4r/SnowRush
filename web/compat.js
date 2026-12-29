/* Canvas 2D emergency path: same world, camera direction, input, scoring and collisions.
   No WebGL calls, external requests, additional physics clock or duplicate game state. */
const SnowCompat=(()=>{
  'use strict';
  const {center,surface,clamp,mix,hash,heading,zone,TAU}=Rush;
  const white='#ffffff';
  const palettes=[
    ['#178ddf','#bdeaff','#5a96cb','#a9cdeb','#f8fcff','#b7dafa'],
    ['#7952bb','#ffc6a8','#835981','#d18291','#ffddd7','#cfb8d9'],
    ['#111944','#38acc6','#255281','#396199','#a4cdfa','#709ada'],
    ['#6e7fc4','#ffcfb8','#846eac','#c6aac8','#ffece0','#dccce2']
  ];
  const shapes={};
  let preload;
  function resources(){
    if(!preload)preload=Promise.all(Object.entries(SoftArt).map(async([key,[w,h,src]])=>{
      const img=new Image();img.src=src;
      await img.decode();
      shapes[key]={img,w,h};
    }));
    return preload;
  }
  class SoftView {
    constructor(canvas){
      this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
      if(!this.ctx)throw Error('No Canvas 2D context');
      this.software=true;this.lookBack=false;this.autoScale=1;this.motion=true;
      this.resize();this.start();
    }
    static prepare(){return resources()}
    resize(){
      const w=innerWidth,h=innerHeight;if(!w||!h)return;
      const r=Math.min(devicePixelRatio||1,1.45,Math.sqrt(810000/(w*h)));
      this.w=w;this.h=h;this.r=r;
      const width=Math.max(1,Math.floor(w*r)),height=Math.max(1,Math.floor(h*r));
      if(this.canvas.width!==width)this.canvas.width=width;
      if(this.canvas.height!==height)this.canvas.height=height;
      this.ctx.setTransform(width/w,0,0,height/h,0,0);
    }
    start(){this.burst=0;this.lookBack=false}
    effects(g,k){if(['land','jump','flip','crash','guard','skill','ride'].includes(k))this.burst=.38}
    dispose(){}
    lost(){return this.ctx.isContextLost?.()||false}
    healthy(){return !this.lost()&&this.canvas.width>0&&this.canvas.height>0}
    grad(y0,y1,a,b){
      const f=this.ctx.createLinearGradient(0,y0,0,y1);f.addColorStop(0,a);f.addColorStop(1,b);return f;
    }
    ellipse(x,y,w,h,fill){
      const c=this.ctx;c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
    }
    poly(col,p){
      const c=this.ctx;c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fillStyle=col;c.fill();
    }
    sprite(id,x,y,h,w=0){
      const a=shapes[id];if(!a||h<=0)return;
      w=w||h*a.w/a.h;
      this.ctx.drawImage(a.img,x-w*.5,y-h,w,h);
    }
    sky(distance,t,horizon,route=0){
      const c=this.ctx,w=this.w,h=this.h,region=zone(distance,route),p=palettes[[0,1,2,0,3,1,3][region]],hx=h*horizon;
      c.globalAlpha=1;c.fillStyle=this.grad(0,hx,p[0],p[1]);c.fillRect(0,0,w,h);
      this.ellipse(.69*w,hx*.46,h*.048,h*.048,'#fff6c9');
      if(region===2||region===5){
        for(let j=1;j<42;j++)this.ellipse(w*hash(j),hash(937*j)*hx*.72,h*.00172,h*.00172,'#ffffffab');
      }
      for(let row=0;row<2;row++){
        const step=h*(row?.217:.34);
        for(let j=-2;j<=Math.ceil(w/step)+2;j++){
          const x=j*step+Math.sin(distance*.008)*step*.34+step*hash(j+171*row)*.41;
          const y=hx-h*(.06+.177*hash(j+647*row))*(row?.644:1);
          const base=hx+h*.015;
          this.poly(p[2+row],[x-step,base,x,y,x+step,base]);
          this.poly(p[3],[x,base,x,y,x+step,base]);
          const dy=(base-y)*.414;
          this.poly(row?'#d0ebff':'#fffaff',[x-step*.414,y+dy,x,y,x+step*.414,y+dy,x+step*.15,y+dy*.637,x-.024*step,y+dy*1.07,x-.141*step,y+dy*.65]);
        }
      }
      c.fillStyle=this.grad(hx,h,p[4],p[5]);c.fillRect(0,hx,w,h);
    }
    flakes(t,dist=0){
      const w=this.w,h=this.h;
      for(let i=1;i<64;i++){
        const k=hash(749*i),x=(hash(149*i)+.07*Math.cos(i+t))*w;
        const y=h*((hash(151*i)+t*.063+k*(t*.07+dist*.017))%1);
        this.ellipse(x,y,.9+k*1.9,.9+k*1.9,'#fffB');
      }
    }
    menu(t,skin,focus,ptr,turn){
      const w=this.w,h=this.h,c=this.ctx,small=w<h*.88;
      const floor=small?.73:.836,x=small?w*.452:w*.655;
      this.sky(0,t,.56);
      for(let i=0;i<18;i++)this.sprite('tree',w*i/17,h*(.57+.019*hash(i+570)),h*(.071+.136*hash(i+135)));
      this.sprite('house',w*(small?.175:.411),h*.606,h*.163);
      for(const side of [0,1])for(let j=0;j<3;j++)this.sprite('tree',w*(side?.994-.06*j:.006+.06*j),h*(.725-j*.041),h*(.591-.138*j));
      if(focus<0){
        const height=small?Math.min(.416*h,.84*w):Math.min(.694*h,.431*w);
        this.ellipse(x,h*floor,height*.37,height*.056,'#3975b946');
        c.save();c.translate(x,h*floor);c.rotate(-.087+.021*Math.sin(t*2));this.sprite('f'+skin,0,0,height);c.restore();
        this.sprite('pet5',x+.422*height,h*floor-height*(.269+.034*Math.cos(t*2.75)),height*.36);
      }else{
        const ride=Almanac.mountAt(focus);
        const id=ride<0?focus-6:ride;
        const back=Math.cos(turn)<0;
        const key=ride>0?(back?'back':'pet')+id:(back?'b':'f')+id;
        const base=h*(small?.539:.571),a=shapes[key],hh=Math.min(h*.348,w*.6*a.h/a.w);
        this.ellipse(w*.5,base+.022*h,Math.min(w*.37,h*.284),h*.045,'#3c94bb');
        this.ellipse(w*.5,base,Math.min(w*.37,h*.284),h*.045,'#eefaff');
        c.save();c.translate(w*.5,base);if(Math.sin(turn)<-.27)c.scale(-1,1);this.sprite(key,0,-(1+Math.sin(t*2))*.005*h,hh);c.restore();
      }
      this.flakes(t);
    }
    play(g,t,dt,skin,fp,deathT){
      const w=this.w,h=this.h,c=this.ctx,rear=this.lookBack||g.death;
      fp=fp&&!rear;
      const sign=rear?-1:1,back=fp?.095:8.71+.6*Rush.rides[g.mount].lift;
      const f=h*(fp?.669:w<h?.704:.844);
      const px=center(g.s)+g.x,py=surface(g.s,g.x);
      const lift=g.seatHeight;
      const cy=py+(fp?1.69+lift+g.h:4.78+lift*.754+g.h*.61);
      const horizon=fp?.324:.302;
      const dx=heading(g.s+4)*.903;
      const pos=(s,x,alt=0)=>{
        const d=(s-g.s)*sign+back;
        if(d<.47)return null;
        const sc=f/d;
        return [w*.5+sign*(center(s)+x-px-dx*(s-g.s))*sc,h*horizon+(cy-surface(s,x)-alt)*sc,sc];
      };
      this.sky(g.s,t,horizon+.036,g.route);
      if(g.cave){
        const glow=c.createRadialGradient(w*.5,h*.331,h*.05,w*.5,h*.331,h*.63);
        glow.addColorStop(0,'#94eef629');glow.addColorStop(.37,'#307cb465');glow.addColorStop(.83,'#1e4781e2');
        glow.addColorStop(1,'#172d62');c.fillStyle=glow;c.fillRect(0,0,w,h);
        for(const side of [-1,1])for(let j=1;j<7;j++){
          const v=(j+(g.s*.18)%1)/7,x=w*(.5+side*v*.687),y=h*(.261+.45*v);
          this.ellipse(x,y-v*h*.138,.013*h*v,.025*h*v,'#ffde83');
          this.poly('#5bbdde',[x,y,x-.058*h*v,y+.044*h*v,x-.044*h*v,y-.14*h*v]);
        }
      }
      for(let d=143;d>2;d-=5){
        for(const k of [-1,1]){
          const s=g.s+sign*d,a=pos(s,k*10.05),b=pos(s-sign*5,k*10.05);
          if(!a||!b)continue;
          this.poly('#478fbb49',[a[0],a[1],a[0]+a[2]*.126,a[1],b[0]+b[2]*.126,b[1],b[0],b[1]]);
        }
      }
      const list=[];
      for(let j=Math.floor(g.s/6)-24;j<=Math.floor(g.s/6)+24;j++)for(let k of [-1,1]){
        const s=j*6+2*k,id=hash(j*22+k);
        const patch='biome'+zone(s,g.route);
        list.push({s,x:k*(12.783+4*id),k:id>.931?'house':shapes[patch]&&id<.72?patch:'tree',h:4.7+4*hash(128*j+k)});
      }
      for(let o of g.objects){
        if(o.used&&!['ramp','gate'].includes(o.k)||o.k==='coin'&&o.s<g.s-1.2||o.k==='ride'&&g.s<o.startAt)continue;
        list.push(o);
      }
      const sorted=list.sort((u,v)=>sign*(v.s-u.s));
      for(let a of sorted){
        const d=sign*(a.s-g.s);
        if(d>136||d<(a.k==='ramp'?-2:-.4))continue;
        const coin=a.k==='coin',ride=a.k==='ride';
        const p=pos(a.s,a.x,coin?1.053+a.alt+.113*Math.cos(4*t+a.id):a.alt||0);
        if(!p)continue;
        const [x,y,u]=p;
        const id=ride?'back'+a.arg:a.k;
        if(!shapes[id]){
          const draw=(color,left,top,l,t)=>{c.fillStyle=color;c.fillRect(x+left*u,y+top*u,l*u,t*u)};
          c.globalAlpha=.997;
          if(id==='sign'||id==='post'){
            draw('#143759',-.099,-4,.198,4);draw('#163557',-2.29,-4.53,4.58,1.72);
            c.font='900 '+Math.max(6,.96*u)+'px sans-serif';c.fillStyle='#ffda38';c.textAlign='center';
            c.fillText(id==='post'?a.arg+' m':a.arg==='ride'?Rush.rides[a.info].short:({ice:'薄冰',cave:'低洞',hut:'暖屋',garage:'车库',ramp:'飞跃'})[a.arg],x,y-3.43*u);
          }else if(id==='hut'||id==='cave'){
            if(id==='cave')this.sprite('portal',x,y+1.08*u,10.79*u,18.72*u);
            else this.sprite('hut'+a.arg,x,y+.431*u,6.83*u,9.741*u);
          }else if(id==='icicle'){
            this.sprite('teeth',x,y-1.49*u,3.77*u,2.94*u);
          }else if(id==='ball')this.ellipse(x,y-u,1.12*u,1.12*u,'#fcffff');
          else if(id==='ice')this.ellipse(x,y,3.3*u,.94*u,'#52d6f1');
          else if(id==='cloud'){this.ellipse(x,y,3.4*u,.611*u,'#faffff');this.ellipse(x,y,1.3*u,.117*u,'#f6b72d')}
          else if(id==='chest'){draw('#b2662f',-.62,-.65,1.24,.742);draw('#ffce26',-.621,-.86,1.242,.37)}
          continue;
        }
        const size=a.h||({log:1.01,tree:5.12,rock:1.86,gate:5,ramp:1.77,coin:.865})[a.k]||shapes[id].h*1.13;
        const span=coin?.904*(.381+.619*Math.abs(Math.sin(3*t+.32*a.id))):ride?shapes[id].w*1.14:a.w&&a.k!=='gate'?2*a.w:size*shapes[id].w/shapes[id].h;
        if(x< -span*u||x>w+span*u)continue;
        c.globalAlpha=clamp((136-d)/75,.17,1);
        if(!coin)this.ellipse(x,y,span*u*.537,u*.297,'#3679b449');
        if(ride){
          this.ellipse(x,y,1.94*u,.413*u,'#f8d326df');
          this.ellipse(x,y,1.713*u,.326*u,'#00c9b6');
          this.poly('#ffc315',[x-.5*u,y-(size+.69)*u,x+.5*u,y-(size+.69)*u,x,y-(size+.29)*u]);
        }
        this.sprite(id,x,y,size*u,span*u);
      }
      c.globalAlpha=1;
      if(rear&&g.mode==='chase'){
        const ph=h*clamp(18/(g.gap+21)+.126+deathT*.853,.25,1.292);
        for(let j=0;j<21;j++){
          const x=w*j/20,y=h*.322;
          this.ellipse(x,y,ph*.396,ph*(.341+.159*hash(j)),'#cbebff');
          this.ellipse(x,y+.071*h,ph*.24,ph*(.152+.093*Math.sin(3*t+j)),'#f2fbff');
        }
      }
      if(!fp){
        const [x,y,u]=pos(g.s,g.x),feet=y-u*g.h;
        const unit=(1.243+lift*.48)*u;
        this.ellipse(x,y,u/(1+.134*g.h),.239*u,'#255e984f');
        c.save();c.translate(x,feet-unit);
        c.rotate(-g.angle+sign*g.lean*.243+(g.crash>0?(1.13-g.crash)*TAU:0));c.translate(0,unit);
        if(g.flame)for(let v of [-1,1]){
          const x0=v*u*.33;
          this.poly(['','#ffde26','#ff6940','#08d8ff'][g.flame],[x0-.176*u,0,x0+.176*u,0,x0+v*.512*u,(1.45+g.flame*.34)*u]);
          this.poly(white,[x0-.101*u,0,x0+.101*u,0,x0+v*.241*u,1.248*u]);
        }
        const rider=(rear?'f':g.mount&&!Rush.wing(g.mount)?'m':'b')+skin;
        this.sprite(rider,0,-lift*u,(g.mount?.8:1)*shapes[rider].h*u);
        if(g.mount){
          const id=(rear?'pet':'back')+g.mount;
          this.sprite(id,0,Rush.wing(g.mount)?-2.21*u:0,shapes[id].h*u*(g.prone?.347:1));
        }
        if(g.firstSled){c.fillStyle='#f05e32';c.fillRect(-u*.817,-u*.36,1.634*u,.359*u)}
        for(let j=0;j<g.team.length;j++)this.sprite('pet'+g.team[j],(j-1)*u*.682,-u*.18,.875*u);
        if(g.ice){c.fillStyle='#58caff80';c.fillRect(-1.13*u,-3.05*u,2.26*u,3.05*u)}
        if(g.ball)this.ellipse(0,-1.46*u,1.766*u,1.766*u,'#ffffffa5');
        c.restore();
        if(g.onGround)for(let j=0;j<30;j++){
          const a=(t*2.2+hash(j*71))%1;
          const siz=u*(1-a)*(.03+.088*hash(j))*(1+this.burst*3);
          this.ellipse(x+(j%2?1:-1)*u*(.301+a*1.07),y+u*(a-Math.sin(a*3.14)*.411),siz,siz,'#ffffffd4');
        }
      }else{
        if(g.mount&&!Rush.wing(g.mount)){const id='back'+g.mount;this.sprite(id,w/2,1.24*h,Math.min(.479*h,w*.56))}
        for(let sign of [-1,1]){
          const x=w*.5+sign*Math.min(h*.105,w*.104);
          if(!g.mount)this.poly('#ff4937',[x-.019*h,h*.797,x+.019*h,h*.797,x+.061*h,h,x-.061*h,h]);
          this.ellipse(w*.5+sign*w*.32,h*.977,.113*w,.151*h,'#193556');
        }
      }
      this.flakes(t,g.s);this.burst=Math.max(0,this.burst-dt);
    }
  }
  return SoftView;
})();
