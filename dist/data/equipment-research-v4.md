# ONFILM 장비·변수·재학습 설계 조사 (2026-11-18)

## 적용 범위

직접 RF 스퍼터링(SiO₂ 세라믹 타깃 + Ar)을 대상으로 한다. Si 금속 타깃 + Ar/O₂ 반응성 스퍼터링의 산소 유량·타깃 포이즈닝 규칙을 그대로 적용하지 않는다. 아래 수집 주기·DOE 범위·학습 데이터 수는 교육용 설계안이며 제조사의 검증된 생산 레시피가 아니다. 실제 장비 인터록·허용 전력·압력·가열 범위를 우선한다. 장비 형상별 최적 균일도가 다르므로 하나의 보편적 최적값을 주장하지 않는다.

## 1. 장입 / 장치: 홀더·클램프·회전 스테이지·로드락 또는 메인 챔버

웨이퍼를 식별하고 기준 방향을 기록한 뒤 홀더에 고정한다. 잘못된 중심 정렬·기울기·클램프 가림은 입사 플럭스와 공간 두께 분포를 바꿀 수 있다. 로드락이 있는 시스템은 메인 챔버의 대기 노출을 줄이지만 모든 장비에 로드락이 있는 것은 아니다. Duke SOP는 홀더 방향, 회전 간섭, 타깃 상태와 냉각수 확인을 포함한다.[S1]

- 조절: 위치 offset_x/y(mm), 기울기(deg), 방위(deg), 홀더/클램프 종류, 장입 대기 시간(min), 승인된 세정·건조 프로토콜.
- 관측: 실내온도(°C), 상대습도(%RH), 웨이퍼 대기노출(min), 표면/파티클 검사, 홀더 ID, 작업자, 세정 완료시각, 챔버 문 열림시간, lot/wafer ID.
- 데이터: 웨이퍼마다 사진 또는 검사기록 1회, 로딩·문닫힘 이벤트, 환경 30–60초 간격. 실제 센서가 없는 offset/tilt는 수동 검사값으로 명시하고 자동측정으로 위장하지 않는다.
- 검증: 동일 recipe에서 정렬만 재설정, 기준 방향이 다른 웨이퍼를 대조; 비대칭 패턴이 웨이퍼 좌표와 장비 좌표 중 무엇을 따라가는지 비교.
- 모션: 실제 장비 사진 위에 홀더 확대 창 → 웨이퍼 삽입 → notch 정렬 → 클램프 닫힘. 정렬오차 slider를 움직이면 입사거리와 좌우 색상 분포가 변한다. 파티클을 두께 불균일의 보편적 단일 원인으로 표현하지 않는다.

## 2. 진공 형성 / 장치: 드라이 또는 러핑 펌프 + 터보분자 펌프·밸브·진공 게이지

러핑 펌프가 초기 기체를 제거하고 터보 펌프가 고진공 영역을 담당한다. base pressure는 Ar 투입 전 압력이며 증착 중 process pressure와 다르다. 진공 게이지는 측정 범위·원리·기체 의존성을 가진다. Pirani/이온계는 기체 종류에 영향을 받고, 공정 제어에는 용량식 게이지가 흔히 사용된다.[S2,S3]

- 조절: pumpdown 유지시간, 진공 endpoint, 승인된 퍼지/챔버 건조 절차. 펌프 교체·실링 정비는 recipe slider가 아닌 유지보수 조치.
- 관측: pressure(t), dlogP/dt, endpoint, time_to_endpoint, 펌프 회전수/상태, foreline pressure, 밸브 위치, 누설검사, RGA H₂O/O₂(장치가 있을 때), 씰/정비 이력.
- 환경: 습도·문열림시간 증가 → 표면 흡착수 증가 가능 → outgassing·배기 지연. 온도·재료·오염도·표면적도 영향을 준다. 습도 하나만으로 잔류가스나 두께의 부호·크기를 확정할 수 없다.[S2]
- 데이터: 압력 로그 1–5초(교육용), 게이지 ID/단위/교정일/유효범위, 결측 플래그. 진공이 나쁘면 문 누설, 흡착수, 펌프 성능, 게이지 이상을 경쟁 가설로 유지.
- 검증: blank pumpdown, pressure rise test, 승인된 누설검사/RGA, 동일 노출시간 대조. 단순 압력상승만으로 씰 누설을 확정하지 않는다.
- 모션: 분자가 챔버 → 터보 로터 → backing pump로 이동하고 log압력 그래프가 동시 하강. 습도는 벽에 붙었다가 떨어지는 물 분자로 표현한다.

