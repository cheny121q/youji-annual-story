(()=>{
 'use strict';
 const W=863,H=1823,design=document.querySelector('#design'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const titles=[
  ['01',60,334,760,434,'2026年度 听歌报告'],['02',40,303,595,160,'总计听歌'],['03',42,244,612,160,'年度最爱专辑'],['04',61,280,594,140,'你的年度歌手'],['05',60,415,739,226,'你的年度歌单 TOP 10'],['06',156,270,550,136,'单曲循环'],['07',15,156,832,123,'四季的专属BGM'],['08',42,226,776,122,'你的年度音乐人格']
 ];
 const songs=[['Cruel Summer','Taylor Swift',51],['Anti-Hero','Taylor Swift',35],['Birds of a Feather','Billie Eilish',33],['Flowers','Miley Cyrus',31],['Just the Way You Are','Bruno Mars',31],['Espresso','Sabrina Carpenter',31],['Shake It Off','Taylor Swift',30],['Bad Guy','Billie Eilish',29],['7 Rings','Ariana Grande',24],['Blank Space','Taylor Swift',24]];
 const art=(id,x,y,w,h,alt)=>`<img class="title-art reveal" src="assets/title-${id}.png" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px" alt="${alt}" draggable="false">`;
 const action=(text,kind='next',arrow=false)=>`<button class="action" type="button" data-action="${kind}">${text}${arrow?'<svg class="arrow" viewBox="0 0 600 300" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><path d="M0 132H450V168H0zM435 10H471C478 102 526 130 590 132V168C526 170 478 198 471 290H435C440 224 463 177 513 150C463 123 440 76 435 10Z" fill="currentColor"/></svg>':''}</button>`;
 const next=()=>`<div class="actions reveal">${action('下一页','next',true)}</div>`;
 const content=[
  `<p class="cover-caption reveal">这一年的声音，都在这里</p><div class="actions reveal">${action('开启报告','next',true)}</div>`,
  `<p class="copy intro reveal">这一年，你与音乐相伴</p><div class="copy listen-stat reveal"><p><strong class="number yellow">162</strong><span class="unit">小时</span></p><p><strong class="number yellow">39</strong><span class="unit">分钟</span></p></div><p class="caption reveal">第一首歌开启了你的年度音乐旅程</p>${next()}`,
  `<div class="copy album-stat reveal"><strong class="number yellow year">1989</strong><p><strong class="number yellow plays">148</strong> 次</p></div><p class="caption reveal">总有一张专辑，陪你走过很多时刻</p>${next()}`,
  `<div class="copy artist-stats"><div class="reveal"><p>今年相遇于</p><strong>2026/01/31</strong></div><div class="reveal"><p>全年累计播放</p><strong class="plays">1217<span class="unit">次</span></strong></div><div class="reveal"><p>最爱的歌</p><strong>Cruel Summer</strong></div></div>${next()}`,
  `<p class="copy playlist-sub reveal">这些歌，承包了你的2026</p><ol class="playlist">${songs.map(([name,artist,count],i)=>`<li class="song reveal"><span class="rank">${String(i+1).padStart(2,'0')}</span><span class="song-info"><span class="song-name">${name}</span><span class="song-artist">${artist}</span></span><span class="song-count">${count}<small>次</small></span></li>`).join('')}</ol><div class="actions pair reveal">${action('保存年度歌单','playlist')}${action('下一页','next',true)}</div>`,
  `<div class="copy loop-date reveal"><p>循环日期 <strong>2026.07.14</strong></p></div>${art('06-album',207,705,328,171,'Cruel Summer')}<div class="copy loop-stat reveal"><p>你在这段时间循环了</p><p><strong class="number">14</strong><span class="unit">次</span></p></div>${next()}`,
  `<p class="season-label spring reveal">春<strong>Cruel Summer</strong></p><p class="season-label summer reveal">夏<strong>Espresso</strong></p><p class="season-label autumn reveal">秋<strong>Birds of a Feather</strong></p><p class="season-label winter reveal">冬<strong>Flowers</strong></p>${next()}`,
  `${art('08-personality',207,501,443,297,'节奏 收藏家')}<div class="summary-stats"><p class="reveal"><span class="label">听歌时长</span><strong>162<small>小时</small>39<small>分钟</small></strong></p><p class="reveal"><span class="label">年度歌手</span><strong>Taylor Swift</strong></p><p class="reveal"><span class="label">年度歌曲</span><strong>Cruel Summer</strong></p></div><p class="copy summary-footer reveal">2026 每一刻都有自己的旋律</p><div class="actions pair reveal">${action('保存报告','save')}${action('分享报告','share')}</div>`
 ];
 const pages=content.map((body,i)=>{
  const section=document.createElement('section');section.className='scene is-entering';section.dataset.scene=String(i+1);section.hidden=true;section.setAttribute('aria-label',titles[i][5]);
  section.innerHTML=`<img class="background" src="assets/background-${String(i+1).padStart(2,'0')}.webp" alt="" draggable="false" ${i?'loading="lazy"':''}>${art(...titles[i])}${body}<div class="page-dots" aria-hidden="true">${titles.map((_,j)=>`<span class="${i===j?'current':''}"></span>`).join('')}</div>`;
  design.append(section);return section;
 });
 // One shared brand layer stays above scenes and model transitions.
 design.insertAdjacentHTML('beforeend','<img class="brand" src="assets/ttplayer-logo.png" alt="千千静听" draggable="false">');
 let index=-1,busy=false,active=true,animations=[],toastTimer=0;
 function fit(){design.style.setProperty('--scale',Math.min(innerWidth/W,innerHeight/H));}fit();addEventListener('resize',fit);
 function clear(){animations.forEach(a=>a.cancel());animations=[];}
 function enter(page){
  clear();
  if(reduced.matches||!active){page.classList.remove('is-entering');return;}
  page.querySelectorAll('.reveal').forEach((el,i)=>{
   const isButton=el.classList.contains('actions');const y=parseFloat(getComputedStyle(el).top)||el.offsetTop;
   const delay=isButton?520:100+Math.min(360,Math.max(0,y-160)*.25)+Math.min(i,9)*12;
   animations.push(el.animate([{opacity:0},{opacity:1}],{duration:580,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'both'}));
  });
  // Every reveal already owns its 0→1 animation before staging is lifted.
  page.classList.remove('is-entering');
 }
 async function show(target){
  if(busy||target<0||target>=pages.length||target===index)return;
  busy=true;const outgoing=pages[index],incoming=pages[target];
  // Hide text before exposing the destination scene, including media waits.
  incoming.classList.add('is-entering');
  // Await only required artwork; static scenes do not wait for a video clock.
  const bg=incoming.querySelector('.background');bg.loading='eager';if(!bg.complete){try{await Promise.race([bg.decode(),new Promise(resolve=>setTimeout(resolve,4000))]);}catch{}}
  clear();let bridged=false,exits=[];
  const media=window.QianqianVideo;
  if(outgoing&&media?.hasTransition(index,target)){
   const roots=[...outgoing.querySelectorAll('.reveal')];
   exits=roots.map(el=>el.animate([{opacity:1},{opacity:0}],{duration:220,fill:'forwards'}));
   await Promise.allSettled(exits.map(a=>a.finished));
   try{bridged=await media.transition(index,target);}catch{bridged=false;}
  }
  incoming.hidden=false;
  if(outgoing&&!bridged&&!reduced.matches){
   const direction=target>index?1:-1;
   const exit=outgoing.animate([{opacity:1,translate:'0 0'},{opacity:0,translate:`0 ${-direction*35}px`}],{duration:250,easing:'ease-out',fill:'forwards'});
   const intro=incoming.animate([{opacity:0,translate:`0 ${direction*35}px`},{opacity:1,translate:'0 0'}],{duration:380,easing:'cubic-bezier(.22,1,.36,1)'});
   await Promise.allSettled([exit.finished,intro.finished]);exit.cancel();intro.cancel();
  }
  if(outgoing)outgoing.hidden=true;
  exits.forEach(a=>a.cancel());index=target;
  // Text and navigation must not wait for a media play promise on a stalled link.
  busy=false;enter(incoming);
  if(media){void media.activate(target,true);if(bridged)void media.releaseTransition();}
  document.querySelector('#status').textContent=`第 ${index+1} 页，共 8 页：${titles[index][5]}`;
  const nextBg=pages[index+1]?.querySelector('.background');if(nextBg)nextBg.loading='eager';
 }
 function toast(message){const el=document.querySelector('#toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2600);}
 function download(blob,name){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);}
 async function posterBlob(){
  return window.ReportExport.capture(pages[7],{width:W,height:H});
 }
 document.addEventListener('click',async event=>{
  const button=event.target.closest('[data-action]');if(!button)return;
  const action=button.dataset.action;if(action==='next'){show(index+1);return;}
  if(action==='playlist'){download(new Blob(['2026 千千静听 · 年度歌单\n\n'+songs.map(([n,a,c],i)=>`${String(i+1).padStart(2,'0')}  ${n} — ${a}  ${c}次`).join('\n')],{type:'text/plain;charset=utf-8'}),'2026年度歌单.txt');toast('年度歌单已保存');return;}
  button.disabled=true;
  try{const blob=await posterBlob();if(!blob)throw Error('export');const file=new File([blob],'2026年度听歌报告.png',{type:'image/png'});
   if(action==='share'&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file],title:'2026年度听歌报告'});}catch(error){if(error.name!=='AbortError')throw error;}}
   else{download(blob,file.name);toast(action==='share'?'报告已保存，可发送图片分享':'年度报告已保存');}
  }catch{toast('暂时无法导出，请稍后再试');}finally{button.disabled=false;}
 });
 document.addEventListener('keydown',event=>{if(['ArrowDown','ArrowRight','PageDown',' '].includes(event.key)){event.preventDefault();show(index+1);}if(['ArrowUp','ArrowLeft','PageUp'].includes(event.key)){event.preventDefault();show(index-1);}if(event.key==='Home')show(0);});
 let touch=null,lastWheel=0,lastNavigation=-1000,wheelSum=0;
 document.addEventListener('touchstart',e=>{if(e.touches.length===1)touch={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
 document.addEventListener('touchend',e=>{if(!touch)return;const dx=e.changedTouches[0].clientX-touch.x,dy=e.changedTouches[0].clientY-touch.y;if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx)*1.2)show(index+(dy<0?1:-1));touch=null;},{passive:true});
 document.addEventListener('touchcancel',()=>touch=null,{passive:true});
 document.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();const now=performance.now();if(now-lastWheel>180)wheelSum=0;wheelSum+=e.deltaY;if(Math.abs(wheelSum)>45&&now-lastNavigation>700&&!busy){show(index+(wheelSum>0?1:-1));wheelSum=0;lastNavigation=now;}lastWheel=now;},{passive:false});
 const setActive=value=>{active=value;design.classList.toggle('motion-paused',!value);animations.forEach(a=>value?a.play():a.pause());window.QianqianVideo?.setActive(value);};
 window.RecapMotion={pause:()=>setActive(false),play:()=>setActive(true)};window.QianqianReport={show,index:()=>index,setActive};
 document.addEventListener('visibilitychange',()=>setActive(!document.hidden));reduced.addEventListener('change',()=>enter(pages[index]));show(0);
})();
