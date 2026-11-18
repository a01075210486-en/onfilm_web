# ONFILM 공정 인사이트

교육용 가상 반도체 기업의 RF 스퍼터링 분석 포털. `dist/index.html`을 열거나 `python -m http.server 8000 --directory dist`로 실행합니다. 빌드와 npm 설치가 필요 없습니다.

기능: 6단계 공정 탭, 챔버 필터, wafer/run 선택, 계산된 평균·U·CV·증착률, SVG 추세/맵, 가설별 검증 계획, CSV와 분석 요약 다운로드, 검색, 모션 정지, 반응형 레이아웃.

모든 데이터는 합성입니다. `dist/app.js`의 고정 시드 20261118과 생성식으로 재현됩니다. 실제 장비 연결·로그 업로드·자동 인과 추론 기능은 포함하지 않습니다. 데이터 연결 시 run/wafer ID, 좌표, 단위, 모델 버전, 이벤트 시간 검증이 선행되어야 합니다.

사진: Alexandre Debiève / Unsplash (Unsplash License). 서체: Pretendard (SIL OFL 1.1, CDN 로딩 / 시스템 폰트 대체). 모션과 차트는 자체 CSS/SVG. 상세 출처는 홈페이지 하단에서 열 수 있습니다.
