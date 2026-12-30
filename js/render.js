// All geometry is in final output pixels. The preview and export share this renderer.
export const clamp = (v,min,max) => Math.max(min,Math.min(max,v));
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined,{granularity:'grapheme'}) : null;
const graphemes = str => segmenter ? Array.from(segmenter.segment(str),s=>s.segment) : Array.from(str);
export function fontString(l) {
  return [l.italic?'italic':'normal',l.bold?'700':'400',l.size+'px',l.font].join(' ');
}
export function wrapText(ctx,text,width) {
  const lines=[];
  for(const paragraph of text.split(/\r?\n/)){
    let line='';
    for(const word of paragraph.split(/\s+/)){
      if(!word) continue;
      const candidate=line ? line+' '+word : word;
      if(ctx.measureText(candidate).width<=width){line=candidate;continue;}
      if(line){lines.push(line);line='';}
      if(ctx.measureText(word).width<=width){line=word;continue;}
      for(const c of graphemes(word)){
        if(line && ctx.measureText(line+c).width>width){lines.push(line);line='';}
        line+=c;
      }
    }
    lines.push(line);
  }
  return lines;
}
export function bounds(ctx,l) {
  if(l.type==='image')return {x:l.x-l.w/2,y:l.y-l.w/l.ratio/2,w:l.w,h:l.w/l.ratio};
  ctx.save();ctx.font=fontString(l);
  const lines=wrapText(ctx,l.text,l.w);
  const step=l.size*l.lineHeight;
  // Reserve room for ascent and descent even at tight line spacing.
  const h=(lines.length-1)*step+l.size*1.22;
  ctx.restore();
  return {x:l.x-l.w/2,y:l.y-h/2,w:l.w,h,lines,step};
}
export function drawWallpaper(ctx,doc,images) {
  ctx.save();
  ctx.fillStyle=doc.background;
  ctx.fillRect(0,0,doc.w,doc.h);
  ctx.beginPath();ctx.rect(0,0,doc.w,doc.h);ctx.clip();
  for(const l of doc.layers){
    const b=bounds(ctx,l);
    ctx.save();
    if(l.type==='image'){
      const im=images.get(l.imageId);
      if(im){ctx.globalAlpha=l.opacity;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,b.x,b.y,b.w,b.h);}
    }else{
      ctx.font=fontString(l);ctx.fillStyle=l.color;ctx.textBaseline='alphabetic';ctx.textAlign=l.align;
      if(l.shadow){ctx.shadowColor='rgba(0,0,0,.65)';const ratio=Math.abs(ctx.getTransform().a)||1;ctx.shadowBlur=l.size*.09*ratio;ctx.shadowOffsetY=l.size*.035*ratio;}
      const x=l.align==='left'?b.x:l.align==='right'?b.x+b.w:l.x;
      for(let i=0;i<b.lines.length;i++)ctx.fillText(b.lines[i],x,b.y+l.size*.91+i*b.step);
    }
    ctx.restore();
  }
  ctx.restore();
}
export function fitWidth(w,h,ratio,fill=false){
  return (fill?Math.max:Math.min)(w,h*ratio);
}
export function resizeDocument(doc,w,h){
  const scale=Math.min(w/doc.w,h/doc.h);
  for(const l of doc.layers){
    l.x=l.x/doc.w*w;l.y=l.y/doc.h*h;
    if(l.type==='image'){
      // Preserve complete coverage for layers that filled the old canvas.
      const filled=l.w>=doc.w-.1 && l.w/l.ratio>=doc.h-.1 &&
        Math.abs(l.x-w/2)<1 && Math.abs(l.y-h/2)<1;
      l.w=filled?fitWidth(w,h,l.ratio,true):Math.max(20,l.w*scale);
    }else{
      l.w=Math.max(20,l.w*scale);l.size=clamp(l.size*scale,8,4096);
    }
  }
  doc.w=w;doc.h=h;
}
