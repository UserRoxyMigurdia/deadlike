'use strict';
const hands=[['Mouse0','KeyJ'],['Mouse2','KeyU']];
const handGear=slot=>slot?P.offhand:P.weapon;
function resetTraversal(){
  P.hook=P.grip=null;P.flight=P.flightAge=P.wallLock=P.recoil=0;P.toward=null;
  if(P.attack?.lance)P.attack=null;
}
function useHands(dt,low){
  let pressed=-1;
  for(let s=0;s<2;s++){
    const kind=handGear(s),key=hands[s],push=tap(...key);
    if(kind!==HOOK&&push&&P.hook?.state==='flying'&&P.hook.opener===null){
      P.hook.queued=key[0];continue;
    }
    if(kind===HOOK){
      if(push&&P.hook?.state==='flying'){P.hook.pull=true;continue}
      if(push&&P.hook?.state==='latched'){if(P.attack?.tether!==P.hook)pullHook();continue}
      if(push&&!P.hook)P.hook={slot:s,state:'aim',charge:0,opener:canFollow(HOOK)?P.link.from:null};
      const h=P.hook;
      if(h?.state==='aim'){
        h.charge=clamp(h.charge+dt/.54);
        Object.assign(h,hookRay(h.charge));
        if(!down(...key)){
          h.state='flying';h.x=P.x;h.y=P.y-20;h.travel=0;
          cue('chain');
        }
      }
    }else if(push&&kind===SHIELD)guardStart();
    else if(push)pressed=s;
  }
  if(pressed<0||P.guard)return;
  P.attackKind=handGear(pressed);
  const changing=P.attack&&P.attack.kind!==P.attackKind;
  P.attackBuffer=(P.riposte||changing)?Math.max(.19,P.interval+.05):.19;
  if(low&&P.attackKind<SHIELD&&!P.ground&&!P.flight){
    P.attackBuffer=0;P.plunge=true;P.dash=0;P.vy=665;P.vx*=.42;P.attack=null;cue('dash');
  }
}
function heldBlade(){
  if(P.attackBuffer)return P.attackKind;
  for(let s=0;s<2;s++)if(canStrike(handGear(s))&&down(...hands[s]))return handGear(s);
  return -1;
}
// The pointer contributes an angle only. Preview and tip use the same finite segment
// test. Each simulation tick rechecks moving lifts and stops at the first intersected edge.
function hookRay(charge){
  const x=P.x,y=P.y-20;
  const mouse=pointer.x>=0&&Number.isFinite(pointer.y);
  const angle=mouse?Math.atan2(pointer.y+g.camY-y,pointer.x+g.cam-x):Math.atan2(-118,P.face*255);
  const ux=cos(angle),uy=sin(angle),reach=274+341*charge;
  return {...traceHook(x,y,ux,uy,reach,0),ux,uy,reach};
}
function traceHook(x,y,ux,uy,reach,travel){
  let dist=reach+1,anchor=null;
  function box(l,t,r,b,ref=null,thin=false){
    let lo=0,hi=reach;
    for(const [pos,v,m,n] of [[x,ux,l,r],[y,uy,t,b]]){
      if(abs(v)<1e-7){if(pos<m||pos>n)return;continue}
      const a=(m-pos)/v,z=(n-pos)/v;
      lo=Math.max(lo,Math.min(a,z));hi=Math.min(hi,Math.max(a,z));
    }
    if(lo<=hi&&lo<dist&&(!thin||lo+travel>12)){dist=lo;anchor=ref}
  }
  box(-4,g.ceiling-32,0,FLOOR);
  box(g.length,g.ceiling-32,g.length+4,FLOOR);
  box(0,FLOOR,g.length,FLOOR+4);
  for(const a of g.blocks)if(!a.open)box(a.x,a.y,a.x+a.w,a.y+a.h,a);
  for(const a of g.gates)box(a.x-a.half,a.y,a.x+a.half,FLOOR-(a.tunnel?26:0));
  for(const a of g.plats)box(a.x,a.y,a.x+a.w,a.y+8,a,true);
  for(const a of g.slopes){
    const m=(a.end-a.y)/a.w,den=uy-m*ux;
    if(abs(den)<1e-7)continue;
    const d=(a.y+m*(x-a.x)-y)/den;
    if(d>=0&&d<=reach&&d+travel>12&&d<dist&&x+d*ux>=a.x&&x+d*ux<=a.x+a.w){
      dist=d;anchor=a;
    }
  }
  const n=Math.min(reach,dist);
  return {hit:dist<=reach,x:x+n*ux,y:y+n*uy,anchor};
}
function flyHook(dt){
  const h=P.hook,step=Math.min(1740*dt,h.reach-h.travel);
  const end=traceHook(h.x,h.y,h.ux,h.uy,step,h.travel);
  h.travel+=Math.hypot(end.x-h.x,end.y-h.y);
  Object.assign(h,end);
  if(h.hit&&h.travel>=12){
    h.state='latched';h.offset=h.anchor?h.y-h.anchor.y:0;
    h.born=g.timeIn;P.toward={x:h.x-h.ux*5,y:h.y-h.uy*5};
    if(h.opener===null&&!canFollow(HOOK))prime(HOOK);
    cue('latch');burst(h.x,h.y,AQUA,11);circleFX(h.x,h.y,17,AQUA,.21);
    if(h.pull)pullHook();
    if(h.queued){pending.add(h.queued);h.queued=null}
  }else if(h.hit||h.travel>=h.reach-.01){
    g.effects.push({type:'retract',x:h.x,y:h.y,life:.14,duration:.14});
    if(h.queued)pending.add(h.queued);
    P.hook=null;notify('锁链落空',.6);cue('roll');
  }
}
function moveAnchor(h){
  if(h.anchor)h.y=h.anchor.y+h.offset;
  const dx=h.x-P.x,dy=h.y-P.y+20;
  if(h.anchor?.open||Math.hypot(dx,dy)>665||blockedByGate(P.x,P.y-20,h.x-dx*.018,h.y-dy*.018)){
    P.hook=null;P.toward=null;if(P.link?.from===HOOK)P.link=null;cue('roll');
  }else if(h.opener===null&&P.attack?.tether!==h){
    if(!P.link)prime(HOOK);
    if(P.link.from===HOOK)P.link.time=P.link.length;
  }
}
function pullHook(fromAttack=false){
  const h=P.hook;
  P.hook=null;
  const dx=h.x-P.x,dy=h.y-(P.y-20),length=Math.hypot(dx,dy);
  if(length<12)return;
  const opener=h.opener??(canFollow(HOOK)?P.link.from:null);
  const powered=fromAttack&&P.attack?.tech===56||!fromAttack&&opener===CANNON;
  const speed=powered?970:530+(LAUNCH_SPEED-530)*h.charge;
  P.toward={x:h.x-dx/length*6,y:h.y-dy/length*6};
  P.recoil=0;
  // The chain snaps free. After the impulse the player is a projectile, not a passenger on a rail.
  P.flight=.32+h.charge*.19;P.flightAge=0;
  P.vx=P.launchX=speed*dx/length;P.vy=speed*dy/length;
  if(abs(dx)>5)P.face=Math.sign(dx);
  if(P.ground&&dy<12)P.vy=Math.min(P.vy,-90);
  P.ground=false;P.platform=P.climb=P.grip=null;P.airJump=true;
  P.dash=P.coyote=P.jumpBuffer=0;P.buff=Math.max(P.buff,.51);
  if(!fromAttack){
    if(opener!==null)follow(pairKey(opener,HOOK),HOOK);
    else prime(HOOK);
  }
  g.effects.push({type:'retract',x:h.x,y:h.y,life:.13,duration:.13});
  if(P.attack?.kind===1&&!P.attack.lance)makeLance(P.attack);
  else if(!P.attack&&heldBlade()===1)P.interval=0;
  burst(P.x,P.y-18,AQUA,14,1.5);circleFX(P.x,P.y-18,32,ICE,.22);
  cue('reel');kick(2,.026);
}
function makeLance(a){
  if(!a.lance)a.power*=2.5;
  a.tier=3;a.lance=true;a.dir=P.face;a.range=143;
  a.wind=.022;a.active=Math.max(.215,P.flight+.02);
  a.duration=a.wind+a.active+.075;a.life=a.duration;a.elapsed=0;
  a.started=false;a.impact=false;a.last=P.x;a.lastY=P.y;P.interval=a.duration;
  a.angle=Math.atan2(P.vy,Math.max(1,abs(P.vx)));
}
function lanceContact(a){
  if(P.flight)a.angle=Math.atan2(P.vy,Math.max(1,abs(P.vx)));
  const ux=cos(a.angle)*a.dir,uy=sin(a.angle);
  const length=a.range*clamp(.53+swingPhase(a)*4);
  const x=P.x,y=P.y-19;
  if(abs(ux)>.6)strikeLanceWall(a,x,y,ux,uy,length);
  for(const e of g.enemies){
    if(e.hp<=0||a.hit.has(e))continue;
    const dx=e.x-x,dy=e.y-17*e.scale-y;
    const ahead=dx*ux+dy*uy;
    const swept=Math.hypot(x-a.last,P.y-a.lastY);
    if(ahead< -18-swept||ahead>length+12*e.scale||abs(dx*uy-dy*ux)>15+14*e.scale)continue;
    if(blockedByGate(x,y,e.x,e.y-17*e.scale))continue;
    a.hit.add(e);
    hit(e,round(a.power*(ahead>length*.62?1.35:1)),a.tier,a.dir);
    burst(e.x,e.y-17,ICE,11,1.4);cue('pierce');
  }
  a.last=x;a.lastY=P.y;
}
function strikeLanceWall(a,x,y,ux,uy,length){
  if(a.broke)return;
  for(const b of g.blocks){
    if(b.open||b.type!=='cracked')continue;
    const d=(b.x+b.w*.5-x)/ux,yy=y+d*uy;
    if(d>0&&d<length+16&&yy>=b.y&&yy<=b.y+b.h&&!blockedByGate(x,y,x+ux*(d-19/abs(ux)),yy)){
      strikeWall(x,yy,a.dir,length,true);a.broke=true;break;
    }
  }
}
// Wall grips use the same faces as player collisions. Released input drops the grip.
function wallFace(dir,up){
  if(!dir)return null;
  const p=P,x=p.x+dir*7;
  if(dir<0&&p.x<=16||dir>0&&p.x>=g.length-16)return {dir,top:g.ceiling-2,edge:true};
  const can=(side,top,bottom)=>abs(x-side)<3&&p.y>top-.5&&p.y-29<bottom;
  for(const b of g.blocks){
    if(!b.open&&can(dir>0?b.x:b.x+b.w,b.y,b.y+b.h))return {dir,top:b.y};
  }
  for(const a of g.gates)if(can(a.x-dir*a.half,a.y,FLOOR))return {dir,top:a.y};
  if(up&&!p.ground&&!g.inside){
    for(const a of g.plats)if(a.style!=='lift'&&abs(x-(dir>0?a.x:a.x+a.w))<7&&p.y>a.y&&p.y-a.y<48)return {dir,top:a.y};
  }
  return null;
}
function scaleWall(dt,dir){
  if(P.stun||P.guard||P.roll||P.flight||P.dash||P.wallLock||P.plunge||P.hook?.state==='aim'){
    P.grip=null;return false;
  }
  const up=down('KeyW','ArrowUp');
  const side=dir||P.grip?.dir||P.face;
  const w=wallFace(side,up);
  if(!w||(!up&&(!dir||P.ground||P.vy<0)&&!(tap('Space')&&P.grip))||tap('Mouse0','KeyJ','KeyU','Mouse2','KeyQ','Mouse1')){
    P.grip=null;return false;
  }
  if(tap('Space')&&(!P.ground||up)){
    P.grip=null;P.face=-side;P.vx=-side*233;P.vy=-437;P.wall=.16;P.wallLock=.19;
    P.airJump=true;P.coyote=P.jumpBuffer=0;P.ground=false;P.platform=null;
    pending.delete('Space');pending.delete('KeyW');pending.delete('ArrowUp');
    burst(P.x,P.y-6,ICE,8);cue('jump');return false;
  }
  if(P.attack||P.ground&&!up){P.grip=null;return false}
  P.grip=w;P.face=side;P.vx=0;P.vy=up?-164:down('KeyS','ArrowDown')?182:48;
  P.platform=null;P.ground=false;P.coyote=0;P.airJump=true;
  const prev=P.y;
  P.y=clamp(P.y+P.vy*dt,g.ceiling,FLOOR);
  for(const b of g.blocks)if(!b.open&&P.x+6>b.x&&P.x-6<b.x+b.w){
    if(prev-33>=b.y+b.h)P.y=Math.max(P.y,b.y+b.h+33);
    if(prev<=b.y)P.y=Math.min(P.y,b.y);
  }
  if(P.y<=w.top&&!w.edge){
    P.y=w.top;P.x+=side*12;P.vx=side*97;P.vy=-108;P.grip=null;P.wallLock=.16;
    P.coyote=.085;burst(P.x,P.y,brassDust,4,.45);
  }else if(!up&&(P.y>=FLOOR||prev===P.y)){P.grip=null;P.ground=true;P.vy=0;P.coyote=.085}
  P.step+=dt*12;
  if(g.timeIn>=g.sweep){g.sweep=g.timeIn+.083;puff(P.x+side*7,P.y-5,-side*30,39,brassDust)}
  return true;
}
const brassDust='#e8b473';
