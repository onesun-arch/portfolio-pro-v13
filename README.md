# 한태양 Portfolio Studio V5 — Private news edition

V4 원본 보존. 외부 공개하지 않음. Python 3만 필요(추가 패키지 없음).

## 실행
1. ZIP을 풀고 해당 폴더에서 터미널을 연다.
2. Windows: `py -3 server.py` / macOS, Linux: `python3 server.py`
3. 브라우저에서 http://127.0.0.1:8765 를 연다. 종료는 Ctrl+C.
   기본 서버는 본인 PC(loopback)에서만 접속 가능하다.
4. 검색 또는 관심 주제 버튼을 누르면 Google News RSS를 가져온다. 별도 뉴스 API 키 불필요.
   외부 인터넷 연결 필수. RSS는 검색 공급자 정책/변경에 따라 중단될 수 있다.
   실패하면 2026-12-09에 확인한 기사 3건을 검색 대상으로 사용하고 실패 표시를 한다.
   HTML 단독 파일은 스냅샷 검색/저장만 지원한다. 원문/제목 번역 링크는 인터넷 필요.

## 선택: AI 번역 및 요약
OpenAI API 계정에서 키를 만들고 별도 API 사용 크레딧/결제를 설정한다.
https://platform.openai.com/api-keys
계정에서 사용 가능한 모델 ID를 확인한다. 아래 예시 모델은 계정에서 사용 가능한 경우에만 입력한다.
macOS/Linux:
```sh
read -s OPENAI_API_KEY
export OPENAI_API_KEY
export OPENAI_MODEL=gpt-4.1-mini
python3 server.py
```
Windows PowerShell:
```powershell
$env:OPENAI_API_KEY = Read-Host "API key" -MaskInput
$env:OPENAI_MODEL = "gpt-4.1-mini"
py -3 server.py
```
PowerShell 7.2+의 -MaskInput 사용. API 키를 HTML, Git, ZIP에 넣지 말 것.
AI 버튼을 누르고 전송에 동의할 때 기사 제목과 RSS 발췌만 API에 보낸다.
원문 전문을 다운로드하지 않으며 발췌가 없는 경우 전문 요약을 제공하지 않는다.
키가 없어도 RSS, 검색, 저장, 외부 제목 번역은 작동한다.
스냅샷은 검토된 한영 제목/요약을 제공한다. API 호출 없이 표시한다.

## 검증
`node tests/smoke.cjs` (DOM 시뮬레이션 16개) 및 `python3 tests/test_server.py` (RSS 파서, HTTP 성공/실패, 키 미설정, 모의 AI 응답).
실제 RSS 연결은 작업 환경에서 시간 초과. 실 API 호출은 키가 없어서 미검증.
브라우저 및 모바일 설치 미검증. PWA 파일/캐시 자산 확인; API 요청은 오프라인 캐시 제외.
기존 북마크/기록은 같은 브라우저 origin인 경우 공유된다. 다른 origin이면 기존 기록 내보내기/가져오기 사용.
자동 알림, 스케줄링, 기사 전문 번역/요약은 구현하지 않았다.

## 공개 전
개인 확인용. 이름 및 경력/자격증, 프로젝트 파일 링크의 공개 범위를 확인할 것.
Git 작성자 임시값: Codex (local draft) <codex@users.noreply.github.com>. 공개 전 본인 설정 확인.
