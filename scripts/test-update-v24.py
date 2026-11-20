from pathlib import Path
p=Path('test-timely-api-v16.mjs');s=p.read_text(encoding='utf-8')
s=s.replace("assert.deepEqual(d.models,['gpt-4.1-mini']);", "assert.deepEqual(d.models,['gpt-4.1-mini','gpt-5.3-codex','gpt-5.5-pro']);")
s='\n'.join(x for x in s.split('\n') if "model:'gpt-5.3-codex'}),{},fetcher);assert.equal(res.status,400)" not in x)
s=s[:s.index("for(const id of ['gpt-5-mini'")]+'''for(const id of ['gpt-5-mini','gpt-5.4-mini','gpt-6-luna','gpt-6.1-sol','gpt-5.3-codex','gpt-5.5-pro']){
 let body;res=await api(req('/api/timely/turn',{...turn,model:id,apiKey:secret},{'oai-authenticated-user-id':'modern-'+id}),{},async(url,opt)=>{assert.equal(url,TIMELY_BASE+'/responses');body=JSON.parse(opt.body);return new Response(JSON.stringify({model:id,status:'completed',output:[{type:'message',role:'assistant',content:[{type:'output_text',text:'{}'}]}],usage:{input_tokens:7,output_tokens:3,total_tokens:10}}));});
 assert.equal(res.status,200);assert.equal(body.model,id);assert.equal(body.reasoning_effort,undefined);assert.equal(body.max_completion_tokens,undefined);assert.equal(body.max_output_tokens,2048);assert.equal(body.store,false);assert(!body.messages);assert.equal(body.tools[0].type,'function');assert.equal(body.tools[0].name,'inspect_process');assert.equal(body.tools[0].function,undefined);assert.equal((await res.json()).model,id);
}
const responseOutput=[{type:'reasoning',id:'rs_1',summary:[],encrypted_content:'encrypted-test-state'},{type:'function_call',call_id:'fc_1',name:'inspect_process',arguments:'{"stage":3}'}];
res=await api(req('/api/timely/turn',{...turn,model:'gpt-6.1-sol',apiKey:secret},{'oai-authenticated-user-id':'state-first'}),{},async()=>new Response(JSON.stringify({output:responseOutput,status:'completed'})));
d=await res.json();assert.equal(d.message.tool_calls[0].id,'fc_1');assert.deepEqual(d.message.responses_output,responseOutput);
let nextPayload;res=await api(req('/api/timely/turn',{...turn,model:'gpt-6.1-sol',apiKey:secret,final:true,messages:[...turn.messages,d.message,{role:'tool',tool_call_id:'fc_1',content:'{"normal":false}'}]},{'oai-authenticated-user-id':'state-next'}),{},async(url,opt)=>{nextPayload=JSON.parse(opt.body);return new Response(JSON.stringify({output:[{type:'message',role:'assistant',phase:'final_answer',content:[{type:'output_text',text:'{}'}]}],status:'completed'}));});assert.equal(res.status,200);assert.deepEqual(nextPayload.input.slice(1,3),responseOutput);assert.deepEqual(nextPayload.input[3],{type:'function_call_output',call_id:'fc_1',output:'{"normal":false}'});assert.equal(nextPayload.tool_choice,'none');
let failureCalls=0;res=await api(req('/api/timely/turn',{...turn,model:'gpt-6.1-sol',apiKey:secret},{'oai-authenticated-user-id':'modern-failure'}),{},async()=>{failureCalls++;return new Response(JSON.stringify({error:{param:'reasoning',code:'unsupported_parameter',message:secret}}),{status:400});});assert.equal(res.status,400);assert.equal(failureCalls,1);const errorText=await res.text();assert(errorText.includes('/responses'));assert(!errorText.includes(secret));
console.log('PASS: GPT-5/6 Responses routing, flat function tools, stateless encrypted item replay, final tool suppression, bounded output, usage and no automatic generation retry.');
'''
p.write_text(s,encoding='utf-8')
p=Path('dist/timely-desk.js');s=p.read_text(encoding='utf-8').replace('data/timely-api-v23.md','data/timely-api-v24.md').replace('Chat Completions \ubaa8\ub378','OpenAI \ubaa8\ub378')
s=s.replace('esc(model)} \u00b7 \ucd5c\ub300', "esc(model)} \u00b7 ${/^(gpt-[56]|o[1-9])/.test(model)?'Responses API':'Chat Completions'} \u00b7 \ucd5c\ub300")
p.write_text(s,encoding='utf-8')
p=Path('dist/timely-agents.js');s=p.read_text(encoding='utf-8').replace('model:result.model,usage:', 'model:result.model,api_format:result.api_format||\'chat_completions\',usage:');p.write_text(s,encoding='utf-8')
