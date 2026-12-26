'use strict';
// Standalone logic checks. Neither the arena generation nor combat needs a display.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const context={console,assert,document:{querySelector(){return {getContext(){return {scale(){}}}}}},
  readSetting:(n,v)=>v,writeSetting(){},buildLandscape(){},buildTerrain(){},cue(){},pointer:{},menuIndex:0,buttons:[]};
vm.createContext(context);
for(const file of ['pixels.js','game.js','map.js','vault.js','skills.js','links.js','traversal.js','hunt.js','combat.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/',file),'utf8'),context,{filename:file});



// Navigate between altars through walking, jumping, rolls and rune inputs.
// No position, cooldown, stats or damage overrides during these full runs.
function pilot(){
  let stage=-1,nodes=[],moves=[],target,goal,from;
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const add=(c)=>{pending.add(c);held.add(c)};
  const ground=()=>nodes.find(n=>P.platform&&n.p===P.platform)||
    nodes.filter(n=>!n.p&&n.y===P.y).sort((a,b)=>dist(a,P)-dist(b,P))[0];
  let rooms=[],insideLast=false;
  function enterVault(){
    let a=seals()[0];

    rooms=[
      [[515,1,'lever'],a,[502,1],[78,0,'exit']],
      [[522,3],[522,2,'down'],[839,2,'lever'],[730,2],[730,1,'down'],[972,1],[972,0,'down'],a,[972,0],[972,1,'up'],[730,1],[730,2,'up'],[522,2],[522,3,'up'],[94,3,'exit']],
      [[1513,1,'lever'],[1690,1],[1417,2],a,[116,2,'exit']],
      [[383,0],[383,1,'up'],[202,1,'lever'],[877,1],[877,2,'up'],[498,2],[498,3,'up'],a,[742,3],[742,4,'up'],[168,4,'exit']]
    ][g.stage];
  }
  function walkVault(){
    const goal=rooms[0],e=goal.hp!==undefined;
    if(!e&&goal.id===undefined){
      const [x,l,act]=goal;
      goal.x=x;goal.y=deckY(l);goal.act=act;
    }
    const dx=goal.x-P.x,dy=goal.y-P.y,gap=abs(dx);
    if(!e&&gap<11&&abs(dy)<3&&P.ground){
      if(goal.act==='exit'||goal.id!==undefined){if(!g.transit)add('KeyR')}
      else if(goal.act==='lever'&&!g.lever.pulled)add('KeyR');
      else rooms.shift();
    }else if(e&&goal.hp<=0)rooms.shift();
    else if(!e&&gap<16&&['down','up'].includes(goal.act)){
      if(!P.stun)held.add(goal.act==='up'?'KeyW':'KeyS');
    }else{
      if(gap>(e?17:7))held.add(dx>0?'KeyD':'KeyA');
      if(dy>7&&P.platform?.slope&&gap<360){add('Space');held.add('KeyS')}
    }
    if(!P.climb&&g.enemies.some(a=>a.hp>0&&abs(a.x-P.x)<80&&abs(a.y-P.y)<40)){
      held.add('KeyJ');
      for(const a of g.enemies)if(abs(a.y-P.y)<39&&a.wind>0&&a.wind<.044&&abs(a.x-P.x)<117)add('KeyU');
    }
    for(const s of g.shots)if(!s.friendly&&abs(s.x-P.x)<27&&abs(P.y-17-s.y)<22)add('KeyU');
    update(STEP);
  }
  function plan(){
    nodes=g.plats.filter(p=>p.style!=='lift').map(p=>({x:p.x+p.w/2,y:p.y,w:p.w/2,p}));
    for(let x=48;x<g.length;x+=80)if(!g.gates.some(a=>abs(a.x-x)<35))nodes.push({x,y:FLOOR,w:44});
    for(const a of g.gates)for(let d of [-1,1])nodes.push({x:a.x+d*42,y:FLOOR,w:44});
    for(const a of nodes){
      a.to=[];
      for(const b of nodes){
        if(a===b||b.y<a.y-2*STEP_HEIGHT)continue;
        if(abs(a.x-b.x)>a.w+b.w+(b.y>a.y+110?0:62))continue;
        if(g.gates.some(d=>(a.x-d.x)*(b.x-d.x)<0&&a.y>d.y&&b.y>d.y&&!(a.y===FLOOR&&b.y===FLOOR)))continue;
        a.to.push([b,dist(a,b)+26+(b.y<a.y-STEP_HEIGHT-1?34:0)]);
      }
    }
    for(const pair of g.links){
      const near=point=>nodes.filter(n=>n.y===point.y).sort((a,b)=>dist(a,point)-dist(b,point))[0];
      const [a,b]=pair.map(near);
      a.to.push([b,50,pair[0]]);b.to.push([a,50,pair[1]]);
    }
    goal=null;target=null;stage=g.stage;
    moves=[...seals(),g.exit];
    if(stage===2){
      let [left,right,high,exit]=moves;
      moves=abs(left.x-high.x)<abs(right.x-high.x)?[right,left,high,exit]:[left,right,high,exit];
    }
    if(stage===4)moves=[g.enemies[0]];
  }
  function routeTo(goal){
    let start=goal.platform?nodes.find(n=>n.p===goal.platform):nodes.filter(n=>!n.p).sort((a,b)=>dist(a,goal)-dist(b,goal))[0];
    for(const n of nodes){n.next=n.rune=null;n.cost=Infinity}
    start.cost=0;
    for(let i=0;i<nodes.length;i++){
      let change=false;
      for(let a of nodes)for(let [b,cost,rune] of a.to){
        if(b.cost+cost<a.cost){a.cost=b.cost+cost;a.next=b;a.rune=rune;change=true}
      }
      if(!change)break;
    }
  }
  return function controls(){
    if(mode==='reward'){
      let best=['heal','heart','power','wave','haste','dashHit'].find(m=>g.choices.some(c=>c[2]===m));
      choose(Math.max(0,g.choices.findIndex(c=>c[2]===best)));
    }
    if(mode==='draft'){takeCard(0);return}
    if(!active())return;
    if(g.inside||otherSeals().length){
      if(g.stop>0){update(STEP);return}
      if(!g.inside)rooms=[g.doors[0]];
      else if(!insideLast)enterVault();
      insideLast=!!g.inside;

      held.clear();walkVault();return;
    }
    insideLast=false;
    if(stage!==g.stage)plan();
    if(g.stop>0||g.clear>=0){update(STEP);return}
    held.clear();
    const boss=stage===4;
    while(moves[0]?.hp<=0)moves.shift();
    if(moves[0]!==goal){
      goal=moves[0];if(goal&&!boss)routeTo(goal);target=null;
    }
    if(!goal){update(STEP);return}
    if(boss)target=goal;
    else if(P.ground){
      let a=ground();
      if(a?.next?.p&&a.y===a.next.y&&abs(P.x-a.next.x)<15)a=a.next;
      if(!a)a=nodes.filter(n=>Number.isFinite(n.cost)).sort((a,b)=>dist(P,a)-dist(P,b))[0];
      target=a.rune||a.next||goal;from=a;
    }
    if(!target)target=goal;
    const dx=target.x-P.x,dy=target.y-P.y,gap=abs(dx);
    const dir=gap>(target===goal&&goal.hp?19:9)?Math.sign(dx):0;
    const up=from&&target.y<from.y;
    if(dir)held.add(dir>0?'KeyD':'KeyA');
    if(!boss&&!P.stun&&!P.guard&&!P.roll){
      if(P.ground&&from.rune&&gap<24)add('KeyR');
      else if(P.ground&&from.rune){
      }else if(P.ground&&target!==goal){
        const edge=(from.x-P.x)*Math.sign(dx)+from.w;
        if((dy>32&&(gap<target.w-21||edge<5)||P.platform?.slope&&dy>0)&&P.platform){
          held.add('KeyS');add('Space');
        }else if((dy<0||dy===0&&from.p&&abs(from.x-target.x)>from.w+target.w+7)&&(gap<93||edge<14))add('Space');
      }else if(!P.ground&&P.airJump&&P.vy>=-24&&(dy<0||gap>68&&up))add('Space');
      if(P.ground&&P.y===FLOOR&&g.gates.some(a=>a.tunnel&&abs(P.x-a.x)<47&&(P.x-a.x)*dx<0))add('ShiftLeft');
    }
    if(boss&&!P.cool&&gap>110)add('KeyL');
    if(boss&&P.weapon===0&&gap<69&&!P.artCD&&!goal.barrier&&!goal.wind)add('KeyQ');
    if(boss||g.enemies.some(a=>abs(P.x-a.x)<85&&abs(P.y-a.y)<42))held.add('KeyJ');
    for(let a of g.enemies){
      if(abs(P.y-a.y)>42||abs(P.x-a.x)>129||['brand','sickle','shot','barrage'].includes(a.action))continue;
      if((a.wind>0&&a.wind<.043)||(a.swing&&!a.contact&&abs(P.x-a.x)<50))add('KeyU');
    }
    for(let s of g.shots)if(!s.friendly&&abs(P.x-s.x)<26&&abs(P.y-18-s.y)<25)add('KeyU');
    if(boss&&pending.has('KeyU')){
      const projectile=g.shots.find(s=>!s.friendly&&abs(P.x-s.x)<26&&abs(P.y-18-s.y)<25);
      const face=projectile?-Math.sign(projectile.vx):Math.sign(goal.x-P.x);
      held.delete('KeyA');held.delete('KeyD');held.add(face<0?'KeyA':'KeyD');
    }
    for(let h of g.hazards)if(h.delay<.068&&h.delay>0&&abs(P.x-h.x)<h.width+4&&P.ground)add('ShiftLeft');
    update(STEP);
  }
}

