/* ONFILM educational simulator v2. Synthetic, not an equipment controller. */
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.PVD=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION='2.0.0',SEED=20261118;
const recipe={id:'SIO2-RF-150',wafer_mm:150,target_material:'SiO2',target_inch:3,rf_W:150,pressure_mTorr:3.5,ar_sccm:20,rotation_rpm:20,distance_mm:100,deposition_s:1000,target_nm:100,tolerance_nm:5,max_U_pct:5,rate_nm_s:0.1,bias_W:0,heating:false};
const stageNames=['장입','진공 형성','Ar 주입','플라즈마·조건화','증착','두께 계측'];
const candidates={mount:{stage:1,asset:'HOLDER-01',name:'장입·홀더 위치',action:'동일 wafer 방향으로 재장착 후 두께 맵 비교'},vacuum:{stage:2,asset:'VAC-PUMP / SEAL',name:'진공·배기 상태',action:'게이지·누설·펌프를 독립 점검하고 배기 및 막 특성을 재검증'},gas:{stage:3,asset:'MFC-Ar / APC-01',name:'Ar·압력 제어',action:'독립 유량/압력 교정 및 스로틀 응답 확인'},rf:{stage:4,asset:'RF-GEN / MATCH-01',name:'RF 매칭·출력 안정성',action:'매칭 네트워크 점검 후 같은 레시피 대조 run 비교'},shutter:{stage:5,asset:'SHUTTER-01',name:'셔터·유효 증착 시간',action:'개방 피드백·타이머 동기 점검 후 실제 노출 시간 확인'},rotation:{stage:5,asset:'ROT-MOTOR-01',name:'기판 회전',action:'회전 인코더·구동부 점검 후 방향별 두께 분포 확인'},target:{stage:5,asset:'TARGET-SiO2',name:'타깃·증착률 변화',action:'침식·장착·냉각 점검, RF/압력 고정 대조 run 수행'},metrology:{stage:6,asset:'ELLIP-01 / MODEL',name:'계측·광학 모델',action:'표준 시편·층 모델 재확인 후 동일 위치 재측정'}};
const round=(v,d=3)=>Number(v.toFixed(d));
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:NaN;
const sd=a=>a.length>1?Math.sqrt(a.reduce((s,x)=>s+(x-avg(a))**2,0)/(a.length-1)):0;
function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
function normal(random){return Math.sqrt(-2*Math.log(Math.max(random(),1e-12)))*Math.cos(2*Math.PI*random())}
function time(start,s){return new Date(new Date(start).getTime()+s*1000).toISOString()}
const coords=[[0,0]];for(const r of [25,50])for(let k=0;k<8;k++)coords.push([round(r*Math.cos(k*Math.PI/4)),round(r*Math.sin(k*Math.PI/4))]);for(const [x,y]of [[65,0],[-65,0],[0,65],[0,-65]])coords.push([x,y]);
function generateRun(index,options={}){
 const random=rng(SEED+index*7919+(options.seedOffset||0)),noise=(s=1)=>normal(random)*s;
 const chamber=index%2?'A':'B',n=Math.floor((index-1)/2)+1,day=Math.floor((n-1)/4),slot=(n-1)%4;
 const start=options.start||new Date(Date.UTC(2026,9,19+day,slot*3+0,chamber==='A'?0:10)).toISOString();
 const id=`PVD-${chamber}-${String(n).padStart(5,'0')}`,wafer=`WF-${chamber}-${String(n).padStart(5,'0')}`;
 const faults=(options.faults||[]).filter(x=>x!=='normal'),has=x=>faults.includes(x);
 const pumpDuration=has('vacuum')?1080:720,plasmaDuration=780,depStart=180+pumpDuration+90+plasmaDuration,depEnd=depStart+1000,metaStart=depEnd+900;
 const stages=[{stage:1,start_s:0,end_s:180},{stage:2,start_s:180,end_s:180+pumpDuration},{stage:3,start_s:180+pumpDuration,end_s:270+pumpDuration},{stage:4,start_s:270+pumpDuration,end_s:depStart},{stage:5,start_s:depStart,end_s:depEnd},{stage:6,start_s:metaStart,end_s:metaStart+240}].map(s=>({...s,name:stageNames[s.stage-1],start:time(start,s.start_s),end:time(start,s.end_s)}));
 const mounting={offset_mm:round(has('mount')?2.8+noise(.15):Math.abs(noise(.15))),tilt_deg:round(has('mount')?.8+noise(.04):Math.abs(noise(.03))),orientation_deg:0,holder:'HOLDER-01',wafer_mm:150,edge_exclusion_mm:5,preclean:'qualified-clean-dry',operator:`OP-${n%3+1}`};
 const basePressure=has('vacuum')?3.2e-5*(1+noise(.04)):3.8e-6*(1+noise(.08));
 const target={id:`SIO2-${chamber}-01`,lot:chamber==='A'&&n>=35?'LOT-Y':'LOT-X',used_kWh:round(2+n*.04+(has('target')?8:0)),erosion_mm:round(has('target')?4.1+noise(.1):1.4+n*.004+noise(.05)),cooling_L_min:round(3+noise(.06))};
 const readings=[],events=[];const ev=(s,type,value)=>events.push({id:`${id}-E${events.length+1}`,run_id:id,wafer_id:wafer,t_s:s,time:time(start,s),type,value});
 for(const s of stages){ev(s.start_s,'STAGE_START',s.stage);ev(s.end_s,'STAGE_END',s.stage)}
 for(let s=0;s<=pumpDuration;s+=30)readings.push({stage:2,t_s:180+s,dt_s:30,pressure_Torr:round(basePressure+(0.008-basePressure)*Math.exp(-s/(has('vacuum')?145:75)),9),pump_pct:100});
 const gasStart=180+pumpDuration;
 for(let s=0;s<90;s+=5)readings.push({stage:3,t_s:gasStart+s,dt_s:5,ar_sp_sccm:20,ar_pv_sccm:round(20+noise(.12)),pressure_mTorr:round((has('gas')?4.6:3.5)*(1-Math.exp(-(s+5)/12))+noise(.015)),throttle_pct:round((has('gas')?18:42)+noise(.5))});
 const plasmaStart=gasStart+90;
 for(let s=0;s<plasmaDuration;s+=10){const fwd=Math.min(150,50+s/6);readings.push({stage:4,t_s:plasmaStart+s,dt_s:10,rf_forward_W:round(fwd+noise(.3)),rf_reflected_W:round(has('rf')?20+noise(1.5):Math.max(.2,2+noise(.3))),shutter_open:0,rotation_rpm:round(20+noise(.1))})}
 let integral=0,openTime=0;ev(plasmaStart,'RF_ON',1);ev(depStart,'DEPOSITION_TIMER_START',1);
 const openAt=has('shutter')?depStart+100:depStart;ev(openAt,'SHUTTER_OPEN_FEEDBACK',1);ev(depEnd,'SHUTTER_CLOSE_FEEDBACK',0);
 for(let t=depStart;t<depEnd;t+=5){const rfOn=!(has('rf')&&t>=depStart+470&&t<depStart+485),open=t>=openAt;const fwd=rfOn?150+noise(.4):0;const ref=rfOn?Math.max(.1,(has('rf')?25:2)+noise(has('rf')?2:.3)):0;const pressure=(has('gas')?4.6:3.5)+noise(has('gas')?.12:.025);const rpm=has('rotation')?Math.max(0,1.5+noise(.4)):20+noise(.12);
 const physicalRate=.1*Math.pow(Math.max(0,(fwd-ref)/148),.8)*Math.exp(-.18*(pressure-3.5))*(has('target')?.86:1)*(has('vacuum')?.94:1)*(has('unknown')?.91:1)*(chamber==='B'?1.005:1)*(1+noise(.003));
 if(open&&rfOn){integral+=physicalRate*5;openTime+=5}
 const row={stage:5,t_s:t,dt_s:5,rf_forward_W:round(fwd),rf_reflected_W:round(ref),rf_on:rfOn?1:0,pressure_mTorr:round(pressure),ar_sp_sccm:20,ar_pv_sccm:round(20+noise(.1)),throttle_pct:round((has('gas')?18:42)+noise(.5)),rotation_sp_rpm:20,rotation_rpm:round(rpm),shutter_open:open?1:0,substrate_C:round(25+12*(t-depStart)/1000+noise(.2))};
 // Missing telemetry is explicit; never replace it by zero. An independent event remains available.
 if(index%11===0&&t>=depStart+300&&t<depStart+325)row.rf_reflected_W=null;
 if(has('missing')&&t>=depStart+80&&t<depStart+920){row.rf_reflected_W=null;row.pressure_mTorr=null;row.rotation_rpm=null}
 readings.push(row)
 }
 if(has('rf')){ev(depStart+470,'RF_OFF',0);ev(depStart+485,'RF_ON',1)}ev(depEnd,'RF_RAMPDOWN',1);ev(depEnd+600,'RF_OFF',0);ev(depEnd+900,'UNLOAD_COMPLETE',1);
 const runVariation=1+noise(.003);integral*=runVariation;
 const points=coords.map(([x,y],i)=>{const radial=(x*x+y*y)/(65*65),pattern=1+.015*(radial-.5)+(has('rotation')?.13*x/65:0)+(has('mount')?.11*y/65:0);const actual=integral*pattern;const bias=has('metrology')?-8.5:0;return {point_id:i+1,x_mm:x,y_mm:y,thickness_nm:round(actual+bias+noise(.22)),repeat_nm:round(actual+bias+noise(.22)),n_632nm:round((has('metrology')?1.415:1.46)+noise(.002),4),fit_mse:round(.8+Math.abs(noise(.25))),model:has('metrology')?'Cauchy-v2-unqualified':'Si-SiO2-native-v1'}});
 const metrology={instrument:'ELLIP-01',measured_at:time(start,metaStart+240),model:points[0].model,standard_expected_nm:100,standard_measured_nm:round(100+(has('metrology')?-8.5:0)+noise(.18)),independent_nm:(has('metrology')||index%7===0)?round(integral+noise(.35)):null,points};
 const run={id,wafer_id:wafer,chamber,sequence:n,simulation:true,recipe_id:recipe.id,started_at:start,completed_at:time(start,metaStart+240),stages,mounting,target,base_pressure_Torr:readings.filter(r=>r.stage===2).at(-1).pressure_Torr,readings,events:events.sort((a,b)=>a.t_s-b.t_s),metrology};
 return {run,truth:{run_id:id,injected_faults:faults,integrated_center_nm:round(integral),physical_exposure_s:openTime}};
}
function metrics(run){const p=run.metrology.points.map(p=>p.thickness_nm),m=avg(p);const dep=run.readings.filter(x=>x.stage===5),finite=(k,rows=dep)=>rows.map(x=>x[k]).filter(Number.isFinite),exposure=dep.reduce((s,r)=>s+(r.shutter_open&&r.rf_on?r.dt_s:0),0);const covered=dep.filter(r=>Number.isFinite(r.rf_reflected_W)&&Number.isFinite(r.pressure_mTorr)&&Number.isFinite(r.rotation_rpm)).length/dep.length;
 return {mean_nm:m,U_pct:100*(Math.max(...p)-Math.min(...p))/(2*m),error_nm:m-recipe.target_nm,effective_s:exposure,rate_nm_s:m/exposure,rf_reflected_W:avg(finite('rf_reflected_W')),rf_forward_W:avg(finite('rf_forward_W')),pressure_mTorr:avg(finite('pressure_mTorr')),pressure_sd:sd(finite('pressure_mTorr')),rotation_rpm:avg(finite('rotation_rpm')),coverage:covered,repeat_sd_nm:Math.sqrt(avg(run.metrology.points.map(p=>(p.thickness_nm-p.repeat_nm)**2))/2),standard_error_nm:run.metrology.standard_measured_nm-100};
}
// Diagnosis reads observations only. No truth, scenario name, or generator options are accepted.
function diagnose(run,history){const m=metrics(run),issues=[],rows=run.readings.filter(r=>r.stage===5);const defect=Math.abs(m.error_nm)>5||m.U_pct>5;const past=history.filter(r=>r.id!==run.id&&r.chamber===run.chamber&&r.recipe_id===run.recipe_id&&r.completed_at<run.started_at).sort((a,b)=>a.started_at.localeCompare(b.started_at)).slice(0,24);
 const baseline=past.length>=8?avg(past.map(r=>metrics(r).rate_nm_s)):null;
 function add(key,score,evidence,against=[]){issues.push({key,...candidates[key],score,evidence,against,status:'확인 실험 필요',baseline_n:past.length})}
 if(Math.abs(m.standard_error_nm)>2||(Number.isFinite(run.metrology.independent_nm)&&Math.abs(run.metrology.independent_nm-m.mean_nm)>3))add('metrology',98,[`표준 시편 편차 ${round(m.standard_error_nm)} nm`,`독립 측정 ${run.metrology.independent_nm===null?'미제공':run.metrology.independent_nm+' nm'} / 광학 추정 평균 ${round(m.mean_nm)} nm`,`광학 모델 ${run.metrology.model}`]);
 if(m.rf_reflected_W>10)add('rf',91,[`증착 중 RF 반사 전력 평균 ${round(m.rf_reflected_W)} W / 유효 표본 ${rows.filter(r=>Number.isFinite(r.rf_reflected_W)).length}개`,`두께 평균 ${round(m.mean_nm)} nm / 유효 증착 시간 ${m.effective_s} s`],['전진−반사 전력은 정확한 타깃 흡수 전력으로 단정할 수 없음']);
 if(m.effective_s<970){const late=rows.filter(r=>!r.shutter_open).reduce((s,r)=>s+r.dt_s,0);if(late>30)add('shutter',94,[`실제 유효 증착 ${m.effective_s} s / 레시피 1000 s`,`증착 타이머 구간 내 셔터 닫힘 ${late} s / 개폐 피드백 이벤트 기록`]);}
 if(m.rotation_rpm<15&&m.U_pct>5)add('rotation',93,[`회전 PV ${round(m.rotation_rpm)} rpm / SP 20 rpm`,`wafer 불균일도 U ${round(m.U_pct)}% / 고정 좌표 21점`]);
 if(run.mounting.offset_mm>1&&m.U_pct>5)add('mount',90,[`장입 편심 ${run.mounting.offset_mm} mm / 기울기 ${run.mounting.tilt_deg}°`,`wafer U ${round(m.U_pct)}% / 회전 ${round(m.rotation_rpm)} rpm`]);
 if(Math.abs(m.pressure_mTorr-3.5)>.35)add('gas',88,[`증착 압력 ${round(m.pressure_mTorr)} mTorr / SP 3.5`,`Ar PV ${round(avg(rows.map(r=>r.ar_pv_sccm)))} sccm / 스로틀 개도 ${round(avg(rows.map(r=>r.throttle_pct)))}%`],['MFC PV는 독립 교정 유량이 아님. 압력 이상만으로 MFC 고장을 특정하지 않음']);
 if(run.base_pressure_Torr>1e-5)add('vacuum',67,[`베이스 압력 ${run.base_pressure_Torr.toExponential(2)} Torr`,`펌프다운 ${run.stages[1].end_s-run.stages[1].start_s} s / 두께 오차 ${round(m.error_nm)} nm`],['RGA·독립 누설 점검이 없어 펌프/누설/방출 가스를 구분할 수 없고 직접 두께 인과도 미확정']);
 if(run.target.erosion_mm>3.5&&m.error_nm<-5&&m.rf_reflected_W<6&&Math.abs(m.pressure_mTorr-3.5)<.2)add('target',72,[`타깃 침식 ${run.target.erosion_mm} mm / 누적 ${run.target.used_kWh} kWh`,`RF·압력 기준 근접 / 추정 증착률 ${round(m.rate_nm_s,4)} nm/s`],['침식은 시간과 연관됨. 고정 조건·기하 재검증이 필요하며 사용량만으로 인과를 단정하지 않음']);
 const against=Object.keys(candidates).filter(k=>!issues.some(i=>i.key===k)).map(k=>({key:k,name:candidates[k].name,status:m.coverage<.8?'자료 부족':'현재 관측에서 지지 약함'}));
 issues.sort((a,b)=>b.score-a.score);let verdict=!defect?'현재 규격 이탈 없음':issues.length?'원인 후보 추적':'자료 부족 · 원인 미확정';if(m.coverage<.8)verdict='센서 결측 · 판단 보류';
 return {run_id:run.id,wafer_id:run.wafer_id,metrics:m,verdict,quality:defect?'HOLD':'PASS',candidates:issues,other_hypotheses:against,baseline_rate:baseline,baseline_n:past.length,inspected_at:run.metrology.measured_at,limits:'순위 점수는 규칙 기반 증거 점수이며 확률·실장비 정확도가 아닙니다. 단일 wafer 결과만으로 원인을 확정하지 않습니다.'};
}
function scenario(index){const n=Math.floor((index-1)/2)+1,c=index%2?'A':'B';if(n<=24)return[];if(c==='A'&&n>=25&&n<=32)return['rf'];if(c==='B'&&n>=29&&n<=34)return['rotation'];if(c==='A'&&n>=37&&n<=41)return['gas'];if(c==='B'&&n>=39&&n<=43)return['mount'];if(c==='A'&&n>=46&&n<=50)return['shutter'];if(c==='B'&&n>=48&&n<=52)return['vacuum'];if(c==='A'&&n>=55&&n<=59)return['target'];if(c==='B'&&n>=57&&n<=61)return['metrology'];if(c==='A'&&n>=64&&n<=67)return['rf','rotation'];if(c==='B'&&n>=65&&n<=68)return['unknown'];if(n===72)return['rf','missing'];return[]}
return {VERSION,SEED,recipe,stageNames,candidates,coords,generateRun,scenario,metrics,diagnose,avg,sd,round};
});
