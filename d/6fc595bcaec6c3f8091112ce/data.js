/* 가상 시드 데이터 — 실존 브랜드·인물·연락처 없음 */
window.SEED = {
  brand: { name: 'HAEUM', sub: 'Seoul Skin Ritual' },

  stores: {
    us: { ko: '미국 판매처', en: 'US Partner Store' },
    jp: { ko: '일본 판매처', en: 'Japan Partner Store' },
    sea: { ko: '동남아 판매처', en: 'SEA Marketplace' },
    eu: { ko: '유럽 판매처', en: 'EU Partner Store' }
  },

  content: {
    notice: { on: true, en: 'New: Rice Bloom Toner is now available in Japan.', ko: '신규: 라이스 블룸 토너가 일본 판매처에 입점했습니다.' },
    hero: {
      en: 'Quiet skincare,\nmade in Seoul.',
      ko: '조용한 스킨케어,\n서울에서.',
      subEn: 'Gentle formulas built around fermented rice, cica and green tea — for skin that feels calm every day.',
      subKo: '발효 쌀, 병풀, 녹차를 중심으로 만든 순한 포뮬러. 매일 편안한 피부를 위해.',
      product: 'p01'
    },
    story: {
      en: 'HAEUM means "the sound of the sea at dawn" in an old Korean expression. We started with a simple question: how few steps does good skincare really need? Every product is tested on sensitive skin panels before launch, and every ingredient list is printed in full.',
      ko: '해음(HAEUM)은 "새벽 바다의 소리"라는 옛 표현에서 왔습니다. 좋은 스킨케어에 정말 필요한 단계는 몇 개일까 — 그 질문에서 시작했습니다. 모든 제품은 출시 전 민감 피부 패널 테스트를 거치며, 전성분을 숨김없이 표기합니다.'
    },
    values: [
      { en: 'Short ingredient lists', ko: '짧은 전성분' },
      { en: 'Sensitive-skin panel tested', ko: '민감 피부 패널 테스트' },
      { en: 'Recyclable glass & PCR packaging', ko: '재활용 유리·PCR 용기' }
    ]
  },

  /* 상품에 photo: 'img/p01.jpg' 처럼 실사 경로를 넣으면 일러스트 대신 사진이 모든 화면에 쓰인다 */
  products: [
    {
      id: 'p01', type: 'toner', category: 'Toner', color: '#efe2cf', color2: '#d9c2a0', size: '150 ml', price: 24, badge: 'BEST', published: true, rating: 4.7,
      name: { en: 'Rice Bloom Toner', ko: '라이스 블룸 토너' },
      tagline: { en: 'Fermented rice water for a soft, even look', ko: '발효 쌀뜨물로 매끈하고 고른 피부결' },
      desc: { en: 'A watery first-step toner with 62% fermented rice extract. Preps skin for the next step and leaves a soft, hydrated finish without stickiness.', ko: '발효 쌀 추출물 62%를 담은 워터리 퍼스트 토너. 다음 단계를 위해 피부를 정돈하고, 끈적임 없이 촉촉하게 마무리됩니다.' },
      texture: { en: 'Watery, milky', ko: '묽은 밀키 제형' },
      skin: ['Dry', 'Normal', 'Dull'],
      benefits: [
        { en: 'Hydrates and softens rough texture', ko: '거친 피부결을 촉촉하고 부드럽게' },
        { en: 'Helps skin look brighter and more even', ko: '맑고 고른 피부톤 연출에 도움' },
        { en: 'Lightweight — layers well under makeup', ko: '가벼워서 메이크업 전에도 밀림 없이' }
      ],
      ingredients: [
        { name: 'Fermented Rice Extract', en: 'Moisture & glow', ko: '보습·윤기' },
        { name: 'Niacinamide 2%', en: 'Even-looking tone', ko: '고른 피부톤' },
        { name: 'Panthenol', en: 'Comfort', ko: '편안함' }
      ],
      howto: [
        { en: 'After cleansing, pour onto palms or a cotton pad.', ko: '세안 후 손바닥이나 화장솜에 덜어 주세요.' },
        { en: 'Pat gently over face and neck.', ko: '얼굴과 목에 가볍게 두드려 흡수시킵니다.' },
        { en: 'Layer 2–3 times on dry days.', ko: '건조한 날엔 2~3번 레이어링하세요.' }
      ],
      stores: ['us', 'jp', 'sea'],
      reviews: [
        { name: 'Emma L.', country: 'US', rating: 5, text: 'My skin feels so soft in the morning. The bottle looks great on my shelf too.', date: '2026-11-18' },
        { name: 'Yui K.', country: 'JP', rating: 5, text: 'Very gentle, no stinging. I use it twice a day.', date: '2026-11-05' },
        { name: 'Mai T.', country: 'VN', rating: 4, text: 'Nice hydration. Wish the bottle was bigger!', date: '2026-10-29' }
      ]
    },
    {
      id: 'p02', type: 'serum', category: 'Serum', color: '#dfe6d3', color2: '#9fb08a', size: '30 ml', price: 32, badge: 'NEW', published: true, rating: 4.6,
      name: { en: 'Cica Calm Serum', ko: '시카 카밍 세럼' },
      tagline: { en: 'Centella serum for skin that feels stressed', ko: '예민해진 피부를 위한 병풀 세럼' },
      desc: { en: 'A light gel serum with centella asiatica and madecassoside. Designed for days when skin feels tight or reactive after sun, wind or masks.', ko: '병풀 추출물과 마데카소사이드를 담은 가벼운 젤 세럼. 햇볕·바람·마스크로 피부가 당기고 예민하게 느껴지는 날을 위해.' },
      texture: { en: 'Light gel', ko: '가벼운 젤' },
      skin: ['Sensitive', 'Combination'],
      benefits: [
        { en: 'Helps soothe the look of redness', ko: '붉어 보이는 피부를 진정시키는 데 도움' },
        { en: 'Supports a comfortable skin barrier', ko: '편안한 피부 장벽 유지에 도움' },
        { en: 'Absorbs quickly with no residue', ko: '빠르게 흡수, 잔여감 없음' }
      ],
      ingredients: [
        { name: 'Centella Asiatica Extract', en: 'Soothing', ko: '진정' },
        { name: 'Madecassoside', en: 'Comfort', ko: '편안함' },
        { name: 'Hyaluronic Acid', en: 'Hydration', ko: '수분' }
      ],
      howto: [
        { en: 'Apply 2–3 drops after toner.', ko: '토너 다음 2~3방울을 덜어 주세요.' },
        { en: 'Press gently into areas that feel sensitive.', ko: '예민한 부위에 가볍게 눌러 흡수시킵니다.' },
        { en: 'Follow with a moisturizer.', ko: '크림으로 마무리합니다.' }
      ],
      stores: ['us', 'sea', 'eu'],
      reviews: [
        { name: 'Sofia R.', country: 'ES', rating: 5, text: 'Calms my cheeks after running outside in winter.', date: '2026-11-21' },
        { name: 'Daniel P.', country: 'US', rating: 4, text: 'Simple, light, no fragrance. Exactly what I wanted.', date: '2026-11-10' }
      ]
    },
    {
      id: 'p03', type: 'jar', category: 'Cream', color: '#f3ece6', color2: '#c9b5a6', size: '50 ml', price: 36, badge: 'BEST', published: true, rating: 4.8,
      name: { en: 'Barrier Ceramide Cream', ko: '배리어 세라마이드 크림' },
      tagline: { en: 'Rich cream that stays comfortable all day', ko: '하루 종일 편안한 리치 크림' },
      desc: { en: 'A balm-to-cream moisturizer with three types of ceramides and squalane. Melts on contact and leaves a soft, non-greasy finish.', ko: '3종 세라마이드와 스쿠알란을 담은 밤-투-크림 보습제. 피부에 닿으면 녹아들고, 번들거림 없이 부드럽게 마무리됩니다.' },
      texture: { en: 'Balm-to-cream', ko: '밤에서 크림으로 녹는 제형' },
      skin: ['Dry', 'Sensitive'],
      benefits: [
        { en: 'Long-lasting moisture for dry skin', ko: '건조한 피부에 오래 지속되는 보습' },
        { en: 'Helps reinforce the moisture barrier', ko: '수분 장벽 강화에 도움' },
        { en: 'Fragrance-free', ko: '무향' }
      ],
      ingredients: [
        { name: 'Ceramide NP · AP · EOP', en: 'Barrier support', ko: '장벽 케어' },
        { name: 'Squalane', en: 'Softness', ko: '유연함' },
        { name: 'Shea Butter', en: 'Nourishing', ko: '영양' }
      ],
      howto: [
        { en: 'Warm a pea-sized amount between fingertips.', ko: '콩알만큼 덜어 손끝으로 데워 주세요.' },
        { en: 'Spread outward from the center of the face.', ko: '얼굴 중앙에서 바깥쪽으로 펴 바릅니다.' },
        { en: 'Use as the last step morning and night.', ko: '아침·저녁 마지막 단계에 사용하세요.' }
      ],
      stores: ['us', 'jp', 'sea', 'eu'],
      reviews: [
        { name: 'Hannah W.', country: 'UK', rating: 5, text: 'Finally a rich cream that does not break me out.', date: '2026-11-25' },
        { name: 'Ploy S.', country: 'TH', rating: 5, text: 'Love it at night. Wakes up plump.', date: '2026-11-12' },
        { name: 'Chris B.', country: 'CA', rating: 4, text: 'A bit heavy for summer, perfect for winter.', date: '2026-10-30' }
      ]
    },
    {
      id: 'p04', type: 'tube', category: 'Cleanser', color: '#e2ebdd', color2: '#7f9a72', size: '120 ml', price: 18, badge: '', published: true, rating: 4.5,
      name: { en: 'Green Tea Gel Cleanser', ko: '그린티 젤 클렌저' },
      tagline: { en: 'Low-pH gel wash that never feels squeaky', ko: '뽀득거리지 않는 약산성 젤 클렌저' },
      desc: { en: 'A pH 5.5 gel cleanser with green tea leaf water. Removes sunscreen and daily grime while keeping skin feeling soft.', ko: '녹차잎수를 담은 pH 5.5 젤 클렌저. 선크림과 하루의 노폐물을 씻어내면서도 피부를 부드럽게 유지합니다.' },
      texture: { en: 'Clear gel, soft foam', ko: '투명 젤, 부드러운 거품' },
      skin: ['Oily', 'Combination', 'Normal'],
      benefits: [
        { en: 'Cleans without a tight feeling', ko: '당김 없이 깨끗하게' },
        { en: 'Low pH, gentle for daily use', ko: '약산성, 매일 쓰기 순하게' },
        { en: 'Light green tea scent', ko: '은은한 녹차 향' }
      ],
      ingredients: [
        { name: 'Green Tea Leaf Water', en: 'Freshness', ko: '산뜻함' },
        { name: 'Betaine', en: 'Moisture', ko: '보습' },
        { name: 'Allantoin', en: 'Comfort', ko: '편안함' }
      ],
      howto: [
        { en: 'Lather a small amount with water.', ko: '소량을 물과 함께 거품 냅니다.' },
        { en: 'Massage for 30 seconds.', ko: '30초간 부드럽게 마사지합니다.' },
        { en: 'Rinse with lukewarm water.', ko: '미온수로 헹궈 주세요.' }
      ],
      stores: ['us', 'sea'],
      reviews: [
        { name: 'Lucas M.', country: 'BR', rating: 5, text: 'No tight feeling at all. Great for oily skin.', date: '2026-11-15' },
        { name: 'Anna S.', country: 'DE', rating: 4, text: 'Smells fresh, lasts a long time.', date: '2026-10-22' }
      ]
    },
    {
      id: 'p05', type: 'mist', category: 'Mist', color: '#f2e1df', color2: '#c99a94', size: '100 ml', price: 21, badge: '', published: true, rating: 4.4,
      name: { en: 'Camellia Glow Mist', ko: '카멜리아 글로우 미스트' },
      tagline: { en: 'Fine oil-water mist for a dewy finish', ko: '촉촉한 윤광을 위한 오일 미스트' },
      desc: { en: 'A two-layer mist with camellia seed oil. Shake and spray over skin or makeup for a fresh, dewy look during the day.', ko: '동백씨 오일을 담은 2층 미스트. 흔들어 피부나 메이크업 위에 뿌리면 하루 중에도 촉촉한 윤기가 살아납니다.' },
      texture: { en: 'Fine two-layer mist', ko: '미세한 2층 미스트' },
      skin: ['Dry', 'Normal'],
      benefits: [
        { en: 'Quick moisture on the go', ko: '언제든 빠른 수분 보충' },
        { en: 'Natural-looking glow over makeup', ko: '메이크업 위 자연스러운 윤기' },
        { en: 'Ultra-fine spray', ko: '초미세 분사' }
      ],
      ingredients: [
        { name: 'Camellia Japonica Seed Oil', en: 'Glow', ko: '윤기' },
        { name: 'Glycerin', en: 'Moisture', ko: '보습' },
        { name: 'Rose Water', en: 'Freshness', ko: '산뜻함' }
      ],
      howto: [
        { en: 'Shake well to mix both layers.', ko: '두 층이 섞이도록 잘 흔들어 주세요.' },
        { en: 'Spray 20 cm from the face.', ko: '얼굴에서 20cm 거리에서 분사합니다.' },
        { en: 'Gently pat in.', ko: '가볍게 두드려 흡수시킵니다.' }
      ],
      stores: ['us', 'jp'],
      reviews: [
        { name: 'Olivia H.', country: 'AU', rating: 4, text: 'Pretty bottle, nice glow. I keep it in my bag.', date: '2026-11-08' }
      ]
    },
    {
      id: 'p06', type: 'toner', category: 'Essence', color: '#e6e3cf', color2: '#a6a17a', size: '150 ml', price: 26, badge: '', published: true, rating: 4.6,
      name: { en: 'Mugwort Soothing Essence', ko: '쑥 수딩 에센스' },
      tagline: { en: 'Korean mugwort for skin that needs a break', ko: '쉬어 가고 싶은 피부를 위한 쑥 에센스' },
      desc: { en: 'A lightly viscous essence with mugwort extract from Korean fields. A calming middle step for busy routines.', ko: '국내산 쑥 추출물을 담은 살짝 점성 있는 에센스. 바쁜 루틴 속 편안한 중간 단계.' },
      texture: { en: 'Silky essence', ko: '실키한 에센스' },
      skin: ['Sensitive', 'Oily', 'Combination'],
      benefits: [
        { en: 'Helps skin feel calm and balanced', ko: '피부를 차분하고 균형 있게' },
        { en: 'Light hydration', ko: '가벼운 수분감' },
        { en: 'Herbal, earthy scent', ko: '허브 계열의 은은한 향' }
      ],
      ingredients: [
        { name: 'Artemisia Princeps Extract', en: 'Soothing', ko: '진정' },
        { name: 'Beta-Glucan', en: 'Hydration', ko: '수분' },
        { name: 'Madecassoside', en: 'Comfort', ko: '편안함' }
      ],
      howto: [
        { en: 'Apply after toner.', ko: '토너 다음에 사용합니다.' },
        { en: 'Pat into skin until absorbed.', ko: '흡수될 때까지 두드립니다.' }
      ],
      stores: ['jp', 'sea'],
      reviews: [
        { name: 'Kenji T.', country: 'JP', rating: 5, text: 'My routine feels simpler now. Very calming.', date: '2026-11-19' },
        { name: 'Siti N.', country: 'MY', rating: 4, text: 'Smell takes getting used to, but works well for me.', date: '2026-11-02' }
      ]
    },
    {
      id: 'p07', type: 'tube', category: 'Eye', color: '#ece4ef', color2: '#a993b2', size: '20 ml', price: 34, badge: '', published: true, rating: 4.3,
      name: { en: 'Peptide Eye Cream', ko: '펩타이드 아이크림' },
      tagline: { en: 'Firm-looking eye area with a cooling tip', ko: '쿨링 팁으로 바르는 탄탄한 눈가 케어' },
      desc: { en: 'A light cream with a peptide complex and caffeine, applied with a metal tip that feels cool on contact.', ko: '펩타이드 컴플렉스와 카페인을 담은 가벼운 크림. 메탈 팁으로 시원하게 바를 수 있습니다.' },
      texture: { en: 'Light cream', ko: '가벼운 크림' },
      skin: ['All skin types'],
      benefits: [
        { en: 'Helps the eye area look smoother', ko: '매끈해 보이는 눈가에 도움' },
        { en: 'Cooling metal applicator', ko: '시원한 메탈 어플리케이터' },
        { en: 'Fragrance-free formula', ko: '무향 포뮬러' }
      ],
      ingredients: [
        { name: 'Peptide Complex', en: 'Firm look', ko: '탄력 케어' },
        { name: 'Caffeine', en: 'Fresh look', ko: '생기' },
        { name: 'Adenosine', en: 'Smooth look', ko: '매끈함' }
      ],
      howto: [
        { en: 'Squeeze a rice-grain amount onto the tip.', ko: '팁에 쌀알만큼 짜 주세요.' },
        { en: 'Glide from inner to outer corner.', ko: '눈 안쪽에서 바깥쪽으로 쓸어 줍니다.' }
      ],
      stores: ['us', 'eu'],
      reviews: [
        { name: 'Grace C.', country: 'SG', rating: 4, text: 'The cool tip is lovely in the morning.', date: '2026-11-14' }
      ]
    },
    {
      id: 'p08', type: 'tube', category: 'Sun', color: '#f6efd9', color2: '#d4b46a', size: '50 ml', price: 22, badge: 'NEW', published: true, rating: 4.7,
      name: { en: 'Sun Veil Daily Fluid SPF50+', ko: '선 베일 데일리 플루이드 SPF50+' },
      tagline: { en: 'Weightless daily sunscreen, no white cast', ko: '백탁 없이 가벼운 데일리 선케어' },
      desc: { en: 'A fluid sunscreen (SPF50+ PA++++) that feels like a light lotion. Sits well under makeup and leaves no white cast.', ko: '가벼운 로션처럼 발리는 플루이드 선크림(SPF50+ PA++++). 메이크업 아래에서도 밀림 없고 백탁이 없습니다.' },
      texture: { en: 'Fluid lotion', ko: '플루이드 로션' },
      skin: ['All skin types'],
      benefits: [
        { en: 'Daily UV protection', ko: '매일 쓰는 자외선 차단' },
        { en: 'No white cast on any skin tone', ko: '모든 피부톤에 백탁 없이' },
        { en: 'Comfortable under makeup', ko: '메이크업 전에도 편안하게' }
      ],
      ingredients: [
        { name: 'Rice Extract', en: 'Moisture', ko: '보습' },
        { name: 'Centella Asiatica', en: 'Comfort', ko: '편안함' },
        { name: 'Vitamin E', en: 'Care', ko: '케어' }
      ],
      howto: [
        { en: 'Apply generously as the last skincare step.', ko: '스킨케어 마지막 단계에 충분히 바릅니다.' },
        { en: 'Reapply every 2–3 hours outdoors.', ko: '야외에서는 2~3시간마다 덧발라 주세요.' }
      ],
      stores: ['us', 'jp', 'sea', 'eu'],
      reviews: [
        { name: 'Aisha K.', country: 'AE', rating: 5, text: 'Truly no white cast on my skin tone. Rare!', date: '2026-11-27' },
        { name: 'Tom R.', country: 'US', rating: 4, text: 'Light and fast. I wear it every day now.', date: '2026-11-16' }
      ]
    },
    {
      id: 'p09', type: 'jar', category: 'Lip', color: '#f4e6d7', color2: '#d39a62', size: '15 g', price: 14, badge: '', published: true, rating: 4.5,
      name: { en: 'Honey Lip Sleeping Balm', ko: '허니 립 슬리핑 밤' },
      tagline: { en: 'Overnight balm for soft lips by morning', ko: '자는 동안 촉촉해지는 립 밤' },
      desc: { en: 'A thick lip balm with honey extract and shea butter. Apply before bed and wake up to soft lips.', ko: '꿀 추출물과 시어버터를 담은 꾸덕한 립 밤. 자기 전에 바르면 아침에 부드러운 입술로.' },
      texture: { en: 'Thick balm', ko: '꾸덕한 밤' },
      skin: ['All'],
      benefits: [
        { en: 'Softens dry, flaky lips', ko: '건조하고 각질진 입술을 부드럽게' },
        { en: 'Comes with a spatula', ko: '전용 스패출러 포함' }
      ],
      ingredients: [
        { name: 'Honey Extract', en: 'Nourishing', ko: '영양' },
        { name: 'Shea Butter', en: 'Softness', ko: '유연함' }
      ],
      howto: [
        { en: 'Apply a generous layer before sleep.', ko: '자기 전 넉넉하게 발라 주세요.' },
        { en: 'Wipe off gently in the morning.', ko: '아침에 가볍게 닦아냅니다.' }
      ],
      stores: ['us', 'jp', 'sea'],
      reviews: [
        { name: 'Mia J.', country: 'US', rating: 5, text: 'Cute jar, works overnight.', date: '2026-11-09' }
      ]
    },
    {
      id: 'p10', type: 'jar', category: 'Mask', color: '#e3e6ee', color2: '#8a94b0', size: '80 ml', price: 30, badge: 'NEW', published: false, rating: 0,
      name: { en: 'Night Repair Sleeping Mask', ko: '나이트 리페어 슬리핑 마스크' },
      tagline: { en: 'Leave-on gel mask for overnight moisture', ko: '자는 동안 수분을 채우는 슬리핑 마스크' },
      desc: { en: 'A cooling gel mask with blue tansy and panthenol. Apply as the last step at night — no rinse needed. (Launching soon)', ko: '블루탄지와 판테놀을 담은 쿨링 젤 마스크. 밤 마지막 단계에 바르고 그대로 주무세요. (출시 예정)' },
      texture: { en: 'Cooling gel', ko: '쿨링 젤' },
      skin: ['Dry', 'Normal'],
      benefits: [
        { en: 'Overnight moisture', ko: '밤사이 수분 충전' },
        { en: 'Cooling feel', ko: '쿨링감' }
      ],
      ingredients: [
        { name: 'Blue Tansy Oil', en: 'Calm look', ko: '진정' },
        { name: 'Panthenol', en: 'Comfort', ko: '편안함' }
      ],
      howto: [
        { en: 'Apply a thin layer as the last step at night.', ko: '밤 마지막 단계에 얇게 펴 바릅니다.' }
      ],
      stores: [],
      reviews: []
    }
  ],

  requests: [
    { id: 'r1', date: '2026-12-01', title: '라이스 블룸 토너 — 일본 판매처 추가', target: 'p01', body: '일본 판매처에 입점됐습니다. 상세 페이지 "Where to buy"에 일본을 추가해 주세요.', status: 'done' },
    { id: 'r2', date: '2026-12-01', title: '메인 상단 공지 문구 교체', target: 'home', body: '"일본 입점" 소식으로 공지 바 문구를 바꿔 주세요.', status: 'done' },
    { id: 'r3', date: '2026-12-02', title: '선 베일 — 판매처 리뷰 2건 추가', target: 'p08', body: '미국 판매처에 올라온 고객 리뷰 중 2건을 골라 전달드립니다(첨부 문서). 상세 페이지 리뷰 영역에 넣어 주세요.', status: 'doing' },
    { id: 'r4', date: '2026-12-02', title: '브랜드 스토리 영문 감수본 반영', target: 'about', body: '영문 원어민 감수를 받은 브랜드 스토리로 교체 부탁드립니다.', status: 'doing' },
    { id: 'r5', date: '2026-12-02', title: '슬리핑 마스크 출시 준비', target: 'p10', body: '12월 중순 출시 예정. 우선 비공개로 상세 페이지를 만들어 두고, 출시일에 공개 전환해 주세요.', status: 'todo' },
    { id: 'r6', date: '2026-12-03', title: '시카 세럼 가격 표기 수정', target: 'p02', body: '판매처 기준 가격이 $32로 확정됐습니다.', status: 'todo' },
    { id: 'r7', date: '2026-12-03', title: '결제 버튼 숨김', target: 'all', body: '애플 기기에서 결제가 안 되니 "Buy now" 버튼은 일단 숨기고 판매처 링크로 대체해 주세요.', status: 'done' },
    { id: 'r8', date: '2026-12-03', title: '아이크림 성분 설명 보완', target: 'p07', body: '카페인 설명 문구를 조금 더 쉽게 바꿔 주세요.', status: 'todo' }
  ],

  inquiries: [
    { id: 'q1', date: '2026-12-02', name: 'Emma L.', country: 'United States', type: 'Product', product: 'p01', message: 'Is the Rice Bloom Toner safe to use with retinol at night?', status: 'new' },
    { id: 'q2', date: '2026-12-02', name: 'Kenji T.', country: 'Japan', type: 'Wholesale', product: '', message: 'We run a small select shop in Osaka and would like to know about wholesale terms.', status: 'new' },
    { id: 'q3', date: '2026-12-01', name: 'Siti N.', country: 'Malaysia', type: 'Product', product: 'p06', message: 'Does the mugwort essence contain added fragrance?', status: 'replied' },
    { id: 'q4', date: '2026-12-01', name: 'Lucas M.', country: 'Brazil', type: 'Shipping', product: '', message: 'Which partner store ships to Brazil?', status: 'new' },
    { id: 'q5', date: '2026-11-30', name: 'Hannah W.', country: 'United Kingdom', type: 'Press', product: '', message: 'Writing a winter skincare feature — could we get product images?', status: 'replied' },
    { id: 'q6', date: '2026-11-29', name: 'Ploy S.', country: 'Thailand', type: 'Product', product: 'p03', message: 'Is the ceramide cream suitable for teenagers?', status: 'replied' },
    { id: 'q7', date: '2026-11-28', name: 'Anna S.', country: 'Germany', type: 'Shipping', product: 'p02', message: 'When will the Cica serum be available in the EU store?', status: 'replied' },
    { id: 'q8', date: '2026-11-27', name: 'Grace C.', country: 'Singapore', type: 'Product', product: 'p07', message: 'Can I use the eye cream under concealer?', status: 'new' }
  ],

  /* 소스 검토 체크리스트 — 체크하면 "기존 사이트 수정" 쪽 점수가 오르거나(+) 내려간다(-) */
  review: [
    { id: 'c1', group: '실행', text: '받은 소스가 내 컴퓨터에서 그대로 실행된다', w: 3 },
    { id: 'c2', group: '실행', text: '호스팅·도메인 관리 권한을 넘겨받을 수 있다', w: 2 },
    { id: 'c3', group: '구조', text: '화면이 페이지·부품(컴포넌트) 단위로 나뉘어 있다', w: 2 },
    { id: 'c4', group: '구조', text: '디자인 색·글꼴이 한 곳에서 관리된다', w: 1 },
    { id: 'c5', group: '구조', text: '상품 문구·이미지가 코드 곳곳에 직접 박혀 있다', w: -2 },
    { id: 'c6', group: '구조', text: '사용하는 라이브러리 버전이 너무 오래돼 업데이트가 필요하다', w: -3 },
    { id: 'c7', group: '결제', text: '결제(Eximbay) 코드가 화면 코드와 깊게 얽혀 있다', w: -2 },
    { id: 'c8', group: '운영', text: '앞으로 대표님이 직접 문구를 바꾸고 싶다(개발자 없이)', w: -2 },
    { id: 'c9', group: '운영', text: '다국어(영문 외) 페이지가 곧 필요하다', w: 1 },
    { id: 'c10', group: '운영', text: '현재 디자인에서 살리고 싶은 부분이 많다', w: 2 }
  ],
  reviewChecked: ['c1', 'c2', 'c3', 'c5', 'c10'],

  /* 50만 원 범위 — 영업일이 아니라 실제 손이 가는 작업 공수(시간) 기준 */
  budget: { won: 500000, rate: 20000 },
  scope: [
    { id: 's1', text: '기존 소스 검토 + 방식 제안서(1장)', hours: 3, on: true, must: true },
    { id: 's2', text: '공통 디자인 정리(색·글꼴·여백·버튼 규칙)', hours: 3, on: true, must: true },
    { id: 's3', text: '메인 페이지 리뉴얼(히어로·대표상품·브랜드 소개)', hours: 5, on: true, must: true },
    { id: 's4', text: '상품 상세 페이지 틀 개선(1종 → 전 상품 적용)', hours: 5, on: true, must: true },
    { id: 's5', text: '결제 버튼 → 판매처(Where to buy) 버튼 교체', hours: 1, on: true, must: false },
    { id: 's6', text: '상품 문구를 별도 파일로 분리(이후 수정 쉬움)', hours: 3, on: false, must: false },
    { id: 's7', text: '전달받은 문구·이미지로 콘텐츠 업데이트(1회)', hours: 2, on: true, must: true },
    { id: 's8', text: '모바일 화면 점검·수정', hours: 2, on: true, must: false },
    { id: 's9', text: '일본어 페이지 추가', hours: 8, on: false, must: false },
    { id: 's10', text: '관리자 화면(코드 없이 문구 수정) 구축', hours: 16, on: false, must: false }
  ],

  /* 판매처 링크 점검 결과(가상) — 담당자 대시보드에 표시 */
  linkCheck: { date: '2026-12-03', results: { us: 'ok', jp: 'ok', sea: 'slow', eu: 'ok' } }
};
