(() => {
'use strict';
const cfg=window.RECAP_CONFIG, d=cfg.data||{}, layouts=window.PAINT_LAYOUT, story=document.getElementById('story');
const numberFields=new Set(['year','days_together','active_days','sent_messages','contact_count','contact_days','group_message_count','meeting_count','file_count','peak_contact_count']);
const dateFields=new Set(['first_use_date','peak_date']);
function has(k){if(cfg.reliable?.[k]===false||d[k]===null||d[k]===undefined||d[k]==='')return false;if(numberFields.has(k))return Number.isSafeInteger(d[k])&&d[k]>=0;if(dateFields.has(k)){const date=new Date(d[k]+'T00:00:00Z');return /^\d{4}-\d{2}-\d{2}$/.test(d[k])&&!Number.isNaN(date.valueOf())&&date.toISOString().slice(0,10)===d[k];}return typeof d[k]==='string';}
const format=(k,b={})=>k==='year'?String(d[k]):dateFields.has(k)?(b.date==='short'?`${d[k].slice(5,7)}月${d[k].slice(8)}日`:`${d[k].slice(0,4)}年${d[k].slice(5,7)}月${d[k].slice(8)}日`):numberFields.has(k)?new Intl.NumberFormat('zh-CN').format(d[k]):String(d[k]);
const text=b=>String(b.text||'').replace(/\{\{(\w+)\}\}/g,(_,k)=>has(k)?format(k,b):'');
const isZero=p=>[...(p.requires||[]),...(p.any||[])].filter(k=>numberFields.has(k)&&has(k)).length>0&&[...(p.requires||[]),...(p.any||[])].filter(k=>numberFields.has(k)&&has(k)).every(k=>d[k]===0);
const pageModels=cfg.pages.filter(p=>p.enabled!==false&&(!d.is_new_user||['cover','origin','ending','card'].includes(p.id))&&(p.always||((!p.requires||p.requires.every(has))&&(!p.any||p.any.some(has))&&(!p.positive||p.positive.every(k=>has(k)&&d[k]>0)))));
const n=pageModels.length;let current=0;
const header=document.getElementById('site-header');
function node(tag,cls,parent,content){const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;if(parent)parent.append(e);return e;}
function buttonIcon(parent,kind){const ns='http://www.w3.org/2000/svg';const svg=document.createElementNS(ns,'svg');svg.classList.add('button-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('fill','none');svg.setAttribute('stroke','#fff');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');const paths=kind==='download'?['M12 3v12m-5-5 5 5 5-5','M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5']:['M3 10a9 9 0 1 1 2.5 8.5','M3 4v6h6'];paths.forEach(d=>{const path=document.createElementNS(ns,'path');path.setAttribute('d',d);svg.append(path);});parent.append(svg);}
function rich(e,b){if(Array.isArray(b.lineSizes)){String(b.text||'').split('\n').forEach((line,i)=>{const row=node('span','headline-line',e);row.style.fontSize=`calc(${b.lineSizes[i]||b.font} * var(--u))`;rich(row,{...b,text:line,lineSizes:undefined});});return;}let start=0;for(const m of String(b.text||'').matchAll(/\{\{(\w+)\}\}/g)){e.append(document.createTextNode(b.text.slice(start,m.index)));if(has(m[1])){if(m[1]==='year')e.append(document.createTextNode(format(m[1],b)));else{const strong=node('strong',numberFields.has(m[1])?'':'name',e);if(numberFields.has(m[1]))window.RecapCounters.mount(strong,d[m[1]]);else strong.textContent=format(m[1],b);}}start=m.index+m[0].length;}e.append(document.createTextNode((b.text||'').slice(start)));}
function metrics(){return [{field:'active_days',unit:'天',label:'在这里连接'},{field:'contact_count',unit:'位',label:'交流过的伙伴'},{field:'sent_messages',unit:'条',label:'发出的消息'}].filter(v=>has(v.field)&&d[v.field]>0);}
function setBlock(e,b){e.dataset.layout=JSON.stringify({x:b.x,y:b.y,w:b.w});const vars={x:b.x,y:b.y,w:b.w,font:b.font,line:b.line||1.5,weight:b.weight||400,align:b.align||'left',color:b.color||'',delay:b.delay||'0s'};for(const[k,v]of Object.entries(vars))if(v!=='')e.style.setProperty('--'+k,String(v));if(b.accent)e.style.setProperty('--accent-size',b.accent+'em');}
function usableBlocks(p,l){
 if(d.is_new_user&&['cover','ending'].includes(p.id))return [{text:p.newTitle,x:24,y:180,w:327,font:31,cls:'title',align:'center'},{text:p.newBody,x:24,y:300,w:327,font:15,align:'center'},l.blocks.at(-1)];
 if(isZero(p)&&p.zero)return [{text:p.zeroTitle||p.title,x:24,y:130,w:327,font:28,cls:'title'},{text:p.zero,x:24,y:260,w:327,font:14}];
 return l.blocks.filter(b=>!b.field||(has(b.field)&&(!numberFields.has(b.field)||d[b.field]>0))).map(b=>{
  if(p.id==='origin'&&d.date_kind==='account_created'&&b.text==='你与如流第一次相遇')return {...b,text:'你的如流账号在这天开启'};
  if(p.id==='origin'&&d.is_new_user&&b.text?.startsWith('那时'))return {...b,text:p.newEmotion};
  return b;
 });
}
pageModels.forEach((p,i)=>{
 const l=layouts.find(v=>v.id===p.id),page=node('section','page'+(l.light?' light':''),story);page.id=p.id;page.setAttribute('aria-label',(p.title||'').replace(/\n/g,'，'));
 const frame=node('div','viewport',page),image=node('img','backdrop',frame);image.dataset.src=`assets/bg-${l.bg}.webp`;if(i===0)image.src=image.dataset.src;image.alt='';image.width=750;image.height=1624;image.loading=i===0?'eager':'lazy';
 const blocks=usableBlocks(p,l);blocks.forEach((b,j)=>{
  const tag=b.kind==='button'?'button':b.cls?.includes('title')?'h2':'div';
  const e=node(tag,'block reveal '+(b.cls||'')+(b.kind==='button'?' button':''),frame);setBlock(e,{...b,delay:`${Math.min(j*.04,.24)}s`});
  if(b.kind==='image'){
   const isCover=b.cls==='cover-title',art=isCover?node('span','title-art-wrap',e):e;
   const img=node('img',isCover?'title-art':'layer-art',art);img.dataset.src=b.src;if(i===0)img.src=b.src;img.alt=b.alt||'';img.width=b.intrinsicWidth||1774;img.height=b.intrinsicHeight||887;
   if(isCover){const shine=node('span','title-shine',art);shine.setAttribute('aria-hidden','true');const highlight=node('img','title-art title-shine-art',shine);highlight.dataset.src=b.src;if(i===0)highlight.src=b.src;highlight.alt='';highlight.width=img.width;highlight.height=img.height;}
  }
  else if(b.kind==='button'){if(b.cls==='painted-cta'){node('span','button-face',e,b.text);}else if(b.icon){buttonIcon(e,b.icon);node('span','button-label',e,b.text);}else e.textContent=b.text;e.addEventListener('click',()=>b.action==='save'?save(e):b.action==='save-video'?saveVideo():go(b.action==='replay'?0:i+1));}
  else if(b.kind==='stats'){e.classList.add('card-stats');const rows=metrics();if(!rows.length)e.textContent='新的连接，正在发生。';rows.forEach(v=>{const col=node('div','card-stat',e);const num=node('b','',col);window.RecapCounters.mount(num,d[v.field]);node('small','',num,v.unit);node('span','',col,v.label);});}
  else if(b.kind==='choices'){e.classList.add('choice');const reply=node('p','reply');reply.setAttribute('role','status');(p.choices||[]).forEach(c=>{const btn=node('button','',e,c.label);btn.setAttribute('aria-pressed','false');btn.addEventListener('click',()=>{e.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===btn)));reply.textContent=c.reply;});});e.append(reply);}
  else rich(e,b);
 });
 const nav=node('nav','page-nav',frame);nav.setAttribute('aria-label','翻页');const btn=node('button','',nav,i<n-1?'⌃':'↺');btn.setAttribute('aria-label',i<n-1?'下一页':'回到封面');btn.addEventListener('click',()=>go(i<n-1?i+1:0));node('span','count',nav,`${String(i+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}`);
});
const pages=[...story.children];
// Setting a lazy src is not sufficient for stacked scenes or video posters in
// Safari. Distant pages receive no URL until navigation actually prepares them.
const preparedArtwork=new Map(),readyArtwork=new Set();
function prepareArtwork(index){
 const page=pages[index];if(!page)return Promise.resolve();
 if(preparedArtwork.has(index))return preparedArtwork.get(index);
 const images=[...page.querySelectorAll('img')];
 for(const image of images){image.loading='eager';if(!image.getAttribute('src')&&image.dataset.src)image.src=image.dataset.src;}
 if(index===0){const button=new Image();button.src='assets/cover-button.webp';images.push(button);}
 const promise=Promise.all(images.filter(image=>image.getAttribute('src')).map(image=>image.decode())).then(()=>{readyArtwork.add(index);}).catch(error=>{preparedArtwork.delete(index);throw error;});
 preparedArtwork.set(index,promise);return promise;
}
window.RecapArtwork={prepare:prepareArtwork,isReady:index=>readyArtwork.has(index),prepareAll:()=>Promise.all(pages.map((_,index)=>prepareArtwork(index)))};
function size(){pages.forEach(p=>{const f=p.firstElementChild,w=f.clientWidth,h=f.clientHeight,sx=(w-48)/327,sy=(h-110)/702;f.style.setProperty('--u',Math.min(sx,sy)+'px');f.querySelectorAll('.block').forEach(e=>{const b=JSON.parse(e.dataset.layout);if(p.id==='card'){const u=Math.min(sx,sy);e.style.left=(w/2+(b.x-187.5)*u)+'px';e.style.top=(60+(b.y-60)*u)+'px';e.style.width=(b.w*u)+'px';}else{e.style.left=(24+(b.x-24)*sx)+'px';e.style.top=(60+(b.y-60)*sy)+'px';e.style.width=(b.w*sx)+'px';}});});}new ResizeObserver(size).observe(story);size();
function go(i){return window.RecapMotion?.go(i);}
const dialog=document.getElementById('poster');document.getElementById('close').addEventListener('click',()=>dialog.close());
function saveVideo(){const link=document.createElement('a');link.href='year-review.mp4';link.download='如流2026年度回忆-完整动态版.mp4';document.body.append(link);link.click();link.remove();}
async function save(button){
 const label=button.querySelector('.button-label')||button;const old=label.textContent;button.disabled=true;label.textContent='生成中…';
 try{
  await document.fonts.ready;const entries=await Promise.all(Object.entries(window.CARD_ASSETS).map(async([key,src])=>{const img=new Image();img.src=src;await img.decode();return[key,img];}));const images=Object.fromEntries(entries);const l=layouts.find(p=>p.id==='card');
  const canvas=window.renderMemoryCard(images,{
    year:has('year')?d.year:'',
    title:text(l.blocks.find(b=>b.text?.includes('我的年度回忆'))||{text:'{{year}} 我的年度回忆'}),
    heading:text(l.blocks.find(b=>b.lineSizes)||{text:'这一年\n我与伙伴一起向前'}),
    quote:text(l.blocks.find(b=>b.text?.startsWith('每一次回应'))||{text:'每一次回应，都让故事继续。'}),
    footer:text(l.blocks.find(b=>b.text?.startsWith('如流 ·'))||{text:'如流 · 让工作中的连接，留下回忆'}),
    rows:metrics().map(r=>({value:format(r.field),unit:r.unit,label:r.label}))
  });
  // 分享图片不包含操作按钮、联系人姓名、群名或文件信息。
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('export failed');const url=URL.createObjectURL(blob),out=document.getElementById('poster-img');if(out.dataset.url)URL.revokeObjectURL(out.dataset.url);out.src=url;out.dataset.url=url;const dl=document.getElementById('download');dl.href=url;dl.download=`${has('year')?d.year:''}如流年度回忆_3x4.png`;dialog.showModal();
 }catch(err){const status=document.getElementById('status');status.textContent='暂时无法保存，请重试或截屏留下回忆。';status.classList.add('show');setTimeout(()=>status.classList.remove('show'),4000);}finally{button.disabled=false;label.textContent=old;}
}
// Music starts on the first user gesture when autoplay is restricted.
const audio=document.getElementById('background-music'),music=document.getElementById('music-toggle');
audio.src=cfg.music?.src||'assets/eternal-hope.mp3';audio.volume=Math.max(0,Math.min(1,cfg.music?.volume??.28));
let musicWanted=true;let resuming=false;let caseActive=window.parent===window,coverReady=false;
function syncMusic(){const playing=!audio.paused&&!audio.ended;music.classList.toggle('is-playing',playing);music.setAttribute('aria-pressed',String(playing));music.setAttribute('aria-label',playing?'关闭背景音乐':'播放背景音乐');}
async function playMusic(){if(!musicWanted||resuming||document.hidden||!caseActive||!coverReady)return;resuming=true;try{await audio.play();if(!caseActive||document.hidden||!musicWanted)audio.pause();}catch{}finally{resuming=false;syncMusic();}}
music.addEventListener('click',()=>{coverReady=true;if(!audio.paused){musicWanted=false;audio.pause();}else{musicWanted=true;playMusic();}syncMusic();});
const unlockMusic=event=>{if(event.target.closest?.('#music-toggle'))return;if(readyArtwork.has(0))coverReady=true;if(musicWanted&&audio.paused)playMusic();};
document.addEventListener('pointerdown',unlockMusic,{passive:true});document.addEventListener('touchstart',unlockMusic,{passive:true});document.addEventListener('keydown',unlockMusic);
['play','pause','ended'].forEach(event=>audio.addEventListener(event,syncMusic));
document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.pause();window.RecapCounters.finishAll();}else if(musicWanted)playMusic();});syncMusic();playMusic();
window.RecapMusic={setActive(value){caseActive=value;if(caseActive)playMusic();else audio.pause();syncMusic();}};
window.PAINT_MODEL={pages:pageModels.map(p=>p.id),has,metrics};
window.RecapMotion.mount({story,pages,layouts,header});
// Optional audio starts after the essential cover has painted; it must not
// compete with that cover's images on a slow connection.
void prepareArtwork(0).then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{coverReady=true;playMusic();},750)))).catch(()=>{});
})();
