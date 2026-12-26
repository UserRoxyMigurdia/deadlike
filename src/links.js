'use strict';
// Unordered pairs determine the technique. The finishing hand still determines the pose,
// movement, target and base strike. A follow-up consumes its opening exactly once.
const techniques={
   1:['破风十字','刺穿前方，交叉的两道剑气在枪尖处重叠'],
   2:['裂地回声','挥击后，三道地裂依次向前爆发'],
   3:['残月双斩','身后出现剑影，延迟追斩两次'],
   4:['返照剑','格挡时释放扇形剑气，短暂击退近敌'],
   5:['流星回旋','牵引时转身斩击，沿途两侧皆可命中'],
   6:['火刃齐射','三发交错火刃覆盖正面'],
   7:['双月交错','两枚月刃从前后飞出再折返'],
   8:['星火剑阵','在最近敌人上方依次降下三柄星剑'],
  12:['钉地雷枪','在枪尖处引雷，震晕周围敌人'],
  13:['龙脊穿阵','两道重枪向前贯穿，第二枪延迟抵达'],
  14:['拒马阵','在身前架起一排枪刺，拦截飞弹'],
  15:['飞枪贯穿','沿牵引方向挺枪贯穿，直至飞行结束'],
  16:['轰雷穿甲','发射贯穿重弹，沿途连续引爆'],
  17:['锯轮冲锋','旋刃先行，随后长枪沿轨迹贯穿'],
  18:['星矢连珠','依次射出三发追踪附近敌人的星矢'],
  23:['碎城断岳','前方重击后向两侧爆发地震'],
  24:['震盾反击','震退身边敌人，并延长眩晕'],
  25:['陨铁坠击','飞到钩点附近时砸出破甲冲击波'],
  26:['崩山炮','短距轰爆并震起前方石柱'],
  27:['雷轮碾压','雷轮穿过敌人，在回程再次放电'],
  28:['雷暴祭仪','依次轰击三个不同的落雷点'],
  34:['龙鳞壁','击碎附近弹幕，向前推出火焰剑气'],
  35:['断空裂斩','牵引时向前斩出巨型火焰剑气'],
  36:['焰浪断层','火浪向前推进，在末端炸开'],
  37:['日蚀大轮','召出一枚巨型回旋刃，往返各斩一次'],
  38:['天火裁决','在敌人脚下标记并引爆星火'],
  45:['撞城盾','举盾飞撞，途中可以挡下正面的攻击'],
  46:['炮盾反冲','盾牌吸收后坐力，向前轰出扇形弹幕'],
  47:['镜轮守护','月轮环绕护身，弹开途经的飞弹'],
  48:['星穹庇护','张开星盾，短暂无敌并震退敌人'],
  56:['绞盘爆破','挂钩后开铳，后坐力转为牵引，在钩点爆破'],
  57:['绞索飞轮','月轮沿锁链切入，在钩点折返'],
  58:['星链引雷','沿锁链连续降雷，封锁敌人退路'],
  67:['霰月弹','射出三枚分散的回旋弹'],
  68:['彗星弹','发射追踪彗星，首次命中时炸开'],
  78:['群星轮舞','三枚星轮环绕角色作战']
};
const pairKey=(a,b)=>Math.min(a,b)*10+Math.max(a,b);
const technique=(a=P.weapon,b=P.offhand)=>techniques[pairKey(a,b)];
const canFollow=(k)=>P.link&&P.link.from!==k&&(k===P.weapon||k===P.offhand);
const isHeavy=k=>k===2||k===3;
const canStrike=k=>k>=0&&k!==SHIELD&&k!==HOOK;
function prime(k){
  if(k!==P.weapon&&k!==P.offhand)return;
  const length=has('memory')?2:1.26;
  P.link={from:k,time:length,length};
}
function spend(k){
  if(!canFollow(k))return 0;
  const key=pairKey(P.link.from,k);
  P.link=null;
  return key;
}
function onGuard(){
  const key=spend(SHIELD);
  if(key){
    if(key===45&&P.hook?.state==='latched')pullHook(true);
    follow(key,SHIELD);
  }
}
function onSwing(a){
  if(a.tech)follow(a.tech,a.kind);
  else if(!a.parried)prime(a.kind);
}
function atEnemy(x,y,d,range=300){
  let best=null,nearest=range;
  for(const e of g.enemies){
    const dx=e.x-x,dy=e.y-17*e.scale-y,r=Math.hypot(dx,dy);
    if(e.hp>0&&dx*d>=-15&&abs(dy)<108&&r<nearest&&!blockedByGate(x,y,e.x,y+dy)){
      nearest=r;best=e;
    }
  }
  return best;
}
function clearShots(x,y,r){
  for(const s of g.shots)if(!s.friendly&&s.life>0&&Math.hypot(s.x-x,s.y-y)<r&&!blockedByGate(x,y,s.x,s.y)){
    s.life=0;burst(s.x,s.y,ICE,6);
  }
}
function blast(x,y,r,power,col,stun=0,source=null,art=null){
  if(source&&blockedByGate(source.x,source.y,x,y))return;
  for(const e of g.enemies){
    const yy=e.y-17*e.scale;
    if(e.hp<=0||Math.hypot(e.x-x,yy-y)>r+8*e.scale||blockedByGate(x,y,e.x,yy))continue;
    if(art)artHit(art,e,power,Math.sign(e.x-x)||P.face);
    else hit(e,round(power*linkPower()),2,Math.sign(e.x-x)||P.face);
    if(stun&&e.type!=='boss'&&e.hp>0){e.stun=Math.max(e.stun,stun);e.wind=e.swing=e.vx=e.vy=0}
  }
  circleFX(x,y,r,col,.245);burst(x,y,col,11,1.15);
}
function echo(x,y,delay,style,r,power,col,dir=P.face,stun=0,art=null){
  if(blockedByGate(P.x,P.y-18,x,y))return;
  g.echoes.push({x,y,delay,style,r,power,col,dir,stun,art});
}
function bolt(type,x,y,d,power,opts={}){
  const c=({blade:AQUA,slug:'#ffc780',moon:'#bbabff',orb:'#ff8768',pike:ICE,wave:'#ff723d'})[type];
  const {speed=type==='slug'?785:type==='pike'?627:type==='moon'?378:416,angle=0}=opts;
  const shot={type,x,y,dir:d,home:x,base:y,vx:d*speed*cos(angle),vy:speed*sin(angle),speed,
    life:1.54,age:0,hit:new Set(),col:c,power:round(power),friendly:true,tier:2,...opts};
  g.bolts.push(shot);return shot;
}
function castRing(n,time,r,damage,c,defend=false,art=null){
  g.rings.push({n,time,duration:time,r,damage,c,defend,art,hit:new Map()});
}
function follow(key,k){
  const x=P.x,y=P.y-19,d=P.face,origin={x,y};
  const fx=techniques[key];
  if(!fx)return;
  const b=atEnemy(x,y,d,232),tx=b?.x??x+d*105,ty=b?b.y-17*b.scale:y;
  const aim=P.toward||{x:x+d*140,y};
  const bFire=(t,p,opts={},dir=d)=>bolt(t,x,y,dir,p*linkPower(),opts);
  const radial=(count,angle,type,damage,options={})=>{
    for(let i=0;i<count;i++)bFire(type,damage,{angle:(i-(count-1)/2)*angle,...options});
  };
  const repel=(r,damage,col,stun)=>{clearShots(x,y,r);blast(x,y,r,damage,col,stun)};
  const quake=(i,delay=.115)=>echo(x+d*(30+52*i),y+8,i*delay,'stone',44,28,GOLD,d,.24);
  g.linksMade++;P.techName=fx[0];P.techTimer=.86;P.link=null;
  if(has('resonance'))P.artCD=toZero(P.artCD,.85);
  cue('weave');circleFX(x,y,41,GOLD,.24);
  switch(key){
    case 1:for(const s of [-1,1])bolt('blade',x,y+s*27,d,25*linkPower(),{angle:-s*.266});break;
    case 2:for(let i=0;i<3;i++)quake(i);break;
    case 3:for(let i=1;i<=2;i++)echo(x+54*d,y,.127*i,'cleave',68,26,i===1?AQUA:GOLD,i===1?d:-d);break;
    case 4:radial(3,.25,'blade',15);repel(54,16,ICE,.2);break;
    case 5:castRing(2,.66,42,24,AQUA);break;
    case 6:radial(3,.17,'wave',19,{speed:605});break;
    case 7:for(const side of [-1,1])bFire('moon',31,{},side);break;
    case 8:for(let i=-1;i<=1;i++)echo(tx+i*31*d,ty,(i+1)*.118,'star',34,28,AQUA);break;
    case 12:echo(x+82*d,y,.076,'spark',71,49,GOLD,d,.64);break;
    case 13:bFire('pike',39);echo(x,y,.18,'spear',0,32,ICE);break;
    case 14:clearShots(x,y,92);for(let j=-1;j<=1;j++)bolt('pike',x,y+j*17,d,17*linkPower());break;
    case 15:
      if(!P.attack?.lance)bFire('pike',53,{speed:845,angle:Math.atan2(P.vy,abs(P.vx)||1)});
      break;
    case 16:bFire('slug',37,{mines:true});break;
    case 17:bFire('moon',21);echo(x,y,.19,'spear',0,38,BONE);break;
    case 18:for(let j=0;j<3;j++)echo(x,y,.12*j,'missile',0,23,ICE);break;
    case 23:blast(x+23*d,y,78,39,FIRE,.21,origin);for(let side of [-1,1])bFire('wave',22,{},side);break;
    case 24:repel(109,42,GOLD,.86);break;
    case 25:echo(aim.x,aim.y,.19,'stone',92,68,GOLD,d,.52);break;
    case 26:blast(x,y,87,32,FIRE,.16);quake(1);quake(2);break;
    case 27:bFire('moon',26,{mines:true,col:GOLD});break;
    case 28:for(let j=0;j<3;j++)echo(tx+(j-1)*64,ty,j*.137,'spark',57,39,GOLD,d,.35);break;
    case 34:repel(92,15,AQUA);bFire('wave',54,{big:true});break;
    case 35:bFire('wave',63,{big:true,speed:754,angle:Math.atan2(P.vy,abs(P.vx)||1)});break;
    case 36:bFire('wave',37,{big:true});echo(x+d*188,y,.45,'star',77,52,FIRE);break;
    case 37:bFire('moon',42,{big:true});break;
    case 38:echo(tx,ty,.24,'star',99,69,FIRE,d,.37);break;
    case 45:P.guard=Math.max(P.guard,.29);castRing(1,.46,23,48,AQUA,true);break;
    case 46:clearShots(x,y,85);radial(5,.16,'slug',16);break;
    case 47:castRing(2,1.32,47,18,'#adccff',true);break;
    case 48:P.inv=Math.max(.77,P.inv);repel(95,43,'#a9ffdd',.35);break;
    case 56:{
      const flight=Math.max(.04,Math.min(.42,Math.hypot(aim.x-x,aim.y-y)/745));
      echo(aim.x,aim.y,flight,'bomb',104,85,'#ff8543',d,.5);
      castRing(1,.47,22,47,GOLD);break;
    }
    case 57:bFire('moon',41,{angle:Math.atan2(aim.y-y,abs(aim.x-x)||1),speed:753,span:Math.hypot(aim.x-x,aim.y-y)});break;
    case 58:for(let j=1;j<=4;j++)echo(mix(x,aim.x,j/4),mix(y,aim.y,j/4),.08*j,'spark',50,37,AQUA);break;
    case 67:radial(3,.24,'moon',15,{span:171,speed:481});break;
    case 68:bFire('orb',47,{homing:true,big:true,explode:53});break;
    case 78:castRing(3,1.22,59,20,'#ffb173');break;
  }
}
function linkPower(){return (has('power')?1.15:1)*(has('crit')?1.25:1)}
function tickLinks(dt){
  for(const a of g.echoes){
    if((a.delay-=dt)>0)continue;
    const {style,x,y,col,r,power,dir}=a;
    if(style==='missile'||style==='spear'){
      bolt(style==='missile'?'orb':'pike',x,y,dir,round(power*linkPower()),{homing:style==='missile',col});continue;
    }
    if(a.art)a.art.hit.clear();
    blast(x,y,r,power,col,a.stun,null,a.art);
    g.effects.push({type:'echo',style,x,y,r,col,dir,life:.235,duration:.235});
    if(style==='bomb'||style==='stone'){kick(3.3,.043);cue('smash')}
    else cue('pierce');
  }
  g.echoes=g.echoes.filter(a=>a.delay>0);
  for(const a of g.rings){
    a.time-=dt;
    if(a.defend)clearShots(P.x,P.y-19,a.r+12);
    for(const e of g.enemies){
      if(e.hp<=0||a.hit.get(e)>g.timeIn||Math.hypot(e.x-P.x,e.y-17*e.scale-P.y+19)>a.r+19||blockedByGate(P.x,P.y-19,e.x,e.y-17))continue;
      if(a.art){a.art.hit.clear();artHit(a.art,e,a.damage,Math.sign(e.x-P.x)||P.face)}
      else hit(e,round(a.damage*linkPower()),2,Math.sign(e.x-P.x)||P.face);
      a.hit.set(e,g.timeIn+.25);
    }
  }
  g.rings=g.rings.filter(a=>a.time>0);
  for(const s of g.bolts)moveBolt(s,dt);
  g.bolts=g.bolts.filter(s=>s.life>0);
}
function moveBolt(s,dt){
  s.life-=dt;s.age+=dt;
  const x=s.x,y=s.y,disc=s.type==='moon';
  const recall=()=>{s.returning=true;s.hit.clear();s.life=1.06};
  if(disc&&!s.returning&&s.age*s.speed>=(s.span||197))recall();
  if(s.returning||s.homing){
    const e=s.returning?P:atEnemy(x,y,Math.sign(s.vx),230);
    if(e){
      const dx=e.x-x,dy=e.y-(s.returning?19:17*e.scale)-y,L=Math.hypot(dx,dy);
      if(s.returning&&L<14){s.life=0;return}
      s.vx=s.speed*dx/(L||1);s.vy=s.speed*dy/(L||1);
    }
  }
  const X=x+s.vx*dt,Y=y+s.vy*dt;
  if(blockedByGate(x,y,X,Y)||Y>FLOOR||X<0||X>g.length){
    if(s.type==='slug')strikeWall(x,y,s.dir,15,true);
    else if(!s.returning)strikeWall(x,y,s.dir,12,false);
    if(disc&&!s.returning)recall();else s.life=0;
    burst(x,y,s.col,4,.55);return;
  }
  s.x=X;s.y=Y;
  if(s.mines&&s.age>=(s.next||.055)){
    blast(X,Y,36,15,GOLD);s.next=s.age+.105;
  }
  for(const e of g.enemies){
    if(e.hp<=0||s.hit.has(e)||blockedByGate(x,y,e.x,e.y-17*e.scale))continue;
    const dx=e.x-X,dy=e.y-17*e.scale-Y;
    if(abs(dx)>11*e.scale+(s.big?16:disc?11:6)||abs(dy)>15*e.scale+(s.big?21:disc?13:s.type==='slug'?9:16))continue;
    const d=Math.sign(s.vx)||s.dir;
    if(s.art)artContact(s,e);
    else{s.hit.add(e);hit(e,s.power,s.tier,d)}
    if(s.explode){blast(X,Y,68,s.explode,FIRE);s.life=0;break}
    if(s.type==='orb'&&s.homing){s.life=0;break}
  }
}


