/* Native first/last-frame A30 transition clips; typography stays above the picture.
   Each reverse clip is pre-rendered, rather than attempting negative playbackRate. */
(() => {
'use strict';let host,active=null;const cache=new Map();
const webkit=/AppleWebKit/.test(navigator.userAgent)&&!/Chrome\/|Chromium\/|Edg\/|OPR\/|Android/.test(navigator.userAgent);
function config(a,b){const map=window.RECAP_TRANSITION_ASSETS||{};if(map[a+':'+b])return {...map[a+':'+b],key:a+':'+b};const r=map[b+':'+a];return r&&r.reverse_src?{...r,src:r.reverse_src,key:a+':'+b}:null;}
function init(story){host=document.createElement('div');host.id='native-video-transition';host.setAttribute('aria-hidden','true');story.prepend(host);}
async function prepare(a,b){
 if(new URLSearchParams(location.search).get('layers')==='pilot')return false;
 const entry=config(a,b);if(!entry)return false;
 if(cache.has(entry.key))return cache.get(entry.key).promise;
 const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';v.controls=false;
 const r={entry,video:v,ready:false};cache.set(entry.key,r);v.hidden=true;host.append(v);
 r.promise=new Promise(resolve=>{const timer=setTimeout(()=>resolve(false),30000);v.addEventListener('loadeddata',()=>{r.ready=true;if(webkit&&active!==r)v.pause();clearTimeout(timer);resolve(true);},{once:true});v.addEventListener('error',()=>{clearTimeout(timer);resolve(false);},{once:true});v.src=entry.src;v.load();if(webkit)void v.play().catch(()=>{});});return r.promise;
}
function hide(){document.body.classList.remove('native-transition','native-card-handoff');if(active){active.video.pause();active.video.hidden=true;active=null;}}
function draw(a,b,p,{playing,seeking,reduced}){
 if(reduced){hide();return false;}const entry=config(a,b),r=entry&&cache.get(entry.key);
 if(!r?.ready){hide();return false;}
 if(active!==r){hide();active=r;r.video.hidden=false;}
 document.body.classList.add('native-transition');const v=r.video,d=Number.isFinite(v.duration)?v.duration:r.entry.duration;
 const handoff=window.RECAP_MOTION_CONFIG.cardHandoff,span=Math.min(handoff.span,handoff.maxLead/(r.entry.duration*1000));
 const blend=Math.max(0,Math.min(1,(p-(1-span))/span));
 document.body.classList.toggle('native-card-handoff',a==='ending'&&b==='card'&&blend>0);
 document.body.style.setProperty('--card-handoff',String(blend*blend*(3-2*blend)));
 const t=Math.max(0,Math.min(d-1/48,p*d));
 if(!playing||seeking){v.pause();if(Math.abs(v.currentTime-t)>.006)v.currentTime=t;}
 else{if(Math.abs(v.currentTime-t)>.11&&!v.seeking)v.currentTime=t;if(v.paused)v.play().catch(()=>{});}
 return true;
}
async function waitForFrame(){if(!active?.ready)return;const v=active.video;if(v.seeking||v.readyState<2)await new Promise((resolve,reject)=>{const timer=setTimeout(()=>{clean();reject(Error('转场视频帧未完成解码'));},10000);function clean(){clearTimeout(timer);v.removeEventListener('seeked',done);v.removeEventListener('loadeddata',done);}function done(){if(!v.seeking&&v.readyState>=2){clean();resolve();}}v.addEventListener('seeked',done);v.addEventListener('loadeddata',done);});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
async function prepareAll(){return Promise.all(Object.keys(window.RECAP_TRANSITION_ASSETS||{}).flatMap(key=>{const [a,b]=key.split(':');return[prepare(a,b),prepare(b,a)];}));}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)active.video.pause();});
window.RecapTransitions={init,prepare,prepareAll,draw,hide,waitForFrame,config};
})();
