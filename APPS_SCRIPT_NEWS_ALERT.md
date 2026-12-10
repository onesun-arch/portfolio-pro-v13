# Apps Script 뉴스 이메일 알림

이 방식은 Gmail 앱 비밀번호, `.env`, Python, Ollama 없이 Google 계정에서 Google News RSS를 읽어 이메일을 보냅니다.

## 처음 설정

1. [Google Apps Script](https://script.google.com/)에서 새 프로젝트를 만듭니다.
2. `apps-script/NewsAlert.gs`의 전체 내용을 복사해 붙여넣습니다.
3. `recipient`는 비워 두면 현재 로그인한 Google 계정으로 보냅니다. 다른 주소로 받고 싶을 때만 본인 주소로 바꿉니다.
4. 함수 목록에서 `setupNewsAlert`를 선택하고 `실행`을 누릅니다.
5. 처음 한 번 Google 권한을 승인합니다.
6. 테스트 메일이 도착하면 설정이 끝납니다.

`setupNewsAlert`는 테스트 메일을 한 번 보내고, 기존 같은 뉴스 트리거를 정리한 뒤 매일 오전 7시 트리거를 새로 만듭니다.

## 시간과 기능

- Apps Script의 오전 7시 트리거는 Google 정책상 오전 7~8시 사이에 실행될 수 있습니다.
- Google News RSS의 실제 제목·출처·링크·발췌를 메일로 보냅니다.
- `brief`, `field`, `study` 정리 기준을 설정할 수 있습니다.
- Apps Script는 개인 컴퓨터의 `127.0.0.1` Ollama를 호출할 수 없습니다. 따라서 이 메일 버전은 AI가 요약했다고 표시하지 않고 RSS 원문 발췌만 보냅니다.
- Ollama AI 번역·요약은 기존 로컬 Portfolio Studio에서 계속 사용합니다.

## 보안

- Gmail 비밀번호와 앱 비밀번호를 코드에 넣지 않습니다.
- 실제 수신 주소를 GitHub의 이 프로젝트 파일에 넣지 말고, Apps Script 편집기에서만 입력합니다.
- Google 권한을 승인한 본인 계정의 Gmail로 발송됩니다.

## 문제가 생길 때

- 권한 승인 후 다시 `setupNewsAlert`를 한 번 실행합니다.
- Apps Script 왼쪽의 `트리거`에서 `sendDailyNewsDigest`가 있는지 확인합니다.
- `실행` 기록의 오류 내용을 확인합니다.
- Google News RSS가 일시적으로 응답하지 않으면 다음 실행에서 다시 시도합니다.
