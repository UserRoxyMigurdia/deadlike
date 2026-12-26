'use strict';
const doorHue='#57edee',cardHue='#c59bff',lifeHue='#ff4766';
const vaultPal=[
  ['#170f21','#392036','#6f3740','#c4673a','#fec266'],
  ['#080e1b','#112534','#245058','#388c83','#8cfbc2'],
  ['#170d23','#301637','#623755','#bd6941','#ffcf7d'],
  ['#0a0f24','#191f42','#34406a','#7a75d3','#9bf5ff']
];
function vaultBackdrop(r){
  const k=g.stage,[base,stone,edge,lit,glint]=vaultPal[k];
  const top=g.minCam;
  rect(0,top,g.length,H-top,base);
  for(let y=FLOOR;y>top;y-=156){
    for(let x=-14;x<g.length;x+=190){
      rect(x,y-154,188,154,stone);
      // A bay of voussoirs and shaft columns for each floor.
      for(let j=0;j<11;j++)for(let i=0;i<7;i++){
        const u=x+i*29-13*(j%2);
        rect(u,y-150+j*14,27,13,r()<.53?base+'74':base+'44');
        if(r()<.34)rect(u+4,y-149+j*14,16,1,edge+'67');
      }
      for(const [rad,b,c] of [[88,162,base],[82,155,edge],[79,150,base],[72,142,stone]]){
        pointed(x+95,y-b,rad*2,b,c);
      }
      const cx=x+95;
      for(let j=-1;j<=1;j++){
        const u=cx+34*j,h=125-abs(j)*23;
        pointed(u,y-h,33,h-5,base);
        pointed(u,y-h+5,27,h-11,grad(y-h,y,base,edge,lit,stone));
        for(let l=0;l<6;l++)rect(u-13,y-17-l*13,26,2,base+'97');
        rect(u-1,y-h+8,3,h-8,base+'bb');
        if(k===1){
          disc(u,y-64,6,'#527a72');disc(u+1,y-64,3,base);
          poly(stone,u-11,y-16,u-7,y-54,u,y-61,u+7,y-54,u+11,y-16);
          line(u-4,y-52,u-4,y-23,edge,2);star(u,y-43,4,lit);
        }
      }
      if(k===0){
        for(let d of [-1,1]){
          at(cx+d*22,y-46,d,1,()=>armament(0,-1.95,.98,true));
        }
        poly(base,cx-18,y-72,cx,y-77,cx+18,y-72,cx+15,y-46,cx,y-31,cx-15,y-46);
        poly(edge,cx-15,y-69,cx,y-74,cx+15,y-69,cx+12,y-47,cx,y-35,cx-12,y-47);
        poly(stone,cx-11,y-66,cx,y-70,cx+11,y-66,cx+9,y-48,cx,y-40,cx-9,y-48);
        star(cx,y-57,7,glint);rect(cx,y-56,1,11,lit);
      }
      if(k===2){
        for(let i=0;i<4;i++){
          const v=y-10-i*16;
          rect(cx-67,v-16,134,16,base);
          for(let a=cx-63;a<cx+63;a+=5){
            let h=r(7,14),c=[edge,lit,'#4c4556','#741e37'][round(r(0,3))];
            rect(a,v-h,4,h,c);rect(a,v-4,4,1,glint+'70');
          }
          rect(cx-69,v,138,3,stone);rect(cx-67,v,134,1,lit);
        }
      }
      if(k===3){
        for(let d of [-1,1]){
          for(let n=0;n<17;n++){
            const u=cx+d*(62-n*3),v=y-138+n*7;
            ring(u,v,n%2?3:5,base,2,7);
            rect(u-3,v,1,4,edge);
          }
        }
        ring(cx,y-28,16,base,5);ring(cx,y-28,10,lit);
      }
      rect(x+9,y-145,172,145,grad(y-144,y,base+'83',base+'32',base+'be'));
      for(let j of [-2,8]){
        const u=x+j;
        rect(u,y-156,12,156,base);rect(u+1,y-148,3,134,edge);
        rect(u+4,y-145,4,126,stone);rect(u+9,y-140,1,128,edge);
      }
      for(let h of [147,131,93,24,11]){
        rect(x-8,y-h,31,9,base);rect(x-6,y-h+1,27,3,edge);rect(x-5,y-h+4,24,2,stone);
      }
      if(k===0||k===2)banner(x-4,y-124,20,75,k===0?'#932138':'#7c3264',x,1);
      rect(x+16,y-69,12,5,base);rect(x+21,y-80,4,13,base);
      glow(x+24,y-86,37,lit,.54);disc(x+24,y-85,4,lit,7);disc(x+24,y-84,2,glint,4);
    }
  }
  rect(0,top,g.length,FLOOR-top,'#0d091f35');
}
function stoneRun(s,p){
  const count=Math.ceil(s.w/9),step=s.w/count;
  for(let i=0;i<count;i++){
    const x=s.x+i*step,y=heightOn(s,x+step*.5);
    rect(x,y,step+1,16,NIGHT);rect(x+1,y+2,step-1,9,p[8]);
    rect(x,y,step+1,2,p[10]);rect(x,y,step,1,p[5]);
    if(i%4===0){
      rect(x+2,y-21,3,21,p[9]);rect(x+3,y-19,1,18,p[10]);
      rect(x+1,y-21,6,3,p[9]);
    }
  }
  line(s.x,s.y-21,s.x+s.w,s.end-21,p[9],3);
  line(s.x,s.y-21,s.x+s.w,s.end-21,p[10]);
}
// Prop silhouettes mark the long halls: arms racks, ossuaries, reading desks and chains.
function chamberProps(){
  const r=seeded(2300+g.seed),k=g.stage;
  const [base,stone,edge,lit,light]=vaultPal[k];
  for(let floor of [{x:0,y:FLOOR,w:g.length},...g.blocks.filter(b=>b.type==='slab')]){
    const y=floor.y;
    for(let x=floor.x+47;x<floor.x+floor.w-24;x+=round(r(105,183))){
      if([...g.loot,...g.doors,...g.ladders,...g.blocks.filter(b=>b.type!=='slab')].some(o=>abs(o.x-x)<56&&abs(o.y-y)<157))continue;
      at(x,y,1,1,()=>{
        if(k===0){
          for(let j of [-15,11]){
            rect(j,-26,4,26,base);rect(j,-24,1,19,lit);
          }
          rect(-20,-5,40,5,base);
          for(let j=-12;j<=12;j+=8){
            const h=r(29,45);
            line(j,-h,j+3,-5,edge,3);line(j,-h,j+3,-5,lit);
            poly(stone,j-4,-h,j-1,-h-11,j+4,-h,j,-h+4);
            line(j-1,-h-9,j+2,-h,light);
          }
          rect(-20,-20,40,7,base);rect(-18,-20,36,1,lit);
        }else if(k===1){
          rect(-23,-18,46,17,base);rect(-27,-21,54,5,stone);rect(-25,-21,50,1,lit);
          for(let j of [-14,0,14]){
            pointed(j,-15,11,14,stone);line(j,-12,j,-6,edge);rect(j-2,-10,5,1,lit);
          }
          disc(-14,-27,6,edge);rect(-18,-29,3,3,base);rect(-12,-29,3,3,base);
          rect(-17,-25,7,3,edge);
        }else if(k===2){
          for(let j of [-19,16])rect(j,-22,4,22,base);
          rect(-24,-24,48,5,base);rect(-23,-24,46,1,lit);
          for(let i=0;i<4;i++){
            const j=round(r(-21,-16)),v=-29-i*5;
            rect(j,v,20,5,i%2?edge:stone);rect(j+6,v+1,13,3,'#b3805e');
          }
          line(4,-25,12,-30,light,2);line(12,-30,24,-31,light,2);
        }else{
          cable(-17,-136,12,-3,0,base,true);ring(11,-10,10,base,4);ring(11,-10,9,lit);
          for(let j=0;j<7;j++){
            const x=round(r(-24,26));poly(stone,x-7,0,x,-r(4,17),x+7,0);
          }
        }
        if(k!==3)for(let i=0;i<3;i++){
          const h=round(r(5,16)),v=-(k===0?0:k===1?21:24),u=10+i*4;
          rect(u,v-h,3,h,'#b88568');rect(u,v-h,1,h,'#e4bf91');
          glow(u,v-h-3,12,lit,.4);disc(u+1,v-h-3,1,light,2);
        }
      });
    }
  }
}
function structureArt(p,r){
  if(g.inside)chamberProps();
  for(const b of g.blocks){
    if(b.type!=='slab')continue;
    const {x,y,w}=b;
    rect(x,y,w,22,NIGHT);rect(x+2,y+3,w-4,16,p[9]);rect(x+1,y+19,w-2,1,p[10]);
    for(let u=x+12;u<x+w-9;u+=32){
      rect(u-10,y+8,20,9,p[8]);rect(u-9,y+9,18,7,p[9]);
      if((u-x)%96===12)star(u,y+13,3,p[4]);
    }
    masonry(r,x,y,w,13,p,true);
    rect(x,y,w,1,'#ffe3ac');
  }
  for(const h of g.ladders){
    for(let d of [-1,1]){
      rect(h.x+d*11-2,h.y-7,5,164,'#211322');rect(h.x+d*11-1,h.y-7,3,164,'#ab7040');
      rect(h.x+d*11-1,h.y-7,1,164,'#f5bd73');
    }
    for(let y=h.y;y<h.foot;y+=10){
      rect(h.x-11,y,23,4,NIGHT);rect(h.x-11,y,23,2,'#d39051');
      rect(h.x-10,y,2,2,BONE);rect(h.x+9,y,2,2,BONE);
    }
    rect(h.x-26,h.y,52,3,'#bd8a63');rect(h.x-26,h.y,52,1,'#ffeabd');
  }
  for(const d of g.doors){
    at(d.x,d.y,1,1,()=>{
      for(const [w,h,c] of [[83,102,NIGHT],[76,98,'#51516b'],[71,94,'#262538'],[64,88,'#857467'],[61,86,'#100d20'],[52,80,'#22505d'],[46,76,'#08111e']]){
        pointed(0,-h,w,h,c);
      }
      for(let i of [-1,1]){
        let x=i*33;
        rect(x-5,-64,11,64,NIGHT);rect(x-4,-61,8,58,'#64536a');
        rect(x-2,-61,2,58,'#ac8872');
        for(let n of [-62,-32,-9]){rect(x-8,n,16,7,NIGHT);rect(x-7,n+1,14,3,'#c39669')}
        rect(x-2,-45,4,4,doorHue);
      }
      for(let n=-16;n<=16;n+=8)rect(n,-52,1,51,'#23505b');
      for(let n=0;n<4;n++){
        rect(-21+4*n,-2-n*4,42-8*n,2,'#397584');
        rect(-21+4*n,-1-n*4,42-8*n,1,'#112437');
      }
      disc(0,-81,11,NIGHT);ring(0,-81,10,'#eac694',2);ring(0,-81,7,'#226677');
      for(let j=0;j<=d.id;j++)rect(j*4-2*d.id-1,-85,2,9,BONE);
    });
  }
  for(const s of g.slopes)stoneRun(s,p);
}
function mechanismsArt(t){
  for(const b of g.blocks){
    if(b.open||b.type==='slab')continue;
    const {x,y,w,h}=b;
    if(b.type==='grille'){
      for(let i=0;i<4;i++){
        rect(x+i*8,y,5,h-6,'#080a1c');rect(x+i*8+1,y,2,h-8,'#99849d');
        poly('#b69573',x+i*8,y+h-11,x+i*8+6,y+h-11,x+i*8+3,y+h);
      }
      for(let j=12;j<h-8;j+=43){rect(x-2,y+j,36,8,NIGHT);rect(x,y+j,32,2,GOLD)}
      disc(x+16,y+70,11,NIGHT);ring(x+16,y+68,4,GOLD,2,6);rect(x+10,y+68,13,8,GOLD);rect(x+15,y+70,3,4,NIGHT);
    }else{
      rect(x,y,w,h,NIGHT);
      for(let n=1;n<h-9;n+=11){
        rect(x+2,y+n,28,10,'#554156');rect(x+2,y+n,28,1,'#aa8073');
        rect(x+10+(n%2)*12,y+n,1,10,NIGHT);
      }
      for(let j=0;j<(b.strength===1?2:1);j++)for(let n=0;n<10;n++){
        const f=i=>x+14+sin(i*23)*8+j*7;
        line(f(n),y+10+n*11,f(n+1),y+21+n*11,NIGHT,4);
        line(f(n)+1,y+11+n*11,f(n+1)+1,y+22+n*11,'#ff9864');
      }
    }
  }
  if(g.lever){
    const {x,y,pulled}=g.lever,d=pulled?1:-1,c=pulled?AQUA:GOLD;
    rect(x-13,y-8,27,8,NIGHT);rect(x-10,y-7,20,3,'#826053');
    line(x,y-7,x+d*12,y-35,ink,6);line(x+1,y-7,x+1+d*12,y-36,c,2);
    disc(x+d*12,y-35,7,NIGHT);disc(x+d*12,y-35,5,c);star(x+d*12,y-35,3,BONE);
    glow(x+d*12,y-35,21,c,.49);
  }
  for(const a of g.pendulums){
    const {x,y}=pendulum(a);
    line(a.x,a.y,x,y,NIGHT,5);line(a.x+1,a.y,x+1,y,'#937484',2);
    disc(a.x,a.y,6,NIGHT);ring(a.x,a.y,4,GOLD);
    at(x,y,1,1,()=>{
      C.rotate(t*5);
      for(let i=0;i<8;i++){C.rotate(TAU/8);poly('#ff9067',-6,-10,6,-17,4,-7)}
      disc(0,0,11,ink);ring(0,0,9,FIRE,2);star(0,0,5,GOLD);
    });
  }
  if(g.inside){
    const [, , ,lit,light]=vaultPal[g.stage];
    for(let y=FLOOR;y>g.minCam;y-=156)for(let x=10;x<g.length;x+=190){
      if(abs(y-85-g.camY-180)>208||abs(x-g.cam-320)>348)continue;
      glow(x,y-85,41+sin(t*9+x)*4,lit,.27);
      for(let i=0;i<3;i++){
        const v=(i*.31+t*.71)%1;
        fade(1-v,()=>rect(x+sin(x+t*3+i)*4,y-89-v*22,1,2,light));
      }
    }
  }
  for(const d of g.doors){
    glow(d.x,d.y-31,43,doorHue,.22+.12*sin(t*2));
    at(d.x,d.y-37+sin(t*3)*3,1,1,()=>{C.rotate(Math.PI*.5);arrow(0,0,7,doorHue)});
  }
  for(const item of g.loot){
    if(item.taken||abs(item.x-g.cam-320)>348||abs(item.y-g.camY-180)>215)continue;
    const card=item.kind==='card',c=card?cardHue:lifeHue;
    disc(item.x,item.y,12,'#070512a9',3);
    at(item.x,item.y-(card?23:15)+sin(t*3+item.x)*2,1,1,()=>{
      glow(0,0,card?26:19,c,.41);
      if(card){
        rect(-9,-13,19,27,NIGHT);rect(-8,-12,17,25,'#ffdd84');
        rect(-7,-11,15,23,'#482374');rect(-6,-10,13,21,'#a778f3');rect(-5,-9,11,19,'#301845');
        poly(cardHue,0,-8,4,0,0,8,-4,0);star(0,0,3,BONE);
        star(9,-11+sin(t*4)*3,3,BONE);rect(-6,19,13,1,cardHue);
      }else{
        disc(0,2,9,NIGHT);rect(-4,-10,9,10,NIGHT);rect(-4,-11,9,3,'#d0904d');
        disc(0,2,7,lifeHue);disc(0,4,6,'#bf143f');rect(-3,-7,7,4,'#923544');
        rect(-4,-7,9,1,GOLD);rect(-4,-4,3,2,'#ffc1c8');
        rect(-1,-2,3,9,BONE);rect(-4,1,9,3,BONE);
      }
    });
  }
}
function skillArt(){
  for(const a of g.arts){
    if(a.kind===0){
      for(let d of [0,Math.PI])at(a.x,a.y,1,1,()=>{
        const rim=[],core=[];
        for(let i=0;i<=23;i++){
          const theta=d+a.dir*(a.t*23-i*.092),r=a.radius;
          rim.push(cos(theta)*r,sin(theta)*r*.67);
          core.unshift(cos(theta)*(r-14+i*.58),sin(theta)*(r-14+i*.58)*.67);
        }
        poly(AQUA,...rim,...core);star(rim[0],rim[1],6,BONE);
      });
    }else if(a.kind===1)at(P.x,P.y-18,a.dir,1,()=>{
      poly('#a779ff',-95,13,44,0,-95,-12,-45,0);poly(BONE,-57,4,58,0,-57,-4);
      ring(18,0,7,'#e5baff',2,19);
    });
    else if(a.kind===2){
      const n=owns('extra')?2:1;
      for(let i=-n;i<=n;i++){
        const x=a.x+i*48;
        if(!blockedByGate(a.x,a.y,x,a.y)){ring(x,a.y+17,22,GOLD,1,6);star(x,a.y,6,GOLD)}
      }
    }else{glow(P.x,P.y-19,48,FIRE,.68);ring(P.x,P.y-19,26,FIRE,2)}
  }
  for(const s of g.shots)if(s.fire)at(s.x,s.y,Math.sign(s.vx),1,()=>{
    glow(0,0,54,FIRE,.51);
    poly('#bf2e36',-44,-41,8,-17,19,0,5,17,-44,41,-21,17,-56,5,-27,-5);
    poly('#ff792d',-32,-37,12,-17,19,0,9,16,-31,37,-12,15,-31,5,-7,-7);
    poly('#fff7a3',-24,-33,10,-15,19,0,12,14,-25,34,3,9,7,-6);
  });
  for(const a of g.effects)if(a.type==='lightning'){
    fade(a.life/.27,()=>{
      let x=a.x;
      for(let i=0;i<11;i++){
        const u=x+sin(i*5+a.life*70)*14;
        line(x-2,a.y-11*i,u-2,a.y-11*i-11,'#fd8433',6);line(x,a.y-11*i,u,a.y-11*i-11,BONE,3);x=u;
      }
      glow(a.x,a.y,47,GOLD,.62);ring(a.x,a.y,34,BONE,2,7);
    });
  }
}
