'use strict';
let veil;
function dimScene(strength){
  if(!veil)veil=buffer(W,H,()=>{
    const bg=C.createRadialGradient(320,170,12,320,170,358);
    bg.addColorStop(0,'#0b0d19fc');bg.addColorStop(.54,'#0d0f1cf7');bg.addColorStop(1,'#06060ffe');
    rect(0,0,W,H,bg);
    const r=seeded(515);
    for(let j=0;j<5400;j++)rect(r(0,W),r(0,H),r(1,3),1,'#ffd8900b');
  });
  fade(strength,()=>blit(veil,0,0));
}
function titleRule(name,y=35,s=20,c=pearl){
  const gap=(s+4)*name.length/2+13;
  rule(320,y,gap,101,brass);
  inscription(name,320,y,s,c,4);
}
function back(action,name='返回'){
  const hover=hot(16,14,78,26,action);
  const c=hover?pearl:brass;
  at(25,27,-1,1,()=>arrow(0,0,4,c));
  caption('Esc',36,27,9.2,c,'left',fontNum,600);caption(name,56,27,9.4,c,'left');
}
function foot(s){
  caption(s,320,334,9,'#c8bdad');
}
function overlay(t){
  const reading=['map','guide','inventory','cards','armory'].includes(mode);
  dimScene(reading ? .93 : mode==='pause' ? .79 : .83);
  if(mode!=='armory'&&mode!=='draft'&&mode!=='reward')lastOfferList=null;
  if(mode==='guide')guide();
  else if(mode==='cards')showInventory();
  else if(mode==='inventory'||mode==='armory')arsenal(t);
  else if(mode==='map')drawRoute(true);
  else if(['draft','reward'].includes(mode))offerMenu(t);
  else if(mode==='pause'){
    titleRule('暂歇',59,22);
    caption('第 '+(g.stage+1)+' 区      '+areaName()+'      ·      '+timeLabel(g.time),320,87,10,brass);
    const actions=[resume,openGuide,toggleSound,startRun,showTitle];
    ['继续游戏','操作指南',muted?'开启声音':'关闭声音','重新开始','返回标题'].forEach((s,i)=>option(320,125+30*i,s,i,actions[i]));
    const names=g.mods.map(id=>mods.find(m=>m[2]===id)[0]);
    rule(320,282,7,79);facet(320,282,3);
    caption(names.length?names.join('     ·     '):handName(),320,302,9.5,brass);
    topControls();foot('↑ ↓   选择       Enter   确认       Esc   继续');
  }else if(mode==='lost'||mode==='victory'){
    const win=mode==='victory';
    const c=win?'#f9cf78':'#e5906d';
    glow(320,61,101,win?'#ff9d2f':'#c52e2b',.17);
    quillons(320,46,.96);facet(320,46,6,c);
    titleRule(win?'古龙陨落':'誓约破碎',82,26,win?pearl:'#f5b798');
    caption(win?'穿过龙王祭坛，誓约已成':'第 '+(g.stage+1)+' 区      ·      '+areaName(),320,114,10,vellum);
    const stats=[['用时',timeLabel(g.time)],['击破',g.kills],['派生招式',g.linksMade],['完美弹反',g.perfect],['完美闪避',g.evades]];
    for(let i=0;i<stats.length;i++){
      const x=130+i*95;
      if(i>0)lozenge(x-48,165,1,18,'#d8a75a7d');
      caption(stats[i][1],x,156,19,i===2?c:pearl,'center',fontNum,500);
      inscription(stats[i][0],x,182,10,vellum,1);
    }
    if(g.record)inscription('新纪录',320,212,10,brass);
    else{rule(320,211,6,49);facet(320,211,3)}
    option(320,248,'再来一局',0,startRun);
    option(320,278,'返回标题',1,showTitle);
    foot(win?'Enter   确认       Esc   返回标题':'翻滚可躲开红色光柱。试试在攻击命中的瞬间弹反。');
  }
}

