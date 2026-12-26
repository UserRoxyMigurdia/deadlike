'use strict';
const skillBook=[
  {name:'星环剑舞',color:AQUA,info:'环绕自身连续斩击两次'},
  {name:'银翼突袭',color:'#bb9bff',info:'向前冲锋，贯穿沿途敌人'},
  {name:'圣雷裁决',color:GOLD,info:'在目标处降下三道落雷'},
  {name:'龙焰裂空',color:'#ff8457',info:'挥出穿透敌阵的龙焰剑气'},
  null,null,
  {name:'破城齐射',color:'#ffaf56',info:'扇形轰出五发重弹'},
  {name:'环月护阵',color:'#b1aeff',info:'召唤绕身月刃，拦截来袭飞弹'},
  {name:'星落',color:'#82f7c8',info:'在目标周围落下连续星火'}
];
// Each card is a run-long modifier. Weapon-specific effects survive weapon swaps.
const runes=[
  ['环刃扩张',0,'orbit','剑舞半径增大一半'],
  ['第三乐章',0,'triple','剑舞追加第三次斩击'],
  ['星芒飞散',0,'scatter','剑舞向两侧射出剑气'],
  ['血月',0,'moon','剑舞每轮命中回复生命'],
  ['驰风',1,'rush','突袭距离延长一半'],
  ['破城枪',1,'pierce','突袭必定破甲，威力提高'],
  ['长枪余影',1,'lance','冲锋结束时再射出光枪'],
  ['踏云',1,'wing','突袭命中后补充一次冲刺'],
  ['连锁雷击',2,'extra','落雷从三道增加到五道'],
  ['雷鸣回声',2,'echo','延迟引爆第二轮落雷'],
  ['震慑',2,'shock','落雷打断并眩晕普通敌人'],
  ['熔金',2,'forge','落雷破甲，爆炸范围扩大'],
  ['逆鳞',3,'return','剑气折返，可再次命中'],
  ['双生龙炎',3,'twin','同时向身后斩出剑气'],
  ['灼心',3,'ember','剑气命中后追加火焰爆炸'],
  ['飞龙振翼',3,'fly','剑气飞得更远、更快'],
  ['连珠炮',6,'salvo','齐射额外发射两枚重弹'],
  ['龙膛',6,'muzzle','齐射时震退近处敌人'],
  ['逐月',7,'lunar','月刃护阵延长一秒'],
  ['辉轮',7,'mirror','扩大月刃护阵半径'],
  ['彗尾',8,'comet','星落额外轰击两次'],
  ['星牢',8,'prison','星落使普通敌人眩晕'],
  ['祈愿',4,'pray','武器技能冷却缩短一秒'],
  ['星辉护佑',4,'ward','施放技能时短暂无敌'],
  ['嗜血誓言',4,'vamp','武器技能命中回复生命'],
  ['疾风印记',4,'wind','技能发动时获得加速'],
  ['神赐',4,'gift','武器技能威力提高两成'],
  ['战意',4,'fever','完美弹反减少技能冷却']
];
const owns=id=>g.cards.includes(id);
const skillDelay=()=>owns('pray')?3.8:4.8;
function offerCards(o){
  const pool=runes.filter(m=>!owns(m[2]));
  if(!pool.length)return;
  const pickFrom=list=>{
    const item=list[Math.floor(rnd(0,list.length))];
    pool.splice(pool.indexOf(item),1);return item;
  };
  const same=pool.filter(m=>m[1]===skillKind());
  const common=pool.filter(m=>m[1]===4);
  const offers=[];
  if(same.length)offers.push(pickFrom(same));
  if(common.length)offers.push(pickFrom(common));
  while(offers.length<3&&pool.length)offers.push(pickFrom(pool));
  g.offers=offers;g.pedestal=o;switchMode('draft');cue('select');
}
function takeCard(i){
  const card=g.offers[i];
  if(!card)return;
  g.cards.push(card[2]);g.pedestal.taken=true;
  resume();P.inv=Math.max(.35,P.inv);cue('win');
  notify('获得技能卡  ·  '+card[0],1.8);
}
// Q follows the first attacking hand, or the oath blade's orbit with two utility items.
function skillKind(p=P){return canStrike(p.weapon)?p.weapon:canStrike(p.offhand)?p.offhand:0}
function handName(p=P){return '左  '+gear[p.weapon].name+'       右  '+gear[p.offhand].name}
function setHands(left,right){
  if(left===right||!gear[left]||!gear[right])return;
  if(!P){
    weaponIndex=left;offhandIndex=right;
    writeSetting('weapon',left);writeSetting('offhand',right);cue('select');return;
  }
  if(left===P.weapon&&right===P.offhand)return;
  if(P.hook&&[left,right][P.hook.slot]!==HOOK)P.hook=null;
  P.weapon=left;P.offhand=right;P.link=null;P.techTimer=0;
  if(P.hook){P.hook.opener=null;if(P.hook.state==='latched')prime(HOOK)}
  P.cast=null;P.lastKind=null;P.relax=0;P.combo=0;P.chain=0;P.attack=null;P.attackBuffer=0;
  if(left!==SHIELD&&right!==SHIELD)P.guard=0;
  notify(handName(),1.15);cue('select');
}
function equipWeapon(i,slot=0){
  let left=P?P.weapon:weaponIndex,right=P?P.offhand:offhandIndex;
  if(!gear[i]||i===(slot?right:left))return;
  if(i===(slot?left:right))setHands(right,left);
  else if(slot)setHands(left,i);
  else setHands(i,right);
}
function preset(right=1){
  const pair=P?[P.weapon,P.offhand]:[weaponIndex,offhandIndex];
  if(pair[0]===HOOK&&pair[1]===right){
    setHands(...((P?P.backup:titleBackup)||[0,SHIELD]));
  }else{
    if(P)P.backup=pair;else titleBackup=pair;
    setHands(HOOK,right);
  }
}
function equipInput(){
  for(const key of pending)if(/^(Digit|Numpad|AltSlot)[1-9]$/.test(key)){
    equipWeapon(+key.slice(-1)-1,key.startsWith('AltSlot')?1:0);pending.delete(key);
  }
  if(tap('KeyG')){preset();pending.delete('KeyG')}
  if(tap('KeyT')){preset(CANNON);pending.delete('KeyT')}
  if(tap('KeyX')){setHands(P.offhand,P.weapon);pending.delete('KeyX')}
  for(const slot of [0,1]){
    const key=slot?'wheelRight':'wheel',delta=P[key];
    if(delta){equipWeapon(((slot?P.offhand:P.weapon)+delta%9+9)%9,slot);P[key]=0}
  }
}
function castArt(){
  if(P.artCD>0||P.plunge||g.clear>=0)return;
  const k=skillKind();
  const dir=P.face;
  const power=multiplier()*(owns('gift')?1.2:1);
  const art={kind:k,dir,x:P.x,y:P.y-18,t:0,next:0,count:0,hit:new Set(),tier:1,power,healed:false};
  if(k===2){
    const near=g.enemies.filter(e=>abs(e.y-P.y)<55&&(e.x-P.x)*dir>=0&&abs(e.x-P.x)<204)
      .sort((a,b)=>abs(a.x-P.x)-abs(b.x-P.x))[0];
    art.x=clamp(near?.x??P.x+dir*93,P.x-204,P.x+204);
    art.y=P.y-17;
    while(abs(art.x-P.x)>3&&blockedByGate(P.x,P.y-17,art.x,art.y))art.x-=Math.sign(art.x-P.x)*4;
    art.next=.22;
  }
  P.artCD=skillDelay();P.attackBuffer=0;P.attack=null;
  P.interval=Math.max(P.interval,.23);
  if(owns('ward'))P.inv=Math.max(P.inv,.32);
  if(owns('wind')){P.buff=.62;P.vx=dir*Math.max(abs(P.vx),298)}
  if(k===1){
    P.dash=owns('rush')?.435:.29;P.dashLock=.5;P.dashList=new Set();
    if(!P.flight){P.vx=dir*MAX_SPEED;P.vy=0}P.buff=.28;
  }
  if(k===3)art.next=.17;
  P.relax=0;P.cast={kind:k,dir,start:g.timeIn};
  if(k>=CANNON)newArt(art);else g.arts.push(art);
  if(k===P.weapon||k===P.offhand)prime(k);
  cue(k===1?'dash':'wind');notify(skillBook[k].name,.74);
  circleFX(P.x,P.y-19,48,skillBook[k].color,.22);
}
function artHit(a,e,power,dir,breakArmor=false){
  if(e.hp<=0||a.hit.has(e)||e.barrier>0)return false;
  a.hit.add(e);hit(e,round(power*a.power),Math.max(a.tier,breakArmor?2:1),dir);
  if(!a.healed&&owns('vamp')){repair(5);a.healed=true}
  return true;
}
function artBolt(a,x,y,dir,damage,fire=false){
  const speed=fire?(owns('fly')?560:410):505;
  g.shots.push({friendly:true,x,y,vx:speed*dir,vy:0,life:fire?.74:.38,
    tier:Math.max(1,a.tier),hit:new Set(),art:a,power:damage,fire});
}
function artContact(s,e){
  if(artHit({...s.art,hit:s.hit,healed:true},e,s.power,Math.sign(s.vx))){
    if(!s.art.healed&&owns('vamp')){s.art.healed=true;repair(5)}
    if(s.fire&&owns('ember')){
      circleFX(e.x,e.y-19,52,FIRE,.27);
      for(const o of g.enemies)if(abs(o.x-e.x)<55&&abs(o.y-e.y)<39&&
        !blockedByGate(e.x,e.y-17,o.x,o.y-17))hit(o,round(17*s.art.power),1,Math.sign(s.vx));
    }
  }
}
function updateArts(dt){
  for(const a of g.arts){
    a.t+=dt;
    if(a.kind===0){
      const r=owns('orbit')?119:80;
      a.x=P.x;a.y=P.y-19;a.radius=r;
      if(a.t>=a.next){
        a.hit.clear();let healed=false;
        for(const e of g.enemies){
          if(Math.hypot(e.x-a.x,e.y-18-a.y)>r||blockedByGate(a.x,a.y,e.x,e.y-18))continue;
          if(artHit(a,e,28,Math.sign(e.x-a.x)||1)&&owns('moon')&&!healed){repair(3);healed=true}
        }
        strikeWall(a.x,a.y,1,r,false);strikeWall(a.x,a.y,-1,r,false);
        if(!a.count&&owns('scatter'))for(const d of [-1,1])artBolt(a,a.x,a.y,d,26);
        a.count++;a.next+=.206;cue('attack',2);
      }
      a.done=a.t>=(owns('triple')?.605:.402);
    }else if(a.kind===1){
      a.x=P.x;a.y=P.y-17;
      for(const e of g.enemies){
        if(abs(e.y-P.y)>38||abs(e.x-P.x)>45||blockedByGate(a.x,a.y,e.x,e.y-16))continue;
        if(artHit(a,e,owns('pierce')?73:56,a.dir,owns('pierce'))&&owns('wing'))P.dashes=Math.min(P.maxDashes,P.dashes+1);
      }
      if(!P.dash){
        if(owns('lance'))artBolt(a,a.x,a.y,a.dir,34);
        strikeWall(a.x,a.y,a.dir,49,true);a.done=true;
      }
    }else if(a.kind===2){
      if(a.t>=a.next){
        const n=owns('extra')?2:1;
        a.hit.clear();
        for(let i=-n;i<=n;i++){
          const x=a.x+i*48,r=owns('forge')?53:34;
          if(blockedByGate(a.x,a.y,x,a.y))continue;
          g.effects.push({type:'lightning',x,y:a.y+16,life:.27,duration:.27});
          burst(x,a.y,GOLD,9,1.2);
          for(const e of g.enemies){
            if(abs(e.y-17-a.y)>58||abs(e.x-x)>r||blockedByGate(x,a.y,e.x,e.y-16))continue;
            if(artHit(a,e,a.count?43:76,Math.sign(e.x-x)||1,owns('forge'))&&owns('shock')&&e.type!=='boss'){
              e.swing=e.wind=e.vx=e.vy=0;e.stun=1.15;
            }
          }
        }
        strikeWall(P.x,P.y-16,a.dir,abs(a.x-P.x)+54,true);
        kick(4,.045);cue('smash');a.count++;a.next+=.39;
        a.done=!owns('echo')||a.count>=2;
      }
    }else if(a.t>=a.next){
      artBolt(a,P.x,P.y-22,a.dir,78,true);
      if(owns('twin'))artBolt(a,P.x,P.y-22,-a.dir,78,true);
      cue('swing');kick(3,.041);a.done=true;
    }
  }
  g.arts=g.arts.filter(a=>!a.done);
}
