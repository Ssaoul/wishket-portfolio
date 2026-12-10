/* 하루동시 — 제안용 시안 가상 시드 데이터
 * 모든 이름·기록·결제 내역은 가상입니다. 실존 인물·회사와 무관합니다.
 * 기준일: 2026-12-10 */
window.TODAY = '2026-12-10';

window.SEED = {
  user: {
    id: 'u-demo',
    name: '김지은',
    loggedIn: true,
    provider: '카카오',
    joinedAt: '2026-09-18',
    consents: {
      terms:   { label: '서비스 이용약관 동의', required: true, agreed: true, at: '2026-09-18 21:04' },
      privacy: { label: '개인정보 수집·이용 동의', required: true, agreed: true, at: '2026-09-18 21:04' },
      child:   { label: '아이 정보 처리에 대한 보호자(법정대리인) 동의', required: true, agreed: true, at: '2026-09-18 21:04' },
      voice:   { label: '부모 음성 녹음 저장 동의', required: true, agreed: true, at: '2026-09-18 21:04' },
      marketing: { label: '새 기능·이벤트 소식 받기', required: false, agreed: false, at: '2026-09-18 21:04' }
    }
  },
  kids: [
    { id: 'k1', name: '이서아', nick: '서아', birth: '2023-05' },
    { id: 'k2', name: '이도윤', nick: '도윤', birth: '2025-02' }
  ],
  activeKid: 'all',
  plan: { type: 'free', until: null, paidAt: null, orderId: null },
  usage: { date: '2026-12-10', count: 1 },
  freeLimit: 3,
  price: 39000,
  records: [
    {
      id: 'r12', kidId: 'k1', date: '2026-12-09', scene: 'snow', photo: null,
      memo: '올해 첫눈. 장갑 끼고 눈사람 코를 당근 대신 귤로 붙였다.',
      said: '엄마, 눈사람도 귤 좋아해?', special: false, specialType: '',
      kind: '동시', title: '귤 코 눈사람',
      poem: '하얀 눈이 소복소복\n서아 장갑 위에 내려앉았어요\n\n눈사람 코는 동그란 귤\n"눈사람도 귤 좋아해?"\n\n차가운 얼굴 한가운데\n노란 웃음이 피었어요',
      recordings: { mom: { at: '2026-12-09 21:40', dur: 24, data: null }, dad: null },
      share: { token: 'Xq7mP2vLk9Ra', active: true, at: '2026-12-09 21:45' }
    },
    {
      id: 'r11', kidId: 'k2', date: '2026-12-07', scene: 'steps', photo: null,
      memo: '소파 잡고 서 있다가 아빠 쪽으로 세 걸음!', said: '', special: true, specialType: '첫걸음',
      kind: '동화', title: '세 걸음 여행',
      poem: '옛날 옛날, 거실이라는 넓은 나라에 도윤이라는 작은 탐험가가 살았어요.\n\n도윤이는 늘 소파 산을 꼭 붙잡고 서 있었지요.\n\n어느 날, 저 멀리서 아빠가 두 팔을 벌리고 불렀어요.\n도윤이는 숨을 한 번 크게 쉬고 — 하나, 둘, 셋!\n\n세 걸음 만에 아빠 품에 도착했답니다.\n그날 거실 나라에는 박수 소리가 오래오래 울렸어요.',
      recordings: { mom: { at: '2026-12-07 20:12', dur: 41, data: null }, dad: { at: '2026-12-08 22:03', dur: 38, data: null } },
      share: { token: 'b4TnW8cHs2Ze', active: true, at: '2026-12-08 22:10' }
    },
    {
      id: 'r10', kidId: 'k1', date: '2026-12-04', scene: 'book', photo: null,
      memo: '잠들기 전 그림책 세 권. 마지막 장은 꼭 자기가 넘기겠다고.', said: '내가 넘길 거야!',
      special: false, specialType: '', kind: '동시', title: '마지막 장',
      poem: '그림책 속 토끼도\n곰도, 달님도\n서아를 기다려요\n\n"내가 넘길 거야!"\n작은 손가락이 사르륵\n\n마지막 장이 닫히면\n꿈나라 첫 장이 열려요',
      recordings: { mom: null, dad: { at: '2026-12-05 21:30', dur: 22, data: null } },
      share: null
    },
    {
      id: 'r9', kidId: 'k2', date: '2026-12-01', scene: 'kitchen', photo: null,
      memo: '처음으로 숟가락 쥐고 혼자 죽 먹기. 반은 턱에 묻었다.', said: '',
      special: false, specialType: '', kind: '동시', title: '냠냠 숟가락',
      poem: '숟가락 꼭 쥐고\n냠, 냠\n\n입에 한 번\n턱에 한 번\n\n도윤이 얼굴에\n하얀 수염이 생겼네',
      recordings: { mom: null, dad: null }, share: null
    },
    {
      id: 'r8', kidId: 'k1', date: '2026-11-28', scene: 'leaves', photo: null,
      memo: '공원에서 낙엽 밟는 소리가 좋다고 계속 뛰어다님', said: '바삭바삭 과자 소리 나!',
      special: false, specialType: '', kind: '동시', title: '낙엽 과자',
      poem: '노랗고 빨간 잎들이\n길 위에 소복이 누웠어요\n\n서아가 밟으면 바삭\n또 밟으면 바사삭\n\n"과자 소리 나!"\n가을이 웃음을 참지 못했대요',
      recordings: { mom: { at: '2026-11-28 22:01', dur: 19, data: null }, dad: null }, share: null
    },
    {
      id: 'r7', kidId: 'k2', date: '2026-11-22', scene: 'bath', photo: null,
      memo: '목욕할 때 오리 장난감을 물에 띄우고 까르르 웃음', said: '',
      special: false, specialType: '', kind: '동시', title: '둥둥 오리',
      poem: '첨벙첨벙\n오리가 둥둥\n\n도윤이가 까르르\n비눗방울도 까르르\n\n따뜻한 물속에\n웃음이 동동',
      recordings: { mom: { at: '2026-11-22 20:40', dur: 15, data: null }, dad: { at: '2026-11-23 08:15', dur: 16, data: null } },
      share: { token: 'Hd3rQ9mVw6Ty', active: false, at: '2026-11-23 08:20' }
    },
    {
      id: 'r6', kidId: 'k1', date: '2026-11-15', scene: 'flower', photo: null,
      memo: '어린이집 발표회에서 노래를 끝까지 혼자 불렀다. 꽃다발 받고 수줍어함.', said: '',
      special: true, specialType: '첫 발표회', kind: '동화', title: '노래를 끝까지 부른 날',
      poem: '서아네 반에 아주 특별한 날이 찾아왔어요.\n\n무대 위는 반짝반짝, 객석은 웅성웅성.\n서아의 가슴은 콩닥콩닥 뛰었지요.\n\n첫 소절은 작게, 둘째 소절은 조금 더 크게.\n어느새 서아의 노래는 끝까지 이어졌어요.\n\n꽃다발을 품에 안은 서아는\n얼굴이 꽃처럼 발그레해졌답니다.',
      recordings: { mom: { at: '2026-11-16 21:20', dur: 44, data: null }, dad: null }, share: null
    },
    {
      id: 'r5', kidId: 'k2', date: '2026-11-09', scene: 'night', photo: null,
      memo: '자기 전 창밖 달을 보고 처음으로 "달!" 이라고 말함', said: '달!',
      special: true, specialType: '첫 말', kind: '동화', title: '도윤이와 달님',
      poem: '깜깜한 밤, 창문 너머로 동그란 달님이 고개를 내밀었어요.\n\n도윤이는 손가락으로 달님을 가리켰어요.\n그리고 처음으로 또박또박 말했지요. "달!"\n\n달님은 깜짝 놀라 더 환하게 빛났어요.\n그날 밤, 도윤이 방은 달빛으로 가득했답니다.',
      recordings: { mom: { at: '2026-11-09 22:10', dur: 30, data: null }, dad: { at: '2026-11-10 21:55', dur: 29, data: null } },
      share: { token: 'Lm5kZ2pQa8Wc', active: true, at: '2026-11-10 22:00' }
    },
    {
      id: 'r4', kidId: 'k1', date: '2026-11-02', scene: 'rain', photo: null,
      memo: '장화 신고 웅덩이마다 점프', said: '물이 나랑 같이 뛰어!',
      special: false, specialType: '', kind: '동시', title: '같이 뛰는 물',
      poem: '빨간 장화가 톡\n웅덩이에 첨벙\n\n"물이 나랑 같이 뛰어!"\n\n서아가 뛰면 물도 뛰고\n서아가 웃으면 하늘도 개요',
      recordings: { mom: null, dad: null }, share: null
    },
    {
      id: 'r3', kidId: 'k2', date: '2026-10-24', scene: 'park', photo: null,
      memo: '그네 처음 태웠더니 무서워하다가 금방 웃음', said: '',
      special: false, specialType: '', kind: '동시', title: '그네 타요',
      poem: '앞으로 슝\n뒤로 슝\n\n처음엔 꼭 잡고\n나중엔 까르르\n\n바람이 도윤이를\n살살 밀어 주어요',
      recordings: { mom: { at: '2026-10-24 21:00', dur: 14, data: null }, dad: null }, share: null
    },
    {
      id: 'r2', kidId: 'k1', date: '2026-10-12', scene: 'beach', photo: null,
      memo: '가을 바다. 모래성을 쌓으면 파도가 가져가고, 또 쌓고.', said: '파도야 이번엔 기다려!',
      special: false, specialType: '', kind: '동시', title: '모래성과 파도',
      poem: '서아가 쌓은 모래성\n파도가 쓰윽 가져갔어요\n\n"파도야 이번엔 기다려!"\n\n또 쌓고, 또 쌓고\n바다는 오늘 서아랑\n술래잡기를 했대요',
      recordings: { mom: { at: '2026-10-12 21:12', dur: 21, data: null }, dad: { at: '2026-10-13 07:50', dur: 23, data: null } }, share: null
    },
    {
      id: 'r1', kidId: 'k1', date: '2026-10-03', scene: 'cake', photo: null,
      memo: '엄마 생일. 서아가 촛불을 대신 불어 주고 노래도 불러 줌.', said: '엄마 소원 내가 빌어 줄게',
      special: false, specialType: '', kind: '동시', title: '대신 불어 준 촛불',
      poem: '케이크 위에 작은 불빛\n하나, 둘, 셋\n\n"엄마 소원 내가 빌어 줄게"\n\n후— 하고 불자\n엄마 마음에\n불이 하나 켜졌어요',
      recordings: { mom: null, dad: { at: '2026-10-03 22:30', dur: 20, data: null } }, share: null
    }
  ],
  members: [
    { id: 'u-demo', name: '김지은', joined: '2026-09-18', kids: 2, records: 12, plan: 'free', last: '2026-12-10', status: '정상' },
    { id: 'u-1021', name: '박지현', joined: '2026-09-20', kids: 1, records: 34, plan: 'annual', last: '2026-12-10', status: '정상' },
    { id: 'u-1034', name: '이수민', joined: '2026-09-27', kids: 2, records: 21, plan: 'annual', last: '2026-12-09', status: '정상' },
    { id: 'u-1047', name: '최민준', joined: '2026-10-02', kids: 1, records: 8, plan: 'free', last: '2026-12-08', status: '정상' },
    { id: 'u-1052', name: '정유진', joined: '2026-10-05', kids: 3, records: 46, plan: 'annual', last: '2026-12-10', status: '정상' },
    { id: 'u-1068', name: '한서연', joined: '2026-10-14', kids: 1, records: 3, plan: 'free', last: '2026-11-02', status: '정상' },
    { id: 'u-1075', name: '오태윤', joined: '2026-10-21', kids: 1, records: 15, plan: 'free', last: '2026-12-07', status: '정상' },
    { id: 'u-1089', name: '윤지아', joined: '2026-11-03', kids: 2, records: 11, plan: 'annual', last: '2026-12-09', status: '정상' },
    { id: 'u-1093', name: '강다은', joined: '2026-11-11', kids: 1, records: 0, plan: 'free', last: '2026-11-11', status: '첫 기록 전' },
    { id: 'u-1101', name: '임재현', joined: '2026-11-19', kids: 1, records: 6, plan: 'free', last: '2026-12-06', status: '정상' },
    { id: 'u-1116', name: '송하린', joined: '2026-12-01', kids: 2, records: 4, plan: 'free', last: '2026-12-10', status: '정상' }
  ],
  genLogs: [
    { id: 'g1', at: '2026-12-10 08:12', user: '김지은', kidAge: '43개월', kind: '동시', result: '성공', ms: 2840, note: '' },
    { id: 'g2', at: '2026-12-10 07:55', user: '정유진', kidAge: '61개월', kind: '동시', result: '성공', ms: 3120, note: '' },
    { id: 'g3', at: '2026-12-10 07:31', user: '송하린', kidAge: '9개월', kind: '동시', result: '다시 만들기', ms: 2610, note: '2번째 생성' },
    { id: 'g4', at: '2026-12-10 07:02', user: '박지현', kidAge: '28개월', kind: '동화', result: '성공', ms: 4380, note: '특별한 순간: 생일' },
    { id: 'g5', at: '2026-12-09 22:48', user: '최민준', kidAge: '15개월', kind: '동시', result: '한도 초과', ms: 0, note: '무료 하루 3회 도달' },
    { id: 'g6', at: '2026-12-09 22:31', user: '최민준', kidAge: '15개월', kind: '동시', result: '다시 만들기', ms: 2950, note: '3번째 생성' },
    { id: 'g7', at: '2026-12-09 21:37', user: '김지은', kidAge: '43개월', kind: '동시', result: '성공', ms: 2710, note: '' },
    { id: 'g8', at: '2026-12-09 21:20', user: '이수민', kidAge: '50개월', kind: '동시', result: '실패', ms: 15000, note: '응답 지연 → 자동 재시도 1회 성공' },
    { id: 'g9', at: '2026-12-09 20:05', user: '윤지아', kidAge: '33개월', kind: '동화', result: '성공', ms: 4120, note: '특별한 순간: 첫 등원' },
    { id: 'g10', at: '2026-12-09 19:44', user: '오태윤', kidAge: '20개월', kind: '동시', result: '성공', ms: 2530, note: '' },
    { id: 'g11', at: '2026-12-08 22:02', user: '임재현', kidAge: '7개월', kind: '동시', result: '성공', ms: 2480, note: '' },
    { id: 'g12', at: '2026-12-08 21:15', user: '정유진', kidAge: '38개월', kind: '동시', result: '다시 만들기', ms: 3010, note: '2번째 생성' },
    { id: 'g13', at: '2026-12-07 20:10', user: '김지은', kidAge: '22개월', kind: '동화', result: '성공', ms: 4510, note: '특별한 순간: 첫걸음' }
  ],
  payments: [
    { id: 'p1', at: '2026-11-03 10:22', user: '윤지아', amount: 39000, method: '카드', status: '완료' },
    { id: 'p2', at: '2026-10-05 21:40', user: '정유진', amount: 39000, method: '토스페이', status: '완료' },
    { id: 'p3', at: '2026-09-28 09:12', user: '이수민', amount: 39000, method: '카드', status: '완료' },
    { id: 'p4', at: '2026-09-20 23:01', user: '박지현', amount: 39000, method: '계좌이체', status: '완료' }
  ],
  deletions: [
    { at: '2026-11-30 14:20', user: '탈퇴 회원 (u-1009)', photos: 7, texts: 7, voices: 9, status: '일괄 삭제 완료' }
  ]
};

/* 기록 화면에서 고를 수 있는 예시 장면 (실제 서비스에서는 부모가 찍은 사진) */
window.SCENES = [
  { key: 'park', label: '놀이터' }, { key: 'snow', label: '눈 오는 날' },
  { key: 'leaves', label: '낙엽 길' }, { key: 'bath', label: '목욕 시간' },
  { key: 'book', label: '그림책' }, { key: 'kitchen', label: '밥 먹기' },
  { key: 'rain', label: '비 오는 날' }, { key: 'beach', label: '바닷가' },
  { key: 'night', label: '잠자리' }, { key: 'flower', label: '꽃다발' },
  { key: 'cake', label: '생일 케이크' }, { key: 'steps', label: '첫걸음' }
];
