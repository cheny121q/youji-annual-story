const pages=makePages(REPORT),story=document.querySelector('#story');
// 插入的文案来自同目录content.js，由本地作者维护，不接受外部输入。
story.innerHTML=pages.map((p,i)=>`<section class="story-page" id="page-${i+1}" aria-label="第${i+1}屏：${p.name}" ${i?'hidden':''}><div class="h5-stage"><div class="design" style="--accent:${p.color}"><img class="artwork" src="assets/${p.id}.webp" alt="" ${i>1?'loading="lazy"':''}><header class="report-header"><img class="baidu-logo" src="assets/baidu-horizontal-dark.svg" alt="百度"></header>${p.html}${i&&i<pages.length-2?'<div class="page-nav"><button class="next-page" data-next><span class="chevrons" aria-hidden="true">»</span>上滑继续</button></div>':''}</div></div></section>`).join('');
const sections=[...document.querySelectorAll('.story-page')];let current=0,lastWheel=0,start=null,transitionBusy=false,initialized=false;
const ro=new ResizeObserver(entries=>entries.forEach(({target,contentRect})=>{if(contentRect.width)target.style.setProperty('--scale',contentRect.width/414)}));document.querySelectorAll('.h5-stage').forEach(el=>ro.observe(el));
async function show(n,hash=true){
 const next=Math.max(0,Math.min(pages.length-1,n));if(transitionBusy)return;const pageChanged=!initialized||next!==current;
 if(initialized&&next!==current&&window.VideoStory){transitionBusy=true;story.setAttribute('aria-busy','true');try{await window.ReportUI?.exit(sections[current]);await VideoStory.playBridge(current+1,next+1);}finally{transitionBusy=false;story.removeAttribute('aria-busy');}}
 current=next;sections.forEach((s,i)=>s.hidden=i!==current);document.title=`${pages[current].name} · ${REPORT.year}百度搜索年度报告`;
 if(hash){try{history.replaceState(null,'',`#page-${current+1}`)}catch{location.hash=`page-${current+1}`}}
 initialized=true;window.VideoStory?.update();if(pageChanged)window.ReportUI?.enter(sections[current]);
}
function fromHash(){const m=location.hash.match(/^#page-(\d+)$/);show(m?Number(m[1])-1:0,false)}
fromHash();window.addEventListener('hashchange',fromHash);
document.addEventListener('click',e=>{if(e.target.closest('[data-next]'))show(current+1);if(e.target.closest('[data-prev]'))show(current-1);if(e.target.closest('[data-home]'))show(0);if(e.target.closest('[data-last]'))show(pages.length-1)});
window.addEventListener('keydown',e=>{if(document.querySelector('#poster').open)return;if(['ArrowDown','ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();show(current+1)}if(['ArrowUp','ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();show(current-1)}if(e.key==='Home')show(0);if(e.key==='End')show(pages.length-1)});
story.addEventListener('wheel',e=>{e.preventDefault();if(Math.abs(e.deltaY)>12&&Date.now()-lastWheel>550){show(current+(e.deltaY>0?1:-1));lastWheel=Date.now()}},{passive:false});
story.addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;start={x:e.clientX,y:e.clientY,id:e.pointerId};story.setPointerCapture(e.pointerId)});
story.addEventListener('pointerup',e=>{if(!start)return;const dx=e.clientX-start.x,dy=e.clientY-start.y;start=null;if(Math.abs(dy)>45&&Math.abs(dy)>Math.abs(dx)*1.2)show(current+(dy<0?1:-1))});story.addEventListener('pointercancel',()=>start=null);
const modal=document.querySelector('#poster');modal.querySelector('.close').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()};
function notice(t){document.querySelector('#status').textContent=t;setTimeout(()=>document.querySelector('#status').textContent='',4000)}
document.querySelector('#save-card').onclick=async()=>{try{const image=sections.at(-1).querySelector('.artwork');await image.decode();const c=document.createElement('canvas');c.width=828;c.height=1792;const x=c.getContext('2d');x.scale(2,2);x.drawImage(image,0,0,414,896);const logo=sections.at(-1).querySelector('.baidu-logo');await logo.decode();x.drawImage(logo,26,38,112,112*logo.naturalHeight/logo.naturalWidth);x.textAlign='center';const text=(s,y,size,color,weight=400)=>{x.font=`${weight} ${size}px "PingFang SC","Microsoft YaHei",sans-serif`;x.fillStyle=color;x.fillText(s,207,y)};text('@'+REPORT.nickname,210,14,'#57737c');text(REPORT.year+' · 我的搜索名片',240,14,'#3578a4');const title=sections.at(-1).querySelector('.share-felt-title img');await title.decode();x.drawImage(title,56,251,302,302*title.naturalHeight/title.naturalWidth);text(REPORT.keywords.join(' · '),351,19,'#407abd',600);text('这一年，我在百度搜索',391,17,'#344441');text('问过世界，也照顾生活',419,17,'#344441');text('下一年，继续好奇',449,19,'#344441',600);text('百度搜索 · 2026',766,16,'#24669c',600);const url=c.toDataURL('image/png');document.querySelector('#poster-image').src=url;document.querySelector('#download').href=url;modal.showModal()}catch{notice('请在本地预览服务中打开后保存图片，或使用浏览器截图。')}};

document.querySelector('#save-video').onclick=()=>notice('完整视频尚未导出，当前可先保存回忆卡。');
