/* Export the authored preview layers; never maintain a second poster layout. */
(()=>{
 'use strict';
 async function capture(scene,{width=863,height=1823}={}){
  if(!scene||!window.htmlToImage)throw new Error('Report exporter is unavailable');
  await document.fonts.ready;
  const copy=scene.cloneNode(true);
  const brand=scene.closest('.design')?.querySelector(':scope > .brand');
  if(brand&&!copy.querySelector('.brand'))copy.append(brand.cloneNode(true));
  copy.hidden=false;copy.removeAttribute('hidden');copy.classList.remove('is-entering');
  Object.assign(copy.style,{position:'relative',inset:'auto',left:'0',top:'0',width:`${width}px`,height:`${height}px`,transform:'none',opacity:'1',margin:'0',overflow:'hidden',backgroundColor:'#000'});
  // Capture a settled poster even when the user taps during a text entrance.
  copy.querySelectorAll('.reveal').forEach(node=>{
   node.style.setProperty('opacity','1','important');node.style.setProperty('translate','none','important');node.style.setProperty('animation','none','important');node.style.setProperty('transition','none','important');
  });
  // The report's artwork and copy are exported; navigation stays in the webpage.
  copy.querySelectorAll('.actions,.page-dots').forEach(node=>node.remove());
  const live=scene.querySelector('.scene-video[data-ready="true"]');
  if(live?.readyState>=2){
   const frame=document.createElement('canvas');frame.width=live.videoWidth;frame.height=live.videoHeight;frame.getContext('2d').drawImage(live,0,0);copy.querySelector('.background').src=frame.toDataURL('image/png');
  }
  copy.querySelectorAll('video').forEach(node=>node.remove());
  const host=document.createElement('div');
  host.setAttribute('aria-hidden','true');host.inert=true;
  Object.assign(host.style,{position:'fixed',left:`-${width+100}px`,top:'0',width:`${width}px`,height:`${height}px`,pointerEvents:'none'});
  host.append(copy);document.body.append(host);
  try{
   await Promise.all([...copy.querySelectorAll('img')].map(image=>{image.loading='eager';return image.decode();}));
   const blob=await window.htmlToImage.toBlob(copy,{width,height,canvasWidth:width,canvasHeight:height,pixelRatio:1,backgroundColor:'#000',skipFonts:true});
   if(!blob)throw new Error('Empty report export');
   return blob;
  }finally{host.remove();}
 }
 window.ReportExport={capture};
})();
