const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
let handlers={},html='',mounted=[],destroyed=0;
const workspace={set innerHTML(v){html=v},get innerHTML(){return html}};
const root={contains:()=>true,addEventListener:(type,fn)=>handlers[type]=fn,querySelector:s=>s==='#lesson-workspace'?workspace:s==='#lesson-principle'?{}:{focus(){}}};
const env={document:{querySelector:s=>s==='#process-lesson'?root:null},ProcessMedia:{render:()=>'<p>real photo reference</p>',bind(){}},Process2D:{stages:Array.from({length:6},()=>({asset:'HOLDER-01'})),mount:(host,i,options)=>{mounted.push({i,...options});return {destroy(){destroyed++}}}},setInterval(){throw Error('automatic advance must not run')}};env.window=env;vm.createContext(env);
for(const file of ['equipment.js','process-media.js','process-lesson.js'])vm.runInContext(fs.readFileSync('dist/'+file,'utf8'),env);
const L=env.ProcessLesson;
for(let i=0;i<6;i++){const text=L.render(i);assert.equal((text.match(/data-lesson-step=/g)||[]).length,3);assert(text.includes('lesson-principle'));assert(!text.includes('assets-v21'));assert(!text.includes('lesson-hotspot'));assert.equal((text.match(/data-lesson-part=/g)||[]).length,L.lessons[i].parts.length);assert(!text.includes('일시 정지'));assert(!text.includes('setInterval'));}
L.bind(0);
const click=dataset=>handlers.click({target:{closest:()=>({dataset})}});
click({lessonStep:'1'});assert(html.includes('홀더 정렬'));assert(/data-lesson-step="1" aria-pressed="true"/.test(html));assert(/data-lesson-part="1" aria-pressed="true"/.test(html));
click({lessonStep:'2'});assert(html.includes('클램프 고정'));assert(/data-lesson-step="2" aria-pressed="true"/.test(html));
click({lessonPart:'3'});assert(html.includes('Notch·정렬 기준'));assert(/data-lesson-step="2" aria-pressed="true"/.test(html));
click({lessonMode:'principle'});assert.equal(mounted.at(-1).frame,2);click({lessonMode:'image'});assert(destroyed>0);assert(html.includes('wafer-tweezers.jpg'));assert(html.includes('원본 사진'));assert(!html.includes('assets-v21'));assert(!html.includes('lesson-hotspot'));
let prevented=false;handlers.keydown({key:'Home',preventDefault(){prevented=true},target:{closest:()=>({dataset:{lessonStep:'2'}})}});assert(prevented);assert(/data-lesson-step="0" aria-pressed="true"/.test(html));
console.log('PASS: manual steps, one button per component, no image overlays or AI imagery, actual photo credits, keyboard navigation and 2D lifecycle.');
