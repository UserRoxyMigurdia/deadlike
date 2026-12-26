'use strict';
// Only the corners have a vignette. The horizon and the ground remain visible.
let edgeShade,emblem;
function hudShade(){
  if(!edgeShade)edgeShade=buffer(W,H,()=>{
    for(const [x,y,w,h] of [[60,0,193,57],[612,0,177,63],[80,360,203,58]]){
      at(x,y,w,h,()=>{
        const wash=C.createRadialGradient(0,0,0,0,0,1);
        wash.addColorStop(0,'#070915e8');wash.addColorStop(.63,'#080918ba');wash.addColorStop(1,'#07081900');
        C.fillStyle=wash;C.fillRect(-1,-1,2,2);
      });
    }
  });
  blit(edgeShade,0,0);
}
function crest(){
  return buffer(47,45,()=>{
    at(23,22,1,1,()=>{
      lozenge(0,0,13,16,'#0b0b18');
      lozenge(0,0,11,15,'#896137');
      lozenge(0,0,10,14,'#181626');
      quillons(0,-3,.88);
      for(const d of [-1,1])at(0,0,d,1,()=>{
        poly('#745137',0,17,2,9,14,1,9,8);
        line(1,14,11,4,brass);line(7,7,13,2,pearl);
        line(5,-6,9,-12,brass);line(9,-12,9,-15,pearl);
      });
      lozenge(0,0,8,12,'#f6c971');lozenge(0,0,7,11,NIGHT);
      lozenge(0,0,6,9,'#991733');
      poly('#f1343b',-6,0,0,-9,3,-1,0,6);
      line(-4,-1,0,-7,'#ff9d71');line(1,7,5,1,'#ff5449');
      star(-2,-3,2,'#ffebc2');facet(0,-14,2);
    });
  });
}
function vitals(){
  const k=tier(),c=tierColor[k],low=P.hp/P.maxHp<=.25;
  const h=clamp(P.hp/P.maxHp);
  poly('#090918',25,12,156,12,164,18,156,25,25,25);
  rect(33,13,123,1,brass);rect(33,23,123,1,bronze);
  line(155,13,160,18,brass);line(155,23,160,18,bronze);
  rect(34,15,121,7,'#401a2b');rect(34,15,121*clamp(P.hpGhost/P.maxHp),7,'#f39c73');
  rect(34,15,121*h,7,grad(15,22,'#ff7160','#d42040','#87162e'));
  rect(34,16,121*h,1,'#ff786b');facet(160,18,3);
  caption(P.hp+' / '+P.maxHp,168,18,9.6,low?'#ff9180':pearl,'left',fontNum,700);
  const next=P.link&&P.hook?.opener==null?(P.link.from===P.weapon?'右键':'左键'):'';
  const title=P.techTimer?P.techName:technique()[0];
  const lit=P.techTimer>0?GOLD:next?AQUA:'#eccea1';
  caption(title,44,32,9.8,lit,'left',displayFace,700);
  const tx=50+title.length*10;
  if(next){
    rect(tx,29,43,6,NIGHT);rect(tx+1,30,41,4,'#2a3040');
    rect(tx+1,30,41*P.link.time/P.link.length,4,AQUA);
    caption('接'+next,tx+48,32,9.4,AQUA,'left',displayFace,700);
  }else if(P.techTimer){
    for(const i of [0,1,2])lozenge(tx+6*i,32,2,3,i<P.techTimer*4?GOLD:bronze);
  }else caption(P.riposte?'反击':'B   联动',tx,32,8.3,brass,'left');
  if(!emblem)emblem=crest();
  blit(emblem,2,2);
  if(low)glow(25,24,29,'#ff3122',.3+.24*sin(clock*7));
  if(P.fury){
    const x=73;
    for(let i=0;i<3;i++)lozenge(x+i*7,49,2,4,i<P.streak?GOLD:'#423751');
    caption('猎速',x+24,49,8.6,'#ffd696','left',displayFace,700);
    rect(x-2,56,46*P.fury/2.4,1,GOLD);
  }
  if(g.combo>1&&g.comboTime>0){
    caption(g.combo,30,57,17,k>=2?GOLD:pearl,'right',fontNum,700);
    caption('连击',35,59,9,pearl,'left',displayFace,700);
    rect(15,68,39*g.comboTime/1.49,1,brass);
  }
}
function compass(x,y,r,lit){
  at(x,y,1,1,()=>{
    const c=lit?GOLD:'#d4bb90';
    disc(0,0,r,NIGHT);ring(0,0,r,c,.7);
    for(let i=0;i<4;i++){
      C.rotate(Math.PI/2);
      rect(-1,-r-1,3,1,c);
      poly(c,0,-r,2,0,-1,0);poly('#816051',0,-r,0,0,-2,0);
    }
    C.rotate(.56);poly(pearl,0,-r-3,2,0,-1,0);poly('#cf4936',0,r+3,-2,0,2,0);
  });
}
function locationHUD(boss){
  const mapHover=hot(511,8,93,34,()=>{switchMode('map');cue('select')});
  const paused=hot(606,9,26,30,pause);
  caption(areaName(),570,17,11,pearl,'right',displayFace,700);
  if(!boss&&remaining()){
    const x=568-(g.total-1)*10;
    caption('守印者',x-9,32,8.2,'#ebd5af','right');
    for(let i=0;i<g.total;i++){
      const a=x+i*10;
      lozenge(a,32,4,5,NIGHT);lozenge(a,32,3,4,brass);
      if(i<g.total-remaining())lozenge(a,32,2,3,'#251f2a');
      else facet(a,32,3,GOLD);
    }
  }else caption(boss?'终章':g.inside?'返回地表':'前往龙门',570,32,8.5,brass,'right');
  compass(591,24,9,mapHover);
  rect(615,19,2,10,paused?GOLD:pearl);rect(620,19,2,10,paused?GOLD:pearl);
  if(paused)caption('Esc   暂停',625,48,8.5,pearl,'right');
  if(mapHover){
    drawRoute(false);
    caption('Tab   地图',612,61,8.2,pearl,'right');
  }
  if(boss&&g.enemies.length){
    const e=g.enemies[0];
    glow(320,9,80,'#0d0818',.45);
    caption(e.anger?'烬冠古龙  ·  狂暴':'烬冠古龙',320,15,11,pearl,'center',displayFace,700);
    rect(225,24,191,8,NIGHT);rect(226,25,189,6,bronze);rect(227,26,187,4,'#3d1a2c');
    rect(227,26,187*clamp(e.hp/e.maxHp),4,e.anger?FIRE:'#e33b46');
    rect(320,25,1,6,bronze);
    for(const d of [-1,1])facet(320+d*95,28,4);
  }
}
// Shield, cloak, wing and dragon fire. Cooldowns shade the unfilled part of each engraving.
function engraving(i,c,b){
  if(i===1){
    poly(c,-8,-6,-3,-6,0,-8,3,-6,8,-6,6,3,0,10,-6,3);
    poly(b,-6,-4,0,-6,6,-4,4,3,0,7,-4,2);poly(c,-4,-3,0,-5,0,6,-3,2);
    line(3,-2,2,2,c);rect(-5,-4,3,1,pearl);
  }else if(i===2){
    poly(c,-9,2,-6,-5,0,-8,6,-6,8,-2,9,-5,9,2,2,1,6,0,3,-4,-2,-5,-6,-2);
    poly(c,-8,4,-8,0,-3,3,-6,3,0,6,6,4,3,7,-3,8);
    lozenge(0,0,3,3,c);
  }else if(i===3){
    for(let j=0;j<3;j++){
      const x=9-j*2,y=-8+j*5;
      poly(c,x,y,-3,y+4,-8,y+8,-2,y+7,x-2,y+4);
    }
    line(-8,-2,-4,-5,pearl);line(-9,5,-5,3,c);
  }else{
    poly(c,-3,8,-7,4,-7,-3,-4,0,-4,-4,0,-10,1,-4,4,-1,5,-6,8,1,6,6,3,8);
    poly(b,-2,8,-4,4,-1,0,0,-4,4,3,3,7);
    poly(pearl,-1,8,-2,5,0,2,2,6,1,8);rect(-7,-7,1,2,c);
  }
}
function weaponIcon(i,x,y,length,angle=-.78){
  if(i===SHIELD)return roundShield(x,y-.5,length/37);
  if(i===HOOK)return at(x-8*cos(angle)*length/41,y-8*sin(angle)*length/41,1,1,()=>winch(angle,length/41));
  const factor=length/[49,71,42,68,,,50,42,61][i],offset=factor*[14,16,11,18,,,13,0,13][i];
  at(x-offset*cos(angle),y-offset*sin(angle),1,1,()=>armament(i,angle,factor,i===2));
}
function badge(x,i,key,name,timer,ratio,col){
  const y=i===0?322:324,r=i===0?18:12,ready=timer<=0,light=i===0||i===3||i===4?col:'#f2d398';
  glow(x,y,r+11,NIGHT,.88);
  if(!i){
    lozenge(x,y,22,21,NIGHT);lozenge(x,y,20,19,brass);lozenge(x,y,19,18,'#181827');
    glow(x,y,14,col,.21);
    at(x,y,1,1,()=>{
      const k=skillKind();
      if(k===0){
        ring(0,0,10,col,1,6);star(8,-4,2,pearl);star(-7,5,2,pearl);seal(0,0,8,ICE);
      }else if(k===1){
        quillons(0,0,.46);poly(col,-2,-2,0,-12,3,-2,0,12);line(0,-6,0,6,BONE);
      }else if(k===2)poly(GOLD,-7,2,5,-12,2,-2,8,-2,-6,12,-2,2);
      else if(k>=CANNON)weaponIcon(k,0,0,25);
      else engraving(4,'#ff9841','#d44023');
    });
  }else{
    disc(x,y,r+1,'#0b0917');ring(x,y,r,ready?'#927654':'#585361',.6);
    disc(x,y,r-1,'#191b29');
    at(x,y,1,1,()=>engraving(i,light,i===4?'#d84225':'#312940'));
  }
  if(!ready){
    C.save();C.beginPath();
    C.rect(x-r,y-r,r*2+1,round(r*2*(1-clamp(ratio))));C.clip();
    if(!i)lozenge(x,y,19,18,'#090916a3');else disc(x,y,r,'#090916d6');
    C.restore();
    caption(timer<1?Math.max(.1,timer).toFixed(1):Math.ceil(timer),x,y,10.3,pearl,'center',fontNum,700);
  }else if(i===1&&P.guard||i===4&&P.over){
    glow(x,y,17,col,.65);
    if(i===4)rect(x-10,y+13,20*clamp(P.over/1.35),1,GOLD);
  }
  if(i===3&&P.maxDashes>1)for(let j=0;j<P.maxDashes;j++)lozenge(x-3+6*j,y+11,2,2,j<P.dashes?col:'#655c5a');
  caption(key,x,347,key==='右键'?8.1:9.2,ready?pearl:dusk,'center',key==='右键'?fontCN:fontNum,600);
  if(i&&insideUI(x-13,y-14,26,37))return name;
  return '';
}
function handBadge(x,i){
  const y=324,kind=handGear(i),cool=kind===SHIELD?P.guardCD:0,ready=!cool;
  const isHook=kind===HOOK&&P.hook;
  if(canFollow(kind)){glow(x,y,33,AQUA,.57);star(x,302,3,AQUA)}
  const glowCol=isHook||canFollow(kind)?AQUA:kind===SHIELD&&P.guard?GOLD:brass;
  lozenge(x,y,20,19,NIGHT);lozenge(x,y,19,18,ready?glowCol:bronze);lozenge(x,y,18,17,'#151929');
  if(isHook||P.attack?.kind===kind||kind===SHIELD&&P.guard)glow(x,y,18,glowCol,.48);
  weaponIcon(kind,x,y,31);
  if(cool){
    lozenge(x,y,18,17,'#0a0a18a7');
    caption(Math.max(.1,cool).toFixed(1),x,y,9.6,pearl,'center',fontNum,700);
  }
  caption(i?'右键':'左键',x,348,8.1,ready?pearl:dusk,'center',fontCN,600);
}
function equipment(){
  const spell=skillBook[skillKind()];
  handBadge(27,0);handBadge(69,1);
  let info='';
  for(const a of [
    [111,0,'Q',spell.name,P.artCD,1-P.artCD/skillDelay(),spell.color],
    [149,2,'Shift','翻滚',P.rollCD,1-P.rollCD/DEFENSE.recover,pearl],
    [182,3,'C','冲刺',P.dashes?0:1.72-P.recharge,P.recharge/1.72,'#95ddda'],
    [215,4,'E','龙息',P.over?0:P.cool,1-P.cool/(has('cool')?9:12),'#fbad5c']
  ])info+=badge(...a);
  const deck=hot(233,310,26,40,openInventory);
  at(246,324,1,1,()=>{
    rect(-7,-6,12,16,bronze);rect(-6,-5,10,14,NIGHT);
    rect(-4,-9,12,16,deck?GOLD:brass);rect(-3,-8,10,14,'#28203a');
    seal(2,-1,6,deck?'#f8d783':'#d6bcfc');
    if(g.cards.length)caption(g.cards.length,256,331,8.5,pearl,'left',fontNum,700);
  });
  caption('B',246,347,9,pearl,'center',fontNum,700);
  if(deck)info='双武器联动与技能卡';
  if(insideUI(93,304,34,48))info=spell.name;
  if(P.hook||P.flight)return false;
  if(insideUI(8,305,80,50))rackOpen=pointer.x<48?1:2;
  else if(!insideUI(7,273,269,39))rackOpen=0;
  if(rackOpen)showWeapons(true);
  else if(info)tip(338,335,info);
  else if(clock<rackUntil){showWeapons(false);return true}
  return !!info||!!rackOpen;
}
let rackOpen=0,rackUntil=0,rackOwner=null,lastWeapon=-1,lastArea=-1;
function weaponChanged(){
  const pair=P.weapon*10+P.offhand;
  if(rackOwner!==P||g.stage!==lastArea){
    lastArea=g.stage;rackOwner=P;rackOpen=0;lastWeapon=pair;rackUntil=0;
  }
  if(pair!==lastWeapon){lastWeapon=pair;rackUntil=clock+1.12}
  if(P.hook||P.flight)rackOpen=0;
}
function showWeapons(open){
  // Hover either hand to access all nine slots. The right-side swap notice is non-interactive.
  const alpha=open?1:clamp((rackUntil-clock)*5);
  U.save();U.globalAlpha=alpha;
  fade(alpha,()=>{
    const bx=open?26:419,by=open?290:327;
    if(open){rect(9,273,261,33,'#090c19e8');rect(9,273,261,1,bronze)}
    let preview=handGear(rackOpen-1);
    for(let i=0;i<gear.length;i++){
      const x=bx+i*(open?29:25);
      const equip=s=>{equipWeapon(i,s);rackOpen=0};
      if(open){
        const side=rackOpen-1;
        if(hot(x-14,273,29,33,()=>equip(side)))preview=i;
        buttons.at(-1).alternate=()=>equip(1);
      }
      const lit=P.weapon===i||P.offhand===i;
      glow(x,by,23,NIGHT,.91);
      if(lit||open&&preview===i)glow(x,by,18,brass,.34);
      if(lit)rect(x-11,by+14,22,1,P.weapon===i?brass:AQUA);
      weaponIcon(i,x+1,by,25);
      caption(i+1,x-10,by-10,8,lit?pearl:vellum,'center',fontNum,700);
    }
    if(open)tip(389,335,(rackOpen===1?'左键   ':'右键   ')+gear[preview].name+'    ·    '+gear[preview].style);
  });
  U.restore();
}
function tip(x,y,s,col=pearl,key=false){
  U.font='500 9px '+fontCN;
  const width=Math.ceil(U.measureText(s).width)+(key?21:0),half=Math.ceil(width/2)+10;
  x=clamp(round(x),half+12,W-half-12);
  rect(x-half,y-10,2*half,20,'#0a0c18e3');
  facet(x-half,y,2,bronze);facet(x+half,y,2,bronze);
  if(key){
    const hover=hot(x-half,y-11,2*half,22,()=>pending.add('KeyR'));
    lozenge(x-half+14,y,10,9,hover?GOLD:brass);lozenge(x-half+14,y,9,8,NIGHT);
    caption('R',x-half+14,y,9,hover?GOLD:pearl,'center',fontNum,700);
  }
  caption(s,x+(key?10:0),y,9,col);
}


