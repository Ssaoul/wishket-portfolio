/* 가상 시드 데이터 — 모든 이름·행사·공지는 가상입니다. 실존 단체·인물과 무관합니다. */
'use strict';

const SEED_VERSION = 5;

function isoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return y + '-' + m + '-' + dd;
}
/* 오늘 기준 상대 날짜 — 시드가 언제 열어도 '최근'으로 보이도록 */
function D(n) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return isoDate(d);
}
const TODAY = D(0);

function buildSeed() {
  const org = {
    name: { ko: '세투 한·인 커뮤니티', en: 'Setu Korea–India Community', hi: 'सेतु कोरिया–भारत समुदाय' },
    short: 'SETU',
    tagline: {
      ko: '한국에 사는 인도 출신 이웃과 한국인 회원이 함께 만드는 회원제 단체',
      en: 'A member association connecting Indian-heritage residents and Korean neighbours',
      hi: 'कोरिया में रहने वाले भारतीय मूल के निवासियों और कोरियाई पड़ोसियों को जोड़ने वाला सदस्य संगठन'
    },
    mission: {
      ko: '세투(Setu)는 힌디어로 "다리"라는 뜻입니다. 언어와 문화가 다른 이웃이 서로의 생활을 돕고, 명절과 배움의 자리를 함께 만들 수 있도록 회원 중심으로 운영합니다.',
      en: '"Setu" means "bridge" in Hindi. We are run by our members so that neighbours with different languages and cultures can support each other\'s daily life and share festivals and learning.',
      hi: '"सेतु" का अर्थ है "पुल"। हमारा संगठन सदस्यों द्वारा चलाया जाता है ताकि अलग-अलग भाषा और संस्कृति वाले पड़ोसी एक-दूसरे के दैनिक जीवन में मदद कर सकें और त्योहार व सीखने के अवसर साझा कर सकें।'
    },
    history: [
      { year: '2019', text: { ko: '안산에서 회원 23명으로 친목 모임 시작', en: 'Started as a friendship circle of 23 members', hi: '23 सदस्यों के मैत्री समूह के रूप में शुरुआत' } },
      { year: '2021', text: { ko: '생활 한국어 교실 정기 운영 시작', en: 'Launched regular everyday Korean classes', hi: 'नियमित दैनिक कोरियाई कक्षाएँ शुरू' } },
      { year: '2023', text: { ko: '법인 설립 및 정관 제정', en: 'Incorporated and adopted the articles of association', hi: 'संस्था का पंजीकरण और नियमावली अपनाई गई' } },
      { year: '2026', text: { ko: '3개 언어 공식 웹사이트와 온라인 회원 관리 도입', en: 'Trilingual website and online membership introduced', hi: 'तीन भाषाओं वाली वेबसाइट और ऑनलाइन सदस्यता प्रणाली शुरू' } }
    ],
    board: [
      { name: 'Rahul Verma', role: { ko: '회장', en: 'President', hi: 'अध्यक्ष' } },
      { name: '김민지', role: { ko: '부회장', en: 'Vice President', hi: 'उपाध्यक्ष' } },
      { name: 'Sunita Rao', role: { ko: '총무', en: 'Secretary', hi: 'सचिव' } },
      { name: '이준호', role: { ko: '재무', en: 'Treasurer', hi: 'कोषाध्यक्ष' } }
    ],
    benefits: [
      { ko: '행사·교실 우선 신청과 회원가', en: 'Priority booking and member prices for events and classes', hi: 'कार्यक्रमों और कक्षाओं में प्राथमिकता और सदस्य मूल्य' },
      { ko: '온라인 회원 증명서 즉시 발급', en: 'Instant online membership certificate', hi: 'तुरंत ऑनलाइन सदस्यता प्रमाणपत्र' },
      { ko: '정기 총회 의결권 (정회원·가족회원)', en: 'Voting rights at the general meeting (Regular & Family)', hi: 'आम सभा में मतदान का अधिकार (नियमित व पारिवारिक)' },
      { ko: '3개 언어로 받는 공지와 생활 정보', en: 'Notices and living information in three languages', hi: 'तीन भाषाओं में सूचनाएँ और जीवन संबंधी जानकारी' }
    ]
  };

  const plans = [
    { id: 'regular', amount: 60000, name: { ko: '정회원', en: 'Regular', hi: 'नियमित सदस्य' },
      desc: { ko: '총회 의결권 · 모든 행사 회원가', en: 'Voting rights · member prices', hi: 'मतदान अधिकार · सदस्य मूल्य' } },
    { id: 'student', amount: 30000, name: { ko: '학생회원', en: 'Student', hi: 'छात्र सदस्य' },
      desc: { ko: '재학생 · 교실 우선 신청', en: 'Enrolled students · class priority', hi: 'नामांकित छात्र · कक्षा प्राथमिकता' } },
    { id: 'family', amount: 100000, name: { ko: '가족회원', en: 'Family', hi: 'पारिवारिक सदस्य' },
      desc: { ko: '한 가구 최대 4인 · 의결권 1표', en: 'Up to 4 per household · 1 vote', hi: 'प्रति परिवार 4 तक · 1 मत' } }
  ];

  const M = (id, no, name, plan, city, lang, joined, approved) =>
    ({ id, no, name, plan, city, lang, joinedAt: joined, approved, withdrawn: false, memo: '' });
  const members = [
    M('M1001', 'ST-2019-0003', 'Rahul Verma', 'regular', 'ansan', 'hi', D(-2400), true),
    M('M1002', 'ST-2020-0011', '김민지', 'regular', 'ansan', 'ko', D(-2100), true),
    M('M1003', 'ST-2024-0087', 'Anjali Gupta', 'student', 'seoul', 'en', D(-720), true),
    M('M1004', 'ST-2022-0042', 'Vikram Singh', 'family', 'siheung', 'hi', D(-1300), true),
    M('M1005', 'ST-2025-0102', 'Neha Patel', 'regular', 'ansan', 'en', D(-400), true),
    M('M1006', 'ST-2021-0029', '이준호', 'regular', 'incheon', 'ko', D(-1800), true),
    M('M1007', 'ST-2023-0064', 'Priya Sharma', 'regular', 'ansan', 'en', D(-1000), true),
    M('M1008', 'ST-2026-0131', 'Arjun Mehta', 'student', 'suwon', 'en', D(-6), true),
    M('M1009', 'ST-2022-0047', 'Sunita Rao', 'family', 'ansan', 'hi', D(-1250), true),
    M('M1010', 'ST-2023-0071', '박서연', 'regular', 'seoul', 'ko', D(-900), true),
    M('M1011', 'ST-2026-0134', 'Karan Joshi', 'regular', 'siheung', 'hi', D(-2), false),
    M('M1012', 'ST-2026-0135', 'Deepak Kumar', 'regular', 'ansan', 'hi', D(-1), false),
    M('M1013', 'ST-2026-0128', 'Meera Iyer', 'regular', 'suwon', 'en', D(-12), true)
  ];

  let pn = 0;
  const P = (memberId, type, amount, method, status, date, extra) => {
    pn += 1;
    return Object.assign({
      id: 'P' + (1000 + pn), memberId, type, amount, method, status, date,
      ref: 'SETU-' + date.replace(/-/g, '') + '-' + String(100 + pn), eventId: null, plan: null
    }, extra || {});
  };
  const payments = [
    P('M1001', 'dues', 60000, 'card', 'paid', D(-665), { plan: 'regular' }),
    P('M1002', 'dues', 60000, 'transfer', 'paid', D(-565), { plan: 'regular' }),
    P('M1010', 'dues', 60000, 'card', 'paid', D(-380), { plan: 'regular' }),
    P('M1004', 'dues', 100000, 'card', 'paid', D(-400), { plan: 'family' }),
    P('M1003', 'dues', 30000, 'easy', 'paid', D(-350), { plan: 'student' }),
    P('M1001', 'dues', 60000, 'card', 'paid', D(-300), { plan: 'regular' }),
    P('M1002', 'dues', 60000, 'transfer', 'paid', D(-200), { plan: 'regular' }),
    P('M1006', 'dues', 60000, 'easy', 'paid', D(-120), { plan: 'regular' }),
    P('M1007', 'dues', 60000, 'card', 'paid', D(-90), { plan: 'regular' }),
    P('M1006', 'event', 10000, 'card', 'refunded', D(-57), { eventId: 'E1' }),
    P('M1007', 'event', 10000, 'easy', 'paid', D(-56), { eventId: 'E1' }),
    P('M1001', 'event', 10000, 'card', 'paid', D(-55), { eventId: 'E1' }),
    P('M1002', 'event', 10000, 'transfer', 'paid', D(-54), { eventId: 'E1' }),
    P('M1009', 'event', 10000, 'card', 'paid', D(-53), { eventId: 'E1' }),
    P('M1005', 'dues', 60000, 'card', 'paid', D(-40), { plan: 'regular' }),
    P('M1009', 'dues', 100000, 'transfer', 'paid', D(-20), { plan: 'family' }),
    P('M1013', 'dues', 60000, 'easy', 'paid', D(-10), { plan: 'regular' }),
    P('M1005', 'event', 15000, 'card', 'paid', D(-5), { eventId: 'E2' }),
    P('M1008', 'dues', 30000, 'transfer', 'pending', D(-3), { plan: 'student' }),
    P('M1011', 'dues', 60000, 'card', 'paid', D(-2), { plan: 'regular' })
  ];

  /* 명부 규모 맞추기 — 2019년 23명으로 시작해 회원번호 0135번까지 온 단체.
     위 13명은 시연용 주요 인물, 나머지는 회원번호 순으로 채운 일반 회원(가명)이다. */
  const FIRST_IN = ['Aarav', 'Ishaan', 'Rohan', 'Kavya', 'Pooja', 'Siddharth', 'Nikhil', 'Divya', 'Manish', 'Ritu', 'Sanjay', 'Lakshmi', 'Aditya', 'Shreya', 'Varun', 'Nisha', 'Gaurav', 'Swati', 'Harish', 'Ananya'];
  const LAST_IN = ['Sharma', 'Reddy', 'Nair', 'Das', 'Bose', 'Pillai', 'Chopra', 'Malhotra', 'Kapoor', 'Menon', 'Bhat', 'Saxena', 'Agarwal'];
  const SUR_KO = ['김', '이', '박', '최', '정', '강', '조', '윤', '장', '임', '한', '오', '서', '신'];
  const GIV_KO = ['지훈', '서윤', '민준', '하은', '도윤', '수아', '현우', '지민', '예준', '채원', '승민', '유진', '태희', '은서', '동현', '나연'];
  const CITY_CYCLE = ['ansan', 'ansan', 'siheung', 'ansan', 'suwon', 'seoul', 'ansan', 'incheon', 'siheung', 'other'];
  const used = new Set(members.map(m => +m.no.slice(-4)));
  const activeGen = []; // 최근 1년 안에 납부한 일반 회원 — 행사 신청자 시드에 쓴다
  for (let n = 1; n <= 133; n++) {
    if (used.has(n)) continue;
    const korean = n % 3 === 0;
    const name = korean ? SUR_KO[(n * 5) % SUR_KO.length] + GIV_KO[(n * 7) % GIV_KO.length]
      : FIRST_IN[(n * 7) % FIRST_IN.length] + ' ' + LAST_IN[(n * 3) % LAST_IN.length];
    const since = Math.round(2550 * (1 - n / 136)) + 3;
    const joined = D(-since);
    const plan = n % 9 === 0 ? 'family' : n % 5 === 0 ? 'student' : 'regular';
    const id = 'G' + String(n).padStart(4, '0');
    members.push(Object.assign(M(id, 'ST-' + joined.slice(0, 4) + '-' + String(n).padStart(4, '0'), name, plan, CITY_CYCLE[n % CITY_CYCLE.length], korean ? 'ko' : (n % 2 ? 'en' : 'hi'), joined, true), { gen: true }));
    const lastPaid = Math.min((n * 37) % 430 + 15, since); // 일부는 1년이 지나 만료 상태
    const amt = plans.find(p => p.id === plan).amount;
    payments.push(P(id, 'dues', amt, ['card', 'easy', 'transfer', 'card'][n % 4], 'paid', D(-lastPaid), { plan }));
    if (lastPaid <= 330) activeGen.push(id);
  }

  const E = (id, cat, date, time, cap, fee, status, title, desc, place) =>
    ({ id, cat, date, time, capacity: cap, fee, status, title, desc, place });
  const HALL1 = { ko: '단체 회관 1층 다목적홀', en: 'Community Hall, 1F Multipurpose Room', hi: 'सामुदायिक भवन, भूतल बहुउद्देशीय कक्ष' };
  const HALL2 = { ko: '단체 회관 2층 강의실', en: 'Community Hall, 2F Classroom', hi: 'सामुदायिक भवन, दूसरी मंज़िल कक्षा' };
  const ONLINE = { ko: '온라인 (화상)', en: 'Online (video call)', hi: 'ऑनलाइन (वीडियो कॉल)' };
  const events = [
    E('E8', 'meeting', D(4), '20:00', 40, 0, 'published',
      { ko: '신규 회원 온라인 오리엔테이션', en: 'New Member Online Orientation', hi: 'नए सदस्यों के लिए ऑनलाइन परिचय सत्र' },
      { ko: '단체 활동과 회원 혜택, 회원 증명서 발급 방법을 30분 동안 안내합니다. 처음 가입하신 분께 특히 권합니다.',
        en: 'A 30-minute introduction to our activities, member benefits and how to get a membership certificate. Recommended for new members.',
        hi: '30 मिनट में हमारी गतिविधियों, सदस्य लाभों और सदस्यता प्रमाणपत्र प्राप्त करने के तरीके की जानकारी। नए सदस्यों के लिए विशेष रूप से उपयोगी।' },
      ONLINE),
    E('E3', 'education', D(6), '10:00', 20, 0, 'published',
      { ko: '생활 한국어 회화 교실 (겨울 학기)', en: 'Everyday Korean Conversation Class (Winter Term)', hi: 'दैनिक कोरियाई वार्तालाप कक्षा (शीतकालीन सत्र)' },
      { ko: '병원·관공서·직장에서 자주 쓰는 표현을 중심으로 8주간 진행합니다. 매주 토요일 오전, 회원은 무료입니다.',
        en: 'An 8-week course focused on phrases used at clinics, public offices and work. Saturday mornings, free for members.',
        hi: 'क्लिनिक, सरकारी कार्यालयों और कार्यस्थल पर उपयोग होने वाले वाक्यों पर केंद्रित 8 सप्ताह का पाठ्यक्रम। हर शनिवार सुबह, सदस्यों के लिए निःशुल्क।' },
      HALL2),
    E('E4', 'education', D(9), '14:00', 15, 0, 'published',
      { ko: '처음 배우는 힌디어 입문 교실', en: 'Hindi for Beginners', hi: 'शुरुआती लोगों के लिए हिंदी' },
      { ko: '데바나가리 문자 읽기부터 기본 인사까지, 한국인 회원과 가족을 위한 6주 과정입니다.',
        en: 'A 6-week course for Korean members and families, from reading Devanagari script to basic greetings.',
        hi: 'कोरियाई सदस्यों और परिवारों के लिए 6 सप्ताह का पाठ्यक्रम — देवनागरी लिपि पढ़ने से लेकर बुनियादी अभिवादन तक।' },
      HALL2),
    E('E2', 'festival', D(13), '18:00', 80, 15000, 'published',
      { ko: '2027 신년 하례회 · 회원의 밤', en: '2027 New Year Gathering · Members\' Night', hi: '2027 नववर्ष मिलन · सदस्य संध्या' },
      { ko: '한 해를 함께 돌아보고 새해 계획을 나누는 자리입니다. 저녁 식사와 회원 장기자랑이 이어집니다. 참가비에는 식사가 포함됩니다.',
        en: 'Look back on the year together and share plans for the new one. Dinner and a members\' talent show follow. The fee includes dinner.',
        hi: 'साथ मिलकर बीते वर्ष को याद करें और नए वर्ष की योजनाएँ साझा करें। इसके बाद रात्रिभोज और सदस्यों का प्रतिभा कार्यक्रम होगा। शुल्क में भोजन शामिल है।' },
      HALL1),
    E('E5', 'ceremony', D(38), '11:00', 120, 0, 'published',
      { ko: '공화국의 날 기념 모임', en: 'Republic Day Celebration', hi: 'गणतंत्र दिवस समारोह' },
      { ko: '기념사와 문화 공연, 전통 간식 나눔이 있습니다. 회원이 아닌 이웃도 함께할 수 있으며 가족 동반을 환영합니다.',
        en: 'Speeches, cultural performances and traditional snacks. Neighbours who are not members are welcome too, with their families.',
        hi: 'भाषण, सांस्कृतिक प्रस्तुतियाँ और पारंपरिक नाश्ता। गैर-सदस्य पड़ोसी भी परिवार सहित आमंत्रित हैं।' },
      HALL1),
    E('E6', 'meeting', D(45), '15:00', 150, 0, 'published',
      { ko: '2027 정기 총회', en: '2027 Annual General Meeting', hi: '2027 वार्षिक आम सभा' },
      { ko: '2026년 사업·결산 보고와 2027년 사업 계획, 임원 선출 안건을 다룹니다. 의결권은 회비 납부를 마친 정회원·가족회원에게 있습니다.',
        en: 'Reports on 2026 activities and accounts, the 2027 plan and officer elections. Voting rights belong to Regular and Family members whose dues are paid.',
        hi: '2026 की गतिविधियों और लेखा की रिपोर्ट, 2027 की योजना और पदाधिकारी चुनाव। मतदान का अधिकार उन नियमित और पारिवारिक सदस्यों को है जिनका शुल्क जमा है।' },
      HALL1),
    E('E7', 'sports', D(70), '09:30', 30, 5000, 'published',
      { ko: '봄맞이 크리켓 친선 경기', en: 'Spring Friendly Cricket Match', hi: '' },
      { ko: '처음 해 보는 분도 참여할 수 있는 친선 경기입니다. 장비는 단체에서 준비합니다.',
        en: 'A friendly match open to first-timers. Equipment is provided by the association.',
        hi: '' },
      { ko: '시내 체육공원 다목적 구장', en: 'City Sports Park, Multi-use Field', hi: '' }),
    E('E9', 'festival', D(90), '13:00', 200, 0, 'draft',
      { ko: '홀리 봄 색채 축제', en: 'Holi Spring Festival of Colours', hi: 'होली — रंगों का वसंत उत्सव' },
      { ko: '친환경 색 가루로 봄을 맞이하는 야외 축제입니다. 세부 일정은 확정 후 공지합니다.',
        en: 'An outdoor festival welcoming spring with eco-friendly colour powder. Details will be announced.',
        hi: 'पर्यावरण-अनुकूल रंगों के साथ वसंत का स्वागत करने वाला खुला उत्सव। विवरण जल्द घोषित होगा।' },
      { ko: '시내 체육공원 잔디광장', en: 'City Sports Park, Lawn Plaza', hi: 'सिटी स्पोर्ट्स पार्क, लॉन प्लाज़ा' }),
    E('E10', 'education', D(-20), '19:00', 40, 0, 'published',
      { ko: '생활 정보 설명회: 체류·건강보험 기초', en: 'Living in Korea: Residence & Health Insurance Basics', hi: 'कोरिया में जीवन: निवास और स्वास्थ्य बीमा की मूल बातें' },
      { ko: '체류 관련 서류 준비와 건강보험 가입 절차를 쉬운 말로 정리해 드립니다. 개별 상담이 필요한 경우 담당 기관을 안내해 드립니다.',
        en: 'Plain-language guidance on residence paperwork and joining national health insurance. For individual cases we point you to the right office.',
        hi: 'निवास संबंधी दस्तावेज़ों और राष्ट्रीय स्वास्थ्य बीमा में शामिल होने की सरल जानकारी। व्यक्तिगत मामलों के लिए सही कार्यालय की जानकारी दी जाएगी।' },
      HALL2),
    E('E1', 'festival', D(-50), '17:00', 100, 10000, 'published',
      { ko: '디왈리 빛 축제 가족 모임', en: 'Diwali Festival of Lights Family Gathering', hi: 'दिवाली प्रकाश पर्व पारिवारिक मिलन' },
      { ko: '등불 장식과 전통 음식, 아이들을 위한 랑골리 그리기 체험이 있는 가족 모임입니다. 회원 가족 누구나 참여할 수 있습니다.',
        en: 'A family evening with lamp decorations, traditional food and a rangoli drawing corner for children. Open to all member families.',
        hi: 'दीप सज्जा, पारंपरिक भोजन और बच्चों के लिए रंगोली बनाने के कोने के साथ एक पारिवारिक शाम। सभी सदस्य परिवारों के लिए खुला।' },
      HALL1),
    E('E11', 'sports', D(-75), '08:00', 25, 0, 'published',
      { ko: '주말 아침 요가 모임', en: 'Weekend Morning Yoga', hi: 'सप्ताहांत सुबह योग' },
      { ko: '가벼운 스트레칭과 호흡 위주로 진행하는 모임입니다. 매트는 각자 준비해 주세요.',
        en: 'A gentle session of stretching and breathing. Please bring your own mat.',
        hi: 'हल्के स्ट्रेच और श्वास अभ्यास का सत्र। कृपया अपनी मैट साथ लाएँ।' },
      HALL1)
  ];

  const N = (id, cat, date, pinned, title, body) => ({ id, cat, date, pinned, status: 'published', views: 40 + (id.length * 37 + date.charCodeAt(9) * 3) % 260, title, body });
  const notices = [
    N('N1', 'dues', D(-3), true,
      { ko: '2027년 연회비 납부 안내', en: '2027 Membership Dues', hi: '2027 सदस्यता शुल्क सूचना' },
      { ko: '2027년 연회비 납부가 시작되었습니다. 마이페이지에서 카드·간편결제·계좌이체로 납부할 수 있으며, 납부가 확인되면 회원 자격 만료일이 자동으로 1년 연장됩니다.\n\n· 정회원 60,000원 · 학생회원 30,000원 · 가족회원 100,000원\n\n계좌이체는 담당자 확인 후 반영되며 영업일 기준 1~2일이 걸릴 수 있습니다.',
        en: 'Dues for 2027 are now open. You can pay by card, easy pay or bank transfer on My Page. Once payment is confirmed, your membership end date is extended by one year automatically.\n\n· Regular ₩60,000 · Student ₩30,000 · Family ₩100,000\n\nBank transfers are reflected after staff confirmation and may take 1–2 business days.',
        hi: '2027 के लिए सदस्यता शुल्क का भुगतान शुरू हो गया है। आप "मेरा पेज" पर कार्ड, ईज़ी पे या बैंक ट्रांसफ़र से भुगतान कर सकते हैं। भुगतान की पुष्टि होते ही आपकी सदस्यता की समाप्ति तिथि अपने-आप एक वर्ष बढ़ जाएगी।\n\n· नियमित ₩60,000 · छात्र ₩30,000 · पारिवारिक ₩100,000\n\nबैंक ट्रांसफ़र की पुष्टि कर्मचारी द्वारा की जाती है, इसमें 1–2 कार्यदिवस लग सकते हैं।' }),
    N('N2', 'meeting', D(-6), true,
      { ko: '2027 정기 총회 개최 공고', en: 'Notice of the 2027 Annual General Meeting', hi: '2027 वार्षिक आम सभा की सूचना' },
      { ko: '정관에 따라 2027 정기 총회를 개최합니다. 안건은 2026년 사업·결산 보고, 2027년 사업 계획 승인, 임원 선출입니다.\n\n의결권은 총회일 기준 회비 납부를 마친 정회원·가족회원에게 있습니다. 참석 여부는 행사 메뉴에서 신청해 주세요.',
        en: 'In accordance with our articles, the 2027 Annual General Meeting will be held. Agenda: 2026 activity and financial reports, approval of the 2027 plan, and officer elections.\n\nVoting rights belong to Regular and Family members whose dues are paid as of the meeting date. Please register your attendance under Events.',
        hi: 'नियमावली के अनुसार 2027 वार्षिक आम सभा आयोजित की जाएगी। कार्यसूची: 2026 की गतिविधि व वित्तीय रिपोर्ट, 2027 की योजना की स्वीकृति और पदाधिकारी चुनाव।\n\nमतदान का अधिकार सभा की तिथि तक शुल्क जमा कर चुके नियमित और पारिवारिक सदस्यों को है। कृपया "कार्यक्रम" में अपनी उपस्थिति दर्ज करें।' }),
    N('N3', 'general', D(-9), false,
      { ko: '회원 증명서 온라인 발급을 시작합니다', en: 'Membership Certificates Now Available Online', hi: 'सदस्यता प्रमाणपत्र अब ऑनलाइन उपलब्ध' },
      { ko: '이제 사무국에 요청하지 않아도 마이페이지에서 회원 증명서를 바로 발급받을 수 있습니다. 증명서마다 고유 번호가 있어, 제출받는 곳에서 "증명서 확인" 메뉴로 진위를 확인할 수 있습니다.',
        en: 'You no longer need to ask the office: membership certificates can be issued instantly on My Page. Each certificate has a unique number that the receiving party can check on the "Verify Certificate" page.',
        hi: 'अब कार्यालय से अनुरोध करने की ज़रूरत नहीं — "मेरा पेज" पर तुरंत सदस्यता प्रमाणपत्र प्राप्त करें। हर प्रमाणपत्र की एक विशिष्ट संख्या होती है, जिसे प्राप्तकर्ता "प्रमाणपत्र सत्यापन" पेज पर जाँच सकता है।' }),
    N('N4', 'event', D(-14), false,
      { ko: '디왈리 가족 모임 사진 공유 안내', en: 'Photos from the Diwali Gathering', hi: '' },
      { ko: '디왈리 가족 모임에 함께해 주셔서 감사합니다. 행사 사진은 회원 전용 앨범에 올려 두었습니다. 사진 게시를 원하지 않는 분은 사무국에 알려 주시면 바로 내리겠습니다.',
        en: 'Thank you for joining the Diwali family gathering. Photos are in the members-only album. If you would prefer a photo not to be shown, tell the office and we will remove it right away.',
        hi: '' }),
    N('N5', 'general', D(-17), false,
      { ko: '연말연시 사무국 휴무 안내', en: 'Year-end Office Closure', hi: 'वर्षांत कार्यालय अवकाश' },
      { ko: '12월 마지막 주부터 1월 첫째 주까지 사무국이 쉽니다. 이 기간에도 회비 납부와 증명서 발급은 웹사이트에서 그대로 이용할 수 있습니다.',
        en: 'The office will be closed from the last week of December to the first week of January. Dues payment and certificates remain available on the website.',
        hi: 'दिसंबर के अंतिम सप्ताह से जनवरी के पहले सप्ताह तक कार्यालय बंद रहेगा। इस दौरान भी शुल्क भुगतान और प्रमाणपत्र वेबसाइट पर उपलब्ध रहेंगे।' }),
    N('N6', 'general', D(-25), false,
      { ko: '개인정보 처리방침 개정 안내', en: 'Privacy Policy Update', hi: 'गोपनीयता नीति में बदलाव' },
      { ko: '온라인 회원 관리 도입에 맞춰 개인정보 처리방침을 고쳤습니다. 회원 가입 시 이름·지역·선호 언어만 받고, 주민등록번호는 수집하지 않습니다. 결제 정보는 결제대행사가 처리하며 단체는 카드 번호를 보관하지 않습니다.',
        en: 'We have updated our privacy policy for online membership. We only collect your name, area and preferred language, and we never collect national ID numbers. Payments are processed by the payment provider; we do not store card numbers.',
        hi: 'ऑनलाइन सदस्यता के लिए हमने अपनी गोपनीयता नीति अपडेट की है। हम केवल नाम, क्षेत्र और पसंदीदा भाषा लेते हैं, राष्ट्रीय पहचान संख्या कभी नहीं लेते। भुगतान भुगतान-सेवा प्रदाता द्वारा संसाधित होते हैं; हम कार्ड नंबर संग्रहीत नहीं करते।' }),
    N('N7', 'event', D(-31), false,
      { ko: '생활 한국어 교실 겨울 학기 수강생 모집', en: 'Winter Korean Class: Registration Open', hi: 'शीतकालीन कोरियाई कक्षा: पंजीकरण शुरू' },
      { ko: '겨울 학기 생활 한국어 교실 수강생을 20명까지 받습니다. 행사 메뉴에서 신청하면 자리가 바로 확정됩니다.',
        en: 'We are accepting up to 20 learners for the winter Korean class. Register under Events and your seat is confirmed right away.',
        hi: 'शीतकालीन कोरियाई कक्षा में 20 शिक्षार्थियों तक प्रवेश। "कार्यक्रम" में पंजीकरण करें, आपकी सीट तुरंत पक्की हो जाएगी।' }),
    N('N8', 'meeting', D(-44), false,
      { ko: '2026 하반기 운영위원 선출 결과', en: '2026 H2 Committee Election Results', hi: '' },
      { ko: '하반기 운영위원으로 4명이 선출되었습니다. 운영위원은 행사 기획과 신규 회원 안내를 맡습니다. 투표에 참여해 주신 회원 여러분께 감사드립니다.',
        en: 'Four members were elected to the committee for the second half of 2026. The committee plans events and welcomes new members. Thank you to everyone who voted.',
        hi: '' }),
    N('N9', 'dues', D(-60), false,
      { ko: '2025 사업연도 결산 공시 안내', en: '2025 Financial Statements Published', hi: 'वर्ष 2025 के वित्तीय विवरण प्रकाशित' },
      { ko: '2025 사업연도 결산서를 공시했습니다. 회비와 행사 참가비 수입, 사업별 지출 내역을 정리했습니다. 궁금한 점은 총회에서 질의할 수 있습니다.',
        en: 'Our 2025 financial statements have been published, covering dues and event income and spending by programme. Questions are welcome at the general meeting.',
        hi: 'वर्ष 2025 के वित्तीय विवरण प्रकाशित कर दिए गए हैं, जिनमें शुल्क व कार्यक्रम आय और कार्यक्रम-वार व्यय शामिल हैं। प्रश्न आम सभा में पूछे जा सकते हैं।' }),
    N('N10', 'general', D(-80), false,
      { ko: '공식 웹사이트를 새로 준비하고 있습니다', en: 'Our New Website Is on Its Way', hi: 'हमारी नई वेबसाइट जल्द आ रही है' },
      { ko: '한국어·영어·힌디어로 볼 수 있는 새 웹사이트를 준비하고 있습니다. 회원 가입과 회비 납부, 증명서 발급을 한곳에서 할 수 있게 됩니다.',
        en: 'We are preparing a new website in Korean, English and Hindi, where you can join, pay dues and get certificates in one place.',
        hi: 'हम कोरियाई, अंग्रेज़ी और हिंदी में एक नई वेबसाइट तैयार कर रहे हैं, जहाँ सदस्यता, शुल्क भुगतान और प्रमाणपत्र एक ही जगह मिलेंगे।' })
  ];

  const R = (eventId, memberId, at, paymentId) => ({ eventId, memberId, at, paymentId: paymentId || null });
  const regs = [
    R('E1', 'M1007', D(-56), 'P1011'), R('E1', 'M1001', D(-55), 'P1012'), R('E1', 'M1002', D(-54), 'P1013'), R('E1', 'M1009', D(-53), 'P1014'),
    R('E2', 'M1005', D(-5), 'P1018'),
    R('E3', 'M1003', D(-8)), R('E3', 'M1008', D(-4)), R('E3', 'M1006', D(-7)), R('E3', 'M1013', D(-6)),
    R('E8', 'M1011', D(-2)), R('E8', 'M1013', D(-9)),
    R('E6', 'M1001', D(-5)), R('E6', 'M1002', D(-5)), R('E6', 'M1005', D(-4)),
    R('E10', 'M1004', D(-27)), R('E10', 'M1006', D(-26)), R('E10', 'M1003', D(-25)),
    R('E11', 'M1009', D(-80)), R('E11', 'M1005', D(-79))
  ];
  /* 신청자 규모 맞추기 — 정원 대비 그럴듯한 신청 수. 유료 행사는 참가비 결제 기록과 함께 만든다.
     [행사, 추가 인원, 신청 시작(오늘 기준 일), 신청 기간(일)] */
  const fill = [['E2', 51, -12, 11], ['E1', 57, -62, 10], ['E6', 37, -6, 6], ['E5', 43, -5, 5], ['E8', 13, -9, 8], ['E3', 9, -10, 9], ['E4', 7, -8, 7], ['E7', 8, -4, 4], ['E10', 23, -30, 9], ['E11', 13, -84, 5]];
  fill.forEach(([eid, cnt, start, span], k) => {
    const ev = events.find(e => e.id === eid);
    for (let i = 0; i < cnt; i++) {
      const mid = activeGen[(i * 3 + k * 11) % activeGen.length];
      if (regs.some(r => r.eventId === eid && r.memberId === mid)) continue;
      const at = D(start + Math.floor(i * span / cnt));
      let pid = null;
      if (ev.fee) { const p = P(mid, 'event', ev.fee, ['card', 'easy', 'card', 'transfer'][i % 4], 'paid', at, { eventId: eid }); payments.push(p); pid = p.id; }
      regs.push(R(eid, mid, at, pid));
    }
  });

  const certs = [
    { no: 'SC-26-0412', code: 'K7Q2MX', memberId: 'M1001', issuedAt: D(-30), lang: 'en', purpose: 'general' },
    { no: 'SC-26-0418', code: 'R4HN8C', memberId: 'M1005', issuedAt: D(-8), lang: 'ko', purpose: 'submit' },
    { no: 'SC-26-0419', code: 'W8TF3P', memberId: 'M1007', issuedAt: D(-4), lang: 'ko', purpose: 'submit' }
  ];

  const settings = {
    autoApprove: false,
    seo: {
      ko: { title: '세투 한·인 커뮤니티 | 회원·행사·공지', desc: '한국에 사는 인도 출신 이웃과 한국인 회원이 함께하는 회원제 단체. 행사 안내, 공지, 온라인 회원 가입과 회비 납부.' },
      en: { title: 'Setu Korea–India Community | Membership, Events, News', desc: 'A member association connecting Indian-heritage residents and Korean neighbours. Events, notices, online membership and dues.' },
      hi: { title: 'सेतु कोरिया–भारत समुदाय | सदस्यता, कार्यक्रम, सूचनाएँ', desc: 'कोरिया में भारतीय मूल के निवासियों और कोरियाई पड़ोसियों का सदस्य संगठन। कार्यक्रम, सूचनाएँ, ऑनलाइन सदस्यता और शुल्क।' }
    }
  };

  /* 회원 ID = 회원 번호 (URL 의 me= 와 화면의 ST-… 가 같은 체계). 시드 작성용 임시 키(M1007 등)를 번호로 바꾼다 */
  const idMap = {};
  members.forEach(m => { idMap[m.id] = m.no; m.id = m.no; });
  payments.forEach(p => { p.memberId = idMap[p.memberId]; });
  regs.forEach(r => { r.memberId = idMap[r.memberId]; });
  certs.forEach(c => { c.memberId = idMap[c.memberId]; });

  return {
    v: SEED_VERSION, org, plans, members, payments, events, notices, regs, certs, settings,
    seq: { member: 136, cert: 419, pay: 2000 },
    ui: { role: 'visitor', lang: 'ko', meId: idMap.M1007, guide: true }
  };
}
