# 소제목스테이 홈페이지

빌드 없이 동작하는 정적 사이트입니다. 한국어 · English · 简体中文 · 繁體中文 을 지원하고,
색상과 아이콘은 에어비앤비 톤(흰 배경, Rausch 핑크 `#FF385C`, 얇은 라인 아이콘)을 따릅니다.

## 정보 고치기 — `js/stays.js`

| 항목 | 설명 |
|---|---|
| `shortUrl` | 예약 버튼 아래와 검색·AI용 데이터에 글자로 보여주는 짧은 주소(`airbnb.com/h/…`) |
| `airbnbUrl`, `roomId` | 숙소 링크. 한국어 화면은 `airbnb.co.kr/h/…`, 다른 언어는 `airbnb.com/rooms/{roomId}?locale=…`로 연결 |
| `topPercent` | 에어비앤비 "상위 %" 표시 |
| `photos` | 에어비앤비 사진 주소 (첫 장이 대표 사진) |
| `SITE.location.address` | 비워두면 에어비앤비가 공개한 대략적 위치를 지도에 표시. 정확한 주소를 넣으면 지도·길찾기·택시용 주소 카드로 바뀜 |
| `SITE.features`, `SITE.notes` | 편의시설(아이콘 이름은 `js/icons.js`)과 알아두세요 항목 |
| `SITE.host`, `SITE.kakaoChannel` | 호스트 소개, 카카오톡 채널 링크 |

화면 문구는 `js/i18n.js`에 있습니다 (4개 언어 키가 모두 같아야 테스트 통과).

## 페이지 만들기 — `npm run build`

- `templates/page.html`(틀)과 `js/stays.js`·`js/i18n.js`·`js/live-data.js`로 언어별 완성 페이지를 만듭니다:
  `/`(한국어) · `/en/` · `/zh-hans/` · `/zh-hant/`, 그리고 `sitemap.xml`, `robots.txt`.
- 검색엔진과 AI가 자바스크립트 없이도 숙소·후기·FAQ·호스트 소개를 읽을 수 있도록 미리 만든 HTML입니다.
  각 페이지에는 언어 연결(hreflang), 구조화 데이터(JSON-LD: 숙소 정보 + FAQ), 공유 미리보기(og:image 등)가 들어 있습니다.
- `index.html`과 언어 폴더는 **자동 생성 파일**이니 직접 고치지 말고 틀이나 데이터를 고친 뒤 `npm run build` 하세요.
  배포 워크플로가 매번 다시 만들기 때문에 빌드를 잊어도 사이트에는 반영됩니다.
- 자주 묻는 질문은 `js/stays.js`의 `SITE.faq`에 있습니다.

## 호스트 추천 장소 — `data/places.js`

- `/guide/` · `/en/guide/` · `/zh-hans/guide/` · `/zh-hant/guide/` 페이지와 홈 "위치" 아래의 미리보기에 쓰입니다. 노션과 자동으로 연동되지 않습니다.
- 장소를 추가·삭제할 때는 종류별 목록(`FOOD`, `CAFES`, `NATURE`, `SIGHTS`)에서 **가까운 순서**로 넣고, 이름과 소개는 `[한국어, 영어, 간체, 번체]` 순서로 적습니다.
- `minutes`는 숙소에서 걸리는 시간, `tag`는 `local`·`hot`·`value`, `featured: true`는 홈 미리보기에 표시할 곳입니다.
- 사진은 원본을 `photos/`에 넣고(깃에 올라가지 않음) `swift scripts/place-photo.swift 원본 img/places/이름.jpg 0.3`으로 줄인 뒤, 장소에 `photo: { file, alt }`를 적으세요. 직접 찍었거나 허락받은 사진만 쓰세요.
- 지도 링크는 `제주 + 한국어 이름`으로 검색합니다. 잘 안 찾아지면 `map`에 검색어(주소 등)를, 한 지도만 다르면 `search: { google: '…' }`(또는 `kakao`, `naver`)에 적으세요. 페이지 안에 펼쳐지는 지도(구글)에 위치가 여러 개 나오면 `search: { embed: '…' }`에 주소를 적으세요.
- 고친 뒤 `GUIDE_UPDATED` 날짜를 바꾸고 `npm run build` 하세요. 페이지 문구는 `data/guide-text.js`에 있습니다.

