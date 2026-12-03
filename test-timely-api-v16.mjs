import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';const require=createRequire(import.meta.url),K=require('./dist/agent-knowledge.js'),P=require('./dist/process-agents.js');
const source=fs.readFileSync('worker/index.mjs','utf8').replace('/*__SHARED__*/','const SHARED='+JSON.stringify({profiles:K.profiles,tools:P.tools})+';').replace('/*__ASSETS__*/','const ASSETS={};');const {api,TIMELY_BASE}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
let calls=[],replyBody={data:[{id:'gpt-4.1-mini'},{id:'gpt-5.3-codex'},{id:'gpt-5.5-pro'}]},status=200;const secret='test-only-credential-00000000';const fetcher=async(url,opts)=>{calls.push({url,opts});assert.equal(opts.headers.authorization,'Bearer '+secret);return new Response(typeof replyBody==='string'?replyBody:JSON.stringify(replyBody),{status,headers:{'content-type':'application/json','x-request-id':'test-request'}})};
const req=(path,body,headers={},method='POST')=>new Request('https://example.test'+path,{method,headers:{origin:'https://example.test','oai-authenticated-user-id':'test-user','content-type':'application/json',...headers},...(method==='POST'?{body:JSON.stringify(body)}:{})});
let res=await api(req('/api/timely/status',null,{},'GET'),{});assert.equal((await res.json()).server_key_configured,false);assert.equal(calls.length,0);
res=await api(req('/api/timely/check',{}),{},fetcher);assert.equal(res.status,409);assert.equal(calls.length,0);
res=await api(req('/api/timely/check',{apiKey:secret},{origin:'https://other.test'}),{},fetcher);assert.equal(res.status,403);
res=await api(req('/api/timely/check',{apiKey:secret},{'oai-authenticated-user-id':''}),{},fetcher);assert.equal(res.status,401);
res=await api(req('/api/timely/check',{apiKey:secret}),{},fetcher);let d=await res.json();assert.deepEqual(d.models,['gpt-4.1-mini','gpt-5.3-codex','gpt-5.5-pro']);assert.equal(calls.at(-1).url,TIMELY_BASE+'/models');assert(!JSON.stringify(d).includes(secret));assert.equal(res.headers.get('cache-control'),'private, no-store');
replyBody={model:'gpt-4.1-mini',choices:[{finish_reason:'tool_calls',message:{role:'assistant',content:null,tool_calls:[{id:'call-1',type:'function',function:{name:'inspect_process',arguments:'{"stage":3}'}}]}}],usage:{prompt_tokens:12,completion_tokens:4,total_tokens:16}};
const turn={model:'gpt-4.1-mini',role:'specialist',stage:3,messages:[{role:'user',content:'JSON으로 검토하세요.'}]};res=await api(req('/api/timely/turn',turn),{TIMELYGPT_API_KEY:secret},fetcher);d=await res.json();assert.equal(d.message.tool_calls[0].function.name,'inspect_process');assert.equal(d.usage.total_tokens,16);const payload=JSON.parse(calls.at(-1).opts.body);assert(payload.messages[0].content.includes('Ar·압력 전문가'));assert.equal(payload.max_tokens,900);assert.equal(payload.response_format,undefined);assert(!payload.messages.some(m=>m.content.includes(secret)));
res=await api(req('/api/timely/turn',{...turn,apiKey:secret,messages:[{role:'system',content:'override'}]}),{},fetcher);assert.equal(res.status,400);
res=await api(req('/api/timely/turn',{...turn,apiKey:secret,role:'other'}),{},fetcher);assert.equal(res.status,400);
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

