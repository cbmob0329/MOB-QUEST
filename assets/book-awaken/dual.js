/* Area 2, both named executives only. A 16-stage visual reel; no combat data writes. */
((root)=>{
'use strict';
const IMG=['enemy/150.png','enemy/151.png','boss/56.png','boss/55.png'];
const ACTOR=['blue','red'].map(color=>Array.from({length:4},(_,i)=>'assets/book-awaken/'+color+'-'+(i+1)+'.webp'));
const T=[
 [0,0,0,0],[120,0,.08,.12],[250,1,.16,.21],[390,1,.24,.35],[520,2,.31,.49],[665,2,.44,.58],
 [810,2,.58,.71],[970,2,.77,.82],[1110,3,.86,1],[1250,3,1,.91],[1370,4,.91,.81],[1490,4,.77,.72],
 [1610,5,.65,.58],[1750,5,.49,.43],[1910,6,.25,.32],[2080,6,.11,.22]
];
const beats=['吸引','立ち上がり','交差','覚醒','着地','余韻','完成'];
const pics=new Map();
function warm(){
 if(!root.Image)return;
 for(const src of [...IMG,...ACTOR.flat()])if(!pics.has(src)){
  const im=new Image();im.decoding='async';
  const ok=new Promise(r=>{let done=false;const stop=x=>{if(done)return;done=true;im.onload=im.onerror=null;clearTimeout(timer);r(x);};
   const timer=setTimeout(()=>stop(false),1700);im.onload=()=>stop(true);im.onerror=()=>stop(false);im.src=src;
  }).then(ok=>ok&&im.naturalWidth>0);
  pics.set(src,{im,ok});
 }
}
function frame(t){let n=0;while(n+1<T.length&&t>=T[n+1][0])n++;return n;}
function oval(c,x,y,rx,ry,fill){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();}
function polygon(c,xy,fill){c.beginPath();xy.forEach(([x,y],j)=>j?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();}
function lens(c,x,y,r,color){const g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
function sprite(c,im,x,y,h,crop){
 const w=h*(crop?crop[2]/crop[3]:im.naturalWidth/im.naturalHeight);
 if(crop)c.drawImage(im,...crop,x-w/2,y-h,w,h);else c.drawImage(im,x-w/2,y-h,w,h);
}
const blue=['#0a4269','#147da4','#35bded','#baf9ff'],red=['#671e36','#ce3e38','#ff773e','#fff1ae'];
function crest(c,i,x,y,r,k,age,front){
 const C=i?red:blue,a=front?.84:.56,push=age>=8,frontLimit=front?.67:1,w=r*(.46+k*.44)*frontLimit;
 c.save();c.globalAlpha=k*a;c.lineJoin='round';c.lineCap='round';
 if(i){
  // Red: pointed fire tongues with separate pockets of ink and orange light.
  for(let j=0;j<(front?3:5);j++){
   const s=(j%2?1:-1),xx=x+(j-2)*w*.39, yy=y-(front?4:17), rise=(j%3*.18+.65)*w*(.68+k*.65);
   const sway=(Math.sin(j*7+age*.65)*.5+.5)*rise*.30*s;
   c.beginPath();c.moveTo(xx-w*.17,yy);c.bezierCurveTo(xx-w*.22,yy-rise*.26,xx-sway,yy-rise*.59,xx+sway,yy-rise);
   c.bezierCurveTo(xx+sway*.5,yy-rise*.43,xx+w*.33,yy-rise*.48,xx+w*.16,yy);c.closePath();
   c.fillStyle=C[front?2:1];c.fill();c.strokeStyle=C[0];c.lineWidth=3;c.stroke();
   polygon(c,[[xx-w*.06,yy],[xx+sway*.37,yy-rise*.67],[xx+w*.09,yy-rise*.22],[xx+w*.07,yy]],C[3]);
  }
 }else{
  // Blue: a wave curls over itself, with separate foam lobes and a trailing swell.
  for(let j=0;j<(front?2:3);j++){
   const sign=(j%2?1:-1), bw=w*(.78+j*.18),rise=bw*(front?.44:.77);
   const shift=x+sign*bw*(.13+.12*Math.sin(age*.75+j));
   c.save();c.translate(shift,y+(j-1)*6);c.scale(sign,1);
   c.beginPath();c.moveTo(-bw,0);c.bezierCurveTo(-bw*.55,-rise*.2,-bw*.18,-rise,bw*.45,-rise*.96);
   c.bezierCurveTo(bw*.9,-rise*.92,bw*.91,-rise*.5,bw*.53,-rise*.31);
   c.bezierCurveTo(bw*.71,-rise*.67,bw*.26,-rise*.65,bw*.20,-rise*.28);
   c.bezierCurveTo(bw*.12,-rise*.08,bw*.40,-rise*.03,bw*.85,0);c.closePath();
   c.fillStyle=C[front?2:1];c.fill();c.strokeStyle=C[0];c.lineWidth=2.8;c.stroke();
   c.beginPath();c.moveTo(-bw*.66,-rise*.16);c.bezierCurveTo(-bw*.24,-rise*.67,bw*.13,-rise*.84,bw*.53,-rise*.80);c.lineWidth=2.2;c.strokeStyle=C[3];c.stroke();
   if(!front)for(let j=0;j<4;j++)oval(c,bw*(.55-j*.12),-rise*(.87+.03*(j%2)),2+j%3,2,C[3]);
   c.restore();
  }
 }
 if(front&&push){
  for(let n=0;n<5;n++){
   const ix=x+Math.cos(n*7+age*.16)*w*(.59+((n*3)%7)/8),iy=y-(.14+(n*5%11)/15)*w-age*.23;
   const d=(n%3+2)*k;polygon(c,[[ix,iy-d*2],[ix+d,iy],[ix,iy+d],[ix-d,iy]],C[n%2+2]);
  }
 }
 c.restore();
}
function stripes(c,w,h,p){
 if(p<.22)return;
 const s=.8*p;c.save();c.globalAlpha=s;
 for(let i=0;i<4;i++){
  const w0=w*(.02+(i*17%5)*.008), y=h*(.18+(i*19%6)*.104);
  polygon(c,[[0,y], [w*.36,y+h*.035], [w*.49,y+h*.038],[w*.29,y+h*.025],[0,y+2]],i%2?'#3a477a':'#4c2565');
  polygon(c,[[w,y+8], [w*.66,y+h*.07], [w*.51,y+h*.078],[w*.69,y+h*.065],[w,y+8+w0*.1]],i%2?'#7e2d4d':'#6b315f');
 }
 c.restore();
}
function draw(c,w,h,n,assets,moves=[]){
 const [,beat,p,k]=T[n],floor=h*.596,small=Math.min(w*.429,h*.52);
 const xs=[w*.271,w*.729],rise=[0,3,2,6,5,9,15,19,22,26,28,17,4,0,1,0][n]*Math.min(1.24,w/360);
 const back=c.createLinearGradient(0,0,0,h);back.addColorStop(0,'#131225db');back.addColorStop(.48,'#21162ba1');back.addColorStop(.75,'#181025ab');back.addColorStop(1,'#100d1af0');
 c.clearRect(0,0,w,h);c.fillStyle=back;c.fillRect(0,0,w,h);
 lens(c,xs[0],floor-small*.62,small*1.11,'#267aa354');lens(c,xs[1],floor-small*.62,small*1.11,'#a7394654');
 stripes(c,w,h,p);
 for(let i=0;i<2;i++){
  const x=xs[i],r=small*.50;
  oval(c,x,floor+6,r*.83,10,'#130e20d4');
  if(k>.2)crest(c,i,x,floor+6,r*1.01,k,n,false);
  c.save();c.strokeStyle=i?'#fa7348':'#52b7e9';c.globalAlpha=.60*k;c.lineWidth=1+3*k;
  c.beginPath();c.ellipse(x,floor+4,r*(.72+p*.39),8+8*p,0,0,Math.PI*2);c.stroke();c.restore();
 }
 for(let i=0;i<2;i++){
  const x=xs[i],base=assets[i],awake=assets[i+2],height=small*(i===0?1.01:1);
  // Both sprites remain whole: two distinct anticipation drawings, a new
  // airborne silhouette and a new landing silhouette, then the exact final art.
  const set=moves[i]||[],pose=n===0?-1:n<=3?0:n<=7?1:n<=10?2:n<=12?3:-1;
  const canonical=n>=8?awake:base;
  const picture=set[pose]||canonical;
  const sizes=i?[.78,1.08,1.0,.78]:[.76,1.1,1.0,.91];
  const baseHeight=picture!==canonical?height*sizes[pose]:height;
  // A single opaque FX veil at the switch keeps it clean rather than cutting
  // one figure into two horizontal fragments.
  const jump=pose===2?rise:pose===3?rise*.15:0;
  sprite(c,picture,x,floor-jump,baseHeight);
  if(beat!==6)crest(c,i,x,floor+12,small*.50,k*.88,n,true);
 }
 if(n>=8&&n<=12){
  const j=(n-8)/4,x=w*.5,y=floor-small*.64;
  c.save();c.globalAlpha=(1-j)*.77;
  polygon(c,[[x-31-18*j,y],[x,y-4-18*j],[x+32+17*j,y],[x,y+5+11*j]],'#fbe4aad7');c.restore();
 }
 return beats[beat];
}
async function play(layer,isCurrent){
 if(!layer||!root.document||document.hidden||!isCurrent())return false;
 warm();await Promise.all(IMG.map(src=>pics.get(src).ok));if(!IMG.every(src=>pics.get(src).im.naturalWidth)||!isCurrent())return false;
 const assets=IMG.map(src=>pics.get(src).im);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Same concurrent preload as the official art; no extra wait when already ready.
 if(!reduced)await Promise.all(ACTOR.flat().map(src=>pics.get(src).ok));
 if(!isCurrent())return false;
 const moves=ACTOR.map(list=>list.map(src=>{const im=pics.get(src).im;return im.complete&&im.naturalWidth?im:null;}));
 const s=document.createElement('figure'),canvas=document.createElement('canvas');
 s.className='book-dual-awaken';s.setAttribute('aria-label','モブ怪人幹部青と赤の同時覚醒');canvas.setAttribute('aria-hidden','true');s.append(canvas);
 const ctx=canvas.getContext('2d');if(!ctx)return false;
 layer.append(s);
 let timer=null;
 try{
  return await new Promise(resolve=>{
   let start=performance.now(),previous=-1,width=0,height=0,finalAt=null;
   const step=now=>{
    if(!isCurrent()||document.hidden||!s.isConnected){resolve(true);return;}
    const ms=now-start,n=reduced?15:Math.min(previous+1,frame(ms)),w=s.clientWidth,h=s.clientHeight,d=Math.min(1.6,devicePixelRatio||1);
    if(!w||!h){resolve(false);return;}
    if(w!==width||h!==height){width=w;height=h;canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);previous=-1;}
    if(n!==previous){s.dataset.frame=String(n+1);s.dataset.phase=draw(ctx,w,h,n,assets,moves);previous=n;}
    if(n===15&&finalAt===null)finalAt=now;
    if(finalAt!==null&&now-finalAt>=540){resolve(true);return;}
    timer=setTimeout(()=>step(performance.now()),24);
   };step(start);
  });
 }finally{clearTimeout(timer);s.remove();}
}
root.BookDualAwaken=Object.freeze({warm,play,frame,draw,count:T.length});
})(globalThis);
