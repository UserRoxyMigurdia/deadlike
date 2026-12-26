'use strict';
// Menu typography is drawn at double resolution. Metal, glass and light stay on the world pixel grid.
const fontCN='"Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
const fontNum='Georgia,"Times New Roman",serif';
const displayFace='"STZhongsong","Songti SC","Noto Serif CJK SC",SimSun,serif';
const pearl='#fff2d6',brass='#dcad69',bronze='#906c48',vellum='#d8cbbb',dusk='#a49a95';
function text(s,x,y,size,c=BONE,align='left',weight=700,font=fontCN,shadow=0){
  U.font=weight+' '+size+'px '+font;U.textAlign=align;U.textBaseline='middle';
  if(shadow){U.fillStyle='#110a20';U.fillText(s,x+shadow,y+shadow)}
  U.fillStyle=c;U.fillText(s,x,y);
}

let buttons=[],pointer={x:-1,y:-1},menuIndex=0,logo;
function hot(x,y,w,h,fn,tag=''){
  buttons.push({x,y,w,h,fn,tag});return pointer.x>=x&&pointer.x<x+w&&pointer.y>=y&&pointer.y<y+h;
}

const insideUI=(x,y,w,h)=>pointer.x>=x&&pointer.x<x+w&&pointer.y>=y&&pointer.y<y+h;
function caption(s,x,y,size=9,c=vellum,align='center',font=fontCN,weight=500){
  text(s,x,y,size,c,align,weight,font,1);
}
function inscription(s,x,y,size,c=pearl,space=2,weight=500){
  const w=size+space;
  let xx=x-(s.length-1)*w/2;
  for(const ch of s){
    caption(ch,xx,y,size,c,'center',displayFace,weight);xx+=w;
  }
}
function lozenge(x,y,w,h,c){
  poly(c,x-w,y,x,y-h,x+w+1,y,x,y+h+1);
}
function facet(x,y,s,c=brass){
  lozenge(x,y,s,s+1,'#1b111c');
  lozenge(x,y,s-1,s,c);
  line(x-s+1,y,x,y-s,pearl);
  rect(x,y,1,1,pearl);
}
function feather(x,y,w,c,reverse=false){
  const fill=C.createLinearGradient(x,0,x+w,0);
  fill.addColorStop(reverse?1:0,c);
  fill.addColorStop(reverse?0:1,c+'00');
  rect(x,y,w,1,fill);
}
// Reflected quillons are repeated on the title sword, rule endings and the life crest.
function quillons(x,y,size=1){
  for(const d of [-1,1])at(x,y,size*d,size,()=>{
    poly('#5c372e',1,2,5,-5,15,-6,24,-12,19,-3,12,0,18,0,12,4,7,4,4,9);
    poly(brass,1,-1,6,-5,14,-6,23,-12,19,-6,9,-2,4,4);
    line(7,-5,14,-6,pearl);line(15,-7,22,-11,pearl);
    poly('#be8544',5,3,10,0,16,-1,13,2,9,2,5,7);
    line(10,0,15,-1,'#fadc96');
    line(2,2,7,-2,pearl);
  });
}
function rule(x,y,gap,w,c=bronze){
  for(const d of [-1,1])at(x+d*gap,y,d,1,()=>{
    feather(4,0,w,c);lozenge(0,0,2,2,c);
  });
}
function seal(x,y,r,c){
  at(x,y,1,1,()=>{
    for(let i=0;i<8;i++){
      C.rotate(TAU/8);
      const l=i%2?r:r*.58;
      poly(c,0,-l,2,-3,0,0,-2,-3);
    }
    lozenge(0,0,3,5,c);rect(0,-2,1,5,pearl);
  });
}
function option(x,y,name,id,action){
  const focus=menuIndex===id;
  hot(x-81,y-14,162,28,action,'opt'+id);
  const gap=name.length*7.6+12;
  if(focus){
    const dx=round(2*sin(clock*3));
    at(x,y,1,.43,()=>glow(0,0,89,'#ee9a4c',.18));
    for(const d of [-1,1])at(x,y,d,1,()=>{
      const q=gap+dx;
      feather(q+8,0,36,brass);
      poly(brass,q-5,0,q+4,-4,q+1,0,q+4,5);
      facet(q+9,0,3);rect(q+15,0,2,1,pearl);
    });
  }
  inscription(name,x,y,focus?13.5:12.2,focus?pearl:'#c8bcb1',focus?3.1:2.6,focus?700:500);
}
function topControls(){
  for(let i=0;i<2;i++){
    let x=587+i*27,y=12;
    const over=hot(x,y,23,21,i?toggleFull:toggleSound);
    glow(x+11,y+10,22,'#0a0c16',.72);
    if(over)caption(i?'F   全屏':muted?'M   开启声音':'M   静音',623,40,8,pearl,'right');
    let c=over?GOLD:pearl;
    if(i){
      for(let sx of [-1,1])for(let sy of [-1,1]){
        let a=x+11+sx*5,b=y+10+sy*5;
        line(a,b,a-sx*3,b,c,2);line(a,b,a,b-sy*3,c,2);
      }
    }else{
      poly(c,x+5,y+9,x+8,y+9,x+12,y+5,x+12,y+16,x+8,y+13,x+5,y+13);
      if(muted){line(x+14,y+9,x+18,y+13,c);line(x+14,y+13,x+18,y+9,c)}
      else{rect(x+14,y+9,1,4,c);rect(x+16,y+8,1,6,c)}
    }
  }
}
function forgeTitle(){
  const letters=buffer(242,118,()=>{
    const r=seeded(186);
    C.font='bold 86px SimSun,'+displayFace;
    C.textBaseline='middle';C.textAlign='center';
    C.fillStyle=grad(11,103,'#ffecae','#fff9dc','#ffe3a3','#b16a3c');
    C.fillText('烬',68,63);C.fillText('速',174,63);
    C.globalCompositeOperation='source-atop';
    for(let j=0;j<2100;j++)rect(r(13,230),r(8,110),r(1,3),1,j%3?'#6928213b':'#ffffff88');
    for(let j=0;j<78;j++){
      const x=r(10,222),y=r(8,110);line(x,y,x+r(1,5),y-2,'#75352668');
    }
    C.globalCompositeOperation='destination-out';
    for(let j=0;j<330;j++)rect(r(8,234),r(8,111),r(1,3),1,'black');
  });
  return buffer(290,180,()=>{
    at(145,46,1,1,()=>{
      glow(0,37,115,'#8f3d22',.21);
      ring(0,37,59,'#f4ab5333',.45);ring(0,37,62,'#f3b64b1c',.4);
      for(let j=0;j<32;j++){
        const a=j*TAU/32;
        line(60*cos(a),37+60*sin(a),63*cos(a),37+63*sin(a),'#e9bc5847');
      }
      poly('#794625',-5,1,-2,33,-1,81,0,95,4,75,6,0);
      poly('#ffde87',-4,0,-2,44,0,94,1,61,1,5);
      poly('#e69745',1,5,1,82,4,57,5,0);
      rect(0,9,1,59,'#773513');
      rect(-2,-21,5,21,'#7b4f31');rect(-1,-20,1,19,'#d1985a');
      for(let j=0;j<4;j++)line(-2,-10-3*j,2,-8-3*j,brass);
      facet(0,-23,4);star(0,-24,2,pearl);
      quillons(0,0,1.18);
      facet(0,0,6);lozenge(0,0,3,5,'#b7321a');lozenge(0,-1,1,2,'#ffdb6f');
      glow(0,0,16,'#ff841f',.35);
      lozenge(0,14,1,4,'#fff8c0');
    });
    C.shadowColor='#100713';C.shadowOffsetY=3;C.shadowBlur=2;
    blit(letters,24,29);
  });
}
function titleScene(t){
  buildLandscape(true);
  landscape(0,t,true);
  glow(420,210,89,'#ff774b',.26);
  at(512,273,-2.92,2.92,()=>hero(t,{ground:true,vx:0,weapon:weaponIndex},true));
  glow(493,185,12,AQUA,.4);
  glow(387,251,54,'#33c5ee',.15);
  motes(t,0,97);
  if(mode!=='title')return;

  if(!logo)logo=forgeTitle();
  blit(logo,1,1);
  glow(146,47,11,GOLD,.2+.16*sin(t*2.7));
  rule(146,156,49,46,brass);
  inscription('古龙誓约',146,156,13,'#efc88b',7);
  option(146,199,'踏入神殿',0,startRun);
  option(146,229,'骑士武库',1,openWeapons);
  option(146,259,'操作指南',2,openGuide);
  topControls();
  if(record.win||record.stage){
    rule(146,301,6,37);facet(146,301,3);
    caption(record.win?'最佳通关    '+timeLabel(record.time):'最远抵达    第 '+record.stage+' 区    ·    '+record.kills+' 击破',146,317,8.5,'#b8a491');
  }
  caption('左   '+gear[weaponIndex].name+'     ·     右   '+gear[offhandIndex].name,615,307,9.5,pearl,'right',displayFace,600);
  caption('T   钩锁重铳      G   钩锁骑枪      X   互换',615,322,8.6,brass,'right');
  caption('↑ ↓   选择       Enter   确认',615,338,8.5,'#b7ada6','right');
}
function pickCard(i){
  if(mode==='draft')takeCard(i);
  else choose(i);
}
