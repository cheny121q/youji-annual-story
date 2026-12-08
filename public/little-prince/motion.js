/* One clock drives cameras, effects, typography, counters and scene bridges.
   RecapMotion.seek(ms) is deterministic and shares the live playback renderer. */
(() => {
'use strict';
const C=window.RECAP_MOTION_CONFIG, clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t, smooth=t=>{t=clamp(t);return t*t*(3-2*t);};
const ease=t=>1-Math.pow(1-clamp(t),3), tau=Math.PI*2;
const point=(a,b,c,t)=>[mix(mix(a[0],b[0],t),mix(b[0],c[0],t),t),mix(mix(a[1],b[1],t),mix(b[1],c[1],t),t)];
let api;
function mount({story,pages,layouts,header}){
  const q=new URLSearchParams(location.search),ids=pages.map(p=>p.id);
  const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
  let reduced=motionQuery.matches, mode=q.get('mode')||'interactive', current=Math.max(0,ids.indexOf(q.get('start')));
  if(!['interactive','auto','video'].includes(mode))mode='interactive';
  let raf=0,last=0,clock=0,sceneTime=0,transition=null,loading=false,hidden=document.hidden,playing=window.parent===window;
  let wheel=0,wheelAt=0,lastWheel=0,wheelBlocked=false,gesture=null,suppressClickUntil=0,loadToken=0,seeking=false;
  const seen=new Set();
  const sequence=(q.get('sequence')||'').split(',').map(id=>ids.indexOf(id)).filter(i=>i>=0);
  const playback=sequence.length?sequence:pages.map((_,i)=>i);
  const bridge=document.createElement('div');bridge.id='scene-bridge';bridge.setAttribute('aria-hidden','true');
  const shared=document.createElement('canvas'),card=document.createElement('div'),cardImage=new Image();
  card.className='bridge-card';card.append(cardImage);bridge.append(shared,card);document.body.append(bridge);
  const ctx=shared.getContext('2d'),layers=[];
  window.RecapTransitions?.init(story);
  window.OriginalArtLayers?.init(bridge);
  const makeLayer=(frame,name)=>{const e=document.createElement('div');e.className='scene-layer scene-'+name;frame.append(e);return e;};
  pages.forEach((p,index)=>{
    const frame=p.firstElementChild,bg=frame.querySelector('.backdrop');
    const background=makeLayer(frame,'background');background.append(bg);
    const atmosphere=document.createElement('canvas');atmosphere.className='scene-layer scene-atmosphere';atmosphere.setAttribute('aria-hidden','true');frame.append(atmosphere);
    const foreground=makeLayer(frame,'foreground'),text=makeLayer(frame,'text'),controls=makeLayer(frame,'controls');
    const blocks=[...frame.querySelectorAll('.block')];
    blocks.forEach(b=>{const art=b.querySelector('img');
      if(b.matches('.button,.choice'))controls.append(b);
      else if(art&&!b.classList.contains('cover-title'))foreground.append(b);
      else text.append(b);
    });
    frame.querySelectorAll('.page-nav,.music-credit').forEach(e=>controls.append(e));
    const parts=[...text.children];
    parts.forEach((b,i)=>{b.dataset.motionGroup=b.classList.contains('title')||b.classList.contains('cover-title')?'title':b.querySelector('.counter')?'data':'body';b.dataset.entryOrder=i;});
    const spec=C.scenes[p.id]||C.scenes.cover;
    const entry=C.layeredAssets[p.id],assets=[];
    // Activate a foreground and its clean plate atomically, only once both decoded.
    if(entry?.cleanBackground&&entry.foreground?.length){
      const clean=new Image();clean.src=entry.cleanBackground;
      const group=entry.foreground.map(def=>{const img=new Image();img.src=def.src;img.className='foreground-asset';img.alt='';return {img,def};});
      Promise.all([clean.decode(),...group.map(a=>a.img.decode())]).then(()=>{
        bg.src=clean.src;group.forEach(a=>{const {img,def}=a;Object.assign(img.style,{left:(def.x*100)+'%',top:(def.y*100)+'%',width:(def.w*100)+'%'});a.plateWidth=clean.naturalWidth;a.plateHeight=clean.naturalHeight;foreground.append(img);assets.push(a);});
      }).catch(()=>{console.warn('Layer pair unavailable; retaining original background for',p.id);});
    }
    layers.push({p,frame,bg,atmosphere,paint:atmosphere.getContext('2d'),background,foreground,text,controls,parts,spec,assets,index});
    window.OriginalArtLayers?.attach(layers.at(-1));
    window.RecapVideo?.attach(layers.at(-1));
    p.inert=index!==current;p.setAttribute('aria-hidden',String(index!==current));
  });
  document.body.classList.add('motion-ready');
  document.body.classList.toggle('video-mode',mode==='video');
  const announce=document.createElement('div');announce.className='counter-accessible';announce.setAttribute('aria-live','polite');document.body.append(announce);
  let W=375,H=812,D=1;
  function resize(){
    const rect=layers[0].frame.getBoundingClientRect();W=rect.width;H=rect.height;D=Math.min(devicePixelRatio||1,2);
    [...layers.map(l=>l.atmosphere),shared].forEach(c=>{c.width=Math.round(W*D);c.height=Math.round(H*D);});
    draw();
  }
  function clear(context){context.setTransform(1,0,0,1,0,0);context.clearRect(0,0,context.canvas.width,context.canvas.height);context.setTransform(W*D,0,0,H*D,0,0);}
  function glow(context,x,y,r,a=1){
    context.save();context.translate(x,y);context.scale(1,W/H);
    const g=context.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(255,247,203,${a*.8})`);g.addColorStop(.24,`rgba(255,215,127,${a*.38})`);g.addColorStop(1,'rgba(255,213,119,0)');
    context.fillStyle=g;context.fillRect(-r,-r,r*2,r*2);context.restore();
  }
  function star(context,x,y,r,a){
    glow(context,x,y,r*2.8,a*.5);context.save();context.translate(x,y);context.scale(1,W/H);context.beginPath();
    for(let j=0;j<8;j++){const angle=j*Math.PI/4-Math.PI/2,rad=j%2?r*.22:r;context.lineTo(Math.cos(angle)*rad,Math.sin(angle)*rad);}context.closePath();context.fillStyle=`rgba(255,230,163,${a})`;context.fill();context.restore();
  }
  function path(context,pts,alpha,width=.0018){context.beginPath();pts.forEach((v,i)=>i?context.lineTo(...v):context.moveTo(...v));context.strokeStyle=`rgba(255,225,158,${alpha})`;context.lineWidth=width;context.lineCap='round';context.stroke();}
  function ambient(l,time){
    const c=l.paint,{effect,anchor:a,count}=l.spec;clear(c);if(reduced||l.originalArt||l.backgroundVideo?.ready)return;
    const t=time/1000;
    // Fixed seeds keep seeks and exported video frames reproducible.
    for(let i=0;i<count;i++){
      const seed=(i*0.61803398875+l.index*.137)%1,phase=t*.45+i*2.17;
      let x=.07+((seed*7.13)%1)*.86,y=.09+((seed*3.71)%1)*.79;
      let alpha=.16+.21*(.5+.5*Math.sin(phase));
      if(effect==='pollen'){x=a[0]+Math.sin(i*2.4+t*.17)*(.08+i*.009);y=a[1]-.04-Math.sin(t*.22+i)*.075;alpha*=.9;}
      else if(effect==='comet'){const u=(t*.045+i/count)%1;x=mix(.12,.83,u);y=.53-.22*Math.sin(u*Math.PI);alpha*=Math.sin(u*Math.PI);}
      else if(effect==='path'){const u=(t*.035+i/count)%1;[x,y]=point([.30,.92],[1.04,.45],[.48,.37],u);}
      else if(effect==='orb'){const angle=t*.16+i*tau/count;x=a[0]+Math.cos(angle)*.19;y=a[1]+Math.sin(angle)*.085;}
      else if(effect==='courier'){const angle=-t*.12+i*tau/count;x=a[0]+Math.cos(angle)*.28;y=a[1]+Math.sin(angle)*.14;}
      else if(effect==='palm'){x=a[0]+Math.sin(i*2.7+t*.16)*.12;y=a[1]-.03-((t*.017+i*.053)%.24);}
      else if(effect==='memory'){x=.1+seed*.8;y=.12+((i*.123+t*.003)%.23);}
      else if(effect==='keepsake'){x=.08+(i%2)*.84;y=.14+seed*.66;}
      else{ x+=Math.sin(t*.12+i)*.013;y-=Math.sin(t*.14+i)*.008; }
      if(i%4===0&&effect!=='pollen')star(c,x,y,.006,alpha);else glow(c,x,y,.012,alpha);
    }
    if(['messages','letter'].includes(effect)){
      const u=(t/9+l.index*.17)%1,alpha=Math.pow(Math.sin(u*Math.PI),4)*.32;
      const p=point([.93,.40],[.55,.56],[.20,.68],u),trail=[];
      for(let j=0;j<10;j++)trail.push(point([.93,.40],[.55,.56],[.20,.68],clamp(u-j*.008)));
      path(c,trail,alpha,.002);star(c,...p,.009,alpha*1.4);
    }
    if(effect==='dawn'){
      glow(c,.55,.25,.7,.07+.025*Math.sin(t*.22));
    }
    if(effect==='path'||effect==='comet'){
      const pts=[];for(let j=0;j<35;j++)pts.push(effect==='path'?point([.30,.92],[1.04,.45],[.48,.37],j/34):[mix(.12,.83,j/34),.53-.22*Math.sin(j/34*Math.PI)]);
      path(c,pts,.065,.0025);
    }
  }
  function scene(l,time,alpha=1,textAlpha=1,enterTime=time){
    l.p.style.opacity=alpha;
    const k=C.camera,angle=time/k.period*tau,move=reduced?0:1;
    l.bg.style.transform=`translate(${Math.sin(angle)*k.x*100*l.spec.drift*move}%,${Math.cos(angle*.8)*k.y*100*move}%) scale(${k.scale+(Math.sin(angle*.7)*.5+.5)*k.zoom*move})`;
    window.OriginalArtLayers?.draw(l,time,{reduced});
    window.RecapVideo?.draw(l,time-(l.mediaOffset||0),{reduced,playing:playing&&!hidden,seeking});
    ambient(l,time);
    l.parts.forEach((b,i)=>{
      const group=b.dataset.motionGroup,delay=(group==='title'?0:group==='data'?C.typography.dataDelay:C.typography.bodyDelay)+Math.min(i,5)*C.stagger;
      const progress=reduced?1:ease((enterTime-delay)/C.entry);
      b.style.opacity=progress*textAlpha;b.style.transform=`translateY(${(1-progress)*C.typography.lift}px)`;
      const shine=b.querySelector('.title-shine');
      if(shine){
        // Share the scene clock so replay, pause and video seeking stay in sync.
        const sweep=(Math.max(0,time-900)%6400)/2600;
        const position=`${150-200*clamp(sweep)}% 50%`;
        shine.style.opacity=(!reduced&&time>=900&&sweep<1)?String(.6*Math.sin(Math.PI*clamp(sweep))):'0';
        shine.style.maskPosition=position;
        shine.style.webkitMaskPosition=position;
      }
    });
    const controls=reduced?1:smooth((enterTime-C.typography.controlDelay)/C.typography.controlDuration);
    l.controls.style.opacity=controls*textAlpha;
    const coverButton=l.controls.querySelector('.painted-cta .button-face');
    if(coverButton){
      const breathe=reduced?1:1.01-.025*Math.cos(Math.max(0,time-C.typography.controlDelay)/3200*tau);
      coverButton.style.transform=`scale(${coverButton.parentElement.matches(':active') ? .98 : breathe})`;
    }
    l.foreground.querySelectorAll('.card-flourish').forEach(e=>{e.style.clipPath=`inset(0 ${(1-ease(enterTime/1000))*100}% 0 0)`;});
    l.assets.forEach(({img,def,plateWidth,plateHeight})=>{
      const scale=Math.max(W/plateWidth,H/plateHeight),pw=plateWidth*scale,ph=plateHeight*scale;
      Object.assign(img.style,{left:((W-pw)/2+def.x*pw)+'px',top:((H-ph)/2+def.y*ph)+'px',width:(def.w*pw)+'px'});
      const t=time/1000,kind=def.motion;
      img.style.transform=reduced?'none':kind==='sway'?`rotate(${Math.sin(t*C.foreground.swaySpeed)*C.foreground.swayDegrees}deg)`:kind==='breathe'?`scale(${1+Math.sin(t*C.foreground.breatheSpeed)*C.foreground.breatheScale})`:`translateY(${Math.sin(t*C.foreground.floatSpeed)*C.foreground.floatPixels}px)`;
    });
    const progress=reduced||(!seeking&&mode==='interactive'&&seen.has(l.index))?1:clamp((enterTime-C.typography.counterDelay)/C.counter);
    window.RecapCounters.progress(l.p,progress);
  }
  function bridgeSpec(from,to){
    const reverse=from>to;let def=C.bridges.find(b=>b.from===ids[Math.min(from,to)]&&b.to===ids[Math.max(from,to)]);
    if(!def)def={kind:'meteor',start:[.7,.65],end:[.4,.4],bend:[.9,.2],label:'星光接续'};
    return {def,reverse};
  }
  const pilotMode=q.get('layers')==='pilot';
  function durationFor(a,b){return pilotMode?C.transition:(window.RecapTransitions?.config(ids[a],ids[b])?.duration*1000||C.transition);}
  function mediaLeadFor(a,b,duration){return !pilotMode&&ids[a]==='ending'&&ids[b]==='card'?Math.min(duration*C.cardHandoff.span,C.cardHandoff.maxLead):0;}
  function readingFor(i){return pilotMode?C.hold:(window.RECAP_READING_SECONDS?.[ids[i]]*1000||C.hold);}
  function drawBridge(from,to,p){
    clear(ctx);card.style.opacity=0;if(reduced){window.RecapTransitions?.hide();return;}
    if(window.RecapTransitions?.draw(ids[from],ids[to],p,{playing:playing&&!hidden,seeking,reduced}))return;
    if(window.OriginalArtLayers?.bridge(layers[from],layers[to],p,transition.elapsed,transition.outTime,ctx))return;
    const {def:b,reverse}=bridgeSpec(from,to),u=reverse?1-p:p;
    const flight=smooth(clamp((u-.10)/.78)),pos=point(b.start,b.bend,b.end,flight);
    const alpha=smooth(p/.15)*smooth((1-p)/.2);
    const trail=[];for(let i=0;i<24;i++)trail.push(point(b.start,b.bend,b.end,clamp(flight-(reverse?-1:1)*i*.009)));
    path(ctx,trail,.30*alpha,.004);path(ctx,trail,.13*alpha,.012);
    for(let i=0;i<7;i++){const f=clamp(flight+(i-3)*.018);const v=point(b.start,b.bend,b.end,f);glow(ctx,v[0]+Math.sin(i*5)*.025,v[1]+Math.cos(i*4)*.015,.02,alpha*.45);}
    if(b.kind==='orb'){
      const radius=.018+.13*smooth(u);glow(ctx,...pos,radius,alpha*.45);
      ctx.save();ctx.translate(...pos);ctx.scale(1,W/H);ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.strokeStyle=`rgba(255,242,201,${alpha*.45})`;ctx.lineWidth=.003;ctx.stroke();ctx.restore();
    }else if(b.kind==='bloom'){
      for(let i=0;i<7;i++){const a=i*tau/7,r=.10*Math.sin(u*Math.PI);glow(ctx,pos[0]+Math.cos(a)*r,pos[1]+Math.sin(a)*r*W/H,.07,alpha*.32);}
    }else if(b.kind==='letter'||b.kind==='envelope'){
      const scale=b.kind==='envelope'?.02+.27*Math.pow(Math.sin(u*Math.PI),5):.05;
      glow(ctx,...pos,scale*2,alpha*.45);ctx.save();ctx.translate(...pos);ctx.scale(scale,scale*W/H);ctx.rotate(-.22+u*.4);ctx.beginPath();ctx.rect(-1,-.65,2,1.3);ctx.moveTo(-1,-.65);ctx.lineTo(0,.05);ctx.lineTo(1,-.65);ctx.strokeStyle=`rgba(255,232,172,${alpha*.7})`;ctx.lineWidth=.04;ctx.stroke();ctx.restore();
    }else if(b.kind==='dawn'){
      glow(ctx,.5,.35,.95,Math.sin(p*Math.PI)*.28);
    }else if(b.kind==='card'){
      // Shrink the outgoing painting into the exact artwork aperture of card-surface.
      if(cardImage.dataset.from!==String(from)){cardImage.src=layers[reverse?to:from].bg.src;cardImage.dataset.from=String(from);}
      const k=smooth(clamp(u/.78)),w=mix(1,.80,k),h=mix(1,.277,k),top=mix(0,.16,k);
      card.style.inset=`${top*100}% ${(1-w)*50}% auto`;card.style.height=(h*100)+'%';card.style.borderRadius=mix(0,22,k)+'px';card.style.border=`${mix(0,8,k)}px solid #f7e5b7`;
      card.style.opacity=alpha*smooth((1-u)/.23);glow(ctx,.5,.28,.5,alpha*.1);
    }else star(ctx,...pos,b.kind==='star'?.023:.014,alpha*.8);
  }
  let activeKey="";
  function activate(a,b=null){
    const key=`${a}:${b}`;if(key===activeKey)return;activeKey=key;
    const visible=[a,b].filter(i=>i!==null);
    const artwork=Promise.all(visible.map(i=>window.RecapArtwork?.prepare(i)));
    window.RecapVideo?.setActive(visible.map(i=>ids[i]));
    // The current cover gets the network first. Prepare just the next page and
    // forward transition after the current artwork has reached the compositor.
    if(b===null)artwork.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
      if(activeKey!==key)return;
      const next=a+1;if(!layers[next])return;
      void window.RecapArtwork?.prepare(next).catch(()=>{});
      void window.RecapVideo?.prepare(ids[next]);
      void window.RecapTransitions?.prepare(ids[a],ids[next]);
    },500)))).catch(()=>{});
    const set=new Set([a,b].filter(i=>i!==null));
    layers.forEach((l,i)=>{
      const active=i===a,trans=b!==null&&set.has(i),near=Math.abs(i-a)===1;
      l.p.classList.toggle('scene-active',active&&!trans);l.p.classList.toggle('scene-transition',trans);l.p.classList.toggle('scene-neighbor',near&&!trans);
      l.p.style.zIndex=trans?(i===b?2:1):active?1:0;
      l.p.inert=!active||b!==null;l.p.setAttribute('aria-hidden',String(!active||b!==null));
      if(!set.has(i)){l.p.style.opacity=0;l.bg.style.willChange='auto';}
    });
    // Distant scenes retain their deferred URLs, including decorative artwork.
  }
  function updateHeader(index){header.classList.toggle('on-light',layouts.find(l=>l.id===ids[index])?.light===true);}
  function draw(){
    if(!layers.length)return;
    if(transition){
      const {from,to,elapsed,outTime}=transition,p=clamp(elapsed/(reduced?160:(transition.duration||C.transition)));
      activate(from,to);
      const v=C.stages,cross=smooth((p-v.backgroundStart)/v.backgroundSpan),outText=1-smooth(p/v.textOut),inText=smooth((p-v.textInStart)/v.textInSpan);
      scene(layers[from],outTime+elapsed,1,outText,outTime);
      scene(layers[to],Math.max(0,elapsed-(transition.duration||C.transition)*C.stages.entryStart),cross,inText,Math.max(0,elapsed-(transition.duration||C.transition)*C.stages.entryStart));
      // Outgoing plate stays opaque under incoming plate: no dark flash in the crossfade.
      layers[from].foreground.style.opacity=1-smooth((p-.28)/.45);
      layers[to].foreground.style.opacity=cross;
      drawBridge(from,to,p);updateHeader(p>.5?to:from);
      header.style.opacity=1-.3*Math.sin(p*Math.PI);
    }else{
      window.OriginalArtLayers?.reset();window.RecapTransitions?.hide();activate(current);const l=layers[current];l.foreground.style.opacity=1;scene(l,sceneTime);clear(ctx);card.style.opacity=0;updateHeader(current);header.style.opacity=1;
    }
  }
  function commit(){
    if(!transition)return;seen.add(transition.from);current=transition.to;sceneTime=Math.max(450,transition.elapsed-(transition.duration||C.transition)*C.stages.entryStart);transition=null;
    announce.textContent=`第 ${current+1} 页，共 ${pages.length} 页`;
    window.dispatchEvent(new CustomEvent('recap:scenechange',{detail:{index:current,id:ids[current]}}));
  }
  async function go(target){
    if(typeof target==='string')target=ids.indexOf(target);
    if(!Number.isInteger(target)||target<0||target>=pages.length||target===current||transition||loading||document.querySelector('dialog[open]'))return false;
    loading=true;const token=++loadToken;
    try{await window.RecapArtwork?.prepare(target);const img=layers[target].bg;img.loading='eager';await img.decode();await layers[target].originalReady;await window.RecapVideo?.prepare(ids[target]);await layers[target].videoReady;await window.RecapTransitions?.prepare(ids[current],ids[target]);}
    catch(e){loading=false;const status=document.querySelector('#status');status.textContent='画面加载失败，请再次翻页';status.classList.add('show');setTimeout(()=>status.classList.remove('show'),3000);return false;}
    if(token!==loadToken)return false;
    loading=false;seeking=false;const duration=durationFor(current,target);layers[target].mediaOffset=duration*(1-C.stages.entryStart)-mediaLeadFor(current,target,duration);transition={from:current,to:target,elapsed:0,outTime:sceneTime,duration};draw();schedule();return true;
  }
  function timeline(ms){
    const total=playback.reduce((sum,index,j)=>sum+readingFor(index)+(j<playback.length-1?durationFor(index,playback[j+1]):0),0);
    let rest=clamp(ms,0,total);transition=null;
    for(let slot=0;slot<playback.length;slot++){
      const index=playback[slot],offset=slot?durationFor(playback[slot-1],index)*(1-C.stages.entryStart):0;
      layers[index].mediaOffset=offset-(slot?mediaLeadFor(playback[slot-1],index,durationFor(playback[slot-1],index)):0);
      const hold=readingFor(index);
      if(rest<=hold||slot===playback.length-1){current=index;sceneTime=Math.min(rest,hold)+offset;return total;}
      rest-=hold;const to=playback[slot+1],duration=durationFor(index,to);
      if(rest<duration){current=index;sceneTime=hold+offset;layers[to].mediaOffset=duration*(1-C.stages.entryStart)-mediaLeadFor(index,to,duration);transition={from:index,to,elapsed:rest,outTime:sceneTime,duration};return total;}
      rest-=duration;
    }
    return total;
  }
  function tick(now){
    raf=0;if(!playing||hidden)return;const delta=last?Math.min(now-last,80):0;last=now;
    if(mode==='auto'||mode==='video'){
      clock+=delta;const total=timeline(clock);draw();if(clock>=total){playing=false;window.dispatchEvent(new Event('recap:ended'));return;}
    }else{if(transition){transition.elapsed+=delta;if(transition.elapsed>=(reduced?160:(transition.duration||C.transition)))commit();}else sceneTime+=delta;draw();}
    if(!reduced||transition||mode!=='interactive'||sceneTime<1800)schedule();
  }
  function schedule(){if(!raf&&playing&&!hidden)raf=requestAnimationFrame(tick);}
  function pause(){playing=false;last=0;cancelAnimationFrame(raf);raf=0;draw();}
  function play(){playing=true;last=0;schedule();}
  function setMode(next){
    if(!['interactive','auto','video'].includes(next))throw Error('Unknown playback mode');
    mode=next;seeking=false;document.body.classList.toggle('video-mode',next==='video');clock=0;sceneTime=0;transition=null;loadToken++;loading=false;
    if(next!=='interactive')timeline(0);draw();play();
  }
  function seek(ms){pause();seeking=true;loadToken++;loading=false;clock=Math.max(0,Number(ms)||0);timeline(clock);draw();}
  const interactive=()=>mode==='interactive'&&!hidden&&!document.querySelector('dialog[open]');
  story.addEventListener('pointerdown',e=>{
    if(!interactive()||transition||loading||!e.isPrimary||e.button!==0)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),axis:null};
  });
  story.addEventListener('pointermove',e=>{
    if(!gesture||e.pointerId!==gesture.id)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(!gesture.axis&&Math.max(Math.abs(dx),Math.abs(dy))>12){gesture.axis=Math.abs(dy)>Math.abs(dx)*1.15?'y':'x';if(gesture.axis==='y')story.setPointerCapture(e.pointerId);}
  });
  story.addEventListener('pointerup',e=>{
    if(!gesture||e.pointerId!==gesture.id)return;const g=gesture;gesture=null;
    const dy=e.clientY-g.y,dx=e.clientX-g.x,dt=Math.max(1,performance.now()-g.time),k=C.gesture;
    if(Math.abs(dy)>Math.abs(dx)*1.15&&(Math.abs(dy)>=k.distance||(Math.abs(dy)>k.flickDistance&&Math.abs(dy)/dt>k.velocity))){
      suppressClickUntil=performance.now()+450;go(current+(dy<0?1:-1));
    }
  });
  story.addEventListener('pointercancel',()=>{gesture=null;});
  story.addEventListener('lostpointercapture',e=>{if(e.target===story)gesture=null;});
  story.addEventListener('click',e=>{if(performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
  story.addEventListener('wheel',e=>{
    if(!interactive()||e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();
    const now=performance.now(),quiet=now-lastWheel>C.gesture.wheelQuiet;lastWheel=now;
    if(quiet)wheelBlocked=false;
    if(transition||loading||wheelBlocked){wheel=0;wheelAt=now;return;}
    if(now-wheelAt>220||quiet)wheel=0;
    if(wheel&&Math.sign(wheel)!==Math.sign(e.deltaY))wheel=0;
    wheel+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?H:1);wheelAt=now;
    if(Math.abs(wheel)>=C.gesture.wheel){const direction=Math.sign(wheel);wheel=0;wheelBlocked=true;go(current+direction);}
  },{passive:false});
  document.addEventListener('keydown',e=>{
    if(!interactive()||e.target.closest('input,textarea,select,[contenteditable=true]'))return;
    if(['ArrowDown','PageDown','ArrowUp','PageUp','Home','End'].includes(e.key)){
      e.preventDefault();go(e.key==='Home'?0:e.key==='End'?pages.length-1:current+(['ArrowDown','PageDown'].includes(e.key)?1:-1));
    }
  });
  document.addEventListener('visibilitychange',()=>{hidden=document.hidden;last=0;if(hidden){cancelAnimationFrame(raf);raf=0;}else schedule();});
  motionQuery.addEventListener('change',e=>{reduced=e.matches;draw();last=0;schedule();});
  new ResizeObserver(resize).observe(layers[0].frame);
  const state=()=>({current,id:ids[current],mode,playing,loading,reduced,clock,sceneTime,transition:transition?{from:transition.from,to:transition.to,progress:clamp(transition.elapsed/(reduced?160:(transition.duration||C.transition)))}:null,rendered:transition?[ids[transition.from],ids[transition.to]]:[ids[current]],duration:playback.reduce((sum,index,j)=>sum+readingFor(index)+(j<playback.length-1?durationFor(index,playback[j+1]):0),0)});
  Object.assign(api,{go,play,pause,seek,setMode,state,config:C,
    async prepare(){await window.RecapArtwork?.prepareAll();await document.fonts.ready;await Promise.all(layers.map(l=>l.originalReady));await window.RecapVideo?.prepareAll();await Promise.all(layers.map(l=>l.videoReady));await window.RecapTransitions?.prepareAll();await Promise.all([...document.images].filter(i=>i.getAttribute('src')).map(i=>{i.loading='eager';return i.decode();}));},
    async renderFrame(ms){await api.prepare();seek(ms);await window.RecapVideo?.waitForFrame();await window.RecapTransitions?.waitForFrame();return state();}
  });
  resize();if(mode!=='interactive')timeline(0);draw();schedule();
}
api=window.RecapMotion={mount};
})();
