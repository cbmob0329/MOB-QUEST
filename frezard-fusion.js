/* MOB QUEST / マグマ「炎と氷」: staged transformation of m-blizzard + m-flame. */
(()=>{
 'use strict';
 const base='assets/frezard-fusion/', file=(type,i)=>base+type+'/'+String(i+1).padStart(2,'0')+'.webp';
 const open=['enemy/101.png','enemy/102.png','enemy/103.png'];
 const cache=new Map();
 const durs=[240,110,100,105,112,115,110,112,138,130,118,135,125,125,140,193];
 const pair=[
  [25,75,76,0,0],[25,75,76,1,-1],[27,73,76,3,-3],[30,70,77,6,-6],[33,67,76,7,-7],[37,63,74,8,-8],[40,60,72,11,-11],[44,56,72,11,-11]
 ];
 const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 const load=src=>{
  if(cache.has(src))return cache.get(src);
  let img=new Image();img.decoding='async';img.src=src;
  const pending=img.decode().then(()=>img).catch(()=>null);
  cache.set(src,pending);
  void pending.then(decoded=>{if(!decoded)cache.delete(src);});
  return pending;
 };
 function warm(){void Promise.all(open.map(load));if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;void Promise.all(Array.from({length:16},(_,i)=>load(file('fx',i))));void Promise.all(Array.from({length:16},(_,i)=>load(file('body',i))));}
 function el(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;}
 function art(cls,alt){
  const e=el('img',cls);e.alt=alt||'';e.draggable=false;e.hidden=true;return e;
 }
 const place=(img,left,base0,rot)=>{img.style.left=left+'%';img.style.top=base0+'%';img.style.transform='translate(-50%,-100%) rotate('+rot+'deg)';};
 const paint=(img,frame)=>{if(!frame){img.hidden=true;return;}img.src=frame.src;img.hidden=false;};
 let active=null;
 async function play(isCurrent=()=>true){
  if(active||!isCurrent())return false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const decode=await Promise.all(open.map(load).map(x=>Promise.race([x,delay(1000).then(()=>null)])));
  if(active||!isCurrent()||decode.some(x=>!x))return false;
  const root=el('section','mob-fz-scene');root.setAttribute('aria-label','モブブリザードとモブフレイムの合体');
  const world=el('div','mob-fz-world'),fx=art('mob-fz-fx'),body=art('mob-fz-body'),ice=art('mob-fz-ice','モブブリザード'),fire=art('mob-fz-fire','モブフレイム'),final=art('mob-fz-final','モブフレザード');
  const label=el('p','mob-fz-label');
  const title=(txt,cl)=>el('span',cl,txt);
  const iceName=title('モブブリザード','ice'),fireName=title('モブフレイム','fire'),finalName=title('モブフレザード','final');
  const drawPair=(i)=>{
   const [a,b,y,r,s]=pair[Math.min(pair.length-1,i)];
   place(ice,a,y,r);place(fire,b,y,s);
   paint(ice,decode[0]);paint(fire,decode[1]);paint(final,null);
  };
  const drawFinal=()=>{
   paint(ice,null);paint(fire,null);paint(body,null);paint(final,decode[2]);
   label.replaceChildren(finalName);
  };
  label.append(iceName,fireName);world.append(fx,ice,fire,body,final,label);root.append(world);active=root;document.body.append(root);
  try{
   drawPair(0);
   if(reduce){root.dataset.phase='before';await delay(480);if(!isCurrent())return false;drawFinal();root.dataset.phase='after';await delay(700);return isCurrent();}
   root.dataset.phase='before';
   const frames=Array.from({length:16},(_,i)=>Promise.all([load(file('body',i)),load(file('fx',i))]));
   await Promise.all([Promise.race([Promise.all(frames),delay(900)]),delay(280)]);
   let shownArtwork=false;
   for(let i=0;i<durs.length;i++){
    if(!isCurrent())return false;
    const [b,f]=await Promise.race([frames[i],delay(90).then(()=>[null,null])]);
    root.dataset.cel=String(i+1).padStart(2,'0');
    root.dataset.phase=i<4?'before':i<=11?'forming':'after';
    paint(fx,f);
    if(i>=12&&label.firstChild!==finalName)label.replaceChildren(finalName);
    else if(i===4)label.replaceChildren();
    if(b){shownArtwork=true;paint(ice,null);paint(fire,null);paint(final,null);paint(body,b);}
    else if(shownArtwork&&i<15){/* Keep the last decoded cel; don't put the twins back on screen. */}
    else if(i<8){drawPair(i);paint(body,null);}
    else{drawFinal();}
    await delay(durs[i]);
   }
   drawFinal();paint(fx,null);root.dataset.phase='hold';await delay(670);
   return isCurrent();
  }finally{root.remove();if(active===root)active=null;}
 }
 window.MobFrezardFusion=Object.freeze({play,warm});
})();
