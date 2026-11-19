const assert=require('node:assert/strict'),F=require('./dist/lab-model.js'),A=require('./dist/asset-monitor.js');
assert.equal(A.assets.length,14);assert(A.inspect(null).every(x=>x.status==='unknown'));
const target={mount:'HOLDER-01',surface:'SURFACE-01',vacuum:'PUMP-01',mfc:'MFC-Ar-01',pressure:'APC-01',rf:'RF-GEN-01',shutter:'SHUTTER-01',timer:'TIMER-01',rotation:'ROT-01',coordinate:'XY-STAGE-01',metrology:'ELLIP-01'};
for(const [key,id] of Object.entries(target)){const run=A.demo(key,F),observations=A.inspect(run);assert.equal(observations.find(x=>x.id===id).status,'attention',key);assert.equal(run.stages.length,6);assert.equal(run.points.length,25);assert(run.equipment_context.simulation);}
const normal=A.demo('normal',F);assert(!A.inspect(normal).some(x=>x.status==='attention'));assert.equal(A.inspect(normal).find(x=>x.id==='XY-STAGE-01').status,'unknown');assert.equal(A.inspect(normal).find(x=>x.id==='VAC-GAUGE-01').status,'unknown');
// Same observation must produce same evidence regardless of any hidden generator truth.
const observed=A.demo('mfc',F),before=A.inspect(observed);observed.ground_truth={fault:'whatever',stage:1};assert.deepEqual(A.inspect(observed),before);
assert.equal(A.demo('coordinate',F).metrics.mean_nm,normal.metrics.mean_nm);assert.equal(A.demo('mfc',F).metrics.mean_nm,normal.metrics.mean_nm);
const recipeChange=F.generate({duration:1500},1);assert(!recipeChange.metrics.pass);assert(!A.inspect(recipeChange).some(x=>x.status==='attention'));
console.log('PASS: 14 assets, 11 anomaly scenarios, missing data, no truth leakage, isolated telemetry coupling, quality HOLD != equipment fault.');
