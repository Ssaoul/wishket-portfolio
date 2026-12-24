/* 링크서랍 — 제안용 시안 가상 시드 데이터. 실존 서비스·인물과 무관합니다. */
window.SOURCES = {
  video:  { app: '무비로그',   kind: '영상 앱',     scheme: 'movielog://watch/',   color: '#cf5f4c' },
  sns:    { app: '피드온',     kind: 'SNS 앱',      scheme: 'feedon://post/',      color: '#b9578a' },
  shop:   { app: '마켓노트',   kind: '쇼핑 앱',     scheme: 'marketnote://item/',  color: '#c98d22' },
  news:   { app: '뉴스한잔',   kind: '뉴스 앱',     scheme: 'newscup://article/',  color: '#46679c' },
  map:    { app: '로드맵',     kind: '지도 앱',     scheme: 'roadmap://place/',    color: '#36906a' },
  recipe: { app: '쿡노트',     kind: '레시피 앱',   scheme: 'cooknote://recipe/',  color: '#d4733a' },
  music:  { app: '멜로디노트', kind: '음악 앱',     scheme: 'melodynote://list/',  color: '#7357b8' },
  blog:   { app: '글담',       kind: '블로그 앱',   scheme: 'geuldam://read/',     color: '#3a8695' },
  web:    { app: '웹 브라우저', kind: '웹페이지',   scheme: 'https://',            color: '#64707d' }
};

window.LANGS = [
  { code: 'ko', label: '한국어',      country: 'KR', cname: '대한민국', monthly: '₩3,900',     yearly: '₩29,000' },
  { code: 'en', label: 'English',     country: 'US', cname: '미국',     monthly: '$2.99',      yearly: '$22.99' },
  { code: 'ja', label: '日本語',      country: 'JP', cname: '일본',     monthly: '¥450',       yearly: '¥3,400' },
  { code: 'zh-TW', label: '繁體中文', country: 'TW', cname: '대만',     monthly: 'NT$90',      yearly: 'NT$690' },
  { code: 'de', label: 'Deutsch',     country: 'DE', cname: '독일',     monthly: '2,99 €',     yearly: '22,99 €' },
  { code: 'fr', label: 'Français',    country: 'FR', cname: '프랑스',   monthly: '2,99 €',     yearly: '22,99 €' },
  { code: 'es', label: 'Español',     country: 'ES', cname: '스페인',   monthly: '2,99 €',     yearly: '22,99 €' },
  { code: 'pt', label: 'Português',   country: 'BR', cname: '브라질',   monthly: 'R$ 14,90',   yearly: 'R$ 109,90' },
  { code: 'vi', label: 'Tiếng Việt',  country: 'VN', cname: '베트남',   monthly: '69.000 ₫',   yearly: '519.000 ₫' },
  { code: 'th', label: 'ไทย',         country: 'TH', cname: '태국',     monthly: '฿99',        yearly: '฿749' }
];

window.I18N = {
  ko: { links: '링크', cols: '컬렉션', add: '저장', premium: '구독', settings: '설정', search: '제목·메모·태그 검색', open: '원본 앱에서 열기', myLinks: '내 링크' },
  en: { links: 'Links', cols: 'Collections', add: 'Save', premium: 'Premium', settings: 'Settings', search: 'Search title, note, tag', open: 'Open in original app', myLinks: 'My links' },
  ja: { links: 'リンク', cols: 'コレクション', add: '保存', premium: 'プレミアム', settings: '設定', search: 'タイトル・メモ・タグを検索', open: '元のアプリで開く', myLinks: 'マイリンク' },
  'zh-TW': { links: '連結', cols: '收藏集', add: '儲存', premium: '訂閱', settings: '設定', search: '搜尋標題、備註、標籤', open: '在原應用程式中開啟', myLinks: '我的連結' },
  de: { links: 'Links', cols: 'Sammlungen', add: 'Speichern', premium: 'Premium', settings: 'Einstellungen', search: 'Titel, Notiz, Tag suchen', open: 'In Original-App öffnen', myLinks: 'Meine Links' },
  fr: { links: 'Liens', cols: 'Collections', add: 'Enregistrer', premium: 'Premium', settings: 'Réglages', search: 'Rechercher titre, note, tag', open: "Ouvrir dans l'app d'origine", myLinks: 'Mes liens' },
  es: { links: 'Enlaces', cols: 'Colecciones', add: 'Guardar', premium: 'Premium', settings: 'Ajustes', search: 'Buscar título, nota, etiqueta', open: 'Abrir en la app original', myLinks: 'Mis enlaces' },
  pt: { links: 'Links', cols: 'Coleções', add: 'Salvar', premium: 'Premium', settings: 'Ajustes', search: 'Buscar título, nota, tag', open: 'Abrir no app original', myLinks: 'Meus links' },
  vi: { links: 'Liên kết', cols: 'Bộ sưu tập', add: 'Lưu', premium: 'Cao cấp', settings: 'Cài đặt', search: 'Tìm tiêu đề, ghi chú, thẻ', open: 'Mở trong ứng dụng gốc', myLinks: 'Liên kết của tôi' },
  th: { links: 'ลิงก์', cols: 'คอลเลกชัน', add: 'บันทึก', premium: 'พรีเมียม', settings: 'ตั้งค่า', search: 'ค้นหาชื่อ โน้ต แท็ก', open: 'เปิดในแอปต้นทาง', myLinks: 'ลิงก์ของฉัน' }
};

