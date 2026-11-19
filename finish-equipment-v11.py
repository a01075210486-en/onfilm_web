from pathlib import Path
p=Path('dist/equipment-desk.js');s=p.read_text(encoding='utf-8').replace("evaluations.filter(x=>x.status==='attention').length", "evaluations.filter(x=>(!filter||x.asset.stage===filter)&&x.status==='attention').length").replace("evaluations.filter(x=>x.status==='pending').length", "evaluations.filter(x=>(!filter||x.asset.stage===filter)&&x.status==='pending').length")
s=s.replace('</textarea></label><div class="actions"><button id="eq10-save"','</textarea></label></details><div class="actions"><button id="eq10-save"').replace('\n</details></section><section class="eq11-step eq11-next">','\n</section><section class="eq11-step eq11-next">')
p.write_text(s,encoding='utf-8')
p=Path('../PVD_프로젝트_전체흐름_및_진행방향.md');s=p.read_text(encoding='utf-8');marker='## 장비 페이지 보완 — v10 원인 조사와 연결';s=s.replace(marker,'''## 장비 페이지 정리 — v11 필터 유지·점검 목적 명확화

장비를 클릭할 때 전체 장비로 돌아가던 원인은 상세 주소 처리에서 공정 필터를0으로 초기화하던 코드였다. 공정 필터를 유지하고 장비·필터를 주소에 함께 기록하도록 수정했다. 장비 전환·재검사·공정 전환·전체 장비·새로고침·과거 주소 복원·원인 후보 바로가기를 검사했다.

장비 화면의 목적은 **정상 기록과 차이 확인 → 부위별 경쟁 원인 구분 → 선택 계통 조치 후 회복 검증**이다. 화면 상단에 점검 순서와 먼저 확인할 관측 이상 장비를 표시하고, 상세에는 현재 판단과 다음 행동을 먼저 배치했다. 관측 이상·미점검·신호 범위 내·추가 자료 필요를 구분한다. 메모·이력·문헌은 접어두고 점검 결과 저장 버튼은 계속 보이게 했다. 공정 기록 확인 전에는 조치 준비를 진행하지 않는다.

기존 웨이퍼·연속 장비 상태·장비별 메모 저장 형식은 유지했다. 브라우저 조작·화면 캡처 없이 코드 기반 상호작용 검사와 기존 연결 검사를 수행한다.

'''+marker);p.write_text(s,encoding='utf-8')
p=Path('dist/data/equipment-link-v10.md');s=p.read_text(encoding='utf-8');s=s.replace('# v10 장비 점검과 원인 조사 연결','# 장비 점검과 원인 조사 연결\n\n## v11 화면 개선\n\n공정 필터를 고른 뒤 장비를 선택해도 같은 공정 목록이 유지된다. 주소에 장비·필터를 함께 기록해 새로고침과 주소 이동에도 복원한다. 화면은 기록 비교 → 부위 확인 → 회복 검증의3단계로 정리하고, 관측 이상 장비 바로가기와 현재 판단·다음 행동을 먼저 보여준다. 메모·문헌·이력은 접어두며 점검 저장 버튼은 항상 표시한다. 공정 기록을 열기 전 조치 준비는 차단한다. 기존 저장 기록은 유지한다.');p.write_text(s,encoding='utf-8')
