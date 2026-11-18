const assert=require('assert'),fs=require('fs'),P=require('./engine.js');
process.chdir(__dirname);
const history=Array.from({length:48},(_,i)=>P.generateRun(i+1).run);
for(const k of ['mount','vacuum','gas','rf','shutter','rotation','target','metrology']){const r=P.generateRun(51,{faults:[k]}).run,d=P.diagnose(r,history);assert(d.candidates.some(c=>c.key===k),`${k} not traced`);assert(d.quality==='HOLD');assert(!JSON.stringify(r).includes('injected_faults'));assert.equal(r.metrology.points.length,21);const dep=r.stages[4];assert(r.readings.filter(x=>x.stage===5).every(x=>x.t_s>=dep.start_s&&x.t_s<dep.end_s));}
const unknown=P.diagnose(P.generateRun(55,{faults:['unknown']}).run,history);assert(unknown.verdict.includes('미확정'));assert.equal(unknown.candidates.length,0);
const missing=P.diagnose(P.generateRun(55,{faults:['rf','missing']}).run,history);assert(missing.verdict.includes('보류'));assert(missing.metrics.coverage<.8);
const mix=P.diagnose(P.generateRun(55,{faults:['rf','rotation']}).run,history);assert(mix.candidates.some(c=>c.key==='rf')&&mix.candidates.some(c=>c.key==='rotation'));
const a=P.generateRun(51,{faults:['shutter']});assert.equal(P.metrics(a.run).effective_s,900);assert.equal(P.metrics(P.generateRun(51).run).effective_s,1000);
assert.deepStrictEqual(P.generateRun(51),P.generateRun(51));
const future=P.generateRun(900).run;assert.equal(P.diagnose(history[0],[...history,future]).baseline_n,0);
const canonical=JSON.parse(fs.readFileSync('output/canonical/runs.json'));assert.equal(canonical.length,160);assert(canonical.every(r=>r.readings.length>=321));
const manifest=JSON.parse(fs.readFileSync('output/manifest.json'));assert(manifest.quarantined>0);assert.equal(manifest.accepted_records+manifest.quarantined,manifest.raw_records);
const effect=JSON.parse(fs.readFileSync('output/reports/intervention_effect.json'));assert.equal(effect.wrong_verdict,'not_resolved');assert.equal(effect.verdict,'resolved_in_synthetic_demo');
console.log('PASS: 8 fault families, mixed/unknown/missing, exposure, deterministic generation, no future baselines, raw-parser quarantine, intervention outcomes.');
