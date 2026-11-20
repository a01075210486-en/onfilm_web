# Timely API 연결과 모델 호출

공식 baseURL: `https://hello.timelyai.io/api/v2/chat/direct/openai/v1`

- 연결 확인: `/models`로 인증과 계정의 모델 목록을 확인합니다. 생성 성공을 의미하지 않습니다.
- GPT-5·6 및 o 계열: `/responses`로 호출합니다. 함수 도구와 도구 결과를 Responses 형식으로 변환합니다.
- 기존 GPT-4 계열: `/chat/completions`를 사용합니다.
- GPT-6.1 Sol과 GPT-6 Astra는 Chat Completions에서 함수 호출을 지원하지 않습니다.
- Responses는 `store:false`로 요청하며 도구 호출 사이의 암호화된 추론 상태를 이번 조사 중에만 전달합니다. 이를 보고서나 브라우저 저장소에 저장하지 않습니다.
- 일반 추론 모델은 낮은 추론 강도, 호출당 최대 출력 2048 토큰을 요청합니다. Pro 모델은 기본 추론 설정을 사용합니다. 전체 조사는 최대 6회·전문가 최대 2명입니다. 한도는 실제 사용량이나 비용 보장이 아닙니다.
- 실패한 생성 요청은 자동 재시도하거나 다른 모델로 바꾸지 않습니다. 오류에는 API 경로와 안전한 오류 코드·항목을 표시합니다.

API 키는 탭 메모리에만 유지합니다. 새로고침하면 다시 입력해야 합니다.

검증: 모의 API 응답으로 두 API 경로, 모델 ID, 함수 호출→도구 결과→최종 응답, 추론 상태 전달, 오류 처리와 키 비저장을 검사했습니다. 실제 계정의 유료 생성 성공은 실제 실행 결과로 확인해야 합니다.

출처: [Timely 공식 가이드](https://github.com/timely-hub/timely-gpt-sdk/blob/master/DIRECT_API_GUIDE.md), [OpenAI 추론·함수 호출 문서](https://developers.openai.com/api/docs/guides/reasoning).
