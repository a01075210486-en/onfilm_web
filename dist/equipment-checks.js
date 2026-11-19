/* Component check guidance + observed-only bridge to the NU investigation. */
(function(root){'use strict';
// part, possible failure point, discriminating check. Mechanisms are qualitative; numeric thresholds belong to the educational model.
const definitions=[
['HOLDER-01',1,'홀더·클램프','holder','full','편심|기울기','HOLDER-01','장착 기하가 바뀌면 방위별 입사량 차이를 조사합니다.',['lesker','sop'],[['중심 기준·고정면','재조립 후 중심·수평 변화','notch 방향을 기록하고 편심·기울기를 재확인'],['클램프·체결부','고정 위치 변화·유격 가능성','정지 상태 체결 검사와 재장착 전후 맵 비교']]],
['SURFACE-01',1,'웨이퍼 표면·취급',null,'partial','상대습도|대기 노출','','국소 이상은 표면 입자·가림과 계측 이상점을 함께 확인합니다.',['sop'],[['웨이퍼 표면','취급·보관 중 이물 부착','표면 검사 좌표와 두께 이상 좌표를 대조'],['보관·이송','대기 노출과 표면 상태 변화','보관·노출 이력을 확인하고 독립 표면 검사 추가']]],
['PUMP-01',2,'배기 펌프·진공 배관',null,'partial','배기 시간|도달 압력','PUMP-01','도달 압력만으로 펌프·누설·탈기 원인을 구분할 수 없습니다.',['vac'],[['챔버 씰·접속부','누설 가능성','정비 이력과 독립 누설 검사를 확인'],['배기 경로·펌프','배기 성능·전도도 변화','압력곡선·전단압·운전 로그를 함께 비교']]],
['VAC-GAUGE-01',2,'진공 게이지',null,'partial','도달 압력','VAC-GAUGE-01','실제 진공 악화와 센서 표시 오류를 분리합니다.',['vac'],[['게이지·센서','오염·교정 편차 가능성','같은 조건에서 독립 게이지와 대조'],['측정 범위·교정 기록','서로 다른 범위·기준의 수치 비교','게이지 형식·측정 범위·교정 일자 확인']]],
['MFC-Ar-01',3,'Ar MFC·공급 계통',null,'partial','Ar 설정 유량','','유량 설정만으로 실제 공급이 정상이라고 판단하지 않습니다.',['mfc'],[['입구·공급 배관','공급압·밸브 상태 변화','공급압·독립 유량·밸브 상태를 함께 확인'],['MFC 센서·제어 밸브','영점·막힘·추종 편차 가능성','SP/PV·영점·독립 유량 확인. 현재 NU 모델의 별도 MFC 고장은 미구현']]],
['APC-01',3,'압력 제어·레시피','pressure','full','압력','APC-01','설정 변경과 장비 추종 불량을 먼저 구분합니다.',['mfc','vac'],[['레시피 설정','변경된 압력 SP로 공정 진행','정상 SP·변경 시점·승인 이력을 비교'],['게이지·스로틀 밸브','센서 편차·밸브 응답 문제 가능성','독립 압력과 개도·유량의 선후 관계 확인']]],
['RF-GEN-01',4,'RF 전원·매칭 계통',null,'partial','RF 설정|RF 반사|사전 스퍼터','RF-GEN-01','반사 증가의 원인은 전원 외에 부하·압력·연결 상태일 수 있습니다.',['rf','sop'],[['매칭·연결 계통','부하 매칭·연결 상태 변화','전진·반사와 압력 변화 시점을 비교'],['타깃·실드 간격','축적물·조립 상태에 따른 방전 문제 가능성','장비 지침에 따라 정지 상태 검사. 현재 수집값만으로 부품 고장 확정 불가']]],
['ROT-01',5,'회전 모터·커플링·encoder','rotation','full','회전','ROT-01','설정 rpm이 같아도 실제 회전 저하로 방위별 평균화가 달라질 수 있습니다.',['lesker'],[['커플링·체결부','교체 후 전달 손실·체결 이상 가능성','정지 상태 체결 확인과 독립 회전 측정을 비교'],['구동부','누적 운전 후 회전 전달 변화','회전 SP/PV·구동 이력·독립 회전 확인'],['encoder·표시 계통','실제 회전과 표시가 다를 가능성','독립 회전이 정상이라면 표시·encoder 가설을 우선 검토']]],
['SHIELD-01',5,'챔버 실드·축적막','shield','full','실드 박리물','SHIELD-01','축적물과 국소 두께 이상을 같은 좌표·이력으로 연결해 조사합니다.',['lesker','sourcecheck'],[['실드 표면·가장자리','축적막 박리·국소 가림 가능성','정지 상태 표면 검사와 웨이퍼 이상 좌표 대조'],['실드 고정·조립 위치','청소·재조립 후 배치 변화 가능성','청소 전후·조립 이력·다음 웨이퍼 분포 비교']]],
['TARGET-01',5,'SiO₂ 타깃·침식 형상','target','full','침식 형상|타깃–기판 거리','TARGET-01','사용 에너지와 침식 형상 변화는 같은 것이 아니므로 실제 형상 점검이 필요합니다.',['lesker','sourcecheck'],[['타깃 침식부','누적 사용에 따른 형상 변화','사용량·침식 검사·방사 방향 두께 분포를 비교'],['장착면·거리 기준','교체·재조립 후 기하 변화 가능성','재장착 위치·거리·기준 웨이퍼를 재확인'],['냉각 접촉·조건화','열 상태·초기 안정화 차이 가능성','냉각·RF·사전 스퍼터 기록을 함께 검토']]],
['SHUTTER-01',5,'셔터·개폐 피드백',null,'partial','증착 시간','','개방 지연은 평균 두께 감소와 먼저 연결해 확인합니다.',['sop'],[['구동·가이드','개폐 지연·끼임 가능성','명령과 독립 개방 피드백의 시간 차이 확인'],['limit switch·피드백','개방 표시와 실제 노출 불일치','RF ON·셔터·유효 노출 공통 구간 대조']]],
['TIMER-01',5,'타이머·이벤트 시계',null,'partial','증착 시간','','같은 로그 시계끼리 일치해도 실제 경과 시간 검증은 아닙니다.',['sop'],[['계시·종료 이벤트','조기 종료·표시 시간 차이','독립 시계와 실제 노출·RF 구간 비교']]],
['COOL-01',5,'냉각 회로·열 상태',null,'partial','냉각수','','냉각과 온도 기록을 함께 확인하고 원인 범위를 좁힙니다.',['lesker','sourcecheck'],[['냉각 유로·접속','유량·열 전달 상태 변화 가능성','공급·회수 상태·유량·독립 온도 기록 확인']]],
['XY-STAGE-01',6,'계측 스테이지·좌표 등록','metrology','full','좌표 등록','ELLIP-01','측정 위치가 달라진 경우를 실제 증착막 변화와 구분합니다.',['map','align'],[['원점·좌표 등록','스테이지 교체 후 등록 차이','독립 fiducial·방문 좌표·고정25점 레시피 확인'],['장착 높이·방향','재장착에 따른 정렬 변화','동일 위치 재측정·notch 방향·높이 비교']]],
['ELLIP-01',6,'타원편광계·광학 모델',null,'partial','표준 시편|반복 산포','','좌표가 맞더라도 표준·광학 모델·반복성을 별도로 확인해야 합니다.',['map','align'],[['광학 정렬·검출','정렬·광량 변화 가능성','높이·기울기·광학 신호와 반복값 확인'],['층 모델·분석 레시피','모델 변경에 따른 두께 편향','표준·독립 두께·fit residual·모델 버전 비교']]]
];
const assets=definitions.map(([id,stage,name,action,coverage,pattern,candidateId,mechanism,refs,points])=>({id,stage,name,action,coverage,pattern,candidateId,mechanism,refs,points:points.map(([part,failure,check],i)=>({id:id+'-P'+(i+1),part,failure,check}))}));
function evaluate(asset,run,reference,N){if(!run)return {status:'no_run',rows:[],candidates:[],inspected:false};const g=N.compare(run,reference,asset.stage),rows=g.rows.filter(x=>new RegExp(asset.pattern).test(x.name)),candidates=g.candidates.filter(x=>asset.candidateId&&x.asset.includes(asset.candidateId));let status=!g.checked?'pending':candidates.length?'attention':asset.coverage==='full'?'observed':'limited';return {status,rows,candidates,inspected:g.checked,scope:asset.coverage==='full'?'현재 모델 관측과 연계':'일부 기록만 수집 · 추가 검사가 필요'};}
root.EquipmentChecks={assets,evaluate};if(typeof module==='object'&&module.exports)module.exports=root.EquipmentChecks;
})(typeof window==='object'?window:globalThis);
