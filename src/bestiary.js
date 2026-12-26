'use strict';
function curled(o,t){
  const angle=(1-o.roll/DEFENSE.roll)*TAU;
  scarf(-7,-17,t,21,3,.27);
  at(0,-13,1,1,()=>{
    C.rotate(angle);
    disc(0,0,12,ink);disc(0,0,10,armor);
    poly(steel,-8,-2,-7,-7,4,-7,6,6,-6,7,-9,3);
    poly('#fff3d8',-7,-10,-3,-12,6,-10,10,-4,4,-5,-2,-4);
    rect(1,-6,8,4,ink);rect(3,-5,7,1,AQUA);
    line(-8,-5,4,0,red,3);line(-8,-5,5,0,scarlet);
    rect(1,3,8,5,ink);rect(2,4,6,2,'#776c88');
    rect(-8,4,6,3,ink);rect(-8,4,4,1,GOLD);
    line(-7,8,4,8,steel,2);
    for(let j=0;j<11;j++){
      const a=j*.149;
      rect(cos(a)*13,sin(a)*13,2,2,o.rollSaved?GOLD:'#ccbaff');
    }
  });
}
function guardArt(o){
  const c=o.guardFlash||o.guard>DEFENSE.parry-DEFENSE.perfect?GOLD:AQUA;
  const u=clamp(1-o.guard/DEFENSE.parry),thrust=o.guardFlash?o.guardFlash*32:sin(Math.PI*u)*4;
  at(thrust-1,2*ease(u),.86+.22*sin(Math.PI*u),1,()=>{
  roundShield(12,-18,1.12,c===GOLD);
  glow(15,-18,27,c,.4);
  poly(c+'64',10,-39,23,-32,26,-18,22,-6,10,0,13,-11,14,-26);
  for(let i=-18;i<=18;i++)rect(23-round(i*i*.029),i-19,2,1,c);
  star(25,-19,4,BONE);
  });
}
function sentinel(e,t){
  const warn=e.wind>0,hit=e.swing>0;
  const f=e.travel*.087,v=sin(t*3.6+e.seed);
  if(e.type==='hound'){
    const z=warn?4:hit?-round(sin(e.swing/.36*Math.PI)*9):round(sin(f*2)*1.4);
    for(let j=0;j<4;j++){
      let x=(j<2?-11:6)+j%2*3,w=(hit?(j<2?-9:8):round(sin(f+j*2.27)*5));
      line(x,-9+z,x+w,-3,ink,3);rect(x+w,-2,5,2,ink);rect(x+w+3,-2,2,1,'#ffaa77');
    }
    at(0,z,1,1,()=>{
      poly(ink,-9,-10,-19,-13,-23,-24,-15,-18,-10,-19,1,-16,12,-18,16,-10,11,-6,-9,-7);
      line(-21,-21,-13,-15,'#e8353e',2);
      for(let i=0;i<4;i++){
        const x=-14+i*5;
        poly('#8e2d42',x,-11,x-2,-21,x+6,-15,x+5,-9);
        line(x-1,-19,x+4,-15,'#ff8153');
      }
      poly(ink,6,-13,5,-26,11,-21,17,-24,17,-15,24,-12,21,-7,10,-7);
      poly('#973846',7,-22,14,-17,16,-15,8,-14);
      rect(13,-15,6,2,warn?BONE:FIRE);rect(17,-14,2,1,GOLD);
      rect(15,-10,8,1,'#fb7257');rect(16,-10,2,3,BONE);rect(20,-10,1,2,BONE);
    });return;
  }
  if(e.type==='wheel'){
    at(0,-16,1,1,()=>{
      C.rotate(hit?f*.89:t*.8);
      for(let i=0;i<8;i++){
        C.rotate(Math.PI/4);
        poly(ink,-7,-10,-4,-19,5,-13,8,-9);
        poly('#b58766',-5,-11,-4,-17,4,-12);
        line(-4,-17,0,-14,GOLD);
      }
      disc(0,0,13,ink);ring(0,0,11,'#626076',3);ring(0,0,8,hit?GOLD:'#b15344',2);
      for(let j=0;j<4;j++)rect(10*cos(j*1.57)-1,10*sin(j*1.57)-1,3,3,ink);
    });
    disc(0,-16,5,'#a52735');disc(1,-16,3,warn?BONE:GOLD);rect(1,-18,1,5,ink);return;
  }
  if(e.type==='mage'){
    at(0,-2+v*2,1,1,()=>{
      for(let i=-1;i<2;i++)poly(ink,-6,-16,i*13,1+sin(t*3+i)*3,i*4,-6,5,-17);
      poly('#532263',-7,-23,5,-21,9,-7,1,-11,-6,-3,-4,-14,-12,-7);
      line(-6,-18,-8,-7,'#c35fff');line(4,-17,8,-8,'#ff8e99');
      poly(ink,-10,-22,-8,-31,-1,-41,6,-37,11,-25,6,-18,-6,-18);
      poly('#803c91',-9,-26,-2,-39,5,-36,9,-26,1,-30);
      line(-2,-39,4,-36,'#ff9dc1');line(-6,-20,3,-17,GOLD);
      rect(0,-26,6,2,'#fc486b');rect(3,-27,2,4,'#ffce6f');
      line(11,-26,15,-4,ink,2);line(11,-25,15,-4,'#ce8259');
      ring(11,-29,5,GOLD);glow(11,-29,warn?18:10,'#e434ff',.8);disc(11,-29,3,'#fff0f1');
      for(let i=0;i<3;i++)star(cos(t*2+i*2)*18,-26+sin(t*2+i*2)*10,1,'#f3a8ff');
    });return;
  }
  if(e.type==='raven'){
    for(let s of [-1,1])at(0,-19,s,1,()=>{
      let z=round(10*sin(t*8+e.seed));
      poly(ink,1,4,11,z-8,28,z-11,23,z-5,28,z-6,16,z+4,20,z+5,4,10);
      poly('#255678',4,3,12,z-5,25,z-10,15,z,18,z-1,11,z+5);
      line(6,3,14,z-6,'#6ad3e5');line(15,z-6,24,z-9,AQUA);
      line(6,6,17,z-1,'#7285b0');
    });
    poly(ink,-6,-18,-7,-28,0,-26,6,-29,10,-21,5,-12,0,-4,-4,-11);
    line(-3,-14,2,-11,'#b17b47');rect(2,-23,6,2,FIRE);
    poly(GOLD,6,-21,14,-19,6,-17);
    ring(0,-10,5,GOLD,1,4);return;
  }
  // Lamellar armour and extended lance. Hold the point back during the windup.
  for(let i of [-1,1]){
    let x=i*5+round(sin(f)*3*i);
    line(-1,-15,x-2,-4,ink,4);rect(x-3,-3,7,3,ink);rect(x,-4,2,2,'#95b2af');
  }
  poly(ink,-9,-28,7,-28,12,-7,0,-10,-10,-6);
  for(let j=0;j<4;j++){
    rect(-7,-24+j*4,13,3,'#25515d');rect(-6,-24+j*4,9,1,'#70a1a0');
  }
  poly(ink,-8,-24,-7,-33,0,-39,8,-33,8,-24);
  poly('#467178',-9,-30,-1,-38,7,-32,10,-30);
  line(-1,-38,7,-31,GOLD);line(-1,-38,-10,-34,'#ff503f',2);
  rect(1,-29,6,2,'#ff6037');rect(3,-29,3,1,GOLD);
  const reach=hit?61:warn?-4:13;
  rect(reach-29,-19,72,3,ink);rect(reach-28,-18,66,1,'#c78a61');
  poly(ink,reach+29,-23,reach+50,-18,reach+29,-13);
  poly('#ff8956',reach+31,-21,reach+48,-18,reach+31,-15);
  rect(reach+30,-18,15,1,BONE);rect(-5,-19,5,5,ink);rect(6,-20,4,4,steel);
}



