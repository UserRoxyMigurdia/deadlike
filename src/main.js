'use strict';
weaponIndex=clamp(readSetting('weapon',0),0,gear.length-1);
offhandIndex=clamp(readSetting('offhand',SHIELD),0,gear.length-1);
if(offhandIndex===weaponIndex)offhandIndex=weaponIndex===SHIELD?0:SHIELD;
let clock=0,lastFrame=0,accumulator=0,wasHidden=false,frameSeconds=1/60;
let displayedMode='title',openedAt=0;
function toggleFull(){
  try{
    if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    else document.documentElement.requestFullscreen().catch(()=>{});
  }catch{}
}
function draw(){
  U.clearRect(0,0,W,H);buttons=[];
  if(!g)titleScene(clock);
  else{
    world(g.idleTime+g.timeIn);
    if(active())hud();
  }
  if(mode!==displayedMode){openedAt=clock;displayedMode=mode}
  if(!active()&&mode!=='title'){
    const alpha=1-.58*(1-clamp((clock-openedAt)*8))**2;
    C.save();U.save();C.globalAlpha=U.globalAlpha=alpha;
    overlay(clock);
    C.restore();U.restore();
  }
  const hovered=buttons.find(b=>pointer.x>=b.x&&pointer.x<b.x+b.w&&pointer.y>=b.y&&pointer.y<b.y+b.h);
  const aiming=active()&&(P.weapon===HOOK||P.offhand===HOOK);
  ui.style.cursor=hovered?'pointer':aiming?'none':'default';
  if(aiming&&!hovered&&pointer.x>=0){
    reticle(round(pointer.x),round(pointer.y));
  }
}
function tick(ms){
  const delta=Math.min(.066,(ms-lastFrame)*.001);
  lastFrame=ms;clock+=delta;frameSeconds=delta;
  accumulator+=delta;
  while(accumulator>=STEP){
    if(active())update(STEP);
    accumulator-=STEP;
  }
  draw();requestAnimationFrame(tick);
}
function onKey(code){
  if(code==='KeyM'){toggleSound();return}
  if(code==='KeyF'){toggleFull();return}
  if(code==='KeyZ'){held.add(code);return}
  if(mode==='inventory'||mode==='armory'){
    if(code==='KeyV'&&P){switchMode('cards',cardOrder.indexOf(skillKind()));return}
    if(['Escape','KeyP','KeyB','Enter','NumpadEnter','Space'].includes(code)){closeArsenal();return}
    if(code==='KeyG'||code==='KeyT'){preset(code==='KeyT'?CANNON:1);menuIndex=HOOK;return}
    if(code==='KeyX'){setHands(...(P?[P.offhand,P.weapon]:[offhandIndex,weaponIndex]));return}
    if(/^(Digit|Numpad)[1-9]$/.test(code)){menuIndex=Number(code.slice(-1))-1;equipWeapon(menuIndex,down('KeyZ')?1:0)}
    else if(['KeyJ','KeyU'].includes(code))equipWeapon(menuIndex,code==='KeyU'?1:0);
    else{
      const n={ArrowUp:-3,KeyW:-3,ArrowDown:3,KeyS:3,ArrowRight:1,KeyD:1,ArrowLeft:-1,KeyA:-1}[code];
      if(!n)return;
      menuIndex=(menuIndex+n+9)%9;cue('select');
    }
    pointer.x=-1;return;
  }
  if(mode==='cards'){
    if(code==='KeyV'){openInventory();return}
    if(['KeyB','Escape','Enter','KeyP'].includes(code)){resume();return}
    if(/^(Digit|Numpad)[1-8]$/.test(code))menuIndex=Number(code.slice(-1))-1;
    else if(['ArrowDown','KeyS','ArrowRight'].includes(code))menuIndex=(menuIndex+1)%8;
    else if(['ArrowUp','KeyW','ArrowLeft'].includes(code))menuIndex=(menuIndex+7)%8;
    else return;
    pointer.x=-1;cue('select');
    return;
  }
  if(mode==='map'){
    if(code==='KeyV'&&g.other)g.showOther=!g.showOther;
    if(['Tab','KeyP','Escape','Enter'].includes(code))resume();
    return;
  }
  if(active()){
    if(code==='KeyB'){openInventory();return}
    if(code==='KeyV'){switchMode('cards',cardOrder.indexOf(skillKind()));return}
    if(code==='Tab'){switchMode('map');cue('select');return}
    if(code==='Escape'||code==='KeyP'){pause();return}
    if(down('KeyZ')&&/^(Digit|Numpad)[1-9]$/.test(code))code='AltSlot'+code.slice(-1);
    pending.add(code);if(!code.startsWith('AltSlot'))held.add(code);return;
  }
  const card=mode==='reward'||mode==='draft';
  if(code==='Escape'||code==='KeyP'){
    if(mode==='draft')resume();
    else if(mode==='guide')switchMode(guideFrom);
    else if(mode==='pause')resume();
    else if(mode!=='title'&&mode!=='reward')showTitle();
    return;
  }
  if(mode==='guide'){if(['KeyH','Enter','Space'].includes(code))switchMode(guideFrom);return}
  if(mode==='title'&&code==='KeyB'){openWeapons();return}
  if(['title','pause'].includes(mode)&&code==='KeyH'){openGuide();return}
  if(mode==='title'){
    if(code==='KeyT'||code==='KeyG'){preset(code==='KeyT'?CANNON:1);return}
    if(code==='KeyX'){setHands(offhandIndex,weaponIndex);return}
    if(/^(Digit|Numpad)[1-9]$/.test(code)){
      const i=Number(code.slice(-1))-1;
      equipWeapon(i,down('KeyZ')?1:0);
      return;
    }
  }
  if(card&&/^(Digit|Numpad)[123]$/.test(code)){pickCard(Number(code.slice(-1))-1);return}
  const count=mode==='pause'?5:mode==='draft'?g.offers.length:card||mode==='title'?3:2;
  let delta=['ArrowDown','ArrowRight','KeyD','KeyS'].includes(code)?1:['ArrowUp','ArrowLeft','KeyA','KeyW'].includes(code)?-1:0;
  if(delta){
    menuIndex=(menuIndex+count+delta)%count;pointer.x=-1;cue('select');
  }
  if(['Enter','Space','KeyJ','NumpadEnter'].includes(code)){
    if(card)pickCard(menuIndex);
    else if(mode==='title')[startRun,openWeapons,openGuide][menuIndex]();
    else if(mode==='pause')[resume,openGuide,toggleSound,startRun,showTitle][menuIndex]();
    else [startRun,showTitle][menuIndex]();
  }
}
ui.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||!e.deltaY)return;
  e.preventDefault();
  const delta=Math.sign(e.deltaY);
  if(active()){P[down('KeyZ')?'wheelRight':'wheel']+=delta;return}
  if(mode==='title'){
    const right=down('KeyZ');equipWeapon(((right?offhandIndex:weaponIndex)+delta+9)%9,right?1:0);
  }else if(['draft','armory','reward','inventory','cards'].includes(mode)){
    onKey(delta>0?'ArrowRight':'ArrowLeft');
  }
},{passive:false});
ui.addEventListener('auxclick',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey||/^F\d/.test(e.code)||(e.code==='Tab'&&!active()&&mode!=='map'))return;
  e.preventDefault();
  if(!e.repeat){wakeSound();onKey(e.code)}
});
window.addEventListener('keyup',e=>held.delete(e.code));
function point(e){
  const b=ui.getBoundingClientRect();
  pointer.x=(e.clientX-b.left)*W/b.width;pointer.y=(e.clientY-b.top)*H/b.height;
  return buttons.find(a=>pointer.x>=a.x&&pointer.x<a.x+a.w&&pointer.y>=a.y&&pointer.y<a.y+a.h);
}
ui.addEventListener('pointermove',e=>{
  const btn=point(e);
  if(btn?.tag){const id=Number(btn.tag.slice(3));if(id!==menuIndex){menuIndex=id;cue('select')}}
});
ui.addEventListener('pointerleave',()=>{pointer.x=-1});
ui.addEventListener('contextmenu',e=>e.preventDefault());
ui.addEventListener('pointerdown',e=>{
  e.preventDefault();ui.focus();wakeSound();
  if(!buttons.length)draw();
  if(e.button===2&&mode==='draft'){resume();return}
  let a=point(e);
  if(active()&&P.hook&&P.hook.state!=='aim'&&hands[P.hook.slot][0]==='Mouse'+e.button){
    onKey('Mouse'+e.button);return;
  }
  if((mode==='armory'||mode==='inventory')&&e.button===2&&a?.tag){equipWeapon(+a.tag.slice(3),1);return}
  if(active()&&a?.alternate&&e.button===2){a.alternate();return}
  if(a&&e.button===0)a.fn();else if(active())onKey('Mouse'+e.button);
});
window.addEventListener('pointerup',e=>{
  if(active()&&(P.weapon===HOOK||P.offhand===HOOK))point(e);
  held.delete('Mouse'+e.button);
});
window.addEventListener('pointercancel',()=>{clearInput();if(P)P.hook=null});
window.addEventListener('blur',()=>{clearInput();pause()});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){wasHidden=!soundtrack.paused;soundtrack.pause();clearInput();pause()}
  else if(wasHidden&&!muted)wakeSound();
});
draw();requestAnimationFrame(tick);
