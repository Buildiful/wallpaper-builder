import {groups,validSize} from './presets.js';
import {bounds,drawWallpaper,clamp,fitWidth,resizeDocument} from './render.js';

const $=id=>document.getElementById(id);
const preview=$('preview'), ctx=preview.getContext('2d');
const measure=document.createElement('canvas').getContext('2d');
const images=new Map();
let nextId=1,doc={w:1206,h:2622,background:'#f3e8d6',layers:[],selected:null,preset:'0-0'};
let history=[],future=[],drag=null,scale=1,frame=0,lastChange='',lastTime=0;
const createText=(text='Your text')=>({id:nextId++,type:'text',text,x:doc.w/2,y:doc.h*.55,w:doc.w*.84,size:Math.max(8,Math.round(Math.min(doc.w,doc.h)*.102)),font:'Georgia, serif',bold:false,italic:false,align:'center',lineHeight:1.15,color:'#243a32',shadow:false});
doc.layers.push(createText('Make time for\nwhat matters.'));
doc.selected=doc.layers[0].id;
function selected(){return doc.layers.find(l=>l.id===doc.selected);}
function setStatus(message=''){$('status').textContent=message;}
function snapshot(){return structuredClone(doc);}
function collectImages(){
  const keep=new Set([doc,...history,...future].flatMap(d=>d.layers.filter(l=>l.type==='image').map(l=>l.imageId)));
  for(const id of images.keys())if(!keep.has(id))images.delete(id);
}
function save(key=''){
  const now=Date.now();
  if(!key || key!==lastChange || now-lastTime>750){history.push(snapshot());if(history.length>50)history.shift();}
  lastChange=key;lastTime=now;future=[];updateHistory();
}
function updateHistory(){$('undo').disabled=!history.length;$('redo').disabled=!future.length;}
function undo(){
  if(!history.length)return;future.push(snapshot());doc=history.pop();lastChange='';refresh();collectImages();setStatus();
}
function redo(){
  if(!future.length)return;history.push(snapshot());doc=future.pop();lastChange='';refresh();collectImages();setStatus();
}
function change(key,fn){save(key);fn();refresh();collectImages();}
function queueDraw(){
  if(frame)return;frame=requestAnimationFrame(()=>{frame=0;draw();});
}
function draw(){
  const stage=$('stage');
  const cw=Math.max(1,stage.clientWidth-32),ch=Math.max(1,stage.clientHeight-32);
  scale=Math.min(cw/doc.w,ch/doc.h);
  const width=Math.max(1,Math.round(doc.w*scale)),height=Math.max(1,Math.round(doc.h*scale));
  const dpr=Math.min(2,window.devicePixelRatio||1);
  const pw=Math.round(width*dpr),ph=Math.round(height*dpr);
  if(preview.width!==pw||preview.height!==ph){preview.width=pw;preview.height=ph;}
  preview.style.width=width+'px';preview.style.height=height+'px';
  const sx=pw/doc.w,sy=ph/doc.h;
  ctx.setTransform(sx,0,0,sy,0,0);
  drawWallpaper(ctx,doc,images);
  if($('previewOnly').checked)return;
  if($('guides').checked){
    ctx.save();ctx.lineWidth=1.5/scale;ctx.strokeStyle='#ffffff';ctx.setLineDash([6/scale,6/scale]);
    ctx.strokeRect(doc.w*.04,doc.h*.04,doc.w*.92,doc.h*.19);
    ctx.strokeRect(doc.w*.04,doc.h*.88,doc.w*.92,doc.h*.08);
    ctx.strokeStyle='#172838';ctx.lineDashOffset=6/scale;
    ctx.strokeRect(doc.w*.04,doc.h*.04,doc.w*.92,doc.h*.19);
    ctx.strokeRect(doc.w*.04,doc.h*.88,doc.w*.92,doc.h*.08);ctx.restore();
  }
  const l=selected();
  if(!l)return;
  const b=bounds(measure,l);
  ctx.save();ctx.lineWidth=3/scale;ctx.strokeStyle='#fff';ctx.strokeRect(b.x,b.y,b.w,b.h);
  ctx.lineWidth=1.5/scale;ctx.strokeStyle='#2878d4';ctx.strokeRect(b.x,b.y,b.w,b.h);
  // The handle is clamped to the visible canvas when a layer extends past an edge.
  const p=handle(b);
  ctx.fillStyle='#fff';ctx.strokeStyle='#2878d4';ctx.fillRect(p.x-6/scale,p.y-6/scale,12/scale,12/scale);
  ctx.strokeRect(p.x-6/scale,p.y-6/scale,12/scale,12/scale);ctx.restore();
}
function handle(b){return {x:clamp(b.x+b.w,10/scale,doc.w-10/scale),y:clamp(b.y+b.h,10/scale,doc.h-10/scale)};}
function layerList(){
  const list=$('layers'),active=document.activeElement?.dataset?.layerId;
  list.replaceChildren();
  for(const l of [...doc.layers].reverse()){
    const button=document.createElement('button');button.type='button';button.className='layer'+(doc.selected===l.id?' active':'');button.dataset.layerId=l.id;button.setAttribute('aria-pressed',String(doc.selected===l.id));
    const t=document.createElement('span');t.className='layer-thumb';t.setAttribute('aria-hidden','true');
    if(l.type==='text')t.textContent='T';
    else{
      // Cached thumbnail uses a canvas, not a remote URL.
      const c=document.createElement('canvas');c.width=32;c.height=32;c.style.width='32px';c.style.height='32px';
      const im=images.get(l.imageId);
      if(im){const z=Math.max(32/im.naturalWidth,32/im.naturalHeight);c.getContext('2d').drawImage(im,(32-im.naturalWidth*z)/2,(32-im.naturalHeight*z)/2,im.naturalWidth*z,im.naturalHeight*z);}
      t.append(c);
    }
    const title=document.createElement('span');title.className='layer-title';title.textContent=l.type==='text'?(l.text.trim()||'Text'):l.name;
    button.append(t,title);button.title=title.textContent;button.addEventListener('click',()=>{doc.selected=l.id;refresh();});list.append(button);
    if(active===String(l.id))button.focus({preventScroll:true});
  }
  if(!doc.layers.length){const p=document.createElement('div');p.className='muted';p.textContent='No layers';list.append(p);}
}
function value(id,v){if(document.activeElement!==$(id)||$(id).type==='color'||$(id).type==='range')$(id).value=v;}
function pressed(id,v){$(id).setAttribute('aria-pressed',String(v));}
function refresh(){
  const l=selected(),text=l?.type==='text',image=l?.type==='image';
  $('textControls').hidden=!text;$('imageControls').hidden=!image;$('positionControls').hidden=!l;
  value('background',doc.background);
  $('preset').value=doc.preset;value('width',doc.w);value('height',doc.h);
  $('resolution').textContent=doc.w+' × '+doc.h+' px';
  if(l){value('x',Math.round(l.x));value('y',Math.round(l.y));}
  if(text){
    value('text',l.text);value('font',l.font);value('fontSize',Math.round(l.size));value('textColor',l.color);value('textWidth',Math.round(l.w));value('lineHeight',l.lineHeight);
    pressed('bold',l.bold);pressed('italic',l.italic);$('shadow').checked=l.shadow;
    document.querySelectorAll('[data-align]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.align===l.align)));
  }
  if(image){value('imageWidth',Math.round(l.w));value('opacity',Math.round(l.opacity*100));$('opacityValue').textContent=Math.round(l.opacity*100)+'%';}
  const i=doc.layers.indexOf(l);
  $('up').disabled=!l||i===doc.layers.length-1;$('down').disabled=!l||i===0;
  $('remove').disabled=!l;$('duplicate').disabled=!l||doc.layers.length>=40;
  $('addText').disabled=doc.layers.length>=40;$('addImage').disabled=doc.layers.length>=40;
  layerList();updateHistory();queueDraw();
}
function syncSizing(){ $('width').value=doc.w;$('height').value=doc.h; }
function applySize(w,h,preset){
  if(!validSize(w,h)){setStatus('Use dimensions from 64–8192 px, up to 32 megapixels.');return;}
  if(w!==doc.w||h!==doc.h||preset!==doc.preset){change('',()=>{resizeDocument(doc,w,h);doc.preset=preset;});}
  syncSizing();setStatus();
}
const custom=document.createElement('option');custom.value='custom';custom.textContent='Custom dimensions';$('preset').append(custom);
groups.forEach(([name,items],g)=>{
  const group=document.createElement('optgroup');group.label=name;
  items.forEach(([label,w,h],i)=>{let o=document.createElement('option');o.value=g+'-'+i;o.textContent=label+' · '+w+' × '+h;group.append(o);});
  $('preset').append(group);
});
$('preset').addEventListener('change',()=>{
  const id=$('preset').value;
  if(id==='custom'){change('',()=>doc.preset='custom');$('width').focus();$('width').select();return;}
  const [g,i]=id.split('-').map(Number),[,w,h]=groups[g][1][i];applySize(w,h,id);
});
$('sizeForm').addEventListener('submit',e=>{e.preventDefault();applySize(Number($('width').value),Number($('height').value),'custom');});
$('undo').onclick=undo;$('redo').onclick=redo;
$('guides').onchange=queueDraw;
$('previewOnly').onchange=()=>{preview.classList.toggle('clean',$('previewOnly').checked);queueDraw();};
$('background').oninput=()=>change('background',()=>doc.background=$('background').value);
$('addText').onclick=()=>{if(doc.layers.length>=40)return;change('',()=>{const l=createText();doc.layers.push(l);doc.selected=l.id;});$('text').focus();$('text').select();};
$('addImage').onclick=()=>$('file').click();
$('file').onchange=async()=>{const files=Array.from($('file').files);$('file').value='';await importFiles(files);};
async function importFiles(files){
  let count=0,failed=0;
  for(const file of files){
    if(doc.layers.length>=40||!file.type.startsWith('image/')||file.size>40*1024*1024||file.type==='image/svg+xml'){failed++;continue;}
    const url=URL.createObjectURL(file);
    try{
      const im=new Image();im.src=url;await im.decode();
      if(!im.naturalWidth||!im.naturalHeight||im.naturalWidth*im.naturalHeight>50000000)throw Error('Image size');
      const id=nextId++,ratio=im.naturalWidth/im.naturalHeight;
      // The decoded image is retained without its temporary object URL. It is never uploaded.
      images.set(id,im);
      change('',()=>{const l={id,type:'image',imageId:id,name:file.name,ratio,x:doc.w/2,y:doc.h/2,w:fitWidth(doc.w*.88,doc.h*.88,ratio),opacity:1};const firstText=doc.layers.findIndex(layer=>layer.type==='text');doc.layers.splice(firstText===-1?doc.layers.length:firstText,0,l);doc.selected=id;});
      count++;
    }catch{failed++;}finally{URL.revokeObjectURL(url);}
  }
  if(count) window.BuildifulAnalytics?.track('image_import');
  setStatus(failed?'Some images could not be imported. Use supported raster images under 40 MB and 50 megapixels; maximum 40 layers.':'');
}
function reorder(delta){const l=selected(),i=doc.layers.indexOf(l),j=i+delta;if(!l||j<0||j>=doc.layers.length)return;change('',()=>{[doc.layers[i],doc.layers[j]]=[doc.layers[j],doc.layers[i]];});}
$('up').onclick=()=>reorder(1);$('down').onclick=()=>reorder(-1);
$('remove').onclick=()=>{const l=selected();if(!l)return;change('',()=>{const i=doc.layers.indexOf(l);doc.layers.splice(i,1);doc.selected=doc.layers[Math.min(i,doc.layers.length-1)]?.id??null;});};
$('duplicate').onclick=()=>{const l=selected();if(!l||doc.layers.length>=40)return;change('',()=>{const copy=structuredClone(l);copy.id=nextId++;copy.x=clamp(copy.x+doc.w*.035,0,doc.w);copy.y=clamp(copy.y+doc.h*.035,0,doc.h);doc.layers.splice(doc.layers.indexOf(l)+1,0,copy);doc.selected=copy.id;});};
function bind(id,prop,event='change',convert=v=>v){
  $(id).addEventListener(event,()=>{const l=selected();if(!l)return;const v=convert($(id).value);if(v!==undefined&&v!==l[prop])change(id,()=>{l[prop]=v;});});
}
function number(id,prop,min,max){
  $(id).addEventListener('change',()=>{const l=selected();if(!l)return;const el=$(id),n=el.valueAsNumber;
    if(!Number.isFinite(n)){el.value=Math.round(l[prop]);return;}
    const v=clamp(n,typeof min==='function'?min():min,typeof max==='function'?max():max);
    el.value=v;if(v!==l[prop])change(id,()=>l[prop]=v);
  });
}
bind('text','text','input');bind('font','font');bind('textColor','color','input');
number('fontSize','size',8,4096);number('textWidth','w',20,16384);number('lineHeight','lineHeight',.8,3);
number('imageWidth','w',20,16384);number('x','x',()=>-doc.w,()=>doc.w*2);number('y','y',()=>-doc.h,()=>doc.h*2);
bind('opacity','opacity','input',v=>Number(v)/100);
for(const prop of ['bold','italic','shadow'])$(prop).onclick=()=>{const l=selected();if(l?.type==='text')change('',()=>l[prop]=!l[prop]);};
document.querySelectorAll('[data-align]').forEach(b=>b.onclick=()=>{const l=selected();if(l?.type==='text')change('',()=>l.align=b.dataset.align);});
function fit(fill){const l=selected();if(l?.type!=='image')return;change('',()=>{l.w=fitWidth(doc.w,doc.h,l.ratio,fill);l.x=doc.w/2;l.y=doc.h/2;});}
$('fit').onclick=()=>fit(false);$('fill').onclick=()=>fit(true);
$('centerLayer').onclick=()=>{const l=selected();if(l)change('',()=>{l.x=doc.w/2;l.y=doc.h/2;});};
function point(e){const r=preview.getBoundingClientRect();return {x:(e.clientX-r.left)*doc.w/r.width,y:(e.clientY-r.top)*doc.h/r.height};}
preview.addEventListener('pointerdown',e=>{
  if($('previewOnly').checked||e.button!==0||drag)return;
  const p=point(e),l=selected(),b=l&&bounds(measure,l),h=b&&handle(b);
  let target=l,mode='move';
  if(h&&Math.hypot(p.x-h.x,p.y-h.y)<=18/scale)mode='resize';
  else{
    target=[...doc.layers].reverse().find(l=>{const a=bounds(measure,l);return p.x>=a.x&&p.x<=a.x+a.w&&p.y>=a.y&&p.y<=a.y+a.h;});
    if(!target){doc.selected=null;refresh();return;}
  }
  doc.selected=target.id;refresh();
  drag={id:e.pointerId,start:p,original:structuredClone(target),mode,moved:false};
  preview.focus({preventScroll:true});preview.setPointerCapture(e.pointerId);preview.classList.add('dragging');e.preventDefault();
});
preview.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const l=selected(),p=point(e),o=drag.original,dx=p.x-drag.start.x,dy=p.y-drag.start.y;
  if(!drag.moved){if(Math.hypot(dx,dy)*scale<2)return;save();drag.moved=true;}
  if(drag.mode==='move'){l.x=clamp(o.x+dx,-doc.w,doc.w*2);l.y=clamp(o.y+dy,-doc.h,doc.h*2);}
  else{
    const orig=bounds(measure,o);
    // Keep the center fixed while scaling; use both axes for comfortable touch resize.
    const factor=clamp(1+(dx*orig.w+dy*orig.h)*2/(orig.w*orig.w+orig.h*orig.h),Math.max(20/o.w,o.type==='text'?8/o.size:0),Math.min(16384/o.w,o.type==='text'?4096/o.size:Infinity));
    l.w=o.w*factor;if(l.type==='text')l.size=o.size*factor;
  }
  queueDraw();
});
function endDrag(e){if(drag&&drag.id===e.pointerId){drag=null;preview.classList.remove('dragging');refresh();collectImages();}}
for(const name of ['pointerup','pointercancel','lostpointercapture'])preview.addEventListener(name,endDrag);
preview.addEventListener('keydown',e=>{
  const l=selected();if(!l||$('previewOnly').checked)return;
  const keys={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(keys[e.key]){e.preventDefault();const [dx,dy]=keys[e.key],step=e.shiftKey?10:1;change('nudge',()=>{l.x=clamp(l.x+dx*step,-doc.w,doc.w*2);l.y=clamp(l.y+dy*step,-doc.h,doc.h*2);});}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('remove').click();}
});
document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea,select,[contenteditable]'))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();}
});
$('stage').addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('Files'))e.preventDefault();});
$('stage').addEventListener('drop',e=>{e.preventDefault();importFiles(Array.from(e.dataTransfer.files));});
$('export').onclick=async()=>{
  const button=$('export');button.disabled=true;setStatus('Exporting…');
  try{
    const output=snapshot();const c=document.createElement('canvas');c.width=output.w;c.height=output.h;
    const context=c.getContext('2d');if(!context)throw Error('canvas');
    drawWallpaper(context,output,images);
    const mime=$('format').value,blob=await new Promise(resolve=>c.toBlob(resolve,mime,.95));
    if(!blob)throw Error('export');
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='wallpaper-'+output.w+'x'+output.h+(blob.type==='image/jpeg'?'.jpg':'.png');
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
    c.width=c.height=1;
    window.BuildifulAnalytics?.track('wallpaper_export');setStatus('Wallpaper exported.');
  }catch{setStatus('Export failed. Try smaller dimensions or fewer images.');}
  finally{button.disabled=false;}
};
new ResizeObserver(queueDraw).observe($('stage'));
document.fonts?.ready.then(queueDraw);
refresh();
