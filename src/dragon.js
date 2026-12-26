'use strict';
// Coordinates are relative to the eye socket. The two wings, jaw and neck are
// separate articulated shapes, allowing the shrine relief and the live dragon to share a silhouette.
const scales=['#140f21','#2d1a2a','#63303a','#b45138','#e7934e','#ffe296'];
function drakeWing(col,spread=0){
  const [ink,deep,mid,hi,edge]=col;
  C.save();C.translate(-23,34);C.rotate(spread);
  poly(ink,5,8,-18,-63,-44,-110,-48,-99,-83,-113,-135,-111,-181,-78,-153,-86,-175,-57,-147,-66,-164,-36,-134,-46,-148,-10,-118,-23,-96,-23,-74,-13,-66,-7,-60,-17,-36,-12,-22,-3);
  poly(mid,-32,-36,-48,-95,-89,-106,-130,-104,-163,-83,-144,-89,-164,-64,-138,-72,-155,-43,-126,-51,-139,-17,-113,-30,-87,-28,-69,-17,-60,-24);
  poly(deep,-40,-53,-60,-88,-108,-91,-139,-89,-154,-74,-118,-82,-140,-56,-109,-73,-122,-35,-91,-55,-84,-31,-70,-43,-65,-23);
  for(let [x,y] of [[-169,-84],[-169,-60],[-161,-39],[-145,-13],[-65,-10],[-96,-24]]){
    poly(ink,-48,-92,x+(x<-125?26:8),y-26,x,y,x+9,y-3,-47,-100);
    line(-49,-94,x+13,y-15,deep,2);
  }
  poly(ink,2,9,-11,-58,-42,-108,-57,-100,-28,-55,-18,-4);
  poly(hi,-5,-4,-15,-58,-40,-102,-44,-97,-25,-56);
  line(-42,-105,-15,-57,edge);line(-13,-55,-1,-4,edge);
  poly(ink,-50,-99,-41,-119,-40,-106,-26,-104,-38,-94);
  line(-41,-116,-40,-105,edge);
  for(let i=0;i<6;i++){
    const x=-26+i*3,y=-62+i*9;
    poly(ink,x,y,x+10,y-6,x+2,y+7);
    line(x+2,y,x+8,y-5,hi);
  }
  C.restore();
}
function dragon(col,t,mouth=0,live=false){
  const [ink,deep,mid,hi,edge,ivory]=col;
  at(-20,32,1,1,()=>{
    C.scale(.82,.8);C.translate(5,-8);drakeWing(col,.17+sin(t*2)*.035);
  });
  drakeWing(col,live?.08*sin(t*3):-.09);
  poly(ink,-8,-9,-36,-2,-55,19,-73,34,-100,38,-132,28,-116,47,-80,62,-105,79,-70,69,-26,83,-11,67,-16,34,-7,20,12,14);
  poly(deep,-29,-4,-53,25,-74,40,-111,37,-78,52,-44,51,-28,64,-14,50,-25,30,-7,8);
  for(let i=0;i<8;i++){
    const x=-33-5*i,y=i*6;
    poly(ink,x+3,y+7,x-22,y-8,x-12,y+8,x-3,y+14);
    line(x-19,y-6,x-4,y+3,hi);
  }
  for(let i=0;i<7;i++){
    const x=-13-6*sin(i*.38),y=14+i*7;
    poly(mid,x-15,y-2,x,y,x+3,y+9,x-11,y+4);
    line(x-10,y+1,x+1,y+3,hi);
    line(x+1,y+3,x+3,y+7,edge);
    for(let j=0;j<3;j++)line(x-21-j*7,y-1-j*2,x-17-j*7,y+3-j*2,mid);
  }
  at(0,round(sin(t*2)*1.3),1,1,()=>{
    // Lower jaw rotates at the hinge rather than scaling with the roar.
    at(-4,10,1,1,()=>{
      C.rotate(.08+mouth*.36);
      poly(ink,-10,-4,15,1,42,3,48,0,43,10,32,14,10,13,6,20,-1,10,-10,13);
      poly(mid,1,6,28,9,44,4,40,9,30,12,9,11);
      for(let i=0;i<5;i++)poly(ivory,11+i*6,4,13+i*6,0,15+i*6,5);
      line(5,3,38,6,FIRE);
    });
    poly(ink,-25,9,-34,-11,-13,-17,4,-14,16,-5,21,2,38,3,48,0,44,13,39,18,35,13,18,11,8,9,-2,13,-10,18,-12,10,-30,22,-24,10,-39,13);
    poly(mid,-29,-9,-7,-15,3,-12,17,1,9,2,-1,-3,-15,1);
    poly(deep,-18,3,0,-3,14,5,30,6,42,3,41,10,12,8,-5,11);
    // Swept horns, serrated cheek plates and nasal crest.
    for(let [x,y,u,v] of [[-3,-8,-48,-39],[-12,-6,-61,-20],[-15,0,-55,0],[-12,8,-41,22]]){
      poly(ink,x+5,y+2,x-19,y+2,u,v,x-14,y-9);
      poly(hi,x-2,y,x-18,y-2,u+3,v+1,x-15,y-6);
      line(u+3,v+1,x-14,y-7,edge);
    }
    poly(ink,-11,-12,-17,-30,0,-15,1,-24,12,-9);
    line(-16,-27,-3,-16,edge);line(1,-21,11,-9,edge);
    poly(hi,-16,-8,6,-10,15,-3,10,-1,3,-5,-13,-3);
    line(-8,-9,5,-10,edge);line(6,-9,17,1,edge);
    poly(ink,-5,-5,10,-2,7,3,-4,1);
    poly(GOLD,-3,-4,9,-1,6,1,1,0);
    rect(3,-3,2,4,ivory);rect(4,-3,1,3,deep);
    line(12,0,23,4,edge);line(23,4,36,4,hi);
    poly(mid,31,6,46,1,42,9,37,9);rect(37,5,4,2,ink);
    line(5,5,22,8,hi);line(-12,8,3,3,hi);
    for(let i=0;i<6;i++){
      let x=8+i*5,y=9+i*.44;
      poly(ivory,x,y,x+2,y+(i===0||i===5?6:3),x+4,y);
    }
    glow(4,-2,10,'#ff931c',.62);rect(2,-2,4,1,'#fff9b2');
    if(mouth>.3)glow(37,16,17,FIRE,mouth*.7);
  });
}
function ancient(e,t){
  // Keep the head, the main target, centred over the enemy collision capsule.
  const roar=e.wind>0?1-e.wind/e.charge:e.swing?.72:0;
  const col=e.anger?['#12091a','#451327','#922436','#ea492f','#ffbf50','#fff7b7']:scales;
  at(-3,-24,.51,.46,()=>dragon(col,t,roar,true));
  for(let i of [-1,1]){
    let x=i*10-13+round(sin(e.travel*.08)*2*i);
    line(-15,-11,x,-4,ink,5);rect(x-2,-4,10,4,ink);rect(x+3,-2,5,1,GOLD);
  }
  if(e.barrier>0){ring(-5,-19,32,GOLD,2,27);glow(-5,-19,32,FIRE,.47)}
  if(e.anger)glow(0,-23,21,'#ff4624',.32);
}
