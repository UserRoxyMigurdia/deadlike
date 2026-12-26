'use strict';
// Exercise the actual rendering branches without a window, GPU, audio or external packages.
// Chrome is still needed to inspect typography and artwork.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const noop=()=>{};
const gradient={addColorStop:noop};
function canvas(){
  const ctx=new Proxy({
    globalAlpha:1,createLinearGradient:()=>gradient,createRadialGradient:()=>gradient,
    measureText:s=>({width:s.length*9})
  },{get:(o,k)=>k in o?o[k]:noop});
  return {getContext:()=>ctx,style:{},addEventListener:noop};
}
const root=path.resolve(__dirname,'..');
const context={console,assert,document:{querySelector:canvas,createElement:canvas,addEventListener:noop},
  window:{addEventListener:noop},requestAnimationFrame:noop,readSetting:(_k,d)=>d,writeSetting:noop,
  cue:noop,muted:false,toggleSound:noop};
vm.createContext(context);
const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,file] of page.matchAll(/<script src="(src\/\w+\.js)">/g)){
  if(file==='src/sound.js')continue;
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
function exercise(){
  const key=k=>{onKey(k);draw()};
  Math.random=seeded(18);
  key('KeyH');key('Escape');key('KeyB');key('Digit4');key('Enter');
  key('Enter');assert.equal(P.weapon,3);
  key('KeyB');assert.equal(menuIndex,3);key('ArrowDown');assert.equal(menuIndex,6);key('ArrowUp');assert.equal(menuIndex,3);
  key('KeyV');key('Digit8');assert.equal(menuIndex,7);key('ArrowDown');assert.equal(menuIndex,0);key('Escape');assert.equal(P.weapon,3);
  for(let i=0;i<5;i++){
    g.stage=i;newArea();draw();
    for(let j=0;j<(i===4?1:2);j++){
      if(j)changeSide(g.doors[0]);
      draw();
      // After leaving the arch no proximity prompt or temporary hint masks the ordinary HUD.
      g.started=true;g.timeIn=10;g.hintTime=0;
      P.x=122;P.y=FLOOR;P.ground=false;P.vx=400;
      P.artCD=.3;P.guardCD=.1;P.rollCD=.1;P.cool=4;
      g.combo=2;g.comboTime=1;draw();
      pointer.x=591;pointer.y=24;draw();
      key('Tab');key('KeyV');key('Escape');
      pointer.x=32;pointer.y=324;draw();
      const slot=buttons.find(b=>122>=b.x&&122<b.x+b.w&&290>=b.y&&290<b.y+b.h);
      assert.ok(slot);slot.fn();draw();
      pointer.x=-1;draw();key('Escape');key('KeyH');key('Escape');key('Escape');
      assert.ok(active());
    }
  }
  g.cards=runes.map(r=>r[2]);
  key('KeyB');for(let i=1;i<=9;i++){
    key('Digit'+i);assert.equal(P.weapon,i-1);
    for(let j=0;j<52;j++){clock+=.034;draw()}
  }
  key('KeyV');for(let i=1;i<=8;i++)key('Digit'+i);
  key('KeyB');
  for(const [name,list] of [['reward',mods],['draft',runes]]){
    for(let i=0;i<list.length;i+=3){
      switchMode(name);g[name==='reward'?'choices':'offers']=list.slice(i,i+3);
      draw();key('ArrowRight');key('ArrowLeft');assert.equal(menuIndex,0);
    }
  }
  startRun();g.enemies=[];g.started=true;
  // Render all derived weapon poses, including transitioning out of the opener.
  for(const key of Object.keys(techniques).map(Number)){
    const i=Math.floor(key/10),j=key%10;
    setHands(i,j);prime(i);
    if(canStrike(j)){
      P.attack=null;attack(j);
      for(const f of [-.3,0,.46,.82,1.21]){
        const a=P.attack;a.elapsed=a.wind+f*a.active;
        const p=pose(a);assert.ok(Object.values(p).every(Number.isFinite));
        at(0,0,1,1,()=>hero(clock,P));trail(P);
      }
    }
    follow(key,j);tickLinks(.04);draw();
    for(let n=0;n<8;n++){tickLinks(.08);effects()}
    g.bolts=[];g.rings=[];g.echoes=[];g.effects=[];
  }
  assert.equal(g.linksMade,36);
  switchMode('lost');draw();switchMode('victory');draw();
  console.log('Passed HUD, controls, all surface and vault maps, menus, weapon skills, rewards and 36 rendered techniques.');
}
vm.runInContext('('+exercise.toString()+')()',context);
