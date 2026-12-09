/* Background-only model media. Typography stays in the authored DOM layers. */
(()=>{
 'use strict';
 const design=document.querySelector('#design'),pages=[...document.querySelectorAll('.scene')],reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let config={scenes:{},transitions:{}},current=0,active=window.parent===window,bridge=null,loading=false;
 const scenes=new Map(),bridges=new Map();
 const webkit=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(navigator.userAgent);
 const allowed=()=>active&&!document.hidden&&!reduced.matches;
 function create(src,cls){const video=document.createElement('video');video.src=src;video.className=cls;video.muted=true;video.defaultMuted=true;video.playsInline=true;video.preload='auto';video.setAttribute('playsinline','');video.setAttribute('aria-hidden','true');return video;}
 function decoded(video,timeout=2000){
  if(video.readyState>=2)return Promise.resolve(true);
  // Request decoding before waiting: WebKit can leave preload at metadata.
  if(webkit&&allowed())void video.play().catch(()=>{});
  return new Promise(resolve=>{let timer;const finish=ok=>{clearTimeout(timer);video.removeEventListener('loadeddata',ready);video.removeEventListener('error',error);resolve(ok);};const ready=()=>finish(true),error=()=>finish(false);video.addEventListener('loadeddata',ready,{once:true});video.addEventListener('error',error,{once:true});timer=setTimeout(error,timeout);});
 }
 function painted(video){return new Promise(resolve=>{let done=false;const timer=setTimeout(()=>{done=true;resolve();},150);if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(()=>{if(!done){clearTimeout(timer);resolve();}});else requestAnimationFrame(()=>{clearTimeout(timer);resolve();});});}
 function scene(index){
  const entry=config.scenes[String(index+1)];if(!entry)return null;
  let item=scenes.get(index);if(item?.src===entry.src)return item;
  if(item){item.video.pause();item.video.remove();}
  const video=create(entry.src,'scene-video');video.loop=entry.loop!==false;video.poster=pages[index].querySelector('.background').src;video.dataset.ready='false';video.addEventListener('loadeddata',()=>{if(index===current&&allowed())activate(index);});video.addEventListener('canplay',()=>{if(index===current&&allowed()&&video.paused)activate(index);});video.addEventListener('error',()=>video.dataset.ready='false');pages[index].querySelector('.background').after(video);item={src:entry.src,video};scenes.set(index,item);return item;
 }
 function prune(){
  scenes.forEach((item,i)=>{if(Math.abs(i-current)>1){item.video.pause();item.video.removeAttribute('src');item.video.load();item.video.remove();scenes.delete(i);}});
  bridges.forEach((item,key)=>{const [a,b]=key.split('-').map(Number);if(a!==current+1&&b!==current+1&&bridge?.video!==item.video){item.video.pause();item.video.removeAttribute('src');item.video.load();item.video.remove();bridges.delete(key);}});
 }
 async function activate(index,reset=false){
  current=index;scenes.forEach(({video},i)=>{if(i!==index||!allowed())video.pause();});const item=scene(index);if(!item||!allowed()){prune();return false;}
  const v=item.video;if(!await decoded(v)||index!==current||!allowed())return false;
  if(reset){v.dataset.ready='false';v.currentTime=0;}
  try{await v.play();await painted(v);if(index===current&&allowed())v.dataset.ready='true';else v.pause();}catch{v.dataset.ready='false';}
  for(const n of [index-1,index+1])if(pages[n])scene(n);
  prune();return v.dataset.ready==='true';
 }
 function hasTransition(from,to){return allowed()&&!!config.transitions[`${from+1}-${to+1}`];}
 function cancelTransition(){if(!bridge)return;const item=bridge;bridge=null;item.finish(false);item.video.pause();item.video.remove();}
 async function transition(from,to){
  const key=`${from+1}-${to+1}`,entry=config.transitions[key];if(!entry||!allowed())return false;
  cancelTransition();let item=bridges.get(key);if(item?.src!==entry.src){if(item)item.video.remove();item={src:entry.src,video:create(entry.src,'transition-video')};bridges.set(key,item);}
  const video=item.video;if(!await decoded(video)||!allowed())return false;
  video.currentTime=0;video.style.opacity='0';design.append(video);scenes.get(from)?.video.pause();
  return new Promise(resolve=>{
   let timer,settled=false;
   const finish=success=>{if(settled)return;settled=true;clearTimeout(timer);video.removeEventListener('ended',ended);video.removeEventListener('error',failed);video.pause();if(!success){video.remove();if(bridge?.video===video)bridge=null;}resolve(success);};
   const ended=async()=>{await painted(video);finish(true);};const failed=()=>finish(false);
   bridge={video,finish};video.addEventListener('ended',ended,{once:true});video.addEventListener('error',failed,{once:true});timer=setTimeout(failed,6500);
   video.play().then(async()=>{await painted(video);if(bridge?.video===video&&allowed())video.style.opacity='1';else failed();}).catch(failed);
  });
 }
 async function releaseTransition(){const item=bridge;if(!item)return;item.video.style.opacity='0';await new Promise(r=>setTimeout(r,150));if(bridge===item){item.video.remove();bridge=null;}}
 function updateConfig(next){config={scenes:{},transitions:{},...next};activate(current);}
 async function loadConfig(force=false){if(loading||!active&&!force)return;loading=true;try{const r=await fetch(`video-config.json?v=${Date.now()}`,{cache:'no-store'});if(r.ok)updateConfig(await r.json());}catch{}finally{loading=false;}}
 function setActive(value){active=!!value;if(!allowed()){cancelTransition();scenes.forEach(({video})=>video.pause());}else{activate(current);loadConfig();}}
 window.QianqianVideo={prepareCover:()=>loadConfig(true),activate,transition,hasTransition,releaseTransition,cancelTransition,setActive,updateConfig,state:()=>({current,active,config,playing:[...scenes].filter(([,x])=>!x.video.paused).map(([i])=>i)})};
 document.addEventListener('visibilitychange',()=>setActive(active));reduced.addEventListener('change',()=>{cancelTransition();scenes.forEach(({video})=>{video.dataset.ready='false';video.pause();});activate(current);});loadConfig();setInterval(loadConfig,12000);
})();
