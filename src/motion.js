'use strict';
// Keys: time, wrist angle, grip relative to shoulder line, lean, compression,
// leading foot stride and shoulder rotation. -1..0 wind, 0..1 strike, 1..2 return.
const cuts=[
  [[-1,.3,5,-16,0,0,0,0],[-.39,.44,-1,-17,-4,3,-3,-3],[0,.33,6,-17,-1,3,2,-2],
   [.21,-.09,14,-19,6,1,8,2],[.53,-1.49,10,-27,5,-3,6,4],[.79,-2.23,2,-29,2,-3,4,1],
   [1,-2.18,0,-28,1,-2,3,0],[1.42,-1.7,4,-25,0,0,2,0],[2,-1.38,6,-22,0,0,0,0]],
  [[-1,-1.38,6,-22,0,0,0,0],[-.18,-2.16,1,-29,-4,0,-3,-3],[0,-1.87,5,-28,-2,-1,1,-2],
   [.26,-.85,12,-24,4,-1,4,3],[.41,-.06,15,-19,6,1,8,4],[.66,.39,11,-18,8,3,9,4],
   [1,.45,6,-22,6,4,8,2],[1.38,.39,4,-18,3,2,4,1],[2,.29,5,-16,0,0,0,0]],
  [[-1,.29,5,-16,0,0,0,0],[-.55,-1.6,4,-27,-2,3,-4,-3],[-.12,-2.92,-3,-28,-6,1,-5,-4],
   [0,-2.74,1,-30,-5,0,-2,-4],[.23,-1.35,9,-29,2,-3,4,1],[.42,.02,16,-21,10,1,11,5],
   [.62,.28,13,-19,11,6,13,4],[1,.41,9,-19,8,5,12,2],[1.44,.17,6,-18,4,2,6,-2],[2,.3,5,-16,0,0,0,0]]
];
const forms={
  1:[[-1,.26,5,-16,0,0,0,0],[-.52,-.18,-2,-18,-4,2,-4,-3],[-.09,.04,-9,-20,-6,3,-5,-5],
     [0,-.025,-5,-21,-3,3,0,-4],[.23,-.018,15,-22,9,3,12,5],[.38,-.034,16,-23,11,5,14,5],
     [.79,.005,14,-23,9,4,13,4],[1,-.015,11,-22,7,3,10,3],[1.51,-.23,0,-16,-1,1,4,-3],[2,.26,5,-16,0,0,0,0]],
  2:[[-1,-.9,5,-16,0,0,0,0],[-.81,-.52,9,-15,2,4,0,1],[-.45,-1.76,3,-27,-3,0,-2,-2],
     [-.18,-2.71,-5,-30,-6,-2,-4,-4],[0,-2.76,-3,-31,-6,-2,-3,-4],[.32,-1.88,4,-33,1,-2,2,-2],
     [.55,-.46,14,-23,8,2,9,4],[.655,.12,12,-21,10,6,12,5],[.76,.14,11,-21,10,6,12,5],
     [1,.01,11,-22,9,5,11,5],[1.27,.11,11,-20,8,5,10,3],[1.61,-.14,6,-17,4,3,6,1],[2,-.9,5,-16,0,0,0,0]],
  3:[[-1,-1.09,5,-16,0,0,0,0],[-.78,-.63,9,-17,3,5,2,3],[-.46,-2.18,2,-27,-3,1,-1,-3],
     [-.21,-3.05,-7,-25,-6,2,-4,-5],[0,-3.28,-6,-28,-7,3,-5,-5],[.22,-2.72,-1,-32,-3,0,0,-3],
     [.38,-1.53,9,-30,3,-2,6,1],[.53,-.08,15,-23,10,2,12,5],[.68,.22,12,-22,11,5,14,5],
     [1,.29,8,-22,9,6,13,4],[1.23,.23,9,-21,8,5,12,3],[1.64,-.04,6,-17,3,2,6,0],[2,-1.09,5,-16,0,0,0,0]],
  6:[[-1,.13,5,-17,0,0,0,0],[-.6,-.24,3,-18,-1,3,-2,-3],[-.22,.03,7,-23,4,3,5,1],
     [0,0,8,-23,5,2,6,2],[.12,0,8,-23,5,2,6,2],[.32,-.69,1,-23,-6,0,9,-3],
     [.62,-1.05,0,-23,-8,-2,9,-4],[1,-.82,2,-20,-6,-1,7,-3],[1.34,.14,7,-19,-2,2,4,0],
     [1.55,.33,5,-18,0,4,3,-2],[1.69,.09,6,-17,1,2,2,0],[2,.13,5,-17,0,0,0,0]],
  7:[[-1,.47,6,-16,0,0,0,0],[-.72,-.8,-3,-21,-4,1,-3,-3],[-.31,-3,-14,-23,-6,1,-4,-5],
     [0,-1.5,9,-22,0,0,2,0],[.14,.05,16,-20,7,1,10,5],[.43,.9,13,-15,10,4,12,5],
     [1,1.8,2,-15,5,3,7,3],[1.48,.05,10,-20,3,1,5,1],[2,.47,6,-16,0,0,0,0]],
  8:[[-1,-1.25,5,-16,0,0,0,0],[-.68,-2.43,0,-20,-3,2,-4,-3],[-.3,-1.52,4,-30,-3,-3,-3,-1],
     [0,-.59,11,-26,3,-1,5,2],[.13,-.04,13,-21,7,2,8,4],[.51,-.28,10,-18,4,3,7,3],
     [1,-.34,9,-17,3,2,5,1],[1.6,-1.72,4,-18,-2,0,1,-1],[2,-1.25,5,-16,0,0,0,0]]
};
// Finishers shift the weight differently from a normal strike, even when
// two combinations share the same weapon in the finishing hand.
const finishForms={
  0:[[-1,.23,5,-18,0,0,0,0],[-.45,.53,-6,-18,-5,5,-5,-5],[0,.36,1,-17,-2,4,1,-3],
     [.29,-.03,15,-20,9,2,12,5],[.47,-1.14,12,-26,10,-2,13,5],[.73,-2.42,1,-29,6,-3,10,2],
     [1,-3.55,-6,-25,0,0,7,-3],[1.52,-5.96,9,-20,4,1,5,2],[2,.3-TAU,5,-16,0,0,0,0]],
  1:[[-1,.2,5,-16,0,0,0,0],[-.43,.53,-5,-29,-5,4,-5,-5],[0,.14,-8,-26,-2,2,2,-4],
     [.19,.02,16,-23,11,2,12,5],[.36,.05,17,-24,13,4,16,5],[.8,.01,11,-22,9,3,10,4],
     [1,-.19,8,-21,4,1,8,2],[1.51,-.66,3,-23,-3,0,4,-2],[2,.26,5,-16,0,0,0,0]],
  3:[[-1,-1.09,5,-16,0,0,0,0],[-.6,-2.91,-6,-22,-7,4,-6,-4],[-.15,-3.11,-10,-20,-8,5,-4,-5],
     [0,-2.97,-8,-21,-7,5,0,-5],[.23,-2.38,1,-29,-1,1,3,-2],[.4,-1.02,7,-32,6,-2,9,2],
     [.53,0,14,-25,11,2,13,5],[.71,.16,13,-24,11,6,15,5],[1,.09,10,-23,8,5,12,4],
     [1.36,-.24,6,-19,4,2,7,2],[2,-1.09,5,-16,0,0,0,0]]
};
const ease=f=>{f=clamp(f);return f*f*(3-2*f)};
function samplePose(keys,t){
  let i=1;
  while(i<keys.length-1&&keys[i][0]<t)i++;
  const l=keys[i-2]||keys[0],a=keys[i-1],b=keys[i],r=keys[i+1]||b;
  const dt=b[0]-a[0],u=clamp((t-a[0])/dt),out=[];
  for(let j=1;j<8;j++){
    // Nonuniform cubic tangents preserve holds at the top of a heavy swing.
    const v=(b[j]-a[j])/dt;
    const m=(a[j]-l[j])*v>0?(b[j]-l[j])/(b[0]-l[0]):0;
    const n=(r[j]-b[j])*v>0?(r[j]-a[j])/(r[0]-a[0]):0;
    out.push(mix(a[j],b[j],ease(u))+dt*u*(1-u)*(m*(1-u)-n*u));
  }
  return out;
}
function pose(a,phase=swingPhase(a)){
  const w=clamp(1+phase*a.active/a.wind),rec=clamp((phase-1)*a.active/Math.max(.001,a.duration-a.wind-a.active));
  const t=phase<0?w-1:phase>1?1+rec:phase;
  const keys=a.tech&&finishForms[a.kind]||forms[a.kind]||cuts[a.combo%3];
  const v=samplePose(keys,t);
  // Draw from the running carry, rotating over the shoulder on a forward cut.
  if(a.carry&&w<.72){
    const f=ease(w/.72);
    const start=a.carry>2?a.carry-TAU:a.carry;
    v[0]=mix(start,v[0],f);
    v[1]=mix(5,v[1],f);v[2]=mix(-16,v[2],f);v[3]=mix(3,v[3],f);
  }
  if(a.entry&&w<.65){
    const prev=pose(a.entry),f=ease(w/.65);
    for(const [j,k] of ['angle','x','y','lean','bob','stride','twist'].entries()){
      if(j||a.entry.kind===a.kind)v[j]=mix(prev[k],v[j],f);
    }
  }
  let [angle,x,y,lean,bob,stride,twist]=v;
  if(a.tech&&!finishForms[a.kind]){
    const prep=sin(w*Math.PI),thrust=sin(Math.PI*clamp(phase));
    lean+=2*thrust-3*prep;bob+=3*prep;stride+=5*thrust;
    twist+=thrust-2*prep;
    angle-=prep*(a.kind===STAFF?2.25:a.kind===MOON?1.35:.42);
  }
  if(a.lance){
    const f=ease((phase+.06)*6)*(1-ease(rec));
    angle=mix(-.05,a.angle,f);x=mix(3,3+13*cos(angle),f);y=-19+13*sin(angle)*f;
    lean=7*f;bob=1;twist=4*f;
  }
  return {angle,x,y,lean,bob,stride,twist,w,rec,phase,u:ease(phase/.24)};
}
const lengths=[39,51,32,51];
function bladeLength(a,p){
  return mix(.87*lengths[a.kind],Math.min(lengths[a.kind]*1.53,a.range-[17,24,21,22][a.kind]),ease(p.w)*(1-p.rec));
}
function gauntlet(x,y){
  rect(x-2,y-2,6,5,ink);rect(x-1,y-1,4,3,steel);rect(x-1,y-2,4,1,brass);rect(x,y-2,1,1,pearl);
}
function reachArm(x,y,h,k,back=false){
  const dx=h-x,dy=k-y,L=Math.max(1,Math.hypot(dx,dy));
  const bend=Math.sqrt(Math.max(1,85-L*L*.25))*(back?-.58:1);
  const ex=x+.51*dx-dy/L*bend,ey=y+.51*dy+dx/L*bend;
  line(x-2,y-2,ex-2,ey-2,ink,6);line(ex-2,ey-2,h-2,k-2,ink,5);
  line(x-1,y-1,ex-1,ey-1,back?armor:steel,4);line(ex-1,ey-1,h-1,k-1,back?steel:rim,3);
  line(ex,ey-2,h,k-2,back?rim:'#e0ad76');
}
function fighter(t,o,a,m){
  const k=a.kind,d=m.stride,b=m.bob,L=m.lean,r=m.twist,X=L+m.x,Y=b+m.y;
  const hip=L*.4-2,waist=-15+b,shoulder=b-23,air=!o.ground;
  const lift=clamp(-d/4),toe=air?(o.flight?-11:-6):5+d;
  const sx=cos(m.angle),sy=sin(m.angle),kick=k===CANNON&&m.phase>.13&&m.phase<1;
  const size=k>=CANNON?(k===CANNON?1.05:.93):bladeLength(a,m)/lengths[k];
  const grip=k===CANNON?12:k===1?-13:k===2?-7:-10;
  const two=k===1||isHeavy(k)||k===CANNON;
  const q=X+grip*sx*size,z=Y+grip*sy*size;
  const cape=18+abs(r)*2+(o.flight?16:0),flap=sin(t*9)*2+b*.5;
  poly('#410e2a',L-4,shoulder-4,L-cape,-10+flap,L-cape+9,-11+flap,L-cape+6,-6+flap,hip,-10,L+2,shoulder);
  poly('#ae1d34',L-5,shoulder-2,L-cape+4,-12+flap,hip-10,-14,hip-6,-11);
  line(L-6,shoulder,L-cape+5,-12+flap,scarlet);
  // Keep the running gait in the anticipation and recovery. Plant on impact.
  const gait=air?0:clamp((abs(o.vx)-30)/112)*(1-ease((m.phase+.18)/.32)+ease(m.rec));
  for(let j=0;j<2;j++){
    const step=(o.step||0)+Math.PI*j,walk=Math.max(0,cos(step));
    const foot=j?toe:-10-Math.max(d*.36,0)-(air?6:0);
    const knee=j?hip+7+d*.56:hip-6;
    const ankle=j?(air?-9:-5-lift*5):air?-12:-5;
    const kneeY=j?-11+b*.65-lift*5:-10+b*.42;
    limb(hip+(j?0:-2),waist,mix(knee,1+sin(step)*5,gait),mix(kneeY,-10-walk*4,gait),
      mix(foot,-3+10*sin(step),gait),mix(ankle,-5-walk*7,gait),!j);
  }
  scarf(L-6,shoulder-5,t*.96+m.phase*.16,cape+6,4,.57+abs(L)/14);
  const farX=two?q:L-9-2*r,farY=two?z:b-14-r;
  reachArm(L+4,shoulder,farX,farY,true);gauntlet(farX,farY);
  poly(ink,L-9,shoulder-3,L+7,shoulder-2,L+6,shoulder+4,hip+7,waist+3,hip-6,waist+2);
  poly(steel,L-6,shoulder-2,L+6,shoulder-1,hip+3,waist,hip-3,waist);
  line(L-5,shoulder,hip+3+r*.65,waist-2,brass);line(hip+3+r*.65,waist-2,L+6,shoulder,pearl);
  rect(hip-5,waist,12,2,'#914433');rect(hip+1+r*.4,waist,3,2,GOLD);
  poly('#711531',hip-4,waist,hip-10,waist+9,hip+1,waist+3);
  const behind=(k===MOON||k===3||k===2||k===0)&&sx<-.48;
  if(behind)at(X,Y,1,1,()=>armament(k,m.angle,size,a.tier===3||canClash(a)));
  at(L+r*.3,b-29,1,1,()=>{C.rotate(L*.024+sy*.07);C.translate(0,29);helm()});
  const back=k===MOON&&m.phase>.12&&m.rec<.81;
  const heat=a.tier===3||canClash(a);
  const shoulderX=L-5+r;
  reachArm(shoulderX,shoulder,X,Y);
  at(shoulderX,shoulder,1,1,()=>{
    poly(ink,-5,-1,0,-5,5,-1,4,4,-2,6,-6,3);poly(steel,-4,-1,0,-4,4,0,2,4,-3,3);
    line(-4,-1,0,-4,brass);line(0,-4,4,-1,pearl);rect(-3,3,5,1,'#ba7143');
  });
  at(X,Y,1,1,()=>{
    if(!back&&!behind){
      if(k>=CANNON)relicArt(k,m.angle,size,heat,kick?clamp(1-m.phase)*8:0);
      else armament(k,m.angle,size,heat);
    }
    if(isHeavy(k)||k===STAFF||k===CANNON){
      const length=(lengths[k]||37)*size,dx=length*sx,dy=length*sy;
      if(canClash(a)){glow(dx,dy,19,GOLD,.8);star(dx,dy,6,BONE)}
      else if(m.phase<0&&a.wind-a.elapsed<.14)star(dx,dy,2+3*m.w,k===STAFF?'#acffbd':GOLD);
    }
    if(k===CANNON&&m.rec>.3&&m.rec<.67){
      const slide=sin((m.rec-.3)/.37*Math.PI);
      at(6,-1-7*slide,1,1,()=>{C.rotate(m.angle);rect(-3,-4,8,5,ink);rect(-2,-3,5,3,GOLD);rect(2,-3,2,3,FIRE)});
    }
    if(a.tech&&m.phase<0){glow(0,0,15,AQUA,.45);star(0,0,3,BONE)}
    if(back&&m.rec>.68)star(0,0,4,'#b4cdff');
  });
  gauntlet(X,Y);if(two)gauntlet(q,z);
}
