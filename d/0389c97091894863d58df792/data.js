/* 가상 시드 데이터 — 모든 학원·교재·출판사·인물은 가상입니다. */
(function () {
  // 고정 시드 난수(새로고침해도 같은 시드가 나오도록)
  let s = 20261203;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  const GRADES = ['초1', '초2', '초3', '초4', '초5', '초6', '중1', '중2', '중3', '고1', '고2', '고3'];

  const books = [
    { id: 'b01', title: '개념쏙 중등수학 2-1', publisher: '솔빛에듀', subject: '수학', grade: '중2', listPrice: 17000, stock: '충분', isbn: '979-11-0000-101-2', pages: 248, desc: '중2 1학기 교과 개념을 단원별로 정리하고 확인 문제로 다지는 기본서입니다.' },
    { id: 'b02', title: '유형완성 중등수학 2-1', publisher: '다온학습', subject: '수학', grade: '중2', listPrice: 16000, stock: '충분', isbn: '979-11-0000-102-9', pages: 232, desc: '학교 시험에 자주 나오는 유형을 난이도별로 묶은 문제집입니다.' },
    { id: 'b03', title: '개념쏙 중등수학 3-1', publisher: '솔빛에듀', subject: '수학', grade: '중3', listPrice: 17000, stock: '소량', isbn: '979-11-0000-103-6', pages: 256, desc: '중3 1학기 제곱근·인수분해·이차방정식을 개념 중심으로 다룹니다.' },
    { id: 'b04', title: '고등 수학(상) 기본서', publisher: '마루교육', subject: '수학', grade: '고1', listPrice: 19000, stock: '충분', isbn: '979-11-0000-104-3', pages: 312, desc: '고1 공통수학 상권 개념과 예제를 차근차근 설명한 기본서입니다.' },
    { id: 'b05', title: '고등 수학(상) 유형 1500제', publisher: '한결출판', subject: '수학', grade: '고1', listPrice: 18500, stock: '충분', isbn: '979-11-0000-105-0', pages: 344, desc: '내신 대비 유형 문제를 단계별로 수록했습니다.' },
    { id: 'b06', title: '중학 영문법 핵심 2', publisher: '새봄북스', subject: '영어', grade: '중2', listPrice: 14000, stock: '충분', isbn: '979-11-0000-106-7', pages: 196, desc: '중2 필수 문법을 표와 예문으로 정리하고 서술형 연습을 담았습니다.' },
    { id: 'b07', title: '리딩 플러스 중등 Level 3', publisher: '새봄북스', subject: '영어', grade: '중2', listPrice: 15000, stock: '충분', isbn: '979-11-0000-107-4', pages: 180, desc: '주제별 지문 40편으로 독해 속도와 어휘를 함께 기릅니다.' },
    { id: 'b08', title: '고1 영어 독해 기본', publisher: '다온학습', subject: '영어', grade: '고1', listPrice: 16500, stock: '소량', isbn: '979-11-0000-108-1', pages: 220, desc: '고1 모의고사 수준 지문으로 구문 분석과 요지 파악을 연습합니다.' },
    { id: 'b09', title: '초등 수학 응용 5-2', publisher: '솔빛에듀', subject: '수학', grade: '초5', listPrice: 13500, stock: '충분', isbn: '979-11-0000-109-8', pages: 168, desc: '5학년 2학기 교과 응용 문제와 서술형 풀이 연습을 담았습니다.' },
    { id: 'b10', title: '초등 독해력 키움 5단계', publisher: '한결출판', subject: '국어', grade: '초5', listPrice: 12000, stock: '충분', isbn: '979-11-0000-110-4', pages: 152, desc: '하루 2지문씩, 글의 구조를 파악하는 독해 훈련 교재입니다.' },
    { id: 'b11', title: '초등 영단어 800', publisher: '새봄북스', subject: '영어', grade: '초5', listPrice: 11000, stock: '충분', isbn: '979-11-0000-111-1', pages: 140, desc: '초등 고학년 필수 영단어 800개를 주제별로 익힙니다.' },
    { id: 'b12', title: '중등 국어 문법 완성', publisher: '마루교육', subject: '국어', grade: '중2', listPrice: 15500, stock: '충분', isbn: '979-11-0000-112-8', pages: 204, desc: '품사·문장·음운 등 중등 문법 전 영역을 한 권으로 정리했습니다.' },
    { id: 'b13', title: '중학 과학 개념 2', publisher: '다온학습', subject: '과학', grade: '중2', listPrice: 16000, stock: '충분', isbn: '979-11-0000-113-5', pages: 236, desc: '중2 과학 교과 개념을 그림과 탐구 문제로 풀어 설명합니다.' },
    { id: 'b14', title: '고등 국어 문학 기본', publisher: '한결출판', subject: '국어', grade: '고1', listPrice: 17500, stock: '충분', isbn: '979-11-0000-114-2', pages: 288, desc: '갈래별 대표 작품과 감상 포인트, 내신 기출 변형 문제를 수록했습니다.' },
    { id: 'b15', title: '수능 기출 영어 어휘', publisher: '마루교육', subject: '영어', grade: '고2', listPrice: 13000, stock: '품절', isbn: '979-11-0000-115-9', pages: 176, desc: '최근 기출 지문에서 뽑은 어휘를 빈도순으로 정리했습니다.' }
  ];
  // 판매가: 정가의 10% 할인(도서정가제 한도 안)
  books.forEach((b) => { b.salePrice = Math.round(b.listPrice * 0.9 / 100) * 100; });

  const academies = [
    { id: 'a01', code: 'HB7K2Q', name: '한별수학학원', area: '대치동', delivery: '학원 일괄 수령', active: true, createdAt: '2026-10-28' },
    { id: 'a02', code: 'DS4M9P', name: '다솜영어학원', area: '도곡동', delivery: '학원 일괄 수령', active: true, createdAt: '2026-10-29' },
    { id: 'a03', code: 'BR3X8L', name: '바른국어논술', area: '개포동', delivery: '가정 택배', active: true, createdAt: '2026-11-02' },
    { id: 'a04', code: 'SW6T1N', name: '새움수학전문학원', area: '역삼동', delivery: '학원 일괄 수령', active: true, createdAt: '2026-11-04' },
    { id: 'a05', code: 'IR2V5H', name: '이룸영수학원', area: '대치동', delivery: '학원 일괄 수령', active: true, createdAt: '2026-11-06' },
    { id: 'a06', code: 'HU9C3D', name: '한울과학학원', area: '일원동', delivery: '가정 택배', active: true, createdAt: '2026-11-10' },
    { id: 'a07', code: 'NP5R7G', name: '늘품초등학원', area: '수서동', delivery: '학원 일괄 수령', active: true, createdAt: '2026-11-12' },
    { id: 'a08', code: 'PR8F4W', name: '푸름영어교습소', area: '세곡동', delivery: '가정 택배', active: true, createdAt: '2026-11-15' },
    { id: 'a09', code: 'DD1J6S', name: '도담수학학원', area: '삼성동', delivery: '학원 일괄 수령', active: true, createdAt: '2026-11-18' },
    { id: 'a10', code: 'SU3B2Y', name: '세움종합학원', area: '압구정동', delivery: '학원 일괄 수령', active: false, createdAt: '2026-11-25' }
  ];

  // 강좌 = 학원 × 학년 × 반. 강좌마다 지정 교재를 매칭한다.
  const courses = [
    { id: 'c01', academyId: 'a01', grade: '중2', name: '중2 수학 정규반', bookIds: ['b01', 'b02'] },
    { id: 'c02', academyId: 'a01', grade: '중3', name: '중3 수학 선행반', bookIds: ['b03'] },
    { id: 'c03', academyId: 'a01', grade: '고1', name: '고1 내신반', bookIds: ['b04', 'b05'] },
    { id: 'c04', academyId: 'a02', grade: '중2', name: '중2 문법·독해반', bookIds: ['b06', 'b07'] },
    { id: 'c05', academyId: 'a02', grade: '고1', name: '고1 독해반', bookIds: ['b08', 'b15'] },
    { id: 'c06', academyId: 'a02', grade: '초5', name: '초5 기초영어반', bookIds: ['b11'] },
    { id: 'c07', academyId: 'a03', grade: '초5', name: '초5 독해논술반', bookIds: ['b10'] },
    { id: 'c08', academyId: 'a03', grade: '중2', name: '중2 국어문법반', bookIds: ['b12'] },
    { id: 'c09', academyId: 'a03', grade: '고1', name: '고1 문학반', bookIds: ['b14'] },
    { id: 'c10', academyId: 'a04', grade: '중2', name: '중2 심화반', bookIds: ['b02'] },
    { id: 'c11', academyId: 'a04', grade: '고1', name: '고1 수학(상) 완성반', bookIds: ['b04', 'b05'] },
    { id: 'c12', academyId: 'a05', grade: '중2', name: '중2 영수 종합반', bookIds: ['b01', 'b06'] },
    { id: 'c13', academyId: 'a05', grade: '고1', name: '고1 영수 종합반', bookIds: ['b05', 'b08'] },
    { id: 'c14', academyId: 'a06', grade: '중2', name: '중2 과학 개념반', bookIds: ['b13'] },
    { id: 'c15', academyId: 'a07', grade: '초5', name: '초5 종합반', bookIds: ['b09', 'b10', 'b11'] },
    { id: 'c16', academyId: 'a08', grade: '초5', name: '초5 영어 리딩반', bookIds: ['b11'] },
    { id: 'c17', academyId: 'a08', grade: '중2', name: '중2 영어 내신반', bookIds: ['b06', 'b07'] },
    { id: 'c18', academyId: 'a09', grade: '중2', name: '중2 수학 기본반', bookIds: ['b01'] },
    { id: 'c19', academyId: 'a09', grade: '중3', name: '중3 수학 정규반', bookIds: ['b03'] },
    { id: 'c20', academyId: 'a10', grade: '고1', name: '고1 국영수반', bookIds: ['b04', 'b08', 'b14'] }
  ];

  const students = ['김민준', '이서연', '박지호', '최하은', '정도윤', '강서윤', '조예준', '윤지우', '장시우', '임하린', '한유준', '오수아', '서준우', '신채원', '권건우', '황지민', '안도현', '송예린', '류하준', '배소윤'];
  const parents = ['김정희', '이미영', '박성호', '최윤정', '정혜진', '강수진', '조현우', '윤선영', '장은주', '임재훈', '한지연', '오경민'];
  const methods = ['신용카드', '신용카드', '카카오페이', '네이버페이', '토스페이', '계좌이체'];
  // 피드백 문구는 주문마다 한 번씩만 쓴다(같은 문장이 반복되지 않게 순서대로 소진).
  const fbText = ['학원 문자 링크 누르니 바로 주문 화면이라 편했어요.', '반 이름만 고르면 되니까 서점에서 책 찾는 것보다 빨랐습니다.', '카카오페이로 1분 만에 결제했어요.',
    '아이가 수업 때 바로 받아 왔어요. 따로 챙길 게 없어서 좋네요.', '교재 목차를 미리 볼 수 있으면 더 좋겠어요.', '두 아이 반이 달라서 두 번 주문했는데 헷갈리지 않았어요.',
    '배송 단계가 보여서 언제 오는지 묻지 않아도 됐어요.', '정가 대비 할인 금액이 표시돼서 확인하기 쉬웠어요.', '다른 폰으로 주문 내역 볼 때 인증 한 번 더 하는 건 조금 번거로웠어요.',
    '다음 학기 교재도 이렇게 받고 싶어요.', '택배가 예상보다 하루 빨리 왔습니다.', '표지 그림이 보여서 아이가 쓰던 책인지 바로 알았어요.'];
  let fbi = 0;

  // 주문 30건 · 최근 15일(오늘 기준 상대 날짜) · 하루 2건.
  // 학원·강좌별 주문 쏠림을 실제처럼(정규반·인기 학원에 몰림) 고정 순서로 둔다.
  const SEQ = ['c01', 'c04', 'c12', 'c01', 'c15', 'c03', 'c07', 'c01', 'c18', 'c04', 'c11', 'c05', 'c12', 'c01', 'c16',
    'c03', 'c15', 'c17', 'c01', 'c04', 'c09', 'c14', 'c12', 'c02', 'c01', 'c13', 'c07', 'c19', 'c04', 'c01'];
  // 배송 상태는 주문 경과일에 맞춘다 — 오래된 주문일수록 배송완료, 최근 주문만 대기.
  const shipByAge = (d, i) => d >= 8 ? '배송완료' : d >= 5 ? (i % 3 ? '배송완료' : '배송중') : d >= 3 ? (i % 2 ? '배송중' : '포장중') : d >= 1 ? (i % 2 ? '포장중' : '주문접수') : '주문접수';
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const orders = [];
  SEQ.forEach((cid, i) => {
    const course = courses.find((c) => c.id === cid);
    const daysAgo = 14 - Math.floor(i / 2);
    const date = new Date(today.getTime() - daysAgo * 86400000);
    // 하루 2건: 앞 건은 오전~이른 오후, 뒤 건은 오후~저녁 → 주문번호 순서 = 주문 시각 순서
    date.setHours(i % 2 ? 15 + Math.floor(rnd() * 6) : 9 + Math.floor(rnd() * 5), Math.floor(rnd() * 60));
    const items = course.bookIds
      .map((id) => books.find((b) => b.id === id))
      .filter((b) => b.stock !== '품절' && (rnd() > 0.25 || course.bookIds.length === 1))
      .map((b) => ({ bookId: b.id, qty: rnd() > 0.85 ? 2 : 1, price: b.salePrice }));
    if (!items.length) { const b = books.find((x) => x.id === course.bookIds[0]); items.push({ bookId: b.id, qty: 1, price: b.salePrice }); }
    const total = items.reduce((t, it) => t + it.qty * it.price, 0);
    const student = pick(students);
    const isParent = rnd() > 0.25;
    const ac = academies.find((a) => a.id === course.academyId);
    let payStatus = '결제완료';
    if (i === 6) payStatus = '환불완료';
    if (i === 17 || i === 21) payStatus = '환불요청'; // 받은 뒤 환불 요청(배송중·배송완료 건)
    const tail = String(1000 + Math.floor(rnd() * 9000));
    const shipStatus = payStatus === '환불완료' ? '주문취소' : shipByAge(daysAgo, i);
    // 가정 택배는 발송(배송중) 시점에 송장이 붙는다 — 배송중·배송완료 건은 송장번호가 있어야 한다.
    const invoice = ac.delivery === '가정 택배' && (shipStatus === '배송중' || shipStatus === '배송완료') ? '6' + String(48210000000 + i * 3771913).slice(0, 11) : '';
    orders.push({
      no: 'BK' + String(date.getMonth() + 1).padStart(2, '0') + String(date.getDate()).padStart(2, '0') + '-' + String(101 + i),
      academyId: ac.id,
      courseId: course.id,
      studentName: student,
      grade: course.grade,
      buyerType: isParent ? '학부모' : '수강생 본인',
      buyerName: isParent ? pick(parents) : student,
      phone: '010-0000-' + tail, // 가상 번호(가운데 0000 고정)
      guardianConsent: !isParent && course.grade.startsWith('초') ? true : undefined,
      items,
      total,
      shipFee: ac.delivery === '가정 택배' && total < 30000 ? 3000 : 0,
      delivery: ac.delivery,
      payMethod: pick(methods),
      payStatus: payStatus,
      shipStatus,
      invoice,
      refundReason: payStatus !== '결제완료' ? '반 변경으로 교재가 바뀌었어요' : '',
      createdAt: date.toISOString(),
      feedback: rnd() > 0.55 && fbi < fbText.length ? { score: rnd() > 0.3 ? 5 : 4, text: fbText[fbi++] } : null
    });
  });
  orders.reverse();

  window.SEED = { GRADES, books, academies, courses, orders };
})();
