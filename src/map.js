'use strict';
const STEP_HEIGHT=64;
const seals=()=>g.enemies.filter(e=>e.keeper&&e.hp>0);
const floorAt=level=>FLOOR-level*STEP_HEIGHT;
const atlas=[
  {width:2760, name:'古龙神庙',path:'攀上断阶，越过龙脊，前往东侧高台',height:14},
  {width:2480, name:'沉钟墓穴',path:'从悬棺间下潜，出口在墓穴底部',height:19},
  {width:3010, name:'圣烬大教堂',path:'探索左右两翼，再登上中央拱顶',height:22},
  {width:2460, name:'风暴龙巢',path:'沿浮岛折返攀登，龙门在最高处',height:27},
  {width:1400, name:'龙王祭坛',path:'击败烬冠古龙',height:6}
];
function createMap(){
  const k=g.stage,rand=seeded(g.seed),plan=atlas[k];
  g.length=plan.width;
  g.rise=plan.height*STEP_HEIGHT;
  g.minCam=-g.rise-26;g.ceiling=g.minCam+59;
  g.gates=[];g.traps=[];g.exit=null;g.links=[];g.lifts=[];
  const flipped=k>0&&k<4&&rand()<.5;
  g.flipped=flipped;
  const X=x=>flipped?g.length-x:x;
  const variant=rand()<.5;
  const pickType=(...types)=>types[Math.floor(rand(0,types.length))];
  const add=(x,l,w=165,style='ledge')=>{
    const p={x:round(X(x)-w/2),y:floorAt(l),w,style,level:l};
    g.plats.push(p);return p;
  };
  // Anchor platforms carry the objectives. Small variations affect only the
  // intermediate stones, so a bad roll cannot move an altar off its platform.
  const path=(list,style='ledge')=>list.map(([x,l,w])=>add(x+round(rand(-10,10)),l,w||round(rand(120,147)),style));
  const put=(type,x,p,keeper=false)=>{
    const e=spawnEnemy(type,X(x),p?p.y:FLOOR,p||null);
    e.keeper=keeper;
    if(keeper){e.hp=e.maxHp=round(e.hp*1.36);e.scale*=1.08}
    return e;
  };
  const shrine=(x,l,type,w=265)=>put(type,x,add(x,l,w,'altar'),true);
  const guard=(x,l,type,w=183)=>put(type,x,add(x,l,w,'bridge'));
  const gate=(x,l,tunnel=false)=>{
    const a={x:X(x),half:27,y:floorAt(l),tunnel};
    g.gates.push(a);return a;
  };
  function goal(x,l){
    const p=l?add(x,l,230,'portal'):null;
    g.exit={x:X(x),y:floorAt(l),platform:p};
  }
  function start(x,l){
    P.platform=l?add(x,l,264,'start'):null;
    P.x=X(x);P.y=floorAt(l);P.face=flipped?-1:1;
  }
  function link(x,l,xx,ll){
    const ends=[{x:X(x),y:floorAt(l)},{x:X(xx),y:floorAt(ll)}];
    g.links.push(ends);
  }
  function lift(x,l,h,offset=0){
    const p=add(x,l,128,'lift');
    Object.assign(p,{bottom:p.y,top:floorAt(h),offset});g.lifts.push(p);
  }
  const boost=(type,x,l)=>g.devices.push({x:X(x),y:floorAt(l)-(type==='ring'?33:0),type,cd:0});
  const trap=x=>g.traps.push({x:X(x),phase:rand(0,1.35)});
  if(k===0){
    // Open temple approach, a split in the aqueduct and a ridge above a sunken courtyard.
    start(92,0);put('blade',282);put('hound',1045);put('wheel',1830);
    path([[335,1],[477,2],[615,3],[707,4]]);
    shrine(867,5,'spear');gate(867,5,true);
    path([[1054,6],[1216,7],[1357,7,172],[1513,8],[1640,9],[1770,10]],'chain');
    shrine(1916,11,'guard',284);
    guard(1468,4,'archer');guard(1136,9,'moth');
    if(variant){
      // A belfry to the west, followed by a high, broken gallery.
      path([[140,2],[287,3],[482,4],[358,5],[193,6],[323,7],[498,8],[655,9],[802,10],[982,11],[1159,11],[1347,10],[1483,10],[1647,11]]);
      guard(512,6,'hound');guard(1424,12,pickType('moth','archer'));
    }else{
      path([[161,2],[252,4],[391,5],[548,6],[672,7],[818,8],[990,9],[1252,10],[1401,11],[1553,12],[1723,12]]);
      guard(523,8,pickType('blade','hound'));guard(1477,10,'raven');
    }
    path([[1220,1],[1321,2],[1406,3],[1572,5],[1475,6],[1731,3],[1938,2]]);
    path([[2110,10],[2269,9],[2411,8],[1970,5],[2110,4],[2232,3],[2345,2],[2477,1]]);
    guard(2050,7,'raven');goal(2591,8);
    lift(1074,1,6);lift(2430,2,8,2.3);
    link(577,0,variant?1216:1490,variant?7:4);link(1860,0,2190,10);
    boost('rail',650,0);boost('ring',1380,7);trap(1607);
  }else if(k===1){
    // Starting above the crypt makes long drops and the route back up equally important.
    start(268,17);goal(1243,0);
    path([[486,16],[647,15],[818,14],[995,15],[1167,16],[1356,16],[1510,15],[1682,14],[1875,15],[2050,16],[2226,16]],'chain');
    shrine(570,11,'wheel');shrine(2074,12,'shield');shrine(1750,4,'mage');
    path([[162,15],[290,14],[438,13],[589,12],[718,10],[813,9],[675,8],[521,7],[375,6],[242,5],[130,4],[268,3],[411,2],[545,1]]);
    path([[2124,15],[2236,14],[2154,13],[1920,11],[1735,10],[1641,9],[1801,8],[1967,7],[2094,6],[1962,5],[1601,3],[1495,2],[1410,1]]);
    if(variant){
      path([[820,12],[990,11],[1090,10],[1240,9,228],[1398,10],[1533,11],[1665,12],[1828,12]]);
      guard(1384,8,pickType('blade','spear'));
    }else{
      path([[813,13],[981,12],[1153,11],[980,10],[1114,9],[1390,9],[1512,10],[1665,11],[1846,12]]);
      guard(1390,11,'wheel');
    }
    guard(1698,6,pickType('moth','blade'));guard(458,15,'hound');
    path([[1058,8],[953,7],[871,6],[1050,5],[1214,5,205],[1380,6],[1520,7]]);
    guard(208,9,'raven');guard(1240,13,'archer');guard(2320,8,'moth');guard(690,4,'spear');
    put('blade',792);put('hound',2045);gate(948,7,true);gate(1530,7,true);
    lift(183,5,15);lift(2288,1,13,3);lift(1270,5,13,1.2);
    link(1155,0,1167,16);link(240,0,2055,16);trap(1862);
    boost('spring',620,0);boost('ring',810,14);
  }else if(k===2){
    // Nave with twin transepts, a bell shaft and an overhead loop.
    start(1495,0);goal(1501,20);
    shrine(251,8,'shield');shrine(2732,10,'mage');
    if(variant){
      shrine(1024,16,'spear');guard(1900,16,'guard',243);
      path([[1150,17],[980,18],[821,19],[1043,20]]);
    }else{
      shrine(1900,16,'spear');guard(1024,16,'guard',243);
      path([[1780,17],[1969,18],[2179,19],[1973,20]]);
    }
    for(let side of [-1,1]){
      const rel=(x,l,w)=>[1500+x*side,l,w];
      path([rel(154,1),rel(294,2),rel(421,3),rel(572,4),rel(717,5),rel(860,6),rel(1005,7)]);
      path([rel(759,8),rel(612,9),rel(460,10),rel(324,11),rel(184,12),rel(90,13)]);
      path([rel(206,14),rel(338,15),rel(620,15),rel(778,14),rel(935,13),rel(1071,12)]);
      path([rel(1355,1),rel(1230,2),rel(1129,3),rel(1223,4),rel(1332,5),rel(1237,6),rel(1124,7)]);
      put(side<0?'guard':'wheel',1500+side*469);
      guard(1500+side*950,10,side<0?'archer':'raven');
      guard(1500+side*304,6,side<0?'moth':'hound');
      gate(1500+side*716,5,true);lift(1500+side*817,1,9,side+1);
      trap(1500+side*1094);
    }
    path([[2668,8],[2810,9],[1685,17],[1510,18],[1321,19]]);
    guard(variant?1912:1100,19,'guard');guard(1610,15,pickType('moth','blade'));
    guard(576,4,'spear');guard(2392,4,'wheel');
    lift(1500,1,13,1.1);link(1530,0,1545,13);link(286,8,2662,10);
    boost('rail',1652,0);boost('ring',1570,18);
  }else if(k===3){
    // Counter-winding paths. Two ascending spirals trade sides at the midpoint.
    start(2243,0);goal(1218,26);
    shrine(395,6,'wheel');shrine(2073,12,'spear');shrine(449,18,'mage');shrine(1712,24,'guard');
    path([[2094,1],[1932,2],[1761,2],[1573,3],[1391,3],[1214,4],[1052,4],[889,5],[725,5],[585,6]],'chain');
    path([[204,7],[356,8],[543,9],[733,10],[915,10],[1102,11],[1283,11],[1474,12],[1659,12],[1868,12]],'chain');
    path([[2216,13],[2097,14],[1933,15],[1759,15],[1589,16],[1397,16],[1200,17],[1016,17],[840,18],[647,18]],'chain');
    path(variant?
      [[267,19],[443,20],[603,21],[748,22],[932,22],[1096,23],[1283,23],[1472,24],[1589,25],[1417,26]]:
      [[274,19],[445,20],[622,21],[454,22],[637,23],[804,24],[995,25],[1130,24],[1300,24],[1472,24],[1423,25]],'chain');
    guard(1240,7,pickType('blade','moth'));guard(1723,13,'hound');
    guard(variant?1005:710,19,pickType('wheel','spear'));
    path([[186,1],[338,2],[474,3],[315,4],[201,5],[765,7],[941,8],[1072,9],
      [1836,4],[1987,5],[2163,6],[2022,7],[1888,8],[2063,9],[2180,10],[2288,11],
      [1537,14],[1390,13],[1125,15],[960,14],[817,13],[671,12],[509,13],[371,14],[269,15],[410,16],[561,17]]);
    guard(856,3,'raven');guard(1528,8,'archer');guard(592,15,'moth');guard(1795,20,'raven');
    path([[1924,17],[2083,18],[1954,19],[1949,21],[2082,22],[1920,23],[725,20],[1346,20],[1498,21]]);
    put('hound',1752);put('spear',670);lift(617,2,10);lift(1720,6,16,1.6);lift(1116,16,23,2.5);
    link(265,0,variant?726:1853,variant?10:12);link(2278,0,variant?2204:351,variant?13:8);link(332,14,1478,24);
    boost('ring',1188,4);boost('ring',1112,23);trap(1306);
  }else{
    start(156,0);
    path([[167,1],[297,2],[446,3],[614,4],[787,4],[952,3],[1108,2],[1240,1]]);
    boost('rail',708,0);put('boss',682);
  }
  // Cut the ledges flush with the tower walls. A sliver protruding through
  // a wall at boot height could otherwise catch a long fall into the tunnel.
  for(const a of g.gates)for(const p of g.plats){
    if(p.y<=a.y||p.style==='lift'||p.x+p.w<=a.x-a.half||p.x>=a.x+a.half)continue;
    const end=p.x+p.w;
    if(p.x+p.w*.5<a.x)p.w=a.x-a.half-p.x;
    else{p.x=a.x+a.half;p.w=end-p.x}
  }
  // Intermediate ledges vary in width and offset. Keep each return point
  // comfortably inside a stationary platform, including in mirrored layouts.
  for(const d of g.links.flat()){
    if(d.y===FLOOR)continue;
    const candidates=g.plats.filter(p=>p.y===d.y&&p.style!=='lift');
    const fit=p=>clamp(d.x,p.x+24,p.x+p.w-24);
    const ledge=candidates.reduce((best,p)=>abs(fit(p)-d.x)<abs(fit(best)-d.x)?p:best);
    d.x=fit(ledge);
  }
  g.total=k===4?1:seals().length;
  g.cam=clamp(P.x-W/2,0,g.length-W);g.camY=clamp(P.y-227,g.minCam,0);
  g.liftTime=0;g.transit=0;makeDistricts();
}
function nearRune(){
  for(let [a,b] of g.links){
    for(const [here,there] of [[a,b],[b,a]]){
      if(abs(P.x-here.x)<31&&abs(P.y-here.y)<27&&P.ground)return there;
    }
  }
}
function moveLifts(dt){
  g.liftTime+=dt;g.transit=toZero(g.transit,dt);
  for(let p of g.lifts){
    const u=(g.liftTime+p.offset)%(2+2*(p.bottom-p.top)/87);
    p.y=p.bottom-clamp(Math.min(u-1,2+2*(p.bottom-p.top)/87-u)*87,0,p.bottom-p.top);
    if(P.platform===p&&P.ground)P.y=p.y;
  }
  if(tap('KeyR')&&!g.transit){
    const dst=nearRune();
    if(dst){
      resetTraversal();g.transit=.48;P.climb=null;P.x=dst.x;P.y=dst.y;P.platform=null;
      P.vx=P.vy=P.dash=P.roll=0;P.inv=.47;P.attack=null;
      g.cam=clamp(P.x-W/2,0,g.length-W);g.camY=clamp(P.y-213,g.minCam,0);
      g.flash=.23;circleFX(P.x,P.y-18,63,AQUA);cue('pad');
    }
  }
}
function blockedByGate(x0,y0,x1,y1){
  if(g.blocks.length&&crossesBlock(x0,y0,x1,y1))return true;
  for(const a of g.gates){
    if(Math.max(x0,x1)<a.x-a.half||Math.min(x0,x1)>a.x+a.half)continue;
    const f=clamp((a.x-x0)/(x1-x0||1)),y=mix(y0,y1,f);
    if(y>a.y+2&&y<FLOOR-(a.tunnel?26:0))return true;
  }
  return false;
}
function collideGates(p,oldX){
  if(g.blocks.length)walls(p,oldX);
  for(let a of g.gates){
    if(p.y<=a.y+1||abs(p.x-a.x)>a.half+7)continue;
    const dir=oldX<=a.x?-1:1;
    if(a.tunnel&&p.roll>0&&p.y>=FLOOR-3)continue;
    p.x=a.x+dir*(a.half+7);p.vx=0;p.dash=0;
  }
}
function updateView(dt){
  const target=clamp(P.x-W*.5+P.vx*.19,0,g.length-W);
  g.cam=clamp(mix(g.cam,target,1-Math.exp(-7*dt)),0,g.length-W);
  // A dead zone keeps ordinary hops from moving the entire screen.
  const lookDown=P.ground&&down('KeyS','ArrowDown')?89:0;
  const top=clamp(P.y-210+lookDown,g.minCam,0),y=g.camY;
  const desired=P.ground||P.y-y<117||P.y-y>261?top:y;
  g.camY=clamp(mix(y,desired,1-Math.exp(-6*dt)),Math.max(g.minCam,P.y-285),Math.min(0,P.y-68));
}
function objectives(dt){
  if(g.clear>=0){
    if((g.clear+=dt)>.67)winArea();
    return;
  }
  if(g.stage===4){
    if(g.enemies.length)return;
  }else{
    const remain=remaining();
    if(remain!==g.lastCount){
      g.lastCount=remain;
      if(!remain){notify('封印已解  ·  前往青色龙门',3.2);cue('win')}
      else notify('击破守印者  ·  还剩 '+remain+' 名',2);
    }
    if(g.inside||remain||abs(P.x-g.exit.x)>35||abs(P.y-g.exit.y)>40)return;
  }
  resetTraversal();g.clear=0;g.shots=[];g.hazards=[];g.stop=.1;g.flash=.15;
  clearInput();P.vx=P.dash=P.roll=0;
}
