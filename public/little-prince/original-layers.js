/* Original painted layers: source-canvas coordinates, rigid transforms, one DOM owner.
   Candidate assets stay in candidates/ for the skill's final review, never in layers/. */
(() => {
'use strict';
const C=window.RECAP_MOTION_CONFIG,clamp=t=>Math.max(0,Math.min(1,t)),sm=t=>{t=clamp(t);return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
const I=()=>[1,0,0,1,0,0];
function mul(a,b){return[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];}
const pt=(m,p)=>[m[0]*p[0]+m[2]*p[1]+m[4],m[1]*p[0]+m[3]*p[1]+m[5]];
const css=m=>`matrix(${m.join(',')})`;
const center=d=>d.pivot||[d.bounds[0]+d.bounds[2]/2,d.bounds[1]+d.bounds[3]/2];
function rigid(x,y,angle,pivot){const c=Math.cos(angle),s=Math.sin(angle),[px,py]=pivot;return[c,s,-s,c,x+px-c*px+s*py,y+py-s*px-c*py];}
const records=new Map();let host,transfer=null,W=375,H=812,reduced=false,staticMode=new URLSearchParams(location.search).has('staticLayers');
function camera(l,time){
 const k=C.camera,a=time/k.period*Math.PI*2,active=!reduced&&!staticMode;
 const zoom=staticMode?1:k.scale+(Math.sin(a*.7)*.5+.5)*k.zoom*(active?1:0);
 const x=active?Math.sin(a)*k.x*W*l.spec.drift:0,y=active?Math.cos(a*.8)*k.y*H:0;
 const scale=Math.max(W/750,H/1624),cover=[scale,0,0,scale,(W-750*scale)/2,(H-1624*scale)/2];
 return mul([zoom,0,0,zoom,W/2*(1-zoom)+x,H/2*(1-zoom)+y],cover);
}
function local(def,time){
 if(reduced||staticMode)return I();const t=time/1000,phase=def.phase||0,m=C.originalArt;
 switch(def.motion){
  case 'flower':return rigid(0,0,Math.sin(t/m.flowerPeriod*Math.PI*2)*m.flowerDegrees*Math.PI/180,center(def));
  case 'breathe':return rigid(0,Math.sin(t/m.breathePeriod*Math.PI*2)*m.breathePixels,0,center(def));
  case 'scarf':return rigid(0,0,Math.sin(t/m.scarfPeriod*Math.PI*2+phase)*m.scarfDegrees*Math.PI/180,center(def));
  case 'float':return rigid(Math.sin(t*.32+phase)*m.floatPixels*.4,Math.sin(t*.51+phase)*m.floatPixels,Math.sin(t*.23+phase)*.12*Math.PI/180,center(def));
  case 'cloud-back':return rigid(Math.sin(t*.12+phase)*m.cloudBackPixels,0,0,center(def));
  case 'cloud-front':return rigid(Math.sin(t*.09+phase)*m.cloudFrontPixels,0,0,center(def));
  default:return I();
 }
}
function matrices(r,time){
 const localMap=new Map(),worldMap=new Map(),base=camera(r.scene,time);
 for(const d of r.defs)localMap.set(d.id,local(d,time));
 function world(id){if(worldMap.has(id))return worldMap.get(id);const d=r.byId.get(id);if(!d)return base;const m=mul(d.parent&&r.byId.has(d.parent)?world(d.parent):base,localMap.get(id));worldMap.set(id,m);return m;}
 r.defs.forEach(d=>world(d.id));return {localMap,worldMap,base};
}
async function attach(scene){
 const params=new URLSearchParams(location.search),spec=window.ORIGINAL_PILOT_LAYERS?.[scene.p.id];if(!spec||params.get('layers')!=='pilot')return false;
 const stage=document.createElement('div');stage.className='original-art-stage';
 const defs=[...(spec.groups||[]),...spec.foreground],byId=new Map(defs.map(d=>[d.id,d]));
 const nodes=new Map(),images=[];const clean=new Image();clean.src=spec.cleanBackground;images.push(clean);
 for(const d of defs){const node=document.createElement('div');node.className='original-art-object';node.dataset.artId=d.id;node.style.zIndex=d.z||0;
  if(d.src){const img=new Image();img.src=d.src;img.alt='';img.draggable=false;node.append(img);images.push(img);}nodes.set(d.id,node);
 }
 const ready=Promise.all(images.map(img=>img.decode())).then(()=>{
  for(const d of defs){const node=nodes.get(d.id),parent=nodes.get(d.parent)||stage;parent.append(node);}
  const r={scene,spec,stage,defs,byId,nodes,ready:true};records.set(scene.p.id,r);
  scene.bg.src=clean.src;scene.foreground.append(stage);scene.originalArt=r;
  scene.p.dataset.originalLayers='candidate-review';return true;
 }).catch(e=>{console.warn('Original layer package unavailable; keeping original plate:',scene.p.id,e);return false;});
 scene.originalReady=ready;return ready;
}
function draw(scene,time,options){
 W=scene.frame.clientWidth;H=scene.frame.clientHeight;reduced=options.reduced;
 const r=records.get(scene.p.id);if(!r)return;
 const m=matrices(r,time);r.stage.style.transform=css(m.base);
 for(const d of r.defs){const n=r.nodes.get(d.id);if(n.parentNode===host)continue;n.style.transform=css(m.localMap.get(d.id));
  if(d.motion==='trail'&&!staticMode){const value=.98+.04*Math.sin(time/1900);n.style.filter=`brightness(${value})`;}
 }
 if(staticMode){scene.bg.style.transform='none';}
}
function init(bridge){if(new URLSearchParams(location.search).get('layers')==='pilot'){document.title='原画分层候选预览 · '+document.title;const note=document.createElement('a');note.className='candidate-note';note.href='outputs/poster_layers/候选审阅.html';note.textContent='分层候选 · 查看核对';document.body.append(note);}host=document.createElement('div');host.className='original-art-transfer';bridge.append(host);}
function reset(){
 if(!transfer)return;
 for(const item of transfer.items){item.home.append(item.node);item.node.style.visibility='';item.node.style.opacity='';item.node.style.transform='';}
 transfer=null;
}
function item(r,id){const d=r?.byId.get(id),node=r?.nodes.get(id);return d&&node?{r,id,d,node,home:node.parentNode}:null;}
function own(it){if(it&&it.node.parentNode!==host)host.append(it.node);}
function halo(ctx,p,alpha){if(alpha<=0)return;ctx.save();ctx.translate(p[0]/W,p[1]/H);ctx.scale(1,W/H);const radius=.24;
 const g=ctx.createRadialGradient(0,0,0,0,0,radius);g.addColorStop(0,`rgba(255,248,210,${alpha*.95})`);g.addColorStop(.24,`rgba(255,223,139,${alpha*.68})`);g.addColorStop(1,'rgba(255,212,112,0)');ctx.fillStyle=g;ctx.fillRect(-radius,-radius,radius*2,radius*2);ctx.restore();}
function bridge(fromScene,toScene,p,elapsed,outTime,ctx){
 if(reduced||staticMode){reset();return false;}
 const a=fromScene.p.id,b=toScene.p.id,forward=(a==='familiar'&&b==='team')||(a==='team'&&b==='meetings'),reverse=(b==='familiar'&&a==='team')||(b==='team'&&a==='meetings');
 if(!forward&&!reverse){reset();return false;}
 const ra=records.get(a),rb=records.get(b);if(!ra||!rb){reset();return false;}
 const pair=[a,b].sort().join(':');
 if(!transfer||transfer.pair!==pair){reset();
  const kind=(a==='familiar'||b==='familiar')?'palm-star':'path';
  const source=kind==='palm-star'?item(ra,a==='familiar'?'palm-star':'main-star'):a==='team'?item(ra,'main-star'):null;
  const target=kind==='palm-star'?item(rb,b==='familiar'?'palm-star':'main-star'):b==='team'?item(rb,'main-star'):null;
  if((kind==='palm-star'&&(!source||!target))||(!source&&!target))return false;
  transfer={pair,kind,source,target,items:[source,target].filter(Boolean)};
 }
 const {source,target,kind}=transfer,m=C.originalArt;
 const incomingTime=Math.max(0,elapsed-C.transition*C.stages.entryStart),startTime=outTime+C.transition*m.flightStart;
 const as=matrices(ra,startTime),bs=matrices(rb,incomingTime);
 const sourceDef=source?.d||{bounds:[672,510,67,70],pivot:[705,545]},targetDef=target?.d||{bounds:[672,510,67,70],pivot:[705,545]};
 const startMatrix=source?as.worldMap.get(source.id):as.base,endMatrix=target?bs.worldMap.get(target.id):bs.base;
 const start=pt(startMatrix,center(sourceDef)),end=pt(endMatrix,center(targetDef));
 if(target)target.node.style.visibility='hidden';
 if(p<m.flightStart){for(const it of transfer.items){it.home.append(it.node);const time=it.r===ra?outTime+elapsed:incomingTime;it.node.style.transform=css(matrices(it.r,time).localMap.get(it.id));it.node.style.opacity='';it.node.style.visibility=it===target?'hidden':'';}return true;}
 const u=sm((p-m.flightStart)/(m.arrive-m.flightStart));
 const bend=kind==='palm-star'?[W*.30,H*.25]:[W*.94,H*.22];
 const pos=[(1-u)*(1-u)*start[0]+2*(1-u)*u*bend[0]+u*u*end[0],(1-u)*(1-u)*start[1]+2*(1-u)*u*bend[1]+u*u*end[1]];
 const swap=kind==='palm-star'&&p>=m.swap;
 const active=swap?target:source||target;
 const s0=Math.hypot(startMatrix[0],startMatrix[1]),s1=Math.hypot(endMatrix[0],endMatrix[1]);
 const width=mix(sourceDef.bounds[2]*s0,targetDef.bounds[2]*s1,u);
 const scale=width/active.d.bounds[2],angle=mix(Math.atan2(startMatrix[1],startMatrix[0]),Math.atan2(endMatrix[1],endMatrix[0]),u);
 const ca=Math.cos(angle)*scale,sa=Math.sin(angle)*scale,[cx,cy]=center(active.d);
 for(const it of transfer.items){if(it!==active)it.node.style.visibility='hidden';}
 own(active);active.node.style.visibility='';active.node.style.opacity=kind==='path'&&!target?1-sm((p-.78)/.10):1;
 active.node.style.transform=css([ca,sa,-sa,ca,pos[0]-ca*cx+sa*cy,pos[1]-sa*cx-ca*cy]);
 const flash=sm((p-(m.swap-.13))/.13)*(1-sm((p-m.swap)/.17));halo(ctx,pos,flash*m.halo);
 return true;
}
window.OriginalArtLayers={attach,draw,bridge,reset,init,ready:()=>Promise.all([...document.querySelectorAll('.page')].map(p=>p.originalReady).filter(Boolean)),records};
})();
