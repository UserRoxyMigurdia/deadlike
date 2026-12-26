'use strict';
const FLOOR=297,MAX_SPEED=450,STEP=1/120;
const arms=[
  {name:'誓约长剑',style:'三段剑舞',info:'上挑接回斩，第三剑重劈',damage:24,range:55,cd:.32,wind:.084,active:.133},
  {name:'银翼骑枪',style:'穿刺突进',info:'收枪蓄势，枪尖命中更强',damage:34,range:86,cd:.43,wind:.123,active:.143},
  {name:'圣堂战锤',style:'震地反制',info:'挥落可弹反，落地向两侧震击',damage:71,range:68,cd:.81,wind:.385,active:.165},
  {name:'龙骸巨剑',style:'蓄势弹反',info:'举剑停顿，金光出手可弹反',damage:102,range:91,cd:1.04,wind:.56,active:.20}
];
const SHIELD=4,HOOK=5,CANNON=6,MOON=7,STAFF=8,LAUNCH_SPEED=840;
const gear=[...arms,
  {name:'龙鳞圆盾',style:'正面弹反',info:'迎击时反弹飞弹，完美弹反可刷新翻滚'},
  {name:'猎龙钩锁',style:'蓄力牵引',info:'沿准星方向射出，钩中第一处地形后再按牵引'},
  {name:'动量重铳',style:'反冲重弹',info:'贯穿射击，后坐力将自己向后上方抛起',damage:61,range:56,cd:.81,wind:.17,active:.146},
  {name:'回旋月刃',style:'折返投掷',info:'掷出弯月，飞出和收回各能命中一次',damage:23,range:44,cd:.58,wind:.125,active:.187},
  {name:'星火权杖',style:'引星咏唱',info:'引导一颗星火追向身前的敌人',damage:37,range:51,cd:.53,wind:.21,active:.14}
];
let offhandIndex=SHIELD,titleBackup=null;
const mods=[
  ['猎风长靴','奔跑速度上限 +20%','run',AQUA],
  ['双翼圣徽','冲刺次数上限 +1','dash',GOLD],
  ['风刃回响','每次攻击发出一道穿透波','wave','#8cc0ff'],
  ['鲜血圣杯','每次击杀回复 3 点生命','heal','#ff887a'],
  ['赤龙契约','派生招式威力提高 25%','crit',FIRE],
  ['龙息祷文','龙息冷却缩短 25%','cool',AQUA],
  ['淬火刃口','提高所有武器的威力','power',GOLD],
  ['迅捷腕甲','攻击间隔缩短 15%','haste','#cb99ff'],
  ['不灭圣心','生命上限 +20，回复 30','heart','#ff766c'],
  ['风神羽翼','助推效果持续时间翻倍','boost',AQUA],
  ['时砂吊坠','换手接招窗口延长至 2 秒','memory','#ae92ff'],
  ['共鸣刻印','每次派生缩短武器技能冷却','resonance',GOLD],
  ['折返刀锋','冲刺时自动攻击沿途敌人','dashHit',GOLD]
];
let mode='title',weaponIndex=0,record=readSetting('best4',{}),g=null,P=null;
const held=new Set(),pending=new Set();
const down=(...codes)=>codes.some(c=>held.has(c));
const tap=(...codes)=>codes.some(c=>pending.has(c));
function clearInput(){held.clear();pending.clear()}
const timeLabel=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const active=()=>mode==='play';
const has=id=>g.mods.includes(id);
const toZero=(n,rate)=>Math.max(0,n-rate);
function switchMode(next,index=0){
  if(next==='map')g.showOther=false;
  mode=next;menuIndex=index;clearInput();pointer.x=pointer.y=-1;buttons=[];
}
function openWeapons(){switchMode('armory',weaponIndex);cue('select')}
let guideFrom='title';
function openGuide(){guideFrom=mode;switchMode('guide');cue('select')}
function showTitle(){switchMode('title');g=null;P=null;cue('select')}
function pause(){if(active()){switchMode('pause');cue('select')}}
function resume(){switchMode('play');cue('select')}
function startRun(){
  g={stage:0,mods:[],cards:[],kills:0,time:0,parries:0,perfect:0,evades:0,linksMade:0,combo:0,comboTime:0,bestChain:0};
  P={weapon:weaponIndex,offhand:offhandIndex,backup:titleBackup,hp:90,maxHp:90,step:0,maxDashes:1};
  newArea();
}
function newArea(){
  switchMode('play');
  Object.assign(g,{cam:0,camY:0,echoes:[],bolts:[],rings:[],arts:[],enemies:[],shots:[],effects:[],labels:[],ghosts:[],plats:[],devices:[],timeIn:0,
    hazards:[],eruption:2.1,started:false,idleTime:0,slow:0,
    stop:0,shake:0,flash:0,damageFlash:0,clear:-1,combo:0,comboTime:0,hint:'',hintTime:0,seed:round(rnd(1,99999)),sweep:0});
  Object.assign(P,{x:88,y:FLOOR,face:1,vx:0,vy:0,ground:true,platform:null,airJump:true,artCD:0,climb:null,cast:null,wheel:0,wheelRight:0,hook:null,flight:0,flightAge:0,grip:null,wallLock:0,fury:0,streak:0,attackKind:0,coyote:.09,drop:0,jumpBuffer:0,
    dash:0,dashes:P.maxDashes,recharge:0,dashLock:0,buff:0,over:0,cool:0,inv:0,stun:0,damageDelay:0,hpGhost:P.hp,
    attack:null,lastKind:null,relax:0,interval:0,combo:0,chain:0,link:null,techTimer:0,techName:'',recoil:0,toward:null,shove:0,shoveTime:0,wall:0,plunge:false,attackBuffer:0,
    guard:0,guardCD:0,roll:0,rollCD:0,rollSaved:false,riposte:0,riposteRoll:0,guardFlash:0});
  createMap();g.lastCount=g.total;
  buildLandscape(false,g.stage);buildTerrain();cue('dash');
}
function dangerZone(x,width,delay,beam=false,y=FLOOR){
  g.hazards.push({x,y,width,beam,delay,duration:delay,active:.32,spent:false});
}
function hazards(dt){
  if((g.eruption-=dt)<=0){
    g.eruption=g.stage===2?3.5:4.8;
    for(let a of g.traps)if(abs(a.x-P.x)<370)dangerZone(a.x,24,1+a.phase*.38);
  }
  for(let h of g.hazards){
    if(h.delay>0){
      h.delay=toZero(h.delay,dt);
      if(!h.delay){
        burst(h.x,h.y,FIRE,21,1.34);
        if(abs(h.x-P.x)<300){kick(2.4);cue('smash')}
      }
    }else{
      h.active-=dt;
      if(!h.spent&&abs(P.x-h.x)<h.width+5&&P.y>=h.y-(h.beam?g.rise+200:63)&&P.y<=h.y+25){
        h.spent=true;receive(h.beam?18:11,Math.sign(P.x-h.x)||1,null,null,true);
      }
    }
  }
  g.hazards=g.hazards.filter(h=>h.active>0);
}
function winArea(){
  if(g.stage===4){endRun(true);return}
  const pool=mods.filter(m=>!has(m[2]));g.choices=[];
  while(g.choices.length<3)g.choices.push(pool.splice(Math.floor(rnd(0,pool.length)),1)[0]);
  switchMode('reward',1);cue('win');
}
function choose(i){
  let id=g.choices[i][2];g.mods.push(id);
  if(id==='dash')P.maxDashes++;
  if(id==='heart'){P.maxHp+=20;P.hp+=30}
  P.hp=Math.min(P.maxHp,P.hp+14);g.stage++;newArea();
}
function endRun(win){
  switchMode(win?'victory':'lost');
  let better=win?(!record.win||record.time>g.time):!record.win&&(g.stage+1>(record.stage||0)||g.stage+1===record.stage&&g.kills>(record.kills||0));
  if(better){record={win,time:g.time,stage:g.stage+1,kills:g.kills};writeSetting('best4',record)}
  g.record=better;cue(win?'win':'dead');
}
function notify(s,ttl=1.3){g.hint=s;g.hintTime=ttl}
function label(x,y,s,c,size=10){
  g.labels.push({x:x+rnd(-6,6),y:y+rnd(-3,3),s,c,size,life:.68});
}
function puff(x,y,vx,vy,color,size=2,life=.29,gravity=250){
  g.effects.push({type:'dust',x,y,vx,vy,color,size,life,duration:life,gravity});
}
function burst(x,y,col,n=12,force=1){
  for(let i=0;i<n;i++){
    const a=rnd(0,TAU),v=rnd(32,179)*force;
    puff(x,y,v*cos(a),v*sin(a)-28,i%4===0?BONE:col,rnd(1,3.5),rnd(.12,.42));
  }
}
function circleFX(x,y,r,color,life=.31){
  g.effects.push({type:'ring',x,y,r,color,life,duration:life});
}
function kick(strength,stop=0){
  g.shake=Math.max(g.shake,strength);g.stop=Math.max(g.stop,stop);
}
function repair(n){
  const a=Math.min(n,P.maxHp-P.hp);
  if(a>0){P.hp+=a;burst(P.x,P.y-24,'#74ffc7',6,.53)}
}
function multiplier(){return has('power')?1.15:1}
function tier(){return P.techTimer>0?3:P.riposte?2:P.link?1:0}
const tierColor=[ICE,AQUA,GOLD,'#ff633b'];
function doDash(){
  if(P.dashes<=0||P.dashLock>0||P.plunge)return;
  P.recoil=0;P.dashes--;P.dash=.157;P.dashLock=.39;
  P.vx=P.face*clamp(abs(P.vx)+152,298,MAX_SPEED);P.vy=0;P.dashList=new Set();
  P.buff=Math.max(P.buff,.18);circleFX(P.x,P.y-17,29,AQUA,.21);
  burst(P.x,P.y-14,AQUA,12);cue('dash');kick(1.7);
}
function useSkill(){
  if(P.cool>0||P.plunge)return;
  P.flight=0;
  P.over=1.35;P.cool=has('cool')?9:12;
  P.vx=P.face*MAX_SPEED;g.flash=.2;cue('ult');kick(3.4,.055);
  circleFX(P.x,P.y-18,104,GOLD,.52);burst(P.x,P.y-14,GOLD,32,1.8);
  P.artCD=toZero(P.artCD,1.2);notify('龙息  ·  技能回转',1);
}
function devices(dt){
  for(let d of g.devices){
    d.cd=toZero(d.cd,dt);if(d.cd>0)continue;
    let dx=abs(P.x-d.x),dy=d.y-P.y;
    let ring=d.type==='ring';
    if(ring?dx<20&&abs(dy+19)<24:dx<(d.type==='rail'?30:13)&&abs(dy)<4&&P.ground){
      d.cd=ring?4.3:3.4;
      let spring=d.type==='spring';
      P.buff=Math.max(P.buff,(has('boost')?2:1)*(spring?.39:.64));
      if(spring){
        P.vy=-499;P.ground=false;P.dash=0;P.airJump=true;
        P.vx=P.face*Math.max(218,abs(P.vx)*.84);
      }else{
        P.vx=P.face*clamp(abs(P.vx)+154,288,MAX_SPEED);
        if(ring){P.vy=-65;P.airJump=true}
      }
      const c=spring?GOLD:AQUA;
      circleFX(d.x,d.y,43,c);burst(d.x,d.y,c,22);cue('pad');kick(2);
    }
  }
}
function jump(){
  if(P.ground||P.coyote>0||P.airJump){
    const air=!(P.ground||P.coyote>0);
    if(air)P.airJump=false;
    P.recoil=P.flight=P.dash=0;P.vy=air?-422:-458;
    P.jumpBuffer=0;P.ground=false;P.coyote=0;P.platform=null;
    if(air)circleFX(P.x,P.y,21,ICE,.2);
    burst(P.x,P.y,air?AQUA:'#a78ca5',7,.57);cue('jump');
  }
}
function movePlayer(dt){
  let p=P;
  for(let a of ['relax','techTimer','recoil','shoveTime','fury','wallLock','flight','drop','dash','dashLock','over','cool','inv','buff','chain','stun','wall','jumpBuffer','attackBuffer','damageDelay','guard','guardCD','roll','rollCD','riposte','riposteRoll','guardFlash'])p[a]=toZero(p[a],dt);
  if(p.link&&(p.link.time-=dt)<=0)p.link=null;
  if(p.hook?.state==='flying')flyHook(dt);
  p.interval=toZero(p.interval,dt);p.artCD=toZero(p.artCD,dt);
  if(!p.damageDelay)p.hpGhost=Math.max(p.hp,p.hpGhost-dt*52);
  if(!p.ground)p.coyote=toZero(p.coyote,dt);
  if(p.dashes<p.maxDashes){
    p.recharge+=dt;
    if(p.recharge>=1.72){p.dashes++;p.recharge=0}
  }else p.recharge=0;
  let dir=+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft');
  let low=down('KeyS','ArrowDown');
  if(!p.fury)p.streak=0;
  if(p.hook&&p.hook.state==='latched')moveAnchor(p.hook);
  if(g.ladders.length&&!p.recoil&&climbStep(dt)){p.grip=null;p.flight=0;return}
  if(scaleWall(dt,dir))return;
  if(p.wall>0&&dir===-p.face)dir=p.face;
  if(!p.stun&&!p.plunge&&!p.roll&&!p.guard){
    if(dir&&!p.dash&&!p.flight&&!p.recoil&&(!p.attack||swingPhase(p.attack)<0||swingPhase(p.attack)>1||(handGear(0)===SHIELD&&tap('KeyJ','Mouse0')||handGear(1)===SHIELD&&tap('KeyU','Mouse2'))&&!p.guardCD))p.face=dir;
    if(tap('ShiftLeft','ShiftRight','KeyI')&&p.ground)rollStart();
    else useHands(dt,low);
  }
  if(p.roll){
    p.vx=p.face*(p.roll>.1?304:227);p.dash=0;
  }else if(p.guard){
    if(!p.flight)p.vx=Math.sign(p.vx)*toZero(abs(p.vx),dt*1350);
  }else if(!p.stun&&!p.plunge){
    if(tap('Space','KeyW','ArrowUp')){
      if(low&&p.platform&&!p.platform.solid){p.drop=.18;p.platform=null;p.ground=false;p.coyote=0;p.vy=89}
      else p.jumpBuffer=.16;
    }
    if(p.jumpBuffer>0)jump();
    if(tap('KeyK','KeyC','Mouse3')&&!p.flight)doDash();
    if(tap('KeyL','KeyE'))useSkill();
    if(tap('KeyQ','Mouse1'))castArt();
    if(p.recoil){
      p.vx*=Math.exp(-2.85*dt);
      if(dir&&p.recoil<.114)p.vx+=dir*1450*dt;
    }else if(p.flight){
      p.flightAge+=dt;
      // Conserve launch momentum. The player can brake after the initial impulse.
      p.vx*=Math.exp(-(dir*p.vx<0&&p.flightAge>.12?6.1:.42)*dt);
    }else if(!p.dash&&!p.plunge){
      let speed=abs(p.vx);
      if(dir){
        if(p.vx*dir<0)speed=speed>235?speed*.59:0;
        const limit=p.over?MAX_SPEED:(has('run')?213:178)+p.streak*48;
        if(speed<=limit)speed=Math.min(limit,speed+dt*(p.over?1600:935));
        else speed=Math.max(limit,speed-dt*(p.buff?122:476));
        p.vx=dir*speed;
      }else{
        const friction=p.ground?1380:500;
        p.vx=Math.sign(p.vx)*toZero(speed,dt*friction);
      }
    }
  }
  const prev=p.y,oldX=p.x;
  p.x+=(p.vx+(p.shoveTime&&!p.flight&&!p.recoil&&!p.roll?p.shove:0))*dt;
  collideGates(p,oldX);
  if(p.x<15||p.x>g.length-15){
    const side=p.x<15?1:-1;p.x=clamp(p.x,15,g.length-15);
    if(abs(p.vx)>250&&!p.roll&&!p.recoil){
      p.face=side;p.vx=side*abs(p.vx)*.71;p.wall=.19;
      burst(p.x,p.y-17,AQUA);cue('dash');
    }else p.vx=0;
  }
  p.step+=abs(p.vx)*dt*.082;
  if(!p.dash)p.vy=Math.min(665,p.vy+dt*(p.flight?268:1150));
  p.y+=p.vy*dt;
  const wasGround=p.ground,riding=p.platform;p.ground=false;p.platform=null;
  let surface=FLOOR;
  if(!p.drop&&p.vy>=0)for(let a of g.plats){
    if(p.x>=a.x-4&&p.x<=a.x+a.w+4&&prev<=a.y+.1&&p.y>=a.y&&(a.y<surface||a===riding&&a.y===surface)){
      surface=a.y;p.platform=a;
    }
  }
  surface=vaultMotion(p,prev,oldX,wasGround,riding,surface);
  if(p.y<g.ceiling){p.y=g.ceiling;p.vy=Math.max(0,p.vy)}
  if(p.y>=surface&&p.vy>=0){
    if(p.plunge)slam();
    if(!wasGround&&p.vy>240)burst(p.x,surface,'#e3b189',7,.5);
    p.y=surface;p.vy=0;p.ground=true;p.airJump=true;p.coyote=.11;
  }
  if(p.flight&&(!p.vx&&abs(p.launchX)>24||p.ground&&abs(p.vx)<80||p.y<=g.ceiling||!p.vy&&!p.ground))p.flight=0;
  if(!p.roll&&!p.guard&&!p.flight)devices(dt);
  if(p.dash&&has('dashHit')){
    for(let e of g.enemies)if(!p.dashList.has(e)&&abs(p.x-e.x)<27&&abs(p.y-e.y)<37){
      p.dashList.add(e);hit(e,round(9*multiplier()),tier(),p.face);
    }
  }
  if(p.dash||p.flight||p.recoil||p.fury&&abs(p.vx)>88||p.roll||abs(p.vx)>245||p.over){
    if(g.timeIn>=g.sweep){
      g.sweep=g.timeIn+(p.flight?.016:.031);
      g.ghosts.push({x:p.x,y:p.y,face:p.face,step:p.step,vx:p.vx,ground:p.ground,dash:p.dash,roll:p.roll,weapon:p.attack?.kind??p.weapon,flight:p.flight,life:.175});
      puff(p.x,p.y-rnd(0,29),-p.vx*.21,rnd(-28,8),tierColor[tier()],2,.22,0);
    }
  }
}