## 3. Ar 주입 / 장치: 가스 공급·레귤레이터·차단밸브·MFC·압력게이지·APC 스로틀밸브

MFC가 유입 유량을 제어하고, APC는 측정 압력을 목표와 비교해 배기밸브를 조절한다. Ar 유량을 늘려도 APC가 정상적으로 보상하면 정상상태 압력은 유지될 수 있다. 유량과 압력은 독립적인 조절축으로 다뤄야 하며, 밸브 포화나 제어 실패 시 상호작용이 커진다.[S4]

- 조절: Ar flow setpoint(sccm), process pressure setpoint(mTorr), 안정화 유지시간(s); APC tuning은 자격 있는 장비 담당자 변수.
- 관측: flow_actual, pressure_actual, valve_position(%), 공급압, gas lot/purity, MFC 교정, 도달시간·overshoot·표준편차.
- 데이터: 안정화·증착 중 1초 권장 예시; setpoint/actual을 별도 저장. 평균만 저장하면 발진과 초기 과도상태를 놓친다.
- 검증: 유량계 검증, 밸브 응답 시험, 고정 압력에서 flow 변경과 고정 flow에서 pressure 변경을 분리. pressure↑ → 충돌·플럭스 변화 경로는 가능하지만 균일도 변화 방향은 기하와 조건에 달린다.[S5]
- 모션: MFC 입구와 배기 APC 양쪽을 보여준다. flow slider를 올리면 유입 입자와 밸브 열림이 함께 변하며 압력 PID 루프가 보인다.

## 4. 플라즈마·조건화 / 장치: RF 발생기·매칭네트워크·마그네트론·SiO₂ 타깃·냉각회로·셔터

Ar가 안정화된 뒤 RF를 인가해 방전을 점화한다. 매칭 회로는 변화하는 플라즈마 임피던스에 맞춰 반사전력을 줄인다. 셔터가 닫힌 상태에서 타깃을 조건화한다. 점화·램프·조건화는 실제 증착시간과 분리한다.[S1,S6]

- 조절: forward power(W), power ramp(W/min), conditioning time(s), 압력. 반사전력은 독립 조절값이 아니라 매칭/부하 상태의 관측량.
- 관측: forward/reflected(t), match capacitor/position, ignition delay, arc event, plasma on/off, target cooling flow/temp, target age(kWh), target lot, 타깃 두께·침식 점검.
- 데이터: 기본 1초 + arc/trip 이벤트의 장비 원시 타임스탬프. 1초 로그로 μs급 현상을 직접 재현한다고 주장하지 않는다.
- 검증: RF 반사 증가가 먼저인지, 압력 변화가 먼저인지 시간 순서를 확인. 매칭 불량·케이블/커넥터·가스/타깃 상태를 구분한다. P_forward−P_reflected는 지정 계측면의 순전력이며 케이블/매치 손실을 제외한 타깃 흡수전력과 완전히 같지 않다.
- 모션: 전자는 타깃 근처 자기장에 구속되는 경향, Ar+가 타깃 쪽으로 가속, 물질 방출을 구분 색으로 표현. 모든 Ar가 이온이 되거나 분출종이 전부 완전한 SiO₂ 분자라고 표현하지 않는다.

## 5. 증착 / 장치: 셔터·타깃·회전 모터/엔코더·기판 홀더·기하 조절부

셔터 개방 후 타깃에서 방출된 종이 웨이퍼에 도달해 막을 만든다. 회전은 방위 방향 입사 차이를 평균화하지만 중심–가장자리 오차를 항상 제거하지 않는다. 타깃–기판 거리·offset·각도·타깃 크기·침식 형상·압력·회전이 함께 균일도에 작용한다. Lesker의 특정 형상/재료 수치를 SiO₂ 장비의 보장값으로 옮기지 않는다.[S5]

- 조절: deposition duration(s), rotation(rpm), throw distance(mm), 승인된 타깃 offset/angle, RF/pressure recipe. 시간은 주로 평균 두께를 바꾸며 불균일 원인 자체를 고치지 못할 수 있다.
- 관측: 실제 shutter open/close feedback, 회전 actual·중단, pressure/RF trace, substrate temp, 냉각, target usage, 유지보수, 챔버 coating 누적량.
- 데이터: 1초 수준 로그 + 셔터/RF 이벤트. effective exposure는 shutter open과 plasma on의 겹친 시간으로 계산. 센서가 없으면 command와 feedback을 혼동하지 않는다.
- 검증: 회전 이탈과 비대칭 맵을 함께 비교, 엔코더 정상 여부 독립 확인. 거리 증가의 rate–uniformity tradeoff를 실험으로 정량화. 타깃 교체 전후는 age/recipe/chamber를 통제.
- 모션: off-axis 플럭스 + 회전 + 실제 셔터 움직임 + 막 성장 단면 + 2D map을 동기화. 색 변화는 가상 두께 범례임을 명시.

