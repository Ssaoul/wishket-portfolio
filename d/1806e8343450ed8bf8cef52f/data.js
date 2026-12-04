/* 가상 시드 데이터 — 실제 소스코드는 NDA 체결 뒤 공유되므로, 아래 진단 내용은 전부 '이런 형태로 나온다'를 보여주는 가상 예시입니다. */
window.SEED = {
  project: {
    name: '말하기 놀이터 (가칭)',
    summary: '아이가 화면의 영어 문장을 소리 내 읽으면 음성 인식 → 채점 → 별·스티커 보상으로 이어지는 학습 웹',
    stack: 'HTML · 자바스크립트 단일 페이지 / 브라우저 내장 음성 인식 / 브라우저 저장소',
    users: '지인 자녀 약 20명 (비공식 사용)',
    diagDate: '2026-12-15',
  },

  plan: [
    { id: 'p1', time: '09:00', title: '킥오프 화상 미팅 (30분)', desc: '대표님께 서비스 시연을 받고, 가장 불편한 점 3가지를 먼저 듣습니다.', done: true },
    { id: 'p2', time: '09:30', title: '소스 수령 · 실행 환경 재현', desc: '보안 저장소로 받은 소스를 격리된 작업 폴더에서 그대로 띄워 봅니다.', done: true },
    { id: 'p3', time: '10:30', title: '구조·품질 진단', desc: '파일 구성, 중복 코드, 화면/채점/저장 로직이 섞인 정도를 봅니다.', done: true },
    { id: 'p4', time: '13:00', title: '기기·OS별 실제 동작 점검', desc: '아이폰·안드로이드·PC·태블릿·카카오톡 내 브라우저에서 마이크부터 보상까지 직접 눌러 봅니다.', done: false },
    { id: 'p5', time: '14:30', title: '음성 인식·채점 흐름 분석', desc: '인식 실패, 잡음, 짧은 단어에서 어떻게 반응하는지 확인합니다.', done: false },
    { id: 'p6', time: '15:30', title: '유료 전환 보완점 정리', desc: '로그인·결제·아동 개인정보·백업 등 돈을 받기 전 꼭 필요한 것을 추립니다.', done: false },
    { id: 'p7', time: '16:30', title: '판단 매트릭스 작성', desc: '이어서 개발 vs 새로 개발을 항목별 점수로 비교합니다.', done: false },
    { id: 'p8', time: '17:30', title: '결과 공유 화상 미팅 (30분)', desc: '리포트를 함께 보며 질문에 답하고, 다음 단계를 정합니다.', done: false },
  ],

  findings: [
    { id: 'f1', area: '구조', severity: 'high', title: '화면·채점·저장 코드가 한 파일(약 3,400줄)에 몰려 있음', detail: '한 곳을 고치면 다른 기능이 깨질 가능성이 높습니다. 기능을 추가할수록 수정 비용이 커집니다.', fix: '채점·음성·저장을 각각 분리된 파일로 나누기', effort: 'M', status: 'confirmed', ack: true },
    { id: 'f2', area: '보안', severity: 'high', title: '외부 서비스 접속 키가 화면 코드 안에 그대로 보임', detail: '누구나 브라우저에서 키를 꺼내 쓸 수 있어, 요금이 대신 청구될 수 있습니다.', fix: '키는 서버에만 두고 화면은 서버를 거쳐 호출', effort: 'S', status: 'confirmed', ack: true },
    { id: 'f3', area: '개인정보', severity: 'high', title: '아이 음성 녹음이 보호자 동의 절차 없이 저장됨', detail: '만 14세 미만은 법정대리인 동의가 필요합니다. 유료 전환 전 반드시 정리해야 합니다.', fix: '녹음 저장을 기본 끔 + 보호자 동의 화면 추가', effort: 'S', status: 'confirmed', ack: false },
    { id: 'f4', area: 'OS', severity: 'high', title: '아이폰 사파리에서 마이크 권한 요청이 거절됨', detail: '버튼을 누른 순간이 아니라 화면이 뜰 때 마이크를 요청해 아이폰이 막습니다.', fix: '"말하기 시작" 버튼을 누를 때 권한 요청', effort: 'S', status: 'open', ack: false },
    { id: 'f5', area: '안정성', severity: 'high', title: '음성 인식이 실패하면 재시도 없이 화면이 멈춤', detail: '조용한 방이 아니면 자주 일어납니다. 아이는 이유를 모른 채 앱을 닫습니다.', fix: '실패 안내 + "다시 말해 볼까?" 버튼 + 3회 실패 시 건너뛰기', effort: 'S', status: 'open', ack: false },
    { id: 'f6', area: '채점', severity: 'mid', title: '철자가 완전히 같아야 정답 처리됨', detail: "\"I'm\"과 \"I am\", \"color\"와 \"colour\"처럼 맞게 말해도 오답이 됩니다.", fix: '축약형·표기 차이를 같은 말로 보는 비교 규칙 추가', effort: 'S', status: 'confirmed', ack: false },
    { id: 'f7', area: '데이터', severity: 'mid', title: '학습 기록이 기기 안에만 저장됨', detail: '기기를 바꾸거나 브라우저 기록을 지우면 별·진도가 모두 사라집니다.', fix: '계정 기반 서버 저장으로 전환', effort: 'M', status: 'open', ack: false },
    { id: 'f8', area: '구조', severity: 'mid', title: '거의 같은 함수가 화면마다 복사되어 있음 (14개)', detail: 'AI 도구로 화면을 하나씩 만들 때 흔히 생깁니다. 버그를 한 곳에서 고쳐도 나머지에 남습니다.', fix: '공통 함수 하나로 합치기', effort: 'S', status: 'open', ack: false },
    { id: 'f9', area: '성능', severity: 'mid', title: '보상 애니메이션 이미지가 원본 그대로(약 18MB)', detail: '데이터가 느린 곳에서 첫 화면이 10초 이상 걸립니다.', fix: '이미지 압축·필요할 때 불러오기', effort: 'S', status: 'resolved', ack: true },
    { id: 'f10', area: '운영', severity: 'low', title: '오류 기록이 남지 않음', detail: '아이가 "안 돼요"라고 해도 무엇이 문제였는지 알 방법이 없습니다.', fix: '오류 수집 도구 연결', effort: 'S', status: 'open', ack: false },
    { id: 'f11', area: '사용성', severity: 'low', title: '버튼이 작아 아이 손가락으로 누르기 어려움', detail: '주요 버튼 높이가 32px 정도입니다. 아이 대상은 48px 이상을 권합니다.', fix: '버튼 크기·간격 키우기', effort: 'S', status: 'open', ack: false },
    { id: 'f12', area: '운영', severity: 'low', title: '수정하면 바로 실제 화면에 반영됨', detail: '테스트용 주소가 없어 실수가 그대로 아이들에게 보입니다.', fix: '테스트용 주소를 따로 두고 확인 후 반영', effort: 'S', status: 'open', ack: false },
  ],

  osRows: [
    { id: 'ios', name: '아이폰 · 사파리', kind: '모바일' },
    { id: 'aos', name: '안드로이드 · 크롬', kind: '모바일' },
    { id: 'ipad', name: '아이패드 · 사파리', kind: '태블릿' },
    { id: 'atab', name: '안드로이드 태블릿', kind: '태블릿' },
    { id: 'win', name: '윈도우 PC · 크롬', kind: 'PC' },
    { id: 'mac', name: '맥 · 사파리', kind: 'PC' },
    { id: 'inapp', name: '카카오톡 등 앱 내 브라우저', kind: '모바일' },
  ],
  osCols: [
    { id: 'load', name: '첫 화면' },
    { id: 'mic', name: '마이크 권한' },
    { id: 'stt', name: '음성 인식' },
    { id: 'tts', name: '원어민 재생' },
    { id: 'reward', name: '보상 애니메이션' },
    { id: 'save', name: '기록 저장' },
  ],
  osCells: {
    'ios|load': 'ok', 'ios|mic': 'fail', 'ios|stt': 'fail', 'ios|tts': 'warn', 'ios|reward': 'ok', 'ios|save': 'warn',
    'aos|load': 'ok', 'aos|mic': 'ok', 'aos|stt': 'ok', 'aos|tts': 'ok', 'aos|reward': 'ok', 'aos|save': 'ok',
    'ipad|load': 'ok', 'ipad|mic': 'fail', 'ipad|stt': 'fail', 'ipad|tts': 'warn', 'ipad|reward': 'ok', 'ipad|save': 'warn',
    'atab|load': 'ok', 'atab|mic': 'ok', 'atab|stt': 'warn', 'atab|tts': 'ok', 'atab|reward': 'warn', 'atab|save': 'ok',
    'win|load': 'ok', 'win|mic': 'ok', 'win|stt': 'ok', 'win|tts': 'ok', 'win|reward': 'ok', 'win|save': 'ok',
    'mac|load': 'ok', 'mac|mic': 'ok', 'mac|stt': 'warn', 'mac|tts': 'ok', 'mac|reward': 'ok', 'mac|save': 'ok',
    'inapp|load': 'warn', 'inapp|mic': 'fail', 'inapp|stt': 'fail', 'inapp|tts': 'warn', 'inapp|reward': 'ok', 'inapp|save': 'warn',
  },

  criteria: [
    { id: 'c1', name: '코드 구조', desc: '기능별로 나뉘어 있어 고치기 쉬운가', weight: 3, score: 2 },
    { id: 'c2', name: '핵심 흐름 완성도', desc: '읽기 → 인식 → 채점 → 보상이 실제로 잘 도는가', weight: 3, score: 4 },
    { id: 'c3', name: '보안·개인정보', desc: '키 노출·아동 정보 문제를 고칠 수 있는 구조인가', weight: 2, score: 3 },
    { id: 'c4', name: '기기 호환성', desc: '아이폰·앱 내 브라우저 문제를 부분 수정으로 풀 수 있는가', weight: 2, score: 3 },
    { id: 'c5', name: '디자인 자산 재사용', desc: '그림·화면 디자인을 그대로 살릴 수 있는가', weight: 2, score: 5 },
    { id: 'c6', name: '유료 기능 확장성', desc: '로그인·결제·서버 저장을 붙일 자리가 있는가', weight: 3, score: 2 },
    { id: 'c7', name: '외부 음성 서비스 교체', desc: '인식·발음평가 부분만 갈아 끼울 수 있는가', weight: 2, score: 3 },
  ],

  paid: [
    { id: 'pd1', group: '계정·결제', title: '보호자 계정 로그인', desc: '아이별 기록을 보호자 계정 아래 묶습니다.', priority: '필수', done: false },
    { id: 'pd2', group: '계정·결제', title: '정기결제(구독) 연결', desc: '월 구독 · 해지 · 환불 흐름까지.', priority: '필수', done: false },
    { id: 'pd3', group: '계정·결제', title: '무료 체험 → 유료 전환 화면', desc: '몇 개 문장까지 무료인지 정합니다.', priority: '권장', done: false },
    { id: 'pd4', group: '아동 개인정보', title: '만 14세 미만 법정대리인 동의', desc: '가입 시 보호자 동의 절차.', priority: '필수', done: false },
    { id: 'pd5', group: '아동 개인정보', title: '음성 녹음 저장 여부·보관 기간 고지', desc: '기본은 저장하지 않고, 저장 시 기간을 안내합니다.', priority: '필수', done: true },
    { id: 'pd6', group: '아동 개인정보', title: '이용약관·개인정보처리방침', desc: '유료 서비스에 맞게 새로 작성합니다.', priority: '필수', done: false },
    { id: 'pd7', group: '운영 안정성', title: '서버 저장 + 매일 백업', desc: '기기를 바꿔도 진도가 남도록.', priority: '필수', done: false },
    { id: 'pd8', group: '운영 안정성', title: '오류 알림', desc: '문제가 생기면 대표님께 먼저 알림이 가게.', priority: '권장', done: false },
    { id: 'pd9', group: '운영 안정성', title: '테스트용 주소 분리', desc: '실제 아이들 화면과 시험 화면을 나눕니다.', priority: '권장', done: true },
    { id: 'pd10', group: '보호자 경험', title: '주간 학습 리포트', desc: '아이가 몇 문장을 말했는지 보호자에게 보여 줍니다.', priority: '선택', done: false },
    { id: 'pd11', group: '보호자 경험', title: '문의·환불 요청 창구', desc: '유료 서비스의 기본 창구.', priority: '필수', done: false },
  ],

  voice: [
    { id: 'v1', name: '현재 방식: 브라우저 내장 인식', type: '지금 쓰는 것', cost: '무료', accuracy: 2, kid: 1, pron: 1, ios: 1, effort: '없음',
      good: '추가 비용 없음, 이미 연결됨', bad: '아이 목소리 인식률이 낮고, 아이폰·앱 내 브라우저에서 안 되는 경우가 많음', fit: false },
    { id: 'v2', name: '클라우드 음성 인식(STT) API', type: '말 → 글자', cost: '사용량 과금', accuracy: 4, kid: 3, pron: 1, ios: 5, effort: '작음',
      good: '모든 기기에서 같은 품질, 잡음에 강함', bad: '"무엇을 말했는지"만 알려 줌. 발음이 원어민에 가까운지는 모름', fit: false },
    { id: 'v3', name: '발음 평가 전용 API', type: '발음 점수', cost: '사용량 과금', accuracy: 4, kid: 4, pron: 5, ios: 5, effort: '중간',
      good: '단어·음소별 발음 점수, 억양·유창성 점수 제공 — 채점 화면에 바로 쓰기 좋음', bad: '호출당 비용이 STT보다 높은 편, 서버 연결 필요', fit: true },
    { id: 'v4', name: '대화형 AI 음성', type: '자유 대화', cost: '사용량 과금(높음)', accuracy: 4, kid: 3, pron: 2, ios: 5, effort: '큼',
      good: '정해진 문장 밖의 자유 대화 연습 가능', bad: '아동 대상 답변 관리 필요, 비용 예측이 어려움 — 2단계 이후 검토 권장', fit: false },
  ],
  voiceChoice: 'v3',

  roadmap: [
    // 금액은 개발자 1명 기준 대략 범위(만 원, 부가세 별도). 실제 견적은 소스 확인 후 달라질 수 있음
    { id: 'r1', phase: '1단계', title: '급한 불 끄기', weeks: '1~2주', wMin: 1, wMax: 2, size: 'S', cost: [100, 200],
      items: ['접속 키를 서버로 옮기기', '아이폰 마이크 권한 수정', '인식 실패 시 다시 말하기 버튼', '녹음 저장 기본 끔'] },
    { id: 'r2', phase: '2단계', title: '뼈대 정리', weeks: '3~4주', wMin: 3, wMax: 4, size: 'M', cost: [300, 450],
      items: ['화면·채점·음성·저장 파일 분리', '중복 함수 정리', '테스트용 주소 분리', '오류 기록 연결'] },
    { id: 'r3', phase: '3단계', title: '발음 평가 연결', weeks: '2~3주', wMin: 2, wMax: 3, size: 'M', cost: [200, 350], note: '발음 평가 서비스 사용료는 별도(사용량 과금)',
      items: ['발음 평가 API를 서버 경유로 연결', '단어별 점수를 보여 주는 채점 화면', '보상 기준을 점수 구간으로 재설계'] },
    { id: 'r4', phase: '4단계', title: '유료 전환 준비', weeks: '3~4주', wMin: 3, wMax: 4, size: 'L', cost: [350, 550], note: '결제 대행 수수료·약관 법률 검토 비용은 별도',
      items: ['보호자 계정·법정대리인 동의', '구독 결제·해지', '서버 저장·백업', '약관·개인정보처리방침'] },
  ],

  nda: [
    { id: 'n1', title: 'NDA 체결 후에만 소스 수령', desc: '체결 전에는 화면 시연만 봅니다.', done: true },
    { id: 'n2', title: '비공개 저장소 · 개별 초대로만 공유', desc: '메일 첨부나 공개 링크로 받지 않습니다.', done: true },
    { id: 'n3', title: '진단용 격리 폴더에서만 작업', desc: '개인 프로젝트와 섞지 않습니다.', done: false },
    { id: 'n4', title: '디자인·그림 파일은 리포트에 원본 미포함', desc: '리포트에는 문제 위치를 설명하는 부분 캡처만 씁니다.', done: false },
    { id: 'n5', title: '소스를 외부 AI 서비스에 올리지 않음', desc: '진단 도구는 내 컴퓨터 안에서만 실행합니다.', done: false },
    { id: 'n6', title: '진단 종료 후 사본 파기 · 파기 확인서 전달', desc: '날짜와 함께 확인서를 드립니다.', done: false },
  ],

  questions: [
    { id: 'q1', from: 'owner', text: '새로 만들면 지금 그린 캐릭터와 화면 디자인은 버려야 하나요?', answer: '아니요. 그림·색·화면 배치는 그대로 살리고, 그 아래 동작하는 코드만 정리하는 방식이 가능합니다. 판단 매트릭스의 "디자인 자산 재사용" 항목이 그 점수입니다.', at: '2026-12-15 10:12' },
    { id: 'q2', from: 'owner', text: '아이폰에서 가끔 안 되는 게 제 코드 문제인가요, 아이폰 문제인가요?', answer: '', at: '2026-12-15 11:40' },
  ],

  practice: [
    'I like apples.',
    'Can I have some water?',
    "I'm going to the park.",
    'The cat is on the bed.',
    'What color is your bag?',
    'Thank you very much.',
  ],
  heardPresets: [
    { label: '정확히 말함', heard: "I'm going to the park." },
    { label: '축약형으로 말함', heard: 'I am going to the park.' },
    { label: '단어 하나 빠짐', heard: 'I going to the park.' },
    { label: '잡음 섞임', heard: "I'm going to that bark." },
  ],
  labHistory: [],
};
