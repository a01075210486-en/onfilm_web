(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory(require('./engine.js'));else root.PVDLearning=factory(root.PVD)})(globalThis,function(P){
'use strict';
const features=[['offset',1,'편심','mm',.1],['base',2,'베이스 압력','Torr',5e-7],['pressure',3,'증착 압력','mTorr',.03],['rf',4,'반사 전력','W',.3],['time',5,'유효 노출','s',5],['rpm',5,'회전','rpm',.15],['standard',6,'표준 시편 오차','nm',.2]];
function values(r){const m=P.metrics(r);return {offset:r.mounting.offset_mm,base:r.base_pressure_Torr,pressure:m.pressure_mTorr,rf:m.rf_reflected_W,time:m.effective_s,rpm:m.rotation_rpm,standard:m.standard_error_nm}}
function assess(run,history){const past=history.filter(r=>r.id!==run.id&&r.chamber===run.chamber&&r.recipe_id===run.recipe_id&&r.completed_at<run.started_at).sort((a,b)=>a.completed_at.localeCompare(b.completed_at));const reference=past.filter(r=>{const d=P.diagnose(r,[]);return d.quality==='PASS'&&!d.candidates.length&&d.metrics.coverage>=.95}).slice(-40);const v=values(run),n=reference.length;
const rows=features.map(([key,stage,name,unit,floor])=>{const a=reference.map(r=>values(r)[key]).filter(Number.isFinite),mean=P.avg(a),sigma=Math.max(P.sd(a),floor),z=n>=8&&Number.isFinite(v[key])?(v[key]-mean)/sigma:null;return {key,stage,name,unit,value:v[key],mean,sigma,z,abnormal:z!==null&&Math.abs(z)>3}});
return {n,eligible:past.length,reference_ids:reference.map(r=>r.id),rows,status:n<8?'기준 이력 부족':P.metrics(run).coverage<.8?'센서 결측 · 판단 보류':rows.some(r=>r.abnormal)?'공정 신호 이탈 감지':'학습 기준 범위',version:'normal-baseline-1',method:'과거 동일 챔버·레시피 중 규격 PASS + 규칙 신호 정상 + 커버리지 ≥95%인 최근 40개로 평균·표준편차 갱신. 최소 8개, |z|>3. 척도 하한은 교육용 가정. 원인 분류 확률이 아님.'};}
return {assess,values,features};
});
