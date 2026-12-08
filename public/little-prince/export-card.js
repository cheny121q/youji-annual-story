/* Independent 3:4 portrait layout. Preserve illustration and rounded corners;
   resize only the blank paper band between them. No action buttons are exported. */
(() => {
  window.renderMemoryCard=(images,content)=>{
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1440;
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const bg=images.background,scale=1080/bg.naturalWidth;
    c.drawImage(bg,0,0,1080,bg.naturalHeight*scale);
    const top=90,width=1000,s=width/900,topHeight=680*s,bottomHeight=100*s;
    const bottom=1370,middleHeight=bottom-top-topHeight-bottomHeight;
    c.drawImage(images.surface,20,140,900,680,40,top,width,topHeight);
    c.drawImage(images.surface,20,820,900,620,40,top+topHeight,width,middleHeight);
    c.drawImage(images.surface,20,1440,900,100,40,bottom-bottomHeight,width,bottomHeight);
    const sans='"PingFang SC","Microsoft YaHei",sans-serif';
    const serif='"Ruliu Songti","Songti SC","STSong",serif';
    function line(value,y,size,color='#102d67',family=sans,weight=400,x=100,w=880,align='center'){
      let fs=size;c.font=`${weight} ${fs}px ${family}`;
      while(c.measureText(String(value)).width>w&&fs>16)c.font=`${weight} ${--fs}px ${family}`;
      c.textAlign=align;c.textBaseline='top';c.fillStyle=color;
      c.fillText(String(value),align==='left'?x:x+w/2,y);
    }
    line(`如流 · ${content.year}年度回忆`,34,30,'#fff4d2',sans,400,64,952,'left');
    line(content.title,817,58,'#102d67',serif,700);
    // Crop transparent padding around the decorative stroke; retain pixel proportions.
    c.drawImage(images.flourish,0,210,2172,320,290,876,500,320*500/2172);
    const heading=String(content.heading||'这一年\n我与伙伴一起向前').split('\n');
    heading.forEach((text,i)=>line(text,944+i*49,i===0?34:43,'#102d67',serif,700));
    const rows=content.rows||[],col=880/Math.max(rows.length,1);
    rows.forEach((row,i)=>{
      const x=100+col*i;
      line(`${row.value}${row.unit}`,1090,58,'#ad7308',sans,650,x,col);
      line(row.label,1165,25,'#102d67',sans,400,x,col);
    });
    if(!rows.length)line('新的连接，正在发生。',1110,32,'#647b9b');
    line(content.quote,1232,30,'#102d67',sans,400);
    line(content.footer,1302,21,'#725e42');
    return canvas;
  };
})();
