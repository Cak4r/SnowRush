/* Film-space vector art. All measurements are for a 1920 x 1080 composition. */
const Ink=(()=>{
  const output=document.querySelector('#film'),params=new URLSearchParams(location.search);
  const W=Number(params.get('w')||1920),H=Math.round(W*9/16);
  output.width=W;output.height=H;
  const c=output.getContext('2d',{alpha:false,willReadFrequently:false});
  const {clamp,mix,smooth,random,hash,TAU}=Rush,PI=Math.PI;
  const navy='#08284d',blue='#1059a6',yellow='#ffda2f',green='#27ead2',white='#f9feff',cyan='#52e3ff';
  const span=(t,a,b)=>clamp((t-a)/(b-a),0,1),s=(t,a,b)=>smooth(span(t,a,b));
  const smooth5=p=>p*p*p*(10+p*(-15+6*p));
  const ease=(t,a,b)=>smooth5(span(t,a,b));
  const out=(t,a,b)=>1-Math.pow(1-span(t,a,b),4);
  const pop=(t,a,b)=>{const p=span(t,a,b)-1;return 1+2.417*p*p*p+1.417*p*p};
  const flat=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)};
  const path=(pts,fill,stroke,width=1)=>{
    c.beginPath();pts.forEach((v,i)=>i?c.lineTo(...v):c.moveTo(...v));c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
  };
  const paint=(x,y,scale,rot,fn,alpha=1)=>{
    if(scale<=.0001||alpha<.0001)return;c.save();c.globalAlpha*=clamp(alpha,0,1);c.translate(x,y);c.rotate(rot);c.scale(scale,scale);fn();c.restore()
  };
  const dot=(x,y,r,col)=>{if(r<=0)return;c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
  const line=(a,b,col,width=3)=>{c.lineWidth=width;c.strokeStyle=col;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()};
  const star=(x,y,r,fill=white,angle=0,points=4)=>{
    path(Array.from({length:2*points},(_,i)=>{let v=angle+i*PI/points,w=i%2?r*(points===4?.241:.456):r;return[x+Math.sin(v)*w,y-Math.cos(v)*w]}),fill)
  };
  const grad=(a,b,ca,cb)=>{let g=c.createLinearGradient(...a,...b);g.addColorStop(0,ca);g.addColorStop(1,cb);return g};
  const rad=(x,y,r,ca,cb)=>{let g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,ca);g.addColorStop(1,cb);return g};
  const type=(txt,x,y,size,fill=white,stroke=navy,weight=900,drawShadow=true)=>{
    c.save();
    c.font=weight+' '+size+'px "Microsoft YaHei UI","Microsoft YaHei","Noto Sans SC",sans-serif';
    c.textAlign='center';c.textBaseline='alphabetic';c.lineJoin='round';c.miterLimit=1.1;
    const m=c.measureText(txt);const mid=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5;
    const h=size*.114;
    if(stroke){
      c.lineWidth=h;c.strokeStyle=stroke;
      if(drawShadow)c.strokeText(txt,x,y+mid+size*.067);
      c.strokeText(txt,x,y+mid);
    }
    c.fillStyle=fill;c.fillText(txt,x,y+mid);c.restore();
  };
  function phrase(text,t,start,stop,x,y,size,highlight='',tilt=-.074){
    const letters=Array.from(text);
    if(t<start||t>stop+.23)return;
    const space=size*1.104;
    paint(x,y,1,tilt,()=>{
      c.transform(1,0,-.118,1,0,0);
      const stopOut=ease(t,stop,stop+.216);
      for(let i=0;i<letters.length;i++){
        const u=start+i*.039,lead=out(t,u,u+.23),kick=pop(t,u,u+.28);
        const ch=letters[i];
        let dx=(i-(letters.length-1)/2)*space;
        const color=highlight.includes(ch)?grad([0,-size*.37],[0,size*.39],'#fff58a','#ffbb09'):white;
        paint(dx-151*(1-lead)+stopOut*269,89*(1-lead)+stopOut*32,Math.max(.001,kick)*(1-stopOut*.11),-.172*(1-lead),()=>{
          type(ch,0,0,size,color);
        },lead*(1-stopOut));
      }
    });
  }
  function logo(img,x,y,width,angle=0){
    paint(x,y,width/img.naturalWidth,angle,()=>{c.drawImage(img,-img.naturalWidth/2,-img.naturalHeight/2)});
  }
  function speed(t,n=.3,ox=960,oy=520){
    if(n<=0)return;
    c.save();c.translate(ox,oy);
    for(let i=0;i<83;i++){
      const a=hash(i*635)*TAU,k=(hash(127*i)+t*(1.312+hash(i)*.967))%1;
      const x=Math.cos(a)*1019,y=Math.sin(a)*620,u=.48+k*.914;
      const dx=x*(.13+hash(i*143)*.411)*n,dy=y*(.13+hash(i*143)*.411)*n;
      c.globalAlpha=(.1+.64*hash(i+721))*n*Math.min(1,k*8);
      path([[x*u,y*u],[x*u+dx-y*.0028,y*u+dy+x*.0028],[x*u+dx+y*.0028,y*u+dy-x*.0028]],'#f6ffff');
    }c.restore();
  }
  function drift(t,alpha=.85,rate=1){
    c.save();
    for(let i=1;i<142;i++){
      const q=hash(i*57),a=(hash(i*113)+t*(.012+q*.031)*rate)%1;
      const x=(hash(i*454)*2200+t*34*q*rate+Math.sin(t*1.12+i)*35+2200)%2200-120,y=a*1310-83;
      c.globalAlpha=alpha*(.282+.69*hash(i*81));
      if(i%11)dot(x,y,1.09+q*q*6,white);
      else star(x,y,6+q*9*Math.abs(Math.sin(i+t*3)),white,.18*t+q);
    }c.restore();
  }
  function rays(t,x,y,strength=.15){
    paint(x,y,1,t*.104,()=>{
      for(let i=0;i<24;i++){
        const a=i*TAU/24,w=(i%3?.097:.046);
        path([[0,0],[2500*Math.cos(a),2500*Math.sin(a)],[2500*Math.cos(a+w),2500*Math.sin(a+w)]],white);
      }
    },strength);
  }
  function wipe(t,at,seconds=.274,reverse=false,col=cyan){
    const u=span(t,at-seconds/2,at+seconds/2);
    if(!u||u>=1)return;
    c.save();if(reverse){c.translate(1920,0);c.scale(-1,1)}
    const x=mix(-1560,3520,u);
    c.translate(x,540);c.transform(1,0,-.36,1,0,0);
    flat(-1256,-1120,2523,2240,white);
    flat(974,-1120,227,2240,col);flat(922,-1120,27,2240,navy);
    flat(-1236,-1120,262,2240,navy);flat(-940,-1120,63,2240,yellow);
    for(let i=1;i<65;i++){
      let sign=i%2?-1:1,y=hash(i*921)*1500-750;
      let r=hash(i*211)*66;
      dot(sign*(1256+hash(i*61)*228),y,r,i%5?white:col);
    }
    c.restore();
  }
  function powder(t,at,len=.46,x=1050,y=996){
    const u=span(t,at-len*.5,at+len*.5);
    if(u<=0||u>=1)return;
    const q=(1-Math.pow(2*u-1,2));
    c.save();
    c.globalAlpha=clamp(q*1.52,0,1);
    for(let i=1;i<87;i++){
      const w=hash(91*i),a=PI*(.02+.96*hash(103*i));
      const dist=(.18+.96*hash(757*i))*2670*u;
      const px=x+Math.cos(a)*dist*1.12,py=y-Math.sin(a)*dist;
      dot(px,py,q*(w*w*354+18),i%4?white:'#daf2ff');
    }
    c.globalAlpha=1-s(Math.abs(u-.5),.057,.225);flat(0,0,1920,1080,white);
    c.restore();
  }
  function burst(t,at,x,y,size=1){
    const u=span(t,at,at+.93);if(!u||u===1)return;
    c.save();c.translate(x,y);
    for(let i=1;i<60;i++){
      let a=hash(i*215)*TAU,r=(.56+.51*hash(i*4))*size*(1-(1-u)**3)*810;
      let px=r*Math.cos(a),py=r*Math.sin(a)*.69+u*u*size*173;
      c.globalAlpha=Math.min(1,(1-u)*2);
      if(i%3)star(px,py,(1-u*.9)*size*(12+hash(i*431)*31),i%2?white:yellow,t+i,5);
      else paint(px,py,size,t*6+i,()=>flat(-13,-4,26,8,green));
    }
    c.restore();
  }
  function snowbank(t,baseline=900,color=white,amp=60){
    c.beginPath();c.moveTo(0,1080);
    for(let x=0;x<=1930;x+=6)c.lineTo(x,baseline+amp*Math.sin(x*.0036+.8+t*.24)+amp*.36*Math.cos(x*.0065+t*.4));
    c.lineTo(1920,1140);c.closePath();c.fillStyle=color;c.fill();
  }
  function begin(){
    c.setTransform(W/1920,0,0,H/1080,0,0);c.globalAlpha=1;c.globalCompositeOperation='source-over';
    c.lineCap='round';c.lineJoin='round';c.imageSmoothingQuality='high';
  }
  return {W,H,c,output,begin,flat,dot,line,path,star,paint,type,phrase,grad,rad,logo,speed,drift,rays,wipe,powder,burst,snowbank,navy,blue,white,yellow,green,cyan,mix,clamp,hash,random,TAU,PI,s,span,ease,out,pop};
})();
