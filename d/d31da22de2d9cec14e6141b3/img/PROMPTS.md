# 실사 이미지 생성 목록 (Magnific)

공통: 로고·엠블럼·번호판·텍스트 없음, 실존 브랜드 디자인 모방 금지, 단순한 배경.
처리: `images_generate` → `images_upscale`(Magnific precision, 2x) → 폭 860px WebP 150~250KB → `images.js` 에 경로 등록.
화면의 "제안용 시안 · 모든 데이터는 가상입니다" 라벨은 유지한다.

## 상태 (2026-12-08)
- 이 세션에서 Magnific 도구 권한이 승인되지 않아 **실사 생성·업스케일을 하지 못했다.** 아래 목록대로 생성해 `images.js` 에 경로만 넣으면 화면이 사진으로 바뀐다.
- 그 전까지 차량은 실제 제원 비율(전고·지상고·휠 크기·후드 길이) 렌더, SNS 썸네일은 게시물마다 다른 장면으로 대신한다.
- 차량은 **색상별 1장씩**: 파일명 `img/models/<id>-<색상hex>.webp`, 색상은 data.js 의 `colors` 4개(총 32장). 같은 seed·구도로 색만 바꿔 생성한다.
- 홈 히어로: `img/hero.webp` — TERRA(중형 SUV) 실버, 3/4 전면, 해질녘 도시 외곽 도로.

## 차량 (img/models/<id>-<hex>.webp · 16:9 · 3/4 전면 · 밝은 회색 스튜디오)
| id | 차종 | 프롬프트 요지 |
|---|---|---|
| arden | 준대형 세단 | long executive sedan, deep navy paint, three-box silhouette with trunk |
| elan | 중형 세단 | mid-size family sedan, steel blue paint |
| terra | 중형 SUV | mid-size SUV, moss green paint, roof rails, black wheel-arch cladding, high ground clearance |
| terramax | 대형 SUV | large three-row SUV, graphite paint, boxy upright rear, long wheelbase |
| pico | 소형 해치백 | compact city hatchback, terracotta red paint, short rear overhang |
| volta5 | 전기 SUV | compact electric crossover SUV, pale blue-grey paint, closed grille, flush door handles |
| volta3 | 전기 해치백 | small electric hatchback, warm beige paint |
| carno | 미니밴 | tall one-box minivan, dark grey paint, sliding rear door rail visible |

## SNS 썸네일 (img/news/<id>.webp · 16:10)
| id | 게시물 | 프롬프트 요지 |
|---|---|---|
| p1 | 강남 전시장 오픈 첫 주말 | bright modern car showroom interior, visitors browsing cars, weekend daylight, no signage text |
| p2 | TERRA MAX 3열 | third-row seats of a large SUV, adult sitting comfortably, interior photo |
| p3 | 전기차 보조금 정리 | close-up of an EV charging port with connector plugged in, green status ring, bokeh background |
| p4 | 출고 고객 인터뷰 | young family receiving a new SUV at a delivery bay, child car seat, faces turned away |
| p5 | PICO 골목 주차 | small hatchback parked in a narrow residential alley, Seoul-like low-rise houses |
| p6 | 법인 리스 vs 구매 | minivan parked in front of a small office building, business editorial photo |
| p7 | 송파 충전 체험존 | EV charging zone inside a dealership, wall chargers |
| p8 | ARDEN 뒷좌석 시승기 | rear seat of a luxury sedan, reclined seat, soft light |
| q1 | 12월 시승 이벤트 | winter car care kit gift box on a showroom table |
| q2 | VOLTA 5 겨울 주행거리 | electric SUV driving on a snowy morning road |
| q3 | 시승 체크리스트 | driver license, car key and notebook on a desk, flat lay |
| q4 | 부산 출고 센터 공개 | new car under soft spotlight in a delivery center, covered with a satin cloth being pulled off |