// Heraldic colours stay distinct during telegraphs, even in the darker vaults.
function dragonkin(e,t){
  const wind=e.wind>0,attack=e.swing>0,step=sin(e.travel*.09),eye=wind?pearl:'#ff812e';
  if(e.type==='wyrm'){
    const flap=sin(t*9+e.seed);
    for(let s of [-1,1])at(-3,-21,s,1,()=>{
      const h=-12+flap*14;
      poly(ink,0,0,8,h,24,h-6,33,h+5,25,h+3,20,h+12,18,h+7,10,8,5,5);
      poly('#763356',1,1,9,h+1,24,h-4,30,h+2,25,h,20,h+8,18,h+4,10,4);
      line(1,1,8,h,'#e6897e');line(8,h,24,h-5,brass);line(9,h+1,20,h+8,'#be5271');
    });
    poly(ink,-26,-6,-21,-12,-20,-9,-9,-11,-7,-20,-3,-28,9,-24,5,-12,-7,-7,-19,-6);
    line(-20,-8,-9,-10,'#ef6364',2);
    for(let j=0;j<3;j++)rect(-7+j*3,-13-j*3,6,2,'#bd604e');
    poly(ink,0,-16,-2,-34,7,-30,13,-35,15,-25,24,-22,21,-15,11,-14);
    poly('#a2354b',1,-23,1,-30,7,-26,12,-30,13,-24,22,-21,19,-18,5,-20);
    line(4,-24,12,-24,eye,2);line(13,-20,22,-19,ink,2);
    rect(15,-19,2,3,pearl);rect(19,-19,2,2,pearl);
    if(wind){glow(21,-18,22,FIRE,.74);disc(22,-18,4,GOLD);star(23,-18,2,pearl)}
    return;
  }
  if(e.type==='acolyte'){
    const u=sin(t*4+e.seed);
    poly(ink,-10,-29,9,-25,14,0,3,-3,0,0,-6,-4,-16,0,-9,-18);
    poly('#17534f',-8,-23,6,-25,11,-4,4,-6,1,-3,-5,-8,-12,-4);
    for(let d of [-1,1])line(0,-21,d*6,-6,'#6fde95',2);
    ring(0,-32,11,brass,1,8);
    at(0,u,1,1,()=>{
      poly(ink,-10,-24,-7,-34,0,-43,7,-37,11,-27,7,-21,0,-17);
      poly('#b8b48f',-7,-26,-6,-33,0,-41,7,-32,8,-28,2,-31,-5,-27);
      line(0,-39,2,-30,pearl);rect(0,-26,7,2,wind?GOLD:'#7bffbd');
      line(-5,-22,1,-17,brass);rect(-5,-14,12,2,'#ad9058');
      const x=wind?19:12,y=wind?-34:-24;
      line(4,-17,x,-21,ink,4);line(x,-34,x,-4,ink,3);line(x+1,-33,x+1,-3,brass);
      ring(x,y,6,brass);glow(x,y,wind?22:11,'#81ffae',.61);seal(x,y,6,'#84ffba');
    });
    return;
  }
  const large=e.type==='colossus',c=large?'#56516a':'#693650',edge=large?'#a49eaa':'#cc5863';
  for(const s of [-1,1]){
    const x=s*(5+step*3);
    line(s*3,-13,x,-4,ink,5);rect(x-2,-5,8,5,ink);rect(x,-5,4,3,c);
  }
  if(large){
    poly(ink,-13,-29,-4,-38,7,-37,15,-31,10,-8,-9,-7);
    for(let j=0;j<3;j++){rect(-8,-21+j*4,17,3,c);rect(-7,-21+j*4,11,1,edge)}
    poly(c,-8,-28,-5,-36,5,-36,10,-31,8,-28);
    line(-2,-34,5,-36,edge);rect(1,-29,8,3,eye);rect(2,-29,6,1,GOLD);
    for(const d of [-1,1])at(0,0,d,1,()=>{
      const a=wind?-36:attack?-7:-13;
      line(10,-22,17,a,ink,9);
      poly(ink,6,-32,15,-36,24,-24,18,-19,7,-21);
      poly(c,7,-30,14,-34,21,-25,18,-21,9,-23);
      line(9,-30,14,-33,edge);line(13,-30,17,-25,GOLD);
      rect(11,a-7,15,15,ink);rect(13,a-5,11,10,c);rect(14,a-4,10,2,edge);rect(14,a+2,10,2,eye);
    });
    glow(0,-18,10,FIRE,.62);lozenge(0,-18,3,6,GOLD);
  }else{
    const x=attack?8:wind?-4:1;
    at(x,attack?3:0,1,1,()=>{
      poly(ink,-7,-26,7,-22,6,-10,-7,-11,-22,-4,-12,-17);
      poly(c,-7,-24,4,-22,0,-14,-15,-9);
      line(-7,-20,-16,-11,edge);line(-4,-20,4,-14,brass,2);
      poly(ink,-9,-23,-4,-34,5,-35,12,-27,6,-21);
      poly('#8a3143',-8,-26,-3,-33,5,-34,9,-28,3,-30);
      rect(0,-27,7,2,eye);rect(4,-27,2,2,pearl);
      poly('#bf3438',0,-24,-12,-27,-26,-23+step*5,-11,-24,2,-21);
      for(const d of [-1,1])at(d*5,-16,1,1,()=>{
        C.rotate(attack?d*.21:wind?d*1.44:d>0?.52:2.79);
        poly(ink,0,-3,18,-3,29,-8,23,0,6,3,0,2);
        poly('#e58462',4,-2,19,-2,27,-6,22,-1,6,2);line(5,1,22,-1,pearl);
        rect(1,-5,2,10,brass);
      });
    });
  }
}
