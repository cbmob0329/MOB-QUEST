(() => {
'use strict';
const base=new URL('.',document.currentScript.src);
const names=['walk-a','pass','walk-b','settle','rush','brake','kneel','recoil'];
const actors=new Map();
function load(id){
  if(!actors.has(id)) actors.set(id,new Promise(resolve=>{
    const img=new Image();
    let timer; const done=(value)=>{clearTimeout(timer);img.onload=img.onerror=null;resolve(value);};
    img.onload=()=>done(img);img.onerror=()=>done(null);
    timer=setTimeout(()=>done(null),1300);
    img.src=new URL(id+'.webp',base).href;
  }));
  return actors.get(id);
}
function paint(c,kind,t,im,escorts,anchor){
    const w=c.canvas.width,h=c.canvas.height;
    const main=kind==='entry',night=kind==='night';
    const foot=h*(night?.64:anchor?.y??.73); const off=foot/h-.58; const horizon=h*(night?.49:.43+off);
    const p=(x,y)=>[x*w,(y+off)*h];
    const path=(pts,fill)=>{c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=fill;c.fill();};
    const el=(x,y,rx,ry,fill)=>{c.beginPath();c.ellipse(x,y,Math.max(.02,rx),Math.max(.02,ry),0,0,Math.PI*2);c.fillStyle=fill;c.fill();};
    const line=(x1,y1,x2,y2,color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
    if(!night){
      const ga=c.createLinearGradient(0,horizon,0,foot+h*.16);
      ga.addColorStop(0,'#180f1797');ga.addColorStop(.43,'#59323760');ga.addColorStop(1,'#21182231');
      path([p(.32,.46),p(.68,.46),p(.94,.76),p(.06,.76)],ga);
      for(let i=0;i<7;i++){const x=(i+1)/8;line(w*(.36+x*.28),h*(.46+off),w*x,h*(.76+off),'#bb745733',Math.max(1,w*.004));}
      for(const y of [.49,.535,.61,.71])line(w*(.33-(y-.46)),h*(y+off),w*(.67+y-.46),h*(y+off),'#170e17a8',h*.004);
      const a=c.createRadialGradient(w*.5,h*(.39+off),0,w*.5,h*(.39+off),w*.39);
      a.addColorStop(0,'#120b17e8');a.addColorStop(.62,'#3d1d31a0');a.addColorStop(1,'#230c1800');c.fillStyle=a;c.fillRect(0,h*(.10+off),w,h*.61);
      c.fillStyle='#150e18ab';c.fillRect(w*.36,h*(.17+off),w*.28,h*.28);
      c.beginPath();c.ellipse(w*.5,h*(.17+off),w*.14,h*.07,0,Math.PI,2*Math.PI);c.fill();
      for(const [x,dir] of [[0,1],[1,-1]]){
        const q=(u,v)=>p(x+u*dir,Math.max(.21,v));
        path([q(0,.04),q(.12,.08),q(.115,.68),q(.16,.735),q(0,.79)],'#221520f2');
        path([q(.086,.10),q(.112,.095),q(.107,.685),q(.125,.715),q(.091,.715)],'#86545198');
        path([q(0,.69),q(.14,.695),q(.153,.738),q(0,.756)],'#361d2a');
        line(w*(x+dir*.013),h*(.37+off),w*(x+dir*.08),h*(.365+off),'#b6715366',Math.max(1,w*.007));
      }
    }
    const draw=(img,x,y,size,opacity=1,dark=false)=>{
      if(!img)return;
      c.save();c.globalAlpha=opacity;
      if(dark)c.filter='brightness(.62) saturate(.76)';
      const iw=size*img.width/img.height;
      c.drawImage(img,x-iw/2,y-size,iw,size);c.restore();
    };
    if(main)escorts.forEach((img,i)=>{
      const x=w*(i?.77:.23), k=Math.min(1,t*5.8);
      el(x,foot-h*.016,w*.081,h*.009,'#1f131bb0');
      draw(img,x,foot-h*(.016+(1-k)*.014),Math.min(h*.23,w*.29),k*.91,true);
    });
    const travel=main?(1-Math.pow(1-t,1.55)):night?Math.min(1,t*2.25):1;
    const x=night?w*(.5+.52*(1-travel)):w*.5;
    const y=foot-(main?h*.10*(1-travel):night?h*.08*(1-travel):0);
    const height=(night?Math.min(h*.22,w*.24):Math.min(h*.31,w*.60,anchor?.height?h*(anchor.height+.006):Infinity))*(main?.65+.35*travel:1);
    el(x,y,w*(.057+.04*travel),h*.011,'#130e1bbb');
    if(night && t<.62){
      for(let i=0;i<8;i++){
        const yy=y-h*(.035+i*.022),reach=w*(.08+i*.023);
        line(x+reach*.32,yy,Math.min(w+8,x+reach),yy+h*.035,'#89e9fa'+(i%3===0?'c4':'63'),i%3===0?3:1);
      }
    }
    draw(im,x,y,height);
    const pulse=main?Math.max(0,1-Math.abs(t-.69)*5.3):Math.max(0,1-Math.abs(t-.48)*4.4);
    if(pulse>0)for(let i=0;i<12;i++){
      const a=i%2?-1:1,spread=(i%6)*w*.017;
      const xx=x+a*(w*.055+spread*(1.4-pulse));
      const yy=y-2-(i%4)*h*.005;
      c.globalAlpha=pulse*(.33+(i%3)*.18);
      if(night)line(xx,yy,xx+a*w*.045,yy-h*.016,'#c1f4ff',2);
      else el(xx,yy,w*.012,h*.004,'#b87c60');
      c.globalAlpha=1;
    }
}
async function play(stage,kind,{escorts=[],skip=()=>false,actor=null}={}){
    if(!stage||!['entry','defeat','night'].includes(kind)||skip()||matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
    const order=kind==='entry'?[0,1,2,1,0,3]:kind==='defeat'?[7,6,6]:[4,4,5,3];
    const duration=kind==='entry'?1340:kind==='night'?580:550;
    const frames=await Promise.all(order.map(i=>load(names[i])));
    if(frames.some(x=>!x)||skip()||!stage.isConnected)return false;
    const layer=document.createElement('div');layer.className='gladi-shot';layer.dataset.kind=kind;layer.setAttribute('aria-hidden','true');
    const canvas=document.createElement('canvas');
    const r=stage.getBoundingClientRect();
    if(!r.width||!r.height)return false;
    const ratio=Math.min(1.5,devicePixelRatio||1);canvas.width=Math.round(r.width*ratio);canvas.height=Math.round(r.height*ratio);
    const ctx=canvas.getContext('2d');if(!ctx)return false;
    const a=actor?.getBoundingClientRect();const anchor=a?.height?{y:Math.min(.83,(a.bottom-r.top)/r.height),height:a.height/r.height}:null;
    layer.append(canvas);stage.append(layer);
    try{
      await new Promise(resolve=>{
        let start=0,raf=0;
        const finish=()=>{cancelAnimationFrame(raf);clearTimeout(timer);resolve();};
        const timer=setTimeout(finish,duration+400);
        function tick(now){
          if(!start)start=now;
          const t=Math.min(1,(now-start)/duration);
          if(skip()||!layer.isConnected)return finish();
          const frame=Math.min(frames.length-1,Math.floor(t*frames.length));
          layer.dataset.frame=String(frame);
          ctx.clearRect(0,0,canvas.width,canvas.height);
          paint(ctx,kind,t,frames[frame],escorts,anchor);
          if(t<1)raf=requestAnimationFrame(tick);else finish();
        }
        raf=requestAnimationFrame(tick);
      });
      return !skip();
    }finally{layer.remove();}
}
window.GladiStoryShot={play,load};
})();
