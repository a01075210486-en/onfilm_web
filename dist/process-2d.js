/* Original SVG educational illustrations. Geometry, particle density, speed and film thickness are not to scale. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f();else root.Process2D=f()})(globalThis,function(){'use strict';let active=null;
const stages=[
{name:'장입',slug:'loading',focus:'위치·표면·고정 상태를 준비',record:'편심·기울기 / notch 방향 / 표면·노출 이력',risk:'정렬 변화 → 비대칭 분포. 회전 이상과 함께 구분',asset:'HOLDER-01',match:'사진에서는 챔버 외관과 시료 접근부를 확인하세요. 내부 홀더·이송 경로는 장비마다 다릅니다.',photo:'assets-v4/sputtering-system.jpg',parts:['시료 이송','홀더 정렬','클램프 고정']},
{name:'진공 형성',slug:'vacuum',focus:'Ar 주입 전에 잔류 기체를 배기',record:'압력 곡선 / 베이스 압력 / 도달 시간',risk:'배기·누설·탈기·게이지를 독립 검사로 구분',asset:'PUMP-01',match:'실제 펌프의 금속 하우징 안에 회전 날개가 있습니다. 개념도는 배기 방향을 펼쳐 표현합니다.',parts:['러핑 배기','터보 배기','베이스 압력 확인']},
{name:'Ar 주입',slug:'argon',focus:'유량과 압력을 서로 다른 장치로 제어',record:'Ar SP/PV / 압력 SP/PV / APC 개도',risk:'설정 변경과 MFC·게이지·APC 추종 이상을 구분',asset:'MFC-Ar-01',match:'사진은 Ar 공급용 실린더입니다. MFC·압력 게이지·APC는 이 사진에 보이지 않아 왼쪽에서 기능을 분리해 그렸습니다.',parts:['Ar 유입','압력 측정','APC 배기량 보상']},
{name:'플라즈마·조건화',slug:'plasma',focus:'RF 방전 안정화, 셔터는 닫힘',record:'전진·반사 RF / 압력 / 조건화 시간',risk:'반사 증가의 선후 관계로 RF·가스·타깃 가설 분리',asset:'RF-GEN-01',match:'사진의 발광 영역이 개념도의 보라색 방전 영역에 해당합니다. 색만으로 입자종·전력·막 두께를 판정하지 않습니다.',parts:['RF 점화','Ar⁺ → 타깃 충돌','셔터 닫고 조건화']},
{name:'증착',slug:'deposition',focus:'셔터 개방 → 노출·회전 → 막 성장',record:'셔터 피드백 / rpm SP/PV / 사용량·오염 이력',risk:'회전 손실·침식·박리물은 함께 존재할 수 있음',asset:'ROT-01',match:'사진은 실제 스퍼터링 소스의 방전 장면입니다. 웨이퍼·실드·셔터의 전체 위치를 보여주는 사진은 아닙니다.',parts:['셔터 개방','회전으로 방위 평균화','막 성장·분포 확인']},
{name:'두께 계측',slug:'metrology',focus:'언로딩 후 별도 장비에서 광학 추정',record:'고정25점 / Ψ·Δ·모델 / 표준·반복·독립값',risk:'좌표·모델 오류와 실제 증착막 변화를 구분',asset:'XY-STAGE-01',match:'실제 계측기의 광학 암·시료 스테이지가 개념도의 입사부·반사 검출부·XY 스테이지에 해당합니다.',parts:['편광 빛 입사·반사','Ψ·Δ와 층 모델','고정25점·표준 확인']}
];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function svg(stage,frame=0,{motion=true}={}){
 const k=Math.max(0,Math.min(2,frame)),s=stages[stage],id='atlas-'+stage,cyan='#63dce4',gold='#f7c56b',violet='#bf9eff',pink='#ff9ab0';
 const t=(x,y,str,cls='label')=>`<text x="${x}" y="${y}" class="${cls}">${esc(String(str).replace(/\u207a/g,'+').replace(/\u207b/g,'-'))}</text>`;
 const line=(d,c='#7595b0',w=2,dash='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const flow=(d,c=cyan,w=2)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" marker-end="url(#${id}-arrow)"/>`;
 const dot=(d,color,delay=0,dur=3,r=3)=>{const p=d.match(/^M([\d.-]+)[ ,]([\d.-]+)/);return `<circle r="${r}" fill="${color}" ${!motion?`cx="${p?.[1]||0}" cy="${p?.[2]||0}"`:''}>${motion?`<animateMotion path="${d}" dur="${dur}s" begin="-${delay}s" repeatCount="indefinite"/>`:''}</circle>`};
 const card=(x,y,w,h,head,sub,accent=cyan)=>`<g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#172d43" stroke="#405d76"/><rect x="${x}" y="${y+12}" width="3" height="${h-24}" rx="2" fill="${accent}"/>${t(x+16,y+29,head,'component')}${sub?t(x+16,y+52,sub,'small'):''}</g>`;
 const badge=(x,y,n,label,active=false)=>`<g><circle cx="${x}" cy="${y}" r="15" fill="${active?cyan:'#23445d'}" stroke="${active?cyan:'#59768e'}"/>${t(x,y+5,n,active?'badge-active':'badge')}${t(x+25,y+6,label,'label')}</g>`;
 const wafer=(x=325,y=423,w=290)=>`<rect x="${x}" y="${y}" width="${w}" height="8" rx="4" fill="url(#${id}-wafer)"/><path d="M${x+10} ${y+10}H${x+w-10}l-15 26H${x+25}Z" fill="#63849a" stroke="#a9bfcb"/><rect x="${x+w/2-33}" y="${y+36}" width="66" height="48" rx="5" fill="url(#${id}-metal)"/>`;
 const chamber=(open=false)=>`<rect x="246" y="142" width="448" height="374" rx="43" fill="url(#${id}-metal)" stroke="#a9bbc8" stroke-width="2"/><rect x="263" y="159" width="414" height="340" rx="30" fill="#0e2032" stroke="#546d81"/><path d="M285 175H655M279 479H661" stroke="#2d475c" stroke-width="2"/>${[290,350,410,470,530,590,650].map(x=>`<circle cx="${x}" cy="151" r="3" fill="#d0dce4"/><circle cx="${x}" cy="507" r="3" fill="#d0dce4"/>`).join('')}${open?`<path d="M247 209L212 181V449L247 469" fill="#49667b" stroke="#a5bdcd" stroke-width="3"/>`:''}`;
 const target=()=>`<path d="M351 160V191M589 160V191" stroke="#5b829a" stroke-width="9"/><rect x="338" y="177" width="264" height="20" rx="5" fill="#a6bdca"/><path d="M351 177v-15h239v15" fill="none" stroke="#55bad8" stroke-width="5"/>${[0,1,2,3,4,5].map(j=>`<rect x="${355+j*39}" y="195" width="31" height="18" rx="3" fill="${j%2?'#658fca':'#d77d8d'}"/>`).join('')}<rect x="335" y="215" width="270" height="14" rx="3" fill="#dac8f8"/><rect x="335" y="228" width="270" height="3" fill="#f3eaff"/>`;
 const shutter=(opened=false)=>`<g><path d="M${opened?713:300} 347H${opened?861:641}" stroke="#c1934e" stroke-width="10" stroke-linecap="round"/><path d="M${opened?713:641} 347H724V370" fill="none" stroke="#8ca5b7" stroke-width="5"/><circle cx="724" cy="373" r="9" fill="#6e899e"/>${t(opened?738:326,opened?331:377,opened?'SHUTTER OPEN':'SHUTTER CLOSED','amber')}</g>`;
 const plot=(x,y,w,h,values,label,color=cyan)=>`<g>${t(x,y-14,label,'small')}<path d="M${x} ${y}V${y+h}H${x+w}" fill="none" stroke="#5a758b"/><path d="${values.map((v,j)=>(j?'L':'M')+(x+j*w/(values.length-1))+' '+(y+h-v*h)).join(' ')}" fill="none" stroke="${color}" stroke-width="3"/></g>`;
 let body='';
 if(stage===0){
  body=chamber(true)+target()+wafer().replace(/<rect x="325" y="423"[^>]*\/>/,'')+shutter(false);
  body+=`<g ${motion&&k===0?'class="atlas-transfer"':''}><path d="M46 397H333" stroke="#acbbc5" stroke-width="9"/><path d="M96 391H335" stroke="#d9eff8" stroke-width="6"/><rect x="${k===0?88:324}" y="${k===0?383:416}" width="${k===0?230:290}" height="7" rx="4" fill="${cyan}"/></g>`;
  if(k===1)body+=line('M470 260V469M300 418H641',cyan,1.6,'6 6')+`<path d="M470 401v30m-15-15h30" stroke="#edffff" stroke-width="2"/>`;
  if(k===2)body+=`<path d="M318 394v32h19M622 394v32h-19" stroke="${gold}" stroke-width="10" fill="none" stroke-linejoin="round"/>`;
  body+=badge(61,218,'1','시료 ID·표면 확인',k===0)+line('M200 227L237 292',cyan)+badge(759,198,'2','중심·수평',k===1)+line('M762 220L626 417',cyan)+badge(759,280,'3','클램프·간섭',k===2)+line('M760 302L619 428',gold);
  body+=`<circle cx="835" cy="438" r="64" fill="url(#${id}-wafer)" stroke="#98bcd4"/><path d="M827 375l8 12 8-12" fill="#10283e"/>${line('M765 438H905M835 368V508','#aac9d8',1,'4 5')}${t(835,443,'+','badge')}${t(770,536,'상면 · notch 기준','small')}${t(354,542,'회전 홀더 · 측면 단면','small')}`;
 }
 if(stage===1){
  body=chamber()+target()+wafer();
  body+=`<path d="M690 417H763V458H829" fill="none" stroke="#68869d" stroke-width="22"/><path d="M690 417H763V458H829" fill="none" stroke="#acc1cd" stroke-width="13"/>`;
  body+=card(789,405,160,108,'터보분자펌프','고진공 배기')+card(790,548,160,63,'Backing pump','전단압 유지');
  for(let j=0;j<5;j++)body+=line(`M805 ${452+j*6}l30 -8 31 8 32 -8`, '#6b93ac',3);
  body+=line('M694 417H735V580H789',k===0?cyan:'#3d586e',k===0?4:2,k===0?'':'5 5')+flow('M870 515V540')+card(53,222,156,73,'진공 게이지','압력 범위 확인');
  body+=line('M210 257H262','#8eafc4',8);
  for(let j=0;j<[35,18,6][k];j++){let x=300+j*79%330,y=270+j*47%150;body+=dot(`M${x} ${y}${k===0?'Q680 360 694 417H735V580H789':'Q680 360 710 417H763V458H810'}`,j%5? '#91aabd':cyan,j*.19,4,3);}
  body+=plot(61,414,138,102,[.95,.55,.30,.19,.12,.09,.08],'압력–시간 · 개념');
  body+=t(63,539,'시간','small')+t(55,574,k===2?'베이스 압력·도달 시간 확인':'흡착수·누설·탈기도 함께 확인','small');
  body+=t(339,285,'잔류 기체','label')+t(333,315,k===0?'러핑 배기':k===1?'분자 수 감소':'저압 도달','subtle');
 }
 if(stage===2){
  body=chamber()+target()+wafer()+shutter();
  body+=`<rect x="39" y="260" width="55" height="183" rx="20" fill="url(#${id}-metal)" stroke="#91afc2"/><path d="M57 260v-24h20v24" fill="#8199a9"/><path d="M95 330H130M224 330H263" stroke="#6d9eaf" stroke-width="9"/>`;
  body+=card(122,296,113,74,'MFC','유량 제어')+t(50,357,'Ar','component')+t(43,473,'공급원','small');
  body+=card(766,178,190,76,'압력 게이지','챔버 압력 측정')+card(766,363,190,76,'APC 밸브','배기량 제어')+card(795,530,150,62,'배기 펌프','유출량 조절');
  body+=line('M676 273H748V217H766','#91aabc',7)+line('M694 427H748V401H766','#91aabc',12)+flow('M860 441V521');
  body+=`<path d="M861 254V358" stroke="${gold}" stroke-width="2" stroke-dasharray="6 6"/>${t(877,304,'압력 피드백','small')}`;
  for(let j=0;j<15;j++)body+=dot('M95 330H270Q435 270 535 320Q645 357 694 427H748V401H793',cyan,j*.3,5,3.8);
  body+=t(353,298,'Ar 중성 기체','label')+t(57,542,'유량 ≠ 압력','component')+t(57,572,'MFC와 APC를 분리해 확인','small');
 }
 if(stage===3||stage===4){
  const dep=stage===4;
  body=chamber()+target()+wafer()+shutter(dep);
  body+=card(44,164,155,73,'RF generator','13.56 MHz 예시',violet)+card(44,269,155,73,'MATCH','임피던스 정합',violet);
  body+=line('M121 237V269M199 306H229V216H335',violet,3);
  body+=`<ellipse cx="470" cy="261" rx="133" ry="38" fill="url(#${id}-plasma)" ${motion?'class="atlas-glow"':''}/>`;
  for(let j=0;j<9;j++){let x=356+j*28;body+=dot(`M${x} 298Q${x+9} 270 ${x} 235`,cyan,j*.19,1.9,3.5);body+=dot(`M${x} 234Q${x+(j-4)*13} 286 ${x+(j-4)*(dep?24:8)} ${dep?417:338}`,gold,j*.27,2.7,2.8);}
  for(let j=0;j<4;j++)body+=dot(`M${385+j*52} 261a28 11 0 1 0 1 0`,pink,j*.28,1.5,2);
  body+=t(360,130,'수냉 · 자석 · SiO₂ 타깃','small')+t(760,201,'Ar⁺ → 타깃 충돌','label')+flow('M753 216L590 248',cyan)+t(760,260,'전자 · 이온화','label')+line('M752 274L582 279',pink);
  if(dep){body+=`<rect x="325" y="${419-k*3}" width="290" height="${4+k*3}" fill="${violet}"/>`+t(324,542,'막 두께 확대 표현 · 시간에 따른 성장','small');
   body+=`<circle cx="847" cy="460" r="60" fill="url(#${id}-wafer)" stroke="#9ac1d6"/><g ${motion?'class="atlas-spin"':''} style="transform-origin:847px 460px"><path d="M847 460H900" stroke="#e7faff" stroke-width="3"/><circle cx="881" cy="460" r="4" fill="${gold}"/></g>${flow('M792 417A70 70 0 0 1 909 423',cyan)}${t(786,551,'回転'.replace('回転','회전 · 실제 rpm 확인'),'small')}`;
  }else{body+=plot(54,424,139,92,[.2,.48,.38,.7,.65,.82,.81],'출력 안정화 · 개념',violet)+t(323,458,'웨이퍼 차폐','small')+t(754,426,'조건화 ≠ 증착 시간','label')+t(754,456,'방출 물질은 셔터에서 차단','small');}
 }
 if(stage===5){
  body=`<rect x="89" y="441" width="817" height="66" rx="13" fill="url(#${id}-metal)"/><rect x="166" y="507" width="40" height="75" fill="#6d889d"/><rect x="790" y="507" width="40" height="75" fill="#6d889d"/><path d="M253 429L190 286M747 429L810 286" stroke="#8ca9bd" stroke-width="21"/><g transform="rotate(-40 231 273)"><rect x="138" y="244" width="187" height="58" rx="15" fill="url(#${id}-metal)"/><rect x="292" y="250" width="22" height="46" rx="4" fill="#0e2438"/></g><g transform="rotate(40 769 273)"><rect x="675" y="244" width="187" height="58" rx="15" fill="url(#${id}-metal)"/><rect x="686" y="250" width="22" height="46" rx="4" fill="#0e2438"/></g>`;
  body+=wafer(378,406,244)+`<rect x="378" y="401" width="244" height="5" fill="${violet}"/>`;
  body+=flow('M286 304L500 398L714 304',pink,2.6)+line('M500 280V401','#7694aa',1,'5 5');
  for(let j=0;j<8;j++)body+=dot('M286 304L500 398L714 304',pink,j*.27,2.6,2.8);
  body+=badge(64,160,'1','偏光'.replace('偏光','편광된 빛'),k===0)+badge(406,160,'2','Ψ·Δ → 층 모델',k===1)+badge(765,160,'3','25점·표준 검증',k===2);
  body+=t(72,214,'광원·편광기','label')+t(766,214,'검광기·검출기','label')+t(405,543,'XY 스테이지','label')+t(84,599,'종료 → 냉각 → 벤트 → 언로딩 → 별도 계측','small');
  body+=`<g transform="translate(818 566)"><circle r="52" fill="#20465f" stroke="#6289a2"/>${[[0,0],...[18,33,45].flatMap(r=>Array.from({length:8},(_,j)=>[r*Math.cos(j*Math.PI/4),r*Math.sin(j*Math.PI/4)]))].map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="2.7" fill="${j===k*8?'#fff':cyan}"/>`).join('')}</g>`;
  body+=t(372,325,k===1?'측정 신호 + 광학 모델':'입사·반사 편광 변화','small');
 }
 const notes=[['이송','기준 정렬','고정 확인'],['러핑 배기','고진공 배기','베이스 확인'],['유입 유량','압력 측정','배기 피드백'],['점화·매칭','이온 충돌','셔터 차폐'],['노출 시작','회전 평균화','막 성장'],['광학 측정','모델 피팅','공간 맵 검증']][stage];
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 680" role="img" aria-labelledby="${id}-title ${id}-desc" class="p2d-svg ${motion?'':'static'}"><title id="${id}-title">${s.name} · ${s.parts[k]}</title><desc id="${id}-desc">${esc(s.focus)}. ${esc(s.record)}. 장비 배치·입자 속도·밀도는 교육용 단순화이며 실측 시뮬레이션이 아닙니다.</desc><defs><linearGradient id="${id}-bg" x2="0" y2="1"><stop stop-color="#122b42"/><stop offset="1" stop-color="#091b2c"/></linearGradient><linearGradient id="${id}-metal" x2="0" y2="1"><stop stop-color="#a9bfcd"/><stop offset=".18" stop-color="#6c879b"/><stop offset=".46" stop-color="#a1b5c2"/><stop offset="1" stop-color="#3c5c74"/></linearGradient><linearGradient id="${id}-wafer" x2="1" y2="1"><stop stop-color="#aacff1"/><stop offset=".45" stop-color="#438cba"/><stop offset="1" stop-color="#174c7d"/></linearGradient><radialGradient id="${id}-plasma"><stop stop-color="#d0adff" stop-opacity=".8"/><stop offset=".6" stop-color="#a778ec" stop-opacity=".5"/><stop offset="1" stop-color="#a778ec" stop-opacity="0"/></radialGradient><pattern id="${id}-grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#65849d" stroke-width=".6"/></pattern><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="context-stroke"/></marker></defs><style>.p2d-svg{font-family:'Malgun Gothic',Arial,sans-serif}.p2d-svg text{fill:#dfedf6;font-size:18px;font-weight:500}.p2d-svg .small{font-size:15px;fill:#a6c2d5}.p2d-svg .component{font-size:18px;font-weight:700}.p2d-svg .subtle{fill:#7fadc4;font-size:19px}.p2d-svg .badge,.p2d-svg .badge-active{text-anchor:middle;font-size:15px;font-weight:700}.p2d-svg .badge-active{fill:#123349}.p2d-svg .amber{fill:#edc789;font-size:14px;letter-spacing:1px}.p2d-svg .atlas-glow{animation:atlasGlow 2.8s ease-in-out infinite}.p2d-svg .atlas-spin{animation:atlasSpin 6s linear infinite}.p2d-svg .atlas-transfer{animation:atlasTransfer 5s ease-in-out infinite}.p2d-svg.static *,.p2d-paused *{animation-play-state:paused!important}@keyframes atlasSpin{to{transform:rotate(360deg)}}@keyframes atlasGlow{50%{opacity:.55}}@keyframes atlasTransfer{0%,20%{transform:translateX(0)}70%,100%{transform:translateX(200px)}}@media(prefers-reduced-motion:reduce){.p2d-svg *{animation:none!important}}</style><rect width="1000" height="680" rx="20" fill="url(#${id}-bg)"/><rect x="24" y="100" width="952" height="518" fill="url(#${id}-grid)" opacity=".18"/><text x="42" y="45" style="font-size:12px;letter-spacing:2px;fill:#7cb6d7">ONFILM / PROCESS ATLAS</text>${t(42,81,s.name+' · '+s.parts[k],'component')}<line x1="42" y1="105" x2="958" y2="105" stroke="#355069"/>${body}<g transform="translate(42 635)">${notes.map((n,j)=>`<rect x="${j*310}" width="296" height="30" rx="6" fill="${j===k?'#204b65':'#132c41'}"/>${t(j*310+14,21,n,j===k?'label':'small')}`).join('')}</g></svg>`;
}

function mount(host,stage,opts={}){if(active)active.destroy();let frame=opts.frame||0,paused=!!opts.paused;const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(){host.innerHTML=svg(stage,frame,{motion:!reduced});host.classList.toggle('p2d-paused',paused);const s=host.querySelector('svg');if(paused||reduced)s?.pauseAnimations?.();else s?.unpauseAnimations?.()}
const api={setFrame(k){frame=k;draw()},pause(value){paused=!!value;host.classList.toggle('p2d-paused',paused);const s=host.querySelector('svg');if(paused||reduced)s?.pauseAnimations?.();else s?.unpauseAnimations?.()},reset(){host.querySelector('svg')?.setCurrentTime?.(0)},destroy(){host.innerHTML=''}};draw();active=api;return api;}
return {stages,svg,mount,dispose(){active?.destroy();active=null}};
});
