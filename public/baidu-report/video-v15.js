/* One persistent display surface for real model video frames. No DOM/video-layer swap. */
window.VideoStory=(()=>{
 const story=document.querySelector('#story'),surface=document.createElement('canvas');surface.className='model-display';surface.width=828;surface.height=1792;surface.setAttribute('aria-hidden','true');story.prepend(surface);
 const ctx=surface.getContext('2d',{alpha:false}),buffer=document.createElement('canvas'),incoming=document.createElement('canvas');
 buffer.width=incoming.width=surface.width;buffer.height=incoming.height=surface.height;
 const back=buffer.getContext('2d',{alpha:false}),next=incoming.getContext('2d',{alpha:false}),W=surface.width,H=surface.height;
 const decoderBin=document.createElement('div');decoderBin.className='model-decoders';decoderBin.setAttribute('aria-hidden','true');story.append(decoderBin);
 let config={scenes:{},transitions:{}},bridge=null,raf=0,committing=null;let active=window.parent===window;const videos=new Map(),transitions=new Map(),images=new Map(),pendingScenes=new Map();
 const decodedFrames=new WeakMap();let displayedScene=null;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // WebKit can decode VP9 while replacing its alpha channel with black. A
 // precomposited H.264 clip preserves the same sky and motion on Safari/iOS.
 const opaqueTransitions=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(navigator.userAgent);
 function compatibleTransitions(){
  if(!opaqueTransitions)return;
  for(const [key,clip]of Object.entries(config.transitions)){
   if(clip.opaque_src)config.transitions[key]={...clip,src:clip.opaque_src,sky_layer:false};
  }
 }
 const section=p=>document.querySelector(`#page-${p}`),activePage=()=>Number(document.querySelector('.story-page:not([hidden])')?.id.split('-')[1]||1);
 function image(src){if(!images.has(src)){const im=new Image();im.src=src;im.decode().catch(()=>{});images.set(src,im);}return images.get(src);}
 const skies={blue:image('assets/sky-02-clouds-v1.webp'),mint:image('assets/sky-03-clouds-v1.webp')};
 function video(src){const v=document.createElement('video');
  if(typeof v.requestVideoFrameCallback==='function'){
   const frame={version:0};decodedFrames.set(v,frame);
   const decoded=()=>{frame.version++;if(v.isConnected)v.requestVideoFrameCallback(decoded);};
   v.requestVideoFrameCallback(decoded);
  }v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';v.src=src;v.setAttribute('aria-hidden','true');decoderBin.append(v);v.load();return v;}
 function ready(v,ms=5000){if(v.readyState>=2&&v.videoWidth)return Promise.resolve(true);if(opaqueTransitions&&active)void v.play().catch(()=>{});return new Promise(resolve=>{const end=ok=>{clearTimeout(timer);v.removeEventListener('loadeddata',yes);v.removeEventListener('error',no);resolve(ok)},yes=()=>end(true),no=()=>end(false),timer=setTimeout(no,ms);v.addEventListener('loadeddata',yes,{once:true});v.addEventListener('error',no,{once:true});});}
 function sky(target,palette){const im=skies[palette||'mint'];if(!im?.complete||!im.naturalWidth)return false;target.globalAlpha=1;target.drawImage(im,0,0,W,H);return true;}
 function drawScene(page,target,allowPoster=true){
  const record=videos.get(page),v=record?.video;
  if(v&&v.readyState>=2&&v.videoWidth&&!v.seeking){
   try{target.globalAlpha=1;if(record.clip.sky_layer&&!sky(target,record.clip.sky_from))return false;target.drawImage(v,0,0,W,H);
    record.painted=true;return true;}catch{return false;}
  }
  if(!allowPoster||record?.painted)return false;
  const src=section(page)?.querySelector('.artwork')?.getAttribute('src');if(!src)return false;const im=image(src);
  if(!im.complete||!im.naturalWidth)return false;target.globalAlpha=1;target.drawImage(im,0,0,W,H);return true;
 }
 function skyFor(clip,side){const src=clip[`sky_${side}_asset`];return src?image(src):skies[clip[`sky_${side}`]||'mint'];}
 function drawBridge(state,target){
  const v=state.video;if(v.readyState<2||!v.videoWidth||v.seeking)return false;
  try{
   target.globalAlpha=1;
   if(state.clip.sky_layer){
    const from=skyFor(state.clip,'from'),to=skyFor(state.clip,'to');if(!from?.complete||!from.naturalWidth||!to?.complete||!to.naturalWidth)return false;target.drawImage(from,0,0,W,H);
    const p=Math.min(1,Math.max(0,v.currentTime/(v.duration||4)));target.globalAlpha=(1-Math.cos(Math.PI*p))/2;target.drawImage(to,0,0,W,H);target.globalAlpha=1;
   }
   target.drawImage(v,0,0,W,H);return true;
  }catch{return false;}
 }
 function present(){ctx.globalAlpha=1;ctx.drawImage(buffer,0,0);document.body.classList.add('model-canvas-active');displayedScene=null;}
 // A video clock advances between decoded frames too. Paint each decoded frame
 // once, directly into the persistent display; keep RAF for the timed handoff.
 function presentScene(page){
  const v=videos.get(page)?.video,frame=v&&decodedFrames.get(v);
  const playable=v&&v.readyState>=2&&v.videoWidth&&!v.seeking;
  const source=playable?v:section(page)?.querySelector('.artwork')?.getAttribute('src');
  const version=playable?(frame?.version??Symbol()):0;
  if(displayedScene?.page===page&&displayedScene.source===source&&displayedScene.version===version)return;
  if(drawScene(page,ctx)){
   displayedScene={page,source,version};document.body.classList.add('model-canvas-active');
  }
 }
 function animate(now){
  raf=0;if(!active||document.hidden||reduced.matches)return;
  if(bridge){
   const s=bridge,v=s.video,remaining=(v.duration||99)-v.currentTime;
   if(remaining<=s.preplay)startTarget(s);
   if(drawBridge(s,back)){
    const target=videos.get(s.to)?.video;
    const playable=target&&target.readyState>=2&&!target.seeking&&target.currentTime>s.startTime+.005;
    if(!s.mixStart&&playable&&(remaining<=s.lead||v.ended))s.mixStart=now;
    if(s.mixStart&&drawScene(s.to,next,false)){
     const amount=Math.min(1,(now-s.mixStart)/s.join);back.globalAlpha=amount;back.drawImage(incoming,0,0);back.globalAlpha=1;present();
     if(amount>=1){
      v.pause();bridge=null;committing=s.to;s.resolve(true);
      // show() commits page visibility in its next microtask; never render the old page between them.
     }
    }else present();
   }
  }else presentScene(committing||activePage());
  raf=requestAnimationFrame(animate);
 }
 function start(){if(!raf&&active&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(animate);}
 function startTarget(s){if(s.targetStarted)return;const record=videos.get(s.to);if(!record||record.video.readyState<2)return;s.targetStarted=true;s.startTime=record.video.currentTime;record.video.play().catch(()=>{});}
 function warm(){if(!active||reduced.matches)return;const p=activePage();for(const n of [p-1,p,p+1]){prepareScene(n);const src=section(n)?.querySelector('.artwork')?.getAttribute('src');if(src)image(src);}for(const key of [`${p}-${p+1}`,`${p}-${p-1}`]){const clip=config.transitions[key];if(clip&&!transitions.has(clip.src))transitions.set(clip.src,video(clip.src));}if(transitions.size>6)for(const [src,v]of transitions){if(transitions.size<=6)break;if(v!==bridge?.video){v.pause();v.removeAttribute('src');v.load();v.remove();transitions.delete(src);}}}
 function prepareScene(page){
  const clip=config.scenes[String(page)];if(!clip||videos.get(page)?.clip.src===clip.src||pendingScenes.get(page)?.src===clip.src)return;
  const candidate=video(clip.src);candidate.loop=true;pendingScenes.set(page,{src:clip.src,video:candidate});
  const commit=()=>{
   if(pendingScenes.get(page)?.video!==candidate)return;
   pendingScenes.delete(page);
   if(config.scenes[String(page)]?.src!==clip.src){candidate.pause();candidate.remove();return;}
   const old=videos.get(page);videos.set(page,{clip,video:candidate});old?.video.pause();old?.video.remove();update();
  };
  // A timeout keeps the static scene visible; it must not discard a slow download.
  candidate.addEventListener('loadeddata',commit,{once:true});
  candidate.addEventListener('error',()=>{if(pendingScenes.get(page)?.video===candidate)pendingScenes.delete(page);candidate.remove();},{once:true});
  if(candidate.readyState>=2)commit();else if(opaqueTransitions&&active&&page===activePage()&&!document.hidden)void candidate.play().catch(()=>{});
 }
 function sync(){
  for(const [page,record]of videos){if(!config.scenes[String(page)]){record.video.pause();record.video.remove();videos.delete(page);}}
  update();
 }
 function update(){
  const p=activePage();if(committing===p)committing=null;
  // Safari may stop at metadata until play() is requested, before loadeddata.
  const pending=pendingScenes.get(p)?.video;if(opaqueTransitions&&active&&!document.hidden&&!reduced.matches&&pending)void pending.play().catch(()=>{});
  for(const [page,r]of videos){const use=bridge?(page===bridge.to&&bridge.targetStarted):page===p;
   if(use&&active&&!document.hidden&&!reduced.matches)r.video.play().catch(()=>{});else r.video.pause();}
  if(reduced.matches){cancelAnimationFrame(raf);raf=0;document.body.classList.remove('model-canvas-active');section(8)?.querySelectorAll('.k1,.k2').forEach(el=>{el.style.scale='1';if(el.dataset.breathBase)el.style.transform=el.dataset.breathBase;});}else start();warm();
 }
 async function poll(force=false){if(document.hidden||!active&&!force)return;try{const r=await fetch('video-config.json?t='+Date.now(),{cache:'no-store'});if(r.ok){config=await r.json();for(const clip of Object.values(config.transitions)){if(clip.sky_from_asset)image(clip.sky_from_asset);if(clip.sky_to_asset)image(clip.sky_to_asset);}try{const b=await fetch('video-reverse.json?t='+Date.now(),{cache:'no-store'});if(b.ok)Object.assign(config.transitions,await b.json());}catch{}compatibleTransitions();sync();}}catch{}}
 async function playBridge(from,to){
  const clip=config.transitions[`${from}-${to}`];if(!active||reduced.matches||!clip||bridge)return false;
  const v=transitions.get(clip.src)||video(clip.src);transitions.set(clip.src,v);if(!await ready(v))return false;
  const r=videos.get(to);if(!r)return false;if(!await ready(r.video))return false;
  r.video.pause();r.video.currentTime=0;v.pause();v.currentTime=0;
  const matched=r.clip.id==='S03-continuous-v5';
  return new Promise(resolve=>{
   const s={video:v,clip,from,to,resolve,preplay:matched ? 0.2 : 0.9,lead:matched ? 0.1 : (clip.handoff_lead||.38),join:matched?120:(clip.join_ms||240),targetStarted:false,startTime:0,mixStart:0};bridge=s;
   videos.get(from)?.video.pause();
   let timeout=setTimeout(()=>{if(bridge===s){bridge=null;v.pause();resolve(false);update();}},18000);
   s.resolve=ok=>{clearTimeout(timeout);resolve(ok);};v.onerror=()=>{if(bridge===s)bridge=null;v.pause();s.resolve(false);update();};
   v.playbackRate=clip.sky_layer&&clip.id?.includes('ground')?1.15:1;v.play().then(start).catch(()=>{bridge=null;clearTimeout(timeout);resolve(false);update();});
  });
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;bridge?.video.pause();for(const r of videos.values())r.video.pause();}else if(active){bridge?.video.play().catch(()=>{});update();}});
 function setActive(value){
  const nextActive=Boolean(value);if(nextActive===active)return;
  active=nextActive;
  if(!active){cancelAnimationFrame(raf);raf=0;bridge?.video.pause();for(const r of videos.values())r.video.pause();}
  else{bridge?.video.play().catch(()=>{});update();poll();}
 }
 async function prepareCover(){
  if(reduced.matches)return;
  if(!config.scenes['1'])await poll(true);
  prepareScene(1);
  const v=pendingScenes.get(1)?.video||videos.get(1)?.video;
  if(v)await ready(v,15000);
 }
 reduced.addEventListener('change',update);setInterval(()=>{if(active&&!document.hidden)poll();},10000);setTimeout(poll,0);start();return {update,setActive,poll,prepareCover,playBridge,sceneClock:p=>{const v=videos.get(p)?.video;return v?{time:v.currentTime,duration:v.duration}:null;}};
})();
