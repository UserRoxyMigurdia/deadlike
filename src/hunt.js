'use strict';
// Add patrols to separated, stationary ledges. Leave arrivals, lift routes and existing altars clear.
const patrolTypes=[
  ['duelist','wyrm','acolyte','duelist','colossus','wyrm'],
  ['acolyte','duelist','colossus','wyrm','duelist','acolyte'],
  ['colossus','acolyte','wyrm','acolyte','duelist','colossus','wyrm'],
  ['wyrm','duelist','colossus','wyrm','acolyte','duelist','wyrm','colossus']
];
function populateLedges(){
  const r=seeded(g.seed+493),start={x:P.x,y:P.y};
  const avoid=[start,g.exit,...g.doors,...g.links.flat()];
  const choices=g.plats.filter(p=>p.style!=='lift'&&p.style!=='altar'&&p.w>116)
    .map(p=>({p,x:p.x+p.w*.5,y:p.y,rank:r()})).sort((a,b)=>a.rank-b.rank);
  for(const type of patrolTypes[g.stage]){
    const site=choices.find(({x,y})=>{
      if(Math.hypot(x-start.x,y-start.y)<376)return false;
      if(g.gates.some(b=>abs(b.x-x)<90&&y>=b.y))return false;
      if(avoid.some(a=>Math.hypot(x-a.x,y-a.y)<112))return false;
      return !g.enemies.some(e=>Math.hypot(x-e.x,1.45*(y-e.y))<(e.keeper?186:147));
    });
    if(!site)break;
    spawnEnemy(type,site.x,site.y,site.p);
  }
}
function healerTarget(e){
  return g.enemies.filter(o=>o!==e&&o.hp>0&&o.hp<o.maxHp&&o.type!=='acolyte'&&
    Math.hypot(e.x-o.x,e.y-o.y)<174&&!blockedByGate(e.x,e.y-21,o.x,o.y-18))
    .sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0];
}
// A short ranged volley, a retreating fencer, a healer, and a shockwave guardian.
function newTactics(e,ready,dist,dy,dt){
  switch(e.type){
    case 'wyrm':
      e.vx=(dist>189?1:dist<91?-1:0)*e.dir*e.speed;
      e.y+=clamp(P.y-66+13*sin(g.timeIn*3+e.seed)-e.y,-78,78)*dt;
      if(ready&&dist<280)beginMove(e,'embers',.89);
      return true;
    case 'duelist':
      e.vx=(e.cool>.99?-1:dist>49?1:0)*e.dir*e.speed;
      if(ready&&dist<156&&abs(dy)<36)beginMove(e,'flurry',.56);
      return true;
    case 'acolyte':
      e.vx=dist<72?-e.dir*21:0;
      if(ready){
        e.ally=healerTarget(e);
        beginMove(e,e.ally?'mend':'orb',e.ally?.96:.83);
      }
      return true;
    case 'colossus':
      if(ready&&dist<183&&abs(dy)<46)beginMove(e,'rupture',1.04);
      return true;
  }
  return false;
}
function specialStrike(e){
  switch(e.action){
    case 'embers':
      for(let i=-1;i<=1;i++)launch(e,e.aim+i*.225,182+i*8);
      e.cool=2.56;break;
    case 'flurry':
      e.vx=366*e.dir;e.swing=.295;e.cool=1.64;cue('swing');break;
    case 'orb':
      launch(e,e.aim,145);e.cool=2.04;break;
    case 'mend':{
      const o=e.ally;
      if(o&&o.hp>0&&Math.hypot(o.x-e.x,o.y-e.y)<202&&!blockedByGate(e.x,e.y-19,o.x,o.y-18)){
        o.hp=Math.min(o.maxHp,o.hp+17);
        circleFX(o.x,o.y-18,24,'#9affbf');burst(o.x,o.y-18,'#92ffc0',12,.9);
      }
      e.ally=null;e.cool=3.12;break;
    }
    case 'rupture':
      e.vx=0;e.swing=.21;e.cool=1.82;
      circleFX(e.x,e.y,53,GOLD,.31);burst(e.x,e.y,GOLD,19);
      for(const d of [-1,1])launch(e,d===1?0:Math.PI,187,19*e.scale-8);
      if(abs(e.x-P.x)<295){cue('smash');kick(2.7)}
      break;
  }
}
function shatter(e,k,dir){
  const x=e.x,y=e.y-18*e.scale,major=e.keeper||e.type==='boss',force=1+k*.17;
  const r=seeded(g.kills*1051+g.seed);
  const col=e.type==='wyrm'||e.type==='moth'?'#9b467d':e.shield?'#48cad2':'#c03a48';
  // The fatal pose separates in staggered strips. Smaller shards obey gravity and bounce.
  g.effects.push({type:'fracture',x,y:e.y,dir,life:.34,duration:.34,force,
    body:{...e,ally:null,flash:0,wind:0,swing:0}});
  for(let j=0;j<(major?31:19);j++){
    const life=r(.32,.83),a=r(-1.44,.44),v=r(48,242)*force;
    g.effects.push({type:'shard',x:x+r(-6,6),y:y+r(-12,11),life,duration:life,
      vx:dir*(cos(a)*v-45),vy:sin(a)*v-46,side:r(1.5,4.4),spin:r(-15,15),floor:e.y,
      color:[col,'#601934',GOLD,'#592942','#ff6431',BONE][j%6]});
  }
  for(let j=0;j<14;j++)puff(x,y,dir*r(15,395)*force,r(-169,87),j%3?'#fa3845':'#fff0b9',r(1,3),r(.17,.38),350);
  // No auto-walk after a stationary kill. The bonus also applies to the next acceleration.
  P.streak=Math.min(3,P.streak+1);P.fury=2.4;
  if(!P.roll&&!P.stun&&!P.flight&&abs(P.vx)>20){
    P.vx=Math.sign(P.vx)*Math.max(abs(P.vx),Math.min(MAX_SPEED,abs(P.vx)+67));
    P.buff=Math.max(P.buff,.38);
  }
  for(let j=0;j<5;j++)g.effects.push({type:'soul',x,y,dir,seed:j,life:.33+j*.045,duration:.33+j*.045});
  kick(major?5.3:2.8+k*.54,major?.105:.057+k*.008);
  g.flash=Math.max(g.flash,major?.13:.052+k*.016);
  cue('finish',k);
}
function stepShard(o,dt){
  o.x+=o.vx*dt;o.y+=o.vy*dt;o.vy+=710*dt;
  if(o.y>o.floor&&o.vy>0){o.y=o.floor;o.vy*=-.29;o.vx*=.66;o.spin*=.55}
}