// No lifts, dashes, teleporters or buffs are needed for this reachability bound.
// Model a tunnel roll as connecting the floor spans. Exclude edges through pillars.
function checkRoute(){
  const floor={x:0,y:FLOOR,w:g.length};
  const fixed=[floor,...g.plats.filter(p=>p.style!=='lift')];
  const accessible=new Set([floor]);
  for(const p of accessible)for(const q of fixed){
    if(accessible.has(q)||abs(p.y-q.y)>STEP_HEIGHT*2)continue;
    if(Math.max(q.x-p.x-p.w,p.x-q.x-q.w)>62)continue;
    const left=p.x+p.w/2,right=q.x+q.w/2;
    if(p!==floor&&g.gates.some(a=>(a.x-left)*(a.x-right)<0&&Math.min(p.y,q.y)>a.y))continue;
    accessible.add(q);
  }
  const objectives=[P,...seals(),g.exit].filter(Boolean);
  for(let o of objectives){
    assert.ok(accessible.has(o.platform||floor),'seed '+g.seed+' stage '+g.stage+' inaccessible '+o.x+' / '+o.y);
    assert.ok(!g.gates.some(a=>abs(o.x-a.x)<a.half&&a.y<o.y));
  }
  for(const end of g.links.flat()){
    assert.ok(fixed.some(p=>accessible.has(p)&&p.y===end.y&&end.x>=p.x+19&&end.x<=p.x+p.w-19));
  }
}
function checks(){
  const steps=n=>{for(let i=0;i<n&&active();i++)update(STEP)};
  const press=k=>{pending.add(k);held.add(k)};
  Math.random=seeded(44);
  startRun();
  const types=new Set();
  for(let i=0;i<250;i++){
    g.stage=i%5;newArea();
    assert.equal(g.devices.length,g.stage===4?1:2);
    for(const d of g.devices){
      assert.ok(d.x>0&&d.x<g.length);
    }
    if(g.stage<4){
      assert.ok(g.length>=2460&&g.plats.length>=40);
      assert.equal(seals().length,[2,3,3,4][g.stage]);
      assert.equal(g.exit.y,floorAt([8,0,20,26][g.stage]));
      assert.equal(P.y,floorAt(g.stage===1?17:0));
      assert.ok(g.lifts.length>=2&&g.links.length>=2);
      checkRoute();
      for(const pair of g.links){
        for(const [a,b] of [pair,pair.slice().reverse()]){
          Object.assign(P,{x:a.x,y:a.y,ground:true,platform:null});
          g.transit=0;pending.add('KeyR');moveLifts(STEP);pending.clear();movePlayer(STEP);
          assert.ok(abs(P.x-b.x)<1&&abs(P.y-b.y)<1&&P.ground);
          assert.ok(P.y-g.camY>=60&&P.y-g.camY<300);
        }
      }
    }
    if(g.stage<4){
      assert.equal(remaining(),g.total);assert.equal(otherSeals().length,1);
      assert.equal(g.doors.length,3);assert.equal(g.other.doors.length,3);
      assert.equal(g.loot.length,9);assert.equal(g.other.loot.length,5);
      const seed=g.seed;
      for(const d of g.doors){
        const a=d.y===FLOOR||g.plats.some(p=>p.y===d.y&&p.x<=d.x&&d.x<=p.x+p.w);
        assert.ok(a,'unsupported door in '+seed);
        changeSide(d);
        assert.ok(g.inside&&nearObject()?.id===d.id);
        assert.ok(g.blocks.length&&g.ladders.length&&g.pendulums.length&&g.lever);
        assert.equal(g.seed,seed);
        changeSide(g.doors[d.id]);
        assert.ok(!g.inside&&nearObject()?.id===d.id);
      }
    }
    for(let e of g.enemies)types.add(e.type);
  }
  assert.equal(types.size,14);
  startRun();steps(500);assert.equal(P.hp,90);assert.equal(g.time,0);
  assert.equal(multiplier(0),1);assert.equal(multiplier(450),1);
  press('KeyD');steps(50);assert.equal(P.vx,178);press('KeyK');steps(1);
  assert.ok(P.dash>0&&P.dashes===0&&P.inv===0);
  press('KeyL');steps(1);assert.ok(P.over===1.35&&P.inv===0);
  startRun();press('Space');steps(15);assert.ok(P.airJump);press('Space');steps(15);assert.ok(!P.airJump);
  press('KeyS');press('KeyJ');steps(1);assert.ok(P.plunge);steps(23);assert.ok(P.ground);
  const duel=type=>{
    startRun();g.enemies=[];g.started=true;
    let e=spawnEnemy(type,P.x+32,FLOOR);
    e.cool=5;return e;
  };
  const swing=e=>{e.action='rush';e.swing=.2;e.dir=-1;steps(1)};
  let e=duel('blade');press('KeyU');steps(19);swing(e);
  assert.equal(P.hp,90);assert.equal(g.parries,1);assert.equal(g.perfect,0);assert.ok(e.stun>.2);
  e=duel('blade');press('KeyU');steps(36);swing(e);
  assert.ok(P.hp<90);assert.equal(g.parries,0);
  e=duel('blade');swing(e);press('KeyU');steps(1);assert.ok(P.hp<90);
  e=duel('shield');P.rollCD=.54;press('KeyU');steps(4);swing(e);
  assert.ok(!e.shield&&P.riposte>0&&e.stun>.8&&P.rollCD===0&&g.perfect===1);
  press('ShiftLeft');steps(14);assert.ok(P.roll>0&&P.riposte>0);
  e=duel('archer');e.x=e.home=212;launch(e,Math.PI,200);
  steps(63);press('Mouse2');steps(6);assert.ok(g.shots[0].reflected&&g.shots[0].vx>0);
  steps(68);assert.ok(e.hp<=0&&P.hp===90);
  e=duel('blade');P.dashes=0;press('ShiftLeft');steps(4);swing(e);
  assert.ok(P.hp===90&&g.evades===1&&P.dashes===1&&P.riposte>0);
  duel('mage');press('KeyU');steps(2);dangerZone(P.x,25,0,true);steps(1);assert.ok(P.hp<90);
  duel('wheel');press('ShiftLeft');steps(20);dangerZone(P.x,25,0,true);steps(1);
  assert.ok(P.hp===90&&g.evades===0);
  duel('blade');P.x=g.gates[0].x-40;press('KeyD');steps(20);
  assert.ok(P.x<g.gates[0].x);press('ShiftLeft');steps(46);
  assert.ok(P.x>g.gates[0].x+32);
  startRun();g.stage=4;newArea();let boss=g.enemies[0];
  hit(boss,3000,3,1);monster(boss,STEP);assert.ok(boss.anger&&boss.barrier>0&&g.hazards.length===5);
  hit(boss,3000,3,1);assert.equal(boss.hp,boss.maxHp/2);
  startRun();press('KeyD');hurt(110,-1);steps(22);assert.equal(mode,'lost');

  for(const kind of [2,3]){
    const stats=arms[kind];
    const strike=delta=>{
      e=duel('shield');P.weapon=kind;press('KeyJ');steps(Math.ceil((stats.wind+delta)/STEP));
    };
    e=duel('archer');e.x=e.home=P.x+420;P.weapon=kind;
    press('KeyJ');steps(Math.floor((stats.wind-.08)/STEP));held.delete('KeyJ');
    const opening=P.attack.power,release=P.attack.wind;
    press('KeyK');steps(12);
    assert.ok(P.attack.started&&P.attack.wind===release&&P.attack.power===opening&&P.attack.range===stats.range);
    strike(-.09);swing(e);assert.ok(P.hp<90&&!g.parries);
    strike(.006);swing(e);assert.ok(g.perfect===1&&g.parries===1&&!e.shield&&P.attack.parried&&P.hp===90);
    steps(60);assert.ok(e.hp<=e.maxHp-54-stats.damage,'keep swinging after deflect');
    strike(.006);swing(e);held.clear();pending.add('KeyJ');steps(91);
    assert.ok(P.attack&&P.attack.wind<stats.wind&&P.riposte===0,'buffer riposte during heavy follow-through');
    strike(stats.active*.42);swing(e);assert.ok(g.perfect===0&&g.parries===1&&P.hp===90);
    strike(.01);e.x=e.home=P.x+160;launch(e,Math.PI,235);g.shots[0].x=P.x+38;steps(1);
    assert.ok(g.parries===1&&g.perfect===1&&g.shots[0].reflected&&g.shots[0].vx>0);
    steps(120);assert.ok(e.hp<e.maxHp);
    strike(.01);dangerZone(P.x,25,0,true);steps(1);assert.ok(P.hp<90&&!g.parries);
    strike(.01);e.x=P.x-20;e.dir=1;e.action='rush';e.swing=.2;steps(1);assert.ok(P.hp<90&&!g.parries);
    e=duel('archer');e.x=e.home=P.x+220;P.weapon=kind;press('KeyJ');steps(1);while(swingPhase(P.attack)<.91)steps(1);
    launch(g.enemies[0],Math.PI,220);g.shots[0].x=P.x+8;steps(1);assert.ok(P.hp<90&&!g.parries);
  }
  for(const kind of [0,1,2,3]){
    duel('guard');P.weapon=kind;attack();let base=P.attack;
    P.vx=MAX_SPEED;P.chain=0;attack();assert.ok(P.attack.power===base.power&&P.attack.range===base.range&&P.attack.wind===base.wind);
    if(kind<2){steps(2);swing(g.enemies[0]);assert.ok(!g.parries&&P.hp<90)}
  }
  startRun();
  const lift=g.lifts[0];Object.assign(P,{x:lift.x+lift.w/2,y:lift.y,platform:lift,ground:true});
  let reached=false;
  for(let n=0;n<680;n++){
    moveLifts(STEP);movePlayer(STEP);updateView(STEP);
    if(lift.y===lift.top&&P.y===lift.y)reached=true;
  }
  assert.ok(reached&&g.camY<0,'ride a lift for five levels');
  // Pick up supplies, switch weapons and cast using the actual input queue.
  startRun();
  P.x=181;press('KeyR');steps(1);
  assert.equal(mode,'draft');assert.equal(new Set(g.offers).size,3);
  assert.equal(g.offers[0][1],0);
  let picked=g.offers[0];takeCard(0);
  assert.ok(owns(picked[2])&&g.pedestal.taken);
  const potion=g.loot.find(o=>o.kind==='heal'&&o.y===FLOOR);
  P.x=potion.x;dungeonStep();assert.ok(!potion.taken);
  P.hp=60;dungeonStep();assert.equal(P.hp,78);assert.ok(potion.taken);
  dungeonStep();assert.equal(P.hp,78);
  for(const k of [0,1,2,3,6,7,8]){
    const target=duel('guard');target.hp=target.maxHp=450;
    press('Digit'+(k+1));steps(1);assert.equal(P.weapon,k);
    press('KeyQ');steps(1);assert.equal(P.weapon,k);assert.ok(P.artCD>4);
    const cd=P.artCD;press('KeyQ');steps(12);assert.ok(P.artCD<cd);
    steps(52);assert.ok(target.hp<450,'skill hit for '+k);
    const lock=P.artCD;P.wheel=1;steps(1);
    assert.equal(P.weapon,(k+1)%9);assert.ok(P.artCD>0&&P.artCD<=lock);
    P.wheel=-1;steps(1);assert.equal(P.weapon,k);
  }
  startRun();g.started=true;g.cards=runes.map(m=>m[2]);P.hp=52;
  for(let k=0;k<4;k++){
    P.artCD=0;equipWeapon(k);P.x=80;P.vx=0;P.face=1;
    const foe=spawnEnemy('shield',P.x+47,FLOOR);foe.cool=4;foe.hp=foe.maxHp=999;
    castArt();assert.ok(P.inv>0&&P.artCD===3.8);
    steps(150);assert.ok(foe.hp<999);
    g.enemies=[];g.shots=[];
  }
  assert.ok(P.hp>52);
  // Inspect a breakable passage from both sides and verify saved room state.
  startRun();changeSide(g.doors[0]);
  let crack=g.blocks.find(b=>b.type==='cracked'),gate=g.blocks.find(b=>b.type==='grille');
  assert.ok(blockedByGate(409,275,504,275)&&blockedByGate(458,224,458,78));
  strikeWall(414,277,1,50,false);assert.equal(crack.open,false);
  strikeWall(414,277,1,50,false);assert.ok(crack.open&&!blockedByGate(409,275,504,275));
  assert.ok(blockedByGate(990,275,1070,275));
  P.x=g.lever.x;P.y=g.lever.y;pending.add('KeyR');interact();pending.clear();
  assert.ok(gate.open&&!blockedByGate(990,275,1070,275));
  const count=remaining();changeSide(g.doors[2]);assert.equal(P.x,g.doors[2].x);
  changeSide(g.doors[0]);assert.ok(g.lever.pulled&&g.blocks.includes(crack)&&crack.open);
  assert.equal(count,remaining());
  console.log('Passed 250 layouts, 600 round trips, doors, walls, levers, loot, skill cards and cooldowns.');
  console.log('Passed 250 layouts, fixed-platform routes, all rune pairs, player movement, armor, roll, both parries, projectiles, four weapons and boss phase.');
  {
  // Neither the pointer nor the hand holding a weapon should change ordinary combat direction.
  pointer.x=0;pointer.y=160;
  e=duel('blade');press('Mouse0');steps(2);assert.equal(P.attack.dir,1);assert.equal(P.face,1);
  e=duel('blade');press('Mouse2');steps(1);swing(e);assert.equal(g.perfect,1);
  e=duel('blade');e.x=P.x-22;press('Mouse2');steps(1);e.action='rush';e.dir=1;e.swing=.2;steps(1);
  assert.equal(g.parries,0);assert.ok(P.hp<90);
  for(let k=0;k<4;k++){
    e=duel('guard');equipWeapon(k,1);press('Mouse2');steps(2);
    assert.equal(P.guard,0);assert.equal(P.attack.kind,k);assert.equal(P.attack.dir,1);
    held.clear();steps(2);press('KeyQ');steps(1);assert.equal(P.cast.dir,1);
  }
  e=duel('guard');equipWeapon(SHIELD);press('Mouse0');steps(1);swing(e);assert.equal(g.perfect,1);
  startRun();press('KeyG');steps(1);assert.deepEqual([P.weapon,P.offhand],[HOOK,1]);
  press('KeyX');steps(1);assert.deepEqual([P.weapon,P.offhand],[1,HOOK]);
  press('KeyG');steps(1);assert.deepEqual([P.weapon,P.offhand],[HOOK,1]);
  // Cast against actual terrain, release, and launch in both slot orders.
  for(const reverse of [false,true]){
    const enemy=duel('blade');enemy.x=enemy.home=282;
    setHands(reverse?1:HOOK,reverse?HOOK:1);
    const rope=reverse?'Mouse2':'Mouse0',spear=reverse?'Mouse0':'Mouse2';
    pointer.x=535;pointer.y=225;press(rope);steps(68);
    assert.equal(P.hook.state,'aim');assert.ok(P.hook.hit&&P.hook.charge===1);
    held.delete(rope);steps(2);assert.equal(P.hook.state,'flying');steps(42);assert.equal(P.hook.state,'latched');
    const target=P.hook.x;assert.ok(target>478);pointer.x=0;
    press(rope);steps(7);held.delete(rope);assert.ok(P.flight>0&&P.vx>790&&!P.hook);
    press(spear);steps(18);assert.ok(P.attack.lance&&P.attack.dir===1);
    assert.ok(enemy.hp<=0&&P.streak===1&&P.fury>2&&g.kills===1);
    assert.ok(g.effects.some(o=>o.type==='shard')&&g.effects.some(o=>o.type==='fracture'));
  }
  for(let k=0;k<4;k++){
    duel('guard');setHands(HOOK,k);pointer.x=535;pointer.y=225;
    press('Mouse0');steps(68);held.delete('Mouse0');steps(44);press('Mouse0');steps(5);
    press('Mouse2');steps(1);assert.equal(P.attack.kind,k);assert.ok(P.attack.tech===pairKey(HOOK,k)&&P.flight>0);
  }
  duel('blade');setHands(HOOK,1);pointer.x=535;pointer.y=225;
  press('Mouse0');steps(2);held.delete('Mouse0');steps(30);assert.ok(!P.hook);
  const gate=g.gates[0];P.x=gate.x-161;pointer.x=gate.x+50;pointer.y=P.y-60;
  const stop=hookRay(1);assert.ok(stop.hit&&stop.x<=gate.x-gate.half);
  const platform=g.lifts[0];
  P.hook={state:'latched',x:platform.x+30,y:platform.y,offset:0,anchor:platform};
  P.x=platform.x-40;P.y=platform.y;platform.y-=12;moveAnchor(P.hook);
  assert.equal(P.hook.y,platform.y);
  changeSide(g.doors[0]);assert.equal(P.hook,null);assert.equal(P.flight,0);
  startRun();g.enemies=[];P.x=g.gates[0].x-34;press('KeyW');steps(50);
  assert.ok(P.grip&&P.y<FLOOR-60);press('Space');steps(1);
  assert.ok(!P.grip&&P.vx<0&&P.vy<0&&P.airJump);
  startRun();g.enemies=[];P.x=g.gates[0].x-34;press('KeyW');steps(264);
  assert.ok(P.y<=g.gates[0].y&&P.x>g.gates[0].x-34);
  startRun();g.enemies=[];press('Space');let highest=P.y;
  for(let t=0;t<100;t++){steps(1);highest=Math.min(P.y,highest)}
  assert.ok(FLOOR-highest>87&&FLOOR-highest<94);
  startRun();g.started=true;g.enemies=[];press('KeyD');steps(45);
  for(let i=0;i<4;i++)hit(spawnEnemy('blade',P.x+34,P.y),500,2,1);
  assert.ok(P.vx>285&&P.streak===3&&P.fury===2.4);
  held.clear();steps(360);assert.equal(P.streak,0);
  for(const type of ['wyrm','duelist','acolyte','colossus']){
    const foe=duel(type);foe.cool=0;steps(1);assert.ok(foe.wind>0);steps(185);
    assert.ok(foe.cool>0||foe.swing>0||foe.wind>0);
  }
  const healer=duel('acolyte'),patient=spawnEnemy('guard',P.x+93,FLOOR);
  patient.hp=30;healer.cool=0;steps(128);assert.equal(patient.hp,47);
    // Use the real input buffer in both slot orders. A shield opens on parry,
    // a grapnel on terrain contact, and every striking weapon at its active frame.
    const names=new Set();
    for(let i=0;i<gear.length;i++)for(let j=i+1;j<gear.length;j++)for(const swap of [false,true]){
      const [a,b]=swap?[j,i]:[i,j],key=pairKey(a,b);
      assert.ok(techniques[key]);names.add(techniques[key][0]);
      duel('guard');g.enemies=[];setHands(a,b);
      const waitFor=(fn,n,what)=>{
        while(!fn()&&n-->0)steps(1);
        assert.ok(fn(),'pair '+a+' -> '+b+' '+what);
      };
      const click=k=>{press(k);steps(1);held.delete(k)};
      const castHook=(k,second)=>{
        pointer.x=P.x+75-g.cam;pointer.y=P.y-20-g.camY-9;
        press(k);steps(66);held.delete(k);
        waitFor(()=>P.hook?.state==='latched',79,'hook landed');
        if(second)click(k);
      };
      if(a===SHIELD){
        click('Mouse0');const enemy=spawnEnemy('guard',P.x+28,P.y);
        swing(enemy);g.enemies=[];
      }else if(a===HOOK)castHook('Mouse0',false);
      else click('Mouse0');
      waitFor(()=>P.link?.from===a,101,'no opener');
      if(b===HOOK){
        if(a===CANNON){steps(66)}
        castHook('Mouse2',true);
      }else click('Mouse2');
      waitFor(()=>g.linksMade===1,173,'no technique');
      assert.equal(P.techName,techniques[key][0]);
      steps(72);assert.equal(g.linksMade,1);assert.ok(Number.isFinite(P.x+P.y));
    }
    assert.equal(names.size,36);
    duel('guard');g.enemies=[];setHands(CANNON,MOON);P.x=357;
    press('Mouse0');steps(24);held.clear();
    assert.ok(P.recoil&&P.vx< -570&&P.vy< -240&&!P.ground);
    steps(63);assert.ok(P.x<241);
    steps(170);assert.equal(P.link,null);
    press('Mouse2');steps(45);assert.equal(g.linksMade,0);
    duel('blade');g.enemies=[];setHands(HOOK,CANNON);
    pointer.x=P.x+50;pointer.y=P.y-26;
    const nearAim=hookRay(1);assert.ok(nearAim.hit&&nearAim.x>450);
    pointer.x=P.x+450;pointer.y=P.y-74;
    const farAim=hookRay(1);assert.ok(abs(nearAim.x-farAim.x)<.01&&abs(nearAim.y-farAim.y)<.01);
    press('Mouse0');steps(66);held.clear();steps(4);
    assert.ok(P.hook.state==='flying'&&P.hook.x<nearAim.x);
    pointer.x=2;pointer.y=6;press('Mouse2');steps(2);held.clear();
    assert.ok(P.hook.queued&&!P.attack);
    steps(30);assert.equal(P.attack.tech,56);assert.ok(!P.flight);
    steps(20);assert.ok(P.flight&&P.vx>900&&!P.recoil&&g.linksMade===1);
    assert.ok(g.echoes.some(o=>o.style==='bomb'&&abs(o.x-nearAim.x)<9));
    console.log('Passed 36 distinct techniques in both hand orders, cannon launch, timed links, direction-only hook and pre-buffered discharge.');
  console.log('Passed dual slots, facing, shield, hook casts, moving targets, aerial attacks, kills, climbing and new enemies.');
  }
  for(let kind=0;kind<arms.length;kind++){
    Math.random=seeded(22+kind);weaponIndex=kind;startRun();
    const tick=pilot(),visited=new Set();
    let top=0,usedRune=false;
    const rooms=new Set();
    for(let n=0;n<120*280&&(active()||mode==='reward'||mode==='draft');n++){
      tick();visited.add(g.stage);if(g.inside)rooms.add(g.stage);
      if(g.transit>0)usedRune=true;
      if(g.stage===3)top=Math.max(top,(FLOOR-P.y)/STEP_HEIGHT);
      assert.ok(P.x>=15&&P.x<=g.length-15&&P.y>=g.ceiling&&P.y<=FLOOR);
      if(P.y-g.camY>300||P.y-g.camY<63)assert.fail('camera lost player');
      for(let label of g.labels)assert.doesNotMatch(label.s,/\d/);
    }
    if(mode!=='victory')console.log({kind,stage:g.stage,x:P.x,y:P.y,inside:g.inside,hp:P.hp,t:g.time,seals:remaining()});
    assert.equal(mode,'victory');assert.equal(visited.size,5);assert.equal(rooms.size,4);assert.equal(P.weapon,kind);
    assert.ok(top>25&&usedRune&&g.perfect>0);assert.equal(new Set(g.mods).size,4);
    console.log(arms[kind].name,'completed 5 stages including 4 vaults in',round(g.time),'simulation seconds with',g.perfect,'perfect parries.');
  }
}
vm.runInContext(pilot.toString()+';'+checkRoute.toString()+';('+checks.toString()+')()',context);
