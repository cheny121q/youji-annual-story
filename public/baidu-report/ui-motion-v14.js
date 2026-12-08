/* 与会员报告统一：580ms文字入场、2000ms余弦数字、3.2s按钮、1.8s翻页提示。 */
window.ReportUI=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let active=null,animations=[],raf=0,counters=[];
 function finish(){
  cancelAnimationFrame(raf);raf=0;animations.forEach(a=>a.cancel());animations=[];
  counters.forEach(c=>c.render.textContent=c.final);counters=[];
  active?.classList.remove('ui-active');
 }
 function prepareCounter(el){
  if(!/^\d[\d,]*$/.test(el.dataset.final||el.textContent.trim()))return null;
  if(!el.dataset.final){
   el.dataset.final=el.textContent.trim();el.setAttribute('aria-label',el.dataset.final);el.classList.add('ui-counter');
   const reserve=document.createElement('span');reserve.className='counter-reserve';reserve.textContent=el.dataset.final;reserve.setAttribute('aria-hidden','true');
   const render=document.createElement('span');render.className='counter-value';render.textContent=el.dataset.final;render.setAttribute('aria-hidden','true');el.replaceChildren(reserve,render);
  }
  return {el,render:el.querySelector('.counter-value'),final:el.dataset.final,value:Number(el.dataset.final.replaceAll(',',''))};
 }
 function enter(page){
  finish();active=page;if(!page)return;
  // These are authored visual groups. Nested text and its symbols enter together.
  const roots=[...page.querySelectorAll('.copy > *, .cover-copy > *, .nickname, .keyword-title, .keyword, .keyword-end, .share-copy > *, .share-actions')];
  const list=[...page.querySelectorAll('.number')].map(prepareCounter).filter(Boolean);
  if(reduced.matches||document.hidden){list.forEach(c=>c.render.textContent=c.final);return;}
  active.classList.add('ui-active');
  const clock=document.timeline.currentTime,started=performance.now();
  const bounds=page.querySelector('.design').getBoundingClientRect();const scale=bounds.width/414;
  const delays=new Map();
  roots.forEach(el=>{
   const y=(el.getBoundingClientRect().top-bounds.top)/scale;
   const delay=100+Math.min(450,Math.max(0,y-150)*.55);delays.set(el,delay);
   const a=el.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:580,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'backwards'});
   a.id='report-group-entry';a.startTime=clock;animations.push(a);
  });
  counters=list.map(c=>{const root=roots.find(el=>el.contains(c.el));c.delay=(delays.get(root)||100)+80;c.render.textContent='0';return c;});
  function count(now){let pending=false;counters.forEach(c=>{const t=Math.max(0,Math.min(1,(now-started-c.delay)/2000));if(t<1)pending=true;const n=Math.round(c.value*(1-Math.cos(Math.PI*t))/2);c.render.textContent=t===1?c.final:(c.final.includes(',')?n.toLocaleString('zh-CN'):String(n));});if(pending)raf=requestAnimationFrame(count);}
  if(counters.length)raf=requestAnimationFrame(count);
  if(page.id==='page-8'){
   const media=window.VideoStory?.sceneClock(8);const duration=Number.isFinite(media?.duration)?media.duration*1000:5167;
   page.querySelectorAll('.k1,.k2').forEach(el=>{
    el.style.transform='';el.style.scale='1';const base=getComputedStyle(el).transform;
    const breath=el.animate([{transform:base+' scale(1)'},{transform:base+' scale(1.06)',offset:.5},{transform:base+' scale(1)'}],{duration,iterations:Infinity,easing:'ease-in-out'});
    if(media)breath.currentTime=media.time*1000;animations.push(breath);
   });
  }
  const hint=page.querySelector('.chevrons');
  if(hint)animations.push(hint.animate([{translate:'0 3px',opacity:.35,offset:0},{translate:'0 -3px',opacity:1,offset:.45},{translate:'0 -6px',opacity:0,offset:.8},{translate:'0 3px',opacity:0,offset:1}],{duration:1800,delay:500,iterations:Infinity,easing:'ease-in-out'}));
 }
 reduced.addEventListener('change',()=>enter(active));
 document.addEventListener('visibilitychange',()=>{if(document.hidden)finish();else enter(active);});
 async function exit(page){
  finish();const els=[...page.querySelectorAll('.copy,.cover-copy,.cover-enter,.keyword-title,.keyword,.keyword-end,.share-copy,.share-actions,.nickname,.page-nav')];
  if(reduced.matches)return;
  const exits=els.map(el=>el.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out',fill:'forwards'}));animations.push(...exits);
  await Promise.allSettled(exits.map(a=>a.finished));
 }
 return {enter,finish,exit};
})();
