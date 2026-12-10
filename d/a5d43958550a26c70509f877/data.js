/* 가상 시드 데이터 — 실존 인물·회사와 무관합니다. */
(function () {
  const ROUTES = {
    app_talk:   { label: '앱 · 카카오톡 설치',   short: '앱+톡설치' },
    app_notalk: { label: '앱 · 카카오톡 미설치', short: '앱+톡미설치' },
    mweb:       { label: '모바일웹',             short: '모바일웹' },
    pcweb:      { label: 'PC웹',                 short: 'PC웹' }
  };

  const members = [
    { id: 'M1001', name: '김민준', loginId: 'minjun82',  phoneTail: '4821', grade: '일반', joinedAt: '2023-03-14', orders: 27, kakao: null, consent: { privacy: false, marketing: false }, channelFriend: null, lastSyncAt: null },
    { id: 'M1002', name: '이서연', loginId: 'seoyeon.l', phoneTail: '1937', grade: 'VIP',  joinedAt: '2021-11-02', orders: 114, kakao: { id: '3800152274', linkedAt: '2026-12-01T10:12:00', route: 'app_talk' }, consent: { privacy: true, marketing: true }, channelFriend: true, lastSyncAt: '2026-12-09T03:00:00' },
    { id: 'M1003', name: '박도윤', loginId: 'doyun_p',   phoneTail: '5560', grade: '일반', joinedAt: '2024-06-21', orders: 9,  kakao: { id: '3800157731', linkedAt: '2026-12-02T14:40:00', route: 'mweb' }, consent: { privacy: true, marketing: false }, channelFriend: false, lastSyncAt: '2026-12-09T03:00:00' },
    { id: 'M1004', name: '최지우', loginId: 'jiwoo.c',   phoneTail: '0213', grade: '기업', joinedAt: '2022-02-08', orders: 241, kakao: { id: '3800160018', linkedAt: '2026-12-03T09:05:00', route: 'pcweb' }, consent: { privacy: true, marketing: true }, channelFriend: true, lastSyncAt: '2026-12-09T03:00:00' },
    { id: 'M1005', name: '정하은', loginId: 'haeun0705', phoneTail: '7781', grade: '일반', joinedAt: '2025-01-19', orders: 14, kakao: null, consent: { privacy: false, marketing: false }, channelFriend: null, lastSyncAt: null },
    { id: 'M1006', name: '강시우', loginId: 'siwoo.k',   phoneTail: '3345', grade: 'VIP',  joinedAt: '2020-09-30', orders: 188, kakao: { id: '3800163390', linkedAt: '2026-12-04T19:22:00', route: 'app_notalk' }, consent: { privacy: true, marketing: true }, channelFriend: false, lastSyncAt: '2026-12-09T03:00:00' },
    { id: 'M1007', name: '윤수아', loginId: 'sua_yoon',  phoneTail: '9012', grade: '일반', joinedAt: '2024-12-11', orders: 6,  kakao: null, consent: { privacy: false, marketing: false }, channelFriend: null, lastSyncAt: null },
    { id: 'M1008', name: '장예준', loginId: 'yejun.j',   phoneTail: '6624', grade: '기업', joinedAt: '2022-07-25', orders: 96, kakao: { id: '3800168842', linkedAt: '2026-12-05T08:47:00', route: 'pcweb' }, consent: { privacy: true, marketing: false }, channelFriend: true, lastSyncAt: '2026-12-09T03:00:00' },
    { id: 'M1009', name: '임지아', loginId: 'jia.lim',   phoneTail: '2290', grade: '일반', joinedAt: '2025-05-03', orders: 11, kakao: null, consent: { privacy: false, marketing: false }, channelFriend: null, lastSyncAt: null },
    { id: 'M1010', name: '한유준', loginId: 'yujun_h',   phoneTail: '4407', grade: 'VIP',  joinedAt: '2021-04-17', orders: 132, kakao: { id: '3800171265', linkedAt: '2026-12-07T21:10:00', route: 'app_talk' }, consent: { privacy: true, marketing: true }, channelFriend: true, lastSyncAt: '2026-12-09T03:00:00' },
    { id: 'M1011', name: '오채원', loginId: 'chaewon.o', phoneTail: '8156', grade: '일반', joinedAt: '2023-08-29', orders: 33, kakao: null, consent: { privacy: false, marketing: false }, channelFriend: null, lastSyncAt: null },
    { id: 'M1012', name: '서준혁', loginId: 'junhyuk.s', phoneTail: '3071', grade: '일반', joinedAt: '2024-03-06', orders: 18, kakao: { id: '3800174409', linkedAt: '2026-12-08T12:33:00', route: 'mweb' }, consent: { privacy: true, marketing: false }, channelFriend: false, lastSyncAt: '2026-12-09T03:00:00' }
  ];

  /* 시연용 '카카오 계정' — 실제 카카오와 통신하지 않고 동의 화면을 흉내 냅니다. */
  const kakaoAccounts = [
    { kakaoId: '3800180051', nickname: '민준', name: '김민준', phoneTail: '4821', hint: '기존 회원과 자동 매칭되는 계정' },
    { kakaoId: '3800157731', nickname: '도윤', name: '박도윤', phoneTail: '5560', hint: '이미 연결된 계정 (바로 로그인)' },
    { kakaoId: '3800181220', nickname: '하늘', name: '문하늘', phoneTail: '1188', hint: '일치하는 회원 없음 (아이디로 직접 연결)' },
    { kakaoId: '3800182764', nickname: '수아', name: '윤수아', phoneTail: '9012', hint: '기존 회원과 자동 매칭되는 계정' }
  ];

  const consents = [];
  let cid = 1;
  function pushConsent(memberId, type, action, at, source) {
    consents.push({ id: 'C' + String(cid++).padStart(4, '0'), memberId, type, action, at, source });
  }
  /* 연결 당시 광고 수신 동의 값 — 이후 마이페이지에서 바뀐 회원은 여기서 처음 값을 둔다 */
  const marketingAtLink = { M1006: true, M1012: true };
  members.filter(m => m.kakao).forEach(m => {
    const mk = m.id in marketingAtLink ? marketingAtLink[m.id] : m.consent.marketing;
    pushConsent(m.id, 'privacy', 'agree', m.kakao.linkedAt, '카카오 동의 화면');
    pushConsent(m.id, 'marketing', mk ? 'agree' : 'decline', m.kakao.linkedAt, '카카오 동의 화면');
  });
  pushConsent('M1006', 'marketing', 'withdraw', '2026-12-06T11:02:00', '마이페이지');
  pushConsent('M1006', 'marketing', 'agree', '2026-12-08T17:45:00', '마이페이지');
  pushConsent('M1012', 'marketing', 'withdraw', '2026-12-09T08:15:00', '마이페이지');
  consents.sort((a, b) => a.at.localeCompare(b.at));

  /* 로그인 기록 — 고정 난수로 생성해 매번 같은 값 */
  const loginLogs = [];
  let seed = 7;
  function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
  const linked = members.filter(m => m.kakao);
  const routeKeys = ['app_talk', 'app_talk', 'app_talk', 'app_notalk', 'mweb', 'mweb', 'pcweb', 'pcweb'];
  for (let i = 0; i < 46; i++) {
    const m = linked[Math.floor(rnd() * linked.length)];
    const day = 1 + Math.floor(rnd() * 9);
    const hh = 7 + Math.floor(rnd() * 15);
    const mm = Math.floor(rnd() * 60);
    const at = '2026-12-' + String(day).padStart(2, '0') + 'T' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':00';
    if (at < m.kakao.linkedAt) continue;
    const route = rnd() < 0.55 ? m.kakao.route : routeKeys[Math.floor(rnd() * routeKeys.length)];
    loginLogs.push({ id: 'L' + i, memberId: m.id, route, at, result: rnd() < 0.94 ? 'success' : 'cancel' });
  }
  loginLogs.sort((a, b) => b.at.localeCompare(a.at));

  const syncRuns = [
    { id: 'S005', at: '2026-12-09T03:00:00', mode: '일 단위', targets: 7, added: 1, removed: 0, unchanged: 6, durationSec: 4, status: 'ok', changes: ['이서연 · 친구 추가'] },
    { id: 'S004', at: '2026-12-08T03:00:00', mode: '일 단위', targets: 6, added: 0, removed: 1, unchanged: 5, durationSec: 3, status: 'ok', changes: ['강시우 · 친구 해제(차단)'] },
    { id: 'S003', at: '2026-12-07T03:00:00', mode: '일 단위', targets: 5, added: 1, removed: 0, unchanged: 4, durationSec: 3, status: 'ok', changes: ['장예준 · 친구 추가'] },
    { id: 'S002', at: '2026-12-06T03:00:00', mode: '일 단위', targets: 5, added: 0, removed: 0, unchanged: 5, durationSec: 3, status: 'ok', changes: [] },
    { id: 'S001', at: '2026-12-05T03:00:00', mode: '일 단위', targets: 4, added: 0, removed: 0, unchanged: 3, durationSec: 9, status: 'partial', changes: ['1건 조회 지연 → 다음 배치에서 재시도'] }
  ];

  const orders = [
    { no: 'OD-261208-0142', item: '냉동 새우 2kg 외 3건', amount: 86400, status: '배송 완료' },
    { no: 'OD-261203-0087', item: '깐마늘 1kg 외 5건', amount: 54200, status: '배송 완료' },
    { no: 'OD-261126-0311', item: '식용유 18L 외 1건', amount: 71000, status: '배송 완료' },
    { no: 'OD-261119-0045', item: '찹쌀가루 3kg 외 2건', amount: 32800, status: '구매 확정' }
  ];

  const checklist = [
    { id: 'k1', group: '로그인', text: '4개 접점(앱·톡설치 / 앱·톡미설치 / 모바일웹 / PC웹) 각각 실기기에서 로그인 성공 기록', done: false },
    { id: 'k2', group: '로그인', text: '로그인 취소·동의 거부 시 기존 로그인 화면으로 안전하게 복귀', done: false },
    { id: 'k3', group: '회원 매핑', text: '카카오 계정 1개 ↔ 기존 회원 1명만 연결 (중복 연결 차단)', done: false },
    { id: 'k4', group: '회원 매핑', text: '간편가입 없이, 일치 회원이 없으면 기존 아이디로 연결하도록 안내', done: false },
    { id: 'k5', group: '동의 이력', text: '개인정보 활용 동의와 광고성 정보 수신 동의를 따로 저장하고 언제·어디서 바뀌었는지 조회', done: false },
    { id: 'k6', group: '동의 이력', text: '카카오 쪽에서 연결 해제 시 알림(웹훅)을 받아 매핑 해제 처리', done: false },
    { id: 'k7', group: '채널', text: '채널 친구상태 배치가 정해진 주기에 실행되고 결과 기록이 남음', done: false },
    { id: 'k8', group: '배포', text: '앱 스토어 재배포 없이 서버·웹 화면 수정만으로 운영 반영', done: false },
    { id: 'k9', group: '인계', text: '연동 구조 문서 · 배포·운영 안내서 전달, 사내 개발자 1회 설명', done: false }
  ];

  window.SEED = {
    members, kakaoAccounts, consents, loginLogs, syncRuns, orders, checklist,
    settings: { schedule: 'daily', time: '03:00', weekday: '월' },
    session: { memberId: null },
    flow: null,
    entry: 'app_talk'
  };
  window.ROUTES = ROUTES;
})();
