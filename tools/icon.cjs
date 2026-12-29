const run=require('../tests/snap.cjs'),fs=require('node:fs');
run({path:'tests/outfits.html',size:[512,512]},async p=>{
  const imgs=await p.evaluate(()=>{
    const A=Forms,T=THREE,c=new T.PerspectiveCamera(36,1,.035,100),s=new T.Scene();
    const skier=A.skier(0);A.pose(skier,3,.04,0,true);skier.rotation.y=2.33;skier.position.set(.447,-1.53,0);s.add(skier);
    c.position.set(0,.214,3.663);c.lookAt(.026,.196,0);
    const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
    renderer.setSize(1024,1024);renderer.render(s,c);
    const img=document.createElement('canvas');img.width=img.height=1024;
    const x=img.getContext('2d');
    let grad=x.createLinearGradient(0,0,0,1024);
    grad.addColorStop(0,'#006dcc');grad.addColorStop(.69,'#45def5');grad.addColorStop(1,'#e4ffff');
    x.fillStyle=grad;x.fillRect(0,0,1024,1024);
    for(let i=0;i<35;i++){
      x.beginPath();x.arc(512+495*Math.cos(i*14),512+486*Math.sin(i*2),6+(i%5)*2,0,Math.PI*2);x.fillStyle='rgba(255,255,255,.65)';x.fill();
    }
    x.fillStyle='#eaf9ff';x.beginPath();x.moveTo(0,660);x.lineTo(176,392);x.lineTo(512,670);x.lineTo(883,268);x.lineTo(1024,422);x.lineTo(1024,1024);x.lineTo(0,1024);x.fill();
    x.fillStyle='#90c6eb';x.beginPath();x.moveTo(0,776);x.lineTo(176,392);x.lineTo(32,812);x.lineTo(876,330);x.lineTo(1024,605);x.lineTo(1024,1024);x.lineTo(0,1024);x.fill();
    x.shadowColor='#094987';x.shadowBlur=24;x.shadowOffsetY=16;x.drawImage(renderer.domElement,0,0);
    return [512,192].map(size=>{
      const o=document.createElement('canvas');o.width=o.height=size;const ctx=o.getContext('2d');
      ctx.imageSmoothingQuality='high';ctx.drawImage(img,0,0,size,size);return o.toDataURL().split(',')[1];
    });
  });
  fs.writeFileSync('web/icon.png',Buffer.from(imgs[0],'base64'));fs.writeFileSync('web/icon192.png',Buffer.from(imgs[1],'base64'));
})
