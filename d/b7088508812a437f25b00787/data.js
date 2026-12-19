/* 제안용 시안 — 모든 데이터는 가상입니다. (실존 브랜드·매장·인물과 무관) */
(function () {
  const H = 3600 * 1000;
  const now = Date.now();
  const ago = (h) => new Date(now - h * H).toISOString();

  const stores = [
    { id: 's01', name: '영통중앙점', region: '경기', area: '수원시 영통구 · 상가 2층', rooms: 16, status: '영업중', open24: true, hours: '24시간', opened: '2021-05', tags: ['대형룸', '무인 운영', '주차 가능'] },
    { id: 's02', name: '광교호수점', region: '경기', area: '수원시 영통구 · 근린상가 지하 1층', rooms: 14, status: '영업중', open24: true, hours: '24시간', opened: '2022-03', tags: ['커플룸', '무인 운영'] },
    { id: 's03', name: '인계동점', region: '경기', area: '수원시 팔달구 · 먹자골목 3층', rooms: 18, status: '영업중', open24: true, hours: '24시간', opened: '2020-11', tags: ['대형룸', '녹음 부스'] },
    { id: 's04', name: '동탄센트럴점', region: '경기', area: '화성시 동탄 · 복합상가 4층', rooms: 20, status: '영업중', open24: true, hours: '24시간', opened: '2023-02', tags: ['대형룸', '주차 가능', '무인 운영'] },
    { id: 's05', name: '분당정자점', region: '경기', area: '성남시 분당구 · 카페거리 2층', rooms: 12, status: '영업중', open24: false, hours: '10:00 ~ 02:00', opened: '2022-08', tags: ['커플룸'] },
    { id: 's06', name: '신촌연세로점', region: '서울', area: '서울 서대문구 · 대학가 3층', rooms: 22, status: '영업중', open24: true, hours: '24시간', opened: '2019-09', tags: ['대형룸', '녹음 부스', '무인 운영'] },
    { id: 's07', name: '건대입구점', region: '서울', area: '서울 광진구 · 역세권 상가 2층', rooms: 19, status: '영업중', open24: true, hours: '24시간', opened: '2020-04', tags: ['커플룸', '무인 운영'] },
    { id: 's08', name: '노원역점', region: '서울', area: '서울 노원구 · 학원가 4층', rooms: 15, status: '리뉴얼중', open24: false, hours: '리뉴얼 공사 중 (1월 재오픈)', opened: '2018-12', tags: ['대형룸'] },
    { id: 's09', name: '부평문화의거리점', region: '인천', area: '인천 부평구 · 문화의거리 2층', rooms: 17, status: '영업중', open24: true, hours: '24시간', opened: '2021-10', tags: ['무인 운영', '녹음 부스'] },
    { id: 's10', name: '송도캠퍼스점', region: '인천', area: '인천 연수구 · 캠퍼스타운 3층', rooms: 13, status: '오픈예정', open24: true, hours: '2027년 1월 오픈 예정', opened: '2027-01', tags: ['커플룸', '무인 운영'] },
    { id: 's11', name: '천안신부동점', region: '충청', area: '충남 천안시 동남구 · 터미널 인근 2층', rooms: 16, status: '영업중', open24: true, hours: '24시간', opened: '2022-12', tags: ['대형룸', '주차 가능'] },
    { id: 's12', name: '대전둔산점', region: '충청', area: '대전 서구 · 둔산 먹자골목 3층', rooms: 18, status: '영업중', open24: false, hours: '11:00 ~ 05:00', opened: '2021-07', tags: ['녹음 부스', '커플룸'] },
    { id: 's13', name: '전주객사점', region: '전라', area: '전북 전주시 완산구 · 객사길 2층', rooms: 14, status: '영업중', open24: true, hours: '24시간', opened: '2023-06', tags: ['무인 운영'] }
  ];

  const prices = [
    { id: 'p1', group: '곡 단위', name: '기본', unit: '3곡', price: 1000, note: '모든 룸 동일' },
    { id: 'p2', group: '곡 단위', name: '알뜰', unit: '7곡', price: 2000, note: '키오스크 결제 시' },
    { id: 'p3', group: '시간 단위', name: '30분', unit: '30분', price: 3000, note: '1~2인 룸 기준' },
    { id: 'p4', group: '시간 단위', name: '1시간', unit: '60분', price: 5000, note: '1~2인 룸 기준' },
    { id: 'p5', group: '시간 단위', name: '대형룸 1시간', unit: '60분', price: 9000, note: '최대 6인' },
    { id: 'p6', group: '심야', name: '심야 2시간', unit: '120분', price: 8000, note: '00:00 ~ 06:00 입장, 성인만' }
  ];

  const notices = [
    { id: 'n10', cat: '공지', title: '연말연시 매장별 운영시간 안내', date: '2026-12-15', pinned: true, body: '12월 31일과 1월 1일에는 일부 매장의 운영시간이 달라집니다. 매장 찾기에서 각 매장의 운영시간을 확인해 주세요. 24시간 매장은 평소와 같이 운영합니다.' },
    { id: 'n09', cat: '이벤트', title: '겨울방학 낮 시간 곡 추가 이벤트', date: '2026-12-10', pinned: true, body: '평일 오전 10시부터 오후 4시까지 기본 요금 결제 시 1곡을 추가로 드립니다. 일부 매장은 참여하지 않을 수 있습니다.' },
    { id: 'n08', cat: '신규 오픈', title: '송도캠퍼스점 2027년 1월 오픈 예정', date: '2026-12-02', pinned: false, body: '인천 연수구 캠퍼스타운에 13개 룸 규모의 매장이 문을 엽니다. 오픈 일정은 확정되는 대로 다시 안내드립니다.' },
    { id: 'n07', cat: '공지', title: '노원역점 리뉴얼 공사 안내', date: '2026-11-25', pinned: false, body: '노원역점은 음향 설비 교체 공사로 1월 중순까지 휴업합니다. 가까운 건대입구점, 신촌연세로점을 이용해 주세요.' },
    { id: 'n06', cat: '신곡', title: '12월 둘째 주 신곡 업데이트 완료', date: '2026-12-11', pinned: false, body: '전 매장 반주기에 12월 둘째 주 신곡 업데이트가 반영되었습니다. 매장 키오스크의 신곡 메뉴에서 확인할 수 있습니다.' },
    { id: 'n05', cat: '공지', title: '청소년 이용시간 안내 (오전 9시 ~ 오후 10시)', date: '2026-11-10', pinned: false, body: '관련 법령에 따라 청소년은 오전 9시부터 오후 10시까지만 이용할 수 있습니다. 오후 10시 이후에는 신분 확인을 요청드릴 수 있습니다.' },
    { id: 'n04', cat: '이벤트', title: '수능 끝! 수험생 시간 추가 이벤트 종료 안내', date: '2026-11-05', pinned: false, body: '11월 한 달간 진행한 수험생 이벤트가 종료되었습니다. 참여해 주신 모든 분께 감사드립니다.' },
    { id: 'n03', cat: '신규 오픈', title: '전주객사점 오픈 소식', date: '2026-10-18', pinned: false, body: '전북 전주시 객사길에 14개 룸 규모로 새 매장이 문을 열었습니다.' },
    { id: 'n02', cat: '공지', title: '키오스크 결제 수단 추가 안내', date: '2026-10-02', pinned: false, body: '전 매장 키오스크에서 간편결제를 사용할 수 있습니다. 현금 결제는 매장별로 가능 여부가 다릅니다.' },
    { id: 'n01', cat: '공지', title: '분실물 보관 기간 안내', date: '2026-09-12', pinned: false, body: '매장에서 습득한 분실물은 14일간 보관 후 관할 기관에 인계합니다. 이용 문의로 분실물 내용을 남겨 주세요.' }
  ];

  const faqs = [
    { id: 'f1', cat: '이용', q: '예약할 수 있나요?', a: '현재는 현장 키오스크에서 바로 이용하는 방식입니다. 대기 인원이 많은 시간대에는 키오스크에서 대기 등록을 할 수 있습니다.' },
    { id: 'f2', cat: '이용', q: '청소년도 이용할 수 있나요?', a: '오전 9시부터 오후 10시까지 이용할 수 있습니다. 오후 10시 이후에는 성인만 이용할 수 있습니다.' },
    { id: 'f3', cat: '이용', q: '음식물을 가지고 들어가도 되나요?', a: '뚜껑이 있는 음료는 가능합니다. 냄새가 나는 음식과 주류는 반입할 수 없습니다.' },
    { id: 'f4', cat: '결제', q: '남은 곡은 다음에 쓸 수 있나요?', a: '같은 날, 같은 룸에서만 이어서 사용할 수 있습니다. 퇴실 후에는 소멸됩니다.' },
    { id: 'f5', cat: '결제', q: '결제가 됐는데 곡이 안 들어왔어요.', a: '룸 안의 호출 버튼을 누르거나 이용 문의를 남겨 주세요. 결제 기록을 확인한 뒤 처리해 드립니다.' },
    { id: 'f6', cat: '창업', q: '창업 비용은 얼마나 드나요?', a: '점포 면적, 룸 수, 기존 시설 활용 여부에 따라 달라집니다. 창업 안내의 비용 구성표를 참고하시고, 정확한 금액은 상담 후 정보공개서와 함께 안내드립니다.' },
    { id: 'f7', cat: '창업', q: '점포를 아직 못 구했는데 상담해도 되나요?', a: '네. 희망 지역만 알려 주시면 상권 검토부터 함께 진행합니다.' },
    { id: 'f8', cat: '창업', q: '매장에 상주해야 하나요?', a: '무인 관제와 키오스크로 운영할 수 있게 설계되어 있습니다. 다만 청결·안전 점검은 정기적으로 필요합니다.' },
    { id: 'f9', cat: '창업', q: '계약까지 얼마나 걸리나요?', a: '정보공개서를 받은 날부터 14일(가맹거래사·변호사 자문 시 7일)의 숙려기간이 지나야 계약할 수 있습니다. 후보지 확정 기간에 따라 달라집니다.' },
    { id: 'f10', cat: '이용', q: '분실물은 어떻게 찾나요?', a: '이용 문의에 방문 매장과 시간, 분실물 내용을 남겨 주시면 매장에서 확인 후 연락드립니다.' }
  ];

  const inquiries = [
    { id: 'q012', type: 'franchise', name: '김도윤', contact: '010-****-2841', region: '경기 용인', budget: '1억 5천 ~ 2억', store: '', message: '기존 PC방 자리 전환 창업을 생각 중입니다. 상가 2층 약 60평입니다.', source: 'mobileBar', device: '모바일', status: '신규', createdAt: ago(2), memo: '' },
    { id: 'q011', type: 'customer', name: '이서연', contact: '010-****-7712', region: '', budget: '', store: '인계동점', message: '어제 밤 11시쯤 7번 룸에서 결제했는데 곡이 1곡 덜 들어왔어요.', source: 'storeDetail', device: '모바일', status: '신규', createdAt: ago(5), memo: '' },
    { id: 'q010', type: 'franchise', name: '박준호', contact: '010-****-3390', region: '충남 아산', budget: '1억 ~ 1억 5천', store: '', message: '투잡으로 무인 운영 가능한지 궁금합니다.', source: 'header', device: 'PC', status: '연락완료', createdAt: ago(20), memo: '12/18 통화. 상권 자료 전달 예정.' },
    { id: 'q009', type: 'franchise', name: '최지우', contact: '010-****-5023', region: '서울 관악', budget: '2억 이상', store: '', message: '다점포 운영 중이고 한 곳 더 내고 싶습니다.', source: 'floating', device: 'PC', status: '상담예약', createdAt: ago(30), memo: '12/21(토) 14시 화상 상담 예약.' },
    { id: 'q008', type: 'customer', name: '정하은', contact: '010-****-9184', region: '', budget: '', store: '광교호수점', message: '대형룸 단체 이용(8명)이 가능한지 궁금해요.', source: 'mobileBar', device: '모바일', status: '종료', createdAt: ago(44), memo: '6인 최대 안내, 2개 룸 이용 권장.' },
    { id: 'q007', type: 'franchise', name: '강민재', contact: '010-****-1408', region: '인천 서구', budget: '아직 모르겠어요', store: '', message: '창업 비용 구성이 궁금합니다.', source: 'franchisePage', device: '모바일', status: '연락완료', createdAt: ago(52), memo: '비용표 문자 안내 완료.' },
    { id: 'q006', type: 'franchise', name: '윤채원', contact: '010-****-6627', region: '경기 수원', budget: '1억 5천 ~ 2억', store: '', message: '영통 쪽 후보 점포가 있는데 상권 검토 부탁드립니다.', source: 'mobileBar', device: '모바일', status: '상담예약', createdAt: ago(70), memo: '현장 동행 일정 조율 중.' },
    { id: 'q005', type: 'customer', name: '임시우', contact: '010-****-0459', region: '', budget: '', store: '신촌연세로점', message: '지갑을 두고 온 것 같아요. 12월 14일 저녁 9시쯤입니다.', source: 'header', device: 'PC', status: '종료', createdAt: ago(98), memo: '매장 보관 확인, 수령 완료.' },
    { id: 'q004', type: 'franchise', name: '한예린', contact: '010-****-8830', region: '대구 수성', budget: '1억 ~ 1억 5천', store: '', message: '대구 지역 출점 계획이 있는지 궁금합니다.', source: 'franchisePage', device: 'PC', status: '종료', createdAt: ago(130), memo: '해당 지역 상권 보류. 추후 재연락.' },
    { id: 'q003', type: 'customer', name: '오지훈', contact: '010-****-2215', region: '', budget: '', store: '동탄센트럴점', message: '마이크 한 개가 소리가 작아요.', source: 'storeDetail', device: '모바일', status: '종료', createdAt: ago(150), memo: '점주 전달, 교체 완료.' },
    { id: 'q002', type: 'franchise', name: '서유나', contact: '010-****-4471', region: '경기 화성', budget: '2억 이상', store: '', message: '동탄 2신도시 상가 분양받았습니다. 입점 상담 원합니다.', source: 'mobileBar', device: '모바일', status: '연락완료', createdAt: ago(160), memo: '' }
  ];

  // 문의 버튼별 클릭·접수 — 리뉴얼 전후를 비교할 '기준값'
  const stats = {
    clicks: { hero: 152, header: 118, floating: 84, mobileBar: 266, storeDetail: 61, franchisePage: 97 },
    submits: { hero: 12, header: 9, floating: 7, mobileBar: 31, storeDetail: 6, franchisePage: 11 }
  };

  window.SEED = { stores, prices, notices, faqs, inquiries, stats, version: 4 };
})();
