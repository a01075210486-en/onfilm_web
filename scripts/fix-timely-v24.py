from pathlib import Path
p=Path('worker/index.mjs')
s=p.read_text(encoding='utf-8')
s=s.replace("return out;});}\nfunction providerError", "if(m.role==='assistant'&&m.responses_output)out.responses_output=cleanOutput(m.responses_output);return out;});}\nfunction providerError")
pos=s.index('function providerError')
s=s[:pos]+'''// Replay only provider response item types, never arbitrary instructions or tools.
function cleanOutput(items){
 if(!Array.isArray(items)||items.length>16)throw new ApiError('INVALID_RESPONSE_STATE','Invalid response state');
 return items.map(x=>{
  if(x.type==='reasoning'&&typeof x.encrypted_content==='string'&&x.encrypted_content.length<=120000)return {type:'reasoning',...(typeof x.id==='string'?{id:x.id.slice(0,120)}:{}),summary:[],encrypted_content:x.encrypted_content};
  if(x.type==='function_call'&&typeof x.call_id==='string'&&typeof x.name==='string'&&typeof x.arguments==='string')return {type:x.type,call_id:x.call_id.slice(0,120),name:x.name.slice(0,80),arguments:x.arguments.slice(0,6000)};
  if(x.type==='message'&&x.role==='assistant'&&Array.isArray(x.content))return {type:'message',role:'assistant',...(x.phase==='commentary'||x.phase==='final_answer'?{phase:x.phase}:{}),content:x.content.filter(c=>c.type==='output_text'&&typeof c.text==='string').map(c=>({type:'output_text',text:c.text.slice(0,30000),annotations:[]}))};
  throw new ApiError('INVALID_RESPONSE_STATE','Invalid response state item');
 });
}
function responseInput(messages){return messages.flatMap(m=>{
 if(m.role==='tool')return [{type:'function_call_output',call_id:m.tool_call_id,output:m.content}];
 if(m.responses_output)return m.responses_output;
 const items=m.content?[{role:m.role,content:m.content}]:[];
 for(const t of m.tool_calls||[])items.push({type:'function_call',call_id:t.id,name:t.function.name,arguments:t.function.arguments});
 return items;
});}
async function responsesTurn(model,config,messages,body,key,fetcher){
 const payload={model,instructions:config.system,input:responseInput(messages),store:false,stream:false,max_output_tokens:2048,reasoning:{effort:'low'}};
 if(config.tools.length){payload.tools=config.tools.map(t=>({type:'function',...t.function,strict:false}));payload.tool_choice=body.final===true?'none':'auto';}
 const {data,requestId}=await upstream('/responses',key,{method:'POST',body:JSON.stringify(payload)},fetcher);
 if(!Array.isArray(data.output))throw new ApiError('TIMELY_BAD_RESPONSE','Missing Responses output',502);
 const output=cleanOutput(data.output.filter(x=>x.type!=='reasoning'||x.encrypted_content));
 const calls=output.filter(x=>x.type==='function_call');
 if(calls.length>6||calls.some(t=>!config.tools.some(x=>x.function.name===t.name)))throw new ApiError('INVALID_TOOL_RESPONSE','Invalid function response',502);
 const content=output.filter(x=>x.type==='message').flatMap(x=>x.content).map(x=>x.text).join('');
 const message={role:'assistant',content:content||null,responses_output:output};
 if(calls.length)message.tool_calls=calls.map(t=>({id:t.call_id,type:'function',function:{name:t.name,arguments:t.arguments}}));
 const u=data.usage||{};
 return reply({message,finish_reason:data.status==='incomplete'?'length':calls.length?'tool_calls':'stop',model:typeof data.model==='string'?data.model:model,api_format:'responses',usage:{prompt_tokens:Number(u.input_tokens)||0,completion_tokens:Number(u.output_tokens)||0,total_tokens:Number(u.total_tokens)||0},request_id:requestId});
}
''' +s[pos:]
s=s.replace("const param=allowed.find(x=>info.error?.param===x||raw.includes(x));", "const param=allowed.includes(info.error?.param)?info.error.param:allowed.find(x=>raw.includes(x));")
s=s.replace("'messages','model'];", "'messages','model','reasoning','max_output_tokens','input'];")
s=s.replace(" throw err;\n}", " const safeCode=String(info.error?.code||info.error?.type||'').replace(/[^a-zA-Z0-9_.-]/g,'').slice(0,60);\n console.error(JSON.stringify({event:'timely_rejected',path,status:response.status,param:param||null,provider_code:safeCode}));\n err.message+=' ['+path+(safeCode?' / '+safeCode:'')+']';\n throw err;\n}")
s=s.replace("responsesOnly=['gpt-5.5-pro','gpt-5.3-codex']", "responsesOnly=[]")
s=s.replace("||['gpt-5.5-pro','gpt-5.3-codex'].includes(model)", "")
s=s.replace("messages=cleanMessages(body.messages),payload=", "messages=cleanMessages(body.messages);if(/^(gpt-[56]|o[1-9])/.test(model))return await responsesTurn(model,config,messages,body,key,fetcher);const payload=")
s=s.replace("if(reasoning)payload.reasoning_effort='low';", "")
p.write_text(s,encoding='utf-8')
for name in ['dist/index.html']:
 p=Path(name);p.write_text(p.read_text(encoding='utf-8').replace('timely-desk.js?v23.0','timely-desk.js?v24.0').replace('timely-agents.js?v23.0','timely-agents.js?v24.0'),encoding='utf-8')
