/* Reusable photographs: original credits/licenses stay with each comparison. */
window.ProcessMedia=(()=>{'use strict';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const photo=(path,title,file,author,version,note,look)=>({path,title,file,author,version,note,look});
const lab=photo('assets-v20/university-sputter-system.jpg','대학 연구실의 스퍼터링 시스템','Sputterer.JPG','AlabamaUSA','3.0','University of Alabama in Huntsville의 Denton 장비. 가상 SiO₂ 장비와 다른 시스템입니다.','챔버 위의 소스, 전원 랙, 제어 화면이 서로 연결된 모습을 보세요.');
const coater=photo('assets-v20/sputter-experiment.jpg','실험실의 소형 스퍼터 코터','Gold_sputter_machine.jpg','Tobias Brenner','4.0','금 코팅용 소형 장비입니다. SiO₂ RF 공정이나 150 mm 웨이퍼 장비 사진은 아닙니다.','투명 챔버와 아래의 압력·시간 제어부를 비교하세요.');
const flow=photo('assets-v20/mass-flow-controller.jpg','가스 유량제어 장치의 실물 예','Massflow_gas_flow_controller.jpg','ரோஜா','3.0','LAMBDA 벤치형 장치입니다. 반도체용 MFC와 외형·용도가 다르며 내부 센서 구조는 보이지 않습니다.','유량 설정·표시 장치와 압력 게이지가 서로 다른 장치라는 점을 확인하세요.');
const records=[
 [lab,photo('assets-v5/wafer-tweezers.jpg','웨이퍼 취급 도구','Pince-a-wafer.jpg','Jérôme / RoB','3.0','웨이퍼 핀셋 사진이며 실제 장입 동작을 촬영한 사진은 아닙니다.','웨이퍼 접촉부와 취급 방향을 확인하세요.')],
 [photo('assets-v4/turbo-pump.jpg','터보분자펌프의 실제 구조','Turbomolecular_Pump.jpg','Michael Pereckas','2.0','실제 터보분자펌프입니다. 배기 계통 전체가 아닌 단일 장치 예시입니다.','입구 안쪽 날개와 하우징을 확인하고, 그림의 backing pump와 구분하세요.'),lab],
 [flow,photo('assets-v5/argon-cylinders.jpg','Ar 공급 실린더','Bottles_of_argon_gas_in_CERN.jpg','Unnerving duck','4.0','CERN의 Ar 공급원 사진입니다. 반도체용 순도나 PVD 공급 조건을 나타내지 않습니다.','실린더 → regulator → MFC → 챔버의 순서를 그림에서 찾아보세요.')],
 [photo('assets-v4/sputtering-plasma.jpg','실제 스퍼터링 플라즈마','Sputtering_plasma.jpg','Mario Geiger','3.0','실제 방전 사진입니다. 발광 색만으로 가스 조성·전력·두께를 판단할 수 없습니다.','타깃 가까이 국소화된 발광 영역과 그림의 방전 영역을 비교하세요.'),lab],
 [photo('assets-v4/magnetron-source.jpg','실제 마그네트론 방전','Magnetron_sputtering_source.jpg','Inmodus','3.0','실제 소스의 방전 사진입니다. 셔터와 웨이퍼 전체 배치는 보이지 않습니다.','타깃 부근 플라즈마와 방출 입자가 웨이퍼까지 이동하는 개념을 구분하세요.'),coater],
 [photo('assets-v4/ellipsometer.jpg','LAAS-CNRS의 실제 타원편광계','Ellipsometer_at_LAAS.jpg','Guillaume Paumier','3.0','별도 광학 계측 장비의 사진입니다. 가상 공정의 계측 레시피와 동일하지 않습니다.','양쪽 광학 암과 가운데 시료 스테이지를 그림의 입사·반사 광로에 대응시켜 보세요.')]
];
const study=[
 ['Duke · 장입·회전 간섭 확인 SOP','https://smif.pratt.duke.edu/sites/smif.pratt.duke.edu/files/operating/SPUT2_Operating_Procedure_r2.pdf'],
 ['Duke · 실제 pump down 절차','https://smif.pratt.duke.edu/sites/smif.pratt.duke.edu/files/operating/SPUT2_Operating_Procedure_r2.pdf'],
 ['Brooks · 실제 산업용 MFC 제품','https://www.brooksinstrument.com/products/mass-flow-controllers-meters'],
 ['IIT Kharagpur · RF 스퍼터 실험 시연','https://www.youtube.com/watch?v=mkTR9JJYnvY'],
 ['Lesker · 타깃·증착률·균일도 해설','https://www.lesker.com/newweb/ped/rateuniformity.cfm'],
 ['Woollam · 타원편광계 원리','https://www.jawoollam.com/resources/ellipsometry-tutorial']
];
function content(i,j=0){const p=records[i][j];return `<div class="pm-image"><img src="${p.path}" alt="${e(p.title)}" loading="lazy"><button class="btn pm-zoom" type="button" aria-expanded="false">사진 확대</button></div><h4>${e(p.title)}</h4><p class="pm-look">${e(p.look)}</p><p class="pm-note">${e(p.note)}</p><p class="pm-credit">${e(p.author)} · <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(p.file)}" target="_blank" rel="noopener">사진 출처</a> · <a href="https://creativecommons.org/licenses/${p.version==='2.0'?'by':'by-sa'}/${p.version}/" target="_blank" rel="noopener">CC ${p.version==='2.0'?'BY':'BY-SA'} ${p.version}</a><br>Wikimedia 축소본 · 비율 유지 표시 · 원본 라이선스 유지</p>`;}
function render(i){return `<section class="card process2-photo pm-gallery" aria-label="실제 장비 사진 비교"><div class="eyebrow">INSIDE THE REAL LAB</div><h3>실물에서 찾아보기</h3><div class="pm-tabs" role="group" aria-label="비교 사진 선택">${records[i].map((p,j)=>`<button type="button" data-photo="${j}" aria-pressed="${j===0}">${e(j===0?'핵심 장치':p===lab?'장비 전경':'다른 실물 예')}</button>`).join('')}</div><div id="pm-content">${content(i)}</div><a class="pm-study" href="${study[i][1]}" target="_blank" rel="noopener">${e(study[i][0])}</a>${[0,4].includes(i)?`<a class="pm-study" href="https://nanolab.berkeley.edu/public/process/reports/Update_2023.pdf#page=12" target="_blank" rel="noopener">UC Berkeley NanoLab / chamber &amp; load lock photos (p.12)</a>`:''}<p class="pm-note">실험 영상·장비사 자료는 원문에서 확인합니다.</p></section>`;}
function bind(i){const root=document.querySelector('.pm-gallery');if(!root)return;function zoom(){const b=root.querySelector('.pm-zoom');b?.addEventListener('click',()=>{const expanded=b.getAttribute('aria-expanded')!=='true';root.querySelector('.pm-image').classList.toggle('expanded',expanded);b.setAttribute('aria-expanded',String(expanded));b.textContent=expanded?'사진 축소':'사진 확대';});}root.querySelectorAll('[data-photo]').forEach(b=>b.addEventListener('click',()=>{const j=Number(b.dataset.photo);if(!records[i][j])return;root.querySelector('#pm-content').innerHTML=content(i,j);root.querySelectorAll('[data-photo]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));zoom();}));zoom();}
return {render,bind,records};})();
