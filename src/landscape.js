'use strict';
// Sky, rim light, haze, far town, middle ground, near ground, stone highlights.
const palettes=[
 ['#112a3a','#30505b','#799482','#f5bf76','#ffe097','#fff4ca','#8f8266','#59695d','#374850','#19232d','#878374'],
 ['#080d1e','#111830','#183449','#23848a','#6de2d4','#d7ffc3','#307281','#235069','#1c3546','#0c1826','#516b71'],
 ['#1d1022','#461731','#a03c42','#df7544','#ffbc51','#fff2c2','#75303a','#522034','#482133','#230f25','#946048'],
 ['#161b44','#343d7b','#7869aa','#d2a5cd','#ffdaab','#fff3c2','#79779f','#535783','#373460','#161733','#807697'],
 ['#1f0a25','#421335','#862342','#ed393a','#ff7936','#ffcf62','#9f2439','#671c35','#370f29','#1b0d25','#834053']
];
let terrain, vista, shade, landscapeKey='', sunset;
function cloud(r,x,y,w,h,col,edge){
  const coarse=[];
  for(let i=0;i<13;i++){
    let off=r(-1,1);
    coarse.push([off*w*.45,(1-abs(off)*.7)*r(.4,1.15)*h,r(.08,.32)*w]);
  }
  for(let j=0;j<h*1.15;j++){
    let a=1000,b=-1000;
    for(const [dx,v,span] of coarse)if(j<v){
      let extent=Math.sqrt(1-(j/v)**2)*span;
      a=Math.min(a,dx-extent);b=Math.max(b,dx+extent);
    }
    if(b>a)rect(x+a+r(-3,2),y-j,b-a+r(-3,4),1,j<=1?edge:col);
  }
  for(let j=0;j<10;j++)rect(x+r(-.7,.3)*w,y+r(1,5),r(3,w*.5),1,col);
}
function makeSky(p,title,stage){
  let r=seeded(68+stage);
  let x=title?384:443,y=title?133:120,s=title?72:55;
  rect(0,0,W,H,grad(-25,231,...p.slice(0,5)));
  glow(x,y,220,p[3],.83);
  for(let i=0;i<210;i++){
    let a=r(0,W),b=r(0,130);
    rect(a,b,1,1,'#ffddba66');if(r()<.065)star(a,b,2,'#ffe9c077');
  }
  for(let j=0;j<56;j++){
    let a=r(0,640),b=r(40,214);
    rect(a,b,r(5,80),1,p[4]+'27');
  }
  for(let j=0;j<17;j++){
    let b=r(20,171);
    cloud(r,r(0,W),b,r(60,180),r(3,18),p[1]+'4f',p[4]+'29');
  }
  glow(x,y,s*2.1,p[4],.85);
  glow(x,y,s*1.22,p[5],.85);
  ring(x,y,s+9,p[5]+'7e');
  ring(x,y,s+29,p[4]+'75');
  for(let i=0;i<60;i++){
    let a=i*TAU/60;
    line(x+cos(a)*(s+28),y+sin(a)*(s+28),x+cos(a)*(s+(i%5?30:34)),y+sin(a)*(s+(i%5?30:34)),p[5]+'88');
  }
  disc(x,y,s,grad(y-s,y+s,p[5],'#fffada',p[4]));
  if(stage===4){disc(x-2,y-3,s-4,grad(y-s,y+s,'#240e28','#5c102b'));glow(x,y+s,s*.85,FIRE,.7)}
  if(stage===3)disc(x-17,y-13,s-6,grad(y-s,y+s,p[1],p[2]));
  // Broken bands of sunlit vapour.
  for(let i=0;i<35;i++){
    let a=r(0,W),b=r(69,211);
    if(abs(a-x)<s&&b<y+15) continue;
    cloud(r,a,b,r(19,118),r(1,10),p[2]+'73',p[5]+'63');
  }
  for(let i=0;i<23;i++){
    const a=r(x-136,x+108),b=r(y+7,y+63);
    rect(a,b,r(4,69),r(.5,2),p[3]+'88');
  }
  if(stage===3)for(let i=0;i<5;i++){
    let a=[-15,123,199,236,568][i]+r(-12,13),b=r(48,120),w=r(9,25);
    poly(p[6]+'a0',a-w,b,a+w,b,a+w*.5,b+5,a,b+w*.88,a-w*.5,b+6);
    rect(a-w,b-2,w*2,2,p[6]+'a0');
    for(let j=0;j<5;j++)rect(a+r(-w*.7,w*.7),b-r(1,12),3,12,p[6]+'a0');
    rect(a+2,b-25,3,25,p[6]+'bf');rect(a+3,b-30,1,7,p[6]);
    for(let j=0;j<6;j++)rect(a+r(-w,w),b+r(10,27),r(.7,2),r(1,3),p[7]+'aa');
  }
  // Remote mountains.
  for(let k=0;k<2;k++){
    let h=0;
    for(let a=0;a<W;a++){
      h=clamp(h+r(-2.5,2.5),-12,12);
      let b=175+19*k+h+11*sin(a*.034+k*5)+20*cos(a*.017+k);
      rect(a,b,1,H-b,p[6]+(k?'ad':'6d'));
    }
  }
}
function cable(x,y,x2,y2,sag,col,chain=false){
  const len=Math.hypot(x2-x,y2-y),n=Math.ceil(len/(chain?7:3));
  let a=x,b=y;
  for(let i=1;i<=n;i++){
    let f=i/n,u=mix(x,x2,f),v=mix(y,y2,f)+4*f*(1-f)*sag;
    if(chain){
      line(a,b,u,v,col,3);
      if(i%2){line(a+1,b-1,u+1,v-1,col,2);line(a-1,b+2,u-1,v+2,col,2)}
    }else line(a,b,u,v,col);
    a=u;b=v;
  }
}
function spire(r,x,y,w,h,c,light,windows,style=0){
  x=round(x);y=round(y);w=round(w);h=round(h);
  const l=x-w,t=x+w,tip=y-h;
  rect(l,y,w*2,400-y,c);
  rect(l+1,y,2,360-y,light);
  if(style!==2){
    poly(c,l-3,y+2,x-3,y-h*.55,x,tip,x+4,y-h*.44,t+4,y+2);
    line(l-2,y,x,tip+1,light);
    line(x,tip+3,x,tip-10,c);rect(x-2,tip-5,5,1,c);
    if(w>10){
      for(let i=1;i<5;i++)rect(x-w*i/5-1,y-h+h*i/5,w*2*i/5+2,2,c);
      for(let i of [-1,1]){
        const u=x+i*w;
        poly(c,u-4,y+4,u,y-h*.36,u+4,y+4);
        rect(u-1,y-h*.36-7,2,12,c);
        rect(u-2,y-3,4,320-y,c);
      }
    }
  }else{
    for(let i=l;i<=t;i+=6)rect(i,y-5,3,6,c);
    rect(l-2,y-1,2*w+5,4,c);
    rect(x-1,tip,2,h,c);
    poly(c,x,tip,x+w+9,tip+3,x+5,tip+6,x+w+3,tip+8,x,tip+9);
  }
  rect(l-3,y,2*w+6,4,c);rect(l-2,y,2*w+4,1,light);
  const interval=w>10?6:4;
  for(let j=y+6;j<344;j+=round(w*1.35)+8){
    for(let i=l+3;i<t-1;i+=interval){
      let height=round(r(.43,.92)*w);
      rect(i,j,interval-2,height,light);
      if(r()<.53){
        rect(i+1,j,1,height,windows);
        if(w>10)rect(i+1,j+3,2,4,windows);
      }
    }
    rect(l-2,j+w+2,w*2+4,2,c);rect(l-1,j+w+2,w*2+2,1,light);
  }
}
function viaduct(x,y,n,w,h,col,edge){
  for(let j=0;j<n;j++){
    let a=x+w*j;
    rect(a,y,w,5,col);rect(a,y,w,1,edge);
    for(let k=0;k<w;k++){
      let f=abs(k-w/2)/(w*.43);
      let z=f>=1?H-y:5+(1-Math.sqrt(1-f*f))*h;
      rect(a+k,y+4,1,z,col);if(f<1)rect(a+k,y+4+z,1,1,edge);
    }
    for(let k=0;k<w;k+=6)rect(a+k,y-4,2,5,col);
    rect(a,y-4,w,1,col);
    rect(a-4,y-8,9,17,col);
    poly(col,a-5,y-6,a,y-16,a+5,y-6);
  }
}
function masonry(r,x,y,w,h,p,float=false){
  const d='#100e24',a=p[9],b=p[8],edge=p[10],cap=p[4];
  if(!float){
    rect(x,y,w,h,d);
    for(let j=y+10;j<y+h;j+=12){
      for(let i=x-r(0,17);i<x+w;i+=26){
        rect(i,j,25,11,r()<.5?a:'#171329');
        rect(i+1,j,23,1,b);
        if(r()<.5)rect(i+12,j+4,9,2,d);
      }
    }
    for(let i=x+20;i<x+w;i+=83){
      rect(i-7,y+10,16,h-10,d);rect(i-8,y+13,17,3,b);rect(i-6,y+16,2,h-16,b);
      rect(i-3,y+15,1,h-20,a);rect(i+3,y+15,2,h-20,a);
      poly(b,i-21,y+11,i-9,y+13,i-6,y+26);poly(b,i+20,y+10,i+6,y+25,i+6,y+12);
      rect(i-4,y+24,9,10,b);rect(i-3,y+25,7,8,d);
      rect(i-1,y+26,3,5,p[3]);rect(i,y+26,1,3,p[5]);
    }
    rect(x,y+16,w,h,grad(y+16,y+62,'#09091900','#070715db'));
  }else{
    rect(x+2,y+4,w-4,8,d);
    rect(x+6,y+10,w-12,4,a);rect(x+12,y+14,w-24,1,d);
    for(let i=x+11;i<x+w-6;i+=23){
      poly(d,i-7,y+10,i,y+20,i+8,y+10);
      rect(i-1,y+11,3,4,edge);rect(i,y+13,1,3,cap);
    }
  }
  rect(x,y,w,10,d);
  for(let i=x;i<x+w;){
    let m=Math.min(x+w-i,round(r(11,26)));
    rect(i,y,m-1,7,b);rect(i,y,m-1,3,edge);rect(i,y,m-1,1,cap);
    rect(i+2,y+3,m*.45,1,a);rect(i+1,y+1,1,4,edge);
    rect(i+1,y+7,m-2,1,a);
    for(let k=0;k<2;k++)rect(i+r(0,m-3),y+r(2,7),2,1,d);
    i+=m;
  }
  for(let i=x+4;i<x+w-6;i+=r(16,75)){
    for(let k=0;k<7;k++){
      const u=i+r(-3,6),v=y+r(-5,0);
      line(u,y-1,u+r(-3,1),v,k%2?edge:b);
    }
  }
}
function banner(x,y,w,h,color,phase,t){
  for(let j=0;j<h;j++){
    let f=j/h,b=x+sin(t*2.8+phase-j*.1)*4*f+6*f;
    if(j<h-10)rect(b,y+j,w,1,color);
    else{rect(b,y+j,w*(h-j)/24,1,color);rect(b+w-w*(h-j)/24,y+j,w*(h-j)/24,1,color)}
    if(j<h-6)rect(b+1,y+j,1,1,'#ff755564');
    if(abs(j-h*.48)<w*.63){let m=(1-abs(j-h*.48)/(w*.63))*w*.31;
      rect(b+w*.5-m,y+j,m*2,1,'#fc936bbc');
      rect(b+w*.5-m*.55,y+j,m*1.1,1,color)}
  }
  rect(x-3,y-2,w+6,2,NIGHT);
}
function buildLandscape(title,stage=0){
  let key=title?'menu':'level'+stage;
  if(key===landscapeKey)return;
  landscapeKey=key;
  const p=palettes[stage];sunset=p;
  const crypt=stage===1||stage===2;
  vista=[
    buffer(W,H,()=>crypt?sanctuary(p,stage):makeSky(p,title,stage)),
    buffer(1000,500,()=>farRuins(p,stage,title)),
    buffer(1420,702,()=>columns(p,stage,title))
  ];
  shade=buffer(W,H,()=>{
    if(title){
      let g=C.createLinearGradient(0,0,375,0);
      [[0,'#0a091afd'],[.4,'#160d27e6'],[.64,'#180d2b9e'],[.86,'#1d0a251b'],[1,'#1d0a2500']].forEach(([k,c])=>g.addColorStop(k,c));
      rect(0,0,W,H,g);
      rect(0,262,W,98,grad(262,H,'#0b091b00','#0b091bdf'));
      cable(505,-21,666,65,14,'#170f25',true);cable(596,-13,657,96,6,NIGHT,true);
      cable(503,-23,674,99,26,'#24152f');
      let r=seeded(876);
      for(let i=0;i<18;i++){
        let x=356+i*19,y=276+Math.floor(r(0,4))*6-4;
        if(i<5)y+=(5-i)*8;
        if(i>=5&&i<10)y=273;
        masonry(r,x,y,25,100,p);
        for(let j=0;j<8;j++)line(x+r(0,19),y,x+r(0,21),y-r(1,9),j%3?'#251634':'#93405b');
      }
      rect(358,292,284,96,grad(292,343,'#0b091b00','#090815'));
      for(let i=0;i<54;i++){
        const x=r(420,641),y=r(292,334);
        poly('#090815',x-15,y+16,x,y,x+13,y+7,x+18,362,x-15,362);
      }
      cable(-15,248,226,370,22,NIGHT,true);
      cable(-20,275,162,365,27,NIGHT,true);
    }else{
      rect(0,0,W,60,grad(0,60,'#08071aac','#0a091a00'));
      rect(0,184,W,160,grad(184,344,'#1e102900','#140e29a9'));
    }
  });
}
function landscape(cam,t,title=false){
  blit(vista[0],0,0);
  const lift=title?0:clamp(-g.camY/g.rise);
  blit(vista[1],-cam*.13,-118+lift*113);
  if(!title&&g.stage===0){
    fade(.89,()=>at(360-cam*.18,134+lift*71,1.32,1.32,()=>dragon(['#273736','#37483d','#4f5c4e','#96835c','#eee097','#fff0b3'],t,.05)));
  }
  if(!title&&g.stage===3){
    const x=740-((t*33+cam*.18)%910);
    fade(.52,()=>at(x,152+31*sin(t*.9),-.64,.64,()=>dragon(['#302f59','#464870','#665d8e','#9680b2','#d6bac9','#ffddbc'],t,0,true)));
  }
  blit(vista[2],-cam*.288,-337+lift*330);
  if(title){
    at(346,113,1.66,1.66,()=>dragon(scales,t,.18+.16*sin(t*1.5)));
    glow(354,110,23,GOLD,.33);
  }
  if(title||g.stage===0||g.stage===3)for(let i=0;i<14;i++){
    let x=740-((i*109+t*(8+i%5)+cam*.2)%830),y=92+42*sin(i*45.8)+7*sin(t*.75+i);
    let z=round(sin(t*6+i*13)*2);
    line(x-3,y+z,x,y+1,'#411b3c');line(x,y+1,x+3,y+z,'#411b3c');
  }
  blit(shade,0,0);
}
function motes(t,cam,n=67){
  for(let j=0;j<n;j++){
    const f=(j*128.431+t*(13+j%19))%390;
    let x=(j*317.348+sin(j*345)*32+f*.55+sin(f*.043+j)*9-cam*(.3+j%6*.2)+7200)%675-15,y=386-f;
    let col=['#ff6344','#ffc063','#ffe89b','#ff4035'][j%4];
    if(j%7===0)glow(x,y,8,FIRE,.51);
    fade(.56+.4*sin(j*12+t*4),()=>rect(x,y,j%7===0?3:1,j%7===0?2:1,col));
  }
}


