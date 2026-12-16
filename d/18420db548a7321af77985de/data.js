/* 가상 시드 데이터 — 실존 인물·회사·연락처 없음. 일정은 '지금' 기준으로 매번 상대 생성 */
window.PLANS = [
  { id: 'basic', name: '베이직', price: 29900, perks: ['베이직 라이브 전체 시청', '다시보기 최근 30일', '전문가 팔로우·방송 알림'] },
  { id: 'premium', name: '프리미엄', price: 59000, perks: ['모든 라이브 시청 (프리미엄 전용 포함)', '다시보기 전체 기간', '전문가 팔로우·방송 알림', '프리미엄 전용 Q&A 방송'] }
];

window.CATEGORIES = ['국내주식', '해외주식', 'ETF·연금', '채권·금리', '부동산', '시황'];

/* 실사 이미지 슬롯 — assets/ 에 파일을 넣고 여기에 경로를 적으면 일러스트 대신 사진이 쓰인다.
   예: e1: { photo: 'assets/expert-e1.jpg', scene: 'assets/scene-e1.jpg' } (웹 최적화: 폭 800~900px, 150~250KB) */
window.ASSETS = {};

window.makeSeed = function () {
  const now = new Date();
  const at = (dayOff, h, m) => { const x = new Date(now); x.setDate(x.getDate() + dayOff); x.setHours(h, m, 0, 0); return x.toISOString(); };
  const ago = (min) => new Date(now.getTime() - min * 60000).toISOString();
  const later = (min) => { const x = new Date(now.getTime() + min * 60000); x.setMinutes(Math.round(x.getMinutes() / 10) * 10, 0, 0); return x.toISOString(); };
  const daysAgo = (n) => { const x = new Date(now); x.setDate(x.getDate() - n); x.setHours(10, 0, 0, 0); return x.toISOString(); };

  const experts = [
    { id: 'e1', name: '박정훈', title: '국내주식 수급 분석', career: '증권사 리서치 12년', bio: '외국인·기관 수급과 업종 순환을 데이터로 읽어 드립니다. 매일 장 전·장 중 방송을 진행합니다.', color: '#2f5d8a', followers: 3120, look: { hair: 'short', hairC: '#1f1a17', skin: '#e9c3a1', suit: '#24384f', glasses: true } },
    { id: 'e2', name: '이서연', title: '미국주식·해외 ETF', career: '해외 자산운용 9년', bio: '미국 실적 시즌과 거시 지표를 정리해 개장 전에 브리핑합니다.', color: '#2f7a6b', followers: 2780, look: { hair: 'long', hairC: '#2a1c16', skin: '#f0cdb0', suit: '#e9e4dc', glasses: false } },
    { id: 'e3', name: '최도윤', title: '채권·금리 전략', career: '채권 운용 15년', bio: '금리 경로 시나리오별로 채권과 채권형 ETF를 점검합니다.', color: '#6a5a9e', followers: 1540, look: { hair: 'side', hairC: '#3b3531', skin: '#dfb897', suit: '#3a3f47', glasses: false } },
    { id: 'e4', name: '한지우', title: '부동산·리츠', career: '부동산 금융 10년', bio: '리츠 배당 구조와 부동산 사이클을 쉬운 말로 풀어 드립니다.', color: '#a0643a', followers: 1980, look: { hair: 'bob', hairC: '#1c1512', skin: '#edc6a6', suit: '#7a4b35', glasses: true } },
    { id: 'e5', name: '오승민', title: '가치투자·재무제표', career: '기업분석 11년', bio: '재무제표 읽는 법부터 기업 가치 평가까지 실습 위주로 진행합니다.', color: '#3d6b3a', followers: 2210, look: { hair: 'crop', hairC: '#16120f', skin: '#d9ae8a', suit: '#2e3d2c', glasses: false } },
    { id: 'e6', name: '윤하은', title: '연금·절세 설계', career: '자산관리 상담 8년', bio: '연금저축·IRP·ISA 계좌를 어떻게 나눠 쓸지 함께 점검합니다.', color: '#8a3d5c', followers: 1670, look: { hair: 'tied', hairC: '#3a2418', skin: '#f2d2b8', suit: '#5c2f44', glasses: false } }
  ];

  const broadcasts = [
    { id: 'b1', expertId: 'e1', title: '외국인·기관 수급 점검 — 업종별 동향', category: '국내주식', start: ago(25), duration: 60, status: 'live', plan: 'basic', embedKey: 'LS-7Q2K-A1', viewers: 412 },
    { id: 'b2', expertId: 'e2', title: '미국 실적 시즌 체크 — 이번 주 발표 일정', category: '해외주식', start: later(120), duration: 50, status: 'scheduled', plan: 'basic', embedKey: 'LS-8M4P-B2', viewers: 0 },
    { id: 'b3', expertId: 'e5', title: '재무제표 읽기 실전 — 현금흐름표 편', category: '국내주식', start: later(240), duration: 70, status: 'scheduled', plan: 'premium', embedKey: 'LS-2R9D-C3', viewers: 0 },
    { id: 'b4', expertId: 'e1', title: '장 시작 전 체크리스트', category: '시황', start: at(1, 8, 30), duration: 30, status: 'scheduled', plan: 'basic', embedKey: 'LS-5T1F-D4', viewers: 0 },
    { id: 'b5', expertId: 'e3', title: '금리 경로 시나리오와 채권 ETF', category: '채권·금리', start: at(1, 20, 0), duration: 60, status: 'scheduled', plan: 'premium', embedKey: 'LS-9H6W-E5', viewers: 0 },
    { id: 'b6', expertId: 'e4', title: '리츠 배당 구조 이해하기', category: '부동산', start: at(2, 19, 30), duration: 50, status: 'scheduled', plan: 'basic', embedKey: 'LS-3N8B-F6', viewers: 0 },
    { id: 'b7', expertId: 'e6', title: '연말정산 전 연금계좌 점검', category: 'ETF·연금', start: at(3, 21, 0), duration: 45, status: 'scheduled', plan: 'basic', embedKey: 'LS-6J2C-G7', viewers: 0 },
    { id: 'b8', expertId: 'e2', title: '해외 ETF 분산 포트폴리오 Q&A', category: 'ETF·연금', start: at(4, 20, 0), duration: 60, status: 'scheduled', plan: 'premium', embedKey: 'LS-1X7V-H8', viewers: 0 },
    { id: 'b9', expertId: 'e3', title: '이번 주 국채 입찰 결과 정리', category: '채권·금리', start: at(-1, 20, 0), duration: 50, status: 'ended', plan: 'basic', embedKey: 'LS-4L3S-I9', viewers: 288 },
    { id: 'b10', expertId: 'e5', title: '배당주 고를 때 보는 지표 5가지', category: '국내주식', start: at(-2, 19, 0), duration: 60, status: 'ended', plan: 'premium', embedKey: 'LS-0P5Z-J0', viewers: 351 }
  ];

  const vods = [
    { id: 'v1', broadcastId: 'b9', expertId: 'e3', title: '이번 주 국채 입찰 결과 정리', category: '채권·금리', date: at(-1, 20, 0), duration: 50, views: 214, published: true, plan: 'basic' },
    { id: 'v2', broadcastId: 'b10', expertId: 'e5', title: '배당주 고를 때 보는 지표 5가지', category: '국내주식', date: at(-2, 19, 0), duration: 60, views: 402, published: true, plan: 'premium' },
    { id: 'v3', expertId: 'e1', title: '업종 순환 지도 — 12월 둘째 주', category: '국내주식', date: at(-3, 8, 30), duration: 35, views: 655, published: true, plan: 'basic' },
    { id: 'v4', expertId: 'e2', title: '빅테크 실적 발표 일정과 체크 포인트', category: '해외주식', date: at(-4, 22, 0), duration: 55, views: 530, published: true, plan: 'basic' },
    { id: 'v5', expertId: 'e6', title: 'ISA 계좌 만기, 무엇을 할까', category: 'ETF·연금', date: at(-5, 21, 0), duration: 40, views: 311, published: true, plan: 'basic' },
    { id: 'v6', expertId: 'e4', title: '경매 물건 권리분석 기초', category: '부동산', date: at(-6, 19, 30), duration: 65, views: 288, published: true, plan: 'premium' },
    { id: 'v7', expertId: 'e3', title: '장단기 금리차가 말해 주는 것', category: '채권·금리', date: at(-8, 20, 0), duration: 45, views: 199, published: true, plan: 'basic' },
    { id: 'v8', expertId: 'e5', title: 'PER·PBR만 보면 안 되는 이유', category: '국내주식', date: at(-9, 19, 0), duration: 50, views: 470, published: true, plan: 'basic' },
    { id: 'v9', expertId: 'e2', title: '환율이 해외주식 수익에 미치는 영향', category: '해외주식', date: at(-11, 22, 0), duration: 40, views: 362, published: true, plan: 'premium' },
    { id: 'v10', expertId: 'e1', title: '주간 시황 정리 — 반도체·2차전지', category: '시황', date: at(-12, 18, 0), duration: 30, views: 590, published: true, plan: 'basic' },
    { id: 'v11', expertId: 'e6', title: '퇴직연금 디폴트옵션 이해하기', category: 'ETF·연금', date: at(-14, 21, 0), duration: 35, views: 0, published: false, plan: 'basic' },
    { id: 'v12', expertId: 'e4', title: '리츠 공모 청약 전 확인할 점', category: '부동산', date: at(-15, 19, 30), duration: 45, views: 0, published: false, plan: 'premium' }
  ];

  const members = [
    { id: 'm1', name: '김민준', uid: 'minjun_k', plan: 'premium', status: 'active', joined: daysAgo(160) },
    { id: 'm2', name: '이지은', uid: 'jieun.lee', plan: 'basic', status: 'active', joined: daysAgo(150) },
    { id: 'm3', name: '박서준', uid: 'seojun_p', plan: 'premium', status: 'active', joined: daysAgo(132) },
    { id: 'm4', name: '최유나', uid: 'yuna_c', plan: 'basic', status: 'canceling', joined: daysAgo(120) },
    { id: 'm5', name: '정현우', uid: 'hyunwoo.j', plan: 'basic', status: 'active', joined: daysAgo(101) },
    { id: 'm6', name: '강수빈', uid: 'subin_k', plan: 'premium', status: 'active', joined: daysAgo(95) },
    { id: 'm7', name: '조민서', uid: 'minseo_c', plan: 'basic', status: 'expired', joined: daysAgo(140) },
    { id: 'm8', name: '윤도현', uid: 'dohyun_y', plan: 'basic', status: 'active', joined: daysAgo(70) },
    { id: 'm9', name: '장하린', uid: 'harin.j', plan: 'premium', status: 'active', joined: daysAgo(58) },
    { id: 'm10', name: '임재윤', uid: 'jaeyun_l', plan: 'basic', status: 'suspended', joined: daysAgo(45) },
    { id: 'm11', name: '한소율', uid: 'soyul_h', plan: 'basic', status: 'active', joined: daysAgo(33) },
    { id: 'm12', name: '오지훈', uid: 'jihoon.o', plan: 'premium', status: 'active', joined: daysAgo(21) },
    { id: 'm13', name: '서예린', uid: 'yerin_s', plan: 'basic', status: 'active', joined: daysAgo(12) },
    { id: 'm14', name: '신우진', uid: 'woojin_s', plan: 'basic', status: 'active', joined: daysAgo(4) }
  ];

  // 가입일부터 매월 결제 이력 생성 (만료 회원은 2회 후 중단)
  const price = { basic: 29900, premium: 59000 };
  const payments = [];
  let pid = 1;
  members.forEach((m, i) => {
    const d = new Date(m.joined);
    let n = 0;
    while (d <= now) {
      if (m.status === 'expired' && n >= 2) break;
      payments.push({ id: 'p' + (pid++), memberId: m.id, date: d.toISOString(), amount: price[m.plan], plan: m.plan, status: 'paid', method: '카드 ****' + String(1000 + i * 373).slice(-4) });
      d.setMonth(d.getMonth() + 1); n++;
    }
    const next = new Date(d);
    m.nextBill = (m.status === 'expired') ? null : next.toISOString();
  });
  // 이용정지 회원: 정지 시점(이번 결제 직후)의 결제분은 환불, 다음 결제 없음 — 회원·결제 화면이 같은 사실을 말하게
  members.filter(m => m.status === 'suspended').forEach(m => {
    const mine = payments.filter(p => p.memberId === m.id);
    const last = mine[mine.length - 1];
    if (last) { last.status = 'refunded'; m.suspendedAt = last.date; }
    m.nextBill = null;
  });

  const notices = [
    { id: 'n1', title: '연말 특집 방송 편성 안내', body: '12월 넷째 주에는 전문가 6인의 연말 결산 특집이 편성됩니다. 편성표에서 알림을 신청해 두세요.', date: daysAgo(1), pinned: true },
    { id: 'n2', title: '다시보기 화질 개선 작업 완료', body: '모바일에서 다시보기 화질이 자동으로 조정되도록 개선했습니다.', date: daysAgo(6), pinned: false },
    { id: 'n3', title: '정기결제 카드 변경 방법 안내', body: 'MY > 구독 관리에서 결제 카드를 변경할 수 있습니다. 변경 후 다음 결제일부터 적용됩니다.', date: daysAgo(13), pinned: false },
    { id: 'n4', title: '방송 내용 관련 유의사항', body: '모든 방송은 투자 참고용 정보이며 특정 종목의 매수·매도를 권유하지 않습니다. 투자 판단과 책임은 이용자 본인에게 있습니다.', date: daysAgo(30), pinned: true }
  ];

  const chats = {
    b1: [
      { who: '단타는어려워', text: '오늘 외국인 순매수 업종이 어디였나요?', t: ago(20) },
      { who: '박정훈', text: '반도체·조선 쪽이 이틀째 순매수입니다. 화면 왼쪽 표 보시면 됩니다.', t: ago(19), host: true },
      { who: '퇴근후공부', text: '기관 매도는 연말 리밸런싱 영향일까요?', t: ago(15) },
      { who: '박정훈', text: '가능성 있는 해석 중 하나입니다. 지난 3년 같은 시기 데이터를 이어서 보여 드릴게요.', t: ago(14), host: true },
      { who: '적립식투자자', text: '다시보기로도 볼 수 있죠?', t: ago(8) },
      { who: '운영팀', text: '방송 종료 후 다시보기로 올라갑니다.', t: ago(7), host: true }
    ]
  };

  return {
    experts, broadcasts, vods, members, payments, notices, chats,
    currentUserId: 'm1',
    follows: { m1: ['e1', 'e3'] },
    reminders: { m1: ['b5'] },
    history: { m1: [{ vodId: 'v3', t: daysAgo(1) }, { vodId: 'v7', t: daysAgo(3) }] }
  };
};
