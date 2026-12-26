'use strict';
function buildTerrain(){
  let r=seeded(g.seed),p=sunset;
  terrain=buffer(g.length,H-g.minCam,()=>{
    C.translate(0,-g.minCam);
    if(g.inside)vaultBackdrop(r);
    else for(let x=0;x<g.length;x+=59){
      for(let i=0;i<8;i++){
        let u=x+r(-20,20),v=FLOOR-r(4,31);
        poly(p[9],u-7,FLOOR,u-4,v,u+3,v-6,u+7,FLOOR);
        line(u-4,v,u+3,v-6,p[10]);
      }
      if(g.stage===1)pointed(x,233,41,69,p[9]);
    }
    for(let a of g.lifts){
      for(let s of [-1,1]){
        let x=a.x+a.w*.5+s*46;
        rect(x-1,a.top-48,3,a.bottom-a.top+48,p[9]);rect(x,a.top-48,1,a.bottom-a.top+48,p[10]);
        for(let j=a.top-47;j<a.bottom;j+=8)rect(x-1,j,3,3,p[9]);
        disc(x,a.top-46,6,NIGHT);ring(x,a.top-46,4,GOLD);
      }
      rect(a.x+3,a.top-53,a.w-6,4,p[9]);
    }
    for(let gate of g.gates)gateArt(gate,p);
    for(let a of g.plats){
      if(a.style==='lift'||a.style==='hatch')continue;
      if(a.style==='altar'||a.style==='portal'){
        for(let i of [16,a.w-16]){
          let x=a.x+i;
          rect(x-4,a.y-60,9,60,p[9]);rect(x-3,a.y-56,2,53,p[10]);
          poly(p[9],x-8,a.y-56,x,a.y-76,x+8,a.y-56);
          rect(x-7,a.y-57,14,2,p[4]);star(x,a.y-61,2,p[5]);
          banner(x-4,a.y+12,12,35,'#941f36',i,0);
        }
        cable(a.x+16,a.y-56,a.x+a.w-16,a.y-56,43,p[9]);
      }
      if(a.style==='chain'){
        for(let s of [10,a.w-10])cable(a.x+s,a.y+2,a.x+s+(s===10?-1:1)*78,a.y-98,12,p[9]);
      }
      if(a.style==='bridge'){
        for(let z=7;z<a.w;z+=26){
          rect(a.x+z,a.y-13,3,13,p[9]);rect(a.x+z-1,a.y-14,5,2,p[10]);
        }
        rect(a.x+7,a.y-11,a.w-14,2,p[9]);
      }
      for(let x=a.x+14;x<a.x+a.w-12;x+=32){
        let len=round(r(0,9));
        for(let j=0;j<len;j++){
          rect(x,a.y+9+j*3,j%2?2:3,3,p[9]);rect(x+1,a.y+8+j*3,1,1,p[10]);
        }
      }
      masonry(r,a.x,a.y,a.w,12,p,true);
      if(a.style==='altar'||a.style==='portal')rect(a.x,a.y,a.w,2,GOLD);
      if(g.stage===0||g.stage===3){
        for(let j=0;j<13;j++){
          let x=a.x+r(1,a.w-8),len=r(2,18);
          rect(x,a.y+3,2,len,g.stage===0?'#325041':'#697bb5');
          rect(x-2,a.y+2,7,2,g.stage===0?'#739153':'#d3e8ff');
        }
      }
      if(g.stage===1)for(let i=8;i<a.w-5;i+=18)rect(a.x+i,a.y+6,6,1,AQUA);
    }
    structureArt(p,r);
    masonry(r,0,FLOOR,g.length,76,p);
    if(g.inside)return;
    for(let i=0;i<g.length;i+=120){
      if(i%240===0)continue;
      const x=i+13;
      rect(x-1,250,3,48,NIGHT);rect(x-3,253,7,7,p[9]);rect(x-2,255,4,2,GOLD);
      rect(x-6,249,12,4,NIGHT);rect(x-5,251,10,1,p[10]);
    }
  });
}
function torch(x,y,t){
  glow(x,y-7,30+sin(t*14+x)*3,'#ff5a1f',.4);
  for(let i=0;i<9;i++){
    let f=(t*2+i*.17)%1;
    rect(x-4+i+sin(t*12+i)*1.5,y-3-f*11,3,4+4*f,'#fa4125');
  }
  disc(x,y-4,4,'#ff8b25',5);disc(x,y-3,2,'#ffec8d',4);
  for(let i=0;i<3;i++)rect(x+sin(t*6+i)*4,y-((t*15+i*7)%19),1,2,GOLD);
}
function arrow(x,y,n,c){
  poly(c,x-n*.65,y-n,x,y-n,x+n*.92,y,x,y+n,x-n*.65,y+n,x+n*.25,y);
}
function mechanism(d,t){
  let ringType=d.type==='ring',jump=d.type==='spring',w=jump?17:31,base=jump?GOLD:AQUA,c=d.cd>0?'#736280':base;
  at(d.x,d.y,1,1,()=>{
    if(!d.cd)glow(0,-3,jump?24:39,c,.36);
    if(ringType){
      let y=round(3*sin(t*4+d.x));
      ring(0,y,16,'#19213a',4,21);ring(0,y,16,c,1,21);ring(0,y,13,c,2,18);
      rect(-2,y-23,5,5,NIGHT);rect(-1,y-22,3,3,c);rect(-2,y+18,5,5,NIGHT);rect(-1,y+19,3,3,c);
      if(!d.cd){arrow(-3,y,5,c);arrow(3,y,5,c);star(11,y+12,3,BONE)}
      return;
    }
    rect(-w-1,-2,w*2+2,11,NIGHT);
    rect(-w,-2,w*2,2,c);rect(-w,6,w*2,1,c);
    for(let i=-w+3;i<w-2;i+=6)rect(i,1,3,3,d.cd?'#352c4b':c);
    if(d.cd)return;
    if(jump){
      for(let j=0;j<2;j++){
        const y=-7-j*6-(t*9%5);
        poly(c,-9,y,0,y-6,9,y,4,y,0,y-3,-4,y);
      }
    }else{
      for(let j=-1;j<=1;j++){
        let x=j*13+round(t*15%6)-3;
        arrow(x,-10,6,j===0?BONE:c);
      }
    }
    for(let j=0;j<6;j++){
      let age=(t*1.5+j*.153)%1;
      fade(1-age,()=>rect(sin(j*217+d.x)*w,-age*(jump?39:22),1,3,c));
    }
  });
}
function drawMonster(e,t){
  if(e.x<g.cam-124||e.x>g.cam+W+124||e.y<g.camY-28||e.y>g.camY+H+110)return;
  const x=e.x,y=e.y,b=e.scale;
  if(!e.flying)disc(x,y,16*b,'#05031894',3);
  if(e.wind>0){
    const k=1-e.wind/e.charge;
    glow(x,y-17,43*b,'#ee172c',.24+k*.34);
    if(e.action==='mend'&&e.ally){
      const a=e.ally;
      line(e.x,e.y-26,a.x,a.y-21,'#84fdac98');ring(a.x,a.y-18,18+7*k,'#93ffc3',1);
      for(let j=0;j<4;j++){
        const u=(t+j/4)%1;star(mix(x,a.x,u),mix(y-26,a.y-21,u),1,'#afffdc');
      }
    }else if(e.action==='embers'){
      for(const d of [-1,0,1])for(let l=24;l<220;l+=8)rect(x+cos(e.aim+d*.225)*l,y-19*b+sin(e.aim+d*.225)*l,2,1,'#ff9674');
    }else if(e.action==='rupture'){
      rect(x-176,y-3,352,2,'#ed382c86');rect(x-176*k,y-2,352*k,1,GOLD);
    }else if(e.action==='brand'){
      rect(e.markX-26,e.markY-134,52,134,grad(e.markY-134,e.markY,'#ec286400','#ff235073'));
      rect(e.markX-26,e.markY-2,52,2,FIRE);star(e.markX,e.markY-14,5,'#fa6579');
    }else if(['shot','barrage','dive','sickle','orb'].includes(e.action)){
      for(let l=11;l<(e.action==='dive'?111:308);l+=6)rect(x+cos(e.aim)*l,y-19*b+sin(e.aim)*l,3,1,'#ff5844');
    }else{
      const w=e.action==='quake'?61*b:e.type==='boss'?298:({pounce:145,skewer:117,spin:123,flurry:155})[e.action]||90;
      let a=e.action==='quake'?x-w:e.dir===1?x:x-w;
      rect(a,y-3,e.action==='quake'?w*2:w,3,'#ff2141a0');
      rect(a,y-2,e.action==='quake'?w*2*k:w*k,1,'#ffa98f');
    }
  }
  if(e.swing>0&&!['quake','rupture'].includes(e.action)){
    for(let j=0;j<8;j++)rect(x-e.dir*rnd(0,40),y-rnd(3,29*b),rnd(3,19),1,'#e33d42af');
  }
  if(e.type==='boss'){
    C.save();C.beginPath();C.rect(x-260,y-200,520,201);C.clip();
    at(x,y,e.dir*b,b,()=>beast(e,t));C.restore();
  }else at(x,y,e.dir*b,b,()=>beast(e,t));
  if(e.shield){
    ring(x,y-24,24,AQUA,1,27);
    at(x,y,e.dir,1,()=>{
      poly('#11172c',5,-34,12,-37,22,-33,22,-15,12,-6,5,-14);
      poly('#254c66',7,-32,13,-35,20,-32,20,-16,13,-9,7,-15);
      arrow(12,-23,6,AQUA);rect(20,-31,1,16,AQUA);
    });
  }
  if(e.flash>0)glow(x,y-21,30*b,'#fffce5',e.flash*7);
  if(e.hp<e.maxHp&&e.type!=='boss'){
    rect(x-13,y-39*b,26,4,NIGHT);rect(x-12,y-38*b,24*(e.hp/e.maxHp),2,'#fa4761');
  }
  if(e.keeper){
    const u=y-57*b+sin(t*4+e.seed)*2-(e.wind?16:0);
    glow(x,u,14,GOLD,.55);
    poly(NIGHT,x,u-9,x+7,u,x,u+9,x-7,u);
    poly(GOLD,x,u-7,x+5,u,x,u+7,x-5,u);
    poly('#a25530',x,u-3,x+2,u,x,u+3,x-2,u);
    rect(x-10,u-1,4,2,GOLD);rect(x+7,u-1,4,2,GOLD);
  }
  if(e.stun>.16)for(let i=0;i<3;i++)star(x+10*sin(t*8+i*2),y-45*b+3*cos(t*8+i*2),2,GOLD);
  if(e.wind){
    const h=y-47*b-3*sin(t*23);
    const flash=e.wind<=.13&&!['brand','mend'].includes(e.action);
    if(flash){glow(x,h,20,GOLD,.85);ring(x,h,11,BONE)}
    poly(flash?'#ff8c27':'#550e25',x,h-10,x+7,h,x,h+10,x-7,h);
    rect(x-1,h-5,3,6,'#ffdb67');rect(x-1,h+3,3,2,BONE);
  }
}
function trail(p){
  const a=p.attack;if(!a||a.kind>=CANNON)return;
  const m=pose(a),f=m.phase,r=a.range;
  if(a.lance)return piercingTrail(a,f);
  const heavy=isHeavy(a.kind),c=heavy?GOLD:tierColor[a.tier];
  if(heavy&&f<0){
    const w=clamp(a.elapsed/a.wind);
    rect(p.x-14,p.y-54,28,4,NIGHT);rect(p.x-13,p.y-53,26*w,2,w>.78?BONE:GOLD);
  }
  if(f<0||f>1.46)return;
  at(p.x,p.y-18,a.dir,1,()=>fade(clamp((1.47-f)*1.8),()=>{
    if(a.kind===1){
      let length=r*(.44+.64*m.u);
      for(let j of [-1,1])poly(c,0,6*j,length-15,3*j,length+5,0,length*.44,8*j);
      poly(BONE,13,-1,length+12,m.angle*length,13,2);
      ring(length*.64,0,5,c,2,15);return;
    }
    const from=clamp(f-.65),to=clamp(f);
    // Sample the actual wrist and blade angle to keep the trail attached
    // through the upswing, the downstroke and the two-handed follow-through.
    const path=[];
    for(let i=0;i<=24;i++){
      const u=i/24,t=pose(a,mix(from,to,u));
      path.push({len:bladeLength(a,t),x:t.lean+t.x,y:t.bob+t.y+18,dx:cos(t.angle),dy:sin(t.angle),width:sin(u*Math.PI)});
    }
    for(let n=0;n<3;n++){
      const rim=[],core=[];
      for(let {x,y,dx,dy,width,len} of path){
        const R=len*[1.06,.99,.90][n];
        const q=R-((n===2?12:5)+(heavy?5:1))*width;
        rim.push(x+dx*R,y+dy*R);core.unshift(x+dx*q,y+dy*q);
      }
      const color=heavy&&a.tier===3&&n===0?FIRE:n===1?BONE:n===2?c+'80':c;
      poly(color,...rim,...core);
      if(n===0&&a.tier>=2){
        for(let i=2;i<path.length;i+=3){
          const {x,y,dx,dy,width,len}=path[i],b=len+4+(i%4)*2;
          line(x+dx*b,y+dy*b,x+dx*b+dy*width*12,y+dy*b-dx*width*12,color);
        }
      }
    }
    if(heavy&&canClash(a)){
      glow(22,-4,45,GOLD,.38);ring(18,0,15,'#ffed99',1,20);
    }
  }));
}
function effects(){
  linkFX();
  for(let s of g.shots){
    let c=s.reflected?GOLD:s.friendly?AQUA:FIRE;
    glow(s.x,s.y,18,c,.61);
    if(s.curve||s.reflected){
      ring(s.x,s.y,8,c,2);star(s.x,s.y,4,BONE);
      for(let i=0;i<3;i++){
        const a=g.timeIn*17+i*2.094;
        line(s.x+cos(a)*7,s.y+sin(a)*7,s.x+cos(a+.36)*12,s.y+sin(a+.36)*12,c,2);
      }
    }else if(s.friendly){ring(s.x,s.y,6,c,2,19);rect(s.x,s.y-13,2,25,BONE)}
    else{
      line(s.x,s.y,s.x-s.vx*.063,s.y-s.vy*.063,'#e32842',4);
      disc(s.x,s.y,s.big?7:4,c);disc(s.x,s.y,2,BONE);
    }
  }
  for(let a of g.effects){
    const f=a.life/a.duration;
    if(a.type==='afterblade'){
      const m=pose(a.act);
      fade(.4*f,()=>at(a.x,a.y,a.dir,1,()=>{
        at(m.x+m.lean,m.y+m.bob,1,1,()=>armament(a.act.kind,m.angle,bladeLength(a.act,m)/lengths[a.act.kind],true));
      }));
    }else if(a.type==='muzzle')burstArt(a,f);
    else if(a.type==='retract'){
      const x=mix(P.x,a.x,f),y=mix(P.y-20,a.y,f);
      line(P.x,P.y-20,x,y,'#edfada9d',1);
      claw(x,y,Math.atan2(y-P.y+20,x-P.x),.54);
    }
    else if(['shard','soul','fracture'].includes(a.type))debris(a,f);
    else if(a.type==='dust'){
      const size=Math.ceil(f*a.size);
      line(a.x,a.y,a.x-a.vx*.027*f,a.y-a.vy*.027*f,a.color,size);
    }else if(a.type==='cut'){
      const w=a.size*(1-f*.57);
      at(a.x,a.y,a.dir,1,()=>{poly(a.color,-w,w*.68,-3,-4,w,-w*.76,2,4);star(0,0,5*f,BONE)});
    }else if(a.type==='ring'){
      const r=a.r*Math.sqrt(1-f);
      fade(f,()=>ring(a.x,a.y,r,a.color,1+f*2,a.r>60?r*.52:r));
    }
  }
}
function warningZone(h,t){
  const x=h.x,y=h.y,w=h.width,v=h.beam?Math.max(75,y-g.camY):68;
  if(h.delay>0){
    let k=1-h.delay/h.duration;
    rect(x-w,y-v,w*2,v,grad(y-v,y,'#ff333220','#fd2038a0'));
    rect(x-w,y-3,w*2,3,'#ac1b41');rect(x-w,y-3,w*2*k,3,'#ffd771');
    rect(x-4,y-31,9,17,'#861530');rect(x-1,y-29,3,8,BONE);rect(x-1,y-19,3,3,BONE);
    for(let a of [-1,1])rect(x+a*w,y-v,1,v,'#ff624a');
  }else{
    const f=clamp(h.active*6);
    glow(x,y-22,56,'#ff3b20',f);
    for(let i=-w;i<w;i+=2){
      let z=(h.beam?v:v*(1-.43*abs(i/w)))*f,hh=z*(h.beam?1:rnd(.74,1.3));
      rect(x+i,y-hh,2,hh,abs(i)<w*.54?'#fff898':'#ff5123');
      rect(x+i,y-hh*.68,2,hh*.68,'#fff2c3');
    }
  }
}
function world(t){
  const cam=round(g.cam),r=g.shake;
  const sx=round(rnd(-r,r)),sy=round(rnd(-r,r));
  if(g.inside)rect(0,0,W,H,NIGHT);else landscape(cam,t);
  at(-cam+sx,-round(g.camY)+sy,1,1,()=>{
    blit(terrain,0,g.minCam);
    for(let p of g.lifts){
      const y=p.y;
      rect(p.x,y,p.w,13,NIGHT);rect(p.x,y,p.w,2,BONE);rect(p.x+5,y+4,p.w-10,2,GOLD);
      for(let k=-1;k<=1;k++)at(p.x+p.w/2+k*13,y+5,1,1,()=>{C.rotate(-Math.PI/2);arrow(0,0,5,GOLD)});
    }
    g.links.forEach((pair,j)=>{
      const c=['#75f5e3','#c5a1ff','#ffb867'][j];
      for(let d of pair)at(d.x,d.y,1,1,()=>{
        glow(0,-25,35,c,.34);ring(0,-4,24,c,1,5);
        poly(NIGHT,0,-52,13,-26,0,-6,-13,-26);
        for(let s of [-1,1]){
          line(0,-50,s*12,-26,c);line(s*12,-26,0,-8,c);
        }
        ring(0,-26,6,c,1,8);star(0,-26,3,c);star(0,-54+sin(3*t)*3,2,BONE);
      });
    });
    if(!g.inside){
      banner(18,84,14,83,'#bc2341',3,t);banner(g.length-30,84,14,83,'#bc2341',2,t);
      for(let i=133;i<g.length;i+=240)if(i>cam-30&&i<cam+W+30&&!g.doors.some(d=>abs(d.x-i)<44&&d.y===FLOOR))torch(i,249,t);
    }
    mechanismsArt(t);
    for(let d of g.devices)mechanism(d,t);
    for(let h of g.hazards)warningZone(h,t);
    if(g.exit&&g.exit.x<cam+W+55)portal(g.exit.x,g.exit.y,t,!remaining());
    for(let trap of g.traps){
      rect(trap.x-24,FLOOR-2,48,6,NIGHT);
      for(let i=-20;i<=20;i+=5)rect(trap.x+i,FLOOR-1,3,3,FIRE);
    }
    for(const a of g.effects)if(a.type==='echo')burstArt(a,a.life/a.duration);
    for(let e of g.enemies)drawMonster(e,t);
    for(let o of g.ghosts){
      fade(o.life*1.64,()=>at(o.x,o.y,o.face,1,()=>hero(t,o)));
    }
    chainArt(t);
    if(P.ground)disc(P.x,P.y,16,'#060319be',3);
    if(P.dash||P.over>0)glow(P.x,P.y-17,34,P.over>0?FIRE:AQUA,.75);
    if(P.riposte){glow(P.x,P.y-20,22,GOLD,.32);star(P.x+11*P.face,P.y-25,4,BONE)}
    if(P.plunge)poly(GOLD,P.x-12,P.y-42,P.x,P.y+6,P.x+12,P.y-42,P.x,P.y-21);
    C.save();C.beginPath();C.rect(0,g.minCam,g.length,FLOOR+7-g.minCam);C.clip();
    trail(P);
    fade(P.inv>0&&!P.dash&&!P.guardFlash&&sin(t*46)<0?.42:1,()=>at(P.x,P.y,P.face,1,()=>hero(t,P)));
    C.restore();skillArt();effects();
  });
  motes(t,cam,41);
  if(abs(P.vx)>286){
    const c=tierColor[tier()],sp=clamp(abs(P.vx)/MAX_SPEED);
    fade(sp*.46,()=>{
      for(let i=0;i<38;i++){
        const y=(i*71.789+81)%358,x=(i*271.4-t*P.face*530+200000)%800-80;
        if(y<82||y>280||abs(x-320)>211)rect(x,y,(14+i%7*12)*sp,1,c);
      }
    });
  }
  if(g.flash>0)fade(g.flash,()=>rect(0,0,W,H,'#fff6a3'));
  if(g.damageFlash>0)fade(g.damageFlash*2,()=>{
    rect(0,0,W,H,grad(0,H,'#f82e46','#df212000','#df212000','#f82e46'));
  });
}


