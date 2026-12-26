'use strict';
const W=640,H=360, TAU=Math.PI*2, sin=Math.sin, cos=Math.cos, abs=Math.abs, round=Math.round;
const scene=document.querySelector('#scene'), ui=document.querySelector('#ui'), screenCtx=scene.getContext('2d',{alpha:false}), U=ui.getContext('2d');
let C=screenCtx;
U.scale(2,2);
const clamp=(v,l=0,r=1)=>Math.min(r,Math.max(v,l)), mix=(a,b,f)=>a+(b-a)*f;
const rnd=(l=0,r=1)=>mix(l,r,Math.random()), pick=a=>a[Math.floor(Math.random()*a.length)];
function seeded(seed){
  return (a=0,b=1)=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return mix(a,b,seed/4294967296);
  };
}
function buffer(w,h,paint){
  const bmp=document.createElement('canvas'), prev=C;
  bmp.width=w;bmp.height=h;C=bmp.getContext('2d');C.imageSmoothingEnabled=false;
  paint();C=prev;return bmp;
}
function rect(x,y,w,h,c){
  C.fillStyle=c;C.fillRect(round(x),round(y),round(w),round(h));
}
function blit(img,x,y,w=img.width,h=img.height){
  C.drawImage(img,round(x),round(y),round(w),round(h));
}
function line(x,y,xx,yy,c,w=1){
  x=round(x);y=round(y);xx=round(xx);yy=round(yy);
  const n=Math.max(abs(xx-x),abs(yy-y),1);
  C.fillStyle=c;
  for(let i=0;i<=n;i++) C.fillRect(round(mix(x,xx,i/n)),round(mix(y,yy,i/n)),w,w);
}
// Scan-converted silhouettes keep sword edges, rooftops and masks on the pixel grid.
function poly(c,...p){
  let min=1e4,max=-1e4;
  for(let i=1;i<p.length;i+=2){min=Math.min(min,p[i]);max=Math.max(max,p[i])}
  C.fillStyle=c;
  const xs=[];
  for(let y=Math.ceil(min);y<max;y++){
    xs.length=0;
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const a=p[i+1],b=p[j+1];
      if((a<=y&&b>y)||(a>y&&b<=y))xs.push(p[i]+(y-a)/(b-a)*(p[j]-p[i]));
    }
    xs.sort((a,b)=>a-b);
    for(let k=0;k+1<xs.length;k+=2){
      const left=round(xs[k]);C.fillRect(left,y,round(xs[k+1])-left,1);
    }
  }
}
function disc(x,y,r,c,ry=r){
  C.fillStyle=c;
  for(let i=-Math.floor(ry);i<=ry;i++){
    let n=round(Math.sqrt(Math.max(0,1-i*i/(ry*ry||1)))*r);
    C.fillRect(round(x)-n,round(y)+i,2*n+1,1);
  }
}
function ring(x,y,r,c,w=1,ry=r){
  for(let i=-Math.floor(ry);i<=ry;i++){
    let n=round(Math.sqrt(Math.max(0,1-i*i/(ry*ry||1)))*r);
    let m=abs(i)>=ry-w?0:round(Math.sqrt(Math.max(0,1-i*i/((ry-w)**2)))*(r-w));
    rect(x-n,y+i,n-m+1,1,c);rect(x+m,y+i,n-m+1,1,c);
  }
}
function grad(y,yy,...colors){
  let g=C.createLinearGradient(0,y,0,yy);
  colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}
function glow(x,y,r,c,a=1){
  const g=C.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,c);g.addColorStop(1,c+'00');
  const old=C.globalAlpha;C.globalAlpha*=a;C.fillStyle=g;
  C.fillRect(x-r,y-r,r*2,r*2);C.globalAlpha=old;
}
function star(x,y,n,c){
  rect(x-n,y,n*2+1,1,c);rect(x,y-n,1,n*2+1,c);
  if(n>=3)rect(x-1,y-1,3,3,c);
}
function fade(alpha,fn){let v=C.globalAlpha;C.globalAlpha*=clamp(alpha);fn();C.globalAlpha=v}
function at(x,y,sx,sy,fn){
  C.save();C.translate(round(x),round(y));C.scale(sx,sy);fn();C.restore();
}
const NIGHT='#0b0a1b',BONE='#fff3d9',GOLD='#ffbe58',FIRE='#ff5836',AQUA='#5affef',ICE='#a7faff';
screenCtx.imageSmoothingEnabled=false;
