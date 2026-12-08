/* 가상 시드 데이터 — 실제 회사·브랜드·인물·연락처와 무관합니다. */
(function () {
  const DAY = 86400000;
  function d(offsetDays, hh, mm) {
    const t = new Date();
    t.setHours(hh || 10, mm || 0, 0, 0);
    return new Date(t.getTime() + offsetDays * DAY).toISOString();
  }
  function ymd(offsetDays) {
    const t = new Date(Date.now() + offsetDays * DAY);
    // 일요일은 휴무라 월요일로 민다
    if (t.getDay() === 0) t.setTime(t.getTime() + DAY);
    const p = (n) => String(n).padStart(2, '0');
    return t.getFullYear() + '-' + p(t.getMonth() + 1) + '-' + p(t.getDate());
  }

  const COMPANY = {
    name: '세움모터스',
    suffix: '(가칭)',
    slogan: '가까운 전시장에서, 믿을 수 있는 출고까지',
    founded: '2026',
  };

  const MODELS = [
    { id: 'arden', name: 'ARDEN', segment: '준대형 세단', body: 'sedan', fuel: ['가솔린', '하이브리드'], price: 4450, color: '#1f2a37',
      colors: ['#1f2a37', '#e8e6e1', '#6b1f2a', '#8b939c'], isNew: false,
      tagline: '조용하고 넉넉한 실내, 장거리 출장에 맞춘 세단',
      highlights: ['뒷좌석 리클라이닝 · 독립 공조', '차로 유지 보조 · 고속도로 주행 보조', '흡차음 이중 유리'],
      specs: { '전장': '5,010mm', '파워트레인': '2.5 가솔린 / 1.6 하이브리드', '복합연비': '11.2 ~ 16.1km/ℓ', '승차 인원': '5인' } },
    { id: 'elan', name: 'ELAN', segment: '중형 세단', body: 'sedan', fuel: ['가솔린', '하이브리드', 'LPG'], price: 3280, color: '#34557f',
      colors: ['#34557f', '#f1efe9', '#2b2f36', '#9a3b2e'], isNew: true,
      tagline: '첫 패밀리카로 가장 많이 찾는 중형 세단',
      highlights: ['12.3인치 통합 디스플레이', '후측방 충돌 방지 보조', '트림별 LPG 선택 가능'],
      specs: { '전장': '4,910mm', '파워트레인': '2.0 가솔린 / 1.6 하이브리드 / 2.0 LPG', '복합연비': '12.4 ~ 18.0km/ℓ', '승차 인원': '5인' } },
    { id: 'terra', name: 'TERRA', segment: '중형 SUV', body: 'suv', fuel: ['가솔린', '하이브리드', '디젤'], price: 3690, color: '#4f6656',
      colors: ['#4f6656', '#f1efe9', '#2b2f36', '#7a6a55'], isNew: false,
      tagline: '주말 캠핑부터 출퇴근까지, 가장 무난한 SUV',
      highlights: ['2열 폴딩 시 1,700ℓ 적재', '사륜구동 선택 가능', '전동 트렁크 · 스마트 키'],
      specs: { '전장': '4,800mm', '파워트레인': '2.5 가솔린 / 1.6 하이브리드 / 2.2 디젤', '복합연비': '10.8 ~ 15.3km/ℓ', '승차 인원': '5인 / 7인' } },
    { id: 'terramax', name: 'TERRA MAX', segment: '대형 SUV', body: 'suv', fuel: ['가솔린', '하이브리드'], price: 4980, color: '#262b33',
      colors: ['#262b33', '#e8e6e1', '#3d4a5c', '#5b4636'], isNew: true,
      tagline: '3열까지 여유로운 대가족 SUV',
      highlights: ['3열 성인 착석 가능', '2열 독립 시트 패키지', '트레일러 견인 패키지'],
      specs: { '전장': '5,050mm', '파워트레인': '3.5 가솔린 / 1.6 하이브리드', '복합연비': '8.9 ~ 13.6km/ℓ', '승차 인원': '6인 / 7인' } },
    { id: 'pico', name: 'PICO', segment: '소형 해치백', body: 'hatch', fuel: ['가솔린'], price: 2190, color: '#b4533c',
      colors: ['#b4533c', '#f1efe9', '#34557f', '#d9b44a'], isNew: false,
      tagline: '좁은 골목도 편한 첫 차, 도심형 해치백',
      highlights: ['회전 반경 5.1m', '후방 주차 보조 · 360도 카메라', '사회초년생 할부 프로그램'],
      specs: { '전장': '4,120mm', '파워트레인': '1.6 가솔린', '복합연비': '14.2km/ℓ', '승차 인원': '5인' } },
    { id: 'volta5', name: 'VOLTA 5', segment: '전기 SUV', body: 'suv', fuel: ['전기'], price: 4870, color: '#8aa0b6',
      colors: ['#8aa0b6', '#f1efe9', '#262b33', '#4f6656'], isNew: true,
      tagline: '한 번 충전으로 넉넉하게, 패밀리 전기 SUV',
      highlights: ['초급속 충전 10→80% 약 20분(가상 수치)', '실내 V2L 전원 공급', '보조금 적용 상담 가능'],
      specs: { '전장': '4,690mm', '파워트레인': '전기 모터 160kW', '1회 충전 주행거리': '최대 480km(가상 수치)', '승차 인원': '5인' } },
    { id: 'volta3', name: 'VOLTA 3', segment: '전기 해치백', body: 'hatch', fuel: ['전기'], price: 3590, color: '#d8d3c6',
      colors: ['#d8d3c6', '#34557f', '#b4533c', '#262b33'], isNew: false,
      tagline: '출퇴근 전용으로 가볍게, 도심형 전기차',
      highlights: ['완속 충전 약 6시간(가상 수치)', '원페달 주행 모드', '지자체 보조금 안내'],
      specs: { '전장': '4,200mm', '파워트레인': '전기 모터 100kW', '1회 충전 주행거리': '최대 350km(가상 수치)', '승차 인원': '5인' } },
    { id: 'carno', name: 'CARNO', segment: '미니밴', body: 'van', fuel: ['가솔린', '하이브리드', '디젤'], price: 4120, color: '#5f6873',
      colors: ['#5f6873', '#f1efe9', '#262b33', '#34557f'], isNew: false,
      tagline: '9인승까지, 사업장과 대가족을 위한 미니밴',
      highlights: ['양측 전동 슬라이딩 도어', '9인승 · 11인승 구성', '법인 리스 상담'],
      specs: { '전장': '5,150mm', '파워트레인': '3.5 가솔린 / 1.6 하이브리드 / 2.2 디젤', '복합연비': '9.1 ~ 13.5km/ℓ', '승차 인원': '7 · 9 · 11인' } },
  ];

  const HOURS = '평일 09:00–19:00 · 토 10:00–17:00 · 일 휴무';

  const BRANCHES = [
    { id: 'gangnam', name: '강남 전시장', kind: '플래그십 전시장', region: '서울', area: '서울 강남구 일대', x: 104, y: 100, hours: HOURS,
      services: ['시승', '구매 상담', '출고 센터', '법인 상담'], testDrive: ['arden', 'elan', 'terra', 'terramax', 'volta5', 'carno'], parking: '건물 내 30대', staff: ['박서연', '이도현', '최윤아'], visible: true,
      intro: '전 차종을 실물로 전시하고, 주력 6개 차종의 시승차를 운영하는 본사 직영 전시장입니다.' },
    { id: 'mapo', name: '마포 전시장', kind: '전시장', region: '서울', area: '서울 마포구 일대', x: 90, y: 94, hours: HOURS,
      services: ['시승', '구매 상담'], testDrive: ['elan', 'pico', 'volta3'], parking: '인근 제휴 주차장', staff: ['정하은', '김태윤'], visible: true,
      intro: '도심형 차종 위주로 상담하는 전시장입니다. 퇴근 후 방문 상담이 많습니다.' },
    { id: 'songpa', name: '송파 전시장', kind: '전시장', region: '서울', area: '서울 송파구 일대', x: 112, y: 104, hours: HOURS,
      services: ['시승', '구매 상담', '전기차 상담'], testDrive: ['volta5', 'volta3', 'terramax'], parking: '전용 15대', staff: ['한지민', '오세훈'], visible: true,
      intro: '전기차 전담 상담사가 상주하며 충전·보조금 안내를 함께 해드립니다.' },
    { id: 'goyang', name: '고양 전시장', kind: '전시장', region: '경기', area: '경기 고양시 일대', x: 90, y: 92, hours: HOURS,
      services: ['시승', '구매 상담', '출고 센터'], testDrive: ['terra', 'terramax', 'carno'], parking: '전용 40대', staff: ['윤재희', '서민호'], visible: true,
      intro: '넓은 출고장을 갖춘 경기 북부 거점 전시장입니다.' },
    { id: 'bundang', name: '분당 전시장', kind: '전시장', region: '경기', area: '경기 성남시 일대', x: 110, y: 118, hours: HOURS,
      services: ['시승', '구매 상담', '법인 상담'], testDrive: ['arden', 'elan', 'volta5'], parking: '건물 내 25대', staff: ['강수빈', '임도윤'], visible: true,
      intro: '세단·SUV 비교 시승을 많이 찾는 전시장입니다.' },
    { id: 'suwon', name: '수원 대리점', kind: '대리점', region: '경기', area: '경기 수원시 일대', x: 98, y: 132, hours: HOURS,
      services: ['시승', '구매 상담'], testDrive: ['elan', 'pico'], parking: '전용 12대', staff: ['조예린', '배준서'], visible: true,
      intro: '가족 단위 고객이 많은 생활권 대리점입니다.' },
    { id: 'incheon', name: '인천 전시장', kind: '전시장', region: '인천', area: '인천 연수구 일대', x: 78, y: 108, hours: HOURS,
      services: ['시승', '구매 상담', '출고 센터'], testDrive: ['carno', 'terra', 'elan'], parking: '전용 35대', staff: ['신유나', '홍지후'], visible: true,
      intro: '미니밴·SUV 상담이 많은 서해권 거점입니다.' },
    { id: 'daejeon', name: '대전 전시장', kind: '전시장', region: '대전·충청', area: '대전 서구 일대', x: 132, y: 202, hours: HOURS,
      services: ['시승', '구매 상담', '법인 상담'], testDrive: ['arden', 'elan', 'carno'], parking: '전용 20대', staff: ['문서진', '양하준'], visible: true,
      intro: '충청권 고객과 법인 차량 상담을 맡고 있는 거점 전시장입니다.' },
    { id: 'daegu', name: '대구 전시장', kind: '전시장', region: '대구·경북', area: '대구 수성구 일대', x: 208, y: 238, hours: HOURS,
      services: ['시승', '구매 상담', '전기차 상담'], testDrive: ['volta5', 'volta3', 'arden'], parking: '전용 18대', staff: ['권나연', '유시우'], visible: true,
      intro: '영남 내륙권 첫 전시장으로, 전기차 시승차를 상시 보유합니다.' },
    { id: 'busan', name: '부산 전시장', kind: '전시장', region: '부산·경남', area: '부산 해운대구 일대', x: 236, y: 300, hours: HOURS,
      services: ['시승', '구매 상담', '출고 센터'], testDrive: ['terra', 'terramax', 'volta5', 'pico'], parking: '전용 30대', staff: ['노은채', '하건우'], visible: true,
      intro: '동남권 출고 센터를 함께 운영하는 거점 전시장입니다.' },
    { id: 'gwangju', name: '광주 대리점', kind: '대리점', region: '광주·전라', area: '광주 서구 일대', x: 86, y: 290, hours: HOURS,
      services: ['시승', '구매 상담'], testDrive: ['elan', 'terra', 'volta3'], parking: '전용 10대', staff: ['장서윤', '전민재'], visible: false,
      intro: '2027년 1분기 개점 예정인 대리점입니다. (관리자 화면에서 공개 전환 가능)' },
  ];

  /* 오늘 접수 건: 지금으로부터 N분 전(자정을 넘기지 않게 오늘 00:05 이후로 고정) */
  function minsAgo(n) {
    const midnight = new Date(); midnight.setHours(0, 5, 0, 0);
    return new Date(Math.max(Date.now() - n * 60000, midnight.getTime() + (180 - n))).toISOString();
  }

  /* 접수번호는 아래에서 '접수일(MMDD)+그날 순번'으로 매긴다 → R-1207-01 */
  const LEADS = [
    { type: '시승', model: 'terra', branch: 'gangnam', date: ymd(2), time: '14:00', name: '김민준', phone: '010-2381-4821', status: '방문 예정', assignee: '박서연', memo: '사륜구동 트림 희망. 아이 카시트 장착 여부 문의.', createdAt: d(-6, 11, 20), source: '홈페이지' },
    { type: '구매 상담', model: 'volta5', branch: 'songpa', date: ymd(1), time: '11:00', name: '이서윤', phone: '010-5512-0937', status: '연락 완료', assignee: '한지민', memo: '보조금·충전기 설치 안내 요청.', createdAt: d(-5, 15, 2), source: '홈페이지' },
    { type: '시승', model: 'elan', branch: 'mapo', date: ymd(3), time: '17:00', name: '박지호', phone: '010-7720-3314', status: '접수', assignee: '', memo: '', createdAt: d(-1, 20, 41), source: '홈페이지' },
    { type: '견적 문의', model: 'carno', branch: 'incheon', date: ymd(4), time: '10:00', name: '최하린', phone: '010-9034-6628', status: '접수', assignee: '', memo: '', createdAt: minsAgo(75), source: 'SNS 링크' },
    { type: '시승', model: 'arden', branch: 'bundang', date: ymd(-2), time: '15:00', name: '정우진', phone: '010-4410-7745', status: '완료', assignee: '강수빈', memo: '시승 후 하이브리드 트림 견적 발송.', createdAt: d(-9, 10, 5), source: '홈페이지' },
    { type: '시승', model: 'terramax', branch: 'goyang', date: ymd(1), time: '13:00', name: '강예은', phone: '010-3208-1190', status: '방문 예정', assignee: '윤재희', memo: '7인승 3열 착석 확인 희망.', createdAt: d(-4, 18, 30), source: '홈페이지' },
    { type: '구매 상담', model: 'pico', branch: 'suwon', date: ymd(2), time: '16:00', name: '윤도윤', phone: '010-6641-2087', status: '접수', assignee: '', memo: '', createdAt: minsAgo(40), source: '홈페이지' },
    { type: '시승', model: 'volta5', branch: 'daegu', date: ymd(5), time: '11:00', name: '한소율', phone: '010-8125-5503', status: '연락 완료', assignee: '권나연', memo: '장거리 주행거리 체감 시승 원함.', createdAt: d(-2, 14, 15), source: 'SNS 링크' },
    { type: '시승', model: 'terra', branch: 'busan', date: ymd(1), time: '10:00', name: '오시우', phone: '010-2276-9912', status: '방문 예정', assignee: '노은채', memo: '', createdAt: d(-3, 12, 0), source: '홈페이지' },
    { type: '견적 문의', model: 'arden', branch: 'daejeon', date: ymd(3), time: '14:00', name: '서지안', phone: '010-5073-4466', status: '취소', assignee: '문서진', memo: '일정 변경으로 고객 요청 취소.', createdAt: d(-7, 16, 22), source: '홈페이지' },
    { type: '시승', model: 'elan', branch: 'gangnam', date: ymd(1), time: '14:00', name: '임채원', phone: '010-9981-3027', status: '접수', assignee: '', memo: '', createdAt: minsAgo(3), source: '홈페이지', mine: true },
    { type: '구매 상담', model: 'volta3', branch: 'mapo', date: ymd(-1), time: '18:00', name: '조현우', phone: '010-1450-8873', status: '완료', assignee: '정하은', memo: '출퇴근 전용 차량 상담 완료, 계약 검토 중.', createdAt: d(-8, 19, 40), source: '홈페이지' },
  ];
  // 접수일+순번: 접수 시각 순으로 정렬해 같은 날 안에서 01, 02 … 를 붙인다
  const p2 = (n) => String(n).padStart(2, '0');
  const perDay = {};
  LEADS.slice().sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt)).forEach((l) => {
    const t = new Date(l.createdAt);
    const key = p2(t.getMonth() + 1) + p2(t.getDate());
    perDay[key] = (perDay[key] || 0) + 1;
    l.id = 'R-' + key + '-' + p2(perDay[key]);
  });
  const MY_LEADS = LEADS.filter((l) => l.mine).map((l) => { delete l.mine; return l.id; });

  /* SNS 게시물 — channel: ig(인스타그램) · yt(유튜브) · blog(블로그) */
  const POSTS = [
    { id: 'p1', channel: 'ig', title: '강남 전시장 오픈 첫 주말', text: '주말 동안 방문해 주신 고객님들 감사합니다. 시승 대기 없이 바로 타보실 수 있도록 시승차를 늘렸어요.', model: 'elan', at: d(-1, 18, 0), likes: 214, visible: true, pinned: true },
    { id: 'p2', channel: 'yt', title: 'TERRA MAX 3열, 성인이 앉아보면?', text: '키 180cm 직원이 3열에 직접 앉아 봤습니다. 2열 독립 시트 패키지 구성도 함께 보여드려요.', model: 'terramax', at: d(-2, 12, 0), likes: 1380, visible: true, pinned: false },
    { id: 'p3', channel: 'blog', title: '전기차 보조금, 지역마다 얼마나 다를까', text: '지자체별 보조금 접수 방식과 출고 순서를 쉽게 정리했어요. 상담 전에 읽어 두시면 대화가 빨라집니다.', model: 'volta5', at: d(-3, 9, 30), likes: 96, visible: true, pinned: false },
    { id: 'p4', channel: 'ig', title: '출고 고객 인터뷰 — 첫 패밀리카', text: '아이가 태어나며 첫 차를 바꾸신 고객님의 출고 현장. 카시트 장착까지 함께 도와드렸어요.', model: 'terra', at: d(-4, 17, 0), likes: 187, visible: true, pinned: false },
    { id: 'p5', channel: 'yt', title: 'PICO 골목 주차 실전 테스트', text: '좁은 주택가 골목에서 360도 카메라로 주차해 봤습니다. 사회초년생 첫 차 고민 중이라면 참고하세요.', model: 'pico', at: d(-6, 20, 0), likes: 842, visible: true, pinned: false },
    { id: 'p6', channel: 'blog', title: '법인 리스 vs 구매, 무엇이 유리할까', text: '사업자 고객이 가장 많이 묻는 질문. 비용 처리 관점에서 차이를 비교했습니다. 세부 조건은 상담 시 안내드려요.', model: 'carno', at: d(-8, 10, 0), likes: 64, visible: true, pinned: false },
    { id: 'p7', channel: 'ig', title: '송파 전시장 전기차 충전 체험존', text: '충전 커넥터를 직접 꽂아보고 충전 속도를 체감해 보세요. 평일 오후에 한산합니다.', model: 'volta3', at: d(-10, 15, 0), likes: 151, visible: true, pinned: false },
    { id: 'p8', channel: 'yt', title: 'ARDEN 뒷좌석 시승기', text: '대표님 차로 많이 찾으시는 ARDEN, 뒷좌석에서 느껴지는 승차감을 영상으로 담았습니다.', model: 'arden', at: d(-12, 11, 0), likes: 2105, visible: false, pinned: false },
  ];

  /* 아직 홈페이지에 안 들어온 'SNS에 새로 올라온 글' — 관리자 화면의 '새 글 확인'으로 들어온다 */
  const SNS_QUEUE = [
    { id: 'q1', channel: 'ig', title: '12월 시승 이벤트 안내', text: '이번 달 시승 고객께 겨울용 차량 관리 키트를 드립니다. 자세한 조건은 전시장에서 확인해 주세요.', model: 'terra' },
    { id: 'q2', channel: 'yt', title: 'VOLTA 5 겨울철 주행거리, 직접 재봤습니다', text: '영하의 아침 출근길, 실제 주행 가능 거리가 얼마나 줄어드는지 측정해 봤어요.', model: 'volta5' },
    { id: 'q3', channel: 'blog', title: '시승 전에 챙기면 좋은 체크리스트 7가지', text: '운전면허증, 동승자, 주행 코스… 시승 30분을 알차게 쓰는 방법을 정리했습니다.', model: 'elan' },
    { id: 'q4', channel: 'ig', title: '부산 전시장 출고 센터 공개', text: '새 차를 처음 만나는 공간을 공개합니다. 출고 세리머니 예약도 가능해요.', model: 'carno' },
  ];

  /* 게시물 성격별 썸네일 장면 — 실사 이미지가 images.js 에 등록되면 그 사진이 우선 */
  const SCENES = { p1: 'showroom', p2: 'interior', p3: 'evplug', p4: 'delivery', p5: 'street', p6: 'office', p7: 'charging', p8: 'rearseat',
    q1: 'event', q2: 'winter', q3: 'flatlay', q4: 'unveil' };
  POSTS.concat(SNS_QUEUE).forEach((p) => { p.scene = SCENES[p.id]; });

  const SNS = {
    channels: {
      ig: { name: '인스타그램', connected: true },
      yt: { name: '유튜브', connected: true },
      blog: { name: '블로그', connected: true },
    },
    autoPublish: true,
    showOnHome: 6,
    lastSync: d(0, 8, 0),
  };

  window.DEMO_SEED = function () {
    return JSON.parse(JSON.stringify({
      company: COMPANY, models: MODELS, branches: BRANCHES, leads: LEADS,
      posts: POSTS, snsQueue: SNS_QUEUE, sns: SNS, myLeads: MY_LEADS,
    }));
  };
})();
