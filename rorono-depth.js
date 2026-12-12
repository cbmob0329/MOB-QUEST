/* Passive depth under the native adventure, story and battle UI; no gameplay or save state. */
(function(root){
 'use strict';
 const manifest=root.MobRoronoDepthManifest||{};
 const backgrounds=['adventureBg','battleBg'];
 const areaOf=src=>String(src||'').match(/(?:^|\/)art\/rorono\/area([1-5])\.webp(?:[?#]|$)/)?.[1]||null;
 const safeArt=p=>typeof p==='string'&&/^art\/rorono\/[a-z0-9][a-z0-9_./-]*\.(?:webp|png|avif)$/i.test(p)&&!p.includes('..');
 const fit={cover:1,contain:1,fill:1};
 function normal(layer){
  if(!safeArt(layer?.src))return null;
  const num=(v,min,max,fallback)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):fallback;
  return {src:layer.src,kind:['mid','near','air'].includes(layer.kind)?layer.kind:'mid',opacity:num(layer.opacity,0,1,1),
    width:num(layer.width,15,160,100),height:num(layer.height,15,140,100),x:num(layer.x,-25,125,50),y:num(layer.y,-25,125,50),fit:fit[layer.fit]?layer.fit:'cover',anchor:layer.anchor==='center bottom'?'bottom':'center',
    position:/^\d{1,3}% \d{1,3}%$/.test(layer.position||'')?layer.position:'50% 50%'};
 }
 if(typeof module==='object'&&module.exports)module.exports={areaOf,normal};
 if(!root.document||!Object.keys(manifest).length)return;
 const byImage=new WeakMap();
 function sync(bg){
  const area=areaOf(bg.getAttribute('src')),layers=(manifest[area]?.layers||[]).map(normal).filter(Boolean),prev=byImage.get(bg);
  if(!area||!layers.length){prev?.el.remove();byImage.delete(bg);return;}
  if(prev?.area===area&&prev.el.isConnected)return;
  prev?.el.remove();
  const el=document.createElement('div');el.className='rorono-depth-v275';el.setAttribute('aria-hidden','true');el.dataset.area=area;
  const fragment=document.createDocumentFragment();
  for(const l of layers){
    const img=document.createElement('img');img.alt='';img.decoding='async';img.draggable=false;img.className='rorono-depth-layer depth-'+l.kind;img.src=l.src;
    img.style.setProperty('--x',l.x+'%');img.style.setProperty('--y',l.y+'%');img.style.setProperty('--layer-w',l.width+'%');img.style.setProperty('--layer-h',l.height+'%');
    img.style.setProperty('--layer-opacity',l.opacity);img.style.setProperty('--layer-fit',l.fit);img.style.setProperty('--layer-position',l.position);
    if(l.anchor==='bottom'){img.style.setProperty('--layer-shift-y','-100%');img.style.setProperty('--layer-h','auto');}
    img.addEventListener('error',()=>img.remove(),{once:true});fragment.appendChild(img);
  }
  el.appendChild(fragment);bg.after(el);byImage.set(bg,{area,el});
 }
 for(const id of backgrounds){
  const el=document.getElementById(id);if(!el)continue;
  new MutationObserver(()=>sync(el)).observe(el,{attributes:true,attributeFilter:['src']});
  sync(el);
 }
})(typeof window==='undefined'?globalThis:window);
