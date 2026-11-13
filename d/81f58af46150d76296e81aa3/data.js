/* 제안용 시안 — 모든 데이터는 가상입니다. 실존 브랜드·인물·연락처 없음. */

// 상품 실사 사진: img/<상품ID>.jpg (폭 800~900px, 150~250KB) 를 넣고 여기에 등록하면
// 쇼핑몰·운영자 화면 전체가 SVG 시안 대신 사진을 쓴다. 키: 상품 ID 또는 'hero'.
// 상품 상세 추가 컷은 '<상품ID>_detail'(디테일), '<상품ID>_scale'(손·찻잔 등 크기 비교) 키로 넣는다.
// 예) window.PHOTOS = { hero: 'img/hero.jpg', P101: 'img/P101.jpg', P105_detail: 'img/P105_detail.jpg', ... };
window.PHOTOS = {};
window.SEED = {
  brand: { name: 'HANUL ATELIER', tagline: { en: 'Handmade Korean ceramics & tea ware, shipped worldwide', ja: '韓国の手づくり陶磁器と茶器を世界へ' } },

  categories: [
    { id: 'table', en: 'Tableware', ja: '食器', ko: '식기' },
    { id: 'tea', en: 'Tea Ware', ja: '茶器', ko: '다기' },
    { id: 'decor', en: 'Objects', ja: 'オブジェ', ko: '오브제' },
    { id: 'gift', en: 'Gift Sets', ja: 'ギフト', ko: '선물세트' }
  ],

  // shape: bowl | deepbowl | cup | mug | jar | vase | bottle | plate | teapot | tin | pouch | set | teaset
  // glaze: [밝은색, 어두운색]   dims: [폭/지름 cm, 높이 cm] — 상품 상세 '크기 안내' 컷에 쓰인다
  products: [
    { id: 'P101', cat: 'table', shape: 'bowl',   dims: [13, 7], glaze: ['#c9d8cf', '#7f9e8f'], price: 38000, stock: 24, weight: 450, overseas: true,
      name: { en: 'Celadon Rice Bowl', ja: '青磁 ご飯茶碗', ko: '청자 밥공기' },
      desc: { en: 'Wheel-thrown stoneware bowl in a soft celadon glaze. Each piece varies slightly in tone.', ja: 'ろくろ成形の炻器に柔らかな青磁釉。一点ごとに色合いが少しずつ異なります。' } },
    { id: 'P102', cat: 'table', shape: 'plate',  dims: [26, 3], glaze: ['#efe8dc', '#c8b9a2'], price: 46000, stock: 15, weight: 780, overseas: true,
      name: { en: 'Buncheong Dinner Plate', ja: '粉青 ディナープレート', ko: '분청 접시 (대)' },
      desc: { en: 'Brushed white slip over dark clay, finished with a satin glaze. 26 cm.', ja: '黒土に白化粧を刷毛で施したサテン釉仕上げ。26cm。' } },
    { id: 'P103', cat: 'tea',   shape: 'cup',    dims: [8, 6.5], glaze: ['#f4f1ea', '#d9d2c3'], price: 24000, stock: 40, weight: 180, overseas: true,
      name: { en: 'White Porcelain Tea Cup', ja: '白磁 湯呑み', ko: '백자 찻잔' },
      desc: { en: 'Thin-walled white porcelain cup for green and oolong tea. 120 ml.', ja: '緑茶・烏龍茶に合う薄手の白磁。120ml。' } },
    { id: 'P104', cat: 'tea',   shape: 'teapot', dims: [16, 11], glaze: ['#9a7b63', '#5c4536'], price: 72000, stock: 8, weight: 620, overseas: true,
      name: { en: 'Onggi Clay Teapot', ja: 'オンギ土 急須', ko: '옹기토 다관' },
      desc: { en: 'Breathable onggi clay teapot with side handle and fine strainer. 350 ml.', ja: '通気性のあるオンギ土の横手急須。茶こし付き。350ml。' } },
    { id: 'P105', cat: 'decor', shape: 'jar',    dims: [21, 22], glaze: ['#f2efe7', '#cfc6b4'], price: 128000, stock: 5, weight: 1400, overseas: true,
      name: { en: 'Moon Jar (Small)', ja: '月壺 (小)', ko: '달항아리 (소)' },
      desc: { en: 'A small moon jar inspired by Joseon-era white ware. Approx. 22 cm tall.', ja: '朝鮮白磁に着想を得た小さな月壺。高さ約22cm。' } },
    { id: 'P106', cat: 'decor', shape: 'vase',   dims: [7, 18], glaze: ['#b8c9d6', '#5f7b91'], price: 64000, stock: 11, weight: 700, overseas: true,
      name: { en: 'Indigo Bud Vase', ja: '藍釉 一輪挿し', ko: '쪽빛 한송이 화병' },
      desc: { en: 'Slender bud vase with a deep indigo glaze pooling at the base.', ja: '深い藍色の釉が裾にたまるスリムな一輪挿し。' } },
    { id: 'P107', cat: 'tea',   shape: 'pouch',  dims: [12, 18], glaze: ['#d7c7a8', '#8d7a55'], price: 29000, stock: 32, weight: 200, overseas: true,
      name: { en: 'Roasted Barley Tea Tin', ja: '麦茶 缶入り', ko: '보리차 틴케이스' },
      desc: { en: 'Slow-roasted barley tea in a reusable tin. 20 pyramid bags.', ja: 'じっくり焙煎した麦茶。再利用できる缶入り、ティーバッグ20個。' } },
    { id: 'P108', cat: 'tea',   shape: 'tin',    dims: [7, 10], glaze: ['#c6d3b4', '#6f8358'], price: 34000, stock: 3, weight: 180, overseas: true,
      name: { en: 'Jeju Green Tea Leaves', ja: '済州 緑茶 茶葉', ko: '제주 녹차 잎차' },
      desc: { en: 'First-flush loose leaf green tea from a volcanic island farm. 50 g.', ja: '火山島の茶畑で摘んだ一番茶のリーフ。50g。' } },
    { id: 'P109', cat: 'table', shape: 'deepbowl', dims: [19, 9], glaze: ['#2f3a3f', '#141a1d'], price: 42000, stock: 18, weight: 520, overseas: true,
      name: { en: 'Black Glaze Noodle Bowl', ja: '黒釉 麺鉢', ko: '흑유 면기' },
      desc: { en: 'Deep bowl with a glossy black glaze, sized for noodles and soups.', ja: '艶のある黒釉の深鉢。麺やスープに。' } },
    { id: 'P110', cat: 'gift',  shape: 'set',    dims: [30, 12], glaze: ['#c9d8cf', '#7f9e8f'], price: 89000, stock: 9, weight: 900, overseas: true,
      name: { en: 'Celadon Tea Cup Pair', ja: '青磁 夫婦湯呑みセット', ko: '청자 찻잔 2인 세트' },
      desc: { en: 'Two celadon cups in a fabric-wrapped gift box (bojagi style).', ja: '青磁の湯呑み2客をポジャギ風の布包みギフトボックスで。' } },
    { id: 'P111', cat: 'gift',  shape: 'teaset', dims: [36, 14], glaze: ['#f4f1ea', '#d9d2c3'], price: 156000, stock: 4, weight: 1800, overseas: true,
      name: { en: 'Porcelain Tea Ceremony Set', ja: '白磁 茶道具セット', ko: '백자 다도 세트' },
      desc: { en: 'Teapot, cooling bowl and four cups in white porcelain.', ja: '白磁の急須・湯冷まし・湯呑み4客のセット。' } },
    { id: 'P112', cat: 'table', shape: 'plate',  dims: [15, 2], glaze: ['#d9c3b0', '#a5806a'], price: 22000, stock: 0, weight: 300, overseas: false,
      name: { en: 'Blush Side Plate', ja: '淡紅 取り皿', ko: '연분홍 앞접시' },
      desc: { en: 'Small side plate in a warm blush glaze. 15 cm.', ja: '温かみのある淡紅釉の取り皿。15cm。' } },
    { id: 'P113', cat: 'tea',   shape: 'mug',    dims: [9, 9.5], glaze: ['#e9e1d3', '#6b5a4a'], price: 32000, stock: 20, weight: 380, overseas: true,
      name: { en: 'Buncheong Tea Mug', ja: '粉青 マグカップ', ko: '분청 머그' },
      desc: { en: 'Everyday mug with a brushed slip band and a comfortable loop handle. 280 ml.', ja: '刷毛目の白化粧が入った普段使いのマグ。持ちやすい取っ手付き。280ml。' } },
    { id: 'P114', cat: 'decor', shape: 'bottle', dims: [11, 24], glaze: ['#f6f4ef', '#d4cfc4'], price: 78000, stock: 7, weight: 820, overseas: true,
      name: { en: 'White Porcelain Bottle Vase', ja: '白磁 徳利型花瓶', ko: '백자 병 화병' },
      desc: { en: 'Round-bodied bottle with a long neck, after classic Korean white ware. Approx. 24 cm tall.', ja: '丸い胴と長い首をもつ、韓国白磁の形に倣った花瓶。高さ約24cm。' } }
  ],

  settings: {
    // 1 단위 외화 = 몇 원
    rates: { USD: 1385, JPY: 9.2, EUR: 1490 },
    freeShipKRW: 250000,
    // 배송 권역: 기본요금 + 0.5kg당 추가 (원)
    zones: [
      { id: 'Z1', name: '아시아 1권역', countries: ['JP', 'TW', 'HK', 'SG'], base: 14000, per500: 3500, days: '3–5' },
      { id: 'Z2', name: '북미·오세아니아', countries: ['US', 'CA', 'AU'], base: 24000, per500: 6000, days: '5–9' },
      { id: 'Z3', name: '유럽', countries: ['DE', 'FR', 'GB'], base: 27000, per500: 6500, days: '6–10' },
      { id: 'ZK', name: '국내', countries: ['KR'], base: 3500, per500: 0, days: '1–2' }
    ],
    pg: [
      { id: 'intl_card', side: 'intl', on: true,  ko: '해외 카드 결제 (글로벌 PG)', en: 'Credit / Debit card', ja: 'クレジットカード' },
      { id: 'intl_wallet', side: 'intl', on: true, ko: '해외 간편결제 (월렛형)', en: 'Digital wallet', ja: 'デジタルウォレット' },
      { id: 'kr_card', side: 'kr', on: true,  ko: '국내 카드 결제 (국내 PG)', en: 'Korean credit / debit card', ja: '韓国発行カード' },
      { id: 'kr_easy', side: 'kr', on: true,  ko: '국내 간편결제 (모바일 간편결제 앱)', en: 'Korean easy pay (mobile wallet app)', ja: '韓国の簡単決済アプリ' },
      { id: 'kr_bank', side: 'kr', on: true,  ko: '실시간 계좌이체 (국내 PG)', en: 'Real-time bank transfer (Korean account)', ja: '韓国の口座振替' }
    ]
  },

  countries: [
    { code: 'US', en: 'United States', ja: 'アメリカ', ko: '미국' },
    { code: 'JP', en: 'Japan', ja: '日本', ko: '일본' },
    { code: 'CA', en: 'Canada', ja: 'カナダ', ko: '캐나다' },
    { code: 'AU', en: 'Australia', ja: 'オーストラリア', ko: '호주' },
    { code: 'GB', en: 'United Kingdom', ja: 'イギリス', ko: '영국' },
    { code: 'DE', en: 'Germany', ja: 'ドイツ', ko: '독일' },
    { code: 'FR', en: 'France', ja: 'フランス', ko: '프랑스' },
    { code: 'SG', en: 'Singapore', ja: 'シンガポール', ko: '싱가포르' },
    { code: 'HK', en: 'Hong Kong', ja: '香港', ko: '홍콩' },
    { code: 'TW', en: 'Taiwan', ja: '台湾', ko: '대만' },
    { code: 'KR', en: 'South Korea', ja: '韓国', ko: '대한민국' }
  ],

  // status: paid | preparing | shipped | delivered | cancelled
  orders: [
    { id: 'HA-24031', date: '2026-11-12 21:14', name: 'Emily Carter', country: 'US', cur: 'USD', pg: 'intl_card', items: [['P105', 1], ['P103', 2]], ship: 36000, status: 'paid', tracking: '' },
    { id: 'HA-24030', date: '2026-11-12 18:02', name: 'Haruka Mori', country: 'JP', cur: 'JPY', pg: 'intl_wallet', items: [['P110', 1]], ship: 17500, status: 'paid', tracking: '' },
    { id: 'HA-24029', date: '2026-11-12 09:47', name: 'Lucas Schneider', country: 'DE', cur: 'EUR', pg: 'intl_card', items: [['P104', 1], ['P108', 2]], ship: 40000, status: 'preparing', tracking: '' },
    { id: 'HA-24028', date: '2026-11-11 23:30', name: 'Olivia Brown', country: 'AU', cur: 'USD', pg: 'intl_card', items: [['P101', 4]], ship: 42000, status: 'preparing', tracking: '' },
    { id: 'HA-24027', date: '2026-11-11 15:12', name: 'Wei Lin Tan', country: 'SG', cur: 'USD', pg: 'intl_wallet', items: [['P107', 3], ['P103', 2]], ship: 17500, status: 'shipped', tracking: 'EX281940355KR' },
    { id: 'HA-24026', date: '2026-11-10 20:41', name: 'Sophie Martin', country: 'FR', cur: 'EUR', pg: 'intl_card', items: [['P106', 1]], ship: 33500, status: 'shipped', tracking: 'EX281940341KR' },
    { id: 'HA-24025', date: '2026-11-10 11:08', name: '김지수', country: 'KR', cur: 'KRW', pg: 'kr_card', items: [['P109', 2]], ship: 3500, status: 'delivered', tracking: '6020-1184-3321' },
    { id: 'HA-24024', date: '2026-11-09 22:19', name: 'Yuki Tanaka', country: 'JP', cur: 'JPY', pg: 'intl_card', items: [['P102', 2], ['P101', 2]], ship: 24500, status: 'delivered', tracking: 'EX281939987KR' },
    { id: 'HA-24023', date: '2026-11-09 08:55', name: 'James Wilson', country: 'GB', cur: 'EUR', pg: 'intl_card', items: [['P111', 1]], ship: 46500, status: 'delivered', tracking: 'EX281939902KR' },
    { id: 'HA-24022', date: '2026-11-08 17:26', name: 'Chloe Nguyen', country: 'CA', cur: 'USD', pg: 'intl_wallet', items: [['P108', 1], ['P107', 1]], ship: 24000, status: 'cancelled', tracking: '' },
    { id: 'HA-24021', date: '2026-11-08 10:03', name: 'Mei Chen', country: 'TW', cur: 'USD', pg: 'intl_card', items: [['P110', 1], ['P103', 1]], ship: 21000, status: 'delivered', tracking: 'EX281939644KR' },
    { id: 'HA-24020', date: '2026-11-07 19:40', name: 'Noah Davis', country: 'US', cur: 'USD', pg: 'intl_card', items: [['P109', 2], ['P101', 2]], ship: 48000, status: 'delivered', tracking: 'EX281939511KR' }
  ],

  // 기능 점검 체크리스트 (오픈 전 테스트)
  qa: [
    { id: 'q1', area: '결제', text: '해외 카드 테스트 결제 → 승인 → 주문 생성 확인 (USD)', done: true },
    { id: 'q2', area: '결제', text: '해외 간편결제 테스트 결제 → 승인 확인 (JPY)', done: true },
    { id: 'q3', area: '결제', text: '국내 결제(카드·간편결제·계좌이체) — 배송지가 한국일 때만 노출되는지', done: false },
    { id: 'q4', area: '결제', text: '결제 실패·취소 시 장바구니가 그대로 남는지', done: false },
    { id: 'q5', area: '통화', text: '통화 전환(USD·JPY·EUR·KRW) 시 모든 화면 가격이 함께 바뀌는지', done: true },
    { id: 'q6', area: '배송', text: '국가별 배송비가 권역·무게대로 계산되는지', done: false },
    { id: 'q7', area: '배송', text: '무료배송 기준 금액 이상이면 배송비 0 처리', done: false },
    { id: 'q8', area: '언어', text: '영문/일문 전환 시 상품명·버튼·안내문 번역 누락 없는지', done: false },
    { id: 'q9', area: '주문', text: '송장번호 입력 → 고객 주문조회에 발송 상태 반영', done: false },
    { id: 'q10', area: '재고', text: '품절 상품은 구매 버튼 비활성 + 해외판매 off 상품 미노출', done: true },
    { id: 'q11', area: '화면', text: '모바일(390px)에서 상품상세·결제 화면 깨짐 없음', done: false },
    { id: 'q12', area: '정책', text: '관부가세 안내·환불정책 페이지 링크가 결제 화면에 노출', done: false }
  ],

  // 자사몰 화면 구성(기획)
  pages: [
    { id: 'g1', name: '메인 (Home)', sections: '히어로 · 카테고리 · 추천 상품 · 브랜드 스토리', status: 'done' },
    { id: 'g2', name: '상품 목록 (Shop)', sections: '카테고리 탭 · 정렬 · 상품 카드(통화별 가격)', status: 'done' },
    { id: 'g3', name: '상품 상세', sections: '이미지 · 가격(현지 통화) · 배송 안내 · 장바구니', status: 'done' },
    { id: 'g4', name: '장바구니', sections: '수량 변경 · 무료배송 진행 바 · 합계', status: 'done' },
    { id: 'g5', name: '결제 (Checkout)', sections: '배송지 · 국가별 배송비 · 관부가세 안내 · PG 선택', status: 'done' },
    { id: 'g6', name: '주문 완료 / 주문 조회', sections: '주문번호 · 진행 단계 · 송장번호', status: 'done' },
    { id: 'g7', name: '배송·관세 안내 (Shipping & Duties)', sections: '권역별 요금표 · 소요일 · 관세 안내', status: 'plan' },
    { id: 'g8', name: '환불·교환 정책 (Returns)', sections: '해외 반품 절차 · 파손 접수', status: 'plan' },
    { id: 'g9', name: '브랜드 소개 (About)', sections: '공방 이야기 · 제작 과정', status: 'plan' }
  ]
};
