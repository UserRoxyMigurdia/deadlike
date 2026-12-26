'use strict';
const DEFENSE={parry:.26,perfect:.108,miss:.66,roll:.36,avoid:.245,precise:.105,recover:.86};
function guardStart(){
  if(P.guardCD>0)return;
  P.attack=null;P.attackBuffer=P.dash=0;P.guard=DEFENSE.parry;P.guardCD=DEFENSE.miss;
  if(!P.flight)P.vx*=.32;cue('raise');onGuard();
}
function rollStart(){
  if(P.rollCD>0&&!P.riposteRoll)return;
  P.flight=P.recoil=0;P.rollSaved=false;P.roll=DEFENSE.roll;P.rollCD=DEFENSE.recover;P.riposteRoll=0;
  P.attack=null;P.attackBuffer=P.dash=P.jumpBuffer=0;P.shoveTime=0;
  burst(P.x,P.y,'#aa849f',8,.55);cue('roll');
}
function precision(rolling){
  const c=rolling?'#ac8bff':GOLD;
  g.slow=rolling?.17:.22;
  g.flash=.086;P.riposte=.93;P.interval=0;
  if(rolling){g.evades++;P.dashes=Math.min(P.maxDashes,P.dashes+1)}
  else{g.perfect++;P.riposteRoll=.82;P.rollCD=0;if(owns('fever'))P.artCD=toZero(P.artCD,1.6)}
  kick(3.2,.078);circleFX(P.x,P.y-19,52,c,.29);burst(P.x,P.y-17,c,21);
  label(P.x,Math.max(g.camY+73,P.y-58),rolling?'完美闪避':'完美弹反',c,13);
  cue(rolling?'evade':'perfect');
}
// All damaging contacts are consumed once, including melee sweeps. Area traps bypass parry.
function receive(dmg,dir,enemy=null,shot=null,area=false){
  if(P.hp<=0||g.clear>=0)return;
  if(P.roll>DEFENSE.roll-DEFENSE.avoid){
    if(!P.rollSaved&&P.roll>=DEFENSE.roll-DEFENSE.precise)precision(true);
    P.rollSaved=true;
    return;
  }
  const clash=canClash()&&(shot?shot.vx*P.attack.dir<=0:enemy&&(enemy.x-P.x)*P.attack.dir>=-18);
  const front=shot?shot.vx*P.face<=0:enemy&&(enemy.x-P.x)*P.face>=-6;
  if(!area&&(P.guard>0&&front||clash)){
    const perfect=clash?swingPhase(P.attack)<=.4:P.guard>=DEFENSE.parry-DEFENSE.perfect;
    if(clash){P.attack.parried=true;P.attack.tier=Math.max(P.attack.tier,2);P.attack.power*=1.15}
    P.guard=0;P.guardCD=perfect?.09:.24;P.guardFlash=.18;
    P.inv=Math.max(P.inv,perfect?.26:.14);
    P.interval=0;g.parries++;prime(clash?P.attack.kind:SHIELD);
    if(shot){
      const source=shot.owner;
      const angle=source&&source.hp>0?Math.atan2(source.y-18*source.scale-shot.y,source.x-shot.x):Math.atan2(-shot.vy,-shot.vx);
      Object.assign(shot,{friendly:true,reflected:true,curve:false,hit:new Set(),life:1.42,
        vx:cos(angle)*430,vy:sin(angle)*430,power:perfect?104:52,tier:perfect?3:1});
    }else if(enemy){
      enemy.swing=enemy.wind=enemy.vx=enemy.vy=0;
      hit(enemy,perfect?54:11,perfect?3:0,P.face);
      enemy.stun=perfect?.93:.38;enemy.cool=enemy.stun+.17;
      enemy.knock=enemy.type==='boss'?0:P.face*55;
    }
    const x=P.x+P.face*15;
    circleFX(x,P.y-18,24,AQUA);burst(x,P.y-20,BONE,8);
    if(perfect)precision(false);
    else{label(P.x,P.y-48,'弹反',AQUA,11);cue('parry');kick(1.7,.047)}
    if(clash)P.interval=Math.max(.04,P.attack.life);
    return;
  }
  hurt(dmg,dir);
}
function launch(e,angle,speed,offset=0,curve=false){
  g.shots.push({x:e.x,y:e.y-19*e.scale+offset,vx:speed*cos(angle),vy:speed*sin(angle),curve,
    owner:e,age:0,dmg:e.dmg,life:3.35,friendly:false,big:e.type==='boss'||curve});
}
function missiles(dt){
  for(let s of g.shots){
    if(s.life<=0)continue;
    if(s.curve){
      s.age+=dt;
      if(s.age>.86&&!s.returning){
        s.returning=true;
        const angle=Math.atan2(s.owner.y-19-s.y,s.owner.x-s.x);
        s.vx=cos(angle)*238;s.vy=sin(angle)*238;s.life=1.08;
      }
    }
    if(s.fire&&owns('return')&&s.life<.37&&!s.returning){
      s.returning=true;s.hit.clear();s.vx*=-1;
    }
    const nx=s.x+s.vx*dt,ny=s.y+s.vy*dt;
    if(blockedByGate(s.x,s.y,nx,ny)){
      if(s.fire)strikeWall(s.x,s.y,Math.sign(s.vx),9,true);
      s.life=0;burst(s.x,s.y,FIRE,4);continue;
    }
    s.x=nx;s.y=ny;s.life-=dt;
    if(s.friendly){
      for(let e of g.enemies){
        if(!s.hit.has(e)&&abs(e.x-s.x)<16*e.scale&&abs(e.y-18*e.scale-s.y)<(s.fire?42:s.reflected?18:26)&&!blockedByGate(s.x,s.y,e.x,e.y-16)){
          if(s.art){artContact(s,e);continue}
          s.hit.add(e);hit(e,s.power,s.tier,Math.sign(s.vx));
          if(s.reflected){s.life=0;break}
        }
      }
    }else if(canClash()&&s.vx*P.attack.dir<=0&&(s.x-P.x)*P.attack.dir>=-6&&abs(P.x-s.x)<P.attack.range*.85&&abs(P.y-18-s.y)<32&&!blockedByGate(s.x,s.y,P.x,P.y-18)){
      receive(s.dmg,Math.sign(s.vx),null,s);
    }else if(abs(P.x-s.x)<(s.big?16:12)&&abs(P.y-17-s.y)<(s.big?21:18)){
      receive(s.dmg,Math.sign(s.vx),null,s);
      if(!s.reflected){s.life=0;burst(s.x,s.y,FIRE,6)}
    }
    if(s.y>FLOOR||s.y<g.ceiling-80||s.x<0||s.x>g.length)s.life=0;
  }
  g.shots=g.shots.filter(s=>s.life>0);
}
const enemyStats={
  blade:[70,66,10,1],archer:[56,24,9,1],moth:[40,83,8,1],
  guard:[126,42,15,1.32],boss:[1550,90,16,1.93],
  hound:[54,113,9,1],spear:[95,46,13,1.09],mage:[72,0,11,1.09],
  wheel:[86,53,12,1.06],raven:[61,78,10,1],
  duelist:[59,88,10,1],wyrm:[51,67,8,1.04],acolyte:[58,26,7,1.05],colossus:[132,35,13,1.29]
};
function spawnEnemy(type,x,y,platform=null){
  const shield=type==='shield';
  if(shield)type='guard';
  const [base,speed,dmg,scale]=enemyStats[type];
  const hp=round(base*(type==='boss'?1:1+.14*g.stage));
  let e={type,x,y,shield,home:x,base:y,platform,hp,maxHp:hp,speed,dmg:dmg+Math.min(g.stage,3),
    scale,dir:-1,wind:0,cool:rnd(.4,1.1),swing:0,flash:0,stun:0,vx:0,vy:0,travel:0,
    flying:type==='moth'||type==='raven'||type==='wyrm',seed:rnd(1,80),anger:false,turn:0,action:'',awake:false,knock:0};
  g.enemies.push(e);return e;
}
function beginMove(e,action,length){
  e.action=action;e.wind=length;e.charge=length;e.vx=0;e.contact=false;
  e.aim=Math.atan2(P.y-19-(e.y-19*e.scale),P.x-e.x);
  if(action==='brand'){e.markX=P.x;e.markY=P.platform?.y??(P.ground?P.y:Math.min(FLOOR,P.y+46))}
  if(abs(e.x-P.x)<340)cue('danger');
}
function strikeEnemy(e){
  const boss=e.type==='boss';
  switch(e.action){
    default:specialStrike(e);break;
    case 'shot':
      launch(e,e.aim,205+g.stage*11);e.cool=1.94;break;
    case 'sickle':
      launch(e,e.aim,251,0,true);e.cool=2.46;break;
    case 'brand':
      dangerZone(e.markX,29,.38,true,e.markY);e.cool=2.53;break;
    case 'barrage':
      for(let j=-2;j<=2;j++)launch(e,e.aim+j*.21,211);
      e.cool=e.anger?.93:1.26;break;
    case 'dive':
      e.swing=.31;e.vx=cos(e.aim)*367;e.vy=sin(e.aim)*367;e.cool=1.54;break;
    case 'skewer':
      e.swing=.21;e.vx=e.dir*52;e.cool=1.34;break;
    case 'pounce':
      e.swing=.36;e.vx=e.dir*340;e.cool=1.14;break;
    case 'spin':
      e.swing=.79;e.vx=e.dir*264;e.cool=1.57;e.reversed=false;break;
    case 'rush':
      e.vx=e.dir*(boss?442:219);e.swing=boss?.55:.22;e.cool=boss?(e.anger?.84:1.09):1.13;
      burst(e.x,e.y,FIRE,7);break;
    case 'quake':
      e.swing=.25;e.vx=0;e.cool=boss?1.2:1.56;
      circleFX(e.x,e.y,59*e.scale,FIRE,.28);kick(2);cue('smash');
      if(boss)for(let d of [-1,1])launch(e,d===1?0:Math.PI,253,25);
      break;
  }
}
function swingContact(e,dt,dx,dy){
  e.swing=toZero(e.swing,dt);
  const style=e.action,quake=style==='quake'||style==='rupture';
  if(style==='spin'&&!e.reversed&&e.swing<.386){
    e.dir*=-1;e.vx*=-1;e.reversed=true;e.contact=false;
  }
  const reach=({flurry:44,dive:23,spin:22,skewer:106,pounce:26})[style]||(quake?58:40)*e.scale;
  const h=quake?35:style==='skewer'?23:e.flying?25:30*e.scale;
  if(!e.contact&&abs(dx)<reach&&abs(dy)<h&&(quake||dx*e.dir>-20||e.flying)
    &&!blockedByGate(e.x,e.y-15,P.x,P.y-18)){
    e.contact=true;
    receive(e.dmg,e.dir,e);
  }
  if(!e.swing)e.vx=e.vy=0;
}
function bossPhase(e,dt){
  if(e.hp<=e.maxHp*.5&&!e.anger){
    e.anger=true;e.barrier=1.08;e.wind=e.swing=e.vx=0;
    circleFX(e.x,e.y-31,91,FIRE);notify('烬冠古龙  ·  龙怒',1.65);kick(4);
    for(let i=-2;i<=2;i++)dangerZone(P.x+126*i,25,.93,true);
    e.nextBeam=4.7;e.cool=1.51;
  }
  if(e.anger){
    if(e.barrier>0){e.barrier-=dt;return true}
    if((e.nextBeam-=dt)<=0){
      e.nextBeam=4.7;
      for(let i=-1;i<=1;i++)dangerZone(P.x+162*i,25,.94,true);
      cue('danger');
    }
  }
}
function monster(e,dt){
  const type=e.type,boss=type==='boss',fly=e.flying;
  const dx=P.x-e.x,dist=abs(dx),dy=P.y-e.y,oldY=e.y;
  const rangedUnit=type==='mage'||type==='archer'||type==='acolyte';
  const watch=dist<302&&abs(dy)<(fly||rangedUnit?155:109)&&(!rangedUnit||abs(dy)<96||dist<208);
  const clear=watch&&!blockedByGate(e.x,e.y-17,P.x,P.y-17);
  for(let n of ['cool','stun','flash'])e[n]=toZero(e[n],dt);
  if(boss){if(bossPhase(e,dt))return}
  else if(dist>501&&!e.swing&&!e.wind)return;
  if(clear||boss)e.awake=true;
  if(e.stun>0)e.vx=0;
  else if(e.wind>0){
    e.wind=toZero(e.wind,dt);
    if(!e.wind)strikeEnemy(e);
  }else if(e.swing>0)swingContact(e,dt,dx,dy);
  else if(!boss&&(!clear||!e.awake)){
    e.vx=clamp(e.home-e.x,-42,42);
    if(!e.awake)e.vx=sin(g.timeIn*1.35+e.seed)*14;
    if(fly)e.y=mix(e.y,e.base-19+sin(g.timeIn*3+e.seed)*13,.022);
  }else{
    e.dir=Math.sign(dx)||1;
    // Stagger nearby windups and avoid a stack of simultaneous ranged shots.
    const ready=e.cool<=0&&(boss||!g.enemies.some(o=>o!==e&&o.wind>0&&
      o.charge-o.wind<.295&&abs(o.x-P.x)<298&&abs(o.y-P.y)<173));
    e.vx=dist>32?e.dir*e.speed:0;
    if(boss){
      e.vx=dist>74?e.dir*e.speed*(e.anger?1.42:1):0;
      if(ready&&dist<356){
        const move=dist<84&&abs(dy)<48?'quake':e.turn++%2||abs(dy)>56?'barrage':'rush';
        beginMove(e,move,e.anger?.53:.76);
      }
    }else if(newTactics(e,ready,dist,dy,dt)){
      // The special attack sets wind and commits aim here.
    }else if(type==='archer'||type==='mage'){
      e.vx=type==='archer'&&dist<93?-e.dir*e.speed:0;
      if(ready)beginMove(e,type==='mage'?'brand':'shot',type==='mage'?.83:.72);
    }else if(fly){
      const ranged=type==='raven';
      e.vx=dist>(ranged?147:69)?e.speed*e.dir:0;
      e.y+=clamp(P.y-(ranged?57:30)+13*sin(g.timeIn*4+e.seed)-e.y,-87,87)*dt;
      if(ready&&Math.hypot(dx,dy)<(ranged?262:132))beginMove(e,ranged?'sickle':'dive',ranged?.74:.52);
    }else{
      const [range,style,wind]=({blade:[76,'rush',.54],guard:[73,'quake',.76],
        spear:[116,'skewer',.64],hound:[123,'pounce',.48],wheel:[103,'spin',.72]})[type];
      if(ready&&abs(dy)<40&&dist<range)beginMove(e,style,wind);
    }
  }
  if(!fly&&!boss&&!e.wind&&!e.swing){
    for(const o of g.enemies)if(o!==e&&!o.flying&&abs(e.y-o.y)<16&&abs(e.x-o.x)<27){
      e.vx+=Math.sign(e.x-o.x)*49;
    }
  }
  const oldX=e.x;
  e.x+=(e.vx+e.knock)*dt;e.knock*=Math.pow(.003,dt);
  if(fly){
    e.y=clamp(e.y+e.vy*dt,g.ceiling,FLOOR-6);
    // Flying enemies must stop on the face of a slab rather than teleporting to its side.
    for(const b of g.blocks)if(!b.open&&oldX+7>b.x&&oldX-7<b.x+b.w){
      if(oldY<=b.y&&e.y>b.y)e.y=b.y;
      if(oldY>=b.y+b.h+33&&e.y<b.y+b.h+33)e.y=b.y+b.h+33;
    }
  }
  if(e.platform&&!fly)e.x=clamp(e.x,e.platform.x+9,e.platform.x+e.platform.w-9);
  if(boss)e.x=clamp(e.x,24,g.length-24);
  else{
    e.x=clamp(e.x,Math.max(16,e.home-304),Math.min(g.length-16,e.home+304));
    collideGates(e,oldX);
  }
  e.travel+=abs(e.x-oldX);
}
