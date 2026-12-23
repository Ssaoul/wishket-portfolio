/* 가상 시드 데이터 — 실존 회사·인물·연락처 없음. 모든 값은 시연용으로 만든 것입니다. */
(function () {
  'use strict';

  // 고정 시드 난수 — 새로고침·초기화할 때마다 같은 응답이 나오게
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function pickW(r, w) {
    var sum = w.reduce(function (a, b) { return a + b; }, 0), x = r() * sum;
    for (var i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) return i; }
    return w.length - 1;
  }
  function addDays(s, n) {
    var d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function diff(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 86400000); }

  var TODAY = '2026-12-23';

  var LAST = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신', '권'];
  var FIRST2 = ['연', '준', '아', '민', '훈', '은', '진', '호', '서', '희', '우', '경'];

  // q: 질문, g: 응답 생성 규칙(가중치·문장 풀) — 시드에서만 쓰고 저장 전에 지운다
  var FORMS = [
    {
      id: 'f1', title: '2026 하반기 서비스 이용 만족도 조사', status: 'published', anonymous: true,
      prompt: '고객 서비스 만족도를 익명으로 연말까지 받아 줘. 응답은 3개월 뒤 지워 줘',
      desc: '올해 하반기 서비스를 이용해 주신 분들께 의견을 여쭙니다. 이름이나 연락처는 묻지 않습니다. 3분 정도 걸립니다.',
      createdAt: '2026-12-13', start: '2026-12-14', end: '2026-12-31', deleteAt: '2027-03-31', n: 48,
      consent: { purpose: '서비스 품질 개선을 위한 통계 분석', extra: '' },
      questions: [
        { id: 'q1', type: 'scale', title: '서비스 전반에 얼마나 만족하셨나요?', required: true, g: [1, 3, 8, 20, 16] },
        { id: 'q2', type: 'multi', title: '특히 좋았던 점을 모두 골라 주세요', required: false,
          options: ['상담 응대 속도', '안내의 친절함', '예약·신청 편의성', '이용 요금', '앱·웹 사용 편의'], g: [14, 22, 17, 6, 11] },
        { id: 'q3', type: 'single', title: '다시 이용할 의향이 있으신가요?', required: true,
          options: ['꼭 다시 이용하겠다', '아마 이용하겠다', '잘 모르겠다', '이용하지 않겠다'], g: [18, 19, 8, 3] },
        { id: 'q4', type: 'long', title: '개선되었으면 하는 점을 자유롭게 적어 주세요', required: false, g: [
          '주말에도 상담 연결이 조금 더 빨랐으면 좋겠습니다.',
          '예약 변경을 앱에서 바로 할 수 있으면 편할 것 같습니다.',
          '안내 문자가 너무 자주 와서 조금 줄여 주시면 좋겠습니다.',
          '요금제 설명이 한눈에 비교되도록 정리되면 좋겠습니다.',
          '전반적으로 만족합니다. 지금처럼만 유지해 주세요.',
          '처음 가입할 때 입력할 항목이 많아서 번거로웠습니다.',
          '담당자가 바뀌어도 이전 상담 내용이 이어지면 좋겠습니다.',
          '저녁 시간대 예약 가능 시간이 늘어났으면 합니다.',
          '앱 알림을 끄고 켜는 메뉴를 찾기가 어려웠습니다.',
          '상담 대기 중에 예상 대기 시간을 알려 주면 좋겠습니다.',
          '결제 영수증을 앱에서 다시 내려받을 수 있으면 좋겠어요.',
          '글씨가 조금 더 컸으면 부모님도 쓰기 편할 것 같습니다.',
          '자주 묻는 질문 메뉴가 더 쉽게 눈에 띄었으면 합니다.',
          '예약 하루 전 안내 문자는 아주 유용했습니다.'] }
      ]
    },
    {
      id: 'f2', title: '신년 워크숍 일정·장소 선호 조사', status: 'published', anonymous: true,
      prompt: '신년 워크숍 날짜랑 장소 선호를 직원들한테 익명으로 27일까지 물어봐 줘',
      desc: '1월 워크숍 준비를 위해 일정과 장소 선호를 여쭙니다. 누가 답했는지는 기록되지 않습니다.',
      createdAt: '2026-12-17', start: '2026-12-18', end: '2026-12-27', deleteAt: '2027-01-26', n: 31,
      keepWhy: '워크숍(1월 중순)이 끝나면 쓸 일이 없어 담당자가 30일로 줄임',
      consent: { purpose: '워크숍 일정·장소 결정', extra: '' },
      questions: [
        { id: 'q1', type: 'single', title: '가장 좋은 일정을 골라 주세요', required: true,
          options: ['1월 2주차 목·금', '1월 3주차 목·금', '1월 4주차 목·금'], g: [9, 15, 7] },
        { id: 'q2', type: 'single', title: '선호하는 장소 유형은 무엇인가요?', required: true,
          options: ['근교 연수원', '도심 회의 공간', '자연 휴양림 숙소', '사내 대회의실'], g: [8, 6, 13, 4] },
        { id: 'q3', type: 'multi', title: '함께하고 싶은 프로그램을 골라 주세요', required: false,
          options: ['팀 빌딩 활동', '외부 강연', '부서별 회고', '저녁 친목 시간', '자유 시간'], g: [12, 7, 10, 14, 18] },
        { id: 'q4', type: 'single', title: '숙박 참여가 가능하신가요?', required: true,
          options: ['가능', '당일만 가능', '상황에 따라 다름'], g: [14, 9, 8] },
        { id: 'q5', type: 'long', title: '워크숍에 바라는 점이 있다면 적어 주세요', required: false, g: [
          '이동 시간이 2시간을 넘지 않았으면 좋겠습니다.',
          '강연보다는 팀끼리 이야기하는 시간이 많았으면 합니다.',
          '채식 메뉴도 함께 준비되면 좋겠습니다.',
          '작년처럼 너무 빡빡한 일정은 피했으면 합니다.',
          '부서 간에 섞여서 하는 활동이 있으면 좋겠습니다.'] }
      ]
    },
    {
      id: 'f3', title: '1월 온라인 실무 세미나 참가 신청', status: 'published', anonymous: false,
      prompt: '1월 온라인 세미나 참가 신청을 받아 줘. 안내 문자 보낼 연락처도 받고, 끝나고 30일 뒤 지워 줘',
      desc: '1월 10일(토) 오전에 진행하는 온라인 실무 세미나 참가 신청입니다. 접속 안내 문자를 보내 드리기 위해 이름과 연락처를 받습니다.',
      createdAt: '2026-12-19', start: '2026-12-20', end: '2027-01-09', deleteAt: '2027-02-08', n: 22,
      consent: { purpose: '세미나 접속 안내 문자 발송 및 참석 확인', extra: '수집한 연락처는 안내 목적 외에는 쓰지 않으며, 외부에 제공하지 않습니다.' },
      questions: [
        { id: 'q1', type: 'text', title: '이름', required: true, pii: true, g: 'name' },
        { id: 'q2', type: 'text', title: '연락처 (안내 문자 발송용)', required: true, pii: true, g: 'phone' },
        { id: 'q3', type: 'single', title: '소속 구분을 골라 주세요', required: true,
          options: ['기업', '공공기관', '학교·연구기관', '개인·프리랜서'], g: [10, 4, 3, 5] },
        { id: 'q4', type: 'multi', title: '참석할 세션을 모두 골라 주세요', required: true,
          options: ['세션 1 · 데이터 정리 기초', '세션 2 · 보고서 자동화', '세션 3 · 협업 도구 활용'], g: [15, 17, 9] },
        { id: 'q5', type: 'long', title: '세미나 전에 미리 묻고 싶은 질문이 있나요?', required: false, g: [
          '엑셀 데이터를 정리할 때 자주 쓰는 함수도 다뤄 주시나요?',
          '세션 2에서 사용하는 도구는 무료 버전으로도 따라 할 수 있나요?',
          '녹화본을 나중에 다시 볼 수 있는지 궁금합니다.',
          '실습 파일은 미리 받을 수 있을까요?',
          '초보자도 따라갈 수 있는 수준인지 궁금합니다.'] }
      ]
    },
    {
      id: 'f4', title: '겨울 신메뉴 시음 후기', status: 'published', anonymous: false,
      prompt: '카페 겨울 신메뉴 시음 후기를 2주 동안 받고 싶어. 추첨으로 기프티콘을 줄 거야',
      desc: '매장에서 시음해 주셔서 감사합니다. 후기를 남겨 주시면 추첨을 통해 음료 기프티콘을 보내 드립니다.',
      createdAt: '2026-11-30', start: '2026-12-01', end: '2026-12-14', deleteAt: '2026-12-26', n: 37,
      keepWhy: '경품 발송(12.24)이 끝나면 연락처를 바로 지우도록 12일로 줄임',
      consent: { purpose: '경품(기프티콘) 추첨 및 발송', extra: '당첨자 발표 후 경품 발송이 끝나면 연락처를 바로 지웁니다.' },
      questions: [
        { id: 'q1', type: 'single', title: '시음한 메뉴를 골라 주세요', required: true,
          options: ['유자 생강 라떼', '흑임자 크림 라떼', '군고구마 라떼'], g: [12, 14, 11] },
        { id: 'q2', type: 'scale', title: '맛은 얼마나 만족스러우셨나요?', required: true, g: [1, 2, 6, 15, 13] },
        { id: 'q3', type: 'single', title: '가격(6,500원)은 어떻게 느껴지셨나요?', required: true,
          options: ['저렴하다', '적당하다', '조금 비싸다', '많이 비싸다'], g: [3, 17, 13, 4] },
        { id: 'q4', type: 'single', title: '정식 출시되면 주문하실 건가요?', required: true,
          options: ['자주 주문할 것 같다', '가끔 주문할 것 같다', '잘 모르겠다', '주문하지 않을 것 같다'], g: [9, 16, 8, 4] },
        { id: 'q5', type: 'long', title: '맛이나 향에 대한 의견을 남겨 주세요', required: false, g: [
          '흑임자 향이 진해서 좋았습니다. 단맛은 조금 줄여도 좋겠어요.',
          '유자 향이 상큼했는데 생강 맛이 조금 강했습니다.',
          '군고구마 라떼는 겨울에 딱 어울리는 맛이었어요.',
          '크림이 금방 꺼져서 아쉬웠습니다.',
          '따뜻할 때보다 조금 식었을 때 맛이 더 잘 느껴졌습니다.',
          '양이 조금 더 많았으면 좋겠습니다.'] },
        { id: 'q6', type: 'text', title: '기프티콘 받을 연락처', required: true, pii: true, g: 'phone' }
      ]
    },
    {
      id: 'f5', title: '11월 데이터 기초 과정 강의 평가', status: 'published', anonymous: true,
      prompt: '데이터 기초 과정 수강생 강의 평가를 익명으로 2주간 받아 줘',
      desc: '강의 개선을 위한 익명 평가입니다. 솔직한 의견 부탁드립니다.',
      createdAt: '2026-11-27', start: '2026-11-28', end: '2026-12-10', deleteAt: '2026-12-24', n: 19,
      keepWhy: '강의 개선 회의(12.23)에서 쓰고 다음 날 지우도록 14일로 지정',
      consent: { purpose: '강의 품질 개선', extra: '' },
      questions: [
        { id: 'q1', type: 'scale', title: '강의 내용을 얼마나 이해하셨나요?', required: true, g: [0, 1, 4, 9, 5] },
        { id: 'q2', type: 'scale', title: '강사의 설명은 알아듣기 쉬웠나요?', required: true, g: [0, 1, 3, 7, 8] },
        { id: 'q3', type: 'single', title: '난이도는 어땠나요?', required: true, options: ['쉬웠다', '적당했다', '어려웠다'], g: [3, 11, 5] },
        { id: 'q4', type: 'long', title: '가장 도움이 된 부분은 무엇인가요?', required: false, g: [
          '실습 예제가 실제 업무와 비슷해서 바로 써먹을 수 있었습니다.',
          '피벗 테이블을 처음 제대로 배웠습니다.',
          '질문에 하나하나 답해 주셔서 좋았습니다.',
          '데이터 정리 순서를 체계적으로 알게 되었습니다.'] },
        { id: 'q5', type: 'scale', title: '주변에 이 과정을 추천하실 건가요?', required: true, g: [0, 1, 3, 8, 7] }
      ]
    },
    {
      id: 'f6', title: '모바일 앱 베타 테스터 모집', status: 'draft', anonymous: false,
      prompt: '다음 달 앱 베타 테스터를 2주 동안 모집해 줘. 연락처 받아서 선정되면 연락할 거야',
      desc: '정식 출시 전 앱을 먼저 써 보고 의견을 주실 분을 찾습니다. 선정되신 분께만 연락드립니다.',
      createdAt: '2026-12-22', start: '2027-01-04', end: '2027-01-17', deleteAt: '2027-02-16', n: 0,
      consent: { purpose: '베타 테스터 선정 및 선정 안내', extra: '' },
      aiReasons: [
        { k: '질문', t: '‘제품·앱 의견’과 ‘모집’ 성격의 문장으로 보고 질문 5개를 만들었어요.' },
        { k: '개인정보', t: '선정되면 연락한다고 하셔서 이름·연락처 질문을 넣고, 수집·이용 동의서를 붙였어요.' },
        { k: '응답 기간', t: '1월 4일 ~ 1월 17일 — ‘다음 달’이라고 쓰셔서 첫 월요일부터 2주로 잡았어요.' },
        { k: '삭제일', t: '2월 16일 — 기본 보관 기간 설정(개인정보 포함 30일)에 따라 마감 30일 뒤로 정했어요. 이날 응답이 자동으로 지워져요.' }
      ],
      questions: [
        { id: 'q1', type: 'text', title: '이름', required: true, pii: true },
        { id: 'q2', type: 'text', title: '연락처 (선정 안내용)', required: true, pii: true },
        { id: 'q3', type: 'single', title: '사용 중인 휴대폰 종류', required: true, options: ['안드로이드', '아이폰', '둘 다 사용'] },
        { id: 'q4', type: 'single', title: '비슷한 앱을 얼마나 자주 쓰시나요?', required: true, options: ['거의 매일', '주 2~3회', '가끔', '처음 써 봄'] },
        { id: 'q5', type: 'long', title: '테스터로 참여하고 싶은 이유를 적어 주세요', required: false }
      ]
    },
    {
      id: 'f7', title: '사내 복지 수요 조사', status: 'published', anonymous: true,
      prompt: '직원 복지 수요를 익명으로 2주간 조사해 줘',
      desc: '내년 복지 제도 개편을 위한 익명 조사입니다.',
      createdAt: '2026-10-04', start: '2026-10-05', end: '2026-10-16', deleteAt: '2026-11-15', n: 0,
      keepWhy: '복지 예산안 확정(11월 초) 뒤 지우도록 30일로 지정',
      deletedAt: '2026-11-15', deletedCount: 64,
      consent: { purpose: '복지 제도 개편 검토', extra: '' },
      questions: [
        { id: 'q1', type: 'multi', title: '가장 필요한 복지를 골라 주세요', required: true, options: ['식대 지원', '자기계발비', '유연 근무', '건강검진 확대', '휴가 확대'] },
        { id: 'q2', type: 'scale', title: '현재 복지에 얼마나 만족하시나요?', required: true },
        { id: 'q3', type: 'long', title: '그 밖의 제안', required: false }
      ]
    },
    {
      id: 'f8', title: '주민 동아리 프로그램 수요조사', status: 'published', anonymous: true,
      prompt: '주민센터 동아리 프로그램 수요를 익명으로 1월 초까지 조사해 줘',
      desc: '내년 상반기 동아리 프로그램을 정하기 위한 조사입니다. 익명으로 진행됩니다.',
      createdAt: '2026-12-14', start: '2026-12-15', end: '2027-01-05', deleteAt: '2027-04-05', n: 27,
      consent: { purpose: '동아리 프로그램 기획', extra: '' },
      questions: [
        { id: 'q1', type: 'multi', title: '관심 있는 분야를 모두 골라 주세요', required: true,
          options: ['생활 체육', '공예·만들기', '독서·글쓰기', '음악', '원예·텃밭', '디지털 배우기'], g: [11, 9, 7, 6, 10, 13] },
        { id: 'q2', type: 'single', title: '참여하기 좋은 시간대는 언제인가요?', required: true,
          options: ['평일 오전', '평일 저녁', '주말 오전', '주말 오후'], g: [9, 8, 6, 4] },
        { id: 'q3', type: 'single', title: '연령대를 골라 주세요', required: false,
          options: ['20대 이하', '30대', '40대', '50대', '60대 이상'], g: [2, 4, 6, 7, 8] },
        { id: 'q4', type: 'scale', title: '프로그램이 열리면 참여하실 의향이 있나요?', required: true, g: [1, 1, 5, 10, 10] },
        { id: 'q5', type: 'long', title: '새로 생겼으면 하는 프로그램이 있나요?', required: false, g: [
          '스마트폰으로 사진 찍고 정리하는 법을 배우고 싶습니다.',
          '아이와 함께 참여할 수 있는 주말 프로그램이 있으면 좋겠어요.',
          '저녁 시간 요가 교실이 생기면 좋겠습니다.',
          '키오스크 사용법 같은 생활 디지털 교육이 필요합니다.',
          '텃밭 가꾸기 모임이 다시 열렸으면 합니다.'] }
      ]
    },
    {
      id: 'f9', title: '12월 웨비나 사후 설문', status: 'published', anonymous: true,
      prompt: '웨비나 끝나고 참가자 만족도를 일주일 동안 익명으로 받아 줘',
      desc: '웨비나에 참여해 주셔서 감사합니다. 다음 웨비나 준비에 참고하겠습니다.',
      createdAt: '2026-12-04', start: '2026-12-05', end: '2026-12-12', deleteAt: '2027-01-11', n: 41,
      keepWhy: '웨비나 결과 보고(1월 첫 주) 뒤 지우도록 30일로 지정',
      consent: { purpose: '웨비나 품질 개선', extra: '' },
      questions: [
        { id: 'q1', type: 'scale', title: '웨비나에 얼마나 만족하셨나요?', required: true, g: [1, 2, 7, 18, 13] },
        { id: 'q2', type: 'single', title: '내용의 깊이는 어땠나요?', required: true,
          options: ['너무 기초적이었다', '적당했다', '너무 어려웠다'], g: [8, 28, 5] },
        { id: 'q3', type: 'multi', title: '다음에 듣고 싶은 주제를 골라 주세요', required: false,
          options: ['업무 자동화', '데이터 시각화', '고객 응대 글쓰기', '프로젝트 일정 관리'], g: [20, 16, 9, 12] },
        { id: 'q4', type: 'long', title: '자유 의견', required: false, g: [
          '질의응답 시간이 조금 더 길었으면 좋겠습니다.',
          '화면 글씨가 작아서 잘 안 보였습니다.',
          '예시가 구체적이어서 이해가 쉬웠습니다.',
          '자료를 미리 받을 수 있으면 좋겠습니다.',
          '시간대가 점심 직후라 참여하기 좋았습니다.'] }
      ]
    },
    {
      id: 'f10', title: '신제품 패키지 디자인 선호도', status: 'draft', anonymous: true,
      prompt: '신제품 패키지 시안 3개 중 뭐가 좋은지 익명으로 일주일 물어봐 줘',
      desc: '새 패키지 시안 세 가지 중 가장 마음에 드는 것을 골라 주세요.',
      createdAt: '2026-12-21', start: '2027-01-05', end: '2027-01-12', deleteAt: '2027-04-12', n: 0,
      consent: { purpose: '패키지 디자인 결정', extra: '' },
      questions: [
        { id: 'q1', type: 'single', title: '가장 마음에 드는 시안은 무엇인가요?', required: true, options: ['A안 · 따뜻한 베이지', 'B안 · 차분한 남색', 'C안 · 밝은 초록'] },
        { id: 'q2', type: 'multi', title: '그 시안을 고른 이유를 골라 주세요', required: false, options: ['색감', '글씨가 잘 보임', '고급스러움', '눈에 잘 띔'] },
        { id: 'q3', type: 'long', title: '바꾸었으면 하는 부분이 있나요?', required: false }
      ]
    },
    {
      id: 'f11', title: '연말 나눔 봉사 참여 의향 조사', status: 'published', anonymous: false,
      prompt: '연말 봉사활동 참여 의향을 2주간 받고, 연락처는 한 달 뒤 지워 줘',
      desc: '12월 나눔 봉사활동 참여 의향 조사입니다.',
      createdAt: '2026-11-01', start: '2026-11-02', end: '2026-11-13', deleteAt: '2026-12-13', n: 0,
      deletedAt: '2026-12-13', deletedCount: 28,
      consent: { purpose: '봉사활동 일정 안내', extra: '' },
      questions: [
        { id: 'q1', type: 'text', title: '이름', required: true, pii: true },
        { id: 'q2', type: 'text', title: '연락처', required: true, pii: true },
        { id: 'q3', type: 'single', title: '참여 가능한 날짜', required: true, options: ['12월 13일(토)', '12월 20일(토)', '둘 다 가능'] }
      ]
    }
  ];

  var responses = [];
  FORMS.forEach(function (f, fi) {
    var r = rng(1000 + fi * 97);
    var last = f.end < TODAY ? f.end : TODAY;
    var span = Math.max(0, diff(f.start, last));
    for (var i = 0; i < f.n; i++) {
      // 등록 직후에 몰리고 뒤로 갈수록 줄어드는 유입
      var day = Math.floor(Math.pow(r(), 1.6) * (span + 1));
      var hh = 8 + Math.floor(r() * 14), mm = Math.floor(r() * 60);
      var ans = {};
      f.questions.forEach(function (q) {
        if (q.type === 'scale') ans[q.id] = pickW(r, q.g || [1, 1, 1, 1, 1]) + 1;
        else if (q.type === 'single') {
          if (!q.required && r() < 0.12) return;
          ans[q.id] = q.options[pickW(r, q.g || q.options.map(function () { return 1; }))];
        } else if (q.type === 'multi') {
          var pick = q.options.filter(function (o, k) { return r() < ((q.g ? q.g[k] : 5) / (f.n * 0.9 + 1)) + 0.05; });
          if (!pick.length) pick = [q.options[pickW(r, q.g || q.options.map(function () { return 1; }))]];
          ans[q.id] = pick;
        } else if (q.g === 'name') {
          ans[q.id] = LAST[Math.floor(r() * LAST.length)] + FIRST2[Math.floor(r() * FIRST2.length)] + FIRST2[Math.floor(r() * FIRST2.length)];
        } else if (q.g === 'phone') {
          // 시드 연락처는 처음부터 가운데를 가린 형태로만 둔다(실제 번호처럼 보이지 않게)
          ans[q.id] = '010-****-' + String(1000 + Math.floor(r() * 9000));
        } else if (Array.isArray(q.g)) {
          if (r() < 0.45) return;
          ans[q.id] = q.g[Math.floor(r() * q.g.length)];
        }
      });
      responses.push({
        id: f.id + '-r' + (i + 1), formId: f.id, no: i + 1,
        at: addDays(f.start, day) + ' ' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'),
        answers: ans
      });
    }
    delete f.n;
    f.questions.forEach(function (q) { delete q.g; q.pii = !!q.pii; });
  });
  responses.sort(function (a, b) { return a.at < b.at ? -1 : 1; });
  // 같은 폼 안에서 응답 번호를 시간순으로 다시 매김
  var cnt = {};
  responses.forEach(function (x) { cnt[x.formId] = (cnt[x.formId] || 0) + 1; x.no = cnt[x.formId]; });

  window.SEED = {
    today: TODAY,
    forms: FORMS,
    responses: responses,
    logs: [
      { id: 'l1', at: '2026-11-15', formId: 'f7', formTitle: '사내 복지 수요 조사', count: 64, type: 'auto', note: '삭제일 도래 — 응답 전체 자동 삭제' },
      { id: 'l2', at: '2026-12-08', formId: 'f9', formTitle: '12월 웨비나 사후 설문', count: 1, type: 'request', note: '참여자 요청 — 응답 1건 삭제' },
      { id: 'l3', at: '2026-12-13', formId: 'f11', formTitle: '연말 나눔 봉사 참여 의향 조사', count: 28, type: 'auto', note: '삭제일 도래 — 이름·연락처 포함 응답 전체 자동 삭제' }
    ],
    settings: { retentionPii: 30, retentionAnon: 90, remindDays: 3, maskAdmin: true },
    mine: []
  };
})();
