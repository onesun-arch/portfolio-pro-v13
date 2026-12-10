# Portfolio Studio V11 — 무료 로컬 AI

V10 및 이전 버전 원본 보존. 외부 공개 없음. OpenAI 유료 API 삭제. Python 표준 라이브러리와 Ollama 사용.

## Windows 실행 (설치가 완료된 경우)
1. ZIP 압축을 완전히 풀어 폴더를 연다.
2. Ollama 앱이 실행 중인지 확인한다. 모델은 qwen2.5:3b 사용.
3. START_V11.bat 더블클릭. 브라우저가 자동으로 http://127.0.0.1:8771 을 연다.
4. 뉴스 섹션에서 연결 상태 확인을 누른다. 모델 연결 상태가 표시된다.
5. 뉴스 검색 후 실제 RSS 기사에서 AI 번역·요약을 누른다.
6. 종료하려면 검은 창에서 Ctrl+C. 창을 닫으면 서버 종료.

브라우저 자동 실행이 실패하면 직접 주소를 열어도 된다. BAT가 실행되지 않으면 CMD에서 py -3 launch.py 또는 python launch.py 실행.
Python: https://www.python.org/downloads/
Ollama: https://ollama.com/download/windows
모델이 없다면 CMD에서 ollama pull qwen2.5:3b.
서버가 꺼져 있다면 Ollama 앱 실행 또는 별도 CMD에서 ollama serve.

## 비용과 제한
- 무료: RSS, Ollama 로컬 모델, 저장/삭제, 한영 전환. API 키 불필요.
- 선택 사항: RSS 실패 시 GNews 무료 계정 키를 환경변수 GNEWS_API_KEY로 설정하면 대체 검색. 가입 및 무료 한도 확인은 https://gnews.io/ . 키 없어도 사용 가능.
- 기사 RSS 발췌가 없으면 제목만 번역하며 전문 요약은 불가. 내장 3건은 이미 확인한 과거 스냅샷이다.
- HTML 단독 미리보기는 로컬 API에 직접 연결하지 않는다. ZIP 서버로 실행해야 한다.
- GNews 검색 결과는 무료 플랜 제한 및 지연이 있을 수 있다.
- 컴퓨터가 꺼지면 서버와 AI도 꺼진다. 내부 개인용이며 외부 기기 접근을 허용하지 않는다.
- V10과 포트가 달라 기존 기록이 자동으로 옮겨지지 않으므로 기존 앱에서 기록 내보내기 후 가져오기.
- Ollama 모델 생성 결과는 오류 가능성이 있어 원문 확인 필요.

## 테스트
node tests/smoke.cjs
python tests/test_server.py
DOM 시뮬레이션 및 로컬 HTTP, RSS 파서, Ollama 요청 형식과 모의 응답 검증.
사용자 PC에 직접 접근하지 못해 실제 모델 추론, Windows BAT 및 모바일 실기기 검증은 별도 필요.
외부 RSS 실제 연결은 작업 환경 제한 가능.
Git 작성자는 임시 정보이며 공개 전 확인.

## V11 디자인 — Studio Collection
- 사용자가 선호한 V10 메인 콜라주를 유지하고, 라이브러리의 단색 보라색 표지를 제거.
- 6개의 미니 웹 화면형 프로젝트 표지 및 색상, 서로 다른 형태, 기울기. 표지 자체도 클릭 가능.
- 중립 배경과 보라/청록 갤러리, 차분한 아이보리/세이지/라벤더의 기능 섹션. 모바일 재배치.
- V10의 기능, 로컬 AI, 뉴스, PWA 및 데이터 형식 유지. 이전 기록은 내보내기/가져오기.
- DOM 시뮬레이션 19건 및 Python 서버 5건 통과. 실제 브라우저 실행 파일 부재로 실제 렌더링, RSS, Ollama는 미검증.
- CODEX_HANDOFF.md, AGENTS.md로 후속 개발. 외부 공개 금지.
