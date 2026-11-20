# Cloudflare 배포

이 저장소 루트가 홈페이지 프로젝트입니다. `main` 브랜치를 Cloudflare **Workers**의 Git 연동에 연결합니다.

## 빌드 설정

- Worker 이름: `onfilm-web` (`wrangler.jsonc`의 이름과 일치)
- Root directory: 저장소 루트
- Build command: `node scripts/build-cloudflare.mjs`
- Deploy command: `npx wrangler@4 deploy`
- Production branch: `main`

Wrangler도 배포 직전에 빌드 명령을 실행합니다. 별도 빌드 명령을 비워 두어도 Wrangler의 custom build가 생성물을 준비합니다. 프로젝트 자체에는 설치할 런타임 의존성이 없습니다.

## API 키와 접근 범위

Cloudflare판은 방문자가 화면에 입력한 **자신의 Timely 키**를 각 요청에서 사용하는 BYOK 방식입니다. 키는 탭 메모리에만 유지합니다. 같은 출처 요청과 IP별 isolate 내 분당 제한을 확인한 뒤 Timely가 키를 인증합니다. 이 제한은 분산 환경 전체에 걸친 전역 제한은 아닙니다.

`TIMELYGPT_API_KEY`를 Cloudflare에 등록하지 마세요. 이 빌드에서는 공용 서버 키를 읽지 않습니다. Sites의 로그인 헤더도 사용하지 않습니다. 웹사이트 자체는 일반 공개 페이지이므로 비공개 접근이 필요하면 Cloudflare Access 등 별도 접근 제어를 설정해야 합니다.

키나 `.env` 파일을 Git에 올리지 않습니다. Cloudflare 계정·도메인·과금 설정은 이 저장소에 포함하지 않습니다. 실제 Cloudflare 배포와 실제 Timely 생성 성공은 배포 후 확인해야 합니다.

## 기존 Sites 배포와의 분리

- Sites: `node scripts/build-timely-worker.mjs` → `dist/server/index.js`
- Cloudflare: `node scripts/build-cloudflare.mjs` → `.cloudflare-build/worker.mjs`와 `public/`

사진·문서는 Static Assets로 분리하므로 대형 Sites 번들을 Worker에 넣지 않습니다. `.cloudflare-build`는 생성물이며 Git에서 제외합니다.

공식 문서: https://developers.cloudflare.com/workers/ci-cd/builds/configuration/
https://developers.cloudflare.com/workers/static-assets/binding/
