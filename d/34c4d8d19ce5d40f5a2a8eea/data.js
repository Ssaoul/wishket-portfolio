/* 크레인잇다 — 제안용 시안 가상 시드 데이터. 실존 인물·회사와 무관합니다. */
window.SEED = {
  me: { driver: 'd1', biz: 'b1' },

  regions: ['서울', '부산', '대구', '인천', '광주', '대전', '울산', '세종', '경기', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'],
  equips: ['카고크레인', '하이드로크레인', '크롤러크레인', '타워크레인'],
  licenses: ['건설기계조종사면허(기중기)', '기중기운전기능사', '타워크레인운전기능사', '이동식크레인 조종교육 이수', '화물운송종사 자격'],

  drivers: [
    { id: 'd1', name: '김도현', birth: 1986, base: '경기 화성시', regions: ['경기', '서울', '인천'], equip: '하이드로크레인', tons: [25, 50], license: ['건설기계조종사면허(기중기)', '기중기운전기능사'], years: 11, wage: 480000, avail: '평일·주말', ownEquip: true, rating: 4.8, jobs: 46, status: 'approved', joined: '2026-09-02',
      intro: '물류센터·공장 철골 양중 위주로 일해 왔습니다. 신호수와 사전 협의를 꼼꼼히 하는 편입니다.',
      career: [ { period: '2021 ~ 현재', text: '수도권 물류센터 신축 현장 철골·패널 양중 (50t)' }, { period: '2017 ~ 2021', text: '반도체 공장 증축 설비 반입 보조 (25t)' }, { period: '2015 ~ 2017', text: '중장비 임대업체 소속 기사' } ] },
    { id: 'd2', name: '박성민', birth: 1979, base: '경남 창원시', regions: ['경남', '부산', '울산'], equip: '크롤러크레인', tons: [80, 200], license: ['건설기계조종사면허(기중기)'], years: 19, wage: 650000, avail: '평일', ownEquip: false, rating: 4.9, jobs: 112, status: 'approved', joined: '2026-08-21',
      intro: '조선소·플랜트 대형 블록 인양 경험이 많습니다. 장기 현장 선호합니다.',
      career: [ { period: '2016 ~ 현재', text: '조선소 블록 탑재 및 플랜트 모듈 인양 (150t)' }, { period: '2007 ~ 2016', text: '교량 상판 거치 공사 크롤러 운전' } ] },
    { id: 'd3', name: '이준호', birth: 1990, base: '경기 평택시', regions: ['경기', '충남', '세종'], equip: '하이드로크레인', tons: [50, 100], license: ['건설기계조종사면허(기중기)', '기중기운전기능사'], years: 8, wage: 520000, avail: '평일·주말', ownEquip: true, rating: 4.7, jobs: 39, status: 'approved', joined: '2026-09-15',
      intro: '평택·아산 산업단지 위주로 활동합니다. 야간 작업 가능합니다.',
      career: [ { period: '2020 ~ 현재', text: '산업단지 공장 설비 반입·철골 양중 (100t)' }, { period: '2018 ~ 2020', text: '아파트 신축 현장 거푸집 양중 (50t)' } ] },
    { id: 'd4', name: '최영수', birth: 1975, base: '대구 달서구', regions: ['대구', '경북'], equip: '카고크레인', tons: [5, 25], license: ['건설기계조종사면허(기중기)', '화물운송종사 자격'], years: 22, wage: 380000, avail: '평일·주말', ownEquip: true, rating: 4.6, jobs: 154, status: 'approved', joined: '2026-08-11',
      intro: '자재 상하차, 조경수 식재, 간판 설치까지 소형 현장 다 다닙니다.',
      career: [ { period: '2010 ~ 현재', text: '카고크레인 자차 운영 — 자재 상하차·조경수 식재' }, { period: '2004 ~ 2010', text: '철강 유통사 상하차 기사' } ] },
    { id: 'd5', name: '정우진', birth: 1993, base: '서울 강서구', regions: ['서울', '경기', '인천'], equip: '카고크레인', tons: [5, 15], license: ['건설기계조종사면허(기중기)'], years: 5, wage: 350000, avail: '주말', ownEquip: true, rating: 4.5, jobs: 27, status: 'approved', joined: '2026-10-03',
      intro: '도심 좁은 골목 현장 경험이 많습니다. 주말 위주로 가능합니다.',
      career: [ { period: '2022 ~ 현재', text: '도심 리모델링 현장 자재 양중 (10t 카고)' }, { period: '2021 ~ 2022', text: '인테리어 자재 배송·상하차' } ] },
    { id: 'd6', name: '한상철', birth: 1982, base: '충북 청주시', regions: ['충북', '충남', '대전', '세종'], equip: '타워크레인', tons: [10, 12], license: ['타워크레인운전기능사'], years: 14, wage: 560000, avail: '평일', ownEquip: false, rating: 4.8, jobs: 18, status: 'approved', joined: '2026-09-28',
      intro: '아파트 신축 현장 장기 근무를 찾고 있습니다. 무사고 이력 유지 중입니다.',
      career: [ { period: '2015 ~ 현재', text: '공동주택 신축 현장 타워크레인 운전 (T-type 12t)' }, { period: '2012 ~ 2015', text: '타워크레인 설치·해체 보조' } ] },
    { id: 'd7', name: '윤태경', birth: 1988, base: '광주 광산구', regions: ['광주', '전남', '전북'], equip: '하이드로크레인', tons: [25, 70], license: ['건설기계조종사면허(기중기)', '기중기운전기능사'], years: 10, wage: 470000, avail: '평일·주말', ownEquip: true, rating: 4.7, jobs: 51, status: 'approved', joined: '2026-09-09',
      intro: '태양광·풍력 구조물 설치 현장 경험이 있습니다.',
      career: [ { period: '2019 ~ 현재', text: '신재생 발전 구조물 설치 현장 (70t)' }, { period: '2016 ~ 2019', text: '농공단지 창고 신축 철골 양중' } ] },
    { id: 'd8', name: '강민석', birth: 1984, base: '부산 강서구', regions: ['부산', '경남'], equip: '하이드로크레인', tons: [50, 120], license: ['건설기계조종사면허(기중기)'], years: 13, wage: 580000, avail: '평일·주말', ownEquip: true, rating: 4.9, jobs: 73, status: 'approved', joined: '2026-08-30',
      intro: '항만 컨테이너 야드, 물류창고 현장 위주입니다.',
      career: [ { period: '2018 ~ 현재', text: '항만 배후단지 물류창고 철골 양중 (120t)' }, { period: '2013 ~ 2018', text: '선박 기자재 하역 현장' } ] },
    { id: 'd9', name: '오현우', birth: 1995, base: '강원 원주시', regions: ['강원', '경기', '충북'], equip: '카고크레인', tons: [5, 25], license: ['건설기계조종사면허(기중기)'], years: 4, wage: 340000, avail: '평일·주말', ownEquip: true, rating: 4.4, jobs: 19, status: 'approved', joined: '2026-10-19',
      intro: '전원주택 목조 골조, 조립식 주택 설치 경험 있습니다.',
      career: [ { period: '2022 ~ 현재', text: '전원주택·모듈러 주택 설치 현장 (25t 카고)' } ] },
    { id: 'd10', name: '서재훈', birth: 1980, base: '인천 서구', regions: ['인천', '서울', '경기'], equip: '크롤러크레인', tons: [50, 150], license: ['건설기계조종사면허(기중기)', '기중기운전기능사'], years: 17, wage: 620000, avail: '평일', ownEquip: false, rating: 4.8, jobs: 64, status: 'approved', joined: '2026-09-05',
      intro: '파일 항타·지하철 정거장 개착 공사 경험이 있습니다.',
      career: [ { period: '2014 ~ 현재', text: '토목 현장 크롤러 운전 — 흙막이·파일 작업' }, { period: '2009 ~ 2014', text: '교량 공사 거더 거치 보조' } ] },
    { id: 'd11', name: '문지환', birth: 1991, base: '제주 제주시', regions: ['제주'], equip: '하이드로크레인', tons: [25, 50], license: ['건설기계조종사면허(기중기)'], years: 7, wage: 500000, avail: '평일·주말', ownEquip: true, rating: 4.6, jobs: 33, status: 'approved', joined: '2026-10-07',
      intro: '제주 전 지역 출장 가능합니다. 숙박형 리조트 현장 경험 있습니다.',
      career: [ { period: '2020 ~ 현재', text: '리조트·상가 신축 현장 철골 양중 (50t)' } ] },
    { id: 'd12', name: '신동욱', birth: 1987, base: '대전 유성구', regions: ['대전', '세종', '충남'], equip: '카고크레인', tons: [10, 25], license: ['건설기계조종사면허(기중기)'], years: 9, wage: 400000, avail: '평일·주말', ownEquip: true, rating: 0, jobs: 0, status: 'pending', joined: '2026-12-08',
      intro: '플랫폼에 처음 가입했습니다. 연구단지 장비 반입 경험이 있습니다.',
      career: [ { period: '2018 ~ 현재', text: '연구시설 장비 반입·자재 상하차 (25t 카고)' } ] },
    { id: 'd13', name: '배승호', birth: 1983, base: '울산 남구', regions: ['울산', '경북', '경남'], equip: '크롤러크레인', tons: [100, 250], license: ['건설기계조종사면허(기중기)'], years: 15, wage: 700000, avail: '평일', ownEquip: false, rating: 0, jobs: 0, status: 'pending', joined: '2026-12-09',
      intro: '석유화학 플랜트 정기보수 현장 다수 경험.',
      career: [ { period: '2012 ~ 현재', text: '석유화학 플랜트 정기보수 대형 인양 (250t)' } ] }
  ],

  bizs: [
    { id: 'b1', name: '하늘터건설', owner: '조민재', bizNo: '214-81-0****', type: '종합건설 · 철골공사', region: '경기 수원시', status: 'pending', resubmit: true, certFile: '사업자등록증_하늘터건설(대표자변경).pdf', submitted: '2026-12-08', reason: '' },
    { id: 'b2', name: '바른토목', owner: '임재석', bizNo: '317-86-0****', type: '토목공사', region: '충남 천안시', status: 'approved', certFile: '사업자등록증.jpg', submitted: '2026-10-11', reason: '' },
    { id: 'b3', name: '동남플랜트', owner: '황보영', bizNo: '612-81-1****', type: '플랜트 설비', region: '경남 김해시', status: 'approved', certFile: '등록증_동남.pdf', submitted: '2026-09-20', reason: '' },
    { id: 'b4', name: '새길조경', owner: '노경아', bizNo: '503-23-4****', type: '조경공사', region: '대구 수성구', status: 'approved', certFile: '사업자등록증.png', submitted: '2026-10-02', reason: '' },
    { id: 'b5', name: '온누리물류', owner: '권태호', bizNo: '135-87-2****', type: '창고·물류', region: '경기 이천시', status: 'approved', certFile: '사업자등록증.pdf', submitted: '2026-09-14', reason: '' },
    { id: 'b6', name: '단단하우징', owner: '유하린', bizNo: '224-15-7****', type: '주택 신축', region: '강원 춘천시', status: 'pending', certFile: '등록증_스캔.jpg', submitted: '2026-12-09', reason: '' },
    { id: 'b7', name: '서해철강', owner: '남궁현', bizNo: '131-81-5****', type: '철강 유통', region: '인천 남동구', status: 'approved', certFile: '사업자등록증.pdf', submitted: '2026-08-29', reason: '' },
    { id: 'b8', name: '빛고을에너지', owner: '송유진', bizNo: '410-86-3****', type: '태양광 설비', region: '광주 북구', status: 'approved', certFile: '등록증.pdf', submitted: '2026-10-21', reason: '' },
    { id: 'b9', name: '한빛인테리어', owner: '전소라', bizNo: '109-12-8****', type: '실내건축', region: '서울 마포구', status: 'rejected', certFile: '사진_흐림.jpg', submitted: '2026-12-01', reason: '등록증 사진이 흐려 사업자번호 확인이 어렵습니다. 다시 촬영해 주세요.' },
    { id: 'b10', name: '탐라종합건설', owner: '고은비', bizNo: '616-81-6****', type: '종합건설', region: '제주 서귀포시', status: 'approved', certFile: '사업자등록증.pdf', submitted: '2026-10-30', reason: '' }
  ],

  requests: [
    { id: 'r1', bizId: 'b5', region: '경기', city: '이천시', date: '2026-12-12', days: 2, equip: '하이드로크레인', ton: 50, task: '물류창고 지붕 샌드위치 패널 양중', wage: 500000, prefDriver: 'd1', driverId: 'd1', status: 'matched', created: '2026-12-06' },
    { id: 'r2', bizId: 'b2', region: '충남', city: '아산시', date: '2026-12-15', days: 3, equip: '하이드로크레인', ton: 70, task: '공장 증축 철골 보 거치', wage: 540000, prefDriver: null, driverId: null, status: 'requested', created: '2026-12-08' },
    { id: 'r3', bizId: 'b3', region: '경남', city: '김해시', date: '2026-12-18', days: 5, equip: '크롤러크레인', ton: 150, task: '플랜트 모듈 인양 및 거치', wage: 680000, prefDriver: 'd2', driverId: null, status: 'requested', created: '2026-12-09' },
    { id: 'r4', bizId: 'b4', region: '대구', city: '수성구', date: '2026-12-11', days: 1, equip: '카고크레인', ton: 15, task: '아파트 단지 조경수(소나무) 식재', wage: 380000, prefDriver: 'd4', driverId: 'd4', status: 'confirmed', created: '2026-12-03' },
    { id: 'r5', bizId: 'b7', region: '인천', city: '남동구', date: '2026-12-10', days: 1, equip: '카고크레인', ton: 10, task: '철근 묶음 상하차', wage: 350000, prefDriver: null, driverId: 'd5', status: 'confirmed', created: '2026-12-04' },
    { id: 'r6', bizId: 'b8', region: '전남', city: '나주시', date: '2026-12-16', days: 2, equip: '하이드로크레인', ton: 50, task: '태양광 구조물 자재 양중', wage: 470000, prefDriver: null, driverId: null, status: 'requested', created: '2026-12-09' },
    { id: 'r7', bizId: 'b10', region: '제주', city: '서귀포시', date: '2026-11-27', days: 2, equip: '하이드로크레인', ton: 50, task: '리조트 부속동 철골 양중', wage: 520000, prefDriver: 'd11', driverId: 'd11', status: 'done', created: '2026-11-20' },
    { id: 'r8', bizId: 'b5', region: '경기', city: '여주시', date: '2026-11-25', days: 1, equip: '하이드로크레인', ton: 25, task: '랙(선반) 설비 반입', wage: 450000, prefDriver: null, driverId: 'd1', status: 'done', created: '2026-11-18' },
    { id: 'r9', bizId: 'b2', region: '세종', city: '연기면', date: '2026-12-20', days: 1, equip: '카고크레인', ton: 25, task: '배수관 자재 하차 및 배치', wage: 400000, prefDriver: null, driverId: null, status: 'requested', created: '2026-12-09' },
    { id: 'r10', bizId: 'b3', region: '부산', city: '강서구', date: '2026-12-14', days: 2, equip: '하이드로크레인', ton: 100, task: '물류센터 트러스 거치', wage: 600000, prefDriver: 'd8', driverId: 'd8', status: 'matched', created: '2026-12-07' },
    { id: 'r11', bizId: 'b7', region: '서울', city: '구로구', date: '2026-12-02', days: 1, equip: '카고크레인', ton: 10, task: '상가 리모델링 자재 양중', wage: 360000, prefDriver: null, driverId: 'd5', status: 'done', created: '2026-11-28' },
    { id: 'r12', bizId: 'b1', region: '경기', city: '수원시', date: '2026-11-21', days: 1, equip: '카고크레인', ton: 25, task: '철골 부자재 상하차', wage: 400000, prefDriver: null, driverId: 'd9', status: 'done', rated: 5, created: '2026-11-17' },
    { id: 'r13', bizId: 'b1', region: '경기', city: '화성시', date: '2026-12-11', days: 2, equip: '하이드로크레인', ton: 50, task: '공장 증축 H빔 양중', wage: 500000, prefDriver: null, driverId: 'd3', status: 'confirmed', created: '2026-12-02' }
  ],

  logs: [
    { t: '2026-12-09 10:12', who: '관리자', text: '배승호 기사 가입 신청 접수' },
    { t: '2026-12-09 09:40', who: '동남플랜트', text: '크롤러크레인 150t 매칭 요청 등록 (김해시)' },
    { t: '2026-12-09 08:55', who: '단단하우징', text: '사업자 등록증 제출 — 심사 대기' },
    { t: '2026-12-08 17:20', who: '관리자', text: '온누리물류 요청에 김도현 기사 연결' },
    { t: '2026-12-08 14:03', who: '하늘터건설', text: '대표자 변경으로 사업자 등록증 재제출 — 재심사 대기' },
    { t: '2026-12-07 16:48', who: '관리자', text: '동남플랜트 요청에 강민석 기사 연결' }
  ]
};
