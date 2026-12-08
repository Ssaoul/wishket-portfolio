/* 실사 이미지 목록
   규칙: AI 실사 생성 → Magnific 업스케일(precision, 2x) → 폭 800~900px · 150~250KB(JPEG/WebP)로 줄인 파일만 등록한다.
   등록되지 않은 항목은 차종별 실측 비율 렌더 / 게시물별 장면으로 대신 그린다. 생성 프롬프트는 img/PROMPTS.md 참고.
   외부 URL 금지 — 이 폴더 안의 상대 경로만.

   models[id] 형식
     - 'img/models/arden.webp'                          → 기본 색상 1장
     - { '#1f2a37': 'img/models/arden-navy.webp', … }  → 색상 견본(data.js colors)별 1장씩. 상세 화면 색상 버튼이 사진을 바꾼다.
   posts[id]: SNS 게시물(p1~p8)과 새 글 대기열(q1~q4) 썸네일. 게시물마다 다른 사진을 쓴다. */
window.DEMO_IMAGES = {
  models: {
    // arden: { '#1f2a37': 'img/models/arden-1f2a37.webp', '#e8e6e1': 'img/models/arden-e8e6e1.webp' },
  },
  posts: {
    // p1: 'img/news/p1.webp',
  },
  hero: '',
};