function hud(){
  const boss=g.stage===4;
  hudShade();vitals();locationHUD(boss);weaponChanged();
  const inspecting=equipment()||rackOpen;
  if(P.techTimer>0&&g.clear<0){
    const f=clamp(P.techTimer/.86),a=clamp(f*4),y=(boss?54:30)+round(6*f*f);
    const spread=(P.techName.length*8+9)+(1-f)*6;
    fade(a,()=>{
      at(320,y,1,.3,()=>glow(0,0,98,NIGHT,.92));
      rule(320,y,spread,30,brass);
      for(const d of [-1,1])star(320+d*(spread+7),y,2,GOLD);
    });
    U.save();U.globalAlpha=a;
    inscription(P.techName,320,y,14,pearl,2+(1-f)*2,700);U.restore();
  }
  for(let o of g.labels){
    U.globalAlpha=clamp(o.life*5);
    U.font='700 '+o.size+'px '+fontNum+','+fontCN;U.lineWidth=2.4;U.lineJoin='round';U.strokeStyle='#260e29';U.textAlign='center';U.textBaseline='middle';
    U.strokeText(o.s,o.x-g.cam,o.y-g.camY);U.fillStyle=o.c;U.fillText(o.s,o.x-g.cam,o.y-g.camY);U.globalAlpha=1;
  }
  const nearest=arr=>arr.slice().sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];
  const goal=boss?g.enemies[0]:nearest(seals())||((g.inside||otherSeals().length)?nearest(g.doors):g.exit);
  if(goal){
    const x=goal.x-g.cam,y=goal.y-g.camY-29;
    if(x<8||x>W-8||y<30||y>H-55){
      const tx=clamp(x,14,W-14),ty=clamp(y,56,H-59);
      at(tx,ty,1,1,()=>{disc(0,0,7,'#180f21d9');C.rotate(Math.atan2(y-ty,x-tx));arrow(0,0,5,goal===g.exit?AQUA:GOLD)});
    }
  }

  const near=nearObject(),rune=!near&&nearRune();
  if((near||rune)&&!P.attack&&!P.flight&&!P.hook&&!P.guard&&!P.recoil){
    const s=rune?'穿越符文':near.kind==='card'?'挑选技能卡':near===g.lever?'升起铁闸':g.inside?'返回地表':'进入'+cryptNames[g.stage];
    const y=clamp(round(P.y-g.camY-(near?.id!==undefined?103:69)),64,268);
    tip(P.x-g.cam,y,s,near?.kind==='card'?'#ead4ff':near===g.lever?'#ffe1ab':'#acf6ee',true);
  }
  let hint='';
  const hookKey=P.weapon===HOOK?'左键':'右键';
  if(P.attack?.tether&&!P.attack.impact)hint='重铳上膛';
  else if(P.hook?.opener!=null&&P.hook.state==='latched')hint=hookKey+'   '+technique()[0];
  else if(P.hook)hint=P.hook.state==='aim'?(P.hook.hit?'松开挂钩':'瞄准地形')+'   ·   再按'+hookKey+'飞出':P.hook.state==='flying'?'钩爪飞行中':hookKey+' 飞出   ·   '+(P.weapon===HOOK?'右键':'左键')+' '+technique()[0];
  else if(P.grip)hint='W   攀墙       空格   蹬墙跳';
  else if(P.flight)hint=P.attack?.lance?'飞枪贯穿':P.offhand===1?'右键   飞枪突刺':P.weapon===1?'左键   飞枪突刺':'飞掠';
  else if(canClash())hint='金辉   ·   可弹反';
  else if(isHeavy(P.attack?.kind)&&swingPhase(P.attack)<0)hint='重击蓄势   ·   出手可弹反';
  else if(P.riposte>0)hint='近战反击       Shift  翻滚';
  else if(g.hintTime>0&&(g.started||clock<rackUntil))hint=g.hint;
  else if(!rune&&!near){
    if(P.climb||g.ladders.some(a=>abs(a.x-P.x)<24&&P.y>=a.y-3&&P.y<=a.foot+3))hint='W / S   攀爬';
    else if(g.blocks.some(b=>!b.open&&b.type==='cracked'&&abs(b.x+16-P.x)<93&&abs(b.y+b.h-P.y)<50))hint='攻击裂墙 · 发现密室';
    else if(g.blocks.some(b=>!b.open&&b.type==='grille'&&abs(b.x+16-P.x)<98&&abs(b.y+b.h-P.y)<41))hint='寻找金色拉杆';
    else if(g.gates.some(a=>a.tunnel&&abs(a.x-P.x)<89&&P.y>FLOOR-10))hint='Shift 翻滚穿过矮门';

    else if(!boss&&!seals().length&&g.inside)hint='从青色拱门返回地表';
    else if(!boss&&!seals().length&&remaining())hint='地宫还有守印者';
    else if((P.weapon===HOOK||P.offhand===HOOK)&&g.timeIn<7)hint='按住'+hookKey+'瞄准，松开挂钩';
    else if(g.stage===0&&g.timeIn<3.2)hint='B   双武器联动      T   钩锁重铳';
    else if(g.stage===0&&g.timeIn<6)hint='Q   '+skillBook[skillKind()].name;
    else if(!g.started)hint=atlas[g.stage].path;
    else if(!boss&&g.exit&&abs(g.exit.y-P.y)<65&&abs(g.exit.x-P.x)<130&&remaining())hint='先击败守印者';
  }
  if(hint&&!inspecting){
    const x=clock<rackUntil?364:389,y=335;
    const width=Math.min(88,hint.length*4.8+6);
    fade(.72,()=>{rect(x-width,y-13,width*2,26,grad(y-13,y+13,'#09091700','#090917','#09091700'))});
    rule(x,y,width,19);
    caption(hint,x,y,9.1,canClash()||P.riposte?GOLD:pearl);
  }
  if(g.clear>=0){
    rect(0,98,W,96,grad(98,194,'#0c091500','#0c0915e5','#0c091500'));
    rule(320,146,89,100,brass);
    inscription(boss?'烬冠古龙已击败':'封印解除',320,146,20,pearl,4);
  }
}
function reticle(x,y){
  lozenge(x,y,4,4,'#0b0818ce');lozenge(x,y,3,3,pearl);lozenge(x,y,2,2,NIGHT);
  for(const d of [-1,1]){
    rect(x+d*6-2,y-1,5,3,'#090819a6');rect(x+d*6-1,y,3,1,pearl);
  }
  rect(x,y,1,1,skillBook[skillKind()].color);
}
