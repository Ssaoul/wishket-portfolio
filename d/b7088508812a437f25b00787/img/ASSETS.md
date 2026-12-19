# 사진 자산 목록 (실사 생성 → Magnific 업스케일 → 웹 최적화)

파일을 이 경로에 두면 코드 수정 없이 화면의 렌더 장면 위에 덮인다(없으면 렌더 장면이 보인다).
규격: 폭 800~900px · WebP 약 200KB · 로고·글자·실존 브랜드·인물 없음 · 화면의 "제안용 시안 · 모든 데이터는 가상입니다" 라벨 유지.
공통 프롬프트 꼬리: `interior photography, realistic, night ambient neon lighting, no people, no text, no logos, clean modern Korean coin karaoke`

| 파일 | 쓰이는 곳 | 장면 |
|---|---|---|
| hero/room.webp | 메인 히어로 | 대형룸 정면, 큰 스크린·L자 소파·마이크 스탠드, 보라·코랄 조명 (16:10) |
| hero/brand.webp | 브랜드 히어로 배경 | 룸 안 마이크 클로즈업, 얕은 심도 |
| hero/stores.webp | 매장 찾기·매장 상세 히어로 | 밤 거리 상가 2층 노래방 외관(간판 글자 없음) |
| hero/price.webp | 요금·이용 히어로 | 무인 결제 키오스크가 있는 로비 |
| hero/franchise.webp | 창업 안내 히어로 | 시공 막 끝난 빈 복도와 룸 문들, 밝은 작업등 |
| hero/support.webp | 고객센터 히어로 | 룸 안 호출 버튼·리모컨이 놓인 테이블 |
| rooms/solo.webp | 공간·시설 1~2인 룸 | 작은 2인 소파·벽걸이 화면 |
| rooms/couple.webp | 공간·시설 커플룸 | 넓은 러브시트·큰 화면·핑크 조명 |
| rooms/large.webp | 공간·시설 대형룸 | 6인 L자 소파·마이크 2개 |
| rooms/booth.webp | 공간·시설 녹음 부스 | 흡음재 벽·콘덴서 마이크·헤드폰 |
| stores/s01.webp ~ s13.webp | 매장 카드·매장 상세·메인 '가까운 온음' | 매장마다 다른 장면: 외관 / 룸 / 키오스크 로비 / 복도 — 13장 모두 다르게 |

매장 사진은 실제 운영 시 본사 보유 사진으로 교체하는 것이 원칙이다. 관리자가 새 매장을 추가하면(s14…) 사진이 없으므로 렌더 장면이 자동으로 쓰인다.