## 6. 두께 계측 / 장치: 분광 타원편광계·광원/편광계·검광계·검출기·XY stage

냉각·배기종료·언로딩 이후 웨이퍼를 측정한다. 입사/반사 편광 변화 Ψ,Δ와 광학모델로 두께와 광학상수를 추정한다. 좌표, 입사각, 파장범위, 층구조와 fit quality를 함께 저장해야 공정오차와 계측오차를 구분할 수 있다.[S7]

- 조절: map coordinates, edge exclusion, 입사각, wavelength range, optical model/version, repeat count. 모델을 맞추려고 임의로 바꿔 품질 PASS를 만들지 않는다.
- 관측: thickness_nm, n/k, MSE/residual, raw Ψ/Δ(지원 시), reference wafer, 재장착 반복값, tool/operator, 대기 노출/계측 대기시간.
- 데이터: 우선 고정 25point map(중심+3개 반경×8방위) + center/edge 반복. 균일도 U=(max−min)/(2×mean)×100%로 정의를 고정. 위치별 값·edge exclusion 변경하면 U를 직접 비교하지 않는다.
- 검증: 같은 wafer 반복/재장착/다른 operator; reference 검사; 독립 step-height 측정 가능한 witness와 교차확인. 모델 편향이면 모든 웨이퍼 평균이 움직일 수 있으므로 곧바로 RF 원인으로 분류하지 않는다.
- 모션: 실제 계측기 사진에서 입사 팔 → 표면 → 반사 팔을 광로로 연결, XYstage가 25좌표 이동, map이 순서대로 채워진다.

## 처음부터 쌓는 데이터와 학습

1. 데이터 계약: experiment_id/run_id/wafer_id/chamber_id/recipe_version/stage_id/asset_id/timestamp_UTC/unit/setpoint/actual/quality_flag. 환경·정비·계측은 별도 테이블로 연결한다. raw는 불변 보관, 변환 버전과 교정 이력을 남긴다.
2. 계측 검증: 정상 기준 웨이퍼의 반복·재장착·작업자 측정으로 변동을 추정한다. 측정 시스템이 불안정하면 공정 학습 전에 고친다.
3. 기준 데이터: chamber/recipe별 정상 후보를 수집(교육용 시작 예: 20–30 runs), 정상 여부는 품질 결과만이 아니라 공정 조건·계측 유효성·정비 기록으로 검토한다. 기준 확정 전에는 '학습 부족' 표시.
4. 특징: vacuum time-to-endpoint/곡선 기울기, Ar 안정시간/압력 RMS, RF 반사 비율/arc 수, 실증착시간·회전 dropout, 맵 평균/방사형·방위형 성분, 환경과 노출시간. 결측 자체도 기록한다.
5. 시간 순서 holdout: 이전 runs로 기준 학습, 뒤 runs로 평가. 한 wafer의 point를 train/test로 나누면 누설된다. 같은 lot/정비 episode는 같은 split. chamber별 성능도 비교한다.
6. 원인 검증: 증상 → 경쟁가설 → 해당 stage trace → 확인 실험 → 조치 전후/대조군 → resolved/not-resolved/undetermined. 합성 주입 정답은 학습 입력에서 분리하고 평가에만 사용한다.
7. 누적 갱신: 새 데이터는 pending → 검토 → baseline eligible 상태. 이상 run을 자동 정상 기준에 넣어 고장을 정상화하지 않는다. 새 모델 버전/학습 범위/검증 결과를 보관한다.

## 균일도 최적화: 제안 DOE, 교육용 설계

