const fs=require('fs'),crypto=require('crypto'),P=require('../dist/process-2d.js');
const dir='dist/assets-v20',manifest=[];fs.mkdirSync(dir,{recursive:true});
for(let i=0;i<6;i++)for(const motion of [true,false]){const name=P.stages[i].slug+'-'+(motion?'motion':'static')+'.svg',data=P.svg(i,1,{motion});fs.writeFileSync(dir+'/'+name,data);manifest.push({file:name,stage:i+1,author:'ONFILM project',type:motion?'original animated SVG':'original static SVG',note:'Educational cross section; geometry, particle density and speed are illustrative, not a physical simulation.',sha256:crypto.createHash('sha256').update(data).digest('hex')});}
fs.writeFileSync(dir+'/illustrations.json',JSON.stringify(manifest,null,2));
console.log('Exported 12 process atlas illustrations.');
