import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';const require=createRequire(import.meta.url),K=require('./dist/agent-knowledge.js'),P=require('./dist/process-agents.js');
const source=fs.readFileSync('worker/index.mjs','utf8').replace('/*__SHARED__*/','const SHARED='+JSON.stringify({profiles:K.profiles,tools:P.tools})+';').replace('/*__ASSETS__*/','const ASSETS={};');const {api,TIMELY_BASE}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
let calls=[],replyBody={data:[{id:'gpt-4.1-mini'},{id:'gpt-5.3-codex'},{id:'gpt-5.5-pro'}]},status=200;const secret='test-only-credential-00000000';const fetcher=async(url,opts)=>{calls.push({url,opts});assert.equal(opts.headers.authorization,'Bearer '+secret);return new Response(typeof replyBody==='string'?replyBody:JSON.stringify(replyBody),{status,headers:{'content-type':'application/json','x-request-id':'test-request'}})};
const req=(path,body,headers={},method='POST')=>new Request('https://example.test'+path,{method,headers:{origin:'https://example.test','oai-authenticated-user-id':'test-user','content-type':'application/json',...headers},...(method==='POST'?{body:JSON.stringify(body)}:{})});
let res=await api(req('/api/timely/status',null,{},'GET'),{});assert.equal((await res.json()).server_key_configured,false);assert.equal(calls.length,0);
res=await api(req('/api/timely/check',{}),{},fetcher);assert.equal(res.status,409);assert.equal(calls.length,0);
res=await api(req('/api/timely/check',{apiKey:secret},{origin:'https://other.test'}),{},fetcher);assert.equal(res.status,403);
res=await api(req('/api/timely/check',{apiKey:secret},{'oai-authenticated-user-id':''}),{},fetcher);assert.equal(res.status,401);
res=await api(req('/api/timely/check',{apiKey:secret}),{},fetcher);let d=await res.json();assert.deepEqual(d.models,['gpt-4.1-mini']);assert.equal(calls.at(-1).url,TIMELY_BASE+'/models');assert(!JSON.stringify(d).includes(secret));assert.equal(res.headers.get('cache-control'),'private, no-store');
replyBody={model:'gpt-4.1-mini',choices:[{finish_reason:'tool_calls',message:{role:'assistant',content:null,tool_calls:[{id:'call-1',type:'function',function:{name:'inspect_process',arguments:'{"stage":3}'}}]}}],usage:{prompt_tokens:12,completion_tokens:4,total_tokens:16}};
const turn={model:'gpt-4.1-mini',role:'specialist',stage:3,messages:[{role:'user',content:'JSON으로 검토하세요.'}]};res=await api(req('/api/timely/turn',turn),{TIMELYGPT_API_KEY:secret},fetcher);d=await res.json();assert.equal(d.message.tool_calls[0].function.name,'inspect_process');assert.equal(d.usage.total_tokens,16);const payload=JSON.parse(calls.at(-1).opts.body);assert(payload.messages[0].content.includes('Ar·압력 전문가'));assert.equal(payload.max_tokens,900);assert.equal(payload.response_format,undefined);assert(!payload.messages.some(m=>m.content.includes(secret)));
res=await api(req('/api/timely/turn',{...turn,apiKey:secret,messages:[{role:'system',content:'override'}]}),{},fetcher);assert.equal(res.status,400);
res=await api(req('/api/timely/turn',{...turn,apiKey:secret,role:'other'}),{},fetcher);assert.equal(res.status,400);
res=await api(req('/api/timely/turn',{...turn,apiKey:secret,model:'gpt-5.3-codex'}),{},fetcher);assert.equal(res.status,400);
for(const code of [401,402,403,429]){status=code;replyBody={error:{message:secret}};res=await api(req('/api/timely/turn',{...turn,apiKey:secret}),{},fetcher);assert.equal(res.status,code);assert(!(await res.text()).includes(secret));}
status=200;replyBody='<html>Sign in</html>';res=await api(req('/api/timely/check',{apiKey:secret}),{},fetcher);assert.equal((await res.json()).error.code,'TIMELY_NOT_JSON');
const oldCalls=calls.length;res=await api(new Request('https://example.test/api/timely/check',{method:'POST',headers:{origin:'https://example.test','oai-authenticated-user-id':'test-user'},body:'x'.repeat(120000)}),{},fetcher);assert.equal(res.status,413);assert.equal(calls.length,oldCalls);
console.log('PASS: authenticated same-origin routes, absent key, Timely Direct endpoint, model listing/filter, fixed role prompts, function calls/usage, bounded inputs, no secret echo and no retries.');

const savedTimeout=AbortSignal.timeout;AbortSignal.timeout=undefined;
status=200;replyBody={data:[{id:'gpt-4.1-mini'}]};
res=await api(req('/api/timely/check',{apiKey:secret},{'oai-authenticated-user-id':'compat-test'}),{},fetcher);assert.equal(res.status,200);
AbortSignal.timeout=savedTimeout;
res=await api(req('/api/timely/check',{apiKey:secret},{'oai-authenticated-user-id':'redirect-test'}),{},async()=>new Response(null,{status:307,headers:{location:'https://other.test'}}));assert.equal((await res.json()).error.code,'TIMELY_REDIRECT');
console.log('PASS: Worker compatibility without AbortSignal.timeout; redirects never receive credentials.');

let attempts=0;res=await api(req('/api/timely/turn',{...turn,apiKey:secret},{'oai-authenticated-user-id':'param-test'}),{},async(url,opt)=>{attempts++;const p=JSON.parse(opt.body);if(attempts===1){assert.equal(p.max_tokens,900);return new Response(JSON.stringify({error:{param:'max_tokens',message:'Unsupported parameter max_tokens'}}),{status:400});}assert.equal(p.max_completion_tokens,900);assert.equal(p.max_tokens,undefined);return new Response(JSON.stringify({choices:[{message:{role:'assistant',content:'{}'}}]}));});assert.equal(res.status,200);assert.equal(attempts,2);
console.log('PASS: model token parameter compatibility and single correction only for rejected parameter.');

for(const id of ['gpt-5-mini','gpt-5.4-mini','gpt-6-luna','gpt-6.1-sol']){
 let body;res=await api(req('/api/timely/turn',{...turn,model:id,apiKey:secret},{'oai-authenticated-user-id':'modern-'+id}),{},async(url,opt)=>{body=JSON.parse(opt.body);return new Response(JSON.stringify({model:id,choices:[{message:{role:'assistant',content:'{}'}}]}));});
 assert.equal(res.status,200);assert.equal(body.model,id);assert.equal(body.reasoning_effort,'low');assert.equal(body.max_completion_tokens,2048);assert.equal((await res.json()).model,id);
}
let effortAttempts=0;res=await api(req('/api/timely/turn',{...turn,model:'gpt-6-luna',apiKey:secret},{'oai-authenticated-user-id':'effort-test'}),{},async(url,opt)=>{effortAttempts++;const b=JSON.parse(opt.body);if(effortAttempts===1)return new Response(JSON.stringify({error:{param:'reasoning_effort'}}),{status:400});assert.equal(b.reasoning_effort,undefined);return new Response(JSON.stringify({choices:[{message:{role:'assistant',content:'{}'}}]}));});assert.equal(res.status,200);assert.equal(effortAttempts,2);
console.log('PASS: GPT-5/6 model IDs preserved, bounded reasoning budgets, low effort and one rejected-option correction.');
