# 안드로이드용 Stockfish 체스 웹앱

## 실행
1. Node.js 20 이상 설치
2. 이 폴더에서 `npm install`
3. `npm run dev`
4. 터미널에 표시된 주소를 브라우저에서 열기

## 인터넷에 올려 휴대폰에서 접속하기 (GitHub Pages)
1. GitHub 계정으로 새 **Public repository**를 만듭니다.
2. 이 프로젝트 파일 전체를 저장소에 업로드합니다. `.github/workflows/deploy.yml`도 포함해야 합니다.
3. 저장소의 **Settings → Pages → Build and deployment → Source**에서 **GitHub Actions**를 선택합니다.
4. **Actions** 탭에서 `Deploy chess app` 작업이 완료될 때까지 기다립니다.
5. Settings → Pages에 표시되는 주소를 안드로이드 크롬에서 엽니다.
6. 크롬 메뉴(⋮) → **홈 화면에 추가**를 선택하면 앱처럼 실행할 수 있습니다.

## 참고
- 이 프로젝트는 정적 웹앱이며 실제 Stockfish WASM 엔진을 사용합니다.
- 첫 설치/배포 빌드에서 npm이 엔진 패키지를 내려받습니다.
- 엔진은 모바일 기기 성능에 따라 계산 속도와 발열이 달라질 수 있습니다.