// Gothic ribs, rose windows and slender inset columns, rasterized once per size and state.
const recesses=new Map();
function recess(x,y,narrow,lit){
  const key=Number(narrow)*2+Number(lit);
  if(!recesses.has(key)){
    const bmp=buffer(174,226,()=>{
      const b=narrow?59:74,base=192,s=lit?'#ecc37c':'#76644e',rim=lit?'#a27548':'#443e3d';
      const dark='#0c0e19',inner=lit?'#403138':'#232230';
      at(87,8,1,1,()=>{
        function arch(r,dy,c){
          const rise=narrow?53:61;
          rect(-r,dy+rise,2*r+1,base-dy-rise,c);
          for(let j=0;j<=rise;j++){
            const a=j/rise,w=round(r*Math.sqrt(1-(1-a)**2/(1+.18*a))*Math.pow(a,.19));
            rect(-w,j+dy,w*2+1,1,c);
          }
        }
        arch(b+3,0,dark);arch(b+2,1,rim);arch(b+1,2,dark);
        arch(b-2,5,s);arch(b-3,6,dark);arch(b-6,10,rim);
        arch(b-7,11,grad(10,base,inner,lit?'#282332':'#191b29','#0e101d','#0a0b16'));
        for(const d of [-1,1])at(0,0,d,1,()=>{
          const r=b-9;
          poly('#d9bd7112',3,17,r-5,50,r-2,97,r-13,75);
          line(2,15,r-10,51,rim);line(r-10,51,r-3,77,rim);
          line(b-6,71,b+1,71,rim);rect(b-5,75,1,111,rim);
          line(b-3,176,b-17,189,rim);
          line(b-2,158,b-2,172,s);
          lozenge(b-2,69,3,7,s);lozenge(b-2,69,2,4,dark);
          lozenge(b-2,180,3,7,s);lozenge(b-2,180,1,4,dark);
          lozenge(b-7,187,3,2,rim);rect(b-10,185,1,5,s);
        });
        ring(0,65,36,rim,.4);ring(0,65,32,rim,.5);
        for(let j=0;j<16;j++){
          const a=TAU*j/16;
          const px=cos(a),py=sin(a);
          line(px*10,65+py*10,px*34,65+py*34,'#d39f5d2d');
          lozenge(px*36,65+py*36,1,2,j%2?rim:s);
        }
        rect(-b+1,base,2*b-1,1,rim);rect(-b+8,base-4,2*b-15,1,rim);
        lozenge(0,base-1,16,13,dark);lozenge(0,base-1,14,12,s);lozenge(0,base-1,13,11,dark);
        lozenge(0,base-1,10,9,inner);
        for(const d of [-1,1])lozenge(d*21,base-1,3,2,s);
        if(lit){
          quillons(0,8,.7);facet(0,7,4);
          rect(-b+4,base-1,b-17,1,s);rect(14,base-1,b-17,1,s);
        }else lozenge(0,7,3,6,s);
      });
    });
    recesses.set(key,bmp);
  }
  if(lit)glow(x,y+65,105,'#e59b43',.21);
  blit(recesses.get(key),x-87,y-8);
}
let lastOfferList=null,offerHeight=[];
function offering(x,i,item,t){
  const reward=mode==='reward',lit=i===menuIndex;
  const k=reward?4:item[1],col=reward?item[3]:skillBook[k]?.color||'#ffca72';
  const title=item[0],id=item[2],w=152;
  const target=lit?1:0;
  const lift=offerHeight[i]??target;
  // Ease the arch while keeping its clickable bounds fixed.
  offerHeight[i]=mix(lift,target,1-Math.exp(-23*frameSeconds));
  const y=86-round(offerHeight[i]*7);
  hot(x-w/2,77,w,214,()=>pickCard(i),'opt'+i);
  recess(x,y,false,lit);
  const ym=y+65;
  const bob=lit?round(2*sin(t*2.6)):0;
  glow(x,ym,44,col,lit?.39:.17);
  fade(lit?1:.82,()=>{
    if(reward)at(x,ym+bob,1.36,1.36,()=>blessing(id,col));
    else at(x,ym+bob,1,1,()=>sigil(id,k,col));
  });
  if(lit)for(let a=0;a<9;a++){
    const q=(t*.38+a*.28)%1;
    fade(sin(q*Math.PI),()=>star(x+34*sin(19*a+q*.35),ym+30-64*q,a%3?0:1,pearl));
  }
  const titleCol=lit?pearl:'#e0d1ba';
  inscription(title,x,y+116,14.2,titleCol,1.8,lit?700:500);
  {
    const kind=reward?'本局生效':k===4?'全武器通用':gear[k].name+'   ·   '+skillBook[k].name;
    caption(kind,x,y+138,9,lit?brass:'#c3a98a');
    const info=reward?item[1]:item[3];
    caption(info,x,y+161,Math.min(9.6,127/info.length),lit?pearl:vellum);
  }
  caption(i+1,x,y+190,11.2,lit?pearl:vellum,'center',fontNum,700);
}
function offerMenu(t){
  const reward=mode==='reward';
  const list=reward?g.choices:g.offers;
  if(list!==lastOfferList){lastOfferList=list;offerHeight=[]}
  titleRule(reward?'誓约赐福':'武器技能卡',33);
  if(!reward)back(resume,'稍后再选');
  caption(reward?'选择一项强化，进入下一区域时回复 14 点生命':'选择一张，本局有效。切换武器后保留已选卡牌。',320,60,9.2,'#d8c8ae');
  list.forEach((item,i)=>offering(320+(i-(list.length-1)/2)*183,i,item,t));
  foot('左键或数字键   选取        ← →   浏览        Enter   确认'+(reward?'':'        右键   稍后再选'));
}


