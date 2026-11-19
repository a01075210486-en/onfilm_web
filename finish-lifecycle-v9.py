from pathlib import Path
p=Path('dist/nu-lifecycle.js');s=p.read_text(encoding='utf-8').replace("m.next_event_at=m.count+8+Math.floor(random(m)*13);}","m.next_event_at=m.count+1+8+Math.floor(random(m)*13);}").replace('m.drive_h=80;m.equivalent_drive_h=80','m.drive_h=0;m.equivalent_drive_h=0').replace('m.target_kWh=5;m.equivalent_target_kWh=5','m.target_kWh=0;m.equivalent_target_kWh=0');p.write_text(s,encoding='utf-8')
p=Path('dist/nu-desk.js');s=p.read_text(encoding='utf-8').replace("state=saved;state.version=9;N.normalize(state.machine)","state=saved;const migrated=state.version===8;state.version=9;N.normalize(state.machine);if(migrated)message='기존 v8 기록과 장비 상태를 이어왔습니다. 복합 사례는 연속 장비 상태 설정에서 새 초기 상태를 선택하거나 가속 누적·사건 추가로 확인할 수 있습니다.'")
s=s.replace("${esc((r.recovery.remaining_assets||[]).join(\" / \")||\"없음 또는 이전 버전 기록\")}","${esc(r.recovery.remaining_assets?(r.recovery.remaining_assets.join(\" / \")||\"없음\"):\"이전 버전 기록\")}")
p.write_text(s,encoding='utf-8')
p=Path('dist/studio.js');s=p.read_text(encoding='utf-8').replace('data/nu-method-v8.md','data/nu-method-v9.md');p.write_text(s,encoding='utf-8')
p=Path('test-nu-ui.cjs');p.write_text("// Compatibility entry point: active desk uses the persistent v9 lifecycle.\nrequire('./test-lifecycle-ui-v9.cjs');\n",encoding='utf-8')
p=Path('../PVD_프로젝트_전체흐름_및_진행방향.md');s=p.read_text(encoding='utf-8');start=s.index('## 현재 실행 범위 — v8 NU 원인 조사');end=s.index('## 1. 프로젝트의 최종 목적',start);s=s[:start]+'''## 현재 실행 범위 — v9 연속 장비 상태와 복합 원인 조사

사용 흐름은 **웨이퍼 run → NU 확인 → 정상 run과 공정별 비교 → 장비 재검사 → 선택 장비 조치 → 확인 run**이다. 각 run은 이전 장비 상태를 이어받는다. 매번 고장 이름 하나를 다시 뽑지 않는다.

구동 마모·실드 축적·타깃 침식은 독립적으로 누적된다. 커플링 교체·홀더 재조립·압력 변경·계측 스테이지 교체 사건은 특정 run부터 발생하고 해당 상태가 후속 run에도 남는다. 저장된 난수 상태와 사용량·사건을 복원하므로 재접속해도 같은 연속 운전이 이어진다. 정상 변동 때문에 NU가 매번 단조롭게 증가하거나 감소하지는 않는다.

새 세션 기본값은 구동·실드·타깃 열화가 겹친 복합 장비다. 기존 v8 데이터는 지우지 않고 이어간다. 기존 세션에서 복합 사례를 바로 확인하려면 ‘연속 장비 상태·사건 설정 → 다른 초기 장비 상태로 새 운전 시작 → 복합 열화에서 연속 운전’을 선택한다. 초기 상태 변경은 명시적으로 누를 때만 일어난다.

1장/10장 연속 run, 돌발 사건 켜기·끄기, 다음 run 사건 예약, 교육용×1·×20·×100 등가 열화 누적, 최근20run 추세와 조치 결과를 제공한다. 실제 run 수·구동시간·사용kWh와 가속 등가 이력을 구분한다. ×1에서는 짧은 운전에 비해 실제 장비 열화가 느릴 수 있다.

조치는 최신 현재 장비에서 선택한 계통만 바꾼다. 과거 웨이퍼로 되돌아가 현재 상태를 초기화하지 않는다. 기존 스냅샷은 보존한다. 확인 run에서 NU와 잔여 관측 후보를 함께 확인하여 회복·부분 회복·미회복을 구분한다. 한 계통의 신호가 해소되어도 다른 후보가 남으면 원인 조사 완료로 보지 않는다.

검증 예시: 복합 상태 **NU8.104% → 회전부 조치7.908%(실드·타깃 남음) → 실드 조치5.599%(타깃 남음) → 타깃 조치1.077%(회복)**. 공간 효과가 겹치거나 상쇄되므로 이 차이를 실제 장비 원인별 기여율로 해석하지 않는다.

기준 웨이퍼는 기존과 같이 recipe/config v8-A·chamber A의 정상60장 중 평균95–105nm 및 NU≤5%를 통과한 최저 NU run이다. 별도20장 집단 수준도 함께 표시한다. 전역 최적 레시피나 실측 학습 원인 분류기로 부르지 않는다. 물리 반응 계수·열화 속도·사건 간격·판정 문턱은 교육용 가정이고 실제 정비 주기와 구분한다. LLM은 연결하지 않았다.

상세: [v9 방법·가정](onfilm-portal/dist/data/nu-method-v9.md). 현재 검증은 코드 기반 상태 전이·연속 운전·복합 조치·세션 복원·화면 동작 검사이다. 사용자 요청에 따라 이번 수정에서는 화면 캡처와 브라우저 조작을 사용하지 않았다. 아래 이전 설계 기록은 현재 구현 범위와 구분한다.

'''+s[end:];p.write_text(s,encoding='utf-8')