// Each move has a single timeline shared by the body pose, blade arc, hit and deflect windows.
function attack(kind=P.weapon){
  if(!canStrike(kind))return;
  P.attackBuffer=P.relax=0;
  const a=gear[kind],counter=P.riposte>0;
  const tech=spend(kind);
  P.riposte=0;
  if(P.lastKind!==kind)P.chain=0;
  P.lastKind=kind;P.combo=P.chain>0?(P.combo+1)%3:0;P.chain=isHeavy(kind)?1.34:.86;
  const finisher=kind===0&&P.combo===2;
  const rate=(tech?.78:1)*(has('haste')?.85:1);
  const wind=a.wind*rate*(counter?.69:finisher?1.28:1),active=a.active*(finisher?1.27:1);
  const duration=Math.max(wind+active+.092,(a.cd+(finisher?.11:0))*rate);
  const k=tech?3:counter||finisher||isHeavy(kind)||kind===CANNON?2:1;
  P.interval=duration;
  const previous=P.attack;
  if(previous&&previous.kind!==kind&&previous.kind<SHIELD&&previous.impact){
    g.effects.push({type:'afterblade',x:P.x,y:P.y,dir:previous.dir,act:previous,life:.115,duration:.115});
  }
  P.attack={kind,tech,tier:k,
    carry:!previous&&kind<SHIELD&&P.ground&&abs(P.vx)>20?2.88:0,combo:P.combo,life:duration,duration,wind,active,elapsed:0,
    range:round(a.range*(finisher?1.18:1)),dir:P.face,
    power:a.damage*multiplier()*(counter?1.36:1)*(finisher?1.48:1)*(tech&&has('crit')?1.25:1),
    hit:new Set(),last:P.x,impact:false,parried:false,
    entry:previous?{kind:previous.kind,combo:previous.combo,wind:previous.wind,active:previous.active,
      duration:previous.duration,tech:previous.tech,elapsed:previous.elapsed,range:previous.range}:null};
  if(tech===56&&P.hook?.state==='latched')P.attack.tether=P.hook;
  else if(tech&&P.hook?.state==='latched'&&pairKey(HOOK,kind)===tech){
    pullHook(true);P.attack.dir=P.face;
  }
  if(kind===1&&P.flight&&!P.attack.lance)makeLance(P.attack);
  if(isHeavy(kind)||kind===STAFF)cue('wind');
}
const swingPhase=a=>(a.elapsed-a.wind)/a.active;
function canClash(a=P.attack){
  return a&&isHeavy(a.kind)&&!a.parried&&swingPhase(a)>=0&&swingPhase(a)<=.84;
}
function updateAttacks(dt){
  const kind=heldBlade();
  const cancel=P.attack&&P.attack.impact&&swingPhase(P.attack)>=.64&&canFollow(kind)&&P.attackBuffer>0;
  if(kind>=0&&!P.hook?.queued&&!P.climb&&!P.grip&&!P.stun&&!P.plunge&&!P.guard&&!P.roll&&(P.interval<=0||cancel))attack(kind);
  const a=P.attack;if(!a)return;
  a.life-=dt;a.elapsed+=dt;
  const f=swingPhase(a),hammer=a.kind===2,gun=a.kind===1,heavy=isHeavy(a.kind);
  if(f<0){
    a.dir=P.face;a.last=P.x;
    if(heavy&&a.wind-a.elapsed<.13&&!a.told){a.told=true;cue('raise')}
    return;
  }
  if(!a.started){
    // Footwork is tied to the strike, not to running velocity.
    if(P.ground&&a.kind<SHIELD&&!P.grip&&down(a.dir<0?'KeyA':'KeyD')){
      P.shove=a.dir*[59,152,47,95][a.kind];P.shoveTime=a.active*.62;
    }
    a.started=true;cue(a.lance?'pierce':heavy?'swing':'attack',a.tier);
  }
  if(a.kind>=CANNON){
    if(!a.impact&&f>=.12){
      a.impact=true;
      if(a.tether){
        if(a.tether===P.hook)pullHook(true);
        else a.tech=0;
      }
      fireWeapon(a);onSwing(a);
      if(has('wave'))bolt('blade',P.x,P.y-19,a.dir,a.power*.27);
    }
    if(a.life<=0)P.attack=null;
    return;
  }
  if(a.lance){
    if(!a.impact){a.impact=true;onSwing(a)}
    if(f<=1)lanceContact(a);
    if(a.life<=0)P.attack=null;
    return;
  }
  if(canClash(a)){
    for(let e of g.enemies){
      if(e.hp<=0||!e.swing||e.contact||abs(e.y-P.y)>37||abs(e.x-P.x)>a.range+18||(e.x-P.x)*a.dir< -15||
        blockedByGate(P.x,P.y-19,e.x,e.y-16))continue;
      e.contact=true;receive(e.dmg,e.dir,e);break;
    }
  }
  const contact=hammer?.65:heavy?.51:gun?.16:a.tech?.27:a.combo===0?.13:.37;
  if(f>=contact&&f<=1){
    if(!a.impact){
      a.impact=true;onSwing(a);
      if(P.ground&&(heavy||a.combo===2||a.tech)){
        for(let j=0;j<7;j++)puff(P.x-9*a.dir,P.y-1,-rnd(26,97)*a.dir,rnd(-54,-14),j%3?brassDust:GOLD,2,.21,260);
      }
      strikeWall(P.x,P.y-17,a.dir,a.range,heavy||a.tier>=2);
      if(hammer){circleFX(P.x+17*a.dir,P.y-6,a.range,GOLD,.26);kick(3.4,.033);burst(P.x+a.dir*31,P.y-2,GOLD,14);cue('smash')}
      if(has('wave'))g.shots.push({friendly:true,x:P.x,y:P.y-19,vx:a.dir*658,vy:0,life:.52,power:round(a.power*.27),tier:a.tier,hit:new Set()});
    }
    for(let e of g.enemies){
      if(e.hp<=0||a.hit.has(e)||blockedByGate(P.x,P.y-18,e.x,e.y-17*e.scale))continue;
      const dx=(e.x-P.x)*a.dir,dy=abs(e.y-17*e.scale-(P.y-19));
      const behind=hammer?a.range*.86:a.tier>=2?23:12;
      const reach=a.range*(gun?clamp(.46+f*1.6):1);
      if((e.x-a.last)*a.dir< -behind-9*e.scale&&dx< -behind-9*e.scale)continue;
      if(Math.min(dx,(e.x-a.last)*a.dir)>reach+10*e.scale)continue;
      if(dy>(gun?15+5*a.tier:heavy?36+5*a.tier:24+7*a.tier)+13*e.scale)continue;
      a.hit.add(e);
      hit(e,round(a.power*((gun&&dx>a.range*.64)?1.35:1)),a.tier,a.dir);
      if(heavy)kick(hammer?4.8:4.1,.066);
    }
    a.last=P.x;
  }
  if(a.life<=0){
    if(a.kind===0&&!a.combo&&!a.tech)P.relax=.17;
    P.attack=null;
  }
}
function slam(){
  P.plunge=false;
  const radius=83;
  circleFX(P.x,P.y-3,radius,GOLD,.35);burst(P.x,P.y,GOLD,24,1.8);kick(5,.065);cue('smash');
  for(let e of g.enemies)if(abs(e.x-P.x)<radius&&abs(e.y-P.y)<48&&!blockedByGate(P.x,P.y-18,e.x,e.y-15))hit(e,round(28*multiplier()),2,Math.sign(e.x-P.x)||1);
}
function hit(e,dmg,k,dir){
  if(e.hp<=0||e.barrier>0)return;
  const y=e.y-19*e.scale;
  if(e.shield){
    if(k>=2){
      e.shield=false;label(e.x,y-30,'破甲',AQUA,11);burst(e.x,y,AQUA,26,1.65);circleFX(e.x,y,47,AQUA);
    }else dmg=Math.max(1,round(dmg*.25));
  }
  if(e.type==='boss'&&!e.anger)dmg=Math.min(dmg,e.hp-e.maxHp*.5);
  e.hp-=dmg;e.flash=.117;e.awake=true;
  if(e.type!=='boss'){
    e.knock=dir*(e.type==='guard'?48:96+k*36);
    if(!e.shield&&!e.wind&&!e.swing){
      e.stun=.07+.017*k;e.wind=0;e.swing=0;e.cool=Math.max(.18,e.cool);
    }
  }
  g.combo++;g.comboTime=1.49;g.bestChain=Math.max(g.bestChain,g.combo);
  burst(e.x,y,k>=2?GOLD:AQUA,10+6*k,1+k*.32);
  g.effects.push({type:'cut',x:e.x,y,dir,color:tierColor[k],size:19+10*k,life:.17,duration:.17});
  kick(1.4+k*1.28,.028+.012*k);
  if(k>1)g.flash=Math.max(g.flash,k===3?.108:.059);
  cue(k===3?'smash':'hit',k);
  if(e.hp<=0){
    g.kills++;shatter(e,k,dir);
    if(e.type!=='boss'&&(e.keeper||g.kills%3===0)){
      let y=e.y;
      if(e.flying){
        y=FLOOR;
        for(const p of [...g.plats,...g.blocks])if(!p.open&&p.style!=='lift'&&p.x<=e.x&&e.x<=p.x+p.w&&p.y>=e.y)y=Math.min(y,p.y);
      }
      supply('heal',e.x,y,e.keeper?16:12);
    }
    if(has('heal'))repair(3);
    circleFX(e.x,y,29+k*5,FIRE,.22);
    P.recharge+=.13;
  }
}
function hurt(damage,dir){
  if(P.inv>0||P.hp<=0||g.clear>=0)return;
  P.hpGhost=Math.max(P.hp,P.hpGhost);P.hp=Math.max(0,P.hp-damage);P.damageDelay=.33;
  P.inv=.76;P.stun=.154;P.guard=0;P.roll=0;P.vx=dir*147;P.vy=-152;P.dash=0;P.plunge=false;
  resetTraversal();P.attack=null;P.buff=0;P.shoveTime=0;P.link=null;P.attackBuffer=0;
  g.damageFlash=.37;g.comboTime=0;kick(5,.06);
  burst(P.x,P.y-18,'#f93b54',20);cue('hurt');
}
function update(dt){
  equipInput();
  if(!g.started){
    if(!['KeyA','KeyD','KeyW','KeyJ','KeyK','KeyL','KeyU','KeyI','KeyQ','KeyR','KeyE','Mouse0','Mouse2','Mouse1','Mouse3','KeyC','Space','ShiftLeft','ShiftRight','ArrowLeft','ArrowRight','ArrowUp'].some(c=>pending.has(c)||held.has(c))){
      g.idleTime+=dt;return;
    }
    g.started=true;
  }
  if(g.stop>0){g.stop=toZero(g.stop,dt);return}
  if(g.slow>0){g.slow=toZero(g.slow,dt);dt*=.43}
  if(g.clear>=0)dt*=.65;
  g.timeIn+=dt;g.time+=dt;
  for(let key of ['comboTime','damageFlash','flash','hintTime'])g[key]=toZero(g[key],dt);
  g.shake=toZero(g.shake,dt*28);
  if(g.comboTime<=0)g.combo=0;
  if(interact()){pending.clear();return}
  moveLifts(dt);movePlayer(dt);updateAttacks(dt);updateArts(dt);tickLinks(dt);pending.clear();
  for(const e of g.enemies)if(e.hp>0)monster(e,dt);
  if(g.clear<0){hazards(dt);dungeonStep()}
  missiles(dt);
  g.enemies=g.enemies.filter(e=>e.hp>0);
  for(let a of ['ghosts','effects','labels']){
    for(let o of g[a]){
      o.life-=dt;
      if(o.type==='shard')stepShard(o,dt);
      if(o.type==='dust'){o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=o.gravity*dt}
      if(a==='labels')o.y-=dt*(16+o.life*49);
    }
    g[a]=g[a].filter(o=>o.life>0);
  }
  updateView(dt);
  if(P.hp<=0){endRun(false);return}
  objectives(dt);

}