- 먼저 fixture·회전·RF 안정성·계측을 확인한다. 불안정한 장비의 recipe 최적화는 재현성이 없다.
- 목표: U 감소 + 평균100nm 목표 오차 + throughput + 파티클/응력/광학품질 제약. 평균만100nm가 되어도 불균일할 수 있다.
- 스크리닝 예: pressure 3/5mTorr × RF130/170W × rotation10/30rpm의 2³=8조건, 중앙4회; 허용범위 확인 전 실제 장비 실행값으로 제시하지 않는다. throw distance는 장비 고정 가능한 별도 block으로 다룬다.
- 순서 무작위화, day/chamber/target-age 블록, 중앙조건 반복으로 드리프트·곡률을 확인한다. 범위 내 2수준 결과는 2차 곡면을 충분히 결정하지 못한다.[S8]
- 유의한2–3인자를 중앙합성/Box-Behnken 등 반응표면 설계로 확장하고, pressure×distance, RF×pressure, offset×rotation 같은 상호작용을 탐색한다. NIST는 중심점/블록을 갖춘 반응표면 설계를 설명한다.[S9]
- 예측 최적점은 새 웨이퍼·다른 날·target age에서 반복 검증한다. 테스트 데이터 중 가장 좋은 1점을 '최적 공정'이라고 확정하지 않는다.
- simulator slider의 즉시 결과는 가정된 반응모델의 예측이다. 실제 과거 데이터로 적합하지 않았다면 '학습으로 찾은 최적값'이라고 표시하지 않는다.

## 확인한 1차 출처

- S1 Duke SMIF, SPUT2 Operating Procedure Rev2: https://smif.pratt.duke.edu/sites/smif.pratt.duke.edu/files/operating/SPUT2_Operating_Procedure_r2.pdf
- S2 Pfeiffer Vacuum Technology Book II, 오염·흡착수: https://www.pfeiffer-vacuum.com/api/empolis/resource/environment/project1_p/documents/pfeifferSharepointProd/10256-vacuum-technology-book-ii-part-2.pdf
- S3 Pfeiffer vacuum measurement application notes: https://www.pfeiffervacuum.com/no/en/knowledge/vacuum-technology/knowledge-book/5-vacuum-measuring-equipment/5.2-application-notes.html
- S4 MKS252D 공식 매뉴얼, flow/pressure/downstream control: https://api.p1.mks.com/mam/celum/celum_assets/resources/252Dman.pdf?1=
- S5 Lesker magnetron performance/geometry/uniformity: https://www.lesker.com/newweb/ped/rateuniformity.cfm
- S6 Advanced Energy forward/reflected power: https://www.advancedenergy.com/ja-jp/about/news/blog/understanding-forward-and-reflected-power-in-rf-systems/
- S7 J.A.Woollam FAQ: https://www.jawoollam.com/resources/ellipsometry-faq
- S8 NIST response surface designs: https://www.itl.nist.gov/div898/handbook/pri/section3/pri336.htm
- S9 NIST blocked response surface: https://www.itl.nist.gov/div898/handbook/pri/section3/pri3364.htm
- S10 Texas A&M Lesker PVD75 SOP: https://aggiefab.tamu.edu/wp-content/uploads/2023/06/Operation-Spec-Lesker-PVD-75-RF-Sputter-Rev2.pdf

## 재사용 가능한 실제 사진 (라이선스 페이지 확인 완료)

사진은 장비의 실제 외관 예시이며 ONFILM 가상 장비와 동일한 모델/내부배치를 뜻하지 않는다. 해당 사진 위에 주석·crop·motion을 더했다면 변경 내역을 표시한다. BY-SA사진 변형물에는 동일 라이선스를 적용하고 출처/저자/라이선스 링크를 유지한다. 제조사 PDF사진은 공개 열람 가능하더라도 자동 재사용 허용으로 보지 않는다.

|사진|저자|라이선스|원본 페이지|
|---|---|---|---|
|Cornell AJA sputtering system|a13ean|CC BY-SA 3.0|https://commons.wikimedia.org/wiki/File:Sputtering_system.jpg|
|Turbomolecular Pump (2012, 대문자P)|Michael Pereckas|CC BY 2.0|https://commons.wikimedia.org/wiki/File:Turbomolecular_Pump.jpg|
|Ellipsometer at LAAS-CNRS|Guillaume Paumier|CC BY-SA 3.0|https://commons.wikimedia.org/wiki/File:Ellipsometer_at_LAAS.jpg|
|Rudolph Research Ellipsometer, UAH|AlabamaUSA|CC BY-SA 3.0|https://commons.wikimedia.org/wiki/File:Ellipsometer.JPG|

라이선스: https://creativecommons.org/licenses/by-sa/3.0/ 및 https://creativecommons.org/licenses/by/2.0/ . 전자레인지용 cavity magnetron 사진은 스퍼터링 마그네트론과 다른 장치이므로 사용 금지(검색어 magnetron의 함정).