function gateArt(a,p){
  const x=a.x,y=a.y,b=a.tunnel?FLOOR-28:FLOOR;
  rect(x-27,y,54,b-y,NIGHT);
  for(let j=y+4;j<b-13;j+=13){
    for(let i=-23;i<23;i+=16){
      rect(x+i,j,15,12,p[9]);rect(x+i,j,15,1,p[8]);
    }
  }
  for(let s of [-1,1]){
    const u=x+21*s;
    rect(u-4,y,9,b-y,p[8]);rect(u-2,y,4,b-y,p[9]);rect(u+3*s,y,1,b-y,p[10]);
    for(let j of [y+19,y+51,b-18]){
      rect(u-6,j,13,7,NIGHT);rect(u-6,j,13,3,p[10]);rect(u-2,j+1,4,3,p[9]);
    }
  }
  banner(x-11,y+17,21,78,'#94233b',4,0);
  rect(x-27,b-11,54,11,NIGHT);rect(x-27,b-10,54,2,p[10]);
  for(let i=-22;i<=22;i+=11)rect(x+i,b-6,2,2,GOLD);
  if(a.tunnel){
    rect(x-27,b,54,28,'#0a071dbd');
    for(let j of [-1,1])at(x+j*13,b+13,-j,1,()=>arrow(0,0,5,'#be9fff'));
    rect(x-29,b-1,58,1,'#c095ff');
  }else for(let i=-8;i<=8;i+=8)arrow(x+i,b-28,5,p[10]);
}
function portal(x,y,t,open){
  const c=open?AQUA:'#ff7c51';
  glow(x,y-42,68,c,.43);
  disc(x,y-43,28,'#110a29c0',42);
  for(let s of [-1,1]){
    const b=x+s*30;
    rect(b-6,y-58,12,58,NIGHT);rect(b-4,y-60,2,59,steel);
    rect(b-9,y-6,18,6,ink);rect(b-7,y-60,14,5,'#996060');
    rect(b,y-52,2,38,c);
  }
  ring(x,y-43,28,NIGHT,5,42);ring(x,y-43,25,c,2,39);
  for(let i=0;i<10;i++)star(x+29*cos(i*.628+t),y-43+42*sin(i*.628+t),2,c);
  if(open){arrow(x-4,y-40,10,c);arrow(x+6,y-40,10,BONE)}
  else{ring(x,y-47,6,c,2,8);rect(x-9,y-45,18,14,c);rect(x-1,y-42,3,7,NIGHT)}
}
