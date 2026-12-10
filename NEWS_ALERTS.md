# 뉴스 이메일 알림

## 현재 권장 방식

교안처럼 다른 기기와 컴퓨터가 꺼진 상태에서도 매일 메일을 받으려면 [APPS_SCRIPT_NEWS_ALERT.md](APPS_SCRIPT_NEWS_ALERT.md)의 Google Apps Script 방식을 사용합니다. 아래 Python·Gmail SMTP 방식은 로컬 Ollama와 한 PC에서 함께 실험할 때만 보조 경로로 남겨 둡니다.

## 무엇이 오는가

Google News RSS에서 새 기사를 가져오고, 로컬 Ollama `qwen2.5:3b`가 선택한 프롬프트로 정리한 뒤 이메일로 보냅니다. Google News RSS 자체는 무료입니다. 이메일 발송은 Gmail SMTP를 사용하므로 발송 계정의 2단계 인증과 앱 비밀번호가 필요합니다.

Windows에서 Python 인증서 오류가 나면 이 프로젝트는 설치되어 있는 `truststore`를 사용해 Windows 신뢰 저장소를 우선 사용합니다. 없는 PC에서는 CMD에서 `python -m pip install truststore`를 한 번 실행하면 됩니다. 인증서 검증을 끄는 방식은 사용하지 않습니다.

Google News 앱의 일일 브리핑 이메일과 이 기능은 다릅니다. Google이 보내는 기본 브리핑은 Google News 설정에서 켤 수 있고, 이 기능은 사용자가 정한 검색어와 프롬프트로 요약합니다.

## 처음 한 번 설정

1. 이 폴더의 `.env.example`을 복사해 `.env`로 이름을 바꿉니다.
2. Gmail 계정에서 2단계 인증을 켭니다.
3. Google 계정의 앱 비밀번호에서 16자리 앱 비밀번호를 만듭니다. 일반 Gmail 비밀번호를 입력하지 않습니다.
4. `.env`의 `SMTP_USER`, `SMTP_PASSWORD`, `NEWS_ALERT_TO`를 입력합니다. 실제 비밀값은 GitHub에 올리지 않습니다.
5. `NEWS_ALERT_QUERY`에 관심 검색어를 입력합니다.
6. `NEWS_ALERT_STYLE`는 `brief`, `field`, `study` 중 하나를 선택합니다.

## 실행과 확인

- 먼저 `TEST_NEWS_EMAIL.bat`을 두 번 클릭합니다. 정상이라면 테스트 이메일이 한 통 옵니다.
- 테스트가 성공한 뒤 `START_NEWS_ALERT.bat`을 두 번 클릭합니다. 창을 닫지 않는 동안 15분마다 새 기사를 확인합니다.
- 창을 닫으면 알림도 멈춥니다. 완전히 꺼진 PC에서 자동으로 보내려면 별도 상시 실행 컴퓨터나 서버가 필요합니다.
- 처음 실행은 중복 발송을 막기 위해 기준선만 저장합니다. 첫 기사도 보내려면 `.env`에서 `NEWS_ALERT_INITIAL_SEND=1`로 바꾸거나 테스트 버튼을 사용합니다.

## 보안과 비용

- `.env`와 `.news-alert-state.json`은 Git에 포함되지 않습니다.
- Gmail 앱 비밀번호는 코드에 저장하지 않습니다. 사용을 마치면 Google 계정에서 폐기할 수 있습니다.
- Google News RSS와 Ollama는 무료입니다. Gmail SMTP는 개인 Gmail 사용 범위의 무료 발송을 전제로 합니다. 대량 발송은 하지 않습니다.
