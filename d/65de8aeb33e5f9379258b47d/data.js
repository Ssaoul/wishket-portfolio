/* 가상 시드 데이터 — 실존 인물·농장과 무관합니다. */
(function () {
  const DAY = 86400000;
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const iso = (d) => new Date(d).toISOString();
  const at = (daysAgo, hour, min = 0) => {
    const d = new Date(now.getTime() - daysAgo * DAY);
    d.setHours(hour, min, 0, 0);
    return iso(d);
  };
  const pad = (n) => String(n).padStart(2, '0');
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // 오늘로부터 minDays일 이상 뒤의 첫 dow 요일 (0=일 … 6=토)
  const nextDow = (dow, minDays) => { const d = new Date(now.getTime() + minDays * DAY); while (d.getDay() !== dow) d.setDate(d.getDate() + 1); return ymd(d); };
  const prevDow = (dow, minDays) => { const d = new Date(now.getTime() - minDays * DAY); while (d.getDay() !== dow) d.setDate(d.getDate() - 1); return ymd(d); };

  const CROPS = {
    lettuce: { name: '적상추', days: 45, kind: 'leafy', color: '#5f9a3e', accent: '#8c3b4a' },
    spinach: { name: '시금치', days: 40, kind: 'leafy', color: '#3f7f34', accent: '#3f7f34' },
    kale: { name: '케일', days: 55, kind: 'leafy', color: '#4a7a5a', accent: '#6c8f73' },
    bokchoy: { name: '청경채', days: 35, kind: 'leafy', color: '#6aa84f', accent: '#cfe3b5' },
    tomato: { name: '방울토마토', days: 80, kind: 'tomato', color: '#4f8a3c', accent: '#d8452f' },
    strawberry: { name: '딸기', days: 90, kind: 'berry', color: '#4c8a3a', accent: '#d23b3b' },
    basil: { name: '바질', days: 50, kind: 'herb', color: '#4e9a40', accent: '#4e9a40' },
    pepper: { name: '꽈리고추', days: 75, kind: 'tomato', color: '#45803a', accent: '#3e8e2f' },
  };

  // 구역별 작물·심은 지 며칠 (일지·수확 요청과 맞물리도록 직접 정함)
  const ZONE_PLAN = {
    'A-01': ['lettuce', 25], 'A-02': ['bokchoy', 20], 'A-03': ['tomato', 42], 'A-04': ['spinach', 30], 'A-05': ['lettuce', 38],
    'A-06': ['bokchoy', 33], 'A-07': ['kale', 28], 'A-08': ['strawberry', 60], 'A-09': ['basil', 22], 'A-10': ['spinach', 36],
    'B-01': ['lettuce', 18], 'B-02': ['strawberry', 78], 'B-03': ['kale', 40], 'B-04': ['pepper', 50], 'B-05': ['basil', 30],
    'B-06': ['tomato', 55], 'B-07': ['kale', 50], 'B-08': ['bokchoy', 15], 'B-09': ['lettuce', 41], 'B-10': ['spinach', 12],
    'C-01': ['lettuce', 30], 'C-02': ['basil', 35], 'C-03': ['pepper', 64], 'C-04': ['spinach', 38], 'C-05': ['kale', 24],
    'C-06': ['strawberry', 45], 'C-07': ['bokchoy', 27], 'C-08': ['tomato', 58], 'C-09': ['lettuce', 0], 'C-10': ['basil', 44],
    'D-01': ['kale', 33], 'D-02': ['lettuce', 43], 'D-03': ['tomato', 66], 'D-04': ['bokchoy', 17], 'D-05': ['spinach', 26],
    'D-06': ['basil', 47], 'D-07': ['pepper', 40], 'D-08': ['strawberry', 52], 'D-09': ['lettuce', 14], 'D-10': ['lettuce', 0],
  };

  // 38팀 — 성(姓)부터 모두 다르게 해 같은 가족이 두 구역을 가진 것처럼 보이지 않게 함
  const TEAM_NAMES = [
    '김하늘 가족', '이서준네', '박지민 부부', '최윤서 가족', '정다온네', '강민서 텃밭모임', '조은우 가족', '윤채아네', '장도현 가족', '임하율 부부',
    '한지안 가족', '오시윤네', '서예린 가족', '신태오 친구들', '권나윤 가족', '황로운네', '안세아 가족', '송이준 부부', '류하람 가족', '홍서우네',
    '문지후 가족', '배아인 텃밭모임', '백시안 가족', '허준혁네', '남유주 가족', '노은채 부부', '심도하 가족', '유라온네', '전하진 가족', '고서아 친구들',
    '양재윤 가족', '손가온네', '차윤호 가족', '구다은 부부', '민태양 가족', '진소율네', '엄해솔 가족', '채온유 텃밭모임',
  ];
  const MEMOS = [
    '아이 둘(7세·5세) 체험 위주, 주말 오전 방문', '택배 수령 희망 — 평일 낮 부재', '첫 시즌 참여', '', '허브류 관심 많음, 다음 시즌 바질 희망',
    '회사 동료 모임 — 월 1회 방문', '', '부모님과 3대가 함께 방문', '지난 가을 시즌에 이어 두 번째 참여', '',
    '토요일 오후만 방문 가능', '사진 알림을 자주 확인하심', '', '물주기 체험 원함', '유기농 재배 방식 문의 있었음',
    '', '친구 추천으로 가입', '방문 시 주차 안내 필요', '', '딸기 수확 체험 기대',
    '아동용 장갑 필요(2켤레)', '', '다음 시즌 구역 연장 문의', '비 오는 날 방문 일정 자주 변경', '',
    '아이 학교 과제로 성장 기록 중', '평일 오전 방문 가능', '', '택배는 금요일 도착 희망', '첫 방문 때 사용법 안내 완료',
    '', '수확물 소량씩 자주 요청', '모임 인원 변동 있음(3~5명)', '', '겨울철 하우스 견학 희망',
    '', '고추 매운 정도 문의', '첫 수확 사진 공유 요청',
  ];

  const rows = ['A', 'B', 'C', 'D'];
  const zones = [];
  const teams = [];
  const devices = [];
  const vacant = ['C-09', 'D-10'];

  rows.forEach((r, ri) => {
    for (let n = 1; n <= 10; n++) {
      const id = `${r}-${pad(n)}`;
      const [crop, days] = ZONE_PLAN[id];
      zones.push({
        id, row: r, crop,
        plantedAt: vacant.includes(id) ? null : at(days, 10),
        area: '3.3㎡',
        deviceId: `CAM-${pad(ri * 2 + (n <= 5 ? 1 : 2))}`,
        teamId: null,
      });
    }
  });

  let t = 0;
  zones.forEach((z) => {
    if (vacant.includes(z.id)) return;
    const id = `T${pad(t + 1)}`;
    teams.push({
      id, name: TEAM_NAMES[t],
      members: 2 + ((t * 3) % 4),
      zoneId: z.id,
      plan: t % 3 === 0 ? '연간 회원' : '시즌 회원',
      joinedAt: at(Math.max(ZONE_PLAN[z.id][1] + 3, 30 + ((t * 7) % 40)), 11),
      memo: MEMOS[t],
    });
    z.teamId = id;
    t++;
  });

  for (let d = 1; d <= 8; d++) {
    const row = rows[Math.floor((d - 1) / 2)];
    const half = d % 2 === 1 ? '1~5' : '6~10';
    const id = `CAM-${pad(d)}`;
    devices.push({
      id,
      name: `${row}동 ${half}번 구역 촬영폰`,
      zones: zones.filter((z) => z.deviceId === id).map((z) => z.id),
      schedule: ['07:00', '12:00', '16:30'],
      battery: [92, 88, 76, 64, 23, 81, 97, 70][d - 1],
      status: d === 5 ? 'low' : d === 7 ? 'offline' : 'online',
      // 연결이 끊긴 시각 — 이 뒤로는 자동 촬영 사진이 생기지 않음
      offlineSince: d === 7 ? at(2, 17) : null,
    });
  }

  // 자동 촬영 사진은 구역의 심은 날·촬영 일정·폰 상태로부터 앱이 만들어 냄 (data 저장량 절약)
  // 여기에는 운영자가 숨긴 사진만 기록
  const hidden = {};
  hidden[`A-02@${at(1, 7).slice(0, 16)}`] = '렌즈 김서림';

  const journal = [
    { id: 'J01', zoneId: null, author: 'admin', title: '12월 둘째 주 농장 소식', body: '야간 기온이 영하로 내려가 하우스 보온 커튼을 두 겹으로 운영합니다. 오전 10시 이전에는 환기창을 열지 않습니다.', at: at(1, 9) },
    { id: 'J02', zoneId: 'A-01', author: 'admin', title: '본잎 8~10장, 솎아주기 완료', body: '포기 간격이 좁아 2포기를 솎았습니다. 솎은 잎은 다음 방문 때 가져가실 수 있도록 냉장 보관 중입니다.', at: at(2, 14) },
    { id: 'J03', zoneId: 'A-01', author: 'customer', title: '아이와 사진 비교', body: '처음 사진이랑 오늘 사진을 나란히 보니 잎이 몇 배로 커졌어요. 아이가 매일 아침 확인하고 있습니다.', at: at(5, 19) },
    { id: 'J04', zoneId: 'A-01', author: 'admin', title: '웃거름 주기', body: '유기질 비료를 포기 사이에 소량 넣었습니다. 다음 주부터 겉잎 수확이 가능할 것으로 보입니다.', at: at(9, 11) },
    { id: 'J05', zoneId: null, author: 'admin', title: '수확 요청은 방문 3일 전까지', body: '현장 수령은 토·일 오전/오후 두 타임으로 운영합니다. 택배 수확은 화·목 발송입니다. 요청은 받는 날 기준 3일 전까지 보내 주세요.', at: at(6, 10) },
    { id: 'J06', zoneId: 'A-03', author: 'admin', title: '첫 꽃이 피었습니다', body: '방울토마토 1화방 개화를 확인했습니다. 수정이 잘 되도록 지지대를 살짝 흔들어 주었습니다.', at: at(3, 15) },
    { id: 'J07', zoneId: 'B-02', author: 'admin', title: '러너 정리', body: '딸기 러너를 정리해 열매 쪽으로 양분이 가도록 했습니다.', at: at(4, 13) },
    { id: 'J08', zoneId: 'B-05', author: 'customer', title: '바질 향이 좋아요', body: '지난 주말 순지르기 체험이 재미있었습니다. 다음엔 페스토 만들어 보려고요.', at: at(2, 20) },
    { id: 'J09', zoneId: 'C-01', author: 'admin', title: '아랫잎 관찰', body: '아랫잎 일부가 누렇게 변해 제거했습니다. 물이 많은 신호라 물 주는 간격을 하루 늘렸습니다.', at: at(1, 16) },
    { id: 'J10', zoneId: 'D-04', author: 'admin', title: '정식 후 활착 양호', body: '옮겨 심은 지 열흘, 뿌리가 자리를 잡았습니다.', at: at(7, 10) },
    { id: 'J11', zoneId: null, author: 'admin', title: '촬영폰 점검 안내', body: 'D동 1~5번 구역 촬영폰을 점검 중입니다. 해당 구역 사진은 점검 후 다시 올라옵니다.', at: at(0, 8) },
    { id: 'J12', zoneId: 'A-01', author: 'admin', title: '정식', body: '적상추 모종 6포기를 심었습니다. 오늘부터 하루 3번(07:00·12:00·16:30) 사진이 자동으로 올라갑니다.', at: at(25, 10, 30) },
  ];

  const tid = (zid) => (zones.find((z) => z.id === zid) || {}).teamId;
  const hv = (id, zoneId, daysAgo, status, date, slot, method, items, note, reply) => ({
    id, zoneId, teamId: tid(zoneId), status, date, slot, method, items, note: note || '', reply: reply || '',
    createdAt: at(daysAgo, 18),
  });
  // 현장 수령 = 토(6)·일(0), 택배 = 화(2)·목(4). 모든 요청은 받는 날 3일 이상 전에 접수된 상태
  const harvests = [
    hv('H01', 'A-01', 1, 'requested', nextDow(0, 3), '오전 10~12시', '현장 수령', '겉잎 위주로 한 봉지', '아이와 같이 따고 싶어요'),
    hv('H02', 'D-03', 6, 'confirmed', nextDow(6, 1), '오후 2~4시', '현장 수령', '익은 열매 위주로', '', '농장 입구에서 바구니 받아 가세요'),
    hv('H03', 'B-02', 0, 'requested', nextDow(2, 3), '-', '택배', '딸기 1팩'),
    hv('H04', 'B-07', 5, 'confirmed', nextDow(0, 1), '오전 10~12시', '현장 수령', '케일 10장', '', '농장 입구에서 바구니 받아 가세요'),
    hv('H05', 'C-04', 1, 'requested', nextDow(6, 3), '오후 2~4시', '현장 수령', '시금치 절반'),
    hv('H06', 'A-06', 15, 'done', prevDow(0, 6), '오전 10~12시', '현장 수령', '청경채 겉잎 절반'),
    hv('H07', 'D-02', 14, 'done', prevDow(4, 5), '-', '택배', '적상추 한 봉지'),
    hv('H08', 'C-08', 11, 'rejected', prevDow(6, 2), '오전 10~12시', '현장 수령', '열매 전부', '아직 착색 전이라 다음 주로 안내드렸습니다'),
    hv('H09', 'D-06', 2, 'requested', nextDow(4, 3), '-', '택배', '바질 잎 한 줌'),
    hv('H10', 'B-09', 18, 'done', prevDow(0, 9), '오후 2~4시', '현장 수령', '겉잎 한 봉지'),
    hv('H11', 'A-01', 22, 'rejected', prevDow(6, 13), '오전 10~12시', '현장 수령', '첫 수확 체험', '아직 본잎 단계라 3주 뒤 주말로 다시 잡아 주세요'),
  ];

  window.SEED = { CROPS, zones, teams, devices, hidden, photos: [], journal, harvests };
  window.DAY_MS = DAY;
})();
