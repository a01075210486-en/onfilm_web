/* ONFILM v4: explicitly assumed educational response surface, not a calibrated equipment model. */
(function(root,f){if(typeof module==='object'&&module.exports)module.exports=f();else root.Fab=f()})(globalThis,function(){
'use strict';
const specs=[
['offset','편심',1,0,4,.1,.2,'mm','조절','홀더 중심 정렬'],['tilt','기판 기울기',1,0,1.5,.05,.05,'°','조절','홀더 수평'],['humidity','실내 상대습도',1,20,80,5,40,'%RH','환경','대기 노출 중 흡착 부하'],['ambient','실내 온도',1,18,30,1,22,'°C','환경','계측·열적 환경'],['exposure','장입 전 대기 노출',1,1,120,1,10,'min','조절','청정 보관·대기 시간'],['particles','표면 입자 지표',1,0,10,1,0,'a.u.','환경','임의 오염 지수, 실제 입자 계수 아님'],
['pump','배기 시간',2,360,1800,60,900,'s','조절','펌프다운'],['leak','누설·탈기 추가 부하',2,0,10,.5,0,'a.u.','외란','누설과 탈기 구분 불가'],
['flow','Ar 설정 유량',3,10,40,1,20,'sccm','조절','MFC SP'],['pressure','압력 설정',3,2,6,.25,3.5,'mTorr','조절','APC SP'],['apc','압력 제어 편차',3,-1,1,.1,0,'mTorr','외란','센서/APC 이상 시나리오'],
['power','RF 설정 출력',4,80,220,10,150,'W','조절','전원 SP'],['mismatch','RF 반사 비율',4,.01,.25,.01,.02,'fraction','외란','매칭 이상'],['condition','사전 스퍼터 시간',4,60,480,30,180,'s','조절','셔터 닫힘'],
['rpm','회전 설정',5,0,40,2,20,'rpm','조절','회전 motor SP'],['slip','회전 손실',5,0,1,.1,0,'fraction','외란','구동/encoder 이상'],['distance','타깃–기판 거리',5,70,140,5,100,'mm','조절','기하 변경은 장비 정지 후'],['duration','증착 설정 시간',5,600,1800,50,1000,'s','조절','증착 timer'],['delay','셔터 지연',5,0,200,10,0,'s','외란','피드백 개방 지연'],['wear','타깃 침식 지표',5,0,1,.1,.2,'fraction','외란','정비 검사에서 관측'],['cooling','냉각수 유량',5,1,5,.2,3,'L/min','조절','실장비 interlock 범위 별도'],
['bias','계측 모델 편향',6,-10,10,.5,0,'nm','외란','표준·독립 계측으로 점검'],['repeat','계측 반복 잡음',6,.1,1,.1,.2,'nm','외란','계측 안정성']
];
const defaults=Object.fromEntries(specs.map(s=>[s[0],s[6]]));
function validate(input){const c={...defaults,...input};for(const [k,, ,lo,hi]of specs){if(!Number.isFinite(c[k])||c[k]<lo||c[k]>hi)throw Error(k+' 값이 실험 범위를 벗어났습니다.')}return c}
const mean=a=>a.length?a.reduce((s,v)=>s+v,0)/a.length:NaN,sd=a=>a.length>1?Math.sqrt(mean(a.map(v=>(v-mean(a))**2))):0;
function rng(seed){let n=seed>>>0;return()=>{n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}}
function generate(input,index=1,seed=20261118){const c=validate(input),random=rng(seed+index*7919),noise=s=>s*Math.sqrt(-2*Math.log(Math.max(random(),1e-10)))*Math.cos(2*Math.PI*random());
const readings=[],stages=[],start=new Date(Date.UTC(2026,10,18)+index*7200000).toISOString();let t=0;
function stage(n,d,step,fn){let begin=t;for(let dt=0;dt<d;dt+=step)readings.push({stage:n,t_s:t+dt,...fn(dt)});t+=d;stages.push({stage:n,start_s:begin,end_s:t});}
const water=(c.humidity/40)*Math.log1p(c.exposure)/Math.log(11),tau=90+25*water+12*c.leak;
const base=2e-6+water*8e-6*Math.exp(-c.pump/500)+c.leak*2e-6+(.008)*Math.exp(-c.pump/tau);
stage(1,180,60,()=>({offset_mm:c.offset,tilt_deg:c.tilt,ambient_C:c.ambient,humidity_pct:c.humidity,exposure_min:c.exposure,particle_index:c.particles}));
stage(2,c.pump,30,s=>({pressure_Torr:2e-6+water*8e-6*Math.exp(-s/500)+c.leak*2e-6+.008*Math.exp(-s/tau),pump_state:'ON'}));readings.push({stage:2,t_s:t,pressure_Torr:base,pump_state:'ON'});
const p=c.pressure+c.apc,ref=c.power*c.mismatch,rpm=c.rpm*(1-c.slip),temp=c.ambient+12*(c.power/150)*(3/c.cooling),throttle=Math.max(5,Math.min(95,42+1.4*(c.flow-20)-7*(p-3.5)));
stage(3,90,5,s=>({Ar_SP_sccm:c.flow,Ar_PV_sccm:c.flow+noise(.1),pressure_SP_mTorr:c.pressure,pressure_PV_mTorr:p*(1-Math.exp(-(s+5)/12))+noise(.015),throttle_pct:throttle+noise(.4)}));
stage(4,600+c.condition,10,s=>({RF_SP_W:Math.min(c.power,50+s*(c.power-50)/600),RF_forward_W:Math.min(c.power,50+s*(c.power-50)/600)+noise(.3),RF_reflected_W:ref+noise(.2),shutter_open:0}));
let sum=0,exposure=0;const late=c.delay;stage(5,c.duration,5,s=>{const rf=c.power+noise(.4),rr=Math.max(0,ref+noise(.2)),pv=p+noise(.025+.03*Math.abs(c.apc)),open=s>=late;
const rate=.1*Math.pow(Math.max(.01,(rf-rr)/147),.8)*Math.pow(100/c.distance,1.25)*Math.exp(-.12*(pv-3.5))*(1-.15*Math.max(0,c.wear-.2))*(1-.03*Math.max(0,water-1)*Math.exp(-c.pump/500))*(1-.05*Math.max(0,180-c.condition)/180);
if(open){sum+=rate*5;exposure+=5}return {RF_SP_W:c.power,RF_forward_W:rf,RF_reflected_W:rr,pressure_SP_mTorr:c.pressure,pressure_PV_mTorr:pv,Ar_SP_sccm:c.flow,Ar_PV_sccm:c.flow+noise(.1),rotation_SP_rpm:c.rpm,rotation_PV_rpm:Math.max(0,rpm+noise(.08)),shutter_open:open?1:0,substrate_C:c.ambient+(temp-c.ambient)*s/c.duration,cooling_L_min:c.cooling+noise(.02),target_wear:c.wear,throttle_pct:throttle+noise(.4)};});
sum*=1+noise(.003);const transition={start_s:t,end_s:t+900,actions:['shutter_close','RF_rampdown','cool','vent','unload']};t+=900;
const radial=.012+.000012*(c.distance-110)**2+.004*(p-3.8)**2+.0007*Math.max(0,temp-38),az=.055/(1+rpm/4),geometry=.018*c.offset+.025*c.tilt;
const coords=[[0,0]];for(const r of [25,50,65])for(let k=0;k<8;k++)coords.push([r*Math.cos(k*Math.PI/4),r*Math.sin(k*Math.PI/4)]);
const points=coords.map(([x,y],i)=>{const actual=sum*(1+radial*((x*x+y*y)/(65*65)-.5)+az*x/65+geometry*y/65)+(c.particles&&i===4?c.particles*.3:0);return {point_id:i+1,x_mm:x,y_mm:y,thickness_nm:actual+c.bias+noise(c.repeat),repeat_nm:actual+c.bias+noise(c.repeat)}});
stage(6,240,30,s=>({standard_nm:100+c.bias+noise(c.repeat),ambient_C:c.ambient+noise(.1),position_index:Math.floor(s/30)}));
const run={id:'LAB-'+String(index).padStart(5,'0'),wafer_id:'WF-'+String(index).padStart(5,'0'),simulation:true,model_version:'4.0',chamber:'A',recipe_family:'SiO2-direct-RF',started_at:start,completed_at:new Date(new Date(start).getTime()+t*1000).toISOString(),settings:c,stages,transition,readings,points,observed:{base_Torr:base,pressure_mTorr:mean(readings.filter(r=>r.stage===5).map(r=>r.pressure_PV_mTorr)),reflected_W:mean(readings.filter(r=>r.stage===5).map(r=>r.RF_reflected_W)),rpm,exposure_s:exposure,substrate_C:temp,standard_nm:100+c.bias+noise(c.repeat),independent_nm:mean(points.map(x=>x.thickness_nm))-c.bias+noise(.25)}};
run.metrics=metrics(run);const assets=['HOLDER-01','VAC-GAUGE-01 / PUMP-01','MFC-Ar-01 / APC-01','RF-GEN-01 / MATCH-01','SHUTTER-01 / ROT-01 / TARGET-01','ELLIP-01'];for(const row of readings){row.asset_id=assets[row.stage-1];row.timestamp_UTC=new Date(new Date(start).getTime()+row.t_s*1000).toISOString();row.quality_flag='simulated-valid'}return run;
}
function metrics(r){const v=r.points.map(p=>p.thickness_nm),m=mean(v);return {mean_nm:m,U_pct:100*(Math.max(...v)-Math.min(...v))/(2*m),error_nm:m-100,repeat_sd_nm:Math.sqrt(mean(r.points.map(p=>(p.thickness_nm-p.repeat_nm)**2))/2),pass:Math.abs(m-100)<=5&&100*(Math.max(...v)-Math.min(...v))/(2*m)<=5}}
function diagnose(r){const s=r.settings,o=r.observed,m=r.metrics,causes=[];const add=(stage,name,evidence,test)=>causes.push({stage,name,evidence,test});
if(Math.abs(o.standard_nm-100)>1||Math.abs(o.independent_nm-m.mean_nm)>2)add(6,'계측 모델·시스템 편향',`표준 ${o.standard_nm.toFixed(2)} nm / 독립 ${o.independent_nm.toFixed(2)} nm`,'동일 좌표·표준 재측정, 검증된 층 모델 비교');
if(s.offset>1||s.tilt>.4)add(1,'장입 기하',`편심 ${s.offset} mm · 기울기 ${s.tilt}°`,'중심·수평 재정렬 전후 방향별 두께 비교');
if(o.base_Torr>1e-5)add(2,'진공 도달·잔류 부하',`베이스 ${o.base_Torr.toExponential(2)} Torr; RH ${s.humidity}%, 대기 노출 ${s.exposure}min`,'배기 연장 대조, RGA·누설 검사. 습도만으로 원인 확정 불가');
if(Math.abs(o.pressure_mTorr-s.pressure)>.2)add(3,'압력 제어 SP–PV 이탈',`SP ${s.pressure}, PV ${o.pressure_mTorr.toFixed(2)} mTorr`,'MFC 독립 교정·게이지·APC 밸브 동시 확인');
if(o.reflected_W/s.power>.08)add(4,'RF 매칭·반사 증가',`반사 ${o.reflected_W.toFixed(2)} W / 설정 ${s.power} W`,'매칭·케이블·타깃 상태 점검 후 동일 출력 비교');
if(s.condition<120)add(4,'사전 조건화 부족 후보',`셔터 닫힌 pre-sputter ${s.condition}s`,'조건화 시간을 늘려 초기 증착률 재현성 비교');
if(o.exposure_s<s.duration-10)add(5,'셔터 노출 손실',`설정 ${s.duration}s / 유효 ${o.exposure_s}s`,'개폐 피드백과 타이머 동기 확인');
if(s.rpm-o.rpm>2)add(5,'회전 구동 SP–PV 이탈',`SP ${s.rpm} / PV ${o.rpm.toFixed(1)} rpm`,'회전 구동·encoder 대조');
if(m.U_pct>5&&(o.rpm<10||s.distance<90||s.distance>125))add(5,'회전·거리 레시피 영향',`회전 ${o.rpm.toFixed(1)} rpm / 거리 ${s.distance}mm / U ${m.U_pct.toFixed(2)}%`,'고정 압력에서 거리×회전 반복 DOE; 의도한 설정과 고장 구분');
if(o.substrate_C>45||s.wear>.7)add(5,'열·타깃 상태 후보',`기판온도 ${o.substrate_C.toFixed(1)}°C / 침식 지표 ${s.wear}`,'냉각 유량·타깃 표면 독립 점검');
return {causes,status:causes.length?'확인 실험이 필요한 후보':m.pass?'현재 규격 이탈 없음':'원인 미확정 · 레시피와 미관측 변수 확인',note:'신호 근거 기반 후보입니다. 설정을 의도적으로 바꾼 결과와 장비 고장을 구별하고 조치·대조 실험으로 확인하세요.'};}
const featureNames=['압력','거리','회전','RF 출력','증착 시간','편심','기울기','베이스압력(log)','RF 반사율','유효노출비','온도','압력×거리','회전²'];
function x(r){const s=r.settings,o=r.observed;return [o.pressure_mTorr,s.distance,o.rpm,s.power,s.duration,s.offset,s.tilt,Math.log10(o.base_Torr),o.reflected_W/s.power,o.exposure_s/s.duration,o.substrate_C,o.pressure_mTorr*s.distance,o.rpm**2]}
function solve(A,b){A=A.map((r,i)=>[...r,b[i]]);for(let i=0;i<b.length;i++){let p=i;for(let j=i+1;j<b.length;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[p],A[i]]=[A[i],A[p]];let v=A[i][i];if(Math.abs(v)<1e-12)return null;for(let k=i;k<=b.length;k++)A[i][k]/=v;for(let j=0;j<b.length;j++)if(j!==i){v=A[j][i];for(let k=i;k<=b.length;k++)A[j][k]-=v*A[i][k]}}return A.map(r=>r.at(-1))}
function train(runs){if(runs.length<24)return {ready:false,n:runs.length,message:'24개 이상의 완료 run이 필요합니다. 기준 반복 후 여러 조건을 수집하세요.'};const ordered=[...runs].sort((a,b)=>a.started_at.localeCompare(b.started_at)),split=Math.floor(ordered.length*.7),a=ordered.slice(0,split),b=ordered.slice(split),xs=a.map(x),mu=featureNames.map((_,i)=>mean(xs.map(v=>v[i]))),sigma=featureNames.map((_,i)=>sd(xs.map(v=>v[i]))||1),design=r=>[1,...x(r).map((v,i)=>(v-mu[i])/sigma[i])],matrix=a.map(design);
if(new Set(a.map(r=>JSON.stringify(r.settings))).size<6)return {ready:false,n:runs.length,message:'학습 구간에 서로 다른 조건이 6개 이상 필요합니다. 기준 반복만으로는 변수 효과를 학습할 수 없습니다. DOE를 수집하세요.'};
function fit(key){const n=featureNames.length+1,A=Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>matrix.reduce((s,row)=>s+row[i]*row[j],0)+(i===j&&i!==0?1:0))),y=Array.from({length:n},(_,i)=>matrix.reduce((s,row,k)=>s+row[i]*a[k].metrics[key],0));return solve(A,y)}
const betaMean=fit('mean_nm'),betaU=fit('U_pct'),pred=(r,beta)=>design(r).reduce((s,v,i)=>s+v*beta[i],0),scores=b.map(r=>({id:r.id,mean_actual:r.metrics.mean_nm,mean_pred:pred(r,betaMean),U_actual:r.metrics.U_pct,U_pred:pred(r,betaU)}));return {ready:true,n:runs.length,train_n:a.length,test_n:b.length,training_ids:a.map(r=>r.id),test_ids:b.map(r=>r.id),mu,sigma,betaMean,betaU,featureNames,scores,mae_mean:mean(scores.map(s=>Math.abs(s.mean_actual-s.mean_pred))),mae_U:mean(scores.map(s=>Math.abs(s.U_actual-s.U_pred))),varying_features:sigma.filter((s,i)=>sd(xs.map(v=>v[i]))>1e-6).length,method:'Ridge 回帰 (λ=1) · 시간 순 70% 학습 / 30% 검증 · 표준화는 학습 집합만 사용. 합성 데이터 성능이며 인과·실장비 보장 아님.'};}
function plan(base,seed=17){const rows=[];for(const pressure of [2.75,4.25])for(const distance of [90,120])for(const rpm of [8,28])for(let rep=0;rep<3;rep++)rows.push({...base,pressure,distance,rpm});for(let i=0;i<6;i++)rows.push({...base,pressure:3.5,distance:105,rpm:18});const r=rng(seed);for(let i=rows.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[rows[i],rows[j]]=[rows[j],rows[i]]}return rows;}
return {specs,defaults,validate,generate,metrics,diagnose,train,plan,mean,sd,featureNames};
});
