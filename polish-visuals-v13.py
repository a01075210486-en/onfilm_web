from pathlib import Path
p=Path('dist/nu-desk.js');s=p.read_text(encoding='utf-8');start=s.index('function map(');end=s.index('function runButton(',start);s=s[:start]+"function map(run){return WaferMap.render(run)}\n"+s[end:]
s=s.replace('6개 공정의 장치와 3D 동작','6개 공정의 장치와 2D 모션').replace('NU INVESTIGATION / v9','NU INVESTIGATION / v13')
s=s.replace('25점·150mm·edge exclusion10mm. 숫자는 nm. 색은 각 웨이퍼 평균 대비 ±12nm 기준이며 색만으로 절대 두께를 비교하지 않습니다.','150mm · 고정25점 · edge exclusion10mm. 점·숫자는 원래 계측값(nm), 배경은 25점의 보간 표현입니다. NU는 원래 25점으로 계산합니다. 양쪽 색 범위는 각 웨이퍼 평균 대비 ±12nm로 동일하며 바깥 회색 띠는 제외 영역입니다.')
s=s.replace('data/nu-method-v9.md','data/stage-coverage-v13.md')
needle='<p>오염·침식·구동 마모는 독립적으로 누적됩니다.'
s=s.replace(needle,'<p class="nu-hint">공정별 확인: 초기 상태에서 02 진공·03 Ar·04 RF 사례를 선택하거나, 아래 ‘다음 run 사건’으로 추가할 수 있습니다. 기존 기록에는 새 오류를 소급 적용하지 않습니다.</p>'+needle)
p.write_text(s,encoding='utf-8')
p=Path('dist/process-2d.js');s=p.read_text(encoding='utf-8');s=s.replace('fill="#142d45" stroke="#7d9bb5" stroke-width="4"','fill="url(#chamber-metal)" stroke="#8eaac1" stroke-width="4" filter="url(#component-shadow)"').replace('fill="#be9bef"/>','fill="url(#target-metal)"/>').replace('fill="#5bb3f0"/>','fill="url(#wafer-surface)"/>')
s=s.replace('<defs><marker', '''<defs><linearGradient id="scene-bg" x2="0" y2="1"><stop stop-color="#173650"/><stop offset="1" stop-color="#081827"/></linearGradient><linearGradient id="chamber-metal" x2="1" y2="1"><stop stop-color="#34516d"/><stop offset=".45" stop-color="#1c354e"/><stop offset="1" stop-color="#132a40"/></linearGradient><linearGradient id="target-metal" x2="0" y2="1"><stop stop-color="#e8dbff"/><stop offset=".5" stop-color="#ba96ec"/><stop offset="1" stop-color="#8b67bd"/></linearGradient><linearGradient id="wafer-surface" x2="0" y2="1"><stop stop-color="#b2edff"/><stop offset="1" stop-color="#3f8fc9"/></linearGradient><filter id="component-shadow" x="-.2" y="-.2" width="1.4" height="1.5"><feDropShadow dx="0" dy="5" stdDeviation="7" flood-color="#020c17" flood-opacity=".28"/></filter><pattern id="scene-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#92b3cd" stroke-width=".4"/></pattern><marker''')
s=s.replace('<rect width="820" height="470" rx="12" fill="#0d2034"/>','<rect width="820" height="470" rx="12" fill="url(#scene-bg)"/><rect width="820" height="470" rx="12" fill="url(#scene-grid)" opacity=".16"/>')
s=s.replace('rx="8" fill="${color}" stroke="#648099"','rx="10" fill="${color}" stroke="#90a8bd" filter="url(#component-shadow)"')
p.write_text(s,encoding='utf-8')
p=Path('dist/index.html');s=p.read_text(encoding='utf-8').replace('studio.css?v=12.0','studio.css?v=13.0').replace('process-2d.js?v=12.0','process-2d.js?v=13.0').replace('nu-investigation.js?v=8.0','nu-investigation.js?v=13.0').replace('nu-lifecycle.js?v=9.0','nu-lifecycle.js?v=13.0').replace('nu-desk.js?v=10.0','wafer-map.js?v=13.0"></script><script src="nu-desk.js?v=13.0').replace('equipment-checks.js?v=10.0','equipment-checks.js?v=13.0').replace('NU DESK / v12','NU DESK / v13');p.write_text(s,encoding='utf-8')
p=Path('dist/studio.css');p.write_text(p.read_text(encoding='utf-8')+'''\n/* v13: interpolated wafer maps with measured-point overlays */
.nu-map-polished{width:310px!important;max-width:100%;height:auto;filter:drop-shadow(0 8px 16px #2443660a)}.nu-maps .card{background:linear-gradient(150deg,#fff,#f9fbfe);padding:23px!important;border-color:#d8e3ef}.nu-maps h3{font-size:15px;margin-bottom:8px}.nu-maps p{font-size:13px}.process2-motion{box-shadow:0 12px 32px #15334e14;border:1px solid #28465f}.process2-photo{box-shadow:0 10px 28px #263f5607}.process2-heading{background:linear-gradient(90deg,#193d58,#112b42);border-bottom:1px solid #41627a66}.process2-heading b{color:#d5eaf8}.process2-takeaways article{box-shadow:0 5px 16px #26466705}@media(max-width:760px){.nu-map-polished{width:290px!important}}
''',encoding='utf-8')
# Shared render tests now load the display-only wafer module.
for name in ['test-routes.cjs','test-equipment-link-v10.cjs','test-lifecycle-ui-v9.cjs']:
 p=Path(name);s=p.read_text(encoding='utf-8')
 if name=='test-routes.cjs':s=s.replace("'nu-desk.js','equipment-checks.js'","'wafer-map.js','nu-desk.js','equipment-checks.js'")
 else:s=s.replace('Fab:F,','Fab:F,WaferMap:require(\'./dist/wafer-map.js\'),')
 p.write_text(s,encoding='utf-8')
