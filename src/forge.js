'use strict';
// New equipment and combat effects, all on the same pixel grid as the knight.
function roundShield(x,y,s=1,lit=false){
  at(x,y,s,s,()=>{
    const c=lit?'#ffe89c':AQUA;
    disc(0,0,14,ink,16);disc(0,0,12,'#9f6137',15);
    ring(0,0,12,'#f7c373',1.6,14);disc(0,0,10,'#252a46',12);
    for(let d of [-1,1])at(0,0,d,1,()=>{
      poly('#485370',0,-12,9,-4,10,1,5,10,1,12,6,1);
      line(2,-3,8,-7,'#edbd71');line(4,-1,9,-3,GOLD);
      rect(10,-2,3,4,'#784332');rect(10,-1,2,2,pearl);
    });
    lozenge(0,0,5,11,ink);lozenge(0,0,4,9,brass);
    lozenge(0,0,3,6,'#0e1e3b');lozenge(0,0,2,4,c);rect(-1,-2,1,3,BONE);
    if(lit)glow(0,0,22,GOLD,.6);
  });
}
function claw(x,y,theta,s=1){
  at(x,y,s,s,()=>{
    C.rotate(theta);
    for(const d of [-1,1])at(0,0,1,d,()=>{
      poly(ink,-8,2,-3,11,6,13,14,6,6,8,2,6,2,0);
      poly('#9a6746',-5,3,-2,9,6,11,12,7,4,9,1,5,1,0);
      line(-3,6,0,10,brass);line(1,10,6,10,pearl);line(6,10,11,7,AQUA);
    });
    poly(ink,-7,-5,5,-4,18,0,5,5,-7,5);
    poly('#5c8296',-5,-3,5,-3,16,0,5,3,-5,3);
    poly(AQUA,0,0,5,-2,16,0,5,2);line(4,0,13,0,BONE);
    rect(-6,-5,3,11,'#c5854d');rect(-5,-5,1,7,pearl);
  });
}
function winch(theta,s=1,empty=false){
  C.save();C.rotate(theta);C.scale(s,s);
  rect(-8,-4,26,9,ink);rect(2,-3,15,5,'#735245');
  for(let j=0;j<4;j++)rect(5+j*3,-3,1,6,brass);
  disc(0,0,9,ink);ring(0,0,7,brass,2);disc(0,0,5,'#213040');
  ring(0,0,4,AQUA);rect(-1,-2,3,5,BONE);
  if(!empty)claw(19,0,0,.81);
  C.restore();
}
function chainArt(t){
  const h=P.hook,x=P.x,y=P.y-20;
  if(P.fury){
    for(let i=0;i<3+P.streak;i++){
      const u=(t*3+i*.347)%1,px=x-P.face*(7+u*(18+P.streak*5)),py=y-9+sin(i*67)*9-u*7;
      fade(1-u,()=>line(px,py,px-P.face*7,py-1,i%2?GOLD:'#fa4932',2));
    }
  }
  if(P.flight){
    const a=Math.atan2(P.vy,P.vx);
    at(x,y,1,1,()=>{
      C.rotate(a);
      for(let i=-1;i<=1;i+=2){
        poly('#59ebff6b',17,0,-8,i*11,-82,i*5,-116,i*10,-60,i*1);
        line(-17,i*9,-99,i*11,ICE);
        line(-51,i*15,-128,i*16,'#84dfff99');
      }
      ring(-8,0,5,AQUA,1,18);
    });
  }
  if(!h)return;
  const dx=h.x-x,dy=h.y-y,len=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
  const aim=h.state==='aim',color=h.hit?AQUA:'#ed9955';
  if(aim){
    for(let d=20;d<len;d+=8){
      const v=d/len;rect(x+v*dx,y+v*dy,3,2,NIGHT);rect(x+v*dx,y+v*dy,2,1,color);
    }
    rect(x-19,y-36,39,5,NIGHT);rect(x-18,y-35,37*h.charge,3,h.charge===1?GOLD:color);
    if(h.charge===1)star(x+18,y-34,3,BONE);
    ring(h.x,h.y,9+2*sin(8*t),color,1);star(h.x,h.y,4,color);
  }else{
    const moving=h.state==='flying',slack=moving?0:Math.min(13,len*.035);
    let xx=x,yy=y;
    for(let d=0;d<=len+5;d+=5){
      let u=clamp(d/len),X=x+dx*u,Y=y+dy*u+slack*sin(Math.PI*u);
      line(xx-1,yy-1,X-1,Y-1,NIGHT,3);line(xx,yy,X,Y,d%10?brass:steel);rect(X,Y,2,1,ICE);
      xx=X;yy=Y;
    }
    glow(h.x,h.y,19,AQUA,.6);claw(h.x,h.y,a,.74);
    if(!moving)ring(h.x,h.y,12,'#92fffabc',.7);
  }
}
function debris(o,f){
  if(o.type==='soul'){
    const u=1-f,v=sin(u*Math.PI),d=o.seed;
    const x=mix(o.x,P.x,u*u)+v*(d-1)*14*o.dir,y=mix(o.y,P.y-20,u)-v*(12+9*d);
    glow(x,y,9,GOLD,.42);star(x,y,d%2?1:2,d%2?GOLD:pearl);
  }else if(o.type==='shard'){
    const v=o.side*Math.min(1,f*3);
    at(o.x,o.y,1,1,()=>{
      C.rotate(o.spin*o.life);poly(NIGHT,-v,-v,v*2,-v*.5,v*.8,v*1.5,-v,v);
      poly(o.color,-v,-v,v*2,-v*.6,v*.5,v,-v,v*.5);
    });
  }else if(o.type==='fracture'){
    const e=o.body,s=e.scale,u=1-f;
    if(!o.sprite)o.sprite=buffer(156,96,()=>at(78,87,e.dir*s,s,()=>beast(e,g.timeIn)));
    fade(clamp(f*1.72),()=>{
      for(let i=0;i<6;i++){
        const dx=o.dir*u*(i%3===0?-24:19+i*10)*o.force,dy=u*(-98+i*7)+u*u*93;
        C.drawImage(o.sprite,0,16*i,156,16,round(o.x-78+dx),round(o.y-87+16*i+dy),156,16);
      }
    });
    if(f>.51)at(o.x,o.y-s*17,o.dir,1,()=>{
      const w=67*o.force*(.48+u);
      fade((f-.51)*2,()=>{
        glow(0,0,48,'#ff3a2c',.64);poly('#ff7438',-w,22,0,-6,w,-22,1,8);
        poly(BONE,-w-12,26,-2,-3,w+12,-26,2,4);
        for(let d of [-1,1])line(2,d*3,36,d*32,GOLD);
      });
    });
  }
}
function piercingTrail(a,f){
  if(f<0||f>1.15)return;
  const L=a.range*clamp(.53+f*4);
  at(P.x,P.y-19,a.dir,1,()=>{
    C.rotate(a.angle);
    fade(clamp((1.15-f)*7),()=>{
      for(let d of [-1,1]){
        poly('#ff633986',-58,d*11,38,d*7,L+14,0,64,d*2,28,d*3);
        poly(GOLD,19,d*3,L*.53,d*6,L+10,0,40,d*1);
        line(32,d*8,L-25,d*5,'#ffbb5a');
      }
      poly(BONE,13,-2,L+13,0,13,3);
      for(let i=0;i<3;i++){
        const u=(f*3+i*.33)%1;ring(L*(1-u),0,3+u*5,u>.5?GOLD:pearl,1,4+u*11);
      }
      star(L,0,5,pearl);glow(L,0,23,GOLD,.56);
    });
  });
}
