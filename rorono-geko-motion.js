/* Rorono AREA5: authored pose/camera track rendered from the two official illustrations. */
((g)=>{
'use strict';
const FRAME=Object.freeze([
// time (normalized), elevation, horizontal scale, vertical scale, rotation, umbrella fold, form
 [0,0,1,1,0,0,0],[.055,0,1.04,.95,-2,.05,0],[.108,0,1.12,.82,-5,.27,0],
 [.158,0,1.17,.74,-8,.58,0],[.196,5,1.04,.99,1,.67,0],[.228,46,.89,1.14,5,.76,.05],
 [.263,80,.90,1.13,9,.83,.19],[.30,101,.96,1.04,8,.94,.44],[.34,105,1.02,1.01,4,1,.77],
 [.375,97,1.03,1.03,0,1,1],[.416,73,.99,1.08,-3,1,1],[.452,37,.95,1.14,-2,1,1],
 [.488,0,1.18,.78,-4,1,1],[.525,0,1.08,.88,-1.5,1,1],[.562,9,.96,1.05,1,1,1],
 [.607,0,1,1,0,1,1],[1,0,1,1,0,1,1]
].map(Object.freeze));
const sat=x=>Math.min(1,Math.max(0,x)), lerp=(a,b,t)=>a+(b-a)*t, smooth=x=>{const n=sat(x);return n*n*(3-2*n);};
function sample(t){
 t=sat(t);const j=FRAME.findIndex(r=>r[0]>=t),b=FRAME[j],a=FRAME[Math.max(0,j-1)],k=a===b?0:(t-a[0])/(b[0]-a[0]);
 const [lift,sx,sy,angle,fold,form]=a.slice(1).map((v,i)=>lerp(v,b[i+1],k));
 return {lift,sx,sy,angle,fold,form,name:t>=.607,phase:t<.194?'brace':t<.263?'spring':t<.375?'shift':t<.487?'fall':t<.607?'land':'hold'};
}
const PI=Math.PI;
function ellipse(c,x,y,rx,ry){c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*PI);}
function fillOval(c,x,y,rx,ry,color){ellipse(c,x,y,rx,ry);c.fillStyle=color;c.fill();}
function part(c,x,y,r,col,a,rot){
 c.save();c.translate(x,y);c.rotate(rot);c.globalAlpha=a;
 c.beginPath();c.moveTo(0,-r*1.65);c.quadraticCurveTo(r*.25,-r*.36,r,0);c.quadraticCurveTo(r*.25,r*.36,0,r*1.65);
 c.quadraticCurveTo(-r*.25,r*.36,-r,0);c.quadraticCurveTo(-r*.25,-r*.36,0,-r*1.65);
 c.fillStyle=col;c.fill();c.restore();
}
function seam(c,p,y){
 c.beginPath();c.moveTo(-500,y);
 for(let x=-490;x<=500;x+=13)c.lineTo(x,y+Math.sin(x*.083+p*28)*8+Math.cos(x*.041-p*20)*5);
}
function subject(c,asset,h,fold){
 const w=h*asset.naturalWidth/asset.naturalHeight;
 if(!fold){c.drawImage(asset,-w/2,-h,w,h);return;}
 // Fold the umbrella inward from the tip; head, eyes and planted feet stay on the canonical art.
 const sh=asset.naturalHeight/30,rh=h/30;
 for(let i=0;i<30;i++){
   const top=Math.max(0,1-i/11),k=fold*top*top,ww=w*(1-k*.61);
   c.drawImage(asset,0,i*sh,asset.naturalWidth,Math.min(sh+.85,asset.naturalHeight-i*sh),-ww*.5-k*w*.18,-h+i*rh,ww,rh+.42);
 }
}
function rock(c,x,y,w,h,i){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(-w,0);c.lineTo(-w*.55,-h);c.lineTo(w*.6,-h*.82);c.lineTo(w,.0);c.lineTo(w*.52,h*.33);c.lineTo(-w*.8,h*.28);c.closePath();
 c.fillStyle=['#482335','#573044','#622f3e'][i%3];c.fill();c.strokeStyle='#241426';c.lineWidth=2;c.stroke();c.beginPath();c.moveTo(-w*.55,-h);c.lineTo(-w*.22,-h*.08);c.lineTo(w*.52,h*.33);c.strokeStyle='#f88c5a80';c.lineWidth=1;c.stroke();c.restore();
}
function draw(c,w,h,t,normal,geko){
 const p=sample(t),ground=h*.825, cx=w*.5;
 const body=Math.min(w*.71,h*.55),scale=body/245, height=body*lerp(.87,1,p.form);
 c.clearRect(0,0,w,h);c.save();c.translate(cx,ground);c.scale(scale,scale);
 const pulse=.2+.8*smooth(p.fold), impact=sat(1-(t-.488)/.15),hit=t>=.488&&t<.64?impact:0;
 fillOval(c,0,12,131,24,'#100b18b0');fillOval(c,0,9,112,17,'#3b202c');
 ellipse(c,0,8,102,15);c.strokeStyle='#c65b30';c.lineWidth=2;c.stroke();
 for(let i=0;i<9;i++){
   const x=(i-4)*25, y=i%2===0?12:7;
   if(i!==4)rock(c,x,y,10+i%3*2,6+(i*7)%5,i);
 }
 // Ground shadow tightens as the art lifts; the body stays brighter than the air FX.
 c.globalAlpha=1-p.lift/155;fillOval(c,0,0,57,9,'#120814dc');c.globalAlpha=1;
 if(t>.025&&t<.604){
  c.save();c.globalAlpha=Math.sin(PI*sat((t-.025)/.595))*.74;
  for(let turn=0;turn<3;turn++){
   c.beginPath();
   for(let i=0;i<=72;i++){const a=i/72*2*PI,off=(turn-1)*13,rr=58+turn*23+Math.sin(a*3+t*19)*5;
     const x=Math.cos(a)*rr, y=Math.sin(a)*rr*.22-p.lift*.48-35+off;
     if(i)c.lineTo(x,y);else c.moveTo(x,y);
   }
   c.strokeStyle=['#ff6e37','#ffb149','#ffd06f'][turn];c.lineWidth=turn===1?3:1.2;c.stroke();
  }
  c.restore();
 }
 c.save();c.translate(0,-p.lift);c.rotate(p.angle*PI/180);c.scale(p.sx,p.sy);
 if(!p.form)subject(c,normal,height,p.fold);
 else if(p.form===1)subject(c,geko,height,0);
 else{
   const line=-height*p.form;
   c.save();seam(c,p.form,line);c.lineTo(500,-1500);c.lineTo(-500,-1500);c.closePath();c.clip();subject(c,normal,height,p.fold);c.restore();
   c.save();seam(c,p.form,line);c.lineTo(500,40);c.lineTo(-500,40);c.closePath();c.clip();subject(c,geko,height,0);c.restore();
   c.save();c.beginPath();c.rect(-115,-height-6,230,height+4);c.clip();seam(c,p.form,line);
   c.lineWidth=12;c.strokeStyle='#fd70293d';c.stroke();c.lineWidth=2.2;c.strokeStyle='#ffcd64df';c.stroke();c.restore();
   for(let i=0;i<9;i++)part(c,(i-4)*24+Math.sin(i*11+t*50)*8,line+Math.sin(i*19+t*59)*10,2+i%3,i%2?'#ffb747':'#ffedaf',.86,i*.67);
 }
 c.restore();
 if(hit){
   const age=1-hit;
   c.globalAlpha=hit*.85;ellipse(c,0,3,57+62*age,8+11*age);c.strokeStyle='#ffb86f';c.lineWidth=3;c.stroke();c.globalAlpha=1;
   for(let i=0;i<13;i++){const x=(i-6)*(11+age*13),dy=(.3+(i*7%11)/12)*age*(1-age)*130;
     part(c,x,5-dy,2+(i*5%4),'#ffbf62',hit,i*.7);if(i%2===0)rock(c,x,6-dy*.7,3+i%3,3,i);
   }
 }
 // Calm the particles on the final full-figure hold so goggles, baseball bat and ears are visible.
 if(t<.65)for(let i=0;i<21;i++){
   const z=(i*.113+t*(1.4+i%3*.14))%1,x=Math.cos(i*2.399+t*15)*(45+67*z),y=-z*(76+p.lift)-7;
   const opacity= Math.sin(PI*z)*pulse*(1-smooth((t-.57)/.08));
   part(c,x,y,1.1+i%5*.53,['#f07032','#ffd46f','#ffae53'][i%3],opacity,Math.sin(i*2+t*14));
 }
 c.restore();return p;
}
const api={sample,draw,FRAME};
if(typeof module==='object'&&module?.exports)module.exports=api;
else g.MobRoronoGekoMotion=api;
})(globalThis);