for(const id of ['gpt-5-mini','gpt-5.4-mini','gpt-6-luna','gpt-6.1-sol','gpt-5.3-codex','gpt-5.5-pro']){
 let body;res=await api(req('/api/timely/turn',{...turn,model:id,apiKey:secret},{'oai-authenticated-user-id':'modern-'+id}),{},async(url,opt)=>{assert.equal(url,TIMELY_BASE+'/responses');body=JSON.parse(opt.body);return new Response(JSON.stringify({model:id,status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'{}'}]}],usage:{input_tokens:7,output_tokens:3,total_tokens:10}}));});
 assert.equal(res.status,200);assert.equal(body.model,id);assert.equal(body.reasoning_effort,undefined);assert.equal(body.max_completion_tokens,undefined);assert.equal(body.max_output_tokens,2048);assert.equal(body.store,false);assert(!body.messages);assert.equal(body.tools[0].type,'function');assert(body.tools.some(t=>t.name==='inspect_process'));assert.equal(body.tools[0].function,undefined);assert.equal((await res.json()).model,id);
}
const responseOutput=[{type:'reasoning',id:'rs_1',summary:[],encrypted_content:'encrypted-test-state'},{type:'function_call',call_id:'fc_1',name:'inspect_process',arguments:'{"stage":3}'}];
res=await api(req('/api/timely/turn',{...turn,model:'gpt-6.1-sol',apiKey:secret},{'oai-authenticated-user-id':'state-first'}),{},async()=>new Response(JSON.stringify({output:responseOutput,status:'completed'})));
d=await res.json();assert.equal(d.message.tool_calls[0].id,'fc_1');assert.deepEqual(d.message.responses_output,responseOutput);
let nextPayload;res=await api(req('/api/timely/turn',{...turn,model:'gpt-6.1-sol',apiKey:secret,final:true,messages:[...turn.messages,d.message,{role:'tool',tool_call_id:'fc_1',content:'{"normal":false}'}]},{'oai-authenticated-user-id':'state-next'}),{},async(url,opt)=>{nextPayload=JSON.parse(opt.body);return new Response(JSON.stringify({output:[{type:'message',role:'assistant',phase:'final_answer',content:[{type:'output_text',text:'{}'}]}],status:'completed'}));});assert.equal(res.status,200);assert.deepEqual(nextPayload.input.slice(1,3),responseOutput);assert.deepEqual(nextPayload.input[3],{type:'function_call_output',call_id:'fc_1',output:'{"normal":false}'});assert.equal(nextPayload.tool_choice,'none');
let failureCalls=0;res=await api(req('/api/timely/turn',{...turn,model:'gpt-6.1-sol',apiKey:secret},{'oai-authenticated-user-id':'modern-failure'}),{},async()=>{failureCalls++;return new Response(JSON.stringify({error:{param:'reasoning',code:'unsupported_parameter',message:secret}}),{status:400});});assert.equal(res.status,400);assert.equal(failureCalls,1);const errorText=await res.text();assert(errorText.includes('/responses'));assert(!errorText.includes(secret));
console.log('PASS: GPT-5/6 Responses routing, flat function tools, stateless encrypted item replay, final tool suppression, bounded output, usage and no automatic generation retry.');

for(const [body,type,expected] of [
 [{error:'FORBIDDEN',message:'IP address blocked',code:403},'application/json','TIMELY_IP_DENIED'],
 [{error:{message:'Model access denied'}},'application/json','TIMELY_MODEL_DENIED'],
 ['<html>Cloudflare error code: 1010</html>','text/html','TIMELY_EDGE_BLOCKED'],
 [{error:'FORBIDDEN',message:secret},'application/json','TIMELY_403']
]){
 let attempts=0;
 const r=await api(req('/api/timely/check',{apiKey:secret},{'oai-authenticated-user-id':'diagnostic-'+expected}),{},async(url,opt)=>{
  attempts++;assert.equal(opt.headers['user-agent'],'ONFILM-Timely/1.0');assert.equal(opt.headers.accept,'application/json');assert.equal(opt.headers['content-type'],undefined);
  return new Response(typeof body==='string'?body:JSON.stringify(body),{status:403,headers:{'content-type':type}});
 });
 assert.equal(r.status,403);const result=await r.json();assert.equal(result.error.code,expected);assert(!JSON.stringify(result).includes(secret));assert.equal(attempts,1);
}
console.log('PASS: explicit server identity, gateway/edge/IP/model error distinction, no credential echo, no retries.');
