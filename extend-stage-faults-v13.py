from pathlib import Path
p=Path('dist/nu-lifecycle.js');s=p.read_text(encoding='utf-8').replace('if(N.lifecycleVersion===9)','if(N.lifecycleVersion===13)')
s=s.replace("['metrology','계측 스테이지 교체']", "['metrology','계측 스테이지 교체'],['vacuum','진공 씰 정비 후 잔류부하 증가'],['argon','Ar 공급계 추종 불안정'],['rf','RF 매칭·방전 불안정']")
start=s.index('function normalize(');end=s.index('function machine(',start)
s=s[:start]+'''function normalize(input){const m=input;if(![9,13].includes(m.lifecycle_version)){m.rng_state=20261123;m.acceleration=1;m.auto_events=true;m.pending_events=[];m.faults={coupling:m.kind==='coupling'&&!m.fixed?.rotation};m.equivalent_drive_h=m.drive_h;m.equivalent_clean_runs=m.clean_runs;m.equivalent_target_kWh=m.target_kWh;m.next_event_at=m.count+8+Math.floor(random(m)*13);m.events=m.events||[];}m.faults={vacuum:false,argon:false,rf:false,...m.faults};m.lifecycle_version=13;return m;}
'''+s[end:]
s=s.replace("const m=originalMachine(kind==='mixed'?'normal':kind)","const m=originalMachine(['mixed','vacuum','argon','rf'].includes(kind)?'normal':kind)")
s=s.replace("return normalize(m);}\nfunction applyEvent", "normalize(m);if(['vacuum','argon','rf'].includes(kind)){m.kind=kind;applyEvent(m,kind,'initial_profile')}return m;}\nfunction applyEvent")
s=s.replace("m.events.push({id:'EVENT-'", "if(type==='vacuum'){m.faults.vacuum=true;asset='PUMP-01'}if(type==='argon'){m.faults.argon=true;asset='MFC-Ar-01'}if(type==='rf'){m.faults.rf=true;asset='RF-GEN-01'}\nm.events.push({id:'EVENT-'")
start=s.index('function activeEvent(');end=s.index('function run(',start)
s=s[:start]+'''function activeEvent(m,type){if(['vacuum','argon','rf'].includes(type))return !!m.faults[type];return type==='coupling'?m.faults.coupling:type==='holder'?m.alignment_mm>1:type==='pressure'?Math.abs(m.pressure_SP-N.base.pressure)>.25:m.coordinate_error_mm>.5}
'''+s[end:]
s=s.replace("r.origin='v9 persistent lifecycle';r.lifecycle_version=9", "r.origin='v13 stage-coupled persistent lifecycle';r.lifecycle_version=13")
s=s.replace("if(action==='rotation'){", "if(action==='vacuum')m.faults.vacuum=false;if(action==='gas')m.faults.argon=false;if(action==='rf')m.faults.rf=false;\nif(action==='rotation'){")
s=s.replace("N.scenarios=[['mixed','복합 열화에서 연속 운전'],...N.scenarios];", "N.scenarios=[['mixed','복합 열화에서 연속 운전'],['vacuum','02 진공 · 잔류부하·국소 영향'],['argon','03 Ar · 유량·압력 추종 불안정'],['rf','04 RF · 매칭·방전 불안정'],...N.scenarios];if(!N.actions.some(a=>a[0]==='gas'))N.actions.push(['gas','Ar 공급·MFC 계통 점검/복구']);")
s=s.replace('lifecycleVersion:9','lifecycleVersion:13')
p.write_text(s,encoding='utf-8')
p=Path('dist/nu-investigation.js');s=p.read_text(encoding='utf-8').replace('pressure:m.pressure_SP};','pressure:m.pressure_SP,leak:m.faults?.vacuum?6:0,apc:m.faults?.argon?.45:0,mismatch:m.faults?.rf?.16:base.mismatch};')
start=s.index('// Additional localized shielding');end=s.index('r.metrics=F.metrics(r);',start)
s=s[:start]+'''// Qualitative fault pathways, with explicitly assumed spatial amplitudes (not a calibrated plasma/transport model).
const dep=r.readings.filter(x=>x.stage===5),originalMean=r.metrics.mean_nm,independentNoise=r.observed.independent_nm-originalMean;let correction=0;
for(const row of r.readings){const oldNet=Math.max(.01,(row.RF_forward_W||c.power)-(row.RF_reflected_W||0));
if((row.stage===3||row.stage===5)&&m.faults?.argon){row.Ar_PV_sccm*=.65*(1+.08*Math.sin(row.t_s*.19));row.pressure_PV_mTorr+=.18*Math.sin(row.t_s*.11);}
if((row.stage===4||row.stage===5)&&m.faults?.rf){row.RF_forward_W*=1-.22*(.5+.5*Math.sin(row.t_s*.17));row.RF_reflected_W=row.RF_forward_W*.16;}
if(row.stage===5)correction+=Math.pow(Math.max(.01,row.RF_forward_W-row.RF_reflected_W)/oldNet,.8);}
correction/=dep.length;
for(const p of r.points){const shadow=-18*contamination*Math.exp(-((p.x_mm-35)**2+(p.y_mm-35)**2)/500),radial=16*erosion*((p.x_mm*p.x_mm+p.y_mm*p.y_mm)/4225-.5),coordinate=(m.fixed.metrology?0:m.coordinate_error_mm)*2*(p.y_mm/65);
const localVacuum=m.faults?.vacuum?-13*Math.exp(-((p.x_mm+35)**2+(p.y_mm-20)**2)/650):0,gasPattern=m.faults?.argon?9*(p.x_mm*p.x_mm-p.y_mm*p.y_mm)/4225:0,rfPattern=m.faults?.rf?11*(2*p.x_mm*p.y_mm)/4225:0;
const delta=shadow+radial+coordinate+localVacuum+gasPattern+rfPattern;p.thickness_nm=p.thickness_nm*correction+delta;p.repeat_nm=p.repeat_nm*correction+delta;}
const average=a=>a.reduce((s,x)=>s+x,0)/a.length,std=a=>Math.sqrt(average(a.map(x=>(x-average(a))**2)));r.observed.pressure_mTorr=average(dep.map(x=>x.pressure_PV_mTorr));r.observed.reflected_W=average(dep.map(x=>x.RF_reflected_W));r.observed.independent_nm=average(r.points.map(p=>p.thickness_nm))+independentNoise;
'''+s[end:]
s=s.replace('reflected_fraction:c.mismatch};','reflected_fraction:c.mismatch,Ar_PV_sccm:average(dep.map(x=>x.Ar_PV_sccm)),Ar_PV_sd_sccm:std(dep.map(x=>x.Ar_PV_sccm)),pressure_sd_mTorr:std(dep.map(x=>x.pressure_PV_mTorr)),RF_forward_mean_W:average(dep.map(x=>x.RF_forward_W)),RF_forward_sd_W:std(dep.map(x=>x.RF_forward_W)),independent_base_Torr:r.observed.base_Torr*1.02};')
needle="if(stage===3){add('Ar 설정 유량',s.flow,b.flow,'sccm',1);"
s=s.replace(needle,needle+"if(Number.isFinite(o.Ar_PV_sccm))add('Ar 실제 유량 평균',o.Ar_PV_sccm,b.flow,'sccm',1);if(checked&&Number.isFinite(o.Ar_PV_sccm)){add('Ar 유량 산포',o.Ar_PV_sd_sccm,.1,'sccm',.5,'가상 재검사');if(Math.abs(o.Ar_PV_sccm-s.flow)>1)suspect('MFC-Ar-01','Ar 설정 대비 실제 유량 저하·변동 관측','독립 유량·공급압·MFC 영점과 압력 응답 대조','gas');}")
s=s.replace("if(stage===4){add('RF 설정 출력',s.power,b.power,'W',5);", "if(stage===4){add('RF 설정 출력',s.power,b.power,'W',5);if(Number.isFinite(o.RF_forward_mean_W))add('RF 전진 전력 평균',o.RF_forward_mean_W,b.power,'W',5);if(checked&&Number.isFinite(o.RF_forward_sd_W))add('RF 전진 전력 산포',o.RF_forward_sd_W,.4,'W',2,'가상 재검사');")
s=s.replace("if(stage===2){add('배기 시간'", "if(stage===2&&checked&&Number.isFinite(o.independent_base_Torr))add('독립 베이스 압력',o.independent_base_Torr,ref.run.observed.base_Torr,'Torr',1e-6,'가상 재검사');\nif(stage===2){add('배기 시간'")
p.write_text(s,encoding='utf-8')
p=Path('dist/equipment-checks.js');s=p.read_text(encoding='utf-8').replace("'배기 펌프·진공 배관',null,'partial','배기 시간|도달 압력'", "'배기 펌프·진공 배관','vacuum','full','배기 시간|도달 압력|독립 베이스 압력'").replace("'Ar MFC·공급 계통',null,'partial','Ar 설정 유량',''", "'Ar MFC·공급 계통','gas','full','Ar 설정 유량|Ar 실제|Ar 유량 산포','MFC-Ar-01'").replace("'RF 전원·매칭 계통',null,'partial','RF 설정|RF 반사|사전 스퍼터'", "'RF 전원·매칭 계통','rf','full','RF 설정|RF 반사|RF 전진|사전 스퍼터'").replace('현재 NU 모델의 별도 MFC 고장은 미구현','현재 모델에서는 공급계 불안정 시나리오와 연결. 내부 부품의 개별 고장은 미구분');p.write_text(s,encoding='utf-8')
