/* Once-per-page count-up. The final value reserves width and is read by assistive tech. */
(() => {
  const records=new Map(),played=new WeakSet();
  const format=new Intl.NumberFormat('zh-CN');
  function child(parent,cls,text,hidden=false){const e=document.createElement('span');e.className=cls;e.textContent=text;if(hidden)e.setAttribute('aria-hidden','true');parent.append(e);return e;}
  function mount(parent,target){
    const wrap=child(parent,'counter','');
    child(wrap,'counter-accessible',format.format(target));
    child(wrap,'counter-reserve',format.format(target),true);
    const value=child(wrap,'counter-value','0',true);
    records.set(wrap,{value,target,frame:0,started:false,done:false});return wrap;
  }
  function finishRecord(r){if(r.frame)cancelAnimationFrame(r.frame);r.frame=0;r.value.textContent=format.format(r.target);r.done=true;}
  function start(page){
    if(played.has(page))return;played.add(page);
    const config=window.RECAP_CONFIG.countAnimation||{};
    const duration=Math.max(400,Math.min(3000,Number(config.duration)||1200));
    const delay=Math.max(0,Math.min(500,Number(config.delay??160)||0));
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches||document.body.classList.contains('reduced');
    page.querySelectorAll('.counter').forEach(e=>{
      const r=records.get(e);if(!r||r.done)return;r.started=true;
      if(reduced||r.target===0){finishRecord(r);return;}
      const startTime=performance.now()+delay;let last=-1;
      function tick(now){
        const progress=Math.max(0,Math.min(1,(now-startTime)/duration));
        const value=Math.min(r.target,Math.round(r.target*(1-Math.pow(1-progress,3))));
        if(value!==last){r.value.textContent=format.format(value);last=value;}
        if(progress<1)r.frame=requestAnimationFrame(tick);else finishRecord(r);
      }
      r.frame=requestAnimationFrame(tick);
    });
  }
  function finish(page){page.querySelectorAll('.counter').forEach(e=>{const r=records.get(e);if(r?.started&&!r.done)finishRecord(r);});}
  function finishAll(includeUnstarted=false){records.forEach(r=>{if(!r.done&&(includeUnstarted||r.started))finishRecord(r);});}
  function progress(page,p){
    page.querySelectorAll('.counter').forEach(e=>{const r=records.get(e);if(!r)return;
      r.value.textContent=format.format(Math.round(r.target*(1-Math.pow(1-Math.max(0,Math.min(1,p)),3))));
    });
  }
  window.RecapCounters={mount,start,finish,finishAll,progress};
})();
