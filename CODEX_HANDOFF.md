# Codex에서 이어서 작업하기
1. ZIP을 완전히 압축 해제한다. 폴더 `portfolio-pro-v13`를 Codex 앱에서 로컬 프로젝트로 연다. 이 폴더에는 Git 기록이 들어 있고, 비공개 GitHub 저장소 `https://github.com/onesun-arch/portfolio-pro-v13`와 연결되어 있다.
2. 기존 V12에서 저장한 학습 기록과 기사 북마크가 있다면 내보내고 V13에서 가져온다.
3. START_V13.bat를 실행한다. http://127.0.0.1:8773 가 열리면 V13이다.
4. Codex에 아래 요청을 입력한다.

> AGENTS.md와 README.md를 읽고 V13를 기반으로 이어서 개발해. 기존 기능과 이전 버전을 유지하고, 실제 Chrome에서 1920/1440/768/390/320px 반응형, 모든 버튼 및 6개 기능 연결, 한영 전환, 뉴스 RSS, Ollama, PWA를 테스트해. 실패 항목을 고치고 테스트 로그를 남겨. 무료 로컬 실행 유지, 외부 배포 및 Git push 금지. Git 작성자는 승인 전까지 임시 정보 유지.

## 검증 명령
- `node tests/smoke.cjs`
- `python tests/test_server.py`
- 실제 브라우저: 서버 실행 후 별도 터미널에서 `npm install`, `npx playwright install chromium`, `node tests/browser.cjs` (Node.js 필요).
- 먼저 실제 브라우저 테스트를 완료하고, V13의 기능창 및 320px에서 텍스트 겹침을 추가로 검토한다.
- Git: `git status`, `git log -5 --oneline`. 저장소는 `portfolio-pro-v13` 폴더의 `main` 브랜치이며, 상위 다운로드 폴더는 저장소가 아니다. 원격 저장소는 `https://github.com/onesun-arch/portfolio-pro-v13`이다.

## Git 설정 확인

- 저장소 범위: `portfolio-pro-v13` 폴더만 사용한다.
- GitHub 공개 범위: 비공개 저장소로 확정했다.
- GitHub 저장소 생성과 `main` push: 사용자의 명시적 승인 후 완료했다. 마지막 원격 커밋은 `23ada7893cd4e95232c6c2c541b038693006be8e`이다.
- 로컬 미커밋 파일 5개는 push에 포함하지 않았으므로 다음 작업에서 먼저 검토한다.

## 2026-12-10 자격증·glass UI 업데이트

- 자격증 및 인증 데이터를 보유 18개, 필기 합격 2개, 2027년 취득 예정 4개로 갱신했다.
- 인공지능 관련 자격증 `AI-901`, `AI-POT`을 보유 항목으로 추가했다.
- 화면에는 국가기술자격증, SDI, SCDA, 응급처치·안전, 정보기술, 인공지능, 필기 합격, 취득 예정 카테고리와 상태 필터가 표시된다.
- 이전의 최종 목표 21개 표기는 제거하고, 최신 요청에 포함된 `TOEIC 800점 이상` 어학 목표를 요약 카드로 표시한다.
- 반투명 유리 표면, 빛 번짐, 비대칭 카드, 낭만적인 세리프 제목을 기존 반응형 구조 위에 보강했다.
- `npm.cmd test`와 `python tests/test_server.py`가 통과했다.
- 이전 변경분은 설치된 Google Chrome으로 1920/1440/768/390/320px에서 자격증 22개, 보유 필터 16개, 한영 전환, 다크모드, 가로 넘침 0을 확인했다. 최신 24개 데이터는 이번 변경 후 재검증 대상이다.
- 320px에서 서비스워커 활성화와 오프라인 재로딩을 확인했다.
- 로컬 MCP는 실제 `20` 응답, Ollama `qwen2.5:3b`는 실제 응답을 확인했다.
- Google News RSS는 이 실행 환경에서 실제 요청이 502로 실패했으며, 스냅샷 fallback이 유지된다.
- 실제 확인 캡처: `tests/screenshots/verified-1920.png`, `verified-1440.png`, `verified-768.png`, `verified-390.png`, `verified-320.png`, `verified-certificates-390.png`.
