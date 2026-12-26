'use strict';
const soundtrack=new Audio('assets/rush.mp3');
soundtrack.loop=true;soundtrack.volume=.25;
let soundCtx,noiseWave,fxBus;
function readSetting(name,def){
  try{return JSON.parse(localStorage.getItem('rush.'+name))??def}catch{return def}
}
function writeSetting(name,value){
  try{localStorage.setItem('rush.'+name,JSON.stringify(value))}catch{}
}
let muted=readSetting('muted',false),unlocked=false;
function wakeSound(){
  if(muted)return;
  if(!soundCtx&&window.AudioContext){
    soundCtx=new AudioContext();
    fxBus=soundCtx.createGain();fxBus.gain.value=.38;
    const limiter=soundCtx.createDynamicsCompressor();
    limiter.threshold.value=-9;limiter.knee.value=4;limiter.ratio.value=12;
    limiter.attack.value=.002;limiter.release.value=.12;
    fxBus.connect(limiter);limiter.connect(soundCtx.destination);
    noiseWave=soundCtx.createBuffer(1,soundCtx.sampleRate,soundCtx.sampleRate);
    const w=noiseWave.getChannelData(0);for(let i=0;i<w.length;i++)w[i]=rnd(-1,1);
  }
  if(soundCtx?.state==='suspended')soundCtx.resume().catch(()=>{});
  if(!unlocked||soundtrack.paused){soundtrack.play().catch(()=>{});unlocked=true}
}
function toggleSound(){
  muted=!muted;writeSetting('muted',muted);
  if(muted)soundtrack.pause();else{wakeSound();cue('select')}
}
function sweep(type,from,to,duration,gain,wait=0){
  if(!soundCtx||muted)return;
  const ctx=soundCtx,t=ctx.currentTime+wait,env=ctx.createGain(),noise=type==='noise';
  let src;
  if(noise){
    src=ctx.createBufferSource();src.buffer=noiseWave;
    const filter=ctx.createBiquadFilter();filter.type='lowpass';
    filter.frequency.setValueAtTime(from,t);filter.frequency.exponentialRampToValueAtTime(to,t+duration);
    src.connect(filter);filter.connect(env);
  }else{
    src=ctx.createOscillator();src.type=type;src.frequency.setValueAtTime(from,t);src.frequency.exponentialRampToValueAtTime(to,t+duration);src.connect(env);
  }
  env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(gain,t+.006);
  env.gain.exponentialRampToValueAtTime(.0001,t+duration);env.connect(fxBus);
  src.start(t);src.stop(t+duration+.02);
}
function cue(kind,power=0){
  switch(kind){
    case 'weave':sweep('triangle',270,1390,.15,.12);sweep('sine',810,402,.25,.105,.062);break;
    case 'chain':for(let i=0;i<4;i++)sweep('noise',8500,890,.048,.125,i*.031);break;
    case 'cannon':sweep('noise',7270,108,.33,.66);sweep('sine',163,29,.38,.48);sweep('triangle',118,27,.24,.25);sweep('noise',1930,190,.18,.25,.112);sweep('square',522,315,.057,.041,.257);break;
    case 'latch':sweep('noise',6200,663,.11,.32);sweep('triangle',1430,779,.18,.16);break;
    case 'reel':
      sweep('noise',240,5300,.14,.42);sweep('noise',6100,211,.36,.37,.095);
      for(let i=0;i<5;i++)sweep('square',380+i*95,120,.029,.032,i*.024);
      break;
    case 'pierce':sweep('noise',8000,890,.21,.4);sweep('sine',1360,266,.19,.13);break;
    case 'finish':
      sweep('sine',123,27,.21,.39);sweep('noise',2600,80,.21,.37);
      for(let i=0;i<4;i++)sweep('noise',8900-i*1380,456,.06+i*.022,.24,.022+i*.034);
      sweep('triangle',370+power*80,1160,.25,.068,.052);break;
    case 'heal':sweep('sine',470,707,.24,.1);sweep('sine',707,940,.28,.09,.12);break;
    case 'wind':sweep('noise',241,1695,.51,.21);sweep('sine',69,160,.43,.11);break;
    case 'swing':sweep('noise',2784,80,.32,.44);sweep('triangle',201,40,.28,.25);break;
    case 'raise':sweep('triangle',582,1380,.096,.11);break;
    case 'roll':sweep('noise',1510,90,.32,.31);sweep('sine',112,42,.19,.15);break;
    case 'parry':case 'perfect':
      sweep('noise',8600,510,.13,.37);
      for(let n of [1040,1592,2390])sweep('sine',n,n*.98,kind==='perfect'?.59:.24,.14);
      if(kind==='perfect')sweep('triangle',230,1100,.33,.17,.054);
      break;
    case 'evade':sweep('noise',940,5860,.24,.28);sweep('sine',1290,371,.41,.14);break;
    case 'select':sweep('triangle',640,1080,.085,.09);break;
    case 'dash':sweep('noise',4500,130,.26,.32);sweep('triangle',540,62,.19,.19);break;
    case 'jump':sweep('triangle',165,550,.15,.095);break;
    case 'pad':sweep('noise',360,7800,.42,.27);sweep('triangle',212,960,.32,.16);break;
    case 'ult':sweep('sawtooth',85,820,.65,.085);sweep('noise',1850,100,.75,.38);break;
    case 'attack':sweep('noise',5300+power*750,150,.14+.04*power,.24);sweep('triangle',430,62,.14,.15);break;
    case 'hit':sweep('noise',9800,550,.17,.32);sweep('sine',170,35,.22,.33);sweep('triangle',1380+power*135,450,.13,.08);break;
    case 'smash':sweep('sine',175,22,.4,.53);sweep('noise',7000,140,.44,.43);break;
    case 'hurt':sweep('sawtooth',220,38,.3,.16);sweep('noise',1450,250,.24,.29);break;
    case 'danger':sweep('square',360,570,.12,.046);break;
    case 'win':for(let i=0;i<3;i++)sweep('triangle',460+i*210,520+i*210,.34,.17,i*.08);break;
    case 'dead':sweep('sawtooth',230,30,1,.09);sweep('noise',1200,70,.95,.4);break;
  }
}
