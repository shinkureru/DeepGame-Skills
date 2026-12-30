import type { Manifest } from './timeline';
export const WIDTH = 960, HEIGHT = 540;
export const TARGET = { x: 739, y: 436 };
export const ACTOR_SCALE = 1.25;
type Context=CanvasRenderingContext2D;
function gradient(ctx:Context,x0:number,y0:number,x1:number,y1:number,stops:[number,string][]) {
  const g=ctx.createLinearGradient(x0,y0,x1,y1);
  for(const [a,b] of stops)g.addColorStop(a,b);
  return g;
}
function polygon(ctx:Context, points:[number,number][],fill:string|CanvasGradient,stroke?:string,w=1) {
  ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
}
function ellipse(ctx:Context,x:number,y:number,xr:number,yr:number,fill:string|CanvasGradient) {
  ctx.beginPath();ctx.ellipse(x,y,xr,yr,0,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill();
}
function line(ctx:Context,x1:number,y1:number,x2:number,y2:number,color:string,w=1) {
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
}
function seeded(seed:number) {return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};}
function mountain(ctx:Context, ridge:[number,number][],a:string,b:string) {
  polygon(ctx,[...ridge,[960,387],[0,387]],gradient(ctx,0,140,0,362,[[0,a],[1,b]]));
  ctx.beginPath();ridge.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.strokeStyle='rgba(155,187,202,.13)';ctx.lineWidth=1.5;ctx.stroke();
}
function shrine(ctx:Context,x:number,y:number,s:number) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const c='#162a34',dark='#102028',hi='#33474c';
  polygon(ctx,[[-71,-109],[-3,-103],[60,-110],[77,-119],[72,-105],[52,-96],[-52,-96],[-76,-105],[-81,-117]],dark);
  polygon(ctx,[[-65,-97],[65,-97],[57,-86],[-57,-86]],c,hi,1);
  polygon(ctx,[[-52,-60],[53,-60],[51,-54],[-54,-54]],c);
  polygon(ctx,[[-43,-87],[-35,-87],[-39,0],[-52,0]],dark);
  polygon(ctx,[[36,-87],[44,-87],[52,0],[39,0]],dark);
  line(ctx,-40,-81,-45,-3,hi,1.25);line(ctx,41,-81,46,-3,hi,1.25);
  ctx.fillStyle='#4b5351';ctx.fillRect(-8,-85,16,21);ctx.fillStyle='#243239';ctx.fillRect(-6,-83,12,17);
  line(ctx,-28,-52,27,-52,'#5b5c46',1.4);
  for(let i=-2;i<=2;i++)polygon(ctx,[[i*10,-51],[i*10+4,-51],[i*10+3,-42],[i*10,-44]],'#576463');
  ctx.restore();
}
function lantern(ctx:Context,x:number,y:number,s:number) {
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  const aura=ctx.createRadialGradient(0,-37,1,0,-37,68);
  aura.addColorStop(0,'rgba(255,168,83,.25)');aura.addColorStop(.36,'rgba(207,127,59,.13)');aura.addColorStop(1,'rgba(207,127,59,0)');
  ellipse(ctx,0,-37,70,68,aura);
  ellipse(ctx,0,-1,27,6,'rgba(8,13,20,.76)');
  polygon(ctx,[[-18,0],[18,0],[14,-7],[-14,-7]],'#263039','#505250');
  polygon(ctx,[[-10,-7],[10,-7],[7,-27],[-7,-27]],'#3b4042','#6b6156');
  polygon(ctx,[[-16,-26],[16,-26],[13,-31],[-13,-31]],'#293138','#827364');
  const glow=gradient(ctx,-8,-43,10,-30,[[0,'#f7bb71'],[.52,'#ffe3a2'],[1,'#b96c45']]);
  polygon(ctx,[[-12,-32],[12,-32],[11,-52],[-11,-52]],glow,'#3c3431',1.7);
  line(ctx,-4,-32,-3,-51,'#9e4f34',1.2);line(ctx,4,-32,3,-51,'#9e4f34',1.2);
  polygon(ctx,[[-19,-51],[19,-51],[11,-55],[2,-61],[-2,-61],[-11,-55]],'#26313b','#716a5c');
  ctx.fillStyle='#a29a76';ctx.fillRect(-1.1,-62,2.2,4);
  ctx.restore();
}
function pine(ctx:Context,x:number,y:number,s:number,lean:number) {
  const random=seeded(Math.round(x+y));ctx.save();ctx.translate(x,y);ctx.scale(s,s);
  polygon(ctx,[[-8,2],[8,2],[lean+3,-120],[lean-3,-120]],'#111f27');
  for(let i=0;i<8;i++) {
    const k=i/8, w=46*(1-k)+7, fy=-31-12.2*i, fx=lean*k;
    const pts:[number,number][]=[[fx-w,fy+7],[fx-w*.77,fy-3],[fx-w*.52,fy-4],[fx-w*.4,fy-10],[fx-7,fy-12],[fx+3,fy-22],[fx+7,fy-14],[fx+w*.53,fy-10],[fx+w*.63,fy-3],[fx+w,fy+6],[fx+w*.38,fy+6],[fx+w*.18,fy+11],[fx-7,fy+8],[fx-w*.46,fy+11]];
    polygon(ctx,pts, i%2?'#162932':'#14262e');
    for(let j=0;j<3;j++){
      const sx=fx-w*.5+random()*w;
      line(ctx,sx,fy-1+random()*7,sx+7,fy+2,'rgba(101,145,146,.14)',.85);
    }
  }
  ctx.restore();
}
export function makeBackdrop() {
  const c=document.createElement('canvas');c.width=WIDTH;c.height=HEIGHT;
  const ctx=c.getContext('2d',{alpha:false})!;
  ctx.fillStyle=gradient(ctx,0,0,0,360,[[0,'#111e30'],[.44,'#2b4354'],[.82,'#687987'],[1,'#858286']]);ctx.fillRect(0,0,WIDTH,HEIGHT);
  const glow=ctx.createRadialGradient(535,180,9,542,172,405);
  glow.addColorStop(0,'rgba(255,227,188,.24)');glow.addColorStop(.49,'rgba(186,178,169,.12)');glow.addColorStop(1,'rgba(186,178,169,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,960,320);
  const random=seeded(317);
  for(let i=0;i<103;i++){
    const x=random()*960,y=random()*230,a=.12+random()*.36,r=.38+random()*.8;
    ellipse(ctx,x,y,r,r,`rgba(223,228,217,${a})`);
  }
  // Moon and atmospheric cloud shelves.
  const moon=ctx.createRadialGradient(715,100,4,715,100,61);
  moon.addColorStop(0,'rgba(244,220,180,.43)');moon.addColorStop(.47,'rgba(248,208,168,.11)');moon.addColorStop(1,'rgba(248,208,168,0)');
  ellipse(ctx,715,100,61,61,moon);
  ellipse(ctx,715,100,20,20,gradient(ctx,703,83,726,114,[[0,'#f6eacb'],[1,'#d8bea0']]));
  for(let i=0;i<17;i++) {
    const x=random()*960,y=102+random()*170,w=75+random()*260;
    const g=ctx.createRadialGradient(x,y,0,x,y,w);
    g.addColorStop(0,'rgba(217,205,183,.11)');g.addColorStop(1,'rgba(217,205,183,0)');
    ellipse(ctx,x,y,w,3+random()*9,g);
  }
  mountain(ctx,[[0,232],[65,212],[123,221],[212,172],[256,203],[302,212],[364,236],[434,228],[513,177],[561,191],[608,231],[672,221],[738,182],[815,231],[871,222],[960,191]],'#476477','#626f7a');
  mountain(ctx,[[0,247],[81,227],[145,252],[221,212],[280,225],[366,263],[455,245],[505,257],[581,224],[658,216],[735,252],[805,229],[861,238],[960,206]],'#253e50','#4d626a');
  mountain(ctx,[[0,275],[60,254],[140,269],[195,257],[270,283],[328,255],[391,273],[497,289],[545,261],[631,271],[701,250],[790,275],[855,247],[907,259],[960,238]],'#1d3442','#344d55');
  for(let i=0;i<37;i++) {
    const x=i*27-17+random()*16, y=305+random()*23, s=.2+random()*.23;
    pine(ctx,x,y,s,random()*11-5);
  }
  ctx.fillStyle=gradient(ctx,0,260,0,348,[[0,'#526a7000'],[.58,'#5e727985'],[1,'#1c313b00']]);ctx.fillRect(0,260,960,90);
  shrine(ctx,463,335,.87);
  shrine(ctx,354,324,.37);
  pine(ctx,33,343,1.31,9);pine(ctx,103,333,.73,4);
  pine(ctx,925,347,1.4,-9);pine(ctx,851,327,.77,-5);
  // Layered foreground terrace.
  polygon(ctx,[[0,331],[953,342],[960,365],[0,359]],gradient(ctx,0,332,0,364,[[0,'#475359'],[.17,'#313e45'],[1,'#1b2833']]),'#56676b');
  polygon(ctx,[[0,353],[960,365],[960,540],[0,540]],gradient(ctx,0,353,0,540,[[0,'#3a454e'],[.43,'#293840'],[1,'#19252f']]));
  for(let y=365;y<580;y+=19+Math.floor((y-350)/15)) {
    line(ctx,0,y,960,y+13,'rgba(130,147,147,.22)');line(ctx,0,y+1,960,y+14,'rgba(12,24,29,.38)');
  }
  for(let x=-420;x<=1420;x+=90)line(ctx,480+(x-480)*.48,354,x,540,'rgba(120,143,151,.19)');
  for(let i=0;i<170;i++) {
    const x=random()*960, y=358+random()*183;
    const a=(y-335)/400;
    ellipse(ctx,x,y,.5+random()*2,.25+random()*.52,`rgba(174,170,156,${a*.25})`);
  }
  // Inlaid ring: projected onto floor, not part of the motion rig.
  ctx.save();ctx.translate(492,424);ctx.scale(1,.24);
  for(const [r,col,w] of [[216,'rgba(204,184,137,.32)',2.3],[205,'rgba(204,184,137,.44)',1.1],[191,'rgba(127,156,151,.24)',1]] as [number,string,number][]) {
    ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.strokeStyle=col;ctx.lineWidth=w;ctx.stroke();
  }
  for(let i=0;i<24;i++) {
    const a=i*Math.PI/12, c=Math.cos(a),s=Math.sin(a);
    line(ctx,c*198,s*198,c*214,s*214,i%6===0?'#aaa17a':'#6e7665',i%6===0?2:1);
  }
  ctx.rotate(Math.PI/4);ctx.strokeStyle='rgba(164,173,142,.26)';ctx.lineWidth=2;ctx.strokeRect(-43,-43,86,86);
  ctx.strokeRect(-51,-51,102,102);
  ctx.restore();
  lantern(ctx,132,395,1.13);lantern(ctx,831,412,1.15);lantern(ctx,313,358,.48);lantern(ctx,638,364,.54);
  const vignette=ctx.createRadialGradient(475,297,175,480,273,526);
  vignette.addColorStop(0,'rgba(10,14,22,0)');vignette.addColorStop(.73,'rgba(9,13,23,.05)');vignette.addColorStop(1,'rgba(9,13,23,.62)');
  ctx.fillStyle=vignette;ctx.fillRect(0,0,960,540);
  return c;
}

export function actorShadow(ctx:Context,x:number,y:number,jump=0) {
  const r=44-jump*.15;
  const g=ctx.createRadialGradient(x,y,3,x,y,r);
  g.addColorStop(0,`rgba(7,14,22,${.66-jump*.002})`);g.addColorStop(1,'rgba(7,14,22,0)');
  ellipse(ctx,x,y,r,10-jump*.025,g);
}
export function paintDummy(ctx:Context, recoil:number, shine:number) {
  const {x,y}=TARGET;
  actorShadow(ctx,x,y);
  ctx.save();ctx.translate(x,y);ctx.rotate(recoil*.079);
  const wood=gradient(ctx,-25,0,27,0,[[0,'#251c1b'],[.33,'#7c5440'],[.63,'#b37c50'],[.84,'#79503a'],[1,'#3e2d24']]);
  const pale=gradient(ctx,-30,-131,27,-39,[[0,'#aa875c'],[.45,'#76583e'],[1,'#3d2e28']]);
  const straw=gradient(ctx,0,-134,0,-70,[[0,'#d2b383'],[.4,'#98724b'],[1,'#604834']]);
  ellipse(ctx,0,-2,29,7,'#20252a');
  polygon(ctx,[[-26,-4],[-20,-13],[22,-13],[29,-4],[21,1],[-20,1]],'#51463b','#86735a',.8);
  polygon(ctx,[[-7,-10],[8,-10],[7,-105],[-6,-104]],wood,'#a38159');
  polygon(ctx,[[-35,-101],[-27,-113],[30,-113],[37,-105],[31,-99],[-30,-98]],wood,'#ad855c',.8);
  polygon(ctx,[[-21,-88],[-25,-113],[-16,-129],[14,-129],[25,-112],[19,-87],[11,-73],[-12,-73]],pale,'#d4ab79',1);
  polygon(ctx,[[-13,-78],[-16,-112],[-11,-123],[9,-123],[16,-111],[12,-78]],straw,'#5d4835',.8);
  for(let i=0;i<10;i++){
    const k=-13+i*2.8;
    line(ctx,k,-113,k*.8,-80,i%3?'rgba(255,209,151,.26)':'rgba(68,41,26,.45)',.8);
  }
  for(const i of [-116,-109,-89,-82]) {
    line(ctx,-18,i,17,i+1,'#3f3731',3.6);line(ctx,-17,i-1,16,i,'#aa8761',1);
  }
  ellipse(ctx,0,-101,11.5,12.3,'#674338');
  ellipse(ctx,0,-101,9.5,10.5,'#9d5b41');
  ellipse(ctx,0,-101,6,6.7,'#d3a17a');
  ellipse(ctx,0,-101,2.5,2.8,'#ecd6a8');
  for(const i of [-27,27]) {
    line(ctx,i-1,-110,i+1,-102,'#deae72',3);
    line(ctx,i-3,-110,i-1,-102,'#564236',1);
  }
  polygon(ctx,[[-9,-129],[-13,-138],[-9,-147],[9,-147],[13,-139],[9,-129]],pale,'#b79164',1);
  line(ctx,-7,-137,7,-137,'#3e342a',1.6);
  if(shine>0) ellipse(ctx,0,-105,11+10*shine,12+10*shine,`rgba(255,206,145,${shine*.45})`);
  ctx.restore();
}
export function spriteRect(manifest:Manifest,x:number,y:number) {
  return {x:x-manifest.ground.x*ACTOR_SCALE,y:y-manifest.ground.y*ACTOR_SCALE,
    w:manifest.frameWidth*ACTOR_SCALE,h:manifest.frameHeight*ACTOR_SCALE};
}
export function paintActor(ctx:Context,atlas:HTMLImageElement,manifest:Manifest,index:number,x:number,y:number) {
  const r=spriteRect(manifest,x,y);
  ctx.drawImage(atlas,(index%manifest.columns)*manifest.frameWidth,
    Math.floor(index/manifest.columns)*manifest.frameHeight,manifest.frameWidth,manifest.frameHeight,r.x,r.y,r.w,r.h);
}
