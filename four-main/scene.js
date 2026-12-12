/* Sand II AREA3 main-story staging. No writes to encounters, HP, RNG, saves or rewards. */
(()=>{
'use strict';
const ids=['d2-miraearth','d2-mirakarami','d2-miranight','d2-miratime'];
const keys=['earth','fire','water','time'],nums=[37,38,39,40];
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const css=root=>getComputedStyle(root);
const absAsset=(s)=>new URL(s,document.currentScript?.src||location.href).href;
const root=absAsset(document.currentScript?.src?'./':'./four-main/');
const node=(s)=>document.querySelector(s);
const load=(mode)=>Promise.all(nums.map(n=>new Promise(resolve=>{
 const img=new Image(); const timer=setTimeout(()=>resolve(null),1200);
 img.onload=img.onerror=()=>{clearTimeout(timer);resolve(img.naturalWidth===768?img:null);};img.src=root+mode+'-'+n+'.webp';
})));
const pause=(ms)=>new Promise(r=>setTimeout(r,ms));
const stagger={entry:[0,410,820,1230],rise:[300,475,650,0]};
const hues=[['#392723','#a75a29','#fcbe68'],['#502029','#e85d3a','#ffde69'],['#0f394d','#36b6d6','#d1ffff'],['#412748','#dca553','#fff2ba']];
const strictIds=rows=>rows?.length===4&&rows.every((id,i)=>id===ids[i]);
const rect=(parent,el)=>{const p=parent.getBoundingClientRect(),a=el.getBoundingClientRect();return {x:a.x-p.x,y:a.y-p.y,w:a.width,h:a.height};}
function path(ctx,points,fill,edge,width=2){
 if(!points.length)return;ctx.beginPath();ctx.moveTo(...points[0]);points.slice(1).forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(edge){ctx.lineJoin='round';ctx.lineWidth=width;ctx.strokeStyle=edge;ctx.stroke();}
}
function stroke(c,points,color,w){c.beginPath();c.moveTo(...points[0]);points.slice(1).forEach(p=>c.lineTo(...p));c.lineWidth=w;c.lineJoin=c.lineCap='round';c.strokeStyle=color;c.stroke();}
function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=color;c.fill();}
function shards(c,t,palette,kind,dir){
 const rev=kind<0;const q=rev?1-t:t;
 [9,3,6,1,10,8,4,5,7].forEach((j,i)=>{
  const x=dir*(5+j*(4+q*5))*(i%3===0?-1:1), y=-q*(8+j*4)+(q*q*20),r=(1-q)*3+1;
  c.globalAlpha*=.36+.6*Math.sin(Math.PI*t);path(c,[[x-r,y],[x+r,y-3],[x+r/2,y+r+3]],[palette[1],palette[2]][i%2],palette[0],.8);c.globalAlpha/= .36+.6*Math.sin(Math.PI*t);
 });
}
function stageFx(c,i,x,y,s,t,rise,front){
 if(t<0||t>=1)return;const h=hues[i];c.save();c.translate(x,y);c.scale(s,s);
 const q=rise?1-t:t;
 c.globalAlpha=Math.min(1,(1-t)*4,3*t+.18);
 if(i===0){
  const r=Math.min(1,q*2.4);if(!front){
   oval(c,0,1,14+53*r,4+7*r,'#735039');
   stroke(c,[[-59*r,8],[-33*r,1],[-21*r,5],[-11*r,-4],[10*r,1],[31*r,-1],[52*r,7]],h[0],3);
   for(const d of [-1,1])path(c,[[d*14*r,5],[d*(25+8*q)*r,-(12+35*Math.sin(q*Math.PI))*r],[d*(39+16*q)*r,-10*r],[d*52*r,6]],h[1],h[0]);
  }else shards(c,t,h,rise?-1:1,1);
 }else if(i===1){
  const j=front?.36:1,w=22+55*q;
  for(let k=0;k<3;k++){const d= k%2?-1:1,off=k*9;
   path(c,[[d*5,5-off],[d*(13+w*.41),-4-off],[d*(w*.66),-15-off],[d*w,-21-off-11*(1-q)],[d*(w*.65),-6-off],[d*(w*.42),6-off]],k===0?h[2]:h[1],h[0],1.6*j);
  }
  if(front)shards(c,t,h,rise?-1:1,-1);
 }else if(i===2){
  if(!front){const v=22+52*q;
   path(c,[[-v,0],[-v*.62,-3],[-18,-10],[-1,-19],[19,-17],[39,-7],[v,2],[23,7],[-23,7]],h[1],h[0]);
   stroke(c,[[-v*.8,0],[-17,-3],[5,-13],[22,-10],[44,-2]],h[2],2.3);
  }else for(let j=1;j<7;j++){
   const r=2+(j%3);oval(c,-9+j*8+q*19,-3-j*Math.sin(Math.PI*q)*4,r,r*.82,h[j%2+1]);
  }
 }else{
  const r=(22+32*Math.sin(Math.PI*(rise?.15+q*.75:q))),cy=-17;
  if(!front){c.strokeStyle=h[0];c.lineWidth=7;c.beginPath();c.ellipse(0,cy,r,r*.48,-.28,0,2*Math.PI);c.stroke();}
  for(let j=0;j<12;j++){const a=j*Math.PI/6-(rise?1:q)*Math.PI/3,cs=Math.cos(a),sn=Math.sin(a);if((sn>0)!==front)continue;
   stroke(c,[[cs*r*.81,cy+sn*r*.42],[cs*r,cy+sn*r*.58]],j%3===0?h[2]:h[1],j%3===0?2.4:1);
  }
  const a=(rise?-1:1)*q*5;stroke(c,[[0,cy],[Math.cos(a)*r*.71,cy+Math.sin(a)*r*.41]],h[2],2);
 }c.restore();
}
function placement(kind,phase,i,t){
 const q=1-t,bounce=Math.sin(Math.PI*Math.min(1,t/.8));
 if(phase==='rise')return {dx:[-2,12,-19,8][i]*q,dy:[18,23,9,16][i]*q-8*bounce,angle:[-.09,.18,-.08,.09][i]*q,z:Math.min(1,.73+t*.33)};
 switch(i){
 case 0:return {dx:-24*q,dy:11*q-11*bounce,angle:-.15*q,z:.94+.06*t};
 case 1:return {dx:64*q*q,dy:-30*q,angle:.28*q,z:.84+.16*t};
 case 2:return {dx:-57*q*q,dy:-6*bounce,angle:-.13*q,z:.89+.11*t};
 default:return {dx:8*q,dy:-33*q*q,angle:.16*q,z:.88+.12*t};
 }
}
async function animateCast(parent,els,mode,bypass=reduced){
 if(!parent||els.length!==4||els.some(x=>!x)||bypass())return false;
 const atlas=await load(mode);if(bypass()||!atlas.every(Boolean)||!parent.isConnected||els.some(el=>!el.isConnected))return false;
 const layer=document.createElement('canvas');layer.className='four-canvas';layer.dataset.motion=mode;layer.setAttribute('aria-hidden','true');parent.append(layer);
 const c=layer.getContext('2d');if(!c){layer.remove();return false;}
 const isRise=mode==='rise',duration=isRise?1240:2085,cel=mode==='rise'?565:610;
 const start=performance.now();els.forEach(e=>e.classList.add('four-cel-hidden'));
 if(isRise)parent.classList.add('four-bars-wait');
 try{
  await new Promise(resolve=>{
   const draw=now=>{
    if(bypass()||!layer.isConnected||now-start>=duration){resolve();return;}
    const d=devicePixelRatio>1?2:1,w=parent.clientWidth,h=parent.clientHeight;
    if(layer.width!==w*d||layer.height!==h*d){layer.width=w*d;layer.height=h*d;}
    c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);
    const data=els.map((el,i)=>{
     const b=rect(parent,el),t=(now-start-stagger[mode][i])/cel;
     const s=Math.min(1.3,b.w/100),x=b.x+b.w/2,y=b.y+b.h;
     return {el,i,b,t,s,x,y};
    });
    const frames=data.map(o=>o.t<0?'—':String(Math.min(16,1+Math.floor(o.t*16))));
    layer.dataset.frame=frames.join(',');
    for(const i of [2,3,0,1]){
     const {el,b,t,s,x,y}=data[i];if(t<0)continue;
     if(t>=1){el.classList.remove('four-cel-hidden');continue;}
     stageFx(c,i,x,y,s,t,isRise,false);
     const f=Math.min(15,Math.floor(t*16)),z=placement(keys[i],mode,i,t),sz=Math.min(b.w/(i===0?.77:.76),b.h/.70)*z.z;
     c.save();c.translate(x+z.dx*s,y+z.dy*s);c.rotate(z.angle);c.beginPath();const open=isRise?Math.max(.10,Math.min(1,t*2.8)):i===0?Math.min(1,.43+t*2):1;if(open<1){
       const y0=-sz*.84*open;
       c.moveTo(-sz*.8,sz*.3);c.lineTo(-sz*.8,y0+5);
       for(let j=0;j<=12;j++)c.lineTo((j/12-.5)*1.6*sz,y0+Math.sin(j*1.7+t*11)*4*s);
       c.lineTo(sz*.8,sz*.3);c.closePath();c.clip();
     }
     c.globalAlpha=Math.min(1,t*(isRise?4:7)+.18);c.drawImage(atlas[i],(f%4)*192,Math.floor(f/4)*192,192,192,-sz*.5,-sz*(162/192),sz,sz);c.restore();
     stageFx(c,i,x,y,s,t,isRise,true);
    }
    requestAnimationFrame(draw);
   };requestAnimationFrame(draw);
  });
 }finally{els.forEach(e=>e.classList.remove('four-cel-hidden'));parent.classList.remove('four-bars-wait');layer.remove();}
 return true;
}
window.MobMainFourCast=Object.freeze({play:animateCast});
})();
