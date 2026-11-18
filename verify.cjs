const fs=require('fs'),vm=require('vm'),assert=require('assert');
const code=fs.readFileSync('dist/app.js','utf8');
const data=code.slice(code.indexOf('// Deterministic'),code.indexOf("let filter="));
const result=vm.runInNewContext(data+`;({runs,seed})`);
assert.equal(result.seed,20261118);assert.equal(result.runs.length,36);
assert.equal(result.runs.reduce((s,r)=>s+r.points.length,0),324);
for(const r of result.runs){assert(r.points.every(Number.isFinite));assert(Math.abs(r.mean-r.points.reduce((a,b)=>a+b)/9)<1e-9);assert.equal(r.seconds,600)}
const average=a=>a.reduce((s,r)=>s+r.mean,0)/a.length;
const bad=result.runs.filter(r=>r.chamber==='A'&&r.n>=7&&r.n<=12);
const control=result.runs.filter(r=>r.chamber==='B');
assert(average(bad)<94);assert(average(control)>98);assert(bad.every(r=>r.reflected>20));
const html=fs.readFileSync('dist/index.html','utf8');
for(const m of html.matchAll(/href="#([^"]+)"/g))assert(html.includes(`id="${m[1]}"`),'Broken anchor '+m[1]);
assert(fs.statSync('dist/assets/circuit.jpg').size>10000);
console.log('PASS: 36 deterministic runs, 324 points, averages, RF scenario, local anchors, image asset.');
