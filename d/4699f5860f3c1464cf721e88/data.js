/* 가상 시드 데이터 — 학원·사람 이름, 숫자는 모두 제안용 가상 데이터입니다. */
(function () {
  'use strict';
  var TODAY = '2026-12-18'; // 시연 기준일 (금)

  // 결정적 난수 — 새로고침해도 같은 시드가 나오도록
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rand = rng(160193);
  function pick(arr) { return arr[Math.floor(rand() * arr.length)]; }
  function D(s) { return new Date(s + 'T00:00:00Z'); }
  function addDays(s, n) { var x = D(s); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); }
  var WD = ['일', '월', '화', '수', '목', '금', '토'];
  function wd(s) { return WD[D(s).getUTCDay()]; }

  var programs = [
    {
      key: 'ops', name: '운영 관리', icon: 'calendar', price: 99000, home: '#/ops',
      thumbCap: '실제 화면 · 오늘 현황과 출석 체크',
      tagline: '출석·원비·시간표를 한 화면에서. 원장님 노트를 그대로 옮겼어요.',
      features: ['오늘 수업 학생과 출석 체크', '학생별 진도·수업 요일 관리', '월별 원비 납부·미납 확인', '선생님별 담당 학생 구분']
    },
    {
      key: 'quiz', name: '음악이론 문제은행', icon: 'note', price: 79000, home: '#/quiz',
      thumbCap: '실제 화면 · 악보 그림이 든 문제 목록',
      tagline: '음이름·박자·음정·조표 문제를 골라 숙제로 보내고 자동으로 채점해요.',
      features: ['영역·난이도별 문제 목록', '악보 그림이 들어간 문제 직접 등록', '시험지 만들어 학생에게 숙제로 배정', '자동 채점과 문항별 정답률']
    },
    {
      key: 'report', name: '학생 성장리포트', icon: 'growth', price: 69000, home: '#/report',
      thumbCap: '실제 화면 · 영역별 평가와 점수 추이',
      tagline: '출석·이론 점수·진도를 모아 매달 학부모님께 보내는 성장 기록.',
      features: ['출석률·이론 점수 자동 집계', '리듬감·음감 등 5가지 영역 평가', '선생님 한마디와 다음 달 목표', '학부모 휴대폰으로 바로 공개']
    }
  ];

  var teachers = [
    { id: 't1', name: '김수진', title: '원장', subject: '피아노' },
    { id: 't2', name: '박지영', title: '선생님', subject: '피아노' },
    { id: 't3', name: '이현우', title: '선생님', subject: '바이올린' }
  ];

  var students = [
    { id: 's1', name: '이서윤', grade: '초3', instrument: '피아노', teacherId: 't1', book: '바이엘 3', progress: 62, days: ['월', '수', '금'], time: '15:00', fee: 170000, guardian: '어머님', joined: '2025-03-04', memo: '왼손 리듬 보강 중. 칭찬하면 집중력이 좋아져요.' },
    { id: 's2', name: '김도윤', grade: '초5', instrument: '피아노', teacherId: 't1', book: '체르니 30', progress: 35, days: ['화', '목'], time: '16:00', fee: 170000, guardian: '아버님', joined: '2023-09-01', memo: '콩쿠르 준비 의향 있음. 3월 상담 예정.' },
    { id: 's3', name: '박하은', grade: '초2', instrument: '피아노', teacherId: 't2', book: '바이엘 2', progress: 80, days: ['월', '수', '금'], time: '14:00', fee: 160000, guardian: '어머님', joined: '2026-03-02', memo: '' },
    { id: 's4', name: '최지호', grade: '중1', instrument: '피아노', teacherId: 't1', book: '체르니 40', progress: 20, days: ['화', '금'], time: '18:00', fee: 190000, guardian: '어머님', joined: '2022-04-11', memo: '시험 기간엔 주 1회로 조정.' },
    { id: 's5', name: '정수아', grade: '초4', instrument: '피아노', teacherId: 't2', book: '체르니 100', progress: 55, days: ['월', '수'], time: '16:30', fee: 170000, guardian: '어머님', joined: '2024-06-03', memo: '' },
    { id: 's6', name: '강민준', grade: '초6', instrument: '바이올린', teacherId: 't3', book: '스즈키 3권', progress: 40, days: ['화', '목'], time: '17:00', fee: 200000, guardian: '아버님', joined: '2024-02-19', memo: '활 쓰는 양 꾸준히 지도 중.' },
    { id: 's7', name: '윤채원', grade: '초1', instrument: '피아노', teacherId: 't2', book: '바이엘 1', progress: 30, days: ['월', '수', '금'], time: '13:30', fee: 160000, guardian: '어머님', joined: '2026-09-01', memo: '처음 배우는 학생. 손 모양 위주.' },
    { id: 's8', name: '임지안', grade: '중2', instrument: '피아노', teacherId: 't1', book: '소나티네', progress: 70, days: ['수', '토'], time: '19:00', fee: 190000, guardian: '어머님', joined: '2021-03-08', memo: '' },
    { id: 's9', name: '한예린', grade: '초3', instrument: '피아노', teacherId: 't2', book: '바이엘 4', progress: 15, days: ['화', '목', '금'], time: '15:30', fee: 170000, guardian: '할머님', joined: '2025-08-18', memo: '하원 시 보호자 확인 필요.' },
    { id: 's10', name: '오시우', grade: '초5', instrument: '바이올린', teacherId: 't3', book: '스즈키 2권', progress: 65, days: ['월', '목'], time: '17:30', fee: 200000, guardian: '어머님', joined: '2025-01-06', memo: '' },
    { id: 's11', name: '서지유', grade: '초4', instrument: '피아노', teacherId: 't2', book: '체르니 100', progress: 85, days: ['화', '금'], time: '14:30', fee: 170000, guardian: '아버님', joined: '2024-11-04', memo: '' },
    { id: 's12', name: '신유준', grade: '초2', instrument: '바이올린', teacherId: 't3', book: '스즈키 1권', progress: 50, days: ['수', '금'], time: '16:00', fee: 180000, guardian: '어머님', joined: '2026-05-04', memo: '' }
  ];
  students.forEach(function (s) { s.active = true; });

  // 학생별 기본 실력(가상) — 점수·평가 생성용
  var ability = {};
  students.forEach(function (s) { ability[s.id] = 0.55 + rand() * 0.33; });
  ability.s1 = 0.62;

  // ── 출석: 8월부터 기준일까지, 수업 요일만
  var holidays = { '2026-09-24': 1, '2026-09-25': 1, '2026-09-26': 1, '2026-10-03': 1, '2026-10-05': 1, '2026-10-09': 1, '2026-08-15': 1 };
  var attendance = {};
  var day = '2026-08-03';
  while (day <= TODAY) {
    if (!holidays[day]) {
      var w = wd(day);
      students.forEach(function (s) {
        if (s.days.indexOf(w) < 0 || day < s.joined) return;
        if (day === TODAY && s.time >= '15:00') return; // 오늘 오후 수업은 아직 미체크
        var r = rand();
        var st = r < 0.88 ? 'P' : r < 0.95 ? 'L' : 'A';
        if (!attendance[day]) attendance[day] = {};
        attendance[day][s.id] = st;
      });
    }
    day = addDays(day, 1);
  }

  // ── 원비
  var payments = [];
  var methods = ['카드', '계좌이체', '카드', '카드', '현금'];
  ['2026-10', '2026-11', '2026-12'].forEach(function (m) {
    students.forEach(function (s) {
      var unpaid = (m === '2026-12' && ['s4', 's6', 's9', 's12'].indexOf(s.id) >= 0) || (m === '2026-11' && s.id === 's6');
      var dd = 1 + Math.floor(rand() * 9);
      payments.push({
        id: 'p-' + m + '-' + s.id, studentId: s.id, month: m, amount: s.fee,
        status: unpaid ? 'unpaid' : 'paid',
        paidAt: unpaid ? '' : m + '-' + (dd < 10 ? '0' + dd : dd),
        method: unpaid ? '' : pick(methods)
      });
    });
  });

  // ── 음악이론 문제 (staff: 악보 그림 / clef: treble 높은음자리표, bass 낮은음자리표)
  var questions = [
    { id: 'q1', area: '음이름', level: 1, text: '그림의 음표는 어떤 음일까요?', staff: { clef: 'treble', note: 'G4' }, choices: ['도', '레', '솔', '시'], answer: 2, explain: '높은음자리표의 둘째 줄은 "솔"이에요. 높은음자리표가 감싸고 있는 줄이기도 해요.' },
    { id: 'q2', area: '음이름', level: 2, text: '그림의 음표는 어떤 음일까요?', staff: { clef: 'bass', note: 'F3' }, choices: ['미', '파', '라', '도'], answer: 1, explain: '낮은음자리표의 넷째 줄은 "파"예요. 자리표의 두 점 사이에 있는 줄이에요.' },
    { id: 'q3', area: '박자·리듬', level: 1, text: '4분의 4박자에서 한 마디에 들어가는 4분음표는 몇 개일까요?', choices: ['2개', '3개', '4개', '6개'], answer: 2, explain: '4분의 4박자는 4분음표를 한 박으로, 한 마디에 4박이 들어가요.' },
    { id: 'q4', area: '박자·리듬', level: 2, text: '점2분음표는 4분음표 몇 개의 길이와 같을까요?', choices: ['1개', '2개', '3개', '4개'], answer: 2, explain: '2분음표(2박)에 점이 붙으면 반만큼(1박) 늘어나 모두 3박이 돼요.' },
    { id: 'q5', area: '박자·리듬', level: 1, text: '8분음표 2개를 합친 길이와 같은 음표는 무엇일까요?', choices: ['16분음표', '4분음표', '2분음표', '온음표'], answer: 1, explain: '8분음표는 반 박이라 2개를 합치면 4분음표 한 박이 돼요.' },
    { id: 'q6', area: '음정', level: 2, text: '"도"에서 "미"까지의 음정은 무엇일까요?', choices: ['장2도', '단3도', '장3도', '완전4도'], answer: 2, explain: '도-레-미 세 음을 세어 3도이고, 반음이 없어 장3도예요.' },
    { id: 'q7', area: '음정', level: 2, text: '"도"에서 "솔"까지의 음정은 무엇일까요?', choices: ['완전4도', '완전5도', '장6도', '단6도'], answer: 1, explain: '도-레-미-파-솔 다섯 음을 세어 5도, 완전5도라고 불러요.' },
    { id: 'q8', area: '음정', level: 1, text: '건반에서 "미"와 "파" 사이의 거리는 무엇일까요?', choices: ['온음', '반음', '장3도', '완전4도'], answer: 1, explain: '미와 파 사이에는 검은 건반이 없어서 반음이에요. 시와 도 사이도 반음이에요.' },
    { id: 'q9', area: '조표', level: 2, text: '조표에 샵(♯)이 1개 붙은 장조는 무엇일까요?', choices: ['다장조', '사장조', '라장조', '바장조'], answer: 1, explain: '샵 1개(파♯)는 사장조(G장조)예요.' },
    { id: 'q10', area: '조표', level: 2, text: '조표에 플랫(♭)이 1개 붙은 장조는 무엇일까요?', choices: ['바장조', '내림나장조', '사장조', '라장조'], answer: 0, explain: '플랫 1개(시♭)는 바장조(F장조)예요.' },
    { id: 'q11', area: '화음', level: 2, text: '다장조의 으뜸화음(I)을 이루는 세 음은 무엇일까요?', choices: ['도·미·솔', '레·파·라', '파·라·도', '솔·시·레'], answer: 0, explain: '으뜸음 "도" 위로 3도씩 쌓은 도·미·솔이 다장조의 으뜸화음이에요.' },
    { id: 'q12', area: '악상기호', level: 1, text: 'crescendo(크레셴도)의 뜻은 무엇일까요?', choices: ['점점 여리게', '점점 세게', '점점 빠르게', '처음 빠르기로'], answer: 1, explain: 'crescendo는 "점점 세게", 반대말 decrescendo는 "점점 여리게"예요.' },
    { id: 'q13', area: '악상기호', level: 2, text: 'Andante(안단테)는 어떤 빠르기일까요?', choices: ['매우 빠르게', '빠르게', '느리게 걷는 빠르기로', '아주 느리게'], answer: 2, explain: 'Andante는 "걷는 듯한 빠르기"로, Moderato(보통 빠르기)보다 조금 느려요.' },
    { id: 'q14', area: '악상기호', level: 1, text: '음표 위의 늘임표(페르마타)는 어떻게 연주할까요?', choices: ['짧게 끊어서', '음을 알맞게 늘여서', '세게 강조해서', '한 옥타브 높여서'], answer: 1, explain: '늘임표가 붙은 음은 박자보다 알맞게 늘여서 연주해요.' },
    { id: 'q15', area: '조표', level: 1, text: '사장조의 으뜸음(첫 음)은 무엇일까요?', choices: ['도', '레', '파', '솔'], answer: 3, explain: '사장조는 G장조라서 으뜸음이 "솔"이에요.' },
    { id: 'q16', area: '악상기호', level: 3, text: '악보에 D.C.가 적혀 있으면 어떻게 할까요?', choices: ['처음으로 돌아가서 연주', '세뇨(S 모양) 표시로 돌아가서 연주', '여기서 끝내기', '한 번 더 반복 후 다음으로'], answer: 0, explain: 'D.C.(다 카포)는 "처음으로 돌아가서"라는 뜻이에요. Fine가 있으면 거기서 끝내요.' },
    { id: 'q17', area: '음이름', level: 1, text: '그림의 음표는 어떤 음일까요?', staff: { clef: 'treble', note: 'C4' }, choices: ['도', '레', '라', '시'], answer: 0, explain: '높은음자리표 아래 덧줄 하나에 걸친 음은 "가운데 도"예요.' },
    { id: 'q18', area: '박자·리듬', level: 1, text: '4분의 3박자 한 마디에 들어가는 4분음표는 몇 개일까요?', choices: ['2개', '3개', '4개', '5개'], answer: 1, explain: '4분의 3박자는 4분음표를 한 박으로, 한 마디에 3박이 들어가요.' },
    { id: 'q19', area: '음이름', level: 2, text: '그림의 음표는 어떤 음일까요?', staff: { clef: 'treble', note: 'E4' }, choices: ['도', '레', '미', '파'], answer: 2, explain: '높은음자리표 첫째 줄(맨 아래 줄)은 "미"예요. 줄의 음은 아래부터 미-솔-시-레-파예요.' }
  ];

  var allIds = students.map(function (s) { return s.id; });
  var quizSets = [
    { id: 'qs0', title: '9월 기초 진단', questionIds: ['q1', 'q3', 'q4', 'q12', 'q8'], assigned: allIds.slice(), due: '2026-09-23', createdBy: 't1', created: '2026-09-14' },
    { id: 'qs1', title: '10월 음이름 점검', questionIds: ['q1', 'q2', 'q17', 'q15', 'q11'], assigned: allIds.slice(), due: '2026-10-28', createdBy: 't1', created: '2026-10-19' },
    { id: 'qs2', title: '11월 박자·리듬 확인', questionIds: ['q3', 'q4', 'q5', 'q18', 'q13'], assigned: allIds.slice(), due: '2026-11-25', createdBy: 't2', created: '2026-11-16' },
    { id: 'qs5', title: '12월 1주 음이름 복습', questionIds: ['q1', 'q2', 'q17', 'q19', 'q15'], assigned: allIds.slice(), due: '2026-12-09', createdBy: 't1', created: '2026-12-01' },
    { id: 'qs3', title: '12월 3주 숙제 · 음정과 조표', questionIds: ['q6', 'q7', 'q8', 'q9', 'q10'], assigned: ['s1', 's2', 's3', 's5', 's9', 's11'], due: '2026-12-23', createdBy: 't2', created: '2026-12-15' },
    { id: 'qs4', title: '악상기호 기초 (준비 중)', questionIds: ['q12', 'q13', 'q14', 'q16'], assigned: [], due: '2026-12-30', createdBy: 't1', created: '2026-12-17' }
  ];

  var qMap = {};
  questions.forEach(function (q) { qMap[q.id] = q; });
  var submissions = [];
  var growth = { qs0: 0, qs1: 0.04, qs2: 0.08, qs5: 0.1, qs3: 0.11 };
  quizSets.forEach(function (set) {
    if (set.id === 'qs4') return;
    var who = set.id === 'qs3' ? ['s2', 's5', 's11'] : set.assigned;
    who.forEach(function (sid) {
      var st = students.filter(function (s) { return s.id === sid; })[0];
      if (st.joined > set.due) return;
      var p = Math.min(0.97, ability[sid] + growth[set.id]);
      var answers = {}, correct = 0;
      set.questionIds.forEach(function (qid) {
        var q = qMap[qid];
        if (rand() < p) { answers[qid] = q.answer; correct++; }
        else { var c; do { c = Math.floor(rand() * 4); } while (c === q.answer); answers[qid] = c; }
      });
      // 제출일은 마감일과 시연 기준일 중 이른 날보다 뒤일 수 없다 (미래 제출 방지)
      var last = set.due < TODAY ? set.due : TODAY;
      var date = addDays(last, -Math.floor(rand() * 4));
      if (date <= set.created) date = addDays(set.created, 1);
      submissions.push({
        id: 'sub-' + set.id + '-' + sid, setId: set.id, studentId: sid, answers: answers,
        score: Math.round(correct / set.questionIds.length * 100),
        date: date
      });
    });
  });

  // 12월 3주 숙제는 자동 채점이 보이도록 정답·오답이 섞인 제출로 고정 (이서윤은 미제출 → 학부모 시연용)
  var qs3Fixed = {
    s2: { date: '2026-12-16', answers: { q6: 2, q7: 1, q8: 1, q9: 0, q10: 0 } },  // 4번 틀림 → 80점
    s5: { date: '2026-12-17', answers: { q6: 2, q7: 0, q8: 1, q9: 2, q10: 0 } },  // 2·4번 틀림 → 60점
    s11: { date: '2026-12-17', answers: { q6: 2, q7: 1, q8: 1, q9: 1, q10: 0 } }, // 모두 정답 → 100점
    s3: { date: '2026-12-18', answers: { q6: 1, q7: 1, q8: 1, q9: 3, q10: 1 } }   // 1·4·5번 틀림 → 40점
  };
  submissions = submissions.filter(function (x) { return x.setId !== 'qs3'; });
  Object.keys(qs3Fixed).forEach(function (sid) {
    var f = qs3Fixed[sid], ok = 0, ids = Object.keys(f.answers);
    ids.forEach(function (qid) { if (qMap[qid].answer === f.answers[qid]) ok++; });
    submissions.push({ id: 'sub-qs3-' + sid, setId: 'qs3', studentId: sid, answers: f.answers, score: Math.round(ok / ids.length * 100), date: f.date });
  });

  // 시연 대표 학생 이서윤(s1)은 꾸준히 오르는 흐름으로 고정: 이론 40 → 60 → 80 → 100점
  var s1Plan = { qs0: { ok: 2, date: '2026-09-22' }, qs1: { ok: 3, date: '2026-10-27' }, qs2: { ok: 4, date: '2026-11-24' }, qs5: { ok: 5, date: '2026-12-08' } };
  submissions = submissions.filter(function (x) { return !(x.studentId === 's1' && s1Plan[x.setId]); });
  Object.keys(s1Plan).forEach(function (setId) {
    var set = quizSets.filter(function (q) { return q.id === setId; })[0], plan = s1Plan[setId], answers = {};
    set.questionIds.forEach(function (qid, i) { var a = qMap[qid].answer; answers[qid] = i < plan.ok ? a : (a + 1) % 4; });
    submissions.push({ id: 'sub-' + setId + '-s1', setId: setId, studentId: 's1', answers: answers, score: Math.round(plan.ok / set.questionIds.length * 100), date: plan.date });
  });

  // ── 성장리포트 (9~11월 공개됨)
  var skillKeys = ['리듬감', '음감', '테크닉', '표현력', '이론'];
  var comments = [
    '{n} 학생은 이번 달 {b}를 꾸준히 이어 갔어요. 박자를 소리 내어 세며 치는 습관이 자리 잡아 가고 있어요. 다음 달에는 셈여림을 살려 치는 연습을 함께 해 볼게요.',
    '{n} 학생은 새 곡을 익히는 속도가 빨라졌어요. 다만 빠른 부분에서 손가락 번호가 흔들릴 때가 있어 천천히 나눠 연습하고 있어요. 집에서도 하루 10분씩 천천히 쳐 보면 좋아요.',
    '이번 달 {n} 학생은 이론 숙제를 빠짐없이 해 왔어요. 악보를 보고 음이름을 읽는 속도가 눈에 띄게 좋아졌어요. 다음 달에는 조표가 있는 곡에 도전해 볼게요.',
    '{n} 학생은 수업 태도가 차분하고 질문을 잘해요. {b} 진도가 안정적으로 나가고 있고, 연주할 때 표정도 한결 편안해졌어요. 작은 발표 무대를 목표로 곡을 다듬어 볼게요.',
    '{n} 학생은 리듬을 정확하게 지키는 힘이 좋아졌어요. 오른손과 왼손을 함께 칠 때 균형을 맞추는 연습을 이어 가고 있어요. 꾸준히 출석해 준 덕분에 진도가 잘 나가고 있어요.',
    '이번 달 {n} 학생은 소리를 듣고 높낮이를 구분하는 활동을 즐거워했어요. 연습량이 조금 줄었던 주가 있어 다음 달에는 연습 기록표를 함께 써 보기로 했어요.'
  ];
  var goals = ['셈여림 기호 지키며 한 곡 완성하기', '양손 맞추기 · 천천히 정확하게', '조표 있는 곡 읽기', '발표회 곡 외워서 치기', '하루 10분 연습 기록하기', '스케일 매일 한 번씩'];
  var reports = [];
  students.forEach(function (s) {
    var base = {};
    skillKeys.forEach(function (k) { base[k] = Math.max(1, Math.min(4, Math.round(ability[s.id] * 4 + (rand() - 0.6)))); });
    ['2026-09', '2026-10', '2026-11'].forEach(function (m, i) {
      if (s.joined.slice(0, 7) > m) return;
      var skills = {};
      skillKeys.forEach(function (k) {
        if (i > 0 && rand() < 0.35) base[k] = Math.min(5, base[k] + 1);
        skills[k] = base[k];
      });
      reports.push({
        id: 'r-' + m + '-' + s.id, studentId: s.id, month: m, skills: skills,
        book: s.book, comment: pick(comments).replace(/\{n\}/g, s.name).replace(/\{b\}/g, s.book),
        goal: pick(goals), published: true, publishedAt: m + '-28', teacherId: s.teacherId
      });
    });
  });
  // 이서윤 영역별 평가도 달마다 한 칸씩 오르게 고정
  var s1Skills = {
    '2026-09': { '리듬감': 2, '음감': 3, '테크닉': 2, '표현력': 2, '이론': 2 },
    '2026-10': { '리듬감': 3, '음감': 3, '테크닉': 2, '표현력': 3, '이론': 3 },
    '2026-11': { '리듬감': 3, '음감': 4, '테크닉': 3, '표현력': 3, '이론': 4 }
  };
  var s1Comments = {
    '2026-09': '이서윤 학생은 바이엘 3을 시작하며 왼손 박자를 소리 내어 세는 연습을 하고 있어요. 아직 양손을 함께 칠 때 박이 흔들리지만 집중하는 태도가 좋아요.',
    '2026-10': '이서윤 학생은 왼손 리듬이 한결 안정됐어요. 이론 숙제도 빠짐없이 해 와서 음이름을 읽는 속도가 빨라졌어요. 다음 달에는 셈여림을 살려 쳐 볼게요.',
    '2026-11': '이서윤 학생은 이번 달 셈여림 기호를 지키며 한 곡을 끝까지 완성했어요. 소리를 듣고 높낮이를 구분하는 힘이 눈에 띄게 좋아졌고, 이론 점수도 꾸준히 오르고 있어요.'
  };
  reports.forEach(function (r) {
    if (r.studentId !== 's1' || !s1Skills[r.month]) return;
    r.skills = s1Skills[r.month]; r.comment = s1Comments[r.month];
  });
  // 12월 작성 중 초안 — 11월보다 오른 평가가 미리 들어가 있어 비교가 바로 보인다
  reports.push({ id: 'r-2026-12-s1', studentId: 's1', month: '2026-12', skills: { '리듬감': 4, '음감': 4, '테크닉': 3, '표현력': 4, '이론': 5 }, book: '바이엘 3', comment: '', goal: '', published: false, publishedAt: '', teacherId: 't1' });

  // 12월은 일부만 작성 중 (공개 전)
  ['s3', 's5'].forEach(function (sid) {
    var prev = reports.filter(function (r) { return r.studentId === sid && r.month === '2026-11'; })[0];
    reports.push({ id: 'r-2026-12-' + sid, studentId: sid, month: '2026-12', skills: JSON.parse(JSON.stringify(prev.skills)), book: prev.book, comment: '', goal: '', published: false, publishedAt: '', teacherId: prev.teacherId });
  });

  // ── 구매 학원 · 이용권 (본사 관점)
  function L(since) { return { active: true, since: since, until: addDays(since, 365) }; }
  var academies = [
    { id: 'a1', name: '솔음 피아노학원', owner: '김수진', region: '경기', type: '학원', licenses: { ops: L('2026-03-02'), quiz: L('2026-03-02'), report: L('2026-09-01') }, demo: true },
    { id: 'a2', name: '하늘빛 음악교습소', owner: '정미경', region: '서울', type: '교습소', licenses: { ops: L('2026-07-14'), quiz: L('2026-08-03') } },
    { id: 'a3', name: '도레미 피아노교습소', owner: '조은영', region: '부산', type: '교습소', licenses: { ops: L('2026-07-21') } },
    { id: 'a4', name: '라온 음악학원', owner: '한상훈', region: '대전', type: '학원', licenses: { ops: L('2026-08-11'), quiz: L('2026-08-11'), report: L('2026-10-06') } },
    { id: 'a5', name: '봄날 피아노', owner: '송지은', region: '인천', type: '교습소', licenses: { quiz: L('2026-09-02') } },
    { id: 'a6', name: '예음 음악학원', owner: '문성호', region: '광주', type: '학원', licenses: { ops: L('2026-09-15'), report: L('2026-11-03') } },
    { id: 'a7', name: '소리숲 피아노교습소', owner: '배수빈', region: '경기', type: '교습소', licenses: { quiz: L('2026-10-07'), report: L('2026-10-07') } },
    { id: 'a8', name: '다솜 음악교습소', owner: '홍나래', region: '대구', type: '교습소', licenses: { ops: L('2026-10-20') } },
    { id: 'a9', name: '해온 피아노학원', owner: '유경민', region: '울산', type: '학원', licenses: { ops: L('2026-11-09'), quiz: L('2026-11-09'), report: L('2026-11-09') } },
    { id: 'a10', name: '늘품 음악학원', owner: '장혜원', region: '충북', type: '학원', licenses: { report: L('2026-11-24') } },
    { id: 'a11', name: '은솔 피아노교습소', owner: '권다인', region: '전북', type: '교습소', licenses: { quiz: L('2026-12-08') } },
    { id: 'a12', name: '가온 음악교습소', owner: '오승민', region: '강원', type: '교습소', licenses: { ops: { active: false, since: '2026-07-02', until: '2026-12-01' } } }
  ];
  var price = {};
  programs.forEach(function (p) { price[p.key] = p.price; });
  var orders = [];
  var payMethods = ['카드', '카드', '계좌이체'];
  academies.forEach(function (a) {
    Object.keys(a.licenses).forEach(function (k) {
      orders.push({ id: 'o-' + a.id + '-' + k, academyId: a.id, program: k, amount: price[k], date: a.licenses[k].since, method: pick(payMethods), status: '결제 완료' });
    });
  });
  orders.sort(function (x, y) { return x.date < y.date ? 1 : -1; });

  window.DEMO_TODAY = TODAY;
  window.SEED = {
    version: 3,
    programs: programs,
    teachers: teachers,
    students: students,
    attendance: attendance,
    payments: payments,
    questions: questions,
    quizSets: quizSets,
    submissions: submissions,
    reports: reports,
    skillKeys: skillKeys,
    academies: academies,
    orders: orders,
    // 학부모가 풀다 만 숙제 (이서윤 12월 3주 숙제: 1번 '장3도' 골라 둠)
    drafts: { qs3: { q6: 2 } }
  };
})();
