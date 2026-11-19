/* Observed evidence only; demo injection is isolated from the saved experiment session. */
(function(root){
'use strict';
const sources={mfc:{name:'MKS 1179B 매뉴얼 · Troubleshooting p75',url:'https://api.p1.mks.com/mam/celum/celum_assets/resources/1179Bman.pdf',claim:'유량 추종 불량과 영점·접지·공급압·밸브 막힘 등 복수 원인의 관계'},rf:{name:'Advanced Energy · Forward / Reflected Power',url:'https://www.advancedenergy.com/ja-jp/about/news/blog/understanding-forward-and-reflected-power-in-rf-systems/',claim:'반사 전력과 임피던스 매칭의 관계. 반사 증가만으로 특정 부품 고장을 확정하지 않음'},map:{name:'J.A. Woollam · CompleteEASE',url:'https://www.jawoollam.com/ellipsometry-software/completeease',claim:'좌표 맵·pattern registration/deskew 기능. 특정 encoder 고장 수치는 프로젝트 가정'},align:{name:'UCSB · Woollam 운용 매뉴얼',url:'https://wiki.nanofab.ucsb.edu/w/images/9/9d/Operation_Manual_of_JA_Woollam_Ellipsometer-a.pdf',claim:'시편 높이·기울기와 검출 신호 정렬 확인'},lesker:{name:'Lesker · 균일도 가이드',url:'https://www.lesker.com/newweb/ped/rateuniformity.cfm',claim:'소스·기판 배치·거리·회전과 증착 분포'},vac:{name:'Pfeiffer · Vacuum Technology',url:'https://www.pfeiffer-vacuum.com/api/empolis/resource/environment/project1_p/documents/pfeifferSharepointProd/10256-vacuum-technology-book-ii-part-2.pdf',claim:'배기·잔류가스·누설·전도도 검토'},sop:{name:'Duke · RF Sputter SOP',url:'https://smif.pratt.duke.edu/sites/smif.pratt.duke.edu/files/operating/SPUT2_Operating_Procedure_r2.pdf',claim:'장입·RF 조건화·셔터·증착 시퀀스. 타이머 고장 크기는 프로젝트 가정'}};
// id, stage, name, role, faults, competing causes, independent checks, intervention prediction, sources
const assets=[
['HOLDER-01',1,'홀더·클램프','위치·수평·방향을 유지','편심 / 기울기 / 고정 불량','회전 이상, 소스 배치, 계측 좌표 오류','notch를 기록한 재장착·방향별 맵·고정 상태 비교','재정렬 후 비대칭 감소를 별도 웨이퍼로 확인',['lesker','sop']],
['SURFACE-01',1,'표면·청정 검사','입자·취급·노출 이력 기록','이물 부착 / 대기 노출 증가','계측 이상점, 국소 가림·재부착','표면 현미경·입자 검사와 이상 좌표 대조','오염 제거 전후 동일 좌표·대조 웨이퍼 비교',['sop']],
['PUMP-01',2,'배기 펌프·챔버','기체 부하를 제거','배기 성능 저하 / 누설 / 탈기','압력 게이지 오류, 배관 전도도','압력곡선·배기 연장·rate-of-rise·독립 누설/RGA 검사','독립 검사에 맞는 조치 후 도달 압력 회복 확인',['vac']],
['VAC-GAUGE-01',2,'베이스 압력 게이지','배기 압력 관측','영점·교정 드리프트 / 센서 오염','실제 잔류가스·누설','독립 게이지·교정 기록·측정범위 비교','독립 기준과 일치할 때 교정 효과 지지',['vac']],
['MFC-Ar-01',3,'Ar MFC·공급 계통','Ar 유량 SP를 추종','밸브 막힘·오염 / 영점 / 공급압 불안정','밸브 닫힘, 케이블·접지, 센서 표시 오류','독립 유량·공급압·영점·밸브 응답 동시 확인','원인에 맞는 정비 후 유량 추종·압력 응답 회복 확인',['mfc']],
['APC-01',3,'압력 게이지·APC 밸브','압력 피드백으로 배기량 조절','밸브 포화 / 게이지 편향 / 제어 응답 이상','MFC·공급압·펌프 상태','유량·압력·개도 시간 이력과 독립 압력 비교','압력 SP/PV 회복과 유량 정상 여부를 함께 확인',['vac','mfc']],
['RF-GEN-01',4,'RF 전원·매칭 계통','방전 유지와 부하 매칭','매칭·케이블·부하 변화 / 출력 이상','압력·가스 변화, 타깃 상태','전진·반사·trip과 압력 변화의 선후 관계 확인','해당 점검 후 RF 안정성·두께 회복 확인',['rf']],
['TARGET-01',4,'타깃·조건화','물질 방출·안정화','조건화 부족 / 침식·표면 상태 변화','RF·가스·냉각·기하','타깃 점검·사용 이력·조건화 전후 반복','타깃 상태와 정상 조건 증착률 재현성 확인',['lesker','sop']],
['SHUTTER-01',5,'셔터·개폐 피드백','실제 웨이퍼 노출을 제어','개방 지연 / 끼임 / 피드백 이상','타이머·명령 지연·시계 동기','명령·실제 개방 피드백·RF ON 공통 구간 확인','셔터 지연 제거 후 유효 노출과 평균 두께 회복',['sop']],
['TIMER-01',5,'공정 타이머·이벤트 시계','설정 시간과 실제 노출을 연결','계시 오차 / 조기 종료 / 시계 불일치','셔터 지연, RF trip, 로그 누락','독립 시계·실제 stage 경과·PLC 이벤트 비교','독립 경과 시간 정상화와 두께 변화 확인',['sop']],
['ROT-01',5,'회전 모터·encoder','방위별 입사량 평균화','구동 손실 / 회전 정지 / 표시 오류','장입 편심, source 배치','rpm SP/PV·독립 회전 확인·맵 방향 비교','구동·측정 원인 구분 후 방향별 편차 회복',['lesker']],
['COOL-01',5,'냉각 회로','타깃·기판 열 상태 관리','유량 저하 / 열 부하 변화','온도 센서, 주변 환경, RF 상승','유량·온도·RF·정비 이력 비교','열 상태 안정화와 반복 산포 확인',['lesker']],
['XY-STAGE-01',6,'계측 XY·좌표 등록','정해진 좌표를 반복 방문','좌표 원점·회전 등록 오류 / encoder 이상','wafer 방향, recipe 좌표, 위치 피드백 자체 편향','명령·encoder 좌표 + 독립 fiducial·home 재검증','재등록 후 같은 물리 좌표의 두께 맵 재현 확인',['map']],
['ELLIP-01',6,'타원편광계·광학 모델','광학 응답에서 두께 추정','모델 편향 / 정렬·광량 / 반복성 저하','실제 막 변화, 좌표·재장착 오류','표준 시편·독립 두께·신호·모델 잔차 비교','표준 및 독립 측정 회복을 확인. PASS만으로 교정 판정 금지',['align','map']]
].map(([id,stage,name,role,faults,competitors,checks,prediction,refs])=>({id,stage,name,role,faults,competitors,checks,prediction,refs,service:'설치일·실제 제조사/모델·교정·정비 일자 미등록. 참고 문헌의 장비와 가상 장비는 동일 제품이 아님.'}));
const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:null;
const num=(x,n=2)=>Number.isFinite(x)?x.toFixed(n):'미수집';
function inspect(run){return assets.map(a=>{const evidence=[],alerts=[],unknown=[];const add=(label,value,unit='')=>evidence.push({label,value:Number.isFinite(value)?num(value,Math.abs(value)>0&&Math.abs(value)<.001?8:2)+' '+unit:value});const warn=t=>alerts.push(t);const need=t=>unknown.push(t);
if(!run){need('선택된 웨이퍼 기록 없음');return {...a,status:'unknown',evidence,alerts,unknown}}
const s=run.settings,o=run.observed,rows=(run.readings||[]).filter(r=>r.stage===a.stage),avg=k=>mean(rows.filter(x=>Number.isFinite(x[k])).map(x=>x[k])),tel=run.equipment_telemetry||{};
switch(a.id){
case 'HOLDER-01':add('장착 검사 편심',s.offset,'mm');add('기울기',s.tilt,'°');if(s.offset>1||s.tilt>.4)warn('정렬 검사값이 교육용 점검 기준 이탈');need('독립 장착 센서·클램프 피드백 미수집');break;
case 'SURFACE-01':add('표면 입자 시나리오 지표',s.particles,'a.u.');add('RH',s.humidity,'%');add('대기 노출',s.exposure,'min');if(s.particles>0)warn('표면 검사/오염 지표 확인 필요. 물질 종류는 특정 불가');need('현미경·실제 particle count 미수집');break;
case 'PUMP-01':add('베이스 압력',o.base_Torr,'Torr');add('배기 시간',s.pump,'s');if(o.base_Torr>1e-5)warn('도달 압력 기준 이탈: 누설·탈기·펌프·게이지 경쟁 가설');need('펌프 회전수·전단압·RGA·실제 누설률 미수집');break;
case 'VAC-GAUGE-01':add('보고 압력',o.base_Torr,'Torr');need('독립 게이지·교정 이력 없음. 게이지 자체 정상 여부 판정 불가');break;
case 'MFC-Ar-01':{const dep=run.readings.filter(x=>x.stage===5),sp=mean(dep.map(x=>x.Ar_SP_sccm)),pv=mean(dep.map(x=>x.Ar_PV_sccm));add('증착 중 Ar SP',sp,'sccm');add('증착 중 Ar PV',pv,'sccm');if(sp!==null&&pv!==null&&Math.abs(pv-sp)>Math.max(1,sp*.05))warn('유량 SP/PV 추종 편차. 막힘·영점·공급압·표시 오류를 구분해야 함');need('독립 유량·입구 압력·MFC 내부 진단 미수집');break;}
case 'APC-01':add('압력 SP',s.pressure,'mTorr');add('증착 중 압력 PV',o.pressure_mTorr,'mTorr');{const d=run.readings.filter(x=>x.stage===5);add('스로틀 개도',mean(d.map(x=>x.throttle_pct)),'%');}if(Math.abs(o.pressure_mTorr-s.pressure)>.2)warn('공정 압력 추종 편차');need('독립 압력·밸브 응답 검사 없음');break;
case 'RF-GEN-01':add('출력 SP',s.power,'W');add('반사 평균',o.reflected_W,'W');add('반사/설정',o.reflected_W/s.power*100,'%');if(o.reflected_W/s.power>.08)warn('반사 비율 점검 기준 이탈. 전원·매칭 부품 고장 확정 아님');need('arc 원파형·match 위치·케이블 점검 이력 미수집');break;
case 'TARGET-01':add('사전 스퍼터',s.condition,'s');add('침식 검사 지표',s.wear,'a.u.');if(s.condition<120||s.wear>.7)warn('조건화·타깃 상태 점검 필요');need('타깃 표면·침식 깊이·실제 교체 이력 없음');break;
case 'SHUTTER-01':add('증착 설정 시간',s.duration,'s');add('유효 노출',o.exposure_s,'s');if(o.exposure_s<s.duration-10)warn('노출 손실 관측. 셔터·RF·타이머 경쟁 가설');need('개방 명령과 독립 limit switch 비교 미수집');break;
case 'TIMER-01':{const st=run.stages.find(x=>x.stage===5);add('설정 시간',s.duration,'s');add('기록 stage 경과',st?st.end_s-st.start_s:null,'s');if(tel.timer){add('독립 경과',tel.timer.independent_elapsed_s,'s');add('timer 표시',tel.timer.display_elapsed_s,'s');if(Math.abs(tel.timer.independent_elapsed_s-tel.timer.display_elapsed_s)>2)warn('독립 계시와 timer 표시 불일치');}else need('독립 시계 미수집: 같은 로그 시계로 timer 정상 확정 불가');break;}
case 'ROT-01':add('회전 SP',s.rpm,'rpm');add('회전 PV',o.rpm,'rpm');if(Math.abs(s.rpm-o.rpm)>2)warn('회전 SP/PV 이탈');need('독립 회전 센서·encoder 교정 없음');break;
case 'COOL-01':add('냉각수 유량 PV',avg('cooling_L_min'),'L/min');add('계산된 최종 기판온도',o.substrate_C,'°C');if(o.substrate_C>45)warn('교육용 열 상태 점검 기준 초과');need('독립 온도·타깃 냉각 온도 미수집');break;
case 'XY-STAGE-01':if(tel.xy){const err=Math.max(...tel.xy.map(p=>Math.hypot(p.actual_x_mm-p.command_x_mm,p.actual_y_mm-p.command_y_mm)));add('독립 fiducial 최대 위치 차이',err,'mm');add('확인 점 수',tel.xy.length);if(err>.5)warn('좌표 등록/방문 불일치. 원점·recipe·encoder 구분 필요');}else need('명령·encoder·독립 fiducial 좌표 미수집. 25점 nominal 좌표만으로 위치 정상 판정 불가');break;
case 'ELLIP-01':add('100nm 표준 결과',o.standard_nm,'nm');add('독립 두께',o.independent_nm,'nm');add('25점 평균',run.metrics.mean_nm,'nm');if(Math.abs(o.standard_nm-100)>1||Math.abs(o.independent_nm-run.metrics.mean_nm)>2)warn('표준·독립 측정 불일치: 계측 가설 우선 확인');need('실제 Ψ/Δ·광량·fit residual 미수집');break;
}
const insufficient=a.id==='VAC-GAUGE-01'||(a.id==='TIMER-01'&&!tel.timer);
return {...a,status:alerts.length?'attention':evidence.length&&!insufficient?'observed':'unknown',evidence,alerts,unknown};})}
const cases=[['normal','정상 관측 예시'],['mount','장입 정렬 이상'],['surface','표면 오염 지표'],['vacuum','진공 도달 이상'],['mfc','Ar 유량 추종 이상'],['pressure','APC 압력 편차'],['rf','RF 반사 증가'],['shutter','셔터 개방 지연'],['timer','독립 계시 불일치'],['rotation','회전 구동 손실'],['coordinate','계측 좌표 불일치'],['metrology','계측 편향']];
function demo(key,Fab){const c={...Fab.defaults};if(key==='mount')c.offset=2.5;if(key==='surface')c.particles=8;if(key==='vacuum'){c.leak=7;c.pump=600}if(key==='pressure')c.apc=.8;if(key==='rf')c.mismatch=.2;if(key==='shutter')c.delay=120;if(key==='rotation')c.slip=.7;if(key==='metrology')c.bias=6;
if(key==='timer')c.duration=900;const r=Fab.generate(c,1,202611190);r.id='DEMO-'+key;r.wafer_id='훈련 전용';r.equipment_telemetry={};r.equipment_context={simulation:true,source:'별도 장비 훈련 예시. 누적 실험 기록과 분리.',assumption:'오류 크기·판정 문턱은 교육용 가정. 문헌은 고장 후보와 검사 방법의 정성 근거.',quality_coupling:'기존 Fab 모델에 구현된 항목만 두께에 반영. Ar MFC 추가 표시·계측 좌표 예시는 두께를 재계산하지 않음.'};
if(key==='mfc')for(const row of r.readings)if(row.stage===3||row.stage===5)row.Ar_PV_sccm*=.55;
if(key==='timer'){r.settings.duration=1000;r.equipment_telemetry.timer={display_elapsed_s:1000,independent_elapsed_s:900};}
if(key==='coordinate')r.equipment_telemetry.xy=r.points.map(p=>({point_id:p.point_id,command_x_mm:p.x_mm,command_y_mm:p.y_mm,actual_x_mm:p.x_mm+3,actual_y_mm:p.y_mm-2,source:'simulated independent fiducial'}));
return r;}
root.AssetMonitor={assets,sources,inspect,cases,demo};
if(typeof module==='object'&&module.exports)module.exports=root.AssetMonitor;
})(typeof window==='object'?window:globalThis);
