'use strict';
// The two halves of an area have their own living enemies, movers and collectibles.
// Only the half the player is currently in advances. The run and player are shared.
const cryptNames=['誓火兵库','殉道者墓室','禁书回廊','锁龙深井'];
const areaFields='length rise minCam ceiling gates traps exit links lifts plats devices enemies total liftTime doors loot blocks slopes ladders pendulums lever inside'.split(' ');
const captureArea=()=>Object.fromEntries(areaFields.map(k=>[k,g[k]]));
const otherSeals=()=>g.other?g.other.enemies.filter(e=>e.keeper&&e.hp>0):[];
const remaining=()=>seals().length+otherSeals().length;
const areaName=()=>g.inside?cryptNames[g.stage]:atlas[g.stage].name;
const deckY=i=>FLOOR-156*i;
function resetBuilding(){
  Object.assign(g,{doors:[],loot:[],blocks:[],slopes:[],ladders:[],pendulums:[],lever:null});
}
function stairs(x,y,xx,yy){
  const p={x:Math.min(x,xx),w:abs(xx-x),y:x<xx?y:yy,end:x<xx?yy:y,slope:true};
  g.slopes.push(p);
}
const heightOn=(s,x)=>mix(s.y,s.end,clamp((x-s.x)/s.w));
function supply(kind,x,y,amount=0){
  g.loot.push({kind,x,y,amount,taken:false});
}
function makeDistricts(){
  resetBuilding();g.inside=false;g.other=null;
  if(g.stage===4){
    for(const [x,l] of [[316,2],[800,4],[1186,0]])supply('heal',x,floorAt(l),22);
    return;
  }
  const X=x=>g.flipped?g.length-x:x;
  const anchor=(x,l)=>{
    const y=floorAt(l);
    if(!l)return {x:X(x),y};
    const candidates=g.plats.filter(p=>p.y===y&&p.style!=='lift');
    const dx=p=>abs(p.x+p.w/2-X(x));
    const best=candidates.sort((a,b)=>dx(a)-dx(b))[0];
    return {x:clamp(X(x),best.x+29,best.x+best.w-29),y};
  };
  const entrances=[
    [[365,0],[1054,6],[2269,9]],
    [[339,17],[1214,5],[2154,13]],
    [[1385,0],[1038,10],[1685,17]],
    [[2154,0],[915,10],[1200,17]]
  ][g.stage];
  g.doors=entrances.map(([x,l],id)=>({...anchor(x,l),id}));
  const goods=[
    [[181,0],[1321,2],[2050,7],[471,0],[726,4],[1216,7],[1700,0],[1948,11],[2477,1]],
    [[202,17],[690,4],[1962,5],[590,12],[1130,16],[2094,6],[1350,0],[2236,14],[1090,10]],
    [[1589,1],[500,7],[1912,19],[1160,0],[280,8],[2260,8],[1270,14],[2568,0],[1510,18]],
    [[1932,2],[1589,16],[1920,23],[1970,0],[889,5],[1620,12],[410,16],[1350,20],[1640,24]]
  ][g.stage];
  goods.forEach(([x,l],i)=>{
    const p=anchor(x,l);supply(i<3?'card':'heal',p.x,p.y,18);
  });
  // Long stone runs allow a grounded approach. Drop through to use the lower road.
  const routes=[
    [[444,0,615,3],[660,3,781,5],[1529,8,1760,10],[1996,5,2228,3]],
    [[445,13,600,11],[1900,11,1655,9],[540,1,276,3]],
    [[1550,0,1770,2],[1240,2,945,4],[1120,10,1392,13],[2160,9,1846,11]],
    [[2080,1,1560,3],[548,9,1100,11],[1888,8,2290,11],[1040,17,664,18]]
  ][g.stage];
  for(const [x,l,xx,ll] of routes)stairs(X(x),floorAt(l),X(xx),floorAt(ll));
  // Give the entrance hall clear headroom for the arch, instead of two hanging ledges.
  if(g.stage===0)g.plats=g.plats.filter(p=>!((p.level===1&&p.x<400)||(p.level===2&&p.x>300&&p.x<500)));
  populateLedges();g.total++;
  const surface=captureArea();
  createVault(g.stage);
  g.other=captureArea();Object.assign(g,surface);
}
function createVault(k){
  resetBuilding();
  const high=[2,3,3,4][k],w=[1510,1620,1800,1430][k];
  Object.assign(g,{inside:true,length:w,rise:high*156+104,minCam:-high*156-30,ceiling:deckY(high)-108,
    gates:[],traps:[],exit:null,links:[],lifts:[],plats:[],devices:[],enemies:[],liftTime:0});
  const box=(x,y,width,h,type='slab')=>{
    const b={x,y,w:width,h,type,solid:true,open:false};g.blocks.push(b);return b;
  };
  const floor=(a,b,n)=>box(a,deckY(n),b-a,22);
  const wall=(x,n,type='stone')=>box(x,deckY(n+1)+22,32,134,type);
  const secret=(x,n)=>{const b=wall(x,n,'cracked');b.strength=2};
  const grill=(x,n,leverX,l)=>{
    wall(x,n,'grille');g.lever={x:leverX,y:deckY(l),pulled:false};
  };
  const ladder=(x,n)=>{
    // Every rung opens onto a pass-through hatch in a gap between stone slabs.
    const h={x,y:deckY(n+1),foot:deckY(n)};
    g.ladders.push(h);g.plats.push({x:x-26,y:h.y,w:52,style:'hatch'});
  };
  const ramp=(x,l,xx,ll)=>stairs(x,deckY(l),xx,deckY(ll));
  const door=(x,l)=>g.doors.push({x,y:deckY(l),id:g.doors.length});
  const card=(x,l)=>supply('card',x,deckY(l));
  const potion=(x,l)=>supply('heal',x,deckY(l),24);
  const blade=(x,l)=>g.pendulums.push({x,y:deckY(l)-128,phase:x*.012});
  const patrol=(type,x,n,a,b,keeper=false)=>{
    const p={x:a,w:b-a,y:deckY(n)};
    const e=spawnEnemy(type,x,p.y,p);e.keeper=keeper;
    if(keeper){e.hp=e.maxHp=round(e.hp*1.29);e.scale*=1.08}
  };
  if(k===0){
    door(78,0);door(1420,0);door(131,2);
    floor(393,1074,1);floor(1126,1280,1);ladder(1100,0);
    floor(0,585,2);ramp(151,0,393,1);ramp(818,1,585,2);
    secret(440,0);grill(1010,0,515,1);
    card(592,0);card(330,2);potion(410,1);potion(932,0);potion(1167,1);
    patrol('duelist',1184,1,1126,1280);patrol('acolyte',313,2,170,557);
    patrol('spear',881,1,642,1054,true);patrol('hound',796,0,663,1000);
    patrol('blade',481,2,224,565);blade(1270,0);
  }else if(k===1){
    door(94,3);door(1176,2);door(102,0);
    floor(0,496,3);floor(548,813,3);ladder(522,2);
    floor(272,704,2);floor(756,1288,2);ladder(730,1);
    floor(611,946,1);floor(998,1620,1);ladder(972,0);
    ramp(1288,2,1540,1);ramp(611,1,369,0);
    secret(1152,0);grill(866,0,839,2);
    card(1374,0);card(662,3);potion(352,2);potion(1154,1);potion(295,0);
    patrol('colossus',1393,0,1203,1590);patrol('duelist',394,2,293,639);
    patrol('wheel',640,0,418,849,true);patrol('archer',1050,2,860,1140);
    patrol('blade',890,1,630,938);blade(1372,1);blade(672,0);
  }else if(k===2){
    door(905,0);door(116,2);door(1620,3);
    floor(0,478,1);floor(530,685,1);ladder(504,0);
    floor(1110,1344,1);floor(1396,1800,1);ladder(1370,0);
    ramp(868,0,685,1);ramp(929,0,1110,1);
    floor(0,292,2);floor(344,1452,2);ladder(318,1);
    ramp(1677,1,1452,2);floor(880,1196,3);floor(1248,1800,3);ladder(1222,2);
    ramp(651,2,880,3);secret(390,0);grill(591,1,1513,1);
    card(184,0);card(968,3);potion(634,0);potion(1512,0);potion(517,2);
    patrol('wyrm',1137,0,1020,1326);patrol('acolyte',1044,3,896,1190);
    patrol('shield',895,2,730,1175,true);patrol('blade',221,1,70,456);
    patrol('hound',1388,2,1260,1445);patrol('archer',1510,3,1310,1640);
    blade(649,2);blade(1137,2);
  }else{
    door(112,0);door(1302,2);door(168,4);
    floor(0,357,1);floor(409,1098,1);ladder(383,0);ramp(1325,0,1098,1);
    floor(251,851,2);floor(903,1430,2);ladder(877,1);
    floor(0,472,3);floor(524,1122,3);ladder(498,2);
    floor(0,716,4);floor(768,915,4);ladder(742,3);
    ramp(1122,3,1340,2);ramp(42,1,251,2);
    secret(271,3);grill(675,1,202,1);
    card(105,3);card(671,0);potion(592,1);potion(625,4);potion(964,2);
    patrol('duelist',1227,0,836,1410);patrol('colossus',265,3,45,456);
    patrol('guard',929,3,792,1112,true);patrol('archer',758,2,596,832);
    patrol('wheel',830,0,518,1120);blade(850,1);blade(363,2);
  }
}
function nearObject(){
  const close=(o,d)=>o&&P.ground&&abs(P.x-o.x)<d&&abs(P.y-o.y)<24;
  const card=g.loot.find(o=>!o.taken&&o.kind==='card'&&close(o,32));
  if(card)return card;
  if(!g.lever?.pulled&&close(g.lever,34))return g.lever;
  return g.doors.find(o=>close(o,31));
}
function changeSide(d){
  resetTraversal();P.attackBuffer=0;
  const old=captureArea();
  Object.assign(g,g.other);g.other=old;
  g.shots=[];g.arts=[];g.rings=[];g.echoes=[];g.bolts=[];P.link=null;g.ghosts=[];g.effects=[];g.labels=[];g.hazards=[];g.transit=.35;
  const arrival=g.doors[d.id];
  Object.assign(P,{x:arrival.x,y:arrival.y,vx:0,vy:0,guard:0,dash:0,roll:0,attack:null,plunge:false,
    ground:true,platform:null,inv:.65,cast:null,climb:null,attackBuffer:0,jumpBuffer:0,drop:0,link:null,techTimer:0});
  g.cam=clamp(P.x-W/2,0,g.length-W);
  g.camY=clamp(P.y-207,g.minCam,0);
  buildTerrain();g.flash=.16;cue('pad');notify(areaName(),1);
}
function interact(){
  if(!tap('KeyR')||g.clear>=0)return false;
  const obj=nearObject();if(!obj)return false;
  if(obj.kind==='card')offerCards(obj);
  else if(obj===g.lever){
    obj.pulled=true;
    for(const b of g.blocks)if(b.type==='grille')b.open=true;
    kick(3,.065);cue('smash');notify('铁闸升起  ·  捷径已开',2);
  }else if(!g.transit)changeSide(obj);
  return true;
}
function strikeWall(x,y,dir,range,heavy){
  for(const b of g.blocks){
    if(b.open||b.type!=='cracked'||y<b.y||y>b.y+b.h)continue;
    const dx=(b.x+b.w/2-x)*dir;
    if(dx<0||dx>range+16)continue;
    b.strength-=heavy?2:1;
    burst(b.x+b.w/2,y,GOLD,11);cue('smash');kick(3,.046);
    if(b.strength<=0){b.open=true;notify('石墙坍塌  ·  发现密室',1.7)}
  }
}
function crossesBlock(x,y,X,Y){
  for(const b of g.blocks){
    if(b.open||Math.max(x,X)<b.x||Math.min(x,X)>b.x+b.w||Math.max(y,Y)<b.y||Math.min(y,Y)>b.y+b.h)continue;
    let t0=0,t1=1;
    for(const [pos,v,l,r] of [[x,X-x,b.x,b.x+b.w],[y,Y-y,b.y,b.y+b.h]]){
      if(!v)continue;
      let a=(l-pos)/v,c=(r-pos)/v;
      t0=Math.max(t0,Math.min(a,c));t1=Math.min(t1,Math.max(a,c));
    }
    if(t0<=t1)return true;
  }
  return false;
}
function walls(p,oldX){
  for(const b of g.blocks){
    if(b.open||p.y<=b.y+.1||p.y-33>=b.y+b.h||p.x+7<=b.x||p.x-7>=b.x+b.w)continue;
    if(b.type==='slab'&&p.platform?.slope&&p.y<=b.y+9)continue;
    p.x=oldX<=b.x+b.w*.5?b.x-7:b.x+b.w+7;p.vx=0;p.dash=0;
  }
}
function vaultMotion(p,prev,oldX,wasGround,riding,surface){
  for(const b of g.blocks){
    if(b.open||p.x+6<=b.x||p.x-6>=b.x+b.w)continue;
    if(prev<=b.y+.1&&p.y>=b.y&&b.y<surface){
      surface=b.y;p.platform=b;
    }else if(prev-33>=b.y+b.h-.1&&p.y-33<b.y+b.h){
      p.y=b.y+b.h+33;p.vy=0;
    }
  }
  if(!p.drop&&p.vy>=0){
    for(const s of g.slopes){
      const y=heightOn(s,p.x);
      if(p.x<s.x-4||p.x>s.x+s.w+4)continue;
      const follow=wasGround&&(riding===s||riding?.solid&&abs(prev-heightOn(s,oldX))<7);
      if((follow||prev<=heightOn(s,oldX)+.8&&p.y>=y)&&y<=surface){
        surface=y;p.platform=s;if(follow)p.y=y;
      }
    }
  }
  return surface;
}
function climbStep(dt){
  const vertical=+down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  if(!P.climb&&!P.flight&&!P.hook&&vertical&&!P.stun&&!P.roll&&!P.dash&&!P.plunge&&!P.guard){
    P.climb=g.ladders.find(a=>abs(P.x-a.x)<17&&P.y>=a.y-2&&P.y<=a.foot+2&&
      (vertical<0?P.y>a.y+1:P.y<a.foot-1))||null;
  }
  const a=P.climb;if(!a)return false;
  if(P.stun||tap('Space','KeyJ','Mouse0','KeyQ','Mouse1','KeyU','Mouse2')){
    P.climb=null;P.coyote=.06;return false;
  }
  P.x=a.x;P.attack=null;P.vx=P.vy=0;P.ground=false;P.platform=null;
  P.step+=dt*13*vertical;
  P.y=clamp(P.y+vertical*135*dt,a.y,a.foot);
  if(P.y===a.y||P.y===a.foot){
    P.climb=null;P.ground=true;P.airJump=true;P.coyote=.09;
  }
  return true;
}
function pendulum(a){
  const f=sin(g.liftTime*2.25+a.phase)*.82;
  return {x:a.x+sin(f)*105,y:a.y+cos(f)*105};
}
function dungeonStep(){
  for(const a of g.pendulums){
    const b=pendulum(a);
    const close=abs(P.x-b.x)<20&&abs(P.y-20-b.y)<28;
    if(close&&!a.near)receive(11,Math.sign(P.x-b.x)||1,null,null,true);
    a.near=close;
  }
  if(P.hp<=0)return;
  for(const s of g.loot){
    if(s.taken||s.kind!=='heal'||P.hp>=P.maxHp||abs(P.x-s.x)>18||abs(P.y-s.y)>28)continue;
    s.taken=true;repair(s.amount);cue('heal');label(P.x,P.y-44,'治愈','#80ffd1');
  }
}
