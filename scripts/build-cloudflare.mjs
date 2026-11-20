import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
process.chdir(root);
const require=createRequire(import.meta.url);
const K=require('../dist/agent-knowledge.js'),P=require('../dist/process-agents.js');
const out=path.join(root,'.cloudflare-build');
fs.mkdirSync(path.join(out,'public'),{recursive:true});
// Copy static content only. Sites server bundles and hosting metadata are excluded.
function copy(from,to){
 for(const entry of fs.readdirSync(from,{withFileTypes:true})){
  if(entry.name.startsWith('.')||entry.name==='server')continue;
  const source=path.join(from,entry.name),target=path.join(to,entry.name);
  if(entry.isDirectory()){fs.mkdirSync(target,{recursive:true});copy(source,target);}
  else if(entry.isFile())fs.copyFileSync(source,target);
 }
}
copy(path.join(root,'dist'),path.join(out,'public'));
let source=fs.readFileSync('worker/index.mjs','utf8');
const guardStart=source.indexOf('function guard(request)'),guardEnd=source.indexOf('function cleanMessages(',guardStart);
if(guardStart<0||guardEnd<0)throw Error('Sites guard source changed; review Cloudflare adapter');
source=source.slice(0,guardStart)+`// Cloudflare is BYOK: keyFor() requires each request's own Timely key.
function guard(request){
 if(request.headers.get('origin')!==new URL(request.url).origin)throw new ApiError('ORIGIN_DENIED','홈페이지에서 요청을 실행하세요.',403);
 const minute=Math.floor(Date.now()/60000),id=request.headers.get('cf-connecting-ip')||'local',k=id+':'+minute,n=(rates.get(k)||0)+1;
 rates.set(k,n);if(rates.size>200)for(const old of rates.keys())if(!old.endsWith(':'+minute))rates.delete(old);
 if(n>30)throw new ApiError('LOCAL_RATE_LIMIT','요청이 많습니다. 잠시 후 다시 시도하세요.',429);
}
`+source.slice(guardEnd);
source=source.replace('/*__SHARED__*/','const SHARED='+JSON.stringify({profiles:K.profiles,tools:P.tools})+';').replace('/*__ASSETS__*/','');
const entry=source.indexOf('export default {');if(entry<0)throw Error('Worker entrypoint missing');
source=source.slice(0,entry)+`export default {async fetch(request,env){
 const url=new URL(request.url);
 // Deliberately omit TIMELYGPT_API_KEY. A public deployment must not spend a shared key.
 if(url.pathname.startsWith('/api/'))return api(request,{TIMELY_MODEL:env.TIMELY_MODEL});
 if(url.pathname==='/favicon.ico'){url.pathname='/favicon.svg';return env.ASSETS.fetch(new Request(url,request));}
 return env.ASSETS.fetch(request);
}};
`;
fs.writeFileSync(path.join(out,'worker.mjs'),source);
console.log(JSON.stringify({target:'Cloudflare Workers + Static Assets',worker_bytes:Buffer.byteLength(source),static_directory:'.cloudflare-build/public',authentication:'per-request Timely API key; no shared server key'}));
