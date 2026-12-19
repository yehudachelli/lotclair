'use strict';
const fs=require('node:fs');
const path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
function replaceOnce(body,tag,value){
 const sections=body.split(tag);
 if(sections.length!==2)throw Error('Expected one slot: '+tag);
 return sections[0]+value+sections[1];
}
function assemble(){
 const ui=replaceOnce(read('ui.js'),'/* LOTCLAIR_NEGOTIATION */',read('negotiation.js'));
 const slots={STYLE:read('style.css'),TARGETSTYLE:read('target.css'),ENGINE:read('engine.js'),
   TARGETS:read('targets.js'),DEMO:read('demo.js'),UI:ui};
 let html=read('shell.html');
 for(const [key,value] of Object.entries(slots))html=replaceOnce(html,'%%'+key+'%%',value);
 if(/%%[A-Z_]+%%|LOTCLAIR_NEGOTIATION/.test(html))throw Error('Unresolved template slot');
 const script=html.match(/<script>([\s\S]*?)<\/script>/);
 if(!script)throw Error('Missing application');
 new Function(script[1]); // Syntax check only. Never evaluate data from saved baskets.
 return html;
}
if(require.main===module){
 const html=assemble(),dir=path.join(__dirname,'public');
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(path.join(dir,'index.html'),html);
 console.log('Built public/index.html',Buffer.byteLength(html),'bytes');
}
module.exports=assemble;
