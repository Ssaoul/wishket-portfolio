# 미해결: 행사·단체 소개 실사 이미지 (QA 지적 #4)

이번 수정에서 **처리하지 못했다.** 행사 카드·단체 소개 히어로는 아직 인라인 SVG 문양(`app.js` 의 `art()`)이다.

- 사유: 이 세션에서 이미지 생성/업스케일 도구를 쓸 수 없었다.
  - Magnific(claude.ai 커넥터): 인증 안 됨
  - Figma `generate_image`: 도구 사용 권한 거부
- 같은 사유로 `node` 실행도 권한이 없어 **브라우저 캡처 검증을 못 했다** (`_check.mjs` 는 작성만 됨 — 다음 세션에서 `node _check.mjs` 로 헤더 겹침·메뉴 잘림·가로 넘침·raw 키를 자동 점검).

## 필요한 자산 (생성 → Magnific precision 2x → 폭 900px JPEG 150~250KB → `img/`)
| 파일 | 장면 | 쓰는 곳 |
|---|---|---|
| img/festival.jpg | 실내 홀의 저녁 모임, 등불 장식, 가족 단위 (얼굴 식별 안 되게) | E1·E2·E9 카드, 상세 |
| img/education.jpg | 소규모 교실, 화이트보드·노트, 성인 학습자 뒷모습 | E3·E4·E10 |
| img/meeting.jpg | 회의실 원형 테이블, 총회/오리엔테이션 | E6·E8 |
| img/ceremony.jpg | 기념식 무대, 꽃장식·전통 간식 테이블 | E5, 단체 소개 히어로 |
| img/sports.jpg | 공원 잔디 구장의 친선 크리켓 경기 (원거리) | E7·E11 |

로고·텍스트·실존 인물 금지. 붙일 때는 `art(cat, seed)` 가 `<img class="art" src="img/<cat>.jpg" alt="">` 를 반환하게 바꾸면 카드·상세·소개가 한꺼번에 바뀐다.
