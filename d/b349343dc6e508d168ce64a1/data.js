/* 가상 시드 데이터 — 실존 인물·업체와 무관합니다. 날짜는 '지금' 기준 상대값으로 만듭니다.
   상담사 활동명은 시안용으로 지은 가상 이름입니다. 참고 앱(난다사주·사주바다·사주천국) 등 실제 서비스의
   상담사명과 겹치지 않도록 흔한 역술 활동명(○담·○월·○원 등)을 피했고, 출시 전 활동명 검수를 다시 거칩니다. */
(function () {
  const now = Date.now();
  const MIN = 60000, DAY = 86400000;
  const ago = (min) => new Date(now - min * MIN).toISOString();
  const day = (d, h, m) => { const x = new Date(now - d * DAY); x.setHours(h, m || 0, 0, 0); return x.toISOString(); };

  // 결제 수단 — 고객 충전 화면과 관리자 결제 내역이 이 목록 하나를 같이 씁니다.
  const PAY_METHODS = ['신용·체크카드', '간편결제', '계좌이체', '휴대폰 결제'];

  const counselors = [
    { id: 'c1', name: '은결', cats: ['사주', '궁합·연애'], tags: ['신년운세', '이직·진로', '차분한 상담'], years: 14, rate: 1300, status: 'online', rating: 4.8, reviews: 1284, consults: 5210, hue: 232,
      intro: '생년월일시로 큰 흐름을 먼저 짚고, 지금 고민에 맞춰 구체적으로 풀어 드립니다. 듣기 편한 속도로 천천히 말씀드려요.',
      hours: '매일 10:00 ~ 24:00', approved: true, visible: true, share: 0.5 },
    { id: 'c2', name: '로하', cats: ['신점'], tags: ['재회', '속마음', '직설 상담'], years: 21, rate: 1800, status: 'online', rating: 4.9, reviews: 2310, consults: 8840, hue: 350,
      intro: '돌려 말하지 않고 보이는 그대로 전해 드립니다. 마음이 복잡할 때 방향을 정리하는 데 도움을 드리고 싶습니다.',
      hours: '화~일 14:00 ~ 02:00', approved: true, visible: true, share: 0.5 },
    { id: 'c3', name: '봄새', cats: ['타로', '궁합·연애'], tags: ['연애운', '썸', '첫 상담 환영'], years: 6, rate: 900, status: 'busy', rating: 4.7, reviews: 612, consults: 1930, hue: 300,
      intro: '타로 카드로 지금 관계의 흐름을 함께 살펴봐요. 처음 상담받는 분도 편하게 이야기하실 수 있게 도와드릴게요.',
      hours: '매일 19:00 ~ 03:00', approved: true, visible: true, share: 0.5 },
    { id: 'c4', name: '예린', cats: ['사주', '재물·사업'], tags: ['사업운', '매매 시기', '꼼꼼한 풀이'], years: 18, rate: 1500, status: 'online', rating: 4.8, reviews: 978, consults: 4120, hue: 190,
      intro: '사업·재물 흐름을 대운과 세운으로 나누어 설명드립니다. 결정을 앞두고 계시다면 시기를 함께 따져 봐요.',
      hours: '평일 09:00 ~ 18:00', approved: true, visible: true, share: 0.5 },
    { id: 'c5', name: '도해', cats: ['신점'], tags: ['가족 고민', '건강한 마음가짐', '조상'], years: 27, rate: 2000, status: 'offline', rating: 4.9, reviews: 3105, consults: 11250, hue: 20,
      intro: '오랜 시간 많은 분의 이야기를 들어 왔습니다. 가족·집안 문제처럼 말 꺼내기 어려운 고민을 편하게 털어놓으세요.',
      hours: '월·수·금 13:00 ~ 21:00', approved: true, visible: true, share: 0.55 },
    { id: 'c6', name: '나린', cats: ['타로'], tags: ['오늘의 운세', '짧은 상담', '밝은 분위기'], years: 4, rate: 800, status: 'online', rating: 4.6, reviews: 341, consults: 1020, hue: 150,
      intro: '짧고 가볍게 오늘의 흐름을 봐 드려요. 5분 상담도 환영합니다.',
      hours: '매일 12:00 ~ 22:00', approved: true, visible: true, share: 0.5 },
    { id: 'c7', name: '이엘', cats: ['궁합·연애', '사주'], tags: ['결혼운', '궁합', '택일'], years: 11, rate: 1200, status: 'online', rating: 4.7, reviews: 805, consults: 3010, hue: 265,
      intro: '두 분의 사주를 나란히 놓고 잘 맞는 부분과 서로 배려할 부분을 알려 드립니다. 결혼 날짜 택일도 상담해요.',
      hours: '매일 11:00 ~ 23:00', approved: true, visible: true, share: 0.5 },
    { id: 'c8', name: '서율', cats: ['재물·사업', '사주'], tags: ['취업', '시험운', '직장 이동'], years: 9, rate: 1100, status: 'offline', rating: 4.6, reviews: 452, consults: 1650, hue: 210,
      intro: '취업·시험·이직처럼 시기가 중요한 고민을 주로 상담합니다. 준비하는 동안 참고할 흐름을 정리해 드려요.',
      hours: '평일 18:00 ~ 01:00', approved: true, visible: true, share: 0.5 },
    { id: 'c9', name: '새온', cats: ['신점', '타로'], tags: ['재회', '연락운', '새벽 상담'], years: 13, rate: 1600, status: 'busy', rating: 4.8, reviews: 1460, consults: 5980, hue: 330,
      intro: '새벽에도 마음이 잠들지 않는 분들을 위해 늦은 시간까지 상담합니다. 연락·재회 고민을 많이 봐 왔어요.',
      hours: '매일 22:00 ~ 05:00', approved: true, visible: true, share: 0.5 },
    { id: 'c10', name: '윤겸', cats: ['사주'], tags: ['작명', '개명', '아이 이름'], years: 16, rate: 1400, status: 'online', rating: 4.7, reviews: 690, consults: 2440, hue: 45,
      intro: '사주에 어울리는 이름 짓기와 개명 상담을 함께 합니다. 후보 이름을 가져오시면 하나씩 비교해 드려요.',
      hours: '평일 10:00 ~ 19:00', approved: true, visible: true, share: 0.5 },
    { id: 'c11', name: '다엘', cats: ['타로', '궁합·연애'], tags: ['연애운', '자기 이해'], years: 3, rate: 900, status: 'offline', rating: 0, reviews: 0, consults: 0, hue: 120,
      intro: '심리 타로를 바탕으로 지금의 나를 들여다보는 상담을 준비하고 있습니다.',
      hours: '주말 13:00 ~ 21:00', approved: false, visible: false, share: 0.5, appliedAt: ago(60 * 20), applyNote: '타로 상담 경력 3년 · 테스트 상담 녹취 2건 제출' },
    { id: 'c12', name: '한결', cats: ['사주', '재물·사업'], tags: ['사업운', '부동산 시기'], years: 8, rate: 1300, status: 'offline', rating: 0, reviews: 0, consults: 0, hue: 175,
      intro: '명리 공부 8년, 사업·재물 흐름 위주로 상담하려 합니다.',
      hours: '평일 09:00 ~ 17:00', approved: false, visible: false, share: 0.5, appliedAt: ago(60 * 46), applyNote: '명리 상담 경력 8년 · 테스트 상담 녹취 1건 제출' }
  ];

  const reviews = [
    { id: 'r1', cid: 'c1', user: '이*호', rating: 5, text: '말씀이 차분해서 듣기 편했어요. 이직 시기 고민이 정리됐습니다.', at: ago(60 * 3), reply: '편하게 들어 주셔서 감사해요. 준비 잘 하시길 바랍니다.' },
    { id: 'r2', cid: 'c1', user: '박*은', rating: 5, text: '신년운세 봤는데 올해 조심할 달을 구체적으로 알려주셔서 좋았어요.', at: day(1, 21, 10), reply: '' },
    { id: 'r3', cid: 'c1', user: '최*영', rating: 4, text: '설명이 자세했어요. 다음엔 궁합도 보고 싶어요.', at: day(2, 15, 40), reply: '' },
    { id: 'r4', cid: 'c2', user: '정*아', rating: 5, text: '돌려 말하지 않으셔서 오히려 마음이 편해졌어요.', at: ago(60 * 5), reply: '' },
    { id: 'r5', cid: 'c2', user: '한*수', rating: 5, text: '고민하던 걸 딱 짚어 주셨어요. 다시 상담받을게요.', at: day(1, 23, 5), reply: '감사합니다.' },
    { id: 'r6', cid: 'c3', user: '윤*진', rating: 5, text: '처음이라 긴장했는데 편하게 해 주셨어요!', at: day(1, 20, 0), reply: '' },
    { id: 'r7', cid: 'c3', user: '강*희', rating: 4, text: '카드 하나하나 설명해 주셔서 이해가 쉬웠어요.', at: day(3, 22, 30), reply: '' },
    { id: 'r8', cid: 'c4', user: '조*민', rating: 5, text: '가게 확장 시기 고민이었는데 근거를 들어 설명해 주셔서 참고가 됐습니다.', at: day(2, 11, 20), reply: '' },
    { id: 'r9', cid: 'c5', user: '임*숙', rating: 5, text: '집안 이야기라 어렵게 꺼냈는데 끝까지 잘 들어 주셨어요.', at: day(4, 16, 0), reply: '' },
    { id: 'r10', cid: 'c6', user: '서*나', rating: 4, text: '짧게 봤는데 기분 좋게 하루 시작했어요.', at: day(1, 12, 30), reply: '' },
    { id: 'r11', cid: 'c7', user: '오*준', rating: 5, text: '예비 신부랑 궁합 봤어요. 서로 배려할 점을 알려 주셔서 좋았습니다.', at: day(2, 19, 45), reply: '' },
    { id: 'r12', cid: 'c9', user: '배*리', rating: 5, text: '새벽에 잠이 안 와서 전화했는데 마음이 많이 가라앉았어요.', at: day(1, 3, 10), reply: '' },
    { id: 'r13', cid: 'c10', user: '신*우', rating: 5, text: '아이 이름 후보를 하나씩 비교해 주셔서 결정에 도움이 됐어요.', at: day(5, 14, 0), reply: '' }
  ];

  // 상담 기록 — user: 'me' 는 지금 보고 있는 고객(김민지). at = 상담 시작 시각.
  // 고객의 '코인 사용 내역'은 따로 저장하지 않고 이 기록에서 만들어 냅니다(마이페이지·충전 화면 시각이 항상 같도록).
  const consults = [
    { id: 's1', cid: 'c1', user: 'u-lee', userName: '이*호', at: ago(60 * 3 + 20), sec: 742, coins: 32500 },
    { id: 's2', cid: 'c1', user: 'u-kang', userName: '강*우', at: ago(60 * 5), sec: 395, coins: 18200 },
    { id: 's3', cid: 'c1', user: 'u-park', userName: '박*은', at: day(1, 20, 40), sec: 1180, coins: 52000 },
    { id: 's4', cid: 'c1', user: 'u-choi', userName: '최*영', at: day(2, 15, 10), sec: 860, coins: 37700 },
    { id: 's5', cid: 'c1', user: 'u-song', userName: '송*경', at: day(3, 22, 0), sec: 610, coins: 27300 },
    { id: 's6', cid: 'c1', user: 'u-yoo', userName: '유*현', at: day(5, 13, 20), sec: 1420, coins: 62400 },
    { id: 's7', cid: 'c2', user: 'me', userName: '김*지', at: day(6, 21, 30), sec: 540, coins: 32400 },
    { id: 's8', cid: 'c3', user: 'me', userName: '김*지', at: day(12, 23, 10), sec: 320, coins: 9900 },
    { id: 's9', cid: 'c2', user: 'u-jung', userName: '정*아', at: ago(60 * 5 + 30), sec: 905, coins: 55800 },
    { id: 's10', cid: 'c4', user: 'u-cho', userName: '조*민', at: day(2, 10, 50), sec: 1300, coins: 66000 },
    { id: 's11', cid: 'c7', user: 'u-oh', userName: '오*준', at: day(2, 19, 10), sec: 1720, coins: 69600 },
    { id: 's12', cid: 'c9', user: 'u-bae', userName: '배*리', at: day(1, 2, 40), sec: 980, coins: 54400 },
    { id: 's13', cid: 'c6', user: 'u-seo', userName: '서*나', at: day(1, 12, 20), sec: 300, coins: 8000 },
    { id: 's14', cid: 'c3', user: 'u-yoon', userName: '윤*진', at: day(1, 19, 30), sec: 640, coins: 19800 }
  ];

  // 결제번호는 결제 시각 순서대로 매긴다(오래된 것부터 P-24113 …). 7일 이전 결제도 섞여 있어 '누적'과 '최근 7일'이 다릅니다.
  const payments = [
    { user: 'u-ahn', userName: '안*정', amount: 50000, coins: 55000, method: '신용·체크카드', at: day(19, 20, 15), status: '완료' },
    { user: 'u-kwon', userName: '권*아', amount: 30000, coins: 31500, method: '간편결제', at: day(17, 22, 40), status: '완료' },
    { user: 'u-hong', userName: '홍*기', amount: 100000, coins: 115000, method: '계좌이체', at: day(15, 13, 5), status: '완료' },
    { user: 'u-moon', userName: '문*희', amount: 30000, coins: 31500, method: '휴대폰 결제', at: day(14, 23, 30), status: '완료' },
    { user: 'me', userName: '김*지', amount: 10000, coins: 10000, method: '휴대폰 결제', at: day(13, 22, 50), status: '완료' },
    { user: 'u-nam', userName: '남*혁', amount: 50000, coins: 55000, method: '신용·체크카드', at: day(11, 19, 20), status: '완료' },
    { user: 'u-ryu', userName: '류*연', amount: 10000, coins: 10000, method: '간편결제', at: day(10, 12, 45), status: '완료' },
    { user: 'u-jin', userName: '진*호', amount: 100000, coins: 115000, method: '신용·체크카드', at: day(9, 21, 0), status: '완료' },
    { user: 'me', userName: '김*지', amount: 50000, coins: 55000, method: '신용·체크카드', at: day(6, 21, 10), status: '완료' },
    { user: 'u-lee', userName: '이*호', amount: 30000, coins: 31500, method: '간편결제', at: ago(60 * 3 + 40), status: '완료' },
    { user: 'u-kang', userName: '강*우', amount: 30000, coins: 31500, method: '신용·체크카드', at: ago(60 * 5 + 10), status: '완료' },
    { user: 'u-park', userName: '박*은', amount: 100000, coins: 115000, method: '계좌이체', at: day(1, 20, 20), status: '완료' },
    { user: 'u-bae', userName: '배*리', amount: 50000, coins: 55000, method: '휴대폰 결제', at: day(1, 2, 20), status: '완료' },
    { user: 'u-seo', userName: '서*나', amount: 10000, coins: 10000, method: '간편결제', at: day(1, 12, 5), status: '완료' },
    { user: 'u-choi', userName: '최*영', amount: 50000, coins: 55000, method: '신용·체크카드', at: day(2, 14, 50), status: '완료' },
    { user: 'u-oh', userName: '오*준', amount: 100000, coins: 115000, method: '신용·체크카드', at: day(2, 18, 55), status: '완료' },
    { user: 'u-cho', userName: '조*민', amount: 100000, coins: 115000, method: '계좌이체', at: day(2, 10, 30), status: '완료' },
    { user: 'u-song', userName: '송*경', amount: 30000, coins: 31500, method: '간편결제', at: day(3, 21, 40), status: '완료' },
    { user: 'u-han', userName: '한*수', amount: 10000, coins: 10000, method: '휴대폰 결제', at: day(4, 23, 0), status: '환불' },
    { user: 'u-yoo', userName: '유*현', amount: 100000, coins: 115000, method: '신용·체크카드', at: day(5, 13, 0), status: '완료' },
    { user: 'u-im', userName: '임*숙', amount: 50000, coins: 55000, method: '계좌이체', at: day(4, 15, 40), status: '완료' }
  ].sort((a, b) => a.at.localeCompare(b.at)).map((p, i) => Object.assign({ id: 'P-' + (24113 + i) }, p));

  // 충전·환불 회수만 기록. 상담 사용분은 consults 에서 만들어 냅니다.
  const coinLog = [
    { at: day(6, 21, 10), type: 'charge', amount: 55000, memo: '50,000원 충전 (보너스 5,000)' },
    { at: day(13, 22, 50), type: 'charge', amount: 10000, memo: '10,000원 충전' }
  ];

  // 정산 번호는 신청 순서대로 (오래된 것이 작은 번호)
  const settlements = [
    { id: 'ST-1201', cid: 'c1', amount: 80000, at: day(9, 10, 0), status: '지급 완료' },
    { id: 'ST-1202', cid: 'c7', amount: 185000, at: day(2, 11, 0), status: '대기' },
    { id: 'ST-1203', cid: 'c2', amount: 420000, at: day(1, 9, 30), status: '대기' }
  ];

  // 상담사(은결) 상태 변경 기록 — 상담사 '오늘 현황'의 상태 이력
  const statusLog = [
    { cid: 'c1', at: ago(60 * 6), to: 'online', by: '상담사' },
    { cid: 'c1', at: ago(60 * 13), to: 'offline', by: '상담사' },
    { cid: 'c1', at: ago(60 * 19), to: 'online', by: '상담사' },
    { cid: 'c1', at: ago(60 * 26), to: 'offline', by: '상담사' }
  ];

  window.PAY_METHODS = PAY_METHODS;
  window.SEED = {
    v: 3,
    me: { name: '김민지', masked: '김*지', coins: 22700, favorites: ['c2', 'c7'], notify: [] },
    meCounselor: 'c1',
    counselors, reviews, consults, payments, coinLog, settlements, statusLog,
    ui: { fast: true, onlyOnline: false, sort: 'rec', q: '' }
  };
})();