function recoil(direction){
  // A real launch. The initial backward kick is unsteerable, then the player can brake.
  P.flight=P.dash=P.shoveTime=0;P.recoil=.30;P.vx=-direction*612;
  P.vy=P.ground?-265:Math.min(-158,P.vy-184);
  P.ground=false;P.platform=null;P.coyote=0;P.grip=null;
}
function discharge(d,anchored){
  const x=P.x+d*49,y=P.y-21;
  if(!anchored)recoil(d);
  kick(4.9,.051);cue('cannon');
  g.effects.push({type:'muzzle',x,y,dir:d,life:.17,duration:.17});
  for(let i=0;i<12;i++)puff(x,y,d*rnd(63,363),rnd(-69,58),i%3?GOLD:BONE,2,.25);
  for(let i=0;i<6;i++)puff(x,y-4,d*rnd(24,63),rnd(-90,-26),'#b9abb1',5,.42,30);
  puff(P.x+7*d,y,-d*96,-145,GOLD,4,.43,620);
}
function fireWeapon(a){
  const d=a.dir,x=P.x,y=P.y-19;
  if(a.kind===CANNON){
    bolt('slug',x,y,d,a.power,{tier:a.tier,speed:a.tech===56?1150:785});
    if(a.tech===56&&P.flight){
      if(!a.tether){
        const d=Math.hypot(P.vx,P.vy)||1;
        P.vx*=970/d;P.vy*=970/d;
      }
      P.flight=Math.max(P.flight,.38);
    }
    discharge(d,a.tech===56||a.tech===46);
  }else if(a.kind===MOON){
    bolt('moon',x,y,d,a.power,{tier:a.tier});cue('swing');
  }else{
    bolt('orb',x,y,d,a.power,{homing:true,tier:a.tier});cue('raise');
    circleFX(x+d*28,y-2,21,'#93ffd4',.18);
  }
}
function newArt(a){
  const x=P.x,y=P.y-19,d=a.dir;
  if(a.kind===CANNON){
    const n=owns('salvo')?3:2;
    for(let j=-n;j<=n;j++)bolt('slug',x,y,d,26,{angle:j*.119,art:a});
    if(owns('muzzle'))blast(x,y,82,41,GOLD,.5,null,a);
    discharge(d,false);
  }else if(a.kind===MOON){
    castRing(3,owns('lunar')?2.55:1.55,owns('mirror')?81:54,22,'#adadff',true,a);
  }else{
    const e=atEnemy(x,y,d),xx=e?.x??x+d*128,yy=e?e.y-17*e.scale:y;
    for(let j=0;j<(owns('comet')?6:4);j++)echo(xx+[-28,28,0,0,46,-46][j],yy,.10+j*.14,'star',54,30,'#95ffcf',d,owns('prison')?.47:0,a);
  }
}