function blessing(id,c){
  switch(id){
    case 'heart':
      poly('#7c2139',-18,-4,-15,-12,-7,-14,0,-9,7,-14,15,-12,18,-4,15,5,0,17,-15,5);
      poly(c,-15,-3,-12,-10,-7,-11,0,-6,7,-11,12,-10,15,-3,13,3,0,15,-13,3);
      poly('#e23b53',-14,-1,0,1,13,-2,11,3,0,13);
      star(-8,-7,3,pearl);rect(-1,-5,3,13,pearl);rect(-6,0,13,3,pearl);
      break;
    case 'heal':
      poly(brass,-12,-12,13,-12,10,-2,3,4,-3,4,-9,-2);
      poly('#d73547',-9,-8,9,-8,6,-2,0,2,-6,-2);
      rect(-1,2,3,10,brass);rect(-8,12,17,2,brass);rect(-11,-12,23,1,pearl);
      seal(0,-5,7,pearl);break;
    case 'crit':
      at(0,1,1.38,1.38,()=>engraving(4,c,'#ffb057'));
      quillons(0,-3,.76);weaponIcon(3,0,0,32,-1.57);break;
    case 'power':weaponIcon(2,0,0,36);star(5,-8,5,pearl);break;
    case 'wave':ring(0,0,15,c,1,9);weaponIcon(0,0,0,38);break;
    case 'run':
      at(-2,0,1.6,1.6,()=>engraving(3,c,pearl));star(12,-10,4,pearl);
      break;
    case 'boost':
      for(let i=0;i<3;i++)poly(c,-12+i*2,i*5+2,14-i*3,i*4-11,8-i*2,i*4-4,-10+i*2,i*5+4);
      break;
    case 'resonance':
      ring(0,0,16,c,1);weaponIcon(1,-3,-3,37,.8);weaponIcon(0,3,-3,37,-.8);star(0,0,4,pearl);
      break;
    case 'memory':
      line(-9,-11,8,-11,c,2);line(-9,10,8,10,c,2);
      line(-7,-9,6,8,c,2);line(6,-9,-7,8,c,2);
      poly(c,-4,8,1,3,5,8);
      break;
    case 'cool':ring(0,0,11,c,2);line(0,-7,0,0,c,2);line(0,0,7,3,c,2);rect(-2,-15,5,4,c);break;
    case 'dashHit':weaponIcon(0,0,0,30);arrow(-7,-4,5,c);break;
    case 'dash':arrow(-6,0,8,c);arrow(3,0,8,c);break;
    default:poly(c,-10,2,7,-15,3,-3,11,-3,-7,16,-2,3);
  }
}
// Each skill card borrows its weapon's blade or a shared heraldic symbol.
function sigil(id,k,c){
  const rays=(n,col)=>{
    for(let j=0;j<n;j++)at(0,0,1,1,()=>{
      C.rotate(j*TAU/n);
      poly(col,0,-6,3,-15,0,-26,-3,-15);line(0,-12,0,-22,pearl);
    });
  };
  const flame=(x,y,scale)=>at(x,y,scale,scale,()=>engraving(4,'#ffc259','#ef4a21'));
  const bolt=(x,y,s)=>at(x,y,s,s,()=>poly(c,-9,2,8,-18,3,-3,10,-3,-8,18,-2,2));
  if(k===4){
    if(id==='pray')at(0,0,1.6,1.6,()=>blessing('memory',c));
    if(id==='ward'){rays(8,c);at(0,0,1.64,1.64,()=>engraving(1,'#ffe4a1','#513b46'))}
    if(id==='vamp'){
      lozenge(0,2,14,19,'#621d3d');lozenge(0,2,12,17,'#cd2f4e');
      line(-8,0,-2,-9,'#ffc186');rect(-2,-6,5,17,pearl);rect(-8,0,17,5,pearl);
    }
    if(id==='wind')at(0,0,2.2,2.2,()=>engraving(3,pearl,c));
    if(id==='gift'){rays(8,c);seal(0,0,14,pearl)}
    if(id==='fever'){weaponIcon(0,0,0,50,.8);weaponIcon(3,0,0,50);star(0,0,5,pearl)}
    return;
  }
  if(k===0){
    if(id==='moon'){disc(0,0,24,'#d4404d');disc(6,-6,21,'#282137')}
    else if(id==='scatter'){rays(7,c)}
    else for(let j=0;j<(id==='triple'?3:2);j++){
      at(0,0,1,1,()=>{C.rotate(j*1.98-.45);ring(0,0,29,c,1,12)});
    }
  }
  if(k===1){
    if(id==='wing')quillons(-6,4,1.08);
    else if(id==='pierce'){bolt(3,-5,1.6);star(6,1,4,pearl)}
    else for(const j of [-1,1])fade(.6,()=>weaponIcon(1,8*j,8*j,id==='rush'?34:48));
  }
  if(k===2){
    if(id==='forge')flame(12,-1,2);
    else if(id==='shock')rays(11,c);
    else for(const j of [-1,1]){
      bolt(15*j,9*j,1);if(id==='extra')bolt(23*j,-4*j,.58);
    }
  }
  if(k===3){
    if(id==='twin')weaponIcon(3,0,0,53,-2.37);
    if(id==='return'){ring(0,0,22,c);arrow(0,-22,5,c)}
    if(id==='fly')quillons(-4,2,1.14);
    if(id==='ember'){flame(-10,0,1.8);flame(12,-2,1.3)}
  }
  if(k>=CANNON){
    if(['salvo','lunar','comet'].includes(id))rays(9,c);
    else ring(0,0,25,c,2);
  }
  weaponIcon(k,0,0,k===1?60:51);
}



