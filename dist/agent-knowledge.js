/* Authored study notes with source attribution, not quotations or a live literature search. */
(function(root){'use strict';
const sources={
 lesker:{title:'Lesker · Magnetron Performance Optimization Guide',url:'https://www.lesker.com/newweb/ped/rateuniformity.cfm',section:'Uniformity / Practical Sputter Process Tips'},
 sop:{title:'Duke SMIF · SPUT2 Operating Procedure',url:'https://smif.pratt.duke.edu/sites/smif.pratt.duke.edu/files/operating/SPUT2_Operating_Procedure_r2.pdf',section:'Rev.2 (2015) · PDF 1–2쪽 장입·운전 · 해당 장비 조건을 그대로 전용하지 않음'},
 vac:{title:'Pfeiffer · Vacuum Technology Book',url:'https://www.pfeiffer-vacuum.com/api/empolis/resource/environment/project1_p/documents/pfeifferSharepointProd/10256-vacuum-technology-book-ii-part-2.pdf',section:'Part 2 · 1.3 실제 진공계의 영향, 2.2 배기 계산 · 모델별 정비 절차는 별도'},
 mfc:{title:'MKS · 252D Exhaust Valve Controller Manual',url:'https://api.p1.mks.com/mam/celum/celum_assets/resources/252Dman.pdf?1=',section:'Rev A (1996, preliminary) · System Design / Overview · MFC 개별 모델의 정비 매뉴얼은 아님'},
 rf:{title:'Advanced Energy · Forward and Reflected Power',url:'https://www.advancedenergy.com/ja-jp/about/news/blog/understanding-forward-and-reflected-power-in-rf-systems/',section:'Forward and Reflected Power / RF Plasma Systems'},
 ellip:{title:'J.A. Woollam · Ellipsometry FAQ',url:'https://www.jawoollam.com/resources/ellipsometry-faq',section:'What does an ellipsometer measure? / Why is data analysis necessary?'}
};
const profiles=[
 {stage:1,slug:'loading',name:'장입 전문가',tag:'LOADING',mission:'홀더 정렬·기울기·표면과 재장착 이력을 조사합니다.',equipment:['홀더·클램프','중심·수평 기준','웨이퍼 표면·이송'],questions:['장착 기하 변화가 두께의 방위별 차이를 설명하는가?','표면 가림과 계측 좌표 이상을 구분했는가?'],checks:['편심·수평과 notch 방향을 재확인','표면 이상 좌표와 두께 맵 대조'],missing:['독립 표면 현미경 검사','notch 방향을 바꾼 재장착 비교'],peers:[5,6],boundary:'회전 전달 손실은 증착 전문가와, 측정 좌표 변화는 계측 전문가와 구분합니다.'},
 {stage:2,slug:'vacuum',name:'진공 전문가',tag:'VACUUM',mission:'배기·잔류부하·진공 측정 문제를 서로 구분합니다.',equipment:['러핑·터보 펌프','씰·배관·밸브','진공 게이지'],questions:['베이스 압력 변화는 실제 부하인가 표시 오차인가?','진공 형성과 Ar 주입 이후의 압력을 구별했는가?'],checks:['베이스 압력과 독립 압력 기록 대조','누설·탈기와 배기 성능을 분리할 검사 계획'],missing:['누설 검사·rate-of-rise 실측','RGA 조성','독립 전단압·밸브 상태'],peers:[3],boundary:'Ar 주입 후 공정 압력 변화는 가스·압력 전문가와 공동 검토합니다.'},
 {stage:3,slug:'argon',name:'Ar·압력 전문가',tag:'GAS & PRESSURE',mission:'유량 공급·센서·압력 제어와 레시피 변경을 구분합니다.',equipment:['Ar 공급·regulator·MFC','압력 게이지','APC·스로틀 밸브'],questions:['SP와 PV의 차이는 공급 이상인가 센서 오차인가?','압력 목표 자체가 변경되었는가?'],checks:['설정·실제 유량과 산포 비교','정상 압력 SP·현재 SP·PV를 따로 비교'],missing:['독립 유량계·공급압 검사','APC 밸브 개도·포화 기록'],peers:[2,4],boundary:'전구체가 아닌 Ar 공급을 조사합니다. 압력과 RF 변화의 선후 관계는 추가 시계열 근거가 필요합니다.'},
 {stage:4,slug:'plasma',name:'RF·플라즈마 전문가',tag:'RF & PLASMA',mission:'전진·반사 전력과 방전 안정성을 부하 변화와 함께 조사합니다.',equipment:['RF generator','매칭 네트워크·케이블','마그네트론·타깃 부하'],questions:['RF 설정은 같아도 실제 전력과 산포가 달라졌는가?','가스·압력 변화가 RF 부하 변화와 함께 나타났는가?'],checks:['전진·반사 비율과 산포 대조','가스·압력·타깃 기록과 교차 확인'],missing:['독립 전력계 검증','arc 원파형·매칭 위치','압력과 RF 변화의 원인·결과 순서'],peers:[3,5],boundary:'반사 증가만으로 RF 전원 고장을 확정하지 않습니다. 타깃·실드 상태는 증착 전문가와 검토합니다.'},
 {stage:5,slug:'deposition',name:'증착 전문가',tag:'DEPOSITION',mission:'노출 시간·회전·타깃·실드·열 상태와 공간 분포를 연결합니다.',equipment:['셔터·타이머','모터·커플링·encoder','타깃·실드·냉각 회로'],questions:['설정 rpm과 독립 회전 확인값이 일치하는가?','평균 두께 문제와 공간 균일도 문제를 구분했는가?'],checks:['독립 회전과 설정 rpm 대조','실드·타깃 검사 단서와 분포·이력 비교'],missing:['독립 셔터 개방·유효 노출 시간','표면 검사 사진·좌표','실제 타깃 침식 프로파일·기판 온도'],peers:[1,4,6],boundary:'시간을 바꿔 평균만 맞추는 조치로 NU 원인을 덮지 않습니다. 장입 기하와 계측도 확인합니다.'},
 {stage:6,slug:'metrology',name:'계측 전문가',tag:'METROLOGY',mission:'막의 실제 변화와 측정 좌표·반복·모델의 변화를 구분합니다.',equipment:['타원편광계·광학계','XY stage·좌표 등록','표준 시편·광학 모델'],questions:['표준·반복·좌표 검증을 통과했는가?','측정된 두께가 어떤 광학 모델에서 얻어진 값인가?'],checks:['표준·반복과 좌표 등록 확인','같은 좌표 재측정·독립 계측 계획'],missing:['실제 Ψ·Δ 및 fit residual','독립 전체 두께 맵','표준 시편 교정 증명서'],peers:[1,5],boundary:'계측 단서가 남으면 공정 고장 확정을 보류합니다. 계측 신호가 범위 내여도 모든 모델 오류가 배제되지는 않습니다.'}
];
const entries=[
 ['K-L1',1,'홀더 정렬과 입사 기하','홀더 편심 기울기 장입 비대칭','기판 위치·방향과 타깃 배치는 입사 분포 조사 항목입니다. 정렬값만으로 모든 공간 오차를 설명하지 않고 회전과 함께 비교합니다.','lesker'],
 ['K-L2',1,'장입과 표면 취급 기록','장입 표면 파티클 습도 노출','표면 상태와 취급 이력은 프로젝트의 수집 항목입니다. 대기 노출이나 습도만으로 이물 고장을 단정하지 않고 독립 표면 확인을 요구합니다.','sop'],
 ['K-V1',2,'베이스 압력과 공정 압력','진공 베이스 도달 압력 배기','Ar 주입 전 베이스 압력과 주입 후 제어 압력은 다른 상태의 기록입니다. 동일한 기준으로 혼합 판정하지 않습니다.','vac'],
 ['K-V2',2,'펌프·누설·게이지 경쟁 가설','진공 펌프 누설 탈기 게이지','도달 압력 이탈은 원인 위치를 확정하지 않습니다. 누설·탈기·배기 경로·게이지를 분리하는 검사를 계획합니다.','vac'],
 ['K-G1',3,'설정 압력과 실제 압력 구분','Ar 압력 APC SP PV 레시피','압력 제어기의 목표값 변경과 목표 추종 불량을 따로 검토합니다. 제어기 설명서는 특정 MFC 내부 고장의 근거가 아닙니다.','mfc'],
 ['K-G2',3,'유량과 압력의 역할 분리','Ar 유량 MFC 공급 센서 압력','MFC 유입과 압력 제어·배기 조건을 함께 기록합니다. 독립 유량이 없으면 실제 공급 저하와 표시 편차를 구분하지 못한 상태로 남깁니다.','sop'],
 ['K-R1',4,'반사 전력의 해석','RF 반사 전진 전력 매칭 부하','반사 전력은 부하·전송·매칭을 함께 해석해야 하는 신호입니다. 반사 증가만으로 발생기 고장이나 손실 크기를 확정하지 않습니다.','rf'],
 ['K-R2',4,'RF와 증착 구간의 경계','RF 조건화 사전 스퍼터 셔터','셔터를 닫은 조건화와 실제 증착 노출을 나누어 기록합니다. RF 작동 시간만으로 웨이퍼 노출 시간을 대체하지 않습니다.','sop'],
 ['K-D1',5,'회전과 균일도','증착 회전 rpm 모터 커플링 균일도','회전과 배치는 분포에 영향을 주지만 회전이 모든 반경 방향 차이를 제거하지는 않습니다. 실제 회전과 공간 분포를 함께 확인합니다.','lesker'],
 ['K-D2',5,'타깃·실드·기하 조사','증착 타깃 실드 침식 거리 오염','타깃·기판 기하와 장치 상태를 함께 기록합니다. 누적 사용량은 점검 단서이고 실제 침식·오염의 직접 측정과 구분합니다.','lesker'],
 ['K-M1',6,'두께는 광학 분석의 결과','계측 두께 모델 편광 Psi Delta','타원편광계는 편광 변화 Ψ·Δ를 측정하고 광학 분석으로 두께 등을 구합니다. 두께 표시만으로 광학 모델 적합성을 확인할 수 없습니다.','ellip'],
 ['K-M2',6,'좌표·반복·표준 검증','계측 좌표 표준 반복 스테이지','프로젝트에서는 표준·반복·좌표를 서로 다른 확인 항목으로 관리합니다. 한 항목이 범위 내라는 이유로 다른 항목까지 정상 확정하지 않습니다.','ellip']
].map(([id,stage,title,tags,text,source])=>({id,stage,title,tags,text,source,kind:'출처 기반 프로젝트 학습 요약 · 직접 인용 아님'}));
function search(query,stage,limit=3){const terms=String(query||'').toLowerCase().split(/[\s·,]+/).filter(Boolean);return entries.filter(e=>!stage||e.stage===stage).map(e=>({...e,score:terms.reduce((n,t)=>n+((e.title+' '+e.tags+' '+e.text).toLowerCase().includes(t)?1:0),0),reference:sources[e.source]})).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,Math.max(1,Math.min(6,limit)));}
const api={sources,profiles,entries,search};root.AgentKnowledge=api;if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='object'?window:globalThis);
