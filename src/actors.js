'use strict';
const ink='#080918',steel='#39395b',rim='#797795',armor='#21203c',red='#de2237',scarlet='#ff4a27';
function scarf(x,y,t,len,h,wind=1){
  // Two torn, independently fluttering tails.
  for(let j=1;j>=0;j--){
    let a=y,b=a;
    const n=round(len*(j?.78:1));
    for(let i=0;i<n;i++){
      const f=i/n;
      b=y+f*(j?4:-8)*wind+sin(i*.17-t*6+j)*h*f*.7+sin(i*.088-t*3+j*3)*h*.55*(.3+f)+4*f*(1-wind);
      let w=(1-f*.55)*h*(j?.58:.94);
      if(f>.75)w*=4*(1-f);
      let v=x-i,dy=Math.min(a,b),d=Math.max(1,abs(b-a)+w);
      rect(v,dy,1,d+1,j?'#711639':'#a41531');
      if(!j){
        rect(v,dy,1,d*.71,red);
        rect(v,dy,1,1,scarlet);
        if(f>.29&&f<.7)rect(v,dy+d*.57,1,1,'#f53729');
      }
      a=b;
    }
  }
}
function limb(x,y,k,l,a,b,dark){
  line(x,y,k,l,ink,5);line(k,l,a,b,ink,4);
  line(x+1,y,k+1,l,dark?'#141326':armor,3);
  line(k+1,l,a+1,b,dark?armor:steel,2);
  rect(k,l,5,3,dark?armor:steel);
  rect(k+1,l,4,1,dark?steel:rim);
  rect(a-1,b+2,8,3,ink);rect(a,b+1,5,2,dark?armor:steel);
  rect(a+5,b+2,2,1,rim);rect(a,b,4,1,dark?steel:'#af6648');
}
function armament(kind,angle,scale=1,heat=false){
  if(kind>=CANNON)return relicArt(kind,angle,scale,heat);
  if(kind===SHIELD)return roundShield(9,-2,scale,heat);
  if(kind===HOOK)return winch(angle,scale);
  C.save();C.rotate(angle);C.scale(scale,scale);
  let light=heat?'#fff193':ICE,mid=heat?GOLD:'#36d9ed',low=heat?FIRE:'#247baf';
  if(kind===0){
    rect(-10,-1,40,3,ink);rect(-8,0,8,1,'#ba764a');rect(-9,-1,2,3,GOLD);
    poly(ink,-1,-4,4,-5,10,-3,33,-2,39,-3,32,2,6,3,2,5,-1,4);
    poly('#304367',3,-3,9,-2,36,-2,30,1,8,2);
    poly(low,4,-1,34,-1,31,1,7,2);
    poly(mid,5,0,33,0,38,-3,33,1,9,3);
    line(9,2,32,1,light);line(31,1,38,-3,light);
    line(4,-3,30,-2,'#96b7cf');
    rect(2,-5,2,10,'#9c5540');rect(1,-4,1,7,'#ffb759');rect(1,-1,5,3,ink);
    rect(2,0,4,1,light);rect(8,-1,4,1,light);
  }else if(kind===1){
    rect(-18,-1,58,3,ink);rect(-17,0,46,1,'#88606a');rect(-19,-1,5,3,GOLD);
    for(let i=0;i<4;i++)rect(17+i*2,-1,1,3,GOLD);
    poly(ink,22,-6,34,-4,52,0,33,5,22,7,27,0);
    poly(low,24,-4,36,-3,50,0,34,3,24,5,29,0);poly(light,25,4,32,0,51,0,34,2);
    rect(28,-1,10,2,mid);rect(24,-4,1,9,GOLD);
  }else if(kind===3){
    // Two-handed executioner's blade. Open crossguard and amber fuller.
    rect(-16,-1,21,3,ink);rect(-14,0,16,1,'#bc7752');disc(-16,0,2,GOLD);
    poly(ink,0,-6,9,-9,35,-7,52,0,35,7,9,9,0,6);
    poly('#9b7581',2,-5,9,-8,34,-6,49,0,34,6,9,8,2,5);
    poly('#fff4cb',5,-4,10,-7,35,-5,50,0,35,5,10,7,4,4);
    poly('#41405b',4,-3,12,-5,34,-4,48,0,34,3,10,4,4,3);
    poly(heat?'#fff8ac':'#ff9741',3,0,15,-2,45,0,15,2);
    for(let i=0;i<3;i++){rect(14+i*6,-2,2,5,ink);rect(14+i*6,-1,2,3,heat?BONE:GOLD)}
    for(let s of [-1,1])at(0,0,1,s,()=>{
      poly(ink,-3,0,-2,8,9,12,6,7,4,0);
      poly('#e68a39',-2,0,0,8,8,11,3,6,3,0);line(0,7,6,10,'#ffed9b');
    });
    disc(1,0,4,ink);disc(1,0,2,heat?BONE:FIRE);
  }else{
    rect(-10,-1,35,4,ink);rect(-9,0,30,1,'#c4784c');
    poly(ink,13,-9,17,-13,28,-13,32,-8,32,9,28,14,15,14,13,9);
    rect(15,-9,15,19,steel);rect(16,-10,12,22,armor);
    rect(17,-12,11,3,rim);rect(17,10,11,3,rim);
    rect(25,-10,4,22,low);rect(27,-9,2,20,light);rect(30,-6,1,13,mid);
    for(let j of [-7,6])rect(15,j,9,2,'#c77747');
    disc(20,0,4,'#0f132a');disc(20,0,2,mid);rect(20,-1,1,3,light);
  }
  C.restore();
}
// Skill gestures use the same grip, weight shift and follow-through as normal
// strikes. Their damage and timing belong to updateArts, never to a second hit box.
function skillGesture(o){
  if(!o.cast||o.guard||o.stun||o.climb||o.plunge)return null;
  const {kind,dir,start}=o.cast;
  let elapsed=g.timeIn-start,combo=1;
  const wind=[.025,.038,.14,.08,,,.008,.042,.065][kind],active=[.134,.23,.145,.154,,,.14,.15,.14][kind];
  const duration=[.205,.39,.43,.41,,,.47,.38,.4][kind];
  if(kind===0){
    combo=Math.floor(elapsed/duration);
    if(combo>=(owns('triple')?3:2))return null;
    elapsed%=duration;
  }
  if(elapsed>duration)return null;
  return {kind,dir,combo,elapsed,wind,active,duration,tier:2,range:gear[kind].range*1.22,parried:true};
}
function hero(t,o,title=false){
  if(o.roll>0)return curled(o,t);
  const act=o.attack||skillGesture(o),move=act&&pose(act),kind=act?act.kind:o.lastKind??o.weapon;
  if(move)return fighter(t,o,act,move);
  if(o.relax>0&&kind===0&&!o.guard&&!o.stun&&!o.climb&&!o.hook&&!o.grip){
    const settle=ease(1-o.relax/.17),track={kind:0,combo:0,wind:.08,active:.13,duration:.32,elapsed:.32,range:55};
    const m=pose(track);m.angle=mix(-1.38,.3,settle);m.y=mix(-22,-16,settle);
    return fighter(t,o,track,m);
  }
  const f=o.step||0,run=o.ground&&abs(o.vx)>20,jump=!o.ground,dash=o.dash>0||o.flight>0;
  const h=round((run?sin(f*2)*1.3:sin(t*3)*.61)+(dash?4:0));
  const lean=round((dash?7:run?3:jump?2:0));
  if(o.grip){
    for(const s of [-1,1])limb(-3,-14,4,-9+s*4*sin(f),5,-4+s*6*sin(f),s<0);
  }else if(o.climb){
    limb(-4,-15,-8,-10,-10,-4-sin(f)*6,true);limb(-2,-15,6,-13,3,-6+sin(f)*6,false);
  }else if(jump){limb(-4,-15,-8,-8,-13,-9,true);limb(-2,-15,6,-13,3,-7,false)}
  else if(run){
    for(let i=0;i<2;i++){
      let u=f+i*Math.PI,s=sin(u),lift=Math.max(0,cos(u));
      limb(-3,-15+h,round(1+s*5),round(-10-4*lift),round(-3+10*s),round(-5-7*lift),!i);
    }
  }else{
    const brace=o.guard?3:0;
    limb(-4,-15,-7,-10,-10-brace,-5,true);limb(-2,-15,3+brace,-11+h*.4,4+brace,-5,false);
  }
  at(lean,h,1,1,()=>{
    const cape=run||dash?25:14,flutter=sin(t*4)*2;
    poly('#360f26',-6,-27,-cape,-6+flutter,-cape+8,-9,-cape+9,-4,-5,-10,2,-18);
    poly('#9e1731',-5,-24,-cape+2,-8+flutter,-12,-11,-6,-13);
    line(-8,-21,-cape+4,-8+flutter,'#e1492c');
    scarf(-4,-28,t*.68,title?55:run||dash?29:18,title?5:3,run||dash||title?1:.25);
    poly(ink,-9,-26,6,-25,4,-18,-lean+5,-13,-lean-6,-13,-8,-18);
    poly(steel,-6,-24,6,-24,3,-19,-2,-16,-6,-19);
    line(-4,-22,1,-18,'#bd9160');line(1,-18,5,-22,'#ffe2a0');
    rect(-6-lean*.5,-17,10,2,'#8f4839');rect(-lean*.5,-17,3,2,GOLD);
    poly(ink,-6,-16,-4,-10,-11-lean,-5,-10-lean,-11);line(-6,-16,-10-lean,-8,steel);
    helm();
    if(o.grip){
      for(let s of [-1,1]){
        const y=-26+9*s*sin(f);
        line(-3,-20,5,y,ink,4);rect(3,y-1,5,5,steel);rect(3,y-1,4,2,brass);
      }
    }else if(o.climb){
      for(const side of [-1,1]){
        const a=-29+side*8*sin(f);line(0,-20,side*8,a,ink,4);rect(side*8-1,a,5,4,steel);rect(side*8,a,4,1,GOLD);
      }
    }else if(o.guard||o.guardFlash&&!act)guardArt(o);
    else if(!act&&o.hook){
      const a=Math.atan2(o.hook.y-o.y+20,(o.hook.x-o.x)*o.face);
      at(6,-19,1,1,()=>winch(a,.8,o.hook.state!=='aim'));
    }else if(!act&&kind===SHIELD)roundShield(8,-16,.94);
    else if(!act&&kind===HOOK)at(6,-18,1,1,()=>winch(title?.18:-.34,title?1.13:.83));
    else{
      const x=5,y=kind===CANNON?-17:-16;
      const theta=kind===CANNON?(run?.3:.13):kind===STAFF?-1.25:kind===MOON?.47:
        dash?2.98:run?2.88:jump?-.68:title?.32:kind===3?-1.09:kind===2?-.9:.30;
      if(kind===CANNON)reachArm(3,-21,14,-15,true);
      reachArm(-4,-21,x,y);
      at(x,y,1,1,()=>armament(kind,theta,title?1:.87,o.over>0));
      if(kind===CANNON)gauntlet(13,-14);
      gauntlet(x,y);
    }
    poly(ink,-10,-19,-8,-25,-5,-26,0,-23,-1,-18,-6,-16);
    poly(steel,-9,-19,-7,-24,-4,-25,-1,-22,-2,-19,-6,-18);
    line(-9,-21,-5,-25,'#edbc75');line(-5,-25,-1,-23,BONE);rect(-8,-19,5,1,'#bb694c');
    if(o.over>0)glow(3,-29,12,GOLD,.6);
  });
}
function helm(){
    // Fluted sallet, sweeping cheek plates and a pair of gilt crest fins.
    poly(ink,-7,-24,-10,-33,-6,-39,1,-41,6,-38,9,-33,8,-28,5,-23);
    poly(steel,-6,-25,-8,-33,-5,-38,0,-39,5,-37,8,-32,5,-24);
    poly('#aca1a7',-7,-33,-5,-37,0,-39,5,-37,7,-33,1,-32);
    poly('#f7e4bf',-4,-37,0,-39,5,-36,7,-33,3,-33);
    line(1,-40,4,-33,'#ad7241');line(0,-39,3,-33,'#ffe9ae');
    poly(ink,-3,-31,8,-33,9,-29,4,-26,-1,-27);
    line(1,-30,8,-31,AQUA);rect(5,-31,2,1,BONE);
    poly('#d5bf99',0,-28,8,-29,6,-24,3,-23);
    for(let x of [3,5])rect(x,-28,1,3,'#6b5062');
    poly(ink,-4,-27,-13,-41,-9,-39,-12,-46,-4,-40,1,-31);
    poly('#dd8941',-4,-28,-10,-38,-6,-35,-10,-43,-4,-39,-1,-31);
    line(-9,-42,-3,-36,BONE);rect(-6,-34,3,6,'#fff0ac');rect(-5,-31,3,3,'#874438');
    poly('#871935',-10,-28,-2,-27,3,-25,7,-26,6,-23,0,-21,-9,-24);
    line(-8,-28,1,-25,scarlet);line(1,-25,6,-26,'#ff7338');
    rect(-9,-27,4,4,'#b62233');rect(-9,-27,3,2,scarlet);
}
function beast(e,t){
  if(e.type==='boss')return ancient(e,t);
  if(['wyrm','duelist','colossus','acolyte'].includes(e.type))return dragonkin(e,t);
  if(['hound','wheel','spear','raven','mage'].includes(e.type))return sentinel(e,t);
  const type=e.type,heavy=type==='guard';
  let bob=round(sin(t*4+e.seed)*.85),warn=e.wind>0;
  const metal=heavy?'#634875':'#524162',light=heavy?'#bd8495':'#a6829a';
  if(type==='moth'){
    let u=sin(t*16+e.seed)*8;
    for(let s of [-1,1])at(0,-14,s,1,()=>{
      poly(ink,1,-2,10,u-7,21,u-11,14,u+1,16,u+3,6,6,1,2);
      poly('#793979',3,-2,10,u-5,19,u-9,12,u+1,7,4);
      line(7,-1,18,u-9,'#f77ac2');
      line(4,3,13,u+1,'#b6659e');
    });
    poly(ink,-8,-17,-4,-23,4,-23,8,-17,3,-8,0,-3,-3,-8);
    disc(0,-16,5,'#bc3768');disc(0,-16,3,warn?BONE:'#ffb860');rect(0,-18,1,4,ink);
    glow(0,-15,10,'#ff633e',.43);return;
  }
  const archer=type==='archer';
  for(let j=0;j<2;j++){
    const off=abs(e.vx)>5?sin(t*11+j*Math.PI):0;
    const x=(j?3:-8)+off*4;
    line(j?1:-5,-12,x,-5,ink,5);
    rect(x,-6,5,5,armor);rect(x,-5,5,1,metal);rect(x,-2,7,2,ink);
  }
  at(0,bob,1,1,()=>{
    poly(ink,-6,-24,6,-23,8,-16,5,-12,9,-5,-1,-8,-6,-5,-10,-7,-6,-15,-10,-21);
    poly(archer?'#3a204e':'#581838',-6,-21,2,-19,2,-10,-1,-6,-4,-10,-10,-7);
    poly(metal,-6,-22,6,-22,4,-15,-2,-12,-6,-15);
    line(-6,-21,2,-17,light);line(2,-17,6,-20,light);
    rect(0,-18,3,5,'#ff463f');rect(1,-18,1,4,GOLD);
    rect(-6,-13,10,2,ink);rect(-1,-13,3,2,'#aa6045');
    if(archer){
      poly(ink,-7,-20,-8,-28,-2,-35,5,-32,10,-26,6,-20);
      poly('#803267',-8,-25,-3,-34,5,-31,8,-26,0,-27,-5,-22);
      line(-3,-34,5,-31,'#cd6276');
    }else{
      poly(ink,-7,-22,-8,-30,-4,-32,4,-32,8,-28,6,-21);
      poly(metal,-6,-24,-7,-29,-3,-31,4,-30,7,-27,2,-26);
      line(-4,-31,3,-31,light);
      for(let i of [-1,1]){
        poly(ink,i*2,-29,i*9,-36,i*6,-26);
        line(i*4,-29,i*8,-34,heavy?GOLD:light);
      }
    }
    line(-1,-26,6,-25,'#fc233a',2);rect(1,-25,5,1,warn?BONE:GOLD);
    glow(4,-25,8,FIRE,.65);
    rect(-8,-21,6,8,armor);
    poly(ink,-12,-16,-9,-24,-2,-23,0,-17,-5,-15);
    poly(metal,-10,-18,-8,-23,-3,-22,-1,-18,-5,-17);
    line(-8,-23,-3,-22,light);rect(-8,-19,2,2,light);
    if(archer){
      line(4,-18,10,-18,ink,4);
      line(10,-29,16,-17,GOLD,2);line(16,-17,10,-5,GOLD,2);
      line(10,-29,warn?0:9,-17,'#f59171');line(warn?0:9,-17,10,-5,'#f59171');
      line(3,-17,19,-17,'#ff4842',2);if(warn)glow(17,-17,12,'#ff453d');
    }else{
      line(5,-19,8,-13,ink,4);
      at(9,-14,1,1,()=>armament(heavy?2:0,warn?-1.88:e.swing>0?.17:heavy?-.94:.46,heavy?.83:.62,true));
    }
  });
}
