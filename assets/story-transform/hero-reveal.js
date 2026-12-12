(() => {
  'use strict';
  const names=['身構える','光が宿る','鎧が変わる','あのヒーロー'];
  const stills=['play/01.png','play/13.png'];
  const files=Array.from({length:16},(_,i)=>'assets/story-transform/hero/'+String(i+1).padStart(2,'0')+'.webp');
  let warm=null;
  function load(path){
    return new Promise(resolve=>{
      const img=new Image();img.onload=()=>resolve(img.naturalWidth?img:null);img.onerror=()=>resolve(null);
      img.src=path;
    });
  }
  function active(){
    const scene=document.getElementById('storyScene');
    return document.visibilityState!=='hidden'&&(scene&&!scene.hidden||document.getElementById('battleScreen')?.classList.contains('active'));
  }
  async function play({aboutToChange, context='story', canContinue=active}={}){
    if(typeof aboutToChange!=='function'||!canContinue())return false;
    const soft=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const budget=new Promise(resolve=>setTimeout(()=>resolve(null),1900));
    const loading=soft?Promise.all(stills.map(load)):(warm??=Promise.all(files.map(load)));
    const frames=await Promise.race([loading,budget]);
    if(!frames||frames.some(f=>!f)||!canContinue())return false;
    const el=document.createElement('figure');el.className='hero-story-reveal-v275';el.dataset.context=context;el.setAttribute('aria-hidden','true');
    const stamp=document.createElement('span');stamp.className='hero-story-glint';el.append(stamp);
    const img=new Image();img.alt='';img.draggable=false;el.append(img);
    const title=document.createElement('figcaption');title.textContent='あのヒーロー';el.append(title);document.body.append(el);
    let changed=false;
    const wait=ms=>new Promise(r=>setTimeout(r,ms));
    try{
      const storyTimes=[120,130,150,140,130,130,155,140,150,150,170,140,105,110,150,640];
      const fastTimes=[75,80,90,90,85,85,90,85,100,100,100,85,75,70,80,290];
      const times=soft?[120,660]:(context==='story'?storyTimes:fastTimes);
      for(let i=0;i<frames.length;i++){
        if(!canContinue())return changed;
        const name=names[soft?i*3:Math.min(3,Math.floor(i/4))];
        el.dataset.phase=name; el.dataset.cel=String(i+1);img.src=frames[i].src;
        if(i===(soft?1:11)){await aboutToChange();changed=true;}
        await wait(times[i]);
      }
      return changed;
    }catch(e){console.warn('[MOB STORY] hero reveal uses original fallback',e?.message||'');return changed;}
    finally{el.remove();}
  }
  window.MobHeroReveal=Object.freeze({play});
})();
