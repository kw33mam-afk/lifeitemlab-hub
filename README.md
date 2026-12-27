# 생활템연구소 구매 링크 허브 (lifeitemlab-hub)

생활템연구소 영상(YouTube·Instagram·TikTok·Threads 등)에서 안내하는 **단일 구매 링크 페이지**입니다.
GitHub Pages 정적 호스팅으로 배포되며, 서버·빌드 과정·데이터베이스·개인정보 수집이 없습니다.

- 공개 주소: <https://kw33mam-afk.github.io/lifeitemlab-hub/>
- 저장소: <https://github.com/kw33mam-afk/lifeitemlab-hub>

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 페이지 뼈대 + 필수 고지문(제휴 수수료 · AI 설명) |
| `styles.css` | 모바일 우선 스타일 (라이트 `#FFFFFF` · 코랄 `#FF5A36` · 차콜 `#0F172A`) |
| `app.js` | `products.json`을 읽어 상품 카드 렌더링, 번호/이름 즉시 검색, 카테고리 필터 |
| `products.json` | **상품 목록 — 평소에는 이 파일만 수정합니다** |
| `favicon.svg` | 파비콘 |
| `check_products.py` | `products.json` 형식 검사 스크립트 |
| `robots.txt` | 검색 로봇 허용 |
| `.nojekyll` | GitHub Pages의 Jekyll 처리 생략 |

## 하루 3개 상품 추가하기

1. `products.json`의 `products` 배열에 새 상품 객체 1개를 추가합니다. (배열 순서는 자유 — 화면에서는 번호가 큰 상품이 위에 옵니다.)
2. `id`는 다음 번호를 3자리 문자열로 씁니다. (예: `"002"`, `"003"`). **영상에 표시하는 번호와 같아야 합니다.**
3. `python3 check_products.py`로 형식 검사합니다.
4. `main` 브랜치에 커밋합니다. (GitHub 웹에서 `products.json` → 연필 아이콘 → 수정 → Commit changes 도 가능)
5. 1~2분 뒤 공개 주소에서 새 번호를 검색해 확인합니다. (`products.json`은 캐시 없이 불러옵니다.)

### 상품 항목 예시

```json
{
  "id": "002",
  "name": "상품명 (제조사 표기 기준)",
  "option": "색상 · 구성",
  "category": "주방",
  "addedAt": "2026-12-28",
  "summary": "제조사 공식 사양 기반 1~2문장 설명.",
  "points": ["공식 사양 1", "공식 사양 2"],
  "caution": "제조사 안내 기준 사용 시 주의.",
  "priceNote": "가격 미표시 · 확인일 2026-12-28 기준 변동 가능 · 링크에서 실시간 가격 확인",
  "merchant": "쿠팡",
  "buttonLabel": "쿠팡에서 가격 확인",
  "url": "https://link.coupang.com/a/발급받은링크",
  "tags": ["검색어1", "검색어2"]
}
```

### 필드 설명

| 필드 | 필수 | 설명 |
|---|---|---|
| `id` | 예 | 3자리 이상 숫자 문자열. 중복 금지. 영상 자막의 `#001` 번호와 일치 |
| `name` | 예 | 제품명. 제조사 표기 기준 |
| `option` | 예 | 색상·구성 등 옵션 |
| `category` | 예 | 카테고리(2개 이상이면 자동으로 카테고리 버튼 생성) |
| `addedAt` | 예 | 등록일 `YYYY-MM-DD` |
| `summary` | 예 | 공식 사양 기반 1~2문장. 과장·후기·전후 비교 금지 |
| `points` | 예 | 핵심 사양 문자열 배열(2~4개). 출처가 사양서이면 `(제조사 사양)` 표기 |
| `caution` | 예 | 제조사 안내 기준 사용 시 주의 |
| `priceNote` | 예 | 가격을 쓰지 않고 안내 문구만: `가격 미표시 · 확인일 YYYY-MM-DD 기준 변동 가능 · 링크에서 실시간 가격 확인` |
| `merchant` | 예 | 판매처 표기(예: `쿠팡`) |
| `buttonLabel` | 아니오 | 버튼 문구. 기본값 `{merchant}에서 가격 확인` |
| `url` | 예 | 제휴 프로그램에서 직접 발급받은 `https://` 링크 |
| `tags` | 예 | 검색용 키워드 배열 |

## 꼭 지킬 것

- **가격 숫자·할인율·별점·후기 수·판매량은 넣지 않습니다.** 가격은 `priceNote` 안내만 표시합니다. (`check_products.py`가 경고)
- `url`은 제휴 프로그램에서 직접 발급받은 정확한 링크만 넣습니다. 자체 단축 URL·강제 리다이렉트·추적 스크립트를 만들지 않습니다.
- 링크 버튼은 새 창으로 열리며 `target="_blank" rel="noopener noreferrer nofollow sponsored"`가 붙습니다.
- `index.html`의 **필수 고지문 두 줄**(제휴 수수료, AI 설명·실제 사용 후기 아님)과 하단 상시 고지는 지우거나 숨기지 않습니다.
- 개인정보 수집 요소(로그인, 이메일 입력, 쿠키 배너, 분석/추적 스크립트, 외부 폰트·스크립트)를 넣지 않습니다.
- `products.json` 최상단의 `updatedAt`을 마지막 수정일로 갱신합니다.
