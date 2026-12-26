'use strict';
function relicArt(k,a,s=1,hot=false,kick=0){
  C.save();C.rotate(a);C.scale(s,s);
  if(k===CANNON){
    poly(ink,-11,-5,17,-5,17,5,4,6,2,11,-5,11,-3,3,-11,6);
    poly('#914239',-9,-3,7,-4,1,9,-3,9,-1,1,-9,4);rect(-10,-5,2,11,brass);
    at(-kick,0,1,1,()=>{
      rect(8,-6,29,13,ink);rect(9,-4,26,9,steel);rect(9,-4,26,2,rim);
      rect(12,0,22,2,hot?pearl:FIRE);
      for(const j of [16,23,30]){
        rect(j,-7,4,15,ink);rect(j,-6,2,13,'#b86435');rect(j,-5,2,3,brass);
      }
      rect(31,-8,7,17,ink);rect(32,-6,4,13,'#c17347');rect(32,-6,4,2,pearl);
      rect(35,-4,2,9,armor);rect(36,-3,1,7,hot?pearl:'#ff663b');
    });
    poly(ink,-5,-6,1,-10,13,-9,19,-4,15,6,3,8,-4,4);
    poly('#9d5138',-3,-5,2,-8,13,-7,17,-4,13,4,3,6,-2,4);
    rect(3,-8,10,2,'#ffdd91');disc(6,-1,6,ink);ring(6,-1,5,brass);
    lozenge(6,-1,4,5,FIRE);lozenge(6,-1,2,3,pearl);
    for(let j=0;j<3;j++)line(10+j*2,4,12+j*2,1,brass);
  }else if(k===MOON){
    for(let j=0;j<3;j++){
      C.rotate(TAU/3);
      poly(ink,-6,2,0,-9,8,-14,20,-12,11,-9,8,-2,10,3,1,7);
      poly('#685aac',-4,2,1,-8,9,-13,18,-12,10,-8,6,-2,7,3,1,5);
      poly('#c3c5ff',-4,2,1,-8,8,-13,19,-12,9,-11,3,-6,0,1);
      line(0,-6,8,-13,pearl);line(0,-5,6,-9,hot?GOLD:AQUA);
    }
    disc(0,0,6,ink);ring(0,0,5,brass);lozenge(0,0,3,4,hot?GOLD:'#ad93ff');
  }else{
    rect(-16,-2,49,5,ink);rect(-15,-1,46,2,'#966446');line(-12,0,24,0,brass);
    lozenge(-15,0,4,3,GOLD);
    for(let d of [-1,1])at(0,0,1,d,()=>{
      poly(ink,13,1,21,-6,23,-12,31,-9,42,-12,35,-4,28,-1);
      poly('#ba7251',15,0,22,-4,24,-10,31,-7,39,-10,34,-5,28,-2);
      line(18,-1,25,-9,pearl);line(31,-7,39,-10,brass);line(23,-4,30,-5,GOLD);
    });
    lozenge(32,0,11,6,ink);lozenge(33,0,9,5,hot?GOLD:'#5be3ba');lozenge(34,0,5,3,pearl);
    star(42,0,3,hot?GOLD:AQUA);glow(32,0,14,'#54ffe4',.49);
  }
  C.restore();
}
function linkFX(){
  for(const s of g.bolts)at(s.x,s.y,1,1,()=>{
    C.rotate(Math.atan2(s.vy,s.vx));
    const c=s.col,L=Math.min(1,s.age*17);
    glow(0,0,s.big?34:17,c,.62);
    if(s.type==='moon'){
      const scale=s.big?1.54:.68;
      for(let i=3;i>0;i--)fade(.14,()=>at(-i*6*L,0,1,1,()=>relicArt(MOON,s.age*20-i*.32,scale)));
      ring(0,0,18*scale,c);relicArt(MOON,s.age*20,scale);
    }else if(s.type==='slug'||s.type==='pike'){
      const len=(s.type==='slug'?94:58)*L;
      for(let d of [-1,1])poly(c,-len,d*2,-3,d*4,9,0,-9,0);
      poly(BONE,-len*.78,0,0,-2,11,0,0,2);
      if(s.type==='pike')armament(1,0,.61);else ring(-6,0,3,c,1,7);
    }else if(s.type==='orb'){
      const r=s.big?14:7;
      for(let i=0;i<6;i++)disc(-i*4,sin(i+g.timeIn*20)*3,r*(1-i/6),c+'96');
      disc(0,0,r,c);star(1,0,r*1.6,BONE);ring(0,0,r+3,BONE);
    }else{
      const r=s.big?43:20;
      for(const d of [-1,1])poly(c,-28,0,-23,d*r,-4,d*r*.48,6,0);
      poly(BONE,4,0,-18,r*.83,-4,0,-18,-r*.83);
    }
  });
  for(const a of g.rings)at(P.x,P.y-19,1,1,()=>{
    ring(0,0,a.r,a.c+'83');
    for(let i=0;i<a.n;i++)at(0,0,1,1,()=>{
      C.rotate(TAU*i/a.n+g.timeIn*11);
      for(let j=0;j<7;j++){const u=-j*.12;line(a.r*cos(u),a.r*sin(u),a.r*cos(u-.12),a.r*sin(u-.12),j<2?BONE:a.c,3-j*.28)}
      at(a.r,0,1,1,()=>relicArt(MOON,g.timeIn*17,.54,true));
    });
  });
  for(const e of g.echoes)if(e.r){
    const r=e.r*clamp(e.delay*3,.12,.49);
    ring(e.x,e.y,r,e.col);star(e.x,e.y,4,e.col);
    if(e.style==='star'||e.style==='spark')line(e.x,e.y-99,e.x,e.y,e.col+'8c');
  }
}
function burstArt(a,f){
  at(a.x,a.y,a.dir,1,()=>fade(clamp(f*2.6),()=>{
    const c=a.col||GOLD,r=(a.r||62)*(1-.42*f);
    glow(0,0,r*1.35,c,.63*f);
    if(a.type==='muzzle'){
      for(const d of [-1,1])poly('#ff6725',-5,0,37,d*25,20,d*7,r*1.8,d*12,31,d*2,88,0);
      star(5,0,21*f,'#fff695');poly(BONE,-4,-4,23,-7,66,0,20,7,-4,4);
      ring(3+24*(1-f),0,7,c,2,26-16*f);
    }else if(a.style==='cleave'){
      poly(c,-r,r*.84,0,-7,r,-r*.84,4,9);poly(BONE,-r,r*.84,0,-5,r,-r*.84,0,4);
    }else if(a.style==='stone'){
      const u=1-f;
      for(let j=-1;j<=1;j++){
        const x=j*r*.5,h=r*(1.52-.46*abs(j))*clamp(f*2.3);
        at(x,11,.57+.42*f,1,()=>{
          const tip=4+j*8;
          poly(ink,-15,0,-10,-h*.58,tip,-h,tip+6,-h*.85,14,0);
          poly('#732f3b',-12,0,-7,-h*.59,tip,-h+3,tip+4,-h*.84,11,0);
          poly('#d45526',-11,0,tip,-h+4,3,-h*.36,-2,0);
          poly('#ffb541',-11,0,-7,-h*.59,tip,-h+4);
          line(-9,0,tip,-h+4,pearl);
          for(const y of [.17,.52,.68]){
            line(-4,-h*y,4,-h*y+4,ink,2);
            line(-4,-h*y,0,-h*y+2,FIRE);
          }
          for(let i=0;i<4;i++){
            const q=sin(i*17+j)*25*u;
            rect(q,-h-17*u*cos(i*3+j),3,4,i%2?GOLD:ink);
          }
        });
      }
      ring(0,9,r,'#ffae47',2,r*.2);
    }else if(a.style==='bomb'){
      const u=1-f;
      ring(0,0,r,c,2+2*f);
      ring(0,0,r*.88,'#ffefa597',1);
      for(let j=0;j<18;j++){
        const angle=j*TAU/18,dist=r*(.54+sin(j*7)*.17);
        const x=cos(angle)*dist,y=sin(angle)*dist-u*18;
        const radius=clamp(f*2)*r*(.12+.09*abs(cos(j*5)));
        disc(x,y,radius+3,'#872733a8');
        disc(x,y,radius,'#f24a1bc8');disc(x*.9,y*.91,radius*.68,'#ffb326');
        if(j%2===0)disc(x*.86,y*.87,radius*.36,BONE);
        at(0,0,1,1,()=>{
          C.rotate(angle+u*.32);
          const l=r*(1.1+sin(j*11)*.27);
          poly(j%2?FIRE:GOLD,dist*.9,0,r*.9,-5*f,l,0,r*.8,2*f);
          line(r*.95,0,l,0,pearl);
        });
      }
      disc(0,0,r*.42*f,'#ffe167b9');star(0,0,r*f,BONE);
    }else{
      let x=0;
      for(let y=0;y>-165;y-=21){
        let z=a.style==='spark'?12*sin(y*3+round(8*f)):0;
        line(x-4,y,z-4,y-21,c,9);line(x-1,y,z-1,y-21,pearl,4);x=z;
      }
      star(0,0,r,c);star(0,0,r*.68,BONE);
    }
  }));
}
