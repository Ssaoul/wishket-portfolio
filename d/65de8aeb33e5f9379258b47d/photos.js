/* 농장 실사 사진 묶음 — 작물 × 생육 4단계(0 모종 정착 · 1 본잎 생장 · 2 왕성한 생장 · 3 수확기) + 공석 빈 이랑.
   파일은 photos/ 폴더(폭 800~900px, JPEG 150~250KB). 생성 프롬프트는 photos/PROMPTS.md.
   키가 있으면 그 사진을, 없으면 시안용 렌더를 씁니다. 파일을 넣은 뒤 아래 줄의 주석을 풀어 주세요. */
(function () {
  const crops = ['lettuce', 'spinach', 'kale', 'bokchoy', 'tomato', 'strawberry', 'basil', 'pepper'];
  const set = {};
  // crops.forEach((c) => { for (let s = 0; s < 4; s++) set[`${c}-${s}`] = `photos/${c}-${s}.jpg`; });
  // set.empty = 'photos/empty.jpg';
  window.PHOTO_SET = set;
})();
