const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const routes=['home','agents','agents/1','agents/2','agents/3','agents/4','agents/5','agents/6','investigate','equipment','equipment/ROT-01','equipment/SHIELD-01','equipment-legacy','process/loading','process/vacuum','process/argon','process/plasma','process/deposition','process/metrology','lab','analysis','optimize','guide'];
for(const route of routes){
 let html='',mounted=false;const nodes={};const node=()=>({querySelector(){return null},querySelectorAll(){return []},setAttribute(){},innerHTML:'',addEventListener(){},classList:{toggle(){}},style:{},dataset:{},textContent:''});
 const view=node();Object.defineProperty(view,'innerHTML',{set(v){html=v},get(){return html}});
 const document={querySelector(sel){if(sel==='#view')return view;if(sel.startsWith('#')&&!html.includes('id="'+sel.slice(1)+'"'))return null;return nodes[sel]||(nodes[sel]=node())},querySelectorAll(){return []},createElement:node,body:{append(){}}};
 const env={console,document,location:{hash:'#/'+route},localStorage:{getItem:()=>null},fetch:()=>new Promise(()=>{}),setInterval:()=>1,clearInterval(){},setTimeout:()=>1,matchMedia:()=>({matches:false}),addEventListener(){},scrollTo(){},Process2D:{dispose(){},mount(){mounted=true;return {setFrame(){},pause(){},reset(){}}}}};env.window=env;vm.createContext(env);
 for(const file of ['lab-model.js','equipment.js','process-2d.js','process-media.js','photo-updates.js','asset-monitor.js','asset-ui.js','nu-investigation.js','nu-lifecycle.js','wafer-map.js','nu-desk.js','equipment-checks.js','equipment-desk.js','agent-knowledge.js','process-agents.js','timely-agents.js','timely-desk.js','agent-desk.js','process-lesson.js','studio.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),env,{filename:file});
 assert(html.length>100||html.includes('조사 자료 준비 중'),route+' must render');if(route.startsWith('process/')){assert(html.includes('process-lesson'));assert(html.includes('data-lesson-step'));assert(!html.includes('motion-toggle'));assert(html.includes('사진 출처'));}
 for(const retired of ['lab','guide','analysis','optimize'])assert(!html.includes('href="#/'+retired+'"'),route+' links to removed '+retired);
 if(['lab','analysis','optimize'].includes(route))assert.equal(env.location.hash,'/investigate');
 if(route==='guide')assert.equal(env.location.hash,'/home');
 assert(!html.includes('EXPERIMENT STUDIO')&&!html.includes('DATA PLAYBOOK')&&!html.includes('UNIFORMITY LAB'));
}
const index=fs.readFileSync('dist/index.html','utf8');assert(!index.includes('data-page="lab"'));assert(!index.includes('data-page="guide"'));
console.log('PASS: 19 retained routes and 4 retired-page redirects, removed menus/links, equipment bindings and six 2D process pages.');