- 2박 3일 코스(`/guide/east-jeju-3-days/`)는 `data/course.js`에 있습니다. 장소 이름은 `data/places.js`와 똑같이 적어야 하며, 다르면 빌드가 멈춥니다.
- 추천 장소 페이지의 자주 묻는 질문은 `data/guide-faq.js`에 있습니다. 답변에 나오는 장소를 목록에서 빼면 테스트가 알려줍니다.
- `llms.txt`는 AI 도우미가 읽기 쉬운 사이트 요약입니다. 빌드할 때 숙소·추천 장소로 자동 생성됩니다.

## 평점·후기 갱신 — `js/live-data.js` (자동 생성, 직접 고치지 마세요)

```bash
npm run update-listings
```

- 설치된 Google Chrome을 화면 없이 띄워 두 숙소의 에어비앤비 페이지를 4개 언어로 열고, 평점·후기 수와 최근 후기를 읽어 옵니다 (약 2~3분).
- 후기 모음 페이지(`/reviews/`): 평점·후기 수·최근 후기는 매일 자동으로 바뀝니다. 주제별 숫자와 설명은 `data/reviews-text.js`에 있고, 전체 후기(에어비앤비 후기 창을 마우스 휠로 끝까지 내리면 모두 불러와짐)를 다시 집계했을 때 `READ`(개수·5점 개수·날짜)와 함께 직접 고칩니다. 손님 글을 그대로 옮기지 말고 요약하세요.
- 후기 노출 규칙: 최근 후기 중 **5점**이고 **5줄 이상**인 후기만, 숙소마다 최신순 3개. 나머지는 "후기 N개 모두 보기" 링크로 에어비앤비에 연결됩니다. 규칙 값은 `scripts/lib/reviews.js` 맨 위 상수에 있습니다.
- 에어비앤비는 열 때마다 후기 목록을 조금씩 다르게 보내므로, 이미 실린 후기는 그날 목록에 없어도 더 새로운 후기 3개가 생길 때까지 유지합니다. 에어비앤비에서 삭제된 후기는 `js/live-data.js`에서 직접 지워야 할 수 있습니다.
- 중국어 번역이 간체·번체 중 하나만 있으면 다른 쪽 화면에도 그 번역을 보여줍니다.
- 실패하면 기존 파일을 그대로 두고 오류를 출력합니다. 에어비앤비 페이지 구조가 바뀌면 스크립트 수정이 필요할 수 있습니다.

## 에어비앤비 클릭 기록 — 구글 시트 「소제목스테이 클릭 기록」

- 숙소 카드의 「에어비앤비에서 예약하기」·「후기 모두 보기」를 누르면 숙소·페이지 언어·버튼이 시트의 「기록」 탭에 한 줄씩 쌓이고, 「요약」 탭이 언어별·숙소별·날짜별로 자동 정리합니다. 쿠키나 개인정보는 쓰지 않습니다.
- 시트 스크립트는 `tools/click-log/Code.gs`, 웹 앱 주소는 `js/stays.js`의 `SITE.clickLogUrl`(비우면 기록을 보내지 않음).
- 스크립트를 고친 뒤에는 Apps Script에서 **배포 관리 → 수정(연필) → 버전: 새 버전 → 배포**로 올리면 주소가 그대로 유지됩니다.

## 배포 — GitHub Pages · www.sozemokstay.com

- `main` 브랜치에 올리면 `.github/workflows/pages.yml`이 테스트 후 사이트를 배포합니다.
- 같은 워크플로가 매일 새벽 3시(한국 시간)에 평점·후기를 갱신하고 다시 배포합니다. GitHub 저장소의 Actions 탭에서 "Run workflow"로 바로 실행할 수도 있습니다.
- 에어비앤비를 못 읽은 날은 이전 데이터로 그대로 배포됩니다.
- 도메인: `CNAME` 파일과 저장소 Settings → Pages의 Custom domain. DNS(닷홈)에는 `www` CNAME → `<GitHub 아이디>.github.io`, 루트 도메인 A 레코드 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153.

## 실행 / 테스트

```bash
npm start
```

(`npm start`는 페이지를 만든 뒤 http://localhost:8080 에서 띄웁니다.)

```bash
npm test
```

첫 화면(`/`)은 방문자가 전에 고른 언어나 브라우저 언어 페이지로 이동하고, 언어 페이지 주소로 직접 들어오면 그 언어로 보입니다. `?lang=ko|en|zh-Hans|zh-Hant` 로도 지정할 수 있습니다.
