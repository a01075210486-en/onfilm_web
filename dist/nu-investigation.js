/* v8: synthetic spatial effects and age thresholds are educational assumptions. */
(function(root){'use strict';
const base={offset:.2,tilt:.05,humidity:45,ambient:23,exposure:53,particles:0,pump:1800,leak:0,flow:33,pressure:3.75,apc:0,power:130,mismatch:.01,condition:240,rpm:40,slip:0,distance:105,duration:1250,delay:0,wear:.5,cooling:2.6,bias:0,repeat:.1};
const stages=['장입','진공 형성','Ar·압력','RF·플라즈마','증착','두께 계측'];
const scenarios=[['aging','누적 운전 상태'],['clean','챔버 청소 지연'],['target','타깃 장기 사용'],['coupling','회전부 커플링 교체 이력'],['holder','홀더 재조립 이력'],['pressure','압력 레시피 변경 이력'],['metrology','계측 스테이지 교체 이력'],['normal','정상 유지 상태']];
const actions=[['rotation','회전 구동·커플링 점검/복구'],['shield','실드 청소·박리물 제거'],['target','타깃 상태 복구·기준 재확인'],['holder','홀더 재정렬'],['pressure','압력 레시피·APC 기준 복원'],['vacuum','진공 계통 점검/복구'],['rf','RF 매칭 계통 점검/복구'],['metrology','계측 좌표·반복성 점검/복구']];
function machine(kind='aging'){const m={kind,count:260,drive_h:80,clean_runs:20,target_kWh:5,alignment_mm:.2,tilt_deg:.05,pressure_SP:3.75,coordinate_error_mm:0,events:[],fixed:{}};
const event=(asset,text)=>m.events.push({run:259,asset,text});
if(kind==='aging'){m.drive_h=2600;event('ROT-01','長시간 운전 후 구동 점검 기록 미갱신'.replace('長','장'))}
if(kind==='clean'){m.clean_runs=240;event('SHIELD-01','챔버 실드 청소 후 240 run 누적')}
if(kind==='target'){m.target_kWh=90;event('TARGET-01','타깃 누적 사용량 증가·침식 형상 점검 필요')}
if(kind==='coupling'){event('ROT-01','회전부 커플링 교체·체결 확인 기록 미완료')}
if(kind==='holder'){m.alignment_mm=3.8;m.tilt_deg=1.2;event('HOLDER-01','홀더 분해·재조립')}
if(kind==='pressure'){m.pressure_SP=6;event('APC-01','압력 설정 3.75→6.00 mTorr로 변경')}
if(kind==='metrology'){m.coordinate_error_mm=4;event('ELLIP-01','계측 스테이지 교체·좌표 등록 재확인 필요')}
if(kind==='normal')event('CHAMBER-A','청소·정렬·구동 점검 완료 상태');return m;}
function mean(a){return a.reduce((s,x)=>s+x,0)/a.length}
function summarize(r){return {id:r.id,wafer_id:r.wafer_id,settings:r.settings,metrics:r.metrics,points:r.points,observed:r.observed}}
function reference(F){const runs=Array.from({length:60},(_,i)=>F.generate(base,i+1,20261120));const eligible=runs.filter(r=>r.metrics.pass);const best=eligible.reduce((a,b)=>a.metrics.U_pct<b.metrics.U_pct?a:b);const validation=Array.from({length:20},(_,i)=>F.generate(base,i+501,20261121));return {run:summarize(best),n:60,meanNU:mean(eligible.map(r=>r.metrics.U_pct)),validationNU:mean(validation.map(r=>r.metrics.U_pct)),validationPass:validation.filter(r=>r.metrics.pass).length};}
function run(F,m,index){const c={...base,offset:m.alignment_mm,tilt:m.tilt_deg,pressure:m.pressure_SP};
const slip=m.kind==='coupling'&&!m.fixed.rotation?.995:Math.min(.995,Math.max(0,(m.drive_h-1800)/800));
const contamination=Math.min(1,Math.max(0,(m.clean_runs-80)/160));const erosion=Math.min(1,Math.max(0,(m.target_kWh-30)/60));
c.slip=slip;const r=F.generate(c,1000+index,20261122);r.id='NU-'+String(index).padStart(5,'0');r.wafer_id=r.id;
// Additional localized shielding / erosion / registration effects are assumed, not fitted to literature data.
for(const p of r.points){const shadow=-18*contamination*Math.exp(-((p.x_mm-35)**2+(p.y_mm-35)**2)/500),radial=16*erosion*((p.x_mm*p.x_mm+p.y_mm*p.y_mm)/4225-.5),coordinate=(m.fixed.metrology?0:m.coordinate_error_mm)*2*(p.y_mm/65);p.thickness_nm+=shadow+radial+coordinate;p.repeat_nm+=shadow+radial+coordinate;}
r.metrics=F.metrics(r);r.simulation=true;r.machine_snapshot=JSON.parse(JSON.stringify(m));r.signals={rotation_PV:c.rpm*(1-slip),independent_rotation:c.rpm*(1-slip),particle_count:Math.round(contamination*42),shield_flaking:contamination>.4,erosion_depth_mm:erosion*4,alignment_mm:c.offset,tilt_deg:c.tilt,coordinate_error_mm:m.fixed.metrology?0:m.coordinate_error_mm,standard_repeat_sd_nm:c.repeat,base_Torr:r.observed.base_Torr,pressure_PV:r.observed.pressure_mTorr,reflected_fraction:c.mismatch};
r.history=JSON.parse(JSON.stringify(m.events));r.checked=[];r.origin='v8 NU investigation';m.count++;m.drive_h+=c.duration/3600;m.clean_runs++;m.target_kWh+=c.power*c.duration/3600000;return r;}
function repair(m,action,index){const copy=JSON.parse(JSON.stringify(m));copy.fixed[action]=true;if(action==='holder'){copy.alignment_mm=.2;copy.tilt_deg=.05}if(action==='pressure')copy.pressure_SP=3.75;if(action==='rotation')copy.drive_h=80;if(action==='shield')copy.clean_runs=0;if(action==='target')copy.target_kWh=5;if(action==='metrology')copy.coordinate_error_mm=0;copy.events.push({run:copy.count,asset:action,text:'선택 조치: '+actions.find(a=>a[0]===action)?.[1],investigation_run:index});return copy;}
// Only observed readings and requested inspection results enter the comparison.
function compare(r,ref,stage){const s=r.settings,b=ref.run.settings,o=r.signals||{},checked=(r.checked||[]).includes(stage),rows=[],candidates=[];const add=(name,a,z,unit,tol,source='공정 기록')=>rows.push({name,current:a,reference:z,unit,tol,source,abnormal:Number.isFinite(a)&&Number.isFinite(z)&&Math.abs(a-z)>tol});const suspect=(asset,why,check,action)=>candidates.push({asset,why,check,action});
if(stage===1){add('장입 편심',s.offset,b.offset,'mm',.5);add('기판 기울기',s.tilt,b.tilt,'°',.2);add('상대습도',s.humidity,b.humidity,'%RH',10);add('대기 노출',s.exposure,b.exposure,'min',30);if(checked){add('재정렬 검사·편심',o.alignment_mm,b.offset,'mm',.5,'가상 재검사');if(o.alignment_mm>1||o.tilt_deg>.4)suspect('HOLDER-01','장착 기하 차이와 비대칭 두께 분포 가능','고정 상태·수평·notch 방향을 확인','holder')}}
if(stage===2){add('배기 시간',s.pump,b.pump,'s',60);add('도달 압력',o.base_Torr,ref.run.observed.base_Torr,'Torr',1e-6);if(checked&&o.base_Torr>1e-5)suspect('PUMP-01 / VAC-GAUGE-01','도달 압력 이탈','독립 게이지·누설·탈기 구분','vacuum')}
if(stage===3){add('Ar 설정 유량',s.flow,b.flow,'sccm',1);add('압력 설정',s.pressure,b.pressure,'mTorr',.25);add('실제 압력 평균',o.pressure_PV,ref.run.observed.pressure_mTorr,'mTorr',.25);if(checked&&Math.abs(o.pressure_PV-ref.run.observed.pressure_mTorr)>.25)suspect('APC-01 / RECIPE','압력 설정·실제값이 정상 run과 다름','레시피 변경 승인·독립 압력 비교','pressure')}
if(stage===4){add('RF 설정 출력',s.power,b.power,'W',5);add('RF 반사 비율',o.reflected_fraction,b.mismatch,'fraction',.03);add('사전 스퍼터',s.condition,b.condition,'s',30);if(checked&&o.reflected_fraction>.08)suspect('RF-GEN-01 / MATCH-01','반사 비율 증가','압력 변화·케이블·부하 상태 확인','rf')}
if(stage===5){add('회전 설정',s.rpm,b.rpm,'rpm',1);add('실제 회전',o.rotation_PV,ref.run.observed.rpm,'rpm',2);add('타깃–기판 거리',s.distance,b.distance,'mm',2);add('증착 시간',s.duration,b.duration,'s',5);add('냉각수 유량',s.cooling,b.cooling,'L/min',.3);if(checked){add('독립 회전 확인',o.independent_rotation,ref.run.observed.rpm,'rpm',2,'가상 재검사');add('실드 박리물 검사',o.particle_count,0,'가상 count',5,'가상 재검사');add('타깃 침식 형상 편차',o.erosion_depth_mm,0,'가상 mm',.5,'가상 재검사');if(Math.abs(o.independent_rotation-ref.run.observed.rpm)>2)suspect('ROT-01','명령은 같지만 실제·독립 회전이 저하됨','커플링 체결·구동 마모·encoder를 구분','rotation');if(o.shield_flaking)suspect('SHIELD-01','재검사에서 박리물·국소 가림 단서 관측','표면 현미경과 두께 이상 좌표 대조','shield');if(o.erosion_depth_mm>.5)suspect('TARGET-01','타깃 침식 형상 변화 관측','타깃 검사·사용량·교체 후 분포 비교','target')}}
if(stage===6){add('표준 시편 측정',r.observed.standard_nm,100,'nm',1);add('반복 산포',r.metrics.repeat_sd_nm,ref.run.metrics.repeat_sd_nm,'nm',.3);if(checked){add('좌표 등록 오차',o.coordinate_error_mm,0,'mm',.5,'가상 재검사');if(o.coordinate_error_mm>.5)suspect('ELLIP-01','스테이지 교체 후 좌표 등록 차이','동일 좌표 재측정·독립 두께 확인','metrology')}}
return {stage,name:stages[stage-1],checked,rows,candidates,status:!checked?'미점검':candidates.length?'점검 후보':rows.some(x=>x.abnormal)?'차이 확인':'큰 차이 없음'};}
root.NUInvestigation={base,stages,scenarios,actions,machine,reference,run,repair,compare};if(typeof module==='object'&&module.exports)module.exports=root.NUInvestigation;
})(typeof window==='object'?window:globalThis);
