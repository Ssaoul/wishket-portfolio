# 농장 실사 사진 33장 — 생성 목록 (Magnific)

생성: `images_generate` 4:3 → 업스케일: `images_upscale` precision 2x → 폭 860px JPEG(150~250KB)로 줄여 `photos/<파일명>.jpg` 저장.
다 넣으면 `photos.js` 의 주석 두 줄을 풀면 됩니다.

공통 프롬프트 앞부분:
> Realistic photo taken by a fixed smartphone mounted above a small 3.3㎡ raised soil bed inside a Korean plastic vinyl greenhouse in winter, looking down at a 45-degree angle, drip irrigation hose along the rows, soft natural light through the plastic film, neighbouring beds blurred in the background. No people, no hands, no text, no logos, no signs, no watermark.

| 파일 | 작물 · 단계 | 추가 프롬프트 |
|---|---|---|
| lettuce-0 … lettuce-3 | 적상추 | 0: tiny red leaf lettuce seedlings just transplanted, lots of bare soil · 1: small red leaf lettuce plants with 6–8 leaves · 2: bushy red leaf lettuce heads filling half the bed · 3: full mature red leaf lettuce, outer leaves ready to pick |
| spinach-0 … 3 | 시금치 | 0: spinach sprouts in rows · 1: young spinach rosettes · 2: dense spinach rows · 3: mature dark-green spinach ready to harvest |
| kale-0 … 3 | 케일 | 0: kale seedlings · 1: young kale with a few broad leaves · 2: tall leafy kale plants · 3: mature kale with large harvestable leaves |
| bokchoy-0 … 3 | 청경채 | 0: bok choy seedlings · 1: small bok choy · 2: growing bok choy rosettes · 3: mature bok choy heads |
| tomato-0 … 3 | 방울토마토 | 0: cherry tomato transplants with support stakes · 1: young tomato plants tied to stakes · 2: tall plants with yellow flowers and green fruit · 3: trusses of ripe red cherry tomatoes |
| strawberry-0 … 3 | 딸기 | 0: strawberry transplants on mulch · 1: leafy strawberry plants · 2: white strawberry flowers and small green berries · 3: ripe red strawberries hanging over the bed edge |
| basil-0 … 3 | 바질 | 0: basil seedlings · 1: small basil plants · 2: bushy basil · 3: lush basil with tops pinched, ready to harvest |
| pepper-0 … 3 | 꽈리고추 | 0: pepper transplants · 1: young pepper plants · 2: pepper plants with white flowers · 3: plants loaded with green shishito-type peppers |
| empty | 공석 빈 이랑 | freshly tilled empty soil bed with drip hose, nothing planted |

데모 화면에는 사진 위에 "예시 사진 · AI 생성" 표시가 붙습니다 (가짜임을 숨기지 않음).
