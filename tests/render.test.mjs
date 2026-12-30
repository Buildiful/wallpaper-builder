import test from 'node:test';
import assert from 'node:assert/strict';
import {bounds, wrapText, fontString, resizeDocument, fitWidth, drawWallpaper} from '../js/render.js';
import {groups, validSize} from '../js/presets.js';
function mock(){
 const calls=[];
 return new Proxy({calls,measureText:t=>({width:[...t].length*10}),getTransform:()=>({a:1})},{get:(o,k)=>o[k]??((...args)=>calls.push([k,...args]))});
}
const text={type:'text',id:1,text:'Make time\nfor life',x:500,y:1000,w:400,size:80,font:'Georgia, serif',color:'#222222',lineHeight:1.2,align:'center',bold:true,italic:false,shadow:true};
test('preset pixel dimensions are within the export limits',()=>{
 for(const [,items] of groups)for(const [,w,h] of items)assert.equal(validSize(w,h),true);
 assert.equal(validSize(64,8192),true);assert.equal(validSize(8192,8192),false);
 for(const pair of [[0,100],[100.1,100],[100,8193],[NaN,100]])assert.equal(validSize(...pair),false);
});
test('line wrapping supports hard line breaks and long words',()=>{
 assert.deepEqual(wrapText(mock(),'one two\n\nabcdef',40),['one','two','','abcd','ef']);
 assert.deepEqual(wrapText(mock(),'你好世界',20),['你好','世界']);
 assert.match(fontString(text),/700 80px Georgia/);
});
test('text and image center-based bounds',()=>{
 const b=bounds(mock(),text);assert.equal(b.x,300);assert.equal(b.h,80*1.2+80*1.22);assert.deepEqual(b.lines,['Make time','for life']);
 assert.deepEqual(bounds(mock(),{type:'image',x:50,y:100,w:80,ratio:2}),{x:10,y:80,w:80,h:40});
});
test('fit, fill and resizing preserve image ratio and centered coverage',()=>{
 assert.equal(fitWidth(100,200,2),100);assert.equal(fitWidth(100,200,2,true),400);
 const doc={w:1000,h:2000,layers:[{...text},{type:'image',x:500,y:1000,w:4000,ratio:2}]};
 resizeDocument(doc,1920,1080);assert.equal(doc.w,1920);assert.equal(doc.h,1080);assert.equal(doc.layers[0].x,960);assert.equal(doc.layers[0].y,540);assert.equal(doc.layers[1].w,2160);
});
test('renderer draws background, photos and text in document order, with no editor overlays',()=>{
 const ctx=mock(),im={};const doc={w:1000,h:2000,background:'#fff',layers:[{type:'image',imageId:8,x:500,y:1000,w:1000,ratio:2,opacity:1},text]};
 drawWallpaper(ctx,doc,new Map([[8,im]]));
 const meaningful=ctx.calls.filter(c=>['fillRect','drawImage','fillText','strokeRect'].includes(c[0]));
 assert.deepEqual(meaningful.map(c=>c[0]),['fillRect','drawImage','fillText','fillText']);
 assert.equal(meaningful[1][1],im);assert.equal(meaningful[2][1],'Make time');
});
