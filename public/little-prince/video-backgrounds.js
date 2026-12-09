/* Downloaded A30 MP4 backgrounds, below independent code typography.
   Only active scenes play. Deterministic export seeks the same media clock. */
(() => {
'use strict';const records=new Map();
const webkit=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(navigator.userAgent);
function attach(scene){
 if(new URLSearchParams(location.search).get('layers')==='pilot')return;
 const entry=window.RECAP_VIDEO_ASSETS?.[scene.p.id];if(!entry?.src)return;
 const video=document.createElement('video');video.className='scene-video';video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;video.preload='none';video.setAttribute('aria-hidden','true');
 const record={scene,video,ready:false,active:false};records.set(scene.p.id,record);scene.backgroundVideo=record;
 scene.videoReady=new Promise(resolve=>{
  let settled=false;const finish=value=>{if(!settled){settled=true;clearTimeout(timer);resolve(value);}};
  const restore=()=>{record.ready=false;video.style.opacity='0';scene.p.dataset.backgroundMode='image';scene.foreground.querySelectorAll('.card-surface,.card-flourish').forEach(e=>e.style.visibility='');finish(false);};
  let timer;record.load=()=>{if(record.started)return;record.started=true;timer=setTimeout(()=>finish(false),25000);video.preload='auto';if(scene.bg.getAttribute('src'))video.poster=scene.bg.src;video.src=entry.src;video.load();};
  video.addEventListener('loadeddata',()=>{record.ready=true;if(webkit&&(!record.active||!window.RecapMotion?.state().playing))video.pause();video.style.opacity='1';scene.p.dataset.backgroundMode='video';if(scene.p.id==='card')scene.foreground.querySelectorAll('.card-surface,.card-flourish').forEach(e=>e.style.visibility='hidden');finish(true);},{once:true});
  video.addEventListener('error',restore);scene.background.append(video);
 });
}
function prepare(id){const r=records.get(id);if(!r)return Promise.resolve(false);r.load?.();if(webkit&&!r.ready)void r.video.play().catch(()=>{});return r.scene.videoReady;}
function prepareAll(){return Promise.all([...records.keys()].map(prepare));}
function setActive(ids){
 for(const id of ids)prepare(id);
 for(const [id,r]of records){r.active=ids.includes(id);if(!r.active)r.video.pause();}
}
function draw(scene,time,{reduced,playing,seeking}){
 const r=records.get(scene.p.id);if(!r||!r.ready)return;r.active=true;
 const v=r.video,duration=v.duration;if(!Number.isFinite(duration)||duration<=0)return;
 const target=reduced?0:Math.min((Math.max(0,time)/1000)%duration,Math.max(0,duration-1/48));
 const run=playing&&!seeking&&!reduced&&!document.hidden&&time>=0;
 if(!run){v.pause();if(Math.abs(v.currentTime-target)>.006)v.currentTime=target;}
 else{const error=Math.abs(v.currentTime-target);if(Math.min(error,Math.abs(duration-error))>.3&&!v.seeking)v.currentTime=target;if(v.paused)v.play().catch(()=>{});}
}
async function waitForFrame(){
 await Promise.all([...records.values()].filter(r=>r.active&&r.ready).map(r=>new Promise((resolve,reject)=>{
  const v=r.video;if(!v.seeking&&v.readyState>=2){resolve();return;}
  const timer=setTimeout(()=>{cleanup();reject(Error('视频帧尚未完成解码'));},10000);
  const cleanup=()=>{clearTimeout(timer);v.removeEventListener('seeked',done);v.removeEventListener('loadeddata',done);v.removeEventListener('error',fail);};
  const done=()=>{if(!v.seeking&&v.readyState>=2){cleanup();resolve();}};const fail=()=>{cleanup();reject(Error('背景视频无法解码'));};v.addEventListener('seeked',done);v.addEventListener('loadeddata',done);v.addEventListener('error',fail);
 })));
 await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)for(const r of records.values())r.video.pause();});
window.RecapVideo={attach,setActive,prepare,prepareAll,draw,waitForFrame,records};
})();