function rosette(x,y,r,c){
  const [ink,base,edge,lit]=c;
  glow(x,y,r*1.65,lit,.45);
  disc(x,y,r,ink);disc(x,y,r-5,base);
  for(let j=0;j<12;j++){
    const a=TAU*j/12;
    at(x,y,1,1,()=>{
      C.rotate(a);
      const v=r*.26;
      poly(edge,v,0,r*.59,-r*.17,r*.87,0,r*.59,r*.17);
      poly(lit,r*.42,0,r*.58,-r*.072,r*.72,0,r*.58,r*.072);
      ring(r*.73,0,r*.14,ink,2);
      rect(0,-1,r-3,3,ink);
      disc(r*.87,0,3,lit);
      disc(r*.49,0,2,edge);
    });
  }
  ring(x,y,r-3,edge,2);ring(x,y,r*.91,ink,3);ring(x,y,r*.62,ink,3);
  ring(x,y,r*.28,ink,4);disc(x,y,r*.21,edge);ring(x,y,r*.17,ink,2);star(x,y,r*.14,lit);
}
function pointed(x,y,w,h,col){
  const top=w*.73;
  rect(x-w/2,y+top,w,h-top,col);
  for(let j=0;j<top;j++){
    let n=w*.5*(1-(1-j/top)**1.8);
    rect(x-n,y+j,n*2,1,col);
  }
}
function sanctuary(p,k){
  const cat=k===2,light=cat?'#ffc260':'#75f0c8';
  rect(0,0,W,H,grad(0,H,p[0],p[1],p[2],p[0]));
  for(let x=0;x<=640;x+=80){
    pointed(x,22,76,308,p[0]);pointed(x,28,66,300,p[2]);
    for(let i=-1;i<=1;i++){
      let u=x+20*i;
      pointed(u,48+abs(i)*19,17,245,grad(40,301,p[0],p[3],p[1]));
      for(let j=1;j<=18;j++){
        rect(u-8,86+j*11,17,2,p[1]);
        if((j+x)%3===0)rect(u-3,90+j*11,6,4,light+'5a');
      }
    }
    rect(x+35,60,10,300,p[0]);
  }
  if(cat){
    rosette(311,129,107,['#32132b','#ac3c31','#ee772e','#ffd980']);
    for(let x of [72,550])rosette(x,112,40,['#361327','#853539','#cc5a26','#ffd755']);
  }
  for(let x of [80,221,453,552]){
    poly(light+'0e',x,0,x+25,0,x-101,298,x-203,360);
    poly(light+'0c',x+27,0,x+30,0,x-71,297,x-90,330);
  }
  rect(0,0,W,H,grad(0,H,p[0]+'73',p[0]+'20',p[0]+'ce'));
}
function farRuins(p,stage,title){
  const r=seeded(507+stage),interior=stage===1||stage===2;
  if(interior){
    for(let j=0;j<5;j++){
      let x=93+215*j;
      rect(x,0,24,500,p[1]+'d0');rect(x+4,0,5,500,p[2]);
      for(let y=30;y<500;y+=144){
        rect(x-6,y,37,7,p[0]);rect(x-4,y-2,31,3,p[7]);
        if(stage===1){
          for(let i=0;i<4;i++){
            let a=x+38+i*39;
            pointed(a,y-80,26,87,p[0]);pointed(a,y-74,20,75,p[7]);
            disc(a,y-52,4,p[6]);poly(p[8],a-4,y-47,a+4,y-47,a+8,y-3,a-8,y-3);
          }
          rect(x,y,220,9,p[0]);
        }
      }
    }
    return;
  }
  for(let i=0;i<3;i++){
    let y=0;
    for(let x=0;x<1000;x++){
      y=clamp(y+r(-2,2),-11,11);
      let top=312+sin(x*.017+i*4)*25+cos(x*.033)*16+i*42+y;
      rect(x,top,1,500-top,p[6+i]);
    }
  }
  if(stage===3){
    for(let i=0;i<15;i++){
      let x=r(0,1000),y=r(103,412),w=r(15,57);
      poly(p[7],x-w,y,x+w,y,x+w*.5,y+13,x-3,y+w*1.15,x-w*.4,y+21);
      rect(x-w,y-3,w*2,3,p[6]);rect(x-4,y-34,8,32,p[7]);
      for(let j=0;j<5;j++)rect(x+r(-w,w),y+r(10,55),2,4,p[7]);
    }
  }else{
    for(let x=-15;x<1000;x+=57){
      const y=round(268+46*sin(.018*x)+r(-15,20));
      rect(x,y,18,475-y,p[7]);rect(x-4,y-5,26,5,p[7]);
      rect(x+4,y+1,2,470-y,p[6]);
      if(r()<.65)rect(x-2,y-10,78,8,p[7]);
      if(r()<.46)poly(p[7],x-8,y-8,x+7,y-38,x+26,y-8);
    }
    viaduct(0,354,15,72,78,p[8],p[7]);
    if(stage===4){
      ring(442,226,106,p[5]+'80',2);
      for(let x of [112,195,614,690])spire(r,x,275,19,131,p[7],p[6],p[4]);
    }
  }
  rect(0,214,1000,290,grad(214,467,p[2]+'00',p[2]+'5d'));
}
function votiveBell(x,y,size,p){
  at(x,y,size,size,()=>{
    const patina='#276060',edge='#71917b',deep='#0e1c2a';
    rect(-3,-125,7,130,deep);
    for(let i=-112;i<0;i+=9)rect(-2,i,4,5,p[7]);
    ring(0,3,7,deep,4,9);ring(0,3,6,patina,1,8);
    rect(-10,11,21,4,patina);
    poly(deep,-43,76,-32,61,-25,25,-15,16,15,16,25,25,32,61,43,76);
    poly('#18404a',-38,74,-29,60,-22,27,-14,18,14,18,21,26,27,62,36,74);
    poly(patina,-34,71,-26,61,-19,27,-12,19,2,18,-10,29,-15,61,-18,71);
    line(-27,60,-21,30,edge);line(-20,27,-13,20,edge);
    for(let [w,h] of [[23,25],[25,31],[30,59],[34,65],[43,73]]){
      rect(-w,h,2*w,3,deep);rect(-w,h,2*w,1,patina);rect(-w+2,h,w-5,1,edge);
    }
    disc(0,77,44,deep,6);disc(0,77,39,'#070d1a',3);
    disc(0,83,7,deep);disc(-2,84,5,patina);rect(-4,86,4,1,edge);
    ring(0,46,10,patina,2,11);star(0,46,6,'#95c397');
  });
}
function columns(p,k,title){
  if(k===1)for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    votiveBell(119+i*235,75+225*j+32*(i%2),i%3===1?1.28:.97,p);
  }
  const r=seeded(319+k);
  for(let i=0,x=title?46:3;x<1450;x+=round(r(224,345)),i++){
    const d=p[9],m=p[8],l=p[7],col=k===1?'#1e5655':k===3?'#503f74':'#84293a';
    if(k===3){
      cable(x,-10,x+131,710,50,m,true);
      for(let j=0;j<4;j++){
        let y=156*j+r(11,63);
        poly(m,x-17,y,x+19,y,x+8,y+38,x-11,y+49);
        rect(x-18,y-2,36,4,l);
      }
      continue;
    }
    if(title&&x>207&&x<552)continue;
    let start=(k===0&&!title&&i%3===1)?415:0;
    rect(x-17,start,38,710,d);rect(x-14,start,27,710,m);
    rect(x-10,start,3,710,l);rect(x+9,start,3,710,l);
    for(let y=start;y<703;y+=126){
      rect(x-20,y+2,43,10,d);rect(x-21,y,46,4,l);
      rect(x-17,y+10,38,4,m);
      for(let f=-1;f<=1;f++)rect(x+f*7,y+14,3,112,d);
      if((y-start)%252===0){
        rect(x-11,y+14,55,4,d);
        banner(x+17,y+18,22,89,col,i,3);
      }
      if(k===0){
        for(let j=0;j<14;j++)line(x-13+r(0,35),y+3,x+r(-23,32),y+r(5,26),'#3b5547',2);
      }
    }
    if(start===0){
      const y=i%2?346:278;
      for(let j=0;j<3;j++){
        const b=y-172*j;
        line(x+11,b+82,x+64,b+12,d,5);
        line(x+64,b+12,x+143,b-23,d,5);
        line(x+20,b+76,x+65,b+17,l,2);
      }
    }
  }
}
