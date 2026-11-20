(function(){
'use strict';
const $=s=>document.querySelector(s);
// Retain old experiment records for the optional equipment comparison only.
// Removing pages does not clear existing browser sessions.
let runs=[],selected=0;
try{const old=JSON.parse(localStorage.getItem('onfilm-studio-v4')||'null');if(old?.version===4){runs=(old.records||[]).map((r,i)=>({...Fab.generate(r.settings,i+1),cohort:r.cohort||'manual'}));selected=Math.max(0,Math.min(old.selected||0,runs.length-1));}}catch{}
function save(name,obj,type='application/json'){
 const value=typeof obj==='string'?obj:JSON.stringify(obj,null,2),url=URL.createObjectURL(new Blob([value],{type})),a=document.createElement('a');
 a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function selectLegacy(i){selected=i;try{const old=JSON.parse(localStorage.getItem('onfilm-studio-v4')||'null');if(old?.version===4){old.selected=i;localStorage.setItem('onfilm-studio-v4',JSON.stringify(old));}}catch{}}
const retired={lab:'investigate',analysis:'investigate',optimize:'investigate',guide:'home'};
function render(){
 Process2D.dispose();
 const parts=location.hash.replace(/^#\/?/,'').split('/');let page=parts[0]||'home';
 if(Object.hasOwn(retired,page)){
  page=retired[page];parts.length=1;parts[0]=page;
  if(window.history?.replaceState)window.history.replaceState(null,'','#/'+page);else location.hash='/'+page;
 }
 if(!['home','agents','investigate','equipment','equipment-legacy','process'].includes(page))page='home';
 document.querySelectorAll('nav a').forEach(a=>{if(a.dataset.page===page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 const context={runs,save};
 $('#view').innerHTML=page==='agents'?AgentDesk.render({save},parts[1]):page==='investigate'?NUDesk.render(context,render,parts[1]):page==='equipment'?EquipmentDesk.render({save},parts[1],parts[2]):page==='equipment-legacy'?AssetUI.render({runs,selected}):page==='process'?ProcessLesson.render(Math.max(0,Equipment.stages.findIndex(s=>s.slug===(parts[1]||'loading')))):NUDesk.home(context,render);
 if(page==='agents')AgentDesk.bind({save},render);
 if(page==='home'||page==='investigate')NUDesk.bind(context,render);
 if(page==='equipment')EquipmentDesk.bind({save},render);
 if(page==='equipment-legacy')AssetUI.bind({runs,selected,select:selectLegacy,save},render);
 if(page==='process')ProcessLesson.bind(Math.max(0,Equipment.stages.findIndex(s=>s.slug===(parts[1]||'loading'))));
}
window.addEventListener('hashchange',()=>{render();window.scrollTo({top:0});});
if(!location.hash||!location.hash.startsWith('#/'))location.hash='/home';else render();
})();