function drawRoute(full){
  const world=full&&g.showOther&&g.other?g.other:g;
  const current=world===g;
  const x0=full?46:383,y0=full?95:49,w=full?548:176,h=full?169:29;
  if(full){
    back(resume);
    titleRule(world.inside?cryptNames[g.stage]:atlas[g.stage].name);
    const targets=g.inside?[otherSeals(),seals()]:[seals(),otherSeals()];
    caption(g.stage===4?'击败烬冠古龙':
      '剩余守印者       地表  '+targets[0].length+'      ·      地宫  '+targets[1].length,320,62,9.5,brass);
    if(g.other){
      const over=hot(518,13,106,29,()=>g.showOther=!g.showOther);
      caption(world.inside?'V     查看地表':'V     查看地宫',601,27,9.5,over?pearl:brass,'right');
      arrow(612,27,4,over?pearl:brass);
    }
    const wash=grad(78,279,'#0b0e1de8','#111723cc','#070912da');
    rect(30,78,580,202,wash);
    for(let i=1;i<16;i++)rect(32+i*36,79,1,199,'#e1cf8d0d');
    for(let i=1;i<7;i++)rect(30,78+i*29,580,1,'#e1cf8d0d');
    for(const d of [-1,1]){
      const y=d===1?78:279;
      rect(30,y,580,1,'#796145');
      for(const s of [-1,1])at(320+290*s,y,-s,d,()=>{
        rect(0,0,1,30,bronze);line(0,13,13,0,bronze);facet(0,0,3);
      });
    }
    fade(.24,()=>compass(566,126,24,false));
  }else{
    rect(x0-9,y0-6,w+74,h+13,'#090b19eb');
    rect(x0-9,y0-6,w+74,1,bronze);
  }
  const span=world.rise+48;
  const mx=x=>round(x0+x*w/world.length),my=y=>round(y0+h-(FLOOR-y)*h/span);
  const dx=mx(g.cam),dy=Math.max(y0,my(g.camY+17));
  if(current)rect(dx,dy,mx(g.cam+W)-dx,Math.min(my(FLOOR)-dy,round(h*301/span)),'#c8904233');
  rect(x0,y0+h,w,full?3:1,'#9f8d75');
  for(let a of world.blocks)if(!a.open){
    rect(mx(a.x),my(a.y),Math.max(2,mx(a.x+a.w)-mx(a.x)),Math.max(full?3:1,my(a.y+a.h)-my(a.y)),
      a.type==='slab'?'#a49484':a.type==='grille'?GOLD:'#db6749');
  }
  for(let a of world.slopes)line(mx(a.x),my(a.y),mx(a.x+a.w),my(a.end),'#ddc9a8',full?3:1);
  for(let a of world.ladders)line(mx(a.x),my(a.y),mx(a.x),my(a.foot),'#e3a467',full?3:1);
  for(let a of world.plats){
    const x=mx(a.x),y=my(a.y);
    if(a.style==='lift')rect(mx(a.x+a.w/2),my(a.top),1,my(a.bottom)-my(a.top),'#e2b357');
    rect(x,y,Math.max(2,mx(a.x+a.w)-x),full?3:1,a.style==='lift'?GOLD:'#a59986');
  }
  for(let a of world.gates){
    let x=mx(a.x),y=my(a.y),w2=full?4:1;
    rect(x-w2,y,2*w2,my(FLOOR)-y,'#7b7268');
    if(a.tunnel)rect(x-w2-1,my(FLOOR)-3,2*w2+2,3,'#bd80ff');
  }
  if(full){
    world.links.forEach((pair,i)=>{for(let a of pair){
      const c=['#75f5e3','#c5a1ff','#ffb867'][i],x=mx(a.x),y=my(a.y)-7;
      disc(x,y,6,NIGHT);ring(x,y,7,c);caption('ABC'[i],x,y,8,c,'center',fontNum,600);
    }});
    for(let e of world.enemies)if(!e.keeper)disc(mx(e.x),my(e.y)-4,2,'#fe6574');
    for(let d of world.devices)arrow(mx(d.x),my(d.y)-4,3,'#519de7');
  }
  if(full){
    for(const d of world.loot){
      if(d.taken)continue;
      const x=mx(d.x),y=my(d.y)-5;
      if(d.kind==='card'){rect(x-2,y-3,5,7,cardHue);rect(x-1,y-2,3,5,'#643d9b')}
      else{rect(x-3,y-1,7,3,lifeHue);rect(x-1,y-3,3,7,lifeHue)}
    }
    for(const p of world.pendulums)ring(mx(p.x),my(p.y+104),3,FIRE);
    const a=world.lever;
    if(a&&!a.pulled)star(mx(a.x),my(a.y)-5,4,GOLD);
  }
  for(const d of world.doors){
    const x=mx(d.x),y=my(d.y)-(full?15:3);
    if(full){
      line(x,y,x,my(d.y),doorHue);
      disc(x,y,8,NIGHT);ring(x,y,8,doorHue);caption(['I','II','III'][d.id],x,y,8,doorHue,'center',fontNum,600);
    }else rect(x-1,y-1,3,3,doorHue);
  }
  const gem=(x,y,c,s)=>{
    x=mx(x);y=my(y)-s-1;
    poly(NIGHT,x,y-s-2,x+s+2,y,x,y+s+2,x-s-2,y);
    poly(c,x,y-s,x+s,y,x,y+s,x-s,y);
  };
  for(let e of (current?seals():otherSeals()))gem(e.x,e.y,GOLD,full?6:3);
  if(world.exit)ring(mx(world.exit.x),my(world.exit.y)-(full?8:4),full?5:2,remaining()?'#ff7351':AQUA,full?2:1,full?7:4);
  const px=mx(P.x),py=my(P.y)-(full?6:3);
  if(current){if(full){glow(px,py,14,pearl,.45);ring(px,py,8+sin(clock*4),pearl,.6)}disc(px,py,full?6:3,NIGHT);disc(px,py,full?4:2,BONE);rect(px,py,1,1,AQUA)}

  if(!full)return;
  const doorCol=remaining()?'#ff7952':AQUA;
  const key=[['你',pearl],['守印者',GOLD],['敌人','#fe6574'],['血瓶',lifeHue],['技能卡',cardHue],['拱门',doorHue],['矮门','#bc88ff'],['龙门',doorCol]];
  key.forEach(([s,c],i)=>{
    const x=59+i*69,y=302;
    if(i===1)lozenge(x,y,4,4,c);
    else if(i===3){rect(x-4,y-1,9,3,c);rect(x-1,y-4,3,9,c)}
    else if(i===4){rect(x-3,y-4,6,8,c);rect(x-2,y-3,4,6,'#613798')}
    else if(i===5||i===7)ring(x,y,4,c,1,i===7?6:4);
    else if(i===6)rect(x-3,y-2,6,4,c);
    else disc(x,y,3,c);
    caption(s,x+10,y,9,vellum,'left');
  });
  foot(g.stage===4?'Tab   关闭地图':world.inside?'同编号拱门相连。金色星号是拉杆，橙色裂墙可击碎。       Tab   关闭地图':'R   进入拱门或使用字母符文       金色竖线标出升降台       Tab   关闭地图');
}
function guide(){
  back(()=>switchMode(guideFrom));
  titleRule('操作指南');
  caption('击败地表和地宫的守印者，再回到地表的龙门。青色拱门连通两层。',320,63,9.4,brass);
  const info=[
    ['移动与攀墙','A / D    W    空格','空格二段跳，贴墙按 W 上爬，空格反向蹬墙。'],
    ['双持攻击','左键 / J     右键 / U','青条亮起时接另一手，触发派生。攻击随朝向。'],
    ['装备与互换','1 至 9    滚轮    X','数字或滚轮换左键，按住 Z 换右键。X 互换。'],
    ['盾牌与翻滚','5    Shift','盾牌迎击可完美弹反。Shift 翻滚避开光柱。'],
    ['钩锁与骑枪','G    钩锁 6    骑枪 2','按住钩锁瞄准，松开挂钩，再按飞出，途中出枪。'],
    ['冲刺与龙息','C / K    E / L','冲刺调整站位。击杀提速，龙息缩短技能冷却。'],
    ['武器技能','Q / 中键','施放主手武器的技能，左侧是钩或盾则用右侧。'],
    ['互动与探索','R    Tab    B','R 选卡、进门或拉闸。B 换装查派生，V 查卡牌。']
  ];
  for(let i=0;i<8;i++){
    const [title,keys,body]=info[i],x=i<4?53:353,y=99+i%4*47;
    facet(x-11,y,3);
    caption(title,x,y,11.5,pearl,'left',displayFace,700);
    caption(keys,x+230,y,9.5,brass,'right',fontCN,600);
    caption(body,x,y+18,9.1,vellum,'left');
  }
  lozenge(320,177,1,98,'#a4805366');facet(320,177,3);
  caption('T 装备钩锁与重铳，挂钩后开铳可爆破钩点。战锤和巨剑挥出金光时可以弹反。',320,299,9.6,brass);
  foot('Esc   返回        M   静音        F   全屏');
}
const cardOrder=[0,1,2,3,6,7,8,4];
function openInventory(){switchMode('inventory',P.weapon);cue('select')}
function closeArsenal(){if(P)resume();else showTitle()}
let practice=-1,practiceStart=0,glass;
function demonstrate(k,t){
  if(k!==practice){practice=k;practiceStart=t}
  const gearItem=gear[k],u=(t-practiceStart)*.68;
  const knight={weapon:k,x:0,y:0,face:1,vx:0,ground:true,guard:0};
  if(k===SHIELD)knight.guard=Math.max(0,.26-u%.86);
  else if(k===HOOK){
    const f=u%1.4;
    if(f<1){
      const x=33+Math.min(1,f*2)*65,y=-38-20*sin(f*3);
      line(10,-21,x,y,ink,3);line(10,-21,x,y,brass);claw(x,y,-.36,.85);
      knight.hook={state:'flying',x,y};
    }
  }else{
    const {range,cd,wind,active}=gearItem;
    const time=u%(k===0?cd*3+.55:cd+.48),combo=k===0?Math.floor(time/cd):0;
    const elapsed=time-combo*cd;
    if(combo<=2&&elapsed<cd){
      const a=knight.attack={kind:k,dir:1,elapsed,duration:cd,combo,wind,active,tier:isHeavy(k)?2:1,range};
      trail(knight);
      if(k>=CANNON){
        const f=elapsed-wind-active*.12;
        if(f>0&&k===CANNON&&f<.19)at(48,-21,.7,.9,()=>burstArt({x:0,y:0,dir:1,type:'muzzle'},1-f/.19));
        if(f>0&&k===MOON)at(19+62*sin(f*7.2),-21-14*sin(f*12),1,1,()=>relicArt(k,f*17,.86));
        if(f>0&&k===STAFF){const x=49+125*f;glow(x,-23,19,AQUA,.64);star(x,-23,8,AQUA);star(x,-23,4,pearl)}
      }
    }
  }
  hero(t,knight);
}
function arsenal(t){
  back(closeArsenal,P?'继续':'返回');
  titleRule('骑士武库',31,18);
  const left=P?P.weapon:weaponIndex,right=P?P.offhand:offhandIndex;
  const [move,body]=technique(left,right),k=menuIndex;
  if(P){
    const h=hot(521,14,108,26,()=>switchMode('cards',cardOrder.indexOf(skillKind())));
    caption('V    技能卡  ·  '+g.cards.length,609,27,10,h?pearl:brass,'right');
  }
  for(let i=0;i<gear.length;i++){
    const x=84+i%3*86,y=94+Math.floor(i/3)*78;
    const lit=k===i,mark=i===left||i===right,c=i===right?AQUA:brass;
    hot(x-42,y-35,84,77,()=>{menuIndex=i;equipWeapon(i)},'opt'+i);
    if(lit||mark){
      glow(x,y,42,lit?'#a65c32':c,lit?.53:.19);
      lozenge(x,y,35,31,lit?pearl:c);lozenge(x,y,34,30,lit?'#452934':'#172032');
      lozenge(x,y,30,27,lit?'#261c28':'#141520');
      if(lit)for(const d of [-1,1])facet(x+d*34,y,3);
    }else{lozenge(x,y,33,28,'#453446');lozenge(x,y,32,27,'#171420')}
    weaponIcon(i,x,y,51,-.73);
    caption(i+1,x-30,y-20,10,mark?c:vellum,'center',fontNum,700);
    if(mark)caption(i===left?'左':'右',x+28,y-19,9,c,'center',displayFace,700);
    caption(gear[i].name,x,y+32,10.7,lit?pearl:mark?c:vellum,'center',displayFace,600);
  }
  lozenge(310,176,1,114,'#9e755656');facet(310,176,4);
  if(!glass)glass=buffer(236,134,()=>rosette(118,67,61,['#101022','#332235','#78423e','#d08246']));
  fade(.48,()=>blit(glass,344,49));
  disc(462,180,96,'#080912',6);line(366,178,558,178,bronze);line(385,180,539,180,'#5c4040');
  at(437,178,1.42,1.42,()=>demonstrate(k,t));
  caption(gear[k].style,462,197,13,pearl,'center',displayFace,700);
  caption(gear[k].info,462,216,9.7,vellum);
  fade(.64,()=>feather(351,232,224,brass));
  inscription(move,462,254,15,'#ffda8b',2.5,700);
  caption(gear[left].name+'   ×   '+gear[right].name,462,276,10,AQUA);
  caption(body,462,296,9.7,pearl);
  const how=[left,right].includes(HOOK)?'按住钩锁瞄准，挂住后按另一手': [left,right].includes(SHIELD)?'先攻击再举盾，或弹反后接攻击':'一手出招，青色光条耗尽前用另一手';
  caption(how,170,307,9.5,brass);
  foot('左键 / J   装主手       右键 / U   装副手       X   互换       T   钩铳       G   钩枪       Enter   '+(P?'继续战斗':'返回标题'));
}
function showInventory(){
  titleRule('武器与技能');back(resume);
  caption('本局已获得 '+g.cards.length+' 张技能卡     ·     Q 或鼠标中键施放技能',320,63,9.2,brass);
  const i=cardOrder[menuIndex],spell=skillBook[i],color=spell?.color||brass;
  lozenge(255,195,1,118,'#b99e725e');facet(255,195,3);
  for(const [idx,j] of cardOrder.entries()){
    const y=92+idx*30,lit=i===j,all=runes.filter(m=>m[1]===j),owned=all.filter(m=>owns(m[2]));
    hot(42,y-15,192,30,()=>menuIndex=idx,'opt'+idx);
    if(lit){
      fade(.33,()=>feather(52,y-14,184,'#d7a05f'));
      glow(75,y,28,color,.19);facet(43,y,4);
      fade(.33,()=>feather(52,y+14,184,'#d7a05f'));
    }
    if(j!==4)weaponIcon(j,74,y,30);else seal(74,y,11,brass);
    caption(j===4?'通用技能卡':gear[j].name,100,y,11,lit?pearl:vellum,'left',displayFace,lit?700:500);
    if(j!==4&&(j===P.weapon||j===P.offhand))caption(j===P.weapon?'左键':'右键',158,y,8,brass,'left');
    caption(owned.length+' / '+all.length,224,y,9.3,lit?pearl:vellum,'right',fontNum,600);
  }
  const list=runes.filter(m=>m[1]===i&&owns(m[2]));
  const title=spell?.name||'通用技能卡';
  caption(title,292,104,15,pearl,'left',displayFace,600);
  caption(spell?.info||'所有武器共享这些效果',292,127,9.7,vellum,'left');
  if(spell)caption('冷却 '+skillDelay()+' 秒',573,104,9.4,brass,'right');
  fade(.58,()=>feather(292,145,302,brass));
  if(list.length){
    list.forEach(([name,k,id,desc],j)=>{
      const y=165+26*j;
      at(304,y,.37,.37,()=>sigil(id,k,color));
      caption(name,326,y,10.3,pearl,'left',displayFace,600);
      caption(desc,400,y,9.2,vellum,'left');
    });
  }else{
    seal(434,207,13,'#8d7559');
    caption('尚未获得'+(spell?'这把武器的':'')+'技能卡',434,241,10,'#b8afa2');
    caption('靠近紫色卡牌，按 R 挑选',434,262,9,dusk);
  }
  foot('↑ ↓ 或滚轮   翻阅        1 至 7   查看武器        8   通用技能卡        V   武库        B   返回战斗');
}