/* 공유 시뮬레이션용 — 다른 앱에서 보고 있던 콘텐츠 */
window.SHARE_SAMPLES = [
  { source: 'video',  code: 'Q8DM2', title: '초보 텃밭 상자 만들기 — 베란다 편', meta: '조회 3.2만 · 12분' },
  { source: 'sns',    code: 'B71KX', title: '거실 조명 하나로 분위기 바꾸기', meta: '좋아요 1,204' },
  { source: 'shop',   code: 'M55TA', title: '접이식 캠핑 의자 (경량형) 연말 특가', meta: '리뷰 382' },
  { source: 'recipe', code: 'R19PL', title: '15분 완성 들기름 막국수', meta: '저장 5,410' },
  { source: 'map',    code: 'P42GH', title: '강릉 안목해변 근처 산책 코스', meta: '도보 40분' }
];

window.SEED = {
  v: 4,
  ui: { device: 'phone', filter: 'all', sort: 'recent', q: '' },
  settings: {
    lang: 'ko',
    installed: { video: true, sns: true, shop: true, news: true, map: true, recipe: true, music: false, blog: true, web: true }
  },
  collections: [
    { id: 'c1', name: '여행 계획',   color: '#36906a' },
    { id: 'c2', name: '주말 요리',   color: '#d4733a' },
    { id: 'c3', name: '살까 말까',   color: '#c98d22' },
    { id: 'c4', name: '나중에 읽기', color: '#46679c' },
    { id: 'c5', name: '집 꾸미기',   color: '#b9578a' },
    { id: 'c6', name: '업무 참고',   color: '#3a8695' }
  ],
  links: [
    { id: 'l1',  title: '겨울 캠핑 장비 10분 정리 — 난로·침낭 고르는 법', source: 'video',  code: 'K29WX', col: 'c1', tags: ['캠핑', '겨울'], memo: '침낭 온도 기준 부분 7분쯤', saved: '2026-12-23T21:14', opens: 2, last: '2026-12-24T08:02', fav: true,  unread: false },
    { id: 'l2',  title: '제주 동쪽 해안 드라이브 코스', source: 'map', code: 'J88EA', col: 'c1', tags: ['제주', '드라이브'], memo: '2월 가족여행 2일차 후보', saved: '2026-12-22T19:40', opens: 1, last: '2026-12-22T19:41', fav: false, unread: true },
    { id: 'l3',  title: '에어프라이어 감자 요리 3가지', source: 'recipe', code: 'C31FR', col: 'c2', tags: ['감자', '간단요리'], memo: '', saved: '2026-12-21T12:05', opens: 4, last: '2026-12-23T18:30', fav: true, unread: false },
    { id: 'l4',  title: '원룸 수납 아이디어 모음 (벽 선반 위주)', source: 'sns', code: 'H07QS', col: 'c5', tags: ['수납', '원룸'], memo: '선반 브래킷 사이즈 확인', saved: '2026-12-20T23:48', opens: 0, last: null, fav: false, unread: true },
    { id: 'l5',  title: '무선 이어폰 겨울 할인 모음', source: 'shop', code: 'E66BN', col: 'c3', tags: ['이어폰', '할인'], memo: '노이즈캔슬링 있는 모델만', saved: '2026-12-20T10:22', opens: 3, last: '2026-12-21T09:15', fav: false, unread: false },
    { id: 'l6',  title: '금리 동결 이후 대출 갈아타기 체크리스트', source: 'news', code: 'N20DL', col: 'c4', tags: ['경제'], memo: '', saved: '2026-12-19T08:10', opens: 0, last: null, fav: false, unread: true },
    { id: 'l7',  title: '퇴근길 잔잔한 재즈 플레이리스트', source: 'music', code: 'S45JZ', col: null, tags: ['재즈', '플레이리스트'], memo: '', saved: '2026-12-18T19:02', opens: 6, last: '2026-12-23T19:10', fav: true, unread: false },
    { id: 'l8',  title: '성수동 주말 브런치 카페 7곳', source: 'blog', code: 'B12SS', col: 'c1', tags: ['카페', '서울'], memo: '예약 필요한 곳 체크', saved: '2026-12-17T14:36', opens: 1, last: '2026-12-17T14:40', fav: false, unread: false },
    { id: 'l9',  title: '오사카 3박 4일 일정표 (교통패스 포함)', source: 'blog', code: 'O34KS', col: 'c1', tags: ['오사카', '일정'], memo: '둘째 날 일정 참고', saved: '2026-12-15T22:11', opens: 2, last: '2026-12-19T07:55', fav: true, unread: false },
    { id: 'l10', title: '아이와 겨울방학 종이컵 만들기 놀이', source: 'sns', code: 'K10DS', col: null, tags: ['방학', '아이'], memo: '', saved: '2026-12-14T16:20', opens: 0, last: null, fav: false, unread: true },
    { id: 'l11', title: '러닝화 브랜드별 사이즈 비교표', source: 'shop', code: 'R77SZ', col: 'c3', tags: ['러닝', '신발'], memo: '평소 260, 발볼 넓은 편', saved: '2026-12-12T11:47', opens: 2, last: '2026-12-13T21:03', fav: false, unread: false },
    { id: 'l12', title: '스프레드시트 단축키 30개 정리', source: 'blog', code: 'X30SC', col: 'c6', tags: ['업무', '단축키'], memo: '피벗 부분만 다시 보기', saved: '2026-12-10T09:30', opens: 5, last: '2026-12-22T10:12', fav: false, unread: false },
    { id: 'l13', title: '다큐 추천: 남극 기지의 1년', source: 'video', code: 'A01AN', col: 'c4', tags: ['다큐'], memo: '', saved: '2026-12-08T22:58', opens: 0, last: null, fav: false, unread: true },
    { id: 'l14', title: '회의록 템플릿 — 결정사항 먼저 쓰기', source: 'blog', code: 'M14NT', col: 'c6', tags: ['업무', '템플릿'], memo: '팀 공유 전에 수정', saved: '2026-12-05T13:15', opens: 1, last: '2026-12-05T13:20', fav: false, unread: false }
  ],
  sub: { status: 'free', plan: null, store: null, since: null, expires: null, everPaid: false },
  devices: [ { id: 'd0', name: '이 기기', type: '스마트폰', os: 'iOS', linked: '2026-12-01', self: true } ],
  adminSubs: [
    { id: 's1',  user: 'user-3F8K', country: 'KR', store: 'ios',     plan: 'yearly',  status: 'active',   started: '2026-11-02', receipt: 'ok',      devices: 2 },
    { id: 's2',  user: 'user-9A1C', country: 'US', store: 'android', plan: 'monthly', status: 'active',   started: '2026-11-18', receipt: 'ok',      devices: 1 },
    { id: 's3',  user: 'user-27QD', country: 'JP', store: 'ios',     plan: 'monthly', status: 'trial',    started: '2026-12-20', receipt: 'pending', devices: 1 },
    { id: 's4',  user: 'user-K7W2', country: 'DE', store: 'android', plan: 'yearly',  status: 'active',   started: '2026-10-29', receipt: 'ok',      devices: 3 },
    { id: 's5',  user: 'user-5MZP', country: 'BR', store: 'android', plan: 'monthly', status: 'grace',    started: '2026-10-05', receipt: 'failed',  devices: 1 },
    { id: 's6',  user: 'user-H3T9', country: 'KR', store: 'android', plan: 'monthly', status: 'active',   started: '2026-12-01', receipt: 'ok',      devices: 2 },
    { id: 's7',  user: 'user-0LXE', country: 'FR', store: 'ios',     plan: 'yearly',  status: 'canceled', started: '2026-09-14', receipt: 'ok',      devices: 1 },
    { id: 's8',  user: 'user-V8N4', country: 'TW', store: 'ios',     plan: 'monthly', status: 'active',   started: '2026-11-27', receipt: 'ok',      devices: 1 },
    { id: 's9',  user: 'user-6RB1', country: 'VN', store: 'android', plan: 'monthly', status: 'trial',    started: '2026-12-22', receipt: 'pending', devices: 1 },
    { id: 's10', user: 'user-PE52', country: 'ES', store: 'ios',     plan: 'monthly', status: 'refunded', started: '2026-11-09', receipt: 'ok',      devices: 0 },
    { id: 's11', user: 'user-T4JA', country: 'TH', store: 'android', plan: 'yearly',  status: 'active',   started: '2026-12-11', receipt: 'ok',      devices: 2 },
    { id: 's12', user: 'user-2CYU', country: 'US', store: 'ios',     plan: 'yearly',  status: 'active',   started: '2026-12-03', receipt: 'failed',  devices: 1 }
  ],
  qa: {
    devices: [
      { id: 'iphone', name: 'iOS 스마트폰' },
      { id: 'aphone', name: 'Android 스마트폰' },
      { id: 'tablet', name: '태블릿' },
      { id: 'fold',   name: '폴더블' }
    ],
    items: [
      { id: 'q1',  group: '저장', name: '다른 앱 공유 메뉴에서 바로 저장' },
      { id: 'q2',  group: '저장', name: '링크 붙여넣기로 저장 · 원본 앱 자동 인식' },
      { id: 'q3',  group: '저장', name: '이미 저장한 링크 중복 안내' },
      { id: 'q4',  group: '분류', name: '컬렉션 만들기·이름 바꾸기·삭제' },
      { id: 'q5',  group: '분류', name: '태그·검색·즐겨찾기 필터' },
      { id: 'q6',  group: '열기', name: '한 번 눌러 원본 앱의 해당 화면으로 열기' },
      { id: 'q7',  group: '열기', name: '원본 앱 미설치 시 브라우저로 대체 열기' },
      { id: 'q8',  group: '결제', name: '구독 결제 → 영수증 확인 → 즉시 활성화' },
      { id: 'q9',  group: '결제', name: '구매 복원 · 해지 후 만료일까지 유지' },
      { id: 'q10', group: '연동', name: '기기 연동 코드로 추가·해제' },
      { id: 'q11', group: '환경', name: '인터넷 없이 저장·열람 (기기 안 저장)' },
      { id: 'q12', group: '환경', name: '10개 언어 표시 · 긴 문구 줄바꿈' },
      { id: 'q13', group: '환경', name: '화면 회전 · 폴더블 펼침 시 레이아웃 유지' }
    ],
    matrix: {
      q1: { iphone: 'pass', aphone: 'pass', tablet: 'pass', fold: '' },
      q2: { iphone: 'pass', aphone: 'pass', tablet: '', fold: '' },
      q3: { iphone: 'pass', aphone: '', tablet: '', fold: '' },
      q4: { iphone: 'pass', aphone: 'pass', tablet: 'pass', fold: 'pass' },
      q5: { iphone: 'pass', aphone: 'fail', tablet: '', fold: '' },
      q6: { iphone: 'pass', aphone: 'pass', tablet: '', fold: '' },
      q7: { iphone: 'fail', aphone: 'pass', tablet: '', fold: '' },
      q8: { iphone: '', aphone: '', tablet: '', fold: '' },
      q9: { iphone: '', aphone: '', tablet: '', fold: '' },
      q10: { iphone: '', aphone: '', tablet: '', fold: '' },
      q11: { iphone: 'pass', aphone: 'pass', tablet: '', fold: '' },
      q12: { iphone: 'pass', aphone: '', tablet: '', fold: '' },
      q13: { iphone: '', aphone: '', tablet: 'fail', fold: '' }
    },
    release: {
      ios: [
        { id: 'r1', name: '개발자 계정·앱 등록', done: true },
        { id: 'r2', name: '구독 상품 2종 등록 (월간·연간)', done: true },
        { id: 'r3', name: '10개 언어 스토어 소개문·스크린샷', done: false },
        { id: 'r4', name: '개인정보 처리 항목 신고', done: false },
        { id: 'r5', name: '테스트 배포 (내부 검수)', done: false },
        { id: 'r6', name: '심사 제출', done: false },
        { id: 'r7', name: '심사 통과 · 정식 출시', done: false }
      ],
      android: [
        { id: 'a1', name: '개발자 계정·앱 등록', done: true },
        { id: 'a2', name: '구독 상품 2종 등록 (월간·연간)', done: false },
        { id: 'a3', name: '10개 언어 스토어 소개문·스크린샷', done: false },
        { id: 'a4', name: '데이터 보안 항목 작성', done: false },
        { id: 'a5', name: '비공개 테스트 트랙 배포', done: false },
        { id: 'a6', name: '프로덕션 검토 제출', done: false },
        { id: 'a7', name: '검토 통과 · 정식 출시', done: false }
      ]
    }
  }
};

/* 원본 콘텐츠 미리보기 장면 (링크 ID·공유 샘플 코드 → 장면) */
(function () {
  const byLink = { l1: 'camp', l2: 'coast', l3: 'potato', l4: 'shelf', l5: 'buds', l7: 'jazz', l8: 'brunch', l9: 'osaka', l13: 'ice' };
  const byShare = { Q8DM2: 'planter', B71KX: 'lamp', M55TA: 'chair', R19PL: 'noodle', P42GH: 'beach' };
  window.SEED.links.forEach((l) => { if (byLink[l.id]) l.scene = byLink[l.id]; });
  window.SHARE_SAMPLES.forEach((s) => { if (byShare[s.code]) s.scene = byShare[s.code]; });
})();
