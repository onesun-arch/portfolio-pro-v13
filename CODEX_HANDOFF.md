# Codex에서 이어서 작업하기
1. ZIP을 완전히 압축 해제한다. 폴더 `portfolio-pro-v12`를 Codex 앱에서 로컬 프로젝트로 연다. 이 폴더에는 Git 기록도 들어 있다. GitHub에 올릴 필요 없다.
2. 기존 V11에서 저장한 학습 기록과 기사 북마크가 있다면 내보내고 V12에서 가져온다.
3. START_V12.bat를 실행한다. http://127.0.0.1:8772 가 열리면 V12이다.
4. Codex에 아래 요청을 입력한다.

> AGENTS.md와 README.md를 읽고 V12를 기반으로 이어서 개발해. 기존 기능과 이전 버전을 유지하고, 실제 Chrome에서 1920/1440/768/390/320px 반응형, 모든 버튼 및 6개 기능 연결, 한영 전환, 뉴스 RSS, Ollama, PWA를 테스트해. 실패 항목을 고치고 테스트 로그를 남겨. 무료 로컬 실행 유지, 외부 배포 및 Git push 금지. Git 작성자는 승인 전까지 임시 정보 유지.

## 검증 명령
- `node tests/smoke.cjs`
- `python tests/test_server.py`
- 실제 브라우저: 서버 실행 후 별도 터미널에서 `npm install`, `npx playwright install chromium`, `node tests/browser.cjs` (Node.js 필요).
- 먼저 실제 브라우저 테스트를 완료하고, V12의 기능창 및 320px에서 텍스트 겹침을 추가로 검토한다.
- Git: `git status`, `git log -5 --oneline`. 임시 Git 작성자만 설정되어 있으며 원격 저장소 없음.
